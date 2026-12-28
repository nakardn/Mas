import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {studyCredit} from '../dist/study-credit.mjs';
import {selectedPoints,pointNotes} from '../dist/credit-points.mjs';
import {calculate} from '../dist/tax.mjs';
import {filterOrdinance} from '../dist/ordinance-model.mjs';
import {bindStudyFields} from '../dist/study-fields.mjs';
import {load} from 'cheerio';
const first={kind:'bachelor',completionYear:2024,studyYears:3,startRule:'next'},base={year:2026,claims:[first],eligibilityVerified:true,coordinationVerified:true};
const law=JSON.parse(await readFile(new URL('../dist/legal/ordinance.json',import.meta.url),'utf8'));
test('direct doctorate exposes both individual stages and gives the 2025 return code for an active stage',()=>{
 const original=globalThis.document;
 let html;
 globalThis.document={createElement:()=>({}),getElementById:()=>({closest:()=>({}),insertBefore(field){html=field.innerHTML;throw Error('Captured study form');}})};
 try{assert.throws(bindStudyFields,/Captured study form/);}finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
 const $=load(html);
 for(const value of ['directFirst','directDoctoral','direct'])assert.equal($(`#studyRoute option[value="${value}"]`).length,1);
 for(const [kind,code,points] of [['directFirst',1,1],['directDoctoral',4,.5]]){
  const study={...base,claims:[{...first,kind}]};
  const selected=selectedPoints({year:2025,study,scopeVerified:true});
  assert.equal(selected.study.phases.length,1);
  assert.equal(selected.studyPoints,points);
  assert.match(pointNotes(selected),new RegExp(`2025 return code ${code}`));
  assert.doesNotMatch(pointNotes(selectedPoints({year:2026,study,scopeVerified:true})),/2025 return code/);
  assert.doesNotMatch(pointNotes(selectedPoints({year:2025,study:{...study,claims:[{...first,kind,completionYear:2025}]},scopeVerified:true})),/2025 return code/);
 }
});
test('the temporary direct-doctorate rules give one elected year for each stage',()=>{
 const early={...first,kind:'directFirst',completionYear:2019,startRule:'next'};
 const late={kind:'directDoctoral',completionYear:2022,startRule:'following'};
 const r=studyCredit({...base,year:2024,claims:[early,late]});
 assert.deepEqual(r.calendar,[{year:2020,points:1},{year:2024,points:.5}]);
 assert.equal(r.annualNominal,1452);
 assert.equal(r.phases[1].filingCode2025,null);
 assert.equal(studyCredit({...base,year:2024,claims:[{...late,startRule:'next'}]}).points,0);
});
test('mixed direct-doctorate completions require verification and retain separate credit windows',()=>{
 const firstStage={...first,kind:'directFirst',completionYear:2022,startRule:'following'};
 const doctoralStage={kind:'directDoctoral',completionYear:2023,startRule:'next'};
 const p={...base,year:2024,claims:[firstStage,doctoralStage]};
 assert.throws(()=>studyCredit(p),/opposite sides/);
 const result=studyCredit({...p,mixedDirectCohortVerified:true});
 assert.deepEqual(result.calendar,[{year:2024,points:1.5},{year:2025,points:.5}]);
 assert.equal(result.annualNominal,4356);
 assert.throws(()=>studyCredit({...p,mixedDirectCohortVerified:true,claims:[firstStage,{...doctoralStage,startRule:'following'}]}),/pre-2023/);
});
test('Constructed restored first-degree calendar preserves actual study-year count and the three-year ceiling',()=>{const r=studyCredit(base);assert.deepEqual(r.calendar,[{year:2025,points:1},{year:2026,points:1},{year:2027,points:1}]);assert.equal(r.points,1);assert.equal(r.annualNominal,2904);assert.equal(studyCredit({...base,claims:[{...first,completionYear:2023,studyYears:2}]}).points,0);assert.equal(studyCredit({...base,claims:[{...first,studyYears:20}]}).calendar.length,3);});
test('Master duration is capped at two and independent first/second entitlements can overlap',()=>{const master={kind:'master',completionYear:2024,studyYears:2,startRule:'next'};assert.equal(studyCredit({...base,claims:[master]}).points,.5);assert.equal(studyCredit({...base,claims:[{...master,studyYears:1}]}).points,0);assert.equal(studyCredit({...base,claims:[first,master]}).points,1.5);});
test('Published 2024 payroll example retains the 2022-completer elected 2024 calendar without moving it to current year',()=>{const r=studyCredit({...base,claims:[{...first,completionYear:2022,startRule:'following'}]});assert.deepEqual(r.calendar,[{year:2024,points:1}]);assert.equal(r.points,0);assert.equal(r.unusedPointCarryForward,false);assert.equal(r.legalDeadline,null);});
test('Qualifying internship shifts first/second duration to end-year plus one without another free delay',()=>{const c={...first,completionYear:2023,startRule:'internship',internshipStartYear:2024,internshipEndYear:2025,internshipVerified:true};assert.equal(studyCredit({...base,claims:[c]}).points,1);assert.equal(studyCredit({...base,claims:[c]}).phases[0].startYear,2026);assert.equal(studyCredit({...base,claims:[{...c,completionYear:2022,internshipStartYear:2023}]}).calendar.length,1);for(const change of [{internshipStartYear:2025},{internshipEndYear:2023},{internshipEndYear:2027},{internshipVerified:false},{kind:'professional'},{kind:'medicine'}])assert.throws(()=>studyCredit({...base,claims:[{...c,...change}]}));});
test('Medical calendar is three full then two half points, while old medical has its distinct elected pair',()=>{const c={kind:'medicine',completionYear:2023,startRule:'next'};assert.deepEqual(studyCredit({...base,claims:[c]}).calendar.map(c=>c.points),[1,1,1,.5,.5]);const old=studyCredit({...base,year:2025,claims:[{...c,completionYear:2022,startRule:'following'}]});assert.equal(old.points,.5);assert.deepEqual(old.calendar,[{year:2024,points:1},{year:2025,points:.5}]);});
test('Direct doctorate keeps two modern completion events rather than an automatic consecutive five-year block',()=>{const r=studyCredit({...base,claims:[{...first,kind:'directFirst',completionYear:2023},{kind:'directDoctoral',completionYear:2026,startRule:'next'}]});assert.equal(r.phases[0].startYear,2024);assert.equal(r.phases[1].startYear,2027);assert.deepEqual(r.phases[1].calendar,[{year:2027,points:.5},{year:2028,points:.5}]);assert.equal(r.points,1);assert.throws(()=>studyCredit({...base,claims:[{...first,kind:'directFirst',completionYear:2013}]}));assert.throws(()=>studyCredit({...base,claims:[{...first,kind:'directFirst',completionYear:2025},{kind:'directDoctoral',completionYear:2024,startRule:'next'}]}));});
test('Certificate periods use the verified 2018+ cohort and cannot stack with academic relief',()=>{const c={...first,kind:'professional',studyYears:2};assert.equal(studyCredit({...base,claims:[c]}).points,1);assert.equal(studyCredit({...base,claims:[{...c,completionYear:2022,startRule:'following'}]}).points,0);assert.throws(()=>studyCredit({...base,claims:[{...c,completionYear:2017}]}));assert.throws(()=>studyCredit({...base,claims:[first,c]}));});
test('Unsupported combinations, false confirmations, future/malformed years and fractional eligible counts fail explicitly',()=>{for(const change of [{year:2023},{year:'2026'},{eligibilityVerified:1},{coordinationVerified:false},{claims:[]},{claims:[first,first]},{claims:[first,{kind:'medicine',completionYear:2024,startRule:'next'}]}])assert.throws(()=>studyCredit({...base,...change}));for(const change of [{completionYear:2027},{completionYear:'2024'},{studyYears:1.5},{studyYears:0},{studyYears:NaN},{kind:'unknown'},{startRule:'following'},{startRule:'choose-any-year'}])assert.throws(()=>studyCredit({...base,claims:[{...first,...change}]}));});
test('Selected points add study components once and preserve zero-tax floors and unchanged insurance/pension',()=>{const p=selectedPoints({year:2026,base:2.25,scopeVerified:true,study:{claims:[first],eligibilityVerified:true,coordinationVerified:true}});assert.equal(p.total,3.25);assert.equal(p.studyPoints,1);assert.match(pointNotes(p),/Study: First academic degree/);const before=calculate({salary:18000,points:2.25}),after=calculate({salary:18000,points:p.total});assert.ok(Math.abs(before.income-after.income-242)<1e-9);for(const k of ['pension','national','health'])assert.equal(before[k],after[k]);assert.equal(calculate({salary:2000,points:p.total}).income,0);assert.equal(p.completeEntitlement,false);});
test('Study calculation does not mutate frozen source records or infer a complete claim/refund',()=>{const claims=Object.freeze([Object.freeze(first)]),r=studyCredit({...base,claims});assert.equal(r.completeEntitlement,false);assert.ok(!('refund' in r));assert.equal(claims[0].completionYear,2024);});
test('Three annotated repeal markers remain preserved but enter the historical filter correctly',()=>{for(const n of ['105יא','105טו','105יט']){const e=law.entries.find(e=>e.number===n);assert.equal(e.legalStatus,'repealed');assert.match(e.html,/law-note/);assert.match(e.text,/תיקון/);assert.ok(filterOrdinance(law,{status:'historical'}).includes(e));}assert.equal(law.entries.filter(e=>e.partId==='part-08'&&e.legalStatus==='text').length,0);});
test('Five study-source and eleven recent-currency records retain exact bytes and hashes',async()=>{for(const folder of ['study-credit','currency-audit']){const m=JSON.parse(await readFile(new URL(`../research/${folder}/sources.json`,import.meta.url),'utf8'));assert.equal(m.documents.length,folder==='study-credit'?5:11);for(const d of m.documents){const bytes=await readFile(new URL('../'+d.file,import.meta.url));assert.equal(bytes.length,d.bytes,d.file);assert.equal(createHash('sha256').update(bytes).digest('hex'),d.sha256,d.file);}}});
