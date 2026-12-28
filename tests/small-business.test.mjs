import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {microBusinessIncome,microAssetSale,microAssetYears,MICRO_CEILING_2026,MICRO_MODES,MICRO_REPORT_REGULATIONS,MICRO_REPORT_SERVICE,microReportTiming,microWithholdingCertificate,microPensionReport} from '../dist/small-business.mjs';
import {bindSmallBusinessWorkspace} from '../dist/small-business-workspace.mjs';

test('The micro-business short report compares confirmed pension contributions to the agora',()=>{
 assert.deepEqual(microPensionReport({certified:'100.01',reported:'100.00'}),{status:'confirm-records'});
 assert.deepEqual(microPensionReport({certified:'0.00',confirmed:true}),{status:'amounts-needed'});
 assert.deepEqual(microPensionReport({certified:'100.01',reported:'100.00',confirmed:true}),{status:'compared',difference:-0.01});
 assert.deepEqual(microPensionReport({certified:'0',reported:'0',confirmed:true}),{status:'compared',difference:0});
 assert.throws(()=>microPensionReport({certified:'100.003',reported:'100',confirmed:true}),/shekels and agorot/);
});
test('Type 44 certificate dates are inclusive and require the actual payment category',()=>{
 const input={fileChange:'new',validFrom:'2026-06-01',validTo:'2027-03-31',paymentCovered:'yes'};
 for(const [paymentDate,comparison] of [['2026-05-31','before'],['2026-06-01','within'],['2027-03-31','within'],['2027-04-01','after']]){
  assert.equal(microWithholdingCertificate({...input,paymentDate}).comparison,comparison);
 }
 assert.equal(microWithholdingCertificate({...input,paymentDate:'2026-06-01',paymentCovered:'no'}).status,'other-payment');
 assert.equal(microWithholdingCertificate({...input,paymentDate:'2026-06-01',paymentCovered:''}).status,'check-certificate');
 assert.equal(microWithholdingCertificate({...input,paymentDate:'2026-06-01',validTo:'2026-05-31'}).status,'reversed-range');
 assert.equal(microWithholdingCertificate({...input,paymentDate:'2026-02-29'}).status,'check-dates');
});
test('Section 87D(b) adds verified maximum depreciation only when the flat deduction was claimed',()=>{
 const input={firstUseYear:2022,saleYear:2026,saleValue:'8000.05',confirmed:true,years:[
  {year:2024,status:'claimed',maximum:'700.02'},
  {year:2025,status:'not-claimed',maximum:'900.00'},
  {year:2026,status:'claimed',maximum:'300.07'},
 ]};
 const result=microAssetSale(input);
 assert.equal(result.addition,1000.09);
 assert.equal(result.adjustedSaleValue,9000.14);
 assert.deepEqual(result.years.map(row=>row.addition),[700.02,0,300.07]);
 assert.deepEqual(microAssetYears(2025,2026),[2025,2026]);
 assert.deepEqual(microAssetYears(2026,2025),[]);
 assert.throws(()=>microAssetSale({...input,confirmed:false}),/Confirm/);
 assert.throws(()=>microAssetSale({...input,years:input.years.slice(0,2)}),/listed asset-use year/);
 assert.throws(()=>microAssetSale({...input,years:[input.years[0],input.years[0],input.years[2]]}),/2025/);
 assert.throws(()=>microAssetSale({...input,years:[input.years[0],input.years[1],{year:2026,status:'claimed'}]}),/verified maximum/);
 assert.equal(microAssetSale({...input,years:input.years.map(row=>({...row,status:'not-claimed'}))}).adjustedSaleValue,8000.05);
});
test('Micro-business short-report and payment dates use the published extension for the selected year',()=>{
 const r=microReportTiming({year:2025,filing:'2026-08-31',taxDue:'yes',payment:'2026-09-01'});
 assert.deepEqual(r,{ordinaryDate:'2026-03-31',published:'2026-08-31',deadline:'2026-08-31',qualifyingReceiptsExtension:false,adjustment:'none',filing:'on',payment:'after',filingPending:false,paymentPending:false,taxDue:'yes'});
 const year2024={year:2024,filing:'2025-08-31',adjustedDate:'2025-08-31'};
 assert.equal(microReportTiming(year2024).deadline,'2025-07-31');
 assert.equal(microReportTiming(year2024).filing,'after');
 assert.equal(microReportTiming({...year2024,qualifyingReceiptsConfirmed:true}).filing,'before');
 const december={year:2024,filing:'2025-12-31',taxDue:'yes',payment:'2026-01-01',qualifyingReceiptsConfirmed:true};
 assert.equal(microReportTiming(december).filing,'on');
 assert.equal(microReportTiming(december).payment,'after');
 assert.equal(microReportTiming({...year2024,qualifyingReceiptsConfirmed:true,adjustedDate:'2025-08-30',adjustmentConfirmed:true}).adjustment,'review');
 assert.equal(microReportTiming({year:2025,qualifyingReceiptsConfirmed:true}).qualifyingReceiptsExtension,false);
 assert.equal(microReportTiming({...year2024,adjustmentConfirmed:true}).filing,'on');
 assert.equal(microReportTiming({year:2026,taxDue:'no',payment:'2027-04-01'}).payment,null);
 assert.equal(microReportTiming({year:2026,filing:'2027-03-31'}).filing,'on');
 assert.equal(microReportTiming({year:2025,filing:'2025-12-31'}).filing,null);
 assert.equal(microReportTiming({year:2025,adjustedDate:'2026-08-30',adjustmentConfirmed:true}).adjustment,'review');
 assert.equal(microReportTiming({year:2023}),null);
 const outstanding={year:2025,unfiled:true,taxDue:'yes',unpaid:true};
 assert.equal(microReportTiming(outstanding).filing,null);
 assert.equal(microReportTiming({...outstanding,asOf:'2026-08-31'}).filing,'on');
 assert.equal(microReportTiming({...outstanding,asOf:'2026-09-01'}).payment,'after');
 assert.equal(microReportTiming({...outstanding,taxDue:'no',asOf:'2026-09-01'}).paymentPending,false);
});

