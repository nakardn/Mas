import {parseCalendarDate, serviceCalendarReference, calendarAnniversary as anniversary} from './service-calendar.mjs';
import {hasStatutoryRestCalendar, statutoryRestDay} from './holiday-reporting.mjs';

export const WITHHOLDING_RESPONSE_EVENTS=Object.freeze({
 'objection': 'Written objection · use the date the §167 assessment notice was legally served',
 'notice-payment': 'Payment from an assessment notice · use the legal service date',
 'order-payment': 'Payment under a §152(b) order · use the date the order was made',
 'judgment-payment': 'Payment after a §153 appeal · use the date the judgment was given',
});

export function withholdingResponseReference({event,triggerDate,actionDate='',adjustedDate='',adjustmentConfirmed=false,restCalendarConfirmed=false,confirmed}={}){
 if(!Object.hasOwn(WITHHOLDING_RESPONSE_EVENTS,event))return {status:'event-needed'};
 const days=event==='objection'?14:7;
 const values={serviceDate:triggerDate,filingDate:actionDate,adjustedDate,adjustmentConfirmed,serviceConfirmed:confirmed};
 const settings={days,allowEarlierAdjustment:event!=='objection'};
 const ordinary=serviceCalendarReference(values,settings);
 if(ordinary.status!=='reference')return ordinary;
 if(restCalendarConfirmed!==true)return {...ordinary,days};
 if(!hasStatutoryRestCalendar(ordinary.calendarReference))return {...ordinary,days,calendarUnavailable:true};
 const calendarSettings={...settings,skipLastDay:statutoryRestDay};
 const adjusted=serviceCalendarReference(values,calendarSettings);
 if(event==='objection'&&adjusted.adjustment==='confirmed'&&adjusted.reference<adjusted.lastDayReference){
  return {...serviceCalendarReference({...values,adjustedDate:''},calendarSettings),adjustment:'review-date',days};
 }
 return {...adjusted,days};
}

export const REOPENING_ROUTES = {
 adjusted:'Assessment reviewed under §145(a)(2)',
 'no-return':'Assessment issued without a return under §145(b)',
 untouched:'Self-assessment with no §145(a)(2) review',
 unknown:'Type of assessment is uncertain'
};

export const INTERPRETATION_LAW = 'https://main.knesset.gov.il/Activity/Legislation/Laws/Pages/LawPrimary.aspx?lawitemid=2000510&st=lawlawsvalidity';
export const ASSESSMENT_PERIOD_AMENDMENT = 'https://fs.knesset.gov.il/20/law/20_lsr_316719.pdf#page=26';
export const WITHHOLDING_PERIOD_AMENDMENT = 'https://fs.knesset.gov.il/20/law/20_lsr_316719.pdf#page=27';
export const OBJECTION_PERIOD_DECISION = 'https://www.capitax.co.il/Attachments/8006-14.pdf#page=2';
export const OBJECTION_FILING_INSTRUCTION = 'https://www.gov.il/BlobFolder/policy/inst-01-2024/he/IncomeTax_%C2%A0inst-01-2024.pdf#page=11';
export const NO_RETURN_OBJECTION_DECISION = 'https://www.gov.il/BlobFolder/legalinfo/law38310-01-21/he/LegalInformation_kesher_38310-01-21.pdf';

export function objectionFilingReference(dates) {
 return serviceCalendarReference(dates, {days:30});
}

export function reopeningReference({route,assessmentDate,reviewEnd,objectionEnd='',ordinaryConfirmed}={}) {
 if (route==='untouched') return {status:'restricted-self-assessment'};
 if (!['adjusted','no-return'].includes(route)) return {status:'identify-assessment'};
 if (ordinaryConfirmed!==true) return {status:'verify-ordinary-branch'};
 if (route==='no-return') {
  const date=anniversary(assessmentDate,6);
  return date?{status:'reference',date,basis:assessmentDate,years:6}:{status:'dates-needed'};
 }
 if (!anniversary(reviewEnd,1) || (objectionEnd && !anniversary(objectionEnd,1))) return {status:'dates-needed'};
 const basis=objectionEnd>reviewEnd?objectionEnd:reviewEnd;
 return {status:'reference',date:anniversary(basis,1),basis,years:1};
}

export function assessmentPeriodReference({taxYear,route,returnDate,objectionDate,confirmed}={}) {
 if (!['review','ordinary-objection','no-return-objection'].includes(route)) return {status:'choose-route'};
 if (confirmed!==true) return {status:'verify-scope'};
 if (!Number.isInteger(taxYear) || taxYear<2013 || taxYear>9993) return {status:'tax-year-needed'};
 if (route==='no-return-objection') {
  if (!anniversary(objectionDate,5)) return {status:'dates-needed'};
  const objectionYear=Number(objectionDate.slice(0,4));
  if (objectionYear<taxYear) return {status:'review-chronology'};
  return {status:'reference',reviewEnd:null,objectionEnd:`${objectionYear+5}-12-31`};
 }
 if (!anniversary(returnDate,4)) return {status:'dates-needed'};
 const returnYear=Number(returnDate.slice(0,4));
 if (returnYear<=taxYear) return {status:'review-chronology'};
 const reviewEnd=`${returnYear+4}-12-31`;
 if (route==='review') return {status:'reference',reviewEnd,objectionEnd:null};
 const objectionAnniversary=anniversary(objectionDate,1);
 if (!objectionAnniversary) return {status:'dates-needed'};
 if (objectionDate<returnDate) return {status:'review-chronology'};
 // Mizrahi (CA 8006/14) applies the ordinary anniversary rule to §152(c).
 const objectionEnd=objectionAnniversary>reviewEnd?objectionAnniversary:reviewEnd;
 return {status:'reference',reviewEnd,objectionEnd,objectionAnniversary};
}

export function withholdingAssessmentReference({taxYear,returnDate,report126='',report856='',dispatchDate='',confirmed}={}) {
 const income=assessmentPeriodReference({taxYear,route:'review',returnDate,confirmed});
 if(income.status!=='reference')return income;
 const reports=[report126,report856].filter(date=>date!=='');
 if(!reports.length||reports.some(date=>!anniversary(date,4))||(dispatchDate&&!parseCalendarDate(dispatchDate)))return {status:'dates-needed'};
 const lastReport=report126>report856?report126:report856;
 if(reports.some(date=>Number(date.slice(0,4))<=taxYear)||
   (dispatchDate&&(dispatchDate<returnDate||dispatchDate<lastReport)))return {status:'review-chronology'};
 const withholdingEnd=`${Number(lastReport.slice(0,4))+4}-12-31`;
 const incomeEnd=income.reviewEnd;
 const reference=incomeEnd>withholdingEnd?incomeEnd:withholdingEnd;
 return {status:'reference',incomeEnd,withholdingEnd,lastReport,reference,
  later:incomeEnd===withholdingEnd?'both':reference===incomeEnd?'income-return':'withholding-report',
  comparison:!dispatchDate?null:dispatchDate===reference?'on':dispatchDate<reference?'before':'after'};
}
