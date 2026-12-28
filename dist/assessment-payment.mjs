import {parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';
import {REFUND_ANNUAL_RATE, indexedInterestAmounts, refundCpiChange} from './refund-interest.mjs';
import {hasPaymentRestCalendar, paymentRestDay} from './holiday-reporting.mjs';

const DAY_MS = 86_400_000;

export const PAYMENT_DOCUMENTS = {
  assessment: {section: '183', label: 'Initial assessment notice under §149', challenge: '§150 objection'},
  agreement: {section: '184', label: 'Corrected assessment after a §152(a) agreement'},
  order: {section: '184', label: 'Assessment order under §152(b)', challenge: '§153 District Court appeal'},
  district: {section: '185', label: 'District Court decision under §156'},
  supreme: {section: '185', label: 'Supreme Court decision under §157'},
};

function paymentAmount(value) {
  if (typeof value !== 'string' || !/^\d{1,9}(?:\.\d{1,2})?$/.test(value.trim())) return null;
  const [shekels, agorot = ''] = value.trim().split('.');
  return Number(shekels) * 100 + Number(agorot.padEnd(2, '0'));
}

function paymentCalendarReference(input, {restDaysConfirmed, ...options}) {
  const baseline = serviceCalendarReference(input, options);
  if (baseline.status !== 'reference' || restDaysConfirmed !== true) return baseline;
  if (!hasPaymentRestCalendar(baseline.calendarReference)) return {...baseline, restCalendarUnavailable: true};
  return serviceCalendarReference(input, {...options, skipLastDay: paymentRestDay});
}

export function returnPaymentReference({
  taxpayer, recordsConfirmed, totalIncome, employmentPensionIncome,
  returnTax, priorPayments, filingDate = '', filingDeadline = '',
} = {}) {
  if (recordsConfirmed !== true || !['entity', 'individual'].includes(taxpayer)) return {status: 'verify-records'};
  const tax = paymentAmount(returnTax);
  const paid = paymentAmount(priorPayments);
  if (tax === null || paid === null) return {status: 'review-balance'};
  const balance = tax - paid;
  const individual = taxpayer === 'individual';
  const income = individual ? paymentAmount(totalIncome) : null;
  const qualifying = individual ? paymentAmount(employmentPensionIncome) : null;
  if (individual && (income === null || qualifying === null || qualifying > income || (income === 0 && balance > 0))) {
    return {status: 'review-income'};
  }
  const excluded = individual && income > 0 && qualifying * 4 >= income * 3;
  const branch = excluded ? 'individual-exception' : individual ? 'individual-order' : 'entity';
  if (balance <= 0 || excluded) return {status: 'reference', branch, balance};
  if ([filingDate, filingDeadline].some(date => date !== '' && !parseCalendarDate(date))) return {status: 'review-dates'};
  const guideDate = filingDeadline && (filingDate && filingDate < filingDeadline ? filingDate : filingDeadline);
  return {status: 'reference', branch, balance, filingDate, guideDate};
}

export function assessmentPaymentReference({
  documentType, recordsConfirmed, serviceDate, adjustedDate, adjustmentConfirmed, restDaysConfirmed,
  balance, undisputed, challengeStatus, assessedPrincipal, paidPrincipal,
} = {}) {
  const document = Object.hasOwn(PAYMENT_DOCUMENTS, documentType) && PAYMENT_DOCUMENTS[documentType];
  if (!document || recordsConfirmed !== true) return {status: 'verify-records'};
  if (document.challenge && !['filed', 'not-filed'].includes(challengeStatus)) {
    return {status: 'verify-challenge'};
  }
  const isJudgment = document.section === '185';
  let principal;
  let disputed = 0;
  if (isJudgment) {
    const assessed = paymentAmount(assessedPrincipal);
    const paid = paymentAmount(paidPrincipal);
    if (assessed === null || paid === null) return {status: 'review-amounts'};
    principal = assessed - paid;
  } else {
    const outstanding = paymentAmount(balance);
    if (outstanding === null) return {status: 'review-amounts'};
    principal = outstanding;
    if (document.challenge && challengeStatus === 'filed') {
      principal = paymentAmount(undisputed);
      if (principal === null || principal > outstanding) return {status: 'review-amounts'};
      disputed = outstanding - principal;
    }
  }
  const timing = paymentCalendarReference(
    {serviceDate, adjustedDate, adjustmentConfirmed, serviceConfirmed: true},
    {days: 15, allowEarlierAdjustment: true, restDaysConfirmed: principal > 0 && restDaysConfirmed},
  );
  if (timing.status !== 'reference') return timing;
  return {
    status: 'reference', section: document.section, principal, disputed,
    timing: principal > 0 ? timing : null,
  };
}

export function chargeNoticePaymentReference({
  dispatchDate, dispatchConfirmed, paymentDate, adjustedDate, adjustmentConfirmed, restDaysConfirmed,
} = {}) {
  return paymentCalendarReference({
    serviceDate: dispatchDate, serviceConfirmed: dispatchConfirmed,
    filingDate: paymentDate, adjustedDate, adjustmentConfirmed,
  }, {days: 30, allowFilingBeforeTrigger: true, allowEarlierAdjustment: true, restDaysConfirmed});
}

export function judgmentRefundReference({
  recordsConfirmed, assessedPrincipal, paidPrincipal, paymentDate, judgmentDate, judgmentDueDate = '', refundDate,
} = {}) {
  if (recordsConfirmed !== true) return {status: 'verify-records'};
  const assessed = paymentAmount(assessedPrincipal);
  const paid = paymentAmount(paidPrincipal);
  if (assessed === null || paid === null) return {status: 'review-amounts'};
  const principal = paid - assessed;
  if (principal <= 0) return {status: 'no-overpayment'};
  const dates = [paymentDate, judgmentDate, refundDate];
  if (judgmentDueDate) dates.push(judgmentDueDate);
  if (!dates.every(parseCalendarDate) || paymentDate > judgmentDate || refundDate < judgmentDate) {
    return {status: 'review-dates'};
  }
  const dueDate = judgmentDueDate > judgmentDate ? judgmentDueDate : judgmentDate;
  if (dueDate < '2018-01-01') return {status: 'review-earlier-guidance'};
  const delayed = refundDate > dueDate;
  const period = (from, to) => ({from, to, days: (parseCalendarDate(to) - parseCalendarDate(from)) / DAY_MS});
  return {
    status: 'reference', principal, dueDate,
    ordinancePeriod: period(paymentDate, delayed ? dueDate : refundDate),
    judgmentInterestPeriod: delayed ? period(dueDate, refundDate) : null,
    includes2025Regime: delayed && refundDate > '2025-01-01',
  };
}

const reportingRefundSections={
 'director-cancelled':'§195ד(d)',
 'petition-accepted':'§195ט(b)',
 'indictment-annual':'§195ח(b)',
 'indictment-withholding':'§195ח(b)',
};

export function reportingPenaltyRefundReference({
 outcome, confirmed, paid, paymentAmount: paidAmount, paymentDate='', refundDate='', creditedAmount='',
}={}){
 if(confirmed!==true)return {status:'verify-records'};
 if(!Object.hasOwn(reportingRefundSections,outcome))return {status:'check-outcome'};
 const section=reportingRefundSections[outcome];
 if(paid==='no')return {status:'unpaid',section};
 if(paid!=='yes')return {status:'check-payment'};
 const principal=paymentAmount(paidAmount);
 const credited=creditedAmount===''?null:paymentAmount(creditedAmount);
 if(!principal||(creditedAmount!==''&&credited===null))return {status:'review-amounts'};
 const start=parseCalendarDate(paymentDate), end=parseCalendarDate(refundDate);
 if(!start||(refundDate&&(!end||end<start))||(credited!==null&&!end))return {status:'review-dates'};
 return {status:'reference',section,principal:principal/100,from:paymentDate,to:refundDate||null,
  days:end?(end-start)/DAY_MS:null,credit:credited===null?null:credited/100,
  difference:credited===null?null:(credited-principal)/100};
}

export function institutionPenaltyAppealReference({
 confirmed, delivered='', filed='', stay='none', decision='', refundOrdered=false,
 fundingDate='', paidAmount, orderedAmount, refunded='',
}={}){
 if(confirmed!==true)return {status:'verify-records'};
 const appeal=serviceCalendarReference({serviceDate:delivered,serviceConfirmed:true,filingDate:filed},{days:30});
 if(appeal.status!=='reference'||appeal.comparison==='check-filing-date')return {status:'check-filing-dates'};
 if(!['none','director','court'].includes(stay)||((stay!=='none'||decision||refundOrdered)&&!filed))return {status:'check-appeal'};
 if(decision&&(!parseCalendarDate(decision)||decision<filed))return {status:'check-decision'};
 const result={status:'reference',day30:appeal.calendarReference,comparison:appeal.comparison,stay,
  revisedAmountDate:stay!=='none'?(decision||null):null,refund:null};
 if(!refundOrdered)return result;
 const paid=paymentAmount(paidAmount), ordered=paymentAmount(orderedAmount);
 if(!(ordered>0&&paid>=ordered))return {status:'check-refund-amounts'};
 const start=parseCalendarDate(fundingDate),end=parseCalendarDate(refunded);
 if(!decision||!start||fundingDate>decision||(refunded&&(!end||refunded<decision)))return {status:'check-refund-dates'};
 return {...result,refund:{principal:ordered/100,from:fundingDate,to:refunded||null,days:end?(end-start)/DAY_MS:null}};
}

export function institutionPenaltyLatePayment({
 confirmed, dueDate='', throughDate='', recordType, principal, startIndex='', endIndex='', indicesConfirmed,
}={}){
 if(confirmed!==true)return {status:'verify-records'};
 const due=parseCalendarDate(dueDate), through=parseCalendarDate(throughDate);
 if(!due||!through||!['paid','snapshot'].includes(recordType))return {status:'check-dates'};
 const cents=paymentAmount(principal);
 if(!(cents>0))return {status:'check-principal'};
 const days=Math.max(0,(through-due)/DAY_MS);
 const period={dueDate,throughDate,recordType,days,principal:cents/100};
 if(days===0)return {status:'no-delay',...period};
 if(indicesConfirmed!==true)return {status:'period',...period};
 const change=refundCpiChange(startIndex,endIndex);
 if(!Number.isFinite(change))return {status:'check-indices',...period};
 if(change<0)return {status:'review-deflation',...period};
 return {status:'illustration',...period,annualRate:REFUND_ANNUAL_RATE,
  amounts:indexedInterestAmounts(cents/100,change,REFUND_ANNUAL_RATE,days/365)};
}

export function institutionOverlapReference({
 confirmed, route, sameAct, otherLaw, criminalStage, newFacts, paidBeforeIndictment,
 paymentDate='', indictmentDate='', refundDate='', principal,
}={}){
 if(confirmed!==true)return {status:'confirm'};
 if(!['penalties','criminal'].includes(route))return {status:'check-route'};
 if(sameAct==='no')return {status:'different-act'};
 if(sameAct!=='yes')return {status:'check-act'};
 if(route==='penalties')return {status:otherLaw==='yes'?'single-penalty':'check-penalty-laws'};
 if(criminalStage==='intention')return {status:'intention-notice'};
 if(criminalStage!=='filed-after-notice'&&criminalStage!=='filed-other')return {status:'check-stage'};
 if(criminalStage==='filed-other'||newFacts!=='yes'||paidBeforeIndictment!=='yes')return {status:'filed',refund:null};
 const paid=paymentAmount(principal);
 if(!(paid>0))return {status:'filed',refund:null,problem:'principal'};
 const paidDay=parseCalendarDate(paymentDate), filedDay=parseCalendarDate(indictmentDate), refundedDay=parseCalendarDate(refundDate);
 if(!paidDay||!filedDay||paymentDate>indictmentDate||(refundDate&&(!refundedDay||refundDate<indictmentDate))){
  return {status:'filed',refund:null,problem:'dates'};
 }
 return {status:'filed',refund:{principal:paid/100,from:paymentDate,to:refundDate||null,
  days:refundedDay?(refundedDay-paidDay)/DAY_MS:null}};
}

export function assessmentInterestTimeline({
  taxPeriodEnd, paymentDate, appealStart = '', appealEnd = '',
  extensionStart = '', extensionEnd = '', periodsConfirmed,
} = {}) {
  if (periodsConfirmed !== true) return {status: 'verify-periods'};
  if (!parseCalendarDate(taxPeriodEnd) || !parseCalendarDate(paymentDate) || paymentDate < taxPeriodEnd) {
    return {status: 'review-tax-period'};
  }

  const special = [
    {section: '185(2)', from: appealStart, to: appealEnd},
    {section: '186', from: extensionStart, to: extensionEnd},
  ].filter(period => period.from !== '' || period.to !== '');
  for (const {from, to, section} of special) {
    if (!parseCalendarDate(from) || !parseCalendarDate(to) || from >= to
      || from < taxPeriodEnd || to > paymentDate) {
      return {status: 'review-special-period', section};
    }
  }
  special.sort((first, second) => first.from.localeCompare(second.from));
  if (special.length === 2 && special[0].to > special[1].from) return {status: 'overlapping-special-periods'};

  const timeline = [];
  let cursor = taxPeriodEnd;
  for (const period of special) {
    if (cursor < period.from) timeline.push({section: '187(a)', from: cursor, to: period.from});
    timeline.push(period);
    cursor = period.to;
  }
  if (cursor < paymentDate) timeline.push({section: '187(a)', from: cursor, to: paymentDate});
  return {
    status: 'timeline',
    periods: timeline.map(period => ({
      ...period, days: (+parseCalendarDate(period.to) - +parseCalendarDate(period.from)) / DAY_MS,
    })),
    totalDays: (+parseCalendarDate(paymentDate) - +parseCalendarDate(taxPeriodEnd)) / DAY_MS,
  };
}

export function excessExpenseInterestReference({
  taxYear, paymentDate, principal, startIndex, endIndex, scopeConfirmed,
} = {}) {
  if (scopeConfirmed !== true) return {status: 'verify-excess-expense'};
  if (!/^\d{4}$/.test(taxYear) || Number(taxYear) < 1999 || !parseCalendarDate(paymentDate)
    || paymentDate.slice(0, 4) < taxYear) return {status: 'review-excess-dates'};
  const original = paymentAmount(principal);
  if (original === null || original <= 0) return {status: 'review-excess-principal'};
  const yearEnd = taxYear + '-12-31';
  const days = Math.max(0, (+parseCalendarDate(paymentDate) - +parseCalendarDate(yearEnd)) / DAY_MS);
  const period = {yearEnd, paymentDate, days};
  if (days === 0) return {status: 'no-excess-accrual', ...period};
  const change = refundCpiChange(startIndex, endIndex);
  if (!Number.isFinite(change)) return {status: 'review-excess-cpi', ...period};
  if (change < 0) return {status: 'review-excess-deflation', ...period};
  return {
    status: 'illustration', ...period, annualRate: REFUND_ANNUAL_RATE,
    amounts: indexedInterestAmounts(original / 100, change, REFUND_ANNUAL_RATE, days / 365),
  };
}

function midpointDates(start, end) {
  const halfDays = (+end - +start) / (2 * DAY_MS);
  return [...new Set([Math.floor(halfDays), Math.ceil(halfDays)])]
    .map(days => new Date(+start + days * DAY_MS).toISOString().slice(0, 10));
}

export function unreportedBusinessAdvanceReference({
  event, periodKind, eventDate, periodStart, periodEnd, principal,
  midpoint = '', startIndex = '', endIndex = '', scopeConfirmed, indicesConfirmed,
} = {}) {
  if (scopeConfirmed !== true || !['start', 'change'].includes(event)) return {status:'verify-scope'};
  const start = parseCalendarDate(eventDate);
  const end = parseCalendarDate(periodEnd);
  if (!start || !end || eventDate > periodEnd || !['2025','2026'].includes(periodEnd.slice(0,4))) {
    return {status:'review-period'};
  }
  if (periodKind === 'calendar') {
    if (periodEnd !== eventDate.slice(0,4) + '-12-31') return {status:'review-period'};
  } else if (periodKind !== 'special' || !parseCalendarDate(periodStart) || periodStart > eventDate) {
    return {status:'review-period'};
  }
  const cents = paymentAmount(principal);
  if (cents === null || cents <= 0) return {status:'review-principal'};

  const candidates = midpointDates(start, end);
  const confirmedMidpoint = candidates.length === 1 && !midpoint ? candidates[0] : midpoint;
  const reference = {
    status:'reference', event, eventDate, periodEnd, principal:cents / 100,
    midpointCandidates:candidates, debtTreatmentDate:periodEnd,
  };
  if (!confirmedMidpoint) return {...reference, amountStatus:'choose-midpoint'};
  if (!candidates.includes(confirmedMidpoint)) return {...reference, amountStatus:'review-midpoint'};

  const days = (+end - +parseCalendarDate(confirmedMidpoint)) / DAY_MS;
  const result = {...reference, midpoint:confirmedMidpoint, days};
  if (days === 0) return {...result, amountStatus:'zero-period', charge:0};
  if (indicesConfirmed !== true) return {...result, amountStatus:'verify-indices'};
  const cpi = refundCpiChange(startIndex, endIndex);
  if (!Number.isFinite(cpi)) return {...result, amountStatus:'review-indices'};
  if (cpi < 0) return {...result, amountStatus:'review-deflation'};
  const {indexation, interest} = indexedInterestAmounts(result.principal, cpi, REFUND_ANNUAL_RATE, days / 365);
  return {...result, amountStatus:'illustration', indexation, interest, charge:indexation + interest};
}

export function lateAdvanceCalendar({
  mode, dueDate, holidayDueDate, periodStart, periodEnd, taxYearEnd, paymentDate, penaltyPaymentDate = '', scopeConfirmed,
} = {}) {
  if (scopeConfirmed !== true || !['dated', 'holiday', 'aggregate'].includes(mode)) return {status: 'verify-scope'};
  if (!parseCalendarDate(taxYearEnd) || !parseCalendarDate(paymentDate)) return {status: 'review-dates'};
  let dueDates = [dueDate];
  if (mode === 'aggregate') {
    const start = parseCalendarDate(periodStart);
    const end = parseCalendarDate(periodEnd);
    if (!start || !end || start > end || periodEnd > taxYearEnd) return {status: 'review-period'};
    dueDates = midpointDates(start, end);
  }
  if (dueDates.some(date => !parseCalendarDate(date) || date > taxYearEnd)) return {status: 'review-dates'};
  if (mode === 'holiday' && (!parseCalendarDate(holidayDueDate) || holidayDueDate <= dueDate)) {
    return {status: 'review-holiday-date'};
  }
  const paidWithinHolidayDeferral = mode === 'holiday' && paymentDate <= holidayDueDate;
  const cutoff = paymentDate < taxYearEnd ? paymentDate : taxYearEnd;
  if (penaltyPaymentDate && (!parseCalendarDate(penaltyPaymentDate) || penaltyPaymentDate < cutoff)) {
    return {status: 'review-penalty-payment'};
  }
  return {
    status: 'calendar', mode,
    ...(mode === 'holiday' ? {holidayDueDate, paidWithinHolidayDeferral} : {}),
    comparisons: dueDates.map(date => {
      const lateDays = Math.max(0, (+parseCalendarDate(paymentDate) - +parseCalendarDate(date)) / DAY_MS);
      const initial = lateDays > 7 && !paidWithinHolidayDeferral ? {
        from: date, to: cutoff, days: (+parseCalendarDate(cutoff) - +parseCalendarDate(date)) / DAY_MS,
      } : null;
      const continuation = initial?.days > 0 && penaltyPaymentDate ? {
        from: cutoff, to: penaltyPaymentDate,
        days: (+parseCalendarDate(penaltyPaymentDate) - +parseCalendarDate(cutoff)) / DAY_MS,
      } : null;
      return {dueDate: date, lateDays, initial, continuation};
    }),
  };
}
