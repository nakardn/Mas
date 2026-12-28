import {existsSync} from 'node:fs';
import {statutoryPartReference} from '../dist/legal-structure.mjs';
import {EXEMPTION_CLAUSES} from '../dist/exemption-catalog.mjs';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
import {validateEvidence,filterEvidence,flaggedFollowupCounts,evidenceStats,evidenceRows,safeEvidenceUrl,evidenceSearchIndex,comparisonClauseTarget,evidencePartStats,partCoverageRows} from '../dist/legal-evidence-model.mjs';
import {renderProvisionEvidence,renderEvidenceHub,recentAmendmentRows} from '../dist/ordinance-evidence.mjs';
import {filterOrdinance,clauseMarkerIndex} from '../dist/ordinance-model.mjs';
import {openFollowupFindings,openFollowupRows} from '../dist/legal-evidence-model.mjs';
import {renderDeductionClauseIndex} from '../dist/deduction-clause-index.mjs';
import {hasClauseAnchor} from '../dist/ordinance-model.mjs';
const root=new URL('../',import.meta.url),bytes=await readFile(new URL('dist/legal/ordinance.json',root)),law=JSON.parse(bytes),bundle=JSON.parse(await readFile(new URL('dist/legal/review-records.json',root))),sha=b=>createHash('sha256').update(b).digest('hex'),clone=()=>structuredClone(bundle);
test('the Section 17 index links every numbered clause and the financing exception to real text anchors',()=>{
 const section=law.entries.find(entry=>entry.number==='17');
 const $=load(renderDeductionClauseIndex(section));
 const destinations=$('[data-law-anchor]').map((_,link)=>$(link).attr('data-law-anchor')).get();
 assert.deepEqual(new Set(destinations),new Set([...section.anchors,section.id+'.1.ב']));
 assert.ok(destinations.every(anchor=>hasClauseAnchor(section,anchor)));
 assert.equal($('a[href="#investments/rent/compare/work-relocation"]').length,1);
 assert.equal($('a[href="#investments/rent/compare/development-area"]').length,1);
 assert.equal($('[data-law-anchor="סעיף_17.10"]').closest('li').find('.law-deduction-tool').length,0);
});
test('Open findings include aligned provisions and link to the same records in the reader and export',()=>{
 const page=load(renderEvidenceHub(bundle));
 const list=page('#lawOpenFollowups');
 const rows=openFollowupRows(bundle,'https://example.test/');
 const links=list.find('li a').map((_,link)=>page(link).attr('href')).get();
 assert.equal(list.find('[data-evidence-download="open-followups"]').length,1);
 assert.equal(rows.length-1,links.length);
 assert.ok(rows.some(row=>row[0]==='177'&&row[3]==='Captured text compared'&&row[7]));
 assert.ok(rows.some(row=>row[0]==='180'&&row[4]==='Selected evidence conflicts'));
 assert.ok(rows.slice(1).every(row=>row[4]!=='Selected finding supported'));
 assert.deepEqual(rows.slice(1).map(row=>new URL(row[9]).hash),links);
});
test('Finding filters combine part, exact section and status in the rendered list and CSV records',()=>{
 const full=openFollowupFindings(bundle);
 const matches=openFollowupFindings(bundle,{part:'part-05',status:'not-established',query:'§101A'});
 assert.equal(matches.length,1);
 assert.equal(matches[0].entry.number,'101א');
 const filters={part:'part-05',status:'not-established',query:'enacted repurchase'};
 assert.deepEqual(openFollowupFindings(bundle,filters),matches);
 assert.deepEqual(openFollowupFindings(bundle,{...filters,status:'conflicting'}),[]);
 const rows=openFollowupRows(bundle,'https://example.test/',filters);
 assert.equal(rows.length,2);
 assert.equal(rows[1][0],'101א');
 const page=load(renderEvidenceHub(bundle));
 const panel=page('#lawOpenFollowups');
 assert.equal(panel.find('[data-open-finding]').length,full.length);
 assert.equal(panel.find('#lawOpenCount').attr('role'),'status');
 assert.equal(panel.find('option[value="part-05"]').length,1);
});
test('Flagged results distinguish first follow-up, mixed evidence, and supported findings in the reader and export',async()=>{
 const counts=flaggedFollowupCounts(bundle);
 assert.deepEqual(counts,{'flagged-awaiting':0,'flagged-open':13,'flagged-supported':69});
 const hub=load(renderEvidenceHub(bundle));
 const html=load(await readFile(new URL('dist/index.html',root),'utf8'));
 const groups=Object.keys(counts).map(status=>{
  const matches=filterEvidence(law.entries,bundle,status);
  assert.equal(matches.length,counts[status]);
  assert.equal(hub(`[data-evidence-filter="${status}"] strong`).text(),String(counts[status]));
  assert.equal(html(`#lawReview option[value="${status}"]`).length,1);
  return matches;
 });
 assert.equal(new Set(groups.flat().map(entry=>entry.id)).size,82);
 assert.ok(groups[1].some(entry=>entry.number==='180'));
 assert.ok(groups[1].some(entry=>entry.number==='66'));
 assert.ok(groups[1].some(entry=>entry.number==='9'));
 assert.ok(groups[2].some(entry=>entry.number==='235'));
 const copy=clone();
 copy.entries.find(entry=>entry.number==='235').followups.push({result:'not-established'});
 assert.ok(filterEvidence(law.entries,copy,'flagged-open').some(entry=>entry.number==='235'));
 assert.ok(!filterEvidence(law.entries,copy,'flagged-supported').some(entry=>entry.number==='235'));
 const rows=evidenceRows(bundle,['סעיף_180','סעיף_235']);
 const column=rows.find(row=>row[0]==='ID').indexOf('Flagged comparison follow-up status');
 assert.equal(rows.find(row=>row[0]==='סעיף_180')[column],'Follow-up has an open or conflicting finding');
 assert.equal(rows.find(row=>row[0]==='סעיף_235')[column],'All recorded follow-up findings supported');
});
test('Flagged comparisons can be filtered by whether they have follow-up evidence',async()=>{
 const followed=filterEvidence(law.entries,bundle,'flagged-followup');
 const awaiting=filterEvidence(law.entries,bundle,'flagged-awaiting');
 assert.equal(followed.length,82);
 assert.equal(awaiting.length,0);
 assert.equal(new Set([...followed,...awaiting].map(entry=>entry.id)).size,82);
 assert.ok(followed.some(entry=>entry.number==='120א'));
 assert.ok(followed.some(entry=>entry.number==='35א'));
 const $=load(renderEvidenceHub(bundle));
 assert.match($('[data-evidence-filter="flagged-awaiting"]').text(),/^0/);
 assert.match($('[data-evidence-filter="flagged-followup"]').text(),/^82/);
 assert.equal($('[data-evidence-part="part-04"][data-evidence-state="flagged-awaiting"]').length,0);
 const app=load(await readFile(new URL('dist/index.html',root),'utf8'));
 for(const state of ['flagged-followup','flagged-awaiting'])assert.equal(app(`#lawReview option[value="${state}"]`).length,1);
});
test('Missing historical slots remain unresolved comparison records rather than inferred matches',()=>{assert.deepEqual(filterEvidence(law.entries,bundle,'inconclusive').map(e=>e.number),['35א','46ג','100ג','100ד','100ה','132א']);assert.equal(evidenceStats(bundle).inconclusive,6);const html=renderProvisionEvidence(law.entries.find(e=>e.number==='35א'),bundle);assert.match(html,/Comparison unresolved/);assert.match(html,/<details class="law-evidence-card inconclusive" open>/);assert.match(renderEvidenceHub(bundle),/data-evidence-filter="inconclusive"/);});
test('Foster-care and war-benefit catalog references begin on the visually checked PDF18',async()=>{const inventory=JSON.parse(await readFile(new URL('research/ordinance/section9-inventory.json',root)));for(const clause of ['5א','6']){assert.equal(EXEMPTION_CLAUSES.find(e=>e.clause===clause).pdfPage,18);assert.equal(inventory.entries.find(e=>e.clause===clause).officialPdfStartPage,18);}});
test('Every top-level exemption clause has a comparison checkpoint and the withdrawn9A finding is absent',()=>{const entry=law.entries.find(e=>e.number==='9'),review=bundle.entries.find(e=>e.number==='9').review,targets=new Set(review.checks.map(c=>comparisonClauseTarget(entry,c.clause)?.anchor));for(const c of EXEMPTION_CLAUSES)assert.ok(targets.has(c.anchor),c.clause);assert.equal(bundle.entries.find(e=>e.number==='9א').textStatus,'aligned');});
test('Comparison jumps use retained exact Hebrew anchors, including lettered clauses',()=>{const e=law.entries.find(e=>e.number==='17');assert.deepEqual(comparisonClauseTarget(e,'17(5A)'),{anchor:'סעיף_17.5א',reference:'17(5א)',kind:'exact'});const d=law.entries.find(e=>e.number==='9');assert.deepEqual(comparisonClauseTarget(d,'9(18B)'),{anchor:'סעיף_9.18ב',reference:'9(18ב)',kind:'exact'});});
test('Unanchored nested references identify the real parent rather than invent an exact link',()=>{const e=law.entries.find(e=>e.number==='9'),r=comparisonClauseTarget(e,'9(5)(טט)(1)');assert.deepEqual(r,{anchor:'סעיף_9.5',reference:'9(5)',kind:'parent'});const locality=law.entries.find(e=>e.number==='11');assert.deepEqual(comparisonClauseTarget(locality,'11(b)(4)'),{anchor:'סעיף_11.ב.4',reference:'11(ב)(4)',kind:'exact'});const unanchored=law.entries.find(e=>e.number==='32');assert.deepEqual(comparisonClauseTarget(unanchored,'32(14)'),{anchor:'סעיף_32.14',reference:'32(14)',kind:'exact'});});
test('Range jumps identify only their actual starting anchor and reject unrelated references',()=>{const e=law.entries.find(e=>e.number==='17');assert.deepEqual(comparisonClauseTarget(e,'17(1)–(3)'),{anchor:'סעיף_17.1',reference:'17(1)',kind:'range-start'});assert.equal(comparisonClauseTarget(e,'9(5)'),null);assert.equal(comparisonClauseTarget(e,'<script>'),null);});
test('Every emitted subclause link exists in the captured Hebrew HTML of its own provision',()=>{for(const entry of law.entries){const review=bundle.entries.find(e=>e.id===entry.id)?.review;if(!review)continue;const $=load(entry.html);for(const c of review.checks){const r=comparisonClauseTarget(entry,c.clause);if(!r||r.kind==='section')continue;const marker=clauseMarkerIndex(entry,r.anchor);const targets=entry.anchors.includes(r.anchor) ? $('[id]').filter((_,n)=>$(n).attr('id')===r.anchor) : $('[class^=law-number]').filter((_,node)=>/^law-number[2-9]$/.test(node.attribs.class)&&/^\([א-ת\d]+\)$/.test($(node).text().trim())).eq(marker ?? 99999).next();assert.equal(targets.length,1,entry.id+' / '+c.clause);}}});
test('Statutory part references preserve inserted labels rather than internal display numbering',()=>{for(const [id,label]of [['part-06','חלק ה׳1'],['part-07','חלק ה׳2'],['part-10','חלק ו׳1'],['part-11','חלק ז׳'],['part-15','חלק י״א'],['part-16','חלק י״ב']])assert.equal(statutoryPartReference(law.parts.find(p=>p.id===id)),label);for(const e of bundle.entries)assert.equal(e.statutoryPart,statutoryPartReference(law.parts.find(p=>p.id===e.partId)));});
test('Evidence findings and pending boundaries are searchable without replacing statutory text search',()=>{const evidenceText=evidenceSearchIndex(bundle);assert.deepEqual(filterOrdinance(law,{query:'old circular cannot',evidenceText}).map(e=>e.number),['3']);assert.deepEqual(filterOrdinance(law,{query:'old circular cannot'}),[]);assert.deepEqual(filterEvidence(filterOrdinance(law,{query:'old circular cannot',evidenceText}),bundle,'difference').map(e=>e.number),['3']);assert.deepEqual(filterOrdinance(law,{query:'4A',evidenceText}).map(e=>e.number),['4א']);assert.deepEqual(evidenceSearchIndex(null),{});});
test('Filtered CSV exports the full chosen set once in canonical order with an explicit scope',()=>{const ids=['סעיף_220','סעיף_216','סעיף_220'],rows=evidenceRows(bundle,ids),header=rows.findIndex(r=>r[0]==='ID'),sourceHeader=rows.findIndex(r=>r[0]==='Source ID'),selected=rows.slice(header+1,sourceHeader).filter(r=>r.length);assert.deepEqual(selected.map(r=>r[0]),['סעיף_216','סעיף_220']);assert.ok(rows.slice(0,header).some(r=>r[0]==='Export selection'&&r[1].startsWith('2 matching')));assert.ok(selected.every(r=>r[4]==='חלק י״א'));assert.throws(()=>evidenceRows(bundle,['not-a-section']));});
test('Evidence rows preserve every canonical section and schedule in source order',()=>{assert.equal(validateEvidence(bundle,law),bundle);assert.equal(bundle.entries.length,581);assert.deepEqual(bundle.entries.map(e=>e.id),law.entries.map(e=>e.id));assert.equal(bundle.entries.filter(e=>!e.number).length,4);assert.equal(bundle.snapshot.structuredSha256,sha(bytes));});
test('A statutory version check binds the provision and every later amendment to retained sources', async()=>{
 const entry=law.entries.find(e=>e.number==='81ד');
 const record=bundle.entries.find(e=>e.id===entry.id);
 const version=record.versionCheck;
 assert.equal(version.effectiveFrom,'2025-01-01');
 assert.equal(version.enactment.number,277);
 assert.equal(version.throughAmendment,292);
 assert.deepEqual(version.subsequent.flatMap(row=>row.numbers),Array.from({length:15},(_,i)=>278+i));
 const register=bundle.sources[version.registerSourceId];
 assert.equal(register.checked,'2026-11-17');
 assert.equal(register.latestPublication,'2026-06-08');
 const latest = bundle.snapshot.registerCheck;
 assert.equal(latest.checked,'2026-11-30');
 assert.equal(latest.latestPublication,register.latestPublication);
 for (const checked of [register.checked, latest.checked]) {
  const capture = await readFile(new URL(`research/ordinance/knesset-register-${checked}.json`,root));
  assert.equal(sha(capture),bundle.sources[`ordinance/knesset-register-${checked}`].sha256);
 }
 assert.match(renderEvidenceHub(bundle),/On 2026-11-30, the Knesset register listed 2026-06-08/);
 const later = clone();
 later.snapshot.registerCheck.latestPublication = '2026-11-10';
 assert.throws(()=>validateEvidence(later,law),/Invalid Knesset register evidence/);
 later.sources[latest.sourceId].latestPublication = '2026-11-10';
 assert.equal(validateEvidence(later,law),later);
 assert.match(renderEvidenceHub(later),/publication later than the retained reference/);
 assert.deepEqual(filterEvidence(law.entries,bundle,'version-check').map(e=>e.number),['9','9א','11','14','32','32א','39ב','53א','62א','64א2','64א3','64א7א','75טז1','75טז2','77','81א','81ב','81ג','81ד','81ה','81ו','93','103','103ג','103ד','103ו','104א','104ב','104ג','104ד','105ג','105י','120ב','121','121ב','131','134ב','135','135א1','141א','191','195ב','214ב','214ג','235','247']);
 assert.match(renderEvidenceHub(bundle),/data-evidence-filter="version-check"/);
 const $=load(renderProvisionEvidence(entry,bundle));
 assert.match($('.law-statutory-version').text(),/checked through Amendment 292/);
 assert.ok($('.law-statutory-version a[href*="gazette-3384"]').length);
 assert.equal($('.law-statutory-version a[href^="#ordinance/"]').length,9);
 const rows=evidenceRows(bundle,[entry.id]);
 const column=rows.find(row=>row[0]==='ID').indexOf('Statutory version check');
 assert.match(rows.find(row=>row[0]===entry.id)[column],/Applies from 2025-01-01/);
 for(const id of [version.enactment.sourceId,...version.subsequent.map(row=>row.sourceId)]){
  const source=bundle.sources[id];
  const copy=await readFile(new URL('dist/'+source.referenceCopy,root));
  assert.equal(sha(copy),source.sha256);
 }
 const gap=clone();
 gap.entries.find(e=>e.id===entry.id).versionCheck.subsequent.splice(1,1);
 assert.throws(()=>validateEvidence(gap,law),/successive amendment/);
 const mismatch=clone();
 mismatch.entries.find(e=>e.id===entry.id).versionCheck.checked='2026-11-16';
 assert.throws(()=>validateEvidence(mismatch,law),/provision binding/);
 assert.equal(record.comprehensiveRegulationsReview,'pending');
});
test('Related version records preserve their own commencement references and limits',()=>{
 const version=n=>bundle.entries.find(e=>e.number===n).versionCheck;
 assert.match(version('81א').application,/seven tax years/);
 assert.match(version('81ב').application,/30 November 2025/);
 assert.match(version('81ג').application,/loans made before commencement/);
 assert.match(version('81ה').remaining,/field 169/);
 assert.match(version('81ו').application,/following tax year/);
 assert.deepEqual(version('81ג').enactment.pdfPages,[8,9,10,11,12]);
 assert.deepEqual(version('81ו').enactment.pdfPages,[11]);
 for(const n of ['81א','81ב','81ג','81ה','81ו']) {
  assert.equal(version(n).effectiveFrom,'2025-01-01');
  assert.deepEqual(version(n).subsequent,version('81ד').subsequent);
 }
});
test('Liquidation timeline distinguishes the 2025 transaction from application and reporting dates', () => {
 const entry=law.entries.find(e=>e.number==='93');
 const record=bundle.entries.find(e=>e.id===entry.id);
 assert.equal(record.versionCheck.enactment.number,277);
 assert.deepEqual(record.versionCheck.enactment.pdfPages,[11,12,13,14,15]);
 const $=load(renderProvisionEvidence(entry,bundle));
 const timing=$('.law-statutory-version').text();
 assert.match(timing,/liquidation begun in 2025.*transfer window through 30 November 2025/);
 assert.match(timing,/31 January 2026 for liquidation.*Position 118\/2025.*30 June 2026/);
 assert.equal(record.comprehensiveEffectiveDateReview,'pending');
});
test('Worker-facing reserve and tax band version checks reuse only subsequent amendments',async()=>{
 for(const [number,amendment,page,rule] of [
  ['39ב',283,2,/prior-year qualifying combatant reserve service.*30–39/],
  ['121',288,4,/20% band to ₪228,000.*31% band to ₪301,200/]
 ]){
  const entry=law.entries.find(row=>row.number===number);
  const record=bundle.entries.find(row=>row.id===entry.id);
  const version=record.versionCheck;
  assert.equal(version.effectiveFrom,'2026-01-01');
  assert.equal(version.enactment.number,amendment);
  assert.deepEqual(version.enactment.pdfPages,[page]);
  assert.deepEqual(version.subsequent.flatMap(row=>row.numbers),Array.from({length:292-amendment},(_,index)=>amendment+index+1));
  const source=bundle.sources[version.enactment.sourceId];
  assert.equal(sha(await readFile(new URL('dist/'+source.referenceCopy,root))),source.sha256);
  const $=load(renderProvisionEvidence(entry,bundle));
  assert.match($('.law-statutory-version').text(),rule);
  assert.ok($(`.law-statutory-version a[href="${source.referenceCopy}#page=${page}"]`).length);
  const rows=evidenceRows(bundle,[entry.id]),column=rows.find(row=>row[0]==='ID').indexOf('Statutory version check');
  assert.ok(rows.find(row=>row[0]===entry.id)[column].includes(version.enactment.sourceId+' · PDF '+page));
  assert.equal(record.comprehensiveEffectiveDateReview,'pending');
 }
});
test('The freeze and surcharge checks share Amendment 276 but preserve separate transition rules',async()=>{
 for(const [number,rule] of [
  ['120ב',/2025–2027.*unrounded 1 January 2024 amounts.*index for tax year 2027/],
  ['121ב',/2% layer applies.*₪721,560.*₪5,385,285.*15 January 2027/]
 ]){
  const entry=law.entries.find(row=>row.number===number);
  const record=bundle.entries.find(row=>row.id===entry.id);
  const version=record.versionCheck;
  assert.equal(version.effectiveFrom,'2025-01-01');
  assert.equal(version.enactment.number,276);
  assert.deepEqual(version.enactment.pdfPages,[2,4]);
  assert.deepEqual(version.subsequent.flatMap(group=>group.numbers),Array.from({length:16},(_,index)=>277+index));
  const source=bundle.sources[version.enactment.sourceId];
  assert.equal(sha(await readFile(new URL('dist/'+source.referenceCopy,root))),source.sha256);
  const $=load(renderProvisionEvidence(entry,bundle));
  assert.match($('.law-statutory-version').text().replace(/\s+/g,' '),rule);
  assert.ok($(`.law-statutory-version a[href="${source.referenceCopy}#page=4"]`).length);
  assert.equal($('.law-statutory-version a[href^="#ordinance/"]').length,1);
  assert.equal(record.comprehensiveRegulationsReview,'pending');
 }
});
test('Amendment 277 records distinguish income, distribution and return-year application',()=>{
 const read=number=>bundle.entries.find(row=>row.number===number);
 assert.match(read('62א').versionCheck.application,/2025 only.*2023–2025 average/);
 assert.match(read('77').versionCheck.application,/50% actual-distribution test.*five years/);
 const record=read('191'),entry=law.entries.find(row=>row.id===record.id);
 assert.equal(record.versionCheck.effectiveFrom,'2025-01-01');
 assert.equal(record.versionCheck.returnTaxYear,2029);
 assert.deepEqual(record.versionCheck.enactment.pdfPages,[11]);
 const $=load(renderProvisionEvidence(entry,bundle));
 assert.match($('.law-statutory-version strong').first().text(),/Applies to returns for tax year 2029 onward/);
 const rows=evidenceRows(bundle,[entry.id]),column=rows.find(row=>row[0]==='ID').indexOf('Statutory version check');
 const exported=rows.find(row=>row[0]===entry.id)[column];
 assert.match(exported,/Applies to returns for tax year 2029 onward/);
 assert.match(exported,/The Act commenced on 1 January 2025/);
 const invalid=clone();
 invalid.entries.find(row=>row.id===record.id).versionCheck.returnTaxYear=2024;
 assert.throws(()=>validateEvidence(invalid,law),/provision binding/);
});
test('Pension and locality version checks cite the enacted schedules and dates',async()=>{
 for(const [number,amendment,from,rule] of [
  ['9א',275,'2025-01-01',/57% in 2025, 57\.5% in 2026 and 62\.5% in 2027.*67%.*2028/],
  ['11',289,'2026-01-01',/2026–2029.*31 December 2027/]
 ]){
  const entry=law.entries.find(row=>row.number===number);
  const version=bundle.entries.find(row=>row.id===entry.id).versionCheck;
  assert.equal(version.effectiveFrom,from);
  assert.equal(version.enactment.number,amendment);
  assert.deepEqual(version.subsequent.flatMap(row=>row.numbers),Array.from({length:292-amendment},(_,i)=>amendment+i+1));
  const source=bundle.sources[version.enactment.sourceId];
  assert.equal(sha(await readFile(new URL('dist/'+source.referenceCopy,root))),source.sha256);
  const $=load(renderProvisionEvidence(entry,bundle));
  assert.match($('.law-statutory-version').text(),rule);
  assert.ok($(`.law-statutory-version a[href="${source.referenceCopy}#page=2"]`).length);
 }
 const locality=bundle.entries.find(row=>row.number==='11');
 assert.deepEqual(locality.versionCheck.subsequent.map(row=>row.numbers),[[290],[291],[292]]);
 assert.equal(locality.comprehensiveEffectiveDateReview,'pending');
});
test('Amendment 272 preserves residence, return-year and commencement triggers in the reader and export',async()=>{
 const residence=['14','75טז1','75טז2','134ב','135','135א1'];
 const records=bundle.entries.filter(row=>row.versionCheck?.enactment.number===272);
 assert.deepEqual(records.map(row=>row.number),['14','75טז1','75טז2','131','134ב','135','135א1','214ב','214ג']);
 const source=bundle.sources[records[0].versionCheck.enactment.sourceId];
 assert.equal(sha(await readFile(new URL('dist/'+source.referenceCopy,root))),source.sha256);
 const rows=evidenceRows(bundle,records.map(row=>row.id));
 const column=rows.find(row=>row[0]==='ID').indexOf('Statutory version check');
 for(const record of records){
  const {number,versionCheck}=record;
  const entry=law.entries.find(row=>row.id===record.id);
  const $=load(renderProvisionEvidence(entry,bundle));
  const heading=$('.law-statutory-version strong').first().text();
  const exported=rows.find(row=>row[0]===entry.id)[column];
  assert.deepEqual(versionCheck.subsequent.flatMap(row=>row.numbers),Array.from({length:20},(_,i)=>273+i));
  assert.ok($(`.law-statutory-version a[href="${source.referenceCopy}#page=4"]`).length);
  assert.equal(record.comprehensiveEffectiveDateReview,'pending');
  if(residence.includes(number)){
   assert.match(heading,/Residence cutoff for specified changes: 1 Jan 2026/);
   assert.match(exported,/Residence cutoff for specified changes: 2026-01-01/);
  } else if(number==='131'){
   assert.match(heading,/Applies to returns for tax year 2025 onward/);
   assert.match(exported,/Applies to returns for tax year 2025 onward/);
  } else {
   assert.match(heading,/Checked version applies from 1 Oct 2024/);
   assert.match(exported,/Applies from 2024-10-01/);
  }
 }
 const trust=records.find(row=>row.number==='75טז2').versionCheck;
 assert.match(trust.application,/cutoff applies to the change in subsection \(a\)\(2\).*90-day creation notice.*30 April.*120-day window/);
 assert.match(records.find(row=>row.number==='14').versionCheck.summary,/ten-year exemption.*in place/);
 const invalid=clone();
 invalid.entries.find(row=>row.number==='131').versionCheck.residenceCohort=true;
 assert.throws(()=>validateEvidence(invalid,law),/provision binding/);
});
test('Reserve deposit and municipal exemption histories retain the verified dates and the signed correction',()=>{
 const entryByNumber=number=>law.entries.find(row=>row.number===number);
 const version=number=>bundle.entries.find(row=>row.number===number).versionCheck;
 const reserve=version('53א'), municipal=version('9');
 assert.equal(reserve.effectiveFrom,'2024-08-01');
 assert.match(reserve.application,/paid during tax year 2024.*through 31 December 2024.*1 January 2024/);
 assert.match(version('14').subsequent.find(row=>row.numbers.includes(273)).affected,/training-fund and pension deposits/);
 assert.equal(municipal.enactment.number,278);
 assert.match(municipal.application,/24 July 2025.*includes 2024.*31 March 2026/);
 assert.ok(municipal.subsequent.some(row=>row.numbers.includes(287)));
 const $=load(renderProvisionEvidence(entryByNumber('9'),bundle));
 assert.equal($('.law-amendment-dates li:has(time[datetime="2025-07-24"]) a').attr('href'),'https://fs.knesset.gov.il/25/law/25_lsr_7926200.pdf#page=2');
});
test('REIT and recuperation-pay checks distinguish acquisition, measurement and payroll dates',async()=>{
 for(const [number,amendment,date,page,relatedCount,rule] of [
  ['64א2',285,'2026-03-31',3,2,/four years.*start of rental use.*former construction-completion period.*more than 250 residential units/],
  ['64א3',285,'2026-03-31',2,2,/purchase cost actually paid is at most 20% of the value of all fund assets at the measurement date/],
  ['64א7א',285,'2026-03-31',3,2,/earlier purchases whose former construction-completion period was still open/],
  ['247',281,'2025-03-27',24,0,/July 2025 salary date.*through 31 December 2030/]
 ]){
  const entry=law.entries.find(row=>row.number===number);
  const {versionCheck,comprehensiveEffectiveDateReview}=bundle.entries.find(row=>row.id===entry.id);
  assert.equal(versionCheck.enactment.number,amendment);
  assert.equal(versionCheck.effectiveFrom,date);
  assert.deepEqual(versionCheck.subsequent.flatMap(row=>row.numbers),Array.from({length:292-amendment},(_,i)=>amendment+i+1));
  assert.equal(comprehensiveEffectiveDateReview,'pending');
  const source=bundle.sources[versionCheck.enactment.sourceId];
  assert.equal(sha(await readFile(new URL('dist/'+source.referenceCopy,root))),source.sha256);
  const $=load(renderProvisionEvidence(entry,bundle));
  assert.match($('.law-statutory-version').text().replace(/\s+/g,' '),rule);
  assert.ok($(`.law-statutory-version a[href="${source.referenceCopy}#page=${page}"]`).length);
  assert.equal($('.law-statutory-version a[href^="#ordinance/"]').length,relatedCount);
 }
});

