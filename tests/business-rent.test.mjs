import assert from 'node:assert/strict';
import test from 'node:test';
import {businessRentWithholding} from '../dist/business-rent.mjs';

const payment = {
 paidOn:'2025-12-31', rent:10000, withholdingBase:12000,
 withheld:4000, remitted:3900, reportVerified:true, confirmed:true
};

test('Business rent keeps withholding and remittance gaps separate across the year boundary', () => {
 assert.deepEqual(businessRentWithholding(payment), {
  rate:35, expected:4200, shortfall:200, notRemitted:100,
  excessWithheld:0, expenseForReview:null,
  cardReference:'2026-01-07', monthlyReference:'2026-01-15',
  certificateReference:'2026-03-20', annualReference:'2026-03-31'
 });
 assert.throws(() => businessRentWithholding({...payment, remitted:4001}), /reconcile/i);
});

test('Business rent uses a written rate only on covered dates and flags missing reporting evidence', () => {
 const certificate = {rate:5, from:'2025-01-01', through:'2025-12-31'};
 const reduced = {...payment, withheld:600, remitted:600, certificate};
 const result = businessRentWithholding(reduced);
 assert.equal(result.rate,5);
 assert.equal(result.expected,600);
 assert.equal(result.expenseForReview,10000);
 assert.equal(businessRentWithholding({...reduced, reportVerified:false}).expenseForReview,null);
 const zero = businessRentWithholding({...reduced, withheld:0, remitted:0, certificate:{...certificate, rate:0}});
 assert.equal(zero.expected,0);
 assert.equal(zero.expenseForReview,10000);
 assert.throws(() => businessRentWithholding({...reduced, certificate:{...certificate, through:'2025-12-30'}}), /payment date/i);
});
