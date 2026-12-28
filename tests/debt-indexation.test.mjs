import assert from 'node:assert/strict';
import test from 'node:test';
import {shareholderIndexationCeiling} from '../dist/debt-indexation.mjs';

const example = () => Array.from({length:12}, (_,i) => ({
  balance:['100000','120000'][i] ?? '90000',
  cpiRise:['3','2','1'][i] ?? '0',
}));

test('The ceiling uses the first balance and signed changes at their own CPI rates', () => {
  const result = shareholderIndexationCeiling(example());
  assert.equal(result.total, 3100);
  assert.deepEqual(result.rows.slice(0,3), [
    {change:100000, contribution:3000}, {change:20000, contribution:400}, {change:-30000, contribution:-300},
  ]);
});

test('The ceiling accepts a zero credit balance and retains precision until display', () => {
  const data = example().map(() => ({balance:'0',cpiRise:'0'}));
  data[0] = {balance:'100.01',cpiRise:'0.0001'};
  assert.equal(shareholderIndexationCeiling(data).total, 0.00010001);
});

test('The calculator requires 12 independently entered balances and supported rates', () => {
  assert.equal(shareholderIndexationCeiling(example().slice(1)), null);
  for (const entry of [null,{balance:'-100',cpiRise:'2'},{balance:'100',cpiRise:'-2'},{balance:'',cpiRise:'2'}]) {
    const data = example();
    data[2] = entry;
    assert.equal(shareholderIndexationCeiling(data), null);
  }
});
