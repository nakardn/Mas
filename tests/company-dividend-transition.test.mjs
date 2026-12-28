import test from 'node:test';
import assert from 'node:assert/strict';
import { companyDividendCarryYears, companyDividendTransition, companyLegacyLoan, companyProfitabilityElection, companyTransitionAdjustments } from '../dist/company-tax.mjs';

const distribution = overrides => ({
 amount: 50_000, distributedOn: '2025-11-30', receivedOn: '2025-11-30',
 taxPaidOn: '2025-12-31', ...overrides,
});
const run = (distributions, overrides) => companyDividendTransition({
 accumulated: 1_000_000, recordsVerified: true, distributions, ...overrides,
});

test('The 2025 transition includes exactly 5% and both statutory date boundaries', () => {
 const result = run([
  distribution({ amount: 25_000, distributedOn: '2025-01-01', receivedOn: '2025-01-01' }),
  distribution({ amount: 25_000 }),
 ]);
 assert.equal(result.minimumDistribution, 50_000);
 assert.equal(result.statutoryAmount, 50_000);
 assert.equal(result.statutoryMet, true);
 assert.equal(result.surchargeUnderStatute, 0);
 assert.equal(run([distribution({ amount: 49_999.99 })]).surchargeUnderStatute, null);
});

test('January amounts aggregate separately and can complete the circular threshold', () => {
 const result = run([
  distribution({ amount: 49_999.99 }),
  distribution({ amount: 0.01, taxPaidOn: '2026-01-31' }),
  distribution({ taxPaidOn: '2026-02-01' }),
  distribution({ taxPaidOn: '' }),
 ]);
 assert.equal(result.statutoryMet, false);
 assert.equal(result.surchargeUnderStatute, null);
 assert.equal(result.circularAmount, 50_000);
 assert.equal(result.circularMet, true);
 assert.equal(result.surchargeUnderCircular, 0);
 assert.deepEqual(result.records.map(row => row.treatment), [
  'statutory', 'january-guidance', 'tax-paid-after-january', 'tax-payment-unrecorded',
 ]);
});

test('Both dividend payment and receipt must fall within the 2025 window', () => {
 const result = run([
  distribution({ distributedOn: '2024-12-31', receivedOn: '2025-01-01' }),
  distribution({ receivedOn: '2025-12-01' }),
 ]);
 assert.equal(result.circularAmount, 0);
 assert.equal(result.circularMet, false);
 assert.equal(result.surchargeUnderCircular, null);
 assert.ok(result.records.every(row => row.treatment === 'outside-distribution-window'));
});

test('The minimum payable amount rounds upward only when the exact threshold falls between agorot', () => {
 assert.equal(run([distribution({ amount: 0.15 })], { accumulated: 3 }).statutoryMet, true);
 const partialAgora = run([distribution({ amount: 0.15 })], { accumulated: 3.01 });
 assert.equal(partialAgora.minimumDistribution, 0.16);
 assert.equal(partialAgora.statutoryMet, false);
});

test('The check requires verified records, real dates and a positive opening base', () => {
 assert.throws(() => run([], { recordsVerified: false }), /Confirm/);
 assert.throws(() => run([], { accumulated: 0 }), /positive/);
 assert.throws(() => run([distribution({ taxPaidOn: '2026-02-30' })]), /calendar date/);
 assert.throws(() => run([distribution({ receivedOn: '2025-11-29' })]), /precedes/);
 assert.equal(run([]).circularMet, false);
});

const carry = qualifying => companyDividendCarryYears({ accumulated: 100, qualifying, recordsVerified: true });

test('The later-year calendar advances at each band by whole tax years', () => {
 assert.deepEqual(carry(34.99).years, []);
 assert.deepEqual(carry(35).years, [2026]);
 assert.deepEqual(carry(59.99).years, [2026]);
 assert.deepEqual(carry(60).years, [2026, 2027]);
 assert.deepEqual(carry(74.99).years, [2026, 2027]);
 assert.deepEqual(carry(75).years, [2026, 2027, 2028]);
 assert.deepEqual(carry(89.99).years, [2026, 2027, 2028]);
 assert.deepEqual(carry(90).years, [2026, 2027, 2028, 2029]);
 assert.deepEqual(carry(100).years, [2026, 2027, 2028, 2029]);
 assert.deepEqual(carry(75).bands.filter(band => band.exact).map(band => band.minimumPercent), [75]);
 assert.throws(() => carry(100.01), /cannot exceed/);
});

function adjustments(values) {
 return companyTransitionAdjustments({
  year: 2027, commencementRemaining: 800_000, prior2024Remaining: 600_000,
  currentExcess: 1_100_000, priorExcess: 920_000, qualifyingThisYear: 160_000,
  recordsVerified: true, ...values,
 });
}

