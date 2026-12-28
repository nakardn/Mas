import assert from 'node:assert/strict';
import test from 'node:test';
import {companyIncomeDirection} from '../dist/company-income-direction.mjs';

const example = {decision: 'rate', coveredIncome: 120_000, approvedPercent: 12.5, verified: true};
const calculate = fields => companyIncomeDirection({...example, ...fields});

test('section 14א applies the rate actually stated in a verified decision', () => {
  assert.deepEqual(calculate(), {coveredIncome: 120_000, rate: 0.125, taxComponent: 15_000});
  assert.equal(calculate({approvedPercent: 15}).taxComponent, 18_000);
});

test('an explicit exemption applies to its covered income', () => {
  assert.deepEqual(calculate({decision: 'exemption', approvedPercent: null}),
    {coveredIncome: 120_000, rate: 0, taxComponent: 0});
  assert.equal(calculate({decision: 'exemption'}), null);
});

test('no calculation follows from an unverified or pending decision or unusable inputs', () => {
  for (const fields of [{verified: false}, {decision: ''}, {coveredIncome: -1}, {coveredIncome: Infinity},
    {approvedPercent: 0}, {approvedPercent: 15.01}, {approvedPercent: undefined}, {approvedPercent: '12.5'}]) {
    assert.equal(calculate(fields), null);
  }
});
