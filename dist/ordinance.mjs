import {parseFollowupRoute} from './legal-evidence-model.mjs';
import {renderOtherIncomeCatalog,bindOtherIncomeCatalog} from './other-income-workspace.mjs';
import {renderDeductionClauseIndex} from './deduction-clause-index.mjs';
import {renderImplementation,renderImplementationHub,downloadImplementation,renderProvisionToolLinks} from './implementation-workspace.mjs';
import {statutoryPartReference} from './legal-structure.mjs';
import {validateEvidence,filterEvidence,evidenceSearchIndex} from './legal-evidence-model.mjs';
import {evidenceBadge,renderEvidenceHub,renderProvisionEvidence,downloadEvidence,bindOpenFollowupFilters,readOpenFollowupFilters,renderProvisionVerification} from './ordinance-evidence.mjs';
import {renderExemptionCatalog,bindExemptionCatalog} from './exemption-workspace.mjs';
import {PART_GUIDES,SECTION_GUIDES,READING_PATHS} from './ordinance-content.mjs';
import {EXPLANATIONS,EXPLANATION_CHECKED} from './ordinance-explanations.mjs';
import {ordinaryTaxYearPeriod} from './service-calendar.mjs';
import {COVERAGE_LABELS,coverage,filterOrdinance,resolveLegalAnchor,legalStats,legalReference,searchResultAnchor,clauseMarkerIndex} from './ordinance-model.mjs';
const $=id=>document.getElementById(id);
const escape=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const taxYearDateFormat = new Intl.DateTimeFormat('en-GB', {dateStyle:'long', timeZone:'UTC'});
function renderTaxYearCalendar(){
 return `<section class="law-amendment-dates" aria-labelledby="lawTaxYearTitle">
  <h4 id="lawTaxYearTitle">Which tax year does this date fall in?</h4>
  <p>The ordinary income-tax year started on 1 April before 1987. The 1986 tax year ended early on 31 December, and the calendar-year rule began on 1 January 1987.</p>
  <label>Calendar date <input id="lawTaxYearDate" type="date" min="1961-04-01" max="9999-12-31"></label>
  <p id="lawTaxYearResult" role="status">Choose a date to see the ordinary tax-year label and its full date range.</p>
  <p>For an approved special period, use the approval dates and <a href="#ordinance/סעיף_241">check §241</a>. For a 1986 transition case, check the specific adjustments in Amendment 71.</p>
  <div class="inline-actions"><a href="./legal/evidence/followup-procedure-original1961.pdf#page=1" target="_blank" rel="noopener">Original §1 ↗</a><a href="./legal/evidence/followup-procedure-tax-period-amendment71.pdf#page=5" target="_blank" rel="noopener">Amendment 71 transition ↗</a></div>
 </section>`;
}
function updateTaxYearCalendar(input, result){
 const period = ordinaryTaxYearPeriod(input.value);
 if (!period || !input.validity.valid) {
  result.textContent = input.value ? 'Choose a valid date from 1 April 1961.' : 'Choose a date to see the ordinary tax-year label and its full date range.';
  return;
 }
 const format = date => taxYearDateFormat.format(new Date(date + 'T00:00:00Z'));
 result.textContent = `Tax year ${period.year} runs from ${format(period.start)} through ${format(period.end)}.`;
}
function readerSourceNote(entry){
 if(entry.number==='212')return `<section class="finance-output" aria-label="Section 212 cross-reference comparison"><h5>§212 cross-reference in the 1961 enactment</h5>
  <p lang="he" dir="rtl">הסכום שיש לקזזו לפי סעיף 163 או להחזירו לפי סעיף 160</p>
  <p>The 1961 enactment and the government-hosted reading copy cite §163 on dividend relief. The captured text below and the National Insurance-hosted copy cite §136 on employer reporting. Both readings cite §160 for the refund.</p>
  <p><a href="#ordinance/סעיף_163">Dividend relief under §163</a> · <a href="#ordinance/סעיף_136">Employer reporting under §136</a> · <a href="#ordinance/סעיף_160">Refunds under §160</a></p>
  <div class="inline-actions"><a href="legal/evidence/followup-procedure-original1961.pdf#page=44">Read the original enactment</a><a href="legal/evidence/followup-procedure-govreadingcopy.pdf#page=259">Compare the government-hosted copy</a><a href="legal/income-tax-ordinance-btl.pdf#page=155">Compare the National Insurance-hosted copy</a></div></section>`;
 if(entry.number!=='195ז')return '';
 return `<section class="finance-output" aria-label="Section 195ז enacted wording"><h5>§195ז wording from 1 January 2016</h5>
  <p lang="he" dir="rtl">על גביית העיצום הכספי תחול פקודת המסים (גביה).</p>
  <p>The captured reading copy below retains the earlier reference to late additions. <a href="legal/evidence/followup-exchange-gazette2511.pdf#page=24" target="_blank" rel="noopener">Read Amendment 210 in the Gazette ↗</a></p></section>`;
}
let lastEvidenceJump=null,evidenceSearch={},evidenceData=null,data=null,loading=null,selected=null,page=0,requestedAnchor='',activeAnchor='',bound=false;
const pageSize=20;
const commonPaths=['employee','business','investor','landlord','international','procedure'];
function syncPathVisibility(){const expanded=$('lawMorePaths').getAttribute('aria-expanded')==='true';document.querySelectorAll('.law-extra-path').forEach(b=>b.hidden=!expanded&&b.getAttribute('aria-pressed')!=='true');$('lawMorePaths').textContent=expanded?'Show common reading paths':'Show all '+READING_PATHS.length+' reading paths';}
export async function showOrdinance(anchor='',{isCurrent=()=>true}={}){
 requestedAnchor=anchor;
 if(!bound){bind();bound=true;}
 if(!data){$('lawLoading').hidden=false;$('lawWorkspace').hidden=true;if(!loading)loading=loadData();await loading;}
 if(!data||!isCurrent())return;
 if(!anchor)return;
 const destination=parseFollowupRoute(anchor);
 const reference=legalReference(data,destination.section);
 if(!reference){
  $('lawMessage').textContent='That reference is not in this captured ordinance. Search the library or check the official PDF.';
  return;
 }
 selected=reference.entry;
 activeAnchor=reference.anchor;
 renderReader();
 if(destination.question!==null){
  const record=evidenceData?.entries.find(entry=>entry.id===selected.id);
  const finding=record?.followups?.find(item=>item.question===destination.question);
  const card=finding && document.getElementById('law-finding-'+finding.id);
  if(card && $('lawReader').contains(card)){
   card.open=true;
   card.querySelector('.law-followup-details').open=true;
   const heading=card.querySelector('summary');
   heading.focus({preventScroll:true});
   card.scrollIntoView({behavior:'instant',block:'start'});
   return;
  }
  $('lawMessage').textContent='This finding is unavailable in the loaded evidence. The provision is open below.';
 }
 scrollToReference();
}
async function loadData(){try{
 const [lawResult,evidenceResult]=await Promise.allSettled(['./legal/ordinance.json','./legal/review-records.json'].map(async url=>{const r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status);return r.json();}));if(lawResult.status!=='fulfilled')throw lawResult.reason;const next=lawResult.value;
 if(next.meta.sourceSections!==577||next.entries.length!==581||next.parts.length!==20)throw Error('Inventory validation failed');
 data=next;let evidenceError='';try{if(evidenceResult.status!=='fulfilled')throw evidenceResult.reason;evidenceData=validateEvidence(evidenceResult.value,data);}catch{evidenceData=null;evidenceError='The dedicated evidence dataset could not be loaded or did not match the captured source. Legal text remains available; no completed comparison is inferred.';}$('lawEvidenceHub').innerHTML=renderEvidenceHub(evidenceData,evidenceError);$('lawReview').disabled=!evidenceData;evidenceSearch=evidenceSearchIndex(evidenceData);const stats=legalStats(data);
 bindOpenFollowupFilters($('lawOpenFollowups'),evidenceData);
 $('lawStatSections').textContent=stats.sections;$('lawStatParts').textContent=stats.parts;$('lawStatSchedules').textContent=stats.schedules;$('lawStatNotes').textContent=stats.notes;
 $('lawImplementationHub').innerHTML=renderImplementationHub(data.entries);
 $('lawPart').innerHTML='<option value="">Every part & schedule</option>'+data.parts.map(p=>`<option value="${p.id}">${escape(statutoryPartReference(p))} · ${escape(PART_GUIDES[p.id].title)}</option>`).join('');
 $('lawPaths').innerHTML=[...READING_PATHS].sort((a,b)=>(commonPaths.includes(a.id)?commonPaths.indexOf(a.id):99)-(commonPaths.includes(b.id)?commonPaths.indexOf(b.id):99)).map(p=>`<button type="button" class="law-path ${commonPaths.includes(p.id)?'':'law-extra-path'}" data-reading-path="${p.id}" aria-pressed="false" ${commonPaths.includes(p.id)?'':'hidden'}><strong>${p.title}</strong><span>${p.description}</span></button>`).join('');syncPathVisibility();
 $('lawCalcCount').textContent=data.entries.filter(e=>coverage(e)==='partial').length;$('lawWorkflowCount').textContent=data.entries.filter(e=>coverage(e)==='guidance').length;$('lawReadingCount').textContent=data.entries.filter(e=>!['partial','guidance'].includes(coverage(e))).length;
 $('lawPartCards').innerHTML=data.parts.map(p=>`<button type="button" class="law-part-card" data-part="${p.id}"><span class="eyebrow" lang="he" dir="rtl">${escape(statutoryPartReference(p))}</span><strong>${PART_GUIDES[p.id].title}</strong><span class="law-he-label" lang="he" dir="rtl">${escape(p.titleHe)}</span><small>${p.entryIds.length} ${p.kind==='schedule'?'schedule':'numbered provision'+(p.entryIds.length===1?'':'s')}</small></button>`).join('');
 $('lawSnapshot').textContent=`Snapshot: source revision ${data.meta.sourceRevision.revid}, dated 6 September 2026. Retrieved 6 November 2026. The official-hosted reference includes amendment 292 (8 June 2026).`;
 selected=resolveLegalAnchor(data,parseFollowupRoute(requestedAnchor).section||'סעיף_2')??data.entries[0];$('lawLoading').hidden=true;$('lawWorkspace').hidden=false;activeAnchor=selected.id;renderList();renderReader();
 }catch(error){$('lawLoading').innerHTML='<p>The library could not be loaded. Your salary calculator is still available.</p><button id="retryLaw" class="button secondary">Try loading again</button><a class="inline-link" href="./legal/income-tax-ordinance-btl.pdf" target="_blank" rel="noopener">Read the reference PDF ↗</a>';$('retryLaw').addEventListener('click',()=>{loading=null;showOrdinance(requestedAnchor);});}finally{loading=null;}}
