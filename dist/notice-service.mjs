import {serviceCalendarReference} from './service-calendar.mjs';

export const NOTICE_SOURCES={law:'legal/income-tax-ordinance-btl.pdf#page=161',defects:'legal/income-tax-ordinance-btl.pdf#page=140',judgment:'legal/evidence/notice-judgment15217-12-20.pdf#page=17',tao:'legal/evidence/followup-procedure-notice-tao.pdf#page=3',addresses:'legal/evidence/notice-instruction03-2026.pdf#page=16',addressService:'https://www.gov.il/en/service/update-addresses',digital:'legal/evidence/followup-procedure-digital-notice-amendment2.pdf#page=7',voice:'legal/evidence/followup-procedure-digital-notice-amendment5.pdf#page=2',personalArea:'https://www.gov.il/he/service/personal_area_taxes'};
export const NOTICE_EVENTS={issued:'Document issued',dispatched:'Dispatched',attempted:'Delivery attempted',delivered:'Delivered to recorded recipient',refused:'Recorded refusal',unclaimed:'Uncollected / unclaimed',returned:'Returned',opened:'Personally opened/read',forwarded:'Representative forwarded it',claimed:'A party’s claimed service date'};
const ref=(x,k)=>{if(x===undefined)return '';if(typeof x!=='string'||x.length>240)throw new RangeError('Keep a short reference of at most 240 characters for '+k+'.');return x.trim();};
const tri=(p,k)=>{if(!['yes','no','unknown'].includes(p[k]))throw new RangeError('Establish yes, no or unknown for '+k+'.');return p[k];};
const choose=(x,list,k)=>{if(!list.includes(x))throw new RangeError('Choose the actual '+k+' or unknown.');return x;};
function context(p){if(p.year!==2026||!['scenario','records'].includes(p.mode)||p.scopeVerified!==true)throw new RangeError('Use the selected 2026 review and establish or explicitly assume the actual notice, governing framework and evidence.');return{year:p.year,mode:p.mode};}
function date(x){if(x==='')return null;if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))throw new RangeError('Use a real ISO event date or leave its date unresolved.');const d=new Date(x+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==x||+x.slice(0,4)<1900||+x.slice(0,4)>2100)throw new RangeError('Use a real event date between 1900 and 2100.');return x;}
const registeredSequence={
 identified:'Keep proof that the recipient confirmed receipt or that the sender received a record showing the message was displayed after the recipient identified themselves with a high level of certainty.',
 'resent-confirmed':'If there was no qualifying acknowledgement or display record on the first send, check when the message was resent, that it went to at least two registered contact details after a reasonable time, and that receipt or display was then recorded.',
 'resent-unconfirmed':'Check the first resend to at least two registered contact details after a reasonable time. If there was still no acknowledgement or display record, check the further send to two registered details. Where possible, one send must use a different method. The law makes provision for a registered constraint on using another method.',
 unknown:'Find the record of acknowledgement or display after identification, or obtain the complete resend history. Section 3ו distinguishes these routes.',
};

