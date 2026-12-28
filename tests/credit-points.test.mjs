import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {childPoints,combatantPoints,reservePointsBySchedule,selectedPoints,pointNotes,compareChildCreditSchedules} from '../dist/credit-points.mjs';
import {calculate} from '../dist/tax.mjs';
// Tax Authority instruction 7/2025 PDF page 12 and 2024 annual guide PDF page 64.
const ages=[[0,2.5,2.5],[1,4.5,4.5],[2,4.5,4.5],[3,3.5,3.5],[4,2.5,2.5],[5,2.5,2.5],[6,2,1],[12,2,1],[13,2,1],[17,2,1],[18,.5,0],[19,0,0]];
test('Child-credit comparison preserves the 2022–2023 age bands and both 2024 changes',()=>{
 const earlier=[[1.5,1.5],[2.5,2.5],[2.5,2.5],[2.5,2.5],[2.5,2.5],[2.5,2.5],[2,1],[2,1],[1,0],[1,0],[.5,0],[0,0]];
 const increases=[1,2,2,1,0,0,0,0,1,1,0,0];
 ages.forEach(([age,first,second],i)=>{
  assert.deepEqual(compareChildCreditSchedules(age),{historical:earlier[i],current:[first,second],difference:[increases[i],increases[i]]});
 });
 for(const age of [-1,20,1.5,NaN,'13'])assert.throws(()=>compareChildCreditSchedules(age),RangeError);
});
for(const year of [2024,2025,2026])test(`Official child-table age boundaries, both allocations, tax year ${year}`,()=>{for(const [age,a,b] of ages){assert.equal(childPoints({year,birthYear:year-age,allocation:'column1'}).points,a);assert.equal(childPoints({year,birthYear:year-age,allocation:'column2'}).points,b);assert.equal(childPoints({year,birthYear:year-age,allocation:'both'}).points,a+b);}});
test('2024 combines the official child table and a 2022 graduate’s verified 2024 election',async()=>{
 const p=selectedPoints({year:2024,base:2.75,scopeVerified:true,
  children:[{birthYear:2024,allocation:'column1',election:'defer',motherElectionVerified:true}],
  study:{eligibilityVerified:true,coordinationVerified:true,claims:[{kind:'bachelor',completionYear:2022,studyYears:3,startRule:'following'}]}});
 assert.equal(p.childTotal,1.5);
 assert.equal(p.studyPoints,1);
 assert.equal(p.total,5.25);
 assert.equal(p.annualMaximum,15246);
 assert.match(pointNotes(p),/Guides_IncomeTax_da-2024\.pdf#page=64/);
 assert.doesNotMatch(pointNotes(p),/2025 return code/);
 const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
 assert.match(html,/<select id="pointsYear">[^<]*(?:<option[^>]+>[^<]+<\/option>)*<option value="2024">2024<\/option>/);
});
test('A maternal election moves exactly one point between consecutive years, including both-column cases',()=>{for(const allocation of ['column1','column2','both']){const a=childPoints({year:2025,birthYear:2025,allocation,election:'defer',motherElectionVerified:true}),b=childPoints({year:2026,birthYear:2025,allocation,election:'receive',motherElectionVerified:true});assert.equal(a.adjustment,-1);assert.equal(b.adjustment,1);assert.equal(a.points+b.points,a.ordinary+b.ordinary);}});
test('A deferral is not allowed in an arbitrary year or without verification',()=>{for(const args of [{birthYear:2024,election:'defer',motherElectionVerified:true},{birthYear:2026,election:'receive',motherElectionVerified:true},{birthYear:2026,election:'defer'},{birthYear:2025,election:'receive',motherElectionVerified:'true'}])assert.throws(()=>childPoints({year:2026,allocation:'column1',...args}),RangeError);});
// Independently transcribed from the 16 December 2025 instruction, PDF p.1.
const reserveRows=[[0,29,0],[30,39,.5],[40,49,.75],[50,54,1],[55,59,1.25],[60,64,1.5],[65,69,1.75],[70,74,2],[75,79,2.25],[80,84,2.5],[85,89,2.75],[90,94,3],[95,99,3.25],[100,104,3.5],[105,109,3.75],[110,365,4]];
test('Every official 2026 combatant-table interval and all qualifying day counts agree',()=>{for(const [from,to,points] of reserveRows)for(let days=from;days<=to;days++){const p=combatantPoints({year:2026,days,certificateVerified:true});assert.equal(p.points,points);assert.equal(p.serviceYear,2025);}});
test('Enacted reserve schedules differ at their thresholds and reach the cap at different day counts',()=>{
 for(const [days,temporary,ordinary] of [[19,0,0],[20,0,.75],[24,0,.75],[25,0,1],[29,0,1],[30,.5,1.25],[40,.75,1.75],[50,1,2.25],[75,2.25,3.5],[84,2.5,3.75],[85,2.75,4],[109,3.75,4],[110,4,4]]){
  assert.equal(reservePointsBySchedule(days,'temporary'),temporary);
  assert.equal(reservePointsBySchedule(days,'ordinary'),ordinary);
 }
});
test('Temporary rule does not leak the ordinary 20-day formula or start in tax year 2025',()=>{assert.equal(combatantPoints({year:2026,days:25,certificateVerified:true}).points,0);for(const year of [2024,2025,2027,2028])assert.throws(()=>combatantPoints({year,days:75,certificateVerified:true}),RangeError);assert.throws(()=>combatantPoints({year:2026,days:75}),RangeError);});
test('All financial/date/category input constraints reject unsupported or ambiguous values',()=>{for(const days of [NaN,Infinity,-1,.5,366,'75',null])assert.throws(()=>combatantPoints({year:2026,days,certificateVerified:true}),RangeError);for(const args of [{year:2023},{birthYear:2027},{birthYear:2024.5},{birthYear:1899},{allocation:'unknown'},{election:'invented'}])assert.throws(()=>childPoints({year:2026,birthYear:2026,allocation:'column1',...args}),RangeError);});
test('Selected components add once, exclude the family bonus, and identify incomplete entitlement',()=>{const p=selectedPoints({year:2026,base:2.75,children:[{birthYear:2024,allocation:'column1'},{birthYear:2018,allocation:'column1'}],scopeVerified:true});assert.equal(p.childTotal,6.5);assert.equal(p.total,9.25);assert.equal(p.monthlyMaximum,2238.5);assert.equal(p.annualMaximum,26862);assert.equal(p.completeEntitlement,false);const sole=selectedPoints({children:[{birthYear:2026,allocation:'both'}],scopeVerified:true});assert.equal(sole.childTotal,5);assert.equal(sole.total,7.25);});
test('Base, children and certified reserve components reconcile with their nominal values',()=>{const p=selectedPoints({reserve:{days:75,certificateVerified:true},children:[{birthYear:2024,allocation:'column2'}],scopeVerified:true});assert.equal(p.total,9);assert.equal(p.monthlyMaximum,2178);assert.equal(p.annualMaximum,26136);assert.equal(p.reservePoints,2.25);});
test('The salary effect is limited by income tax, leaving insurance and pension unchanged',()=>{const base=calculate({salary:10000,points:2.75}),next=calculate({salary:10000,points:9.25});assert.equal(next.income,0);assert.ok(next.net-base.net<6.5*242);assert.ok(Math.abs(next.net-base.net-base.income)<1e-9);for(const k of ['national','health','pension'])assert.equal(next[k],base[k]);});
test('Selected totals replace the base rather than adding existing points, and require the review gate',()=>{const p=selectedPoints({base:2.25,reserve:{days:75,certificateVerified:true},scopeVerified:true});assert.equal(p.total,4.5);for(const args of [{scopeVerified:false},{base:4.5},{children:{}},{children:Array(21).fill({birthYear:2024,allocation:'column1'})},{year:2025,reserve:{days:75,certificateVerified:true}}])assert.throws(()=>selectedPoints({scopeVerified:true,...args}),RangeError);});
test('Exports preserve elections, service year, excluded components and preparation limits',()=>{const p=selectedPoints({base:2.75,children:[{birthYear:2026,allocation:'column1',election:'defer',motherElectionVerified:true}],reserve:{days:75,certificateVerified:true},scopeVerified:true}),out=pointNotes(p);for(const text of ['2026','born 2026','adjustment -1','75 certified qualifying days in 2025','not a determination of complete entitlement','Extra family/maintenance','files nothing','same points twice'])assert.ok(out.includes(text),text);assert.ok(out.includes('\r\n'));});
test('Captured official numerical-source PDFs retain their original byte hashes',async()=>{const sources=JSON.parse(await readFile(new URL('../research/credits/sources.json',import.meta.url),'utf8'));for(const s of sources){const bytes=await readFile(new URL('../research/credits/'+s.file,import.meta.url));assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert.equal(bytes.length,s.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),s.sha256);}});
