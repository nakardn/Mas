export const NEWCOMER_EARNED_CAPS = Object.freeze({
  2026: 600_000,
  2027: 1_000_000,
  2028: 1_000_000,
  2029: 350_000,
  2030: 150_000,
});

const PRELIMINARY_CAPS_2026 = Object.freeze({
  'registered-required': 500_000,
  'not-registered-required': 300_000,
});

export const PRESENCE_YEARS_2026 = Object.freeze([2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]);
export const NEWCOMER_RETENTION_YEARS = Object.freeze([2028, 2029]);

export function newcomerExemptionRetention({cessation, daysInIsrael} = {}) {
  const residence = NEWCOMER_RETENTION_YEARS.map(year => cessation?.[year] ?? 'unknown');
  const days = NEWCOMER_RETENTION_YEARS.map(year => daysInIsrael?.[year] ?? null);
  if (residence.some(value => !['yes', 'no', 'unknown'].includes(value)) ||
      days.some((value, index) => value !== null && (!Number.isInteger(value) || value < 0 || value > (index === 0 ? 366 : 365)))) {
    throw new RangeError('Use established residence answers and valid whole days of presence for 2028 and 2029.');
  }
  // Section 4 and Circular 7/2026 §14 state two separate tests across the same two-year window.
  const ceased = residence.includes('yes') ? true : residence.includes('unknown') ? null : false;
  const under75 = days.some(value => value !== null && value < 75) ? true : days.includes(null) ? null : false;
  const status = ceased === true && under75 === true ? 'excluded'
    : ceased === false || under75 === false ? 'not-triggered' : 'pending';
  return {status};
}

export function newcomerForeignCompanyIncome({
  year, foreignResident, qualifyingWork, otherIsraeliBusiness, substantialOwner, profit,
  residentOwnerShare, optedOut, verified,
} = {}) {
  if (!Number.isInteger(year) || !Object.hasOwn(NEWCOMER_EARNED_CAPS, year)) {
    throw new RangeError('Choose a tax year from 2026 through 2030.');
  }
  if (verified !== true) throw new RangeError('Confirm the entered company facts and profit amounts.');
  for (const answer of [foreignResident, qualifyingWork, otherIsraeliBusiness, substantialOwner]) {
    if (!['yes', 'no', 'unknown'].includes(answer)) throw new RangeError('Choose yes, no or unknown for each company condition.');
  }
  const cents = [profit, residentOwnerShare, optedOut].map(value => {
    if (!Number.isFinite(value) || value < 0 || value > 1e12 || value !== Math.round(value * 100) / 100) {
      throw new RangeError('Enter nonnegative profit amounts in shekels and agorot.');
    }
    return Math.round(value * 100);
  });
  const [total, owner, waived] = cents;
  if (owner + waived > total) {
    throw new RangeError('The resident owners’ share and the separate opted-out amount cannot exceed the profit.');
  }
  const reasons = [];
  if (foreignResident === 'no') reasons.push('This company has not been classified as foreign resident.');
  if (qualifyingWork === 'no') reasons.push('The entered profit is outside the qualifying newcomer’s personal work in Israel.');
  if (otherIsraeliBusiness === 'yes') reasons.push('The company would have had Israeli business income even without the newcomer’s personal work.');
  if (substantialOwner === 'yes') reasons.push('The newcomer is a substantial shareholder in the company.');
  if (reasons.length) return {status: 'outside', potentialExempt: 0, outsideAmount: profit, reasons};
  if ([foreignResident, qualifyingWork, otherIsraeliBusiness, substantialOwner].includes('unknown')) {
    return {status: 'review', potentialExempt: null, outsideAmount: null, reasons};
  }
  return {status: 'calculated', potentialExempt: (total - owner - waived) / 100, outsideAmount: (owner + waived) / 100, reasons};
}

