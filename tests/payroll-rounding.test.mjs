import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {load} from 'cheerio';
import {payrollWholeShekels,bindPayrollRounding,PAYROLL_ROUNDING_SOURCE} from '../dist/payroll-rounding.mjs';

test('Salary-withholding rounding follows the exact 49-agorot threshold',()=>{
 for(const [input,expected] of [[0,0],[1933,1933],[1933.01,1933],[1933.49,1933],[1933.50,1934],[1933.85,1934],[1933.99,1934],[1e9,1e9]])assert.equal(payrollWholeShekels(input).rounded,expected);
 for(const whole of [0,1,7,1933,18000,999999999])for(let cents=0;cents<100;cents++)assert.equal(payrollWholeShekels(whole+cents/100).rounded,whole+(cents>=50?1:0));
});
test('The strict wording also distinguishes sub-agora fractions without an intermediate cent-rounding step',()=>{
 assert.equal(payrollWholeShekels(.49).rounded,0);
 assert.equal(payrollWholeShekels(.4900000001).rounded,1);
 assert.equal(payrollWholeShekels(.4899999999).rounded,0);
 assert.equal(payrollWholeShekels(1e-7).rounded,0);
 assert.equal(payrollWholeShekels(1e-100).rounded,0);
});
test('Malformed, negative and unsupported amounts produce no plausible payroll number',()=>{
 for(const amount of [undefined,null,'1933.49',NaN,Infinity,-Infinity,-1,1e9+.01,{},[]])assert.throws(()=>payrollWholeShekels(amount),RangeError);
});
test('The source link resolves to the retained regulation and the evidence supports only the selected rule',async()=>{
 const bytes=await readFile(new URL('../dist/'+PAYROLL_ROUNDING_SOURCE.split('#')[0].slice(2),import.meta.url));assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
 const evidence=JSON.parse(await readFile(new URL('../dist/legal/review-records.json',import.meta.url),'utf8'));
 const f=evidence.entries.find(e=>e.number==='164').followups.find(f=>f.question.includes('whole-shekel rounding'));
 assert.equal(f.result,'supported');assert.deepEqual(f.basis[0].pdfPages,[5]);assert.match(f.scope,/not a complete/);
 assert.equal(evidence.entries.find(e=>e.number==='164').comprehensiveRegulationsReview,'pending');
});
test('Rounding aid clears stale results after an edit, invalid submission or reset',()=>{
 const previous=globalThis.document,nodes=new Map();let inserts=0;
 class Element {
  constructor(){this.handlers={};this.hidden=false;this.valueAsNumber=NaN;}
  set innerHTML(html){this.html=html;const $=load(html);$('[id]').each((_,node)=>nodes.set($(node).attr('id'),new Element()));}
  addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
  emit(type){for(const fn of this.handlers[type]??[])fn({preventDefault(){}});}
 }
 nodes.set('salaryBracketUpdate',{before(el){inserts++;nodes.set(el.id,el);}});
 globalThis.document={getElementById:id=>nodes.get(id),createElement:()=>new Element()};
 try{
  bindPayrollRounding();bindPayrollRounding();assert.equal(inserts,1);
  const amount=nodes.get('payrollRoundingAmount'),form=nodes.get('payrollRoundingForm'),output=nodes.get('payrollRoundingOutput');
  amount.valueAsNumber=1933.49;form.emit('submit');assert.equal(output.hidden,false);assert.equal(nodes.get('payrollRoundingWhole').textContent,'₪1,933');
  form.emit('input');assert.equal(output.hidden,true);
  amount.valueAsNumber=1933.50;form.emit('submit');assert.equal(nodes.get('payrollRoundingWhole').textContent,'₪1,934');
  amount.valueAsNumber=NaN;form.emit('submit');assert.equal(output.hidden,true);assert.match(nodes.get('payrollRoundingStatus').textContent,/Enter/);
  amount.valueAsNumber=0;form.emit('submit');assert.equal(nodes.get('payrollRoundingReason').textContent,'Already a whole-shekel amount.');form.emit('reset');assert.equal(output.hidden,true);
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});
