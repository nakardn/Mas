import {mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
await mkdir(new URL('research/ordinance/',root),{recursive:true});
await mkdir(new URL('dist/legal/',root),{recursive:true});
const title='פקודת מס הכנסה';
const api=new URL('https://he.wikisource.org/w/api.php');
for(const [k,v] of Object.entries({action:'parse',page:title,prop:'text|revid|sections',format:'json',formatversion:'2'}))api.searchParams.set(k,v);
const requests=[
 ['consolidation.json',api.href,'json'],
 ['income-tax-ordinance-btl.pdf','https://www.btl.gov.il/Laws1/00_0103_000000.pdf','pdf'],
 ['amendment-292.pdf','https://fs.knesset.gov.il/25/law/25_lsr_13456035.pdf','pdf']
];
const manifest=[];
for(const [file,url,kind] of requests){
 const response=await fetch(url);
 if(!response.ok)throw Error(`${file}: HTTP ${response.status}`);
 const bytes=Buffer.from(await response.arrayBuffer());
 if(kind==='pdf'&&bytes.subarray(0,5).toString()!=='%PDF-')throw Error('Not a PDF: '+file);
 if(kind==='json'){const parsed=JSON.parse(bytes.toString());if(!parsed.parse?.text||!parsed.parse?.revid)throw Error('Missing parsed law or revision');}
 const relative=kind==='pdf'?'dist/legal/'+file:'research/ordinance/'+file;
 await writeFile(new URL(relative,root),bytes);
 manifest.push({file:relative,url,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
}
await writeFile(new URL('research/ordinance/sources.json',root),JSON.stringify({checked:'2026-11-06',sources:manifest},null,2));
console.log(JSON.stringify(manifest.map(({file,bytes})=>({file,bytes})),null,2));
