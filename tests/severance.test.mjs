import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {backwardGrantRequest,backwardGrantWindow,grantBackwardCoveredYears,severanceGrant,grantForwardSchedule,grantBackwardSchedule,severanceReturn2025,severanceReferralChecklist} from '../dist/severance.mjs';

test('Form 161 Part C.2 checks for more than three calendar months and handles shorter months', () => {
  const check = (retirementDate, submissionDate) => severanceReferralChecklist({retirementDate, submissionDate});
  assert.deepEqual(check('2025-11-30','2026-02-27'), {reference:'2026-02-28',comparison:'before',currentFundBalanceRequired:false});
  assert.deepEqual(check('2025-11-30','2026-02-28'), {reference:'2026-02-28',comparison:'on',currentFundBalanceRequired:false});
  assert.deepEqual(check('2025-11-30','2026-03-01'), {reference:'2026-02-28',comparison:'after',currentFundBalanceRequired:true});
  assert.equal(check('2023-11-30','2024-02-29').reference,'2024-02-29');
  assert.throws(() => check('2025-11-30','2025-11-29'), /on or after/);
  assert.throws(() => check('2025-11-30','2026-02-29'), /valid/);
});
import {grantExportRows} from '../dist/severance-workspace.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {FORMS,SOURCES} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
const grant=p=>severanceGrant({scopeVerified:true,lastSalary:7000,serviceYears:10,employer:30000,funds:70000,other:20000,...p});
const spread=p=>grantForwardSchedule({scopeVerified:true,year:2026,serviceYears:12,taxable:60000,...p});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('A backward grant request uses the receipt tax year and the verified filing duty',()=>{
 const prepare=(submissionDate,filingDuty)=>backwardGrantRequest({receiptYear:2020,submissionDate,filingDuty});
 assert.equal(prepare('2020-12-31','required').channel,'coordination');
 assert.equal(prepare('2021-01-01','required').channel,'annual-return');
 assert.equal(prepare('2021-01-01','required').returnForm,'1301');
 assert.equal(prepare('2026-12-31','required').refundWindow,null);
 assert.equal(prepare('2026-12-31','unknown').channel,'review-duty');
 const boundary=prepare('2026-12-31','voluntary');
 assert.equal(boundary.channel,'refund-claim');
 assert.equal(boundary.returnForm,'1301');
 assert.deepEqual(boundary.refundWindow,{year:2020,deadline:'2026-12-31',status:'open'});
 assert.equal(prepare('2027-01-01','voluntary').refundWindow.status,'closed');
 assert.throws(()=>prepare('2019-12-31','voluntary'),/precede/);
 assert.throws(()=>prepare('2026-02-30','voluntary'),/valid submission date/);
 assert.equal(backwardGrantRequest({receiptYear:2025,submissionDate:'2026-03-01',filingDuty:'voluntary'}).returnForm,'1301');
 assert.equal(backwardGrantRequest({receiptYear:2026,submissionDate:'2027-03-01',filingDuty:'voluntary'}).returnForm,'year-specific');
});
const grantReturn=fields=>severanceReturn2025({route:'unspread',spouse:'registered',taxable:17825.25,verified:true,...fields});
test('The 2025 grant return fields match the printed form for both treatment and spouse columns',()=>{
 for(const [route,spouse,item,field] of [
  ['unspread','registered','5a','258'],
  ['unspread','other','5a','272'],
  ['forward-approved','registered','5b','358'],
  ['forward-approved','other','5b','372'],
 ]){
  const record=grantReturn({route,spouse});
  assert.equal(record.year,2025);
  assert.deepEqual(record.income,{item,field,amount:17825.25});
  assert.equal(record.withholding,null);
 }
});
test('The 2025 grant reference distinguishes attributable withholding, an unknown field and a blank amount',()=>{
 assert.deepEqual(grantReturn({withheld:880}).withholding,{item:null,field:null,amount:880});
 assert.deepEqual(grantReturn({withheld:880,certificateField:'042'}).withholding,{item:'84',field:'042',amount:880});
 assert.deepEqual(grantReturn({withheld:0,certificateField:'040'}).withholding,{item:'87',field:'040',amount:0});
 assert.equal(grantReturn({certificateField:'040'}).withholding,null);
 assert.deepEqual(grantReturn({route:'forward-approved',withheld:900,certificateField:'042'}).withholding,{item:'87',field:'040',amount:900});
});
test('The 2025 grant reference requires confirmed records for a covered route and valid amounts',()=>{
 assert.throws(()=>grantReturn({verified:false}),/Verify/);
 assert.throws(()=>grantReturn({route:'backward-approved'}),/Choose/);
 assert.throws(()=>grantReturn({spouse:'unknown'}),/Choose/);
 for(const invalid of [-1,'500',NaN,Infinity]){
  assert.throws(()=>grantReturn({taxable:invalid}),/taxable grant amount/);
  assert.throws(()=>grantReturn({withheld:invalid}),/Tax withheld/);
 }
});
// Constructed money cases from independently checked formula/table evidence.
test('One grant across three payers has one ordinary maximum, not three exemptions',()=>{const r=grant();near(r.total,120000);near(r.statutoryMaximum,70000);near(r.authorityMaximum,105000);near(r.exempt,105000);near(r.taxable,15000);assert.equal(r.approved,false);});
test('Statutory starting amount stays distinct from ordinary150% method',()=>{const r=grant({basis:'statutory'});near(r.perYear,7000);near(r.exempt,70000);near(r.taxable,50000);});
test('The2025/2026 annual cap binds above the salary threshold',()=>{for(const year of [2025,2026]){const r=grant({year,lastSalary:20000,employer:60000,funds:140000,other:0});near(r.authorityCapacity,137500);near(r.statutoryCapacity,137500);near(r.taxable,62500);}});
test('Actual grant and fractional verified service bound relief without whole-year truncation',()=>{const r=grant({lastSalary:8000,serviceYears:2.5,employer:15000,funds:20000,other:0});near(r.exempt,30000);near(r.taxable,5000);const d=grant({serviceYears:183/365});near(d.capacity,10500*183/365);const small=grant({employer:5000,funds:0,other:0});near(small.exempt,5000);near(small.unusedCapacity,100000);});
test('Smaller illustrative exemption preserves total; no negative tax or approval inferred',()=>{for(const claim of [0,40000,105000]){const r=grant({claim});near(r.exempt,claim);near(r.exempt+r.taxable,r.total);near(r.unclaimedMaximum,105000-claim);}assert.throws(()=>grant({claim:105000.01}),/exceeds/);const z=grant({employer:0,funds:0,other:0});near(z.exempt,0);near(z.taxable,0);});
test('Grant inputs reject unsupported years, missing verification and malformed values',()=>{assert.throws(()=>severanceGrant(),/Verify/);for(const year of [2024,2027,'2026',NaN])assert.throws(()=>grant({year}));for(const k of ['lastSalary','employer','funds','other','claim'])for(const v of [-1,Infinity,NaN,'1',1e9+1])assert.throws(()=>grant({[k]:v}));for(const serviceYears of [0,-1,81,NaN,'10'])assert.throws(()=>grant({serviceYears}));assert.throws(()=>grant({lastSalary:0}));assert.throws(()=>grant({basis:'death'}));assert.throws(()=>grant({employer:1e9,funds:1e9}));});
// Circular2/2022 PDF6 independently prints these work-year -> count examples.
for(const [years,count]of [[12,3],[32,6],[15,4],[21,5]])test(`Published circular count: ${years} working years -> ${count} allocation years`,()=>{const r=spread({serviceYears:years});assert.equal(r.years,count);near(r.rows.reduce((a,b)=>a+b.amount,0),60000);assert.deepEqual(r.rows.map(x=>x.year),Array.from({length:count},(_,i)=>2026+i));assert.equal(r.taxCalculated,false);assert.equal(r.approved,false);});
test('Half-up rounding is preserved on both sides of the boundary and capped',()=>{assert.equal(spread({serviceYears:9.9999}).years,2);assert.equal(spread({serviceYears:10}).years,3);assert.equal(spread({serviceYears:26}).years,6);});
test('Six-year source conflict blocks an unsupported schedule; below6 has no ordinary forward route',()=>{const r=spread({serviceYears:6});assert.equal(r.status,'review');assert.deepEqual(r.rows,[]);assert.match(r.reason,/Circular 2\/2022/);assert.match(r.reason,/Form 116ג/);assert.equal(spread({serviceYears:5.9999}).status,'unavailable');assert.equal(spread({serviceYears:6.0001}).years,2);});
test('The six-year comparison preserves both readings without returning an operative schedule',()=>{
 const example=spread({serviceYears:6,taxable:17500});
 assert.deepEqual(example.boundaryComparison,{
  ifApproved:{annualAmount:8750,rows:[{year:2026,amount:8750},{year:2027,amount:8750}],reportYears:[2026,2027]},
  receiptYearOnly:{year:2026,amount:17500},
 });
 assert.deepEqual(example.rows,[]);
 assert.deepEqual(example.reportYears,[]);
 assert.equal(example.boundaryComparison.ifApproved.rows.length,2);
 const late=spread({serviceYears:6,start:'late',lateRetirementVerified:true});
 assert.deepEqual(late.boundaryComparison.ifApproved.reportYears,[2026,2027,2028]);
 const defer=spread({serviceYears:6,start:'defer'});
 assert.deepEqual(defer.boundaryComparison.ifApproved.rows,[{year:2027,amount:60000}]);
 const exportRows=grantExportRows(grant(),example);
 assert.ok(exportRows.some(row=>row[0]==='Receipt year only, without spreading'&&row[1]===2026&&row[2]===17500));
 assert.ok(exportRows.some(row=>row[0]==='If forward spreading is approved'&&row[1]===2027&&row[2]===8750));
 assert.equal(exportRows.some(row=>row[0]==='Annual-return years'),false);
});
test('Deferred start distinguishes late-retirement preservation from surrender of one year',()=>{const late=spread({start:'late',lateRetirementVerified:true}),defer=spread({start:'defer'});assert.deepEqual(late.rows.map(x=>x.year),[2027,2028,2029]);assert.deepEqual(defer.rows.map(x=>x.year),[2027,2028]);near(late.annualAmount,20000);near(defer.annualAmount,30000);assert.deepEqual(late.reportYears,[2026,2027,2028,2029]);assert.deepEqual(defer.reportYears,[2026,2027,2028]);assert.throws(()=>spread({start:'late'}),/Verify/);});
test('Forward schedule requires its own verified scope and retains zero status',()=>{assert.throws(()=>spread({scopeVerified:false}));assert.throws(()=>spread({start:'backward'}));assert.throws(()=>spread({taxable:-1}));assert.throws(()=>spread({year:2027}));assert.throws(()=>spread({serviceYears:'12'}));const r=spread({taxable:0});assert.equal(r.status,'zero');assert.deepEqual(r.rows,[]);});
test('Backward spreading uses covered work years and caps the receipt-year window at six',()=>{
 const inputs={year:2026,taxable:15000,scopeVerified:true};
 const six=grantBackwardSchedule({...inputs,firstWorkYear:2017});
 assert.deepEqual(six.rows,Array.from({length:6},(_,i)=>({year:2021+i,amount:2500})));
 assert.deepEqual(six.priorEvidenceYears,[2021,2022,2023,2024,2025]);
 assert.equal(six.approved,false);
 const short=grantBackwardSchedule({...inputs,year:2025,firstWorkYear:2023,taxable:5000});
 assert.deepEqual(short.rows.map(row=>row.year),[2023,2024,2025]);
 near(short.rows.reduce((total,row)=>total+row.amount,0),5000);
 const one=grantBackwardSchedule({...inputs,firstWorkYear:2026});
 assert.deepEqual(one.rows,[{year:2026,amount:15000}]);
 assert.deepEqual(one.priorEvidenceYears,[]);
});
test('Backward export distinguishes prior income records from annual-return obligations',()=>{
 const r=grant();
 const s=grantBackwardSchedule({year:r.year,firstWorkYear:2024,taxable:r.taxable,scopeVerified:true});
 const rows=new Map(grantExportRows(r,s));
 assert.equal(rows.get('Allocation direction'),'Backward');
 assert.equal(rows.get('Prior-year income evidence'),'2024, 2025');
 assert.equal(rows.get('Receipt year for the request'),2026);
 assert.equal(rows.has('Annual-return years'),false);
 assert.equal(rows.get(2026),5000);
 const input={year:2026,firstWorkYear:2024,taxable:0,scopeVerified:true};
 assert.equal(grantBackwardSchedule(input).status,'zero');
 assert.throws(()=>grantBackwardSchedule({...input,scopeVerified:false}),/Verify/);
 for(const firstWorkYear of [2027,2024.5,'2024',NaN])assert.throws(()=>grantBackwardSchedule({...input,firstWorkYear}),/first verified work tax year/);
});
test('A separately verified grant spreads only over selected work years in the receipt window',()=>{
 const fields={receiptYear:2026,taxable:36000,workYears:[2024,2021,2022],scopeVerified:true};
 const result=grantBackwardCoveredYears(fields);
 assert.deepEqual(backwardGrantWindow(2026),[2021,2022,2023,2024,2025,2026]);
 assert.deepEqual(result.rows,[{year:2021,amount:12000},{year:2022,amount:12000},{year:2024,amount:12000}]);
 assert.deepEqual(result.priorEvidenceYears,[2021,2022,2024]);
 assert.equal(result.approved,false);
 assert.deepEqual(fields.workYears,[2024,2021,2022]);
 assert.deepEqual(grantBackwardCoveredYears({...fields,workYears:[2026,2025]}).priorEvidenceYears,[2025]);
 assert.equal(grantBackwardCoveredYears({...fields,workYears:[]}).status,'unavailable');
 assert.equal(grantBackwardCoveredYears({...fields,taxable:0}).status,'zero');
 for(const workYears of [[2020],[2027],[2024,2024],['2024']]){
  assert.throws(()=>grantBackwardCoveredYears({...fields,workYears}),/receipt-year window/);
 }
 assert.throws(()=>grantBackwardCoveredYears({...fields,scopeVerified:false}),/Verify/);
 assert.throws(()=>backwardGrantWindow(2022),/2023/);
});
test('CSV keeps all inputs, comparison bases, limits and selected allocation without granting approval',()=>{const r=grant(),s=spread({taxable:r.taxable}),rows=grantExportRows(r,s),m=new Map(rows);assert.equal(m.get('Illustrative exempt portion'),105000);assert.equal(m.get('Taxable grant income; not tax bill'),15000);assert.equal(m.get('Tax projection'),false);assert.equal(m.get('Annual-return years'),'2026, 2027, 2028');assert.match(m.get('Scope'),/prior continuity/);assert.match(m.get('Law'),/^https:\/\/www.btl.gov.il/);const conflict=new Map(grantExportRows(r,spread({serviceYears:6})));assert.match(conflict.get('Unresolved question / route limit'),/six service years/);});
test('The component is reachable from sections8/9 and the departure path; comprehensive flags remain pending',async()=>{for(const number of ['8','9']){assert.equal(SECTION_GUIDES[number].status,'partial');assert.ok(SECTION_GUIDES[number].links.some(x=>x[1]==='year-end/severance'));}assert.ok(READING_PATHS.some(x=>x.id==='leaving-work'&&x.sections.includes('9א')));const p=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url)));for(const e of p.entries){assert.equal(e.comprehensiveLegalReview,'pending');assert.equal(e.comprehensiveEffectiveDateReview,'pending');assert.equal(e.comprehensiveRegulationsReview,'pending');}});
test('Retained ordinary-grant and spreading source/proof bytes match the reviewed record',async()=>{for(const folder of ['severance-source','severance-spreading']){const manifest=JSON.parse(await readFile(new URL(`../research/${folder}/sources.json`,import.meta.url)));for(const s of manifest.sources){const b=await readFile(new URL('../'+s.path,import.meta.url));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);for(const p of s.proofs){const png=await readFile(new URL('../'+p.path,import.meta.url));assert.equal(createHash('sha256').update(png).digest('hex'),p.sha256);}}}});
test('Departure finder exposes the distinct116ג request and current161; retained public copies match research',async()=>{assert.deepEqual(filterForms(FORMS,{goal:'leave'}).map(x=>x.id),['106','161','116ג']);assert.match(SOURCES.grantSpreading.note,/circular2\/2022/);const manifest=JSON.parse(await readFile(new URL('../dist/legal/severance-sources.json',import.meta.url)));assert.equal(manifest.sources.length,8);assert.equal(new Set(manifest.sources.map(x=>x.id)).size,8);for(const [name,id]of [['form161','form161'],['form116c','form116c'],['circular2-2022','circular2-2022'],['enlargement2018','enlargement2018']]){const b=await readFile(new URL(`../dist/legal/evidence/severance-${name}.pdf`,import.meta.url));assert.equal(createHash('sha256').update(b).digest('hex'),manifest.sources.find(x=>x.id===id).sha256);}});
