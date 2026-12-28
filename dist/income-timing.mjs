import{csv}from'./exports.mjs';
import {grantForwardPeriod,grantForwardSchedule} from './severance.mjs';
import {calendarMonthsAfter,serviceCalendarReference} from './service-calendar.mjs';
const amount=(v,k)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e12)throw new RangeError(k+' must be a finite nonnegative amount up to 1 trillion.');return v;};
const text=(v,k)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>70)throw new RangeError(k+' requires a short label up to 70 characters.');return v.trim();};
const year=(y,firstYear=2025)=>{if(!Number.isInteger(y)||y<firstYear||y>2035)throw new RangeError(`Selected timing years must be ${firstYear}–2035; years after 2026 are scenarios under the retained rules.`);return y;};
const mode=(m,y)=>{if(!['records','scenario'].includes(m)||y>2026&&m!=='scenario')throw new RangeError('Use records or scenario; future years must be scenarios.');return m;};
const date=(s,k)=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new RangeError(k+' needs a complete YYYY-MM-DD date.');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw new RangeError('Invalid '+k);return s;};
const verify=(p,keys)=>{for(const k of keys)if(p[k]!==true)throw new RangeError('Verify '+k+' before calculating.');};

const lateWageMonthlyCeilings={2023:8760,2024:9000,2025:9000,2026:9000};

export function lateWageLookback(receivedDate) {
 const received=date(receivedDate,'Compensation receipt date');
 if (!['2025','2026'].includes(received.slice(0,4))) throw new RangeError('Use a compensation receipt date in 2025 or 2026.');
 const monthStart=received.slice(0,7)+'-01';
 const first=calendarMonthsAfter(monthStart,-24).slice(0,7),last=calendarMonthsAfter(monthStart,-1).slice(0,7);
 const years=[];
 for(let year=Number(first.slice(0,4));year<=Number(last.slice(0,4));year++)years.push({year,ceiling:lateWageMonthlyCeilings[year]});
 return {first,last,years};
}