test('the 2025 representative notice changes the filing comparison while payment keeps its public reference',()=>{
 const covered={year:2025,representativeExtensionConfirmed:true,filing:'2026-09-23',taxDue:'yes',payment:'2026-09-23'};
 const result=microReportTiming(covered);
 assert.equal(result.deadline,'2026-09-23');
 assert.equal(result.paymentDeadline,'2026-08-31');
 assert.equal(result.filing,'on');
 assert.equal(result.payment,'after');
 assert.equal(microReportTiming({...covered,filing:'2026-09-24'}).filing,'after');
 const confirmed=microReportTiming({...covered,adjustedDate:'2026-09-23',adjustmentConfirmed:true});
 assert.equal(confirmed.payment,'on');
 const paymentOnly=microReportTiming({...covered,payment:'2026-09-15',adjustedDate:'2026-09-15',adjustmentConfirmed:true,adjustmentScope:'payment'});
 assert.equal(paymentOnly.deadline,'2026-09-23');
 assert.equal(paymentOnly.paymentDeadline,'2026-09-15');
 assert.equal(paymentOnly.payment,'on');
 const filingOnly=microReportTiming({...covered,filing:'2026-09-24',adjustedDate:'2026-09-24',adjustmentConfirmed:true,adjustmentScope:'filing'});
 assert.equal(filingOnly.filing,'on');
 assert.equal(filingOnly.paymentDeadline,'2026-08-31');
 const unscoped=microReportTiming({...covered,adjustedDate:'2026-09-30',adjustmentConfirmed:true,adjustmentScope:''});
 assert.equal(unscoped.adjustment,'review');
 assert.equal(unscoped.paymentDeadline,'2026-08-31');
 assert.equal(microReportTiming({...covered,year:2026}).representativeExtension,undefined);
});

