import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {lowIncomeWithdrawal,withdrawalDeclarationTiming} from '../dist/withdrawal-component.mjs';
import {LOAN_EXCEPTION_CONDITIONS,internationalLoanReference,internationalLoanTaxReference} from '../dist/international-loan.mjs';
import {inventoryEntryReference,inventoryHoldingReference,inventorySaleLedger,inventoryValuation,rentalResaleBasis,institutionalRentalTax,institutionalDepreciationOffset,diamondInventoryValue,perpetualDiamondCost} from '../dist/inventory-valuation.mjs';
import {SPECIAL_EXPLANATIONS} from '../dist/special-transactions-explanations.mjs';
import {SPECIAL_ROUTES} from '../dist/special-routes.mjs';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {FORMS} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
test('Perpetual diamond cost applies FIFO or moving average to each stock issue in order',()=>{
 const movements=[{kind:'receipt',quantity:10,cost:1000},{kind:'issue',quantity:4},
  {kind:'receipt',quantity:4,cost:700},{kind:'issue',quantity:3}];
 const input={movements,verified:true};
 const fifo=perpetualDiamondCost({...input,method:'fifo'});
 assert.deepEqual([fifo.closingQuantity,fifo.closingCost,fifo.totalIssuedCost],[7,1000,700]);
 const average=perpetualDiamondCost({...input,method:'average'});
 assert.deepEqual([average.closingQuantity,average.closingCost,average.totalIssuedCost],[7,910,790]);
 const depleted=perpetualDiamondCost({...input,method:'fifo',movements:[...movements,{kind:'issue',quantity:7}]});
 assert.deepEqual([depleted.closingCost,depleted.totalIssuedCost],[0,1700]);
 assert.throws(()=>perpetualDiamondCost({...input,method:'fifo',movements:[movements[1]]}),/more than the stock/);
 assert.throws(()=>perpetualDiamondCost({...input,method:'fifo',movements:[{...movements[0],quantity:.0001}]}),/three decimal/);
});
test('Diamond inventory write-down applies the 13 months, carat boundaries and independent evidence floor',()=>{
 const p={year:2026,acquired:'2025-11-30',carats:3,cost:10000,evidence:'other',saleEstimate:8000,
  completionCosts:500,saleCosts:300,priceList:7500,verified:true};
 const v=diamondInventoryValue(p);
 assert.deepEqual([v.holdingReference,v.marketValue,v.allowance,v.closingValue],['2026-12-30',7500,2500,7500]);
 assert.equal(diamondInventoryValue({...p,acquired:'2025-12-01'}).status,'held-too-short');
 assert.equal(diamondInventoryValue({...p,carats:.99}).status,'under-weight');
 assert.equal(diamondInventoryValue({...p,carats:3.01}).status,'evidence-review');
 assert.equal(diamondInventoryValue({...p,carats:3.01,evidence:'gemologist'}).closingValue,7200);
 assert.equal(diamondInventoryValue({...p,evidence:'gemologist',saleEstimate:12000}).allowance,0);
 assert.throws(()=>diamondInventoryValue({...p,acquired:'2016-12-31'}),/1 January 2017/);
});
test('Section 85 separates deemed proceeds, actual cash and fixed-asset basis',()=>{
 const p={event:'conversion',basis:'market',marketValue:12000.01,taxCost:8000,cash:0,verified:true};
 assert.deepEqual(inventoryValuation(p),{deemedProceeds:12000.01,cashReceived:0,inventoryDifference:4000.01,fixedAssetBasis:12000.01});
 const accepted={...p,event:'withdrawal',basis:'accepted-price',agreedPrice:6000,cash:6000,priceAccepted:true,land:true};
 assert.throws(()=>inventoryValuation(accepted),/written sale/);
 assert.deepEqual(inventoryValuation({...accepted,writtenSale:true}),{deemedProceeds:6000,cashReceived:6000,inventoryDifference:-2000,fixedAssetBasis:null});
 const rental={...p,basis:'rental-cost',rentalEvent:'building'};
 assert.deepEqual(inventoryValuation(rental),{deemedProceeds:8000,cashReceived:0,inventoryDifference:0,fixedAssetBasis:null});
 assert.throws(()=>inventoryValuation({...rental,event:'closure'}),/85\(d\)/);
 assert.throws(()=>inventoryValuation({...rental,rentalEvent:'transfer'}),/matching/);
});