test('The 20% annual threshold is inclusive and the adjusted half test is strict', () => {
 const result = adjustments();
 assert.equal(result.annualMinimum, 160_000);
 assert.equal(result.annualMet, true);
 assert.equal(result.currentAfterReduction, 300_000);
 assert.equal(result.priorAdjustedForHalfTest, 320_000);
 assert.equal(result.exceedsAdjustedHalf, false);
 assert.equal(adjustments({ qualifyingThisYear: 160_000.01 }).exceedsAdjustedHalf, true);
 const below = adjustments({ qualifyingThisYear: 159_999.99 });
 assert.equal(below.annualMet, false);
 assert.equal(below.currentAfterReduction, null);
});

test('Carry years apply the adjustments independently of the annual 20% test, without double subtraction', () => {
 const carry = { accumulated: 100_000, qualifying: 60_000 };
 const result = adjustments({ carry, qualifyingThisYear: 0 });
 assert.equal(result.annualMet, false);
 assert.equal(result.carryMet, true);
 assert.equal(result.currentAfterReduction, 300_000);
 assert.equal(adjustments({ carry }).currentAfterReduction, 300_000);
 assert.equal(adjustments({ carry, year: 2028, qualifyingThisYear: 0 }).applies, false);
 assert.equal(adjustments({ carry, year: 2025, qualifyingThisYear: 0 }).applies, false);
 assert.equal(adjustments({ carry, year: 2030 }).annualMet, true);
 assert.throws(() => adjustments({ year: 2031 }), /2025 through 2030/);
});

test('Circular section 6.5 illustrates 20% of successively verified profit remainders', () => {
 for (const [year, remaining, paid, expectedMinimum, expectedMet] of [
  [2025, 1_000_000, 200_000, 200_000, true],
  [2026, 800_000, 160_000, 160_000, true],
  [2027, 640_000, 0, 128_000, false],
 ]) {
  const result = adjustments({ year, commencementRemaining: remaining, qualifyingThisYear: paid });
  assert.equal(result.annualMinimum, expectedMinimum);
  assert.equal(result.annualMet, expectedMet);
 }
});

test('The worksheet preserves an unresolved negative comparison and does not create eligibility on an empty pool', () => {
 const negative = adjustments({ priorExcess: 599_999.99 });
 assert.equal(negative.priorAdjustedForHalfTest, -0.01);
 assert.equal(negative.exceedsAdjustedHalf, null);
 const empty = adjustments({ commencementRemaining: 0, qualifyingThisYear: 0 });
 assert.equal(empty.annualMinimum, null);
 assert.equal(empty.applies, false);
});

const loan = overrides => companyLegacyLoan({
 kind: 'capital-note', issuedOn: '2024-12-31', termChanged: false,
 openingValue: 500_000, borrowerValue: 200_000, heldSpecialValue: 100_000, ...overrides,
});

test('The loan transition is limited to pre-commencement loans and commencement value, with a strict special-asset majority', () => {
 assert.equal(loan().commencementValueCovered, 500_000);
 assert.equal(loan({ kind: 'cross-border' }).exceptionMet, true);
 assert.equal(loan({ heldSpecialValue: 100_000.01 }).assetMajority, true);
 assert.equal(loan({ heldSpecialValue: 100_000.01 }).commencementValueCovered, null);
 assert.equal(loan({ issuedOn: '2025-01-01' }).exceptionMet, false);
 assert.equal(loan({ termChanged: true }).exceptionMet, false);
 assert.equal(loan({ kind: 'other' }).exceptionMet, false);
 assert.throws(() => loan({ heldSpecialValue: 200_000.01 }), /exceed/);
});

const profitInputs = {
 2023: { activityIncome: 100_000, taxableIncome: 20_000, relatedPayments: 0 },
 2024: { activityIncome: 200_000, taxableIncome: 35_000, relatedPayments: 5_000 },
 2025: { activityIncome: 1_000_000, taxableIncome: 350_000, relatedPayments: 0 },
};

test('The 2025 election averages annual ratios equally and compares to 25% before rounding', () => {
 const result = companyProfitabilityElection({ years: profitInputs, recordsVerified: true });
 assert.deepEqual(result.annual.map(row => row.percent), [20, 20, 35]);
 assert.equal(result.averagePercent, 25);
 assert.equal(result.yearOnlyAbove25, true);
 assert.equal(result.averageAbove25, false);
 const years = { ...profitInputs, 2023: { ...profitInputs[2023], taxableIncome: 20_000.01 } };
 assert.equal(companyProfitabilityElection({ years, recordsVerified: true }).averageAbove25, true);
});

test('The profitability election accepts verified negative taxable amounts and requires three positive denominators', () => {
 const years = { ...profitInputs, 2023: { ...profitInputs[2023], taxableIncome: -1_000 } };
 assert.equal(companyProfitabilityElection({ years, recordsVerified: true }).annual[0].percent, -1);
 assert.throws(() => companyProfitabilityElection({ years: { ...years, 2024: { ...years[2024], activityIncome: 0 } }, recordsVerified: true }), /positive/);
 assert.throws(() => companyProfitabilityElection({ years }), /Confirm/);
});
