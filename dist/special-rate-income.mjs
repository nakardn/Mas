import {BRACKETS,BRACKETS_2023,BRACKETS_2024,BRACKETS_2025} from './tax.mjs';
import {additionalTax} from './investments.mjs';
import {csv} from './exports.mjs';
import {hasPaymentRestCalendar,paymentRestDay} from './holiday-reporting.mjs';
import {serviceCalendarReference} from './service-calendar.mjs';
export const SPECIAL_GUIDE='https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf';
export const KEY_MONEY_RETURN_2025={
 annex:'./legal/rental-schedule1321-2025.pdf#page=1',
 return:'./legal/evidence/filing-form1301-2025.pdf',
 guide:'./legal/evidence/deposit-annual2025.pdf#page=38',
};

export function keyMoneyFilingReference(result){
 if(result.kind!=='key'||result.year!==2025||!result.payment)return null;
 if(result.taxable===0)return 'no-taxable-component';
 return result.payment.paymentConditionMet?'office-review-065':'ordinary-section-8';
}

export function approvedIncomeSpread({approved, taxable, schedule} = {}) {
  if (approved !== true) throw new RangeError('Confirm that you have the approval and the complete schedule for this receipt.');
  const toAgorot = text => {
    const match = /^(\d{1,13})(?:\.(\d{1,2}))?$/.exec(String(text).trim());
    if (!match) throw new RangeError('Enter amounts in shekels with up to two decimal places and no separators.');
    const agorot = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
    if (agorot > 1e14) throw new RangeError('A single amount cannot exceed ₪1 trillion.');
    return agorot;
  };
  const taxableAgorot = toAgorot(taxable);
  if (!taxableAgorot) throw new RangeError('Enter the positive taxable amount covered by the approval.');
  const years = new Map();
  let allocatedAgorot = 0;
  for (const line of String(schedule ?? '').split(/\r?\n/)) {
    if (!line.trim()) continue;
    const entry = /^(\d{4})\s+(\S+)$/.exec(line.trim());
    if (!entry) throw new RangeError('Enter one line per tax year, with the year and amount separated by a space.');
    const year = Number(entry[1]);
    if (year < 1900 || years.has(year)) throw new RangeError('Use distinct four-digit tax years from 1900 onward.');
    const agorot = toAgorot(entry[2]);
    allocatedAgorot += agorot;
    if (!Number.isSafeInteger(allocatedAgorot)) throw new RangeError('The combined amounts exceed the worksheet limit.');
    years.set(year, agorot);
  }
  if (years.size < 2) throw new RangeError('Enter the approved amounts for at least two tax years.');
  const rows = [...years].sort(([a], [b]) => a - b).map(([year, agorot]) => ({year, amount: agorot / 100}));
  return {rows, allocated: allocatedAgorot / 100, difference: (taxableAgorot - allocatedAgorot) / 100};
}

export function reviewApprovedSpreadAtLiquidation({liquidationYear, defaultTreatment, ...approval} = {}) {
  if (!Number.isInteger(liquidationYear) || liquidationYear < 1900 || liquidationYear > 9999) {
    throw new RangeError('Enter the verified four-digit tax year when liquidation began.');
  }
  const {rows, difference} = approvedIncomeSpread(approval);
  if (difference !== 0) throw new RangeError('Reconcile the original approval first. Its yearly amounts must equal the approved taxable total.');
  const originalYearAgorot = Math.round((rows.find(row => row.year === liquidationYear)?.amount ?? 0) * 100);
  const laterRows = rows.filter(row => row.year > liquidationYear);
  const laterAgorot = laterRows.reduce((sum, row) => sum + Math.round(row.amount * 100), 0);
  return {
    liquidationYear, laterRows, originalAmount: originalYearAgorot / 100, laterAmount: laterAgorot / 100,
    liquidationAmount: laterAgorot && defaultTreatment !== true ? null : (originalYearAgorot + laterAgorot) / 100,
  };
}

