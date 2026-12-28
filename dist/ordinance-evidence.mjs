import {downloadBlob} from './localized-download.mjs';
import {TEXT_REVIEW_LABELS,FOLLOWUP_LABELS,evidenceStats,evidenceRows,safeEvidenceUrl,comparisonClauseTarget,evidencePartStats,partCoverageRows,followupStats,flaggedFollowupCounts} from './legal-evidence-model.mjs';
import {PART_GUIDES} from './ordinance-content.mjs';
import {csv} from './exports.mjs';
import { AMENDMENT_DATE_LABELS, amendmentDateRows, openFollowupFindings, openFollowupRows, unresolvedFollowup, followupRoute, provisionVerification } from './legal-evidence-model.mjs';
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const official='./legal/income-tax-ordinance-btl.pdf';
const documentedRepeals = {
 '35א': ['followup/historical/a22', 8],
 '46ג': ['followup/historical/a65', 1],
 '100ג': ['followup/capital/amendment102', 2],
 '100ד': ['followup/capital/amendment102', 2],
 '100ה': ['followup/capital/amendment102', 2],
 '132א': ['followup/historical/a46', 2],
};
const hasRepealEvidence = record => record?.legalStatus === 'repealed' &&
 Object.hasOwn(documentedRepeals, record.number) && record.followups?.some(finding =>
  finding.result === 'supported' && finding.sources.includes(documentedRepeals[record.number][0]));
