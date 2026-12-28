import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {additionalTax,foreignSecurityResult,homeSaleSurchargeBase,INVESTMENT_RULES} from '../dist/investments.mjs';

import {annualEstimate} from '../dist/tax.mjs';
const fixtures=JSON.parse(await readFile(new URL('./investment-fixtures.json',import.meta.url),'utf8'));
const close=(actual,expected,tolerance=.000001)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} != ${expected}`);
test('the 2024 surcharge applies 3% to the total and excludes the later capital-source layer',()=>{
 const inputs={totalTaxable:1_000_000,capitalTaxable:900_000};
 const historical=additionalTax({...inputs,year:2024});
 assert.equal(historical.threshold,721_560);
 close(historical.total,8_353.20);
 assert.equal(historical.capitalExcess,0);
 assert.equal(historical.capitalTax,0);
 close(additionalTax({...inputs,year:2025}).total,11_922);
});
test('the 2024 home-sale check switches thresholds on 16 January',()=>{
 const base={year:2024,saleValue:5_300_000,exempt:false,realGain:750_000};
 assert.equal(homeSaleSurchargeBase({...base,saleDate:'2024-01-15'}).includedGain,750_000);
 assert.equal(homeSaleSurchargeBase({...base,saleDate:'2024-01-16'}).includedGain,0);
 assert.equal(homeSaleSurchargeBase({...base,saleDate:'2024-12-31',saleValue:5_382_285}).includedGain,0);
 assert.equal(homeSaleSurchargeBase({...base,saleDate:'2024-12-31',saleValue:5_382_285.01}).includedGain,750_000);
 for(const saleDate of [undefined,'2025-01-01','2024-02-30']){
  assert.equal(homeSaleSurchargeBase({...base,saleDate}).status,'verify-sale-date');
 }
});
test('A home sale at the enacted value threshold is excluded, while an eligible sale above it contributes the whole real gain',()=>{
 for(const year of [2025,2026]){
  assert.equal(homeSaleSurchargeBase({year,saleValue:5385285,exempt:false,realGain:750000}).includedGain,0);
  assert.equal(homeSaleSurchargeBase({year,saleValue:5385285.01,exempt:false,realGain:750000}).includedGain,750000);
  assert.equal(homeSaleSurchargeBase({year,saleValue:6000000,exempt:true}).includedGain,0);
  assert.equal(homeSaleSurchargeBase({year,saleValue:6000000,realGain:750000}).includedGain,null);
  assert.equal(homeSaleSurchargeBase({year,saleValue:6000000,exempt:false}).includedGain,null);
 }
 assert.throws(()=>homeSaleSurchargeBase({year:2028,saleValue:6000000,exempt:false,realGain:750000}),RangeError);
});
for(const c of fixtures.surcharge.cases)test(`Published Tax Authority surcharge example ${c.example}`,()=>{const r=additionalTax({year:2025,totalTaxable:c.totalTaxable,capitalTaxable:c.capitalTaxable});for(const k of ['generalTax','capitalTax','total'])close(r[k],c[k],fixtures.surcharge.roundingTolerance);});
for(const c of fixtures.fx.cases)test(`Published Tax Authority currency example ${c.example}`,()=>{const r=foreignSecurityResult(c.input);for(const k of ['costILS','proceedsILS','nominal','exemptInflation','taxableGain','eligibleLoss'])close(r[k],c[k]);});
test('Each additional-tax test starts strictly above its own threshold',()=>{const t=721560;close(additionalTax({totalTaxable:t,capitalTaxable:t}).total,0);close(additionalTax({totalTaxable:t+100,capitalTaxable:t}).total,3);close(additionalTax({totalTaxable:t+100,capitalTaxable:t+100}).total,5);});
test('Capital-source income is a subset, never added again to total income',()=>{assert.throws(()=>additionalTax({totalTaxable:100000,capitalTaxable:100001}),RangeError);close(additionalTax({totalTaxable:1500000,capitalTaxable:1100000}).total,30922);});
test('2025 and 2026 share the verified frozen threshold; salary-only 3% agrees with the annual engine',()=>{for(const year of [2025,2026])for(const gross of [0,600000,721560,1000000])close(additionalTax({year,totalTaxable:gross}).generalTax,annualEstimate({year,gross}).surcharge);assert.ok(Object.isFrozen(INVESTMENT_RULES));});
test('Pure currency loss is not turned into an eligible securities loss',()=>{const r=foreignSecurityResult({costForeign:1000,proceedsForeign:1000,purchaseRate:4,saleRate:3});close(r.nominalLoss,1000);close(r.eligibleLoss,0);close(r.excludedLoss,1000);});
test('Price gain can coexist with a nominal loss and zero eligible loss',()=>{const r=foreignSecurityResult({costForeign:1000,proceedsForeign:1100,purchaseRate:4,saleRate:3});close(r.nominal,-700);close(r.taxableGain,0);close(r.eligibleLoss,0);});
test('Unchanged currency reduces the worksheet to the nominal security result',()=>{for(const proceedsForeign of [0,800,1000,1200]){const r=foreignSecurityResult({costForeign:1000,proceedsForeign,purchaseRate:3.5,saleRate:3.5});close(r.taxableGain,Math.max(r.nominal,0));close(r.eligibleLoss,Math.max(-r.nominal,0));}});
test('Gain/loss components conserve the nominal result and never become negative',()=>{for(const proceedsForeign of [0,1,500,900,1000,1200,5000])for(const purchaseRate of [.1,3.4,3.7,10])for(const saleRate of [.1,3.4,3.7,10]){const r=foreignSecurityResult({costForeign:1000,proceedsForeign,purchaseRate,saleRate});close(r.taxableGain+r.exemptInflation,Math.max(0,r.nominal));close(r.eligibleLoss+r.excludedLoss,r.nominalLoss);for(const k of ['taxableGain','exemptInflation','eligibleLoss','excludedLoss'])assert.ok(r[k]>=0,k);}});
test('Invalid bases, unsupported years, zero exchange rates and overflow fail explicitly',()=>{for(const key of ['totalTaxable','capitalTaxable'])for(const value of [-1,NaN,Infinity,'10'])assert.throws(()=>additionalTax({[key]:value}),RangeError);assert.throws(()=>additionalTax({year:2012}),RangeError);const base={costForeign:1000,proceedsForeign:900,purchaseRate:3.7,saleRate:3.4};for(const key of Object.keys(base))for(const value of [-1,NaN,Infinity,'10'])assert.throws(()=>foreignSecurityResult({...base,[key]:value}),RangeError);for(const key of ['costForeign','purchaseRate','saleRate'])assert.throws(()=>foreignSecurityResult({...base,[key]:0}),RangeError);assert.throws(()=>foreignSecurityResult({...base,costForeign:1e308,purchaseRate:1e308}),RangeError);});
test('Captured original worked-example PDFs match the recorded hashes',async()=>{const manifest=JSON.parse(await readFile(new URL('../research/investments/sources.json',import.meta.url),'utf8'));assert.equal(manifest.records.length,2);for(const s of manifest.records){assert.equal(s.captured,true);const bytes=await readFile(new URL('../research/investments/'+s.file,import.meta.url));assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert.equal(bytes.length,s.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),s.sha256);}});
