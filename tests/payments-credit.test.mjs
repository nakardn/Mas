import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ordinaryForeignCredit,foreignCreditPaymentYear,specialForeignCredit,foreignCreditCorrection,dividendReliefReduction,dividendReliefSchedule,foreignTaxRateDate,translateForeignTax} from '../dist/foreign-credit-components.mjs';
import {allocateTaxpayerDebt,allocateWithholdingDebt} from '../dist/debt-allocation.mjs';
import {COLLECTION_EXPLANATIONS} from '../dist/collection-explanations.mjs';
import {FOREIGN_CREDIT_EXPLANATIONS} from '../dist/foreign-credit-explanations.mjs';
import {COLLECTION_ROUTES,booksTaxAddition,compareDeficiencyThresholds,deficiencyPenalty,deficiencyPenaltyBar,institutionPenalty2026,institutionPenaltyAmount,lateFineAmount,lateFinePeriodTotal,missedWithholdingPenalty,officeInstalmentLimits,reportingPenalty2026,reportingPenaltyAmount,waiverFineRoles,waiverInterestRoles} from '../dist/collection-routes.mjs';

import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {FORMS,SOURCES} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';

test('Foreign-tax conversion uses the payment day or original year-end specified by rule 6',()=>{
 const input={incomeYear:2025,ordinaryPaymentVerified:true};
 for(const [paidOn,rateDate,rule,reviewYear] of [
  ['2024-11-05','2024-11-05','6(1)',2025],['2025-12-31','2025-12-31','6(1)',2025],
  ['2026-01-01','2025-12-31','6(2)',2025],['2027-12-31','2025-12-31','6(2)',2025],
  ['2028-01-01','2028-01-01','6(3)',2028],
 ]){
  const result=foreignTaxRateDate({...input,paidOn});
  assert.deepEqual([result.rateDate,result.rule,result.reviewYear],[rateDate,rule,reviewYear]);
 }
 assert.equal(translateForeignTax({amount:10000,quote:2.5,quoteUnits:100}),250);
 assert.throws(()=>translateForeignTax({amount:10000,quote:2.5,quoteUnits:0}));
});

test('Dividend relief uses the full rate for an exempt portion and the difference for a lower-taxed portion',()=>{
 const input={grossedDividend:12000,withholdingRate:25,netIsraeliRate:15,recipientRate:0,verified:true};
 assert.deepEqual(dividendReliefReduction(input),{reliefRate:10,reductionRate:10,reduction:1200});
 assert.deepEqual(dividendReliefReduction({...input,recipientRate:5}),{reliefRate:10,reductionRate:5,reduction:600});
 for(const recipientRate of [10,12])assert.equal(dividendReliefReduction({...input,recipientRate}).reduction,0);
 assert.throws(()=>dividendReliefReduction({...input,netIsraeliRate:27}));
 assert.throws(()=>dividendReliefReduction({...input,verified:false}));
});
test('Sections 212–213 order covered portions by net Israeli rate and preserve tied portions',()=>{
 const portions=[
  {grossedDividend:12000,withholdingRate:25,netIsraeliRate:15,recipientRate:5},
  {grossedDividend:10000,withholdingRate:25,netIsraeliRate:10,recipientRate:0},
  {grossedDividend:3000,withholdingRate:25,netIsraeliRate:10,recipientRate:15},
 ];
 const r=dividendReliefSchedule({portions,verified:true});
 assert.deepEqual(r.groups.map(group=>[group.netIsraeliRate,group.portions.map(p=>[p.number,p.reduction])]),
  [[10,[[2,1500],[3,0]]],[15,[[1,600]]]]);
 assert.equal(r.totalReduction,2100);
 assert.equal(dividendReliefSchedule({portions:portions.slice(0,1),verified:true}).totalReduction,600);
 assert.throws(()=>dividendReliefSchedule({portions,verified:false}),/Verify/);
 assert.throws(()=>dividendReliefSchedule({portions:[],verified:true}),/between 1 and 20/);
 assert.throws(()=>dividendReliefSchedule({portions:Array(21).fill(portions[0]),verified:true}),/between 1 and 20/);
});

test('Section 212 reconciles one confirmed set-off or refund in agorot',()=>{
 const input={verified:true,portions:[{grossedDividend:33.33,withholdingRate:25,netIsraeliRate:15,recipientRate:5}]};
 const baseline={basis:'160',before:100,confirmed:true,recorded:98.32};
 const read=patch=>dividendReliefSchedule({...input,baseline:{...baseline,...patch}}).reconciliation;
 assert.deepEqual(read({}),{basis:'160',before:100,recorded:98.32,expected:98.33,difference:-.01,status:'compared'});
 assert.equal(read({basis:'163',before:1.67,recorded:0}).expected,0);
 assert.equal(read({before:1.66}).status,'reduction-exceeds-baseline');
 assert.equal(read({before:1.66}).expected,null);
 assert.equal(read({recorded:undefined}).difference,null);
 assert.equal(read({recorded:98.34}).difference,.01);
 assert.throws(()=>read({confirmed:false}),/same portions/);
 assert.throws(()=>read({before:10.001}),/agorot/);
});

