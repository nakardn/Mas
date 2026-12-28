const DAY_MS = 86_400_000;

export function parseCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value ? date : null;
}

export function ordinaryTaxYearForDate(value) {
  const date = parseCalendarDate(value);
  if (!date) return null;
  const year = date.getUTCFullYear();
  return year < 1987 && date.getUTCMonth() < 3 ? year - 1 : year;
}

export function ordinaryTaxYearPeriod(value) {
  if (typeof value !== 'string' || value < '1961-04-01') return null;
  const year = ordinaryTaxYearForDate(value);
  if (year === null) return null;
  const start = year < 1987 ? `${year}-04-01` : `${year}-01-01`;
  const end = year < 1986 ? `${year + 1}-03-31` : `${year}-12-31`;
  return {year, start, end};
}

export function calendarAnniversary(value, years) {
  return Number.isInteger(years) ? calendarMonthsAfter(value, years * 12) : null;
}

export function calendarMonthsAfter(value, months) {
  const original = parseCalendarDate(value);
  if (!original || !Number.isInteger(months)) return null;
  const monthIndex = original.getUTCFullYear()*12 + original.getUTCMonth() + months;
  const year = Math.floor(monthIndex/12);
  if (year < 1900 || year > 9999) return null;
  const month = monthIndex - year*12;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(original.getUTCDate(), lastDay))).toISOString().slice(0, 10);
}

export function serviceCalendarReference(
  {serviceDate, filingDate = '', adjustedDate = '', serviceConfirmed, adjustmentConfirmed} = {},
  {days, allowEarlierAdjustment = false, allowFilingBeforeTrigger = false, excludeDay, skipLastDay},
) {
  if (serviceConfirmed !== true) return {status: 'verify-service'};
  const service = parseCalendarDate(serviceDate);
  if (!service) return {status: 'service-date-needed'};
  const baseDate = new Date(+service + days * DAY_MS).toISOString();
  if (baseDate[0] === '+') return {status: 'service-date-needed'};
  const calendarReference = baseDate.slice(0, 10);
  let countedReference = calendarReference;
  let daysExcluded = 0;
  if (excludeDay) {
    let counted = 0;
    let current = +service;
    while (counted < days) {
      current += DAY_MS;
      const date = new Date(current);
      if (date.getUTCFullYear() > 9999) return {status: 'service-date-needed'};
      if (excludeDay(date)) daysExcluded++;
      else counted++;
    }
    countedReference = new Date(current).toISOString().slice(0, 10);
  }
  let lastDayReference = countedReference;
  const skippedLastDays = [];
  if (skipLastDay) {
    let current = parseCalendarDate(countedReference);
    for (let reason = skipLastDay(current); reason; reason = skipLastDay(current)) {
      skippedLastDays.push({date: current.toISOString().slice(0, 10), reason});
      current = new Date(+current + DAY_MS);
      if (current.getUTCFullYear() > 9999) return {status: 'service-date-needed'};
    }
    lastDayReference = current.toISOString().slice(0, 10);
  }
  const earliestAdjustment = allowEarlierAdjustment ? serviceDate : calendarReference;
  let adjustment = 'none';
  if (adjustedDate) {
    if (!parseCalendarDate(adjustedDate) || adjustedDate < earliestAdjustment) adjustment = 'review-date';
    else adjustment = adjustmentConfirmed === true ? 'confirmed' : 'unverified';
  }
  const reference = adjustment === 'confirmed' ? adjustedDate : lastDayReference;
  let comparison = null;
  if (filingDate) {
    if (!parseCalendarDate(filingDate) || (!allowFilingBeforeTrigger && filingDate < serviceDate)) comparison = 'check-filing-date';
    else if (filingDate < reference) comparison = 'before';
    else comparison = filingDate === reference ? 'on' : 'after';
  }
  return {
    status: 'reference', calendarReference, reference, adjustment, comparison,
    ...(excludeDay ? {countedReference, daysExcluded} : {}),
    ...(skipLastDay ? {lastDayReference, skippedLastDays} : {}),
  };
}
