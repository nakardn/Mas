import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {annualLedger,annualPrizeBaseline,payerLedger,nationalInsuranceReporting2025,nationalInsuranceBenefitSpread} from '../dist/annual-ledger.mjs';
import {prizeLedger,prizeCSV} from '../dist/prizes.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} ≠ ${b}`);
test('the official 2025 maternity example apportions gross and withholding to the same paid days',()=>{
 const input={kind:'maternity',receiptYear:2025,direction:'previous',gross:84000,withheld:21000,receiptDays:44,otherDays:61,verified:true};
 const r=nationalInsuranceBenefitSpread(input);
 assert.deepEqual(r.cash,{year:2025,gross:84000,withheld:21000});
 assert.deepEqual(r.rows,[{year:2024,days:61,gross:48800,withheld:12200},{year:2025,days:44,gross:35200,withheld:8800}]);
 const forward=nationalInsuranceBenefitSpread({...input,direction:'next',receiptDays:61,otherDays:44});
 assert.deepEqual(forward.rows,[{year:2025,days:61,gross:48800,withheld:12200},{year:2026,days:44,gross:35200,withheld:8800}]);
 const rounded=nationalInsuranceBenefitSpread({...input,gross:100.01,withheld:5.01,receiptDays:1,otherDays:1});
 assert.deepEqual(rounded.rows.map(x=>[x.gross,x.withheld]),[[50.01,2.51],[50,2.5]]);
});
test('reserve pay supports the prior-year path and leaves forward spreading for review',()=>{
 const input={kind:'reserve',receiptYear:2025,direction:'previous',gross:5000,withheld:1000,receiptDays:0,otherDays:10,verified:true};
 assert.deepEqual(nationalInsuranceBenefitSpread(input).rows,[{year:2024,days:10,gross:5000,withheld:1000},{year:2025,days:0,gross:0,withheld:0}]);
 const future=nationalInsuranceBenefitSpread({...input,direction:'next'});
 assert.equal(future.status,'review');assert.deepEqual(future.rows,[]);assert.equal(future.cash.gross,5000);
 for(const inputChanges of [{verified:false},{otherDays:367},{kind:'maternity'},{withheld:5000.01},{receiptYear:2023}]) {
  assert.throws(()=>nationalInsuranceBenefitSpread({...input,...inputChanges}),RangeError);
 }
});
test('2025 National Insurance reporting preserves fields and excludes amounts already in Form 106',()=>{
 const p={kind:'employee',person:'registered',certifiedAmount:12000.52,includedIn106:8000.11,verified:true};
 assert.deepEqual(nationalInsuranceReporting2025(p),{route:'employee',field:'194',reportingAmount:4000.41});
 assert.equal(nationalInsuranceReporting2025({...p,person:'other'}).field,'196');
 assert.deepEqual(nationalInsuranceReporting2025({...p,includedIn106:p.certifiedAmount}),{route:'included-in-106',field:null,reportingAmount:0});
 for (const [kind,person,field] of [['self-employed','registered','250'],['self-employed','other','270'],['exempt-pension','other','209']]) {
  assert.deepEqual(nationalInsuranceReporting2025({...p,kind,person,includedIn106:0}),{route:kind,field,reportingAmount:12000.52});
 }
 for (const changes of [{verified:false},{kind:'unknown'},{includedIn106:12000.53},{kind:'exempt-pension'},{certifiedAmount:0}]) {
  assert.throws(()=>nationalInsuranceReporting2025({...p,...changes}),RangeError);
 }
});
const payer=(key='payer-1',taxable=216000,insured=taxable,pension=12960,withheld=23206.2)=>({key,classification:'employment',mode:'annual',certificate:{taxable,insured,pension,withheld},recordsVerified:true});
const basic={year:2026,payers:[payer()],monthlyPoints:Array(12).fill(2.25),pensionMode:'standard',donations:0,scopeVerified:true,pointsVerified:true,noDuplicateReliefVerified:true};
const pensionInputs={year:2026,route:'ordinary',creditRegime:'ordinary',age50:false,wage:200000,insured:160000,other:0,business:0,standalone:3000,payroll:0,life:0,survivor:0,totalForMember:3000,memberReference:26436,memberStatusVerified:false,deduction:'maximum',creditBasis:'income',allocationMode:'pension-only',allocations:{first:{payroll:0,independent:0,life:0,survivor:0},second:{payroll:0,independent:0,life:0,survivor:0}},postUninsured:0,salaryBaseVerified:false,extraBase:0,noDisabilityDeductionVerified:false,annualSalary:false,points:2.25,withheld:0,annualScopeVerified:false,recordsVerified:true,scopeVerified:true};
const careInputs={year:2026,taxableIncome:216000,taxAvailable:1000,claimantVerified:true,baseVerified:true,capacityVerified:true,coordinationVerified:true,relatives:[{key:'person-1',relationship:'child',household:'single',selection:'care',ownIncome:0,spouseIncome:0,carePayments:40000,incomeVerified:true,careEligibilityVerified:true,pointsEligibilityVerified:true,annualPointsVerified:true}]};

test('2025 Form 134 uses original wages and applies the separate signed adjustment and employee deduction once',()=>{
 const payers=[payer('payer-1',100000,70000,0,10000),payer('payer-2',100000,80000,0,8000)];
 const input={...basic,year:2025,payers,pensionMode:'none'};
 const form134={year:2025,verified:true,certificateEmployment:200000,wageAdjustment:0,employeeDeduction:5000};
 const official=annualLedger({...input,form134});
 assert.equal(official.earnedTaxableIncome,195000);
 assert.equal(official.totalDeductions,5000);
 assert.equal(official.withheld,18000);
 const result=annualLedger({...input,form134:{...form134,wageAdjustment:-1250}});
 assert.equal(result.payers.employment,200000);
 assert.equal(result.form134.reportedEmployment,198750);
 assert.equal(result.form134.netEmployment,193750);
 assert.equal(result.taxableIncome,193750);
 assert.equal(result.surcharge.totalTaxable,193750);
 assert.equal(result.withheld,18000);
 const sameNet=annualLedger({...input,payers:[payer('payer-1',93750,70000,0,10000),payers[1]]});
 near(result.modeledTax,sameNet.modeledTax);
 near(result.estimatedBalance,sameNet.estimatedBalance);
 assert.equal(annualLedger({...input,form134:{...form134,wageAdjustment:6000}}).earnedTaxableIncome,201000);
 assert.throws(()=>annualLedger({...input,form134:{...form134,certificateEmployment:193750}}),/must match/);
 assert.throws(()=>annualLedger({...input,form134:{...form134,verified:false}}),/Verify the completed/);
 assert.throws(()=>annualLedger({...input,year:2024,form134}),/2025 Form 134/);
 assert.throws(()=>annualLedger({...input,form134:{...form134,wageAdjustment:-200001}}),/exceed the original/);
 assert.throws(()=>annualLedger({...input,pensionMode:'standard',form134:{...form134,employeeDeduction:60000}}),/reported insured pay/);
 const withPension=annualLedger({...input,pensionMode:'selected',payers,
  pensionInputs:{...pensionInputs,year:2025,wage:195000,insured:150000},form134});
 assert.equal(withPension.earnedTaxableIncome,195000-withPension.deduction);
});