test('Foreign tax on an eligible special-rate source is limited by its own Israeli tax',()=>{
 const input={treatment:'special',israeliSourceTax:4300,foreignTax:5200,verified:true};
 assert.deepEqual(specialForeignCredit(input),{treatment:'special',cap:4300,credit:4300,remainingIsraeliTax:0,unappliedForeignTax:900});
 assert.equal(specialForeignCredit({...input,foreignTax:3200}).remainingIsraeliTax,1100);
 assert.throws(()=>specialForeignCredit({...input,verified:false}));
 assert.throws(()=>specialForeignCredit({...input,israeliSourceTax:NaN}));
});

test('An Israeli exemption gives no foreign credit even if tax was paid on that income',()=>{
 assert.deepEqual(specialForeignCredit({treatment:'exempt',foreignTax:5200,verified:true}),{treatment:'exempt',cap:0,credit:0,remainingIsraeliTax:0,unappliedForeignTax:5200});
});

test('A foreign-credit correction compares the Israeli credit records and an optional verified event date',()=>{
 const input={cause:'foreign-tax',originalCredit:4300.31,revisedCredit:3750.12,verified:true,decisionDate:'2024-02-29'};
 assert.deepEqual(foreignCreditCorrection({...input,actionDate:'2026-02-28'}),{difference:-550.19,reference:'2026-02-28',comparison:'on'});
 assert.equal(foreignCreditCorrection({...input,actionDate:'2026-03-01'}).comparison,'after');
 assert.equal(foreignCreditCorrection({...input,actionDate:'2024-02-28'}).comparison,'preceding-event');
 assert.deepEqual(foreignCreditCorrection({...input,cause:'controlled-loss',revisedCredit:4300.31,decisionDate:''}),{difference:0,reference:null,comparison:null});
 assert.throws(()=>foreignCreditCorrection({...input,decisionDate:'',actionDate:'2026-03-01'}));
 assert.throws(()=>foreignCreditCorrection({...input,verified:false}));
});
const p={year:2025,worldOrdinaryIncome:150000,foreignBasketIncome:50000,israeliOrdinaryTax:14230,currentForeignTax:20000,cohorts:[],recordsVerified:true,scopeVerified:true};
const debts=[{year:2023,principal:2000,interest:250,indexation:250},{year:2024,principal:10000,interest:750,indexation:750}],d={debts,payment:10000,recordsVerified:true,scopeVerified:true};
const near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);

const instalments=(type,balanceText,annualReports)=>officeInstalmentLimits({type,balanceText,annualReports,confirmed:true});
const instalmentMaxima=(...args)=>instalments(...args).roles.map(({max})=>max);

test('Section 191 bars the same-act charge and a duplicate penalty only on their statutory grounds',()=>{
 for(const branch of ['ordinary','deliberate','disclosure']){
  assert.equal(deficiencyPenaltyBar({branch,indictment:'yes',priorDisclosurePenalty:'yes'}),'same-act-indictment');
  assert.equal(deficiencyPenaltyBar({branch,indictment:'',priorDisclosurePenalty:'no'}),'check-records');
  assert.equal(deficiencyPenaltyBar({branch,indictment:'no',priorDisclosurePenalty:'no'}),null);
 }
 for(const branch of ['ordinary','deliberate']){
  assert.equal(deficiencyPenaltyBar({branch,indictment:'no',priorDisclosurePenalty:'yes'}),'prior-disclosure-penalty');
  assert.equal(deficiencyPenaltyBar({branch,indictment:'no',priorDisclosurePenalty:''}),'check-records');
 }
 assert.equal(deficiencyPenaltyBar({branch:'disclosure',indictment:'no',priorDisclosurePenalty:''}),null);
});

test('Both assessment tables switch above ₪500,000 and keep distinct inclusive delegation caps',()=>{
 for(const type of ['incomeAssessment','withholdingAssessment']){
  assert.deepEqual(instalmentMaxima(type,'500000.00'),[24,18,18,12]);
  assert.deepEqual(instalmentMaxima(type,'500000.01'),[30,18,18]);
  assert.deepEqual(instalmentMaxima(type,'1000000'),[30,18,18]);
  assert.deepEqual(instalmentMaxima(type,'1000000.01'),[30]);
 }
 assert.equal(instalments('incomeAssessment','500000').page,2);
 assert.equal(instalments('withholdingAssessment','500000').page,3);
});

test('Income advances and periodic withholding have different higher thresholds',()=>{
 assert.deepEqual(instalmentMaxima('advances','250000'),[8,8,8,6]);
 assert.deepEqual(instalmentMaxima('advances','250000.01'),[8,8,8]);
 assert.deepEqual(instalmentMaxima('advances','500000'),[8,8,8]);
 assert.deepEqual(instalmentMaxima('advances','500000.01'),[12]);
 assert.deepEqual(instalmentMaxima('withholdingReports','250000',4),[8,8,8,6]);
 assert.deepEqual(instalmentMaxima('withholdingReports','500000',4),[8,8,8]);
 assert.deepEqual(instalmentMaxima('withholdingReports','1000000',4),[8]);
 assert.deepEqual(instalmentMaxima('withholdingReports','1000000.01',4),[12]);
 assert.equal(instalments('withholdingReports','1000000.01',5).reason,'report-limit');
 assert.equal(instalments('withholdingReports','1000000.01',1.5),null);
 assert.equal(instalments('withholdingReports','1000000.01'),null);
});

