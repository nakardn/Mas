import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {advanceOrder,advanceOrder2026,advanceOrderCSV,ADVANCE_ORDER_2026,ADVANCE_ORDER_SOURCE} from '../dist/advance-order.mjs';
const original=(extra={})=>({year:2026,mode:'scenario',method:'fixed-175a',branch:'original',determiningYear:2024,basisTax:100000,basisRecord:'Constructed tax basis',orderRecord:'Explicit applicability assumption',scopeVerified:true,basisVerified:true,orderVerified:true,...extra});
const filed=(extra={})=>original({branch:'filed-2025',returnYear:2025,filingYear:2026,returnTax:120000,currentAnnualAdvances:110000,filingRecord:'Constructed 2026 filing',floorRecord:'Constructed comparable floor',filingVerified:true,floorVerified:true,...extra});
test('Actual annual order table and publication are immutable and distinct from final income-tax rates',()=>{assert.equal(ADVANCE_ORDER_2026.published,'2026-01-01');assert.equal(ADVANCE_ORDER_2026.gazette,12187);assert.deepEqual(ADVANCE_ORDER_2026.rates,[{through:2021,percent:27},{year:2022,percent:18},{year:2023,percent:13},{year:2024,percent:10}]);assert.throws(()=>{ADVANCE_ORDER_2026.rates[0].percent=0;});});
test('Each determining-year cohort adds a percentage of the fixed advance',()=>{for(const[y,p,m,a]of [[2020,27,12700,127000],[2021,27,12700,127000],[2022,18,11800,118000],[2023,13,11300,113000],[2024,10,11000,110000]]){const r=advanceOrder2026(original({determiningYear:y}));assert.equal(r.ratePercent,p);assert.equal(r.baseMonthlyReference,10000);assert.equal(r.monthlyOrderReference,m);assert.equal(r.annualOrderReference,a);}});
test('Small charges keep fractions rather than premature cent rounding',()=>{const r=advanceOrder2026(original({basisTax:.01,determiningYear:2021}));assert.equal(r.baseMonthlyReference,.001);assert.equal(r.monthlyOrderReference,.00127);assert.equal(r.annualOrderReference,.0127);});
test('Largest supported input preserves the correct annual and monthly equivalents',()=>{const r=advanceOrder2026(original({basisTax:1e9,determiningYear:2021}));assert.equal(r.annualOrderReference,1270000000);assert.equal(r.monthlyOrderReference,127000000);});
test('Unlisted determining years are unresolved rather than assigned zero uplift',()=>{for(const y of [2025,2026]){const r=advanceOrder2026(filed({determiningYear:y}));assert.equal(r.ratePercent,null);assert.equal(r.monthlyOrderReference,null);assert.equal(r.comparisonAnnualTarget,null);assert.equal(r.stage,'determining-year-not-enumerated');}});
test('2025 return is increased by five percent and compared on a like basis',()=>{const r=advanceOrder2026(filed());assert.equal(r.returnUpliftReference,126000);assert.equal(r.returnMonthlyReference,12600);assert.equal(r.returnIncreaseCondition,true);assert.equal(r.comparisonAnnualTarget,126000);assert.equal(r.comparisonMonthlyTarget,12600);assert.equal(r.increaseReference,16000);assert.equal(r.orderFloorBinds,false);});
test('Order floor binds when the active return comparison falls below the original order amount',()=>{const r=advanceOrder2026(filed({returnTax:100000,currentAnnualAdvances:90000}));assert.equal(r.returnUpliftReference,105000);assert.equal(r.returnIncreaseCondition,true);assert.equal(r.orderFloorBinds,true);assert.equal(r.comparisonAnnualTarget,110000);assert.equal(r.comparisonMonthlyTarget,11000);assert.equal(r.increaseReference,20000);});
test('Equality does not create the positive increase required by 180(b)(1)',()=>{const r=advanceOrder2026(filed({returnTax:100000,currentAnnualAdvances:105000}));assert.equal(r.returnIncreaseCondition,false);assert.equal(r.stage,'return-increase-condition-not-met');assert.equal(r.comparisonAnnualTarget,null);assert.equal(r.increaseReference,null);});
test('A floor alone does not activate an otherwise inactive return increase',()=>{const r=advanceOrder2026(filed({returnTax:80000,currentAnnualAdvances:90000}));assert.equal(r.annualOrderReference,110000);assert.equal(r.returnIncreaseCondition,false);assert.equal(r.orderFloorBinds,null);assert.equal(r.comparisonMonthlyTarget,null);});
test('The enacted 2025 order uses its own cohort rates, 3% return uplift and floor',()=>{
 const historical=patch=>original({year:2025,...patch});
 for(const [determiningYear,rate] of [[2020,29],[2021,21],[2022,12],[2023,7],[2024,null]]){
  assert.equal(advanceOrder(historical({determiningYear})).ratePercent,rate);
 }
 const p=filed({year:2025,branch:'filed-2024',returnYear:2024,filingYear:2025,determiningYear:2023,returnTax:100000,currentAnnualAdvances:90000});
 const r=advanceOrder(p);
 assert.equal(r.returnUpliftReference,103000);
 assert.equal(r.orderFloorBinds,true);
 assert.equal(r.comparisonMonthlyTarget,10700);
 assert.match(advanceOrderCSV(r),/"2024 return after 3% increase","103000"/);
 assert.throws(()=>advanceOrder({...p,returnYear:2025}),/preceding-year/);
 assert.throws(()=>advanceOrder({...p,year:2027}),/2025 or 2026/);
});
test('Wrong return cohorts, method and advance years are rejected',()=>{for(const patch of [{year:2025},{method:'turnover'},{branch:'other'},{mode:'unknown'}])assert.throws(()=>advanceOrder2026(original(patch)));for(const patch of [{returnYear:2024},{filingYear:2025},{returnYear:2026}])assert.throws(()=>advanceOrder2026(filed(patch)));});
test('Scope, basis, order, filing and floor facts are separately required',()=>{for(const k of ['scopeVerified','basisVerified','orderVerified'])for(const v of [false,undefined,'yes'])assert.throws(()=>advanceOrder2026(original({[k]:v})));for(const k of ['filingVerified','floorVerified'])assert.throws(()=>advanceOrder2026(filed({[k]:false})));});
test('Year and monetary input validation rejects malformed values and subcent inputs',()=>{for(const y of [1899,2027,2024.5,'2024',NaN])assert.throws(()=>advanceOrder2026(original({determiningYear:y})));for(const k of ['basisTax','returnTax','currentAnnualAdvances'])for(const v of [-1,Infinity,NaN,'100',.001,1e9+1])assert.throws(()=>advanceOrder2026(filed({[k]:v})));});
test('Actual records require references rather than inheriting scenario assumptions',()=>{for(const k of ['basisRecord','orderRecord','filingRecord','floorRecord'])for(const v of ['',undefined,' '.repeat(3),'x'.repeat(241)])assert.throws(()=>advanceOrder2026(filed({mode:'records',[k]:v})));assert.equal(advanceOrder2026(filed({mode:'records'})).mode,'records');});
test('Zero tax is allowed without inventing a bill or a positive increase',()=>{const r=advanceOrder2026(filed({basisTax:0,returnTax:0,currentAnnualAdvances:0}));assert.equal(r.monthlyOrderReference,0);assert.equal(r.returnIncreaseCondition,false);assert.equal(r.comparisonAnnualTarget,null);});
test('Calculator preserves inputs and never grants a demand, change, cash payment or deadline',()=>{const p=filed(),before=structuredClone(p),r=advanceOrder2026(p);assert.deepEqual(p,before);for(const k of ['actualDemand','actualChange','actualCashDue','finalTax','refund','paymentDeadline'])assert.equal(r[k],null);assert.equal(r.officialSubmission,false);});
test('CSV retains the selected rate, floor sequence, source, unresolved outputs and formula-safe records',()=>{const csv=advanceOrderCSV(advanceOrder2026(filed({basisRecord:'=FORMULA("x")'})));assert.ok(csv.startsWith('\uFEFF'));assert.ok(csv.includes("'=FORMULA("));assert.ok(csv.includes('"Order rate percent","10"'));assert.ok(csv.includes('"actualDemand","Not determined"'));assert.ok(csv.includes(ADVANCE_ORDER_SOURCE));assert.ok(csv.includes('"2025 return after 5% increase","126000"'));});
test('Retained official order bytes match source provenance and actual two-page review',()=>{const m=JSON.parse(readFileSync(new URL('../research/advance-instruments/sources.json',import.meta.url))).find(x=>x.file==='dist/legal/evidence/advance-order-2026.pdf'),b=readFileSync(new URL('../dist/legal/evidence/advance-order-2026.pdf',import.meta.url));assert.equal(b.length,m.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),m.sha256);assert.deepEqual(m.readPages,[1,2]);assert.equal(m.pageCount,2);});