test('Section 85(d)(2) carries the verified acquisition records for the same interest sold',()=>{
 const facts={asset:'lot-with-building',law:'property',interest:'part',saleDate:'2026-11-20',
  basisDate:'2004-02-29',basisValue:450000.11,saleValue:975000.17,verified:true};
 assert.deepEqual(rentalResaleBasis(facts),{status:'carried',interest:'part',saleDate:'2026-11-20',
  basisDate:'2004-02-29',basisValue:450000.11,nominalDifference:525000.06});
 assert.equal(rentalResaleBasis({...facts,asset:'building',law:'rental-1981',interest:'whole',saleValue:null}).nominalDifference,null);
 assert.equal(rentalResaleBasis({...facts,law:'chapter-seven',saleValue:0}).nominalDifference,-450000.11);
 assert.deepEqual(rentalResaleBasis({...facts,asset:'bare-lot'}),{status:'outside'});
 assert.deepEqual(rentalResaleBasis({...facts,law:'other'}),{status:'outside'});
 assert.deepEqual(rentalResaleBasis({...facts,law:''}),{status:'review'});
 assert.deepEqual(rentalResaleBasis({...facts,verified:false}),{status:'review'});
 assert.throws(()=>rentalResaleBasis({...facts,basisDate:'2003-02-29'}),/valid dates/);
 assert.throws(()=>rentalResaleBasis({...facts,basisDate:'2026-11-21'}),/on or before/);
 assert.throws(()=>rentalResaleBasis({...facts,saleValue:1.001}),/agorot/);
});

test('Institutional rent, sale and dividends use the verified Chapter Seven 1 rates',()=>{
 const facts={kind:'rent',taxpayer:'individual',tender:false,taxable:120000,verified:true};
 for(const [period,individual,company] of [[0,29,11],[1,27.5,9],[2,25.5,7],[3,24,5]]){
  assert.equal(institutionalRentalTax({...facts,period}).rate,individual);
  assert.equal(institutionalRentalTax({...facts,period,kind:'sale',taxpayer:'company'}).rate,company);
 }
 assert.deepEqual(institutionalRentalTax({...facts,period:2}),{rate:25.5,tax:30600});
 assert.deepEqual(institutionalRentalTax({...facts,kind:'sale',taxpayer:'company',tender:true}),{rate:11,tax:13200});
 assert.deepEqual(institutionalRentalTax({kind:'dividend',taxable:10000,verified:true}),{rate:20,tax:2000});
 assert.deepEqual(institutionalRentalTax({...facts,period:3,taxpayer:'company',taxable:.1}),{rate:5,tax:.01});
 assert.throws(()=>institutionalRentalTax({...facts,period:null}),/verified statutory rate tier/);
 assert.throws(()=>institutionalRentalTax({...facts,period:0,verified:false}),/Confirm/);
});

test('Institutional depreciation offsets preserve the restricted pool and reconcile prior use under Section 28',()=>{
 const facts={phase:'restricted',income:80000.17,depreciation:100000.19,otherInstitutionalIncome:3500.01,verified:true};
 assert.deepEqual(institutionalDepreciationOffset(facts),{ownDeduction:80000.17,taxableAfterDeduction:0,
  excess:20000.02,priorUsed:0,allowedOffset:3500.01,remaining:16500.01});
 assert.equal(institutionalDepreciationOffset({...facts,otherInstitutionalIncome:20000.03}).remaining,0);
 assert.equal(institutionalDepreciationOffset({...facts,depreciation:80000.16}).taxableAfterDeduction,.01);
 const after={...facts,phase:'after',priorUsed:3500.01,section28Used:10000};
 assert.deepEqual(institutionalDepreciationOffset(after),{ownDeduction:80000.17,taxableAfterDeduction:0,
  excess:20000.02,priorUsed:3500.01,allowedOffset:10000,remaining:6500.01});
 assert.equal(institutionalDepreciationOffset({...after,section28Used:16500.01}).remaining,0);
 assert.throws(()=>institutionalDepreciationOffset({...after,section28Used:16500.02}),/exceed/);
 assert.throws(()=>institutionalDepreciationOffset({...facts,verified:false}),/Confirm/);
});

