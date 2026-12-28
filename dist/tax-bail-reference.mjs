import {parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';

export const TAX_BAIL_SOURCES={
 ordinance:'legal/income-tax-ordinance-btl.pdf#page=159',
 amendment85:'legal/evidence/followup-procedure-tax-bail-amendment85.pdf',
 procedure:'legal/evidence/followup-procedure-tax-bail-arrests1997.pdf#page=8',
 azriel:'https://www.toledano.co.il/wp-content/uploads/2022/11/%D7%9E%D7%93%D7%99%D7%A0%D7%AA-%D7%99%D7%A9%D7%A8%D7%90%D7%9C-%D7%A0.-%D7%99%D7%95%D7%A1%D7%A3-%D7%90%D7%96%D7%A8%D7%99%D7%90%D7%9C.pdf#page=6',
};

export function taxBailReference({
 releaseDate, indictmentState='unknown', recordDate='', orderDate='', confirmed, orderConfirmed,
}={}) {
 if (confirmed!==true) return {status:'verify-release'};
 if (!['unknown','filed','not-filed'].includes(indictmentState)) return {status:'select-record'};
 if (!parseCalendarDate(releaseDate)) return {status:'verify-release-date'};
 const compareDate=indictmentState==='unknown'?'':recordDate;
 if (indictmentState!=='unknown' && (!parseCalendarDate(compareDate) || compareDate<releaseDate)) {
  return {status:'verify-indictment-record'};
 }
 if (orderDate && (!parseCalendarDate(orderDate) || orderDate<releaseDate)) return {status:'verify-order-date'};
 const ordinary=serviceCalendarReference({
  serviceDate:releaseDate,serviceConfirmed:true,filingDate:compareDate,
  adjustedDate:orderDate,adjustmentConfirmed:orderConfirmed,
 },{days:180,allowEarlierAdjustment:true});
 if (ordinary.status!=='reference') return {status:'verify-release-date'};
 const ordered=ordinary.adjustment==='confirmed'?ordinary.reference:null;
 return {
  status:'reference', state:indictmentState, ordinary:ordinary.calendarReference,
  ordinaryComparison:!compareDate?null:compareDate<ordinary.calendarReference?'before':compareDate===ordinary.calendarReference?'on':'after',
  ordered, orderComparison:ordered?ordinary.comparison:null, orderPending:ordinary.adjustment==='unverified',
 };
}
