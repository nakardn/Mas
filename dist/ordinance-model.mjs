import {implementationFor} from './implementation-inventory.mjs';
import {PART_GUIDES,SECTION_GUIDES,READING_PATHS} from './ordinance-content.mjs';
import {EXPLANATIONS} from './ordinance-explanations.mjs';
export const COVERAGE_LABELS={text:'Hebrew text available',explained:'Reading note',partial:'Limited calculator',guidance:'Workflow guidance'};
const hebrewLetters='אבגדהוזחטיכלמנסעפצקרשת';
const hebrewReference=value=>value.replace(/[a-v]/g,c=>hebrewLetters[c.charCodeAt(0)-97]);
export function normalizeLegal(value){
 return String(value).normalize('NFKC')
  .replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'')
  .replace(/[״׳"'‘’“”]/g,'').replace(/[_־‐‑‒–—\s-]+/g,' ').trim().toLocaleLowerCase();
}
export function sectionQuery(value){
 const clean=normalizeLegal(value).replace(/^(?:(?:section|s\.|סעיף)\s*|§\s*)/,'');
 const match=clean.match(/^(\d+)([a-vא-ת\d]*)((?:\s*\(\s*[a-vא-ת\d]+\s*\))*)$/) ??
  clean.match(/^(\d+)([a-vא-ת\d]*)(\s*\.\s*[a-vא-ת\d]+)$/);
 if(!match)return null;
 const sub=(match[3].match(/[a-vא-ת\d]+/g)??[]).map(hebrewReference).join('.');
 return {number:match[1]+hebrewReference(match[2]),sub};
}
export function searchResultAnchor(entry, query){
 const reference=sectionQuery(query);
 if(reference?.number!==entry.number||!reference.sub)return entry.id;
 const labels=reference.sub.split('.');
 while(labels.length){
  const clause=entry.id+'.'+labels.join('.');
  if(hasClauseAnchor(entry,clause))return clause;
  labels.pop();
 }
 return entry.id;
}
const markerIndexes=new WeakMap();
export function clauseMarkerIndex(entry, anchor){
 const prefix=entry.id+'.';
 if(!anchor.startsWith(prefix))return null;
 if(!markerIndexes.has(entry)){
  const indexes=new Map(), labels=[];
  const markers=entry.html.matchAll(/<div class="law-main">|<div class="law-number([2-9])">\s*\(([א-ת\d]+)\)\s*<\/div>/g);
  let index=-1;
  for(const match of markers){
   if(!match[1]){labels.length=0;continue;}
   index++;
   const depth=Number(match[1])-2;
   labels.length=Math.min(labels.length,depth);
   if(depth!==labels.length)continue;
   labels.push(match[2]);
   const path=prefix+labels.join('.');
   indexes.set(path,indexes.has(path) ? null : index);
  }
  markerIndexes.set(entry,indexes);
 }
 return markerIndexes.get(entry).get(anchor)??null;
}
export function hasClauseAnchor(entry, anchor){
 return entry.anchors.includes(anchor)||clauseMarkerIndex(entry,anchor)!==null;
}
export function coverage(entry){return SECTION_GUIDES[entry.number||entry.id]?.status??'text';}
export function filterOrdinance(data,{query='',part='',status='',path='',implementation='',evidenceText={}}={}){
 const normalized=normalizeLegal(query),number=sectionQuery(query),trail=READING_PATHS.find(p=>p.id===path);
 return data.entries.filter(e=>{
  if(part&&e.partId!==part)return false;
  if(implementation&&implementationFor(e,SECTION_GUIDES[e.number||e.id],EXPLANATIONS[e.number||e.id]).kind!==implementation)return false;
  if(trail&&!trail.sections.includes(e.number||e.id))return false;
  if(status==='historical'&&!['repealed','expired','historical'].includes(e.legalStatus))return false;
  if(status==='notes'&&!SECTION_GUIDES[e.number||e.id])return false;
  if(status==='explanations'&&!EXPLANATIONS[e.number||e.id])return false;
  if(status==='tools'&&!['partial','guidance'].includes(coverage(e)))return false;
  if(!normalized)return true;
  if(number)return e.number===number.number;
  const g=PART_GUIDES[e.partId],s=SECTION_GUIDES[e.number||e.id],ex=EXPLANATIONS[e.number||e.id];
  return normalizeLegal([e.number,e.titleHe,e.text,...e.path,g?.title,g?.keywords,s?.summary,ex?JSON.stringify(ex):'',JSON.stringify(implementationFor(e,s,ex)),evidenceText[e.id]||''].join(' ')).includes(normalized);
 });
}
export function normalizeLegalAnchor(anchor){try{return decodeURIComponent(String(anchor)).replaceAll(' ','_');}catch{return String(anchor).replaceAll(' ','_');}}
export function resolveLegalAnchor(data,anchor){const normalized=normalizeLegalAnchor(anchor);return data.entries.find(e=>e.id===normalized||hasClauseAnchor(e,normalized))??data.entries.find(e=>e.contextIds.includes(normalized))??data.entries.find(e=>data.parts.find(p=>p.id===e.partId)?.anchor===normalized)??null;}
export function legalReference(data,anchor){const item=resolveLegalAnchor(data,anchor);if(!item)return null;const normalized=normalizeLegalAnchor(anchor);return {entry:item,anchor:item.id===normalized||hasClauseAnchor(item,normalized)?normalized:item.id};}
export function legalStats(data){return {sections:data.entries.filter(e=>e.number).length,schedules:data.parts.filter(p=>p.kind==='schedule').length,parts:data.parts.filter(p=>p.kind==='part').length,notes:data.entries.filter(e=>SECTION_GUIDES[e.number||e.id]).length,limitedTools:data.entries.filter(e=>coverage(e)==='partial').length};}
