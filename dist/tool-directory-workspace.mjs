import {TOOLS,TOOL_TOPICS,TOOL_TYPES,filterTools,toolPage,sectionLabel,sectionRoute} from './tool-directory.mjs';
const $=id=>document.getElementById(id);
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let page=1;
let verification=null,verificationRequest=null,verificationUnavailable=false;
function verificationLabel(tool){
 if(!verification)return verificationUnavailable?'Verification summary unavailable. Open a provision to check its sources.':'';
 const related=tool.sections.map(section=>verification[section]).filter(Boolean);
 const differences=related.filter(record=>record.textStatus==='difference'||record.textStatus==='inconclusive').length;
 const unresolved=related.filter(({open,conflicting})=>open+conflicting>0).length;
 return [
  differences?`Source comparison flagged on ${differences} linked ${differences===1?'entry':'entries'}`:'',
  unresolved?`Open findings on ${unresolved} linked ${unresolved===1?'entry':'entries'}`:'',
 ].filter(Boolean).join(' · ');
}
function sectionVerificationLabel(section){
 const record=verification?.[section];
 if(!record)return '';
 const flags=[];
 if(record.textStatus==='difference')flags.push('Source difference');
 if(record.textStatus==='inconclusive')flags.push('Comparison unresolved');
 if(record.open)flags.push(`${record.open} open`);
 if(record.conflicting)flags.push(`${record.conflicting} conflicting`);
 return flags.join(' · ');
}
function setCardVerification(card,tool){
 const summary=card.querySelector('[data-tool-verification]');
 if(!summary)return;
 summary.textContent=verificationLabel(tool);
 summary.hidden=!summary.textContent;
 for(const label of card.querySelectorAll('[data-section-verification]')){
  label.textContent=sectionVerificationLabel(label.dataset.sectionVerification);
  label.hidden=!label.textContent;
 }
}
function loadVerification(){
 if(verification||verificationRequest)return;
 verificationRequest=fetch('./legal/verification-index.json').then(async response=>{
  if(!response.ok)throw new Error('Verification summary unavailable.');
  const data=await response.json();
  if(!data?.entries||typeof data.entries!=='object'||Array.isArray(data.entries))throw new Error('Invalid verification summary.');
  verification=data.entries;
  verificationUnavailable=false;
 }).catch(()=>{verificationUnavailable=true;}).finally(()=>{
  verificationRequest=null;
  updateVisibleVerification();
 });
}
const toolsByRoute=new Map(TOOLS.map(tool=>[tool.route,tool]));
function updateVisibleVerification(){
 for(const card of $('toolResults').querySelectorAll('[data-tool-route]')){
  setCardVerification(card,toolsByRoute.get(card.dataset.toolRoute));
 }
}
function card(tool){
 const laws=tool.sections.map(key=>`<span class="tool-law-reference"><a href="${sectionRoute(key)}"><bdi>${escape(sectionLabel(key))}</bdi><small data-section-verification="${escape(key)}" hidden></small></a></span>`).join('');
 return `<article class="tool-card" data-tool-route="${tool.route}"><div class="tool-card-top"><span class="tool-category">${escape(TOOL_TOPICS[tool.topic])}</span><span aria-hidden="true">↗</span></div><h3><a data-tool-open="${tool.route}" href="#${tool.route}">${escape(tool.title)}</a></h3><span class="tool-capability tool-${tool.type}">${escape(TOOL_TYPES[tool.type])}</span><p>${escape(tool.scope)}</p>${laws?`<p class="tool-verification" data-tool-verification hidden></p><details class="tool-law"><summary>Related ordinance entries · ${tool.sections.length}</summary><div>${laws}</div><small>Flags apply to linked provisions. The tool covers selected rules. Full legal review remains pending.</small></details>`:'<p class="tool-start-note">A starting point across several tax tasks.</p>'}<a class="tool-open" data-tool-open="${tool.route}" href="#${tool.route}">Open ${tool.type==='forms'?'finder':tool.type==='calculation'?'workspace':'preparation guide'} <span aria-hidden="true">→</span></a></article>`;
}
function render(){
 const topic=$('toolTopic').value,type=$('toolType').value,query=$('toolSearch').value;
 const result=toolPage(filterTools({query,topic,type}),page);page=result.page;
 $('toolResults').innerHTML=result.items.map(card).join('');
 updateVisibleVerification();
 $('toolCount').textContent=result.total?`${result.total} destination${result.total===1?'':'s'}${query||topic||type?(result.total===1?' matches your filters':' match your filters'):''} · ${TOOLS.length} in the directory`:'No matching destinations';
 $('toolEmpty').hidden=result.total>0;$('toolPagination').hidden=result.total===0;
 $('toolPage').textContent=`Page ${page} of ${result.pages}`;$('toolPrev').disabled=page===1;$('toolNext').disabled=page===result.pages;
 document.querySelectorAll('[data-tool-topic]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.toolTopic===topic)));
}
export function setToolsRoute(){
 const topic=location.hash.split('/')[1]??'';
 $('toolTopic').value=Object.hasOwn(TOOL_TOPICS,topic)?topic:'';page=1;render();
 loadVerification();
}
export function bindToolDirectory({beforeOpen=()=>{}}={}){
 $('toolTotal').textContent=TOOLS.length;
 $('toolTopic').innerHTML='<option value="">Every situation</option>'+Object.entries(TOOL_TOPICS).map(([key,label])=>`<option value="${key}">${label}</option>`).join('');
 $('toolType').innerHTML='<option value="">Every kind of help</option>'+Object.entries(TOOL_TYPES).map(([key,label])=>`<option value="${key}">${label}</option>`).join('');
 $('toolTopics').innerHTML=`<button type="button" data-tool-topic="" aria-pressed="true">All situations</button>`+Object.entries(TOOL_TOPICS).map(([key,label])=>`<button type="button" data-tool-topic="${key}" aria-pressed="false">${label}</button>`).join('');
 for(const id of ['toolSearch','toolTopic','toolType'])$(id).addEventListener(id==='toolSearch'?'input':'change',()=>{page=1;render();});
 $('toolTopics').addEventListener('click',event=>{const button=event.target.closest('[data-tool-topic]');if(button){$('toolTopic').value=button.dataset.toolTopic;page=1;render();}});
 const clear=()=>{for(const id of ['toolSearch','toolTopic','toolType'])$(id).value='';page=1;render();$('toolSearch').focus();};
 $('toolClear').addEventListener('click',clear);$('toolEmptyClear').addEventListener('click',clear);
 for(const [id,delta] of [['toolPrev',-1],['toolNext',1]])$(id).addEventListener('click',()=>{page+=delta;render();$('toolResultHeading').focus({preventScroll:true});$('toolResultHeading').scrollIntoView({block:'start',behavior:'instant'});});
 $('toolResults').addEventListener('click',event=>{const link=event.target.closest('[data-tool-open]');if(link)beforeOpen(link.dataset.toolOpen);});
 render();
}
