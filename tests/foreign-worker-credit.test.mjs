import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {load} from 'cheerio';
import {foreignWorkerCredit,tallyWorkerPointMonths,workerCreditCSV,WORKER_FACTS,workerCreditSources} from '../dist/foreign-worker-credit.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {TOOLS} from '../dist/tool-directory.mjs';
import {bindForeignWorkerCredit} from '../dist/foreign-worker-credit-workspace.mjs';
import {householdPayrollReference} from '../dist/salary-coordination.mjs';
import {householdNonresidentWithholding} from '../dist/tax.mjs';

test('private household withholding routes follow residence and payroll basis, and split Form 102ז at the 13th',()=>{
 const household={payer:'household',residence:'nonresident'};
 assert.deepEqual(householdPayrollReference({...household,payment:'2026-01-13'}),{
  status:'reference',schedule:'C',report:{from:'2025-11-14',through:'2026-01-13',due:'2026-01-16'},
 });
 assert.equal(householdPayrollReference({...household,payment:'2026-01-14'}).report.due,'2026-03-16');
 assert.equal(householdPayrollReference({...household,payment:'2026-12-31'}).report.due,'2027-01-16');
 assert.equal(householdPayrollReference({...household,residence:'resident',payFrequency:'monthly'}).schedule,'A');
 assert.equal(householdPayrollReference({...household,residence:'resident',payFrequency:'daily'}).schedule,'B');
 assert.equal(householdPayrollReference({...household,residence:'resident'}).status,'check-pay-frequency');
 assert.equal(householdPayrollReference({...household,payer:'other'}).status,'other-payer');
});
test('a confirmed Schedule C amount uses annualized monthly pay, supplied points and whole-shekel results',()=>{
 const p={wage:10000.49,points:.5,confirmed:true};
 const r=householdNonresidentWithholding(p);
 assert.equal(r.annualized,120000);
 assert.equal(r.annualCredits,1452);
 assert.equal(r.annualTax,11983.2);
 assert.equal(r.withholding,999);
 assert.equal(householdNonresidentWithholding({...p,wage:1000,points:1}).withholding,0);
 assert.throws(()=>householdNonresidentWithholding({...p,confirmed:false}),/Confirm/);
});
import {incomeTaxRoundedToAgorot} from '../dist/tax.mjs';
const base=()=>({year:2025,mode:'scenario',scopeVerified:true,category:'other',half:'without-half',months:12,taxCapacity:10000,facts:Object.fromEntries(Object.keys(WORKER_FACTS).map(k=>[k,'yes'])),evidence:'Constructed assumptions for every fact, not actual personal records'});
test('2025 annual category references match the guide independently of tax capacity',()=>{
 for(const [category,half,points,amount] of [['other','without-half',1,2904],['other','with-half',1.5,4356],['nursing','without-half',2.25,6534],['nursing','with-half',2.75,7986]]){const r=foreignWorkerCredit({...base(),category,half});assert.equal(r.fullYearPoints,points);assert.equal(r.nominalCredit,amount);assert.equal(r.usableCredit,amount);}
});
test('2024 uses its own official guide, with its published point value, categories and months',()=>{
 for(const [category,half,amount] of [['nursing','without-half',6534],['nursing','with-half',7986],['other','without-half',2904],['other','with-half',4356]]){
  const r=foreignWorkerCredit({...base(),year:2024,category,half,months:5});
  assert.equal(r.year,2024);
  assert.equal(r.annualPointValue,2904);
  assert.equal(r.nominalCredit,amount*5/12);
  assert.match(r.sources[0].url,/guide2024\.pdf#page=94/);
  assert.match(workerCreditCSV(r),/"Tax year","2024"/);
  assert.doesNotMatch(workerCreditCSV(r),/Tax Authority 2025 guide/);
 }
});
test('2019–2023 use the selected year’s point value, employment bands and additional-tax boundary',()=>{
 const {taxCapacity,...p}=base();
 for(const [year,annualPointValue,taxBeforeCredits,limit] of [
  [2019,2616,14455.2,649560],
  [2020,2628,14424,651600],
  [2021,2616,14479.2,647640],
  [2022,2676,14251.2,663240],
  [2023,2820,13735.2,698280]
 ]){
  const r=foreignWorkerCredit({...p,year,category:'nursing',half:'with-half',months:5,taxableEmploymentIncome:120000,otherCreditsUsed:0});
  assert.equal(r.annualPointValue,annualPointValue);
  assert.equal(r.nominalCredit,annualPointValue*55/48);
  assert.equal(r.inputs.taxBeforeCredits,taxBeforeCredits);
  assert.match(r.sources[0].title,new RegExp(String(year)));
  assert.match(workerCreditCSV(r),new RegExp('"Tax year","'+year+'"'));
  assert.doesNotThrow(()=>foreignWorkerCredit({...p,year,taxableEmploymentIncome:limit,otherCreditsUsed:0}));
  assert.throws(()=>foreignWorkerCredit({...p,year,taxableEmploymentIncome:limit+.01,otherCreditsUsed:0}),/additional tax/);
 }
});
test('the 2019 proration applies to the one-point category as well as nursing and the half point',()=>{
 for(const [category,half,monthly] of [
  ['other','without-half',218],['other','with-half',327],
  ['nursing','without-half',490.5],['nursing','with-half',599.5]
 ]){
  const result=foreignWorkerCredit({...base(),year:2019,category,half,months:5});
  assert.equal(result.nominalCredit,monthly*5);
  assert.match(result.sources[0].url,/luah_nikuim_shnati_2019_acc/);
  assert.ok(result.sources.some(source=>source.url.includes('followup-worker-amend2018')));
 }
});
test('Confirmed monthly categories across payers share one annual tax limit',()=>{
 const categoryMonths=['nursing-half','nursing-half','nursing','other-half','other','other',...Array(6).fill('none')];
 const p={...base(),mode:'records',categoryMonths,taxCapacity:2200.01};
 const r=foreignWorkerCredit(p);
 assert.equal(r.inputs.pointMonths,11.25);
 assert.equal(r.nominalCredit,2722.5);
 assert.equal(r.usableCredit,2200.01);
 assert.equal(r.unusedCredit,522.49);
 assert.equal(foreignWorkerCredit({...p,year:2019}).nominalCredit,2452.5);
 assert.equal(foreignWorkerCredit({...p,categoryMonths:[...categoryMonths.slice(0,11),'']}).nominalCredit,null);
 assert.throws(()=>foreignWorkerCredit({...p,year:2018}),/2019 through 2025/);
 assert.throws(()=>foreignWorkerCredit({...p,year:2026}),/confirmed point amounts/);
 assert.throws(()=>foreignWorkerCredit({...p,categoryMonths:['other']}),/12 months/);
});
test('the enactment changes the full-year non-nursing base from half a point in 2017 to one point in 2018',()=>{
 for(const [year,baseCredit,withHalf,nursingMonths,beforeCredits,limit] of [
  [2017,1290,2580,2956.25,14592,640000],
  [2018,2592,3888,2970,14560.8,641880]
 ]){
  const p={...base(),year};
  assert.equal(foreignWorkerCredit(p).nominalCredit,baseCredit);
  assert.equal(foreignWorkerCredit({...p,half:'with-half'}).nominalCredit,withHalf);
  assert.equal(foreignWorkerCredit({...p,category:'nursing',half:'with-half',months:5}).nominalCredit,nursingMonths);
  const partial=foreignWorkerCredit({...p,months:5});
  assert.equal(partial.branch,'pre-2019-part-year-review');
  assert.equal(partial.usableCredit,null);
  const {taxCapacity,...pay}=p;
  assert.equal(foreignWorkerCredit({...pay,taxableEmploymentIncome:120000,otherCreditsUsed:0}).inputs.taxBeforeCredits,beforeCredits);
  assert.doesNotThrow(()=>foreignWorkerCredit({...pay,taxableEmploymentIncome:limit,otherCreditsUsed:0}));
  assert.throws(()=>foreignWorkerCredit({...pay,taxableEmploymentIncome:limit+.01,otherCreditsUsed:0}),/additional tax/);
 }
});
test('the original 2015–2016 regulations prorate nursing and the section 36A half point',()=>{
 for(const [year,halfCredit,nursingCredit,beforeCredits,limit] of [
  [2015,545,2997.5,15110.4,810720],
  [2016,540,2970,15201.6,803520]
 ]){
  const p={...base(),year,months:5};
  assert.equal(foreignWorkerCredit(p).nominalCredit,0);
  assert.equal(foreignWorkerCredit({...p,half:'with-half'}).nominalCredit,halfCredit);
  assert.equal(foreignWorkerCredit({...p,category:'nursing',half:'with-half'}).nominalCredit,nursingCredit);
  assert.equal(foreignWorkerCredit({...p,half:'unknown'}).nominalCredit,null);
  const {taxCapacity,...pay}=p;
  assert.equal(foreignWorkerCredit({...pay,taxableEmploymentIncome:120000,otherCreditsUsed:0}).inputs.taxBeforeCredits,beforeCredits);
  assert.doesNotThrow(()=>foreignWorkerCredit({...pay,taxableEmploymentIncome:limit,otherCreditsUsed:0}));
  assert.throws(()=>foreignWorkerCredit({...pay,taxableEmploymentIncome:limit+.01,otherCreditsUsed:0}),/additional tax/);
  assert.equal(incomeTaxRoundedToAgorot({year,periods:12,income:limit+100})-incomeTaxRoundedToAgorot({year,periods:12,income:limit}),50);
 }
});
test('each month contributes one twelfth, including the half point, from the final proration rule',()=>{
 for(let months=0;months<=12;months++){const r=foreignWorkerCredit({...base(),category:'nursing',half:'with-half',months});assert.equal(r.nominalCredit,665.5*months);assert.equal(r.proratedPoints,2.75*months/12);}
 assert.equal(foreignWorkerCredit({...base(),months:6}).nominalCredit,1452);
});
test('tax capacity caps usage without turning unused face value into a refund',()=>{
 const r=foreignWorkerCredit({...base(),category:'nursing',half:'with-half',taxCapacity:2000.01});assert.equal(r.nominalCredit,7986);assert.equal(r.usableCredit,2000.01);assert.equal(r.unusedCredit,5985.99);assert.equal(r.remainingPool,0);assert.equal(r.refund,null);assert.equal(r.actualCredit,null);assert.equal(r.carryForward,null);assert.equal(r.eligibility,null);
});
test('Employment pay derives annual capacity with zero resident points before the foreign-worker credit',()=>{
 const {taxCapacity,...p}=base();
 const r=foreignWorkerCredit({...p,taxableEmploymentIncome:120000,otherCreditsUsed:0});
 assert.equal(r.inputs.taxBeforeCredits,13435.2);
 assert.equal(r.inputs.taxCapacity,13435.2);
 assert.equal(r.usableCredit,2904);
 assert.equal(r.remainingPool,10531.2);
 assert.equal(r.inputs.taxableEmploymentIncome,120000);
 const low=foreignWorkerCredit({...p,taxableEmploymentIncome:60000,otherCreditsUsed:0,category:'nursing',half:'with-half'});
 assert.equal(low.usableCredit,6000);
 assert.equal(low.remainingPool,0);
 assert.equal(low.unusedCredit,1986);
 assert.throws(()=>foreignWorkerCredit({...p,taxableEmploymentIncome:721560.01,otherCreditsUsed:0}),/additional tax/);
 assert.throws(()=>foreignWorkerCredit({...p,taxableEmploymentIncome:60000,otherCreditsUsed:6000.01}),/cannot exceed/);
 assert.throws(()=>foreignWorkerCredit({...p,taxableEmploymentIncome:60000,taxCapacity:6000,otherCreditsUsed:0}),/one method/);
 assert.ok(workerCreditCSV(r).includes('taxableEmploymentIncome'));
});
test('The employment-pay method rounds exact half-agora amounts up and accepts pay just above a band boundary',()=>{
 const {taxCapacity,...p}=base();
 for(const [taxableEmploymentIncome,expected] of [[40.15,4.02],[1492.35,149.24],[1506.05,150.61],[2560.95,256.10],[2588.35,258.84],[2903.45,290.35],[84120.01,8412]]){
  const r=foreignWorkerCredit({...p,taxableEmploymentIncome,otherCreditsUsed:0});
  assert.equal(r.inputs.taxBeforeCredits,expected,'Annual pay '+taxableEmploymentIncome);
 }
});
test('the tax breakdown subtracts other credits exactly and keeps the source amounts in the trace',()=>{
 const {taxCapacity,...p}=base();
 const r=foreignWorkerCredit({...p,taxBeforeCredits:2300.03,otherCreditsUsed:300.02,withholding:5000});
 assert.equal(r.inputs.taxCapacity,2000.01);
 assert.equal(r.usableCredit,2000.01);
 assert.equal(r.remainingPool,0);
 assert.equal(r.refund,null);
 assert.match(workerCreditCSV(r),/"taxBeforeCredits","2300\.03"\r\n"otherCreditsUsed","300\.02"/);
 assert.equal(foreignWorkerCredit({...p,taxBeforeCredits:10,otherCreditsUsed:10}).inputs.taxCapacity,0);
});
test('tax breakdown requires both amounts and rejects excess credits or a second capacity input',()=>{
 const {taxCapacity,...p}=base();
 assert.throws(()=>foreignWorkerCredit({...p,taxBeforeCredits:10}),RangeError);
 assert.throws(()=>foreignWorkerCredit({...p,taxBeforeCredits:10,otherCreditsUsed:10.01}),/cannot exceed/);
 assert.throws(()=>foreignWorkerCredit({...p,taxBeforeCredits:10,otherCreditsUsed:0,taxCapacity}),/Choose one method/);
});
test('zero months and zero tax capacity preserve distinct meanings',()=>{
 const zeroMonths=foreignWorkerCredit({...base(),months:0});assert.equal(zeroMonths.nominalCredit,0);assert.equal(zeroMonths.remainingPool,10000);
 const zeroPool=foreignWorkerCredit({...base(),taxCapacity:0});assert.equal(zeroPool.nominalCredit,2904);assert.equal(zeroPool.usableCredit,0);assert.equal(zeroPool.unusedCredit,2904);
});
test('unknown categories or half-point positions do not become automatic zero-credit denials',()=>{
 for(const p of [{category:'unknown'},{half:'unknown'}]){const r=foreignWorkerCredit({...base(),...p});assert.equal(r.nominalCredit,null);assert.equal(r.usableCredit,null);assert.equal(r.eligibility,null);}
});
test('every cumulative fact and evidence note gates the component',()=>{
 for(const k of Object.keys(WORKER_FACTS))for(const value of ['no','unknown']){const p=base();p.facts[k]=value;assert.equal(foreignWorkerCredit(p).usableCredit,null,k);}
 assert.equal(foreignWorkerCredit({...base(),evidence:'   '}).usableCredit,null);
});
test('unsupported years, categories, month fractions and unconfirmed scope are rejected',()=>{
 for(const patch of [{year:2027},{year:2014},{category:'expert'},{half:'female-auto'},{months:0.5},{months:-1},{months:13},{months:NaN},{scopeVerified:false},{mode:'automatic'}])assert.throws(()=>foreignWorkerCredit({...base(),...patch}),RangeError);
});
test('2026 values the reconciled points once, caps use at tax, and retains the source in the export',()=>{
 const p={...base(),year:2026,mode:'records',months:7,pointMonths:7,taxCapacity:1000,evidence:'Confirmed annual credit review'};
 const r=foreignWorkerCredit(p);
 assert.equal(r.nominalCredit,1694);
 assert.equal(r.usableCredit,1000);
 assert.equal(r.unusedCredit,694);
 assert.equal(r.fullYearPoints,null);
 assert.equal(r.actualCredit,null);
 assert.match(workerCreditCSV(r),/"pointMonths","7"/);
 assert.match(workerCreditCSV(r),/deposit-payroll2026\.pdf#page=12/);
 assert.equal(foreignWorkerCredit({...p,pointMonths:0}).nominalCredit,0);
 assert.equal(foreignWorkerCredit({...p,pointMonths:0.0025}).nominalCredit,0.61);
});
test('the confirmed month tally distinguishes unknown months, zero and fractional points',()=>{
 const entries=['2.25','2.75','1.0001','0',...Array(8).fill('')];
 assert.deepEqual(tallyWorkerPointMonths(entries),{status:'unconfirmed-months',blankCount:8});
 assert.deepEqual(tallyWorkerPointMonths(entries,true),{status:'reference',pointMonths:6.0001});
 assert.deepEqual(tallyWorkerPointMonths(Array(12).fill('0')),{status:'reference',pointMonths:0});
 assert.deepEqual(tallyWorkerPointMonths(Array(12).fill(''),true),{status:'empty'});
 assert.throws(()=>tallyWorkerPointMonths(entries.slice(1)),/12 months/);
 for(const input of ['-0.1','1.23456','1e-3','invalid']){
  assert.throws(()=>tallyWorkerPointMonths([input,...entries.slice(1)],true),/month 1/);
 }
});
test('2026 requires documented points and never fills them from an earlier category preset',()=>{
 const p={...base(),year:2026,mode:'records',category:'nursing',half:'with-half',evidence:'Confirmed annual credit review'};
 assert.equal(foreignWorkerCredit(p).nominalCredit,null);
 assert.equal(foreignWorkerCredit({...p,pointMonths:7,evidence:' '}).nominalCredit,null);
 assert.throws(()=>foreignWorkerCredit({...p,mode:'scenario',pointMonths:7}),/confirmed 2026 records/);
 for(const pointMonths of [0.00001,-1,NaN,'7'])assert.throws(()=>foreignWorkerCredit({...p,pointMonths}),RangeError);
 const {taxCapacity,...pay}=p;
 assert.equal(foreignWorkerCredit({...pay,pointMonths:7,taxableEmploymentIncome:120000,otherCreditsUsed:0}).inputs.taxBeforeCredits,13435.2);
 assert.throws(()=>foreignWorkerCredit({...pay,taxableEmploymentIncome:721560.01,otherCreditsUsed:0}),/additional tax/);
});
test('money and evidence inputs reject malformed values rather than propagating NaN',()=>{
 for(const taxCapacity of [-1,NaN,Infinity,'2000',0.001,1e10])assert.throws(()=>foreignWorkerCredit({...base(),taxCapacity}),RangeError);
 assert.throws(()=>foreignWorkerCredit({...base(),evidence:'x'.repeat(1001)}));const p=base();p.facts.months='inferred';assert.throws(()=>foreignWorkerCredit(p));
});
test('records preserve supplied evidence and receive no automatic legal decision',()=>{
 const r=foreignWorkerCredit({...base(),mode:'records',evidence:'Permit / monthly stay ledger / payroll reconciliation'});assert.equal(r.inputs.evidence,'Permit / monthly stay ledger / payroll reconciliation');assert.equal(r.officialSubmission,false);assert.equal(r.finalTax,null);
});
test('CSV retains unresolved conditions, facts, provenance and spreadsheet-safe references',()=>{
 const r=foreignWorkerCredit({...base(),category:'unknown',evidence:'=HYPERLINK("example")'}),csv=workerCreditCSV(r);assert.ok(csv.startsWith('\uFEFF'));assert.ok(csv.includes('Unresolved'));assert.ok(csv.includes("'=HYPERLINK"));assert.ok(csv.includes('third-party reproduction'));assert.ok(csv.includes('2026-11-14'));assert.ok(csv.includes('facts'));
});
test('directory and reading path expose the bounded 2025 component from the actual section',()=>{
 assert.equal(SECTION_GUIDES['48א'].status,'partial');const tool=TOOLS.find(t=>t.route==='year-end/foreign-worker/credit');assert.equal(tool.type,'calculation');assert.ok(tool.sections.includes('48א'));assert.ok(READING_PATHS.find(p=>p.id==='foreign-worker-credit').sections.includes('48א'));assert.equal(workerCreditSources(2025).length,4);
});
test('workspace has distinct labels, records reset, confirmation, export and route binding',async()=>{
 const ui=await readFile(new URL('../dist/foreign-worker-credit-workspace.mjs',import.meta.url),'utf8'),app=await readFile(new URL('../dist/app.mjs',import.meta.url),'utf8'),html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');assert.ok(ui.includes("ev.target.value==='records'"));assert.ok(ui.includes("$('fwc-'+id).value='unknown'"));assert.ok(ui.includes("$('fwc-'+id).value=''"));assert.ok(ui.includes('scopeVerified:'));assert.ok(ui.includes('workerCreditCSV(result)'));assert.ok(app.includes("location.hash==='#year-end/foreign-worker/credit'"));assert.ok(app.includes('bindRightsWorkspace();bindForeignWorkerCredit();'));assert.ok(load(html)('link[href="./foreign-worker-credit.css"]').length);
});
test('the worksheet switches to documented inputs for 2026 and clears them when the year changes',()=>{
 const previous=globalThis.document;
 const fields=new Map();
 const buttons=[{},{}];
 const root={
  handlers:{},
  addEventListener(type,handler){this.handlers[type]=handler;},
  querySelectorAll(){return buttons;},
  set innerHTML(markup){
   const $=load(markup);
   for(const element of $('[id]').toArray()){
    const id=$(element).attr('id');
    const elements=Object.fromEntries($(element).find('[name]').toArray().map(control=>[$(control).attr('name'),{value:''}]));
    const months=$(element).find('[data-fwc-month]').toArray().map(()=>({value:''}));
    fields.set(id,{id,value:'',elements,dataset:{},handlers:{},querySelectorAll(){return months;},get valueAsNumber(){return this.value===''?NaN:Number(this.value);},addEventListener(type,handler){this.handlers[type]=handler;}});
   }
  }
 };
 fields.set('rightsWorkspace',{insertAdjacentElement(){}});
 globalThis.document={createElement:()=>root,getElementById:id=>fields.get(id)};
 try{
  bindForeignWorkerCredit();
  const year=fields.get('fwc-year');
  const points=fields.get('fwc-point-months');
  const result=fields.get('fwc-result');
  assert.equal(year.value,'2025');
  assert.equal(points.disabled,true);
  year.value='2026';
  root.handlers.change({target:year});
  assert.equal(fields.get('fwc-mode').value,'records');
  assert.equal(fields.get('fwc-category-fields').hidden,true);
  assert.equal(fields.get('fwc-months').disabled,true);
  assert.equal(points.disabled,false);
  assert.ok(buttons.every(button=>button.disabled));
  points.value='7';
  fields.get('fwc-capacity').value='1000';
  fields.get('fwc-evidence').value='Reconciled records';
  fields.get('fwc-confirm').checked=true;
  fields.get('fwc-form').handlers.submit({preventDefault(){}});
  assert.equal(result.hidden,false);
  assert.match(result.innerHTML,/Confirmed point-months<\/span><b>7/);
  assert.match(result.innerHTML,/1,694\.00/);
  year.value='2025';
  root.handlers.change({target:year});
  assert.equal(points.value,'');
  assert.equal(points.disabled,true);
  assert.equal(result.hidden,true);
 }finally{
  if(previous===undefined)delete globalThis.document;
  else globalThis.document=previous;
 }
});