const amendmentDateFormat = new Intl.DateTimeFormat('en-GB', {
 day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

function renderAmendmentDates(timeline, sources) {
 if (!timeline) return '';
 const events = timeline.events.map(({ kind, when, description, sourceId, pages }) => {
  const source = sources[sourceId];
  const url = source.referenceCopy || safeEvidenceUrl(source.url);
  const date = kind === 'tax-year' ? when : amendmentDateFormat.format(new Date(when + 'T00:00:00Z'));
  const links = source.format === 'json' || source.format === 'web'
   ? `<a href="${escape(url)}" target="_blank" rel="noopener">Open source record ↗</a>`
   : pages.map(page => `<a href="${escape(url)}#page=${page}" target="_blank" rel="noopener"
    aria-label="${escape(source.title)}, PDF page ${page}">PDF ${page} ↗</a>`).join(' ');
  return `<li><div class="law-date-marker"><time datetime="${escape(when)}">${date}</time>
    <span class="law-date-kind" data-kind="${escape(kind)}">${AMENDMENT_DATE_LABELS[kind]}</span></div><div><p>${escape(description)}</p>
    <div class="law-date-citations"><small>${escape(source.title)}</small> ${links}</div></div></li>`;
 }).join('');
 return `<details class="law-amendment-dates" open>
   <summary>Amendment dates</summary>
   <p>${escape(timeline.summary)}</p>
   <ol>${events}</ol>
   <p class="law-date-remaining"><strong>Still to verify</strong> ${escape(timeline.remaining)}</p>
   <p class="law-date-review">Sources checked <time datetime="${escape(timeline.checked)}">${amendmentDateFormat.format(new Date(timeline.checked + 'T00:00:00Z'))}</time></p>
 </details>`;
}
function followupPageLinks(basis, url) {
 const web = Boolean(basis.webPages);
 const pages = basis.webPages ?? basis.pdfPages;
 const hrefPrefix = escape(url) + (web ? '#page-' : '#page=');
 const format = web ? 'web' : 'PDF';
 return pages.map(page => '<a href="' + hrefPrefix + page + '" target="_blank" rel="noopener">Read compared ' + format + ' page ' + page + ' &#8599;</a>').join('');
}
export function renderFollowupEvidence(entry,bundle){
 const findings=bundle?.entries.find(e=>e.id===entry.id)?.followups||[];if(!findings.length)return '';
 return `<section class="law-followups" aria-label="Selected enactment follow-ups"><div class="law-followup-intro"><span class="eyebrow">BEYOND THE COPY COMPARISON</span><h4>What did the next source check establish?</h4><p>These findings answer specific questions from the original comparison. They do not change that comparison’s outcome or complete the legal, effective-date or regulations review.</p></div>${findings.map(f=>`<details id="law-finding-${escape(f.id)}" class="law-followup-card ${escape(f.result)}" open><summary><span>${escape(FOLLOWUP_LABELS[f.result])} · ${escape(f.checked)}</span><strong>${escape(f.question)}</strong></summary><div><p class="law-followup-conclusion">${escape(f.conclusion)}</p><p class="field-help">${escape(f.scope)}</p><p><a href="${escape(followupRoute(entry.id,f))}">Link to this finding</a></p><details class="law-followup-details"><summary>Inspect ${f.basis.length} source checks, dates and limits</summary><ol class="law-followup-basis">${f.basis.map(b=>{const s=bundle.sources[b.sourceId],url=s.referenceCopy||safeEvidenceUrl(s.url);return `<li><strong>${escape(b.reference)}</strong><p>${escape(b.finding)}</p><div class="inline-actions">${followupPageLinks(b,url)}</div><small>${escape(s.title)}</small></li>`;}).join('')}</ol>${f.temporalLimits.length?`<h5>Dates and application</h5><ul>${f.temporalLimits.map(t=>`<li>${escape(t)}</li>`).join('')}</ul>`:''}<h5>What this does not establish</h5><ul>${f.remaining.map(t=>`<li>${escape(t)}</li>`).join('')}</ul><details class="law-followup-sources"><summary>Compared originals and provenance</summary>${f.sources.map(id=>{const s=bundle.sources[id];return `<div><a href="${escape(s.referenceCopy||safeEvidenceUrl(s.url))}" target="_blank" rel="noopener">${escape(s.title)} ↗</a><p>${escape(s.readScope)}</p><p>${escape(s.capture)}</p><a href="${escape(safeEvidenceUrl(s.url))}" target="_blank" rel="noopener">Original source host ↗</a><small>${escape(id)} · ${s.bytes.toLocaleString('en')} bytes</small><code>SHA-256 ${escape(s.sha256)}</code></div>`;}).join('')}</details></details><p class="law-followup-scope">Comprehensive legal review: pending · effective dates: pending · regulations: pending</p></div></details>`).join('')}</section>`;
}
function renderVersionCheck(record, bundle) {
 const check = record?.versionCheck;
 if (!check) return '';
 const pageLinks = ({ sourceId, pdfPages }) => {
  const source = bundle.sources[sourceId];
  const url = escape(source.referenceCopy || safeEvidenceUrl(source.url));
  return pdfPages.map(page => `<a href="${url}#page=${page}" aria-label="${escape(source.title)}, PDF page ${page}" target="_blank" rel="noopener">PDF ${page} ↗</a>`).join(' ');
 };
 const formatDate = value => amendmentDateFormat.format(new Date(value + 'T00:00:00Z'));
 const register = bundle.sources[check.registerSourceId];
 const related = bundle.entries.filter(entry => entry.id !== record.id
  && entry.versionCheck?.enactment.number === check.enactment.number);
 const applicationLabel = check.residenceCohort
  ? `Residence cutoff for specified changes: ${formatDate(check.effectiveFrom)}`
  : check.returnTaxYear === undefined
  ? `Checked version applies from ${formatDate(check.effectiveFrom)}`
  : `Applies to returns for tax year ${check.returnTaxYear} onward`;
 return `<details class="law-clause-checks law-statutory-version" open>
  <summary>Statutory version checked through Amendment ${check.throughAmendment}</summary>
  <p>${escape(check.summary)}</p>
  <p><strong>${applicationLabel}</strong>. ${escape(check.application)}</p>
  <div class="inline-actions">${pageLinks(check.enactment)}</div>
  <p>Knesset register checked ${formatDate(check.checked)}. Latest publication listed ${formatDate(register.latestPublication)}. <a href="${escape(safeEvidenceUrl(register.url))}" target="_blank" rel="noopener">Knesset register ↗</a></p>
  <details class="law-clause-checks"><summary>Read the later amendments checked</summary><ul>${check.subsequent.map(row => `<li><strong>${row.numbers.length === 1 ? 'Amendment ' + row.numbers[0] : 'Amendments ' + row.numbers[0] + '–' + row.numbers.at(-1)}</strong><span>${escape(row.affected)}</span><div class="inline-actions">${pageLinks(row)}</div></li>`).join('')}</ul></details>
  ${related.length ? `<p class="inline-actions">Related version checks ${related.map(entry => `<a href="#ordinance/${encodeURIComponent(entry.id)}">§${escape(entry.number)}</a>`).join(' ')}</p>` : ''}
  <p class="field-help">${escape(check.remaining)}</p>
 </details>`;
}
export function evidenceBadge(record){
 const comparison=record&&record.textStatus!=='pending'
  ?`<small class="law-evidence-badge ${record.textStatus}">${TEXT_REVIEW_LABELS[record.textStatus]}</small>`:'';
 if(unresolvedFollowup(record))return comparison+'<small class="law-evidence-badge inconclusive">Open follow-up</small>';
 if(hasRepealEvidence(record))return '<small class="law-evidence-badge followup">Repeal documented</small>'+comparison;
 return comparison+(record?.followups?.length?'<small class="law-evidence-badge followup">Selected follow-up</small>':'');
}

function renderUnresolvedComparisonFollowups(bundle) {
 const rows = bundle.entries.filter(entry => entry.textStatus === 'inconclusive' &&
  hasRepealEvidence(entry));
 if (!rows.length) return '';

 return `<details class="law-evidence-parts" id="lawDocumentedRepeals">
  <summary><strong>Official Acts document repeal or replacement for ${rows.length} omitted entries</strong></summary>
  <p>The retained consolidation omits these section numbers. The Gazette pages show the legal change. Open the finding for its dates and any transitional rules.</p>
  <ul class="law-comparison-followups">${rows.map(entry => {
   const [sourceId, page] = documentedRepeals[entry.number];
   const source = bundle.sources[sourceId];
   const url = source.referenceCopy || safeEvidenceUrl(source.url);
   const finding = entry.followups.find(item => item.result === 'supported' && item.sources.includes(sourceId));
   return `<li>
   <a href="${escape(followupRoute(entry.id, finding))}">§${escape(entry.number)} · Read the finding →</a>
   <p>${escape(entry.amendmentDates?.summary || finding.conclusion)}</p>
   <a href="${escape(url)}#page=${page}" target="_blank" rel="noopener">Read the Act for §${escape(entry.number)} ↗</a>
  </li>`;
  }).join('')}</ul>
 </details>`;
}

function renderOpenFollowups(bundle){
 const findings=openFollowupFindings(bundle);
 if(!findings.length)return '';
 const provisions=new Set(findings.map(({entry})=>entry.id)).size;
 const parts=[...new Map(findings.map(({entry})=>[entry.partId,entry.statutoryPart]))];
 return `<details class="law-evidence-parts" id="lawOpenFollowups">
  <summary><strong>${findings.length} open or conflicting findings across ${provisions} entries</strong></summary>
  <p>Find a question by topic, section or status. Each result opens the finding and its sources.</p>
  <div class="law-open-filters" aria-label="Filter open and conflicting findings" role="group">
   <label>Search findings<input id="lawOpenQuery" type="search" placeholder="Topic or section number"></label>
   <label>Part or schedule<select id="lawOpenPart"><option value="">All parts and schedules</option>${parts.map(([id,label])=>`<option value="${escape(id)}">${escape(PART_GUIDES[id]?.title??label)}</option>`).join('')}</select></label>
   <label>Finding status<select id="lawOpenStatus"><option value="">Open and conflicting</option><option value="not-established">Question remains open</option><option value="conflicting">Evidence conflicts</option></select></label>
  </div>
  <p id="lawOpenCount" class="field-help" role="status">${openFindingCount(findings.length,provisions)}</p>
  <div class="inline-actions"><button type="button" class="subtle" id="lawOpenClear">Clear finding filters</button><button type="button" class="subtle" data-evidence-download="open-followups">↓ Download matching findings</button><button type="button" class="subtle" data-evidence-filter="followup-unresolved">Show all ${provisions} entries in the library →</button></div>
  <ul class="law-comparison-followups">${findings.map(({entry,finding})=>`<li data-open-finding="${escape(finding.id)}">
   <a href="${escape(followupRoute(entry.id, finding))}">${escape(entry.number?'§'+entry.number:entry.statutoryPart)} · <span lang="he" dir="rtl">${escape(entry.titleHe)}</span></a>
   <p><strong>${escape(FOLLOWUP_LABELS[finding.result])}</strong> · ${escape(finding.question)}</p>
   <p>${escape(finding.remaining.join(' '))}</p>
  </li>`).join('')}</ul>
 </details>`;
}

function openFindingCount(findings,entries){
 if(!findings)return 'No findings match. Clear a filter or try another search.';
 return `${findings} ${findings===1?'finding':'findings'} across ${entries} ${entries===1?'entry':'entries'}.`;
}

export function readOpenFollowupFilters(panel){
 if(!panel)return {};
 return {query:panel.querySelector('#lawOpenQuery').value,part:panel.querySelector('#lawOpenPart').value,status:panel.querySelector('#lawOpenStatus').value};
}

export function bindOpenFollowupFilters(panel,bundle){
 if(!panel)return;
 const inputs=[...panel.querySelectorAll('.law-open-filters input, .law-open-filters select')];
 const rows=[...panel.querySelectorAll('[data-open-finding]')];
 const count=panel.querySelector('#lawOpenCount');
 const download=panel.querySelector('[data-evidence-download="open-followups"]');
 function update(){
  const matches=openFollowupFindings(bundle,readOpenFollowupFilters(panel));
  const visible=new Set(matches.map(({finding})=>finding.id));
  for(const row of rows)row.hidden=!visible.has(row.dataset.openFinding);
  count.textContent=openFindingCount(matches.length,new Set(matches.map(({entry})=>entry.id)).size);
  download.disabled=matches.length===0;
 }
 for(const input of inputs)input.addEventListener(input.type==='search'?'input':'change',update);
 panel.querySelector('#lawOpenClear').addEventListener('click',()=>{
  for(const input of inputs)input.value='';
  update();
  inputs[0].focus();
 });
}

export function renderPartEvidence(bundle){
 const parts=evidencePartStats(bundle),count=(p,value,state)=>value?`<button type="button" data-evidence-part="${escape(p.id)}" data-evidence-state="${state}" aria-label="${escape(p.reference)}: ${value} ${state==='compared'?'comparison records':state==='difference'?'flagged differences':state==='inconclusive'?'unresolved comparisons':state==='flagged-followup'?'flagged comparisons with follow-up evidence':state==='flagged-awaiting'?'flagged comparisons awaiting first follow-up':'pending comparisons'}">${value}</button>`:`<span class="law-part-zero">0</span>`;
 return `<details class="law-evidence-parts"><summary><span class="eyebrow">EVERY PART & SCHEDULE</span><strong>Where are the comparison records?</strong></summary><p>Counts describe captured-source comparisons, including unresolved results. Comprehensive legal, effective-date and regulation review remains separate and pending. An aligned scope may still have annotation or presentation observations.</p><div class="law-part-key"><span><i></i>Compared / no flag</span><span><i></i>Flagged difference</span><span><i></i>Unresolved</span><span><i></i>Not compared</span></div><div class="law-part-table" role="region" aria-label="Source comparison coverage by statutory part" tabindex="0"><table><caption>${parts.length} source parts and schedules · choose a name or count to filter the library.</caption><thead><tr><th>Statutory part</th><th>Comparison records</th><th>Flagged difference</th><th>Unresolved</th><th>Pending</th><th>Flagged with follow-up</th><th>Flagged awaiting first follow-up</th></tr></thead><tbody>${parts.map(p=>`<tr><td><button type="button" class="law-part-name" data-evidence-part="${escape(p.id)}"><strong lang="he" dir="rtl">${escape(p.reference)}</strong><span>${escape(PART_GUIDES[p.id]?.title||p.reference)}</span></button></td><td><div class="law-part-fraction">${count(p,p.recorded,'compared')}<span> / ${p.total}</span></div><div class="law-part-track" role="img" aria-label="${p.recorded} of ${p.total} have comparison records; ${p.unresolved} unresolved; ${p.pending} pending"><i style="width:${p.aligned/p.total*100}%"></i><b style="width:${p.differences/p.total*100}%"></b><em style="width:${p.unresolved/p.total*100}%"></em></div></td><td>${count(p,p.differences,'difference')}</td><td>${count(p,p.unresolved,'inconclusive')}</td><td>${count(p,p.pending,'pending')}</td><td>${count(p,p.flaggedWithFollowup,'flagged-followup')}</td><td>${count(p,p.flaggedAwaitingFollowup,'flagged-awaiting')}</td></tr>`).join('')}</tbody></table></div><button type="button" class="subtle" data-evidence-download="parts">↓ Download coverage for all parts</button></details>`;
}
const budgetAct='https://main.knesset.gov.il/apps/legislation/main/bills/1046681';
const budgetGazette='./legal/evidence/gazette-3511.pdf';
const budgetOfficial='https://fs.knesset.gov.il/25/law/25_lsr_12235101.pdf';
const budgetAmendments=[
 {number:286,clause:'§§2–3',page:3,sections:['141א','195ב'],summary:'Adds quarterly activity or no-activity reporting for covered financial-service providers, changes retention in the dedicated tax-authority database from three to seven years, and adds a distinct penalty provision for late no-activity reports. Applies from the third-quarter 2026 reporting date onward.'},
 {number:287,clause:'§4',page:3,sections:['9'],summary:'Changes the definitions of control and substantial holdings in §9(2)(b) for provident funds, including references to permitted holdings under the provident-fund supervision rules.'},
 {number:288,clause:'§§5–7',page:4,sections:['121'],summary:'Widens individual income-tax brackets for income produced or accrued from 1 January 2026 and specifies the adjustment baseline for the revised amounts.'}
];
function recentAmendments(){
 return [
  ...earlierAmendments.map(({file,page,...amendment})=>({...amendment,url:'./legal/evidence/'+file+'#page='+page})),
  ...budgetAmendments.map(({page,...amendment})=>({...amendment,issue:3511,officialUrl:budgetOfficial,url:budgetGazette+'#page='+page})),
  ...localityAmendments.map(amendment=>({...amendment,sections:['11']}))
 ];
}

export function recentAmendmentRows(baseUrl){
 const href=path=>new URL(path,baseUrl).href;
 return [
  ['Amendment','Gazette issue','Reference','Application period where specified','Affected sections','Summary','Retained Gazette','Knesset Gazette','MAS provisions'],
  ...recentAmendments().map(({number,issue,clause,when,sections,summary,url,officialUrl})=>[
   number,issue,clause??'',when??'',sections.join(', '),summary,href(url),officialUrl??'',
   sections.map(section=>href('./#ordinance/'+encodeURIComponent('סעיף_'+section))).join(' | ')
  ])
 ];
}

function renderRecentAmendmentIndex(bundle){
 const rows=recentAmendments();
 const check=bundle.snapshot.registerCheck;
 const register=check && bundle.sources[check.sourceId];
 const referenceDate=bundle.snapshot.officialAmendmentDate;
 return `<details class="law-evidence-parts law-recent-amendment-index"><summary><strong>Recent enacted amendments 280–292</strong></summary>
 <p>Follow each enactment to the affected provisions and the retained Gazette. The summaries cover the identified changes and their application where reviewed. Comprehensive legal and effective-date review remains pending.</p>
 ${register ? `<p>On ${escape(check.checked)}, the Knesset register listed ${escape(check.latestPublication)} as the Ordinance’s latest publication. The retained reference ends with Amendment ${escape(bundle.snapshot.officialAmendment)}, published ${escape(referenceDate)}. <a href="${escape(safeEvidenceUrl(register.url))}" target="_blank" rel="noopener">Open the Knesset register record ↗</a></p>
 ${check.latestPublication > referenceDate ? '<p class="notice">The register lists a publication later than the retained reference. Consult the new publication before relying on the affected rules.</p>' : ''}
 <p class="field-help">The register date tracks primary legislation. Regulations, orders and section-specific effective dates require their own sources. <a href="https://main.knesset.gov.il/Activity/Legislation/Laws/pages/lawaboutsite.aspx?g=4">Knesset database coverage ↗</a></p>` : ''}
 <div class="law-part-table" role="region" aria-label="Recent enacted amendments" tabindex="0"><table><caption>Amendments 280–292</caption><thead><tr><th scope="col">Amendment</th><th scope="col">Change and affected provisions</th><th scope="col">Enacted text</th></tr></thead><tbody>
 ${rows.map(({number,issue,clause,when,sections,summary,url})=>`<tr data-amendment="${number}"><th scope="row">${number}</th><td>${when?`<strong>${when}</strong> · `:''}${summary}<div class="inline-actions">${sections.map(section=>`<a href="#ordinance/${encodeURIComponent('סעיף_'+section)}">§${section} in the reader</a>`).join('')}</div></td><td><a href="${url}" target="_blank" rel="noopener">Gazette ${issue}${clause?' · '+clause:''} ↗</a></td></tr>`).join('')}
 </tbody></table></div><div class="inline-actions"><button type="button" class="subtle" data-evidence-download="amendments">↓ Download amendments 280–292</button><a href="https://main.knesset.gov.il/Activity/Legislation/Laws/pages/lawprimary.aspx?lawitemid=2000944" target="_blank" rel="noopener">Knesset ordinance amendment index ↗</a><a href="${budgetAct}" target="_blank" rel="noopener">2026 budget enactment record ↗</a><a href="https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-300326-1/he/IncomeTax_IncomeTaxEmployersInfo_employers-info-300326-1.pdf" target="_blank" rel="noopener">Tax Authority bracket guidance ↗</a></div></details>`;
}
export function renderEvidenceHub(bundle,error=''){
 if(!bundle)return `<div class="law-evidence-hub"><span class="eyebrow">SOURCE EVIDENCE</span><h3>The evidence inventory is unavailable.</h3><p>${escape(error||'The legal text and orientation remain available. A missing evidence file does not establish completed review.')}</p><p>Use the reference PDF and the source/version notes below.</p></div>`;
 const s=evidenceStats(bundle),followups=followupStats(bundle);
 const flagged=flaggedFollowupCounts(bundle);
 const documentedOmissions = bundle.entries.filter(entry => entry.textStatus === 'inconclusive' && hasRepealEvidence(entry)).length;
 const withDates = bundle.entries.filter(entry => entry.amendmentDates).length;
 const withVersionChecks = bundle.entries.filter(entry => entry.versionCheck).length;
 return `<div class="law-evidence-hub"><div><span class="eyebrow">VERSION BY VERSION / מקור מול מקור</span><h3>See what was actually checked.</h3><p>The Hebrew reading copy, the official-hosted consolidation and the governing enactments have different roles. Open a provision’s evidence card to inspect the compared clauses, differences and unfinished work.</p><p class="field-help">Source comparison is a separate track from a calculator or a reading note. A comparison of retained versions does not certify that every rule applies today. Findings distinguish wording, numbers and historical presentation; their legal effect may still need review.</p>${s.total&&s.pending===0?`<p class="notice">Every captured entry now has a comparison record. This includes unresolved results; full legal, effective-date and regulations review remains pending for every entry.</p>`:''}${s.inconclusive?`<p class="field-help">${s.inconclusive} records have gaps in the retained comparison. ${documentedOmissions ? `Official Acts document the repeal or replacement of ${documentedOmissions} of those entries. See the Gazette links below.` : 'Open the comparison records for details.'}</p>`:''}${s.total&&followups.provisions===s.total?`<p class="notice" id="lawTargetedCoverage">All ${s.total} entries have at least one targeted source check. Review the open and conflicting findings below.</p>`:''}</div><div class="law-evidence-metrics"><button type="button" data-evidence-filter="compared"><strong>${s.compared}<small> / ${s.total}</small></strong><span>provisions with comparison records →</span></button><button type="button" data-evidence-filter="difference"><strong>${s.differences}</strong><span>flagged source-difference records →</span></button>${s.inconclusive?`<button type="button" data-evidence-filter="inconclusive"><strong>${s.inconclusive}</strong><span>unresolved copy comparisons →</span></button>`:''}<button type="button" data-evidence-filter="pending"><strong>${s.pending}</strong><span>dedicated comparisons pending →</span></button></div><section aria-labelledby="lawFlaggedHeading"><h4 id="lawFlaggedHeading">Follow-up on flagged comparisons</h4><p class="field-help">These counts reflect the findings recorded for each entry. Other questions may still need review.</p><div class="law-evidence-metrics"><button type="button" data-evidence-filter="flagged-awaiting"><strong>${flagged['flagged-awaiting']}</strong><span>awaiting first follow-up →</span></button><button type="button" data-evidence-filter="flagged-open"><strong>${flagged['flagged-open']}</strong><span>with an open or conflicting finding →</span></button><button type="button" data-evidence-filter="flagged-supported"><strong>${flagged['flagged-supported']}</strong><span>with all recorded findings supported →</span></button></div></section><div class="law-evidence-actions"><button type="button" class="subtle" data-evidence-filter="flagged-followup">${flagged['flagged-open']+flagged['flagged-supported']} flagged entries with follow-up evidence →</button><button type="button" class="subtle" data-evidence-download="csv">↓ Download all ${s.total} evidence rows</button><button type="button" class="subtle" data-evidence-download="json">↓ Full evidence JSON</button>${followups.provisions?`<button type="button" class="subtle" data-evidence-filter="followup">Explore ${followups.provisions} provisions with selected follow-up evidence →</button>`:''}${withVersionChecks ? `<button type="button" class="subtle" data-evidence-filter="version-check">See ${withVersionChecks} statutory version ${withVersionChecks===1?'check':'checks'} →</button>` : ''}${withDates ? `<button type="button" class="subtle" data-evidence-filter="amendment-dates">See amendment dates for ${withDates} provisions →</button><button type="button" class="subtle" data-evidence-download="amendment-dates">↓ Download amendment dates</button>` : ''}<span>Inventory updated ${escape(bundle.checked)} · comparison dates are recorded individually; exhaustive review remains pending.</span></div>${renderUnresolvedComparisonFollowups(bundle)}${renderOpenFollowups(bundle)}${renderPartEvidence(bundle)}${renderRecentAmendmentIndex(bundle)}</div>`;
}
function renderClauseCheck(entry,c,index){const target=comparisonClauseTarget(entry,c.clause),prefix=entry.number?'§ ':'';const label=!target?'':target.kind==='section'?(entry.number?'Read this section’s Hebrew text →':'Read this schedule’s Hebrew text →'):target.kind==='parent'?'Read '+prefix+target.reference+' (parent clause) →':target.kind==='range-start'?'Read from '+prefix+target.reference+' →':'Read '+prefix+target.reference+' →';return '<li id="law-evidence-check-'+index+'"><strong>'+escape(c.clause)+'</strong><span>'+escape(c.finding)+'</span>'+(target?'<a class="law-check-jump" data-evidence-check="'+index+'" href="#ordinance/'+encodeURIComponent(target.anchor)+'" '+(target.kind==='section'?'data-law-text-start="'+escape(entry.id)+'"':'data-law-anchor="'+escape(target.anchor)+'"')+'>'+escape(label)+'</a>':'')+'</li>';}
const localityAmendments=[
 {number:289,clause:'§11(a)',when:'From 1 January 2026',issue:'3514, p. 466',url:'./legal/evidence/gazette-3514.pdf#page=2',officialUrl:'https://fs.knesset.gov.il/25/law/25_lsr_12235831.pdf',summary:'Raises the population ceiling in the qualifying-locality definition from 85,000 to 100,000. Check the other statutory conditions and the published locality list.'},
 {number:290,clause:'§11(b2)',when:'2026–2029',issue:'3514, p. 466',url:'./legal/evidence/gazette-3514.pdf#page=2',officialUrl:'https://fs.knesset.gov.il/25/law/25_lsr_12235831.pdf',summary:'Adds a temporary route for eligible localities adjoining the Tekuma region. If the ordinary locality credit also applies, this route adds 7 percentage points and ₪36,000 to its income ceiling, up to a combined 14% rate and ₪180,000 ceiling as enacted. The 2026 act amended the 2025 Tekuma law to insert this route into the ordinance. The Knesset index associates amendment 290 with the 2025 law. Read the 2026 enactment for the insertion.'},
 {number:291,clause:'§11(b3)',when:'2026–2029',issue:'3515, p. 468',url:'./legal/evidence/gazette-3515.pdf#page=2',officialUrl:'https://fs.knesset.gov.il/25/law/25_lsr_12224234.pdf',summary:'Adds a temporary credit for eligible mixed urban localities. The 2026 Tax Authority booklet gives 12% of eligible personal-exertion income up to an income ceiling of ₪226,560.'},
 {number:292,clause:'§11(b4)',when:'2026–2027',issue:'3531, p. 606',url:'./legal/amendment-292.pdf',officialUrl:'https://fs.knesset.gov.il/25/law/25_lsr_13456035.pdf',summary:'Adds the eastern confrontation-line locality route. Check the Tax Authority’s corrected list. The initial July list included Barkan, which the Authority removed from this route effective from the law’s commencement.'}
];
function renderLocalityAmendments(){
 return `<details class="law-clause-checks law-locality-amendments"><summary>Recent locality credit laws and tax years</summary>
 <ul>${localityAmendments.map(({number,clause,when,issue,url,summary})=>`<li><strong>Amendment ${number} · ${clause} · ${when}</strong><span>${summary}</span><a href="${url}" target="_blank" rel="noopener">Gazette ${issue} ↗</a></li>`).join('')}</ul>
 <p>The three temporary routes specify residence for the full tax year and a choice if another §11 credit applies. Verify any special residence circumstances and later extensions against the applicable rules.</p>
 <div class="inline-actions"><a href="https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2026.pdf" target="_blank" rel="noopener">Tax Authority 2026 payroll booklet ↗</a><a href="https://www.capitax.co.il/Attachments/02082026-1.pdf" target="_blank" rel="noopener">Tax Authority corrected eastern list · 2 August (mirror) ↗</a></div></details>`;
}
const earlierAmendments=[
 {number:280,issue:3384,page:10,sections:['32','32א'],summary:'Changes selected deduction restrictions and related rules. Check the separate August 2025 application for §32(18) and January 2026 timing for relevant payments and expenses.',file:'gazette-3384.pdf',officialUrl:'https://fs.knesset.gov.il/25/law/25_lsr_6133485.pdf'},
 {number:281,issue:3384,page:24,sections:['247'],summary:'Connects §247 to the 2025 recovery-pay measure. The temporary statutory treatment continues through 2030. The underlying payroll event concerns 2025.',file:'gazette-3384.pdf',officialUrl:'https://fs.knesset.gov.il/25/law/25_lsr_6133485.pdf'},
 {number:282,issue:3384,page:39,sections:['235'],summary:'Adds temporary provisions linked to the public-sector pay measures for 1 April 2025 through 30 June 2027. Check the separate interim wording tied to commencement of the referenced privacy amendment.',file:'gazette-3384.pdf',officialUrl:'https://fs.knesset.gov.il/25/law/25_lsr_6133485.pdf'},
 {number:283,issue:3461,page:2,sections:['39ב'],summary:'Adds credit points for qualifying combat reserve service in the preceding year. The 2026–2027 temporary table starts at 30 qualifying days. The underlying schedule has a different starting threshold.',file:'gazette-amendment-283.pdf',officialUrl:'https://fs.knesset.gov.il/25/law/25_lsr_9914119.pdf',guide:'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info161225-1/he/IncomeTax_employers-info161225-1.pdf'},
 {number:284,issue:3476,page:9,sections:['32'],summary:'Excludes the local top-up tax under the multinational minimum-tax law from deductions under §32(7). Read clauses 24 and 26 for the deduction rule and its 2026 application.',file:'gazette-amendment-284.pdf',officialUrl:'https://fs.knesset.gov.il/25/law/25_lsr_10503660.pdf'},
 {number:285,issue:3509,page:2,sections:['64א2','64א3','64א7א'],summary:'Changes real-estate investment trust rules, including property definitions, the acquisition window for rental property and selected holding and sale provisions. Read clause 4 for the transition on earlier purchases. The Knesset also lists a separate digital-asset bill that used 285 as a proposal number.',file:'gazette-amendment-285.pdf',officialUrl:'https://fs.knesset.gov.il/25/law/25_lsr_12223928.pdf'}
];
function renderEarlierAmendments(section){
 const rows=earlierAmendments.filter(amendment=>amendment.sections.includes(section));
 if(!rows.length)return '';
 return `<details class="law-clause-checks law-recent-enactments"><summary>Recent enacted amendments affecting this section</summary><ul>${rows.map(({number,issue,page,summary,file,officialUrl,guide})=>`<li><strong>Amendment ${number} · Gazette ${issue}</strong><span>${summary}</span><div class="inline-actions"><a href="./legal/evidence/${file}#page=${page}" target="_blank" rel="noopener">Read retained Gazette copy ↗</a><a href="${officialUrl}" target="_blank" rel="noopener">Knesset source ↗</a>${guide?`<a href="${guide}" target="_blank" rel="noopener">Tax Authority guidance ↗</a>`:''}</div></li>`).join('')}</ul></details>`;
}
function renderProvisionBudgetAmendments(section){
 const rows=budgetAmendments.filter(amendment=>amendment.sections.includes(section));
 if(!rows.length)return '';
 return `<details class="law-clause-checks law-section-budget-amendments"><summary>2026 budget amendment affecting this section</summary>
 <ul>${rows.map(({number,clause,page,summary})=>`<li><strong>Amendment ${number} · Gazette 3511</strong><span>${summary}</span><div class="inline-actions"><a href="${budgetGazette}#page=${page}" target="_blank" rel="noopener">Read Gazette ${clause} ↗</a><a href="${budgetOfficial}#page=${page}" target="_blank" rel="noopener">Knesset source ↗</a></div></li>`).join('')}</ul></details>`;
}
export function renderProvisionEvidence(entry,bundle){
 const record=bundle?.entries.find(e=>e.id===entry.id),review=record?.review,status=record?.textStatus||'pending',page=record?.orientationPage;
 const sources=review?.sources.map(id=>[id,bundle.sources[id]]).filter(([,s])=>s)||[];
 return `${entry.number==='11'?renderLocalityAmendments():''}${renderEarlierAmendments(entry.number)}${renderProvisionBudgetAmendments(entry.number)}${renderAmendmentDates(record?.amendmentDates, bundle?.sources)}${renderVersionCheck(record,bundle)}${renderFollowupEvidence(entry,bundle)}<details class="law-evidence-card ${status}" ${['difference','inconclusive'].includes(status)?'open':''}><summary><span class="eyebrow">SOURCE COMPARISON / CHECK THE EVIDENCE</span><strong>${TEXT_REVIEW_LABELS[status]}</strong><span>${review?`${review.checks.length} clause checkpoints · PDF ${review.pdfPages.join(', ')}`:'Scoped orientation is available; a dedicated text comparison is still pending.'}</span></summary><div class="law-evidence-body">${review?`<p>${escape(review.summary)}</p>${hasRepealEvidence(record)?'<p class="field-help"><strong>Repeal or replacement documented.</strong> The Gazette evidence above establishes the legal change. This comparison describes what appears in the two retained copies.</p>':''}${record.followups?.length?'<p class="field-help">This original comparison and its pending list are retained as recorded. The selected follow-up above may address a specific question from that list.</p>':''}<p class="law-evidence-version"><strong>Compared versions.</strong> Unofficial structured revision ${bundle.snapshot.revision} and the retained official-hosted PDF with amendment ${bundle.snapshot.officialAmendment}. Compared ${escape(review.checked||bundle.checked)}. This is not a current-law or full amendment-chain certificate.</p><div class="inline-actions">${review.pdfPages.map(p=>`<a href="${official}#page=${p}" target="_blank" rel="noopener">Inspect reference PDF page ${p} ↗</a>`).join('')}</div><details class="law-clause-checks"><summary>See the clause-by-clause comparison</summary><ul>${review.checks.map((c,i)=>renderClauseCheck(entry,c,i)).join('')}</ul></details>${review.observations?.length?`<div class="law-source-observations"><h4>Differences and source observations</h4><ul>${review.observations.map(t=>`<li>${escape(t)}</li>`).join('')}</ul><p>MAS preserves the captured legal text. An annotation difference, omitted deleted slot or literal wording difference is not silently rewritten into a legal conclusion.</p></div>`:''}${review.amendmentChecks?.length?`<details class="law-clause-checks"><summary>Selected enactment and supporting checks</summary><ul>${review.amendmentChecks.map(t=>`<li>${escape(t)}</li>`).join('')}</ul></details>`:''}<h4>What remains to verify</h4><ul>${review.pending.map(t=>`<li>${escape(t)}</li>`).join('')}</ul><details class="law-evidence-sources"><summary>Original sources, read scopes and fingerprints</summary>${sources.map(([id,s])=>`<div><a href="${escape(s.referenceCopy||safeEvidenceUrl(s.url))}" target="_blank" rel="noopener">${escape(s.title)} ↗</a>${s.referenceCopy?`<p><a href="${escape(safeEvidenceUrl(s.url))}" target="_blank" rel="noopener">Original source host ↗</a> · the compared copy above retains the recorded bytes.</p>`:''}<p>${escape(s.readScope)}</p>${s.capture?`<p><strong>Capture.</strong> ${escape(s.capture)}</p>`:''}<small>${escape(id)} · ${s.bytes.toLocaleString('en')} bytes</small><code>SHA-256 ${escape(s.sha256)}</code></div>`).join('')}</details>`:`<p>The expanded explanation compares its named principles and checkpoints with a reference page. That is useful orientation, but it is not evidence that every operative clause, amendment, commencement, regulation and judgment for this provision has been reconciled.</p>${page?`<a href="${official}#page=${page}" target="_blank" rel="noopener">Open the orientation’s reference page ${page} ↗</a>`:''}<p>A dedicated captured-text comparison remains pending for this entry. No “verified law” label is inferred from its presence in the inventory or from a linked calculator.</p>`}<div class="law-review-dimensions"><span>Legal chain <strong>Pending</strong></span><span>Effective dates <strong>Pending</strong></span><span>Regulations / orders <strong>Pending</strong></span></div></div></details>`;
}

export function renderProvisionVerification(record){
 const review=provisionVerification(record);
 if(!review)return '<p class="law-verification-note">Source comparison and follow-up details are currently unavailable.</p>';
 const {textStatus,checked,supported,open,conflicting}=review;
 const counts=[['Supported',supported],['Open',open],['Conflicting',conflicting]];
 return `<section class="law-verification-note" aria-label="Legal verification for this provision">
  <div><strong>${TEXT_REVIEW_LABELS[textStatus]}</strong>${checked?` <time datetime="${checked}">${checked}</time>`:''}</div>
  <dl aria-label="Selected legal findings">${counts.map(([label,count])=>`<div><dt>${label}</dt><dd>${count}</dd></div>`).join('')}</dl>
  <p>Full legal, effective-date and implementing-rule review remains pending.</p>
  <button type="button" id="lawOpenProvisionVerification" class="subtle">See the comparison and findings ↓</button>
 </section>`;
}
export function downloadEvidence(bundle,format='csv',{entryIds=null,openFilters}={}){
 if(!bundle)return;
 const json=format==='json';
 const contents=json?JSON.stringify(bundle,null,2)+'\n':
  csv(format==='parts'?partCoverageRows(bundle):
   format==='open-followups'?openFollowupRows(bundle,document.baseURI,openFilters):
   format==='amendment-dates'?amendmentDateRows(bundle,document.baseURI):
   format==='amendments'?recentAmendmentRows(document.baseURI):evidenceRows(bundle,entryIds));
 const filename=json?'MAS-ordinance-source-evidence.json':
  format==='parts'?'MAS-ordinance-part-coverage.csv':
  format==='open-followups'?'MAS-ordinance-open-findings.csv':
  format==='amendment-dates'?'MAS-ordinance-amendment-dates.csv':
  format==='amendments'?'MAS-ordinance-amendments-280-292.csv':
  entryIds?'MAS-ordinance-evidence-filtered.csv':'MAS-ordinance-evidence.csv';
 const url=URL.createObjectURL(downloadBlob([contents],{type:json?'application/json;charset=utf-8':'text/csv;charset=utf-8'}));
 const link=document.createElement('a');
 link.href=url;
 link.download=filename;
 link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
