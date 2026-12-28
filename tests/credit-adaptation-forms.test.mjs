import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from 'cheerio';
import {bindForeignWorkerCredit} from '../dist/foreign-worker-credit-workspace.mjs';
import {bindAreaWorkerCredit} from '../dist/area-worker-credit-workspace.mjs';
import {bindLeaseholdAdaptation} from '../dist/leasehold-adaptation-workspace.mjs';
import {WORKER_FACTS} from '../dist/foreign-worker-credit.mjs';
import {bindProtectedTenancy} from '../dist/protected-tenancy-workspace.mjs';
import {PROTECTED_FACTS} from '../dist/protected-tenancy.mjs';
import {bindLeasePayments} from '../dist/lease-payments-workspace.mjs';
import {LEASE_PAYMENT_FACTS} from '../dist/lease-payments.mjs';
import {LEASEHOLD_FACTS} from '../dist/leasehold-adaptation.mjs';
// Capture the actual generated template before binding. This is DOM structure QA, not browser/layout proof.
function template(bind){let html;const before=globalThis.document;globalThis.document={createElement:()=>({}),getElementById:()=>({insertAdjacentElement:(_,e)=>{html=e.innerHTML;throw Error('CAPTURED_TEMPLATE');}})};try{assert.throws(bind,/CAPTURED_TEMPLATE/);}finally{if(before===undefined)delete globalThis.document;else globalThis.document=before;}return load(html);}
for(const [name,bind,prefix,facts]of [['worker',bindForeignWorkerCredit,'fwc',WORKER_FACTS],['adaptation',bindLeaseholdAdaptation,'lha',LEASEHOLD_FACTS],['lease payments',bindLeasePayments,'lpd',LEASE_PAYMENT_FACTS],['protected premises',bindProtectedTenancy,'ptc',PROTECTED_FACTS]])test(name+' actual generated form has unique identifiers and separately labelled condition inputs',()=>{const $=template(bind),ids=$('[id]').map((_,e)=>$(e).attr('id')).get();assert.equal(new Set(ids).size,ids.length,'Duplicate generated form IDs');for(const k of Object.keys(facts)){const control=$('#'+prefix+'-fact-'+k);assert.equal(control.length,1,k);assert.equal(control.closest('label').length,1,k);assert.equal(control.find('option[value="unknown"]').length,1,k);}assert.equal($('#'+prefix+'-evidence').get(0).tagName,'textarea');assert.equal($('#'+prefix+'-confirm').attr('type'),'checkbox');assert.equal($('#'+prefix+'-status').attr('aria-live'),'polite');for(const e of $('input:not([disabled]):not([type="checkbox"]),select,textarea').toArray())assert.equal($(e).closest('label').length,1,'Input needs an accessible label');});

