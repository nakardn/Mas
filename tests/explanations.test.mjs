import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {filterOrdinance} from '../dist/ordinance-model.mjs';
const data=JSON.parse(await readFile(new URL('../dist/legal/ordinance.json',import.meta.url),'utf8'));
const pages=JSON.parse(await readFile(new URL('../research/ordinance/official-pages.json',import.meta.url),'utf8'));
test('Every scoped explanation is attached to a real section and has source, conditions, example and limits',()=>{assert.equal(Object.keys(EXPLANATIONS).length,581);for(const [number,g] of Object.entries(EXPLANATIONS)){assert.ok(data.entries.some(e=>(e.number||e.id)===number),number);assert.ok(g.paragraphs.length>=1);assert.ok(g.checkpoints.length>=1);assert.ok(g.example.body.length>60);assert.ok(g.limits.length>80);assert.ok(Number.isInteger(g.pdfPage)&&pages[g.pdfPage-1]);assert.ok(SECTION_GUIDES[number]);for(const n of g.related)assert.ok(data.entries.some(e=>(e.number||e.id)===n),number+' -> '+n);}});
test('Source page references locate the corresponding numerical provisions in the captured official PDF',()=>{for(const n of ['1','2','3','4','5','6','7','8','17','18','21','28','29','30','31','32','33','34','35','36','37','38','39','40','41','42','43','44','45','46','47','48','65','66','67','88','89','91','92','97','102','120','121','122','123','124','125','126','129','130','131','132','133','134','135','143','144','145','146','147','148','149','150','151','152','153','154','155','156','157','158','159','160','182','183','184','187']){const p=pages[EXPLANATIONS[n].pdfPage-1];assert.match(p,new RegExp('(?:^|\\s)'+n+'\\s*\\.'),`section ${n}, page ${EXPLANATIONS[n].pdfPage}`);}});
test('New English explanations can be found through the ordinance search and a distinct depth filter',()=>{assert.ok(filterOrdinance(data,{query:'childcare'}).some(e=>e.number==='32'));assert.ok(filterOrdinance(data,{query:'bad debt'}).some(e=>e.number==='17'));assert.ok(filterOrdinance(data,{query:'remote work'}).some(e=>e.number==='4א'));assert.equal(filterOrdinance(data,{status:'explanations'}).length,581);});
test('Section 28 distinguishes the loss route guide from the two building calculations', () => {
 const guide = SECTION_GUIDES['28'];
 assert.equal(guide.status, 'partial');
 assert.deepEqual(guide.preparationLinks, ['learn/losses']);
 assert.deepEqual(guide.links.map(([,route])=>route), ['learn/losses','learn/losses/building','year-end/special/inventory']);
});
