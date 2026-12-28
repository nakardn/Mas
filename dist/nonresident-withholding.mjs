import {parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';
import {assessmentPeriodReference, objectionFilingReference} from './assessment-reopening.mjs';

// Residence, taxable source and approval scope are established inputs.
export const NONRESIDENT_SOURCES=Object.freeze({law:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=143',companyRate:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=121',application:'https://www.gov.il/he/service/itc-declaration-payment-foreign-resident',bankLetter:'https://www.gov.il/BlobFolder/reports/pa161225-2/he/public_announcment_pa161225-2.pdf'});
const amount=(n,k)=>{if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1e9)throw new RangeError(k+': enter a finite amount from 0 to 1,000,000,000.');return n;};
function common(p,checks){if(p.year!==2026)throw new RangeError('This selected rate and procedure review supports 2026 only.');if(!['scenario','records'].includes(p.mode))throw new RangeError('Choose scenario or supplied reconciled records.');if(typeof p.label!=='string'||!p.label.trim()||p.label.length>120)throw new RangeError('Enter a case alias of 1–120 characters; keep identifying details outside MAS.');for(const k of checks)if(p[k]!==true)throw new RangeError('Establish or explicitly assume the required scope and evidence: '+k+'.');}
function result(p,kind,values){return {kind,year:2026,mode:p.mode,label:p.label.trim(),inputs:structuredClone(p),...values,sources:NONRESIDENT_SOURCES,finalRecipientTax:null,approvedRefund:null,approvedRate:null,legalDeadline:null,filesAnything:false,makesPayment:false};}
export function nonresidentPayment(p={}){
 common(p,['scopeVerified','classificationVerified','baseVerified','recordsVerified']);
 const conditions={recipientNonresident:'Recipient nonresidence must be established; citizenship or a foreign bank account is insufficient.',taxableIncome:'The covered income must actually be taxable under Israeli law after the applicable source/exemption/treaty analysis.',outside161164:'Income already subject to withholding under 161/164 is outside this selected 170(a) calculation.',outside108115:'A payer itself liable under 108–115 requires its separate framework under 170(b).',outsideReit:'REIT transfers governed by 170(c)/64A4 require their own applicable rates.'};
 for(const [k,message]of Object.entries(conditions))if(p[k]!==true)throw new RangeError(message);
 if(!['individual','ordinary-body'].includes(p.recipientKind))throw new RangeError('Choose an individual or an ordinary body subject to the established current 126 rate. Special recipients require separate review.');
 if(!['statutory','written-approval'].includes(p.rateSource))throw new RangeError('A pending request, asserted treaty entitlement or bank declaration is not an applicable written rate approval.');
 const statutoryRate=p.recipientKind==='individual'?25:23;let rate=statutoryRate;
 if(p.rateSource==='written-approval'){if(p.approvalVerified!==true)throw new RangeError('Establish the actual written assessing-officer approval, valid period, recipient, payment, base and conditions.');rate=amount(p.approvedPercent,'Actual approved percentage');if(rate>100)throw new RangeError('The actual approved percentage must be between 0 and 100.');}
 if(!['gross','net'].includes(p.contract))throw new RangeError('Choose a gross covered amount or an established net-of-tax covered amount.');
 const coveredAmount=amount(p.coveredAmount,'Covered contract amount'),otherPayment=amount(p.otherPayment,'Separately classified other payment'),payerFees=amount(p.payerFees,'Separately classified payer fees');
 if(p.contract==='net'&&rate===100)throw new RangeError('A 100% rate has no unique finite gross-up for a specified net amount. Review the contract and approval.');
 const coveredGross=p.contract==='net'?coveredAmount/(1-rate/100):coveredAmount;
 if(!Number.isFinite(coveredGross)||coveredGross>1e12)throw new RangeError('The grossed-up amount is outside the supported numerical range.');
 const calculatedWithholding=coveredGross*rate/100,coveredNet=coveredGross-calculatedWithholding,recordedWithholding=amount(p.recordedWithholding,'Actual recorded withholding'),actualRemitted=amount(p.actualRemitted,'Actual remittance allocated to this withholding');
 return result(p,'payment',{statutoryRate,rate,rateSource:p.rateSource,coveredGross,coveredNet,calculatedWithholding,otherPayment,payerFees,recipientReceipt:coveredNet+otherPayment,payerOutlay:coveredGross+otherPayment+payerFees,recordedWithholding,actualRemitted,expectedLessRecorded:calculatedWithholding-recordedWithholding,recordedLessRemitted:recordedWithholding-actualRemitted,unremittedRecorded:Math.max(0,recordedWithholding-actualRemitted),remittedBeyondRecorded:Math.max(0,actualRemitted-recordedWithholding)});
}
export function nonresidentRecipientCredit(p={}){
 common(p,['scopeVerified','assessmentVerified','deductionVerified','priorUsesVerified']);
 const deducted=amount(p.deducted,'Actual evidenced 170 withholding'),priorCertificateUse=amount(p.priorCertificateUse,'Earlier use of this withholding'),assessedTax=amount(p.assessedTax,'Established tax imposed on the covered recipient income'),otherCredits=amount(p.otherCredits,'Other disjoint collection credits already applied');
 if(priorCertificateUse>deducted)throw new RangeError('Earlier use cannot exceed this actual withholding amount.');
 if(priorCertificateUse+otherCredits>assessedTax)throw new RangeError('Prior same-certificate use plus disjoint credits exceeds this selected assessment. Reconcile the assessment and prior-use history.');
 const remainingBefore=assessedTax-priorCertificateUse-otherCredits,available=deducted-priorCertificateUse,appliedNow=Math.min(available,remainingBefore),actualRemitted=amount(p.actualRemitted,'Payer remittance context');
 return result(p,'credit',{deducted,priorCertificateUse,assessedTax,otherCredits,remainingBefore,available,appliedNow,remainingTax:remainingBefore-appliedNow,unusedWithholding:available-appliedNow,actualRemitted,payerRecordedDeductionLessRemittance:deducted-actualRemitted});
}
export function nonresidentRemittanceDates({
 payerKind, paymentDate, deductionDate, remittedDate='', reportDate='', certificateDate='',
 annualReportDate='', confirmed,
}={}) {
 if (confirmed !== true) throw new RangeError('Confirm the actual payment and deduction under §170(a).');
 if (!['financial', 'other'].includes(payerKind)) throw new RangeError('Choose the verified payer category.');
 for (const [label, date] of [['Payment', paymentDate], ['Deduction', deductionDate]]) {
  if (!parseCalendarDate(date) || Number(date.slice(0, 4)) < 2024 || Number(date.slice(0, 4)) > 2026) {
   throw new RangeError(label + ' date must be in 2024–2026.');
  }
 }
 const march31 = (Number(paymentDate.slice(0, 4)) + 1) + '-03-31';
 const after = (trigger, days) => serviceCalendarReference({
  serviceDate: trigger, serviceConfirmed: true,
 }, {days}).calendarReference;
 const section171 = after(deductionDate, 7);
 const sixtyDays = after(paymentDate, 60);
 const certificate = sixtyDays > march31 ? sixtyDays : march31;
 const compare = (date, trigger, reference) => {
  if (!date) return null;
  if (!parseCalendarDate(date) || date < trigger) return 'check-date';
  if (date === reference) return 'on';
  return date < reference ? 'before' : 'after';
 };
 const entry = (date, trigger, reference) => ({date, reference, comparison: compare(date, trigger, reference)});
 return {
  paymentDate, deductionDate, differentDates: paymentDate !== deductionDate, payerKind,
  remittance: entry(remittedDate, deductionDate, section171),
  report: entry(reportDate, deductionDate, section171),
  annualReport: payerKind === 'other' ? entry(annualReportDate, paymentDate, march31) : null,
  certificate: {...entry(certificateDate, paymentDate, certificate), sixtyDays, march31},
 };
}

