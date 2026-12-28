import test from 'node:test';
import assert from 'node:assert/strict';
import {capitalLossLedger as ledger,capitalLossEligibility as eligibility,capitalLossRows,capitalLossCSV} from '../dist/capital-loss.mjs';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {SOURCES,FORMS} from '../dist/data.mjs';
import {findForms} from '../dist/planning.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} differs from ${b}`);
const loss=(id,kind,amount,source='israel',extra={})=>({id,label:id,kind,amount,source,security:'A',...extra});
const gain=(id,real,inflation=0,source='israel')=>({id,label:id,kind:'capital',real,inflation,source});
const income=(id,kind,amount,rate=25,security='A',source='israel')=>({id,label:id,kind,amount,rate,security,source});
const run=(losses,incomes,extra={})=>ledger({year:2026,losses,incomes,recordsVerified:true,scopeVerified:true,priorReturnsVerified:true,...extra});

test('current securities and carried pools preserve different eligible targets and row-order consequences',()=>{
 const carried=loss('old','carried',20000,'israel',{originYear:2024}),current=loss('new','security',18000);
 const targets=[gain('sale',25000),income('same','interest',8000,35),income('other','dividend',10000,30,'B'),income('bank','deposit',5000),income('pay','business',120000)];
 const a=run([carried,current],targets),b=run([current,carried],targets);
 assert.equal(a.used,33000);assert.equal(a.remaining,5000);assert.equal(a.incomes[1].remaining,0);assert.equal(a.incomes[2].remaining,10000);assert.equal(a.incomes[3].remaining,5000);assert.equal(a.incomes[4].remaining,120000);
 assert.equal(b.used,25000);assert.equal(b.remaining,13000);assert.equal(b.incomes[1].remaining,8000);assert.equal(b.losses.find(r=>r.id==='new').remaining,0);
 assert.equal(a.approvedCarryForward,null);assert.equal(a.finalTax,null);assert.equal(a.taxSaved,null);
});
test('foreign current-securities pool exhausts eligible foreign income before a listed-first domestic gain',()=>{
 const r=run([loss('foreign','security',10000,'foreign'),loss('local','security',12000,'israel',{security:'B'})],[gain('localGain',8000),income('foreignInterest','interest',6000,30,'A','foreign'),gain('foreignGain',7000,0,'foreign'),income('localDividend','dividend',7000,25,'C')]);
 assert.deepEqual(r.steps.map(s=>[s.lossId,s.incomeId,s.lossUsed]),[['foreign','foreignInterest',6000],['foreign','foreignGain',4000],['local','localGain',8000],['local','foreignGain',3000],['local','localDividend',1000]]);
 assert.equal(r.incomes[3].remaining,6000);assert.equal(r.remaining,0);
});
test('foreign carried pool uses only foreign capital first, then domestic capital; no income bypass',()=>{
 const r=run([loss('old','carried',10000,'foreign',{originYear:2006})],[income('foreignDividend','dividend',5000,25,'A','foreign'),gain('localGain',8000),gain('foreignGain',4000,0,'foreign')]);
 assert.deepEqual(r.steps.map(s=>s.incomeId),['foreignGain','localGain']);assert.equal(r.incomes[0].remaining,5000);assert.equal(r.incomes[1].remaining,2000);
});
test('real and taxable inflation of the same asset stay paired before another asset, at 1:3.5',()=>{
 const r=run([loss('pool','other',6000)],[gain('asset1',2000,10500),gain('asset2',4000)]);
 assert.deepEqual(r.steps.map(s=>[s.incomeId,s.component,s.lossUsed,s.incomeOffset]),[['asset1','real',2000,2000],['asset1','inflation',3000,10500],['asset2','real',1000,1000]]);
 assert.equal(r.used,6000);assert.equal(r.incomeOffset,13500);assert.equal(r.incomes[1].remainingReal,3000);
});
test('partial taxable-inflation offset preserves fractions rather than rounding the loss pool',()=>{
 const r=run([loss('fraction','other',100)],[gain('gain',0,100)]);near(r.used,100/3.5);near(r.remaining,100-100/3.5);assert.equal(r.incomes[0].remainingInflation,0);assert.equal(r.incomeOffset,100);
 const rows=capitalLossRows(r);assert.ok(rows.some(row=>row.includes(100/3.5)));
});
test('same security has a distinct rate rule; other-security rate ceiling excludes additional tax',()=>{
 const l=loss('pool','security',1000);
 assert.equal(eligibility(l,income('same','dividend',1000,30)).eligible,true);
 assert.equal(eligibility(l,income('other','dividend',1000,25,'B')).eligible,true);
 assert.equal(eligibility(l,income('other','interest',1000,25.0001,'B')).eligible,false);
 // A verified base rate25 remains25 even if a separate additional-tax layer may apply.
 assert.equal(run([l],[income('other','dividend',1000,25,'B')]).used,1000);
 assert.equal(run([loss('old','carried',1000,'israel',{originYear:2025})],[income('same','dividend',1000,15)]).used,0);
});
test('bank, exempt, ordinary/business and mutual-fund distributions never absorb this loss',()=>{
 const targets=['deposit','exempt','business','fund'].map((kind,i)=>income('i'+i,kind,2000));
 const r=run([loss('pool','security',10000)],targets);assert.equal(r.used,0);assert.equal(r.remaining,10000);assert.equal(r.incomeRemaining,8000);
 assert.equal(run([loss('other','other',10000)],[income('dividend','dividend',1000)]).used,0);
});
test('securities income can be preferred to capital while foreign priority still overrides row order',()=>{
 const a=run([loss('pool','security',1000)],[income('dividend','dividend',1000),gain('sale',1000)]);assert.equal(a.incomes[0].remaining,0);assert.equal(a.incomes[1].remaining,1000);
 const b=run([loss('pool','security',1000,'foreign')],[income('local','dividend',1000),gain('foreign',1000,0,'foreign')]);assert.equal(b.incomes[0].remaining,1000);assert.equal(b.incomes[1].remaining,0);
});
test('zero pools and zero gains do not create offsets or artificial carry use',()=>{
 const r=run([loss('zero','security',0)],[gain('zeroGain',0)]);assert.equal(r.used,0);assert.equal(r.remaining,0);assert.equal(r.steps.length,0);
});
test('strict years, carry reporting and supported origin history are enforced',()=>{
 for(const year of [2024,2027,'2026'])assert.throws(()=>run([loss('l','other',1)],[gain('g',1)],{year}),/2025 and 2026/);
 for(const originYear of [2005,2026,2027,2024.5,'2024'])assert.throws(()=>run([loss('l','carried',1,'israel',{originYear})],[gain('g',1)]),/origins/);
 assert.throws(()=>run([loss('l','carried',1,'israel',{originYear:2024})],[gain('g',1)],{priorReturnsVerified:false}),/reporting/);
 assert.throws(()=>run([loss('l','security',1,'israel',{originYear:2025})],[gain('g',1)]),/Current losses/);
 assert.equal(run([loss('l','carried',1,'israel',{originYear:2024})],[gain('g',1)],{year:2025}).used,1);
});
test('incomplete verification and unsupported, duplicate or malformed rows fail before arithmetic',()=>{
 const l=loss('l','security',1000),g=gain('g',1000);
 for(const field of ['recordsVerified','scopeVerified'])for(const value of [false,'true',1])assert.throws(()=>run([l],[g],{[field]:value}),/Verify/);
 assert.throws(()=>run([],[g]),/1–10/);assert.throws(()=>run([l],[]),/1–10/);
 assert.throws(()=>run([l],[{...g,id:'l'}]),/unique/);
 for(const amount of [-1,NaN,Infinity,'1000',1e12+1])assert.throws(()=>run([{...l,amount}],[g]),/amount/);
 assert.throws(()=>run([{...l,security:''}],[g]),/security key/);assert.throws(()=>run([{...l,source:'unknown'}],[g]),/source/);
 assert.throws(()=>run([{...l,kind:'legacy'}],[g]),/Unknown/);
 assert.throws(()=>run([l],[income('bad','interest',1000,NaN)]),/base rate/);
 assert.throws(()=>run([l],[income('exemptAsRateZero','interest',1000,0)]),/separate exempt/);
});
test('export preserves unrounded allocations and neutralizes formula-like labels',()=>{
 const r=run([loss('pool','other',100,'israel',{label:'=1+1'})],[gain('gain',0,100)]),content=capitalLossCSV(r);
 assert.ok(content.includes('28.571428571428573'));assert.ok(content.includes("'=1+1"));assert.ok(content.includes('not approved carry-forward'));assert.ok(content.includes('Not calculated'));
});
test('retained official sources preserve exact bytes and selected review boundaries',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../research/capital-loss/sources.json',import.meta.url),'utf8'));
 for(const doc of manifest.documents){const data=await readFile(new URL('../research/capital-loss/'+doc.file,import.meta.url));assert.equal(data.length,doc.bytes);assert.equal(createHash('sha256').update(data).digest('hex'),doc.sha256);assert.ok(doc.readPages.includes(4));}
 const retained=await readFile(new URL('../dist/legal/capital-loss-circular-2025.pdf',import.meta.url));assert.equal(createHash('sha256').update(retained).digest('hex'),'9ab261ff65e00be3fdd0d691a4381f5ee9e16f8cfea7dda7de37004e650246ea');
 assert.deepEqual(await readFile(new URL('../dist/legal/form1322-2025-accessible.pdf',import.meta.url)),await readFile(new URL('../research/capital-loss/form1322-2025.pdf',import.meta.url)));
});
test('section92 and the actual reporting route connect to the limited ledger without closing legal reviews',async()=>{
 assert.equal(SECTION_GUIDES['92'].status,'partial');assert.ok(SECTION_GUIDES['92'].links.some(([,route])=>route==='investments/losses'));
 assert.ok(READING_PATHS.some(p=>p.id==='capital-loss'&&p.sections.includes('92')));
 assert.deepEqual(findForms('capital-loss'),['867','1322','1325','1344','1301','135']);assert.ok(SOURCES[FORMS.find(f=>f.id==='1322').source]);
 const plan=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url),'utf8'));const entry=plan.entries.find(e=>e.number==='92');assert.equal(entry.comprehensiveLegalReview,'pending');assert.equal(entry.comprehensiveEffectiveDateReview,'pending');assert.equal(entry.comprehensiveRegulationsReview,'pending');
});
test('multi-pool conservation, no double use, and input immutability across a deterministic portfolio grid',()=>{
 for(let n=1;n<=30;n++){
  const losses=[loss('a','security',n*123.45,'foreign'),loss('b','carried',n*88.7,'israel',{originYear:2020}),loss('c','other',n*21.3)];
  const incomes=[gain('g1',n*37.5,n*12.4),income('i1','interest',n*31,25,'B','foreign'),gain('g2',n*50.3,0,'foreign'),income('d1','dividend',n*90.4,30,'A'),income('bank','deposit',n*12)];
  const input=JSON.stringify({losses,incomes}),r=run(losses,incomes);assert.equal(JSON.stringify({losses,incomes}),input);near(r.lossTotal,r.used+r.remaining);
  for(const l of r.losses){near(l.amount,l.used+l.remaining);near(l.used,r.steps.filter(s=>s.lossId===l.id).reduce((a,s)=>a+s.lossUsed,0));assert.ok(l.remaining>=0);}
  for(const i of r.incomes){near(i.amount,i.offset+i.remaining);near(i.offset,r.steps.filter(s=>s.incomeId===i.id).reduce((a,s)=>a+s.incomeOffset,0));assert.ok(i.remaining>=0);}
  for(const s of r.steps)near(s.incomeOffset,s.lossUsed*s.ratio);
 }
});