test('Office table distinguishes investment debt, periodic dividend and outstanding foreign-worker levy',()=>{
 assert.deepEqual(instalmentMaxima('investment','100000'),[4,4,4]);
 assert.deepEqual(instalmentMaxima('investment','100000.01'),[4]);
 assert.equal(instalments('dividendReport','100000').reason,'dividend-report');
 assert.deepEqual(instalmentMaxima('dividendReport','100000'),[]);
 assert.deepEqual(instalmentMaxima('workerLevy','100000.01'),[36]);
 assert.deepEqual(instalments('incomeAssessment','0.01').roles.map(({name})=>name),[
  'Assessing officer','Deputy assessing officer','Chief collection officer','Deputy chief collection officer'
 ]);
});

test('Office lookup needs a confirmed category and positive balance stated in whole agorot',()=>{
 for(const balanceText of ['',0,'0','-1','1e5','1.234','90071992547410.00'])assert.equal(instalments('advances',balanceText),null);
 assert.equal(instalments('constructor','100'),null);
 assert.equal(officeInstalmentLimits({type:'advances',balanceText:'100',confirmed:false}),null);
 assert.equal(COLLECTION_ROUTES.extension.section,'186');
 assert.ok(SECTION_GUIDES['186'].links.some(([,link])=>link==='year-end/collection/extension'));
});

test('Waiver interest ceilings use the larger permitted alternative and the correct assessed or periodic cap',()=>{
 const ceilings=(type,balance,request)=>waiverInterestRoles(type,balance,request).map(row=>row.ceiling);
 assert.deepEqual(ceilings('income',500000,100000),[200000,80000,80000,15000]);
 assert.deepEqual(ceilings('withholdingAssessment',500000,100000),[200000,80000,80000,15000]);
 assert.deepEqual(ceilings('withholdingReport',500000,100000),[80000,80000,80000,15000]);
 assert.deepEqual(ceilings('income',30001,15001),[30001,30000,20000,15000]);
 assert.deepEqual(ceilings('income',10000,10000),[10000,10000,10000,5000]);
 assert.deepEqual(waiverInterestRoles('income',500000,80000).map(row=>row.withinLimit),[true,true,true,false]);
 for(const inputs of [['toString',1,1],['income',10,11],['income',100,0],['income',100.5,100]])assert.equal(waiverInterestRoles(...inputs),null);
});

test('Waiver delegation table applies inclusive ceilings and the all-debts condition only to the listed rows',()=>{
 const roles=(type,amount,allDebts)=>waiverFineRoles(type,amount,allDebts).map(role=>role.name);
 assert.deepEqual(roles('late',100000,false),['Assessing officer','Deputy assessing officer','Unit coordinator']);
 assert.deepEqual(roles('late',100001,true),['Assessing officer','Deputy assessing officer','Chief collection officer']);
 assert.deepEqual(roles('offset',300000,false),['Assessing officer','Deputy assessing officer','Chief collection officer']);
 assert.deepEqual(roles('withholding',300000,false),['Assessing officer','Deputy assessing officer']);
 assert.deepEqual(roles('withholding',300000,true),['Assessing officer','Deputy assessing officer','Chief collection officer']);
 assert.deepEqual(roles('offset',500001,true),['Assessing officer']);
 for(const [type,amount] of [['',10],['toString',10],['late',0],['late',1.25]])assert.equal(waiverFineRoles(type,amount,true),null);
});

test('§191א applies 15% to the verified withholding shortfall',()=>{
 const inputs={required:8401,withheld:2400,scopeVerified:true};
 assert.deepEqual(missedWithholdingPenalty(inputs),{shortfall:6001,penalty:900.15});
 assert.equal(missedWithholdingPenalty({...inputs,withheld:8401}).penalty,0);
 for(const variation of [{withheld:8402},{required:1.5},{scopeVerified:'true'},{withheld:-1}])assert.equal(missedWithholdingPenalty({...inputs,...variation}),null);
});

test('§191ב keeps tax and advance percentages separate and requires confirmed advance facts',()=>{
 const inputs={taxableIncome:120000,rate:20,scopeVerified:true,advanceStatus:'applies',baseYearRate:10};
 assert.deepEqual(booksTaxAddition(inputs),{addition:24000,grossAdvanceIncrease:40,reduction:20,advanceIncrease:20});
 assert.equal(booksTaxAddition({...inputs,rate:10}).addition,12000);
 assert.equal(booksTaxAddition({...inputs,rate:10}).advanceIncrease,0);
 assert.equal(booksTaxAddition({...inputs,rate:10,baseYearRate:20}).advanceIncrease,null);
 assert.equal(booksTaxAddition({...inputs,baseYearRate:NaN}).advanceIncrease,null);
 assert.equal(booksTaxAddition({...inputs,advanceStatus:'exception',baseYearRate:NaN}).advanceIncrease,0);
 assert.equal(booksTaxAddition({...inputs,advanceStatus:''}).advanceIncrease,null);
 assert.equal(booksTaxAddition({...inputs,scopeVerified:false}),null);
});

