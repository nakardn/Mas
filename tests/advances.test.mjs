import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {advanceOffsetPlan,advanceCertificateReview,ownerPaymentAdvanceReduction,ADVANCE_EXAMPLES} from '../dist/advances.mjs';
import {WITHHOLDING_EXPLANATIONS} from '../dist/withholding-explanations.mjs';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {procedurePlan} from '../dist/procedure.mjs';
import {filterForms} from '../dist/planning.mjs';
import {FORMS} from '../dist/data.mjs';
const calc=p=>advanceOffsetPlan({scopeVerified:true,...p}),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} differs from ${b}`);
test('The company advance uses qualifying unused shareholder withholding only after classification and reporting verification',()=>{
 const facts={paidOn:'2026-01-01',advance:1250.75,unusedWithholding:450.2,paymentVerified:true,reportingVerified:true};
 assert.deepEqual(ownerPaymentAdvanceReduction(facts),{applied:450.2,remainingAdvance:800.55,excessForReview:0});
 assert.deepEqual(ownerPaymentAdvanceReduction({...facts,unusedWithholding:1500}),{applied:1250.75,remainingAdvance:0,excessForReview:249.25});
 for (const variation of [{paidOn:'2025-12-31'},{paidOn:'2026-02-29'},{paymentVerified:false},{reportingVerified:false}]){
  assert.equal(ownerPaymentAdvanceReduction({...facts,...variation}),null);
 }
 assert.throws(()=>ownerPaymentAdvanceReduction({...facts,advance:100.005}),/agorot/);
});
test('A §177 certificate check counts copied entries once and shows payment-month withholding separately',()=>{
 const base={alias:'Entry A',kind:'business',withheldOn:'2026-02-28',tax:900.10,used:100.00,evidence:'yes',coveredIncome:'yes'};
 const r=advanceCertificateReview({paymentMonth:'2026-03',records:[
  base,{...base,alias:' entry a '},{...base,alias:'March',withheldOn:'2026-03-01'},
  {...base,alias:'April',withheldOn:'2026-04-01'},{...base,alias:'2025',withheldOn:'2025-12-31'},
  {...base,alias:'Salary',kind:'salary'},{...base,alias:'Unknown',coveredIncome:'unknown'},{...base,alias:'Unwritten',evidence:'no'},
  {...base,alias:'Entire amount used',used:900.10},
 ]});
 assert.equal(r.available,800.10);
 assert.equal(r.currentMonthForReview,800.10);
 assert.equal(r.duplicateCopies,1);
 assert.equal(r.offset,null);
 assert.deepEqual(r.rows.map(row=>row.status),['eligible','cutoff-review','later-month','wrong-year','outside-scope','income-unconfirmed','missing-evidence','already-used']);
 const conflict=advanceCertificateReview({paymentMonth:'2026-03',records:[base,{...base,used:0}]});
 assert.equal(conflict.available,null);
 assert.deepEqual(conflict.conflicts,['entry a']);
 assert.throws(()=>advanceCertificateReview({paymentMonth:'2026-03',records:[{...base,used:1000}]}),/prior use/);
});
test('The certificate preview caps the offset, carries excess and excludes payment-month entries',()=>{
 const prior={alias:'February',kind:'business',withheldOn:'2026-02-28',tax:900.20,used:100.10,evidence:'yes',coveredIncome:'yes'};
 const paymentMonth='2026-03',records=[prior,{...prior,alias:'March',withheldOn:'2026-03-01'}];
 const check=remainingAdvance=>advanceCertificateReview({paymentMonth,records,remainingAdvance});
 assert.deepEqual(check(500.25).offset,{applied:500.25,unused:299.85,remainingAdvance:0});
 assert.deepEqual(check(1000.25).offset,{applied:800.10,unused:0,remainingAdvance:200.15});
 assert.deepEqual(check(0).offset,{applied:0,unused:800.10,remainingAdvance:0});
 assert.throws(()=>check(5.005),/shekels and agorot/);
 assert.equal(advanceCertificateReview({paymentMonth,records:[prior,{...prior,used:0}],remainingAdvance:500.25}).offset,null);
});
test('Constructed carry example: the unused 3000 covers only part of the next advance',()=>{const r=calc(ADVANCE_EXAMPLES.carry);assert.deepEqual(r.rows.map(p=>[p.gross,p.offset,p.cash,p.closingWithholding]),[[5000,5000,0,3000],[5000,4000,1000,0],[5000,1000,4000,0]]);assert.deepEqual([r.grossTotal,r.offsetTotal,r.cashTotal,r.closingWithholding],[15000,10000,5000,0]);});
test('An unused same-year balance is not a computed refund or final tax',()=>{const r=calc(ADVANCE_EXAMPLES.remaining);assert.deepEqual(r.rows.map(p=>p.closingWithholding),[3000,2000]);near(r.cashTotal,0);assert.equal(r.refund,null);assert.equal(r.finalTax,null);assert.equal(r.filesAnything,false);assert.equal(r.calculatesDeadline,false);});
test('Verified fixed demands and equivalent turnover demands yield the same offsets',()=>{const a=calc({periods:[{base:100000,rate:5,newWithholding:3000}]}),b=calc({mode:'fixed',periods:[{advance:5000,newWithholding:3000}]});near(a.grossTotal,b.grossTotal);near(a.offsetTotal,b.offsetTotal);near(a.cashTotal,2000);});
test('Opening unused withholding is consumed once across later periods',()=>{const r=calc({mode:'fixed',openingWithholding:2500,periods:[{advance:1000,newWithholding:0},{advance:1000,newWithholding:0},{advance:1000,newWithholding:0}]});assert.deepEqual(r.rows.map(p=>[p.openingWithholding,p.offset,p.cash]),[[2500,1000,0],[1500,1000,0],[500,500,500]]);near(r.closingWithholding,0);});
test('A later withholding entry is not applied backward to an earlier cash component',()=>{const r=calc({mode:'fixed',periods:[{advance:5000,newWithholding:0},{advance:0,newWithholding:5000}]});near(r.cashTotal,5000);near(r.offsetTotal,0);near(r.closingWithholding,5000);});
test('Zero advances and a verified zero rate preserve the available balance without negative cash',()=>{const r=calc({openingWithholding:100,periods:[{base:100000,rate:0,newWithholding:500},{base:0,rate:5,newWithholding:0}]});near(r.cashTotal,0);near(r.offsetTotal,0);near(r.closingWithholding,600);});
test('Changing verified rates preserves the period-specific demand rather than a single assumed tax rate',()=>{const r=calc({periods:[{base:100000,rate:2,newWithholding:5000},{base:100000,rate:10,newWithholding:1000}]});assert.deepEqual(r.rows.map(p=>[p.gross,p.offset,p.cash,p.closingWithholding]),[[2000,2000,0,3000],[10000,4000,6000,0]]);});
test('Fractional rate/base arithmetic is not rounded before calculating offsets',()=>{const r=calc({periods:[{base:100000,rate:5.123456,newWithholding:1000.001}]});near(r.grossTotal,5123.456);near(r.cashTotal,4123.455);assert.equal(r.rows[0].rate,5.123456);});
test('Advances, eligible withholding and closing balances reconcile over a range of period sequences',()=>{for(const mode of ['fixed','percentage'])for(let k=0;k<25;k++){const periods=Array.from({length:12},(_,i)=>({advance:1000+i*137,base:(1000+i*137)*100,rate:1,newWithholding:(i+k)%4*1500})),r=calc({mode,openingWithholding:k*101,periods});near(r.grossTotal,r.offsetTotal+r.cashTotal);near(r.withholdingTotal,r.offsetTotal+r.closingWithholding);r.rows.forEach((p,i)=>{assert.ok(p.cash>=0&&p.offset>=0&&p.closingWithholding>=0);near(p.available,p.offset+p.closingWithholding);near(p.openingWithholding,i?r.rows[i-1].closingWithholding:r.openingWithholding);});}});
test('Only the chosen demand method is used; inactive fixed/percentage values do not leak in',()=>{const a=calc({mode:'fixed',periods:[{advance:1000,base:999999,rate:99,newWithholding:200}]}),b=calc({mode:'percentage',periods:[{advance:999999,base:10000,rate:10,newWithholding:200}]});near(a.cashTotal,800);near(b.cashTotal,800);assert.equal(a.rows[0].base,null);});
test('Unsupported year/mode, missing confirmation and malformed period arrays are rejected',()=>{assert.throws(()=>advanceOffsetPlan(),/Confirm/);for(const year of [2025,2027,'2026',NaN])assert.throws(()=>calc({year}),/2026/);assert.throws(()=>calc({mode:'salary'}));for(const periods of [[],null,[null],new Array(13).fill({advance:0,newWithholding:0})])assert.throws(()=>calc({mode:'fixed',periods}));});
test('Invalid money and rate values fail rather than producing a plausible advance',()=>{for(const n of [-1,NaN,Infinity,'1000',1e9+1]){assert.throws(()=>calc({openingWithholding:n}));assert.throws(()=>calc({mode:'fixed',periods:[{advance:n,newWithholding:0}]}));assert.throws(()=>calc({mode:'fixed',periods:[{advance:0,newWithholding:n}]}));assert.throws(()=>calc({periods:[{base:n,rate:5,newWithholding:0}]}));}for(const rate of [-1,101,NaN,Infinity,'5'])assert.throws(()=>calc({periods:[{base:1000,rate,newWithholding:0}]}));});
test('Calculating does not mutate the verified input records',()=>{const p={...ADVANCE_EXAMPLES.carry,periods:ADVANCE_EXAMPLES.carry.periods.map(x=>({...x}))},before=JSON.stringify(p);calc(p);assert.equal(JSON.stringify(p),before);});
test('A section 167 withholding assessment has its own route, not the collection or ordinary assessment map',()=>{const p=procedurePlan({stage:'withholding'});assert.match(p.timing,/two weeks/);assert.match(p.timing,/seven-day/);assert.equal(p.showAssessmentMap,false);assert.ok(p.sections.includes('167')&&p.sections.includes('168'));assert.match(p.summary,/section 173/);assert.doesNotMatch(p.timing,/21 days/);const outside=procedurePlan({tax:'vat',stage:'withholding'});assert.deepEqual(outside.sections,[]);});
test('All twenty-eight targeted provisions have scoped guides with distinct limited tools',()=>{assert.equal(Object.keys(WITHHOLDING_EXPLANATIONS).length,28);for(let n=161;n<=181;n++)assert.ok(EXPLANATIONS[String(n)],String(n));for(const n of ['173א','173ב','174א','181א','181ב','181ג','190א'])assert.ok(EXPLANATIONS[n],n);assert.equal(SECTION_GUIDES['177'].status,'partial');assert.equal(SECTION_GUIDES['168'].status,'partial');assert.match(EXPLANATIONS['161'].summary,/Form 161/);});
test('New numerical provision citations locate the corresponding official PDF section starts',async()=>{const pages=JSON.parse(await readFile(new URL('../research/ordinance/official-pages.json',import.meta.url),'utf8'));for(let n=161;n<=181;n++)assert.match(pages[EXPLANATIONS[String(n)].pdfPage-1],new RegExp('(?:^|\\s)'+n+'\\s*\\.'),String(n));});
test('The withholding finder separates recipient certificates, approvals, advance requests and payer reports',()=>{assert.deepEqual(filterForms(FORMS,{goal:'withholding'}).map(f=>f.id),['806','2542','CERT','ADVANCES','2216א','126 / 856','106']);assert.deepEqual(filterForms(FORMS,{query:'856'}).map(f=>f.id),['126 / 856']);assert.deepEqual(filterForms(FORMS,{query:'806'}).map(f=>f.id),['806']);});
test('Captured withholding certificate and reused official annual-guide bytes match the source records',async()=>{const sources=JSON.parse(await readFile(new URL('../research/withholding/sources.json',import.meta.url),'utf8'));assert.equal(sources.length,2);for(const s of sources){const bytes=await readFile(new URL('../research/withholding/'+s.file,import.meta.url));assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert.equal(bytes.length,s.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),s.sha256);}});
