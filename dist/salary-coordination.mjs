import {parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';

export const MAX_SPLIT_PAYMENTS=12;

export const COORDINATION_SOURCES = {
 service:'https://www.gov.il/he/service/tax-coordination-online',
 guide:'https://www.gov.il/en/pages/income-tax-guide-for--tax-relief-and-tax-coordination?chapterIndex=2',
 form101:'https://www.gov.il/he/service/itc101',
 instructions101:'https://www.gov.il/BlobFolder/service/itc-application-for-electronic-101/he/IncomeTax_employers-info-120126-1.pdf',
 form116:'https://www.gov.il/BlobFolder/service/tax-coordination-online/he/Service_Pages_Income_tax_annual-report-2024_itc116-2024-acc.pdf',
 regulations:'https://www.btl.gov.il/Laws1/02_0103_100076.pdf#page=2',
 certificate106:'https://www.gov.il/he/service/itc-106',
 certificateRegulations:'https://www.btl.gov.il/Laws1/02_0103_100076.pdf#page=4',
 certificateJanuary:'https://www.btl.gov.il/Laws1/02_0103_100076.pdf#page=5',
 maximumGuide:'https://www.gov.il/he/pages/income-tax-guide-for--tax-relief-and-tax-coordination?chapterIndex=1',
};

export const COORDINATION_OFFICE_CASES = {
 pension:'You reached the pension eligibility age and have yet to complete the pension exemption election (קיבוע זכויות).',
 withdrawal:'You made an early provident-fund withdrawal for medical expenses.',
 kibbutz:'You live on a kibbutz.',
 mainEmployer:'You need to change the primary employer in an existing coordination during this year.',
};

export const SPECIAL_PAYROLL_CASES = {
 'fund-leave': {
  rule:'6(d)', rate:25, label:'Vacation, sick or holiday pay from a provident fund acting as employer',
  scope:'Use the taxable amount paid by the fund in its role as employer. Ordinary leave pay from another employer follows its own payroll rules.',
 },
 sabbatical: {
  rule:'6(g)', rate:35, label:'Employer payment for a qualifying sabbatical',
  scope:'Check the qualifying agreement and minimum continuous period. The base can include covered travel and other expenses. Fund payments covered by §9(17) are excluded from this definition.',
 },
 attendant: {
  rule:'6(h)', rate:25, ceiling:true, label:'Wages paid directly to a personal attendant',
  scope:'This ceiling requires a payer covered by §9(5) who needs the attendant to function and pays the individual directly for work as their personal attendant.',
 },
 'pooled-daily': {
  rule:'6(i)', rate:35, label:'One pooled payment for several daily workers with unknown individual shares',
  scope:'Use the whole covered payment when the employer does not know the amount due to each worker. The rule also includes workers who receive wages from another employer for at least 18 days of work in the month.',
 },
 'recognized-pension': {
  rule:'6(j)', rate:15, label:'Lump-sum commutation of a recognized pension (קצבה מוכרת)',
  scope:'Enter only the verified relative profit component under §9א. The payer must be a provident fund that acts as an employer under the regulations.',
 },
};

function agorot(value) {
 if(typeof value!=='string')return null;
 const clean=value.trim();
 if(!/^(?:\d{1,10}|\d{1,3}(?:,\d{3}){1,3})(?:\.\d{1,2})?$/.test(clean))return null;
 const [whole,fraction='']=clean.replaceAll(',','').split('.');
 const cents=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 return cents<=100_000_000_000?cents:null;
}

export function splitSalaryWithholding({salary='', tax='', payments, confirmed} = {}) {
 if(confirmed!==true) return {status:'unconfirmed'};
 const base=agorot(salary), monthlyTax=agorot(tax);
 if(!base||monthlyTax===null||monthlyTax>base||!Array.isArray(payments)||!payments.length||payments.length>MAX_SPLIT_PAYMENTS){
  return {status:'check-month'};
 }
 // Round the calculated share to the nearest agora using exact integer arithmetic.
 const denominator=BigInt(base);
 const share=pay=>Number((BigInt(pay)*BigInt(monthlyTax)+denominator/2n)/denominator);
 const rows=[];
 let paid=0, recordedPay=0, recordedTax=0, records=0;
 for(const [index,payment] of payments.entries()){
  const {gross='',actual=''}=payment??{};
  const part=agorot(gross), withheld=actual===''?null:agorot(actual);
  if(!part||(actual!==''&&withheld===null)) return {status:'check-payment',row:index+1};
  paid+=part;
  if(paid>base) return {status:'exceeds-month'};
  const reference=share(part);
  rows.push({part,withheld,reference,difference:withheld===null?null:withheld-reference});
  if(withheld!==null){
   recordedPay+=part;
   recordedTax+=withheld;
   records++;
  }
 }
 return {status:'reference',base,monthlyTax,paid,paidTax:share(paid),remaining:base-paid,
  remainingTax:share(base-paid),rows,records,recordedTax,
  recordedDifference:records?recordedTax-share(recordedPay):null};
}

export function specialPayrollWithholding({category, gross='', actual='', confirmed} = {}) {
 if(confirmed!==true) return {status:'unconfirmed'};
 if(!Object.hasOwn(SPECIAL_PAYROLL_CASES,category)) return {status:'review-category'};
 const {rate,rule,ceiling}=SPECIAL_PAYROLL_CASES[category];
 const base=agorot(gross), withheld=actual===''?null:agorot(actual);
 if(base===null||base===0||(actual!==''&&withheld===null)) return {status:'invalid-amounts'};
 const scaled=base*rate;
 const reference=Math.floor((scaled+(ceiling?0:50))/100);
 return {status:ceiling?'ceiling':'fixed',rate,rule,base,reference,
  difference:withheld===null?null:withheld-reference};
}

export function salaryWithholdingReference({category, certificate, gross='', actual='', confirmed} = {}) {
 if(confirmed!==true) return {status:'unconfirmed'};
 if(!['missing-form','missing-disclosure','second-job','partial','sole-partial','ordinary'].includes(category)||
  !['none','valid','unverified'].includes(certificate)) return {status:'review-form'};
 if(certificate!=='none') return {status:certificate==='valid'?'certificate':'review-certificate'};
 if(category==='sole-partial'||category==='ordinary') return {status:'monthly-table'};
 const base=agorot(gross), withheld=actual===''?null:agorot(actual);
 if(base===null||base===0||(actual!==''&&withheld===null)||withheld>base) return {status:'invalid-amounts'};
 const expected=Math.floor((base*47+50)/100);
 return {status:'maximum',rate:47,base,expected,withheld,difference:withheld===null?null:withheld-expected};
}

export function form101Reference({event,date,year,firstPayment='',submitted=''} = {}) {
 if(!['start','annual','change'].includes(event)) return {status:'event-needed'};
 if(submitted&&!parseCalendarDate(submitted)) return {status:'check-dates'};
 if(event==='annual'){
  if(!Number.isInteger(year)||year<1900||year>9999) return {status:'check-dates'};
  const reference=`${year}-01-01`;
  return {status:'reference',reference,basis:'january',comparison:compareDate(submitted,reference)};
 }
 if(!parseCalendarDate(date)||(event==='change'&&submitted&&submitted<date)||
    (event==='start'&&firstPayment&&(!parseCalendarDate(firstPayment)||firstPayment<date))) return {status:'check-dates'};
 const week=serviceCalendarReference({serviceDate:date,serviceConfirmed:true},{days:7});
 if(week.status!=='reference') return {status:'check-dates'};
 const paymentEarlier=event==='start'&&firstPayment&&firstPayment<=week.calendarReference;
 const reference=paymentEarlier?firstPayment:week.calendarReference;
 const provisional=event==='start'&&!firstPayment;
 const comparison=provisional&&submitted&&submitted<=reference?'check-first-payment':compareDate(submitted,reference);
 return {status:'reference',reference,basis:paymentEarlier?'first-pay':'week',week:week.calendarReference,provisional,comparison};
}

export function form106Reference({year,employmentEnd='',received='',payment='',forPriorYears} = {}) {
 if(!Number.isInteger(year)||year<1993||year>9998||
    (employmentEnd&&(!parseCalendarDate(employmentEnd)||Number(employmentEnd.slice(0,4))!==year))||
    (received&&!parseCalendarDate(received))||(payment&&!parseCalendarDate(payment))) return {status:'check-dates'};
 const reference=employmentEnd||`${year+1}-03-31`;
 let january=null;
 if(payment){
  const paymentYear=Number(payment.slice(0,4));
  const coveredDate=payment.slice(5,7)==='01'&&Number(payment.slice(8))<=13;
  if(coveredDate&&forPriorYears===true) january={status:'previous-year',certificateYear:paymentYear-1};
  else if(coveredDate&&forPriorYears!==false) january={status:'verify-period',certificateYear:null};
  else january={status:'outside-exception',certificateYear:null};
 }
 return {status:'reference',reference,basis:employmentEnd?'employment-end':'annual',comparison:compareDate(received,reference),january};
}

export function householdPayrollReference({payer,residence,payFrequency,payment=''} = {}) {
 if(payer==='other')return {status:'other-payer'};
 if(payer!=='household')return {status:'check-payer'};
 if(!['resident','nonresident'].includes(residence))return {status:'check-residence'};
 if(residence==='resident'&&!['monthly','daily'].includes(payFrequency))return {status:'check-pay-frequency'};
 const schedule=residence==='nonresident'?'C':payFrequency==='monthly'?'A':'B';
 if(!payment)return {status:'reference',schedule,report:null};
 const date=parseCalendarDate(payment);
 if(!date||date.getUTCFullYear()<1900||date.getUTCFullYear()>=9999)return {status:'check-payment-date'};
 const month=date.getUTCMonth(),year=date.getUTCFullYear();
 const filingMonth=month%2===1?month+1:month+(date.getUTCDate()>=14?2:0);
 const iso=(m,d)=>new Date(Date.UTC(year,m,d)).toISOString().slice(0,10);
 return {status:'reference',schedule,report:{from:iso(filingMonth-2,14),through:iso(filingMonth,13),due:iso(filingMonth,16)}};
}

function compareDate(submitted,reference){
 if(!submitted)return null;
 if(submitted===reference)return 'on';
 return submitted<reference?'before':'after';
}

export function salaryCoordinationProjection({year=2026,currentYear=2026,throughMonth,employers=[],otherSources=0,
  officeCases=[],eligibilityReviewed=false}={}) {
 if(!Number.isInteger(year)||year<1900||year>9999||!Number.isInteger(throughMonth)||throughMonth<0||throughMonth>12){
  return {status:'period-needed'};
 }
 if(!Array.isArray(employers)||!employers.length||employers.length>100)return {status:'employers-needed'};
 if(!Number.isInteger(otherSources)||otherSources<0||otherSources>100||!Array.isArray(officeCases)||
    officeCases.some(key=>!Object.hasOwn(COORDINATION_OFFICE_CASES,key)))return {status:'sources-needed'};
 const rows=[];
 for(const [index,employer] of employers.entries()){
  const {paid='',monthly='',months,oneOff='',withheld=''}=employer??{};
  const paidAmount=agorot(paid),monthlyAmount=agorot(monthly),oneOffAmount=agorot(oneOff);
  const withholding=withheld===''?null:agorot(withheld);
  if(paidAmount===null||monthlyAmount===null||oneOffAmount===null||(withheld!==''&&withholding===null)||
     !Number.isInteger(months)||months<0||months>12-throughMonth||(!throughMonth&&paidAmount>0)||
     (!throughMonth&&withholding>0)||(throughMonth===12&&oneOffAmount>0))return {status:'review-employer',row:index+1};
  const future=monthlyAmount*months;
  const annual=paidAmount+future+oneOffAmount;
  if(annual===0||withholding>paidAmount)return {status:'review-employer',row:index+1};
  rows.push({paid:paidAmount,future,oneOff:oneOffAmount,annual,withheld:withholding,months});
 }
 const totalSources=rows.length+otherSources;
 const reasons=[...new Set(officeCases)].map(key=>COORDINATION_OFFICE_CASES[key]);
 if(totalSources>=9)reasons.push('You have nine or more income sources.');
 const route=year!==currentYear?'other-year':reasons.length?'office':eligibilityReviewed!==true?'review':
  rows.length<2?'single-employer-review':'online-candidate';
 const annualSalary=rows.reduce((sum,row)=>sum+row.annual,0);
 const withholdingEntered=rows.filter(row=>row.withheld!==null);
 const withheldToDate=withholdingEntered.reduce((sum,row)=>sum+row.withheld,0);
 return {status:'reference',year,throughMonth,rows,totalSources,otherSources,annualSalary,withheldToDate,
  withholdingRecords:withholdingEntered.length,route,reasons};
}