export function lateWageCompensation({receivedDate,monthlyMaxima,compensation,linkageAndInterest,taxComponent=null,recordsVerified}={}) {
 if(recordsVerified!==true)throw new RangeError('Verify the statutory compensation, the applicable months and the amounts from your records.');
 const lookback=lateWageLookback(receivedDate);
 const incomeByYear=lookback.years.map(({year,ceiling})=>({year,ceiling,maximum:amount(monthlyMaxima?.[year],'Highest monthly taxable income for '+year)}));
 const limitTriggered=incomeByYear.some(({maximum,ceiling})=>maximum>ceiling);
 const paidAgorot=Math.round(amount(compensation,'Statutory compensation')*100);
 const cappedAgorot=Math.min(paidAgorot,Math.round(amount(linkageAndInterest,'Verified linkage and interest limit')*100));
 const taxAgorot=!limitTriggered||cappedAgorot===0?0:taxComponent==null?null:Math.round(amount(taxComponent,'Verified tax component')*100);
 if(taxAgorot!==null&&taxAgorot>cappedAgorot)throw new RangeError('The tax component within the capped amount cannot exceed that amount.');
 return {lookback,incomeByYear,limitTriggered,cappedCompensation:cappedAgorot/100,aboveCap:(paidAgorot-cappedAgorot)/100,
  taxComponent:taxAgorot===null?null:taxAgorot/100,remainingExempt:taxAgorot===null?null:(cappedAgorot-taxAgorot)/100};
}
export function improvementRecognition(p={}){
 verify(p,['applicabilityVerified','valuationVerified']);const leaseStart=date(p.leaseStart,'Lease start'),leaseEnd=date(p.leaseEnd,'Actual/option-inclusive lease end');
 if(leaseStart<'2011-05-08')throw new RangeError('The selected circular 5/2011 route is for reviewed leases commencing from its publication; earlier cases need historical review.');
 if(leaseEnd<leaseStart)throw new RangeError('Lease end precedes its start.');
 const events=[{kind:'lease-end',date:leaseEnd}];for(const[k,kind]of [['saleDate','non-deferral-sale'],['useDate','landlord-free-or-below-market-use'],['compensationDate','compensation-entitlement']])if(p[k]){const d=date(p[k],kind);if(d<leaseStart)throw new RangeError('A trigger precedes the lease.');events.push({kind,date:d});}
 events.sort((a,b)=>a.date.localeCompare(b.date));const trigger=events[0],removed=p.removedAtEnd===true&&trigger.date===leaseEnd&&events.every(e=>e.kind==='lease-end'||e.date>leaseEnd);
 amount(p.value,'Independently established value at recognition');amount(p.constructionCost??0,'Recorded tenant construction cost');
 if(!removed&&date(p.valuationDate,'Valuation date')!==trigger.date)throw new RangeError('Supply the independent value at the earliest applicable recognition event, not a later date.');
 return{date:trigger.date,year:Number(trigger.date.slice(0,4)),trigger:trigger.kind,leaseStart,leaseEnd,valuationDate:p.valuationDate??null,events,removedAtEnd:removed,recognized:removed?0:p.value,constructionCost:p.constructionCost??0,capitalBasisAdjustment:null};
}
export function rentalTimingLedger(p={}){
 verify(p,['classificationVerified','receiptVerified','expenseVerified','capacityVerified','scopeVerified']);const {receipts=[],expenses=[],capacities=[]}=p;
 if(!Array.isArray(receipts)||!receipts.length||receipts.length>10||!Array.isArray(expenses)||expenses.length>12||!Array.isArray(capacities)||capacities.length>10)throw new RangeError('Use 1–10 receipts, up to 12 later expenses and up to 10 expense-year capacity rows.');
 const ids=new Set();const common=r=>{const id=text(r?.id,'Row ID');if(ids.has(id))throw new RangeError('Every row ID must be unique.');ids.add(id);return{id,label:text(r.label,'Row label')};};
 const origins=receipts.map(r=>{const b=common(r);if(!['cash','improvements'].includes(r.kind)||!['2(6)','2(7)'].includes(r.source))throw new RangeError('Select cash/qualifying improvements and an established 2(6)/(7) source.');const recognition=r.kind==='improvements'?improvementRecognition(r):{date:date(r.receiptDate,'Actual receipt date'),recognized:amount(r.amount,'Receipt amount'),trigger:'actual-cash-receipt'};const y=year(Number(recognition.date.slice(0,4)),2023),m=mode(r.mode,y);return{...b,kind:r.kind,source:r.source,date:recognition.date,year:y,mode:m,amount:recognition.recognized,recognition,amendmentDeduction:0};});
 const byId=new Map(origins.map(r=>[r.id,r])),capacityMap=new Map();for(const c of capacities){year(c.year,2023);if(capacityMap.has(c.year))throw new RangeError('Use one reconciled capacity per expense year.');capacityMap.set(c.year,{year:c.year,mode:mode(c.mode,c.year),opening:amount(c.amount,'Available deduction capacity'),remaining:c.amount,used:0});}
 const allocations=expenses.map(e=>{const b=common(e),origin=byId.get(e.receiptId);if(!origin)throw new RangeError('Every later expense must identify its original recognized receipt.');const y=year(Number(date(e.date,'Expense date').slice(0,4)),2023),m=mode(e.mode,y),value=amount(e.amount,'Verified eligible expense');if(y<=origin.year)throw new RangeError('This 8B mechanism covers later tax-year expenses; same/prior-year and deferred noncash costs need their separate treatment.');const c=capacityMap.get(y);if(!c)throw new RangeError('Supply the explicit reconciled deduction capacity for every expense year, including zero.');const currentDeduction=Math.min(value,c.remaining),originAmendment=value-currentDeduction;c.remaining-=currentDeduction;c.used+=currentDeduction;origin.amendmentDeduction+=originAmendment;return{...b,receiptId:origin.id,receiptLabel:origin.label,originYear:origin.year,year:y,mode:m,amount:value,currentDeduction,originAmendment,hasScenario:m==='scenario'||origin.mode==='scenario'||c.mode==='scenario'};});
 const years=[...new Set([...origins.map(r=>r.year),...allocations.map(e=>e.year)])].sort((a,b)=>a-b).map(y=>{const income=origins.filter(r=>r.year===y).reduce((s,r)=>s+r.amount,0),deduction=allocations.filter(e=>e.year===y).reduce((s,e)=>s+e.currentDeduction,0),amendment=origins.filter(r=>r.year===y).reduce((s,r)=>s+r.amendmentDeduction,0);return{year:y,recognizedIncome:income,currentExpenseDeduction:deduction,originAmendment:amendment,selectedSignedBase:income-deduction-amendment};});
 const totalIncome=origins.reduce((s,r)=>s+r.amount,0),totalExpenses=allocations.reduce((s,e)=>s+e.amount,0),currentDeductions=allocations.reduce((s,e)=>s+e.currentDeduction,0),originAmendments=allocations.reduce((s,e)=>s+e.originAmendment,0);
 const amendmentRanges = rentalAmendmentRanges(allocations,capacityMap);
 return{kind:'rent',origins:origins.map(r=>({...r,amendedReceiptBase:r.amount-r.amendmentDeduction})),allocations,capacities:[...capacityMap.values()],years,totalIncome,totalExpenses,currentDeductions,originAmendments,amendmentRanges,hasScenarios:origins.some(r=>r.mode==='scenario')||allocations.some(e=>e.hasScenario),finalTax:null,refund:null,recognizedLoss:null,interestAmount:null,amendmentDeadline:null};
}

