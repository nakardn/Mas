import {statutoryPartReference} from '../dist/legal-structure.mjs';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {validateEvidence,verificationIndex} from '../dist/legal-evidence-model.mjs';
import {appendLegalFollowups} from './legal-followups.mjs';
const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root)),json=async path=>JSON.parse(await read(path)),digest=b=>createHash('sha256').update(b).digest('hex');
const ordinanceBytes=await read('dist/legal/ordinance.json'),law=JSON.parse(ordinanceBytes),sources={},reviews=new Map(),inputManifest=[];
await mkdir(new URL('dist/legal/evidence/',root),{recursive:true});
const retainedActs={'amendment275':'gazette-3336.pdf','amendment274':'gazette-3287.pdf','capital-statement-order2026':'capital-statement-order-2026.pdf','capital-statement-rules2026':'capital-statement-rules-2026.pdf','amendment277':'amendment-277.pdf','amendment150':'gazette-2054.pdf','amendment279':'gazette-3384.pdf','amendment147':'amendment-147.pdf','amendment201':'amendment-201.pdf','amendment273':'amendment-273.pdf','amendment266':'amendment-266.pdf','amendment272':'amendment-272.pdf','amendment276':'amendment-276.pdf','amendment132':'amendment-132.pdf','amendment134':'gazette-1892.pdf','designs-enactment':'designs-law-2017.pdf','designs-law-2017':'designs-law-2017.pdf'};
const names={'amendment266':'Final Amendment 266 · selected NI-refund application','combatant-guidance':'Tax Authority · 16 December 2025 combatant credit guidance','form119':'Form 119 · actual November 2024 revision','amendment272':'Final Amendment 272 · selected newcomer and reporting transition clauses','amendment276':'Final Amendment 276 · capital-source additional tax and indexation freeze','surcharge-5-2025':'Tax Authority Instruction 5/2025 · additional tax','compounding-2024':'Tax Authority · 2024 compounding decisions, selected introduction','disclosure-procedure-2025':'2025 voluntary-disclosure procedure · captured version','6111-guidance':'Form 6111 · 2025-and-later explanatory guide','recreation-guidance':'Tax Authority · 14 May 2025 recreation-pay guidance','ordinance-official':'Income Tax Ordinance · official-hosted consolidation','official-consolidation':'Income Tax Ordinance · official-hosted consolidation','structured-snapshot':'Unofficial structured reading copy · revision 3080806','raw-wikitext':'Unofficial raw source · revision 3080806','amendment132':'Final Amendment 132 · selected insertion and commencement clauses','amendment134':'Gazette 1892 · selected 2003 amendment and commencement','designs-enactment':'Final Designs Law 2017 · tax amendment and commencement','designs-law-2017':'Final Designs Law 2017 · tax amendment and commencement','circular07-2017':'Historical Circular 07/2017 · selected version-limited guidance','payroll-2026':'April 2026 payroll booklet · selected reference rows','circular-2-2022':'Circular 2/2022 · updated 7 April 2024','reserve-update-2024':'8 April 2024 notice · reserve-benefit attribution','form2604':'Form 2604 · actual July 2021 revision'};
const readable=t=>String(t).replace(/\b(\d{3}[A-H])([a-z]{2,})/g,'$1 $2').replace(/([A-Z]{2,})([a-z]{2,})/g,'$1 $2').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/([A-Za-z])(\d)/g,'$1 $2').replace(/(\d)([A-Za-z]{2,})/g,'$1 $2').replace(/\b(3[2-9]|[4-9]\d|\d{3}) ([A-H])([a-z]{2,})/g,'$1$2 $3');
const rawDescribe=v=>{if(typeof v==='string')return v;if(!v||typeof v!=='object')return String(v);const ref=v.ref||v.reference||v.actSection||v.clause||'';const finding=v.finding||v.detail||v.check||v.observation||v.text||v.result||'';if(v.structured||v.official)return `${ref}${v.kind?' · '+v.kind:''}: reading copy — ${v.structured||'not specified'}; official reference — ${v.official||'not specified'}. ${v.impact||finding}`;return `${ref?ref+': ':''}${finding}${v.sourceId?' ['+(names[v.sourceId]||v.sourceId)+((v.pdfPages||v.pages)?.length?' · PDF '+(v.pdfPages||v.pages).join(', '):'')+']':''}`;};
const describe=v=>readable(rawDescribe(v));
for(const group of ['charge','source','timing','rates','offences','administration','exemptions','deductions','credits','entities','international','business','capital','restructuring','representative','schedules','definitions','returns','assessment','withholding','collection']){
 const folder='research/legal-review-'+group,sourcePath=folder+'/sources.json',reviewPath=folder+'/reviews.json',inventory=await json(sourcePath),input=await json(reviewPath);
 inputManifest.push({path:sourcePath,sha256:digest(await read(sourcePath))},{path:reviewPath,sha256:digest(await read(reviewPath))});
 for(const s of inventory.sources){const bytes=await read(s.path);if(bytes.length!==s.bytes||digest(bytes)!==s.sha256)throw Error('Source bytes changed: '+s.path);if(s.id==='official-extraction'&&s.url===null)continue;sources[group+'/'+s.id]={title:readable(s.title||names[s.id]||s.id),url:s.url,bytes:s.bytes,sha256:s.sha256,readScope:readable(s.readScope),capture:readable(s.capture||s.retrieval||'')};const out=sources[group+'/'+s.id];if(retainedActs[s.id]){const name=retainedActs[s.id];await copyFile(new URL(s.path,root),new URL('dist/legal/evidence/'+name,root));out.referenceCopy='./legal/evidence/'+name;}else if(['ordinance-official','official-consolidation'].includes(s.id))out.referenceCopy='./legal/income-tax-ordinance-btl.pdf';}
 for(const proof of inventory.renderedProofs||inventory.proofs||[]){const bytes=await read(proof.path);if(bytes.length!==proof.bytes||digest(bytes)!==proof.sha256)throw Error('Rendered evidence changed: '+proof.path);}
 for(const r of (Array.isArray(input)?input:input.reviews)){
  const entry=law.entries.find(e=>e.id===r.id&&e.number===r.number);if(!entry||reviews.has(r.id))throw Error('Unknown or duplicate section comparison.');
  const textHash=r.snapshotTextSha256||r.capturedTextSha256;if(textHash&&textHash!==digest(entry.text))throw Error('Compared section text changed: '+r.id);
  if(r.snapshotHtmlSha256&&r.snapshotHtmlSha256!==digest(entry.html))throw Error('Compared section HTML changed: '+r.id);
  const clauses=r.checks||r.clauses,checks=clauses.map(c=>({clause:c.clause||c.ref||c.reference,finding:readable(c.finding||c.detail||c.check||[c.name,c.observation].filter(Boolean).join('. ')),result:c.result||'compared'}));
  const observations=[...(r.observations||[]),...(r.sourceDifferences||[]),...(r.temporalDifferences||[]),...(r.differences||[])].map(describe);
  const amendmentRaw=r.amendmentChecks||r.amendmentsChecked||[],amendmentChecks=amendmentRaw.map(describe);
  const ids=new Set((r.sourceIds||r.sources||[]).map(v=>typeof v==='string'?v:v.id||v.sourceId));
  // Include the actual supplementary sources whose findings appear in the record.
  const serialized=JSON.stringify(r);for(const s of inventory.sources)if(serialized.includes('"'+s.id+'"'))ids.add(s.id);
  const sourceIds=[...ids].filter(Boolean).map(id=>group+'/'+id);for(const id of sourceIds)if(!sources[id])throw Error('Unknown review source '+id);
  const result=r.result||(typeof r.textComparison==='string'?r.textComparison:r.textComparison?.status);
  reviews.set(r.id,{textStatus:result,review:{checked:r.checked||input.checked,summary:readable(r.summary),comparisonMeaning:r.comparisonMeaning||r.textComparison?.scope||r.comparisonMethod||input.scope,pdfPages:r.pdfPages||r.officialPdfPages||r.pages,checks,observations:[...new Set(observations)],amendmentChecks,pending:r.pending.map(readable),sources:sourceIds,textSha256:digest(entry.text),htmlSha256:digest(entry.html),researchRecord:reviewPath}});
 }
}
const target=law.entries;if(target.length!==reviews.size||target.some(e=>!reviews.has(e.id)))throw Error('The declared source chapter comparison batches are incomplete.');
const officialBytes=await read('dist/legal/income-tax-ordinance-btl.pdf');
const bundle={schemaVersion:1,checked:'2026-11-30',scope:'Every canonical entry has an evidence row. Every captured numbered provision and schedule now has a bounded comparison record, including explicitly unresolved results. All source parts are represented. No current-law certificate or complete legal, effective-date or regulations review is claimed.',snapshot:{revision:law.meta.sourceRevision.revid,revisionTimestamp:law.meta.sourceRevision.timestamp,rawSha256:law.meta.snapshotSha256,structuredSha256:digest(ordinanceBytes),officialSha256:digest(officialBytes),officialAmendment:292,officialAmendmentDate:'2026-06-08'},sources,entries:law.entries.map(e=>({id:e.id,number:e.number,titleHe:e.titleHe,partId:e.partId,statutoryPart:statutoryPartReference(law.parts.find(p=>p.id===e.partId)),legalStatus:e.legalStatus,orientationPage:EXPLANATIONS[e.number||e.id]?.pdfPage||null,...(reviews.get(e.id)||{textStatus:'pending'}),comprehensiveLegalReview:'pending',comprehensiveEffectiveDateReview:'pending',comprehensiveRegulationsReview:'pending'}))};
await appendLegalFollowups(bundle,law,root,inputManifest,readable);
for (const checked of ['2026-11-17', '2026-11-20', '2026-11-23', '2026-11-26', '2026-11-30']) {
 const registerPath = `research/ordinance/knesset-register-${checked}.json`;
 const registerBytes = await read(registerPath);
 const register = JSON.parse(registerBytes);
 const latestPublication = register.LatestPublicationDate?.slice(0, 10);
 if (register.IsraelLawID !== 2000944 || !/^\d{4}-\d{2}-\d{2}$/.test(latestPublication)) {
  throw new Error('Invalid Knesset Ordinance register capture: ' + registerPath);
 }
 const sha256 = digest(registerBytes);
 const sourceId = 'ordinance/knesset-register-' + checked;
 inputManifest.push({path:registerPath,sha256});
 sources[sourceId] = {
  title:'Knesset National Legislation Database · Income Tax Ordinance',
  url:'https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_IsraelLaw(2000944)?$format=json',
  bytes:registerBytes.length,
  sha256,
  readScope:'LatestPublicationDate for law 2000944.',
  capture:`Official Knesset API response retrieved on ${checked}.`,
  format:'json',
  checked,
  latestPublication,
 };
 if (!bundle.snapshot.registerCheck || checked > bundle.snapshot.registerCheck.checked) {
  bundle.snapshot.registerCheck = {checked, latestPublication, sourceId};
 }
}
sources['ordinance/amendment264'] = {
 ...sources['credits/amendment266'],
 title:'Gazette 3045 · Amendment 264',
 readScope:'PDF 17–18, §§12(3) and 13 on the sole-dwelling deduction and its application from tax year 2023.',
 capture:'Original Knesset Gazette PDF. Printed pages 163–164 were visually checked.',
};
const timelinePath = 'research/ordinance/amendment-dates.json';
const timelineBytes = await read(timelinePath);
const { checked: timelineChecked, timelines } = JSON.parse(timelineBytes);
inputManifest.push({ path: timelinePath, sha256: digest(timelineBytes) });
const entriesByNumber = new Map(bundle.entries.filter(entry => entry.number).map(entry => [entry.number, entry]));
for (const { sections, checked = timelineChecked, ...timeline } of timelines) {
 for (const number of sections) {
  const entry = entriesByNumber.get(number);
  if (!entry?.review || entry.amendmentDates) throw new Error('Unknown or duplicate amendment timeline section: ' + number);
  entry.amendmentDates = {
   ...timeline,
   checked,
   textSha256: entry.review.textSha256,
   htmlSha256: entry.review.htmlSha256,
  };
 }
}
const versionPath = 'research/ordinance/statutory-version-checks.json';
const versionBytes = await read(versionPath);
inputManifest.push({path:versionPath,sha256:digest(versionBytes)});
const entriesById = new Map(bundle.entries.map(entry => [entry.id, entry]));
const { chains, checks } = JSON.parse(versionBytes);
for (const { id, chain, enactmentPages, ...versionCheck } of checks) {
 const entry = entriesById.get(id);
 if (!entry?.review || entry.versionCheck) throw new Error('Unknown or duplicate statutory version check: ' + id);
 if (!Object.hasOwn(chains, chain)) throw new Error('Unknown statutory version check chain: ' + chain);
 const { enactment, laterAmendmentsFrom, ...shared } = chains[chain];
 let timeline = shared;
 if (laterAmendmentsFrom) {
  const origin = chains[laterAmendmentsFrom];
  if (!Array.isArray(origin?.subsequent)) throw new Error('Unknown later amendment source: ' + laterAmendmentsFrom);
  const { checked, registerSourceId, throughAmendment, subsequent } = origin;
  timeline = { checked, registerSourceId, throughAmendment,
   subsequent: subsequent.filter(group => group.numbers[0] > enactment.number) };
 }
 entry.versionCheck = { ...timeline, ...versionCheck, enactment: { ...enactment, pdfPages: enactmentPages } };
}
validateEvidence(bundle,law);await writeFile(new URL('dist/legal/review-records.json',root),JSON.stringify(bundle,null,2)+'\n');
await writeFile(new URL('dist/legal/verification-index.json',root),JSON.stringify(verificationIndex(bundle))+'\n');
await writeFile(new URL('research/ordinance/text-review-build-inputs.json',root),JSON.stringify({checked:bundle.checked,inputs:inputManifest,output:'dist/legal/review-records.json',outputSha256:digest(await read('dist/legal/review-records.json')),reviewedSections:target.map(e=>e.number)},null,2)+'\n');
console.log(`Evidence inventory: ${bundle.entries.length} canonical records, ${reviews.size} dedicated text comparisons, ${bundle.entries.filter(e=>e.textStatus==='difference').length} records with source differences. Comprehensive reviews remain pending.`);