test('Inventory entry applies the four-year cost and payment rules and the later property approval',()=>{
 const base={asset:'capital',held:'under',remainingCost:88000.06,verified:true};
 assert.deepEqual(inventoryEntryReference(base),{status:'continuing-cost',cost:88000.06});
 assert.deepEqual(inventoryEntryReference({...base,asset:'property',rentalApproval:'verified'}),{status:'continuing-cost',cost:88000.06});
 const elapsed={...base,held:'elapsed'};
 assert.deepEqual(inventoryEntryReference({...elapsed,sale:'unsold'}),{status:'deferred',payment:0,unpaid:null});
 assert.deepEqual(inventoryEntryReference({...elapsed,sale:'part',outstandingTax:20000.05,proceeds:12000.04}),
  {status:'deferred',payment:12000.04,unpaid:8000.01});
 assert.deepEqual(inventoryEntryReference({...elapsed,sale:'part',outstandingTax:20000.05,proceeds:20000.06}),
  {status:'deferred',payment:20000.05,unpaid:0});
 const property={...elapsed,asset:'property'};
 assert.deepEqual(inventoryEntryReference({...property,rentalApproval:'outside',sale:'whole',outstandingTax:8000.01}),
  {status:'deferred',payment:8000.01,unpaid:0});
 assert.deepEqual(inventoryEntryReference(property),{status:'approval-review'});
 assert.deepEqual(inventoryEntryReference({...property,rentalApproval:'verified'}),{status:'rental-exempt',cost:88000.06});
 assert.deepEqual(inventoryEntryReference({...base,held:''}),{status:'review'});
 assert.throws(()=>inventoryEntryReference({...base,verified:false}),/Confirm/);
});

test('Inventory conversion derives the ordinary four-year branch without assigning the exact boundary',()=>{
 const acquiredOn='2020-02-29';
 assert.deepEqual(inventoryHoldingReference(acquiredOn,'2024-02-28'),{anniversary:'2024-02-29',relation:'before',held:'under'});
 assert.deepEqual(inventoryHoldingReference(acquiredOn,'2024-02-29'),{anniversary:'2024-02-29',relation:'on',held:null});
 assert.deepEqual(inventoryHoldingReference(acquiredOn,'2024-03-01'),{anniversary:'2024-02-29',relation:'after',held:'elapsed'});
 assert.deepEqual(inventoryHoldingReference('2096-02-29','2100-02-28'),{anniversary:'2100-02-28',relation:'on',held:null});
 assert.throws(()=>inventoryHoldingReference(acquiredOn,''),/both calendar dates/);
 assert.throws(()=>inventoryHoldingReference(acquiredOn,'2023-02-29'),/both calendar dates/);
 assert.throws(()=>inventoryHoldingReference(acquiredOn,'2020-02-28'),/on or after/);
 const facts={acquiredOn,asset:'capital',sale:'unsold',remainingCost:20000,verified:true};
 assert.deepEqual(inventoryEntryReference({...facts,convertedOn:'2024-02-28'}),{status:'continuing-cost',cost:20000});
 assert.deepEqual(inventoryEntryReference({...facts,convertedOn:'2024-02-29'}),{status:'review'});
 assert.deepEqual(inventoryEntryReference({...facts,convertedOn:'2024-02-29',held:'elapsed'}),{status:'deferred',payment:0,unpaid:null});
 assert.throws(()=>inventoryEntryReference({...facts,convertedOn:'2024-03-01',held:'under'}),/disagrees/);
});

test('Inventory deferred tax allocates each partial sale once and reconciles actual principal payments',()=>{
 const sales=[{sale:'part',proceeds:12000.04},{sale:'part',proceeds:4000.03}];
 const facts={assessedTax:20000.05,paidTax:12000.02,sales,verified:true};
 const partial=inventorySaleLedger(facts);
 assert.deepEqual(partial.rows.map(r=>r.applied),[12000.04,4000.03]);
 assert.equal(partial.activated,16000.07);
 assert.equal(partial.activatedUnpaid,4000.05);
 assert.equal(partial.deferred,3999.98);
 assert.equal(partial.totalUnpaid,8000.03);
 const whole=inventorySaleLedger({...facts,sales:[...sales,{sale:'whole'}]});
 assert.equal(whole.rows[2].applied,3999.98);
 assert.equal(whole.activated,20000.05);
 assert.equal(whole.deferred,0);
 const saturated=inventorySaleLedger({...facts,sales:[{sale:'part',proceeds:25000},...sales]});
 assert.deepEqual(saturated.rows.map(r=>r.applied),[20000.05,0,0]);
 assert.equal(inventorySaleLedger({...facts,paidTax:16000.08}).paidAboveReference,.01);
 assert.throws(()=>inventorySaleLedger({...facts,paidTax:20000.06}),/exceed/);
 assert.throws(()=>inventorySaleLedger({...facts,sales:[{sale:'whole'},...sales]}),/last sale/);
 assert.throws(()=>inventorySaleLedger({...facts,sales:[]}),/one and 40/);
});