function rentalAmendmentRanges(allocations, capacities) {
 const ranges = new Map();
 for (const [expenseYear, capacity] of capacities) {
  const byOrigin = new Map();
  let totalAmendment = 0;
  for (const row of allocations.filter(row=>row.year===expenseYear)) {
   const group = byOrigin.get(row.originYear) ?? {amount:0, entered:0};
   group.amount+=row.amount;
   group.entered+=row.originAmendment;
   totalAmendment+=row.originAmendment;
   byOrigin.set(row.originYear,group);
  }
  for (const [originYear, group] of byOrigin) {
   const range = ranges.get(originYear) ?? {originYear,entered:0,minimum:0,maximum:0};
   // The assessed allocation stays with the supplied order. These bounds vary it within this expense year only.
   const fixed = byOrigin.size<2 || !capacity.used || !totalAmendment;
   range.entered+=group.entered;
   range.minimum+=fixed?group.entered:Math.max(0,group.amount-capacity.used);
   range.maximum+=fixed?group.entered:Math.min(group.amount,totalAmendment);
   ranges.set(originYear,range);
  }
 }
 return [...ranges.values()].sort((a,b)=>a.originYear-b.originYear);
}
// Keep the election and eligibility review separate from receipt-year arithmetic.
export function rentalGrossReceiptGroups(ledger) {
 if (ledger?.kind !== 'rent') return [];
 return [2023, 2024, 2025, 2026].flatMap(year => {
  const receipts = ledger.origins.filter(receipt => receipt.year === year && receipt.source === '2(6)' &&
   receipt.kind === 'cash' && receipt.mode === 'records' && receipt.amount > 0);
  return receipts.length ? [{year, receipts}] : [];
 });
}

export function exchangeAccrualLedger(p={}){
 verify(p,['classificationVerified','valuationVerified','continuityVerified','scopeVerified']);const {principal,openingRate,openingType='acquisition',side='asset',currency='USD',rows=[],exchangeTreatment='taxable'}=p;
 if(!['taxable','private-deposit'].includes(exchangeTreatment))throw new RangeError('Select a supported exchange-difference treatment.');
 const privateDeposit=exchangeTreatment==='private-deposit';
 if(privateDeposit){
  if(side!=='asset')throw new RangeError('The private deposit exemption applies only to the deposit asset in this worksheet.');
  if(p.privateDepositVerified!==true)throw new RangeError('Confirm the statutory conditions for a qualifying private deposit.');
 }
 amount(principal,'Fixed foreign principal');amount(openingRate,'Opening ILS rate');if(!principal||!openingRate||openingRate>10000)throw new RangeError('Enter positive principal and a verified ILS-per-unit rate no greater than 10000.');if(!['acquisition','prior-close'].includes(openingType)||!['asset','liability'].includes(side)||!/^[A-Z]{3}$/.test(currency)||currency==='ILS')throw new RangeError('Select acquisition/prior-close opening, asset/liability and a foreign currency code.');
 if(!Array.isArray(rows)||!rows.length||rows.length>10)throw new RangeError('Enter 1–10 consecutive year-end/settlement valuations.');let previous=openingRate,previousYear=null,settled=false;const direction=side==='asset'?1:-1;
 const results=rows.map(r=>{year(r.year);mode(r.mode,r.year);if(previousYear!==null&&r.year!==previousYear+1)throw new RangeError('Valuation years must be consecutive and in order; missing years cannot be skipped.');if(settled)throw new RangeError('No valuation may follow settlement.');amount(r.rate,'Closing/settlement ILS rate');if(!r.rate||r.rate>10000||typeof r.settled!=='boolean')throw new RangeError('Use a positive rate up to 10000 and an explicit settlement state.');const movement=direction*principal*(r.rate-previous),result={year:r.year,mode:r.mode,settled:r.settled,openingRate:previous,closingRate:r.rate,openingILS:principal*previous,closingILS:principal*r.rate,signedFXMovement:movement,positiveAccruedIncome:Math.max(0,movement),negativeMovementForReview:Math.max(0,-movement)};previous=r.rate;previousYear=r.year;settled=r.settled;return result;});
 const signedMovement=results.reduce((s,r)=>s+r.signedFXMovement,0),positiveIncome=results.reduce((s,r)=>s+r.positiveAccruedIncome,0),negativeReview=results.reduce((s,r)=>s+r.negativeMovementForReview,0),lifetimeSettlementFX=settled&&openingType==='acquisition'?direction*principal*(previous-openingRate):null;
 return{kind:'fx',principal,currency,side,openingRate,openingType,rows:results,signedMovement,positiveIncome,negativeReview,settled,lifetimeSettlementFX,
  exchangeTreatment,positiveExemptionCandidate:privateDeposit?positiveIncome:0,positiveTaxableComponent:privateDeposit?0:positiveIncome,
  hasScenarios:results.some(r=>r.mode==='scenario'),deductibleLoss:null,finalTax:null,refund:null};
}
export function timingCSV(r){const safe=v=>typeof v==='number'?String(v):/^[=+@-]/.test(String(v).trimStart())||[9,10,13].includes(String(v).charCodeAt(0))?"'"+v:String(v),rows=[['MAS selected income-timing trail','Not a complete tax return, tax assessment, loss recognition, interest or refund calculation'],['Route',r.kind],['Contains scenarios',r.hasScenarios]];
 if(r.kind==='rent'){rows.push(['Receipt','Source','Kind','Date','Mode','Recognized income','Later amendment deduction','Signed amended receipt base']);for(const x of r.origins)rows.push([x.label,x.source,x.kind,x.date,x.mode,x.amount,x.amendmentDeduction,x.amendedReceiptBase]);for(const x of r.origins.filter(x=>x.kind==='improvements')){rows.push(['Noncash component',x.label],['Lease start',x.recognition.leaseStart],['Lease end',x.recognition.leaseEnd],['Valuation date',x.recognition.valuationDate??'Not required for verified removal'],['Tenant construction cost recorded only',x.recognition.constructionCost],['Actual removal recognized',x.recognition.removedAtEnd]);for(const e of x.recognition.events)rows.push(['Trigger candidate',e.kind,e.date]);}rows.push(['Expense','Original receipt','Expense year','Mode','Amount','Deducted in expense year','Amends original receipt year','Original year']);for(const x of r.allocations)rows.push([x.label,x.receiptLabel,x.year,x.mode,x.amount,x.currentDeduction,x.originAmendment,x.originYear]);rows.push(['Year','Recognized selected income','Current expense deduction','Origin-year amendment','Signed selected base']);for(const x of r.years)rows.push([x.year,x.recognizedIncome,x.currentExpenseDeduction,x.originAmendment,x.selectedSignedBase]);rows.push(['Expense-year capacity','Mode','Opening','Used once','Remaining']);for(const x of r.capacities)rows.push([x.year,x.mode,x.opening,x.used,x.remaining]);rows.push(['Total expenses',r.totalExpenses],['Current deductions',r.currentDeductions],['Origin amendments',r.originAmendments],['Ordering','Supplied expense row order uses shared annual capacity; not an optimization']);if(r.amendmentRanges?.length){rows.push(['Receipt year','Amendment in entered order','Lowest arithmetic amendment','Highest arithmetic amendment']);for(const x of r.amendmentRanges)rows.push([x.originYear,x.entered,x.minimum,x.maximum]);rows.push(['Amendment ranges','Bounds are per receipt year and are not simultaneous filing figures']);}rows.push(['159A','No interest/indexation obligation solely because of the 8B amendment; no interest or refund amount computed']);}
 else{for(const k of ['principal','currency','side','openingRate','openingType'])rows.push([k,r[k]]);rows.push(['Year','Mode','Settled','Opening rate','Closing rate','Opening ILS','Closing ILS','Signed FX movement','Positive accrued income','Negative movement for separate loss review']);for(const x of r.rows)rows.push([x.year,x.mode,x.settled,x.openingRate,x.closingRate,x.openingILS,x.closingILS,x.signedFXMovement,x.positiveAccruedIncome,x.negativeMovementForReview]);rows.push(['Covered signed movement',r.signedMovement],['Positive accruals before separate loss review',r.positiveIncome],['Negative movements, not automatic deductions',r.negativeReview],['Lifetime FX on settlement',r.lifetimeSettlementFX??'Not established: prior-close opening or not settled']);}
 if(r.kind==='fx'&&r.exchangeTreatment==='private-deposit')rows.push(['Exchange treatment','Private foreign-currency deposit under §9(13)'],['Positive accrued amount in exemption comparison',r.positiveExemptionCandidate],['Taxable positive exchange component in this scope',r.positiveTaxableComponent],['Exempt income reported on the return','Verify actual receipt and filing treatment separately']);
 rows.push(['Final tax/refund/loss/deadline','Not calculated'],['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=15'],['Authority 8B guide','https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-5-2011/he/Policy_IncomeTaxInst_hoz5-2011.pdf#page=2'],['Authority 8G guide','https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=39']);return csv(rows.map(row=>row.map(safe)));}