// Execute the real bindings against a small in-memory form adapter. No browser or visual claims.
function boundForm(bind,run){const before=globalThis.document,cache=new Map();let $,root;const wrap=node=>{if(cache.has(node))return cache.get(node);const obj={handlers:{},dataset:{},addEventListener(type,fn){this.handlers[type]=fn;},querySelectorAll(selector){return $(node).find(selector).toArray().map(wrap);},get value(){return $(node).val()??'';},set value(v){$(node).val(String(v));},get elements(){return Object.fromEntries($(node).find('[name]').toArray().map(control=>[$(control).attr('name'),wrap(control)]));},get id(){return $(node).attr('id');},get valueAsNumber(){return this.value===''?NaN:Number(this.value);},get innerHTML(){return $(node).html();},set innerHTML(v){$(node).html(v);},get textContent(){return $(node).text();},set textContent(v){$(node).text(v);}};cache.set(node,obj);return obj;};globalThis.document={createElement(){root={handlers:{},addEventListener(type,fn){this.handlers[type]=fn;},querySelectorAll(selector){return $(selector).toArray().map(wrap);},querySelector(selector){return wrap($(selector).first()[0]);},set innerHTML(html){$=load(html);}};return root;},getElementById(id){if(!$)return {insertAdjacentElement(){}};const node=$('[id]').toArray().find(e=>$(e).attr('id')===id);if(!node){if(['rightsWorkspace','depWorkspace','leaseholdAdaptationWorkspace','leasePaymentsWorkspace','foreignWorkerCreditWorkspace'].includes(id))return {insertAdjacentElement(){}};throw Error('Unknown generated ID '+id);}return wrap(node);},querySelectorAll(selector){return $(selector).toArray().map(wrap);}};try{bind();run({get:id=>document.getElementById(id),root,text:()=>$.text()});}finally{if(before===undefined)delete globalThis.document;else globalThis.document=before;}}
test('Protected-tenancy date comparisons leave the selected deduction facts untouched', () => {
 boundForm(bindProtectedTenancy, ({get}) => {
  get('ptc-acquired-on').value='2020-02-29';
  get('ptc-vacated-on').value='2023-02-28';
  get('ptc-event-on').value='2025-02-27';
  const refresh=get('ptc-date-review').handlers.input;
  refresh();
  assert.match(get('ptc-date-result').textContent,/2023-02-28.*exactly.*2025-02-28.*before/);
  assert.equal(get('ptc-category').value,'general');
  assert.equal(get('ptc-restriction').value,'no-trigger-established');
  get('ptc-event-on').value='2025-03-01';
  refresh();
  assert.match(get('ptc-date-result').textContent,/event falls after/);
 });
});
test('Area-worker year changes clear the payslip and offer both 2026 comparison modes', () => {
  boundForm(bindAreaWorkerCredit, ({get, text}) => {
    const year = get('awc-recorded-year');
    const mode = get('awc-recorded-mode');
    const tax = get('awc-recorded-tax');
    const points = get('awc-recorded-points');
    const submit = () => get('awc-recorded-form').handlers.submit({preventDefault() {}});
    mode.value = 'wages';
    mode.handlers.change({target: mode});
    tax.value = '12000';
    points.value = '2.25';
    submit();
    assert.match(text(), /971\.50/);
    year.value = '2026';
    year.handlers.change();
    assert.equal(mode.value, 'tax');
    assert.equal(get('awc-dues-fields').disabled, true);
    assert.equal(tax.value, '');
    assert.equal(points.value, '');
    assert.equal(get('awc-recorded-result').hidden, true);
    points.value = '0.75';
    tax.value = '300';
    submit();
    assert.match(text(), /118\.50/);
    mode.value = 'wages';
    mode.handlers.change({target: mode});
    assert.equal(get('awc-dues-fields').disabled, true);
    assert.equal(tax.value, '');
    assert.equal(get('awc-recorded-result').hidden, true);
    tax.value = '17000';
    points.value = '2.25';
    submit();
    assert.match(text(), /2026 brackets.*2,516\.00/);
    assert.match(text(), /1,971\.50/);
    year.value = '2025';
    year.handlers.change();
    mode.value = 'wages';
    mode.handlers.change({target: mode});
    assert.equal(get('awc-dues-fields').disabled, false);
  });
});

