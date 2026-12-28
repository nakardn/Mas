import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {implementationFor,implementationInventory,READING_IMPLEMENTATION} from '../dist/implementation-inventory.mjs';
import {implementationCSV,renderImplementation,renderImplementationHub,renderProvisionToolLinks} from '../dist/implementation-workspace.mjs';
import {load} from 'cheerio';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {filterOrdinance,coverage} from '../dist/ordinance-model.mjs';
const law=JSON.parse(await readFile(new URL('../dist/legal/ordinance.json',import.meta.url),'utf8'));
const rows=implementationInventory(law.entries,SECTION_GUIDES,EXPLANATIONS),entry=number=>law.entries.find(e=>e.number===number);
test('all 581 entries have an explicit implementation class without being declared complete',()=>{
 assert.equal(rows.length,581);assert.equal(new Set(rows.map(r=>r.id)).size,581);assert.equal(Object.keys(READING_IMPLEMENTATION).length,5);
 assert.deepEqual(rows.reduce((map,row)=>(map[row.kind]=(map[row.kind]??0)+1,map),{}),{limited:255,historical:68,workflow:258});
 for(const row of rows){assert.ok(row.next.length>40);assert.equal(row.complete,false);assert.equal(row.legalApplicabilityEstablished,false);}
});
test('reading-only definitions do not conceal missing substantive calculations',()=>{
 const kind=n=>implementationFor(entry(n),SECTION_GUIDES[n],EXPLANATIONS[n]).kind;
 assert.equal(kind('1'),'workflow');assert.equal(kind('27א'),'limited');
 assert.equal(kind('64א1'),'workflow');assert.equal(kind('48א'),'limited');assert.equal(kind('134ב'),'workflow');
 assert.equal(kind('92'),'limited');assert.equal(kind('170'),'limited');assert.equal(kind('172'),'limited');assert.equal(kind('171'),'limited');assert.equal(kind('238'),'limited');
 assert.equal(kind('213'),'limited');assert.equal(kind('100'),'limited');
 assert.equal(kind('32א'),'limited');
 assert.equal(kind('32'),'limited');
});
test('historical classification preserves annotated and time-bound context without rewriting source status',()=>{
 for(const n of ['127','124א','126א','129ד','41א']){assert.equal(entry(n).legalStatus,'text');assert.equal(implementationFor(entry(n),SECTION_GUIDES[n],EXPLANATIONS[n]).kind,'historical');}
 assert.equal(filterOrdinance(law,{implementation:'historical'}).length,68);
 assert.equal(coverage(entry('127')),'explained');assert.equal(entry('127').legalStatus,'text');
});
test('implementation filters intersect correctly with sections, parts and existing tool/evidence search inputs',()=>{
 const matches=filterOrdinance(law,{implementation:'calculation-needed'});assert.equal(matches.length,0);assert.equal(matches.filter(e=>coverage(e)==='partial').length,0);
 assert.deepEqual(filterOrdinance(law,{implementation:'calculation-needed',query:'27א'}).map(e=>e.number),[]);
 assert.equal(filterOrdinance(law,{implementation:'reference',query:'21'}).length,0);
 assert.deepEqual(filterOrdinance(law,{implementation:'calculation-needed',part:'part-03'}).map(e=>e.number),[]);
 assert.equal(filterOrdinance(law,{implementation:'limited',status:'tools'}).length,255);
 assert.ok(filterOrdinance(law,{implementation:'limited',status:'tools'}).some(e=>e.number==='174א'));
});
test('future tool additions and missing/unknown entries fail visibly instead of silently keeping a stale classification',()=>{
 assert.throws(()=>implementationFor(entry('127'),{status:'partial'},EXPLANATIONS['127']),/conflicts/);
 assert.throws(()=>implementationFor({id:'סעיף_999',number:'999',legalStatus:'text'},{status:'explained'},{}),/Unclassified/);
 assert.throws(()=>implementationInventory(law.entries.filter(e=>e.number!=='127'),SECTION_GUIDES,EXPLANATIONS),/Unknown classified/);
});
test('implementation export covers the entire filtered set and retains scope and review limits',()=>{
 const matches=filterOrdinance(law,{implementation:'historical'}),text=implementationCSV(matches);assert.equal(matches.length,68);
 for(const e of matches)assert.ok(text.includes(e.id));assert.ok(text.includes('not legal verification'));assert.ok(text.includes('Pending'));
 assert.ok(renderImplementation(entry('27א')).includes('Limited calculation present'));assert.ok(renderImplementation(entry('120א')).includes('Preparation workflow present'));
 const hub=load(renderImplementationHub(law.entries));
 for(const kind of ['limited','workflow','historical'])assert.equal(Number(hub(`[data-implementation="${kind}"] strong`).text()),rows.filter(row=>row.kind===kind).length);
 for(const [kind,share] of [['limited','43.9%'],['workflow','44.4%'],['historical','11.7%']]){
  assert.equal(hub(`[data-implementation="${kind}"] .law-implementation-share`).text(),`${share} of entries`);
  assert.equal(hub(`[data-implementation-segment="${kind}"]`).length,1);
 }
 assert.equal(hub('[data-implementation="calculation-needed"]').length,0);
 assert.match(hub.text(),/still need comprehensive review/);
});
test('A provision with mixed tools labels each destination and exports links that work outside the site',()=>{
 const $=load(renderProvisionToolLinks(SECTION_GUIDES['11']));
 assert.equal($('a[href="#year-end/work-relief/locality"]').siblings('small').text(),'Limited calculation');
 assert.equal($('a[href="#year-end/work-relief/evacuation"]').siblings('small').text(),'Guided preparation');
 const file=implementationCSV([entry('11')],'https://example.test/mas/index.html');
 assert.match(file,/https:\/\/example\.test\/mas\/#year-end\/work-relief\/locality/);
 assert.match(file,/https:\/\/example\.test\/mas\/#year-end\/work-relief\/evacuation/);
 assert.match(file,/https:\/\/example\.test\/mas\/#ordinance\//);
});
test('generated public inventory and coverage plan exactly match the model while every comprehensive review stays pending',async()=>{
 const generated=JSON.parse(await readFile(new URL('../dist/legal/implementation-plan.json',import.meta.url),'utf8'));assert.deepEqual(generated.entries,rows);
 const plan=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url),'utf8'));
 for(const row of plan.entries){assert.deepEqual(row.implementation,rows.find(r=>r.id===row.id));for(const key of ['comprehensiveLegalReview','comprehensiveEffectiveDateReview','comprehensiveRegulationsReview'])assert.equal(row[key],'pending');}
});