test('Section 85 keeps the old plan application and the election notice on separate dates',()=>{
 const entry=law.entries.find(row=>row.number==='85');
 const row=bundle.entries.find(row=>row.id===entry.id);
 const $=load(renderProvisionEvidence(entry,bundle));
 const link=date=>$(`.law-amendment-dates li:has(time[datetime="${date}"]) a`).attr('href');
 assert.equal(link('2021-11-18'),'./legal/evidence/followup-rental-gazette2933.pdf#page=172');
 assert.equal(link('2023-12-31'),'./legal/evidence/followup-rental-gazette2933.pdf#page=169');
 assert.equal(link('2024-03-31'),'./legal/evidence/followup-rental-gazette3121.pdf#page=2');
 assert.equal(bundle.sources[row.amendmentDates.events[2].sourceId].url,'https://fs.knesset.gov.il/24/law/24_lsr_611801.pdf');
 const conflict=row.followups.find(item=>item.question.includes('opening date'));
 assert.equal(conflict.result,'conflicting');
 assert.match(conflict.conclusion,/18 November 2021.*1 January 2022/);
 assert.equal(conflict.basis.length,3);
 assert.equal(row.comprehensiveEffectiveDateReview,'pending');
});
test('Restructuring version checks cover all ten amended entries and retain each distinct transition',async()=>{
 const records=bundle.entries.filter(row=>row.versionCheck?.enactment.number===279);
 assert.deepEqual(records.map(row=>row.number),['103','103ג','103ד','103ו','104א','104ב','104ג','104ד','105ג','105י']);
 const source=bundle.sources[records[0].versionCheck.enactment.sourceId];
 assert.equal(sha(await readFile(new URL('dist/'+source.referenceCopy,root))),source.sha256);
 const rows=evidenceRows(bundle,records.map(row=>row.id));
 const column=rows.find(row=>row[0]==='ID').indexOf('Statutory version check');
 for(const {id,versionCheck,comprehensiveEffectiveDateReview} of records){
  assert.equal(versionCheck.effectiveFrom,'2025-05-01');
  assert.deepEqual(versionCheck.subsequent.flatMap(row=>row.numbers),Array.from({length:13},(_,i)=>280+i));
  assert.equal(comprehensiveEffectiveDateReview,'pending');
  const $=load(renderProvisionEvidence(law.entries.find(row=>row.id===id),bundle));
  assert.ok($(`.law-statutory-version a[href="${source.referenceCopy}#page=9"]`).length);
  assert.match(rows.find(row=>row[0]===id)[column],/Applies from 2025-05-01/);
 }
 const version=number=>records.find(row=>row.number===number).versionCheck;
 assert.match(version('103ג').summary,/5% through 10% and 9:1 through 19:1/);
 assert.match(version('103ג').application,/earlier mergers.*paragraph \(8\) only/);
 assert.match(version('103ו').application,/restructuring date.*later share sale/);
 for(const number of ['104א','104ב','105ג']){
  assert.match(version(number).application,/8\(b\)\(1\).*notice.*unexpired required period/);
  assert.match(version(number).application,/8\(b\)\(2\).*five[- ]year/);
 }
});
test('Gazette 3384 version checks preserve separate payment and public-pay application rules',async()=>{
 for(const [number,amendment,pages,date,rule] of [
  ['32',280,[10,11],'2025-08-01',/expenses paid from 1 August 2025.*payments from 1 January 2026.*refund of overpaid tax.*Amendment 284/],
  ['32א',280,[10,11],'2026-01-01',/recipient included the payment in a §131 return and paid the tax.*assessing officer’s approval.*no withholding obligation/],
  ['235',282,[39,40],'2025-04-01',/1 April 2025 through 30 June 2027.*From 14 August 2025/]
 ]){
  const entry=law.entries.find(row=>row.number===number);
  const record=bundle.entries.find(row=>row.id===entry.id);
  const {versionCheck}=record;
  assert.equal(versionCheck.enactment.number,amendment);
  assert.equal(versionCheck.effectiveFrom,date);
  assert.deepEqual(versionCheck.enactment.pdfPages,pages);
  assert.deepEqual(versionCheck.subsequent.flatMap(row=>row.numbers),Array.from({length:292-amendment},(_,i)=>amendment+i+1));
  assert.equal(record.comprehensiveEffectiveDateReview,'pending');
  const source=bundle.sources[versionCheck.enactment.sourceId];
  assert.equal(sha(await readFile(new URL('dist/'+source.referenceCopy,root))),source.sha256);
  const $=load(renderProvisionEvidence(entry,bundle));
  assert.match($('.law-statutory-version').text(),rule);
  assert.ok($(`.law-statutory-version a[href="${source.referenceCopy}#page=${pages.at(-1)}"]`).length);
  if(number==='32') assert.ok($('.law-statutory-version a[href$="a284-top-up-tax.pdf#page=9"]').length);
 }
});
test('Provider privacy and penalty version checks retain their distinct enactments and exact Gazette pages',async()=>{
 for(const [number,amendment,pages,date,phrase] of [
  ['141א',274,[62,67],'2025-08-14',/from three to seven years/],
  ['195ב',286,[3],'2026-10-10',/amount referenced in §195B\(a\) for each full month/]
 ]){
  const entry=law.entries.find(row=>row.number===number);
  const version=bundle.entries.find(row=>row.id===entry.id).versionCheck;
  assert.equal(version.enactment.number,amendment);
  assert.equal(version.effectiveFrom,date);
  assert.deepEqual(version.enactment.pdfPages,pages);
  assert.deepEqual(version.subsequent.flatMap(row=>row.numbers),Array.from({length:292-amendment},(_,i)=>amendment+i+1));
  const source=bundle.sources[version.enactment.sourceId];
  assert.equal(sha(await readFile(new URL('dist/'+source.referenceCopy,root))),source.sha256);
  const $=load(renderProvisionEvidence(entry,bundle));
  assert.match($('.law-statutory-version').text(),phrase);
  assert.ok($('.law-statutory-version a[href$="gazette-3511.pdf#page=3"]').length);
 }
});
test('Dedicated source comparisons cover every declared chapter entry and do not promote the rest',()=>{const part=law.entries,checked=bundle.entries.filter(e=>e.textStatus!=='pending');assert.deepEqual(checked.map(e=>e.id),part.map(e=>e.id));assert.equal(checked.length,581);const stats=evidenceStats(bundle);assert.equal(stats.total,581);assert.equal(stats.compared,581);assert.equal(stats.pending,0);assert.equal(stats.aligned+stats.differences+stats.inconclusive,581);for(const e of bundle.entries){assert.equal(e.comprehensiveLegalReview,'pending');assert.equal(e.comprehensiveEffectiveDateReview,'pending');assert.equal(e.comprehensiveRegulationsReview,'pending');}});
test('Recorded literal mismatch remains distinct from the unchanged Hebrew source',()=>{const r=bundle.entries.find(e=>e.number==='2'),e=law.entries.find(e=>e.number==='2');assert.equal(r.textStatus,'difference');assert.ok(r.review.observations.some(t=>t.includes('לא הוצא')&&t.includes('לא מוצא')));assert.ok(e.text.includes('לא הוצא'));assert.equal(r.review.textSha256,sha(e.text));assert.equal(r.review.htmlSha256,sha(e.html));});
test('Historical-marker differences do not claim an omitted live rule',()=>{for(const n of ['3','3א']){const e=bundle.entries.find(e=>e.number===n);assert.equal(e.textStatus,'difference');assert.ok(e.review.observations.some(t=>/historical|Historical|deleted/i.test(t)));}assert.match(bundle.entries.find(e=>e.number==='3').review.observations.join(' '),/not an identified omitted operative rule/);});
test('The historical circular conflict and uncertified annual-rate annotation remain visible',()=>{const r=bundle.entries.find(e=>e.number==='3').review;assert.match(r.observations.join(' '),/2017 circular.*corporate/);assert.match(r.observations.join(' '),/4\.9%.*editorial annotation/);assert.ok(r.sources.includes('charge/circular07-2017'));assert.ok(r.pending.some(t=>t.includes('later corporate-shareholder exclusion')));});
test('All compared checks, original source IDs and source-bound text hashes survive publication',()=>{let checks=0;for(const e of bundle.entries.filter(e=>e.review)){const original=law.entries.find(v=>v.id===e.id);assert.equal(e.review.textSha256,sha(original.text));assert.equal(e.review.htmlSha256,sha(original.html));checks+=e.review.checks.length;assert.ok(e.review.checks.every(c=>c.clause&&c.finding));assert.ok(e.review.sources.every(id=>bundle.sources[id]));}assert.equal(checks,2580);const old=bundle.entries.filter(e=>e.partId==='part-02');assert.equal(old.reduce((n,e)=>n+e.review.checks.length,0),108);});
test('Selected actual commencement checks are not confused with complete temporal certification',()=>{const source=bundle.entries.find(e=>e.number==='4א').review,timing=bundle.entries.find(e=>e.number==='8').review;assert.ok(source.amendmentChecks.some(t=>t.includes('1 January 2003')));assert.ok(source.amendmentChecks.some(t=>t.includes('1 July 2003')));assert.ok(timing.amendmentChecks.some(t=>t.includes('7 Aug 2018')));assert.ok(bundle.entries.find(e=>e.number==='5').review.observations.some(t=>t.includes('כאמור')&&t.includes('complete chain')));});
test('Source evidence filters compose with Hebrew search, part, path and coverage filters',()=>{assert.equal(filterEvidence(law.entries,bundle,'compared').length,581);for(const n of ['2','3','3א','120א','121ב','124','216','220','235','235א'])assert.ok(filterEvidence(law.entries,bundle,'difference').some(e=>e.number===n),n);assert.equal(filterEvidence(law.entries,bundle,'pending').length,0);assert.deepEqual(filterEvidence(filterOrdinance(law,{query:'4A'}),bundle,'compared').map(e=>e.number),['4א']);assert.equal(filterEvidence(filterOrdinance(law,{part:'part-05'}),bundle,'compared').length,30);assert.equal(filterEvidence(law.entries,null,'pending').length,581);assert.equal(filterEvidence(law.entries,null,'compared').length,0);});
test('Reordered, duplicate, missing or stale evidence data fail binding checks',()=>{for(const change of [b=>b.entries.pop(),b=>b.entries.reverse(),b=>b.entries[1]=b.entries[0],b=>b.snapshot.revision++,b=>b.snapshot.rawSha256='a'.repeat(64),b=>b.entries[1].number='999',b=>b.entries[1].partId='part-16']){const b=clone();change(b);assert.throws(()=>validateEvidence(b,law));}});
test('A comparison cannot be promoted without actual clauses, reference pages, sources and pending boundaries',()=>{for(const change of [r=>r.checks=[],r=>r.pdfPages=[],r=>r.pdfPages=[166],r=>r.sources=[],r=>r.sources=['unknown'],r=>r.pending=[],r=>r.summary='']){const b=clone();change(b.entries.find(e=>e.review).review);assert.throws(()=>validateEvidence(b,law));}const b=clone();b.entries[0].textStatus='pending';assert.throws(()=>validateEvidence(b,law));});
test('Bounded text evidence never silently asserts comprehensive completion',()=>{const b=clone();b.entries[1].comprehensiveLegalReview='complete';assert.throws(()=>validateEvidence(b,law));});
test('Evidence renderer escapes source findings and preserves clear fallback semantics',()=>{const b=clone(),r=b.entries.find(e=>e.number==='2');r.review.observations.push('<img src=x onerror=alert(1)>');const html=renderProvisionEvidence(law.entries.find(e=>e.number==='2'),b),$=load(html);assert.equal($('img,script,iframe').length,0);assert.match(html,/&lt;img/);assert.match(html,/Source difference recorded/);assert.match(html,/not a current-law/);const pending=renderProvisionEvidence(law.entries.find(e=>e.number==='131'),null);assert.match(pending,/dedicated text comparison is still pending/);assert.match(renderEvidenceHub(null),/inventory is unavailable/);});
test('Public evidence CSV contains all581 named rows and inspectable original fingerprints',()=>{const rows=evidenceRows(bundle),header=rows.findIndex(r=>r[0]==='ID');assert.equal(rows.slice(header+1,header+582).length,581);assert.deepEqual(rows[header+1].slice(0,4),[bundle.entries[0].id,'1',bundle.entries[0].titleHe,'part-01']);assert.ok(rows.some(r=>r.includes(bundle.snapshot.officialSha256)));assert.ok(rows.some(r=>r.includes('Source difference recorded')));assert.ok(rows.some(r=>r[0]==='Source ID'));});
test('Only ordinary HTTPS source links without embedded credentials are rendered',()=>{for(const u of ['javascript:alert(1)','http://example.com','data:text/html,bad','https://name:secret@example.com'])assert.equal(safeEvidenceUrl(u),null);assert.equal(safeEvidenceUrl('https://www.btl.gov.il/Laws1/00_0103_000000.pdf'),'https://www.btl.gov.il/Laws1/00_0103_000000.pdf');const b=clone();Object.values(b.sources)[0].url='javascript:alert(1)';assert.throws(()=>validateEvidence(b,law));});
test('Compared final enactment copies retain the exact original bytes and safe local paths',async()=>{let copies=0;for(const s of Object.values(bundle.sources).filter(s=>s.referenceCopy)){const b=await readFile(new URL('dist/'+s.referenceCopy.slice(2),root));assert.equal(b.length,s.bytes);assert.equal(sha(b),s.sha256);if(s.referenceCopy.includes('/evidence/'))copies++;}assert.ok(copies>=4);const b=clone();Object.values(b.sources)[0].referenceCopy='javascript:alert(1)';assert.throws(()=>validateEvidence(b,law));});
test('Build input manifests and original/proof hashes bind the public evidence to actually retained records',async()=>{const build=JSON.parse(await readFile(new URL('research/ordinance/text-review-build-inputs.json',root)));for(const i of build.inputs)assert.equal(sha(await readFile(new URL(i.path,root))),i.sha256);assert.equal(sha(await readFile(new URL(build.output,root))),build.outputSha256);for(const group of ['charge','source','timing','rates','offences','administration','exemptions','deductions','credits','entities','international','business','capital','restructuring','representative','schedules','definitions','returns','assessment','withholding','collection']){const m=JSON.parse(await readFile(new URL('research/legal-review-'+group+'/sources.json',root)));for(const s of [...m.sources,...(m.renderedProofs||m.proofs||[])]){const b=await readFile(new URL(s.path,root));assert.equal(b.length,s.bytes);assert.equal(sha(b),s.sha256);}}});