test('The short-report panel updates filing guidance and clears earlier dates and confirmations when the year changes',async()=>{
 const $=load(await readFile(new URL('../dist/index.html',import.meta.url),'utf8'));
 const handlers=new Map();
 function wrap(node){
  if(!node.length)return null;
  return {
   node,
   get id(){return node.attr('id');},
   set id(value){node.attr('id',value);},
   get value(){return node.val()??'';},
   set value(value){node.val(value);},
   get checked(){return node.is('[checked]');},
   set checked(value){if(value)node.attr('checked','');else node.removeAttr('checked');},
   set hidden(value){if(value)node.attr('hidden','');else node.removeAttr('hidden');},
   set disabled(value){if(value)node.attr('disabled','');else node.removeAttr('disabled');},
   set innerHTML(value){node.html(value);},
   set textContent(value){node.text(value);},
   before(element){node.before(element.node);},
   append(element){node.append(element.node);},
   querySelector(selector){return wrap(node.find(selector).first());},
   addEventListener(type,listener){handlers.set(`${this.id}:${type}`,listener);}
  };
 }
 const get=id=>wrap($('#'+id));
 function enter(suffix,value,prefix='microReport'){
  const target=get(prefix+suffix);
  if(typeof value==='boolean')target.checked=value;
  else target.value=value;
  handlers.get('microReportTiming:input')({target});
 }
 const previous=globalThis.document;
 globalThis.document={getElementById:get,createElement:tag=>wrap($(`<${tag}>`))};
 try{
  bindSmallBusinessWorkspace();
  const result=$('#microReportResult');
  assert.match(result.text(),/Published extension\s*·\s*2026-08-31/);
  enter('Filing','2026-08-31');
  enter('TaxDue','yes');
  assert.equal($('#microReportPaymentField').is('[hidden]'),false);
  enter('Payment','2026-09-01');
  assert.match(result.text(),/Payment\s*·\s*After the comparison date/);
  assert.match(result.find('a').first().attr('href'),/2025-annual-tax-report/);
  enter('Unpaid',true);
  assert.equal(get('microReportPayment').value,'');
  assert.equal($('#microReportPayment').is('[disabled]'),true);
  enter('AsOf','2026-08-31');
  assert.match(result.text(),/Payment\s*·\s*Outstanding on the comparison date/);
  assert.equal(result.find('a').length,0);
  enter('AsOf','2026-09-01');
  assert.match(result.text(),/Payment\s*·\s*Still outstanding after the comparison date/);
  assert.match(result.find('a').first().attr('href'),/2025-annual-tax-report/);
  enter('Unfiled',true);
  assert.equal(get('microReportFiling').value,'');
  assert.match(result.text(),/Short report\s*·\s*Still outstanding after the comparison date/);
  enter('RepresentativeConfirmed',true);
  assert.match(result.text(),/Filing comparison date\s*·\s*2026-09-23/);
  assert.match(result.text(),/Payment comparison date\s*·\s*2026-08-31/);
  enter('AdjustmentScope','payment');
  enter('Adjusted','2026-09-15');
  enter('Confirmed',true);
  assert.match(result.text(),/Payment comparison date\s*·\s*2026-09-15/);
  assert.match(result.text(),/Filing comparison date\s*·\s*2026-09-23/);
  enter('AdjustmentScope','filing');
  assert.equal(get('microReportConfirmed').checked,false);
  assert.match(result.text(),/Payment comparison date\s*·\s*2026-08-31/);
  assert.match($('#microReportRetention').text(),/Form 1301/);
  enter('Certified','100.01','microPension');
  enter('Reported','100.00','microPension');
  enter('Confirmed',true,'microPension');
  assert.match($('#microPensionReportResult').text(),/0\.01 lower/);
  enter('Reported','100.01','microPension');
  assert.equal(get('microPensionConfirmed').checked,false);
  enter('Confirmed',true,'microPension');
  assert.match($('#microPensionReportResult').text(),/amounts match/);
  enter('Year','2024');
  assert.equal(get('microPensionCertified').value,'');
  assert.equal(get('microPensionConfirmed').checked,false);
  assert.equal(get('microReportRepresentativeConfirmed').checked,false);
  assert.equal($('#microReportRetention').is('[hidden]'),true);
  assert.equal(get('microReportFiling').value,'');
  assert.equal(get('microReportPayment').value,'');
  assert.equal(get('microReportAsOf').value,'');
  assert.equal($('#microReportAsOfField').is('[hidden]'),true);
  assert.equal($('#microReportPaymentField').is('[hidden]'),true);
  enter('Filing','2025-08-31');
  assert.match(result.text(),/Short report\s*·\s*After the comparison date/);
  enter('ReceiptsConfirmed',true);
  assert.match(result.text(),/Short report\s*·\s*Before the comparison date/);
  enter('Filing','2025-12-31');
  assert.match(result.text(),/Short report\s*·\s*On the comparison date/);
  assert.equal(result.find('a').first().attr('href'),MICRO_REPORT_REGULATIONS.guidance);
  assert.ok($('#microReportTiming a').toArray().some(link=>$(link).attr('href')===MICRO_REPORT_REGULATIONS.amendment));
  enter('Year','2026');
  assert.equal(get('microReportReceiptsConfirmed').checked,false);
  assert.equal($('#microReportReceiptsField').is('[hidden]'),true);
  assert.match(result.text(),/2027-03-31/);
 }finally{
  globalThis.document=previous;
 }
});
import {SMALL_BUSINESS_EXPLANATIONS} from '../dist/small-business-explanations.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {FORMS} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
import {annualLedger} from '../dist/annual-ledger.mjs';
import {load} from 'cheerio';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8'),json=async p=>JSON.parse(await read(p));
const calc=p=>microBusinessIncome({recordsVerified:true,routeVerified:true,...p});

