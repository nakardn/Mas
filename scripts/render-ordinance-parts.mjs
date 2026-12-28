import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../research/ordinance/',import.meta.url);
const text=await readFile(new URL('ordinance.wikitext',root),'utf8');
const revision=JSON.parse(await readFile(new URL('revision.json',root),'utf8'));
if(revision.revid!==3080806)throw Error('New source revision: review cache provenance and expected inventory before rendering.');
const markers=[...text.matchAll(/^\{\{ח:קטע(?:1\|חלק|2\|תוספת)[^\n]+/gm)];
if(markers.length!==20)throw Error(`Expected 16 parts and 4 schedules; found ${markers.length}`);
await mkdir(new URL('rendered/',root),{recursive:true});
const records=[];
let prior=[];try{prior=JSON.parse(await readFile(new URL('parts.json',root),'utf8'));}catch{}
for(let start=0;start<markers.length;start+=1){
 const batch=await Promise.all(markers.slice(start,start+1).map(async(m,offset)=>{
  const i=start+offset,heading=m[0],anchor=heading.split('|')[1],end=markers[i+1]?.index??text.length;
  let body=text.slice(m.index,end);body=body.split('{{ח:חתימות}}')[0];
  const source='{{ח:התחלה}}\n'+body+'\n{{ח:סוף}}';
  const file=`rendered/part-${String(i+1).padStart(2,'0')}.html`;
  let cached;try{cached=await readFile(new URL(file,root),'utf8')}catch{}
  const sourceSha256=createHash('sha256').update(source).digest('hex');
  const previous=prior.find(r=>r.file===file);
  if(cached&&previous?.sourceSha256===sourceSha256&&previous.sha256===createHash('sha256').update(cached).digest('hex')&&!/template omitted/i.test(cached))return previous;
  let response;
  for(let attempt=0;attempt<4;attempt++){
   response=await fetch('https://he.wikisource.org/w/api.php',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({action:'parse',title:'פקודת מס הכנסה',text:source,contentmodel:'wikitext',prop:'text',format:'json',formatversion:'2'})});
   if(response.status!==429)break;
   const delay=Math.min(60000,Math.max(3000,Number(response.headers.get('retry-after')||30)*1000));console.log(`Rate limit at ${anchor}; respecting ${delay/1000}s retry delay.`);await new Promise(r=>setTimeout(r,delay));
  }
  if(!response.ok)throw Error(`${anchor}: HTTP ${response.status}`);
  const data=await response.json();if(!data.parse?.text)throw Error(JSON.stringify(data));
  if(/template omitted|post-expand include size too large/i.test(data.parse.text))throw Error('Truncated rendering: '+anchor);
  await writeFile(new URL(file,root),data.parse.text);
  await new Promise(r=>setTimeout(r,1500));
  return {order:i+1,anchor,heading,file,sha256:createHash('sha256').update(data.parse.text).digest('hex'),bytes:Buffer.byteLength(data.parse.text),sourceSha256:createHash('sha256').update(source).digest('hex')};
 }));records.push(...batch);console.log(batch.map(r=>`${r.order}: ${r.anchor} (${r.bytes} bytes)`).join('\n'));
}
await writeFile(new URL('parts.json',root),JSON.stringify(records,null,2));