test('Part coverage accounts for every entry and comparison outcome without conflating unresolved results',()=>{const parts=evidencePartStats(bundle);assert.equal(parts.length,20);for(const p of parts){assert.equal(p.recorded+p.pending,p.total);assert.equal(p.aligned+p.differences+p.unresolved,p.recorded);assert.equal(p.flaggedWithFollowup+p.flaggedAwaitingFollowup,p.differences+p.unresolved);}for(const [key,total]of [['total',581],['recorded',581],['aligned',499],['differences',76],['unresolved',6],['pending',0]])assert.equal(parts.reduce((n,p)=>n+p[key],0),total);assert.deepEqual(parts.find(p=>p.id==='part-04'),{id:'part-04',reference:'חלק ד׳',total:118,recorded:118,aligned:108,differences:10,unresolved:0,pending:0,flaggedWithFollowup:10,flaggedAwaitingFollowup:0,firstComparison:'2026-11-07',lastComparison:'2026-11-07'});const rows=partCoverageRows(bundle);assert.equal(rows.length,24);assert.equal(rows[3][8],'First comparison date');assert.ok(rows.slice(4).every(r=>r[10]==='Pending'));assert.equal(rows.slice(4).reduce((sum,row)=>sum+Number(row[11]),0),82);assert.equal(rows.slice(4).reduce((sum,row)=>sum+Number(row[12]),0),0);});
test('Comparison dates retain original provenance independently of inventory regeneration',()=>{assert.equal(bundle.checked,'2026-11-30');for(const e of bundle.entries.filter(e=>e.review))assert.equal(e.review.checked,['part-02','part-03','part-10','part-11','part-15','part-16'].includes(e.partId)?'2026-11-06':'2026-11-07');for(const date of ['',null,'2026-02-30','9999-12-31']){const b=clone();b.entries.find(e=>e.review).review.checked=date;assert.throws(()=>validateEvidence(b,law));}const rows=evidenceRows(bundle),header=rows.find(r=>r[0]==='ID');assert.equal(header[7],'Comparison date');assert.match(renderProvisionEvidence(law.entries.find(e=>e.number==='2'),bundle),/Compared 2026-11-06/);assert.match(renderProvisionEvidence(law.entries.find(e=>e.number==='49'),bundle),/Compared 2026-11-07/);});
test('Part matrix exposes real part filters and leaves zero counts inert',()=>{const $=load(renderEvidenceHub(bundle));assert.equal($('.law-evidence-parts:not(.law-recent-amendment-index) tbody tr').length,20);assert.equal($('[data-evidence-part="part-04"][data-evidence-state="compared"]').text(),'118');assert.equal($('[data-evidence-part="part-03"][data-evidence-state="inconclusive"]').text(),'2');assert.equal($('[data-evidence-part="part-12"][data-evidence-state="pending"]').length,0);assert.equal($('[data-evidence-download="parts"]').length,1);});