const specialRateBrackets = {2023: BRACKETS_2023, 2024: BRACKETS_2024, 2025: BRACKETS_2025, 2026: BRACKETS};
const returnReferences = {
  2023: {
    threshold: 542160,
    source: 'https://www.gov.il/BlobFolder/policy/inst-05-2024/he/IncomeTax_inst-05-2024.pdf#page=48',
    review: 'Tax Authority instruction 05/2024 §9.16 omits “does not” in the below-threshold sentence. All three examples establish the split.',
  },
  2024: {
    threshold: 560280,
    source: 'https://www.gov.il/BlobFolder/policy/inst-07-2025/he/IncomeTax_inst-07-2025.pdf#page=49',
    review: 'Tax Authority instruction 07/2025 §9.17 example 3 prints ₪41,280 as the remainder. The subtraction it gives, ₪100,000 minus ₪39,720, equals ₪60,280.',
  },
  2025: {
    threshold: 560280,
    source: SPECIAL_GUIDE + '#page=40',
    review: 'The 2025 guide’s heading conflicts with its body and three worked examples. This split follows the body and examples.',
  },
};
const amount=(v,n)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e12)throw new RangeError(n+' must be a finite amount from 0 to 1,000,000,000,000.');return v;};
const verify=(p,keys)=>{for(const k of keys)if(p[k]!==true)throw new RangeError('Verify '+k+' before calculating.');};
const date=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(Date.parse(s+'T00:00:00Z'))||new Date(s+'T00:00:00Z').toISOString().slice(0,10)!==s)throw new RangeError('Use a valid complete YYYY-MM-DD date.');return s;};

export function survivorWageWithholding({taxable, employeeTax, actualTax, confirmed} = {}) {
  if (confirmed !== true) throw new RangeError('Confirm the covered payment and the employer’s comparison first.');
  const taxableCents = Math.round(amount(taxable, 'Taxable wages') * 100);
  const employeeCents = Math.round(amount(employeeTax, 'Withholding if paid to the employee') * 100);
  const actualCents = actualTax == null ? null : Math.round(amount(actualTax, 'Actual withholding') * 100);
  if (taxableCents === 0 || employeeCents > taxableCents || actualCents > taxableCents) {
    throw new RangeError('Enter positive taxable wages and withholding amounts within those wages.');
  }
  const atForty = Math.round(taxableCents * 40 / 100);
  const reference = Math.min(atForty, employeeCents);
  return {
    atForty: atForty / 100,
    employeeTax: employeeCents / 100,
    reference: reference / 100,
    difference: actualCents === null ? null : (actualCents - reference) / 100,
  };
}

