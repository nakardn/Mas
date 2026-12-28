import test from 'node:test';
import assert from 'node:assert/strict';
import {forwardSpreadApproval} from '../dist/income-timing.mjs';

const plan = (fields = {}) => forwardSpreadApproval({
 approvalDate: '2026-11-18', receiptYear: 2026, firstAllocationYear: 2027,
 allocationYears: 3, advanceStatus: 'assigned', scopeVerified: true, ...fields,
});

test('a deferred forward spread retains the receipt-year return when the 90-day deadline crosses years', () => {
 const result = plan();
 assert.deepEqual(result.filingYears, [
  {year: 2026, reason: 'deferred-start'}, {year: 2027, reason: 'allocation'},
  {year: 2028, reason: 'allocation'}, {year: 2029, reason: 'allocation'},
 ]);
 assert.deepEqual(result.deadline, {
  yearEnd: '2026-12-31', day90: '2027-02-16', ordinaryDeadline: '2027-02-16',
  operativeDate: '2027-02-16', usesWrittenDate: false, payment: null, comparison: null,
 });
});

test('calendar references cover a year-end winner, a tie, and a leap day', () => {
 const early = plan({approvalDate: '2026-06-10', receiptYear: 2025, firstAllocationYear: 2025});
 assert.equal(early.deadline.day90, '2026-09-08');
 assert.equal(early.deadline.operativeDate, '2026-12-31');
 assert.deepEqual(early.filingYears.map(row => row.year), [2025, 2026, 2027]);
 const tie = plan({approvalDate: '2026-10-02'}).deadline;
 assert.equal(tie.day90, tie.yearEnd);
 const leap = plan({approvalDate: '2023-12-01', receiptYear: 2023, firstAllocationYear: 2023}).deadline;
 assert.equal(leap.operativeDate, '2024-02-29');
});

test('a separately confirmed deadline controls the comparison and preserves the ordinary reference', () => {
 const result = plan({writtenDeadline: '2027-02-21', fullPaymentDate: '2027-02-20'}).deadline;
 assert.equal(result.ordinaryDeadline, '2027-02-16');
 assert.equal(result.operativeDate, '2027-02-21');
 assert.equal(result.usesWrittenDate, true);
 assert.equal(result.comparison, 'before');
 assert.equal(plan({fullPaymentDate: '2027-02-16'}).deadline.comparison, 'on');
 assert.equal(plan({fullPaymentDate: '2027-02-17'}).deadline.comparison, 'after');
});

test('no advance and unverified terms both preserve the required returns without a payment date', () => {
 for (const advanceStatus of ['none', 'unknown']) {
  const result = plan({advanceStatus, writtenDeadline: '2027-02-21', fullPaymentDate: '2027-02-20'});
  assert.equal(result.advanceStatus, advanceStatus);
  assert.equal(result.deadline, null);
  assert.deepEqual(result.filingYears, plan().filingYears);
 }
});

test('reject incomplete confirmation, unsupported approval dates, and inconsistent year or date inputs', () => {
 assert.throws(() => plan({scopeVerified: false}), /Confirm the written/);
 assert.throws(() => plan({approvalDate: '2022-06-01'}), /2 June 2022/);
 assert.throws(() => plan({approvalDate: '2027-01-01'}), /31 December 2026/);
 assert.throws(() => plan({approvalDate: '2026-02-30'}), /Invalid Approval date/);
 assert.throws(() => plan({receiptYear: 2027}), /no later than the approval year/);
 assert.throws(() => plan({firstAllocationYear: 2028}), /no later than the year after receipt/);
 assert.throws(() => plan({allocationYears: 7}), /one to six/);
 assert.throws(() => plan({writtenDeadline: '2026-11-17'}), /precedes the approval/);
});