test('An assessment year transfers to the order in records mode and clears prior basis assumptions',async()=>{
 const {useAssessmentYearForOrder}=await import('../dist/advance-order-workspace.mjs');
 const fields={
  'ao-mode':{value:'scenario',dispatchEvent(event){assert.equal(event.type,'change');assert.equal(this.value,'records');}},
  'ao-determiningYear':{value:'2024'},'ao-basisTax':{value:'100000'},'ao-basisRecord':{value:'Example'},
  'ao-orderRecord':{value:'Previous order'},'ao-returnTax':{value:'1'},'ao-currentAnnualAdvances':{value:'2'},'ao-filingRecord':{value:'Old filing'},'ao-floorRecord':{value:'Old floor'},
  orderResult:{hidden:false},orderPlaceholder:{hidden:true},orderStatus:{textContent:''},
  orderForm:{querySelectorAll(){return [confirmation];}}
 };
 const confirmation={checked:true};
 const previousDocument=globalThis.document,previousLocation=globalThis.location;
 globalThis.document={getElementById:id=>fields[id]};
 globalThis.location={hash:'#year-end/advance-basis/determining'};
 try{
  useAssessmentYearForOrder(2025);
  assert.equal(fields['ao-determiningYear'].value,'2025');
  assert.equal(fields['ao-basisTax'].value,'');
  assert.equal(fields['ao-basisRecord'].value,'');
  assert.equal(confirmation.checked,false);
  assert.equal(fields.orderResult.hidden,true);
  assert.equal(globalThis.location.hash,'#year-end/advance-order/rates');
  fields['ao-mode'].dispatchEvent=function(event){assert.equal(event.type,'change');assert.equal(this.value,'scenario');};
  useAssessmentYearForOrder(2024,{mode:'scenario',selectedBase:75000,label:'Illustration'});
  assert.equal(fields['ao-mode'].value,'scenario');
  assert.equal(fields['ao-basisTax'].value,'75000');
  assert.match(fields['ao-basisRecord'].value,/scenario.*Illustration/);
  for(const key of ['orderRecord','returnTax','currentAnnualAdvances','filingRecord','floorRecord'])assert.equal(fields['ao-'+key].value,'');
  assert.equal(confirmation.checked,false);
 }finally{
  globalThis.document=previousDocument;
  globalThis.location=previousLocation;
 }
});

test('Only resolved determining-year bases accepted by the order are transferable',async()=>{
 const {canTransferAdvanceBasis}=await import('../dist/advance-order.mjs');
 const basis={kind:'determining',selectedBase:75000.25};
 assert.equal(canTransferAdvanceBasis(basis,2024),true);
 assert.equal(canTransferAdvanceBasis({...basis,selectedBase:0},2024),true);
 assert.equal(canTransferAdvanceBasis({...basis,selectedBase:null},2024),false);
 assert.equal(canTransferAdvanceBasis({...basis,selectedBase:1.001},2024),false);
 assert.equal(canTransferAdvanceBasis({...basis,kind:'revision'},2024),false);
 assert.equal(canTransferAdvanceBasis(basis,null),false);
});