test('§191 follows the statutory denominator, strict thresholds and the State Comptroller example',()=>{
 const facts={taxYear:2025,assessedTax:500000,reportedTax:200000,branch:'ordinary',scopeVerified:true};
 assert.deepEqual(deficiencyPenalty(facts),{deficiency:300000,share:0.6,exceedsHalf:true,exceedsDisclosureMinimum:false,percent:15,amount:45000});
 assert.equal(deficiencyPenalty({...facts,reportedTax:250000}).amount,null);
 assert.equal(deficiencyPenalty({...facts,reportedTax:300000}).amount,null);
 assert.equal(deficiencyPenalty({...facts,branch:'deliberate'}).amount,90000);
 assert.equal(deficiencyPenalty({...facts,branch:'disclosure',assessedTax:600000,reportedTax:100000}).amount,null);
 assert.equal(deficiencyPenalty({...facts,branch:'disclosure',assessedTax:600001,reportedTax:100000}).amount,150000.3);
 assert.equal(deficiencyPenalty({...facts,assessedTax:0}).share,null);
 for(const variation of [{taxYear:2029},{taxYear:2024},{branch:'toString'},{scopeVerified:false},{reportedTax:NaN},{assessedTax:0.25}])assert.equal(deficiencyPenalty({...facts,...variation}),null);
 assert.equal(SECTION_GUIDES['191'].status,'partial');
});

test('§191 comparison separates the 2025 guide threshold from the statutory amount',()=>{
 const facts={taxYear:2025,assessedTax:150000,reportedTax:100000};
 assert.deepEqual(compareDeficiencyThresholds(facts),{
  deficiency:50000,share:1/3,exceedsHalf:false,guideShare:0.5,meets2025Guide:true
 });
 assert.equal(deficiencyPenalty({...facts,branch:'ordinary',scopeVerified:true}).amount,null);
 assert.equal(compareDeficiencyThresholds({...facts,assessedTax:149999}).meets2025Guide,false);
 assert.equal(compareDeficiencyThresholds({...facts,reportedTax:0}).guideShare,null);
 assert.equal(compareDeficiencyThresholds({...facts,taxYear:2026}).meets2025Guide,null);
});

test('§191(a) uses the §145(b) assessed amount when no return was filed',()=>{
 const facts={taxYear:2025,assessedTax:80000,filingStatus:'no-return-145b',branch:'ordinary',scopeVerified:true};
 assert.equal(deficiencyPenalty(facts).amount,12000);
 assert.equal(deficiencyPenalty({...facts,reportedTax:79000}).deficiency,80000);
 assert.equal(compareDeficiencyThresholds(facts).meets2025Guide,null);
 assert.equal(deficiencyPenalty({...facts,assessedTax:0}).amount,null);
 assert.equal(deficiencyPenalty({...facts,scopeVerified:false}),null);
 assert.equal(deficiencyPenalty({...facts,branch:'deliberate'}),null);
 assert.equal(deficiencyPenalty({...facts,filingStatus:'filed'}),null);
 assert.equal(deficiencyPenalty({...facts,filingStatus:'unknown'}),null);
});

test('§188 checks confirmed rates in exact agorot with the correct unit and no assumed doubling',()=>{
 assert.equal(lateFinePeriodTotal('annual',[{rate:'410.25',units:2},{rate:'425.71',units:3}]),2097.63);
 assert.equal(lateFinePeriodTotal('certificate',[{rate:'100',units:2},{rate:'101',units:1}]),null);
 assert.equal(lateFinePeriodTotal('annual',[{rate:'90071992547409.91',units:1},{rate:'0.01',units:1}]),null);
 assert.deepEqual(lateFineAmount('annual','410.25',3),{rate:410.25,amount:1230.75,unit:'full month'});
 assert.deepEqual(lateFineAmount('capitalExtended','820.50',3),{rate:820.5,amount:2461.5,unit:'full month'});
 assert.deepEqual(lateFineAmount('certificate','0.29',3),{rate:0.29,amount:0.87,unit:'recipient'});
 assert.equal(lateFineAmount('capital','400',0).amount,0);
 for(const rate of ['',0,'0','-2','1.001','1e2','999999999999999999999'])assert.equal(lateFineAmount('annual',rate,1),null);
 for(const units of [-1,1.5,'2',NaN,Number.MAX_SAFE_INTEGER])assert.equal(lateFineAmount('annual','500',units),null);
 assert.equal(lateFineAmount('toString','500',2),null);
 assert.equal(SECTION_GUIDES['188'].status,'partial');
});

