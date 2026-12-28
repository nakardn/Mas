import {downloadBlob} from './localized-download.mjs';
import {prepareBusinessNotice,prepareBusinessClosure,preparePaidAssistance,prepareSigning,filingDutiesCSV,FILING_DUTY_ROUTES,FILING_DUTY_SOURCES,BUSINESS_EVENTS,CLOSURE_FILES,CLOSURE_STATES} from './filing-duties.mjs';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opts=(rows,value)=>rows.map(([v,t])=>`<option value="${v}"${v===value?' selected':''}>${t}</option>`).join('');
const tri=(key,label)=>`<label>${label}<select id="fd-${key}">${opts([['unknown','Unknown / not yet checked'],['no','Missing / no'],['yes','Recorded / yes']],'unknown')}</select></label>`;
const ref=(key,label)=>`<label>${label}<input id="fd-${key}" type="text" maxlength="160" placeholder="Use a short alias or record reference"></label>`;
const date=(key,label)=>`<label>${label}<input id="fd-${key}" type="date" min="1900-01-01" max="2100-12-31"><small>Leave blank if the actual date is not established.</small></label>`;
let route='business',current=null;
function clear(){current=null;$('filingDutiesResult').hidden=true;$('filingDutiesPlaceholder').hidden=false;$('filingDutiesStatus').textContent='';}
function closureFields(){
 const requests=[['unknown','Check the form or notice'],['apply','I am requesting closure'],['demand','The assessing office sent me a §135 demand with 14 days to respond']];
 return `<fieldset><legend>Closure and response dates</legend>
  ${date('stopDate','Actual date the activity ceased')}
  <label>How did you get Form 2550?<select id="fd-request">${opts(requests,'unknown')}</select></label>
  <div id="fd-demandDates" hidden>
   ${date('receivedDate','Date you received the demand')}
   ${date('responseDate','Date the signed response was delivered · optional')}
   <label class="check"><input id="fd-closureReceiptVerified" type="checkbox"><span>I verified when I received this demand and its 14-day instruction. If I entered a response date, I verified completed delivery.</span></label>
  </div>
 </fieldset><fieldset><legend>Check each file independently</legend>
  ${Object.entries(CLOSURE_FILES).map(([key,label])=>`<label>${label}<select id="fd-${key}">${opts(Object.entries(CLOSURE_STATES),'unknown')}</select></label>`).join('')}
 </fieldset><p class="dp-note">Review any outstanding annual return, advance payments and final withholding reports for the year that activity stopped. Keep the official decisions and their effective dates.</p>
 <p><a href="#year-end/reporting/annual-withholding/corrections">Respond to an annual Form 126 or 856 filing demand →</a></p>
 <p>${link(FILING_DUTY_SOURCES.form2550,'Read Form 2550')} · <a href="#ordinance/סעיף_135">Read §135 →</a> · <a href="#year-end/procedure/prepare">Check annual return dates →</a> · <a href="#year-end/small-business/report-timing">Check a type 44 short report →</a> · <a href="#year-end/small-business/withholding-certificate">Verify a withholding certificate for a payment →</a></p>`;
}
function fields(){clear();const r=FILING_DUTY_ROUTES[route];$('fd-route').value=route;$('filingDutiesHeading').textContent=r.title;$('fd-intro').textContent=r.intro;
 $('fd-placeholder-title').innerHTML=route==='closure'?'Track each closure decision.':'What happened?<br>Who helped?<br>Who signs?';
 $('fd-startup-note').hidden=route==='closure';
 $('fd-fields').innerHTML=route==='closure'?closureFields():route==='business'?`<fieldset><legend>01 · Identify the event</legend><label>What actually changed?<select id="fd-event">${opts(Object.entries(BUSINESS_EVENTS),'business-start')}</select></label><label>Person / entity<select id="fd-person">${opts([['unknown','Not established'],['individual','Individual'],['company','Company or other entity']],'unknown')}</select></label>${date('eventDate','Actual start / change date')}${ref('before','Activity and place before · alias')}${ref('after','New activity and actual place · alias')}</fieldset><fieldset><legend>02 · Prepare the written notice</legend>${ref('office','Competent assessing office · reference')}${tri('officeVerified','Jurisdiction checked against the actual business / profession location?')}${ref('document','Written notice · version reference')}${tri('writtenNotice','Actual written notice prepared and retained?')}<label>Official route being checked<select id="fd-channel">${opts([['unknown','Not yet established'],['office','Actual competent assessing office'],['5329','Individual Form 5329 service'],['4436','Entity Form 4436 service'],['address','Official business-address update'],['exempt-opening','Eligible individual exempt-dealer opening']],'unknown')}</select></label>${tri('routeVerified','This route and its requirements checked for this event and person?')}</fieldset><fieldset><legend>03 · Retain the submission trail</legend>${tri('submissionEvidence','Actual submission evidence held?')}${date('receiptDate','Date on actual acknowledgment / delivery evidence')}${ref('receipt','Submission evidence · reference')}<label class="check"><input id="fd-noticeDatesVerified" type="checkbox"><span>I verified the actual business event date and the date the written notice was delivered to the competent office.</span></label></fieldset>`:route==='preparer'?`<fieldset><legend>01 · Identify the actual document</legend>${ref('document','Return / notice / form and version · alias')}${tri('paid','Was help provided to another person for payment?')}</fieldset><fieldset><legend>02 · Check the helper’s declaration</legend>${ref('helper','Actual helper · alias')}${tri('declaration','Helper’s paid-assistance declaration on the actual document?')}${tri('helperDetails','Required helper particulars completed on that form?')}${tri('versionRetained','Actual prepared / declared version retained?')}<p class="dp-note">For a “no payment” answer, the result will show that the paid condition is not reported. It does not issue an exemption. Unknown payment keeps the branch open.</p></fieldset>`:`<fieldset><legend>01 · Identify document and signer</legend>${ref('document','Actual document and attachments · version alias')}<label>Who signs?<select id="fd-signer">${opts([['unknown','Not established'],['self','The person in their own name'],['both-spouses','Both spouses'],['registered-spouse-only','Registered spouse alone'],['representative','Someone acting in another person’s name']],'unknown')}</select></label>${tri('contentsReviewed','Actual signer reviewed the contents and attachments?')}${tri('versionRetained','Actual signed / reviewed version and later changes retained?')}</fieldset><fieldset><legend>02 · Check authority separately</legend>${ref('authorityRecord','Actual authorization · record reference')}${tri('authority','For a representative: actual authority and official requirements checked?')}${tri('spouseAuthority','For the registered spouse alone: other spouse’s power of attorney held?')}<p class="dp-note">These answers record your evidence. They do not create a power of attorney, authenticate a signature or decide a statutory presumption.</p></fieldset>`;
 sync();
}
function sync(){if(route==='business'){$('fd-before').closest('label').hidden=['business-start','profession-start'].includes($('fd-event').value);$('fd-before').disabled=$('fd-before').closest('label').hidden;}
 if(route==='closure'){
  const isDemand=$('fd-request').value==='demand';
  $('fd-demandDates').hidden=!isDemand;
  for(const field of ['receivedDate','responseDate','closureReceiptVerified'])$('fd-'+field).disabled=!isDemand;
 }
 if(route==='preparer'){for(const k of ['helper','declaration','helperDetails']){$('fd-'+k).disabled=$('fd-paid').value==='no';$('fd-'+k).closest('label').hidden=$('fd-paid').value==='no';}}
 if(route==='signing'){const s=$('fd-signer').value;for(const [k,on] of [['authority',s==='representative'],['spouseAuthority',s==='registered-spouse-only'],['authorityRecord',['representative','registered-spouse-only'].includes(s)]]){$('fd-'+k).disabled=!on;$('fd-'+k).closest('label').hidden=!on;}}
}
function read(){const get=k=>$('fd-'+k)?.disabled?'unknown':$('fd-'+k)?.value;
 if(route==='closure')return Object.fromEntries([
  ...['request','stopDate','receivedDate','responseDate',...Object.keys(CLOSURE_FILES)].map(key=>[key,get(key)]),
  ['receiptVerified',$('fd-closureReceiptVerified').checked]
 ]);
 const keys=route==='business'?['event','person','eventDate','before','after','office','document','receipt','receiptDate','channel','officeVerified','writtenNotice','routeVerified','submissionEvidence']:route==='preparer'?['document','helper','paid','declaration','helperDetails','versionRetained']:['document','signer','authorityRecord','contentsReviewed','versionRetained','authority','spouseAuthority'];
 const p=Object.fromEntries(keys.map(k=>[k,get(k)]));for(const k of ['before','helper','authorityRecord'])if(p[k]==='unknown'&&$('fd-'+k)?.disabled)p[k]='';
 if(route==='business')p.noticeDatesVerified=$('fd-noticeDatesVerified').checked;
 return p;
}
const link=(url,title)=>`<a href="${url}" target="_blank" rel="noopener">${title} ↗</a>`;
function closureTimeline({demandTiming,inputs}){
 if(!demandTiming){
  const next=inputs.request==='apply'?'Use the closure application service for the files that apply.':'Check whether the assessing office sent the form as a demand or you are requesting closure yourself.';
  return `<p>${next}</p>`;
 }
 const messages={
  'verify-service':'Confirm the actual demand and receipt particulars to see the 14-day calendar reference.',
  'service-date-needed':'Enter the verified date you received the demand.',
 };
 if(demandTiming.status!=='reference')return `<p>${messages[demandTiming.status]}</p>`;
 const response={
  before:'The recorded response was delivered before the calendar reference.',
  on:'The recorded response was delivered on the calendar reference.',
  after:'The recorded response was delivered after the calendar reference.',
  'check-filing-date':'Check the response date. It falls before the entered receipt date.'
 };
 return `<section class="fd-date"><strong>Response to Form 2550</strong>
  <p>14th calendar day after receipt · <time>${demandTiming.calendarReference}</time></p>
  <p>${response[demandTiming.comparison]??'Enter a verified delivery date to compare the response.'}</p>
  <p>Check any applicable rest day, extension or different instruction on the actual demand. ${link(FILING_DUTY_SOURCES.closureCalendar,'Read Interpretation Law §10')}</p></section>`;
}
function businessTimeline({timing,inputs}) {
 const messages = {
  'event-date-needed':'Enter the actual start or change date to see the reference.',
  'historical-review':'This event predates the period covered by this comparison. Check the version in force on the event date.',
  'transition-review':'The former 90-day count reaches the 1 July 2003 commencement of the new wording. Check which rule applies before comparing the delivery date.',
 };
 const labels = {'event-date':'Start or change date under the current rule','former-90-days':'90th day after the event under the former rule'};
 const card = (label, value) => `<article><span>${label}</span><b>${esc(value ?? 'Not established')}</b></article>`;
 const days = Math.abs(timing.daysFromReference);
 const comparison = timing.comparison === 'on' ? 'Delivery is recorded on the calendar reference date.'
  : timing.comparison ? `Delivery is recorded ${days} ${days===1?'day':'days'} ${timing.comparison} the calendar reference.`
  : 'Verify the office, filing route, written notice and delivery evidence to compare the recorded date.';
 return `<section class="fd-date">
  <strong>Written notice dates</strong>
  <div class="dp-facts">
   ${card('Recorded business event', inputs.eventDate)}
   ${timing.reference?card(labels[timing.basis] ?? 'Former 90-day calendar reference', timing.reference):''}
   ${card('Recorded delivery', inputs.receiptDate)}
  </div>
  <p>${messages[timing.status] ?? comparison}</p>
  <p>Check any applicable holiday rule or special direction against the actual record.</p>
 </section>`;
}
function render(r){current=r;
 $('filingDutiesResult').innerHTML=`<span class="eyebrow">SECTION ${r.section} · YOUR PREPARATION RECORD</span><h4>${r.openItems?'Make the next step concrete.':'Keep the actual document trail.'}</h4><div class="fd-counts"><article><b>${r.recordedItems}</b><span>items recorded</span></article><article><b>${r.openItems}</b><span>items to resolve</span></article></div><p class="dp-note">These counts describe the answers entered. They are not a compliance score or confirmation of filing.</p><p>${esc(r.rule)}</p>${route==='business'?businessTimeline(r):route==='closure'?closureTimeline(r):''}${route==='preparer'?`<p><b>Paid-assistance branch:</b> ${r.inputs.paid==='yes'?'Paid help reported: declaration belongs on the actual document.':r.inputs.paid==='no'?'No paid help reported in these answers. Signing and any other duties remain separate.':'Payment unresolved: establish the arrangement before closing this branch.'}</p>`:''}${r.spouseExplanation?`<div class="fd-date"><strong>Registered spouse signing alone</strong><p>${esc(r.spouseExplanation)}</p></div>`:''}<ol class="fd-trail">${r.items.map(x=>`<li class="fd-${x.state}"><span class="fd-tag">${x.state==='recorded'?'Recorded':x.state==='missing'?'To prepare':'To establish'}</span><h5>${esc(x.title)}</h5><p>${esc(x.next)}</p></li>`).join('')}</ol>${r.services?.length?`<h4>Continue with the official service</h4>${r.services.map(s=>`<article class="fd-service">${link(s.url,esc(s.title))}<p>${esc(s.note)}</p></article>`).join('')}`:'<p>Use the actual document’s official preparation and signing process. The 2025 annual-return example below illustrates separate taxpayer and helper declarations; it is not a universal form or a 2026 return.</p>'}${r.draft?`<details class="fd-draft"><summary>Hebrew notice outline · complete and verify separately</summary><p>This outline contains aliases and unfilled official particulars. It cannot be submitted as a completed notice.</p><pre dir="rtl" lang="he">${esc(r.draft)}</pre><button type="button" class="secondary" id="fd-draft-export">Download the outline · TXT</button></details>`:''}<div class="form-actions"><button type="button" class="secondary" id="fd-export">Download the preparation record · CSV</button></div><p class="dp-note">Nothing has been submitted or signed. All comprehensive legal, regulatory and effective-date reviews remain pending.</p>`;
 $('filingDutiesResult').hidden=false;$('filingDutiesPlaceholder').hidden=true;$('filingDutiesStatus').textContent='Preparation record updated. No official submission or declaration made.';$('filingDutiesResult').scrollIntoView({behavior:'instant',block:'start'});
}
function download(body,type,name){const u=URL.createObjectURL(downloadBlob([body],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
export function bindFilingDutiesWorkspace(){const e=document.createElement('details');e.id='filingDutiesWorkspace';e.className='explainer dp-workspace lp-workspace';e.innerHTML=`<summary><strong id="filingDutiesTitle" tabindex="-1">Notices, paid help & signatures · הודעות וחתימות</strong><span>＋</span></summary><div class="method"><span class="eyebrow">134 ·143 ·144 / DOCUMENTS HAVE DIFFERENT JOBS</span><h3>A new business.<br>A written notice.<br>A trace you can keep.</h3><p>Opening or changing a business, paying someone to prepare a document and signing it create different questions. Build a preparation record, see the missing evidence and continue with the actual official route.</p><div class="fd-map"><article><b>134</b><span>Tell the competent office</span><small>Written notice by the start/change date</small></article><article><b>143</b><span>Declare paid assistance</span><small>On the actual document</small></article><article><b>144</b><span>Review signature & authority</span><small>The signer and contents matter</small></article></div><div class="dp-layout"><form id="filingDutiesForm"><label>What are you preparing?<select id="fd-route">${opts(Object.entries(FILING_DUTY_ROUTES).map(([k,r])=>[k,r.title]),route)}</select></label><h4 id="filingDutiesHeading"></h4><p id="fd-intro"></p><p class="dp-note">Use aliases and record references here. Complete real identifiers, addresses, documents and signatures only in the official process. Entries stay in this page; downloading saves a file to your device.</p><div id="fd-fields"></div><div class="form-actions"><button type="submit" class="primary" id="fd-submit">Build my preparation record →</button><button type="reset" class="subtle">Reset this route</button></div><p id="filingDutiesStatus" role="status"></p></form><div><div class="dp-output" id="filingDutiesPlaceholder"><span class="eyebrow">KEEP THREE QUESTIONS SEPARATE</span><h4 id="fd-placeholder-title">What happened?<br>Who helped?<br>Who signs?</h4><p>Unknown answers are useful: they become specific open items. A retained record is evidence to review, not an official approval.</p><div class="fd-date" id="fd-startup-note"><strong>120 days is not a startup grace period.</strong><p>The printed Form 5329 demand cites section 135. Section 134’s business-event notice has its own start/change-date wording.</p></div><p>Start with the actual event or document. Then keep the notice version, any paid-helper declaration, authority evidence and submission trail.</p></div><section id="filingDutiesResult" class="dp-output" aria-label="Document preparation record" aria-live="polite" hidden></section></div></div><details class="dp-sources"><summary>Read the law, actual form fields and remaining scope</summary><p>${link(FILING_DUTY_SOURCES.businessLaw,'Official-hosted Ordinance · 134 / PDF128')} covers five start/change events. It requires written notice to the assessing officer with jurisdiction over the business/profession location, no later than the event date. No automatic 30-, 60- or 120-day extension is added here.</p><p>${link(FILING_DUTY_SOURCES.signingLaw,'Official-hosted Ordinance · 143–144 / PDF135')} separates the paid helper’s declaration, apparent authority and knowledge of contents, and the registered-spouse-alone rule. This worksheet neither rebuts a presumption nor verifies a power of attorney.</p><p>${link(FILING_DUTY_SOURCES.form5329,'Actual Form 5329 · PDF1')} prints a section-135 information demand with 120 days. Its file-opening/income-information context does not alter 134. ${link(FILING_DUTY_SOURCES.opening,'Official 5329 service')} lists online public inquiries with the completed form, a linked SHAAM representative route and in-person submission by appointment. Confirm the attachments for your case. The ${link(FILING_DUTY_SOURCES.startupGuide,'Tax Authority startup guide')} explains when activity begins and lists the particulars to include in the written notice. ${link(FILING_DUTY_SOURCES.corporateOpening,'Form 4436')} covers entity file opening.</p><p>The 2003 amendment replaced the earlier 90-day wording with notice by the start or change date. Sections 32(13) and 40 of the ${link(FILING_DUTY_SOURCES.noticeAmendment,'2003 Economic Recovery Plan Law')} give the amendment and the chapter’s 1 July 2003 commencement date. The historical worksheet displays the former 90-day reference for openings and activity changes from 22 August 1978 and location changes from 31 January 1980. It flags windows that reach the 2003 transition.</p><p>${link(FILING_DUTY_SOURCES.return2025,'Official accessible 2025 Form1301 · PDF5')} has separate filer and paid-helper declarations, helper particulars and the144 registered-spouse note. This 20-page accessible edition prints the declaration within logical page 1 of 4 and revision January 2026. It remains a 2025 tax-year form, not an established2026 form.</p><p>${link(FILING_DUTY_SOURCES.address,'Official business-address service')} currently describes online address updates and a lease/ownership contract. ${link(FILING_DUTY_SOURCES.exemptOpening,'Eligible exempt-dealer combined opening')} is a distinct conditional route, documented in the ${link(FILING_DUTY_SOURCES.combinedOpening,'Authority’s 15 July 2024 combined-opening notice')}. Current eligibility and file status remain separate. Service text was checked through official indexed content; direct service-page retrieval returned403. Verify current availability and actual case requirements before submission.</p><p>Company registration particulars, every activity-change/additional-location channel, the full underlying forms/representation rules, service validity, penalties, emergency directions, historical amendments and comprehensive legal/regulatory/effective-date reviews remain unfinished. Business cessation, personal home/mail address changes, VAT/National Insurance obligations and newcomer foreign-income reporting under134B are separate branches.</p><p><a href="#year-end/reporting/position">Other special disclosures →</a> · <a href="#year-end/procedure">Assessment and objection preparation →</a> · <a href="#forms/business">Find business forms →</a></p></details></div>`;
 $('reportingWorkspace').insertAdjacentElement('afterend',e);fields();
 const update=()=>{const m=location.hash.match(/^#year-end\/filing-duties\/(business|closure|preparer|signing)$/);if(m&&route!==m[1]){route=m[1];fields();}};update();window.addEventListener('hashchange',update);
 $('fd-route').addEventListener('change',()=>{route=$('fd-route').value;fields();history.replaceState(null,'','#year-end/filing-duties/'+route);});
 e.addEventListener('input',clear);e.addEventListener('change',sync);$('filingDutiesForm').addEventListener('reset',()=>setTimeout(fields,0));
 $('filingDutiesForm').addEventListener('input',({target})=>{
  const receipt=$('fd-closureReceiptVerified');
  if(receipt&&['fd-request','fd-receivedDate','fd-responseDate'].includes(target.id))receipt.checked=false;
  const verification=$('fd-noticeDatesVerified');
  if(verification&&target!==verification)verification.checked=false;
 });
 $('filingDutiesForm').addEventListener('submit',ev=>{ev.preventDefault();try{render(({business:prepareBusinessNotice,closure:prepareBusinessClosure,preparer:preparePaidAssistance,signing:prepareSigning})[route](read()));}catch(error){clear();$('filingDutiesStatus').textContent=error.message;}});
 e.addEventListener('click',ev=>{if(!current)return;if(ev.target.id==='fd-export')download(filingDutiesCSV(current),'text/csv;charset=utf-8','MAS-document-preparation-'+route+'.csv');if(ev.target.id==='fd-draft-export'&&current.draft)download('\uFEFF'+current.draft,'text/plain;charset=utf-8','MAS-unfinished-134-outline.txt');});
}