function filters(){return {implementation:$('lawImplementation').value,query:$('lawSearch').value,part:$('lawPart').value,status:$('lawStatus').value,path:document.querySelector('[data-reading-path][aria-pressed=true]')?.dataset.readingPath??''};}
function renderList(){if(!data)return;const matches=filterEvidence(filterOrdinance(data,{...filters(),evidenceText:evidenceSearch}),evidenceData,$('lawReview').value);page=Math.min(page,Math.max(0,Math.ceil(matches.length/pageSize)-1));const visible=matches.slice(page*pageSize,(page+1)*pageSize);
 $('lawExportImplementation').disabled=!matches.length;$('lawExportImplementation').textContent='↓ Download '+matches.length+' implementation '+(matches.length===1?'row':'rows');
 $('lawExportMatches').disabled=!evidenceData||!matches.length;$('lawExportMatches').textContent='↓ Download '+matches.length+' matching evidence '+(matches.length===1?'row':'rows');
 const readerNote=$('lawReaderFilterNote');if(readerNote){readerNote.hidden=!selected||matches.some(e=>e.id===selected.id);readerNote.textContent='The open provision is outside these filtered results. Choose a matching entry to view its evidence.';}
 $('lawResultCount').textContent=`${matches.length} ${matches.length===1?'entry':'entries'} found`;
 $('lawResults').innerHTML=visible.length?visible.map(e=>`<button type="button" class="law-result ${selected?.id===e.id?'chosen':''}" data-section="${escape(searchResultAnchor(e,$('lawSearch').value))}" ${selected?.id===e.id?'aria-current="true"':''}><span class="law-result-number">${e.number?'§ '+e.number:'Schedule'}</span><strong lang="he" dir="rtl">${escape(e.titleHe)}</strong><small>${PART_GUIDES[e.partId].title}</small><span class="law-status ${coverage(e)}">${COVERAGE_LABELS[coverage(e)]}</span>${evidenceBadge(evidenceData?.entries.find(r=>r.id===e.id))}${e.legalStatus!=='text'?`<small class="law-historical">${e.legalStatus==='repealed'?'Repealed':e.legalStatus==='expired'?'Expired':e.legalStatus==='historical'?'Historical / not applicable':''}</small>`:''}</button>`).join(''):'<div class="law-empty"><p>No entries match those filters.</p><button type="button" data-law-clear class="subtle">Clear filters</button></div>';
 $('lawPagination').hidden=matches.length<=pageSize;$('lawPrev').disabled=page===0;$('lawNext').disabled=(page+1)*pageSize>=matches.length;$('lawPage').textContent=`${page+1} / ${Math.max(1,Math.ceil(matches.length/pageSize))}`;
}
function renderExplanationTable(table){
 if(!table)return '';
 return '<div class="law-table-scroll"><table class="law-explanation-table"><caption>'+escape(table.title)+'</caption><thead><tr>'+
  table.headings.map(heading=>'<th scope="col">'+escape(heading)+'</th>').join('')+'</tr></thead><tbody>'+
  table.rows.map(([label,...values])=>'<tr><th scope="row">'+escape(label)+'</th>'+
   values.map(value=>'<td>'+escape(value)+'</td>').join('')+'</tr>').join('')+
  '</tbody></table></div><p>'+escape(table.note)+' <a href="'+escape(table.source)+'">'+escape(table.sourceLabel??'Read the enacted table')+'</a>.</p>';
}
function renderExplanation(number){const ex=EXPLANATIONS[number];if(!ex)return '';return `<details class="law-explanation" open><summary><span class="eyebrow">IN PLAIN LANGUAGE</span><strong>${escape(ex.title)}</strong></summary><div class="law-explanation-body">${ex.paragraphs.map(p=>`<p>${escape(p)}</p>`).join('')}${renderExplanationTable(ex.referenceTable)}<h4>What to check in the law</h4><ul>${ex.checkpoints.map(([ref,text])=>`<li><strong>${/^(First|Second) Schedule/.test(ref)?escape(ref):'§ '+escape(ref)}</strong><span>${escape(text)}</span></li>`).join('')}</ul><aside class="law-example"><strong>${escape(ex.example.title)}</strong><p>${escape(ex.example.body)}</p></aside><p class="law-guide-limit"><strong>Scope of this explanation.</strong> ${escape(ex.limits)}</p><div class="law-related">${ex.related.map(n=>`<a href="#ordinance/${encodeURIComponent(n.startsWith('תוספת_')?n:'סעיף_'+n)}" data-law-anchor="${escape(n.startsWith('תוספת_')?n:'סעיף_'+n)}">§ ${escape(n)}</a>`).join('')}</div><p class="field-help">Checked ${escape(ex.checked||EXPLANATION_CHECKED)} against the captured official-hosted consolidation, <a href="./legal/income-tax-ordinance-btl.pdf#page=${ex.pdfPage}" target="_blank" rel="noopener">page ${ex.pdfPage} ↗</a>. The general principle and listed checkpoints were compared; this is not a complete review of every exception, regulation or effective date.</p></div></details>`;}
function renderReader(){if(!selected)return;const e=selected,part=data.parts.find(p=>p.id===e.partId),guide=PART_GUIDES[e.partId],note=SECTION_GUIDES[e.number||e.id];
 const raw=`https://he.wikisource.org/w/index.php?title=${encodeURIComponent('פקודת מס הכנסה')}&oldid=${data.meta.sourceRevision.revid}&action=raw`;
 $('lawReader').innerHTML=`<div class="law-reader-top"><span class="eyebrow">${e.number?'SECTION '+e.number:'SCHEDULE'}</span><span class="law-status ${coverage(e)}">${COVERAGE_LABELS[coverage(e)]}</span></div><p id="lawReaderFilterNote" class="law-reader-filter-note" role="status" hidden></p><h3 id="lawReaderTitle" tabindex="-1" lang="he" dir="rtl">${escape(e.titleHe)}</h3><p class="law-breadcrumb"><span lang="he" dir="rtl">${escape(statutoryPartReference(part))}</span> · ${guide.title}${e.path.length?' · <span lang="he" dir="rtl">'+escape(e.path.join(' / '))+'</span>':''}</p><div class="law-reading-note"><strong>${note?'Reading note':'About this part'}</strong><p>${escape(note?.summary??guide.summary)}</p><small>${note?'This short note is not a complete explanation of every condition.':'This is a part-level orientation, not a reviewed explanation of this individual provision.'}</small>${renderProvisionVerification(evidenceData?.entries.find(record=>record.id===e.id))}${renderProvisionToolLinks(note)}</div>${e.legalStatus!=='text'?`<p class="notice amber">This entry is marked ${e.legalStatus==='repealed'?'repealed':e.legalStatus==='expired'?'expired':'historical / not applicable'} in the captured consolidation. It is retained for context, not presented as a current calculation rule.</p>`:''}<div class="law-source-actions"><a href="./legal/income-tax-ordinance-btl.pdf${part.order>=17?'#page=163':''}" target="_blank" rel="noopener">Official-hosted reference PDF ↗</a><a href="${raw}" target="_blank" rel="noopener">Raw source revision ↗</a><button type="button" id="lawCopyLink">Copy selected reference</button></div><div class="law-text-heading"><span>HEBREW LEGAL TEXT · UNOFFICIAL CONSOLIDATION</span><label class="check"><input id="lawShowNotes" type="checkbox" checked> Show source annotations</label></div><div class="law-text-toolbar"><button type="button" id="lawBackToEvidence" class="subtle">↑ Back to source comparison</button></div>${readerSourceNote(e)}<div class="law-text" id="lawText" lang="he" dir="rtl">${e.html}</div>${e.partId==='part-17'?'<p class="notice">The structured source retains only this schedule’s inactive status. The historical locality list is preserved in the reference PDF on page 163.</p>':''}<div class="law-reader-footer"><p>Source text is available; this does not imply that MAS calculates every rule. Dates, amendment notes and historical nominal amounts are retained. Use the applicable year and the governing publication.</p><div class="law-reader-arrows"><button type="button" class="subtle" id="lawPreviousEntry">← Previous entry</button><button type="button" class="subtle" id="lawNextEntry">Next entry →</button></div></div>`;
 $('lawReader').querySelector('.law-reading-note').insertAdjacentHTML('afterend',renderImplementation(e)+renderProvisionEvidence(e,evidenceData)+renderExplanation(e.number||e.id)+(e.number==='9'?renderExemptionCatalog():e.number==='3'?renderOtherIncomeCatalog():''));
 if (e.number === '1') {
  $('lawReader').querySelector('.law-reading-note').insertAdjacentHTML('afterend',renderTaxYearCalendar());
  $('lawTaxYearDate').addEventListener('input',event=>updateTaxYearCalendar(event.currentTarget,$('lawTaxYearResult')));
 }
 $('lawOpenProvisionVerification')?.addEventListener('click',()=>{
  const comparison=$('lawReader').querySelector('.law-evidence-card');
  comparison.open=true;
  const followups=$('lawReader').querySelector('.law-followups h4');
  const heading=followups??comparison.querySelector('summary');
  if(followups)heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  heading.scrollIntoView({behavior:'instant',block:'start'});
 });
 if(e.number==='17'){
  $('lawReader').querySelector('.law-reading-note').insertAdjacentHTML('beforebegin',renderDeductionClauseIndex(e));
  $('lawText').insertAdjacentHTML('beforebegin','<button type="button" class="subtle exemption-back" id="deductionIndexBack">↑ Back to the deduction index</button>');
  $('deductionIndexBack').addEventListener('click',()=>{
   const index=$('lawDeductionIndex');
   index.open=true;
   const summary=index.querySelector('summary');
   summary.focus({preventScroll:true});
   summary.scrollIntoView({behavior:'instant',block:'start'});
  });
 }
 if(e.number==='3'){bindOtherIncomeCatalog($('lawReader'));$('lawText').insertAdjacentHTML('beforebegin','<button type="button" class="subtle exemption-back" id="otherIncomeBack">↑ Back to section 3 guide</button>');$('otherIncomeBack').addEventListener('click',()=>{$('otherIncomeTitle').scrollIntoView({behavior:'instant',block:'center'});$('otherIncomeSearch').focus({preventScroll:true});});}
 if(e.number==='9'){bindExemptionCatalog($('lawReader'));$('lawText').insertAdjacentHTML('beforebegin','<button type="button" class="subtle exemption-back" id="exemptionBack">↑ Back to exemption guide</button>');$('exemptionBack').addEventListener('click',()=>{$('exemptionTitle').scrollIntoView({behavior:'instant',block:'center'});$('exemptionSearch').focus({preventScroll:true});});}
 const index=data.entries.indexOf(e);$('lawPreviousEntry').disabled=index===0;$('lawNextEntry').disabled=index===data.entries.length-1;
 $('lawPreviousEntry').addEventListener('click',()=>select(data.entries[index-1].id));$('lawNextEntry').addEventListener('click',()=>select(data.entries[index+1].id));
 $('lawShowNotes').addEventListener('change',()=>{$('lawText').classList.toggle('hide-annotations',!$('lawShowNotes').checked);});
 $('lawCopyLink').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname+'#ordinance/'+encodeURIComponent(activeAnchor||e.id));$('lawCopyLink').textContent='Link copied ✓';}catch{$('lawMessage').textContent='Copy this page address from your browser to share the selected section.';}});
 renderList();
}
function scrollToReference(){
 const text=$('lawText');
 text.querySelectorAll('.law-clause-target').forEach(node=>node.classList.remove('law-clause-target'));
 if(activeAnchor&&activeAnchor!==selected.id){
  let target=document.getElementById(activeAnchor);
  const index=target ? null : clauseMarkerIndex(selected,activeAnchor);
  if(index!==null){
   const labels=[...text.querySelectorAll('div[class^="law-number"]')].filter(node=>
    /^law-number[2-9]$/.test(node.className)&&/^\([א-ת\d]+\)$/.test(node.textContent.trim()));
   target=labels[index]?.nextElementSibling;
  }
  if(target&&text.contains(target)){
   target.classList.add('law-clause-target');
   target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({behavior:'instant',block:'center'});
   return;
  }
 }
 $('lawReaderTitle').focus({preventScroll:true});
 if(matchMedia('(max-width:800px)').matches)$('lawReader').scrollIntoView({behavior:'instant',block:'start'});
}
function select(id){const reference=legalReference(data,id);if(!reference)return;const changed=selected!==reference.entry;selected=reference.entry;activeAnchor=reference.anchor;if(changed)renderReader();history.replaceState(null,'','#ordinance/'+encodeURIComponent(activeAnchor));scrollToReference();}