function digitalNoticeReview(rule,sequence){
 if(rule==='unknown'||rule==='other') return {
  title:'Check which delivery rule governs this notice',
  checks:['Find the legal provision governing delivery of this particular notice and any special digital rule or order.','Keep the original message, the dispatch and access records, and the notification and document it pointed to. The Tax Authority personal area lets users enter contact details and choose a preferred channel. Check the registered details and the evidence of delivery separately.'],
 };
 const registered=rule==='registered';
 const checks=[
  'Check that the sender used an approved system under §3ג and at least one registered digital contact detail of the recipient. Check address registration, any opt-out, the applicable rules for the sender and notice, and any specific digital-delivery provision or order.',
  'Keep the dispatch log, the clear explanation of any legal presumption of delivery, and the record of a failure-detection mechanism with no failure notice. For email, check the measures taken to reach the recipient’s primary inbox.',
  registered?registeredSequence[sequence]:registeredSequence.identified,
 ];
 if(!registered) checks.push('For hand delivery, §3ז(b) also requires the same underlying law to allow another delivery method.');
 return {
  title:registered?'Registered-post equivalent · §3ו':'Delivery with confirmation or by hand · §3ז',
  checks,
  timing:registered?'Section 3ח(b) preserves the day count in the law governing the notice where it has its own delivery presumption, as §238 does. The seven-day fallback in §3ח(a) is conditional. Verify which send or other event starts the count for this notice.':'Identify the legally relevant acknowledgement or record of display and check the timing rule for that notice.',
 };
}
const noAward={authenticity:null,signerAuthority:null,documentValidity:null,lawfulService:null,deemedServiceDate:null,responseDeadline:null,appealDeadline:null,assessmentCancellation:null,tax:null,refund:null,officialSubmission:false};
export function noticeSignaturePreparation(p={}){
 const ctx=context(p),inputs={notice:ref(p.notice,'notice alias'),documentRecord:ref(p.documentRecord,'actual original/version'),authorizationRecord:ref(p.authorizationRecord,'actual appointment/authority'),challengeRecord:ref(p.challengeRecord,'contrary evidence'),digitalRecord:ref(p.digitalRecord,'governing electronic-signature rules')};for(const k of ['framework237','appearanceDemand','signerReviewed','contraryEvidence'])inputs[k]=tri(p,k);inputs.form=choose(p.form,['unknown','apparent-signature','printed-signature','officer-name','other'],'signature form');
 let branch='unresolved',reason='Keep the actual notice, version, issuer and applicable signature rules.';
 if(inputs.framework237==='no'){branch='other-framework-review';reason='The supplied facts place the notice outside this selected 237 framework. Establish its actual governing law; no validity finding follows.';}
 else if(inputs.framework237==='yes'){
  if(inputs.appearanceDemand==='yes'){branch='appearance-signature-review';reason='An actual demand for personal/witness appearance has a specific 237(a) signature/authorisation requirement. The ordinary printed-signature or officer-name wording is not substituted for that review. No wet-ink/electronic-signature dispute is decided.';}
  else if(inputs.appearanceDemand==='no'&&['apparent-signature','printed-signature','officer-name'].includes(inputs.form)){branch='ordinary-form-reference';reason='237(a) recognises the stated ordinary-notice signature/printed-signature/officer-name forms. Keep actual issuer, appointment and document evidence; a recorded form does not authenticate a notice.';}
 }
 const next=[];if(!inputs.documentRecord)next.push('Keep the complete actual notice, all pages, attachments and the original electronic/paper version.');if(inputs.signerReviewed!=='yes'||!inputs.authorizationRecord)next.push('Establish actual assessing-officer identity and appointment/authorisation, particularly for an appearance demand.');next.push('237(b) addresses an apparent appointee signature unless the contrary is proved. Preserve actual contrary evidence and its procedural treatment; MAS does not decide the presumption or a forgery allegation.','Keep electronic-signature, actual delivery and the substantive procedural route separate. No missing handwritten mark alone is converted into cancellation.');if(inputs.contraryEvidence==='yes'&&!inputs.challengeRecord)next.push('Keep the actual contrary-evidence record, rather than only a conclusion that the signature is invalid.');
 return{route:'signature',...ctx,inputs,branch,reason,next,sources:[NOTICE_SOURCES.law],...noAward};
}
export function noticeDeliveryPreparation(p={}){
 const ctx=context(p),inputs={method:choose(p.method,['unknown','registered','hand','digital','other'],'delivery method'),destination:choose(p.destination,['unknown','israel','abroad'],'recipient location'),recipient:choose(p.recipient,['unknown','self','representative','other'],'actual recipient'),outcome:choose(p.outcome,['unknown','delivered','refused','unclaimed','returned','other'],'postal/delivery outcome')};for(const k of ['notice','dispatchRecord','addressRecord','postalRecord','representationRecord','usualArrivalRecord','digitalRecord','disputeRecord'])inputs[k]=ref(p[k],k);for(const k of ['framework238','methodReviewed','properDispatch','addressReviewed','representationReviewed'])inputs[k]=tri(p,k);
 if(!Array.isArray(p.events)||p.events.length>12)throw new RangeError('Keep up to twelve distinct actual event records.');
 const events=p.events.map((x,i)=>{if(!x||typeof x!=='object')throw new RangeError('Keep an actual event record.');if(!Object.hasOwn(NOTICE_EVENTS,x.type))throw new RangeError('Choose the actual event type.');return{index:i,type:x.type,title:NOTICE_EVENTS[x.type],date:date(x.date),record:ref(x.record,'event evidence')};});
 const timeline=[...events].sort((a,b)=>a.date===b.date?a.index-b.index:a.date===null?1:b.date===null?-1:a.date.localeCompare(b.date));
 const established=inputs.framework238==='yes'&&inputs.methodReviewed==='yes',postal=established&&inputs.method==='registered'&&inputs.properDispatch==='yes'&&inputs.addressReviewed==='yes'&&!!inputs.dispatchRecord&&!!inputs.addressRecord&&!!inputs.postalRecord;
 const branch=inputs.framework238==='no'?'other-framework-review':!established?'unresolved':inputs.method==='digital'?'separate-digital-regime-review':inputs.method==='registered'?(postal?'registered-evidence-recorded':'registered-proof-unresolved'):inputs.method==='hand'?'actual-hand-delivery-review':'unresolved';
 const wording=inputs.method==='registered'&&inputs.destination==='israel'?'For properly sent and addressed registered post to a person in Israel, §238(a) uses the sixth day after dispatch.':inputs.method==='registered'&&inputs.destination==='abroad'?'For properly sent and addressed registered post to a person outside Israel, §238(a) uses the day after the letter would ordinarily arrive by post.':'Identify the rules for the actual method of delivery. Email, SMS and portal messages have their own requirements.';
 const dispatches=events.filter(event=>event.type==='dispatched');
 const dispatch=dispatches.length===1&&dispatches[0].record?dispatches[0].date:null;
 const overseas=inputs.method==='registered'&&inputs.destination==='abroad';
 const digital=inputs.method==='digital';
 if(digital){
  inputs.digitalRule=choose(p.digitalRule??'unknown',['unknown','registered','personal','other'],'digital delivery rule');
  if(inputs.digitalRule==='registered') inputs.digitalSequence=choose(p.digitalSequence??'unknown',Object.keys(registeredSequence),'digital dispatch sequence');
 }
 const digitalReview=digital?digitalNoticeReview(inputs.digitalRule,inputs.digitalSequence):null;
 const ordinaryArrival=overseas?date(p.usualArrivalDate??''):null;
 if(overseas) inputs.usualArrivalDate=ordinaryArrival;
 let postalReference=null;
 if(postal&&dispatch&&['israel','abroad'].includes(inputs.destination)){
  const baseDate=overseas?ordinaryArrival:dispatch;
  if(baseDate&&(!overseas||(inputs.usualArrivalRecord&&baseDate>=dispatch))){
   const days=overseas?1:6;
   const {calendarReference}=serviceCalendarReference({serviceDate:baseDate,serviceConfirmed:true},{days});
   postalReference={date:calendarReference,baseDate,days,destination:inputs.destination};
  }
 }
 const next=[];if(!postal&&inputs.method==='registered')next.push('Keep proof that the actual letter containing this notice was properly dispatched and addressed, not only an internal issue date or an unrelated tracking screenshot.');if(overseas&&!inputs.usualArrivalRecord)next.push('Establish the ordinary postal arrival evidence and applicable overseas rules.');if(inputs.recipient==='representative')next.push(inputs.representationReviewed==='yes'&&inputs.representationRecord?'Keep actual scope, registration, appointment/revocation, delivery recipient and version evidence. Representative delivery is not automatically disregarded because the taxpayer read it later.':'Establish the actual representative, authority scope, registration/revocation history and proof of delivery. A representative label alone does not prove service.');
 if(postal&&!dispatch) next.push('Record one verified dispatch event with its date and evidence.');
 if(postal&&inputs.destination==='unknown') next.push('Verify whether the recipient was in Israel or abroad for this branch.');
 if(postal&&overseas&&(!ordinaryArrival||(dispatch&&ordinaryArrival<dispatch))) next.push('Enter the verified ordinary postal arrival date for the overseas letter, on or after dispatch.');
 if(inputs.outcome==='refused')next.push('238(b) concerns actual refusal of a notice sent as in 238(a). Keep proof of refusal and the governing dispatch/address conditions; no lawful-service finding is awarded.');if(inputs.outcome==='unclaimed'||events.some(x=>x.type==='unclaimed'))next.push('Uncollected/unclaimed is recorded separately from refusal. This tool does not automatically turn one status into the other or decide its legal effect.');if(inputs.method==='digital')next.push('Keep the actual governing digital-delivery law/order, consent or other legal basis, account/contact history, full message, delivery/access logs and dispute evidence. This preparation does not pronounce digital delivery valid or invalid.');
 if(events.some(x=>!x.record||!x.date))next.push('Some event evidence or dates remain unresolved. Keep original timestamps, time zones and source records; chronological display does not authenticate them.');if(!events.length)next.push('Record distinct issue, dispatch, attempts, actual delivery and personal-reading events as supported.');
 next.push('Keep each party’s claimed date and contrary evidence. No earliest, latest, opened or system-entry date is automatically selected as the operative service date.','Current Authority instruction 3/2026 PDF16 distinguishes individuals’ Population Authority postal/residential addresses from business addresses and corporations. Keep the address actually applicable at dispatch, update acknowledgements and any expiry; a later update does not itself decide earlier service.','Review the actual assessment/objection/court/collection route, extensions, time-computation rules and all current instruments. A six-day wording reference is not an appeal deadline.');
 const sources=[NOTICE_SOURCES.law,NOTICE_SOURCES.tao,NOTICE_SOURCES.judgment,NOTICE_SOURCES.addresses,NOTICE_SOURCES.addressService];
 if(digital) sources.push(NOTICE_SOURCES.digital,NOTICE_SOURCES.voice,NOTICE_SOURCES.personalArea);
 return{route:'delivery',...ctx,inputs,branch,wording,postalReference,digitalReview,events,timeline,next,sources,...noAward};
}
export function noticeDefectPreparation(p={}){
 const ctx=context(p),inputs={kind:choose(p.kind,['unknown','assessment','payment-order','other'],'document kind'),defect:choose(p.defect,['unknown','name','income-description','tax-amount','notice-difference','form','other'],'actual alleged defect')};for(const k of ['notice','documentRecord','comparisonRecord','personRecord','substanceRecord','serviceRecord','analysisRecord'])inputs[k]=ref(p[k],k);for(const k of ['framework159','substanceReviewed','personIdentified','properNoticeService','essentialParticulars'])inputs[k]=tri(p,k);
 const branch=inputs.framework159==='no'?'other-framework-review':inputs.framework159==='yes'?'substance-and-service-review':'unresolved';
 const next=['159(a) concerns actual substance and effect, conformity with the Ordinance/intent and identification of the person. It is not a general permission for every procedural error.','159(b) addresses stated assessment errors or assessment/notice differences subject to proper service of an assessment notice containing in substance the underlying particulars. Do not silently drop that condition.','Keep the actual original and compared versions, person/income/tax particulars, explanations and correction history. An amount discrepancy is not automatically a cancelled assessment, corrected liability or refund.','Keep signature, actual service, substantive challenge and procedural response/appeal routes separate. MAS does not classify an error as harmless or decide a court outcome.'];for(const[key,t]of [['documentRecord','complete original document'],['comparisonRecord','compared versions and exact discrepancy'],['personRecord','actual person-identification facts'],['substanceRecord','substance and governing law analysis'],['serviceRecord','actual notice/service proof'],['analysisRecord','actual legal/procedural analysis']])if(!inputs[key])next.push('Prepare the '+t+'.');
 return{route:'defects',...ctx,inputs,branch,next,sources:[NOTICE_SOURCES.defects,NOTICE_SOURCES.judgment],...noAward};
}
export function noticeServiceCSV(r){const rows=[['MAS · notice evidence','No authenticity, validity, service date or deadline decision'],['Route',r.route],['Year',r.year],['Mode',r.mode],...Object.entries(r.inputs),['Reference stage',r.branch],['Selected wording',r.wording??r.reason??''],...(r.postalReference?[['Section 238 calendar reference',r.postalReference.date],['Calendar reference starts from',r.postalReference.baseDate],['Calendar days added',r.postalReference.days]]:[]),...(r.digitalReview?[['Digital delivery route',r.digitalReview.title],...r.digitalReview.checks.map(item=>['Digital delivery evidence to review',item]),...(r.digitalReview.timing?[['Digital timing rule',r.digitalReview.timing]]:[])]:[]),...(r.events??[]).flatMap(x=>[['Original event order',x.index+1],['Event',x.title],['Recorded date',x.date],['Evidence',x.record]]),...r.next.map(x=>['Prepare/review',x]),...Object.entries(noAward),...r.sources.map(x=>['Source',x]),['Checked','2026-11-09 · comprehensive legal/regulatory/effective-date review pending']];return '\uFEFF'+rows.map(row=>row.map(v=>{let s=v===null?'Unresolved':String(v);if(/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