test('Schedule comparison jumps use actual retained paragraph anchors and explicit parent fallbacks',()=>{const e=law.entries.find(e=>e.id==='תוספת_2');assert.deepEqual(comparisonClauseTarget(e,'Schedule 2(7)'),{anchor:'תוספת_2_פרט_7',reference:'Second Schedule 7',kind:'exact'});assert.deepEqual(comparisonClauseTarget(e,'Schedule 2(7)(2)'),{anchor:'תוספת_2_פרט_7',reference:'Second Schedule 7',kind:'parent'});assert.equal(comparisonClauseTarget(e,'Schedule 1A(2)'),null);assert.equal(comparisonClauseTarget(e,'Schedule 2(7) / release trigger').kind,'exact');const a=law.entries.find(e=>e.id==='תוספת_1א');assert.equal(comparisonClauseTarget(a,'Schedule 1A(3)').anchor,'תוספת_1א_פרט_3');const $=load(renderProvisionEvidence(e,bundle));assert.ok($('a[data-law-anchor="תוספת_2_פרט_7"]').length>=3);assert.ok($('a').filter((_,n)=>$(n).text().includes('Read Second Schedule 7 (parent clause)')).length);assert.doesNotMatch($.text(),/§ Second Schedule/);});
test('The employer definition omission is corroborated by an actual retained final act',()=>{const r=bundle.entries.find(e=>e.number==='1').review;assert.equal(bundle.entries.find(e=>e.number==='1').textStatus,'difference');assert.ok(r.sources.includes('definitions/amendment201'));assert.match(r.amendmentChecks.join(' '),/printed 602.*section 2/);assert.ok(r.observations.some(x=>x.includes('employer definition')));});

