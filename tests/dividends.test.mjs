import test from 'node:test';
import assert from 'node:assert/strict';
import {distributionLedger as ledger,distributionCSV} from '../dist/dividends.mjs';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {findForms} from '../dist/planning.mjs';
const row=(id,kind,gross,extra={})=>({id,label:id,kind,gross,source:'israel',...extra});
const run=(rows,extra={})=>ledger({year:2026,rows,recordsVerified:true,scopeVerified:true,...extra});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} differs from ${b}`);
test('ordinary versus established substantial-holder dividends apply distinct fixed rates',()=>{
 assert.equal(run([row('ordinary','ordinary',10000)]).baseTax,2500);assert.equal(run([row('substantial','substantial',10000)]).baseTax,3000);
 assert.equal(run([row('ordinary','ordinary',1000)],{year:2025}).baseTax,250);
});
test('statutory fund labels refer to the fund; holder taxation can be the reverse',()=>{
 const r=run([row('taxedFund','taxable-fund',10000),row('untaxedFund','exempt-fund',10000)]);
 assert.equal(r.gross,20000);assert.equal(r.exempt,10000);assert.equal(r.taxable,10000);assert.equal(r.baseTax,2500);assert.equal(r.rows[0].baseTax,0);assert.equal(r.rows[1].baseTax,2500);
});
test('verified same/other current securities-loss allocations preserve the rate boundary',()=>{
 const ordinary=run([row('a','ordinary',40000,{lossUsed:10000,lossRelation:'other'})],{lossAllocationVerified:true});assert.equal(ordinary.taxable,30000);assert.equal(ordinary.baseTax,7500);
 const substantial=run([row('a','substantial',20000,{lossUsed:5000,lossRelation:'same'})],{lossAllocationVerified:true});assert.equal(substantial.taxable,15000);assert.equal(substantial.baseTax,4500);
 assert.throws(()=>run([row('a','substantial',20000,{lossUsed:5000,lossRelation:'other'})],{lossAllocationVerified:true}),/exceeds25|exceeds 25/);
});
test('a carried loss or ordinary securities-loss rule cannot be imported into fund distributions',()=>{
 assert.throws(()=>run([row('a','ordinary',10000,{lossUsed:100,lossRelation:'carried'})],{lossAllocationVerified:true}),/Carried/);
 for(const kind of ['taxable-fund','exempt-fund'])assert.throws(()=>run([row('a',kind,10000,{lossUsed:100,lossRelation:'same'})],{lossAllocationVerified:true}),/mutual-fund/);
 assert.throws(()=>run([row('a','ordinary',10000,{lossUsed:100,lossRelation:'same'})]),/Verify the current/);
 assert.throws(()=>run([row('a','ordinary',10000,{lossUsed:10001,lossRelation:'same'})],{lossAllocationVerified:true}),/cannot exceed/);
});
test('mixed portfolio conserves gross, exempt income and loss-adjusted taxable base',()=>{
 const rows=[row('a','ordinary',40000,{lossUsed:10000,lossRelation:'other',israeliWithholding:10000}),row('b','substantial',20000,{lossUsed:5000,lossRelation:'same',israeliWithholding:6000}),row('c','taxable-fund',10000),row('d','exempt-fund',12000,{israeliWithholding:3000})],r=run(rows,{lossAllocationVerified:true});
 assert.equal(r.gross,82000);assert.equal(r.lossUsed,15000);assert.equal(r.exempt,10000);assert.equal(r.taxable,57000);assert.equal(r.baseTax,15000);assert.equal(r.israeliWithholding,19000);assert.equal(r.gross,r.lossUsed+r.exempt+r.taxable);
});
test('optional annual comparison adds net taxable distributions once to both distinct bases',()=>{
 const r=run([row('a','ordinary',57000)],{baseline:{total:800000,capital:700000,verified:true}});
 near(r.annual.before.total,2353.2);near(r.annual.after.generalTax,4063.2);near(r.annual.after.capitalTax,708.8);near(r.annual.generalIncrement,1710);near(r.annual.capitalIncrement,708.8);near(r.annual.increment,2418.8);near(r.selectedTaxComponent,14250+2418.8);
 assert.equal(r.annual.after.totalTaxable,857000);assert.equal(r.annual.after.capitalTaxable,757000);
});
test('exempt distributions and used losses do not inflate additional-tax bases',()=>{
 const r=run([row('exempt','taxable-fund',900000),row('ordinary','ordinary',10000,{lossUsed:10000,lossRelation:'same'})],{lossAllocationVerified:true,baseline:{total:721560,capital:721560,verified:true}});
 assert.equal(r.taxable,0);assert.equal(r.annual.increment,0);assert.equal(r.annual.after.totalTaxable,721560);
 const small=run([row('a','ordinary',1)],{baseline:{total:721560,capital:721560,verified:true}});near(small.annual.increment,.05);
});
test('recorded Israeli/foreign tax remains evidence, not automatic credit or refund',()=>{
 const r=run([row('a','ordinary',10000,{source:'foreign',foreignTax:2000,israeliWithholding:2500})]);assert.equal(r.baseTax,2500);assert.equal(r.israeliWithholding,2500);assert.equal(r.foreignTax,2000);assert.equal(r.selectedTaxComponent,2500);
 for(const key of ['foreignCredit','finalTax','refund','filingRequired'])assert.equal(r[key],null);assert.equal(r.annual,null);
});
test('fixed-rate components do not silently become marginal-band or age-based calculations',()=>{
 assert.equal(run([row('a','ordinary',1000)],{age60:true}).baseTax,250);assert.equal(run([row('a','exempt-fund',1000)],{age60:true}).baseTax,250);
});
test('strict input and baseline checks reject unsupported scope before producing a result',()=>{
 for(const year of [2024,2027,'2026'])assert.throws(()=>run([row('a','ordinary',1)],{year}),/Supported/);
 for(const field of ['scopeVerified','recordsVerified'])for(const value of [false,'true',1])assert.throws(()=>run([row('a','ordinary',1)],{[field]:value}),/Verify/);
 assert.throws(()=>run([]),/1–10/);assert.throws(()=>run([row('a','preferred',1)]),/category/);assert.throws(()=>run([row('a','ordinary',1),row('a','ordinary',1)]),/unique/);
 for(const gross of [-1,Infinity,NaN,'10',1e12+1])assert.throws(()=>run([row('a','ordinary',gross)]),/Gross/);
 assert.throws(()=>run([row('a','ordinary',1)],{baseline:{total:100,capital:200,verified:true}}),/subset/);assert.throws(()=>run([row('a','ordinary',1)],{baseline:{total:100,capital:0}}),/Verify both/);
});
test('fractional tax and CSV retain precision and neutralize formula-like labels',()=>{
 const r=run([row('a','ordinary',1.23456789,{label:'=SUM(1,1)'})]);near(r.baseTax,.3086419725);const csv=distributionCSV(r);assert.ok(csv.includes('0.3086419725'));assert.ok(csv.includes("'=SUM(1,1)"));assert.ok(csv.includes('Not calculated'));
});
test('zero distributions and repeated evaluation conserve records without mutation',()=>{
 const rows=[row('a','ordinary',0),row('b','taxable-fund',0)],before=JSON.stringify(rows),r=run(rows);assert.equal(r.baseTax,0);assert.equal(r.gross,0);assert.equal(JSON.stringify(rows),before);assert.deepEqual(run(rows),r);
});
test('selected direct-law and Authority source captures retain exact hashes and bounded review records',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../research/dividend-distributions/sources.json',import.meta.url),'utf8'));
 for(const source of manifest.documents){const bytes=await readFile(new URL('../'+source.file,import.meta.url));assert.equal(bytes.length,source.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),source.sha256);assert.ok(source.readPages.length);assert.ok(source.scope);}
});
test('both provisions and the actual evidence goal reach the component without promoting full legal coverage',async()=>{
 for(const key of ['125ב','125ב1']){assert.equal(SECTION_GUIDES[key].status,'partial');assert.ok(SECTION_GUIDES[key].links.some(([,route])=>route==='investments/dividends'));}
 assert.ok(READING_PATHS.some(p=>p.id==='dividends'&&p.sections.includes('125ב1')));assert.deepEqual(findForms('dividends'),['867','1324','1344','1301','135']);
 const plan=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url),'utf8'));
 for(const entry of plan.entries.filter(e=>['125ב','125ב1'].includes(e.number))){assert.equal(entry.implementation.kind,'limited');assert.equal(entry.implementation.complete,false);for(const field of ['comprehensiveLegalReview','comprehensiveEffectiveDateReview','comprehensiveRegulationsReview'])assert.equal(entry[field],'pending');}
});
test('ordinary dividend evidence distinguishes the threshold, lookback and incomplete records', async () => {
 const {dividendHoldingEvidence} = await import('../dist/dividends.mjs');
 const sample = {receiptDate:'2026-08-10',evidenceDate:'2026-06-01',controlPercent:10};
 assert.equal(dividendHoldingEvidence(sample).rate,30);
 assert.equal(dividendHoldingEvidence({...sample,evidenceDate:sample.receiptDate}).rate,30);
 assert.equal(dividendHoldingEvidence({...sample,controlPercent:9.99}).rate,null);
 assert.equal(dividendHoldingEvidence({...sample,controlPercent:9.99,otherDatesChecked:true}).rate,25);
 assert.equal(dividendHoldingEvidence({...sample,evidenceDate:'2025-08-09',otherDatesChecked:true}).rate,25);
 const boundary = dividendHoldingEvidence({...sample,evidenceDate:'2025-08-10',otherDatesChecked:true});
 assert.equal(boundary.timing,'boundary');
 assert.equal(boundary.rate,null);
 assert.throws(()=>dividendHoldingEvidence({...sample,evidenceDate:'2026-08-11'}), /on or before/);
});
