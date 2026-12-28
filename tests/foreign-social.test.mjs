import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { reviewForeignSocialPayment } from '../dist/foreign-social-workspace.mjs';

const domestic = { recipient: 'yes', payment: 'yes', taxBasis: 'domestic' };

test('the two foreign-payment orders use their own inclusive dates and treaty exceptions', () => {
  assert.match(reviewForeignSocialPayment({ ...domestic, route: 'social', date: '1975-03-31' }), /predates/);
  assert.match(reviewForeignSocialPayment({ ...domestic, route: 'social', date: '1975-04-01' }), /match the listed conditions/);
  assert.match(reviewForeignSocialPayment({ ...domestic, route: 'france', date: '2000-07-12' }), /predates/);
  assert.match(reviewForeignSocialPayment({ ...domestic, route: 'france', date: '2000-07-13' }), /match the listed conditions/);
  assert.match(reviewForeignSocialPayment({ ...domestic, route: 'social', date: '2025-01-01', taxBasis: 'treaty' }), /exclusively to the country of residence/);
  assert.match(reviewForeignSocialPayment({ ...domestic, route: 'france', date: '2025-01-01', taxBasis: 'treaty' }), /Israel–France/);
});

test('withholding alone, foreign taxation or a missing classification do not produce an exemption result', () => {
  const facts = { route: 'social', date: '2025-01-01', ...domestic };
  assert.match(reviewForeignSocialPayment({ ...facts, taxBasis: '' }), /Establish/);
  assert.match(reviewForeignSocialPayment({ ...facts, taxBasis: 'taxable' }), /untaxed under/);
  assert.match(reviewForeignSocialPayment({ ...facts, payment: 'no' }), /unmet/);
  assert.match(reviewForeignSocialPayment({ ...facts, recipient: 'no' }), /unmet/);
  assert.match(reviewForeignSocialPayment({ ...facts, date: '' }), /Establish/);
});

test('legal evidence retains the exact rejected 1992 citation alongside the orders and preservation act', async () => {
  const bundle = JSON.parse(await readFile(new URL('../dist/legal/review-records.json', import.meta.url)));
  const record = bundle.entries.find(row => row.number === '14ב');
  assert.equal(record.comprehensiveRegulationsReview, 'pending');
  assert.deepEqual(record.followups.map(finding => finding.result), ['supported', 'not-established', 'supported']);
  assert.match(record.followups[1].basis[0].reference, /5454, printed 1210/);
  const reporting = record.followups[2];
  assert.match(reporting.conclusion, /item 45.*field 209/);
  assert.deepEqual(reporting.basis.map(({pdfPages}) => pdfPages), [[53, 55, 91], [3], [22]]);
  assert.deepEqual(record.amendmentDates.events.map(event => event.when), ['1975-04-01', '1976-12-12', '2000-07-13', '2001-06-06', '2002-12-18']);
});
