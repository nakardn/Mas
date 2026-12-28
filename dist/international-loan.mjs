export const LOAN_EXCEPTION_CONDITIONS = {
 controlled: 'The lender controls the borrower, which is a company or other body of persons.',
 unindexed: 'The loan has no interest, other return or separate indexation.',
 locked: 'The loan contract prohibits repayment before the end of five years.',
 subordinated: 'Other obligations rank ahead of the loan. Only distributions to shareholders on liquidation rank behind it.',
 unchanged: 'No repayment or change to the terms occurred before the end of the five-year period.',
};

function loanDate(value) {
 const date = new Date(value + 'T00:00:00Z');
 if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
     !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
  throw new RangeError('Enter valid calendar dates for the loan records.');
 }
 return date;
}

export function internationalLoanReference({
 grant, repayment = '', currency, conditions, principal, grantRate, repaymentRate, verified,
} = {}) {
 if (verified !== true) throw new RangeError('Confirm the transaction, full principal and loan records.');
 const date = loanDate(grant);
 if (date.getUTCFullYear() < 2011 || date.getUTCFullYear() > 9994) {
  throw new RangeError('Use a loan granted from 2011 onward within the supported date range.');
 }
 const endDate = new Date(date);
 endDate.setUTCFullYear(date.getUTCFullYear() + 5);
 if (endDate.getUTCMonth() !== date.getUTCMonth()) endDate.setUTCDate(0);
 const fiveYearReference = endDate.toISOString().slice(0, 10);
 if (repayment) {
  loanDate(repayment);
  if (repayment < grant) throw new RangeError('Repayment cannot precede the advance.');
 }
 if (!['usd', 'eur', 'borrower', 'other', 'unknown'].includes(currency)) {
  throw new RangeError('Choose the loan currency category.');
 }
 const answers = Object.keys(LOAN_EXCEPTION_CONDITIONS).map(key=>conditions?.[key]);
 if (answers.some(answer=>!['yes', 'no', 'unknown'].includes(answer))) {
  throw new RangeError('Choose a verified answer or unknown for each condition.');
 }
 if (currency === 'other') return {status:'currency-review', fiveYearReference};
 if (answers.includes('no') || (repayment && repayment < fiveYearReference)) {
  return {status:'outside', fiveYearReference};
 }
 if (currency === 'unknown' || answers.includes('unknown')) return {status:'review', fiveYearReference};
 if (!repayment) return {status:'open-loan', fiveYearReference};
 if (![principal, grantRate, repaymentRate].every(value=>Number.isFinite(value) && value>0 && value<=1e9)) {
  throw new RangeError('Enter the same positive foreign principal and both positive rates in shekels per currency unit.');
 }
 const originalCost = principal * grantRate;
 const proceeds = principal * repaymentRate;
 return {status:'repaid', fiveYearReference, originalCost, proceeds, difference:proceeds-originalCost};
}
import {capitalGainRate,gainBreakdown} from './capital-components.mjs';


export function internationalLoanTaxReference({
 loan, repayment, lender, grantIndex, repaymentIndex, otherOrdinaryIncome, age60, substantial, verified,
} = {}) {
 if (loan?.status !== 'repaid') throw new RangeError('Complete the qualifying repayment calculation first.');
 const year = loanDate(repayment).getUTCFullYear();
 if (![2024, 2025, 2026].includes(year) || verified !== true) {
  throw new RangeError('Confirm the Part E treatment for a repayment in 2024, 2025 or 2026.');
 }
 if (lender !== 'company' && lender !== 'individual') throw new RangeError('Choose an eligible Israeli-resident lender type.');
 if (loan.difference <= 0) return {status:'no-positive-gain', year, lender};
 if (lender === 'individual') {
  if (typeof substantial !== 'boolean') throw new RangeError('Verify the applicable 15% or 20% ceiling.');
  const ceiling = substantial ? .20 : .15;
  const {taxComponent} = capitalGainRate({year,taxableRealGain:loan.difference,otherOrdinaryIncome,age60,ceiling});
  return {status:'calculated',year,lender,inflation:0,realGain:loan.difference,ceiling,taxComponent};
 }
 if (![grantIndex,repaymentIndex].every(value=>Number.isFinite(value)&&value>0&&value<=1e9) || repaymentIndex<grantIndex) {
  throw new RangeError('Use positive verified index values. A declining index needs separate review.');
 }
 const {inflation,realGain} = gainBreakdown(loan.proceeds,loan.originalCost,loan.originalCost*repaymentIndex/grantIndex);
 return {status:'calculated',year,lender,inflation,realGain,ceiling:.23,taxComponent:realGain*.23};
}
