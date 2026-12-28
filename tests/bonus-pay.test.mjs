import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {load} from 'cheerio';
import {bonusPayIllustration,bonusPayRows,irregularPayWithholding} from '../dist/bonus-pay.mjs';
import {incomeTaxDifferenceRoundedToAgorot} from '../dist/tax.mjs';
import {bindBonusPay} from '../dist/bonus-pay-workspace.mjs';
const calc=p=>bonusPayIllustration({year:2026,taxableMonthlyPay:18000,bonus:12000,monthlyCredits:0,scopeVerified:true,...p});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} versus ${b}`);

test('verified one-off pay withholding uses the applicable monthly or daily comparison',()=>{
 const p={bonus:12000,actual:2300,confirmed:true,direction:'none'};
 assert.deepEqual(irregularPayWithholding({...p,route:'monthly',before:2716,after:2916}),{
  status:'reference',factor:12,rule:'4(a)',slice:1000,taxDifference:200,comparison:2400,minimum:null,
  reference:2400,abovePayment:false,difference:-100,
 });
 const daily=irregularPayWithholding({...p,route:'daily',before:30,after:37.83,actual:0});
 assert.deepEqual([daily.rule,daily.slice,daily.comparison,daily.difference],['4(b)',40,2349,-2349]);
 assert.equal(irregularPayWithholding({...p,route:'daily',bonus:10,before:20,after:21}).abovePayment,true);
});

test('liquidation minimum never drops below 25 percent and a verified direction controls',()=>{
 const p={route:'liquidation',bonus:12000.01,before:2716,after:2916,confirmed:true,direction:'none'};
 const r=irregularPayWithholding(p);
 assert.deepEqual([r.comparison,r.minimum,r.reference,r.difference],[2400,3000.01,3000.01,null]);
 assert.equal(irregularPayWithholding({...p,after:3076}).reference,4320);
 assert.deepEqual(irregularPayWithholding({route:'daily',direction:'applies',confirmed:true}),{status:'direction'});
 assert.deepEqual(irregularPayWithholding({...p,direction:''}),{status:'check-direction'});
 assert.deepEqual(irregularPayWithholding({...p,confirmed:false}),{status:'confirm'});
 assert.throws(()=>irregularPayWithholding({...p,after:2715.99}),RangeError);
});

test('Constructed monthly irregular-pay example follows divide, compare and multiply',()=>{
 const r=calc();assert.equal(r.bonusTwelfth,1000);assert.equal(r.comparisonMonthlyPay,19000);assert.equal(r.monthlyTaxBefore,2716);assert.equal(r.monthlyTaxWithTwelfth,2916);assert.equal(r.monthlyTaxDifference,200);assert.equal(r.taxEffect,2400);
 for(const key of ['payrollWithholding','finalAnnualTax','refund','netBonus'])assert.equal(r[key],null);
});
test('Independently derived single-slice cases apply the selected 2026 earned-income bands and salary surcharge',()=>{
 for(const [taxableMonthlyPay,expected] of [[7010,168],[10060,240],[19000,372],[25100,420],[46690,564],[60130,600]])assert.equal(calc({taxableMonthlyPay,bonus:1200}).taxEffect,expected);
 // 12000 ×20% +73200 ×31% +34800 ×35%.
 assert.equal(calc({bonus:120000}).taxEffect,37272);
 // 12000 ×47% +10440 ×3% above the annual 721560 threshold.
 assert.equal(calc({taxableMonthlyPay:60000}).taxEffect,5953.2);
});
test('The 2025 comparison preserves its own narrower bands',()=>{
 const r=calc({year:2025});assert.equal(r.monthlyTaxBefore,2919.5);assert.equal(r.monthlyTaxWithTwelfth,3229.5);assert.equal(r.taxEffect,3720);
});
test('Fixed credits are used once and can be exhausted before the payment becomes taxable',()=>{
 assert.equal(calc({monthlyCredits:782.15}).taxEffect,2400);
 const r=calc({taxableMonthlyPay:7000,monthlyCredits:700});assert.equal(r.monthlyTaxBefore,0);near(r.monthlyTaxWithTwelfth,139.6);assert.equal(r.taxEffect,1675.2);
 assert.equal(calc({taxableMonthlyPay:1000,bonus:1200,monthlyCredits:200}).taxEffect,0);
 assert.throws(()=>calc({taxableMonthlyPay:66666.67,monthlyCredits:30000}),/additional-tax layer/);
});
test('A zero payment has zero effect; tiny payments use exact decimal differences before cent rounding',()=>{
 assert.equal(calc({bonus:0}).taxEffect,0);
 assert.equal(calc({taxableMonthlyPay:1000,bonus:.05}).taxEffect,.01);
 assert.equal(incomeTaxDifferenceRoundedToAgorot({incomeBefore:.05,incomeAfter:.10}),.01);
 assert.equal(incomeTaxDifferenceRoundedToAgorot({incomeBefore:0,incomeAfter:.05}),.01);
 assert.equal(incomeTaxDifferenceRoundedToAgorot({incomeBefore:.05,incomeAfter:.10,credits:.01}),0);
 assert.throws(()=>incomeTaxDifferenceRoundedToAgorot({incomeBefore:2,incomeAfter:1}),RangeError);
});
test('Unsupported years, missing scope, malformed money and fractions below an agora are rejected',()=>{
 for(const p of [{year:2024},{year:2027},{year:'2026'},{scopeVerified:false},{taxableMonthlyPay:-1},{taxableMonthlyPay:NaN},{bonus:Infinity},{bonus:'12000'},{bonus:.001},{monthlyCredits:null},{monthlyCredits:1e9+.01}])assert.throws(()=>calc(p),RangeError);
 const input={year:2026,taxableMonthlyPay:18000,bonus:12000,monthlyCredits:0,scopeVerified:true},before=structuredClone(input);bonusPayIllustration(input);assert.deepEqual(input,before);
});
test('The download retains original inputs, unrounded comparison detail and the complete scope',()=>{
 const rows=bonusPayRows(calc({bonus:12000.01}));assert.equal(rows.find(r=>r[0]==='Irregular payment (ILS)')[1],'12000.01');assert.match(rows.find(r=>r[0]==='Limits')[1],/Daily workers and bankruptcy/);assert.match(rows.find(r=>r[0]==='Annual return')[1],/once/);assert.equal(rows.at(-1)[1],'https://www.btl.gov.il/Laws1/02_0103_100076.pdf#page=2');
});
test('The bonus route is discoverable and links its selected regulation evidence',async()=>{
 const {TOOLS}=await import('../dist/tool-directory.mjs');assert.ok(TOOLS.find(t=>t.route==='salary/bonus').sections.includes('164'));
 const bundle=JSON.parse(await readFile(new URL('../dist/legal/review-records.json',import.meta.url),'utf8')),finding=bundle.entries.find(e=>e.number==='164').followups.find(f=>f.question.includes('irregular monthly-salary'));
 assert.equal(finding.result,'supported');assert.deepEqual(finding.basis[0].pdfPages,[2]);assert.match(finding.scope,/not a full/);
});
test('Bonus workspace clears stale results/downloads and imports the current taxable base explicitly',async()=>{
 const previous=globalThis.document,nodes=new Map();let salary=null,downloads=0;
 class Element{
  constructor(){this.handlers={};this.value='';this.checked=false;this.hidden=false;}
  set innerHTML(html){this.html=html;const $=load(html);$('[id]').each((_,node)=>{const e=new Element(),n=$(node);e.value=n.attr('value')??(node.tagName==='select'?n.find('option').first().attr('value'):'')??'';e.hidden=n.is('[hidden]');nodes.set(n.attr('id'),e);});}
  get valueAsNumber(){return this.value===''?NaN:Number(this.value);}
  replaceChildren(){this.html='';}
  addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
  emit(type,target=this){for(const fn of this.handlers[type]??[])fn({target,preventDefault(){}});}
  reset(){this.emit('reset');}
  click(){downloads++;}
 }
 nodes.set('salaryBracketUpdate',{before(el){nodes.set(el.id,el);}});globalThis.document={getElementById:id=>nodes.get(id),createElement:()=>new Element()};
 try{
  bindBonusPay({getSalary:()=>salary});const $=id=>nodes.get(id),form=$('bonusPayForm');
  $('bonusPayLoadSalary').emit('click');assert.match($('bonusPayStatus').textContent,/valid salary/);
  salary={taxablePay:18000,monthlyCredits:782.149999999};$('bonusPayLoadSalary').emit('click');assert.equal($('bonusPaySalary').value,'18000.00');assert.equal($('bonusPayCredits').value,'782.15');assert.equal($('bonusPayScope').checked,false);
  $('bonusPayAmount').value='12000';$('bonusPayScope').checked=true;form.emit('submit');assert.equal($('bonusPayOutput').hidden,false);assert.match($('bonusPayResult').html,/2,400/);
  $('bonusPayExport').emit('click');assert.equal(downloads,1);form.emit('input',$('bonusPayAmount'));assert.equal($('bonusPayOutput').hidden,true);assert.equal($('bonusPayScope').checked,false);$('bonusPayExport').emit('click');assert.equal(downloads,1);
  $('bonusPayScope').checked=true;form.emit('submit');form.emit('change',$('bonusPayYear'));assert.equal($('bonusPayOutput').hidden,true);
  $('bonusPayScope').checked=true;form.emit('submit');form.emit('reset');assert.equal($('bonusPayOutput').hidden,true);$('bonusPayExport').emit('click');assert.equal(downloads,1);
  await new Promise(resolve=>setTimeout(resolve,5));assert.equal($('bonusPayScope').checked,false);
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});