test('Section 100 carries the nominal Section 88 cost from verified components',()=>{
 const originalCost={original:123000.01,additions:2999.99,depreciation:28000.05};
 const facts={asset:'capital',held:'under',originalCost,verified:true};
 assert.deepEqual(inventoryEntryReference(facts),{status:'continuing-cost',cost:97999.95,
  costComponents:{...originalCost,remaining:97999.95}});
 assert.equal(inventoryEntryReference({...facts,originalCost:{...originalCost,depreciation:126000}}).cost,0);
 assert.throws(()=>inventoryEntryReference({...facts,originalCost:{...originalCost,depreciation:126000.01}}),/exceeds/);
 assert.deepEqual(inventoryEntryReference({...facts,asset:'property',remainingCost:47000.04}),
  {status:'continuing-cost',cost:47000.04});
 assert.deepEqual(inventoryEntryReference({...facts,held:'elapsed',sale:'unsold'}),
  {status:'deferred',payment:0,unpaid:null});
});

test('Property inventory uses the statutory Section 47 value for ordinary and approved rental conversions',()=>{
 const propertyCost={acquisition:900000.04,expenses:39999.97,laterExpenseValue:.05,depreciation:60000.03};
 const facts={asset:'property',held:'under',propertyCost,verified:true};
 assert.deepEqual(inventoryEntryReference(facts),{status:'continuing-cost',cost:880000.03,propertyComponents:propertyCost});
 assert.deepEqual(inventoryEntryReference({...facts,held:'elapsed',rentalApproval:'verified'}),
  {status:'rental-exempt',cost:880000.03,propertyComponents:propertyCost});
 assert.deepEqual(inventoryEntryReference({...facts,held:'elapsed',rentalApproval:'outside',sale:'unsold'}),
  {status:'deferred',payment:0,unpaid:null});
 assert.equal(inventoryEntryReference({...facts,propertyCost:{...propertyCost,depreciation:940000.06}}).cost,0);
 assert.throws(()=>inventoryEntryReference({...facts,propertyCost:{...propertyCost,depreciation:940000.07}}),/exceeds/);
 assert.deepEqual(inventoryEntryReference({...facts,asset:'capital',remainingCost:1234.56}),
  {status:'continuing-cost',cost:1234.56});
});

