import assert from 'node:assert/strict';
import test from 'node:test';
import {preferredDividendComposition} from '../dist/preferred-dividend.mjs';

const example = {year: 2000, dividend: 30_000, preferredIncome: 20_000, totalIncome: 80_000, verified: true};
const calculate = changes => preferredDividendComposition({...example, ...changes});

test('section 13א allocates a dividend using the profit-year income ratio', () => {
  assert.deepEqual(calculate(), {share: 0.25, preferred: 7_500, remainder: 22_500});
  assert.deepEqual(calculate({preferredIncome: 0}), {share: 0, preferred: 0, remainder: 30_000});
  assert.deepEqual(calculate({preferredIncome: 80_000}), {share: 1, preferred: 30_000, remainder: 0});
});

test('the historical illustration accepts the application years and requires verified inputs', () => {
  assert.ok(calculate({year: 1962}));
  assert.ok(calculate({year: 2002}));
  for (const year of [1961, 2003, 2000.5, '2000']) assert.equal(calculate({year}), null);
  assert.equal(calculate({verified: false}), null);
});

test('the composition requires finite amounts and a usable profit-year income ratio', () => {
  for (const changes of [{dividend: 0}, {dividend: Infinity}, {totalIncome: 0}, {preferredIncome: -1},
    {preferredIncome: 80_001}, {preferredIncome: NaN}]) assert.equal(calculate(changes), null);
});