// Circular 7/2026 §9.1. This checks supplied annual presence totals only.
export function newcomerPresence2026({applicant, partner, partnerFrom = 2016}) {
  if (!Number.isInteger(partnerFrom) || partnerFrom < 2016 || partnerFrom > 2026) {
    throw new RangeError('Choose when your partner’s travel history starts.');
  }
  const people = [{name: 'Applicant', days: applicant, from: 2016}];
  if (partner !== undefined) people.push({name: 'Partner', days: partner, from: partnerFrom});
  const issues = [];
  const exceptionsByYear = new Map();
  for (const {name, days, from} of people) {
    const years = PRESENCE_YEARS_2026.filter(year => year >= from);
    for (const year of years) {
      const max = year % 4 === 0 ? 366 : 365;
      if (!Number.isInteger(days?.[year]) || days[year] < 0 || days[year] > max) {
        throw new RangeError(`Enter valid presence days for ${name.toLowerCase()} in ${year}.`);
      }
    }
    const exceptions = years.filter(year => days[year] > 90);
    for (const year of exceptions) exceptionsByYear.set(year, Math.max(days[year], exceptionsByYear.get(year) ?? 0));
    if (exceptions.includes(2016) || exceptions.includes(2025)) {
      issues.push(`${name} exceeded 90 days in the first or last review year.`);
    }
    if (exceptions.length > 3 || exceptions.some(year => days[year] > 182) ||
        exceptions.filter(year => days[year] > 150).length > 2) {
      issues.push(`${name} exceeded the permitted annual exceptions to the 90-day rule.`);
    }
    for (const year of years.slice(2)) {
      const total = days[year - 2] + days[year - 1] + days[year];
      if (total >= 425) issues.push(`${name} reached ${total} days across ${year - 2}–${year}. The limit is 424.`);
    }
  }
  const sharedExceptions = [...exceptionsByYear.values()];
  const combinedNeedsReview = people.length === 2 && (sharedExceptions.length > 3 ||
    sharedExceptions.filter(days => days > 150).length > 2);
  if (issues.length) return {status: 'outside', issues};
  if (combinedNeedsReview) return {status: 'review', issues: [
    'The two histories exceed the exception limits when their exception years are counted together. Check the official simulator’s treatment.',
  ]};
  return {status: 'within', issues};
}

export function newcomerEarnedIncome({
  year, residenceDate, residentDays, ordinary, related, verified, filingRegistration = '', retention,
}) {
  if (!Object.hasOwn(NEWCOMER_EARNED_CAPS, year) || !Number.isInteger(year)) {
    throw new RangeError('Choose a tax year from 2026 through 2030.');
  }
  const date = new Date(residenceDate + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== residenceDate ||
      residenceDate < '2025-11-05' || residenceDate > '2027-02-10' || date.getUTCFullYear() > year) {
    throw new RangeError('Use an established residence date inside the published window and on or before the end of the tax year.');
  }
  const total = ordinary + related;
  if (verified !== true || !Number.isFinite(total) || ![ordinary, related].every(value => Number.isFinite(value) && value >= 0)) {
    throw new RangeError('Confirm the scope and enter nonnegative qualifying income in each field.');
  }

  let fraction = 1;
  if (year === 2026) {
    const latestPossibleDays = Math.min(365, (Date.UTC(2027, 0, 1) - date.getTime()) / 86_400_000);
    if (!Number.isInteger(residentDays) || residentDays < 1 || residentDays > latestPossibleDays) {
      throw new RangeError('Enter a confirmed 2026 residence-day count supported by the residence date.');
    }
    fraction = residentDays / 365;
  }

  const combinedCap = NEWCOMER_EARNED_CAPS[year] * fraction;
  const relatedCap = year === 2030 ? combinedCap : 140_000 * fraction;
  const qualifiedBelowLimits = ordinary + Math.min(related, relatedCap);
  const exempt = Math.min(qualifiedBelowLimits, combinedCap);
  let preliminary = null;
  if (filingRegistration !== '') {
    if (year !== 2026 || !Object.hasOwn(PRELIMINARY_CAPS_2026, filingRegistration)) {
      throw new RangeError('Use a confirmed filing registration for the 2026 preliminary calculation.');
    }
    const cap = PRELIMINARY_CAPS_2026[filingRegistration] * fraction;
    const incomeWithinCap = Math.min(ordinary, cap);
    preliminary = {cap, incomeWithinCap, remainingAnnuallyExempt: exempt - incomeWithinCap};
  }
  const result = {combinedCap, relatedCap, exempt, remaining: total - exempt, preliminary};
  if (retention === undefined) return result;
  const {status} = newcomerExemptionRetention(retention);
  if (status === 'excluded') {
    return {...result, exempt: 0, remaining: total, preliminary: null, retentionStatus: status};
  }
  return {...result, retentionStatus: status};
}