export const ARREARS_FIRST_RECEIPT_YEAR = 2011;
export const VACATION_FIRST_RECEIPT_YEAR = 2021;
export const PENSION_SPREAD_FIRST_RECEIPT_YEAR = 2021;
export const CONTINUITY_FIRST_RECEIPT_YEAR = 2021;
export const DEATH_GRANT_FIRST_YEAR = 2024;
export const LATE_RETIREMENT_FIRST_RECEIPT_YEAR = 2021;
export const APPROVED_SPREAD_FIRST_DEATH_YEAR = 2021;
export const SPREADING_LAST_RECEIPT_YEAR = 2026;
export const FORWARD_SPREAD_FIRST_APPROVAL = '2022-06-02';
export const FORWARD_SPREAD_LAST_APPROVAL = '2026-12-31';

export function forwardSpreadApproval({
 approvalDate, receiptYear, firstAllocationYear, allocationYears,
 advanceStatus = 'unknown', writtenDeadline = '', fullPaymentDate = '', scopeVerified,
} = {}) {
 if (scopeVerified !== true) throw new RangeError('Confirm the written forward-spread approval and its allocation years.');
 const approval = date(approvalDate, 'Approval date');
 if (approval < FORWARD_SPREAD_FIRST_APPROVAL || approval > FORWARD_SPREAD_LAST_APPROVAL) {
  throw new RangeError('Use an approval dated 2 June 2022 through 31 December 2026.');
 }
 const approvalYear = Number(approval.slice(0, 4));
 if (!Number.isInteger(receiptYear) || receiptYear < 1900 || receiptYear > approvalYear) {
  throw new RangeError('Enter the income receipt year, no later than the approval year.');
 }
 if (!Number.isInteger(firstAllocationYear) || firstAllocationYear < 1900 || firstAllocationYear > receiptYear + 1
  || !Number.isInteger(allocationYears) || allocationYears < 1 || allocationYears > 6) {
  throw new RangeError('Enter one to six approved consecutive years starting no later than the year after receipt.');
 }
 if (!['unknown', 'assigned', 'none'].includes(advanceStatus)) {
  throw new RangeError('Choose the advance payment status in the approval.');
 }
 const filingYears = Array.from({length: allocationYears}, (_, index) => ({
  year: firstAllocationYear + index,
  reason: 'allocation',
 }));
 if (firstAllocationYear === receiptYear + 1) filingYears.unshift({year: receiptYear, reason: 'deferred-start'});
 if (advanceStatus !== 'assigned') return {filingYears, advanceStatus, deadline: null};

 const yearEnd = `${approvalYear}-12-31`;
 const {calendarReference: day90} = serviceCalendarReference({serviceDate: approval, serviceConfirmed: true}, {days:90});
 const ordinaryDeadline = day90 > yearEnd ? day90 : yearEnd;
 const operativeDate = writtenDeadline ? date(writtenDeadline, 'Confirmed applicable deadline') : ordinaryDeadline;
 if (operativeDate < approval) throw new RangeError('The confirmed deadline precedes the approval.');
 const payment = fullPaymentDate ? date(fullPaymentDate, 'Full payment date') : null;
 let comparison = null;
 if (payment) comparison = payment < operativeDate ? 'before' : payment === operativeDate ? 'on' : 'after';
 return {
  filingYears, advanceStatus,
  deadline: {yearEnd, day90, ordinaryDeadline, operativeDate, usesWrittenDate: Boolean(writtenDeadline), payment, comparison},
 };
}