test('two jobs share one annual youth point and preserve the actual withholding',()=>{
 const partTime={...basic,payers:[payer('payer-1',50000,50000,0,600),payer('payer-2',30000,30000,0,300)],pensionMode:'none'};
 for(const year of [2024,2025,2026]){
  const r=annualLedger({...partTime,year,youthBirthYear:year-16});
  assert.deepEqual(r.youth,{ageReached:16,points:1,nominalCredit:2904,ordinaryTaxReduction:1466});
  assert.deepEqual(r.monthlyPoints,basic.monthlyPoints);
  assert.equal(r.pointsNominal,6534);
  assert.equal(r.nominalCredits,9438);
  assert.equal(r.modeledTax,0);
  assert.equal(r.withheld,900);
  assert.equal(r.estimatedBalance,900);
  assert.equal(annualLedger({...partTime,year,youthBirthYear:year-17}).modeledTax,0);
  near(annualLedger({...partTime,year}).modeledTax,1466);
  assert.throws(()=>annualLedger({...partTime,year,youthBirthYear:year-18}),/turns 16 or 17/);
 }
 const lowPay=annualLedger({...partTime,youthBirthYear:2010,payers:[payer('payer-1',50000,50000,0,600)]});
 assert.equal(lowPay.youth.ordinaryTaxReduction,0);
 const fullCredit=annualLedger({...basic,youthBirthYear:2010});
 assert.equal(fullCredit.youth.ordinaryTaxReduction,2904);
});

test('the ledger detects a youth point already included by a linked family route',()=>{
 const inputs={...basic,youthBirthYear:2010};
 assert.throws(()=>annualLedger({...inputs,noDuplicateReliefVerified:false}),/duplicated relief/);
 assert.throws(()=>annualLedger({...inputs,marriageInputs:{}}),/section 41/);
 const familyInputs={
  year:2026,assessment:'individual',spouseRoute:'none',scopeVerified:true,recordsVerified:true,allocationVerified:true,
  add37:false,childAllowance:false,remarried:false,youth:true,youthVerified:true,birthYear:2010,taxAvailable:1500,
 };
 assert.throws(()=>annualLedger({...inputs,familyInputs}),/linked family worksheet already checks the youth point/);
 assert.equal(annualLedger({...basic,familyInputs}).familyNominal,2904);
});

test('a documented surtax allocation consumes only unused credits and reconciles both layers',()=>{
 const input={...basic,pensionMode:'none',payers:[payer('payer-1',1000,0,0,0)],monthlyPoints:Array(12).fill(1),
  passiveScopeVerified:true,passiveRecords:[{key:'passive-1',year:2026,kind:'dividend-25',income:800000,withheld:200000,recordsVerified:true}]};
 const pending=annualLedger(input);
 assert.equal(pending.additionalTaxCoordinationPending,true);
 assert.equal(pending.passiveCreditCoordinationPending,true);
 near(pending.remainingUnallocatedCredit,2804);
 const allocation={verified:true,general:1804,capital:1000};
 const complete=annualLedger({...input,additionalTaxCredit:allocation});
 assert.equal(complete.reviewPending,false);
 near(complete.unallocatedCreditAfterSurtax,0);
 near(complete.additionalTaxCredit.generalAfter,579.2);
 near(complete.additionalTaxCredit.capitalAfter,568.8);
 near(complete.modeledTax,201148);
 near(complete.estimatedBalance,-1148);
 assert.deepEqual(annualPrizeBaseline(complete),{year:2026,total:801000,capital:800000});
 const partial=annualLedger({...input,additionalTaxCredit:{...allocation,general:0,capital:0}});
 assert.equal(partial.additionalTaxCoordinationPending,false);
 assert.equal(partial.passiveCreditCoordinationPending,true);
 assert.equal(partial.estimatedBalance,null);
 for(const change of [{verified:false},{general:2500,capital:0},{general:0,capital:1600},{general:2000,capital:1000}]){
  assert.throws(()=>annualLedger({...input,additionalTaxCredit:{...allocation,...change}}),/Confirm the documented|exceeds/);
 }
 assert.throws(()=>annualLedger({...basic,additionalTaxCredit:{...allocation,general:0,capital:0}}),/only when additional tax and unused credits/);
});

test('a completed annual ledger supplies disjoint general and capital income for the prize comparison', () => {
 const ledger=annualLedger({...basic,payers:[payer('payer-1',216000,216000,12960,100000)],
  passiveScopeVerified:true, passiveRecords:[{key:'passive-1',year:2026,kind:'dividend-25',income:710000,withheld:177500,recordsVerified:true}]});
 const baseline=annualPrizeBaseline(ledger);
 assert.deepEqual(baseline,{year:2026,total:926000,capital:710000});
 const result=prizeLedger({year:baseline.year,units:[{id:'unit-1',label:'Recorded prize',gross:50000,
  source:'israel',kind:'cash',capitalClass:'nonpersonal'}], recordsVerified:true, scopeVerified:true, groupingVerified:true,
  baseline:{...baseline,source:'annual-ledger',verified:true}});
 near(result.annual.generalIncrement,969.6);
 near(result.annual.capitalIncrement,415.2);
 assert.equal(result.israeliWithholding,0);
 assert.equal(ledger.withheld,277500);
 assert.ok(prizeCSV(result).includes('"Annual baselineSource","Annual evidence ledger"'));
});
test('the annual prize handoff holds pending results and uses only total income for 2024', () => {
 assert.equal(annualPrizeBaseline(null),null);
 const pending=annualLedger({...basic,donations:207,donationsVerified:true});
 assert.equal(annualPrizeBaseline(pending),null);
 const ledger=annualLedger({...basic,year:2024,passiveScopeVerified:true,
  passiveRecords:[{key:'passive-1',year:2024,kind:'dividend-25',income:1000,withheld:250,recordsVerified:true}]});
 assert.deepEqual(annualPrizeBaseline(ledger),{year:2024,total:217000,capital:0});
});

test('Ordinary listed-share gains and their available withholding enter the annual ledger once',()=>{
 for(const year of [2024,2025,2026]){
  const salaryTax=year===2026?23206.2:25648.2;
  const r=annualLedger({...basic,year,payers:[payer('payer-1',216000,216000,12960,salaryTax)],
   shareSaleInputs:{year,taxableRealGain:34000,withheld:8000,age60:false,scopeVerified:true}});
  near(r.shareSales.taxBeforeCredits,8500);
  near(r.taxableIncome,250000);
  near(r.surcharge.capitalTaxable,34000);
  near(r.withheld,salaryTax+8000);
  near(r.estimatedBalance,-500);
 }
});

