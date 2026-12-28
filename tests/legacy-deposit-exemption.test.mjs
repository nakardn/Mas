import assert from 'node:assert/strict';
import test from 'node:test';
import {legacyIndexedDeposit} from '../dist/legacy-deposit-exemption.mjs';

const example = {opened:'2000-03-01', paid:'2000-09-01', termDays:184,
  principal:10000, openingIndex:100, finalReferenceIndex:104, verified:true};

test('The 1995 formula uses the two verified indices and preserves zero or negative results', () => {
  assert.deepEqual(legacyIndexedDeposit(example), {addition:400});
  assert.deepEqual(legacyIndexedDeposit({...example,finalReferenceIndex:100}), {addition:0});
  assert.deepEqual(legacyIndexedDeposit({...example,finalReferenceIndex:98}), {addition:-200});
});

test('The historical illustration checks dates, term and qualifying inputs', () => {
  assert.equal(legacyIndexedDeposit({...example,opened:'1995-03-01',paid:'1995-04-01',termDays:31}).addition, 400);
  assert.equal(legacyIndexedDeposit({...example,paid:'2002-12-31'}).addition, 400);
  for (const change of [
    {opened:'1995-02-28'}, {paid:'2003-01-01'}, {opened:'2000-02-30'}, {paid:'2000-04-01'},
    {termDays:30}, {termDays:185}, {verified:false}, {openingIndex:0}, {principal:'10000'},
  ]) assert.equal(legacyIndexedDeposit({...example,...change}), null);
});