test('Section 47 values each later payment at conversion and rounds the combined value once',()=>{
 const payments=[{date:'2025-07-01',expense:10000,charges:500,paymentIndex:105},
  {date:'2025-10-01',expense:2000,charges:0,paymentIndex:80}];
 const cost={acquisition:900000,expenses:20000,depreciation:30000,eventIndex:100,laterPayments:payments};
 const facts={asset:'property',acquiredOn:'2022-06-01',convertedOn:'2025-06-01',propertyCost:cost,verified:true};
 const result=inventoryEntryReference(facts);
 assert.equal(result.cost,902500);
 assert.equal(result.propertyComponents.laterExpenseValue,12500);
 assert.deepEqual(result.propertyPayments.map(({eligiblePaid,value})=>[eligiblePaid,value]),[[10500,10000],[2000,2500]]);
 const tiny={date:'2025-07-01',expense:.01,charges:0,paymentIndex:3};
 const split=inventoryEntryReference({...facts,propertyCost:{...cost,eventIndex:1,laterPayments:[tiny,tiny]}});
 assert.equal(split.propertyComponents.laterExpenseValue,.01);
 assert.deepEqual(split.propertyPayments.map(row=>row.value),[0,0]);
 assert.throws(()=>inventoryEntryReference({...facts,propertyCost:{...cost,laterPayments:[{...tiny,date:'2025-06-01'}]}}),/must be after/);
 assert.throws(()=>inventoryEntryReference({...facts,propertyCost:{...cost,eventIndex:0}}),/positive index/);
 assert.throws(()=>inventoryEntryReference({...facts,acquiredOn:'',convertedOn:'',held:'under'}),/accepted conversion date/);
});
test('A covered full foreign-currency loan compares representative rates only at repayment',()=>{
 const conditions=Object.fromEntries(Object.keys(LOAN_EXCEPTION_CONDITIONS).map(key=>[key,'yes']));
 const facts={grant:'2020-02-29',repayment:'2025-02-28',currency:'eur',principal:100000,grantRate:3.8,repaymentRate:4,conditions,verified:true};
 assert.deepEqual(internationalLoanReference(facts),{status:'repaid',fiveYearReference:'2025-02-28',originalCost:380000,proceeds:400000,difference:20000});
 assert.equal(internationalLoanReference({...facts,repayment:'2025-02-27'}).status,'outside');
 assert.equal(internationalLoanReference({...facts,repayment:'',repaymentRate:NaN}).status,'open-loan');
 assert.equal(internationalLoanReference({...facts,repaymentRate:3.6}).difference,-20000);
 assert.equal(internationalLoanReference({...facts,currency:'other'}).status,'currency-review');
 assert.equal(internationalLoanReference({...facts,conditions:{...conditions,unchanged:'unknown'}}).status,'review');
 assert.equal(internationalLoanReference({...facts,conditions:{...conditions,subordinated:'no'}}).status,'outside');
 assert.throws(()=>internationalLoanReference({...facts,repayment:'2019-02-28'}),/cannot precede/);
 assert.throws(()=>internationalLoanReference({...facts,grant:'2020-02-30'}),/valid calendar/);
});
test('Section 85א repayment tax distinguishes company inflation and the individual ceilings',()=>{
 const loan={status:'repaid',originalCost:380000,proceeds:400000,difference:20000};
 const common={loan,repayment:'2026-03-01',verified:true};
 const company=internationalLoanTaxReference({...common,lender:'company',grantIndex:100,repaymentIndex:105});
 assert.deepEqual([company.inflation,company.realGain,company.taxComponent],[19000,1000,230]);
 assert.equal(internationalLoanTaxReference({...common,lender:'company',grantIndex:100,repaymentIndex:110}).realGain,0);
 const individual={...common,lender:'individual',age60:false,otherOrdinaryIncome:0,substantial:false};
 assert.equal(internationalLoanTaxReference(individual).taxComponent,3000);
 assert.equal(internationalLoanTaxReference({...individual,substantial:true}).taxComponent,4000);
 assert.equal(internationalLoanTaxReference({...individual,age60:true}).taxComponent,2000);
 assert.equal(internationalLoanTaxReference({...individual,loan:{...loan,difference:-20}}).status,'no-positive-gain');
 assert.throws(()=>internationalLoanTaxReference({...common,lender:'company',grantIndex:100,repaymentIndex:99}),/declining index/);
 assert.throws(()=>internationalLoanTaxReference({...individual,repayment:'2027-03-01'}),/2024/);
});
const verified={year:2026,totalMonthlyIncome:4000,childUnder18:false,recordsVerified:true,scopeVerified:true};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} vs ${b}`);
test('Constructed total-income4000 case yields monthly2443.85 and three-month7331.55',()=>{const r=lowIncomeWithdrawal(verified);near(r.monthlyGap,2443.85);near(r.serviceAmountLimit,7331.55);assert.equal(r.threshold,6443.85);});
test('Child condition doubles the threshold, not the income or the entire ordinary allowance',()=>{const r=lowIncomeWithdrawal({...verified,totalMonthlyIncome:10000,childUnder18:true});assert.equal(r.threshold,12887.7);near(r.monthlyGap,2887.7);near(r.serviceAmountLimit,8663.1);});
test('Zero relevant income has bounded single and double service amounts without a fictional refund',()=>{near(lowIncomeWithdrawal({...verified,totalMonthlyIncome:0}).serviceAmountLimit,19331.55);near(lowIncomeWithdrawal({...verified,totalMonthlyIncome:0,childUnder18:true}).serviceAmountLimit,38663.1);});
test('Exact threshold and above-threshold income yield zero, with eligibility still undetermined',()=>{for(const childUnder18 of [false,true])for(const extra of [0,.01,100,1e8]){const r=lowIncomeWithdrawal({...verified,childUnder18,totalMonthlyIncome:(childUnder18?12887.7:6443.85)+extra});assert.equal(r.serviceAmountLimit,0);assert.equal(r.eligible,null);}});
test('Small below-threshold gaps remain continuous and multiply once without early rounding',()=>{for(const threshold of [6443.85,12887.7]){const r=lowIncomeWithdrawal({...verified,childUnder18:threshold>10000,totalMonthlyIncome:threshold-.001});near(r.serviceAmountLimit,.003);assert.notEqual(r.serviceAmountLimit,Number(r.serviceAmountLimit.toFixed(2)));}});
test('Scope confirmations and year must be strict and cannot be truthy substitutes',()=>{for(const k of ['recordsVerified','scopeVerified'])for(const v of [false,undefined,1,'true',null])assert.throws(()=>lowIncomeWithdrawal({...verified,[k]:v}));for(const year of [2025,2027,'2026',NaN])assert.throws(()=>lowIncomeWithdrawal({...verified,year}));});
test('Negative, missing, nonfinite and malformed monthly income cannot produce an allowance',()=>{for(const totalMonthlyIncome of [-1,NaN,Infinity,-Infinity,'4000',null,undefined,1e9+.01])assert.throws(()=>lowIncomeWithdrawal({...verified,totalMonthlyIncome}));for(const childUnder18 of [1,0,'yes',null,undefined])assert.throws(()=>lowIncomeWithdrawal({...verified,childUnder18}));});
test('The limited component never invents eligibility, approved payment, tax or a deadline and does not mutate inputs',()=>{const p=Object.freeze({...verified,totalMonthlyIncome:4000.123456789}),r=lowIncomeWithdrawal(p);for(const k of ['eligible','approvedWithdrawal','actualTax','legalDeadline'])assert.equal(r[k],null);near(r.monthlyGap+r.totalMonthlyIncome,r.threshold);assert.equal(p.totalMonthlyIncome,4000.123456789);assert.equal(r.periodMultiplier,3);});
test('Form 159A uses the income month wage and keeps the 60-day reference distinct from the two-month guidance',()=>{
 const read=(referenceMonth,filedOn)=>withdrawalDeclarationTiming({referenceMonth,filedOn});
 const march=lowIncomeWithdrawal({...verified,referenceMonth:'2026-03',filedOn:'2026-04-15'});
 assert.equal(march.threshold,6247.67);
 assert.equal(march.timing.status,'within');
 near(march.serviceAmountLimit,6743.01);
 const april=lowIncomeWithdrawal({...verified,referenceMonth:'2026-04',filedOn:'2026-06-29'});
 assert.equal(april.threshold,6443.85);
 assert.equal(april.timing.lastDay,'2026-06-29');
 assert.equal(april.timing.status,'within');
 assert.equal(read('2026-04','2026-06-30').status,'after-ordinary-window');
 assert.equal(read('2026-04','2026-04-30').status,'before-month-end');
 assert.equal(read('2026-01','2026-03-31').status,'within');
 assert.equal(read('2026-01','2026-04-01').status,'guidance-difference');
 assert.equal(read('2026-01','2026-04-02').status,'after-ordinary-window');
 assert.deepEqual(read('2025-12','2026-02-28').serviceMonths,['2025-12','2026-01','2026-02']);
 assert.equal(read('2025-12','2026-03-01').status,'guidance-difference');
 assert.throws(()=>read('2026-02','2026-02-29'),/valid fund receipt/);
 assert.throws(()=>read('2027-01','2027-02-01'),/income month/);
});
test('Form 159A checks an existing request across the year boundary and withholds an overlapping estimate',()=>{
 const proposal={...verified,referenceMonth:'2025-12',filedOn:'2026-01-15'};
 const check=(start,end)=>lowIncomeWithdrawal({...proposal,priorCoverageStart:start,priorCoverageEnd:end});
 const overlap=check('2025-10','2025-12');
 assert.deepEqual(overlap.priorCoverage.sharedMonths,['2025-12']);
 assert.equal(overlap.serviceAmountLimit,null);
 assert.deepEqual(check('2026-01','2026-03').priorCoverage.sharedMonths,['2026-01','2026-02']);
 const disjoint=check('2025-09','2025-11');
 assert.deepEqual(disjoint.priorCoverage.sharedMonths,[]);
 near(disjoint.serviceAmountLimit,6743.01);
 assert.throws(()=>check('2025-11',''),/both verified months/);
 assert.throws(()=>check('2025-12','2025-11'),/in order/);
});
test('All118 captured PartIV entries now have scoped guides while comprehensive review remains pending',async()=>{const data=JSON.parse(await readFile(new URL('../dist/legal/ordinance.json',import.meta.url))),plan=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url)));const part=data.entries.filter(e=>e.partId==='part-04');assert.equal(part.length,118);for(const e of part){assert.ok(EXPLANATIONS[e.number],e.number);const p=plan.entries.find(x=>x.id===e.id);for(const k of ['comprehensiveLegalReview','comprehensiveRegulationsReview','comprehensiveEffectiveDateReview'])assert.equal(p[k],'pending');}assert.equal(Object.keys(SPECIAL_EXPLANATIONS).length,10);});
test('Special guides cite actual section-start pages and keep historical dates and age test distinct',async()=>{const pages=JSON.parse(await readFile(new URL('../research/ordinance/official-pages.json',import.meta.url)));for(const n of ['82','83','84','85','86','87'])assert.match(pages[SPECIAL_EXPLANATIONS[n].pdfPage-1],new RegExp('(?:^|\\s)'+n+'\\s*\\.'));assert.match(SPECIAL_EXPLANATIONS['83'].paragraphs.join(' '),/under 20.*beginning/);assert.match(SPECIAL_EXPLANATIONS['87א'].title,/2007–2013/);assert.equal(SECTION_GUIDES['85א'].status,'partial');assert.equal(SECTION_GUIDES['87'].status,'partial');});
test('Captured public source bytes match both research inventories',async()=>{for(const folder of ['special-transactions','special-transactions-parent']){const inv=JSON.parse(await readFile(new URL(`../research/${folder}/sources.json`,import.meta.url)));for(const d of inv.documents){const b=await readFile(new URL(`../research/${folder}/${d.file}`,import.meta.url));assert.equal(b.length,d.bytes,d.file);assert.equal(createHash('sha256').update(b).digest('hex'),d.sha256,d.file);}}});
test('Observed current159A service independently supports rate, total exempt-inclusive income and triple gap',async()=>{const s=await readFile(new URL('../research/special-transactions-parent/withdrawal-service-observed.txt',import.meta.url),'utf8');for(const t of ['6,443.85','12,887.7','לרבות הכנסות פטורות','מוכפל בשלוש','12.08.2026'])assert.ok(s.includes(t),t);const f=JSON.parse(await readFile(new URL('../research/special-transactions-parent/form159a-pages.json',import.meta.url)));assert.match(f[0],/9\.2025/);assert.match(f[0],/בקשתי היחידה/);});
test('Four distinct transfer-pricing forms and medical159 versus fund159A have their own finder cards',()=>{assert.deepEqual(filterForms(FORMS,{goal:'transfer-pricing'}).map(f=>f.id),['1385','1485','1585','1685','1214','1301']);const w=filterForms(FORMS,{goal:'withdrawal'});assert.ok(w.some(f=>f.id==='159'));assert.ok(w.some(f=>f.id==='159א'));assert.notEqual(FORMS.find(f=>f.id==='159').source,FORMS.find(f=>f.id==='159א').source);assert.equal(filterForms(FORMS).length,114);assert.equal(Object.keys(SPECIAL_ROUTES).length,7);});
test('Current source distinctions do not turn a circular threshold into a pricing safe harbor or unconditional regulation repeal',async()=>{const s=await readFile(new URL('../dist/special-workspace.mjs',import.meta.url),'utf8');assert.match(s,/14%.*not a universal benchmark or safe harbor/);assert.match(s,/no unconditional repeal/);assert.match(FORMS.find(f=>f.id==='1685').next,/XML/);assert.match(s,/2007–2013/);assert.match(s,/setSpecialRoute/);assert.match(s,/result=null/);assert.match(s,/withdrawalResult'\).hidden=true/);assert.match(s,/String\(v\)/);assert.match(s,/no overlapping request/);});
