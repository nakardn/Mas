import assert from 'node:assert/strict';
import test from 'node:test';
import {PRESENCE_YEARS_2026, newcomerEarnedIncome, newcomerExemptionRetention, newcomerForeignCompanyIncome, newcomerPresence2026} from '../dist/newcomer-earned-income.mjs';
import {TOOLS} from '../dist/tool-directory.mjs';

const estimate = inputs => newcomerEarnedIncome({
  year: 2026,
  residenceDate: '2026-01-01',
  residentDays: 365,
  ordinary: 0,
  related: 0,
  verified: true,
  ...inputs,
});

const history = days => Object.fromEntries(PRESENCE_YEARS_2026.map((year, index) => [year, days[index]]));

test('Foreign-company newcomer relief keeps excluded and waived profit out of the result', () => {
  const inputs = {year: 2027, foreignResident: 'yes', qualifyingWork: 'yes', otherIsraeliBusiness: 'no',
    substantialOwner: 'no', profit: 800000.03, residentOwnerShare: 200000.02, optedOut: 100000.01, verified: true};
  const full = newcomerForeignCompanyIncome(inputs);
  assert.deepEqual([full.status, full.potentialExempt, full.outsideAmount], ['calculated', 500000, 300000.03]);
  for (const facts of [{otherIsraeliBusiness: 'yes'}, {substantialOwner: 'yes'}, {foreignResident: 'no'}, {qualifyingWork: 'no'}]) {
    assert.equal(newcomerForeignCompanyIncome({...inputs, ...facts}).status, 'outside');
  }
  assert.equal(newcomerForeignCompanyIncome({...inputs, substantialOwner: 'unknown'}).potentialExempt, null);
  assert.throws(() => newcomerForeignCompanyIncome({...inputs, optedOut: 600000.02}), /cannot exceed/);
  assert.throws(() => newcomerForeignCompanyIncome({...inputs, year: 2031}), /tax year/);
  assert.throws(() => newcomerForeignCompanyIncome({...inputs, verified: false}), /Confirm/);
});

test('Temporary exemption section 4 requires both cessation and fewer than 75 days', () => {
  const facts = {cessation: {2028: 'no', 2029: 'yes'}, daysInIsrael: {2028: 74, 2029: 75}};
  assert.equal(newcomerExemptionRetention(facts).status, 'excluded');
  assert.equal(newcomerExemptionRetention({...facts, daysInIsrael: {2028: 75, 2029: 75}}).status, 'not-triggered');
  assert.equal(newcomerExemptionRetention({...facts, cessation: {2028: 'no', 2029: 'no'}}).status, 'not-triggered');
  assert.equal(newcomerExemptionRetention({daysInIsrael: {2028: 74}}).status, 'pending');
  assert.throws(() => newcomerExemptionRetention({...facts, daysInIsrael: {2029: 366}}), /whole days/);
  const inputs = {ordinary: 450_000, filingRegistration: 'not-registered-required'};
  const excluded = estimate({...inputs, retention: facts});
  assert.deepEqual([excluded.exempt, excluded.remaining, excluded.preliminary], [0, 450_000, null]);
  const conditional = estimate({...inputs, retention: {}});
  assert.deepEqual([conditional.exempt, conditional.retentionStatus], [450_000, 'pending']);
});

test('Circular 7/2026 travel-history examples reproduce the 424-day threshold and report the failing window', () => {
  const partner = history([60, 100, 0, 150, 70, 160, 80, 50, 0, 60]);
  const passing = history([60, 145, 0, 160, 88, 160, 80, 50, 13, 60]);
  const failing = history([60, 140, 0, 175, 88, 173, 80, 50, 13, 60]);
  assert.deepEqual(newcomerPresence2026({applicant: passing, partner}), {status: 'within', issues: []});
  const result = newcomerPresence2026({applicant: failing, partner});
  assert.equal(result.status, 'outside');
  assert.ok(result.issues.some(issue => /436 days across 2019–2021/.test(issue)));
  assert.equal(newcomerPresence2026({applicant: {...passing, 2020: 105}}).status, 'outside');
});

