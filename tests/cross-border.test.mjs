import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
import {holdingShareCredit,PAYMENT_TYPES,CROSS_BORDER_ROUTES,residencyDayTests,residencyTravelDays,foreignResidenceReview,RESIDENCY_REGULATION_CASES,RESIDENCY_TREATIES,companyResidenceReview,COMPANY_RESIDENCE_TREATIES} from '../dist/cross-border.mjs';
import {CROSS_BORDER_EXPLANATIONS} from '../dist/cross-border-explanations.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {FORMS} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
import {mutualAgreementTiming,overseasAssignmentReference,shippingReassessmentReference} from '../dist/cross-border.mjs';

test('Overseas assignment compares recorded dates without deciding the disputed threshold',()=>{
 const startedOn='2023-06-30';
 assert.deepEqual(overseasAssignmentReference({startedOn,endedOn:'2024-02-28'}),{status:'reference',reference:'2024-02-29',comparison:'before'});
 assert.equal(overseasAssignmentReference({startedOn,endedOn:'2024-02-29'}).comparison,'on');
 assert.equal(overseasAssignmentReference({startedOn,endedOn:'2024-03-01'}).comparison,'after');
 assert.equal(overseasAssignmentReference({startedOn,endedOn:startedOn}).comparison,'before');
 assert.equal(overseasAssignmentReference({startedOn:'2019-01-01',endedOn:'2019-09-01'}).comparison,'on');
 assert.deepEqual(overseasAssignmentReference({startedOn:'2018-12-31',endedOn:'2019-08-31'}),{status:'historical'});
 assert.deepEqual(overseasAssignmentReference({startedOn,endedOn:'2023-06-29'}),{status:'check-dates'});
 assert.deepEqual(overseasAssignmentReference({startedOn,endedOn:'2023-02-29'}),{status:'check-dates'});
});