function checkSpreadingReceiptYear(receiptYear, firstYear) {
 if (!Number.isInteger(receiptYear) || receiptYear < firstYear || receiptYear > SPREADING_LAST_RECEIPT_YEAR) {
  throw new RangeError(`Enter a receipt year from ${firstYear} to ${SPREADING_LAST_RECEIPT_YEAR}.`);
 }
}

function readSpreadingAmount(amount) {
 const match = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(String(amount));
 const agorot = match ? Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0')) : 0;
 if (agorot <= 0) throw new RangeError('Enter a positive shekel amount with up to two decimal places and nine whole digits.');
 return agorot;
}

export function allocateArrears({receiptYear, items}) {
 checkSpreadingReceiptYear(receiptYear, ARREARS_FIRST_RECEIPT_YEAR);
 if (!Array.isArray(items) || items.length < 1 || items.length > 20) {
  throw new RangeError('Enter 1 to 20 amounts from the payer’s breakdown.');
 }
 const firstYear = receiptYear - 5;
 const byYear = new Map();
 let older = 0;
 let total = 0;
 for (const {year, amount} of items) {
  if (!Number.isInteger(year) || year < 1900 || year > receiptYear) {
   throw new RangeError('Each attributed year must be between 1900 and the receipt year.');
  }
  const agorot = readSpreadingAmount(amount);
  total += agorot;
  const calculationYear = year < firstYear ? receiptYear : year;
  if (year < firstYear) older += agorot;
  byYear.set(calculationYear, (byYear.get(calculationYear) ?? 0) + agorot);
 }
 return {
  firstYear, receiptYear, older, total,
  rows: Array.from({length: 6}, (_, index) => {
   const year = firstYear + index;
   return {year, agorot: byYear.get(year) ?? 0};
  }),
 };
}

function equalYearShares(total, firstYear, years) {
 return {
  roundedShares: total % years !== 0,
  rows: Array.from({length:years}, (_, index) => ({
   year: firstYear + index,
   agorot: total / years,
  })),
 };
}

export function allocateVacationPayout({receiptYear, amount, eligibleYears, requestedYears}) {
 checkSpreadingReceiptYear(receiptYear, VACATION_FIRST_RECEIPT_YEAR);
 if (!Number.isInteger(eligibleYears) || eligibleYears < 1 || eligibleYears > 100) {
  throw new RangeError('Enter a verified whole number of eligible service years.');
 }
 const maximumYears = Math.min(eligibleYears, 6);
 if (!Number.isInteger(requestedYears) || requestedYears < 1 || requestedYears > maximumYears) {
  throw new RangeError(`Choose from 1 to ${maximumYears} calculation years for this payment.`);
 }
 const total = readSpreadingAmount(amount);
 const firstYear = receiptYear - requestedYears + 1;
 return {
  firstYear, receiptYear, total, maximumYears,
  ...equalYearShares(total, firstYear, requestedYears),
 };
}

