import {BRACKETS, BRACKETS_2023, BRACKETS_2024, BRACKETS_2025} from './tax.mjs';

export const STUDY_FUND_GUIDE = 'https://www.gov.il/he/pages/study-fund-guide';
export const STUDY_FUND_WITHHOLDING_RULES = 'https://www.btl.gov.il/Laws1/02_0103_100097.pdf';
export const STUDY_FUND_ACCOUNT_RULES = {
  original: 'https://olaw.org.il/takanot/takanot-5517.pdf',
  amendment: 'https://olaw.org.il/takanot/takanot-5768.pdf',
  historicalRelief: 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-050820/he/IncomeTax_IncomeTaxEmployersInfo_employer_info_050820-1.pdf',
};
const withholdingBrackets = new Map([[2023, BRACKETS_2023], [2024, BRACKETS_2024], [2025, BRACKETS_2025], [2026, BRACKETS]]);
export const STUDY_FUND_ROUTES = {
  ordinary: 'Any purpose after six years',
  retirement: 'After reaching the statutory retirement age',
  training: 'For qualifying professional training',
  death: 'A person entitled to receive the funds after the saver’s death',
};

export const KIBBUTZ_FAVORED_DEPOSITS = Object.freeze({
  2023: {ceiling:19920, source:'./legal/evidence/followup-historical-payroll2023-limits.pdf#page=8'},
  2024: {ceiling:20566, source:'./legal/evidence/followup-historical-kibbutz-study-payroll-2024.pdf#page=11'},
  2025: {ceiling:20566, source:'./legal/evidence/followup-historical-kibbutz-study-payroll-2025.pdf#page=12'},
  2026: {ceiling:20566, source:'./legal/evidence/followup-historical-payroll2026-penalties.pdf#page=12'},
});
const KIBBUTZ_DEPOSIT_2024_EXAM = {
  ceiling:20520,
  source:'./legal/evidence/followup-historical-kibbutz-study-education-2024.pdf#page=18',
};

export function kibbutzStudyFundDepositReference({year, paid, confirmed}={}) {
  if(!Number.isInteger(year)||!Object.hasOwn(KIBBUTZ_FAVORED_DEPOSITS,year)) {
    throw new RangeError('Choose a reviewed deposit year from 2023 through 2026.');
  }
  const cents = Math.round(paid*100);
  if(!Number.isFinite(paid)||paid<0||paid>1e9||cents/100!==paid) {
    throw new RangeError('Enter the confirmed annual deposits in shekels and agorot.');
  }
  if(confirmed!==true)throw new RangeError('Confirm the kibbutz fund and the deposit-year record.');
  const comparison=({ceiling,source})=>{
    const within=Math.min(cents,ceiling*100);
    return {ceiling,source,within:within/100,above:(cents-within)/100};
  };
  return {year,paid,published:comparison(KIBBUTZ_FAVORED_DEPOSITS[year]),
    alternate:year===2024?comparison(KIBBUTZ_DEPOSIT_2024_EXAM):null};
}

function calendarDate(value) {
  if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) {
    throw new RangeError('Enter a complete calendar date.');
  }
  const date = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== value) {
    throw new RangeError('Enter a valid calendar date.');
  }
  return date;
}

const isoDate = date => date.toISOString().slice(0, 10);
const monthEnd = (year, month) => new Date(Date.UTC(year, month + 1, 0));

function firstPaymentReference(paidOn, creditedMonth) {
  const payment = calendarDate(paidOn);
  const credited = calendarDate(creditedMonth + '-01');
  const paymentYear = payment.getUTCFullYear();
  const paymentMonthEnd = isoDate(monthEnd(paymentYear, payment.getUTCMonth()));
  const creditedMonthEnd = isoDate(monthEnd(credited.getUTCFullYear(), credited.getUTCMonth()));
  const paymentYearStart = paymentYear + '-01-01';
  const creditedReference = creditedMonthEnd < paymentYearStart ? paymentYearStart : creditedMonthEnd;
  const firstPayment = paymentMonthEnd < creditedReference ? paymentMonthEnd : creditedReference;
  return {paymentMonthEnd, creditedMonthEnd, creditedReference, firstPayment};
}

function trainingClosure({trainingInIsrael, priorTrainingWithdrawal, balance, withdrawal}) {
  if (trainingInIsrael !== true) return 'ordinary-closure';
  if (!['none', 'yes', 'unknown'].includes(priorTrainingWithdrawal)) throw new RangeError('Check the prior training withdrawal history.');
  const amounts = [balance, withdrawal];
  if (amounts.some(value => !Number.isFinite(value) || value <= 0 || value > 1e9)) throw new RangeError('Enter positive account and withdrawal amounts.');
  const [balanceAgorot, withdrawalAgorot] = amounts.map(value => Math.round(value * 100));
  if (withdrawalAgorot === 0 || withdrawalAgorot > balanceAgorot) throw new RangeError('Withdrawal must be positive and within the available account balance.');
  if (withdrawalAgorot * 3 > balanceAgorot || priorTrainingWithdrawal === 'yes') return 'ordinary-closure';
  return priorTrainingWithdrawal === 'unknown' ? 'verify-history' : 'exception-reference';
}

