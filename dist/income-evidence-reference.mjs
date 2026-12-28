import {calendarAnniversary, parseCalendarDate} from './service-calendar.mjs';

export const INCOME_EVIDENCE_SOURCES={
 ordinance:'legal/income-tax-ordinance-btl.pdf#page=158',
 temporaryRule:'legal/evidence/followup-procedure-amendment37.pdf#page=5',
 spouseRule:'legal/evidence/followup-worker-immigrant-amendment89.pdf#page=5',
 wealthForm:'https://www.gov.il/he/service/itc1219',
};

function agorot(input) {
 const value=String(input ?? '');
 if (!/^-?\d{1,13}(?:\.\d{1,2})?$/.test(value)) return null;
 const sign=value.startsWith('-')?-1:1;
 const [whole,fraction='']=value.replace(/^-/, '').split('.');
 return sign*Number(whole+fraction.padEnd(2,'0'));
}

export function incomeEvidenceReference({
 branch, confirmed, reported, expenses, growth, taxPaid, startDate, endDate, edition, temporaryConfirmed,
}={}) {
 if (confirmed!==true) return {status:'verify-scope'};
 if (branch!=='spending' && branch!=='wealth') return {status:'select-branch'};
 const reportedAgorot=agorot(reported);
 if (reportedAgorot===null || reportedAgorot<0) return {status:'verify-amounts'};
 if (branch==='spending') {
  const spent=agorot(expenses);
  if (spent===null || spent<0) return {status:'verify-amounts'};
  return {status:'reference',branch,observed:spent/100,reported:reportedAgorot/100,
   benchmark:reportedAgorot/100,gap:(spent-reportedAgorot)/100,exceeds:spent>reportedAgorot};
 }
 if (!['ordinary','temporary'].includes(edition)) return {status:'select-edition'};
 if (edition==='temporary' && temporaryConfirmed!==true) return {status:'verify-temporary'};
 if (!parseCalendarDate(startDate) || !parseCalendarDate(endDate) || endDate<=startDate) return {status:'verify-period'};
 const years=edition==='temporary'?7:5;
 const lastReference=calendarAnniversary(startDate,years);
 if (!lastReference) return {status:'verify-period'};
 if (endDate>lastReference) return {status:'over-period',years,lastReference};
 const change=agorot(growth), tax=agorot(taxPaid);
 if (change===null || tax===null || tax<0) return {status:'verify-amounts'};
 const benchmark=reportedAgorot-tax;
 return {status:'reference',branch,observed:change/100,reported:reportedAgorot/100,taxPaid:tax/100,benchmark:benchmark/100,
  gap:(change-benchmark)/100,exceeds:change>0 && change>benchmark,years,lastReference};
}