test('The age-60 gain uses remaining bands and flags material mixed-investment ordering',()=>{
 const shareSaleInputs={year:2026,taxableRealGain:24000,withheld:6000,age60:true,scopeVerified:true};
 const r=annualLedger({...basic,shareSaleInputs});
 near(r.shareSales.taxBeforeCredits,5400);
 assert.deepEqual(r.shareSales.bands.map(({base,rate})=>[base,rate]),[[12000,.20],[12000,.25]]);
 near(r.estimatedBalance,600);
 const mixed=annualLedger({...basic,shareSaleInputs,passiveScopeVerified:true,
  passiveRecords:[{key:'passive-1',year:2026,kind:'dividend-25',income:1000,withheld:250,recordsVerified:true}]});
 near(mixed.shareSales.minimum,5400);
 near(mixed.shareSales.maximum,5450);
 near(mixed.withheld,29456.2);
 assert.equal(mixed.shareSales.orderingPending,true);
 assert.equal(mixed.estimatedBalance,null);
 assert.throws(()=>annualLedger({...basic,shareSaleInputs:{...shareSaleInputs,scopeVerified:false}}),/Verify the listed-share route/);
});

test('Indexed interest and share gains share capped bands without a prescribed split',()=>{
 const indexed={key:'passive-1',year:2026,kind:'bank-interest-25',income:12000,withheld:3000,recordsVerified:true};
 const input={...basic,passiveScopeVerified:true,passiveRecords:[indexed],
  shareSaleInputs:{year:2026,taxableRealGain:12000,withheld:3000,age60:true,scopeVerified:true}};
 const r=annualLedger(input);
 assert.equal(r.shareSales.taxBeforeCredits,null);
 assert.equal(r.bankInterestRate.indexed.taxBeforeCredits,null);
 near(r.sharedCappedInvestment.taxBeforeCredits,5400);
 near(r.investmentTaxBeforeCredits,5400);
 near(r.estimatedBalance,600);
 assert.equal(r.reviewPending,false);

 const dividend={...indexed,key:'passive-2',kind:'dividend-25',income:1000,withheld:250};
 const pending=annualLedger({...input,passiveRecords:[indexed,dividend]});
 near(pending.sharedCappedInvestment.minimum,5400);
 near(pending.sharedCappedInvestment.maximum,5450);
 assert.equal(pending.estimatedBalance,null);

 const bounded=annualLedger({...input,passiveRecords:[{...indexed,income:3000,withheld:750},dividend],
  shareSaleInputs:{...input.shareSaleInputs,taxableRealGain:3000,withheld:750}});
 near(bounded.sharedCappedInvestment.taxBeforeCredits,1200);
 near(bounded.investmentTaxBeforeCredits,1450);
 near(bounded.estimatedBalance,300);
});

test('The shared capped calculation retains unresolved tax on unindexed interest',()=>{
 const r=annualLedger({...basic,payers:[payer('payer-1',100000,0,0,0)],pensionMode:'none',passiveScopeVerified:true,
  passiveRecords:[
   {key:'passive-1',year:2026,kind:'bank-interest-25',income:1000,withheld:250,recordsVerified:true},
   {key:'passive-2',year:2026,kind:'bank-interest-15',income:1000,withheld:150,recordsVerified:true}
  ],
  shareSaleInputs:{year:2026,taxableRealGain:1000,withheld:250,age60:true,scopeVerified:true}});
 near(r.sharedCappedInvestment.taxBeforeCredits,280);
 assert.equal(r.bankInterestRate.unindexed.rateReview,true);
 assert.equal(r.investmentTaxBeforeCredits,null);
 assert.equal(r.estimatedBalance,null);
});

test('A large gain enters both additional-tax bases from 2025 onward',()=>{
 const r=annualLedger({...basic,shareSaleInputs:{year:2026,taxableRealGain:800000,withheld:200000,age60:false,scopeVerified:true}});
 near(r.additionalTax,8833.2);
 near(r.capitalAdditionalTax,1568.8);
 near(r.estimatedBalance,-10402);
});

test('Available current and carried losses reduce listed-share gains before annual tax',()=>{
 for(const year of [2024,2025,2026]){
  const salaryTax=year===2026?23206.2:25648.2;
  const shareSaleInputs={year,taxableRealGain:30000,withheld:6000,age60:false,scopeVerified:true,
   lossInputs:{currentLoss:4000,carriedLoss:6000,originYear:2023,order:'carried-first',scopeVerified:true,priorReturnsVerified:true}};
  const input={...basic,year,payers:[payer('payer-1',216000,216000,12960,salaryTax)],shareSaleInputs};
  const r=annualLedger(input);
  near(r.shareSales.taxableRealGain,20000);
  near(r.shareSales.losses.used,10000);
  near(r.shareSales.taxBeforeCredits,5000);
  near(r.surcharge.capitalTaxable,20000);
  near(r.estimatedBalance,1000);
  assert.deepEqual(r.shareSales.losses.losses.map(({kind})=>kind),['carried','security']);
  for(const change of [{originYear:year},{priorReturnsVerified:false},{scopeVerified:false},{order:''}]){
   assert.throws(()=>annualLedger({...input,shareSaleInputs:{...shareSaleInputs,lossInputs:{...shareSaleInputs.lossInputs,...change}}}),RangeError);
  }
 }
});

test('Share losses preserve the unused pool identities and flag a possible dividend offset',()=>{
 const shareSaleInputs={year:2026,taxableRealGain:10000,withheld:2500,age60:false,scopeVerified:true,
  lossInputs:{currentLoss:10000,carriedLoss:10000,originYear:2025,order:'carried-first',scopeVerified:true,priorReturnsVerified:true}};
 const dividend={key:'passive-1',year:2026,kind:'dividend-25',income:2000,withheld:500,recordsVerified:true};
 const input={...basic,passiveScopeVerified:true,passiveRecords:[dividend],shareSaleInputs};
 const pending=annualLedger(input);
 near(pending.shareSales.taxableRealGain,0);
 near(pending.shareSales.losses.unusedCurrentLoss,10000);
 assert.equal(pending.shareSales.losses.approvedCarryForward,null);
 assert.equal(pending.shareLossCoordinationPending,true);
 assert.equal(pending.estimatedBalance,null);
 const precise=annualLedger({...input,shareSaleInputs:{...shareSaleInputs,lossInputs:{...shareSaleInputs.lossInputs,order:'current-first'}}});
 near(precise.shareSales.losses.unusedCurrentLoss,0);
 near(precise.shareSales.losses.losses.find(row=>row.kind==='carried').remaining,10000);
 assert.equal(precise.shareLossCoordinationPending,false);
 near(precise.estimatedBalance,2500);
});

