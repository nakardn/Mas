import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {employeeEquity,equityPreparation,equitySpreadingReference,earlyEmploymentWithholding,nontrusteeEquitySale,employeeEquityEmployerDeduction,equityRechargeSplit,EQUITY_ROUTES} from '../dist/employee-equity.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {FORMS} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} ≠ ${b}`),p={year:2026,route:'capital-listed',grossValue:4000,sellingExpenses:200,realizationIndex:150,payments:[{amount:200,indexAtPayment:100},{amount:300,indexAtPayment:120}],quantity:1,averagePrice:1500,referenceIndex:103,capitalLossUsed:0,recordsVerified:true,scopeVerified:true};
const cpa={...p,grossValue:38500,sellingExpenses:0,payments:[{amount:700,indexAtPayment:100},{amount:2100,indexAtPayment:120}],quantity:350,averagePrice:35,referenceIndex:100};
const spreadInput={route:'capital',realizationYear:2026,grantYear:2024,acquisitionYear:2024,amount:120000,confirmed:true};
test('Circular 1/2021 splits the documented reimbursement from the rest of the payment',()=>{
 const facts={payment:300,supportedCost:50,vested:'yes',accountingValue:'yes',priorAgreement:'yes',section85aCost:'yes',confirmed:true};
 assert.deepEqual(equityRechargeSplit(facts),{status:'classified',reimbursement:50,remaining:250});
 assert.deepEqual(equityRechargeSplit({...facts,priorAgreement:'no'}),{status:'classified',reimbursement:0,remaining:300});
 assert.deepEqual(equityRechargeSplit({...facts,vested:'unknown'}),{status:'review',reimbursement:null,remaining:null});
 assert.throws(()=>equityRechargeSplit({...facts,supportedCost:300.01}),/cannot exceed/);
});
test('Section 102(d) checks the direct employer, the lesser amount and the withholding and remittance years',()=>{
 const facts={route:'trustee-wage',directEmployer:true,issuer:'separate',employeeIncome:20000.03,participationCharge:17000.02,
  withholdingYear:2026,remittanceYear:2026,confirmed:true};
 assert.deepEqual(employeeEquityEmployerDeduction(facts),{status:'same-year',ceiling:17000.02,deductionYear:2026});
 assert.equal(employeeEquityEmployerDeduction({...facts,route:'capital-listed',participationCharge:22000}).ceiling,20000.03);
 assert.equal(employeeEquityEmployerDeduction({...facts,issuer:'same',participationCharge:undefined}).ceiling,20000.03);
 for(const remittanceYear of [undefined,2027]){
  assert.deepEqual(employeeEquityEmployerDeduction({...facts,remittanceYear}),{status:'timing-review',ceiling:17000.02,deductionYear:null});
 }
 for(const route of ['capital-unsplit','capital-early','nontrustee-option']){
  assert.deepEqual(employeeEquityEmployerDeduction({...facts,route}),{status:'outside',ceiling:0,deductionYear:null});
 }
 assert.equal(employeeEquityEmployerDeduction({...facts,directEmployer:false}).status,'outside');
 assert.throws(()=>employeeEquityEmployerDeduction({...facts,participationCharge:100.001}),/decimal places/);
});
test('No-trustee sale distinguishes a deferred ordinary benefit from a later nominal capital result',()=>{
 const facts={route:'nontrustee-option',confirmed:true,proceeds:82500,acquisitionCost:22500,sellingExpenses:1650};
 assert.deepEqual(nontrusteeEquitySale(facts),{status:'ordinary',netAmount:58350,ordinaryIncome:58350});
 assert.deepEqual(nontrusteeEquitySale({...facts,proceeds:22500}),{status:'review',netAmount:-1650,ordinaryIncome:null});
 assert.deepEqual(nontrusteeEquitySale({...facts,route:'nontrustee-share'}),{status:'nominal-capital',netAmount:58350,ordinaryIncome:null});
 assert.throws(()=>nontrusteeEquitySale({...facts,route:'trustee-wage'}),/non-trustee route/);
 assert.throws(()=>nontrusteeEquitySale({...facts,confirmed:false}),/Confirm/);
});
test('Rule 7(b)(2) compares tax after allocation-date adjustments and signs the certificate difference',()=>{
 const facts={allocationTax:10000.12,adjustment:1000.09,realizationTax:10000.15,certificateTax:10500,confirmed:true};
 assert.deepEqual(earlyEmploymentWithholding(facts),{adjustedAllocationTax:11000.21,realizationTax:10000.15,comparisonAmount:11000.21,higher:'allocation',certificateDifference:-500.21});
 assert.equal(earlyEmploymentWithholding({...facts,realizationTax:11000.21}).higher,'equal');
 assert.equal(earlyEmploymentWithholding({...facts,realizationTax:11000.22}).higher,'realization');
 assert.equal(earlyEmploymentWithholding({...facts,certificateTax:null}).certificateDifference,null);
 assert.throws(()=>earlyEmploymentWithholding({...facts,adjustment:0.001}),/decimal places/);
 assert.throws(()=>earlyEmploymentWithholding({...facts,confirmed:false}),/Confirm/);
});
test('The 2026 Authority example and the statutory acquisition-year rule can produce different §102 windows',()=>{
 const result=equitySpreadingReference(spreadInput);
 assert.equal(result.status,'review');
 assert.deepEqual(result.rows,[{year:2025,amount:60000},{year:2026,amount:60000}]);
 assert.deepEqual(result.authorityRows,[{year:2024,amount:40000},{year:2025,amount:40000},{year:2026,amount:40000}]);
 const capped=equitySpreadingReference({...spreadInput,acquisitionYear:2020,grantYear:2020});
 assert.equal(capped.status,'aligned');
 assert.deepEqual(capped.rows.map(row=>row.year),[2023,2024,2025,2026]);
 assert.equal(equitySpreadingReference({...spreadInput,acquisitionYear:2026,grantYear:2026}).rows.length,1);
});
test('An ordinary-income award stays in the realization year and a §3(ט) window needs verified dates',()=>{
 const ordinary=equitySpreadingReference({...spreadInput,route:'employment'});
 assert.deepEqual(ordinary.rows,[{year:2026,amount:120000}]);
 const option=equitySpreadingReference({...spreadInput,route:'option',verifiedFirstYear:2021});
 assert.equal(option.rows.length,6);
 near(option.rows.reduce((total,row)=>total+row.amount,0),120000);
 assert.throws(()=>equitySpreadingReference({...spreadInput,route:'option',verifiedFirstYear:2020}),/six tax years/);
 assert.throws(()=>equitySpreadingReference({...spreadInput,confirmed:false}),/Confirm/);
 assert.throws(()=>equitySpreadingReference({...spreadInput,acquisitionYear:2027}),/acquisition years/);
});
test('Circular3/2003 A retains exact paid costs, reference half-shekel and unrounded split',()=>{const r=employeeEquity(p);assert.equal(r.indexedCost,675);assert.equal(r.benefit,3125);assert.equal(r.listed.referenceCost,463.5);assert.equal(r.listed.referenceNet,1036.5);near(r.employment,155475/103);near(r.capital,166400/103);near(r.capitalTax,41600/103);assert.notEqual(r.employment,1509);assert.equal(r.listed.employmentCapped,false);});
test('Circular B reference is capped at actual benefit rather than generating negative capital',()=>{const r=employeeEquity({...p,averagePrice:3900});near(r.listed.indexedBenchmark,515475/103);assert.equal(r.employment,3125);assert.equal(r.capital,0);assert.equal(r.capitalTax,0);assert.equal(r.listed.employmentCapped,true);});
test('Official CPA historical2020 scenario independently checks benefit and split, not a2026rate fiction',()=>{const r=employeeEquity(cpa);assert.equal(r.grossValue,38500);assert.equal(r.indexedCost,3675);assert.equal(r.benefit,34825);assert.equal(r.employment,14700);assert.equal(r.capital,20125);assert.equal(r.capitalTax,5031.25);assert.equal(r.employment*.47+r.capitalTax,11940.25);assert.equal(r.ordinary,null);});
test('Sale expenses reduce benefit once and do not reduce listed reference a second time',()=>{const without=employeeEquity({...p,sellingExpenses:0}),withFee=employeeEquity(p);near(without.employment,withFee.employment);near(without.capital-withFee.capital,200);assert.equal(without.benefit-withFee.benefit,200);assert.equal(without.listed.referenceNet,withFee.listed.referenceNet);});
test('Exercise payment after reference index remains back-adjusted, not omitted or forbidden',()=>{const r=employeeEquity(p);assert.equal(r.listed.referenceCost,200*103/100+300*103/120);assert.equal(r.payments[1].indexedAtRealization,375);});
test('Completed unsplit capital versus ordinary and earlycapital routes keep distinct income types',()=>{const cap=employeeEquity({...p,route:'capital-unsplit'});assert.equal(cap.employment,0);assert.equal(cap.capital,3125);assert.equal(cap.capitalTax,781.25);for(const route of ['trustee-wage','capital-early']){const r=employeeEquity({...p,route});assert.equal(r.employment,3125);assert.equal(r.capital,0);assert.equal(r.capitalTax,0);assert.equal(r.listed,null);}});
test('Independently eligible loss offsets capital only, never salary or a second phantom loss',()=>{const r=employeeEquity({...cpa,capitalLossUsed:10000});assert.equal(r.employment,14700);assert.equal(r.taxableCapital,10125);assert.equal(r.capitalTax,2531.25);assert.throws(()=>employeeEquity({...cpa,capitalLossUsed:20126}));assert.throws(()=>employeeEquity({...cpa,route:'capital-early',capitalLossUsed:1}));const all=employeeEquity({...cpa,capitalLossUsed:20125});assert.equal(all.taxableCapital,0);assert.equal(all.employment,14700);});
test('Negative benefit and negative listed benchmark require review rather than invented deductible loss or wage floor',()=>{assert.throws(()=>employeeEquity({...p,grossValue:800}));assert.throws(()=>employeeEquity({...p,averagePrice:100}));const zero=employeeEquity({...p,grossValue:875});assert.equal(zero.benefit,0);assert.equal(zero.employment,0);assert.equal(zero.capitalTax,0);});
test('Free awards and multiple actual payment records conserve the benefit without an assumed acquisition cost',()=>{const free=employeeEquity({...p,route:'capital-unsplit',grossValue:100000,sellingExpenses:0,payments:[{amount:0,indexAtPayment:100}]});assert.equal(free.benefit,100000);assert.equal(free.capitalTax,25000);const many=employeeEquity({...p,payments:[...p.payments,{amount:25,indexAtPayment:150}]});assert.equal(many.indexedCost,700);near(many.employment,employeeEquity(p).employment-25);});
test('Independent2026band crossing differs from2025 and excludes credits and surcharge',()=>{const r=employeeEquity({...cpa,ordinaryComparison:true,ordinaryScopeVerified:true,otherOrdinaryIncome:220000});assert.equal(r.ordinary.component,8000*.20+6700*.31);assert.equal(r.selectedTaxComponents,8708.25);assert.equal(r.surcharge,null);const old=employeeEquity({...cpa,year:2025,ordinaryComparison:true,ordinaryScopeVerified:true,otherOrdinaryIncome:220000});assert.equal(old.ordinary.component,4557);});
test('2026high ordinary component is47% alone, not50% plus duplicate general additionaltax',()=>{const r=employeeEquity({...p,route:'trustee-wage',grossValue:10000,sellingExpenses:0,payments:[{amount:0,indexAtPayment:100}],ordinaryComparison:true,ordinaryScopeVerified:true,otherOrdinaryIncome:800000,additionalComparison:true,additionalScopeVerified:true,totalBefore:800000,capitalBefore:0});near(r.ordinary.component,4700);assert.equal(r.surcharge.generalIncrement,300);assert.equal(r.surcharge.capitalIncrement,0);near(r.selectedTaxComponents,5000);});
test('Both additionaltax layers include eligible102capital without treating salary ascapital-source',()=>{const args={...p,route:'capital-unsplit',grossValue:100000,sellingExpenses:0,payments:[{amount:0,indexAtPayment:100}],additionalComparison:true,additionalScopeVerified:true,totalBefore:700000,capitalBefore:700000};const r=employeeEquity(args);near(r.surcharge.generalIncrement,2353.2);near(r.surcharge.capitalIncrement,1568.8);assert.equal(r.surcharge.totalIncrement,3922);const wage=employeeEquity({...args,route:'capital-early'});near(wage.surcharge.generalIncrement,2353.2);assert.equal(wage.surcharge.capitalIncrement,0);assert.equal(wage.surcharge.after.capitalTaxable,700000);});
test('Loss reduces both relevant annual increment bases once, and exact threshold has no excess',()=>{const r=employeeEquity({...p,route:'capital-unsplit',grossValue:100000,sellingExpenses:0,payments:[{amount:0,indexAtPayment:100}],capitalLossUsed:78440,additionalComparison:true,additionalScopeVerified:true,totalBefore:700000,capitalBefore:700000});assert.equal(r.taxableCapital,21560);assert.equal(r.surcharge.after.totalTaxable,721560);assert.equal(r.surcharge.after.capitalTaxable,721560);assert.equal(r.surcharge.totalIncrement,0);assert.equal(r.capitalTax,5390);});
test('Disjoint salary and capital-source baselines must both fit inside the annual total',()=>{const args={...p,ordinaryComparison:true,ordinaryScopeVerified:true,otherOrdinaryIncome:700000,additionalComparison:true,additionalScopeVerified:true,totalBefore:700000,capitalBefore:700000};assert.throws(()=>employeeEquity(args),/disjoint/);assert.doesNotThrow(()=>employeeEquity({...args,totalBefore:1400000}));assert.throws(()=>employeeEquity({...p,additionalComparison:true,additionalScopeVerified:true,totalBefore:1,capitalBefore:2}));});
test('Unsupported routes, invalid inputs and unverified legal scopes reject numeric output',()=>{for(const c of [{year:2024},{year:'2026'},{route:'review'},{route:'nontrustee-option'},{recordsVerified:1},{scopeVerified:false},{grossValue:-1},{sellingExpenses:NaN},{realizationIndex:0},{referenceIndex:0},{quantity:0},{averagePrice:'1500'},{capitalLossUsed:Infinity},{payments:[]},{payments:Array(101).fill(p.payments[0])},{payments:[{amount:100,indexAtPayment:0}]},{ordinaryComparison:true,ordinaryScopeVerified:false},{additionalComparison:true,additionalScopeVerified:false}])assert.throws(()=>employeeEquity({...p,...c}));});
test('Routes prepare role-specific evidence and distinguish later-sale basis, exercise and actual official submission',()=>{for(const route of Object.keys(EQUITY_ROUTES))for(const actor of ['employee','company','trustee']){const r=equityPreparation({route,actor,event:'realization',recordsVerified:true});assert.ok(r.steps.length>=4);assert.equal(r.approval,null);assert.equal(r.legalDeadline,null);assert.equal(r.submitted,false);}const exercise=equityPreparation({route:'capital-listed',actor:'employee',event:'exercise',recordsVerified:true});assert.match(exercise.steps.join(' '),/not automatically a sale/);assert.match(exercise.steps.join(' '),/already included/);const later=equityPreparation({route:'nontrustee-share',actor:'employee',event:'later-sale',recordsVerified:true});assert.match(later.steps.join(' '),/same benefit again/);assert.throws(()=>equityPreparation({route:'review',actor:'employee',event:'special',recordsVerified:false}));});
test('Exact fractions remain unrounded; records are not mutated or converted into certified tax outcomes',()=>{const original=structuredClone(p),r=employeeEquity(p);assert.deepEqual(p,original);near(r.employment+r.capital,r.benefit);near(r.employment+r.taxableCapital+r.capitalLossUsed,r.benefit);for(const k of ['completeAnnualTax','certifiedEntitlement','withholdingInstruction','refundOrDebt','legalDeadline'])assert.equal(r[k],null);});
test('Employeeequityservicefinder distinguishes plan/reporting/employee routes and102limitedcoverage',()=>{assert.equal(FORMS.length,114);assert.deepEqual(filterForms(FORMS,{goal:'employee-equity'}).map(f=>f.id),['102PLAN','146','156','106','135','1301']);assert.equal(SECTION_GUIDES['102'].status,'partial');assert.equal(SECTION_GUIDES['102'].links[0][1],'investments/equity');assert.match(FORMS.find(f=>f.id==='156').documents.join(' '),/2024.*2026/);});
test('Captured equity primary documents retain recorded bytes, SHA and hosting distinctions',async()=>{for(const folder of ['equity-law','equity-reporting','equity-examples']){const o=JSON.parse(await readFile(new URL(`../research/${folder}/sources.json`,import.meta.url),'utf8'));for(const s of o.documents){const b=await readFile(new URL('../'+s.path,import.meta.url));assert.equal(b.length,s.bytes,s.path);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256,s.path);}}});
