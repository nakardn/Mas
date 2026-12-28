import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {EXPENSE_ROWS,businessProfit,trainingDeduction,niDeduction,expensePreparation,taxProcedureExpense,businessBadDebt,financingExpenseAfterRefund,withholdingDeductionReview,invoiceDeductionReview,cashSanctionDeductionReview} from '../dist/business-deductions.mjs';
import {annualLedger} from '../dist/annual-ledger.mjs';

test('Cash sanction restriction uses the actual payment date and documented stage',()=>{
 const paidDate='2026-01-01',confirmed=true;
 assert.equal(cashSanctionDeductionReview({paidDate:'2025-12-31',stage:'imposed',confirmed}).status,'before-commencement');
 assert.equal(cashSanctionDeductionReview({paidDate,stage:'none',confirmed}).status,'no-sanction');
 assert.equal(cashSanctionDeductionReview({paidDate,stage:'imposed'}).status,'verify-records');
 assert.deepEqual(cashSanctionDeductionReview({paidDate,stage:'intent',confirmed,noticeServed:'2026-12-31'}),
  {status:'intent',responseReference:'2027-02-14'});
 assert.deepEqual(cashSanctionDeductionReview({paidDate,stage:'pending-appeal',confirmed,decisionServed:'2026-04-01',demandServed:'2026-04-03'}),
  {status:'pending-appeal',appealReference:'2026-05-01',sanctionPaymentReference:'2026-05-03'});
 assert.equal(cashSanctionDeductionReview({paidDate,stage:'reduced',confirmed,excessTax:'450.01'}).status,'review-judgment');
});

test('Cash sanction appeal refund traces verified income-tax principal and dates',()=>{
 const record={paidDate:'2026-01-01',stage:'overturned',confirmed:true};
 assert.equal(cashSanctionDeductionReview(record).status,'verify-excess-tax');
 assert.deepEqual(cashSanctionDeductionReview({...record,excessTax:'0'}),{status:'no-excess-tax',principal:0});
 const payment={...record,excessTax:'450.01',taxPaidDate:'2026-03-13'};
 assert.equal(cashSanctionDeductionReview({...payment,refundDate:'2026-03-12'}).status,'verify-refund-date');
 assert.deepEqual(cashSanctionDeductionReview({...payment,refundDate:'2026-11-30'}),
  {status:'refund',principal:450.01,taxPaidDate:'2026-03-13',refundDate:'2026-11-30'});
 assert.equal(cashSanctionDeductionReview(payment).refundDate,null);
 assert.throws(()=>cashSanctionDeductionReview({...payment,excessTax:'450.001'}),/agorot/);
});

const procedureExpense = {year:2026,kind:'return',accounting:'cash',eventDate:'2026-02-01',
 paid:1200,income:'business',books:'based-on-books',confirmed:true};

test('Section 32(18) uses the payment commencement and strictly-above threshold from the invoice date',()=>{
 const input={paidDate:'2026-06-03',invoiceType:'ordinary',invoiceDate:'2026-05-31',netAmount:'5000.01',allocation:'missing'};
 assert.deepEqual(invoiceDeductionReview(input),{threshold:10000,amount:5000.01,invoiceDate:'2026-05-31',status:'threshold-not-exceeded'});
 assert.equal(invoiceDeductionReview({...input,invoiceDate:'2026-06-01'}).status,'missing-allocation');
 assert.equal(invoiceDeductionReview({...input,invoiceDate:'2026-06-01',netAmount:'5000'}).status,'threshold-not-exceeded');
 assert.equal(invoiceDeductionReview({...input,netAmount:'10000.01',allocation:'provisional'}).status,'provisional-only');
 assert.equal(invoiceDeductionReview({...input,netAmount:'10000.01',allocation:'verified'}).status,'allocation-recorded');
 assert.equal(invoiceDeductionReview({...input,invoiceDate:'2025-07-01',paidDate:'2025-07-31'}).status,'before-expense-commencement');
 assert.equal(invoiceDeductionReview({...input,invoiceDate:'2025-07-01',paidDate:'2025-08-01',netAmount:'20000.01'}).threshold,20000);
 assert.equal(invoiceDeductionReview({...input,invoiceType:'exempt-or-zero'}).status,'no-vat-component');
 assert.equal(invoiceDeductionReview({...input,invoiceType:'special'}).status,'special-treatment');
 assert.equal(invoiceDeductionReview({...input,invoiceDate:'2024-12-31'}).status,'check-other-invoice-year');
});