test('Mutual agreement timing distinguishes an actual treaty period from the Israeli reasonable-time reference',()=>{
 const base={noticeDate:'2024-02-29',periodMonths:'24',filingDate:'2026-02-28',confirmed:true};
 assert.deepEqual(mutualAgreementTiming({...base,rule:'treaty'}),{status:'reference',rule:'treaty',reference:'2026-02-28',comparison:'on'});
 assert.deepEqual(mutualAgreementTiming({...base,rule:'reasonable-time',filingDate:'2027-03-01'}),{status:'reference',rule:'reasonable-time',reference:'2027-02-28',comparison:'after'});
 assert.equal(mutualAgreementTiming({...base,rule:'treaty',confirmed:false}).status,'verify');
 assert.equal(mutualAgreementTiming({...base,rule:'treaty',periodMonths:''}).status,'period');
 assert.equal(mutualAgreementTiming({...base,rule:'treaty',noticeDate:'2025-02-29'}).status,'notice');
});
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8'),json=async p=>JSON.parse(await read(p));
const calc=(p={})=>holdingShareCredit({year:2026,recordsVerified:true,singleCohortVerified:true,priorTax:30000,indexMultiplier:1.1,saleTax:20000,...p});
test('Constructed holding-share credit applies verified index then the sale-tax cap',()=>{const r=calc();assert.equal(r.adjustedPriorTax,33000);assert.equal(r.credit,20000);assert.equal(r.unapplied,13000);assert.equal(r.componentBalance,0);assert.equal(r.eligibilityDetermined,false);assert.equal(r.finalAnnualTax,null);assert.equal(r.refundOrDebt,null);});
test('A cap above eligible adjusted prior tax leaves only a supplied component balance',()=>{const r=calc({saleTax:40000});assert.equal(r.credit,33000);assert.equal(r.componentBalance,7000);assert.equal(r.unapplied,0);});
test('Zero tax, zero cap and unchanged index produce no fictional refund',()=>{assert.equal(calc({priorTax:0}).credit,0);assert.equal(calc({saleTax:0}).credit,0);assert.equal(calc({indexMultiplier:1,saleTax:40000}).credit,30000);assert.equal(calc({priorTax:0,saleTax:0}).componentBalance,0);});
test('The credit cap is continuous and no unsupported declining-index result is invented',()=>{for(const saleTax of [32999.99,33000,33000.01]){const r=calc({saleTax});assert.equal(r.credit,Math.min(33000,saleTax));assert.ok(r.componentBalance>=0);}assert.throws(()=>calc({indexMultiplier:.9999}));});
test('Credit component rejects malformed amounts, missing/false scope and unsupported years',()=>{for(const k of ['priorTax','saleTax'])for(const v of [-1,NaN,Infinity,null,undefined,'10',1e9+1])assert.throws(()=>calc({[k]:v}));for(const v of [0,.9,NaN,Infinity,null,undefined,'1.1',100.1])assert.throws(()=>calc({indexMultiplier:v}));for(const k of ['recordsVerified','singleCohortVerified'])for(const v of [false,1,'true',null])assert.throws(()=>calc({[k]:v}));for(const year of [2025,2027,'2026'])assert.throws(()=>calc({year}));});
test('Single-cohort arithmetic preserves fractions, conserves supplied tax and does not mutate inputs',()=>{const p={year:2026,recordsVerified:true,singleCohortVerified:true,priorTax:12345.678912,indexMultiplier:1.123456789,saleTax:30000.987654},before={...p},r=holdingShareCredit(p);assert.deepEqual(p,before);assert.equal(r.adjustedPriorTax,p.priorTax*p.indexMultiplier);assert.equal(r.credit,r.adjustedPriorTax);assert.equal(r.componentBalance,p.saleTax-r.credit);for(const priorTax of [0,.01,1e3,1e9])for(const saleTax of [0,.01,1e4,1e9]){const r=calc({priorTax,saleTax,indexMultiplier:1.01});assert.ok(r.credit<=saleTax);assert.equal(r.credit+r.componentBalance,saleTax);}});
test('All ten bank-declaration codes and distinct supporting records come from the captured official form',async()=>{const p=await json('research/cross-border/form2513-2-pages.json'),text=p.join(' ');assert.equal(PAYMENT_TYPES.length,10);assert.deepEqual(PAYMENT_TYPES.map(p=>p.code),['01','02','03','04','05','06','07','08','09','10']);for(const p of PAYMENT_TYPES)assert.match(text,new RegExp(p.code));assert.match(PAYMENT_TYPES.find(p=>p.code==='06').evidence,/accountant/);assert.match(PAYMENT_TYPES.find(p=>p.code==='10').evidence,/Tx Hash/);assert.throws(()=>{PAYMENT_TYPES[0].code='99';});});
test('All 23 new explanations preserve scoped coverage, statutory pages and comprehensive pending reviews',async()=>{const p=await json('research/ordinance/coverage-plan.json');assert.equal(Object.keys(CROSS_BORDER_EXPLANATIONS).length,23);for(const [n,g] of Object.entries(CROSS_BORDER_EXPLANATIONS)){const e=p.entries.find(e=>e.number===n);assert.equal(e.orientation,'scoped-section-explanation');assert.equal(e.sourceReconciliation.status,'incomplete');for(const f of ['comprehensiveLegalReview','comprehensiveEffectiveDateReview','comprehensiveRegulationsReview'])assert.equal(e[f],'pending');assert.ok([66,68,69,70,71].includes(g.pdfPage));}assert.equal(SECTION_GUIDES['67ט'].status,'partial');assert.equal(SECTION_GUIDES['68א'].status,'guidance');assert.equal(READING_PATHS.find(p=>p.id==='cross-border-special').sections.length,22);assert.equal(Object.keys(CROSS_BORDER_ROUTES).length,9);});
test('Nonresident restriction preserves the different exact-25-percent limbs and sport excludes coaching',()=>{const g=CROSS_BORDER_EXPLANATIONS['68א'];assert.match(g.paragraphs[0],/more than 25%/);assert.match(g.paragraphs[1],/25% or more/);assert.match(CROSS_BORDER_EXPLANATIONS['75א'].paragraphs[0],/excludes coaching/);assert.match(CROSS_BORDER_EXPLANATIONS['75'].paragraphs[0],/not an automatic incorporation/);});
test('Source inventory verifies direct originals and mirror labels independently of review scope',async()=>{const s=await json('research/cross-border/sources.json');for(const d of s.documents){const b=await readFile(new URL('../'+d.file,import.meta.url));assert.equal(b.length,d.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),d.sha256);assert.ok(d.readPages.every(p=>p>0&&p<=d.pages));}assert.equal(s.documents[0].date,'2025-12-15');assert.equal(s.documents[2].date,'2004-09');assert.match(s.documents[3].hosting,/third-party-mirror/);assert.ok(s.conflicts.length>=5);});
test('Original amendment and official guide show eight-month change plus retained four-month heading',async()=>{const a=await json('research/cross-border/overseas-work2018-gazette-mirror-pages.json'),g=await json('research/procedure/annual-guide-pages.json');assert.match(a[0],/שמונה חודשים/);assert.match(a[0],/מטעמים ביטחוניים/);assert.match(a[5],/2018/);assert.match(g[79],/4/);assert.match(g[79],/8/);assert.match(CROSS_BORDER_EXPLANATIONS['67א'].paragraphs[1],/four-month heading/);});
test('Bank instruction preserves cumulative country/account conditions and actual document date',async()=>{const l=await json('research/cross-border/payments-declaration-expansion2025-pages.json'),f=await json('research/cross-border/form2513-2-pages.json');assert.match(l[0],/15\s+דצמבר2025/);assert.match(l[0],/התנאים המצטברים/);assert.match(l[0],/לחשבון בנק/);assert.match(l[0],/CRS/);assert.match(f[1],/איננו בעל מוסד קבע בישראל/);});
test('New official forms are distinct from returns and appear in a specific cross-border finder',async()=>{assert.deepEqual(filterForms(FORMS,{goal:'cross-border'}).map(f=>f.id),['2513','2513/2','1348','1324','1301']);assert.deepEqual(filterForms(FORMS,{goal:'cross-border',query:'2513/2'}).map(f=>f.id),['2513/2']);const h=load(await read('dist/index.html'));assert.equal(h('#formGoal option[value="cross-border"]').length,1);assert.equal(h('#formGoal option').first().attr('value'),'');assert.match(FORMS.find(f=>f.id==='2513').description,/September 2004/);assert.match(FORMS.find(f=>f.id==='2513/2').description,/CRS/);});
test('Workspace connects five routes, precise export, source limits and stale-result clearing',async()=>{const ui=await read('dist/cross-border-workspace.mjs'),app=await read('dist/app.mjs');assert.match(ui,/current=null/);assert.match(ui,/\.checked=false/);assert.match(ui,/String\(v\)/);assert.doesNotMatch(ui,/toFixed/);assert.match(ui,/not a signed declaration or approval/);assert.match(ui,/no capital gain, eligibility, index\/date selection/i);assert.match(ui,/treaty-only wording|still says treaty country/);assert.match(app,/bindCrossBorderWorkspace\(\)/);assert.match(app,/setCrossBorderRoute\(location.hash.split/);});

test('Section 4A links to work-location preparation and preserves the reporting source',()=>{
 const route=CROSS_BORDER_ROUTES.source;
 assert.equal(route.section,'4א');
 assert.equal(route.checks.length,3);
 assert.match(route.checks[2],/158\/172.*403 and 458/);
 assert.equal(route.sources[1][1],'./legal/evidence/followup-historical-worksource1324.pdf');
 assert.deepEqual(SECTION_GUIDES['4א'].links,[['Prepare cross-border work and pay records','year-end/cross-border/source']]);
});

test('Public-employer sourcing uses both statutory conditions', async()=>{
 const {publicEmployerSource}=await import('../dist/cross-border.mjs');
 assert.equal(publicEmployerSource('yes','yes'),'israel');
 for(const status of ['yes','no','unknown']){
  assert.equal(publicEmployerSource('no',status),'ordinary');
  assert.equal(publicEmployerSource(status,'no'),'ordinary');
 }
 for(const [employer,resident] of [['unknown','yes'],['yes','unknown'],['unknown','unknown']]){
  assert.equal(publicEmployerSource(employer,resident),'pending');
 }
});

test('Permanent-establishment sourcing checks both directions and overlapping pension rules', async()=>{
 const {establishmentSource}=await import('../dist/cross-border.mjs');
 for(const category of ['interest','intangibles','pension']){
  assert.equal(establishmentSource(category,'abroad','israel','ordinary'),'israel');
  assert.equal(establishmentSource(category,'israel','abroad','ordinary'),'foreign');
  assert.equal(establishmentSource(category,'abroad','none','ordinary'),'foreign');
  assert.equal(establishmentSource(category,'israel','','ordinary'),'pending');
 }
 assert.equal(establishmentSource('wages','abroad','israel'),'outside-scope');
 assert.equal(establishmentSource('pension','israel','abroad','israel'),'overlap');
 assert.equal(establishmentSource('pension','israel','','israel'),'pending');
 assert.equal(establishmentSource('pension','abroad','none'),'pension-review');
 assert.equal(establishmentSource('pension','abroad','none','israel'),'israel');
});

test('Cross-border pay reconciliation preserves cents and reports both kinds of discrepancy', async()=>{
 const {reconcileWorkPay}=await import('../dist/cross-border.mjs');
 assert.deepEqual(reconcileWorkPay('0.30','0.1','0.20'),{totalCents:30,israelCents:10,abroadCents:20,remainingCents:0});
 assert.equal(reconcileWorkPay('100','20','30').remainingCents,5000);
 assert.equal(reconcileWorkPay('100','80','30').remainingCents,-1000);
 for(const invalid of ['', '1e2','-1','1.001',100])assert.equal(reconcileWorkPay(invalid,'0','0'),null);
});

test('Residency day tests use both inclusive thresholds and the 2024 leap day',()=>{
 assert.deepEqual(residencyDayTests(['183','0','0']),{days:[183,0,0],total:183,single:true,combined:false});
 assert.deepEqual(residencyDayTests(['30','366','29']),{days:[30,366,29],total:425,single:false,combined:true});
 assert.equal(residencyDayTests(['29','366','30']).combined,false);
 assert.equal(residencyDayTests(['30','365','29']).combined,false);
 assert.equal(residencyDayTests(['182','0','0']).single,false);
 assert.equal(residencyDayTests(['183','242','0']).combined,true);
 assert.deepEqual(residencyDayTests(['','367','-1']),{days:[null,null,null],total:null,single:null,combined:null});
 assert.equal(residencyDayTests(['30','1.5','3']).combined,null);
 assert.equal(residencyDayTests(['30','366','366']).total,null);
 assert.equal(residencyDayTests(['366','0','0']).single,null);
 assert.equal(residencyDayTests(['29','','']).combined,false);
 assert.deepEqual(SECTION_GUIDES['1'].links,[['Check tax-residency days and prepare Form 1348','year-end/cross-border/residence'],['Check company residence','year-end/cross-border/company-residence']]);
});

test('Travel records count distinct inclusive dates across year boundaries',()=>{
 const spans=[['2022-12-31','2023-01-02'],['2023-12-31','2024-01-01'],['2024-02-28','2024-03-01'],['2024-02-29','2024-03-02'],['2025-03-01','2025-03-01'],['2025-12-30','2026-01-01']];
 assert.deepEqual(residencyTravelDays(spans),{counts:[3,5,3],issues:[]});
 assert.deepEqual(residencyTravelDays([...spans,...spans].reverse()),residencyTravelDays(spans));
 assert.deepEqual(residencyTravelDays([['2023-01-01','2025-12-31']]).counts,[365,366,365]);
});
test('Impossible, reversed, missing and out-of-window travel dates are flagged',()=>{
 const result=residencyTravelDays([['2025-02-29','2025-03-01'],['2024-02-29','2024-02-28'],['','2025-01-01'],['2022-01-01','2022-12-31'],['2024-02-29','2024-02-29']]);
 assert.deepEqual(result.counts,[0,1,0]);
 assert.deepEqual(result.issues.map(issue=>issue.index),[0,1,2,3]);
});

test('Four-year foreign residence applies separate inclusive thresholds and two later center-of-life checks',()=>{
 const result=foreignResidenceReview(2023,['182','183'],['abroad','abroad']);
 assert.deepEqual(result.years,[2023,2024,2025,2026]);
 assert.deepEqual(result.abroad,[183,183]);
 assert.deepEqual(result.checks,[true,true,true,true]);
 assert.equal(result.result,'met');
 assert.equal(foreignResidenceReview(2023,['183','182'],['abroad','abroad']).result,'not-met');
 assert.equal(foreignResidenceReview(2023,['182','184'],['abroad','abroad']).result,'not-met');
 assert.equal(foreignResidenceReview(2023,['182','183'],['abroad','israel']).result,'not-met');
 assert.equal(foreignResidenceReview(2023,['182','183'],['abroad','']).result,'pending');
 assert.equal(foreignResidenceReview(2023,['182','367'],['abroad','abroad']).result,'pending');
 assert.equal(foreignResidenceReview(2026,[],[]),null);
});
test('Circular 1/2011 section 3.7.5 examples A and B differ on the second later year',()=>{
 const upTo80DaysInIsrael=['80','80'];
 assert.equal(foreignResidenceReview(2008,upTo80DaysInIsrael,['abroad','abroad']).result,'met');
 assert.equal(foreignResidenceReview(2008,upTo80DaysInIsrael,['abroad','israel']).result,'not-met');
});

test('Special residency cases include all published branches and keep separate evidence requirements',()=>{
 const cases=Object.fromEntries(RESIDENCY_REGULATION_CASES.map(item=>[item.rule,item.evidence]));
 assert.deepEqual(Object.keys(cases),['2(1)','2(2)','3(1)','3(2)','3(3)','3(4)','3(5)','3(6)','3(7)','3(8)']);
 assert.match(cases['2(1)'],/no five-year limit/);
 assert.match(cases['2(2)'],/same employer/);
 assert.match(cases['3(3)'],/Career military service is excluded/);
 assert.match(cases['3(4)'],/half.*three.*request/);
 assert.match(cases['3(7)'],/would not have applied without/);
 assert.match(cases['3(8)'],/§75א.*five/);
});

test('Treaty residence examples preserve the different no-home branches and article scope',()=>{
 const {us,sg}=RESIDENCY_TREATIES;
 assert.match(us.home,/both or neither, compare personal and economic ties/);
 assert.match(us.home,/oleh under §35/);
 assert.match(us.note,/Article 6/);
 assert.match(sg.home,/neither has one, go directly to habitual abode/);
 assert.match(sg.later,/nationality.*mutual agreement/);
 assert.ok(SECTION_GUIDES['196'].links.some(([,route])=>route==='year-end/cross-border/residence'));
});

test('Company residence keeps the incorporation test independent of the management exception',()=>{
 const exception={incorporation:'no',management:'yes',newcomer:'yes',independent:'no',request:'no'};
 assert.equal(companyResidenceReview(exception),'exception');
 assert.equal(companyResidenceReview({...exception,incorporation:'yes'}),'incorporation');
 assert.equal(companyResidenceReview({...exception,management:'no'}),'neither');
 assert.equal(companyResidenceReview({...exception,newcomer:'no'}),'management');
 assert.equal(companyResidenceReview({...exception,independent:'yes'}),'management');
 assert.equal(companyResidenceReview({...exception,request:'yes'}),'management');
 for(const key of Object.keys(exception))assert.equal(companyResidenceReview({...exception,[key]:''}),'pending');
});

test('Company treaty guidance preserves the UK and US rules before mutual agreement',()=>{
 const {uk,us}=COMPANY_RESIDENCE_TREATIES;
 assert.match(uk.process,/effective management.*incorporated/);
 assert.match(uk.pending,/extent and in the manner agreed/);
 assert.match(us.pending,/Articles 26, 27 and 31.*dividend, interest and royalty/);
 assert.equal(us.url,RESIDENCY_TREATIES.us.url);
});

test('Section 73 compares requests against six years from the assessed year end',()=>{
 const input={periodEnd:'2020-12-31',assessedUnder73:true};
 assert.deepEqual(shippingReassessmentReference(input),{status:'reference',reference:'2026-12-31',comparison:null});
 assert.equal(shippingReassessmentReference({...input,filedOn:'2026-12-30'}).comparison,'before');
 assert.equal(shippingReassessmentReference({...input,filedOn:'2026-12-31'}).comparison,'on');
 assert.equal(shippingReassessmentReference({...input,filedOn:'2027-01-01'}).comparison,'after');
 assert.equal(shippingReassessmentReference({...input,filedOn:'2020-12-31'}).status,'check-dates');
 assert.equal(shippingReassessmentReference({...input,assessedUnder73:false}).status,'verify-assessment');
});
