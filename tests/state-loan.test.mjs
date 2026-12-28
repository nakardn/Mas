import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { stateLoanTransitionShare } from '../dist/state-loan-workspace.mjs';

test('the 2011 transition allocates one verified payment and conserves the amount', () => {
  assert.deepEqual(stateLoanTransitionShare(2400, 45, 120), { ratio: 0.375, exempt: 900, remainder: 1500 });
  assert.deepEqual(stateLoanTransitionShare(2400, 0, 120), { ratio: 0, exempt: 0, remainder: 2400 });
  const payment = 1250.37;
  const result = stateLoanTransitionShare(payment, 83, 201);
  assert.ok(Math.abs(result.exempt + result.remainder - payment) < 1e-9);
});

test('impossible or missing transition periods cannot yield a protected amount', () => {
  for (const inputs of [[2400, 121, 120], [2400, 0, 0], [2400, 1.5, 120], [-1, 45, 120], [NaN, 45, 120], [2400, 45, Infinity]]) {
    assert.throws(() => stateLoanTransitionShare(...inputs), RangeError);
  }
});

test('listed-loan dates and the other §15 instruments retain separate primary evidence', async () => {
  const bundle = JSON.parse(await readFile(new URL('../dist/legal/review-records.json', import.meta.url)));
  const row = bundle.entries.find(entry => entry.number === '15');
  assert.deepEqual(row.followups.map(finding => finding.sources), [
    ['followup/state-loan/gazette6351', 'followup/state-loan/gazette7006'],
    ['followup/state-loan/gazette5328', 'followup/state-loan/gazette5885'],
    ['followup/state-loan/gazette5108', 'followup/state-loan/gazette5758'],
  ]);
  assert.equal(row.comprehensiveRegulationsReview, 'pending');
  const events = Object.fromEntries(row.amendmentDates.events.map(({ when, kind }) => [when, kind]));
  assert.equal(events['2000-05-08'], 'transaction');
  assert.equal(events['2004-01-01'], 'commencement');
  assert.equal(events['2011-06-16'], 'publication');
  assert.equal(events['2011-07-07'], 'commencement');
});