test('§188 adds three or more confirmed monthly periods and rejects an incomplete period',()=>{
 const periods=[{rate:'410.25',units:2},{rate:'425.71',units:3},{rate:'440.33',units:4},{rate:'455.06',units:1}];
 assert.equal(lateFinePeriodTotal('annual',periods),4314.01);
 assert.equal(lateFinePeriodTotal('capital',periods),4314.01);
 assert.equal(lateFinePeriodTotal('annual',[...periods,{rate:'460.21',units:NaN}]),null);
 assert.equal(lateFinePeriodTotal('certificate',periods),null);
});

test('2026 Gazette distinguishes the three full-month reporting penalty branches',()=>{
 for(const [branch,monthly] of [['online',600],['activity',6000],['noActivity',600]]){
  assert.deepEqual(reportingPenalty2026(branch,3),{monthly,fullMonths:3,amount:3*monthly});
 }
 for(const months of [-1,1.5,NaN,'3',Number.MAX_SAFE_INTEGER])assert.equal(reportingPenalty2026('online',months),null);
});

test('The reporting penalty amount uses the verified amount date and published rate for each branch',()=>{
 for(const [year,online,activity] of [[2023,540,5490],[2024,560,5670],[2025,580,5870],[2026,600,6000]]){
  assert.deepEqual(reportingPenaltyAmount({date:`${year}-01-01`,branch:'online',fullMonths:2}),{year,monthly:online,fullMonths:2,amount:online*2});
  assert.equal(reportingPenaltyAmount({date:`${year}-12-31`,branch:'activity',fullMonths:3}).amount,activity*3);
 }
 const noActivity={branch:'noActivity',fullMonths:1,qualifyingNoActivity:true};
 assert.equal(reportingPenaltyAmount({...noActivity,date:'2026-06-30'}),null);
 assert.equal(reportingPenaltyAmount({...noActivity,date:'2026-12-31',qualifyingNoActivity:false}),null);
 assert.equal(reportingPenaltyAmount({...noActivity,date:'2026-12-31'}).amount,600);
 assert.equal(reportingPenaltyAmount({...noActivity,date:'2027-01-01'}),null);
 assert.equal(reportingPenaltyAmount({date:'2025-02-29',branch:'online',fullMonths:1}),null);
});

test('2026 Gazette institutional bases and §195יד equal repeat addition',()=>{
 for(const [branch,base] of [['existing',5950],['prospective',59500],['transmission',29750]]){
  assert.deepEqual(institutionPenalty2026(branch,'2026-01-01','ordinary'),{base,repeatAddition:0,total:base});
  assert.deepEqual(institutionPenalty2026(branch,'2026-12-31','repeat'),{base,repeatAddition:base,total:2*base});
 }
 for(const date of ['',null,'2025-12-31','2027-01-01','2026-02-29','2026-04-31','2026-13-01'])assert.equal(institutionPenalty2026('existing',date,'ordinary'),null);
 for(const status of ['',true,undefined])assert.equal(institutionPenalty2026('existing','2026-07-01',status),null);
 assert.equal(institutionPenalty2026('toString','2026-07-01','repeat'),null);
 for(const section of ['195י','195יד']){
  assert.equal(SECTION_GUIDES[section].status,'partial');
  assert.ok(SECTION_GUIDES[section].links.some(([,route])=>route==='year-end/collection/institution'));
 }
});

