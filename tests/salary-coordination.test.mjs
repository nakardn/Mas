import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {load} from 'cheerio';
import {form101Reference,form106Reference,salaryCoordinationProjection,salaryWithholdingReference,specialPayrollWithholding,splitSalaryWithholding} from '../dist/salary-coordination.mjs';
import {bindSalaryCoordination} from '../dist/salary-coordination-workspace.mjs';

test('regulation 3(b) apportions one month’s withholding and compares only recorded payments',()=>{
 const r=splitSalaryWithholding({salary:'18,000',tax:'2160',confirmed:true,payments:[
  {gross:'4500',actual:'500'},{gross:'6000'},{gross:'3000',actual:'375'},
 ]});
 assert.equal(r.status,'reference');
 assert.deepEqual(r.rows.map(p=>[p.reference,p.difference]),[[54000,-4000],[72000,null],[36000,1500]]);
 assert.equal(r.paid,1350000);
 assert.equal(r.paidTax,162000);
 assert.equal(r.remainingTax,54000);
 assert.equal(r.recordedTax,87500);
 assert.equal(r.recordedDifference,-2500);
});

test('instalment subtotal uses the full proportion before rounding and rejects inconsistent records',()=>{
 const p={salary:'300',tax:'1',confirmed:true,payments:[{gross:'100'},{gross:'100',actual:'0'},{gross:'100'}]};
 const r=splitSalaryWithholding(p);
 assert.deepEqual(r.rows.map(row=>row.reference),[33,33,33]);
 assert.equal(r.paidTax,100);
 assert.equal(r.recordedDifference,-33);
 assert.equal(r.remaining,0);
 assert.equal(splitSalaryWithholding({...p,tax:'0'}).paidTax,0);
 assert.equal(splitSalaryWithholding({...p,salary:'299.99'}).status,'exceeds-month');
 assert.equal(splitSalaryWithholding({...p,payments:[null]}).status,'check-payment');
 assert.equal(splitSalaryWithholding({...p,confirmed:false}).status,'unconfirmed');
});

test('regulation 6 special fixed rates each use the supplied taxable component',()=>{
 const p={gross:'12,345.67',confirmed:true};
 for(const [category,rule,rate,reference] of [
  ['fund-leave','6(d)',25,308642],
  ['sabbatical','6(g)',35,432098],
  ['pooled-daily','6(i)',35,432098],
  ['recognized-pension','6(j)',15,185185],
 ]){
  assert.deepEqual(specialPayrollWithholding({...p,category}),{
   status:'fixed',rate,rule,base:1234567,reference,difference:null,
  });
 }
 assert.equal(specialPayrollWithholding({...p,category:'sabbatical',actual:'4500'}).difference,17902);
});

test('the attendant ceiling stays within the exact 25 percent boundary and requires verified facts',()=>{
 const p={category:'attendant',gross:'100.03',confirmed:true};
 assert.equal(specialPayrollWithholding({...p,actual:'25.00'}).difference,0);
 assert.deepEqual(specialPayrollWithholding({...p,actual:'25.01'}),{
  status:'ceiling',rule:'6(h)',rate:25,base:10003,reference:2500,difference:1,
 });
 assert.equal(specialPayrollWithholding({...p,actual:'0'}).difference,-2500);
 assert.equal(specialPayrollWithholding({...p,confirmed:false}).status,'unconfirmed');
 assert.equal(specialPayrollWithholding({...p,category:'ordinary'}).status,'review-category');
 for(const change of [{gross:'0'}, {gross:'100.003'}, {actual:'-1'}]){
  assert.equal(specialPayrollWithholding({...p,...change}).status,'invalid-amounts');
 }
});