test('Every captured entry has a bounded comparison without implying comprehensive completion',()=>{assert.ok(bundle.entries.every(e=>e.review));const html=renderEvidenceHub(bundle);assert.match(html,/Every captured entry now has a comparison record/);assert.match(html,/full legal, effective-date and regulations review remains pending for every entry/);for(const e of bundle.entries)assert.equal(e.comprehensiveLegalReview,'pending');});
test('135A1 company documentation duty is not reassigned to the individual',()=>{const text=EXPLANATIONS['135א1'].paragraphs.join(' ');assert.match(text,/company must maintain documentation in accordance with generally accepted accounting principles/);assert.doesNotMatch(text,/individual must retain/);const review=bundle.entries.find(e=>e.number==='135א1').review;assert.ok(review.sources.includes('returns/amendment272'));});
test('Individual capital-statement channel commencement preserves receipt completion and separate demand timing',()=>{const ex=EXPLANATIONS['135'],text=ex.paragraphs.join(' ');assert.match(text,/1 January 2027/);assert.match(text,/rule 6.*completed only when the system displays receipt and date confirmation/i);assert.match(text,/identified mirror/);assert.match(text,/does not replace.*response period/);assert.match(ex.limits,/every other electronic reporting branch/);assert.equal(ex.checked,'7 November 2026');});
test('Selected 2029 deficiency transition and unresolved printed refund limb remain distinct',()=>{assert.match(EXPLANATIONS['191'].paragraphs.join(' '),/section 3\(c\).*returns for 2029 onwards/);assert.match(EXPLANATIONS['160'].paragraphs.join(' '),/160\(d\).*absent.*unresolved/);assert.equal(bundle.entries.find(e=>e.number==='160').comprehensiveLegalReview,'pending');});

