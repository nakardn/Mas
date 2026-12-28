import {parseCalendarDate} from './service-calendar.mjs';
import {refundCpiPublications,refundCpiReleasedOn} from './refund-cpi-publications.mjs';

export const INCOME_FINE_SOURCES={
 enactment:'https://fs.knesset.gov.il/9/law/9_lsr_208783.PDF#page=4',
 ordinance:'legal/income-tax-ordinance-btl.pdf#page=158',
 cbs:'https://www.cbs.gov.il/he/cbsNewBrand/Pages/%D7%9E%D7%93%D7%93%D7%99-%D7%9E%D7%97%D7%99%D7%A8%D7%99%D7%9D-%D7%91%D7%90%D7%9E%D7%A6%D7%A2%D7%95%D7%AA-API.aspx',
};

function positiveDecimal(input,max) {
 const text=String(input ?? '');
 if (!/^\d{1,16}(?:\.\d{1,6})?$/.test(text)) return null;
 const value=Number(text);
 return value>0 && value<=max ? value : null;
}

export function incomeFineIndexation({
 amount, yearEnd, imposed, confirmed, mode,
 openingValue, openingPublication, closingValue, closingPublication, sameDayConfirmed,
}={}) {
 if (confirmed!==true) return {status:'verify-applicability'};
 if (!parseCalendarDate(yearEnd) || !parseCalendarDate(imposed) || imposed<yearEnd) return {status:'verify-dates'};
 const base=positiveDecimal(amount,1e12);
 if (base===null) return {status:'verify-base'};
 let first,last;
 if (mode==='cbs') {
  const releases=refundCpiPublications({start:yearEnd,end:imposed});
  if (!releases) return {status:'outside-coverage'};
  if (refundCpiReleasedOn(yearEnd) || refundCpiReleasedOn(imposed)) return {status:'same-day-review'};
  ({first,last}=releases);
 } else if (mode==='manual') {
  if (!parseCalendarDate(openingPublication) || !parseCalendarDate(closingPublication) ||
      openingPublication>yearEnd || closingPublication>imposed || closingPublication<openingPublication) {
   return {status:'verify-publications'};
  }
  if ((openingPublication===yearEnd || closingPublication===imposed) && sameDayConfirmed!==true) {
   return {status:'same-day-review'};
  }
  const open=positiveDecimal(openingValue,1e6), close=positiveDecimal(closingValue,1e6);
  if (open===null || close===null || (closingPublication===openingPublication && close!==open)) {
   return {status:'verify-indices'};
  }
  first={published:openingPublication,value:open};
  last={published:closingPublication,value:close};
 } else return {status:'select-mode'};
 const change=(last.value-first.value)/first.value;
 return {
  status:change<0 ? 'negative-change' : 'reference', base, first,last,change,
  adjusted:change<0 ? null : base*(last.value/first.value),
 };
}
