import {parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';

const hebrewCalendar = new Intl.DateTimeFormat('en-IL-u-ca-hebrew-nu-latn', {
  timeZone: 'UTC', month: 'long', day: 'numeric',
});

function hebrewMonthAndDay(date) {
  const parts = hebrewCalendar.formatToParts(date);
  return {
    month: parts.find(part => part.type === 'month')?.value,
    day: Number(parts.find(part => part.type === 'day')?.value),
  };
}

function regularCourtRecess(date, hebrew = hebrewMonthAndDay(date)) {
  const monthDay = date.toISOString().slice(5, 10);
  if (monthDay >= '07-21' && monthDay <= '09-05') return 'Summer court recess';
  const {month, day} = hebrew;
  if (month === 'Nisan' && day >= 14 && day <= 21) return 'Passover court recess';
  if (month === 'Tishri' && day >= 14 && day <= 22) return 'Sukkot court recess';
  return '';
}

function courtFinalDay(date) {
  const hebrew = hebrewMonthAndDay(date);
  const recess = regularCourtRecess(date, hebrew);
  if (recess) return recess;
  const {month, day} = hebrew;
  const weekday = date.getUTCDay();
  if (month === 'Tishri' && (day === 1 || day === 2)) return 'Rosh Hashanah';
  if (month === 'Tishri' && day === 10) return 'Yom Kippur';
  if (month === 'Sivan' && day === 6) return 'Shavuot';
  if (month === 'Iyar' && day >= 3 && day <= 6) {
    const nominalWeekday = (weekday + 5 - day + 7) % 7;
    const observedDay = {1: 6, 5: 4, 6: 3}[nominalWeekday] ?? 5;
    if (day === observedDay) return 'Independence Day';
  }
  if (weekday === 5) return 'Friday final-day rule';
  if (weekday === 6) return 'Saturday rest day';
  return '';
}

const courtRecessCalendarSupported =
  hebrewCalendar.resolvedOptions().calendar === 'hebrew' &&
  regularCourtRecess(new Date('2026-04-01')) &&
  regularCourtRecess(new Date('2026-10-03')) &&
  courtFinalDay(new Date('2026-04-22')) === 'Independence Day' &&
  courtFinalDay(new Date('2026-05-22')) === 'Shavuot';

export const APPEAL_STAGES = [
  {rule: '2', actor: 'Appellant', action: 'File the written notice of appeal', from: 'Service of the appealable assessment on the appellant', days: 30},
  {rule: '5(a)', actor: 'Respondent', action: 'File written reasons for the assessment', from: 'Service of the notice of appeal on the respondent', days: 30},
  {rule: '5(c)', actor: 'Appellant', action: 'File written grounds of appeal', from: 'Service of the assessment reasons on the appellant', days: 30},
];

export const RESPONDENT_APPEAL_RULE = '137(b)';
export const SUPREME_APPEAL_STAGES = [
  {rule: '137(a)', action: 'Appeal a final tax judgment',
    from: 'Service of the final District Court tax judgment on the appellant', days: 60},
  {rule: RESPONDENT_APPEAL_RULE, action: 'File a separate appeal as the respondent',
    from: 'Latest applicable service of the appeal, security deposit notice or security waiver decision', days: 60},
  {rule: '137(c)', action: 'Appeal after a request to cancel a decision given in one party’s absence',
    from: 'Service of the decision on the cancellation request under regulation 131', days: 60},
];
export const APPEAL_CALENDAR_STAGES = [...APPEAL_STAGES, ...SUPREME_APPEAL_STAGES];

export function appealFilingReference({
  rule, supremeRouteConfirmed, recessConfirmed, finalDaysConfirmed, securityNoticeDate = '', securityWaiverDate = '', ...dates
} = {}) {
  const stage = APPEAL_CALENDAR_STAGES.find(stage => stage.rule === rule);
  if (!stage) return {status: 'select-stage'};
  const supreme = SUPREME_APPEAL_STAGES.includes(stage);
  if (supreme && supremeRouteConfirmed !== true) {
    return {status: 'verify-supreme-route'};
  }
  const options = {days: stage.days, allowEarlierAdjustment: true};
  const checkFinalDays = finalDaysConfirmed === true;
  const excludeRecess = supreme && recessConfirmed === true;
  if (!excludeRecess && !checkFinalDays && rule !== RESPONDENT_APPEAL_RULE) return serviceCalendarReference(dates, options);
  if (dates.serviceConfirmed !== true) return {status: 'verify-service'};
  if (!parseCalendarDate(dates.serviceDate)) return {status: 'service-date-needed'};
  let serviceDate = dates.serviceDate;
  const respondent = rule === RESPONDENT_APPEAL_RULE;
  if (respondent) {
    const securityDates = [securityNoticeDate, securityWaiverDate].filter(date => date !== '');
    if (securityDates.some(date => !parseCalendarDate(date))) return {status: 'review-security-dates'};
    serviceDate = [serviceDate, ...securityDates].sort().at(-1);
  }
  if ((excludeRecess || checkFinalDays) && (!courtRecessCalendarSupported || serviceDate < '2021-01-01')) {
    return {status: 'court-calendar-unavailable'};
  }
  if (excludeRecess) options.excludeDay = regularCourtRecess;
  if (checkFinalDays) options.skipLastDay = courtFinalDay;
  const result = serviceCalendarReference({...dates, serviceDate}, {...options, allowFilingBeforeTrigger: respondent});
  return respondent && result.status === 'reference' ? {...result, latestServiceDate: serviceDate} : result;
}

export const APPEAL_FEE_2026 = 1067;

export function compareAppealFee({filingYear, category, registryAmount}) {
  if (filingYear !== '2026' || category !== 'confirmed-item-17') return null;
  if (typeof registryAmount !== 'string' || !/^\d{1,9}(?:\.\d{1,2})?$/.test(registryAmount.trim())) return null;
  const agorot = Math.round(Number(registryAmount) * 100);
  return {reference: APPEAL_FEE_2026, difference: (agorot - APPEAL_FEE_2026 * 100) / 100};
}
