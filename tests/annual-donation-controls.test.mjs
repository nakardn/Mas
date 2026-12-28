import test from 'node:test';
import assert from 'node:assert/strict';
import {syncAnnualDonationBalances} from '../dist/annual-workspace.mjs';

test('Prior-donation controls disable unselected balances and do not invalidate an unused zero row',()=>{
 const previous=globalThis.document,enabled={checked:false},claimYear={value:'2026'},verification={disabled:true,required:false};
 const rows=[2025,2024,2023].map(year=>{
  const yearInput={value:String(year)},amount={value:'0'};
  return {yearInput,amount,querySelector:selector=>selector==='[data-annual-donation-year]'?yearInput:amount};
 });
 const fields={hidden:true,querySelectorAll:()=>[verification,...rows.flatMap(r=>[r.yearInput,r.amount])]},ids={reconcileCarryEnabled:enabled,reconcileYear:claimYear,reconcileCarryFields:fields};
 globalThis.document={getElementById:id=>ids[id],querySelectorAll:()=>rows};
 try{
  syncAnnualDonationBalances();assert.equal(fields.hidden,true);assert.equal(verification.disabled,true);assert.equal(verification.required,false);
  enabled.checked=true;syncAnnualDonationBalances();assert.equal(fields.hidden,false);assert.equal(verification.disabled,false);assert.equal(verification.required,true);
  for(const row of rows){assert.equal(row.yearInput.required,false);assert.equal(row.yearInput.max,'');assert.equal(row.amount.required,true);assert.equal(row.amount.disabled,false);}
  rows[0].amount.value='6000';syncAnnualDonationBalances();assert.equal(rows[0].yearInput.required,true);assert.equal(rows[0].yearInput.max,'2025');
  claimYear.value='2025';syncAnnualDonationBalances();assert.equal(rows[0].yearInput.value,'2025','An old input is not silently relabelled.');assert.equal(rows[0].yearInput.max,'2024','The active row now requires year reconciliation.');assert.equal(rows[1].yearInput.max,'','Zero rows cannot block a different claim year.');
  enabled.checked=false;syncAnnualDonationBalances();assert.equal(fields.hidden,true);for(const input of fields.querySelectorAll())assert.equal(input.disabled,true);
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});
