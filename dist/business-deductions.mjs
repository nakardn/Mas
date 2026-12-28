import {calendarMonthsAfter, parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';

export function cashSanctionDeductionReview({
 paidDate, stage, noticeServed, decisionServed, demandServed, confirmed,
 excessTax, taxPaidDate, refundDate,
}={}){
 if(!parseCalendarDate(paidDate))return {status:'payment-date-needed'};
 if(paidDate<'2026-01-01')return {status:'before-commencement'};
 if(confirmed!==true)return {status:'verify-records'};
 const reference=(date,days)=>serviceCalendarReference({serviceDate:date,serviceConfirmed:true},{days}).calendarReference;
 switch(stage){
  case 'none': return {status:'no-sanction'};
  case 'intent': return {status:'intent', responseReference:reference(noticeServed,45)};
  case 'imposed':
  case 'pending-appeal': return {status:stage, appealReference:reference(decisionServed,30), sanctionPaymentReference:reference(demandServed,30)};
  case 'reduced': return {status:'review-judgment'};
  case 'overturned': {
   if(excessTax===''||excessTax==null)return {status:'verify-excess-tax'};
   const principal=money(Number(excessTax),'Excess income tax paid');
   if(Math.round(principal*100)/100!==principal)throw new RangeError('Enter the excess income tax in shekels and agorot.');
   if(principal===0)return {status:'no-excess-tax',principal};
   if(!parseCalendarDate(taxPaidDate))return {status:'verify-tax-payment-date',principal};
   if(refundDate&&(!parseCalendarDate(refundDate)||refundDate<taxPaidDate))return {status:'verify-refund-date',principal};
   return {status:'refund',principal,taxPaidDate,refundDate:refundDate||null};
  }
  default: return {status:'verify-records'};
 }
}

const invoiceAllocationThresholds=[
 ['2026-06-01',5000],['2026-01-01',10000],['2025-01-01',20000]
];
export function invoiceDeductionReview({paidDate,invoiceDate,invoiceType,netAmount,allocation}={}){
 if(!parseCalendarDate(paidDate))return {status:'payment-date-needed'};
 if(paidDate<'2025-08-01')return {status:'before-expense-commencement'};
 if(invoiceType==='exempt-or-zero')return {status:'no-vat-component'};
 if(invoiceType==='special')return {status:'special-treatment'};
 if(invoiceType!=='ordinary')return {status:'verify-invoice-type'};
 if(!parseCalendarDate(invoiceDate))return {status:'invoice-date-needed'};
 const [,threshold]=invoiceAllocationThresholds.find(([from])=>invoiceDate>=from)??[];
 if(!threshold||invoiceDate>='2027-01-01')return {status:'check-other-invoice-year'};
 if(netAmount===''||netAmount==null)return {status:'amount-needed',threshold};
 const amount=money(Number(netAmount),'Invoice amount before VAT');
 if(Math.round(amount*100)/100!==amount)throw new RangeError('Enter the invoice amount in shekels and agorot.');
 const info={threshold,amount,invoiceDate};
 if(amount<=threshold)return {...info,status:'threshold-not-exceeded'};
 const allocationStatuses={
  verified:'allocation-recorded',provisional:'provisional-only',missing:'missing-allocation'
 };
 const status=Object.hasOwn(allocationStatuses,allocation)?allocationStatuses[allocation]:'verify-allocation';
 return {...info,status};
}

const withholdingDeductionStarts='2026-01-01';
export function withholdingDeductionReview({
 paidDate, duty, required, deducted, remitted, report, exception, mainlyPrivate
}={}){
 if(!parseCalendarDate(paidDate))return {status:'payment-date-needed'};
 if(paidDate<withholdingDeductionStarts)return {status:'earlier-law'};
 if(['recipient-paid','officer-approval','no-duty'].includes(exception))return {status:'exception-recorded',exception};
 if(duty==='no')return {status:'no-duty-recorded'};
 if(duty!=='yes')return {status:'verify-duty'};
 if([required,deducted,remitted].some(value=>value===''||value==null))return {status:'amounts-needed'};
 const agorot=(value,label)=>{
  const amount=money(Number(value),label);
  if(Math.round(amount*100)/100!==amount)throw new RangeError('Enter the withholding amounts in shekels and agorot.');
  return Math.round(amount*100);
 };
 const requiredCents=agorot(required,'Required withholding');
 if(requiredCents===0)return {status:'check-zero-duty'};
 const deductedCents=agorot(deducted,'Amount deducted'),remittedCents=agorot(remitted,'Amount remitted');
 const withholdingShortfall=Math.max(0,requiredCents-deductedCents)/100;
 const remittanceShortfall=Math.max(0,Math.max(requiredCents,deductedCents)-remittedCents)/100;
 const reportVerified=report==='confirmed';
 const allRecorded=withholdingShortfall===0&&remittanceShortfall===0&&reportVerified;
 return {status:allRecorded?'records-complete':mainlyPrivate===true?'mixed-use-review':'records-incomplete',
  withholdingShortfall,remittanceShortfall,reportVerified};
}

export const EXPENSE_ROWS=Object.freeze([
 ['wages',3,'Wages and related employment costs'],['subcontract',4,'Subcontracting'],['services',5,'Other services'],['finance',6,'Business finance costs'],['vehicle',7,'Vehicle costs · including vehicle depreciation'],['repairs',8,'Current maintenance and repairs'],['office',9,'Office costs'],['accounting',10,'Bookkeeping and return preparation'],['rent',11,'Business rent / leasing'],['regulated',12,'Other regulated expenses'],['municipal',13,'Municipal charges / levies'],['insurance',14,'Business insurance'],['bad-debts',15,'Bad debts · accrual basis only'],['other',16,'Other business expenses'],['depreciation',17,'Verified nonvehicle depreciation']
].map(Object.freeze));
const money=(v,label)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${label}: enter an amount from 0 to 1,000,000,000.`);return v;};
const year=p=>{if(![2024,2025,2026].includes(p.year))throw new RangeError('Choose a tax year from 2024 through 2026.');};
const verify=(p,keys)=>{if(keys.some(k=>p[k]!==true))throw new RangeError('Verify the actual year, legal bases, evidence and no-duplicate-use conditions first.');};

export function payrollCostDeductionYear({year:taxYear, recipient, decemberExpense, paidDate = '', amount, confirmed} = {}) {
 year({year:taxYear});
 if (confirmed !== true) throw new RangeError('Confirm the covered expense and payment record first.');
 if (!['employee','fund','unpaid'].includes(recipient)) throw new RangeError('Choose the actual payment status.');
 const entered = money(amount,'Covered expense');
 if (recipient === 'unpaid') {
  if (paidDate) throw new RangeError('Clear the payment date for an unpaid expense.');
  return {deductionYear:null, taxYear, amount:entered, sameYearAmount:0, exception:false, monthEnd:null};
 }
 const payment = parseCalendarDate(paidDate);
 if (!payment || paidDate < `${taxYear}-01-01` || paidDate > '2027-12-31') {
  throw new RangeError('Enter an actual payment date from the selected year through 2027.');
 }
 const monthEnd = recipient === 'fund' && decemberExpense === true
  ? calendarMonthsAfter(`${taxYear}-12-31`, 1)
  : null;
 const actualYear = payment.getUTCFullYear();
 const exception = monthEnd !== null && actualYear > taxYear && paidDate <= monthEnd;
 const deductionYear = exception ? taxYear : actualYear;
 return {deductionYear, taxYear, amount:entered, sameYearAmount:deductionYear === taxYear ? entered : 0, exception, monthEnd};
}

export function taxProcedureExpense({year:taxYear, kind, accounting, eventDate, paid,
 awarded = 0, income, books, appealFinding, confirmed} = {}) {
 if (![2023,2024,2025,2026].includes(taxYear)) throw new RangeError('Select a tax year from 2023 through 2026.');
 if (confirmed !== true) throw new RangeError('Verify the expense, its allocation and that it has not already been claimed.');
 if (!['return','assessment','appeal'].includes(kind)) throw new RangeError('Select the type of expense.');
 if (!['business','other'].includes(income)) throw new RangeError('Select the income this expense relates to.');
 if (income === 'business' && !['based-on-books','missing-books'].includes(books)) {
  throw new RangeError('Confirm whether you kept books and based the return on them.');
 }
 if (kind === 'return' && !['cash','accrual'].includes(accounting)) throw new RangeError('Select the actual reporting basis.');
 if (kind === 'appeal' && !['clear','barred'].includes(appealFinding)) throw new RangeError('Verify the court or committee finding.');
 const date = parseCalendarDate(eventDate);
 if (!date) throw new RangeError('Enter the relevant date for recognizing this expense.');
 money(paid,'Expense claimed');
 money(awarded,'Costs awarded in your favor');
 if (kind !== 'appeal' && awarded !== 0) throw new RangeError('Enter awarded costs with the corresponding appeal expense.');
 const recognitionYear = date.getUTCFullYear();
 const matchingYear = recognitionYear === taxYear;
 const booksBar = income === 'business' && books === 'missing-books';
 const appealBar = kind === 'appeal' && appealFinding === 'barred';
 const net = Math.max(0,Math.round(paid * 100) - Math.round(awarded * 100)) / 100;
 return {recognitionYear,matchingYear,booksBar,appealBar,net,awardExceedsClaim:awarded>paid,
  deduction: matchingYear && !booksBar && !appealBar ? net : 0};
}

export function businessBadDebt({year:taxYear, route, eventDate, available, matched, total,
 priorYear, confirmed} = {}) {
 if (![2023,2024,2025,2026].includes(taxYear)) throw new RangeError('Select a tax year from 2023 through 2026.');
 if (confirmed !== true) throw new RangeError('Confirm the business debt, date and amounts from the records.');
 const date = parseCalendarDate(eventDate);
 if (!date || date.getUTCFullYear() !== taxYear) throw new RangeError('The verified event date must fall in the selected tax year.');
 const availableCents = Math.round(money(available,'Verified outstanding balance') * 100);
 const matchedCents = Math.round(money(matched,'Verified matched amount') * 100);
 if (matchedCents > availableCents) throw new RangeError('The matched amount exceeds the verified outstanding balance.');
 if (route === 'deduction') {
  return {deduction:matchedCents/100, recovery:0, unmatchedReceipt:0, remaining:(availableCents-matchedCents)/100};
 }
 if (route !== 'recovery') throw new RangeError('Select a deduction or recovery.');
 if (!Number.isInteger(priorYear) || priorYear < 1900 || priorYear >= taxYear) {
  throw new RangeError('Enter the earlier tax year of the write-off or deduction.');
 }
 const receivedCents = Math.round(money(total,'Total amount collected') * 100);
 if (matchedCents > receivedCents) throw new RangeError('The matched recovery cannot exceed what you collected.');
 return {deduction:0,recovery:matchedCents/100,unmatchedReceipt:(receivedCents-matchedCents)/100,
  remaining:(availableCents-matchedCents)/100};
}

export function financingExpenseAfterRefund({year:taxYear, expense, exemptReturn, requiredReturn,
 selfAssessmentTax, incomeTaxOverpayment, withinThresholdReturn, confirmed} = {}) {
 if (![2023,2024,2025,2026].includes(taxYear)) throw new RangeError('Select a tax year from 2023 through 2026.');
 if (confirmed !== true) throw new RangeError('Verify eligibility, the same-year receipt and both exception amounts.');
 const agorot = (value,label) => Math.round(money(value,label) * 100);
 const claim = agorot(expense,'Financing expense before the restriction');
 const exempt = agorot(exemptReturn,'Exempt interest and linkage received');
 const required = agorot(requiredReturn,'Interest and linkage on demanded or withheld excess tax');
 const tax = agorot(selfAssessmentTax,'Self-assessed tax');
 const overpayment = agorot(incomeTaxOverpayment,'Income tax overpayment principal');
 const withinThreshold = agorot(withinThresholdReturn,'Interest and linkage on the qualifying part of the overpayment');
 if (required > exempt || withinThreshold > exempt) {
  throw new RangeError('Each exception amount must be part of the total exempt receipt.');
 }
 const principalThreshold = Math.min(overpayment,tax * 0.15);
 if (!principalThreshold && withinThreshold) throw new RangeError('The 15% route has no qualifying overpayment principal.');
 const exception = Math.max(required,withinThreshold);
 const restriction = exempt - exception;
 const deductionReduction = Math.min(claim,restriction);
 return {principalThreshold:principalThreshold/100,exception:exception/100,restriction:restriction/100,
  deductionReduction:deductionReduction/100,deduction:(claim-deductionReduction)/100};
}
export function businessProfit(p){
 year(p);verify(p,['scopeVerified','recordsVerified','taxBasisVerified','noPersonalDeductionsVerified','complianceVerified']);
 if(!['cash','accrual'].includes(p.accounting)||!['vat-registered','vat-exempt'].includes(p.vat))throw new RangeError('Choose the verified reporting basis and VAT status.');
 for(const k of ['income','openingInventory','purchases','closingInventory','additionalDepreciation','withheld','excludedPayments'])money(p[k],k);
 const costOfSales=p.openingInventory+p.purchases-p.closingInventory;if(costOfSales<0)throw new RangeError('The trading inventory formula produces negative cost of sales. Reconcile the stock/production treatment before using this ledger.');
 if(!Array.isArray(p.rows)||p.rows.length!==EXPENSE_ROWS.length)throw new RangeError('Keep the fifteen distinct expense rows, including zeros.');
 const keys=new Set(),rows=p.rows.map(r=>{
  const definition=EXPENSE_ROWS.find(v=>v[0]===r.key);if(!definition||keys.has(r.key))throw new RangeError('Each official expense category must appear once.');keys.add(r.key);
  const recorded=money(r.recorded,definition[2]),addback=money(r.addback,'Disallowed portion already included');
  if(!['book','net','review'].includes(r.mode)||addback>recorded)throw new RangeError('Select book/add-back, already-net or review treatment; add-back cannot exceed that recorded expense.');
  if(r.mode==='net'&&addback!==0)throw new RangeError('An already-net allowed expense cannot have the same disallowance added back again.');
  if(r.key==='bad-debts'&&p.accounting==='cash'&&recorded>0)throw new RangeError('Do not deduct an unpaid receipt again in this cash-basis ledger. Establish any different bad-debt treatment externally.');
  return {key:r.key,formRow:definition[1],label:definition[2],mode:r.mode,recorded,addback:r.mode==='review'?null:addback,allowed:r.mode==='review'?null:recorded-addback};
 });
 const review=rows.some(r=>r.mode==='review'&&r.recorded>0),recordedExpenses=costOfSales+rows.reduce((s,r)=>s+r.recorded,0),bookProfit=p.income-recordedExpenses,knownAddbacks=rows.reduce((s,r)=>s+(r.addback||0),0),taxProfit=review?null:bookProfit+knownAddbacks-p.additionalDepreciation;
 return {year:p.year,planning:p.year===2026,accounting:p.accounting,vat:p.vat,income:p.income,openingInventory:p.openingInventory,purchases:p.purchases,closingInventory:p.closingInventory,costOfSales,rows,recordedExpenses,bookProfit,knownAddbacks,additionalDepreciation:p.additionalDepreciation,taxProfit,taxBasisExpenses:taxProfit===null?null:p.income-taxProfit,withheld:p.withheld,excludedPayments:p.excludedPayments,review,lossReview:taxProfit!==null&&taxProfit<0,annualImportEligible:taxProfit!==null&&taxProfit>=0,sourceInputs:structuredClone(p),recognizedLoss:null,finalTax:null,formCompleted:false};
}

export function trainingDeduction(p){
 year(p);verify(p,['scopeVerified','recordsVerified','baseVerified','salaryBaseVerified','noDuplicateVerified']);
 if(!['ordinary','micro'].includes(p.regime))throw new RangeError('Choose the actual ordinary or microbusiness income-tax route.');
 const paid=money(p.paid,'Own self-employed training-fund payments'),businessBase=money(p.businessBase,'Verified statutory business-income base'),salaryFunded=money(p.salaryFunded,'Actual salary that funded employer training contributions');
 const incomeCeiling=293397,salaryCeiling=188544,salaryReduction=Math.min(salaryFunded,salaryCeiling),coordinatedCeiling=incomeCeiling-salaryReduction,eligibleIncome=Math.min(businessBase,coordinatedCeiling),formulaMaximum=eligibleIncome*.045,availableMaximum=Math.min(paid,formulaMaximum),deduction=p.deduction===undefined||p.deduction==='maximum'?availableMaximum:money(p.deduction,'Specified deduction');
 if(deduction>availableMaximum+1e-7||((p.deduction!==undefined&&p.deduction!=='maximum')&&p.selectionVerified!==true))throw new RangeError('A specified deduction needs verified scenario/record selection and cannot exceed the payment/formula maximum. Exact published whole-cap rounding remains a separate boundary.');
 return {year:p.year,regime:p.regime,paid,businessBase,salaryFunded,incomeCeiling,salaryCeiling,salaryReduction,coordinatedCeiling,eligibleIncome,rate:.045,formulaMaximum,availableMaximum,deduction,unrelievedPayment:paid-deduction,publishedWholeMaximum:13203,fullCeilingExact:293397*.045,growthDepositReference:20566,aboveGrowthReference:Math.max(0,paid-20566),sourceInputs:structuredClone(p),fullWithdrawalExemptionDetermined:false,filingRoundingDetermined:false,finalTax:null};
}

export function niDeduction(p){
 year(p);verify(p,['recordsVerified','routeVerified','capVerified','exclusionsVerified']);
 if(!['nonwage','employer-exception','micro'].includes(p.route)||!['components','net'].includes(p.mode))throw new RangeError('Choose the actual 47A route and one evidence representation.');
 if(p.route==='employer-exception'&&p.employerExceptionVerified!==true)throw new RangeError('47A(b) needs the actual employer-not-liable and personal-payment conditions. Ordinary employee NI is not deductible through this exception.');
 const historical=p.year===2024;
 if(historical&&p.mode!=='components')throw new RangeError('For 2024, enter eligible payments and prior-year refunds separately. Use the gross payments line from the certificate.');
 const incomeCap=money(p.incomeCap,'Verified income available before this deduction');
 let paid=null,refund=null,net,refundsPresent;
 if(p.mode==='components'){paid=money(p.paid,'Eligible NI principal paid this year');refund=money(p.refund,'Prior-year eligible principal refunded this year');net=paid-refund;refundsPresent=refund>0;}
 else {net=p.netPrincipal;if(typeof net!=='number'||!Number.isFinite(net)||Math.abs(net)>1e9||typeof p.refundsPresent!=='boolean')throw new RangeError('Enter the verified signed net principal and whether it includes any prior-year refund.');refundsPresent=p.refundsPresent||net<0;}
 const healthExcluded=money(p.healthExcluded,'Health amounts kept outside eligible principal'),additionsExcluded=money(p.additionsExcluded,'Excluded late/refund additions');
 const review=refundsPresent&&(p.route==='micro'||(historical&&p.route==='employer-exception'));
 const deductionPrincipal=historical?paid:Math.max(0,net);
 const ordinaryFormula=.52*deductionPrincipal,deduction=p.route==='micro'?0:Math.min(ordinaryFormula,incomeCap);
 const incomeAddition=review?null:historical||p.route==='micro'?0:.52*Math.max(0,-net);
 const filing2025=p.year===2025&&p.route==='nonwage'&&
  (p.filingPerson==='registered'||p.filingPerson==='spouse')
  ? {
   person:p.filingPerson,
   item54Field:p.filingPerson==='registered'?'030':'089',
   principalBeforeIncomeCap:deductionPrincipal,
   excessIncomeItem2aField:incomeAddition>0?(p.filingPerson==='registered'?'250':'270'):null,
   excessIncomeComponent:incomeAddition,
  }
  : null;
 return {year:p.year,route:p.route,mode:p.mode,paid,refund,netPrincipal:net,refundsPresent,deductionPrincipal,incomeCap,healthExcluded,additionsExcluded,rate:.52,ordinaryFormula,deduction,incomeAddition,filing2025,unrelievedDeduction:p.route==='micro'?null:ordinaryFormula-deduction,review,sourceInputs:structuredClone(p),priorReturnsAmended:false,unusedDeductionCarryForward:false,annualImportEligible:!review,finalTax:null,receiptClassificationDetermined:false};
}

export function expensePreparation(p){
 const routes={ordinary:['Establish the actual cash/accrual reporting basis, year and one business per workpaper. Revenue includes customer withholding; a net bank receipt is not automatically gross revenue.','Use the correct tax/VAT basis. The captured 2025 Form 1320 says amounts exclude VAT except for a VAT-exempt dealer; other nonrecoverable VAT needs actual classification.','Separate current costs, private/reimbursed amounts, capital acquisition and verified depreciation. Vehicle depreciation belongs with vehicle costs, not again in nonvehicle depreciation.','Check timing and preferred-income allocation under 18, the actual regulations under 31, need/amount under 30, books under 33, and current compliance before deciding the allowed expense.','Use either book cost plus its included disallowance, or an already-net allowed expense. Do not add back the same restriction twice. Own pension, training, NI and disability payments stay in their actual personal-deduction routes.'],invoice:['Establish the invoice/VAT/buyer/request conditions, actual final allocation number and expense payment date; a proforma approval is not a final invoice allocation number.','Circular 03/2026 explains 32(18) expense restriction for relevant payments from 1 August 2025. It parallels the actual VAT 38(a1) disallowance, not every missing invoice label.','Dedicated VAT instruction: strictly above ₪20,000 before VAT in 2025, above ₪10,000 from 1 January 2026 and above ₪5,000 from 1 June 2026. Equality is not above.','The income-tax circular says 31 May for the second 2026 reduction, while dedicated/current VAT guidance says 1 June. Treat the 31 May boundary as requiring review, not unanimous-source certainty.'],withholding:['For relevant payments from 1 January 2026, the strengthened 32A route requires actual withholding, remittance and required recipient-identifying reporting. Review 2025 payments under their actual commencement rule.','Establish any actual exemption or assessing-office-satisfied exception: recipient reported/paid tax; approved withholding/remittance; or no withholding obligation. An invoice alone does not prove the exception.','The circular’s mainly-private-home-rent discussion does not itself allow a home-office deduction or prescribe a safe percentage. Substantive expense and actual allocation conditions still apply.'],cash:['For relevant payments from 1 January 2026, 32(16A) concerns an actual cash-law violation determination with the specified imposed administrative sanction.','Do not infer a violation or disallowance merely from a cash-payment label. A successful court appeal has stated consequences, but an actual tax refund is not computed here.'],books:['Establish the actual books obligation, reporting basis and assessing-office findings. A check mark here is not a legal ruling that books are acceptable.','Section 33 can affect expense estimation, depreciation, interest, bad debts and losses. Do not recognize or offset a loss merely from a negative bookkeeping number.'],micro:['The actual-expense/depreciation ledger is not added to the microbusiness 30% deduction. Verify the entire 87B–87G route and year.','17(5A) self-employed training is an express retained exception, with its actual base/coordination conditions. 47A NI deduction is displaced.','The reviewed official sources do not resolve every prior-year NI refund/income interaction for a microbusiness. A refund in that route requires review rather than an automatic zero or business-income charge.'],historical:['53A covers a specific 2023 reserve-service / 2024 contribution reclassification request, not an automatic current-year payment extension.','The enacted request window ran from 1 August through 31 December 2024. No new rolling 2025/2026 window is established here. Form 159ג and the institutional classification certificate belong with both affected returns.','Do not claim a payment in both 2023 and 2024. Current 2025/2026 deduction inputs exclude payments actually classified into another year.']};
 if(!Object.hasOwn(routes,p.route)||p.recordsVerified!==true)throw new RangeError('Choose a route and use actual records.');
 return {route:p.route,steps:routes[p.route],deductibilityDetermined:null,booksAccepted:null,violationDetermined:null,legalDeadline:null,submitted:false};
}