test('Only current securities losses offset selected 25% dividends after listed-share gains',()=>{
 const shareSaleInputs={year:2026,taxableRealGain:10000,withheld:2500,age60:false,scopeVerified:true,
  lossInputs:{currentLoss:3000,carriedLoss:10000,originYear:2025,order:'carried-first',scopeVerified:true,priorReturnsVerified:true}};
 const dividend={key:'passive-1',year:2026,kind:'dividend-25',income:4000,withheld:1000,recordsVerified:true,lossEligible:true};
 const deposit={...dividend,key:'passive-2',kind:'bank-interest-15',income:1000,withheld:150,lossEligible:false};
 const input={...basic,passiveScopeVerified:true,passiveRecords:[dividend,deposit],shareSaleInputs};
 const r=annualLedger(input);
 near(r.shareSales.taxableRealGain,0);
 near(r.dividendLossOffset,3000);
 near(r.passive.income,5000);
 near(r.passiveTaxable,2000);
 near(r.passiveTaxBeforeCredits,400);
 near(r.surcharge.capitalTaxable,2000);
 near(r.passive.availableWithholding,1150);
 near(r.estimatedBalance,3250);
 assert.equal(r.shareSales.losses.steps.find(step=>step.incomeId==='ordinary-dividend').lossId,'current-share-loss');
 assert.throws(()=>annualLedger({...input,shareSaleInputs:null}),/current-year securities losses/);
 assert.throws(()=>annualLedger({...input,passiveRecords:[{...dividend,kind:'dividend-30'}]}),/Only verified ordinary 25% dividends/);
});

test('Dividend losses reduce the taxable additional-tax base and leave withholding intact',()=>{
 const r=annualLedger({...basic,payers:[payer('payer-1',700000,0,0,0)],pensionMode:'none',passiveScopeVerified:true,
  passiveRecords:[{key:'passive-1',year:2026,kind:'dividend-25',income:30000,withheld:7500,recordsVerified:true,lossEligible:true}],
  shareSaleInputs:{year:2026,taxableRealGain:20000,withheld:0,age60:false,scopeVerified:true,
   lossInputs:{currentLoss:25000,scopeVerified:true}}});
 near(r.dividendLossOffset,5000);
 near(r.surcharge.totalTaxable,725000);
 near(r.additionalTax,103.2);
 near(r.withheld,7500);
});

test('Eligible bond interest uses its net base and the selected offset order with dividends',()=>{
 const p={...basic,payers:[payer('payer-1',180000,0,0,0)],pensionMode:'none',passiveScopeVerified:true,
  passiveRecords:[
   {key:'passive-1',year:2026,kind:'security-interest-25',income:16000,withheld:4000,recordsVerified:true,lossEligible:true},
   {key:'passive-2',year:2026,kind:'dividend-25',income:4000,withheld:1000,recordsVerified:true,lossEligible:true}
  ],
  shareSaleInputs:{year:2026,taxableRealGain:0,withheld:0,age60:true,scopeVerified:true,lossInputs:{currentLoss:3000,scopeVerified:true}}};
 const calculate=investmentOrder=>annualLedger({...p,shareSaleInputs:{...p.shareSaleInputs,
  lossInputs:{...p.shareSaleInputs.lossInputs,investmentOrder}}});
 assert.throws(()=>calculate(''),/remaining securities losses offset/);
 const interestFirst=calculate('interest-first'),dividendsFirst=calculate('dividend-first');
 near(interestFirst.securityInterestLossOffset,3000);
 near(interestFirst.bankInterestRate.indexed.interest,13000);
 near(interestFirst.passiveTaxBeforeCredits,3600);
 near(dividendsFirst.dividendLossOffset,3000);
 near(dividendsFirst.passiveTaxBeforeCredits,3450);
 for(const r of [interestFirst,dividendsFirst]){
  near(r.surcharge.capitalTaxable,17000);
  near(r.withheld,5000);
  assert.equal(r.reviewPending,false);
 }
});

test('Fully offset bond interest leaves withholding available and never offsets a bank deposit',()=>{
 const r=annualLedger({...basic,passiveScopeVerified:true,
  passiveRecords:[{key:'passive-1',year:2026,kind:'security-interest-25',income:1000,withheld:250,recordsVerified:true,lossEligible:true}],
  shareSaleInputs:{year:2026,taxableRealGain:0,withheld:0,age60:true,scopeVerified:true,lossInputs:{currentLoss:2000,scopeVerified:true}}});
 near(r.securityInterestLossOffset,1000);
 near(r.passiveTaxBeforeCredits,0);
 near(r.estimatedBalance,250);
 assert.equal(r.bankInterestRate,null);
 assert.throws(()=>annualLedger({...basic,passiveScopeVerified:true,passiveRecords:[
  {key:'passive-1',year:2026,kind:'bank-interest-25',income:1000,withheld:250,recordsVerified:true,lossEligible:true}
 ]}),/Only verified ordinary 25% dividends and eligible bond interest/);
});

test('Residential rent joins the annual ledger at 10% after the official ₪90,000 deduction cap',()=>{
 const rentalInputs={year:2026,gross:100000,tenantRelief:true,qualifyingPaid:130000,scopeVerified:true,tenantConditionsVerified:true,taxPaid:600};
 const r=annualLedger({...basic,rentalInputs});
 near(r.rental.deduction,90000);
 near(r.rental.base,10000);
 near(r.rental.routeTax,1000);
 near(r.taxableIncome,226000);
 near(r.surcharge.capitalTaxable,10000);
 near(r.modeledTax,24206.2);
 near(r.withheld,23206.2);
 near(r.taxPayments,23806.2);
 near(r.estimatedBalance,-400);
 for(const change of [{year:2025},{scopeVerified:false},{taxPaid:-1},{tenantConditionsVerified:false}])
  assert.throws(()=>annualLedger({...basic,rentalInputs:{...rentalInputs,...change}}),RangeError);
});

test('Unused ordinary credits cannot reduce the section 122 rental tax',()=>{
 const r=annualLedger({...basic,payers:[payer('payer-1',1000,0,0,0)],pensionMode:'none',
  rentalInputs:{year:2026,gross:90000,scopeVerified:true,taxPaid:0}});
 assert.ok(r.unusedAgainstBands>0);
 near(r.ordinaryTaxAfterCredits,0);
 near(r.modeledTax,9000);
 near(r.estimatedBalance,-9000);
 assert.equal(r.reviewPending,false);
});

test('Taxable rental income uses the additional-tax rules for the selected year',()=>{
 for(const year of [2024,2025,2026]){
  const earningsTax=year===2026?23206.2:25648.2;
  const r=annualLedger({...basic,year,payers:[payer('payer-1',216000,216000,12960,earningsTax)],
   rentalInputs:{year,gross:830000,tenantRelief:true,qualifyingPaid:90000,tenantConditionsVerified:true,scopeVerified:true,taxPaid:74000}});
  near(r.rental.routeTax,74000);
  near(r.surcharge.totalTaxable,956000);
  near(r.surcharge.capitalTaxable,740000);
  near(r.additionalTax,7033.2);
  near(r.capitalAdditionalTax,year===2024?0:368.8);
  near(r.estimatedBalance,year===2024?-7033.2:-7402);
 }
});

