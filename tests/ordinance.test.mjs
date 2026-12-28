import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
import {PART_GUIDES,SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {filterOrdinance,resolveLegalAnchor,legalReference,sectionQuery,legalStats,coverage,searchResultAnchor} from '../dist/ordinance-model.mjs';
const data=JSON.parse(await readFile(new URL('../dist/legal/ordinance.json',import.meta.url),'utf8'));
const source=await readFile(new URL('../research/ordinance/ordinance.wikitext',import.meta.url),'utf8');
const originals=[...source.matchAll(/^\{\{ח:סעיף\|([^|}\n]+)/gm)].map(m=>m[1]);
test('Every canonical section in the captured raw legal source is imported exactly once',()=>{assert.equal(originals.length,577);assert.deepEqual(data.entries.filter(e=>e.number).map(e=>e.number),originals);assert.equal(new Set(data.entries.map(e=>e.id)).size,581);});
test('All inserted parts, repealed part and four schedules are retained',()=>{assert.equal(data.parts.length,20);assert.equal(data.parts.filter(p=>p.kind==='part').length,16);assert.equal(data.parts.filter(p=>p.kind==='schedule').length,4);assert.ok(data.parts.some(p=>p.titleHe.includes('ה׳3')&&p.titleHe.includes('בוטל')));for(const part of data.parts){assert.ok(part.entryIds.length>0);assert.ok(PART_GUIDES[part.id]);for(const id of part.entryIds)assert.equal(data.entries.find(e=>e.id===id).partId,part.id);}});
test('Late provisions lost by the public rendering limit retain active text and repeal markers',()=>{for(const number of ['235א','235ב','235ג','235ד','236','236ב1','244א','245','246','247']){const e=data.entries.find(e=>(e.number||e.id)===number);assert.ok(e,number);if(e.legalStatus==='repealed')assert.equal(e.text,'(בוטל).');else assert.ok(e.text.length>30,number);assert.ok(!e.text.includes('תבנית:ח:'),number);assert.ok(e.titleHe.length>0,number);}});
test('Schedules include trusts, treaty territory and all twelve historical second-schedule items',()=>{assert.match(data.entries.find(e=>e.id==='תוספת_1א').text,/FOUNDATION/);assert.match(data.entries.find(e=>e.id==='תוספת_1א1').text,/טיוואן/);const last=data.entries.find(e=>e.id==='תוספת_2');assert.match(last.text,/1947/);assert.match(last.text,/תחולה/);assert.equal(data.entries.find(e=>e.id==='תוספת_1').legalStatus,'historical');});
test('No server-side template truncation markers or unexpanded legal templates enter the reader',()=>{for(const e of data.entries){assert.ok(!/template omitted|תבנית:ח:|\{\{ח:/.test(e.html),e.id);assert.ok(e.text.length>0,e.id);}});
test('Legal HTML retains tables but removes executable content, inline styles and unsafe URLs',()=>{let tables=0;for(const e of data.entries){const $=load(e.html);assert.equal($('script,style,iframe,object,embed,img,input,form').length,0,e.id);tables+=$('table').length;$('*').each((_,n)=>{for(const a of Object.keys(n.attribs??{}))assert.ok(!/^on/i.test(a)&&a!=='style'&&a!=='src',`${e.id}: ${a}`);if(n.tagName==='a'){const h=$(n).attr('href');assert.ok(!h||h.startsWith('https://')||h.startsWith('#ordinance/'),`${e.id}: ${h}`);}});}assert.equal(tables,10);});
test('Exact section searches do not accidentally match unrelated section numbers',()=>{assert.deepEqual(filterOrdinance(data,{query:'46'}).map(e=>e.number),['46']);assert.deepEqual(filterOrdinance(data,{query:'121B'}).map(e=>e.number),['121ב']);assert.deepEqual(filterOrdinance(data,{query:'סעיף 235א'}).map(e=>e.number),['235א']);assert.deepEqual(sectionQuery('9(5)'),{number:'9',sub:'5'});});
test('Pasted Hebrew and subsection references match the captured text and anchors',()=>{
 for(const q of ['בצבא-הגנה','בצבא־הגנה','בצבא הגנה','בְּצָבָא־הַגָּנָה']){
  assert.ok(filterOrdinance(data,{query:q}).some(entry=>entry.number==='11'),q);
 }
 assert.deepEqual(filterOrdinance(data,{query:'§ 121B'}).map(entry=>entry.number),['121ב']);
 for(const q of ['§ 9(5)','סעיף 9 ( 5 )','9.5']){
  const [entry]=filterOrdinance(data,{query:q});
  assert.equal(searchResultAnchor(entry,q),'סעיף_9.5');
 }
 const donation=data.entries.find(entry=>entry.number==='46');
 assert.equal(searchResultAnchor(donation,'46(א)'),'סעיף_46.א');
 assert.equal(searchResultAnchor(donation,'46(ט)'),'סעיף_46');
 const locality=data.entries.find(entry=>entry.number==='11');
 assert.deepEqual(legalReference(data,encodeURIComponent('סעיף_11.ב')),{entry:locality,anchor:'סעיף_11.ב'});
 for(const q of ['§11(b)(4)', 'סעיף 11(ב)(4)']){
  assert.deepEqual(filterOrdinance(data,{query:q}).map(entry=>entry.number),['11']);
  assert.equal(searchResultAnchor(locality,q),'סעיף_11.ב.4');
 }
 assert.equal(searchResultAnchor(locality,'11(ב)(4)(טט)'),'סעיף_11.ב.4');
 assert.equal(searchResultAnchor(locality,'11(ב)(3א)(א1)'),'סעיף_11.ב.3א.א1');
 const ambiguous={...locality,html:locality.html+locality.html};
 assert.equal(searchResultAnchor(ambiguous,'11(ב)'),'סעיף_11');
});
test('Hebrew text and English topic searches, part filters and reading paths work',()=>{assert.ok(filterOrdinance(data,{query:'תרומה'}).some(e=>e.number==='46'));assert.ok(filterOrdinance(data,{query:'employee shares'}).some(e=>e.number==='102'));assert.ok(filterOrdinance(data,{part:'part-05'}).every(e=>e.partId==='part-05'));const list=filterOrdinance(data,{path:'employee'});assert.ok(list.some(e=>e.number==='45א'));assert.ok(!list.some(e=>e.number==='126'));});
test('Each curated reading path references real legal provisions',()=>{for(const path of READING_PATHS)for(const n of path.sections)assert.ok(data.entries.some(e=>(e.number||e.id)===n),`${path.id}: ${n}`);});
test('Each reading note maps to a real section and never implies complete calculation coverage',()=>{for(const [n,note] of Object.entries(SECTION_GUIDES)){assert.ok(data.entries.some(e=>(e.number||e.id)===n),n);assert.ok(['text','explained','partial','guidance'].includes(note.status));}assert.equal(coverage(data.entries.find(e=>e.number==='121')),'partial');assert.equal(coverage(data.entries.find(e=>e.number==='47')),'partial');});
test('Internal cross-references resolve complete sections, subsections, parts and late provisions',()=>{assert.equal(resolveLegalAnchor(data,'סעיף_46').number,'46');assert.equal(resolveLegalAnchor(data,'סעיף_9.5').number,'9');assert.equal(resolveLegalAnchor(data,encodeURIComponent('סעיף_235א')).number,'235א');assert.equal(resolveLegalAnchor(data,'חלק_ה1').number,'102');assert.equal(resolveLegalAnchor(data,'not-a-section'),null);});
test('Inventory provenance is tied to the exact raw-source snapshot',()=>{assert.equal(data.meta.sourceRevision.revid,3080806);assert.equal(data.meta.sourceRevision.timestamp,'2026-09-06T21:30:18Z');assert.equal(createHash('sha256').update(source).digest('hex'),data.meta.snapshotSha256);assert.equal(legalStats(data).sections,577);});
test('Unmodified official reference and gazette amendment match the recorded downloads',async()=>{const manifest=JSON.parse(await readFile(new URL('../research/ordinance/sources.json',import.meta.url),'utf8'));for(const s of manifest.sources.filter(s=>s.file.endsWith('.pdf'))){const bytes=await readFile(new URL('../'+s.file,import.meta.url));assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert.equal(bytes.length,s.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),s.sha256);}});
