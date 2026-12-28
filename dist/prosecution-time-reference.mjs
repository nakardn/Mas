import {calendarAnniversary,parseCalendarDate} from './service-calendar.mjs';

export const PROSECUTION_TIME_SOURCES={
 ordinance:'legal/income-tax-ordinance-btl.pdf#page=159',
 caprice:'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/decision35910-07-20/he/35910-07-20.pdf#page=6',
 procedure:'legal/evidence/followup-procedure-criminal-procedure-amendment87.pdf#page=2',
 guidance:'https://www.gov.il/BlobFolder/generalpage/adm-dep-stock-3/he/4.1202_time_procedure.pdf',
};

function compare(date,reference) {
 if (!date) return null;
 if (date===reference) return 'on';
 return date<reference?'before':'after';
}

export function prosecutionTimeReference({
 branch, taxYearEnd, filed='', verifiedDate='', adjustmentConfirmed, confirmed,
}={}) {
 if (confirmed!==true) return {status:'verify-offence'};
 if (branch!=='ordinary' && branch!=='220') return {status:'select-branch'};
 const years=branch==='220'?10:6;
 const ordinary=calendarAnniversary(taxYearEnd,years);
 if (!ordinary) return {status:'verify-year-end'};
 if (filed && !parseCalendarDate(filed)) return {status:'verify-filing'};
 if (verifiedDate && !parseCalendarDate(verifiedDate)) return {status:'verify-adjusted-date'};
 const adjusted=adjustmentConfirmed===true && verifiedDate ? verifiedDate : null;
 return {
  status:'reference', years, ordinary, ordinaryComparison:compare(filed,ordinary),
  adjusted, adjustedComparison:adjusted?compare(filed,adjusted):null,
  adjustmentPending:Boolean(verifiedDate && !adjusted),
 };
}
