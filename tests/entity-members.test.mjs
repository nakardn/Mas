import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
import {ENTITY_ROUTES,kibbutzFundCeilingReference,kibbutzFundMemberCheck,kibbutzStudyFundDeduction,kibbutzStudyFundRecord,kibbutzStudyFundRows,partnershipComponent} from '../dist/entity-members.mjs';
import {csv} from '../dist/exports.mjs';
import {ENTITY_EXPLANATIONS} from '../dist/entity-explanations.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {FORMS} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8'),json=async p=>JSON.parse(await read(p));
test('§58A member count includes ages 21 through 69 with every statutory condition met',()=>{
 const facts={ageAtYearEnd:21,section54Member:true,regularWork:true,otherFundContributions:false,qualifyingPayment:true};
 assert.equal(kibbutzFundMemberCheck(facts).included,true);
 assert.equal(kibbutzFundMemberCheck({...facts,ageAtYearEnd:69}).included,true);
 for(const change of [{ageAtYearEnd:20},{ageAtYearEnd:70},{section54Member:false},{regularWork:false},{otherFundContributions:true},{qualifyingPayment:false}]){
  const check=kibbutzFundMemberCheck({...facts,...change});
  assert.equal(check.included,false);
  assert.equal(check.reasons.length,1);
 }
 assert.equal(kibbutzFundMemberCheck({...facts,regularWork:null}),null);
});
test('§58A applies the funded-member ceiling before the exclusion and deduction cap',()=>{
 const facts={income:550000,memberCeiling:199000,eligibleMembers:2,payments:22000,scopeVerified:true};
 assert.deepEqual(kibbutzStudyFundDeduction(facts),{
  combinedCeiling:398000,qualifyingIncome:398000,excludedPayments:9950,deductionCeiling:17910,deduction:12050
 });
 assert.equal(kibbutzStudyFundDeduction({...facts,payments:50000}).deduction,17910);
 assert.equal(kibbutzStudyFundDeduction({...facts,payments:9000}).deduction,0);
 assert.equal(kibbutzStudyFundDeduction({...facts,eligibleMembers:0}).deduction,0);
 assert.throws(()=>kibbutzStudyFundDeduction({...facts,memberCeiling:undefined}));
 assert.throws(()=>kibbutzStudyFundDeduction({...facts,scopeVerified:false}));
});
const calc=p=>partnershipComponent({income:200000,scopeVerified:true,partners:[{share:60,cashDrawings:30000},{share:40,cashDrawings:50000}],...p});
const fund=p=>kibbutzStudyFundRecord({year:2025,ceilingEvidence:'Constructed arithmetic fixture only; not a verified annual ceiling',income:550000,memberCeiling:199000,eligibleMembers:2,payments:22000,scopeVerified:true,...p});
test('Study-fund payment breakdown distinguishes the threshold, deduction and excess',()=>{
 const partial=fund();assert.equal(partial.thresholdPortion,9950);assert.equal(partial.result.deduction,12050);assert.equal(partial.aboveCapPortion,0);assert.equal(partial.notDeducted,9950);
 const capped=fund({payments:50000});assert.equal(capped.thresholdPortion,9950);assert.equal(capped.result.deduction,17910);assert.equal(capped.aboveCapPortion,22140);assert.equal(capped.notDeducted,32090);
 const low=fund({payments:9000});assert.equal(low.thresholdPortion,9000);assert.equal(low.result.deduction,0);assert.equal(low.aboveCapPortion,0);
});
test('Gazette 1554 uses the enacted 1996 and 1997 thresholds before the ordinary 1998 rates',()=>{
 const facts={income:100000,payments:6000};
 const results=[1996,1997,1998,2017,2026].map(year=>fund({...facts,year}));
 assert.deepEqual(results.map(({result})=>[result.excludedPayments,result.deductionCeiling,result.deduction]),[
  [800,1500,1500],[1700,3000,3000],[2500,4500,3500],[2500,4500,3500],[2500,4500,3500],
 ]);
 const rows=kibbutzStudyFundRows(results[0]);
 assert.ok(rows.some(([label,value])=>label==='0.8% threshold (ILS)'&&value==='800'));
 assert.ok(rows.some(([label])=>label==='Original transition rates · Gazette 1554'));
});
test('Study-fund breakdown reconciles payments at zero, both statutory boundaries and fractional amounts',()=>{
 for(const income of [0,.01,100000,550000,1e9])for(const eligibleMembers of [0,1,2,100]){
  const base=fund({income,eligibleMembers}).result.qualifyingIncome;
  for(const payments of [0,.01,base*.025,base*.07,50000.13,1e9]){
   const r=fund({income,eligibleMembers,payments});
   assert.ok(Math.abs(r.thresholdPortion+r.result.deduction+r.aboveCapPortion-payments)<=1e-6);
   assert.ok([r.thresholdPortion,r.result.deduction,r.aboveCapPortion].every(x=>x>=0));
   assert.ok(r.result.deduction<=r.result.deductionCeiling);
   assert.equal(r.notDeducted,payments-r.result.deduction);
  }
 }
});
test('Study-fund records require a supported year and actual ceiling reference without mutating inputs',()=>{
 const input={year:2026,ceilingEvidence:'  Verified document reference 2026  ',income:550000,memberCeiling:199000,eligibleMembers:2,payments:22000,scopeVerified:true},before=structuredClone(input),r=kibbutzStudyFundRecord(input);
 assert.deepEqual(input,before);assert.equal(r.ceilingEvidence,'Verified document reference 2026');assert.equal(r.year,2026);
 for(const year of [1995,2016,2028,'2025',NaN])assert.throws(()=>fund({year}),RangeError);
 for(const ceilingEvidence of ['', '   ',null,12,'a'.repeat(241)])assert.throws(()=>fund({ceilingEvidence}),RangeError);
 assert.throws(()=>fund({scopeVerified:false}),RangeError);
});
test('The kibbutz deduction estimate follows the 2024 indexation freeze and retains the ceiling provenance in exports',()=>{
 const years=[2023,2024,2025,2026,2027];
 assert.deepEqual(years.map(year=>kibbutzFundCeilingReference(year).amount),[283905,293397,293397,293397,293397]);
 assert.equal(kibbutzFundCeilingReference(2027).baseYear,2024);
 for(const year of [1996,2022,2028,'2024'])assert.equal(kibbutzFundCeilingReference(year),null);
 const {amount,evidence}=kibbutzFundCeilingReference(2027);
 const record=fund({year:2027,income:750000,memberCeiling:amount,payments:30000,ceilingEvidence:evidence});
 assert.equal(record.result.qualifyingIncome,586794);
 assert.equal(record.result.deduction,15330.15);
 assert.equal(record.statutoryEstimate,true);
 const rows=kibbutzStudyFundRows(record);
 assert.match(rows.find(([label])=>label==='Ceiling source')[1],/MAS statutory estimate for 2027/);
 assert.match(rows.find(([label])=>label==='Ceiling limit')[1],/Confirm the annual section 58A amount for filing/);
 assert.equal(fund({year:2027,memberCeiling:amount,ceilingEvidence:'My ceiling record for 2027'}).statutoryEstimate,false);
});
test('Study-fund download preserves original numeric values, year, evidence and assessment limits',()=>{
 const record=fund({year:2026,income:98765.4321,payments:12345.6789,ceilingEvidence:'=Reference "A", 2026'}),rows=kibbutzStudyFundRows(record),file=csv(rows);
 assert.equal(rows.find(r=>r[0]==='Taxable income before this deduction (ILS)')[1],'98765.4321');
 assert.ok(file.includes('"12345.6789"'));assert.ok(file.includes('Source record: =Reference ""A"", 2026'));
 assert.match(rows[1][1],/preparation only/);assert.match(rows.find(r=>r[0]==='Limit')[1],/not tax saved/);
 assert.match(rows.find(r=>r[0]==='Ceiling limit')[1],/has not verified/);
 assert.ok(rows.some(r=>r[1]==='https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=50'));
});
test('Constructed ordinary partnership allocates taxable profit by entitlement independently of cash',()=>{const r=calc();assert.deepEqual(r.rows.map(p=>p.incomeComponent),[120000,80000]);assert.deepEqual(r.rows.map(p=>p.cashDrawings),[30000,50000]);assert.equal(r.allocated,200000);assert.equal(r.cashDrawings,80000);assert.equal(r.eligibilityDetermined,false);assert.equal(r.finalTax,null);assert.equal(r.refund,null);});
test('Changing cash drawings cannot alter the income shares and cash can exceed current income',()=>{const a=calc(),b=calc({partners:[{share:60,cashDrawings:300000},{share:40,cashDrawings:500000}]});assert.deepEqual(a.rows.map(r=>r.incomeComponent),b.rows.map(r=>r.incomeComponent));assert.equal(b.cashDrawings,800000);});
test('Zero taxable income does not turn cash drawings into modeled income or a refund',()=>{const r=calc({income:0});assert.equal(r.allocated,0);assert.equal(r.cashDrawings,80000);assert.equal(r.finalTax,null);});
test('Profit entitlement shares total exactly 100%; no normalization or near-equality shortcut',()=>{for(const shares of [[50,49],[50,51],[50,49.999999],[100,0],[-1,101],[33.333333,33.333333,33.333333]])assert.throws(()=>calc({partners:shares.map(share=>({share,cashDrawings:0}))}));const r=calc({partners:[33.333333,33.333333,33.333334].map(share=>({share,cashDrawings:0}))});assert.equal(r.rows.length,3);assert.ok(Math.abs(r.arithmeticResidual)<1e-9);});
test('Shares reject strings, scientific tiny fractions and more than six decimal places',()=>{for(const share of ['60',NaN,Infinity,null,0.0000001,50.0000001])assert.throws(()=>calc({partners:[{share,cashDrawings:0},{share:40,cashDrawings:0}]}));});
test('Strict verified scope and supported year are required before any allocation',()=>{for(const scopeVerified of [false,'true',1,null])assert.throws(()=>calc({scopeVerified}));for(const year of [2025,2027,'2026'])assert.throws(()=>calc({year}));});
test('Negative, malformed, nonfinite and excessive input amounts do not produce plausible output',()=>{for(const income of [-1,Infinity,NaN,'100',null,1e9+1])assert.throws(()=>calc({income}));for(const cashDrawings of [-1,Infinity,NaN,'0',null,1e9+1])assert.throws(()=>calc({partners:[{share:60,cashDrawings},{share:40,cashDrawings:0}]}));assert.throws(()=>calc({partners:[{share:60,cashDrawings:1e9},{share:40,cashDrawings:1}]}));});
test('Tool row limits and malformed partner arrays are explicit',()=>{for(const partners of [[],null,{},[{share:100,cashDrawings:0}],Array(11).fill({share:10,cashDrawings:0}),[null,{share:40,cashDrawings:0}]])assert.throws(()=>calc({partners}));assert.equal(calc({partners:Array(10).fill({share:10,cashDrawings:0})}).rows.length,10);});
test('Fractional values preserve full arithmetic, report residual and never mutate input',()=>{const p={income:123456.789123,scopeVerified:true,partners:[{share:33.333333,cashDrawings:1234.56789},{share:66.666667,cashDrawings:0}]},before=structuredClone(p),r=partnershipComponent(p);assert.deepEqual(p,before);assert.equal(r.rows[0].incomeComponent,p.income*.33333333);assert.equal(r.rows[0].cashDrawings,1234.56789);assert.equal(r.arithmeticResidual,r.income-r.allocated);});
test('Allocation reconciles over zero, fractional and large income with distinct fixed entitlements',()=>{for(const income of [0,.01,1.234567,200000,1e9])for(const shares of [[60,40],[50,50],[.000001,99.999999],[12.345678,87.654322]]){const r=calc({income,partners:shares.map(share=>({share,cashDrawings:0}))});assert.ok(Math.abs(r.allocated+r.arithmeticResidual-income)<1e-7);assert.ok(r.rows.every(p=>p.incomeComponent>=0));}});
test('All nineteen guides refer to actual ordinance text and source pages; historical sections stay historical',async()=>{const data=await json('dist/legal/ordinance.json'),pages=await json('research/ordinance/official-pages.json'),plan=await json('research/ordinance/coverage-plan.json');assert.equal(Object.keys(ENTITY_EXPLANATIONS).length,19);for(const [n,g] of Object.entries(ENTITY_EXPLANATIONS)){assert.ok(data.entries.some(e=>e.number===n));assert.match(pages[g.pdfPage-1],new RegExp(n.replace(/([א-ת])/g,'[^\\n]*$1')));const e=plan.entries.find(e=>e.number===n);assert.equal(e.orientation,'scoped-section-explanation');assert.equal(e.comprehensiveLegalReview,'pending');assert.equal(e.comprehensiveEffectiveDateReview,'pending');assert.equal(e.comprehensiveRegulationsReview,'pending');}for(const n of ['59','60'])assert.equal(data.entries.find(e=>e.number===n).legalStatus,'repealed');assert.match(ENTITY_EXPLANATIONS['53א'].summary,/2024.*2023/);});
test('Ordinary allocation, insurer component and cooperative preparation have distinct coverage labels and route conditions',()=>{assert.equal(SECTION_GUIDES['63'].status,'partial');assert.equal(SECTION_GUIDES['60ב'].status,'guidance');assert.equal(SECTION_GUIDES['53'].status,'partial');assert.equal(Object.keys(ENTITY_ROUTES).length,5);assert.match(ENTITY_ROUTES['renewing-60b'].evidence[0],/written majority consent/);assert.match(ENTITY_ROUTES.agricultural.evidence[1],/written consent/);assert.match(ENTITY_ROUTES['renewing-60a'].framework,/grossed-up budget/);assert.ok(READING_PATHS.find(p=>p.id==='entity-member').sections.includes('63'));});
test('Captured official forms and reused primary-source bytes match their source inventory',async()=>{const s=await json('research/entity-members/sources.json');for(const d of [...s.documents,...s.existingSources]){const bytes=await readFile(new URL('../research/entity-members/'+d.file,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),d.sha256);if(d.bytes)assert.equal(bytes.length,d.bytes);assert.equal(d.hosting,'official');}assert.equal(s.documents[0].sha256,s.documents[1].sha256);});
test('Service evidence preserves the contradictory label instead of treating it as a legal election',async()=>{const e=await json('research/entity-members/kibbutz-service-evidence.json'),p=await json('research/entity-members/partnership-service-evidence.json');assert.match(e.content,/טפסים 1229 ו-1229ב/);assert.match(e.content,/סעיף 60ב/);assert.match(e.content,/טופס 1229 - דיווח של קיבוץ מתחדש בהתאם לסעיף 60א/);assert.match(p.instructions,/כל אחד מהשותפים/);assert.match(p.instructions,/הסכם שותפות/);});
test('Partnership and cooperative form collections distinguish form roles and historical template years',async()=>{assert.deepEqual(filterForms(FORMS,{goal:'partnership'}).map(f=>f.id).sort(),['106','116','1301','1320','1504']);assert.equal(filterForms(FORMS,{goal:'cooperative'}).length,8);assert.deepEqual(filterForms(FORMS,{goal:'cooperative',query:'1229ב'}).map(f=>f.id),['1229ב']);assert.match(FORMS.find(f=>f.id==='1228').description,/2025 form, updated December 2025/);assert.equal(FORMS.find(f=>f.id==='1228').source,'kibbutz2025');assert.match(FORMS.find(f=>f.id==='1228').description,/60B route does not require this form/);assert.match(FORMS.find(f=>f.id==='1443').description,/2024/);const h=load(await read('dist/index.html'));for(const goal of ['partnership','cooperative']){assert.equal(h(`#formGoal option[value="${goal}"]`).length,1);assert.equal(h(`#procedureTax option[value="${goal}"]`).length,0);}});
test('Workspace explains cash, tax and election limits and preserves original numeric CSV values',async()=>{const ui=await read('dist/entity-workspace.mjs'),app=await read('dist/app.mjs');assert.match(ui,/String\(p.incomeComponent\)/);assert.doesNotMatch(ui,/toFixed/);assert.match(ui,/Cash drawings are not subtracted/);assert.match(ui,/not each partner’s tax bill/);assert.match(ui,/not classify an entity/);assert.match(ui,/Constructed example loaded/);assert.match(app,/bindEntityWorkspace\(\)/);assert.match(app,/setEntityRoute\(location.hash.split/);});