test('The foreign 15% route applies depreciation once and reconciles only documented Israeli payments',()=>{
 for(const year of [2024,2025,2026]){
  const earningsTax=year===2026?23206.2:25648.2;
  const foreignRentalInputs={year,gross:800000,depreciation:60000,taxPaid:111000,scopeVerified:true};
  const r=annualLedger({...basic,year,payers:[payer('payer-1',216000,216000,12960,earningsTax)],foreignRentalInputs});
  near(r.foreignRent.base,740000);
  near(r.foreignRent.routeTax,111000);
  near(r.foreignRent.foreignCredit,0);
  near(r.surcharge.totalTaxable,956000);
  near(r.surcharge.capitalTaxable,740000);
  near(r.additionalTax,7033.2);
  near(r.capitalAdditionalTax,year===2024?0:368.8);
  near(r.taxPayments,earningsTax+111000);
  near(r.estimatedBalance,year===2024?-7033.2:-7402);
 }
 const foreignRentalInputs={year:2026,gross:100000,depreciation:20000,taxPaid:300,scopeVerified:true};
 const r=annualLedger({...basic,payers:[payer('payer-1',1000,0,0,0)],pensionMode:'none',foreignRentalInputs,
  rentalInputs:{year:2026,gross:40000,taxPaid:4000,scopeVerified:true}});
 assert.ok(r.unusedAgainstBands>0);
 near(r.modeledTax,16000);
 near(r.surcharge.capitalTaxable,120000);
 near(r.rentalTaxPaid,4300);
 near(r.estimatedBalance,-11700);
 for(const invalid of [{year:2025},{gross:0},{depreciation:100001},{taxPaid:-1},{scopeVerified:false}]){
  assert.throws(()=>annualLedger({...basic,foreignRentalInputs:{...foreignRentalInputs,...invalid}}),RangeError);
 }
 assert.throws(()=>annualLedger({...basic,pensionMode:'selected',foreignRentalInputs}),/detailed pension worksheet/);
 const mixed=annualLedger({...basic,foreignRentalInputs:{...foreignRentalInputs,gross:1000,depreciation:0,taxPaid:0},
  shareSaleInputs:{year:2026,taxableRealGain:24000,withheld:6000,age60:true,scopeVerified:true}});
 near(mixed.shareSales.minimum,5400);
 near(mixed.shareSales.maximum,5450);
 assert.equal(mixed.estimatedBalance,null);
});

test('The published mixed rental example joins the annual ledger under two separate rates',()=>{
 // The 2024 Authority guide example 4 identifies ₪29,304 of ordinary rent and ₪71,000 on the 10% route.
 const r=annualLedger({...basic,year:2024,payers:[payer('payer-1',84000,0,0,8400)],pensionMode:'none',monthlyPoints:Array(12).fill(0),
  ordinaryRentalInputs:{year:2024,base:29304,scopeVerified:true,taxPaid:2000,age60:false},
  rentalInputs:{year:2024,gross:71000,scopeVerified:true,taxPaid:7100}});
 near(r.ordinaryRental.rentalTax,9084.24);
 near(r.rental.routeTax,7100);
 near(r.taxableIncome,184304);
 near(r.surcharge.capitalTaxable,100304);
 near(r.rentalTaxPaid,9100);
 near(r.modeledTax,24584.24);
 near(r.estimatedBalance,-7084.24);
});

test('Age-60 bank interest starts after the ordinary rental bands when both are included',()=>{
 const ordinaryRentalInputs={year:2026,base:10000,scopeVerified:true,taxPaid:0,age60:true};
 const passiveRecords=[{key:'passive-1',kind:'bank-interest-25',year:2026,income:8000,withheld:2000,recordsVerified:true}];
 const r=annualLedger({...basic,ordinaryRentalInputs,passiveRecords,passiveScopeVerified:true});
 near(r.ordinaryRental.rentalTax,2000);
 near(r.bankInterestRate.indexed.otherEarned,226000);
 near(r.passiveTaxBeforeCredits,1900);
 near(r.modeledTax,27106.2);
 assert.throws(()=>annualLedger({...basic,ordinaryRentalInputs:{...ordinaryRentalInputs,age60:false},
  passiveRecords,passiveScopeVerified:true,passiveAge60Bands:true}),/same age-60 status/);
});

test('Unused earned-income credit prompts review of ordinary rent credit eligibility',()=>{
 const r=annualLedger({...basic,payers:[payer('payer-1',1000,0,0,0)],pensionMode:'none',
  ordinaryRentalInputs:{year:2026,base:10000,scopeVerified:true,taxPaid:0,age60:false}});
 near(r.ordinaryRental.rentalTax,3100);
 assert.equal(r.ordinaryRentalCreditPending,true);
 assert.equal(r.estimatedBalance,null);
});

test('Verified basic points reduce ordinary rent tax once and preserve the separate 10% charge',()=>{
 for(const [profile,points,nominal] of [['resident',2.25,6534],['resident-woman',2.75,7986]]){
  const r=annualLedger({...basic,payers:[payer('payer-1',1000,0,0,0)],monthlyPoints:Array(12).fill(points),pensionMode:'none',
   ordinaryRentalInputs:{year:2026,base:30000,scopeVerified:true,taxPaid:1000,age60:false,basicCreditProfile:profile},
   rentalInputs:{year:2026,gross:40000,scopeVerified:true,taxPaid:4000}});
  near(r.nominalCredits,nominal);
  near(r.creditsUsedAgainstBands,100);
  near(r.ordinaryRentalBasicCredit.usedAgainstRent,nominal-100);
  near(r.remainingUnallocatedCredit,0);
  near(r.modeledTax,9300-(nominal-100)+4000);
  near(r.estimatedBalance,5000-r.modeledTax);
 }
});

test('Only confirmed basic points are applied when other credits could affect ordinary rent',()=>{
 const input={...basic,payers:[payer('payer-1',1000,0,0,0)],monthlyPoints:Array(12).fill(4.25),pensionMode:'none',
  ordinaryRentalInputs:{year:2026,base:30000,scopeVerified:true,taxPaid:0,age60:false,basicCreditProfile:'resident'}};
 const pending=annualLedger(input);
 near(pending.ordinaryRentalBasicCredit.usedAgainstRent,6434);
 near(pending.remainingUnallocatedCredit,5808);
 assert.equal(pending.ordinaryRentalCreditPending,true);
 assert.equal(pending.estimatedBalance,null);
 const fullyCovered=annualLedger({...input,ordinaryRentalInputs:{...input.ordinaryRentalInputs,base:10000}});
 assert.equal(fullyCovered.ordinaryRentalCreditPending,false);
 near(fullyCovered.modeledTax,0);
 const missing=[...input.monthlyPoints];missing[1]=2;
 assert.throws(()=>annualLedger({...input,monthlyPoints:missing}),/every month/);
});

test('2024 reconciles two salary certificates with pension, study, service and cash-donation credits',()=>{
 const r=annualLedger({...basic,year:2024,payers:[payer('payer-1',120000,120000,7200,15000),payer('payer-2',96000,96000,5760,10000)],
  studyInputs:{year:2024,eligibilityVerified:true,coordinationVerified:true,claims:[{kind:'bachelor',completionYear:2022,studyYears:3,startRule:'following'}]},
  periodInputs:{year:2024,scopeVerified:true,discharged:{releaseMonth:'2021-08',tier:2,eligibilityVerified:true,tierVerified:true}},
  donations:1000,donationsVerified:true});
 assert.equal(r.beforeCredits,35034);
 assert.equal(r.studyNominal,2904);
 assert.equal(r.periodNominal,3872);
 assert.equal(r.donations.creditPotential,350);
 near(r.pensionNominal,2851.8);
 near(r.modeledTax,18522.2);
 near(r.estimatedBalance,6477.8);
});

