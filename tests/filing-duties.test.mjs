import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {prepareBusinessNotice,prepareBusinessClosure,preparePaidAssistance,prepareSigning,filingDutiesCSV,BUSINESS_EVENTS} from '../dist/filing-duties.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {TOOLS,filterTools} from '../dist/tool-directory.mjs';
const b={event:'business-start',person:'individual',eventDate:'2026-11-09',receiptDate:'2026-11-09',after:'Consulting / place A',before:'Place B',office:'Office record A',document:'Notice v1',receipt:'Acknowledgment A',channel:'5329',officeVerified:'yes',writtenNotice:'yes',routeVerified:'yes',submissionEvidence:'yes'};
const p={document:'Return v1',helper:'Helper A',paid:'yes',declaration:'yes',helperDetails:'yes',versionRetained:'yes'};
const s={document:'Return v1 + attachments',signer:'self',authorityRecord:'Record A',contentsReviewed:'yes',versionRetained:'yes',authority:'yes',spouseAuthority:'yes'};
function undecided(r){for(const k of ['compliance','filingDuty','operativeDeadline','authorityValidated','signatureValidated'])assert.equal(r[k],null);assert.equal(r.officialSubmission,false);}
test('Form 2550 counts from verified demand receipt and keeps independent closure records',()=>{
 const p={stopDate:'2026-11-01',receivedDate:'2026-11-26',responseDate:'2026-12-10',receiptVerified:true,
  income:'sent',withholding:'not-applicable',vat:'confirmed',insurance:'open'};
 const application=prepareBusinessClosure({...p,request:'apply'});
 assert.equal(application.demandTiming,null);
 const demand={...p,request:'demand'};
 const result=prepareBusinessClosure(demand);
 assert.equal(result.demandTiming.calendarReference,'2026-12-10');
 assert.equal(result.demandTiming.comparison,'on');
 assert.equal(prepareBusinessClosure({...demand,receiptVerified:false}).demandTiming.status,'verify-service');
 assert.equal(prepareBusinessClosure({...demand,responseDate:'2026-11-25'}).demandTiming.comparison,'check-filing-date');
 assert.equal(result.items.find(item=>item.id==='income').state,'unknown');
 assert.equal(result.items.find(item=>item.id==='vat').state,'recorded');
 assert.equal(result.items.some(item=>item.id==='withholding'),false);
 assert.match(filingDutiesCSV(result),/Ordinary 14-day calendar reference","2026-12-10/);
 undecided(result);
});
test('134 captures every actual event without importing the135120day demand',()=>{for(const event of Object.keys(BUSINESS_EVENTS)){const r=prepareBusinessNotice({...b,event});assert.equal(r.section,'134');assert.equal(r.statutoryEventReference,b.eventDate);assert.equal(r.recordedItems,6);assert.equal(r.openItems,0);assert.match(r.rule,/no later than the start\/change date/);undecided(r);}assert.match(prepareBusinessNotice(b).draft,/טיוטת הכנה בלבד/);});
test('134 all unknown facts yield concrete open items rather than a false deadline or successful submission',()=>{const r=prepareBusinessNotice({...b,eventDate:'',receiptDate:'',after:'',office:'',document:'',receipt:'',officeVerified:'unknown',writtenNotice:'unknown',routeVerified:'unknown',submissionEvidence:'unknown'});assert.equal(r.recordedItems,0);assert.equal(r.openItems,6);assert.equal(r.statutoryEventReference,null);assert.equal(r.chronology,'insufficient-dates');assert.equal(r.items.find(x=>x.id==='receipt').state,'unknown');undecided(r);});
test('134 chronology is only entered calendar order including earlier and same-day evidence',()=>{for(const [receiptDate,expected]of [['2026-11-08','receipt-before-event'],['2026-11-09','same-calendar-date'],['2026-11-10','receipt-after-event']]){const r=prepareBusinessNotice({...b,receiptDate});assert.equal(r.chronology,expected);undecided(r);}});
test('134 same-day calendar comparison requires evidence of delivering the actual notice',()=>{
 const verified={...b,noticeDatesVerified:true};
 for(const [receiptDate,comparison,daysFromReference] of [['2026-11-08','before',-1],['2026-11-09','on',0],['2026-11-10','after',1]]){
  const r=prepareBusinessNotice({...verified,receiptDate});
  assert.deepEqual(r.timing,{status:'reference',basis:'event-date',reference:b.eventDate,comparison,daysFromReference});
  undecided(r);
 }
 for(const missing of [{receipt:''},{noticeDatesVerified:false},{routeVerified:'unknown'},{officeVerified:'no'},{channel:'address'}]){
  assert.equal(prepareBusinessNotice({...verified,...missing}).timing.comparison,null);
 }
});
test('134 separates the former 90 calendar days from a window reaching 1 July 2003',()=>{
 const verified={...b,event:'move',channel:'office',noticeDatesVerified:true};
 const former=prepareBusinessNotice({...verified,eventDate:'2003-04-01',receiptDate:'2003-06-30'});
 assert.deepEqual(former.timing,{status:'reference',basis:'former-90-days',reference:'2003-06-30',comparison:'on',daysFromReference:0});
 const transition=prepareBusinessNotice({...verified,eventDate:'2003-04-02',receiptDate:'2003-07-01'});
 assert.deepEqual(transition.timing,{status:'transition-review',reference:'2003-07-01'});
 assert.equal(prepareBusinessNotice({...verified,eventDate:'1980-01-30'}).timing.status,'historical-review');
 assert.equal(prepareBusinessNotice({...verified,eventDate:'1980-01-31',receiptDate:'1980-04-30'}).timing.comparison,'on');
 assert.equal(prepareBusinessNotice({...verified,event:'profession-start',eventDate:'1978-08-22',receiptDate:'1978-11-20'}).timing.comparison,'on');
 assert.equal(prepareBusinessNotice({...verified,event:'profession-start',eventDate:'1978-08-21'}).timing.status,'historical-review');
 const csv=filingDutiesCSV(former);
 assert.match(csv,/"Calendar reference","2003-06-30"/);
 assert.match(csv,/"Days from reference \(signed\)","0"/);
});
test('134 identifies events before the 2003 commencement for historical review',()=>{
 const historical=prepareBusinessNotice({...b,eventDate:'2003-06-30',receiptDate:'2003-07-01'});
 assert.equal(historical.historicalNotice,true);
 assert.equal(historical.chronology,'receipt-after-event');
 assert.match(historical.rule,/applicable historical version/);
 assert.ok(historical.sources.some(url=>url.endsWith('/laws_standards-law_law1892.pdf')));
 undecided(historical);
 const current=prepareBusinessNotice({...b,eventDate:'2003-07-01',receiptDate:'2003-07-01'});
 assert.equal(current.historicalNotice,false);
 assert.match(current.rule,/no later than the start\/change date/);
});
test('134 evidence yes without actual references remains open; changes need both sides',()=>{for(const [key,id]of [['office','office'],['document','written-notice'],['receipt','receipt'],['receiptDate','receipt'],['after','change-record']])assert.equal(prepareBusinessNotice({...b,[key]:''}).items.find(x=>x.id===id).state,'missing');assert.equal(prepareBusinessNotice({...b,event:'activity-change',before:''}).items.find(x=>x.id==='change-record').state,'missing');assert.equal(prepareBusinessNotice({...b,before:''}).items.find(x=>x.id==='change-record').state,'recorded');});
test('134 official service choices branch by entity and actual event',()=>{assert.equal(prepareBusinessNotice(b).services.length,2);const entity=prepareBusinessNotice({...b,person:'company',channel:'4436'});assert.equal(entity.services.length,1);assert.match(entity.services[0].url,/itc4436$/);assert.equal(entity.routeWarnings.length,0);assert.ok(entity.sources.some(url=>url.endsWith('/income-tax-guide-open-business')));assert.equal(prepareBusinessNotice({...b,person:'unknown',channel:'unknown'}).services.length,2);assert.ok(prepareBusinessNotice({...b,channel:'4436'}).routeWarnings.length);assert.ok(prepareBusinessNotice({...b,person:'company',event:'move',channel:'4436'}).routeWarnings.length);assert.match(prepareBusinessNotice({...b,event:'additional-location',channel:'address'}).services[0].note,/keeping the existing one/);const move=prepareBusinessNotice({...b,event:'move',channel:'address'});assert.equal(move.services.length,1);assert.match(move.services[0].url,/update-addresses/);for(const change of [{channel:'address'},{person:'company'},{event:'move',channel:'exempt-opening'}])assert.ok(prepareBusinessNotice({...b,...change}).routeWarnings.length);});
test('143 paid help requires the declaration on the actual document, independent of payment records',()=>{const r=preparePaidAssistance(p);assert.equal(r.helperDeclaration,'required-on-actual-document');assert.equal(r.openItems,0);assert.equal(preparePaidAssistance({...p,declaration:'no'}).items.find(x=>x.id==='declaration').state,'missing');assert.equal(preparePaidAssistance({...p,helper:''}).items.find(x=>x.id==='helper-details').state,'missing');undecided(r);});
test('143 unknown payment keeps the paid branch open and unpaid answers make no exemption award',()=>{const unknown=preparePaidAssistance({...p,paid:'unknown'});assert.equal(unknown.helperDeclaration,'unresolved');assert.ok(unknown.items.some(x=>x.id==='payment-unresolved'&&x.state==='unknown'));const unpaid=preparePaidAssistance({...p,paid:'no',declaration:'unknown',helper:''});assert.equal(unpaid.helperDeclaration,'paid-condition-not-reported');assert.ok(!unpaid.items.some(x=>x.id==='declaration'));undecided(unpaid);});
test('144 registered spouse alone preserves its own actual power-of-attorney evidence',()=>{const r=prepareSigning({...s,signer:'registered-spouse-only',spouseAuthority:'unknown'});assert.equal(r.spouseRule,true);assert.equal(r.items.find(x=>x.id==='spouse-authority').state,'unknown');assert.match(r.spouseExplanation,/declaring possession/);assert.equal(prepareSigning({...s,signer:'registered-spouse-only',authorityRecord:''}).items.find(x=>x.id==='spouse-authority').state,'missing');for(const signer of ['self','both-spouses'])assert.equal(prepareSigning({...s,signer}).spouseRule,false);undecided(r);});
test('144 representative authority does not follow from143paid help or reviewed contents',()=>{const r=prepareSigning({...s,signer:'representative',authority:'unknown'});assert.equal(r.items.find(x=>x.id==='authority').state,'unknown');assert.equal(r.openItems,1);const u=prepareSigning({...s,signer:'unknown',contentsReviewed:'no'});assert.ok(u.items.some(x=>x.id==='signer'&&x.state==='unknown'));assert.equal(u.items.find(x=>x.id==='contents').state,'missing');undecided(r);});
test('144 actual-version retention is independent of contents and the statutory presumption remains explicit',()=>{const r=prepareSigning({...s,versionRetained:'unknown'});assert.equal(r.openItems,1);assert.match(r.rule,/unless the contrary is proved/);assert.match(r.rule,/knowing its contents/);undecided(r);});
test('Impossible dates, invented states, invalid branches and coercions are rejected',()=>{for(const eventDate of ['2026-02-29','2026-04-31','2026-1-01','1899-12-31','2101-01-01',1,null])assert.throws(()=>prepareBusinessNotice({...b,eventDate}));for(const fn of [()=>prepareBusinessNotice({...b,event:'closure'}),()=>prepareBusinessNotice({...b,person:'trust'}),()=>prepareBusinessNotice({...b,channel:'automatic'}),()=>prepareSigning({...s,signer:'helper'})])assert.throws(fn);for(const v of [true,false,1,null,undefined,'done']){assert.throws(()=>prepareBusinessNotice({...b,writtenNotice:v}));assert.throws(()=>preparePaidAssistance({...p,paid:v}));assert.throws(()=>prepareSigning({...s,authority:v}));}for(const v of [null,1,'a'.repeat(161)])assert.throws(()=>preparePaidAssistance({...p,document:v}));});
test('Input records are cloned and untouched, and CSV preserves unknowns and protects spreadsheet formula aliases',()=>{const before=structuredClone(b),r=prepareBusinessNotice(b);r.inputs.after='changed';assert.deepEqual(b,before);const out=filingDutiesCSV(preparePaidAssistance({...p,document:'=HYPERLINK("unsafe")',helper:' @SUM(1)'}));assert.ok(out.startsWith('\uFEFF'));assert.match(out,/'=HYPERLINK\(""unsafe""\)/);assert.match(out,/'@SUM/);assert.match(out,/"Operative deadline","Not determined"/);assert.match(out,/"Official submission","false"/);assert.throws(()=>filingDutiesCSV({route:'other'}));});
test('Retained actual source bytes, accessible page, tax year and bounded read scope are preserved',async()=>{const inv=JSON.parse(await readFile(new URL('../research/filing-duties/sources.json',import.meta.url)));for(const r of inv.filter(x=>x.file)){const b=await readFile(new URL('../'+r.file,import.meta.url));assert.equal(b.length,r.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),r.sha256);}const form=inv.find(x=>x.file?.endsWith('filing-form1301-2025.pdf'));assert.equal(form.printedTaxYear,2025);assert.deepEqual(form.readPages,[5]);assert.equal(inv.filter(x=>x.capture==='official-indexed-text').length,4);});
test('All three destinations preserve workflow provenance and comprehensive review remains pending',async()=>{for(const [n,key]of [['134','business'],['143','preparer'],['144','signing']]){const route='year-end/filing-duties/'+key;assert.equal(SECTION_GUIDES[n].status,n==='134'?'partial':'guidance');const t=TOOLS.find(t=>t.route===route);assert.equal(t.type,n==='134'?'calculation':'preparation');assert.ok(t.sections.includes(n));assert.ok(filterTools({query:n}).some(t=>t.route===route));}const plan=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url)));for(const n of ['134','143','144']){const e=plan.entries.find(e=>e.number===n);assert.equal(e.filingDutiesReview.status,n==='134'?'calendar-reference-and-notice-preparation':'document-based-preparation-only');for(const k of ['comprehensiveLegalReview','comprehensiveRegulationsReview','comprehensiveEffectiveDateReview'])assert.equal(e[k],'pending');}assert.equal(plan.entries.find(e=>e.number==='134ב').implementation.kind,'workflow');});
test('Browser integration binds the real host and clears stale results on edited evidence',async()=>{const ui=await readFile(new URL('../dist/filing-duties-workspace.mjs',import.meta.url),'utf8'),app=await readFile(new URL('../dist/app.mjs',import.meta.url),'utf8');assert.match(ui,/\$\('reportingWorkspace'\)\.insertAdjacentElement/);assert.match(app,/bindReportingWorkspace\(\);bindFilingDutiesWorkspace\(\);/);assert.match(app,/location\.hash\.startsWith\('#year-end\/filing-duties\/'\)/);assert.match(ui,/e\.addEventListener\('input',clear\)/);assert.match(ui,/window\.addEventListener\('hashchange',update\)/);assert.match(ui,/\.disabled=!on/);assert.match(ui,/esc\(r\.draft\)/);});
