import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { WATER_ORDER_CHECKS, waterSalesReview } from '../dist/water-sales-workspace.mjs';

test('water-sale review uses the amended first tax year and distinguishes missing evidence from marked gaps', () => {
  const answers = WATER_ORDER_CHECKS.map(() => 'pending');
  assert.match(waterSalesReview(1974, answers), /before the amended order/);
  assert.match(waterSalesReview(1975, answers), /0 of 9 items documented/);
  assert.match(waterSalesReview(NaN, answers), /Enter a tax year/);
  answers[0] = 'documented';
  answers[2] = 'gap';
  assert.match(waterSalesReview(1977, answers), /1 marked gap to resolve. 1 of 9/);
  assert.match(waterSalesReview(2026, answers.map(() => 'documented')), /Confirm that the order and price-setting arrangements apply/);
});

test('water-sale evidence distinguishes the original year, amended year and publication dates', async () => {
  const bundle = JSON.parse(await readFile(new URL('../dist/legal/review-records.json', import.meta.url)));
  const record = bundle.entries.find(entry => entry.number === '16ג');
  assert.equal(record.comprehensiveRegulationsReview, 'pending');
  assert.equal(record.followups[0].result, 'supported');
  assert.deepEqual(record.followups[0].basis.map(item => item.pdfPages), [[1, 6], [1, 13]]);
  assert.deepEqual(record.amendmentDates.events.map(({ kind, when }) => [kind, when]), [
    ['tax-year', '1975'], ['tax-year', '1978'], ['publication', '1979-08-09'], ['publication', '1980-04-17'],
  ]);
});