test('2024 specialist pension deduction and credit replace the standard annual pension component',()=>{
 const inputs={...pensionInputs,year:2024};
 const r=annualLedger({...basic,year:2024,payers:[payer('payer-1',200000,160000,0,20000)],pensionMode:'selected',pensionInputs:inputs});
 near(r.deduction,2000);
 near(r.taxableIncome,198000);
 near(r.pensionNominal,350);
 near(r.modeledTax,22570);
 assert.throws(()=>annualLedger({...basic,year:2024,pensionMode:'selected',pensionInputs}),/Pension bases differ/);
});

test('2024 care uses the published expense floor and enters annual tax once',()=>{
 const r=annualLedger({...basic,year:2024,payers:[payer('payer-1',80000,80000,0,2000)],pensionMode:'none',
  careInputs:{...careInputs,year:2024,taxableIncome:80000,taxAvailable:0,relatives:[{...careInputs.relatives[0],ownIncome:188000,carePayments:14000}]}});
 assert.equal(r.care.expenseFloor,10000);
 assert.equal(r.careNominal,1400);
 assert.equal(r.care.creditUsed,0);
 assert.equal(r.modeledTax,66);
 assert.equal(r.estimatedBalance,1934);
});

test('same-year study credit joins the annual pool once without changing monthly entries or withholding',()=>{
 const studyInputs={year:2026,eligibilityVerified:true,coordinationVerified:true,claims:[{kind:'directDoctoral',completionYear:2025,startRule:'next'}]};
 const r=annualLedger({...basic,studyInputs});
 assert.equal(r.studyNominal,1452);
 assert.equal(r.study.phases[0].completionYear,2025);
 assert.deepEqual(r.monthlyPoints,basic.monthlyPoints);
 near(r.modeledTax,21754.2);
 near(r.withheld,23206.2);
 near(r.estimatedBalance,1452);
 assert.throws(()=>annualLedger({...basic,studyInputs:{...studyInputs,year:2025}}),/same tax year/);
 assert.throws(()=>annualLedger({...basic,studyInputs:{...studyInputs,claims:[{...studyInputs.claims[0],completionYear:2026}]}}),/no credit/);
 assert.throws(()=>annualLedger({...basic,studyInputs,noDuplicateReliefVerified:false}),/duplicated relief/);
 const low=annualLedger({...basic,payers:[payer('payer-1',20000,20000,0,0)],studyInputs});
 assert.equal(low.modeledTax,0);
 assert.equal(low.estimatedBalance,0);
});
test('linked arrival and discharged-service months enter one annual credit pool',()=>{
 const periodInputs={year:2026,scopeVerified:true,
  immigrant:{arrivalMonth:'2026-12',presence:Array(12).fill(true),eligibilityVerified:true,historyVerified:true},
  discharged:{releaseMonth:'2026-10',tier:2,eligibilityVerified:true,tierVerified:true},
  annualSalary:{income:1,otherAnnualPoints:0,otherCredits:0,withheld:900000,scopeVerified:true}};
 const r=annualLedger({...basic,periodInputs});
 assert.equal(r.periods.immigrant.nominalCredit,242);
 assert.equal(r.periods.discharged.nominalCredit,968);
 assert.deepEqual(r.periods.months.slice(-2).map(m=>m.total),[2,3]);
 assert.equal(r.periodNominal,1210);
 assert.equal(r.periods.comparison,null);
 assert.deepEqual(r.monthlyPoints,basic.monthlyPoints);
 near(r.modeledTax,21996.2);
 near(r.estimatedBalance,1210);
 assert.throws(()=>annualLedger({...basic,periodInputs:{...periodInputs,year:2025}}),/same tax year/);
 assert.throws(()=>annualLedger({...basic,periodInputs:{...periodInputs,immigrant:null,discharged:{...periodInputs.discharged,releaseMonth:'2026-12'}}}),/no credit/);
});