test('institutional penalties select the published base for the operative amount year',()=>{
 const table={2023:[5440,54390,27190],2024:[5620,56210,28100],2025:[5810,58130,29070],2026:[5950,59500,29750]};
 for(const [year,rates] of Object.entries(table)){
  for(const [index,branch] of ['existing','prospective','transmission'].entries()){
   const base=rates[index];
   assert.deepEqual(institutionPenaltyAmount(branch,`${year}-01-01`,'ordinary'),{base,repeatAddition:0,total:base});
   assert.deepEqual(institutionPenaltyAmount(branch,`${year}-12-31`,'repeat'),{base,repeatAddition:base,total:2*base});
  }
 }
 assert.equal(institutionPenaltyAmount('existing','2022-12-31','ordinary'),null);
 assert.equal(institutionPenaltyAmount('existing','2027-01-01','ordinary'),null);
 assert.equal(institutionPenaltyAmount('existing','2025-02-29','ordinary'),null);
});
test('Official2025guide salary cap uses supplied14230 afterpersonalcredits: exact4743.3333, printed4743',()=>{const r=ordinaryForeignCredit(p);near(r.ratio,1/3);near(r.cap,14230/3);near(r.creditUsed,4743.333333333333);near(r.currentExcess,15256.666666666666);assert.equal(Math.round(r.creditUsed),4743);assert.equal(Math.round(r.currentExcess),15257);assert.equal(r.remainingBasketTax,0);assert.equal(r.currentExcessOriginYear,2025);assert.equal(r.currentExcessLastOrdinaryUseYear,2030);});
test('Oldest eligible excess is consumed before current foreign tax and origins never reset',()=>{const r=ordinaryForeignCredit({...p,cohorts:[{originYear:2023,adjustedAmount:3000},{originYear:2020,adjustedAmount:3000}]});assert.deepEqual(r.old.map(c=>c.originYear),[2020,2023]);assert.equal(r.old[0].used,3000);near(r.old[1].used,r.cap-3000);near(r.old[1].closingAmount,6000-r.cap);assert.equal(r.currentCreditUsed,0);assert.equal(r.currentExcess,20000);assert.equal(r.old[0].lastOrdinaryUseYear,2025);assert.equal(r.old[0].windowEndsThisYear,true);assert.equal(r.old[1].lastOrdinaryUseYear,2028);});
test('Published historical FIFO amounts reproduce ordering only after independently supplying the cap, not historical company eligibility',()=>{const r=ordinaryForeignCredit({...p,worldOrdinaryIncome:200000,foreignBasketIncome:100000,israeliOrdinaryTax:50400,currentForeignTax:21000,cohorts:[{originYear:2022,adjustedAmount:32400}]});assert.equal(r.cap,25200);assert.equal(r.oldCreditUsed,25200);assert.equal(r.old[0].closingAmount,7200);assert.equal(r.currentCreditUsed,0);assert.equal(r.currentExcess,21000);});
test('Current credit uses only residual cap; an unfilled basket is not an overall tax/refund result',()=>{const r=ordinaryForeignCredit({...p,israeliOrdinaryTax:30000,currentForeignTax:4000,cohorts:[{originYear:2024,adjustedAmount:3000}]});assert.equal(r.cap,10000);assert.equal(r.creditUsed,7000);assert.equal(r.remainingBasketTax,3000);assert.equal(r.currentExcess,0);for(const k of ['certifiedCredit','certifiedCarryForward','finalAnnualTax','refund','paymentDeadline'])assert.equal(r[k],null);});
test('Zero cap preserves supplied unconsumed eligible amounts without creating a refund',()=>{const r=ordinaryForeignCredit({...p,worldOrdinaryIncome:0,foreignBasketIncome:0,israeliOrdinaryTax:0,cohorts:[{originYear:2020,adjustedAmount:100}]});assert.equal(r.ratio,0);assert.equal(r.creditUsed,0);assert.equal(r.currentExcess,20000);assert.equal(r.old[0].closingAmount,100);assert.equal(r.old[0].windowEndsThisYear,true);assert.equal(r.refund,null);});
test('Five following tax years include2020for2025 but not2026, and2026is clearly preparation',()=>{assert.doesNotThrow(()=>ordinaryForeignCredit({...p,cohorts:[{originYear:2020,adjustedAmount:1}]}));assert.throws(()=>ordinaryForeignCredit({...p,year:2026,cohorts:[{originYear:2020,adjustedAmount:1}]}));assert.equal(ordinaryForeignCredit({...p,year:2026,cohorts:[{originYear:2021,adjustedAmount:1}]}).preparationOnly,true);});
test('Duplicate, target/future, too-old, malformed and too-many cohorts fail explicitly',()=>{for(const cohorts of [[{originYear:2025,adjustedAmount:1}],[{originYear:2019,adjustedAmount:1}],[{originYear:2023,adjustedAmount:1},{originYear:2023,adjustedAmount:2}],[{originYear:'2023',adjustedAmount:1}],[{originYear:2023,adjustedAmount:-1}],Array(6).fill({originYear:2023,adjustedAmount:1}),null,undefined])assert.throws(()=>ordinaryForeignCredit({...p,cohorts}));});
test('Invalid ordinary bases, unsupported years, monetary coercions and truthy confirmations fail',()=>{assert.throws(()=>ordinaryForeignCredit({...p,foreignBasketIncome:150001}));assert.throws(()=>ordinaryForeignCredit({...p,worldOrdinaryIncome:0,foreignBasketIncome:0}));for(const year of [2024,2027,'2025',undefined])assert.throws(()=>ordinaryForeignCredit({...p,year}));for(const k of ['worldOrdinaryIncome','foreignBasketIncome','israeliOrdinaryTax','currentForeignTax'])for(const v of [-1,NaN,Infinity,null,'100',1e9+1])assert.throws(()=>ordinaryForeignCredit({...p,[k]:v}));for(const k of ['recordsVerified','scopeVerified'])for(const v of [false,1,'true',null,undefined])assert.throws(()=>ordinaryForeignCredit({...p,[k]:v}));});
test('Credit totals conserve cap and each original cohort over cap boundaries without rounding',()=>{for(const tax of [0,.01,100,14230,30000,1e8])for(const currentForeignTax of [0,.001,10000,1e8]){const r=ordinaryForeignCredit({...p,israeliOrdinaryTax:tax,currentForeignTax,cohorts:[{originYear:2021,adjustedAmount:123.456789},{originYear:2024,adjustedAmount:9876.54321}]});near(r.creditUsed+r.remainingBasketTax,r.cap,1e-6);near(r.currentCreditUsed+r.currentExcess,currentForeignTax,1e-6);for(const c of r.old)near(c.used+c.closingAmount,c.adjustedAmount);assert.ok(r.creditUsed<=r.cap+1e-8);}const cs=Object.freeze([Object.freeze({originYear:2024,adjustedAmount:123.456789})]);assert.doesNotThrow(()=>ordinaryForeignCredit({...p,cohorts:cs}));});
test('195A exact proportions reconcile guide combined additions without adopting rounded87percent result',()=>{const r=allocateTaxpayerDebt(d);assert.equal(r.years[0].applied,2500);assert.equal(r.years[1].applied,7500);near(r.years[1].allocation.principal,6521.739130434783);near(r.years[1].allocation.interest+r.years[1].allocation.indexation,978.2608695652174);assert.notEqual(r.years[1].allocation.principal,6525);assert.equal(r.remaining,4000);});
test('Year ordering is independent of input order and a partial first debt prevents later allocation',()=>{const r=allocateTaxpayerDebt({...d,debts:[...debts].reverse(),payment:1000});assert.deepEqual(r.years.map(y=>y.year),[2023,2024]);assert.deepEqual(r.years.map(y=>y.applied),[1000,0]);assert.equal(r.years[0].allocation.principal,800);assert.equal(r.years[0].allocation.interest,100);assert.equal(r.years[0].allocation.indexation,100);});
test('A verified designated year receives the proportional payment and leaves the other year unchanged',()=>{
 const result=allocateTaxpayerDebt({...d,designatedYear:2024,payment:5750});
 assert.equal(result.designatedYear,2024);
 assert.deepEqual(result.years.map(year=>year.applied),[0,5750]);
 assert.deepEqual(result.years[1].allocation,{principal:5000,interest:375,indexation:375});
 assert.equal(result.years[0].remaining,2500);
 assert.throws(()=>allocateTaxpayerDebt({...d,designatedYear:2024,payment:11500.01}),/exceeds the designated year/);
 assert.throws(()=>allocateTaxpayerDebt({...d,designatedYear:2025,payment:0}),/designated tax year/);
});
test('Withholding allocation starts with the earliest debt irrespective of entry order or year',()=>{
 const debts=[{arose:'2025-04-12',principal:400,interest:50,indexation:50},{arose:'2025-02-19',principal:80,interest:10,indexation:10}];
 const result=allocateWithholdingDebt({debts,capacity:'unspecified',payment:300,confirmed:true});
 assert.deepEqual(result.allocations.map(({number,applied})=>[number,applied]),[[2,100],[1,200]]);
 assert.deepEqual(result.allocations[1].allocation,{principal:160,interest:20,indexation:20});
 assert.equal(result.remaining,300);
 assert.deepEqual(allocateWithholdingDebt({debts,capacity:'withholding',payment:300,confirmed:true}).allocations,result.allocations);
});