test('2024 and 2025 use the 120,000 ceiling and require the prior-year compensation request',()=>{
 for(const year of [2024,2025]){
  assert.equal(calc({year,tradeTurnover:120000}).deduction,36000);
  assert.throws(()=>calc({year,tradeTurnover:120001}),/ordinary/);
  const inputs={year,tradeTurnover:110000,warCompensation:10000,directBenefits:5000};
  assert.throws(()=>calc(inputs),/request to apply/);
  const result=calc({...inputs,priorYearCompensationRequestVerified:true});
  assert.equal(result.turnover,120000);
  assert.equal(result.deduction,36000);
  assert.equal(result.incomeComponent,89000);
  assert.equal(calc({year,mode:'exit-transition',tradeTurnover:150000}).deduction,36000);
 }
});

test('Prior-year compensation overflow uses the Tax Authority full-return formula and reconciles in 2024',()=>{
 const inputs={year:2024,mode:'compensation-overflow',tradeTurnover:115000,warCompensation:20000,directBenefits:5000,recordsVerified:true,routeVerified:true};
 const result=microBusinessIncome(inputs);
 assert.equal(result.deduction,34500);
 assert.equal(result.businessComponent,100500);
 assert.equal(result.incomeComponent,105500);
 assert.equal(result.filingRoute,'full-annual-review');
 assert.equal(calc({...inputs,tradeTurnover:120000}).boundaryReview,true);
 const payer=(key,classification,taxable)=>({key,classification,mode:'annual',recordsVerified:true,certificate:{taxable,insured:0,pension:0,withheld:0}});
 const ledger={year:2024,payers:[payer('payer-1','micro-business',100500),payer('payer-2','other-earned',5000)],monthlyPoints:Array(12).fill(2.25),pensionMode:'none',donations:0,scopeVerified:true,pointsVerified:true,noDuplicateReliefVerified:true,microSource:{payerKey:'payer-1',benefitPayerKey:'payer-2',inputs}};
 assert.equal(annualLedger(ledger).taxableIncome,105500);
 assert.throws(()=>annualLedger({...ledger,year:2025}),/same-year micro/);
 assert.throws(()=>annualLedger({...ledger,payers:ledger.payers.slice(0,1)}),/Direct NI benefits/);
});

