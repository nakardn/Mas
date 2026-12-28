export const DISABILITY_REFUND_CIRCULAR = 'https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-7-2010/he/Policy_IncomeTaxInst_hoz7-2010.pdf';
export const DISABILITY_REFUND_GUIDE = 'https://www.gov.il/he/pages/guide-to-tax-rights-for-people-with-disabilities?chapterIndex=1';

function calendarDate(value) {
 if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
 const date = new Date(value+'T00:00:00Z');
 return Number.isFinite(+date) && date.toISOString().slice(0,10)===value ? date : null;
}

export function disabilityRefundWindow({applicationDate,decisionDate,filingDate,scopeConfirmed}={}) {
 if (scopeConfirmed !== true) return {status:'verify-scope'};
 const application = calendarDate(applicationDate);
 const decision = calendarDate(decisionDate);
 const filing = calendarDate(filingDate);
 if (!application || !decision || !filing) return {status:'dates-needed'};
 if (application>decision || decision>filing || application.getUTCFullYear()<1906 || decision.getUTCFullYear()>9998) {
  return {status:'review-chronology'};
 }
 const applicationYear = application.getUTCFullYear();
 const decisionYear = decision.getUTCFullYear();
 const lastCompletedYear = filing.getUTCFullYear()-1;
 const yearEnd = `${decisionYear}-12-31`;
 const thirdMonthEnd = new Date(Date.UTC(decisionYear,decision.getUTCMonth()+4,0)).toISOString().slice(0,10);
 const applicationBasisThrough = thirdMonthEnd>yearEnd ? thirdMonthEnd : yearEnd;
 const timely = filingDate<=applicationBasisThrough;
 const yearsAfterDecision = Math.max(0,lastCompletedYear-decisionYear);
 // A completed year inside the suspension can qualify without using a slot in the six-year count.
 const oldestYear = timely ? applicationYear-6 : yearsAfterDecision>=6
  ? lastCompletedYear-5 : applicationYear-(6-yearsAfterDecision);
 const lastFrozenYear = Math.min(lastCompletedYear,decisionYear);
 return {
  status:timely?'application-basis':'suspended-year-count',
  applicationBasisThrough,
  basisDate:timely?applicationDate:filingDate,
  oldestYear,
  lastCompletedYear,
  frozenYears:oldestYear<=lastFrozenYear&&applicationYear<=lastFrozenYear?[applicationYear,lastFrozenYear]:null
 };
}