test('Budget amendment citations lead to the affected provisions and the correct Gazette pages',()=>{
 const $=load(renderEvidenceHub(bundle));
 const rows=$('.law-recent-amendment-index tbody tr').filter((_,row)=>[286,287,288].includes(Number($(row).attr('data-amendment'))));
 assert.deepEqual(rows.map((_,row)=>$(row).find('th').text()).get(),['286','287','288']);
 const sectionIds=rows.find('a[href^="#ordinance/"]').map((_,link)=>decodeURIComponent($(link).attr('href').split('/')[1])).get();
 assert.deepEqual(sectionIds,['סעיף_141א','סעיף_195ב','סעיף_9','סעיף_121']);
 assert.ok(sectionIds.every(id=>law.entries.some(entry=>entry.id===id)));
 assert.deepEqual(rows.find('a[href*="gazette-3511"]').map((_,link)=>$(link).attr('href').split('#')[1]).get(),['page=3','page=3','page=4']);
});

test('Section 11 distinguishes four enacted locality amendments and their application years',()=>{
 const section=law.entries.find(entry=>entry.number==='11');
 const $=load(renderProvisionEvidence(section,bundle));
 const rows=$('.law-locality-amendments li');
 assert.equal(rows.length,4);
 assert.match(rows.eq(0).text(),/289.*100,000/);
 assert.match(rows.eq(1).text(),/290.*2026–2029.*2025 Tekuma law/s);
 assert.match(rows.eq(2).text(),/291.*226,560/s);
 assert.match(rows.eq(3).text(),/292.*2026–2027.*Barkan/s);
 assert.equal(rows.eq(3).find('a').attr('href'),'./legal/amendment-292.pdf');
});