test('Ordinary constructed case includes qualifying compensation but keeps direct NI benefits outside deduction and ceiling',()=>{const r=calc({tradeTurnover:100000,warCompensation:10000,directBenefits:6000});assert.equal(r.turnover,110000);assert.equal(r.deductionBase,110000);assert.equal(r.deduction,33000);assert.equal(r.businessComponent,77000);assert.equal(r.incomeComponent,83000);assert.equal(r.totalReceipts,116000);assert.equal(r.finalTax,null);assert.equal(r.refund,null);assert.equal(r.eligibilityDetermined,false);});
test('2026 FAQ overflow applies 30% only to VAT turnover and points to full annual review',()=>{const r=calc({mode:'compensation-overflow',tradeTurnover:115000,warCompensation:20000,directBenefits:5000});assert.equal(r.turnover,135000);assert.equal(r.ceilingExcess,12167);assert.equal(r.deductionBase,115000);assert.equal(r.deduction,34500);assert.equal(r.businessComponent,100500);assert.equal(r.incomeComponent,105500);assert.equal(r.filingRoute,'full-annual-review');});
test('Ordinary inclusive statutory ceiling and FAQ exact-boundary ambiguity remain distinct',()=>{assert.equal(calc({tradeTurnover:122833}).deduction,36849.9);assert.throws(()=>calc({tradeTurnover:122833.001}));assert.throws(()=>calc({tradeTurnover:122832,warCompensation:2}));const r=calc({mode:'compensation-overflow',tradeTurnover:122833,warCompensation:1});assert.equal(r.boundaryReview,true);assert.equal(r.deduction,36849.9);assert.equal(calc({mode:'compensation-overflow',tradeTurnover:122832,warCompensation:2}).boundaryReview,false);});
test('Direct taxable benefits alone do not consume turnover ceiling or receive a normative deduction',()=>{const r=calc({directBenefits:200000});assert.equal(r.turnover,0);assert.equal(r.deduction,0);assert.equal(r.incomeComponent,200000);assert.equal(r.ceilingExcess,0);});
test('Qualified statutory exit-year route caps deduction independently of full-year turnover',()=>{const r=calc({mode:'exit-transition',tradeTurnover:150000});assert.equal(r.beforeCap,45000);assert.equal(r.deductionCap,36849.9);assert.equal(r.deduction,36849.9);assert.equal(r.incomeComponent,113150.1);assert.equal(r.filingRoute,'full-annual-review');assert.equal(calc({mode:'exit-transition',tradeTurnover:50000}).deduction,15000);});
test('FAQ overflow cannot be used when trade itself exceeds the ceiling or compensation does not cause an excess',()=>{for(const p of [{tradeTurnover:122834,warCompensation:1},{tradeTurnover:100000,warCompensation:20000},{tradeTurnover:122833,warCompensation:0}])assert.throws(()=>calc({mode:'compensation-overflow',...p}));});
test('No route is inferred from amounts and both independent confirmations are strictly required',()=>{for(const mode of MICRO_MODES)for(const key of ['recordsVerified','routeVerified'])for(const value of [false,'true',1,null])assert.throws(()=>calc({mode,[key]:value}));assert.throws(()=>microBusinessIncome({tradeTurnover:1000}));assert.throws(()=>calc({mode:'guess'}));for(const year of [2023,2027,'2026'])assert.throws(()=>calc({year}));});
test('Invalid money and over-limit receipt totals fail rather than produce misleading income',()=>{for(const key of ['tradeTurnover','warCompensation','directBenefits'])for(const value of [-1,Infinity,NaN,'100',null,1e9+1])assert.throws(()=>calc({[key]:value}));assert.throws(()=>calc({mode:'exit-transition',tradeTurnover:1e9,directBenefits:1}));});
test('Selected formulas preserve fractional input and receipt reconciliation without mutating inputs',()=>{for(const mode of MICRO_MODES){const p={mode,recordsVerified:true,routeVerified:true,tradeTurnover:mode==='ordinary'?100000.123456:122832.123456,warCompensation:mode==='ordinary'?100.987654:10000.987654,directBenefits:1234.56789},before={...p};const r=microBusinessIncome(p);assert.deepEqual(p,before);assert.equal(r.deductionBase,mode==='compensation-overflow'?p.tradeTurnover:p.tradeTurnover+p.warCompensation);assert.equal(r.incomeComponent,r.turnover-r.deduction+p.directBenefits);assert.ok(Math.abs(r.totalReceipts-(r.deduction+r.incomeComponent))<1e-9);assert.ok(r.deduction>=0&&r.incomeComponent>=0);}});
test('All six chapter explanations have real source-page anchors and scoped coverage records',async()=>{const pages=await json('research/ordinance/official-pages.json'),plan=await json('research/ordinance/coverage-plan.json');assert.equal(Object.keys(SMALL_BUSINESS_EXPLANATIONS).length,6);for(const [n,g] of Object.entries(SMALL_BUSINESS_EXPLANATIONS)){assert.match(pages[g.pdfPage-1],new RegExp('87[^\\n]*'+n.slice(2)));const p=plan.entries.find(p=>p.number===n);assert.equal(p.orientation,'scoped-section-explanation');for(const k of ['comprehensiveLegalReview','comprehensiveRegulationsReview','comprehensiveEffectiveDateReview'])assert.equal(p[k],'pending');}assert.equal(SECTION_GUIDES['87ד'].status,'partial');assert.equal(SECTION_GUIDES['87ג'].status,'guidance');assert.ok(READING_PATHS.find(p=>p.id==='small-business').sections.includes('87ז'));});
test('Official FAQ evidence explicitly supports the 2026-only VAT-base overflow formula',async()=>{const e=await json('research/small-business/faq-receipts-evidence.json');assert.match(e.url,/www.gov.il/);assert.match(e.compensationOverflowQuestion2026,/122,833/);assert.match(e.compensationOverflow2026,/2026 בלבד/);assert.match(e.compensationOverflow2026,/במסגרת הדוח השנתי/);assert.match(e.compensationOverflow2026,/מהמחזור במע/);assert.match(e.receiptTreatment,/אינן נכללות בחישוב התקרה/);assert.equal(MICRO_CEILING_2026,122833);});
test('Captured document bytes and hosting provenance remain traceable',async()=>{const src=await json('research/small-business/sources.json');for(const s of src.documents){const b=await readFile(new URL('../research/small-business/'+s.file,import.meta.url));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);}assert.equal(src.documents[0].hosting,'official');assert.equal(src.documents[1].hosting,'third-party mirror of official document');assert.equal(src.documents[0].documentDate,'2025-12-04');});
test('Small-business finder separates VAT registration, income-tax registration, reporting and supporting evidence',async()=>{assert.deepEqual(filterForms(FORMS,{goal:'small-business'}).map(f=>f.id),['MICROREG','MICROREPORT','VATREG','1320','106','1301','116']);assert.deepEqual(filterForms(FORMS,{goal:'small-business',query:'פתיחת תיק'}).map(f=>f.id),['VATREG']);const html=load(await read('dist/index.html'));assert.equal(html('#formGoal option[value="small-business"]').length,1);assert.equal(html('#procedureTax option[value="small-business"]').length,0);});
test('Workspace keeps result scope, original numeric CSV precision and official reporting links visible',async()=>{const ui=await read('dist/small-business-workspace.mjs'),app=await read('dist/app.mjs');assert.match(ui,/String\(v\)/);assert.doesNotMatch(ui,/toFixed/);assert.match(ui,/not actual spending or take-home cash/);assert.match(ui,/Constructed 2026 examples/);assert.match(ui,/already included through an employer/);assert.match(ui,/complete underlying concession\/amendment chain remains under review/);assert.match(MICRO_REPORT_SERVICE,/gov\.il\/he\/service\/report-and-payment-for-micro-business-owner$/);assert.match(ui,/REPORT=MICRO_REPORT_SERVICE/);assert.match(ui,/href="\$\{REPORT\}"/);assert.match(app,/bindSmallBusinessWorkspace\(\)/);assert.match(app,/else setSmallBusinessMode\(route\)/);assert.match(app,/route==='report-timing'\?\$\('microReportTiming'\)/);assert.match(app,/if\(subsection\)subsection.open=true/);});
