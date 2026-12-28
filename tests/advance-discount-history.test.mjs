import assert from 'node:assert/strict';
import test from 'node:test';
import {historicalAdvanceDiscount,historicalAdvanceRule} from '../dist/advance-discount-history.mjs';

test('Original and amended advance discount rates follow the verified tax years', () => {
  const qualifying = {advance:'10000', conditionsMet:true};
  assert.deepEqual(historicalAdvanceDiscount({...qualifying, year:1986}), {rate:10, discount:1000});
  for (const year of [1987, 1988, 1989]) {
    assert.deepEqual(historicalAdvanceDiscount({...qualifying, year}), {rate:5, discount:500});
  }
  assert.deepEqual(historicalAdvanceDiscount({...qualifying, year:1989, advance:'10.01'}), {rate:5, discount:0.5005});
});

test('The historical illustration stops at repeal and requires qualifying inputs', () => {
  const qualifying = {year:1987, advance:'10000', conditionsMet:true};
  for (const change of [
    {year:1985}, {year:1990}, {year:2026}, {year:1988.5},
    {advance:'0'}, {advance:'1.001'}, {advance:'1e3'}, {conditionsMet:false},
  ]) assert.equal(historicalAdvanceDiscount({...qualifying, ...change}), null);
});

test('Earlier advance discounts use the documented rates and keep the year-specific windows', () => {
  for (const [year,rate] of [[1979,12],[1980,15],[1981,25],[1982,20],[1983,20],[1984,25]]) {
    assert.deepEqual(historicalAdvanceDiscount({year,advance:'10000',conditionsMet:true}),{rate,discount:rate*100});
  }
  assert.match(historicalAdvanceRule(1981).condition,/80 days/);
  assert.match(historicalAdvanceRule(1982).condition,/91 days/);
  assert.match(historicalAdvanceRule(1984).condition,/offset under §177/);
  assert.match(historicalAdvanceRule(1986).condition,/excluded §177/);
  assert.equal(historicalAdvanceRule(1985).rate,null);
  assert.equal(historicalAdvanceRule(1990),null);
});