export function studyFundWithdrawalReference(inputs = {}) {
  const {route, accountType, confirmed, paidOn, creditedMonth, withdrawalOn} = inputs;
  if (!Object.hasOwn(STUDY_FUND_ROUTES, route) || !['employee', 'self-employed','kibbutz'].includes(accountType)) throw new RangeError('Choose a fund and withdrawal route.');
  if (confirmed !== true) throw new RangeError('Confirm the ordinary account scope and the relevant source records.');
  calendarDate(withdrawalOn);
  const section = {'employee':'§9(16א)','self-employed':'§9(16ב)',kibbutz:'§58א(b) and §9(16א)'}[accountType];
  if (route === 'death') return {section, status: 'beneficiary-route', withdrawalOn, closure: null};

  const reference = firstPaymentReference(paidOn, creditedMonth);
  const firstPayment = calendarDate(reference.firstPayment);
  const years = route === 'ordinary' ? 6 : 3;
  const referenceYear = firstPayment.getUTCFullYear() + years;
  if (referenceYear > 9999 || withdrawalOn < paidOn) throw new RangeError('Use a withdrawal date on or after the actual first deposit and a supported calendar year.');
  const month = firstPayment.getUTCMonth();
  const day = Math.min(firstPayment.getUTCDate(), monthEnd(referenceYear, month).getUTCDate());
  const anniversary = isoDate(new Date(Date.UTC(referenceYear, month, day)));
  const status = withdrawalOn < anniversary ? 'before' : withdrawalOn === anniversary ? 'boundary' : 'after';
  const closure = status === 'before' ? null : route === 'training' ? trainingClosure(inputs) : 'ordinary-closure';
  return {section, ...reference, years, anniversary, withdrawalOn, status, closure};
}

export function studyFundWithholdingReference({
  year, route, gross, taxable, authorizedWithholding = null, actualWithholding = null, confirmed,
} = {}) {
  const brackets = withholdingBrackets.get(year);
  if (!brackets || !['early', 'after-period'].includes(route)) throw new RangeError('Choose a reviewed 2023–2026 payment year and withdrawal category.');
  if (confirmed !== true) throw new RangeError('Confirm the fund’s classification and the amounts that belong to this payment.');
  for (const amount of [gross, taxable, authorizedWithholding ?? 0, actualWithholding ?? 0]) {
    if (!Number.isFinite(amount) || amount < 0 || amount > 1e9) throw new RangeError('Enter verified amounts from ₪0 to ₪1,000,000,000.');
  }
  if (gross <= 0 || taxable > gross || actualWithholding > gross) throw new RangeError('The payment must be positive, and the taxable amount and deduction cannot exceed it.');
  const rate = route === 'early' ? brackets.at(-1)[1] : .25;
  const standardWithholding = Math.round(Math.round(taxable * 100) * Math.round(rate * 100) / 100) / 100;
  if (authorizedWithholding !== null && authorizedWithholding > standardWithholding) {
    throw new RangeError('The authorized reduced withholding cannot exceed the standard withholding for this payment.');
  }
  const expectedWithholding = authorizedWithholding ?? standardWithholding;
  return {
    year, route, gross, taxable, otherAmount: gross - taxable, rate, standardWithholding,
    authorizedWithholding, expectedWithholding, actualWithholding,
    difference: actualWithholding === null ? null : actualWithholding - expectedWithholding,
    afterExpectedWithholding: gross - expectedWithholding,
  };
}

export const STUDY_FUND_ACCOUNT_CHECKS = {
  replacement: 'The old account was closed to further deposits and the new account was opened in its place.',
  olderDeposits: 'No contributions went into the old account after it closed to deposits.',
  closure: 'The old account closed to deposits for a reason other than a withdrawal under §9(16א) or (16ב).',
  withdrawalHistory: 'The fund confirmed there was no disqualifying tax-exempt withdrawal from the old account before it closed.',
  separateFunds: 'The new employee account was opened in a different fund.',
  notices: 'The worker and employer sent the change notice to both funds, declaring that contributions go only to the new fund.',
  sequence: 'The new fund’s full balance was paid before the withdrawal from the old fund.',
};

export function studyFundAccountReview({
  oldType, newType, withdrawingFrom, evidence = {},
} = {}) {
  const accountTypes = ['employee', 'self-employed'];
  if (![oldType,newType].every(type => accountTypes.includes(type)) || !['new','old'].includes(withdrawingFrom)) {
    throw new RangeError('Choose the two account types and which account you plan to withdraw from.');
  }
  if (oldType === 'self-employed' && newType === 'self-employed') {
    return {status:'outside-route', checks:[], regulation:null};
  }
  const sameEmployeeStatus = oldType === 'employee' && newType === 'employee';
  const regulation = sameEmployeeStatus ? 'Regulation 1(a)' : 'Regulation 1(b)';
  const keys = ['replacement','olderDeposits','closure','withdrawalHistory'];
  if (sameEmployeeStatus) keys.push('separateFunds','notices');
  if (withdrawingFrom === 'old') keys.push('sequence');

  const checks = keys.map(key => {
    const state = evidence[key] ?? 'unknown';
    if (!['yes','no','unknown'].includes(state)) throw new RangeError('Use Yes, No, or Still to check for each condition.');
    return {key,state};
  });
  const status = checks.some(row => row.state === 'no') ? 'condition-unmet'
    : checks.some(row => row.state === 'unknown') ? 'missing-records' : 'ready-for-fund';
  return {status, checks, regulation};
}
