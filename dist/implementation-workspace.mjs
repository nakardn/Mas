import {downloadBlob} from './localized-download.mjs';
import {IMPLEMENTATION_LABELS,implementationFor,implementationInventory} from './implementation-inventory.mjs';
import {SECTION_GUIDES} from './ordinance-content.mjs';
import {EXPLANATIONS} from './ordinance-explanations.mjs';
import {csv} from './exports.mjs';
import {provisionToolLinks,PROVISION_TOOL_LABELS} from './provision-tool-links.mjs';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderProvisionToolLinks(guide){
 const links=provisionToolLinks(guide);
 if(!links.length)return '';
 return `<ul class="law-provision-tools" aria-label="Tools for this provision">${links.map(({label,route,kind})=>`<li><a href="#${route}">${escape(label)} <span aria-hidden="true">→</span></a><small data-tool-kind="${kind}">${PROVISION_TOOL_LABELS[kind]}</small></li>`).join('')}</ul>`;
}
export function renderImplementation(entry){
 const plan=implementationFor(entry,SECTION_GUIDES[entry.number||entry.id],EXPLANATIONS[entry.number||entry.id]);
 return `<details class="law-implementation" ${['calculation-needed','workflow-needed','applicability-review'].includes(plan.kind)?'open':''}><summary><span class="eyebrow">IMPLEMENTATION / SCOPE & REMAINING WORK</span><strong>${escape(plan.label)}</strong></summary><p>${escape(plan.next)}</p><small>This is a product implementation classification, not a decision about your legal eligibility or the provision’s current applicability. Comprehensive legal, effective-date and implementing-rule review remains pending.</small></details>`;
}
export function renderImplementationHub(entries){
 const rows=implementationInventory(entries,SECTION_GUIDES,EXPLANATIONS);
 const counts=rows.reduce((map,row)=>(map[row.kind]=(map[row.kind]??0)+1,map),{});
 const kinds=['limited','workflow','historical','calculation-needed','workflow-needed','instrument-review','applicability-review','reference'];
 const shown=kinds.filter(kind=>counts[kind]>0);
 const percent=new Intl.NumberFormat('en-IL',{style:'percent',maximumFractionDigits:1});
 const segments=shown.map(kind=>`<span data-implementation-segment="${kind}" style="--entries:${counts[kind]}"></span>`).join('');
 const cards=shown.map(kind=>
  `<button type="button" data-implementation="${kind}"><strong>${counts[kind]}</strong><span class="law-implementation-share">${percent.format(counts[kind]/rows.length)} of entries</span><span>${escape(IMPLEMENTATION_LABELS[kind])}</span></button>`).join('');
 return `<details class="explainer law-implementation-hub"><summary><strong>What you can do with each provision</strong><span>＋</span></summary>
 <div class="law-implementation-hub-body"><p>These percentages describe the ${rows.length} captured ordinance entries, including historical entries and schedules. Choose a category to see its provisions and their linked tools.</p>
 ${segments?`<div class="law-implementation-distribution" aria-hidden="true">${segments}</div>`:''}
 <div class="law-implementation-counts">${cards}</div>
 <p>Calculations cover selected rules, and preparation guides cover selected steps. Open the implementation note for the remaining work. Legal applicability, effective dates and implementing rules still need comprehensive review.</p>
 <p><a href="legal/implementation-plan.json" target="_blank" rel="noopener">Inspect all ${entries.length} implementation records ↗</a></p>
 </div></details>`;
}
export function implementationCSV(entries,baseUrl){
 const reference=hash=>baseUrl?new URL('./'+hash,baseUrl).href:hash;
 const rows=entries.map(entry=>({id:entry.id,number:entry.number,...implementationFor(entry,SECTION_GUIDES[entry.number||entry.id],EXPLANATIONS[entry.number||entry.id])}));
 return csv([['MAS implementation inventory','Product scope and remaining work; not legal verification or a completion certificate'],['Checked','2026-11-09'],['Scope','Full filtered set across all result pages; existing calculation/workflow labels remain limited.'],[],['Entry ID','Section or schedule','Captured Hebrew title','Current tool coverage','Implementation class','Remaining work / scope','Classification basis','Implementation complete','Legal applicability established','Comprehensive legal review','Comprehensive effective-date review','Comprehensive regulations review','Reference','Linked tools'],...rows.map((row,index)=>[row.id,row.number||row.id,entries[index].titleHe,SECTION_GUIDES[row.number||row.id]?.status??'text',row.label,row.next,row.classificationBasis,'No','No','Pending','Pending','Pending',reference('#ordinance/'+encodeURIComponent(row.id)),provisionToolLinks(SECTION_GUIDES[row.number||row.id]).map(({label,route,kind})=>PROVISION_TOOL_LABELS[kind]+' · '+label+' · '+reference('#'+route)).join(' | ')])]);
}
export function downloadImplementation(entries){
 const url=URL.createObjectURL(downloadBlob([implementationCSV(entries,document.baseURI)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='MAS-implementation-inventory.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