export function allocatePensionLumpSum({receiptYear, firstEntitlementYear, kind, amount, scopeVerified} = {}) {
 checkSpreadingReceiptYear(receiptYear, PENSION_SPREAD_FIRST_RECEIPT_YEAR);
 if (!['ordinary', 'incapacity', 'survivor'].includes(kind)) throw new RangeError('Choose the pension source.');
 if (scopeVerified !== true) throw new RangeError('Verify the payment classification, taxable amount and continuous entitlement window through the receipt year.');
 if (!Number.isInteger(firstEntitlementYear) || firstEntitlementYear < 1900 || firstEntitlementYear > receiptYear) {
  throw new RangeError('Enter the first verified entitlement year on or before the receipt year.');
 }
 const total = readSpreadingAmount(amount);
 const firstYear = Math.max(firstEntitlementYear, receiptYear - 5);
 const years = receiptYear - firstYear + 1;
 return {kind, firstEntitlementYear, firstYear, receiptYear, total, ...equalYearShares(total, firstYear, years)};
}

export function allocatePensionLumpSumForward({
 receiptYear, kind, amount, scopeVerified, commutedYears, ageRule, ageAtCommutation,
 confirmedYears, firstYearChoice = 'receipt',
} = {}) {
 checkSpreadingReceiptYear(receiptYear, PENSION_SPREAD_FIRST_RECEIPT_YEAR);
 if (!['ordinary', 'incapacity', 'survivor'].includes(kind)) throw new RangeError('Choose the pension source.');
 if (scopeVerified !== true) throw new RangeError('Verify the pension category, taxable amount and inputs for the forward request.');
 const total = readSpreadingAmount(amount);
 const result = {kind, receiptYear, total, firstYearChoice};
 let years;
 if (kind === 'ordinary') {
  if (firstYearChoice !== 'receipt') throw new RangeError('For an employer or pension fund payment, the allocation starts in the receipt year.');
  if (!Number.isFinite(commutedYears) || commutedYears <= 0 || commutedYears > 120) throw new RangeError('Enter the verified period converted to a lump sum, in years.');
  if (!['ordinary', 'section75'].includes(ageRule)) throw new RangeError('Establish whether the special age rule applies.');
  if (ageRule === 'section75' && (!Number.isInteger(ageAtCommutation) || ageAtCommutation < 0 || ageAtCommutation > 130)) {
   throw new RangeError('Enter the age in completed years when the pension was converted.');
  }
  if (commutedYears <= 6) return {...result, status:'unavailable', reason:'Form 116ג and Circular Appendix D require more than six commuted years for this forward route.'};
  const ratioYears = Math.min(6, Math.floor(commutedYears / 4 + 0.5));
  result.ratioYears = ratioYears;
  years = ratioYears;
  if (ageRule === 'section75') {
   const reduction = Math.max(0, Math.floor((ageAtCommutation - 70) / 4));
   result.ageLimit = Math.max(0, 6 - reduction);
   if (result.ageLimit === 0) return {...result, status:'unavailable', reason:'The special age rule leaves no forward allocation years.'};
   const cappedYears = Math.min(ratioYears, result.ageLimit);
   const reducedYears = Math.max(0, ratioYears - reduction);
   if (confirmedYears != null && (!Number.isInteger(confirmedYears) || confirmedYears < 1 || confirmedYears > cappedYears)) {
    throw new RangeError(`Enter a confirmed allocation of 1 to ${cappedYears} years within the published limits.`);
   }
   if (cappedYears !== reducedYears && confirmedYears == null) {
    return {...result, status:'review', reason:`The ratio gives ${ratioYears} years and the age example limits it to ${result.ageLimit}. Applying the age reduction directly to the ratio gives ${reducedYears}, while applying the age limit as a cap gives ${cappedYears}. Use the assessing office’s confirmed count before allocating the payment.`};
   }
   years = confirmedYears ?? cappedYears;
  }
 } else {
  if (!Number.isInteger(confirmedYears) || confirmedYears < 1 || confirmedYears > 6) {
   throw new RangeError('Enter the one to six allocation years established by the assessing office before any deferral.');
  }
  if (!['receipt', 'late', 'defer'].includes(firstYearChoice)) throw new RangeError('Choose the confirmed first-year condition.');
  years = confirmedYears - (firstYearChoice === 'defer' ? 1 : 0);
  if (years === 0) return {...result, status:'unavailable', reason:'Giving up one allocation year would leave no years for this schedule.'};
 }
 const firstYear = receiptYear + (firstYearChoice === 'receipt' ? 0 : 1);
 return {...result, status:'illustration', firstYear, ...equalYearShares(total, firstYear, years)};
}

