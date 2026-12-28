import test from 'node:test';
import assert from 'node:assert/strict';
import {readdir,readFile} from 'node:fs/promises';
import {localReferences,resolveLocalReference,auditReferenceMap,auditOrdinanceEvidenceLinks,auditRetainedCopies} from '../scripts/audit-release.mjs';
const root=new URL('file:///example/dist/'),file=new URL('modules/workspace.mjs',root);

test('Document links and module-relative imports retain their different base paths',()=>{
 assert.equal(resolveLocalReference('./legal/evidence/law.pdf#page=5',{file,root,base:'document'}).href,'file:///example/dist/legal/evidence/law.pdf');
 assert.equal(resolveLocalReference('./model.mjs',{file,root,base:'module'}).href,'file:///example/dist/modules/model.mjs');
 assert.equal(resolveLocalReference('/legal/ordinance.json?v=2',{file,root,base:'document'}).href,'file:///example/dist/legal/ordinance.json');
 assert.throws(()=>resolveLocalReference('../../outside.pdf',{file,root,base:'document'}),/escapes/);
});
test('The scanner checks literal imports/assets/fetches but does not misclassify constructed references',()=>{
 const input=`import {x} from './model.mjs';
 const template='<a href="./legal/law.pdf#page=2">Law</a><img src="image.png"><a href="https://www.gov.il/">Official</a><a href="#salary">Salary</a>';
 const dynamic='<a href="'+escape(table.source)+'">Source</a>';
 const module=import('./reader.mjs');
 fetch('./legal/ordinance.json');
 fetch('./legal/localities-'+year+'.json');
 const other=\`<a href="\${dynamicSource}">Dynamic</a>\`;`;
 const r=localReferences(input);
 assert.deepEqual(new Set(r.found.map(x=>x.reference)),new Set(['./model.mjs','./legal/law.pdf#page=2','image.png','./reader.mjs','./legal/ordinance.json']));
 assert.equal(r.skipped.length,3);assert.ok(r.skipped.some(r=>r.kind==='constructed-fetch'));
});
test('CSS URLs resolve from the stylesheet and external/fragment resources are excluded',()=>{
 const refs=localReferences('a{background:url(../images/icon.svg)}b{mask:url(#clip)}c{background:url(https://example.com/image.png)}',{css:true});
 assert.equal(refs.found.length,1);assert.equal(refs.found[0].base,'module');assert.equal(refs.found[0].reference,'../images/icon.svg');
});
test('The inventory detects missing evidence filenames, including an accidental extra space',()=>{
 const index=new URL('index.html',root).href,pdf=new URL('legal/evidence/deposit-annual2025.pdf',root).href;
 const files=new Map([[index,Buffer.from('<a href="legal/evidence/deposit-annual 2025.pdf#page=51">Source</a>')],[pdf,Buffer.alloc(0)]]);
 const bad=auditReferenceMap(files,root);assert.equal(bad.missing.length,1);assert.equal(bad.missing[0].target,'legal/evidence/deposit-annual 2025.pdf');
 files.set(index,Buffer.from('<a href="legal/evidence/deposit-annual2025.pdf#page=51">Source</a>'));assert.equal(auditReferenceMap(files,root).missing.length,0);
});
test('Retained source checks detect a missing copy and a same-size replacement',()=>{
 const sources={
  first:{referenceCopy:'./legal/law.pdf',bytes:42,sha256:'original'},
  alias:{referenceCopy:'./legal/law.pdf#page=2',bytes:42,sha256:'original'},
  external:{url:'https://www.gov.il/'},
 };
 const assets=[{path:'legal/law.pdf',bytes:42,sha256:'original'}];
 assert.deepEqual(auditRetainedCopies(sources,assets,root),{checked:2,issues:[]});
 const changed=auditRetainedCopies(sources,[{...assets[0],sha256:'replacement'}],root);
 assert.deepEqual(changed.issues.map(issue=>issue.sourceId),['first','alias']);
 assert.equal(changed.issues[0].actual.sha256,'replacement');
 assert.equal(changed.issues[0].expected.sha256,'original');
 assert.match(auditRetainedCopies(sources,[],root).issues[0].error,/missing/);
});
test('Literal publication references and generated ordinance evidence links resolve in the publication tree',async()=>{
 const actualRoot=new URL('../dist/',import.meta.url),files=new Map();
 async function walk(folder){for(const f of await readdir(folder,{withFileTypes:true})){const url=new URL(encodeURIComponent(f.name)+(f.isDirectory()?'/':''),folder);if(f.isDirectory())await walk(url);else files.set(url.href,/\.(?:html|css|mjs)$/.test(f.name)?await readFile(url):Buffer.alloc(0));}}
 await walk(actualRoot);const result=auditReferenceMap(files,actualRoot);assert.deepEqual(result.missing,[]);assert.ok(result.checked.length>700);assert.ok(result.skipped.length>0,'Constructed runtime references remain explicitly outside this static check.');
 const readJson=async path=>JSON.parse(await readFile(new URL(path,actualRoot),'utf8'));
 const [ordinance,evidence]=await Promise.all(['legal/ordinance.json','legal/review-records.json'].map(readJson));
 const rendered=auditOrdinanceEvidenceLinks(ordinance,evidence,files,actualRoot);
 assert.deepEqual(rendered.missing,[]);
 assert.ok(rendered.assetLinks>4000);
 assert.ok(rendered.readerLinks>2500);
 const missingPdf=new URL('legal/evidence/gazette-amendment-285.pdf',actualRoot);
 assert.ok(files.delete(missingPdf.href));
 const incompleteOrdinance={...ordinance,entries:ordinance.entries.filter(e=>e.number!=='64א7א')};
 const broken=auditOrdinanceEvidenceLinks(incompleteOrdinance,evidence,files,actualRoot);
 assert.ok(broken.missing.some(link=>link.kind==='ordinance-evidence-asset'&&link.reference.includes('gazette-amendment-285.pdf#page=')));
 assert.ok(broken.missing.some(link=>link.kind==='ordinance-reader-route'&&decodeURIComponent(link.reference)==='#ordinance/סעיף_64א7א'));
});