test('The amended withholding deduction check keeps the actual payment date, shortfalls and recorded exceptions separate',()=>{
 const input={paidDate:'2026-01-01',duty:'yes',required:'130.01',deducted:'150.01',remitted:'130.00',report:'pending'};
 assert.deepEqual(withholdingDeductionReview(input),{status:'records-incomplete',withholdingShortfall:0,remittanceShortfall:20.01,reportVerified:false});
 assert.equal(withholdingDeductionReview({...input,paidDate:'2025-12-31'}).status,'earlier-law');
 assert.equal(withholdingDeductionReview({...input,mainlyPrivate:true}).status,'mixed-use-review');
 assert.equal(withholdingDeductionReview({...input,required:'',exception:'recipient-paid'}).status,'exception-recorded');
 assert.equal(withholdingDeductionReview({...input,duty:'no'}).status,'no-duty-recorded');
 assert.equal(withholdingDeductionReview({...input,required:''}).status,'amounts-needed');
 assert.equal(withholdingDeductionReview({...input,required:'0'}).status,'check-zero-duty');
 assert.equal(withholdingDeductionReview({...input,remitted:'150.01',report:'confirmed'}).status,'records-complete');
 assert.equal(withholdingDeductionReview({...input,deducted:'100.00',remitted:'130.01'}).withholdingShortfall,30.01);
 assert.throws(()=>withholdingDeductionReview({...input,deducted:'0.001'}),/agorot/);
});

test('financing deduction uses the larger exception and applies the 15% threshold to principal', () => {
 const expense={year:2026,expense:1200,exemptReturn:800,requiredReturn:210,selfAssessmentTax:30000,
  incomeTaxOverpayment:6000,withinThresholdReturn:390,confirmed:true};
 assert.deepEqual(financingExpenseAfterRefund(expense),
  {principalThreshold:4500,exception:390,restriction:410,deductionReduction:410,deduction:790});
 const limited=financingExpenseAfterRefund({...expense,expense:200,requiredReturn:500,incomeTaxOverpayment:2000});
 assert.deepEqual(limited,{principalThreshold:2000,exception:500,restriction:300,deductionReduction:200,deduction:0});
 assert.throws(() => financingExpenseAfterRefund({...expense,requiredReturn:801}), /part of the total/);
 assert.throws(() => financingExpenseAfterRefund({...expense,selfAssessmentTax:0}), /no qualifying/);
});

test('bad debts use the record of the year the debt became bad and the qualifying portion', () => {
 const facts={year:2025,route:'deduction',eventDate:'2025-11-01',available:1600,matched:1000,confirmed:true};
 assert.deepEqual(businessBadDebt(facts),{deduction:1000,recovery:0,unmatchedReceipt:0,remaining:600});
 assert.throws(() => businessBadDebt({...facts,year:2026}), /selected tax year/);
 assert.throws(() => businessBadDebt({...facts,matched:1600.01}), /outstanding balance/);
});

test('a later collection separates matched business receipts from other cash', () => {
 const facts={year:2026,route:'recovery',eventDate:'2026-04-01',priorYear:2025,available:1000,
  matched:620.01,total:730.50,confirmed:true};
 assert.deepEqual(businessBadDebt(facts),{deduction:0,recovery:620.01,unmatchedReceipt:110.49,remaining:379.99});
 assert.throws(() => businessBadDebt({...facts,priorYear:2026}), /earlier tax year/);
 assert.throws(() => businessBadDebt({...facts,total:620}), /cannot exceed/);
});

test('return preparation uses the supplied payment or service year and checks the books', () => {
 assert.equal(taxProcedureExpense(procedureExpense).deduction, 1200);
 const accrual = {...procedureExpense,accounting:'accrual',eventDate:'2025-12-31'};
 assert.equal(taxProcedureExpense(accrual).deduction, 0);
 assert.equal(taxProcedureExpense({...accrual,year:2025}).deduction, 1200);
 assert.equal(taxProcedureExpense({...procedureExpense,books:'missing-books'}).deduction, 0);
 assert.equal(taxProcedureExpense({...procedureExpense,income:'other',books:''}).deduction, 1200);
});