export function allocateContinuityWithdrawal({
 reversalYear, kind, direction, amount, scopeVerified, priorDirection,
 firstWorkYear, lastWorkYear, originalFirstYear, originalYears,
 serviceYears, start = 'retirement', lateRetirementVerified = false,
} = {}) {
 checkSpreadingReceiptYear(reversalYear, CONTINUITY_FIRST_RECEIPT_YEAR);
 if (!['pension', 'severance'].includes(kind) || !['backward', 'forward'].includes(direction)) {
  throw new RangeError('Choose the continuity type and allocation direction.');
 }
 if (scopeVerified !== true) throw new RangeError('Verify the continuity choice, taxable withdrawal and years for this request.');
 const total = readSpreadingAmount(amount);
 const base = {kind, direction, reversalYear, total};
 if (kind === 'pension') {
  if (!['none', 'backward', 'forward'].includes(priorDirection)) throw new RangeError('Verify whether the earlier grant had a spreading approval.');
  if (priorDirection !== 'none' && priorDirection !== direction) {
   return {...base, status:'unavailable', reason:'For this pension continuity withdrawal, Circular 2/2022 requires the direction used for the earlier approved spreading of the taxable grant from this retirement.'};
  }
 }
 if (direction === 'backward') {
  if (!Number.isInteger(firstWorkYear) || !Number.isInteger(lastWorkYear) || firstWorkYear < 1900 || lastWorkYear < firstWorkYear || lastWorkYear > reversalYear) {
   throw new RangeError('Enter a verified first and last work tax year in order, ending by the reversal year.');
  }
  const windowStart = reversalYear - 5;
  const firstYear = Math.max(firstWorkYear, windowStart);
  const years = lastWorkYear - firstYear + 1;
  const work = {...base, firstWorkYear, lastWorkYear, windowStart};
  if (years < 1) return {...work, status:'unavailable', reason:'The covered work years ended before the six-year window. There are no years to allocate under this route.'};
  return {...work, status:'illustration', firstYear, ...equalYearShares(total, firstYear, years)};
 }
 if (kind === 'pension') {
  if (!Number.isInteger(originalFirstYear) || originalFirstYear < 1900 || originalFirstYear > reversalYear || !Number.isInteger(originalYears) || originalYears < 1 || originalYears > 6) {
   throw new RangeError('Enter the established original schedule of one to six years, beginning by the reversal year.');
  }
  const originalLastYear = originalFirstYear + originalYears - 1;
  const pension = {...base, originalFirstYear, originalLastYear};
  const years = originalLastYear - reversalYear + 1;
  if (years < 1) return {...pension, status:'unavailable', reason:'The original retirement spreading period has already ended.'};
  return {...pension, status:'illustration', firstYear:reversalYear, ...equalYearShares(total, reversalYear, years)};
 }
 const schedule = grantForwardSchedule({year:reversalYear, taxable:total / 100, serviceYears, start, lateRetirementVerified, scopeVerified});
 if (schedule.status !== 'illustration') return {...base, status:schedule.status, reason:schedule.reason};
 return {...base, status:'illustration', serviceYears, start, firstYear:schedule.firstYear, ...equalYearShares(total, schedule.firstYear, schedule.years)};
}

export function allocateDeathGrant({
 deathYear, receiptYear, firstWorkYear, route, recipient, amount,
 lastSalary, serviceYears, sharePercent, scopeVerified,
} = {}) {
 checkSpreadingReceiptYear(deathYear, DEATH_GRANT_FIRST_YEAR);
 if (receiptYear !== deathYear) throw new RangeError('Verify the applicable year with the assessing office if the grant was received in a different year from death.');
 if (scopeVerified !== true) throw new RangeError('Verify the grant classification, service period and recipient or election before calculating.');
 if (!Number.isInteger(firstWorkYear) || firstWorkYear < 1900 || firstWorkYear > deathYear) {
  throw new RangeError('Enter the first verified work tax year covered by the grant.');
 }
 const enteredAmount = readSpreadingAmount(amount);
 const base = {deathYear, receiptYear, firstWorkYear, route};
 let allocation;
 if (route === 'recipient') {
  if (!['survivor', 'statutory-heir', 'other-heir'].includes(recipient)) throw new RangeError('Confirm the recipient category and distribution basis.');
  if (!Number.isFinite(serviceYears) || serviceYears <= 0 || serviceYears > 80) throw new RangeError('Enter the verified service period, including any fractional service year.');
  if (!Number.isFinite(sharePercent) || sharePercent <= 0 || sharePercent > 100) throw new RangeError('Enter the confirmed recipient share above zero and up to 100%.');
  const annualCeiling = 2752000;
  const doubleSalary = 2 * readSpreadingAmount(lastSalary);
  const exempt = Math.min(enteredAmount, Math.min(doubleSalary, annualCeiling) * serviceYears);
  const taxable = enteredAmount - exempt;
  allocation = {...base, gross:enteredAmount, exempt, taxable, annualCeiling, doubleSalary, recipient, sharePercent, statutoryMaximumRate:0.40, allocationAmount:taxable * (sharePercent / 100)};
 } else if (route === 'deceased-election') {
  allocation = {...base, taxable:enteredAmount, allocationAmount:enteredAmount, statutoryMaximumRate:null};
 } else {
  throw new RangeError('Choose the recipient treatment or the verified whole-grant election.');
 }
 if (allocation.allocationAmount === 0) return {...allocation, status:'zero', reason:'There is no taxable share to allocate in this calculation.'};
 if (allocation.recipient === 'other-heir') {
  return {...allocation, status:'review', reason:'Circular 2/2022 permits this heir’s backward request only for a distribution under the statutory succession rules. Verify any other division or election with the assessing office.'};
 }
 const firstYear = Math.max(firstWorkYear, deathYear - 5);
 return {...allocation, status:'illustration', firstYear, ...equalYearShares(allocation.allocationAmount, firstYear, deathYear - firstYear + 1)};
}

