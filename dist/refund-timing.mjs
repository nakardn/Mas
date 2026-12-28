import {calendarAnniversary, parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';

function ninetyDaysAfter(date) {
  return serviceCalendarReference({serviceDate:date,serviceConfirmed:true},{days:90}).calendarReference ?? null;
}

export function refundOffsetNotice({sent, offset} = {}) {
  if (!parseCalendarDate(sent) || !parseCalendarDate(offset)) return {status:'dates-needed'};
  if (sent < '2019-01-01') return {status:'historical-review'};
  if (offset < sent) return {status:'date-order'};
  return serviceCalendarReference({serviceDate:sent,filingDate:offset,serviceConfirmed:true},{days:25});
}

export function refundPaymentReference({
  route, taxYear, filing, assessment, payment, actualRefund = '', confirmed, hold = 'unknown', otherReturnFiling = '',
} = {}) {
  if (!['return','assessment'].includes(route) || !Number.isInteger(taxYear) || taxYear < 1900 || taxYear > 9993) {
    return {status:'choose-route'};
  }
  if (confirmed !== true) return {status:'verify-route'};
  if (!parseCalendarDate(filing) || filing <= taxYear+'-12-31') return {status:'filing-needed'};

  let first, second;
  if (route === 'return') {
    first = ninetyDaysAfter(filing);
    second = (taxYear+1)+'-07-31';
    if (!first) return {status:'filing-needed'};
  } else {
    const claimEnd = (taxYear+6)+'-12-31';
    if (filing > claimEnd) return {status:'filing-window-exceeded', claimEnd};
    if (!parseCalendarDate(assessment) || assessment < filing || !parseCalendarDate(payment) || payment > assessment) {
      return {status:'assessment-dates-needed'};
    }
    first = calendarAnniversary(assessment,1);
    second = calendarAnniversary(payment.slice(0,4)+'-12-31',2);
    if (!first || !second) return {status:'assessment-dates-needed'};
  }
  const date = first > second ? first : second;

  let otherReturnCeiling = null;
  if (route === 'return' && hold === 'other-returns' && otherReturnFiling) {
    if (!parseCalendarDate(otherReturnFiling) || otherReturnFiling <= date) return {status:'other-return-date-needed'};
    otherReturnCeiling = ninetyDaysAfter(otherReturnFiling);
    if (!otherReturnCeiling) return {status:'other-return-date-needed'};
  }
  if (actualRefund && (!parseCalendarDate(actualRefund) || actualRefund < (route === 'return' ? filing : assessment))) {
    return {status:'refund-date-needed'};
  }
  const comparison = actualRefund && hold === 'clear'
    ? actualRefund < date ? 'before' : actualRefund === date ? 'on' : 'after'
    : null;
  return {status:'reference',route,first,second,date,hold,otherReturnCeiling,comparison};
}