export function keyMoneyPaymentTrail(p = {}) {
  verify(p,['paymentBaseVerified','deadlineVerified']);
  amount(p.taxable,'Eligible key-money taxable income');
  if (!['cash','accrual'].includes(p.accounting)) throw new RangeError('Select the established cash or accrual reporting basis.');
  const section132Date = p.accounting === 'accrual' ? date(p.section132Date) : null;
  const manualDate = p.governingDueDate == null || p.governingDueDate === '' ? null : date(p.governingDueDate);
  const restCalendar = p.usePaymentRestCalendar === true;
  const receiptWindow = serviceCalendarReference(
    {serviceDate: date(p.receiptDate), serviceConfirmed: true},
    {days: 30, skipLastDay: restCalendar ? paymentRestDay : undefined},
  );
  if (receiptWindow.status !== 'reference') throw new RangeError('Enter a receipt date with a complete 30-day window.');

  const receiptPlus30 = receiptWindow.calendarReference;
  const earlierDate = receiptLimit => section132Date && section132Date < receiptLimit ? section132Date : receiptLimit;
  const receiptCalendarCovered = restCalendar && hasPaymentRestCalendar(receiptPlus30) && hasPaymentRestCalendar(receiptWindow.reference);
  const calendarReviewNeeded = restCalendar && !receiptCalendarCovered && (!section132Date || section132Date > receiptPlus30);
  const unadjustedReference = earlierDate(receiptPlus30);
  const calendarReference = calendarReviewNeeded ? null : earlierDate(receiptWindow.reference);

  if ((!calendarReference && !manualDate) || (manualDate && manualDate !== calendarReference && p.calendarAdjustmentVerified !== true)) {
    throw new RangeError('Enter and confirm a separately verified payment date for calendar or extension treatment outside the worksheet reference.');
  }
  const governingDueDate = manualDate ?? calendarReference;
  if (!Array.isArray(p.payments) || p.payments.length > 8) throw new RangeError('Supply up to eight allocated tax-payment records, or an explicit empty list.');
  const payments = p.payments.map(row => {
    date(row.date);
    amount(row.amount,'Allocated payment');
    return {...row, withinDate: row.date <= governingDueDate};
  });
  const paidByDate = payments.filter(row => row.withinDate).reduce((sum,row) => sum + row.amount, 0);
  const requiredAt35 = p.taxable * .35;
  const shortfall = Math.max(0, requiredAt35 - paidByDate);
  return {
    accounting: p.accounting, receiptDate: p.receiptDate, section132Date,
    receiptPlus30, unadjustedReference, calendarReference, governingDueDate,
    receiptCalendarReference: receiptCalendarCovered ? receiptWindow.reference : null,
    skippedReceiptDays: receiptCalendarCovered ? receiptWindow.skippedLastDays : [],
    independentlyAdjusted: manualDate !== null && manualDate !== calendarReference,
    dateAdjustment: governingDueDate !== unadjustedReference,
    payments, paidByDate, requiredAt35, shortfall, paymentConditionMet: shortfall <= 1e-8,
    allRecorded: payments.reduce((sum,row) => sum + row.amount, 0),
    refund: null, legalDeadlineDetermination: null,
  };
}
export function deathIncomeFields({year,ordinaryBelow,income,route}={}){
 amount(ordinaryBelow,'Other ordinary taxable income');amount(income,'Taxable employment/death-grant income');
 if(!['employment','death-grant'].includes(route))throw new RangeError('The employment field split is not a business-heir split.');
 const reference = returnReferences[year];
 if (!reference) return null;
 const special = Math.min(income, Math.max(0, ordinaryBelow + income - reference.threshold));
 return {...reference, ordinaryFields:'258/272', specialFields:'061/214/314', ordinary:income-special, special};
}
function additionalTaxComparison(annual, year, ordinaryBelow, taxable, employmentOrGrant) {
  verify(annual, ['basesVerified']);
  amount(annual.total, 'Baseline total taxable income');
  if (annual.total < ordinaryBelow) throw new RangeError('Annual baseline cannot be smaller than ordinary income already below this component.');
  let capital = 0;
  let componentClass = null;
  if (year >= 2025) {
    verify(annual, ['capitalClassVerified']);
    capital = amount(annual.capital, 'Baseline capital-source taxable income');
    componentClass = annual.componentClass;
    if (!['personal', 'nonpersonal'].includes(componentClass)) throw new RangeError('Verify the 121B capital-source classification separately from the ordinary band basis.');
    if (employmentOrGrant && componentClass !== 'personal') throw new RangeError('Employment/death-grant income is personal-exertion income for this selected annual comparison.');
  }
  const before = additionalTax({year, totalTaxable: annual.total, capitalTaxable: capital});
  const after = additionalTax({
    year, totalTaxable: annual.total + taxable,
    capitalTaxable: capital + (componentClass === 'nonpersonal' ? taxable : 0),
  });
  return {
    componentClass, before, after,
    generalIncrement: after.generalTax - before.generalTax,
    capitalIncrement: after.capitalTax - before.capitalTax,
    increment: after.total - before.total,
  };
}
export function specialRateIncome(p={}){
 verify(p,['classificationVerified','baseVerified','placementVerified','scopeVerified']);
 const {year=2025,kind='creator',gross=0,reductions=0,ordinaryBelow=0,bandBasis='nonpersonal',mode='scenario'}=p;
 if(![2023,2024,2025,2026].includes(year))throw new RangeError('Only reviewed 2023–2026 tax bands are supported.');
 if(!['key','creator','death'].includes(kind)||!['personal','age60','nonpersonal'].includes(bandBasis)||!['scenario','records'].includes(mode))throw new RangeError('Choose a supported income route, band basis and evidence state.');
 for(const[k,v]of Object.entries({gross,reductions,ordinaryBelow}))amount(v,k);
 if(reductions>gross)throw new RangeError('Reductions cannot exceed this receipt. Negative income needs separate loss analysis.');
 const taxable=gross-reductions;let cap=.4,payment=null,death=null;
 if(kind==='creator'){
  verify(p,['ownCreationVerified','outsideOccupationVerified']);if(!['patent','model','design','copyright'].includes(p.asset))throw new RangeError('Select a verified inventor/creator disposal category.');
 }
 if(kind==='key'){
  payment=keyMoneyPaymentTrail({...p,taxable});if(p.accounting==='cash'&&Number(p.receiptDate.slice(0,4))!==year)throw new RangeError('The selected cash-basis tax year must match the actual receipt year.');cap=payment.paymentConditionMet ? .35 : null;
 }
 if(kind==='death'){
  verify(p,['afterDeathVerified','recipientYearVerified']);date(p.deathDate);date(p.receiptDate);if(p.receiptDate<p.deathDate)throw new RangeError('The receipt cannot precede death. Same-day receipts require verified event order.');
  if(!['employment','death-grant','cash-business'].includes(p.deathRoute))throw new RangeError('Select late employment, taxable death grant or qualified 3(vav) business income.');
  if(p.deathRoute==='cash-business'){
   verify(p,['cashBusinessVerified']);if(Number(p.receiptDate.slice(0,4))!==year)throw new RangeError('The qualified cash-business receipt uses the recipient’s receipt year.');
  }else{
   if(p.deathRoute==='employment'&&Number(p.deathDate.slice(0,4))!==year)throw new RangeError('Use the independently established death-year assessment for this unspread employment component.');
   if(bandBasis==='nonpersonal')throw new RangeError('Late employment/death-grant income uses the verified personal-exertion band route.');
  }
  death={route:p.deathRoute,deathDate:p.deathDate,receiptDate:p.receiptDate,taxpayer:p.deathRoute==='cash-business'?'entitled recipient':p.deathRoute==='employment'?'deceased employment assessment':'independently established death-grant claimant',fields:p.deathRoute==='cash-business'?null:deathIncomeFields({year,ordinaryBelow,income:taxable,route:p.deathRoute})};
 }
 let from=0;const end=ordinaryBelow+taxable,bands=[];
 for(const[monthly,rate]of specialRateBrackets[year]){const to=monthly*12,base=Math.max(0,Math.min(end,to)-Math.max(ordinaryBelow,from));if(base){const ordinaryRate=bandBasis==='nonpersonal'?Math.max(.31,rate):rate,appliedRate=cap===null?ordinaryRate:Math.min(cap,ordinaryRate);bands.push({from:Math.max(ordinaryBelow,from),to:Math.min(end,to),base,ordinaryRate,appliedRate,ordinaryTax:base*ordinaryRate,tax:base*appliedRate});}from=to;}
 const sum=k=>bands.reduce((s,r)=>s+r[k],0),ordinaryComponent=sum('ordinaryTax'),cappedComponent=sum('tax');
 const annual = p.annual?.enabled
   ? additionalTaxComparison(p.annual, year, ordinaryBelow, taxable, kind === 'death' && p.deathRoute !== 'cash-business')
   : null;
 return {year,kind,mode,asset:kind==='creator'?p.asset:null,gross,reductions,taxable,ordinaryBelow,bandBasis,cap,payment,death,bands,ordinaryComponent,cappedComponent,capReduction:ordinaryComponent-cappedComponent,annual,selectedComponent:cappedComponent+(annual?.increment??0),creditsApplied:0,withholdingCredit:null,finalTax:null,refund:null,election:null};
}
export function specialRateCSV(r){const rows=[['MAS selected special-rate component','Not a complete assessment, payment instruction, election or refund'],['Route',r.kind],['Year',r.year],['Evidence',r.mode]];
 const walk=(o,path='')=>{for(const[k,v]of Object.entries(o)){const key=path?path+'.'+k:k;if(v!==null&&typeof v==='object')walk(v,key);else rows.push([key,v===null?'Not determined':v]);}};walk(r);rows.push(['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=119'],['Authority key-money guide',SPECIAL_GUIDE+'#page=38'],['Authority maximum-rate and death-income guide',SPECIAL_GUIDE+'#page=40']);if(r.payment?.receiptCalendarReference)rows.push(['Interpretation Law §10','https://fs.knesset.gov.il/9/law/9_lsr_209361.PDF#page=3'],['Statutory rest-day provision','https://www.btl.gov.il/Laws1/00_0032_000000.pdf#page=4']);return csv(rows.map(row=>row.map(v=>typeof v==='number'?String(v):/^[=+@-]/.test(String(v).trimStart())?"'"+v:String(v))));}
