import test from 'node:test';
import assert from 'node:assert/strict';
import {resourceLevyLedger} from '../dist/resource-levy.mjs';

const payment = {kind:'payment',date:'2025-12-31',amount:1000.01};
const refund = {kind:'refund',date:'2026-01-01',amount:250.25};

test('levy ledger keeps payments and refunds in their actual tax years',()=>{
 const rows=resourceLevyLedger({confirmed:true,movements:[refund,payment,{...payment,amount:30.24}]});
 assert.deepEqual(rows,[
  {year:2025,deduction:1030.25,businessIncome:0,netTaxableChange:-1030.25},
  {year:2026,deduction:0,businessIncome:250.25,netTaxableChange:250.25},
 ]);
});

test('a refund from the same year remains separate from the deduction',()=>{
 const rows=resourceLevyLedger({confirmed:true,movements:[payment,{...refund,date:'2025-02-01'}]});
 assert.deepEqual(rows,[{year:2025,deduction:1000.01,businessIncome:250.25,netTaxableChange:-749.76}]);
 assert.throws(()=>resourceLevyLedger({confirmed:true,movements:[{...payment,date:'2027-01-01'}]}), /tax years/);
 assert.throws(()=>resourceLevyLedger({confirmed:true,movements:[{...payment,kind:'unpaid'}]}), /payment or refund/);
 assert.throws(()=>resourceLevyLedger({confirmed:false,movements:[payment]}), /Confirm/);
});