export function nonresidentAssessmentPeriod({taxYear, returnDate, dispatchDate='', confirmed}={}) {
 const period = assessmentPeriodReference({taxYear, route:'review', returnDate, confirmed});
 if (period.status !== 'reference') return period;
 if (dispatchDate && !parseCalendarDate(dispatchDate)) return {status:'dates-needed'};
 if (dispatchDate && dispatchDate < returnDate) return {status:'review-chronology'};
 const reference = period.reviewEnd;
 return {
  status:'reference', reference,
  comparison:!dispatchDate ? null : dispatchDate === reference ? 'on' : dispatchDate < reference ? 'before' : 'after',
 };
}

export function nonresidentObjectionPeriod({
 serviceDate, filingDate='', adjustedDate='', adjustmentConfirmed, confirmed,
}={}) {
 return objectionFilingReference({serviceDate, filingDate, adjustedDate, adjustmentConfirmed, serviceConfirmed:confirmed});
}

export const NONRESIDENT_PROCEDURES=Object.freeze({
 remittance:{section:'171',title:'Prepare remittance and reporting',intro:'The deduction, the payment to the Tax Authority and the recipient’s credit are three different records.',steps:[['deduction','Reconcile the actual deduction','Match taxable income, payee, payment date, gross amount, applicable written rate and actual tax withheld. Keep amounts and shekel-conversion evidence with the underlying record.'],['recipient','Prepare the recipient record outside MAS','The statute requires the recipient’s name and address in the report. Keep real identifiers, addresses, bank details and official file numbers in your secure working records, not in this worksheet.'],['timing','Establish the actual reporting/payment timetable','Section 171 states seven days from deduction. Verify the applicable regulations, operative instructions, reporting arrangement, extensions and actual calendar. The date worksheet above compares the ordinary calendar references.'],['remittance','Match the actual remittance and report','Reconcile actual official receipts and submitted reports to the same deductions. Distinguish deduction date, actual remittance date, reporting date and credited account entry. A prepared report is not a submitted report.']]},
 assessment:{section:'173',title:'Prepare a nonresident-withholding assessment',intro:'Read the actual assessment and its legal basis before choosing a response route.',steps:[['notice','Identify the actual assessment and grounds','Preserve the assessment, method and stated grounds: no deduction, missing 171 report or reasonable grounds to believe the report incorrect. Use document aliases here.'],['reconcile','Reconcile payment, deduction and report evidence','Match contracts, actual income/source classification, approvals, gross/net clauses, reports, withheld amounts and actual credited payments. Preserve differences rather than substituting the model for the assessment.'],['period','Establish the governing period and procedure','Section 173 connects assessment treatment to 145 and the period for assessing the payer’s income in the withholding year. Reconcile the actual income assessments, governing version, service and response history. Do not import section 168’s special two-week route for 167.'],['response','Prepare the actual response trail','Record questions, disputed components, documents, actual receipt/service evidence and the independently established governing response route and dates. A withholding assessment does not release other liability. No validity finding or deadline is generated.']]},
 inspection:{section:'173א',title:'Prepare an inspection and inquiry record',intro:'The authority concerns withholding under 161, 164 and 170, with stated authorization and premises conditions.',steps:[['authority','Preserve the actual authority record','Identify the assessing officer or public servant authorized by the officer in writing, the real authorization and the stated withholding scope. Do not upload identity documents or actual identifiers here.'],['premises','Reconcile the premises and activity facts','The stated entry power excludes residential premises not used for business or a profession. Mixed use and actual activity require the real facts; MAS does not decide entry rights.'],['records','Prepare a traceable record inventory','List aliases for relevant books, records, accounts, certificates and other documents held by the liable person or another custodian. Preserve the request, scope, access history, examination and copies outside MAS.'],['inquiry','Keep the actual inquiry and answer record','The statute addresses examination and inquiry of the liable person, record holder and income recipient and requires full truthful answers and access. Preserve the actual questions, answers, attendance and follow-up. Other statutory powers are preserved; this worksheet does not decide privilege, compliance or authenticity.']]}
});
export function nonresidentPreparation(p={}){
 common(p,['scopeVerified']);const route=NONRESIDENT_PROCEDURES[p.route];if(!route)throw new RangeError('Choose a supported nonresident procedure.');
 if(!Array.isArray(p.items)||p.items.length!==route.steps.length)throw new RangeError('Keep one evidence state for every preparation step.');
 const items=route.steps.map(([key,title,detail],i)=>{const x=p.items[i];if(x?.key!==key||!['missing','requested','held','reviewed','not-applicable'].includes(x.state))throw new RangeError('Use an explicit evidence state for each ordered step.');if(typeof x.alias!=='string'||x.alias.length>120)throw new RangeError('Use short document aliases, up to 120 characters.');if(['held','reviewed','not-applicable'].includes(x.state)&&!x.alias.trim())throw new RangeError('Record the supporting document or scope-review alias for a held, reviewed or not-applicable item.');return {key,title,detail,state:x.state,alias:x.alias.trim()};});
 return result(p,p.route,{section:route.section,items,unresolvedItems:items.filter(x=>x.state!=='reviewed'&&x.state!=='not-applicable').length,procedureComplete:null,assessmentValidity:null});
}
export function nonresidentCSV(r){const rows=[['MAS nonresident withholding','Selected 2026 component / preparation record'],['Status','No approved rate, final recipient tax, refund, deadline, submission or payment.'],['Precision','Numeric calculations retain precision; displayed values round independently.']];const walk=(v,k)=>{if(v&&typeof v==='object')for(const[a,b]of Object.entries(v))walk(b,k?k+'.'+a:a);else rows.push([k,v===null?'Not determined':v]);};walk(r,'result');return '\uFEFF'+rows.map(row=>row.map(x=>{let s=String(x??'');if(typeof x!=='number'&&/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