test('worker bindings use separate legal facts and numeric fields, then clear them for personal records',()=>boundForm(bindForeignWorkerCredit,({get,root,text})=>{assert.equal(get('fwc-months').value,'6');assert.equal(get('fwc-category').value,'other');assert.equal(get('fwc-fact-months').value,'yes');assert.equal(get('fwc-fact-category').value,'yes');get('fwc-confirm').checked=true;get('fwc-form').handlers.submit({preventDefault(){}});assert.match(text(),/1,452/);assert.equal(get('fwc-result').hidden,false);get('fwc-mode').value='records';root.handlers.change({target:{id:'fwc-mode',value:'records'}});for(const id of ['fwc-months','fwc-capacity','fwc-evidence'])assert.equal(get(id).value,'');for(const id of ['fwc-category','fwc-half',...Object.keys(WORKER_FACTS).map(k=>'fwc-fact-'+k)])assert.equal(get(id).value,'unknown');assert.equal(get('fwc-result').hidden,true);assert.equal(get('fwc-confirm').checked,false);}));
test('worker nursing illustration displays the breakdown and mode changes clear the trace',()=>boundForm(bindForeignWorkerCredit,({get,root,text})=>{
 root.handlers.click({target:{dataset:{fwcExample:'nursing'}}});
 assert.equal(get('fwc-capacity-method').value,'breakdown');
 assert.equal(get('fwc-capacity').disabled,true);
 assert.equal(get('fwc-before-credits').disabled,false);
 get('fwc-confirm').checked=true;
 get('fwc-form').handlers.submit({preventDefault(){}});
 assert.match(text(),/7,986/);
 assert.match(text(),/Tax before credits.*2,300.*Other credits used.*300.*Remaining tax available for this credit.*2,000/);
 get('fwc-capacity-method').value='direct';
 root.handlers.change({target:get('fwc-capacity-method')});
 assert.equal(get('fwc-result').hidden,true);
 assert.equal(get('fwc-confirm').checked,false);
 assert.equal(get('fwc-other-credits').disabled,true);
 get('fwc-mode').value='records';
 root.handlers.change({target:{id:'fwc-mode',value:'records'}});
 assert.equal(get('fwc-before-credits').value,'');
 assert.equal(get('fwc-other-credits').value,'');
}));
test('switching the worker-credit year changes the source and clears personal evidence from the other year',()=>boundForm(bindForeignWorkerCredit,({get,root,text})=>{
 get('fwc-year').value='2024';
 root.handlers.change({target:get('fwc-year')});
 assert.match(get('fwc-rule-sources').innerHTML,/guide2024\.pdf#page=94/);
 get('fwc-confirm').checked=true;
 get('fwc-form').handlers.submit({preventDefault(){}});
 assert.match(text(),/2024 · ILLUSTRATION ASSUMPTIONS/);
 get('fwc-mode').value='records';
 root.handlers.change({target:get('fwc-mode')});
 get('fwc-evidence').value='2024 employer documents';
 get('fwc-year').value='2025';
 root.handlers.change({target:get('fwc-year')});
 assert.equal(get('fwc-evidence').value,'');
 assert.match(get('fwc-rule-sources').innerHTML,/deposit-annual2025\.pdf#page=97/);
 assert.equal(get('fwc-result').hidden,true);
}));
test('adaptation bindings read actual evidence separately and trace annual versus net exit components',()=>boundForm(bindLeaseholdAdaptation,({get,root,text})=>{assert.match(get('lha-evidence').value,/Constructed/);assert.equal(get('lha-fact-evidence').value,'yes');get('lha-confirm').checked=true;get('lha-form').handlers.submit({preventDefault(){}});assert.match(text(),/10,000/);assert.equal(get('lha-result').hidden,false);root.handlers.click({target:{dataset:{lhaExample:'tenant-exit'}}});assert.equal(get('lha-recoveries').value,'15000');get('lha-confirm').checked=true;get('lha-form').handlers.submit({preventDefault(){}});assert.match(text(),/55,000/);get('lha-mode').value='records';root.handlers.change({target:{id:'lha-mode',value:'records'}});assert.equal(get('lha-evidence').value,'');assert.equal(get('lha-fact-evidence').value,'unknown');assert.equal(get('lha-result').hidden,true);assert.equal(get('lha-confirm').checked,false);}));

test('lease-payment binding reads the partial/full/fee branches and clears all personal-record assumptions',()=>boundForm(bindLeasePayments,({get,root,text})=>{get('lpd-confirm').checked=true;get('lpd-form').handlers.submit({preventDefault(){}});assert.match(text(),/7,600/);assert.equal(get('lpd-result').hidden,false);root.handlers.click({target:{dataset:{lpdExample:'full-return'}}});assert.equal(get('lpd-returnPercent').value,'100');get('lpd-confirm').checked=true;get('lpd-form').handlers.submit({preventDefault(){}});assert.match(text(),/4,000/);root.handlers.click({target:{dataset:{lpdExample:'fees'}}});assert.equal(get('lpd-holdingYears').value,'20');get('lpd-confirm').checked=true;get('lpd-form').handlers.submit({preventDefault(){}});assert.match(text(),/5,000/);get('lpd-mode').value='records';root.handlers.change({target:{id:'lpd-mode',value:'records'}});for(const id of ['cost','prior','leaseYears','evidence'])assert.equal(get('lpd-'+id).value,'');assert.equal(get('lpd-sale').value,'unknown');for(const k of Object.keys(LEASE_PAYMENT_FACTS))assert.equal(get('lpd-fact-'+k).value,'unknown');assert.equal(get('lpd-confirm').checked,false);assert.equal(get('lpd-result').hidden,true);}));

test('protected-premises binding keeps key/rent pools, early review and infrastructure independent',()=>boundForm(bindProtectedTenancy,({get,root,text})=>{get('ptc-confirm').checked=true;get('ptc-form').handlers.submit({preventDefault(){}});assert.match(text(),/100,000/);assert.equal(get('ptc-result').hidden,false);root.handlers.click({target:{dataset:{ptcExample:'restricted'}}});get('ptc-confirm').checked=true;get('ptc-form').handlers.submit({preventDefault(){}});assert.match(text(),/40,000/);root.handlers.click({target:{dataset:{ptcExample:'early'}}});get('ptc-confirm').checked=true;get('ptc-form').handlers.submit({preventDefault(){}});assert.match(text(),/4,000/);assert.match(text(),/Usable deduction: unresolved/);root.handlers.click({target:{dataset:{ptcExample:'infrastructure'}}});get('ptc-confirm').checked=true;get('ptc-form').handlers.submit({preventDefault(){}});assert.match(text(),/2,000/);get('ptc-mode').value='records';root.handlers.change({target:{id:'ptc-mode',value:'records'}});for(const k of ['cost','evidence','totalArea','protectedArea','remainingYears'])assert.equal(get('ptc-'+k).value,'');for(const k of Object.keys(PROTECTED_FACTS))assert.equal(get('ptc-fact-'+k).value,'unknown');assert.equal(get('ptc-category').value,'unknown');assert.equal(get('ptc-restriction').value,'unknown');assert.equal(get('ptc-confirm').checked,false);assert.equal(get('ptc-result').hidden,true);}));
