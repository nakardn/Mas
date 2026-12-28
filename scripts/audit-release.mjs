import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {load} from 'cheerio';
import {parseFollowupRoute} from '../dist/legal-evidence-model.mjs';
import {renderEvidenceHub,renderProvisionEvidence} from '../dist/ordinance-evidence.mjs';
import {resolveLegalAnchor} from '../dist/ordinance-model.mjs';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

export function localReferences(text,{css=false}={}){
 const found=[],skipped=[];
 function add(reference,base,kind){
  if(!reference||/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\?)/i.test(reference))return;
  if(reference.includes('${')||/['"]\s*\+|\+\s*['"]/.test(reference)||reference.includes('\\')){skipped.push({reference,kind,reason:'Constructed reference; requires runtime verification'});return;}
  found.push({reference,base,kind});
 }
 for(const m of text.matchAll(/(?:href|src)\s*=\s*(["'])(.*?)\1/g))add(m[2],'document','asset');
 if(css)for(const m of text.matchAll(/url\(\s*(["']?)([^)'"\s]+)\1\s*\)/g))add(m[2],'module','css-url');
 for(const m of text.matchAll(/(?:\bfrom\s+|^\s*import\s+|\bimport\(\s*)['"](\.{1,2}\/[^'"\r\n]+)['"]/gm))add(m[1],'module','module-import');
 for(const m of text.matchAll(/\bfetch\(\s*['"](\.{0,2}\/[^'"\r\n]+)['"]\s*(\+)?/g)){
  if(m[2])skipped.push({reference:m[1],kind:'constructed-fetch',reason:'Constructed reference; requires runtime verification'});
  else add(m[1],'document','literal-fetch');
 }
 return {found,skipped};
}
export function resolveLocalReference(reference,{file,root,base}){
 const target=reference.startsWith('/')?new URL(reference.slice(1),root):new URL(reference,base==='module'?file:new URL('index.html',root));
 target.hash='';target.search='';
 if(!target.href.startsWith(root.href))throw Error('Reference escapes the publish directory');
 return target;
}
export function auditReferenceMap(files,root){
 const checked=[],missing=[],skipped=[];
 for(const [href,bytes] of files){
  if(!/\.(?:html|mjs|css)$/.test(href))continue;
  const file=new URL(href),relative=decodeURIComponent(href.slice(root.href.length)),refs=localReferences(bytes.toString('utf8'),{css:href.endsWith('.css')});
  skipped.push(...refs.skipped.map(r=>({file:relative,...r})));
  for(const r of refs.found){
   try{
    const target=resolveLocalReference(r.reference,{file,root,base:r.base});
    const row={file:relative,reference:r.reference,kind:r.kind,target:decodeURIComponent(target.href.slice(root.href.length))};
    checked.push(row);if(!files.has(target.href))missing.push(row);
   }catch(error){missing.push({file:relative,reference:r.reference,kind:r.kind,error:error.message});}
  }
 }
 return {checked,missing,skipped};
}

export function auditRetainedCopies(sources,assets,root){
 const byPath=new Map(assets.map(asset=>[asset.path,asset]));
 const file=new URL('index.html',root);
 const issues=[];
 let checked=0;
 for(const [sourceId,source] of Object.entries(sources)){
  const reference=source.referenceCopy;
  if(!reference)continue;
  checked++;
  const context={sourceId,reference,kind:'ordinance-retained-copy'};
  try{
   const url=resolveLocalReference(reference,{file,root,base:'document'});
   const target=decodeURIComponent(url.href.slice(root.href.length));
   const asset=byPath.get(target);
   if(!asset)issues.push({...context,target,error:'The retained copy is missing.'});
   else if(asset.bytes!==source.bytes||asset.sha256!==source.sha256){
    issues.push({...context,target,error:'The retained copy differs from the reviewed source fingerprint.',
     expected:{bytes:source.bytes,sha256:source.sha256},actual:{bytes:asset.bytes,sha256:asset.sha256}});
   }
  }catch(error){issues.push({...context,error:error.message});}
 }
 return {checked,issues};
}

export function auditOrdinanceEvidenceLinks(ordinance,bundle,files,root){
 const results={assetLinks:0,readerLinks:0,missing:[]};
 const index=new URL('index.html',root);
 const records=new Map(bundle.entries.map(entry=>[entry.id,entry]));
 const routeValidity=new Map();

 function verifyReaderRoute(reference){
  if(!routeValidity.has(reference)){
   const {section,question}=parseFollowupRoute(reference.slice('#ordinance/'.length));
   const entry=resolveLegalAnchor(ordinance,section);
   routeValidity.set(reference,Boolean(entry&&(question===null||records.get(entry.id)?.followups?.some(f=>f.question===question))));
  }
  return routeValidity.get(reference);
 }

 function checkLinks(html,entry){
  const $=load(html,null,false);
  for(const link of $('a[href]')){
   const reference=$(link).attr('href');
   if(reference.startsWith('#ordinance/')){
    results.readerLinks++;
    if(!verifyReaderRoute(reference))results.missing.push({entry,reference,kind:'ordinance-reader-route'});
   }else if(reference&&!/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\?)/i.test(reference)){
    results.assetLinks++;
    try{
     const target=resolveLocalReference(reference,{file:index,root,base:'document'});
     if(!files.has(target.href))results.missing.push({entry,reference,kind:'ordinance-evidence-asset'});
    }catch(error){
     results.missing.push({entry,reference,kind:'ordinance-evidence-asset',error:error.message});
    }
   }
  }
 }

 checkLinks(renderEvidenceHub(bundle),'Evidence hub');
 for(const entry of ordinance.entries)checkLinks(renderProvisionEvidence(entry,bundle),entry.id);
 return results;
}

async function main(){
 const repository=new URL('../',import.meta.url),root=new URL('dist/',repository),files=new Map();
 async function walk(folder){for(const f of await readdir(folder,{withFileTypes:true})){const url=new URL(encodeURIComponent(f.name)+(f.isDirectory()?'/':''),folder);if(f.isDirectory())await walk(url);else files.set(url.href,await readFile(url));}}
 await walk(root);
 const refs=auditReferenceMap(files,root),assets=[...files].map(([href,bytes])=>({path:decodeURIComponent(href.slice(root.href.length)),bytes:bytes.length,sha256:hash(bytes)})).sort((a,b)=>a.path.localeCompare(b.path));
 const plan=JSON.parse(files.get(new URL('legal/implementation-plan.json',root).href)),law=JSON.parse(files.get(new URL('legal/review-records.json',root).href));
 const ordinance=JSON.parse(files.get(new URL('legal/ordinance.json',root).href));
 const evidenceLinks=auditOrdinanceEvidenceLinks(ordinance,law,files,root);
 const retainedCopies=auditRetainedCopies(law.sources,assets,root);
 const missing=[...refs.missing,...evidenceLinks.missing];
 const git=(...args)=>execFileSync('git',args,{cwd:fileURLToPath(repository),encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 const changed=git('diff','--name-only','HEAD','--','dist').split(/\r?\n/).filter(Boolean),untracked=git('ls-files','--others','--exclude-standard','--','dist').split(/\r?\n/).filter(Boolean);
 const checked=process.argv[2]??new Date().toISOString().slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(checked))throw Error('Use an ISO date for the audit.');
 const findings=law.entries.flatMap(e=>e.followups??[]);
 const report={checked,scope:'Local publication-file inventory, literal reference check, and link target check on the generated ordinance evidence markup. External URLs, PDF page contents, browser interaction and deployment are outside this audit.',source:{uncommittedPublishFiles:changed,untrackedPublishFiles:untracked},totals:{files:assets.length,bytes:assets.reduce((sum,f)=>sum+f.bytes,0),checkedReferences:refs.checked.length,renderedEvidenceAssetLinks:evidenceLinks.assetLinks,renderedEvidenceReaderLinks:evidenceLinks.readerLinks,missingReferences:missing.length,constructedReferencesRequiringRuntimeReview:refs.skipped.length},coverage:{entries:law.entries.length,implementationCounts:plan.counts,fullyComplete:plan.entries.filter(e=>e.complete).length,selectedFollowups:findings.length,supportedFollowups:findings.filter(f=>f.result==='supported').length,openFollowups:findings.filter(f=>f.result==='not-established').length,conflictingFollowups:findings.filter(f=>f.result==='conflicting').length},missing,constructedReferences:refs.skipped,assetInventorySha256:hash(JSON.stringify(assets)),assets};
 const output=new URL('research/release/',repository);await mkdir(output,{recursive:true});
 report.scope+=' It also matches retained legal copies against the reviewed source sizes and SHA-256 fingerprints.';
 report.totals.retainedCopiesChecked=retainedCopies.checked;
 report.totals.retainedCopyIssues=retainedCopies.issues.length;
 report.retainedCopyIssues=retainedCopies.issues;
 await writeFile(new URL('local-publication-audit-'+checked+'.json',output),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({...report.totals,inventorySha256:report.assetInventorySha256}));
 if(missing.length||retainedCopies.issues.length)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