test('Form 106 uses the ordinary annual reference or the entered employment-end date',()=>{
 assert.deepEqual(form106Reference({year:2025,received:'2026-03-31'}),{
  status:'reference',reference:'2026-03-31',basis:'annual',comparison:'on',january:null,
 });
 assert.equal(form106Reference({year:2026,employmentEnd:'2026-11-15',received:'2026-11-16'}).comparison,'after');
 assert.equal(form106Reference({year:2025,employmentEnd:'2026-01-01'}).status,'check-dates');
});

test('Form 106 only maps covered January payments for prior tax years to the preceding certificate',()=>{
 const p={year:2025,payment:'2026-01-13'};
 assert.deepEqual(form106Reference({...p,forPriorYears:true}).january,{status:'previous-year',certificateYear:2025});
 assert.equal(form106Reference(p).january.status,'verify-period');
 assert.equal(form106Reference({...p,forPriorYears:false}).january.status,'outside-exception');
 assert.equal(form106Reference({...p,payment:'2026-01-14',forPriorYears:true}).january.status,'outside-exception');
});

test('Form 101 starts from the earlier of a week and the actual first paycheck',()=>{
 const p={event:'start',date:'2026-12-29',submitted:'2027-01-04'};
 assert.deepEqual(form101Reference({...p,firstPayment:'2027-01-02'}),{
  status:'reference',reference:'2027-01-02',basis:'first-pay',week:'2027-01-05',provisional:false,comparison:'after',
 });
 assert.equal(form101Reference({...p,firstPayment:'2027-01-31'}).comparison,'before');
 assert.equal(form101Reference(p).comparison,'check-first-payment');
 assert.equal(form101Reference({...p,firstPayment:'2026-12-28'}).status,'check-dates');
});

test('Form 101 uses 1 January for renewal and a separate week for changes',()=>{
 assert.deepEqual(form101Reference({event:'annual',year:2026,submitted:'2026-01-01'}),{
  status:'reference',reference:'2026-01-01',basis:'january',comparison:'on',
 });
 assert.equal(form101Reference({event:'change',date:'2024-02-28',submitted:'2024-03-06'}).comparison,'on');
 assert.equal(form101Reference({event:'change',date:'2026-04-01',submitted:'2026-03-31'}).status,'check-dates');
});

test('Covered Form 101 and additional job cases apply 47 percent to the actual taxable base',()=>{
 const p={gross:'5,000.01',actual:'2350.03',certificate:'none',confirmed:true};
 for(const category of ['missing-form','missing-disclosure','second-job','partial']){
  assert.deepEqual(salaryWithholdingReference({...p,category}),{status:'maximum',rate:47,base:500001,
   expected:235000,withheld:235003,difference:3});
 }
 assert.equal(salaryWithholdingReference({...p,category:'partial',actual:''}).withheld,null);
});

test('A verified certificate, a sole-income declaration and unresolved evidence keep the appropriate withholding routes',()=>{
 const p={category:'second-job',certificate:'none',confirmed:true};
 assert.equal(salaryWithholdingReference({...p,certificate:'valid'}).status,'certificate');
 assert.equal(salaryWithholdingReference({...p,certificate:'unverified'}).status,'review-certificate');
 assert.equal(salaryWithholdingReference({...p,category:'sole-partial'}).status,'monthly-table');
 assert.equal(salaryWithholdingReference({...p,gross:'5000',actual:'5001'}).status,'invalid-amounts');
});

const employer=(overrides={})=>({paid:'60,000',monthly:'9000',months:3,oneOff:'5,000',withheld:'7,000',...overrides});
const input={year:2026,throughMonth:8,eligibilityReviewed:true,employers:[employer(),employer({paid:'12,000',months:0,oneOff:'0',withheld:''})]};