test('Independent annual216000 fixtures preserve 2025/2026 bands, full points and one pension cap',()=>{for(const [year,before,after]of [[2025,35034,25648.2],[2026,32592,23206.2]]){const r=annualLedger({...basic,year});near(r.beforeCredits,before);near(r.pointsNominal,6534);near(r.pension.eligible,8148);near(r.pensionNominal,2851.8);near(r.modeledTax,after);assert.equal(r.completeAssessment,false);assert.equal(r.assessedRefund,null);}});
test('Concurrent payers share annual bands and the single insured-payroll limit',()=>{const r=annualLedger({...basic,payers:[payer('payer-1',120000,120000,7200,13200),payer('payer-2',96000,96000,5760,12000)]});near(r.pension.eligible,8148);near(r.pensionNominal,2851.8);near(r.modeledTax,23206.2);near(r.estimatedBalance,1993.8);near(r.payers.unallocated,216000);assert.equal(r.payers.monthly.reduce((s,m)=>s+m.taxable,0),0);});
test('Independent two-employer120000 fixture with gift has a single cap and correct balance',()=>{const r=annualLedger({...basic,payers:[payer('payer-1',60000,60000,4200,3000),payer('payer-2',60000,60000,4200,3000)],donations:1000,donationsVerified:true});near(r.beforeCredits,13435.2);near(r.pensionNominal,2851.8);near(r.modeledTax,3699.4);near(r.estimatedBalance,2300.6);});
test('Point calendar is pooled once, including months with no work; changing entitlement values yield7986',()=>{const r=annualLedger({...basic,monthlyPoints:[...Array(6).fill(2.25),...Array(6).fill(3.25)]});assert.equal(r.pointMonths,33);assert.equal(r.pointsNominal,7986);near(r.modeledTax,21754.2);const p=payer('payer-1',60000,60000,3600,0);assert.equal(annualLedger({...basic,payers:[p]}).pointsNominal,6534);});
test('Monthly cash/noncash evidence reconciles with certificate without adding it twice',()=>{const p={...payer('payer-1'),mode:'monthly',months:Array.from({length:12},()=>({cash:17000,noncash:1000,insured:18000,pension:1080,withheld:1933.85}))};const r=annualLedger({...basic,payers:[p]});near(r.modeledTax,23206.2);near(r.payers.taxable,216000);near(r.payers.monthly[0].taxable,18000);assert.equal(r.payers.unallocated,0);near(r.estimatedBalance,0);});
test('Verified dues reconcile pre-deduction monthly pay to Form 106 without reducing it twice',()=>{
 const p={...payer('payer-1',143400,120000,0,10000),mode:'monthly',
  months:Array.from({length:12},()=>({cash:12000,noncash:0,duesDeduction:50,insured:10000,pension:0,withheld:10000/12}))};
 const annual=annualLedger({...basic,year:2025,payers:[p]});
 assert.equal(annual.payers.taxable,143400);
 assert.equal(annual.payers.rows[0].months[0].duesDeduction,50);
 assert.equal(annual.payers.monthly[0].taxable,11950);
 const alreadyDeducted={...p,months:p.months.map(m=>({...m,cash:11950,duesDeduction:0}))};
 assert.equal(annualLedger({...basic,year:2025,payers:[alreadyDeducted]}).modeledTax,annual.modeledTax);
 const duplicate={...p,months:p.months.map(m=>({...m,cash:11950}))};
 assert.throws(()=>payerLedger([duplicate]),/differs from annual evidence for taxable income.*already reflects the union-dues deduction/);
 const tooMuch={...p,months:p.months.map(m=>({...m,duesDeduction:12001}))};
 assert.throws(()=>payerLedger([tooMuch]),/exceeds the taxable cash/);
});
test('A monthly/certificate mismatch blocks every monetary column independently',()=>{const p={...payer(),mode:'monthly',months:Array.from({length:12},()=>({cash:18000,noncash:0,insured:18000,pension:1080,withheld:1933.85}))};for(const k of ['taxable','insured','pension','withheld'])assert.throws(()=>annualLedger({...basic,payers:[{...p,certificate:{...p.certificate,[k]:p.certificate[k]+.01}}]}),/differs/);for(const change of [{months:p.months.slice(1)},{months:p.months.map((m,i)=>i?m:{...m,noncash:NaN})}])assert.throws(()=>annualLedger({...basic,payers:[{...p,...change}]}));});
test('Verified dues can explain a higher insured salary without increasing taxable wages or standard pension relief',()=>{
 const p=payer('payer-1',99000,100000,8000,10000);
 assert.throws(()=>payerLedger([p]),/plus the verified union-dues deduction/);
 const verified={...p,reportedDuesDeduction:1000};
 const r=annualLedger({...basic,payers:[verified]});
 assert.equal(r.payers.insured,100000);
 assert.equal(r.taxableIncome,99000);
 assert.equal(r.pension.qualifyingInsured,99000);
 near(r.pension.eligible,6930);
 assert.throws(()=>annualLedger({...basic,payers:[verified],pensionMode:'selected'}),/separate review/);
 const monthly={...p,mode:'monthly',months:Array.from({length:12},(_,i)=>({
  cash:i?0:100000,noncash:0,duesDeduction:i?0:1000,insured:i?0:100000,pension:i?0:8000,withheld:i?0:10000
 }))};
 assert.equal(payerLedger([monthly]).taxable,99000);
 assert.throws(()=>payerLedger([{...monthly,reportedDuesDeduction:1000,certificate:{...p.certificate,insured:101000},months:monthly.months.map((m,i)=>i?m:{...m,insured:101000})}]),/plus the verified union-dues deduction/);
});
test('Annual evidence mode ignores stale inactive monthly detail',()=>{const p={...payer(),months:[{cash:9999999}]};near(annualLedger({...basic,payers:[p]}).payers.taxable,216000);});
test('A benefit included in106 excludes both its income and withholding, without duplicating pension',()=>{const p={...payer('payer-2',30000,0,0,3000),mode:'included',coveredBy:'payer-1',recordsVerified:false};const r=annualLedger({...basic,payers:[payer('payer-1',180000,180000,10800,20000),p]});near(r.payers.taxable,180000);near(r.withheld,20000);near(r.payers.pension,10800);assert.equal(r.payers.excluded[0].taxable,30000);assert.equal(r.payers.excluded[0].coveredBy,'payer-1');});
test('Duplicate keys, missing coverage targets, exclusion chains and all-excluded evidence are rejected',()=>{const included={...payer('payer-2'),mode:'included',coveredBy:'payer-1'};for(const pp of [[payer(),payer()],[{...included,coveredBy:'payer-2'}],[payer(),{...included,coveredBy:'missing'}],[payer(),{...included,coveredBy:'payer-3'},{...included,key:'payer-3'}],[]])assert.throws(()=>payerLedger(pp));});
test('Other-earned income needs external classification and cannot invent insured/payroll-pension bases',()=>{const other={...payer('payer-2',10000,0,0,1000),classification:'other-earned'};const r=annualLedger({...basic,payers:[payer(),other]});near(r.payers.employment,216000);near(r.payers.otherEarned,10000);assert.throws(()=>annualLedger({...basic,payers:[{...other,certificate:{...other.certificate,insured:100}}]}));});
test('Selected47deduction reduces bands and donation principal; selected45Acredit replaces standard',()=>{for(const [year,expected]of [[2025,1780],[2026,1318]]){const r=annualLedger({...basic,year,payers:[payer('payer-1',200000,160000,0,0)],pensionMode:'selected',pensionInputs:{...pensionInputs,year},donations:60000,donationsVerified:true});near(r.deduction,2000);near(r.taxableIncome,198000);near(r.pensionNominal,350);near(r.donations.eligible,59400);near(r.donations.excess,600);near(r.donations.creditPotential,20790);near(r.modeledTax,expected);assert.equal(r.pension.sourceInputs.year,year);}});
test('Imported pension bases must match the year and actual pooled employment/other/insured/payroll amounts',()=>{const b={...basic,payers:[payer('payer-1',200000,160000,0,0)],pensionMode:'selected',pensionInputs};for(const k of ['year','wage','insured','payroll','other','business'])assert.throws(()=>annualLedger({...b,pensionInputs:{...pensionInputs,[k]:pensionInputs[k]+1}}));assert.throws(()=>annualLedger({...b,pensionInputs:null}));});
test('Importedcare uses nominal formula against pooled tax, not its previously allocated capacity',()=>{const r=annualLedger({...basic,careInputs});near(r.care.expenseFloor,27000);near(r.careNominal,4550);assert.equal(r.care.creditUsed,1000);near(r.modeledTax,18656.2);assert.equal(r.usedCreditAllocation,null);assert.equal(r.unusedCreditCarryForward,false);});
test('Care floor must match post47base, never the salary before deduction',()=>{const b={...basic,payers:[payer('payer-1',200000,160000,0,0)],pensionMode:'selected',pensionInputs};assert.throws(()=>annualLedger({...b,careInputs:{...careInputs,taxableIncome:200000}}));const r=annualLedger({...b,careInputs:{...careInputs,taxableIncome:198000}});near(r.care.expenseFloor,24750);near(r.careNominal,5337.5);});
test('Section45points join once separately from the independently confirmed calendar',()=>{const r=annualLedger({...basic,careInputs:{...careInputs,relatives:careInputs.relatives.map(v=>({...v,selection:'points'}))}});near(r.careNominal,5808);near(r.pointsNominal,6534);near(r.modeledTax,17398.2);});
test('Actualofficialdonation principal example100000/36000 keeps6000excess distinct from tax-capacity loss',()=>{const r=annualLedger({...basic,payers:[payer('payer-1',100000,0,0,0)],pensionMode:'none',donations:36000,donationsVerified:true});near(r.donations.eligible,30000);near(r.donations.creditPotential,10500);near(r.donations.excess,6000);assert.equal(r.modeledTax,0);assert.ok(r.unusedAgainstBands>0);assert.equal(r.usedCreditAllocation,null);assert.equal(r.donations.creditUsed,undefined);});
test('Exactly207donations requests review without certifying a refund;208uses the statutory qualifyingtotal',()=>{const r=annualLedger({...basic,donations:207,donationsVerified:true});assert.equal(r.reviewPending,true);assert.equal(r.modeledTax,null);assert.equal(r.estimatedBalance,null);near(annualLedger({...basic,donations:208,donationsVerified:true}).donations.creditPotential,72.8);});
test('Verified earlier donation principal joins the shared annual credit pool exactly once',()=>{
 const r=annualLedger({...basic,donations:1000,donationsVerified:true,donationBalances:[{originYear:2023,balance:6000}],donationBalancesVerified:true});
 near(r.donations.carry.priorBase,6000);near(r.donations.carry.currentBase,1000);near(r.donations.creditPotential,2450);
 near(r.modeledTax,20756.2);near(r.estimatedBalance,2450);assert.equal(r.usedCreditAllocation,null);assert.equal(r.donations.carry.creditUsed,undefined);assert.equal(r.donations.carry.unusedCredit,undefined);
});
test('Earlier balances use the post-deduction donation ceiling before current gifts',()=>{
 const r=annualLedger({...basic,payers:[payer('payer-1',200000,160000,0,0)],pensionMode:'selected',pensionInputs,donations:10000,donationsVerified:true,donationBalances:[{originYear:2024,balance:55000}],donationBalancesVerified:true});
 near(r.taxableIncome,198000);near(r.donations.ceiling,59400);near(r.donations.carry.priorBase,55000);near(r.donations.carry.currentBase,4400);near(r.donations.excess,5600);near(r.donations.creditPotential,20790);
});
test('Expired principal is excluded and multiple active origins retain allocation ranges, not an invented priority',()=>{
 const r=annualLedger({...basic,payers:[payer('payer-1',100000,0,0,0)],pensionMode:'none',donations:10000,donationsVerified:true,donationBalances:[{originYear:2022,balance:9000},{originYear:2023,balance:25000},{originYear:2024,balance:25000}],donationBalancesVerified:true});
 near(r.donations.carry.remainingPrior.alreadyExpired,9000);near(r.donations.carry.priorBase,30000);near(r.donations.carry.currentBase,0);near(r.donations.excess,10000);
 assert.deepEqual(r.donations.carry.byYear.map(v=>[v.originYear,v.minUsed,v.maxUsed]),[[2022,0,0],[2023,5000,25000],[2024,5000,25000]]);
 near(r.modeledTax,0);assert.ok(r.unusedAgainstBands>0);assert.equal(r.unusedCreditCarryForward,false);
});
test('Prior-principal selection requires actual evidence, valid origins and review of the small-current-gift boundary',()=>{
 const prior={...basic,donationBalances:[{originYear:2025,balance:1000}],donationBalancesVerified:true};
 assert.throws(()=>annualLedger({...prior,donationBalancesVerified:false}),/Verify actual remaining/);
 assert.throws(()=>annualLedger({...basic,donationCarryEnabled:true,donationBalances:[],donationBalancesVerified:true}),/one to three/);
 assert.throws(()=>annualLedger({...prior,donationBalances:'1000'}),/array/);
 for(const originYear of [2026,2027,1999,2024.5])assert.throws(()=>annualLedger({...prior,donationBalances:[{originYear,balance:1000}]}));
 assert.throws(()=>annualLedger({...prior,donationBalances:[{originYear:2025,balance:1000},{originYear:2025,balance:2000}]}),/same original year/);
 for(const donations of [1,207])assert.throws(()=>annualLedger({...prior,donations,donationsVerified:true}),/separate review/);
 near(annualLedger({...prior,donations:0}).donations.creditPotential,350);
});
test('Switching the claim year does not relabel original donation years or renew their window',()=>{
 const balances=[{originYear:2022,balance:6000}],before=structuredClone(balances);
 const p={...basic,donationBalances:balances,donationBalancesVerified:true};
 const y2025=annualLedger({...p,year:2025}),y2026=annualLedger({...p,year:2026});
 near(y2025.donations.creditPotential,2100);near(y2026.donations.creditPotential,0);assert.equal(y2026.donations.carry.byYear[0].expiryYear,2025);assert.deepEqual(balances,before);
});
test('Highincome3% salary layer calculated, with finalbalance withheld only at unresolved credit-capacity edge',()=>{const b={...basic,payers:[payer('payer-1',800000,0,0,300000)],pensionMode:'none'};const normal=annualLedger(b);near(normal.additionalTax,2353.2);near(normal.modeledTax,normal.beforeCredits-6534+2353.2);assert.equal(normal.additionalTaxCoordinationPending,false);const edge=annualLedger({...b,monthlyPoints:Array(12).fill(50),donations:800000,donationsVerified:true,careInputs:{...careInputs,taxableIncome:800000,relatives:careInputs.relatives.map(v=>({...v,carePayments:1000000}))}});assert.equal(edge.additionalTaxCoordinationPending,true);assert.equal(edge.modeledTax,null);assert.equal(edge.estimatedBalance,null);assert.equal(edge.ordinaryTaxAfterCredits,0);});
test('Invalidyears, missing confirmation, nonfinite/negative amounts and invented pension method rejected',()=>{for(const change of [{year:2023},{scopeVerified:false},{pointsVerified:1},{noDuplicateReliefVerified:false},{monthlyPoints:Array(11).fill(2.25)},{monthlyPoints:Array(12).fill(51)},{donations:-1},{donations:NaN},{donations:1000,donationsVerified:false},{pensionMode:'both'},{payers:[{...payer(),recordsVerified:false}]},{payers:[payer('payer-1',100,101)]}])assert.throws(()=>annualLedger({...basic,...change}));});
test('Inputs are immutable, source snapshots persist independently, and planning is explicit',()=>{const b={...basic,payers:[payer('payer-1',200000,160000,0,0)],pensionMode:'selected',pensionInputs},before=structuredClone(b),r=annualLedger(b);assert.deepEqual(b,before);r.pension.sourceInputs.wage=0;assert.equal(pensionInputs.wage,200000);assert.equal(r.planning,true);assert.equal(annualLedger({...basic,year:2025}).planning,false);});
test('Primary-source manifests retain original captured bytes and bounded read scopes',async()=>{for(const folder of ['annual-payroll','annual-relief','annual-examples']){const m=JSON.parse(await readFile(new URL(`../research/${folder}/sources.json`,import.meta.url),'utf8'));for(const d of m.documents||m.sources){const path=d.path||d.file;if(!path||!d.sha256)continue;const bytes=await readFile(new URL('../'+path,import.meta.url));assert.equal(bytes.length,d.bytes,path);assert.equal(createHash('sha256').update(bytes).digest('hex'),d.sha256,path);}}});
