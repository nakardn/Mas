import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
const base=new URL('../',import.meta.url),research=new URL('research/ordinance/',base);
const records=JSON.parse(await readFile(new URL('parts.json',research),'utf8'));
const revision=JSON.parse(await readFile(new URL('revision.json',research),'utf8'));
const wikitext=await readFile(new URL('ordinance.wikitext',research),'utf8');
const sourceSections=[...wikitext.matchAll(/^\{\{ח:סעיף\|([^|}\n]+)/gm)].map(m=>m[1]);
const clean=t=>t.replace(/[\u200e\u200f\u202a-\u202e]/g,'').replace(/\s+/g,' ').trim();
const allowed=new Set(['div','p','span','a','h2','h3','h4','s','wbr','table','thead','tbody','tr','th','td','sup','sub','br','b','strong','em','i','u','ol','ul','li']);
function sanitize(html){
 const $=load('<article>'+html+'</article>',null,false);$('script,style,iframe,object,embed,form,input,button,img,.printonly,.graytext').remove();
 $('*').each((_,node)=>{const e=$(node);if(!allowed.has(node.tagName)&&node.tagName!=='article'){e.replaceWith(e.contents());return;}
  for(const name of Object.keys(node.attribs??{})){if(!['class','id','href','title','colspan','rowspan','scope'].includes(name))e.removeAttr(name);}
  const classes=(e.attr('class')??'').split(/\s+/).filter(c=>c.startsWith('law-'));if(classes.length)e.attr('class',classes.join(' '));else e.removeAttr('class');
  if(node.tagName==='a'){const href=e.attr('href')??'';if(href.startsWith('#')){e.attr('href','#ordinance/'+encodeURIComponent(href.slice(1)));e.attr('data-law-anchor',href.slice(1));}
   else{let url;try{url=new URL(href,'https://he.wikisource.org')}catch{}if(url?.protocol==='https:'){e.attr('href',url.href);e.attr('target','_blank');e.attr('rel','noopener noreferrer');}else e.removeAttr('href');}}
 });return $('article').html();
}
const parts=[],entries=[],headings=[];
for(const record of records){
 const html=await readFile(new URL(record.file,research),'utf8');
 if(createHash('sha256').update(html).digest('hex')!==record.sha256)throw Error('Source hash changed: '+record.file);
 if(/template omitted|post-expand include size too large/.test(html))throw Error('Truncated source');
 const $=load(html);const law=$('.law').first();if(!law.length)throw Error('Missing law wrapper: '+record.file);
 const top=$('.mw-parser-output').first().children().toArray(),partId='part-'+String(record.order).padStart(2,'0');
 let context=[],active=null;
 const partHeading=top.find(n=>/^h[12]$/.test(n.tagName??''));
 const part={id:partId,order:record.order,anchor:$(partHeading).attr('id'),titleHe:clean($(partHeading).text()),kind:record.order>16?'schedule':'part',entryIds:[],sourceFile:record.file};parts.push(part);
 function flush(){if(!active)return;let desc=active.nodes.find(n=>$(n).hasClass('law-desc'));let title=desc?$(desc).clone():null;title?.find('.law-note,.law-float').remove();
  const body=active.nodes.filter(n=>n!==desc).map(n=>$.html(n)).join('\n');const sanitized=sanitize(body);const text=clean(load(sanitized).text());
  const statusDoc=load(sanitized);statusDoc('.law-sec-desc').remove();const statusText=clean(statusDoc.text());
  const legalStatus=/^\(?בוטל[הא]?\)?[.\s]*$/.test(statusText)?'repealed':/^\(?פקע\)?[.\s]*$/.test(statusText)?'expired':'text';
  const sourceTitleHe=clean(title?.text()??'');
  const item={id:active.id,number:active.number,titleHe:sourceTitleHe||'סעיף '+active.number,sourceTitleHe,partId,path:context.map(c=>c.titleHe),contextIds:context.map(c=>c.id),legalStatus,text,html:sanitized,sourceAnchor:active.id,anchors:[]};
  const doc=load(sanitized);item.anchors=[...new Set(doc('[id]').map((i,e)=>doc(e).attr('id')).get())];
  if(!text&&!part.titleHe.includes('בוטל'))throw Error('Empty section '+item.id);
  entries.push(item);part.entryIds.push(item.id);active=null;
 }
 if(part.kind==='schedule'){const legalEnd=top.findIndex(n=>$(n).hasClass('law-separator'));const bounded=legalEnd<0?top:top.slice(0,legalEnd);const body=bounded.filter(n=>n!==partHeading&&!$(n).hasClass('law')&&!$(n).is('.navbox,.graytext')).map(n=>$.html(n)).join('\n');const sanitized=sanitize(body),doc=load(sanitized);entries.push({id:part.anchor,number:'',titleHe:part.titleHe,partId,path:[],contextIds:[],legalStatus:/אינה חלה/.test(part.titleHe)?'historical':'text',text:clean(doc.text()),html:sanitized,sourceAnchor:part.anchor,anchors:[...new Set(doc('[id]').map((i,e)=>doc(e).attr('id')).get())]});part.entryIds.push(part.anchor);continue;}
 for(const node of top){const e=$(node),id=e.attr('id')??'';
  if(/^h[123]$/.test(node.tagName??'')&&(e.hasClass('law-part')||e.hasClass('law-section')||e.hasClass('law-subsection'))){flush();const level=Number(node.tagName[1]);if(level===1)context=[];else{context=context.filter(c=>c.level<level);const h={id,titleHe:clean(e.text()),level,partId};context.push(h);headings.push(h);}continue;}
  if(e.hasClass('law-number')&&id.startsWith('סעיף_')&&!id.includes('.')){flush();active={id,number:id.slice('סעיף_'.length),nodes:[]};continue;}
  if(active&&!e.hasClass('law-cleaner'))active.nodes.push(node);
 }flush();
}
const actual=entries.filter(e=>e.id.startsWith('סעיף_')).map(e=>e.number);
const missing=sourceSections.filter(n=>!actual.includes(n)),unexpected=actual.filter(n=>!sourceSections.includes(n));
if(missing.length||unexpected.length||new Set(entries.map(e=>e.id)).size!==entries.length)throw Error(JSON.stringify({missing,unexpected,duplicates:entries.length-new Set(entries.map(e=>e.id)).size}));
const body=JSON.stringify({meta:{titleHe:'פקודת מס הכנסה [נוסח חדש]',checked:'2026-11-06',sourceRevision:revision,sourceSections:sourceSections.length,sourceParts:16,sourceSchedules:4,officialSource:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf',gazetteAmendment292:'https://fs.knesset.gov.il/25/law/25_lsr_13456035.pdf',consolidation:'https://he.wikisource.org/wiki/פקודת_מס_הכנסה',snapshotSha256:createHash('sha256').update(wikitext).digest('hex'),note:'Hebrew text is an unofficial structured consolidation, cross-referenced to an official-hosted PDF. Text availability does not mean every provision has a calculator or a reviewed explanation. Source notes and historical/repealed material are retained.'},parts,headings,entries});
await mkdir(new URL('dist/legal/',base),{recursive:true});await writeFile(new URL('dist/legal/ordinance.json',base),body);
await writeFile(new URL('research/ordinance/inventory-audit.json',base),JSON.stringify({checked:'2026-11-06',canonicalSourceCount:sourceSections.length,canonicalImportedCount:actual.length,parts:parts.length,schedules:parts.filter(p=>p.kind==='schedule').length,missing,unexpected,entries:entries.map(({id,number,titleHe,partId,legalStatus})=>({id,number,titleHe,partId,legalStatus}))},null,2));
console.log(JSON.stringify({parts:parts.length,canonicalSections:actual.length,schedules:4,headings:headings.length,bytes:Buffer.byteLength(body),missing,unexpected},null,2));
