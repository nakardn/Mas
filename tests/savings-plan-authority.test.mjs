import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { SAVINGS_AUTHORITY_SOURCES, savingsPlanRateCheck } from '../dist/savings-plan-authority.mjs';

test('the individual comparator shows the ceiling and never supplies an institutional rate', () => {
  assert.deepEqual(savingsPlanRateCheck({ route: 'unknown', individualRate: 25 }), {
    difference: 10, positiveRatePossible: true, status: 'instrument-needed',
  });
  assert.deepEqual(savingsPlanRateCheck({ route: 'unknown', individualRate: 10 }), {
    difference: -5, positiveRatePossible: false, status: 'instrument-needed',
  });
  assert.equal(savingsPlanRateCheck({ route: 'unknown', individualRate: 15 }).positiveRatePossible, false);
  assert.deepEqual(savingsPlanRateCheck({ route: 'unknown', individualRate: null }), { status: 'comparator-needed' });
});

test('ordinary withholding has its own route and the supplied institutional rate is compared exactly', () => {
  assert.deepEqual(savingsPlanRateCheck({ route: 'withholding', individualRate: null }), { status: 'ordinary-withholding' });
  const input = { route: 'institutional', individualRate: 25.0123 };
  assert.equal(savingsPlanRateCheck({ ...input, instrumentRate: 10.0123 }).status, 'within-ceiling');
  assert.equal(savingsPlanRateCheck({ ...input, instrumentRate: 10.0124 }).status, 'above-ceiling');
  assert.equal(savingsPlanRateCheck(input).status, 'instrument-needed');
  assert.throws(() => savingsPlanRateCheck({ ...input, instrumentRate: 10.01234 }), /four decimal places/);
});

test('the original enactment and withholding distinction remain visible in the evidence inventory', async () => {
  const records = JSON.parse(await readFile(new URL('../dist/legal/review-records.json', import.meta.url)));
  const entry = records.entries.find(row => row.number === '129ה');
  assert.deepEqual(entry.amendmentDates.events.map(event => event.when), ['2002-12-18', '2003-01-01']);
  assert.deepEqual(entry.followups.map(finding => finding.result), ['supported', 'not-established']);
  assert.equal(entry.comprehensiveRegulationsReview, 'pending');
  for (const [, url] of SAVINGS_AUTHORITY_SOURCES) {
    const file = new URL('../dist/' + url.split('#')[0], import.meta.url);
    assert.equal((await readFile(file)).subarray(0, 5).toString(), '%PDF-');
  }
});
