import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { AREA_WORKER_CREDIT_SOURCES, areaWorkerCredit, areaWorkerRecordedCredit, areaWorkerWageEstimate } from '../dist/area-worker-credit.mjs';

const result = overrides => areaWorkerCredit({
  year: 2024, confirmed: true, halfPoint: false, spousePoint: false, remainingTax: 600, ...overrides,
});

test('the 2024 procedure applies the base, travel and independently established additional points', () => {
  assert.equal(result().nominalCredit, 544.5);
  assert.deepEqual(result().components.map(row => row.section), ['34', '36']);
  const additional = result({ halfPoint: true, spousePoint: true, remainingTax: 1200 });
  assert.deepEqual(additional.components.map(row => row.section), ['34', '36', '36א', '37']);
  assert.equal(additional.nominalCredit, 907.5);
  assert.equal(additional.taxPoolAfterCredit, 292.5);
});

test('actual tax limits the credit, while unverified cases and later years remain open', () => {
  const capped = result({ halfPoint: true, remainingTax: 600.01 });
  assert.equal(capped.nominalCredit, 665.5);
  assert.equal(capped.usableCredit, 600.01);
  assert.equal(capped.unusedCredit, 65.49);
  assert.equal(capped.taxPoolAfterCredit, 0);
  assert.equal(result({ remainingTax: 0 }).usableCredit, 0);
  assert.equal(result({ confirmed: false }), null);
  assert.equal(result({ year: 2025 }), null);
  assert.throws(() => result({ remainingTax: 600.001 }), /decimal places/);
  assert.throws(() => result({ halfPoint: undefined }), /additional credit/);
});

test('the 2025 circular and 2026 booklet value recorded points at the same monthly amount', () => {
  const input = {year: 2025, points: 2.25, remainingTax: 500.01};
  const credit = areaWorkerRecordedCredit(input);
  assert.deepEqual(credit, {
    monthlyPointValue: 242, points: 2.25, nominalCredit: 544.50,
    usableCredit: 500.01, unusedCredit: 44.49, taxPoolAfterCredit: 0,
  });
  assert.equal(areaWorkerRecordedCredit({...input, points: 0}).taxPoolAfterCredit, 500.01);
  assert.deepEqual(areaWorkerRecordedCredit({...input, year: 2026}), credit);
  assert.equal(areaWorkerRecordedCredit({...input, year: 2026, points: 0.75, remainingTax: 300}).taxPoolAfterCredit, 118.5);
  assert.equal(areaWorkerRecordedCredit({...input, year: 2027}), null);
  assert.throws(() => areaWorkerRecordedCredit({...input, points: undefined}), /recorded/);
});

test('the 2025 ordinary wage estimate applies each marginal bracket and the recorded points', () => {
  const result = areaWorkerWageEstimate({taxableWages: 12000, points: 2.25});
  assert.deepEqual(result.bands.map(band => [band.base, band.rate]), [[7010,.10],[3050,.14],[1940,.20]]);
  assert.equal(result.ordinaryTax, 1516);
  assert.equal(result.usableCredit, 544.50);
  assert.equal(result.taxPoolAfterCredit, 971.50);
  const withDues = areaWorkerWageEstimate({taxableWages: 12000, points: 2.25, treatmentFeeBasis: 100});
  assert.deepEqual(
    [withDues.duesDeduction, withDues.taxableAfterDues, withDues.ordinaryTax, withDues.taxPoolAfterCredit],
    [50, 11950, 1506, 961.50],
  );
  assert.throws(() => areaWorkerWageEstimate({taxableWages: 100, points: 0, treatmentFeeBasis: 101}), /treatment-fee/);
  for (const [taxableWages, ordinaryTax] of [[0,0],[7010,701],[10060,1128],[16150,2346],[22440,4295.90],[46690,12783.40],[70000,23739.10]]) {
    assert.equal(areaWorkerWageEstimate({taxableWages,points:0}).ordinaryTax,ordinaryTax);
  }
});

test('the 2026 ordinary wage estimate uses the widened brackets without a second dues deduction', () => {
  const result = areaWorkerWageEstimate({year:2026, taxableWages:17000, points:2.25});
  assert.deepEqual(result.bands.map(band => [band.base, band.rate]), [[7010,.10],[3050,.14],[6940,.20]]);
  assert.equal(result.ordinaryTax,2516);
  assert.equal(result.usableCredit,544.50);
  assert.equal(result.taxPoolAfterCredit,1971.50);
  assert.equal(areaWorkerWageEstimate({year:2025,taxableWages:17000,points:2.25}).taxPoolAfterCredit,2065);
  for (const [wages, tax] of [[19000,2916], [25100,4807], [46690,12363.50], [70000,23319.20]]) {
    assert.equal(areaWorkerWageEstimate({year:2026,taxableWages:wages,points:0}).ordinaryTax,tax);
  }
  assert.throws(() => areaWorkerWageEstimate({year:2026,taxableWages:17000,points:0,treatmentFeeBasis:100}), /after any deduction/);
  assert.throws(() => areaWorkerWageEstimate({year:2027,taxableWages:17000,points:0}), /2025 or 2026/);
});

test('section 48 records the dated original order and scope without inferring a repeal', async () => {
  const data = JSON.parse(await readFile(new URL('../dist/legal/review-records.json', import.meta.url)));
  const entry = data.entries.find(row => row.number === '48');
  assert.deepEqual(entry.amendmentDates.events.map(row => row.when), ['1994-12-28', '1994-12-28', '1995-04-06', '1995-04-06', '2024']);
  assert.ok(entry.followups.some(row => row.result === 'not-established' && row.question.includes('repealed')));
  assert.equal(entry.comprehensiveRegulationsReview, 'pending');
  assert.ok(entry.followups.some(row => row.result === 'supported' && row.question.includes('ordinary wage brackets')));
  for (const name of ['order', 'procedure', 'circular2025', 'brackets2026']) {
    const file = new URL('../dist/' + AREA_WORKER_CREDIT_SOURCES[name][1].split('#')[0], import.meta.url);
    assert.equal((await readFile(file)).subarray(0, 5).toString(), '%PDF-');
  }
});