test('The presence check validates boundary years and reports partner exceptions requiring confirmation', () => {
  const base = history(Array(10).fill(90));
  assert.equal(newcomerPresence2026({applicant: base}).status, 'within');
  assert.equal(newcomerPresence2026({applicant: {...base, 2016: 91}}).status, 'outside');
  assert.equal(newcomerPresence2026({applicant: base, partner: {2025: 90}, partnerFrom: 2025}).status, 'within');
  assert.equal(newcomerPresence2026({applicant: {...base, 2017: 91, 2018: 91},
    partner: {...base, 2020: 91, 2021: 91}}).status, 'review');
  assert.throws(() => newcomerPresence2026({applicant: {...base, 2024: 367}}), /2024/);
  assert.throws(() => newcomerPresence2026({applicant: base, partner: {}, partnerFrom: 2025}), /partner in 2025/);
});

test('Temporary exemption reproduces Circular 7/2026 examples 1, 4 and 5', () => {
  for (const [ordinary, related, exempt, remaining] of [
    [750_000, 0, 600_000, 150_000],
    [0, 300_000, 140_000, 160_000],
    [500_000, 200_000, 600_000, 100_000],
  ]) {
    // Example 5 also has 400,000 in income classified outside the relief.
    const result = estimate({ordinary, related});
    assert.deepEqual([result.exempt, result.remaining], [exempt, remaining]);
  }
});

test('The 2026 calculation prorates both limits and shares the annual ceiling', () => {
  const result = estimate({residenceDate: '2026-07-01', residentDays: 184, ordinary: 295_000, related: 200_000});
  assert.equal(result.combinedCap, 600_000 * (184 / 365));
  assert.equal(result.relatedCap, 140_000 * (184 / 365));
  assert.equal(result.exempt, result.combinedCap);
  assert.throws(() => estimate({residenceDate: '2026-07-01', residentDays: 185}), /residence-day/);
});

test('The updated residence window is inclusive and later benefit years use their annual ceilings', () => {
  assert.equal(estimate({residenceDate: '2025-11-05', ordinary: 1}).exempt, 1);
  assert.equal(estimate({year: 2027, residenceDate: '2027-02-10', ordinary: 1_100_000}).exempt, 1_000_000);
  assert.equal(estimate({year: 2030, related: 150_000}).exempt, 150_000);
  assert.throws(() => estimate({year: 2027, residenceDate: '2027-02-11'}), /published window/);
  assert.throws(() => estimate({residenceDate: '2026-02-30'}), /published window/);
  assert.throws(() => estimate({verified: false}), /Confirm the scope/);
  assert.equal(TOOLS.find(tool => tool.route === 'year-end/newcomer-earned-income').type, 'calculation');
});

test('The 2026 preliminary limits use registration and exclude related-payer income', () => {
  const income = {ordinary: 525_000, related: 110_000};
  const required = estimate({...income, filingRegistration: 'registered-required'});
  assert.deepEqual(required.preliminary, {cap: 500_000, incomeWithinCap: 500_000, remainingAnnuallyExempt: 100_000});
  const other = estimate({...income, filingRegistration: 'not-registered-required'});
  assert.deepEqual(other.preliminary, {cap: 300_000, incomeWithinCap: 300_000, remainingAnnuallyExempt: 300_000});
  const relatedOnly = estimate({related: 200_000, filingRegistration: 'registered-required'});
  assert.deepEqual(relatedOnly.preliminary, {cap: 500_000, incomeWithinCap: 0, remainingAnnuallyExempt: 140_000});
  assert.equal(estimate(income).preliminary, null);
});

test('Circular 7/2026 section 11 prorates the preliminary limit for the supplied period', () => {
  const result = estimate({
    residenceDate: '2026-07-01',
    residentDays: 183,
    ordinary: 210_000,
    related: 15_000,
    filingRegistration: 'not-registered-required',
  });
  const cap = 300_000 * (183 / 365);
  assert.deepEqual(result.preliminary, {cap, incomeWithinCap: cap, remainingAnnuallyExempt: 225_000 - cap});
  assert.throws(() => estimate({year: 2027, filingRegistration: 'registered-required'}), /2026 preliminary/);
  assert.throws(() => estimate({filingRegistration: 'unknown'}), /confirmed filing registration/);
});
