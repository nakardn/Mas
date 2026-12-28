import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { depositIndexationComponents } from '../dist/deposit-indexation-workspace.mjs';

const verifiedPayment = { interest: 500, linkage: 350, reference: 300, type: 'full', verified: true };

test('full CPI plus excess keeps the verified full-linkage portion separate', () => {
  assert.deepEqual(depositIndexationComponents({ ...verifiedPayment, exemptConditions: true }), {
    fullLinkage: 300, partialLinkage: 50, interestComponent: 550, exempt: 300, unresolvedLinkage: 0,
  });
  const pending = depositIndexationComponents(verifiedPayment);
  assert.equal(pending.exempt, 0);
  assert.equal(pending.unresolvedLinkage, 300);
  assert.equal(pending.interestComponent + pending.unresolvedLinkage, 850);
  assert.equal(depositIndexationComponents({ ...verifiedPayment, linkage: 300 }).partialLinkage, 0);
});

test('partial principal, index rise and accrual period classify the paid linkage once', () => {
  for (const type of ['amount', 'rate', 'time']) {
    const result = depositIndexationComponents({ ...verifiedPayment, type, reference: NaN, exemptConditions: true });
    assert.deepEqual(result, { fullLinkage: 0, partialLinkage: 350, interestComponent: 850, exempt: 0, unresolvedLinkage: 0 });
  }
  assert.throws(() => depositIndexationComponents({ ...verifiedPayment, verified: false }), /Confirm/);
  assert.throws(() => depositIndexationComponents({ ...verifiedPayment, linkage: 250 }), /below/);
  assert.throws(() => depositIndexationComponents({ ...verifiedPayment, linkage: -1 }), /nonnegative/);
});

test('the evidence distinguishes the unestablished §15ב method from the operative partial-linkage rules', async () => {
  const bundle = JSON.parse(await readFile(new URL('../dist/legal/review-records.json', import.meta.url)));
  const record = bundle.entries.find(row => row.number === '15ב');
  assert.deepEqual(record.followups.map(finding => finding.result), ['supported', 'not-established']);
  assert.match(record.followups[1].basis[0].finding, /§§9\(13\) and 243/);
  assert.equal(record.comprehensiveRegulationsReview, 'pending');
  assert.deepEqual(record.amendmentDates.events.map(event => event.when), ['2002-08-04', '2003-01-01', '2005-08-10', '2006-01-01']);
});