test('Earlier enactment links stay scoped to the provisions affected by each amendment',()=>{
 const cases={
  '32':[280,284],'32א':[280],'247':[281],'235':[282],'39ב':[283],
  '64א2':[285],'64א3':[285],'64א7א':[285],'2':[]
 };
 for(const [number,expected] of Object.entries(cases)){
  const $=load(renderProvisionEvidence(law.entries.find(entry=>entry.number===number),bundle));
  const rows=$('.law-recent-enactments li');
  assert.deepEqual(rows.map((_,row)=>Number($(row).find('strong').text().match(/Amendment (\d+)/)[1])).get(),expected);
  for(const link of rows.find('a[href^="./legal/evidence/"]')){
   const [path]= $(link).attr('href').split('#');
   assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)));
  }
 }
});

test('Budget provisions and locality cards point to retained Gazette pages',()=>{
 const pageFor={'141א':3,'195ב':3,'9':3,'121':4};
 for(const [section,page] of Object.entries(pageFor)){
  const $=load(renderProvisionEvidence(law.entries.find(e=>e.number===section),bundle));
  assert.equal($('.law-section-budget-amendments li a').first().attr('href'),'./legal/evidence/gazette-3511.pdf#page='+page);
 }
 const $=load(renderProvisionEvidence(law.entries.find(e=>e.number==='11'),bundle));
 const links=$('.law-locality-amendments li a').map((_,link)=>$(link).attr('href')).get();
 assert.deepEqual(links.slice(0,3),['./legal/evidence/gazette-3514.pdf#page=2','./legal/evidence/gazette-3514.pdf#page=2','./legal/evidence/gazette-3515.pdf#page=2']);
 for(const link of [...links,'./legal/evidence/gazette-3511.pdf'])assert.ok(existsSync(new URL('../dist/'+link.split('#')[0],import.meta.url)));
});