test('Partial coverage of same-day withholding debts requires an established order',()=>{
 const a={arose:'2026-08-10',principal:.1,interest:.2,indexation:0};
 const b={...a,principal:.2,interest:0};
 const input={debts:[a,b],capacity:'withholding',confirmed:true};
 assert.equal(allocateWithholdingDebt({...input,payment:.5}).remaining,0);
 assert.throws(()=>allocateWithholdingDebt({...input,payment:.2}),/partly covers multiple debts/);
 assert.throws(()=>allocateWithholdingDebt({...input,payment:.51}),/exceeds the listed/);
 assert.throws(()=>allocateWithholdingDebt({...input,capacity:'taxpayer',payment:0}),/Verify the capacity/);
 assert.throws(()=>allocateWithholdingDebt({...input,payment:.001}),/nearest agora/);
 assert.throws(()=>allocateWithholdingDebt({...input,debts:[{...a,arose:'2026-02-29'}],payment:0}),/verified date/);
});
test('Empty-valued debt, zero payment and complete allocation do not divide by zero or invent settlement',()=>{const r=allocateTaxpayerDebt({...d,debts:[{year:2020,principal:0,interest:0,indexation:0}],payment:0});assert.equal(r.remaining,0);assert.deepEqual(r.years[0].allocation,{principal:0,interest:0,indexation:0});const full=allocateTaxpayerDebt({...d,payment:14000});assert.equal(full.remaining,0);for(const k of ['actualPosting','settlement','payoffQuote','interestAccrual','deadline'])assert.equal(full[k],null);});
test('Allocation conserves payments and all categories over boundary/fractional scenarios',()=>{for(const payment of [0,.01,2500,2500.01,10000,13999.999,14000]){const r=allocateTaxpayerDebt({...d,payment});near(r.years.reduce((s,y)=>s+y.applied,0),payment);for(const y of r.years){near(Object.values(y.allocation).reduce((s,n)=>s+n,0),y.applied);near(Object.values(y.closing).reduce((s,n)=>s+n,0),y.remaining);near(y.applied+y.remaining,y.opening);}}const rs=Object.freeze(debts.map(d=>Object.freeze({...d})));assert.doesNotThrow(()=>allocateTaxpayerDebt({...d,debts:rs}));});
test('Allocation rejects duplicate/out-of-scope years, omitted amounts, overpayment and unverified scope',()=>{for(const payment of [-1,14000.01,NaN,Infinity,'100',null])assert.throws(()=>allocateTaxpayerDebt({...d,payment}));for(const debts of [[],Array(7).fill(d.debts[0]),[d.debts[0],d.debts[0]],[{year:2027,principal:1,interest:0,indexation:0}],[{year:2023,principal:1}],[{year:'2023',principal:1,interest:0,indexation:0}]])assert.throws(()=>allocateTaxpayerDebt({...d,debts}));for(const k of ['recordsVerified','scopeVerified'])for(const v of [false,1,'true',undefined])assert.throws(()=>allocateTaxpayerDebt({...d,[k]:v}));});
test('All101captured PartXIV entries now have scoped explanations while comprehensive flags stay pending',async()=>{const law=JSON.parse(await readFile(new URL('../dist/legal/ordinance.json',import.meta.url))),plan=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url))),es=law.entries.filter(e=>e.partId==='part-14');assert.equal(es.length,101);assert.equal(Object.keys(COLLECTION_EXPLANATIONS).length,41);assert.equal(Object.keys(FOREIGN_CREDIT_EXPLANATIONS).length,28);for(const e of es){assert.ok(EXPLANATIONS[e.number],e.number);const c=plan.entries.find(c=>c.id===e.id);for(const k of ['comprehensiveLegalReview','comprehensiveRegulationsReview','comprehensiveEffectiveDateReview'])assert.equal(c[k],'pending');}for(const k of ['195א','204','205א'])assert.equal(SECTION_GUIDES[k].status,'partial');assert.equal(Object.keys(COLLECTION_ROUTES).length,12);});
test('Eight official/reused source records preserve exact hashes and distinct relative-path bases',async()=>{for(const [path,prefix] of [['research/foreign-credit/sources.json','research/foreign-credit/'],['research/collection/sources.json','']]){const inv=JSON.parse(await readFile(new URL('../'+path,import.meta.url)));assert.equal(inv.documents.length,4);for(const d of inv.documents){const bytes=await readFile(new URL('../'+prefix+d.file,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),d.sha256);if(d.bytes)assert.equal(bytes.length,d.bytes);}}});
test('Actual2025annexes and response routes stay separate; no future form or current188amount is invented',()=>{assert.deepEqual(filterForms(FORMS,{goal:'foreign-credit'}).map(f=>f.id),['1323','1214','1324','1301']);assert.equal(filterForms(FORMS,{goal:'collection'}).length,4);assert.deepEqual(filterForms(FORMS,{goal:'financial-services'}).map(f=>f.id),['FSPREPORT']);assert.equal(FORMS.length,114);assert.equal(new Set(FORMS.map(f=>f.id)).size,FORMS.length);assert.match(SOURCES.foreignIndividualAnnex.url,/1324/);assert.match(COLLECTION_EXPLANATIONS['188'].paragraphs.join(' '),/not verified\s*2026/);assert.match(COLLECTION_EXPLANATIONS['191'].paragraphs.join(' '),/2029/);assert.match(EXPLANATIONS['187'].paragraphs.join(' '),/59A.*159A/);});
test('Target-year UI clears indexed opening cohorts and allocation validates unique years/complete snapshot',async()=>{const foreign=await readFile(new URL('../dist/foreign-credit-workspace.mjs',import.meta.url),'utf8'),debt=await readFile(new URL('../dist/collection-workspace.mjs',import.meta.url),'utf8');assert.match(foreign,/foreignCreditYear'\)\.addEventListener\('change',\(\)=>\{years\(\);unconfirm\(\)/);assert.match(foreign,/origin-year|origin year/);assert.match(debt,/Each taxpayer debt year must be unique/);assert.match(debt,/rs\.length>=6/);assert.match(debt,/No payment, arrangement or posting made/);});

test('Ordinary foreign tax payment timing includes the last day and directs later payments to same-source review',()=>{
 const p={incomeYear:2025,ordinaryPaymentVerified:true};
 const onBoundary=foreignCreditPaymentYear({...p,paidOn:'2027-12-31'});
 assert.deepEqual(onBoundary,{incomeYear:2025,paidOn:'2027-12-31',windowEnds:'2027-12-31',paymentYear:2027,withinWindow:true,reviewYear:2025,sameSourcePaymentYearReview:false});
 const after=foreignCreditPaymentYear({...p,paidOn:'2028-01-01'});
 assert.equal(after.reviewYear,2028);
 assert.equal(after.withinWindow,false);
 assert.equal(after.sameSourcePaymentYearReview,true);
 assert.equal(foreignCreditPaymentYear({...p,incomeYear:2024,paidOn:'2024-02-29'}).reviewYear,2024);
 for(const change of [{incomeYear:'2025'},{incomeYear:2023},{ordinaryPaymentVerified:false},{paidOn:'2026-02-29'},{paidOn:'2027-12-32'},{paidOn:'2027-12-31T00:00:00Z'}]){
  assert.throws(()=>foreignCreditPaymentYear({...p,paidOn:'2027-12-31',...change}),RangeError);
 }
});
