import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),dist=new URL('dist/',root),visited=new Map();
async function visit(url){
 if(visited.has(url.href))return;
 if(!url.href.startsWith(dist.href))throw Error('Startup import outside publish directory');
 const bytes=await readFile(url),text=bytes.toString('utf8');
 visited.set(url.href,{path:decodeURIComponent(url.href.slice(root.href.length)),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
 for(const [,reference] of text.matchAll(/(?:\bfrom\s+|^\s*import\s+)['"](\.{1,2}\/[^'"\r\n]+)['"]/gm))await visit(new URL(reference,url));
}
await visit(new URL('app.mjs',dist));
const modules=[...visited.values()],sourceBytes=modules.reduce((sum,m)=>sum+m.bytes,0);
const baseline={modules:256,sourceBytes:4356935,note:'Observed before deferring the ordinance reader and tool directory, using this static-import traversal. Not a browser measurement.'};
const report={checked:'2026-11-18',scope:'Static module-source graph rooted at dist/app.mjs. Dynamic imports are excluded until requested. This does not measure browser timings, compressed transfer bytes, cache behavior, generated DOM size or a performance score.',baseline,current:{modules:modules.length,sourceBytes},deferredSourceBytes:baseline.sourceBytes-sourceBytes,reductionPercent:(baseline.sourceBytes-sourceBytes)/baseline.sourceBytes*100,deferredEntrypoints:['dist/ordinance.mjs','dist/tool-directory-workspace.mjs'],modules:modules.sort((a,b)=>a.path.localeCompare(b.path))};
const folder=new URL('research/performance/',root);await mkdir(folder,{recursive:true});await writeFile(new URL('startup-2026-11-18.json',folder),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({modules:report.current.modules,sourceBytes,deferredSourceBytes:report.deferredSourceBytes,reductionPercent:Number(report.reductionPercent.toFixed(1)),browserTimingMeasured:false}));
