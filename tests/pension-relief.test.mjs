import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
import {pensionRelief,comparePensionMemberThresholds,compareForm158Thresholds,compareForm158Thresholds2025,checkForm158ChildAge,checkForm158PensionSplit} from '../dist/pension-relief.mjs';
import {bindPensionWorkspace} from '../dist/pension-workspace.mjs';
import {incomeTax} from '../dist/tax.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {FORMS} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
const p={year:2025,route:'ordinary',creditRegime:'ordinary',age50:false,wage:200000,insured:160000,other:0,business:0,standalone:3000,payroll:0,life:0,survivor:0,memberReference:24069,totalForMember:3000,deduction:'maximum',creditBasis:'income',allocationMode:'none',extraBase:0,annualSalary:false,recordsVerified:true,scopeVerified:true};
const pc={...p,route:'privileged',creditRegime:'privileged',memberStatusVerified:true,wage:100000,insured:80000,other:90000,standalone:10000,totalForMember:25000};
const blank=()=>({payroll:0,independent:0,life:0,survivor:0});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} vs ${b}`);
test('2024 guide verifies the ordinary payroll credit and the preferred-member reference',()=>{
 const r=pensionRelief({...p,year:2024,wage:80000,insured:80000,standalone:0,payroll:5600,allocationMode:'pension-only'});
 assert.equal(r.deduction,0);
 near(r.credit,1960);
 const ref=comparePensionMemberThresholds(2024,24069);
 assert.equal(ref.published,24069);
 assert.equal(ref.literal,24069.12);
 assert.equal(ref.meetsPublished,true);
 assert.equal(ref.meetsLiteral,false);
 const preferred=pensionRelief({...pc,year:2024});
 assert.equal(preferred.detail.publishedThreshold,24069);
 assert.equal(preferred.detail.secondPoolAtMaximum,931);
});
test('2025 Form 158 flags the full disagreement range and includes both exact boundaries',()=>{
 for(const [amount,meetsGuide,meetsForm,sourcesDisagree] of [
  [24068.99,false,false,false],
  [24069,true,false,true],
  [25566.99,true,false,true],
  [25567,true,true,false]
 ]){
  assert.deepEqual(compareForm158Thresholds2025(amount),{
   guideMinimum:24069,formMinimum:25567,meetsGuide,meetsForm,sourcesDisagree
  });
 }
});
test('Historical Form 158 and annual guidance agree at the exact minimum for each tax year',()=>{
 for(const [year,minimum] of [[2020,20258],[2021,20258],[2022,20258],[2023,22790],[2024,24069]]){
  for(const [amount,reaches] of [[minimum-.01,false],[minimum,true],[minimum+.01,true]]){
   assert.deepEqual(compareForm158Thresholds(year,amount),{
    guideMinimum:minimum,formMinimum:minimum,meetsGuide:reaches,meetsForm:reaches,sourcesDisagree:false
   });
  }
 }
 for(const year of [2019,2026,'2024'])assert.throws(()=>compareForm158Thresholds(year,0),RangeError);
 for(const amount of [NaN,-1,1e9+1,'24069'])assert.throws(()=>compareForm158Thresholds(2024,amount),RangeError);
});
test('Form 158 includes the tax year of the 18th birthday and compares allocations in cents',()=>{
 assert.deepEqual(checkForm158ChildAge(2025,2007),{ageReached:18,meetsAgeCondition:true});
 assert.deepEqual(checkForm158ChildAge(2024,2007),{ageReached:17,meetsAgeCondition:false});
 for(const birthYear of [1899,2026,2007.5,NaN])assert.throws(()=>checkForm158ChildAge(2025,birthYear),RangeError);
 assert.deepEqual(checkForm158PensionSplit(650.25,300.12,350.13),{remaining:0,overAllocated:0});
 assert.deepEqual(checkForm158PensionSplit(650.25,300.12,350.14),{remaining:0,overAllocated:.01});
 assert.deepEqual(checkForm158PensionSplit(650.25,300.12,350.12),{remaining:.01,overAllocated:0});
});
test('Form 158 updates the cited form and clears the prior tax year’s checks',()=>{
 const $=load('<div id="panel-year-end"><details></details></div>');
 const listeners=new Map();
 function wrap(node){
  return {
   node,
   get value(){return node.val()??'';},
   set value(value){node.val(value);},
   get validity(){return {valid:true};},
   set innerHTML(html){node.html(html);},
   set textContent(value){node.text(value);},
   set href(value){node.attr('href',value);},
   set hidden(value){if(value)node.attr('hidden','');else node.removeAttr('hidden');},
   querySelector(selector){return wrap(node.find(selector).first());},
   querySelectorAll(selector){return node.find(selector).toArray().map(element=>wrap($(element)));},
   insertBefore(child,reference){reference.node.before(child.node);},
   addEventListener(type,listener){listeners.set(node.attr('id')+'-'+type,listener);}
  };
 }
 const original=globalThis.document;
 globalThis.document={getElementById:id=>wrap($('#'+id)),createElement:tag=>wrap($('<'+tag+'>'))};
 try{
  bindPensionWorkspace();
  assert.equal($('#pensionForm158Year').val(),'2025');
  $('#pensionParentContributions158').val('24069');
  listeners.get('pensionParentContributions158-input')();
  assert.match($('#pensionForm158Comparison').text(),/below the .*25,567/);
  $('#pensionForm158BirthYear').val('2007');
  listeners.get('pensionForm158BirthYear-input')();
  assert.match($('#pensionForm158Age').text(),/age 18.*meets/);
  $('#pensionForm158Paid').val('650.25');
  $('#pensionForm158Deduction').val('300.12');
  $('#pensionForm158CreditBase').val('350.14');
  listeners.get('pensionForm158CreditBase-input')();
  assert.match($('#pensionForm158Split').text(),/exceed.*0\.01/);
  $('#pensionForm158Year').val('2023');
  listeners.get('pensionForm158Year-change')();
  assert.equal($('#pensionParentContributions158').val(),'');
  assert.equal($('#pensionForm158Comparison').text(),'');
  assert.equal($('#pensionForm158BirthYear').val(),'');
  assert.equal($('#pensionForm158Age').text(),'');
  assert.equal($('#pensionForm158Split').text(),'');
  assert.equal($('#pensionForm158Conflict').is('[hidden]'),true);
  assert.match($('#pensionForm158Form').attr('href'),/158-2023\.pdf$/);
  assert.match($('#pensionForm158GuideMinimum').text(),/22,790/);
  $('#pensionParentContributions158').val('22790');
  listeners.get('pensionParentContributions158-input')();
  assert.match($('#pensionForm158Comparison').text(),/reaches both published thresholds/);
 }finally{
  globalThis.document=original;
 }
});
test('Official ordinary employee fixture gives 2000 deduction and preserves 1000 for credit review',()=>{const r=pensionRelief(p);assert.equal(r.deduction,2000);assert.equal(r.independentAfterDeduction,1000);assert.equal(r.detail.wageBase,40000);assert.equal(r.creditCalculated,false);assert.equal(r.credit,0);});
test('Official ordinary nonemployment and mixed deduction fixtures use the full selected payment for the excess gate',()=>{near(pensionRelief({...p,wage:0,insured:0,other:100000,standalone:10000}).deduction,7000);near(pensionRelief({...p,wage:0,insured:0,other:100000,standalone:14500}).deduction,9500);const r=pensionRelief({...p,wage:60000,insured:50000,other:100000,standalone:14000});near(r.deduction,9500);near(r.detail.wageCap,500);near(r.detail.nonwageCap,9000);});
test('Clean published 2025 privileged mixed fixture C reproduces 4004 plus 931 without relabelling 2026 status',()=>{const r=pensionRelief(pc);assert.equal(r.detail.firstIncome,36400);assert.equal(r.detail.secondIncome,73600);assert.equal(r.detail.selectedFirst,4004);assert.equal(r.detail.selectedSecondPool,931);assert.equal(r.detail.selectedSecond,931);assert.equal(r.deduction,4935);assert.equal(r.unrelieved.independent,5065);assert.throws(()=>pensionRelief({...pc,year:2026,memberReference:26436}));});
test('Conflicting printed privileged examples use stated pool/exact arithmetic rather than the erroneous printed totals',()=>{const a=pensionRelief({...pc,wage:300000,insured:120000,other:0,standalone:20000,totalForMember:38000});assert.equal(a.detail.secondPoolAtMaximum,13931);near(a.deduction,8148);assert.notEqual(a.deduction,12804);const b=pensionRelief({...pc,wage:0,insured:0,other:240000,standalone:40000,totalForMember:40000});assert.equal(b.detail.firstMaximum,12804);near(b.detail.secondMaximum,10111);near(b.deduction,22915);});
test('Age-50 ordinary rates rise while original monetary ceilings remain; privileged tiers receive no age boost',()=>{assert.equal(pensionRelief({...p,age50:true}).deduction,3000);assert.equal(pensionRelief({...p,age50:true,wage:220000,insured:100000,standalone:20000}).deduction,5820);near(pensionRelief({...p,age50:true,wage:0,insured:0,other:100000,standalone:17000}).deduction,12000);assert.equal(pensionRelief({...p,age50:true,wage:0,insured:0,other:500000,standalone:100000}).deduction,18084);assert.equal(pensionRelief({...pc,age50:true}).deduction,4935);});
test('Selected privileged deductions recompute the second pool and conserve all deposits',()=>{for(const deduction of [0,1,4004,4005,4935]){const r=pensionRelief({...pc,deduction});assert.equal(r.detail.selectedFirst+r.detail.selectedSecond,deduction);assert.equal(r.independentAfterDeduction+deduction,10000);assert.ok(r.detail.selectedSecond<=r.detail.selectedSecondPool);}assert.throws(()=>pensionRelief({...pc,deduction:4936}));});
test('Published mixed all-credit fixture yields exact 3272.50 from the weighted employment/other bases',()=>{const r=pensionRelief({...p,wage:80000,insured:0,other:75000,business:75000,standalone:10000,deduction:0,allocationMode:'pension-only'});near(r.firstCap,5600);assert.equal(r.secondCap,3750);assert.equal(r.used.independent,9350);assert.equal(r.credit,3272.5);assert.equal(r.unrelieved.independent,650);});
test('Published integrated ordinary business ledger gives 11000 deduction, 1750 main plus 175 extra and 500 unrelieved',()=>{const r=pensionRelief({...p,wage:0,insured:0,other:100000,business:100000,standalone:17000,allocationMode:'pension-only',extraBase:500,noDisabilityDeductionVerified:true});assert.equal(r.deduction,11000);assert.equal(r.used.independent,5000);assert.equal(r.ordinaryCredit,1750);assert.equal(r.extraCredit,175);assert.equal(r.unrelieved.independent,500);});
test('Ordinary payroll credit uses qualifying employment income while privileged payroll remains within insured cap',()=>{const ordinary={...p,wage:100000,insured:50000,payroll:5000,standalone:0,deduction:0,allocationMode:'pension-only'};assert.equal(pensionRelief(ordinary).credit,1750);const priv={...ordinary,creditRegime:'privileged',memberStatusVerified:true,totalForMember:30000,postUninsured:'salary-only',salaryBaseVerified:true};near(pensionRelief(priv).used.payroll,3500);near(pensionRelief(priv).unrelieved.payroll,1500);const allocations={first:{...blank(),payroll:5000},second:blank()};assert.equal(pensionRelief({...ordinary,allocationMode:'manual',allocations}).credit,1750);assert.throws(()=>pensionRelief({...priv,allocationMode:'manual',allocations}));});
test('Actual privileged credit regime stays privileged even when ordinary deduction is selected',()=>{const r=pensionRelief({...p,creditRegime:'privileged',memberStatusVerified:true,totalForMember:30000,allocationMode:'pension-only',postUninsured:'salary-only',salaryBaseVerified:true});assert.equal(r.deduction,2000);assert.equal(r.postUninsured,38000);assert.equal(r.secondCap,1900);assert.equal(r.creditRegime,'privileged');assert.throws(()=>pensionRelief({...p,route:'privileged'}));});
test('Life credit never exceeds actual premiums; minimum is one payment-base ceiling and does not duplicate across pools',()=>{const r=pensionRelief({...p,wage:0,insured:0,other:210000,standalone:0,life:8000,deduction:0,allocationMode:'manual',allocations:{first:blank(),second:{...blank(),life:8000}}});assert.equal(r.credit,2000);assert.throws(()=>pensionRelief({...p,wage:0,insured:0,other:210000,standalone:0,life:8000,deduction:0,allocationMode:'manual',allocations:{first:blank(),second:{...blank(),life:8220}}}));const m=pensionRelief({...p,wage:24000,insured:0,standalone:0,life:1800,deduction:0,creditBasis:'minimum',allocationMode:'manual',allocations:{first:{...blank(),life:1800},second:blank()}});assert.equal(m.credit,450);assert.equal(pensionRelief({...p,wage:24000,insured:0,standalone:1800,deduction:0,creditBasis:'minimum',allocationMode:'pension-only'}).credit,630);});
test('Income-limit insurance allocations enforce survivor and joint risk/nonemployment sublimits',()=>{const q={...p,wage:100000,insured:50000,standalone:0,life:10000,survivor:10000,deduction:0,allocationMode:'manual'};assert.equal(pensionRelief({...q,allocations:{first:{...blank(),life:3500,survivor:1500},second:blank()}}).credit,1400);assert.throws(()=>pensionRelief({...q,allocations:{first:{...blank(),survivor:1501},second:blank()}}));assert.throws(()=>pensionRelief({...q,allocations:{first:{...blank(),life:5001},second:blank()}}));assert.throws(()=>pensionRelief({...q,creditBasis:'minimum',allocations:{first:{...blank(),survivor:1},second:blank()}}));});
test('Privileged uninsured base is separately supplied or derived only within verified salary scope',()=>{const q={...p,creditRegime:'privileged',memberStatusVerified:true,totalForMember:30000,allocationMode:'pension-only',postUninsured:38000};assert.equal(pensionRelief(q).secondCap,1900);assert.throws(()=>pensionRelief({...q,postUninsured:40000}));assert.throws(()=>pensionRelief({...q,postUninsured:'salary-only',salaryBaseVerified:false}));assert.throws(()=>pensionRelief({...q,other:1,postUninsured:'salary-only',salaryBaseVerified:true}));});
test('Additional half-percent requires business income, actual unused independent deposits and separate conditions',()=>{const q={...p,allocationMode:'pension-only',extraBase:1,noDisabilityDeductionVerified:true};assert.throws(()=>pensionRelief(q));assert.throws(()=>pensionRelief({...q,other:100000,business:100000}));const b={...p,wage:0,insured:0,other:100000,business:100000,standalone:17000,allocationMode:'pension-only',extraBase:500};assert.throws(()=>pensionRelief(b));assert.throws(()=>pensionRelief({...b,noDisabilityDeductionVerified:true,extraBase:501}));});
test('Annual salary comparison recomputes brackets, disables standard pension relief and caps credit at available tax',()=>{const r=pensionRelief({...p,allocationMode:'pension-only',annualSalary:true,annualScopeVerified:true,points:2.25,withheld:25000});const after=incomeTax({income:198000,year:2025,periods:12,points:2.25,pensionCredit:false});near(r.annual.afterDeduction,after.income);near(r.annual.incomeTax,after.income-350);near(r.annual.deductionTaxSaving,620);near(r.annual.balance,25000-r.annual.incomeTax);const low=pensionRelief({...p,wage:10000,insured:0,standalone:3000,deduction:0,creditBasis:'minimum',allocationMode:'pension-only',annualSalary:true,annualScopeVerified:true,points:2.25,withheld:0});assert.equal(low.annual.incomeTax,0);assert.equal(low.annual.creditUsed,0);assert.equal(low.annual.unusedCredit,793.8);});
test('Annual comparison refuses mixed income, unverified scope or inconsistent post-deduction salary base',()=>{const q={...p,annualSalary:true,annualScopeVerified:true,points:2.25,withheld:0};assert.throws(()=>pensionRelief({...q,other:1}));assert.throws(()=>pensionRelief({...q,annualScopeVerified:false}));assert.throws(()=>pensionRelief({...q,creditRegime:'privileged',memberStatusVerified:true,totalForMember:30000,allocationMode:'pension-only',postUninsured:37000}));});
test('Supported years, exact status records, money types, route checks and threshold sensitivities reject invalid inputs',()=>{for(const change of [{year:2023},{year:'2025'},{recordsVerified:1},{scopeVerified:false},{insured:200001},{business:1},{age50:'yes'},{standalone:-1},{payroll:NaN},{life:'100'},{creditBasis:'best'},{allocationMode:'optimal'}])assert.throws(()=>pensionRelief({...p,...change}));assert.throws(()=>pensionRelief({...pc,memberStatusVerified:false}));assert.throws(()=>pensionRelief({...pc,memberReference:1}));assert.throws(()=>pensionRelief({...pc,totalForMember:24068}));const r=pensionRelief({...pc,memberReference:24069.12});near(r.deduction,4934.88);});
test('Deposit conservation and nonnegative residuals hold across selected deductions and immutable zero/fractional records',()=>{for(const deduction of [0,1,1000,2000])for(const allocationMode of ['none','pension-only']){const r=pensionRelief({...p,deduction,allocationMode});near(r.deduction+r.used.independent+r.extraBase+r.unrelieved.independent,p.standalone);assert.ok(r.unrelieved.independent>=0);}const z=pensionRelief(Object.freeze({...p,wage:0,insured:0,standalone:0,deduction:1e-8}));assert.equal(z.deduction,0);assert.equal(z.independentAfterDeduction,0);assert.equal(z.certifiedDeduction,null);assert.equal(z.certifiedCredit,null);assert.equal(z.filingDeadline,null);});
test('Twelve source records retain independent byte hashes and explicit bounded reading scopes',async()=>{for(const name of ['pension-credit','pension-deduction','pension-examples']){const m=JSON.parse(await readFile(new URL(`../research/${name}/sources.json`,import.meta.url),'utf8')),records=m.documents||m.sources;assert.equal(records.length,name==='pension-credit'?5:name==='pension-deduction'?4:3);for(const s of records){const file=s.file||s.path,bytes=await readFile(new URL('../'+file,import.meta.url));assert.equal(bytes.length,s.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),s.sha256);assert.ok((s.readScope||s.scope).length>40);}}});
test('Deduction and credit provisions link to a limited ledger and its distinct official-guidance finder',()=>{for(const n of ['45א','47']){assert.equal(SECTION_GUIDES[n].status,'partial');assert.equal(SECTION_GUIDES[n].links[0][1],'year-end/pension');}assert.equal(FORMS.length,114);assert.deepEqual(filterForms(FORMS,{goal:'pension-relief'}).map(f=>f.id),['PENSIONRELIEF','106','135','1301']);});

test('Published and literal pension thresholds classify exact boundaries independently',()=>{
 for(const [year,published,literal] of [[2025,24069,24069.12],[2026,26436,26436.48]]){
  for(const [payments,meetsPublished,meetsLiteral] of [
   [published-.01,false,false],[published,true,false],[literal-.01,true,false],[literal,true,true]
  ]){
   assert.deepEqual(comparePensionMemberThresholds(year,payments),{payments,published,literal,meetsPublished,meetsLiteral});
  }
  const atPublished={...pc,year,totalForMember:published,memberReference:published};
  const result=pensionRelief(atPublished);
  assert.equal(result.detail.secondMaximum,0);
  assert.equal(result.memberThresholdComparison.meetsLiteral,false);
  assert.throws(()=>pensionRelief({...atPublished,memberStatusVerified:false}));
 }
});