export function compareLateRetirementGrant({
 firstWorkYear, retirementYear, deathYear, receiptYear, amount, serviceYears, scopeVerified,
 start = 'retirement', lateRetirementVerified = false,
} = {}) {
 checkSpreadingReceiptYear(receiptYear, LATE_RETIREMENT_FIRST_RECEIPT_YEAR);
 if (![firstWorkYear,retirementYear,deathYear].every(Number.isInteger) || firstWorkYear < 1900
  || firstWorkYear > retirementYear || retirementYear > deathYear || deathYear > receiptYear) {
  throw new RangeError('Enter the work, retirement, death and receipt years in chronological order.');
 }
 if (scopeVerified !== true) throw new RangeError('Verify the earlier retirement and that entitlement was established only after death, with no earlier availability.');
 const total = readSpreadingAmount(amount);
 const unspread = {status:'illustration', ...equalYearShares(total, deathYear, 1)};
 const backwardFirst = Math.max(firstWorkYear, receiptYear - 5);
 const backward = backwardFirst > retirementYear
  ? {status:'unavailable', reason:'No covered work year falls inside the six-year window ending in receipt.'}
  : {status:'illustration', ...equalYearShares(total, backwardFirst, retirementYear - backwardFirst + 1)};
 let forward;
 if (receiptYear - retirementYear >= 6) {
  forward = {status:'unavailable', reason:'Six tax years had elapsed from the retirement year through the year before the grant was received.'};
 } else {
  const period = grantForwardPeriod({year:retirementYear,serviceYears,start,lateRetirementVerified});
  if (period.status !== 'illustration') {
   forward = {status:period.status, reason:period.reason};
  } else {
   const lastYear = Math.min(period.firstYear + period.years - 1, deathYear);
   forward = lastYear < period.firstYear
    ? {status:'unavailable', reason:'The selected start is after the death year.'}
    : {status:'illustration', ...equalYearShares(total, period.firstYear, lastYear - period.firstYear + 1)};
  }
 }
 return {total, retirementYear, deathYear, receiptYear, unspread, backward, forward};
}

export function reviewApprovedSpreadAtDeath({
 deathYear, originalFirstYear, originalYears, amount, paymentStatus, futureTaxAmount,
 newFirstYear, heirSharePercent, securityVerified, scopeVerified,
} = {}) {
 checkSpreadingReceiptYear(deathYear, APPROVED_SPREAD_FIRST_DEATH_YEAR);
 if (scopeVerified !== true) throw new RangeError('Verify the approved personal spread, its years and the amount it allocated.');
 if (!Number.isInteger(originalFirstYear) || originalFirstYear < 1900 || originalFirstYear > SPREADING_LAST_RECEIPT_YEAR + 1
  || !Number.isInteger(originalYears) || originalYears < 1 || originalYears > 6) {
  throw new RangeError('Enter a verified first year and an approved schedule of one to six years.');
 }
 const total = readSpreadingAmount(amount);
 const original = equalYearShares(total, originalFirstYear, originalYears);
 const futureRows = original.rows.filter(row=>row.year > deathYear);
 const futureAmount = futureRows.length * (total / originalYears);
 const originalDeathAmount = original.rows.find(row=>row.year === deathYear)?.agorot ?? 0;
 const base = {deathYear,total,original,futureRows,futureAmount,originalDeathAmount};
 if (!futureRows.length) return {...base,status:'completed'};
 if (paymentStatus === 'qualifying') {
  return {...base,status:'paid',futureTax:readSpreadingAmount(futureTaxAmount)};
 }
 if (paymentStatus === 'unknown') return {...base,status:'review'};
 if (paymentStatus !== 'none') throw new RangeError('Select the verified status of the advance or withholding for the later years.');
 let newSchedule = null;
 if (newFirstYear != null) {
  if (!Number.isInteger(newFirstYear) || newFirstYear < deathYear - 5 || newFirstYear > deathYear) {
   throw new RangeError('Enter a verified first year for the new allocation of one to six years ending in death.');
  }
  newSchedule = equalYearShares(total, newFirstYear, deathYear - newFirstYear + 1);
 }
 let heirSchedule = null;
 if (heirSharePercent != null) {
  if (!Number.isFinite(heirSharePercent) || heirSharePercent <= 0 || heirSharePercent > 100) {
   throw new RangeError('Enter the verified estate share as a percentage above zero and up to 100.');
  }
  if (securityVerified === true) {
   heirSchedule = futureRows.map(row=>({...row,agorot:row.agorot * (heirSharePercent / 100)}));
  }
 }
 return {...base,status:'unpaid',deathYearAmount:originalDeathAmount + futureAmount,newSchedule,heirSchedule};
}