test('the projection adds actual pay, future regular pay and future one-offs, preserving missing withholding',()=>{
 const result=salaryCoordinationProjection(input);
 assert.equal(result.route,'online-candidate');
 assert.deepEqual(result.rows.map(row=>row.annual),[9200000,1200000]);
 assert.equal(result.annualSalary,10400000);
 assert.equal(result.withholdingRecords,1);
 assert.equal(result.withheldToDate,700000);
 assert.equal(salaryCoordinationProjection({...input,otherSources:6}).route,'online-candidate');
 assert.equal(salaryCoordinationProjection({...input,otherSources:7}).route,'office');
 assert.equal(salaryCoordinationProjection({...input,officeCases:['mainEmployer']}).route,'office');
 assert.equal(salaryCoordinationProjection({...input,currentYear:2027}).route,'other-year');
 assert.equal(salaryCoordinationProjection({...input,eligibilityReviewed:false}).route,'review');
});

test('remaining months are assessed independently for each payer and stay in the tax year',()=>{
 const overlap=salaryCoordinationProjection({...input,employers:[employer({months:4}),employer({months:4})]});
 assert.equal(overlap.status,'reference');
 assert.equal(overlap.annualSalary,20200000);
 assert.deepEqual(salaryCoordinationProjection({...input,employers:[employer({months:5})]}),{status:'review-employer',row:1});
 assert.equal(salaryCoordinationProjection({...input,throughMonth:12,employers:[employer({months:0})]}).status,'review-employer');
});

test('the salary workspace updates payer totals and the nine-source restriction from actual inputs',async()=>{
 const markup=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
 const $=load(markup);
 const wrappers=new WeakMap();
 function wrap(raw){
  if(!raw)return null;
  if(wrappers.has(raw))return wrappers.get(raw);
  const node=$(raw),events=new Map();
  const wrapper={
   node,events,get id(){return node.attr('id')??'';},set id(value){node.attr('id',value);},
   get value(){return node.val()??'';},set value(value){node.val(value);},
   get checked(){return node.attr('checked')!==undefined;},set checked(value){if(value)node.attr('checked','');else node.removeAttr('checked');},
   get textContent(){return node.text();},set textContent(value){node.text(value);},
   set innerHTML(html){node.html(html);},set className(value){node.attr('class',value);},
   set hidden(hidden){if(hidden)node.attr('hidden','');else node.removeAttr('hidden');},
   querySelector:selector=>wrap(node.find(selector)[0]),querySelectorAll:selector=>node.find(selector).toArray().map(wrap),
   addEventListener:(type,listener)=>events.set(type,listener),before:other=>node.before(other.node),
   hasAttribute:name=>node.attr(name)!==undefined,replaceChildren:()=>node.empty(),
  };
  wrappers.set(raw,wrapper);
  return wrapper;
 }
 const get=id=>wrap($('#'+id)[0]);
 const original=globalThis.document;
 globalThis.document={getElementById:get,createElement:tag=>wrap($(`<${tag}>`)[0])};
 try{
  bindSalaryCoordination();
  const workspace=get('salaryCoordinationWorkspace');
  const enter=(input,value)=>{
   if(typeof value==='boolean')input.checked=value;else input.value=value;
   workspace.events.get('input')({target:input});
  };
  enter(get('coordinateMonth'),'8');
  const [first,second]=workspace.querySelectorAll('[data-coordinate-employer]');
  const field=(row,name)=>row.querySelector(`[data-field="${name}"]`);
  enter(field(first,'paid'),'60,000');
  enter(field(first,'monthly'),'9000');
  enter(field(first,'months'),'3');
  enter(field(first,'oneOff'),'5000');
  enter(field(second,'paid'),'12000');
  enter(get('coordinateReviewed'),true);
  assert.match(get('coordinateResult').textContent,/Projected salary.*104,000/);
  assert.match(get('coordinateStatus').textContent,/online coordination service/);
  enter(get('coordinateOtherSources'),'7');
  assert.match(get('coordinateStatus').textContent,/assessing office/);
  assert.match(get('coordinateResult').textContent,/nine or more income sources/);
 }finally{
  if(original===undefined)delete globalThis.document;else globalThis.document=original;
 }
});
