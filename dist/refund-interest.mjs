export const REFUND_ANNUAL_RATE = 0.04;

function calendarDate(value) {
 if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
 const date = new Date(value+'T00:00:00Z');
 return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value;
}

export function refundAccrualPeriod({periodEnd, payment, refund, route = 'ordinary'}) {
 if (route === 'capital-advance') {
  if (![payment,refund].every(calendarDate) || refund < payment) return null;
  return {start:payment,end:refund,basis:'capital-payment'};
 }
 if (route !== 'ordinary') return null;
 if (![periodEnd,payment,refund].every(calendarDate)) return null;
 const start = payment > periodEnd ? payment : periodEnd;
 if (refund < start) return null;
 return {start,end:refund,basis:payment === periodEnd ? 'both' : start === payment ? 'payment' : 'period-end'};
}

export function capitalAdvanceRefundPrincipal({paid, returnTax, verified}) {
 if (verified !== true) return null;
 const paidAmount=decimal(paid), liability=decimal(returnTax);
 if (!(paidAmount > 0) || !(liability >= 0)) return null;
 return Math.max(0,Math.round(paidAmount*100)-Math.round(liability*100))/100;
}

export function erroneousRefundDebt({basis, taxYear, paidPrincipal, allowedPrincipal, verified}) {
 if (basis !== 'return' || verified !== true || !Number.isInteger(taxYear) || taxYear < 1983 || taxYear > 9999) return null;
 const paid = toCents(paidPrincipal);
 const allowed = toCents(allowedPrincipal);
 if (!(paid > 0) || !(allowed >= 0 && allowed <= paid)) return null;
 const principal = (paid - allowed)/100;
 return {principal, debtDate:principal > 0 ? `${taxYear}-12-31` : null};
}

function toCents(amount) {
 return typeof amount === 'string' && /^\d{1,12}(?:\.\d{1,2})?$/.test(amount.trim())
   ? Math.round(Number(amount)*100) : NaN;
}

export function postedRefundOffset({refund, debt, applied, verified} = {}) {
 if (verified !== true) return null;
 const refundCents = toCents(refund), debtCents = toCents(debt), appliedCents = toCents(applied);
 if (!(appliedCents > 0 && appliedCents <= refundCents && appliedCents <= debtCents)) return null;
 return {
  applied:appliedCents/100,
  refundRemaining:(refundCents-appliedCents)/100,
  debtRemaining:(debtCents-appliedCents)/100,
  refundShare:appliedCents/refundCents,
 };
}

function decimal(value) {
 return typeof value === 'string' && /^-?\d{1,12}(?:\.\d{1,6})?$/.test(value.trim()) ? Number(value) : NaN;
}

export function refundCpiChange(startIndex, endIndex) {
 const start = decimal(startIndex);
 const end = decimal(endIndex);
 return start > 0 && end > 0 ? (end - start) / start : NaN;
}

/** Simple annual interest on principal after CPI indexation. */
export function indexedInterestAmounts(original, cpi, annualRate, duration) {
 const indexation = original * cpi;
 const indexed = original + indexation;
 const interest = indexed * annualRate * duration;
 return {original, indexation, indexed, interest, total:indexed + interest};
}

export function illustrateRefundInterest(principal, cpiChange, years) {
 const original = decimal(principal);
 const duration = decimal(years);
 const cpi = typeof cpiChange === 'object' && cpiChange !== null
  ? refundCpiChange(cpiChange.startIndex, cpiChange.endIndex)
  : decimal(cpiChange) / 100;
 if (!(original > 0) || !Number.isInteger(duration) || duration < 0 || duration > 30 || !(cpi > -1 && cpi <= 10)) return null;
 return indexedInterestAmounts(original, cpi, REFUND_ANNUAL_RATE, duration);
}
