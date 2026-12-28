import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {retirementBasket,RETIREMENT_EXAMPLES} from '../dist/retirement.mjs';
import {filterForms} from '../dist/planning.mjs';
import {FORMS} from '../dist/data.mjs';
const calculate=p=>retirementBasket({scopeVerified:true,...p});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} differs from ${b}`);
// Published expectations are recorded separately from the UI's scenario list.
const published=[
 ['a',976005,5422,4578],['b',976005,5422,578],['c',976005,5400,0],
 ['d',382005,2122,9878],['e',571005,3172,10828],['f',0,0,10000],
 ['g',476005,2644,9356],['h',306005,1700,5300]
];
for(const [id,remaining,exempt,taxable] of published)test(`Official 2026 guide example ${id.toUpperCase()}: remaining capital and displayed monthly pension`,()=>{const e=RETIREMENT_EXAMPLES.find(x=>x.id===id),r=calculate(e);near(r.remaining,remaining);assert.equal(Math.round(r.monthlyExempt),exempt);assert.equal(Math.round(r.taxablePension),taxable);near(r.monthlyExempt+r.taxablePension,e.pension);});
test('Grant reduction cannot consume the protected additional component; commutation can',()=>{const r=calculate({indexedGrants:1e6});near(r.basicBasket,594090);near(r.additionalBasket,381915);near(r.grantReduction,594090);near(r.monthlyExempt,2121.75);near(calculate({indexedGrants:1e6,commutation:381915}).monthlyExempt,0);});
test('A pension below capacity is exempt only to its actual amount, with no negative income',()=>{const r=calculate({pension:0});near(r.monthlyExempt,0);near(r.taxablePension,0);near(r.monthlyCapacity,5422.25);});
test('The literal ratio substitution is shown independently of the guide factor and can change a boundary',()=>{const r=calculate({indexedGrants:440000});near(r.coefficient,1.35);near(r.formula.coefficient,1.3502045454545455);near(r.monthlyExempt,2122.25);near(r.formula.monthlyExempt,2121.75);near(r.monthlyDifference,.5);const edge=calculate({indexedGrants:440000,commutation:382005});assert.equal(edge.commutationWithinBasket,true);assert.equal(edge.formula.commutationWithinBasket,false);near(edge.formula.monthlyExempt,0);});
test('Withdrawal above the remaining guide basket does not silently become exempt',()=>{assert.throws(()=>calculate({indexedGrants:300000,commutation:571005.01}),/exceeds/);near(calculate({indexedGrants:300000,commutation:571005}).remaining,0);});
test('Unconfirmed scope, earlier/later eligibility and malformed monetary inputs are rejected',()=>{assert.throws(()=>retirementBasket(),/Confirm/);for(const year of [2025,2027,'2026',NaN])assert.throws(()=>calculate({year}),/2026 only/);for(const key of ['pension','indexedGrants','commutation'])for(const value of [-1,Infinity,NaN,'1000',1e9+1])assert.throws(()=>calculate({[key]:value}));});
test('The final guide example typo is documented rather than carried into the subtraction',async()=>{const pages=JSON.parse(await readFile(new URL('../research/retirement/rights-guide-2026-pages.json',import.meta.url),'utf8'));assert.match(pages[11],/306,005/);assert.match(pages[11],/306,055/);const r=calculate({pension:7000,indexedGrants:200000,commutation:400000});near(r.remaining,306005);near(r.monthlyExempt,1700.0277777777778);});
test('Retirement finder keeps the pension election and additional-exemption route distinct',()=>{assert.deepEqual(filterForms(FORMS,{goal:'retirement'}).map(f=>f.id),['161ד','161ח','106','161']);assert.deepEqual(filterForms(FORMS,{goal:'retirement',query:'161ד'}).map(f=>f.id),['161ד']);});
test('Captured official pension sources retain the original PDF bytes',async()=>{const sources=JSON.parse(await readFile(new URL('../research/retirement/sources.json',import.meta.url),'utf8'));assert.equal(sources.length,3);for(const s of sources){const b=await readFile(new URL('../research/retirement/'+s.file,import.meta.url));assert.equal(b.subarray(0,5).toString(),'%PDF-');assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);}});
