import test from 'node:test';
import assert from 'node:assert/strict';
import {seafarerDeduction} from '../dist/seafarer.mjs';

const records={year:2026,voyageDays:49,shipPay:20000,foreignCurrencyPay:9000,usdRate:3.6,confirmed:true};

test('the annual eligibility threshold is 50 days and approved Hadera days count',()=>{
 assert.equal(seafarerDeduction(records).deduction,0);
 const qualifies=seafarerDeduction({...records,haderaDays:1});
 assert.equal(qualifies.deduction,7380);
 assert.equal(qualifies.remainingShipPay,12620);
 assert.equal(seafarerDeduction({...records,haderaDays:1,shipPay:9001}).deduction,4500.50);
 assert.equal(seafarerDeduction({...records,haderaDays:1,foreignCurrencyPay:3100}).deduction,3100);
});

test('a continuous cross-year period uses only qualifying days from the selected year for the cap',()=>{
 const cross={...records,voyageDays:30,consecutiveStart:'2025-12-12',consecutiveEnd:'2026-01-30'};
 const result=seafarerDeduction(cross);
 assert.equal(result.consecutiveDays,50);
 assert.equal(result.dailyUsd,1230);
 assert.equal(result.deduction,4428);
 assert.equal(seafarerDeduction({...cross,consecutiveStart:'2025-12-13'}).deduction,0);
 assert.throws(()=>seafarerDeduction({...cross,voyageDays:29}), /more qualifying days/);
});