test('Recent amendment index lists all thirteen enactments and links each row to actual text',()=>{
 const $=load(renderEvidenceHub(bundle));
 const rows=$('.law-recent-amendment-index tbody tr');
 assert.deepEqual(rows.map((_,row)=>Number($(row).attr('data-amendment'))).get(),Array.from({length:13},(_,i)=>280+i));
 for(const row of rows){
  const href=$(row).find('a[href^="./legal/"]').attr('href');
  assert.ok(existsSync(new URL('../dist/'+href.split('#')[0],import.meta.url)));
  const sections=$(row).find('a[href^="#ordinance/"]').map((_,link)=>decodeURIComponent($(link).attr('href').split('/')[1])).get();
  assert.ok(sections.length&&sections.every(id=>law.entries.some(entry=>entry.id===id)));
 }
});

test('Amendment download mirrors the index and includes portable source links',()=>{
 const $=load(renderEvidenceHub(bundle));
 assert.equal($('[data-evidence-download="amendments"]').length,1);
 const rows=recentAmendmentRows('https://example.test/mas/');
 assert.deepEqual(rows.slice(1).map(row=>row[0]),$('.law-recent-amendment-index tr[data-amendment]').map((_,row)=>Number($(row).attr('data-amendment'))).get());
 assert.ok(rows.slice(1).every(row=>row[6].startsWith('https://example.test/mas/legal/')&&row[7].startsWith('https://fs.knesset.gov.il/')));
 assert.match(rows.find(row=>row[0]===290)[5],/2025 law/);
 assert.ok(rows.find(row=>row[0]===291)[8].includes('#ordinance/'));
});