test('appeal deductions subtract awarded costs and respect the finding', () => {
 const appeal = {...procedureExpense,kind:'appeal',paid:1299.12,awarded:450.01,appealFinding:'clear'};
 assert.equal(taxProcedureExpense(appeal).deduction, 849.11);
 assert.equal(taxProcedureExpense({...appeal,appealFinding:'barred'}).deduction, 0);
 const excess = taxProcedureExpense({...appeal,awarded:1300});
 assert.equal(excess.deduction, 0);
 assert.equal(excess.awardExceedsClaim, true);
 assert.throws(() => taxProcedureExpense({...appeal,appealFinding:''}), /finding/);
});
import {FORMS,SOURCES} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} ≠ ${b}`);
const rows=()=>EXPENSE_ROWS.map(([key])=>({key,recorded:0,addback:0,mode:'net'}));
const profit={year:2025,accounting:'accrual',vat:'vat-registered',income:300000,openingInventory:10000,purchases:60000,closingInventory:15000,additionalDepreciation:0,withheld:0,excludedPayments:0,rows:rows().map(r=>r.key==='services'?{...r,recorded:45000}:r.key==='vehicle'?{...r,mode:'book',recorded:50000,addback:27500}:r.key==='depreciation'?{...r,recorded:10000}:r),scopeVerified:true,recordsVerified:true,taxBasisVerified:true,noPersonalDeductionsVerified:true,complianceVerified:true};
const training={year:2025,regime:'ordinary',paid:7000,businessBase:140000,salaryFunded:200000,scopeVerified:true,recordsVerified:true,baseVerified:true,salaryBaseVerified:true,noDuplicateVerified:true};
const ni={year:2025,route:'nonwage',mode:'components',paid:10000,refund:2000,incomeCap:100000,healthExcluded:0,additionsExcluded:0,recordsVerified:true,routeVerified:true,capVerified:true,exclusionsVerified:true};
const payer=(classification,taxable,key='payer-1')=>({key,mode:'annual',classification,certificate:{taxable,insured:0,pension:0,withheld:0},recordsVerified:true});
const annual={year:2025,payers:[payer('business',100000)],monthlyPoints:Array(12).fill(2.25),pensionMode:'none',donations:0,scopeVerified:true,pointsVerified:true,noDuplicateReliefVerified:true};
const pension={year:2025,route:'ordinary',creditRegime:'ordinary',age50:false,wage:0,insured:0,other:100000,business:100000,standalone:17000,payroll:0,life:0,survivor:0,totalForMember:17000,memberReference:24069,memberStatusVerified:false,deduction:'maximum',creditBasis:'income',allocationMode:'pension-only',allocations:{first:{payroll:0,independent:0,life:0,survivor:0},second:{payroll:0,independent:0,life:0,survivor:0}},postUninsured:0,salaryBaseVerified:false,extraBase:0,noDisabilityDeductionVerified:false,annualSalary:false,points:2.25,withheld:0,annualScopeVerified:false,recordsVerified:true,scopeVerified:true};

test('The 2024 business and training worksheets reconcile Form 1320 and the official training example',()=>{
 const inputs={...profit,year:2024};
 const result=businessProfit(inputs);
 assert.equal(result.taxProfit,167500);
 const trainingInputs={...training,year:2024};
 const fund=trainingDeduction(trainingInputs);
 assert.equal(fund.coordinatedCeiling,104853);
 near(fund.deduction,4718.385);
 assert.equal(Math.round(fund.deduction),4718);
 const ledger=annualLedger({...annual,year:2024,payers:[payer('business',167500)],businessSource:{inputs,payerKey:'payer-1'},trainingInputs});
 near(ledger.taxableIncome,162781.615);
});

test('2024 National Insurance uses gross eligible payments despite prior-year assessment refunds',()=>{
 const inputs={...ni,year:2024,refund:15000};
 const result=niDeduction(inputs);
 assert.equal(result.netPrincipal,-5000);
 assert.equal(result.deductionPrincipal,10000);
 assert.equal(result.deduction,5200);
 assert.equal(result.incomeAddition,0);
 assert.equal(niDeduction({...inputs,incomeCap:2000}).deduction,2000);
 assert.throws(()=>niDeduction({...inputs,mode:'net',netPrincipal:-5000,refundsPresent:true}),/gross payments/);
 assert.equal(niDeduction({...inputs,route:'employer-exception',employerExceptionVerified:true}).annualImportEligible,false);
 const ledger=annualLedger({...annual,year:2024,niInputs:inputs});
 assert.equal(ledger.taxableIncome,94800);
 assert.equal(ledger.niIncomeAddition,0);
 assert.throws(()=>annualLedger({...annual,niInputs:inputs}),/same-year National Insurance/);
 const later=niDeduction({...inputs,year:2025});
 assert.equal(later.deduction,0);
 assert.equal(later.incomeAddition,2600);
});

test('Independent1320fixture reconciles recorded costs and one vehicle addback to167500',()=>{const r=businessProfit(profit);assert.equal(r.costOfSales,55000);assert.equal(r.recordedExpenses,160000);assert.equal(r.bookProfit,140000);assert.equal(r.knownAddbacks,27500);assert.equal(r.taxProfit,167500);assert.equal(r.taxBasisExpenses,132500);assert.equal(r.formCompleted,false);});
test('Already-net allowance gives the same profit without adding the restriction twice',()=>{const r=businessProfit({...profit,rows:profit.rows.map(r=>r.key==='vehicle'?{...r,mode:'net',recorded:22500,addback:0}:r)});assert.equal(r.taxProfit,167500);assert.equal(r.knownAddbacks,0);assert.throws(()=>businessProfit({...profit,rows:profit.rows.map(r=>r.key==='vehicle'?{...r,mode:'net'}:r)}),/already-net/);});
test('Inventory purchases enter COGS once; negative trading inventory and duplicate expense categories reject',()=>{assert.equal(businessProfit(profit).costOfSales,55000);assert.throws(()=>businessProfit({...profit,closingInventory:70001}));assert.throws(()=>businessProfit({...profit,rows:[...profit.rows.slice(0,-1),profit.rows[0]]}));assert.throws(()=>businessProfit({...profit,rows:profit.rows.slice(1)}));});
test('Reference private/capital/tax payments and customerwithholding are never subtracted as business expenses',()=>{const r=businessProfit({...profit,excludedPayments:100000,withheld:5000});assert.equal(r.taxProfit,167500);assert.equal(r.withheld,5000);assert.equal(r.excludedPayments,100000);});
test('A capital payment kept outside expenses leaves only an independently established depreciation allowance',()=>{const r=businessProfit({...profit,income:100000,openingInventory:0,purchases:0,closingInventory:0,excludedPayments:12000,rows:rows().map(r=>r.key==='depreciation'?{...r,recorded:3960}:r)});assert.equal(r.taxProfit,96040);assert.equal(r.excludedPayments,12000);});
test('Unresolved positive allowance blocks taxprofit, while a negative result routes to loss review',()=>{const review=businessProfit({...profit,rows:profit.rows.map(r=>r.key==='vehicle'?{...r,mode:'review'}:r)});assert.equal(review.taxProfit,null);assert.equal(review.annualImportEligible,false);assert.equal(review.bookProfit,140000);const loss=businessProfit({...profit,income:100000});assert.equal(loss.taxProfit,-32500);assert.equal(loss.lossReview,true);assert.equal(loss.recognizedLoss,null);assert.equal(loss.annualImportEligible,false);});
test('Cash reporter cannot add an accrual-only unpaid baddebt to costs',()=>{assert.throws(()=>businessProfit({...profit,accounting:'cash',rows:profit.rows.map(r=>r.key==='bad-debts'?{...r,recorded:1000}:r)}));});
test('All ordinaryprofit bases and legal confirmations are independently validated',()=>{for(const k of ['scopeVerified','recordsVerified','taxBasisVerified','noPersonalDeductionsVerified','complianceVerified'])assert.throws(()=>businessProfit({...profit,[k]:false}));for(const change of [{year:2023},{vat:'auto'},{income:NaN},{withheld:-1},{accounting:'either'},{rows:profit.rows.map(r=>r.key==='services'?{...r,addback:45001}:r)}])assert.throws(()=>businessProfit({...profit,...change}));});
test('Actual official training example keeps104853coordinated base and4718.385exact alongside printed4718',()=>{const r=trainingDeduction(training);assert.equal(r.salaryReduction,188544);assert.equal(r.coordinatedCeiling,104853);assert.equal(r.eligibleIncome,104853);near(r.formulaMaximum,4718.385);near(r.deduction,4718.385);assert.equal(Math.round(r.deduction),4718);assert.equal(r.filingRoundingDetermined,false);});
test('Training cap coordination is min(business, cap−salary), not min(business,cap)−salary',()=>{const r=trainingDeduction({...training,businessBase:100000,salaryFunded:50000,paid:10000});assert.equal(r.eligibleIncome,100000);assert.equal(r.deduction,4500);assert.equal(trainingDeduction({...training,paid:2000}).deduction,2000);});
test('Training literalfullcap and growth reference are separate, with no claimed withdrawal exemption',()=>{const r=trainingDeduction({...training,businessBase:500000,salaryFunded:0,paid:30000});near(r.deduction,13202.865);assert.equal(r.publishedWholeMaximum,13203);assert.equal(r.growthDepositReference,20566);assert.equal(r.aboveGrowthReference,9434);assert.equal(r.fullWithdrawalExemptionDetermined,false);});
test('Specified training deduction traces the printed example without inventing exact fullcap rounding',()=>{const r=trainingDeduction({...training,deduction:4718,selectionVerified:true});assert.equal(r.deduction,4718);near(r.availableMaximum,4718.385);assert.equal(r.filingRoundingDetermined,false);assert.equal(trainingDeduction({...training,deduction:0,selectionVerified:true}).deduction,0);assert.throws(()=>trainingDeduction({...training,deduction:4718}));assert.throws(()=>trainingDeduction({...training,businessBase:500000,salaryFunded:0,paid:30000,deduction:13203,selectionVerified:true}));});
test('Micro30%retains independently established17(5A)training exception',()=>{const r=trainingDeduction({...training,year:2026,regime:'micro',businessBase:70000,salaryFunded:0,paid:5000});assert.equal(r.deduction,3150);assert.equal(r.regime,'micro');});
test('Unknown statutory training base or salary coordination is rejected rather than derived from turnover',()=>{for(const k of ['scopeVerified','recordsVerified','baseVerified','salaryBaseVerified','noDuplicateVerified'])assert.throws(()=>trainingDeduction({...training,[k]:false}));for(const change of [{year:2023},{regime:'vat-exempt'},{businessBase:NaN},{paid:-1}])assert.throws(()=>trainingDeduction({...training,...change}));});
test('OrdinaryNI52%deduction nets actual principal once and respects actualcap',()=>{assert.equal(niDeduction(ni).deduction,4160);assert.equal(niDeduction({...ni,paid:12000,refund:3000}).deduction,4680);const cap=niDeduction({...ni,incomeCap:3000});assert.equal(cap.deduction,3000);assert.equal(cap.unrelievedDeduction,1160);assert.equal(cap.unusedDeductionCarryForward,false);});
test('Excess prior-year refund creates52%currentbusiness income from2025 without a negative deduction',()=>{for(const year of [2025,2026]){const r=niDeduction({...ni,year,paid:5000,refund:11000});assert.equal(r.deduction,0);assert.equal(r.incomeAddition,3120);assert.equal(r.priorReturnsAmended,false);}const equal=niDeduction({...ni,refund:10000});assert.equal(equal.deduction,0);assert.equal(equal.incomeAddition,0);});
test('2025 NI filing fields follow the selected person and keep the filing principal separate from the deduction',()=>{
 const input={...ni,year:2025,paid:5000,refund:11000};
 const registered=niDeduction({...input,filingPerson:'registered'}).filing2025;
 assert.equal(registered.excessIncomeItem2aField,'250');
 assert.equal(registered.excessIncomeComponent,3120);
 assert.equal(registered.item54Field,'030');
 const spouse=niDeduction({...input,filingPerson:'spouse'}).filing2025;
 assert.equal(spouse.excessIncomeItem2aField,'270');
 assert.equal(spouse.item54Field,'089');
 const positive=niDeduction({...input,filingPerson:'spouse',refund:1000,incomeCap:500});
 assert.equal(positive.filing2025.principalBeforeIncomeCap,4000);
 assert.equal(positive.filing2025.excessIncomeItem2aField,null);
 assert.equal(positive.deduction,500);
 assert.equal(niDeduction({...input,filingPerson:'spouse',refund:5000}).filing2025.excessIncomeItem2aField,null);
 assert.equal(niDeduction(input).filing2025,null);
 assert.equal(niDeduction({...input,year:2026,filingPerson:'spouse'}).filing2025,null);
 assert.equal(niDeduction({...input,route:'micro',filingPerson:'spouse'}).filing2025,null);
});
test('Net-principal representation ignores inactive gross fields and doesnotnet a refund twice',()=>{const r=niDeduction({...ni,mode:'net',netPrincipal:8000,refundsPresent:true,paid:NaN,refund:999999});assert.equal(r.netPrincipal,8000);assert.equal(r.deduction,4160);assert.equal(r.paid,null);assert.equal(r.refund,null);const neg=niDeduction({...ni,mode:'net',netPrincipal:-6000,refundsPresent:false});assert.equal(neg.incomeAddition,3120);assert.equal(neg.refundsPresent,true);});
test('Health and late/refund additions are excluded reference amounts, not reductions of already-clean principal',()=>{const r=niDeduction({...ni,healthExcluded:3000,additionsExcluded:500});assert.equal(r.deduction,4160);assert.equal(r.healthExcluded,3000);assert.equal(r.additionsExcluded,500);});
test('MicroNI deduction displaced; any known refund requires unresolved-income review rather than automaticzero',()=>{const zero=niDeduction({...ni,route:'micro',refund:0});assert.equal(zero.deduction,0);assert.equal(zero.incomeAddition,0);for(const r of [niDeduction({...ni,route:'micro'}),niDeduction({...ni,route:'micro',refund:20000}),niDeduction({...ni,route:'micro',mode:'net',netPrincipal:8000,refundsPresent:true})]){assert.equal(r.review,true);assert.equal(r.incomeAddition,null);assert.equal(r.annualImportEligible,false);}});
test('Employer-not-liable exception is not employerfailedtopay and needs actualspecific proof',()=>{assert.throws(()=>niDeduction({...ni,route:'employer-exception'}));assert.equal(niDeduction({...ni,route:'employer-exception',employerExceptionVerified:true}).deduction,4160);});
test('Invalid NIyear, cap, source mode and unverified exclusions cannot produce a deduction',()=>{for(const k of ['recordsVerified','routeVerified','capVerified','exclusionsVerified'])assert.throws(()=>niDeduction({...ni,[k]:false}));for(const change of [{year:2023},{mode:'both'},{paid:-1},{incomeCap:NaN},{mode:'net',netPrincipal:Infinity,refundsPresent:false}])assert.throws(()=>niDeduction({...ni,...change}));});
test('Ordinaryprofit source imports once, with exact year/profit/withholding and no automatic loss offset',()=>{const r=annualLedger({...annual,payers:[payer('business',167500)],businessSource:{payerKey:'payer-1',inputs:profit}});assert.equal(r.payers.business,167500);near(r.modeledTax,16358);for(const change of [{payerKey:'payer-2',inputs:profit},{payerKey:'payer-1',inputs:{...profit,year:2026}},{payerKey:'payer-1',inputs:{...profit,withheld:1}}])assert.throws(()=>annualLedger({...annual,payers:[payer('business',167500)],businessSource:change}));});
test('Business+salary shares annualbands; selfpayments cannot masquerade as insured/payroll employee columns',()=>{const r=annualLedger({...annual,payers:[payer('employment',120000),payer('business',100000,'payer-2')]});near(r.beforeCredits,36274);assert.equal(r.payers.business,100000);assert.throws(()=>annualLedger({...annual,payers:[{...payer('business',100000),certificate:{taxable:100000,insured:100000,pension:6000,withheld:0}}]}));});
test('Selected training uses its verified base and is removed once before annual bands/donation ceiling',()=>{const r=annualLedger({...annual,payers:[payer('employment',200000),payer('business',140000,'payer-2')],trainingInputs:training,donations:110000,donationsVerified:true});near(r.trainingDeduction,4718.385);near(r.taxableIncome,335281.615);near(r.donations.ceiling,100584.4845);near(r.pensionQualifyingOther,135281.615);assert.throws(()=>annualLedger({...annual,trainingInputs:{...training,businessBase:140000}}));});
test('NI income addition needs explicit nonduplication/scope verification and enters annualincome once',()=>{const n={...ni,paid:5000,refund:11000};assert.throws(()=>annualLedger({...annual,niInputs:n}));const r=annualLedger({...annual,niInputs:n,niGainScopeVerified:true});assert.equal(r.niIncomeAddition,3120);assert.equal(r.niDeduction,0);assert.equal(r.taxableIncome,103120);near(r.modeledTax,4538);});
test('NI deemedincome doesnotautomatically redefine every special pension-business credit base',()=>{const r=annualLedger({...annual,pensionMode:'selected',pensionInputs:{...pension,other:103120,business:100000},niInputs:{...ni,paid:5000,refund:11000},niGainScopeVerified:true});assert.equal(r.niIncomeAddition,3120);assert.equal(r.pensionQualifyingOther,103120);assert.equal(r.pensionQualifyingBusiness,100000);assert.equal(r.pension.sourceInputs.business,100000);});
test('Pension qualifyingbase restores47A while actual NI cap/privileged credit base reflect selecteddeductions',()=>{const r=annualLedger({...annual,pensionMode:'selected',pensionInputs:pension,niInputs:{...ni,refund:0,incomeCap:89000}});assert.equal(r.deduction,11000);assert.equal(r.niDeduction,5200);assert.equal(r.taxableIncome,83800);assert.equal(r.pensionQualifyingOther,100000);assert.equal(r.pensionNominal,1750);near(r.modeledTax,96);assert.throws(()=>annualLedger({...annual,pensionMode:'selected',pensionInputs:pension,niInputs:{...ni,refund:0,incomeCap:100000}}));const pp={...pension,route:'privileged',creditRegime:'privileged',standalone:30000,totalForMember:30000,memberStatusVerified:true,postUninsured:83800};const priv=annualLedger({...annual,pensionMode:'selected',pensionInputs:pp,niInputs:{...ni,refund:0,incomeCap:89000}});near(priv.pensionNominal,1466.5);assert.throws(()=>annualLedger({...annual,pensionMode:'selected',pensionInputs:{...pp,postUninsured:89000},niInputs:{...ni,refund:0,incomeCap:89000}}));});
test('Micro source and retainedtraining integrate; ordinaryNIorordinaryexpense stacking rejects',()=>{const micro={year:2026,mode:'ordinary',tradeTurnover:100000,warCompensation:0,directBenefits:0,recordsVerified:true,routeVerified:true},t={...training,year:2026,regime:'micro',businessBase:70000,salaryFunded:0,paid:5000},base={...annual,year:2026,payers:[payer('micro-business',70000)],microSource:{payerKey:'payer-1',inputs:micro},trainingInputs:t};const r=annualLedger(base);assert.equal(r.trainingDeduction,3150);assert.equal(r.taxableIncome,66850);near(r.modeledTax,151);assert.throws(()=>annualLedger({...base,niInputs:{...ni,year:2026,refund:0}}));assert.throws(()=>annualLedger({...base,payers:[payer('micro-business',70000),payer('business',10000,'payer-2')]}));assert.throws(()=>annualLedger({...base,businessSource:{payerKey:'payer-1',inputs:profit}}));});
test('Micro directbenefits must match a separate actual other-earned record rather than enlarge30%base or disappear',()=>{const m={year:2026,mode:'ordinary',tradeTurnover:100000,warCompensation:0,directBenefits:10000,recordsVerified:true,routeVerified:true},base={...annual,year:2026,payers:[payer('micro-business',70000),payer('other-earned',10000,'payer-2')],microSource:{payerKey:'payer-1',benefitPayerKey:'payer-2',inputs:m}};const r=annualLedger(base);assert.equal(r.payers.business,70000);assert.equal(r.payers.taxable,80000);assert.throws(()=>annualLedger({...base,microSource:{payerKey:'payer-1',inputs:m}}));});
test('NIcap impossible totals and microrefund uncertainty block annual results; source/personalinputs are immutable',()=>{assert.throws(()=>annualLedger({...annual,niInputs:{...ni,incomeCap:100001}}));const n={...ni,year:2026,route:'micro'};assert.throws(()=>annualLedger({...annual,year:2026,payers:[payer('micro-business',70000)],niInputs:n}));for(const [fn,input]of [[businessProfit,profit],[trainingDeduction,training],[niDeduction,ni]]){const before=structuredClone(input),r=fn(input);assert.deepEqual(input,before);r.sourceInputs.year=1900;assert.deepEqual(input,before);}});
test('Evidence routes preserve dates, sanctions, source conflict and historical53Aboundary without decisions',()=>{for(const route of ['ordinary','invoice','withholding','cash','books','micro','historical']){const r=expensePreparation({route,recordsVerified:true});for(const k of ['deductibilityDetermined','booksAccepted','violationDetermined','legalDeadline'])assert.equal(r[k],null);assert.equal(r.submitted,false);}assert.match(expensePreparation({route:'invoice',recordsVerified:true}).steps.join(' '),/31 May.*1 June/);assert.match(expensePreparation({route:'cash',recordsVerified:true}).steps.join(' '),/imposed administrative sanction/);assert.match(expensePreparation({route:'historical',recordsVerified:true}).steps.join(' '),/2023.*2024|2024.*2023/);});
test('Captured original laws, forms and guides keep exact hashes with bounded provenance',async()=>{for(const folder of ['ordinary-expenses','training-deduction','ni-deduction']){const m=JSON.parse(await readFile(new URL(`../research/${folder}/sources.json`,import.meta.url),'utf8'));for(const d of m.documents||m.sources){const path=d.path||d.file;if(!path||!d.sha256)continue;const bytes=await readFile(new URL('../'+path,import.meta.url));assert.equal(bytes.length,d.bytes,path);assert.equal(createHash('sha256').update(bytes).digest('hex'),d.sha256,path);}}});
test('New evidence services retain actual printed year and historical159Gscope, distinct from current withdrawal claims',()=>{assert.equal(FORMS.length,114);const ids=filterForms(FORMS,{goal:'business-deductions'}).map(f=>f.id);for(const id of ['NITAXCERT','159ג','1320','1342','1343','1344','106','1301'])assert.ok(ids.includes(id));assert.equal(ids.length,8);assert.equal(FORMS.find(f=>f.id==='1320').source,'businessProfit2025');assert.match(SOURCES.businessProfit2025.url,/2026_1320-2025/);assert.match(FORMS.find(f=>f.id==='159ג').description,/2024/);assert.ok(!filterForms(FORMS,{goal:'withdrawal'}).some(f=>f.id==='159ג'));});
test('Refreshed law guides retain current commencement, source conflict, restored pension basis and unfinished full review',async()=>{for(const k of ['17','18','30','31','32','32א','33','47א','53א','87ד'])assert.ok(SECTION_GUIDES[k].links.some(v=>v[1]==='year-end/deductions'));assert.match(EXPLANATIONS['32'].paragraphs.join(' '),/31 May/);assert.match(EXPLANATIONS['32'].paragraphs.join(' '),/1 June/);assert.match(EXPLANATIONS['47א'].paragraphs.join(' '),/tax year 2025/);assert.match(EXPLANATIONS['53א'].paragraphs.join(' '),/31 December 2024/);const plan=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url),'utf8'));assert.equal(plan.entries.filter(e=>e.businessDeductionReview).length,10);assert.ok(plan.entries.every(e=>e.comprehensiveLegalReview==='pending'));});
test('section 18(a) payroll expense timing distinguishes the January fund exception', async () => {
 const {payrollCostDeductionYear} = await import('../dist/business-deductions.mjs');
 const expense = {year:2026, recipient:'fund', decemberExpense:true, amount:8000, paidDate:'2027-01-31', confirmed:true};
 const result = payrollCostDeductionYear(expense);
 assert.equal(result.monthEnd, '2027-01-31');
 assert.equal(result.deductionYear, 2026);
 assert.equal(result.sameYearAmount, 8000);
 assert.equal(result.exception, true);
 assert.equal(payrollCostDeductionYear({...expense,paidDate:'2027-02-01'}).sameYearAmount, 0);
 assert.equal(payrollCostDeductionYear({...expense,recipient:'employee'}).deductionYear, 2027);
 assert.equal(payrollCostDeductionYear({...expense,decemberExpense:false}).deductionYear, 2027);
 assert.equal(payrollCostDeductionYear({...expense,recipient:'unpaid',paidDate:''}).deductionYear, null);
 assert.throws(()=>payrollCostDeductionYear({...expense,paidDate:'2027-02-30'}), /actual payment date/);
});
