import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {load} from 'cheerio';
import {createLazyPanel} from '../dist/lazy-panels.mjs';
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};

test('A panel does not load until opened and reuses the loaded module without rebinding',async()=>{
 let loads=0,setups=0;const shown=[],loading=[];
 const panel=createLazyPanel({load:async()=>{loads++;return {version:1};},setup:()=>setups++,show:(m,anchor)=>shown.push([m.version,anchor]),isActive:()=>true,onLoading:v=>loading.push(v)});
 assert.equal(loads,0);assert.equal(await panel.open('first'),true);assert.equal(await panel.open('second'),true);
 assert.equal(loads,1);assert.equal(setups,1);assert.deepEqual(shown,[[1,'first'],[1,'second']]);assert.deepEqual(loading,[true,false,false]);
});
test('Concurrent opens share one download and setup; only the latest route is shown',async()=>{
 const module=deferred();let loads=0,setups=0;const shown=[];
 const panel=createLazyPanel({load:()=>{loads++;return module.promise;},setup:()=>setups++,show:(_,anchor)=>shown.push(anchor),isActive:()=>true});
 const first=panel.open('section-1'),last=panel.open('section-2');await Promise.resolve();assert.equal(loads,1);
 module.resolve({});assert.deepEqual(await Promise.all([first,last]),[false,true]);assert.equal(setups,1);assert.deepEqual(shown,['section-2']);
});
test('Leaving a view during a module download cannot display or focus the obsolete panel',async()=>{
 const module=deferred();let active=true,shown=0,errors=0;
 const panel=createLazyPanel({load:()=>module.promise,show:()=>shown++,isActive:()=>active,onError:()=>errors++});
 const pending=panel.open('old');active=false;module.resolve({});assert.equal(await pending,false);assert.equal(shown,0);assert.equal(errors,0);
 active=true;assert.equal(await panel.open('return'),true);assert.equal(shown,1);
});
test('Asynchronous reader work can reject an obsolete deep link after its data finishes loading',async()=>{
 const data=deferred(),entered=deferred();const rendered=[];
 const panel=createLazyPanel({load:async()=>({}),show:async(_,anchor,isCurrent)=>{entered.resolve();await data.promise;if(isCurrent())rendered.push(anchor);},isActive:()=>true});
 const first=panel.open('first');await entered.promise;const last=panel.open('latest');data.resolve();
 assert.deepEqual(await Promise.all([first,last]),[false,true]);assert.deepEqual(rendered,['latest']);
});
test('A failed download is retryable and does not create duplicate listeners',async()=>{
 let loads=0,setups=0,shows=0;const errors=[];
 const panel=createLazyPanel({load:async()=>{if(++loads===1)throw Error('offline');return {};},setup:()=>setups++,show:()=>shows++,isActive:()=>true,onError:e=>errors.push(e.message)});
 assert.equal(await panel.open(),false);assert.deepEqual(errors,['offline']);assert.equal(setups,0);
 assert.equal(await panel.open(),true);assert.equal(loads,2);assert.equal(setups,1);assert.equal(shows,1);
});
test('A failure after leaving the panel does not announce an obsolete error',async()=>{
 const module=deferred();let active=true,errors=0;
 const panel=createLazyPanel({load:()=>module.promise,show:()=>{},isActive:()=>active,onError:()=>errors++});
 const pending=panel.open();active=false;module.reject(Error('offline'));assert.equal(await pending,false);assert.equal(errors,0);
});
test('The salary entry graph excludes the ordinance and directory, while both lazy destinations remain published',async()=>{
 const root=fileURLToPath(new URL('../dist/',import.meta.url)),visited=new Set();
 async function visit(file){if(visited.has(file))return;visited.add(file);const text=await readFile(file,'utf8');for(const [,reference] of text.matchAll(/(?:\bfrom\s+|^\s*import\s+)['"](\.{1,2}\/[^'"\r\n]+)['"]/gm))await visit(path.resolve(path.dirname(file),reference));}
 await visit(path.join(root,'app.mjs'));
 for(const file of ['ordinance.mjs','ordinance-content.mjs','ordinance-explanations.mjs','tool-directory.mjs','tool-directory-workspace.mjs'])assert.equal(visited.has(path.join(root,file)),false,file+' should wait until requested');
 const app=await readFile(path.join(root,'app.mjs'),'utf8');for(const module of ['ordinance.mjs','tool-directory-workspace.mjs']){assert.ok(app.includes("import('./"+module+"')"));assert.ok((await stat(path.join(root,module))).isFile());}
 const html=load(await readFile(path.join(root,'index.html'),'utf8'));
 assert.equal(html('#toolContents #toolSearch').length,1);assert.equal(html('#toolContents #toolPagination').length,1);assert.equal(html('#toolLoading #toolRetry').length,1);assert.equal(html('#lawModuleError #lawModuleRetry').length,1);
});
