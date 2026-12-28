import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { depositResidencyTiming } from '../dist/deposit-residency-workspace.mjs';

test('nonresident comparison uses the later of the tax-year start and the opening interval', () => {
  assert.deepEqual(depositResidencyTiming('foreign', { payment: '2026-02-12', opened: '2025-12-30', declaration: '2026-01-13' })[0], {
    label: 'Form 2402 · later reference date', value: '2026-01-13', within: true,
  });
  assert.equal(depositResidencyTiming('foreign', { payment: '2026-02-12', opened: '2024-01-01', declaration: '2026-01-02' })[0].within, false);
  assert.throws(() => depositResidencyTiming('foreign', { payment: '2003-02-12', opened: '2002-12-31', declaration: '2003-01-01' }), /historical/);
});

test('returning and first-time routes use distinct declaration events and retain the accrual test', () => {
  const dates = { opened: '2022-01-01', transfer: '2025-01-01', deposited: '2025-04-01', declaration: '2025-04-15', payment: '2026-02-01', residence: '2022-01-01', firstAccrual: '2025-04-01', lastAccrual: '2026-01-31' };
  const returning = depositResidencyTiming('returning', dates);
  assert.deepEqual(returning.map(row => row.within), [true, true, true, true]);
  assert.equal(returning[0].value, '90 calendar days');
  assert.equal(returning[1].value, '14 calendar days');
  assert.equal(depositResidencyTiming('first', dates)[1].within, false);
  assert.deepEqual(depositResidencyTiming('returning', { ...dates, deposited: '2025-04-02', firstAccrual: '2025-04-02' }).slice(0, 2).map(row => row.within), [false, true]);
  assert.equal(depositResidencyTiming('returning', { ...dates, payment: '2027-01-01' })[2].within, null);
  assert.throws(() => depositResidencyTiming('returning', { ...dates, residence: '2020-02-29' }), /leap-day/);
  assert.throws(() => depositResidencyTiming('returning', { ...dates, lastAccrual: '2025-03-31' }), /interest days/);
});

test('section 16 preserves separate sources and both old-opening transitions', async () => {
  const bundle = JSON.parse(await readFile(new URL('../dist/legal/review-records.json', import.meta.url)));
  const record = bundle.entries.find(row => row.number === '16');
  assert.equal(record.followups.length, 3);
  assert.match(record.followups[2].basis[0].reference, /printed 19–20/);
  assert.match(record.amendmentDates.events.find(event => event.when === '2004-01-01').description, /separate declaration transition/);
  assert.equal(record.comprehensiveLegalReview, 'pending');
});