function clear(){for(const id of ['lawSearch','lawPart','lawStatus','lawReview','lawImplementation'])$(id).value='';document.querySelectorAll('[data-reading-path]').forEach(b=>b.setAttribute('aria-pressed','false'));page=0;renderList();syncPathVisibility();}
function bind(){$('lawMorePaths').addEventListener('click',()=>{$('lawMorePaths').setAttribute('aria-expanded',String($('lawMorePaths').getAttribute('aria-expanded')!=='true'));syncPathVisibility();});for(const id of ['lawSearch','lawPart','lawStatus','lawReview','lawImplementation'])$(id).addEventListener(id==='lawSearch'?'input':'change',()=>{page=0;renderList();});$('lawClear').addEventListener('click',clear);$('lawPrev').addEventListener('click',()=>{page--;renderList();});$('lawNext').addEventListener('click',()=>{page++;renderList();});
 $('panel-ordinance').addEventListener('click',event=>{const button=event.target.closest('button');if(button?.dataset.implementation){clear();$('lawImplementation').value=button.dataset.implementation;renderList();$('lawResults').scrollIntoView({behavior:'instant',block:'start'});}if(button?.id==='lawExportImplementation')downloadImplementation(filterEvidence(filterOrdinance(data,{...filters(),evidenceText:evidenceSearch}),evidenceData,$('lawReview').value));if(button?.id==='lawBackToEvidence'){const card=$('lawReader').querySelector('.law-evidence-card');card.open=true;const remembered=lastEvidenceJump?.entryId===selected?.id?document.getElementById('law-evidence-check-'+lastEvidenceJump.index):null;const heading=remembered||card.querySelector('summary');if(remembered){remembered.closest('details').open=true;remembered.tabIndex=-1;}heading.focus({preventScroll:true});heading.scrollIntoView({behavior:'instant',block:'center'});}if(button?.dataset.evidenceDownload){const format=button.dataset.evidenceDownload;downloadEvidence(evidenceData,format,format==='open-followups'?{openFilters:readOpenFollowupFilters($('lawOpenFollowups'))}:{});}if(button?.id==='lawExportMatches')downloadEvidence(evidenceData,'csv',{entryIds:filterEvidence(filterOrdinance(data,{...filters(),evidenceText:evidenceSearch}),evidenceData,$('lawReview').value).map(e=>e.id)});if(button?.dataset.evidencePart){clear();$('lawPart').value=button.dataset.evidencePart;$('lawReview').value=button.dataset.evidenceState||'';renderList();const first=$('lawResults').querySelector('button');first?.focus({preventScroll:true});$('lawResults').scrollIntoView({behavior:'instant',block:'start'});}if(button?.dataset.evidenceFilter){clear();$('lawReview').value=button.dataset.evidenceFilter;renderList();$('lawReview').focus({preventScroll:true});$('lawResults').scrollIntoView({behavior:'instant',block:'start'});}if(button?.dataset.section)select(button.dataset.section);if(button?.hasAttribute('data-law-clear'))clear();if(button?.dataset.part){clear();$('lawPart').value=button.dataset.part;renderList();$('lawSearch').focus();}if(button?.dataset.readingPath){const was=button.getAttribute('aria-pressed')==='true';clear();button.setAttribute('aria-pressed',String(!was));syncPathVisibility();renderList();}
  const checkpoint=event.target.closest('a[data-evidence-check]');if(checkpoint&&selected)lastEvidenceJump={entryId:selected.id,index:Number(checkpoint.dataset.evidenceCheck)};const textStart=event.target.closest('a[data-law-text-start]');if(textStart&&selected?.id===textStart.dataset.lawTextStart){event.preventDefault();event.stopPropagation();activeAnchor=selected.id;history.replaceState(null,'','#ordinance/'+encodeURIComponent(selected.id));document.querySelectorAll('.law-clause-target').forEach(n=>n.classList.remove('law-clause-target'));$('lawText').tabIndex=-1;$('lawText').focus({preventScroll:true});$('lawText').scrollIntoView({behavior:'instant',block:'start'});}const link=event.target.closest('a[data-law-anchor]');if(link){event.preventDefault();event.stopPropagation();const resolved=resolveLegalAnchor(data,link.dataset.lawAnchor);if(resolved){select(link.dataset.lawAnchor);}else{$('lawMessage').textContent='That cross-reference is not a standalone entry in this snapshot. Check the raw source or the reference PDF.';}}
 });}
