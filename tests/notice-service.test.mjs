import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';import {noticeSignaturePreparation as signature,noticeDeliveryPreparation as delivery,noticeDefectPreparation as defects,noticeServiceCSV as csv,NOTICE_SOURCES} from '../dist/notice-service.mjs';import {TOOLS} from '../dist/tool-directory.mjs';import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';import {FORMS} from '../dist/data.mjs';import {filterForms} from '../dist/planning.mjs';
const ctx={year:2026,mode:'scenario',scopeVerified:true};
const s={...ctx,notice:'Notice A',documentRecord:'Original A',authorizationRecord:'Actual authority A',challengeRecord:'',digitalRecord:'',framework237:'yes',appearanceDemand:'no',signerReviewed:'yes',contraryEvidence:'no',form:'officer-name'};
const d={...ctx,method:'registered',destination:'israel',recipient:'self',outcome:'delivered',notice:'Notice A',dispatchRecord:'Actual dispatch A',addressRecord:'Actual address history',postalRecord:'Actual receipt/tracking',representationRecord:'',usualArrivalRecord:'',digitalRecord:'',disputeRecord:'',framework238:'yes',methodReviewed:'yes',properDispatch:'yes',addressReviewed:'yes',representationReviewed:'unknown',events:[{type:'opened',date:'2026-11-08',record:'Reading record'},{type:'dispatched',date:'2026-11-01',record:'Postal receipt'},{type:'delivered',date:'2026-11-03',record:'Actual delivery'}]};
const f={...ctx,kind:'assessment',defect:'tax-amount',notice:'Notice A',documentRecord:'Original',comparisonRecord:'Comparison',personRecord:'Person memo',substanceRecord:'Substance memo',serviceRecord:'Service proof',analysisRecord:'Legal memo',framework159:'yes',substanceReviewed:'yes',personIdentified:'yes',properNoticeService:'yes',essentialParticulars:'yes'};
test('Digital notice guidance distinguishes authenticated delivery and both registered-post resend paths',()=>{
 const input={...d,method:'digital',digitalRule:'registered'};
 const first=delivery({...input,digitalSequence:'identified'});
 assert.match(first.digitalReview.checks[2],/high level of certainty/);
 assert.match(first.digitalReview.timing,/seven-day fallback.*conditional/);
 assert.equal(first.postalReference,null);
 const confirmed=delivery({...input,digitalSequence:'resent-confirmed'});
 assert.match(confirmed.digitalReview.checks[2],/at least two registered contact details/);
 const unconfirmed=delivery({...input,digitalSequence:'resent-unconfirmed'});
 assert.match(unconfirmed.digitalReview.checks[2],/further send.*different method/);
 assert.match(csv(unconfirmed),/Digital delivery route.*§3ו/);
 assert.ok(unconfirmed.sources.includes(NOTICE_SOURCES.voice));
});
test('Hand equivalent requires identification, and an unknown basis remains a review',()=>{
 const input={...d,method:'digital',digitalRule:'personal',digitalSequence:'resent-unconfirmed'};
 const hand=delivery(input);
 assert.equal(hand.inputs.digitalSequence,undefined);
 assert.match(hand.digitalReview.checks.at(-1),/same underlying law to allow another delivery method/);
 assert.doesNotMatch(hand.digitalReview.timing,/seven-day/);
 for(const digitalRule of ['unknown','other']){
  assert.match(delivery({...input,digitalRule}).digitalReview.title,/Check which delivery rule/);
 }
 assert.equal(delivery({...input,method:'registered'}).digitalReview,null);
 for(const patch of [{digitalRule:'fake'},{digitalRule:'registered',digitalSequence:'fake'}]){
  assert.throws(()=>delivery({...input,...patch}),RangeError);
 }
});
test('Overseas post uses one day after a supported ordinary arrival, across calendar years',()=>{
 const input={...d,destination:'abroad',usualArrivalDate:'2026-12-31',usualArrivalRecord:'Verified ordinary arrival'};
 assert.deepEqual(delivery(input).postalReference,{date:'2027-01-01',baseDate:'2026-12-31',days:1,destination:'abroad'});
 assert.equal(delivery({...input,usualArrivalRecord:''}).postalReference,null);
 assert.equal(delivery({...input,usualArrivalDate:'2026-10-31'}).postalReference,null);
 assert.equal(delivery({...input,method:'digital'}).postalReference,null);
 assert.match(csv(delivery(input)),/"Section 238 calendar reference","2027-01-01"/);
});
test('Without one verified dispatch event no postal reference is selected',()=>{
 const dispatched=d.events.find(event=>event.type==='dispatched');
 for(const events of [[],[d.events[0]],[{...dispatched,record:''}],[{...dispatched,date:''}],[dispatched,{...dispatched,date:'2026-11-02'}]]){
  assert.equal(delivery({...d,events}).postalReference,null);
 }
 assert.equal(delivery({...d,postalRecord:''}).postalReference,null);
 assert.equal(delivery({...d,method:'hand'}).postalReference,null);
});
function noAward(r){for(const k of ['authenticity','signerAuthority','documentValidity','lawfulService','deemedServiceDate','responseDeadline','appealDeadline','assessmentCancellation','tax','refund'])assert.equal(r[k],null);assert.equal(r.officialSubmission,false);}
test('237 ordinary name/printed/signature forms remain references, never authentication',()=>{for(const form of ['officer-name','printed-signature','apparent-signature']){const r=signature({...s,form});assert.equal(r.branch,'ordinary-form-reference');noAward(r);}assert.equal(signature({...s,form:'unknown'}).branch,'unresolved');});
test('Appearance demand does not use the ordinary printed-name shortcut',()=>{const r=signature({...s,appearanceDemand:'yes'});assert.equal(r.branch,'appearance-signature-review');assert.ok(r.reason.includes('not substituted'));noAward(r);assert.equal(signature({...s,appearanceDemand:'unknown'}).branch,'unresolved');});
test('Contrary evidence and actual appointment gaps are retained without deciding presumption',()=>{const r=signature({...s,signerReviewed:'unknown',authorizationRecord:'',contraryEvidence:'yes'});assert.ok(r.next.some(x=>x.includes('appointment/authorisation')));assert.ok(r.next.some(x=>x.includes('contrary-evidence record')));noAward(r);});
test('Other governing framework is not silently processed as237or238',()=>{assert.equal(signature({...s,framework237:'no'}).branch,'other-framework-review');assert.equal(delivery({...d,framework238:'no'}).branch,'other-framework-review');assert.equal(defects({...f,framework159:'no'}).branch,'other-framework-review');});
test('Registered-post evidence requires actual dispatch, address and postal records',()=>{assert.equal(delivery(d).branch,'registered-evidence-recorded');for(const patch of [{dispatchRecord:''},{addressRecord:''},{postalRecord:''},{properDispatch:'unknown'},{addressReviewed:'no'}])assert.equal(delivery({...d,...patch}).branch,'registered-proof-unresolved');assert.equal(delivery({...d,methodReviewed:'unknown'}).branch,'unresolved');noAward(delivery(d));});
test('Domestic and overseas references use separate verified starting dates',()=>{const a=delivery(d),b=delivery({...d,destination:'abroad'});assert.ok(a.wording.includes('sixth day'));assert.ok(b.wording.includes('ordinarily arrive by post'));assert.ok(b.next.some(x=>x.includes('ordinary postal arrival evidence')));assert.deepEqual(a.postalReference,{date:'2026-11-07',baseDate:'2026-11-01',days:6,destination:'israel'});assert.equal(b.postalReference,null);noAward(a);noAward(b);});
test('Actual refusal and unclaimed statuses remain different',()=>{const refusal=delivery({...d,outcome:'refused'}),unclaimed=delivery({...d,outcome:'unclaimed'});assert.ok(refusal.next.some(x=>x.includes('238(b)')));assert.ok(unclaimed.next.some(x=>x.includes('separately from refusal')));assert.ok(!unclaimed.next.some(x=>x.startsWith('238(b)')));noAward(refusal);noAward(unclaimed);});
test('Representative delivery remains an authority/evidence question rather than personal-reading rule',()=>{const r=delivery({...d,recipient:'representative'});assert.ok(r.next.some(x=>x.includes('registration/revocation history')));const known=delivery({...d,recipient:'representative',representationReviewed:'yes',representationRecord:'Actual authority'});assert.ok(known.next.some(x=>x.includes('not automatically disregarded')));noAward(known);});
test('Digital and hand routes do not inherit registered-post timing or blanket validity',()=>{const digital=delivery({...d,method:'digital'}),hand=delivery({...d,method:'hand'});assert.equal(digital.branch,'separate-digital-regime-review');assert.equal(hand.branch,'actual-hand-delivery-review');assert.ok(digital.next.some(x=>x.includes('governing digital-delivery law')));assert.ok(!digital.wording.includes('sixth day'));noAward(digital);noAward(hand);});
test('Timeline sorts records while retaining original order, later knowledge and each party claim',()=>{const input={...d,events:[...d.events,{type:'claimed',date:'2026-11-03',record:'Party B claim'},{type:'attempted',date:'',record:'Date unresolved'}]};const before=JSON.stringify(input),r=delivery(input);assert.equal(JSON.stringify(input),before);assert.deepEqual(r.timeline.map(x=>x.index),[1,2,3,0,4]);assert.equal(r.events[0].type,'opened');assert.equal(r.timeline.at(-1).date,null);noAward(r);});
test('Unresolved events produce preparation gaps without invented dates',()=>{const r=delivery({...d,events:[{type:'delivered',date:'',record:''}]});assert.ok(r.next.some(x=>x.includes('event evidence or dates remain unresolved')));assert.equal(r.timeline[0].date,null);assert.ok(delivery({...d,events:[]}).next.some(x=>x.includes('Record distinct issue')));noAward(r);});
test('159 preserves substance and proper-service conditions even for actual amount differences',()=>{const r=defects(f);assert.equal(r.branch,'substance-and-service-review');assert.ok(r.next.some(x=>x.includes('proper service')));assert.ok(r.next.some(x=>x.includes('not automatically a cancelled assessment')));for(const patch of [{properNoticeService:'no'},{essentialParticulars:'unknown'},{substanceReviewed:'no'}])noAward(defects({...f,...patch}));assert.ok(defects({...f,comparisonRecord:''}).next.some(x=>x.includes('compared versions')));noAward(r);});
test('Strict scope, real dates, event bounds and references reject malformed input',()=>{for(const patch of [{year:2027},{scopeVerified:false},{mode:'auto'},{method:'email'},{properDispatch:true},{events:Array(13).fill(d.events[0])},{events:[{type:'delivered',date:'2026-02-29',record:'A'}]},{events:[{type:'fake',date:'2026-11-01',record:'A'}]},{notice:null}])assert.throws(()=>delivery({...d,...patch}));assert.equal(delivery({...d,events:[{type:'delivered',date:'2024-02-29',record:'A'}]}).events[0].date,'2024-02-29');});
test('CSV keeps original events and safe evidence cells rather than a computed legal date',()=>{const r=delivery({...d,notice:'=FORMULA',events:[{type:'claimed',date:'2026-11-03',record:'+claim'}]}),out=csv(r);assert.ok(out.startsWith('\uFEFF'));assert.ok(out.includes("'=FORMULA"));assert.ok(out.includes("'+claim"));assert.ok(out.includes('deemedServiceDate'));assert.ok(out.includes('Unresolved'));assert.ok(csv(signature(s)).includes('ordinary-form-reference'));assert.ok(csv(defects(f)).includes('substance-and-service-review'));});
test('Retained sources and bounded preparation routes are traceable',()=>{for(const x of JSON.parse(fs.readFileSync('research/notice-service/sources.json','utf8')).filter(x=>x.file)){const b=fs.readFileSync(x.file);assert.equal(b.length,x.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),x.sha256);}for(const href of Object.values(NOTICE_SOURCES).filter(x=>!x.startsWith('https:')))assert.ok(fs.existsSync('dist/'+href.split('#')[0]));for(const k of ['159','237'])assert.equal(SECTION_GUIDES[k].status,'guidance');assert.equal(SECTION_GUIDES['238'].status,'partial');const tools=TOOLS.filter(x=>x.route.startsWith('year-end/notices/'));assert.equal(tools.length,3);assert.equal(tools.find(x=>x.route.endsWith('/delivery')).type,'calculation');assert.ok(tools.filter(x=>!x.route.endsWith('/delivery')).every(x=>x.type==='preparation'));assert.ok(fs.readFileSync('dist/notice-service-workspace.mjs','utf8').includes("$('procedureWorkspace').insertAdjacentElement"));});
test('Address finder keeps individual postal/residential route separate from business update',()=>{const card=FORMS.find(x=>x.id==='140');assert.ok(card.next.includes('Population Authority'));assert.ok(card.description.includes('later update'));assert.deepEqual(filterForms(FORMS,{goal:'notices'}).map(x=>x.id),['2279א','140']);assert.ok(TOOLS.some(x=>x.route==='forms/notices'&&x.type==='forms'));});
