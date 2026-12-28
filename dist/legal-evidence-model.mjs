import {statutoryPartReference} from './legal-structure.mjs';
import {hasClauseAnchor,normalizeLegal,sectionQuery} from './ordinance-model.mjs';
export const TEXT_REVIEW_LABELS={aligned:'Captured text compared',difference:'Source difference recorded',inconclusive:'Comparison unresolved',pending:'Dedicated text comparison pending'};
export const FOLLOWUP_LABELS={supported:'Selected finding supported','not-established':'Selected question remains open',conflicting:'Selected evidence conflicts'};
export const AMENDMENT_DATE_LABELS = {
 publication: 'Published',
 commencement: 'Commencement',
 'judicial-decision': 'Court decision',
 'application-deadline': 'Application deadline',
 'reporting-date': 'Statutory reporting date',
 'filing-extension': 'Extended filing deadline',
 expiry: 'Stated end date',
 transaction: 'Transaction date threshold',
 'tax-year': 'Tax-year application',
 'residence-cohort': 'Residence date threshold',
 'file-opening-cohort': 'File-opening date threshold',
 'income-date': 'Income date threshold',
 'transition': 'Transition window starts',
};
const hash=/^[a-f0-9]{64}$/;
function evidenceDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const date=new Date(value+'T00:00:00Z');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;}
function validFollowupPages(basis, source) {
 const web = source?.format === 'web';
 const pages = web ? basis.webPages : basis.pdfPages;
 const otherPages = web ? basis.pdfPages : basis.webPages;
 return otherPages === undefined && Array.isArray(pages) && pages.length > 0
  && pages.every(page => Number.isSafeInteger(page) && page > 0);
}
function validateAmendmentDates(timeline, entry, bundle) {
 const { checked, summary, remaining, events, textSha256, htmlSha256 } = timeline;
 if (!evidenceDate(checked) || checked > bundle.checked || !entry.review
  || textSha256 !== entry.review.textSha256 || htmlSha256 !== entry.review.htmlSha256
  || typeof summary !== 'string' || !summary.trim() || typeof remaining !== 'string' || !remaining.trim()
  || !Array.isArray(events) || !events.length) {
  throw new Error('An amendment timeline lacks a source binding or review scope.');
 }
 for (const { kind, when, description, sourceId, pages } of events) {
  const validDate = kind === 'tax-year' ? typeof when === 'string' && /^[1-9]\d{3}$/.test(when) : evidenceDate(when);
  const source = Object.hasOwn(bundle.sources, sourceId) ? bundle.sources[sourceId] : null;
  const validLocator = Array.isArray(pages) && (source?.format === 'json' || source?.format === 'web'
   ? pages.length === 0
   : pages.length > 0 && pages.every(page => Number.isInteger(page) && page >= 1) && new Set(pages).size === pages.length);
  if (!Object.hasOwn(AMENDMENT_DATE_LABELS, kind) || !validDate || typeof description !== 'string' || !description.trim()
   || !source || !validLocator) {
   throw new Error('An amendment date lacks a valid date type or source locator.');
  }
 }
}
function validateVersionCheck(check, entry, bundle) {
 const { checked, textSha256, htmlSha256, summary, application, effectiveFrom, returnTaxYear, residenceCohort, enactment, subsequent, throughAmendment, remaining, registerSourceId } = check;
 const register = bundle.sources[registerSourceId];
 const nonempty = value => typeof value === 'string' && value.trim().length > 0;
 const sourceBound = item => !!item && Object.hasOwn(bundle.sources, item.sourceId)
  && bundle.sources[item.sourceId].format !== 'json' && Array.isArray(item.pdfPages) && item.pdfPages.length > 0
  && item.pdfPages.every(page => Number.isSafeInteger(page) && page > 0);
 if (!evidenceDate(checked) || checked > bundle.checked || register?.format !== 'json' || register.checked !== checked
  || !evidenceDate(register.latestPublication) || register.latestPublication > checked || !entry.review || textSha256 !== entry.review.textSha256
  || htmlSha256 !== entry.review.htmlSha256 || !evidenceDate(effectiveFrom) || effectiveFrom > checked
  || (returnTaxYear !== undefined && (!Number.isSafeInteger(returnTaxYear) || returnTaxYear < Number(effectiveFrom.slice(0,4)) || returnTaxYear > 9999))
  || (residenceCohort !== undefined && (residenceCohort !== true || returnTaxYear !== undefined))
  || !nonempty(summary) || !nonempty(application) || !nonempty(remaining) || !sourceBound(enactment)
  || !Number.isSafeInteger(enactment.number) || enactment.number < 1 || !Number.isSafeInteger(throughAmendment)
  || throughAmendment < enactment.number || throughAmendment > bundle.snapshot.officialAmendment || !Array.isArray(subsequent)) {
  throw new Error('A statutory version check lacks a source, date or provision binding.');
 }
 let expected = enactment.number + 1;
 for (const item of subsequent) {
  if (!sourceBound(item) || !nonempty(item.affected) || !Array.isArray(item.numbers) || !item.numbers.length) {
   throw new Error('A later amendment in the statutory version check lacks evidence.');
  }
  for (const number of item.numbers) {
   if (number !== expected) throw new Error('The statutory version check must identify each successive amendment.');
   expected++;
  }
 }
 if (expected !== throughAmendment + 1) throw new Error('The statutory version check must reach its claimed final amendment.');
}
export function validateEvidence(bundle,ordinance){
 if(bundle?.schemaVersion!==1||!evidenceDate(bundle.checked)||bundle.snapshot?.revision!==ordinance.meta.sourceRevision.revid||bundle.snapshot?.rawSha256!==ordinance.meta.snapshotSha256||!hash.test(bundle.snapshot?.officialSha256||''))throw new Error('Evidence source binding or inventory date differs from the legal snapshot.');
 const register = bundle.snapshot.registerCheck;
 const registerSource = register && bundle.sources[register.sourceId];
 if (register && (!evidenceDate(register.checked) || register.checked > bundle.checked
  || !evidenceDate(register.latestPublication) || register.latestPublication > register.checked
  || registerSource?.format !== 'json' || registerSource.checked !== register.checked
  || registerSource.latestPublication !== register.latestPublication)) {
  throw new Error('Invalid Knesset register evidence.');
 }
 if(!Array.isArray(bundle.entries)||bundle.entries.length!==ordinance.entries.length||new Set(bundle.entries.map(v=>v.id)).size!==bundle.entries.length)throw new Error('Evidence inventory is incomplete or duplicated.');
 const followupIds=new Set();
 for(let i=0;i<ordinance.entries.length;i++){
  const e=bundle.entries[i],law=ordinance.entries[i];if(e.id!==law.id||e.number!==law.number||e.partId!==law.partId||e.legalStatus!==law.legalStatus||e.statutoryPart!==statutoryPartReference(ordinance.parts.find(p=>p.id===law.partId))||!TEXT_REVIEW_LABELS[e.textStatus])throw new Error('Evidence entry differs from its canonical provision.');
  if(e.textStatus!=='pending'){
   const r=e.review;if(!r||!evidenceDate(r.checked)||r.checked>bundle.checked||!r.summary||!Array.isArray(r.checks)||!r.checks.length||r.checks.some(c=>!c.clause||!c.finding)||!Array.isArray(r.sources)||!r.sources.length||r.sources.some(id=>!bundle.sources[id])||!Array.isArray(r.pdfPages)||!r.pdfPages.length||r.pdfPages.some(n=>!Number.isInteger(n)||n<1||n>165)||!Array.isArray(r.pending)||!r.pending.length)throw new Error('A dedicated review lacks its actual comparison date, evidence or limits.');
  }else if(e.review)throw new Error('Pending records cannot contain a promoted review.');
  if(e.followups!==undefined){
   if(bundle.followupSchemaVersion!==1||!e.review||!Array.isArray(e.followups)||!e.followups.length)throw new Error('Invalid follow-up inventory.');
   for(const f of e.followups){
    if(!f.id||followupIds.has(f.id)||f.entryId!==e.id||!evidenceDate(f.checked)||f.checked>bundle.checked||!FOLLOWUP_LABELS[f.result]||!f.question||!f.conclusion||!f.scope||f.textSha256!==e.review.textSha256||f.htmlSha256!==e.review.htmlSha256||!Array.isArray(f.remaining)||!f.remaining.length||f.remaining.some(t=>typeof t!=='string'||!t)||!Array.isArray(f.sources)||!f.sources.length||f.sources.some(id=>!bundle.sources[id])||!Array.isArray(f.basis)||!f.basis.length||f.basis.some(b=>!f.sources.includes(b.sourceId)||!b.reference||!b.finding||!validFollowupPages(b,bundle.sources[b.sourceId]))||!Array.isArray(f.temporalLimits))throw new Error('A selected follow-up lacks bound evidence or limits.');
    followupIds.add(f.id);
   }
  }
  if(e.amendmentDates !== undefined) validateAmendmentDates(e.amendmentDates,e,bundle);
  if(e.versionCheck !== undefined) validateVersionCheck(e.versionCheck,e,bundle);
  if(e.comprehensiveLegalReview!=='pending'||e.comprehensiveEffectiveDateReview!=='pending'||e.comprehensiveRegulationsReview!=='pending')throw new Error('This dataset contains only bounded text comparisons, not completed comprehensive reviews.');
 }
 for(const s of Object.values(bundle.sources)){if(!hash.test(s.sha256)||!Number.isSafeInteger(s.bytes)||s.bytes<1||!safeEvidenceUrl(s.url)||(s.referenceCopy&&!/^\.\/legal\/(?:income-tax-ordinance-btl\.pdf|evidence\/[a-z0-9-]+\.pdf)$/.test(s.referenceCopy)))throw new Error('Invalid source provenance.');}
 return bundle;
}
export function safeEvidenceUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
// Jump only to identifiers actually retained by this entry. Never invent a legal anchor.
export function comparisonClauseTarget(entry,reference){
 if(!entry.number){
  const schedules={'תוספת_1':['1','First Schedule'],'תוספת_1א':['1A','First Schedule A'],'תוספת_1א1':['1A1','First Schedule A1'],'תוספת_2':['2','Second Schedule']},schedule=schedules[entry.id];
  const m=String(reference).trim().match(/^Schedule\s+(1A1|1A|1|2)(?:\((\d+)\))?(.*)$/i);
  if(!schedule||!m||m[1].toUpperCase()!==schedule[0])return null;
  const anchor=m[2]?entry.id+'_פרט_'+m[2]:entry.id,available=new Set(entry.anchors||[]);
  if(!m[2]||!available.has(anchor))return {anchor:entry.id,reference:schedule[1],kind:'section'};
  return {anchor,reference:schedule[1]+' '+m[2],kind:/^\s*\(/.test(m[3])?'parent':/^\s*[–—,]/.test(m[3])?'range-start':'exact'};
 }
 const alphabet='אבגדהוזחטיכלמנסעפצקרשת',hebrew=s=>s.replace(/[a-v]/gi,c=>alphabet[c.toLowerCase().charCodeAt(0)-97]);
 const text=String(reference).trim().replace(/^(?:§|section)\s*/i,''),match=text.match(/^(\d+(?:[a-vא-ת]\d*)*)/i);
 if(!match||hebrew(match[1])!==entry.number)return null;
 let tail=text.slice(match[0].length),tokens=[];for(;;){const m=tail.match(/^\s*\(([\da-vא-ת]+)\)/i);if(!m)break;tokens.push(hebrew(m[1]));tail=tail.slice(m[0].length);}
 let used=0,anchor=entry.id;
 for(let n=tokens.length;n>0;n--){const candidate=entry.id+'.'+tokens.slice(0,n).join('.');if(hasClauseAnchor(entry,candidate)){used=n;anchor=candidate;break;}}
 const ref=entry.number+tokens.slice(0,used).map(t=>'('+t+')').join(''),range=/^\s*[–—,\/]/.test(tail);
 return {anchor,reference:ref,kind:!used?'section':used<tokens.length?'parent':range?'range-start':'exact'};
}
export function evidenceStats(bundle){const entries=bundle?.entries||[];return {total:entries.length,compared:entries.filter(e=>e.textStatus!=='pending').length,aligned:entries.filter(e=>e.textStatus==='aligned').length,differences:entries.filter(e=>e.textStatus==='difference').length,inconclusive:entries.filter(e=>e.textStatus==='inconclusive').length,pending:entries.filter(e=>e.textStatus==='pending').length};}
export function followupStats(bundle){const entries=(bundle?.entries||[]).filter(e=>e.followups?.length),findings=entries.flatMap(e=>e.followups);return {provisions:entries.length,findings:findings.length,supported:findings.filter(f=>f.result==='supported').length,open:findings.filter(f=>f.result==='not-established').length,conflicting:findings.filter(f=>f.result==='conflicting').length,basis:findings.reduce((n,f)=>n+f.basis.length,0)};}
function flaggedComparison(entry){return entry?.textStatus==='difference'||entry?.textStatus==='inconclusive';}
export function provisionVerification(entry){
 if(!entry)return null;
 const findings=entry.followups??[];
 return {
  textStatus:entry.textStatus,
  checked:entry.review?.checked??null,
  supported:findings.filter(finding=>finding.result==='supported').length,
  open:findings.filter(finding=>finding.result==='not-established').length,
  conflicting:findings.filter(finding=>finding.result==='conflicting').length,
 };
}

export function verificationIndex(bundle){
 return {checked:bundle.checked,entries:Object.fromEntries(bundle.entries.map(entry=>[
  entry.number||entry.id,provisionVerification(entry),
 ]))};
}
export const FLAGGED_FOLLOWUP_LABELS={
 'flagged-awaiting':'Awaiting first follow-up',
 'flagged-open':'Follow-up has an open or conflicting finding',
 'flagged-supported':'All recorded follow-up findings supported',
};
export function flaggedFollowupState(entry){
 if(!flaggedComparison(entry))return null;
 if(!entry.followups?.length)return 'flagged-awaiting';
 return entry.followups.every(finding=>finding.result==='supported')?'flagged-supported':'flagged-open';
}
export function flaggedFollowupCounts(bundle){
 const counts={'flagged-awaiting':0,'flagged-open':0,'flagged-supported':0};
 for(const entry of bundle?.entries||[]){
  const state=flaggedFollowupState(entry);
  if(state)counts[state]++;
 }
 return counts;
}
export function openFollowupFindings(bundle,{part='',status='',query=''}={}){
 const needle=normalizeLegal(query);
 const section=sectionQuery(needle);
 const terms=needle.split(' ').filter(Boolean);
 return (bundle?.entries??[]).filter(entry=>!part||part===entry.partId).flatMap(entry=>(entry.followups??[])
  .filter(finding=>finding.result==='not-established'||finding.result==='conflicting')
  .filter(finding=>!status||status===finding.result)
  .filter(finding=>{
   if(!needle||section?.number===entry.number)return true;
   const searchable=normalizeLegal([entry.number,entry.titleHe,entry.statutoryPart,finding.question,finding.conclusion,...finding.remaining].join(' '));
   return terms.every(term=>searchable.includes(term));
  })
  .map(finding=>({entry,finding})));
}

export function unresolvedFollowup(entry){
 return entry?.followups?.some(finding=>finding.result==='not-established'||finding.result==='conflicting')??false;
}

export function followupRoute(entryId, finding) {
 return '#ordinance/' + encodeURIComponent(entryId) + '/finding/' + encodeURIComponent(finding.question);
}

export function parseFollowupRoute(anchor) {
 const [section, segment, question, ...extra] = anchor.split('/');
 if (segment !== 'finding') return {section: anchor, question: null};
 if (!question || extra.length) return {section, question: ''};
 try {
  return {section, question: decodeURIComponent(question)};
 } catch {
  return {section, question: ''};
 }
}
export function openFollowupRows(bundle,baseUrl,filters){
 return [
  ['Section or schedule','Hebrew title','Statutory part','Copy comparison','Finding status','Question','Current finding','Remaining work','Checked','Finding link'],
  ...openFollowupFindings(bundle,filters).map(({entry,finding})=>[
   entry.number||entry.id,entry.titleHe,entry.statutoryPart,TEXT_REVIEW_LABELS[entry.textStatus],
   FOLLOWUP_LABELS[finding.result],finding.question,finding.conclusion,finding.remaining.join(' | '),
   finding.checked,new URL('./'+followupRoute(entry.id,finding),baseUrl).href
  ])
 ];
}

export function amendmentDateRows(bundle, baseUrl) {
 const rows = [['Section or schedule','Hebrew title','Statutory part','Date','Date type','Finding',
  'Source title','PDF pages','Official source','Retained source pages','Checked','Remaining work','Provision']];
 for (const entry of bundle.entries) {
  const timeline = entry.amendmentDates;
  if (!timeline) continue;
  const provision = new URL('./#ordinance/'+encodeURIComponent(entry.id), baseUrl).href;
  for (const event of timeline.events) {
   const source = bundle.sources[event.sourceId];
   const retainedPages = source.referenceCopy
    ? event.pages.map(page => new URL(source.referenceCopy+'#page='+page, baseUrl).href).join(' | ')
    : '';
   rows.push([entry.number||entry.id,entry.titleHe,entry.statutoryPart,event.when,AMENDMENT_DATE_LABELS[event.kind],
    event.description,source.title,event.pages.join(', '),source.url,retainedPages,
    timeline.checked,timeline.remaining,provision]);
  }
 }
 return rows;
}
export function evidencePartStats(bundle){
 const parts=new Map();for(const e of bundle?.entries||[]){let p=parts.get(e.partId);if(!p){p={id:e.partId,reference:e.statutoryPart,total:0,recorded:0,aligned:0,differences:0,unresolved:0,pending:0,flaggedWithFollowup:0,flaggedAwaitingFollowup:0,firstComparison:null,lastComparison:null};parts.set(e.partId,p);}p.total++;
  if(flaggedComparison(e)){
   if(e.followups?.length)p.flaggedWithFollowup++;
   else p.flaggedAwaitingFollowup++;
  }
  if(e.textStatus==='pending'){p.pending++;continue;}p.recorded++;if(e.textStatus==='aligned')p.aligned++;else if(e.textStatus==='difference')p.differences++;else if(e.textStatus==='inconclusive')p.unresolved++;
  const date=e.review?.checked;if(date){p.firstComparison=p.firstComparison===null||date<p.firstComparison?date:p.firstComparison;p.lastComparison=p.lastComparison===null||date>p.lastComparison?date:p.lastComparison;}
 }return [...parts.values()];
}
export function partCoverageRows(bundle){return [['MAS source comparison coverage by statutory part',bundle.checked],['Scope','Recorded comparisons include unresolved results. Counts do not certify comprehensive review or current legal applicability.'],[],['Internal part ID','Statutory reference','Entries','Comparison records','Compared / no difference flag','Flagged difference','Unresolved','Pending comparison','First comparison date','Last comparison date','Comprehensive review','Flagged with selected follow-up','Flagged awaiting first follow-up'],...evidencePartStats(bundle).map(p=>[p.id,p.reference,String(p.total),String(p.recorded),String(p.aligned),String(p.differences),String(p.unresolved),String(p.pending),p.firstComparison||'',p.lastComparison||'','Pending',String(p.flaggedWithFollowup),String(p.flaggedAwaitingFollowup)])];}
export function filterEvidence(entries,bundle,status=''){
 if(!status)return entries;const byId=new Map(bundle?.entries?.map(e=>[e.id,e])||[]);
 return entries.filter(e=>{
  const r=byId.get(e.id);
  switch(status){
   case 'amendment-dates': return !!r?.amendmentDates;
   case 'version-check': return !!r?.versionCheck;
   case 'followup': return !!r?.followups?.length;
   case 'followup-unresolved': return unresolvedFollowup(r);
   case 'flagged-followup': return flaggedComparison(r)&&!!r.followups?.length;
   case 'flagged-awaiting':
   case 'flagged-open':
   case 'flagged-supported': return flaggedFollowupState(r)===status;
   case 'compared': return r&&r.textStatus!=='pending';
   case 'difference': return r?.textStatus==='difference';
   case 'inconclusive': return r?.textStatus==='inconclusive';
   case 'pending': return !r||r.textStatus==='pending';
   default: return false;
  }
 });
}
function amendmentDateText(timeline) {
 if (!timeline) return '';
 const events = timeline.events.map(event =>
  [event.when, AMENDMENT_DATE_LABELS[event.kind], event.description, event.sourceId,
   event.pages.length ? 'PDF ' + event.pages.join(', ') : 'Source record'].join(' · '));
 return [timeline.summary, ...events, 'Still to verify · ' + timeline.remaining].join(' | ');
}
export function evidenceSearchIndex(bundle){return Object.fromEntries((bundle?.entries||[]).filter(e=>e.review).map(e=>[e.id,[e.review.summary,...e.review.checks.map(c=>c.clause+' '+c.finding),...(e.review.observations||[]),...(e.review.amendmentChecks||[]),...e.review.pending,...e.review.sources.map(id=>bundle.sources[id]?.title||''),...(e.followups||[]).map(f=>[f.question,f.conclusion,...f.basis.map(b=>b.reference+' '+b.finding),...f.temporalLimits,...f.remaining].join(' ')),amendmentDateText(e.amendmentDates),versionCheckText(e.versionCheck)].join(' ')]));}
function versionCheckText(check) {
 if (!check) return '';
 return [`Statutory version checked through Amendment ${check.throughAmendment} on ${check.checked}`, check.summary,
  check.residenceCohort ? 'Residence cutoff for specified changes: ' + check.effectiveFrom
   : check.returnTaxYear === undefined ? 'Applies from ' + check.effectiveFrom
   : `Applies to returns for tax year ${check.returnTaxYear} onward.`,
  check.application, check.enactment.sourceId + ' · PDF ' + check.enactment.pdfPages.join(', '),
  ...check.subsequent.map(row => row.numbers.join(', ') + ' · ' + row.affected + ' [' + row.sourceId + ' · PDF ' + row.pdfPages.join(', ') + ']'), check.remaining].join(' | ');
}
export function evidenceRows(bundle,entryIds=null){
 let selected=bundle.entries;if(entryIds!==null){if(!Array.isArray(entryIds)||entryIds.some(id=>!bundle.entries.some(e=>e.id===id)))throw new Error('Unknown evidence export selection.');const ids=new Set(entryIds);selected=bundle.entries.filter(e=>ids.has(e.id));}
 const rows=[['MAS section-by-section evidence inventory',bundle.checked],['Structured revision',String(bundle.snapshot.revision)],['Raw snapshot SHA256',bundle.snapshot.rawSha256],['Official reference SHA256',bundle.snapshot.officialSha256],['Scope','Bounded captured-source comparisons; not certification of current law or comprehensive review'],[],['ID','Section','Hebrew title','Internal part ID','Statutory part reference','Legal snapshot status','Text comparison','Comparison date','Orientation reference PDF page','Comparison PDF pages','Compared clauses','Summary','Observations','Pending work','Comprehensive legal review','Effective-date review','Regulations review','Source IDs','Selected follow-up findings','Follow-up basis and limits','Follow-up source IDs','Selected amendment dates and remaining work','Flagged comparison follow-up status','Statutory version check']];
 if(entryIds!==null)rows.splice(rows.length-1,0,['Export selection',String(selected.length)+' matching canonical records; not the complete inventory']);
 for(const e of selected)rows.push([e.id,e.number||'',e.titleHe,e.partId,e.statutoryPart,e.legalStatus,TEXT_REVIEW_LABELS[e.textStatus],e.review?.checked||'',e.orientationPage||'',e.review?.pdfPages.join('; ')||'',e.review?.checks.map(c=>`${c.clause}: ${c.finding}`).join(' | ')||'',e.review?.summary||'',e.review?.observations?.join(' | ')||'',e.review?.pending?.join(' | ')||'Dedicated text comparison and comprehensive legal chain remain pending.',e.comprehensiveLegalReview,e.comprehensiveEffectiveDateReview,e.comprehensiveRegulationsReview,e.review?.sources.join('; ')||'',(e.followups||[]).map(f=>f.checked+' · '+FOLLOWUP_LABELS[f.result]+' · '+f.question+' '+f.conclusion).join(' | '),(e.followups||[]).map(f=>f.basis.map(b=>b.reference+' ['+(b.webPages?'web pages ':'PDF ')+(b.webPages||b.pdfPages).join(', ')+']: '+b.finding).join(' / ')+' Limits: '+[...f.temporalLimits,...f.remaining].join(' / ')).join(' | '),(e.followups||[]).flatMap(f=>f.sources).join('; '),amendmentDateText(e.amendmentDates),FLAGGED_FOLLOWUP_LABELS[flaggedFollowupState(e)]??'',versionCheckText(e.versionCheck)]);
 rows.push([],['Source ID','Source title','Official URL','Bytes','SHA256','Read scope','Capture / provenance']);for(const [id,s]of Object.entries(bundle.sources))rows.push([id,s.title,s.url,String(s.bytes),s.sha256,s.readScope,s.capture||'']);return rows;
}
