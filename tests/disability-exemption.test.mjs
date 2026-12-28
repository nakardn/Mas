import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {disabilityEarnedLedger,disabilityMonthlyBenefitCeiling,disabilityCombinedIncome,disabilityMixedIncomeRecord} from '../dist/disability-exemption.mjs';
import {disabilityRows} from '../dist/disability-workspace.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} differs from ${b}`);
const long=p=>disabilityEarnedLedger({scopeVerified:true,periodType:'long',category:'ordinary',years:[{year:2026,coveredDays:365,annualIncome:500000}],priorExempt:0,...p});
const short=p=>disabilityEarnedLedger({scopeVerified:true,periodType:'exact',category:'ordinary',approvedDays:185,years:[{year:2026,coveredDays:185,annualIncome:200000}],priorExempt:0,...p});
const combined=p=>disabilityCombinedIncome({year:2026,category:'ordinary',scopeVerified:true,earned:0,other:0,injuryInterest:0,...p});
test('The ordinary combined ceiling is shared by personal-exertion income and other qualifying income',()=>{
 const r=combined({earned:50000,other:40000});
 assert.equal(r.combinedCeiling,81960);
 assert.equal(r.earnedExempt,50000);
 assert.equal(r.otherExempt,31960);
 assert.equal(r.otherRemaining,8040);
 assert.equal(r.totalExempt,81960);
 assert.equal(combined({earned:81960,other:40000}).otherExempt,0);
 near(combined({earned:81959.99,other:1}).otherExempt,.01);
 assert.equal(combined({earned:700000,other:40000,category:'benefit'}).earnedExempt,684000);
});
test('The injury-funded interest route uses the year’s higher combined ceiling and holds mixed sources for review',()=>{
 for(const [year,ceiling] of [[2022,309960],[2023,326280],[2024,337200],[2025,337200],[2026,337200]]){
  const r=combined({year,earned:200000,injuryInterest:180000});
  assert.equal(r.status,'injury');
  assert.equal(r.combinedCeiling,ceiling);
  assert.equal(r.otherExempt,ceiling-200000);
  assert.equal(r.totalExempt,ceiling);
  assert.equal(combined({year,earned:ceiling,injuryInterest:100}).otherExempt,0);
 }
 assert.deepEqual(combined({earned:200000,other:20000,injuryInterest:180000}),{status:'mixed',earnedCeiling:445200,earnedExempt:200000});
 for(const change of [{scopeVerified:false},{year:2021},{category:'unknown'},{other:-1},{injuryInterest:Infinity},{earned:'200000'}])assert.throws(()=>combined(change),RangeError);
});
test('A mixed §9(5) record reconciles a confirmed allocation with exact balances and the combined ceiling',()=>{
 const input={year:2025,category:'ordinary',scopeVerified:true,earned:50000,other:35000.01,injuryInterest:300000.25};
 const allocation={earned:50000,other:31960,injuryInterest:255240,verified:true};
 const result=disabilityMixedIncomeRecord(input,allocation);
 assert.deepEqual(result,{rows:[
  {source:'earned',income:50000,exempt:50000,remaining:0},
  {source:'other',income:35000.01,exempt:31960,remaining:3040.01},
  {source:'injuryInterest',income:300000.25,exempt:255240,remaining:44760.25},
 ],totalExempt:337200,totalRemaining:47800.26});
 assert.throws(()=>disabilityMixedIncomeRecord(input,{...allocation,verified:false}),/Confirm/);
 assert.throws(()=>disabilityMixedIncomeRecord(input,{...allocation,other:35000.02}),/exceeds the income/);
 assert.throws(()=>disabilityMixedIncomeRecord(input,{...allocation,injuryInterest:255240.01}),/combined ceiling/);
 assert.throws(()=>disabilityMixedIncomeRecord(input,{...allocation,other:.001}),/agorot/);
 assert.throws(()=>disabilityMixedIncomeRecord({...input,other:0},allocation),/both other income/);
 assert.equal(disabilityMixedIncomeRecord({...input,earned:500000},{earned:445200,other:0,injuryInterest:0,verified:true}).totalExempt,445200);
});
test('The full-year monthly-benefit comparison uses the published pair for each supported year',()=>{
 for(const [year,ordinary,benefit] of [[2022,409200,628800],[2023,430800,661200],[2024,445200,684000],[2025,445200,684000],[2026,445200,684000]]){
  for(let months=0;months<=12;months++){
   const r=disabilityMonthlyBenefitCeiling(year,months);
   assert.equal(r.ordinaryMonths,12-months);
   assert.equal(r.benefitMonths,months);
   assert.equal(r.ceiling,ordinary+(benefit-ordinary)*months/12);
   assert.equal(r.ceiling,r.ordinaryShare+r.benefitShare);
  }
 }
 for(const year of [2021,2027,'2026'])assert.throws(()=>disabilityMonthlyBenefitCeiling(year,6),RangeError);
 for(const months of [-1,13,1.5,'6'])assert.throws(()=>disabilityMonthlyBenefitCeiling(2026,months),RangeError);
});
test('Constructed full-year ordinary and specified-benefit components use the verified actual categories',()=>{near(long().totalExempt,445200);near(long().totalRemaining,54800);near(long({category:'benefit',years:[{year:2025,coveredDays:365,annualIncome:700000}]}).totalExempt,684000);assert.equal(long().medicalQualificationDetermined,false);assert.equal(long().approved,false);assert.equal(long().taxCalculated,false);});
test('The approved-period ledger applies historical ceilings and distinguishes a full leap year',()=>{
 const earlier=long({years:[{year:2022,coveredDays:365,annualIncome:700000},{year:2023,coveredDays:365,annualIncome:700000},{year:2024,coveredDays:366,annualIncome:700000}]});
 assert.deepEqual(earlier.rows.map(row=>row.exempt),[409200,430800,445200]);
 assert.equal(earlier.rows[2].factor,1);
 assert.equal(earlier.rows[2].fullYear,true);
 assert.equal(earlier.rows[2].daysInYear,366);
 const partial=long({years:[{year:2024,coveredDays:364,annualIncome:700000}]}).rows[0];
 assert.equal(partial.fullYear,false);
 near(partial.exempt,445200*364/365);
 for(const [year,cap] of [[2022,75360],[2023,79320],[2024,81960]]){
  const r=short({years:[{year,coveredDays:185,annualIncome:200000}]});
  assert.equal(r.totalExempt,cap);
 }
});
test('Short periods with changing caps require review while an equal-cap period shares the amount',()=>{
 const row=year=>({year,coveredDays:100,annualIncome:500000});
 const base={approvedDays:200,priorExempt:75000,priorUseVerified:true};
 assert.throws(()=>short({...base,years:[row(2023),row(2024)]}),/different published ceilings/);
 assert.throws(()=>short({...base,years:[row(2024),row(2026)]}),/next tax year/);
 const r=short({...base,years:[row(2024),row(2025)]});
 assert.equal(r.rows[0].exempt,75000);
 assert.equal(r.rows[1].exempt,6960);
 assert.equal(r.sharedCeiling,81960);
});
test('Long partial year proportions BOTH annual income and ceiling; low income is not wholly exempt',()=>{const high=long({years:[{year:2026,coveredDays:100,annualIncome:500000}]}).rows[0];near(high.eligibleIncome,136986.301369863);near(high.exempt,121972.602739726);const low=long({years:[{year:2026,coveredDays:184,annualIncome:100000}]}).rows[0];near(low.exempt,100000*184/365);assert.ok(low.annualIncomeRemaining>49000);});
test('Independent constructed365day cross-year fixture remains the LONG branch with184days in first year',async()=>{const fixtures=JSON.parse(await readFile(new URL('../research/disability-examples/constructed-cases.json',import.meta.url))),r=long({years:[{year:2025,coveredDays:184,annualIncome:600000},{year:2026,coveredDays:181,annualIncome:300000}]});assert.equal(r.status,'long');near(r.rows[0].exempt,fixtures.long.exempt2025);near(r.rows[1].exempt,fixtures.long.exempt2026);assert.equal(r.sharedCeiling,null);});
test('Short185day period proportions income but not the81960ceiling',()=>{const r=short();near(r.rows[0].eligibleIncome,101369.863013699);near(r.rows[0].adjustedCeiling,81960);near(r.totalExempt,81960);near(r.totalRemaining,118040);const small=short({years:[{year:2026,coveredDays:185,annualIncome:20000}]});near(small.totalExempt,20000*185/365);});
test('The184/185/364boundaries do not get the long-period ceiling',()=>{for(const d of [184,185,364]){const r=short({approvedDays:d,years:[{year:2026,coveredDays:d,annualIncome:500000}]});assert.equal(r.status,d<185?'under185':'short');near(r.totalExempt,d<185?0:81960);}assert.throws(()=>short({approvedDays:365}),/long-period/);});
test('Independent212day constructed fixture subtracts verified earlier use from ONE shared ceiling',async()=>{const f=JSON.parse(await readFile(new URL('../research/disability-examples/constructed-cases.json',import.meta.url))).short,r=short({approvedDays:212,years:[{year:2025,coveredDays:122,annualIncome:100000},{year:2026,coveredDays:90,annualIncome:300000}],priorExempt:f.priorActualExemption,priorUseVerified:true});near(r.rows[0].exempt,f.priorActualExemption);near(r.rows[1].eligibleIncome,f.apportioned2026);near(r.rows[1].exempt,f.exempt2026);near(r.totalExempt,81960);assert.equal(r.rows[0].priorRecord,true);assert.equal(r.rows[1].priorRecord,false);});
test('Earlier usage is not chosen automatically, cannot exceed its income component and needs a separate record confirmation',()=>{const p={approvedDays:300,years:[{year:2025,coveredDays:116,annualIncome:200000},{year:2026,coveredDays:184,annualIncome:150000}],priorExempt:60000,priorUseVerified:true};near(short(p).rows[1].exempt,21960);for(const value of [false,undefined,'true'])assert.throws(()=>short({...p,priorUseVerified:value}),/actual earlier-year/);assert.throws(()=>short({...p,priorExempt:70000}),/exceeds/);const zero=short({...p,priorExempt:0});near(zero.rows[0].exempt,0);near(zero.rows[1].exempt,150000*184/365);});
test('All shorter-period covered days must be reconciled within the supported year ledger',()=>{assert.throws(()=>short({approvedDays:212,years:[{year:2026,coveredDays:90,annualIncome:300000}]}),/complete certified period/);assert.throws(()=>short({years:[{year:2026,coveredDays:185,annualIncome:200000}],priorExempt:1}),/earlier-year/);assert.throws(()=>long({priorExempt:1}),/shared-cap/);});
test('Annual fraction, exemption and remaining portions conserve income and never exceed the legal component',()=>{for(const category of ['ordinary','benefit'])for(const days of [1,100,184,185,364,365])for(const income of [0,.01,123456.789,500000,1000000]){const r=long({category,years:[{year:2026,coveredDays:days,annualIncome:income}]}).rows[0];near(r.exempt+r.annualIncomeRemaining,income);near(r.incomeOutsideFraction+r.coveredIncomeRemaining,r.annualIncomeRemaining);assert.ok(r.exempt>=0&&r.exempt<=r.eligibleIncome+1e-7&&r.exempt<=r.adjustedCeiling+1e-7);}});
test('Year sorting preserves chronology without mutating supplied records',()=>{const years=[{year:2026,coveredDays:181,annualIncome:300000},{year:2025,coveredDays:184,annualIncome:600000}],r=long({years});assert.deepEqual(r.rows.map(x=>x.year),[2025,2026]);assert.equal(years[0].year,2026);assert.equal(years[0].exempt,undefined);});
test('Malformed money, unsupported years/leapyear counts and unverified scope fail explicitly',()=>{assert.throws(()=>long({scopeVerified:false}));for(const category of ['blindness-auto-upper','unknown',undefined])assert.throws(()=>long({category}));for(const d of [0,366,1.5,'185',NaN])assert.throws(()=>long({years:[{year:2026,coveredDays:d,annualIncome:500000}]}));for(const year of [2021,2027,'2026'])assert.throws(()=>long({years:[{year,coveredDays:365,annualIncome:500000}]}));for(const value of [-1,NaN,Infinity,'1000',1e9+1])assert.throws(()=>long({years:[{year:2026,coveredDays:365,annualIncome:value}]}));assert.throws(()=>long({years:[]}));assert.throws(()=>long({years:[{year:2026,coveredDays:100,annualIncome:1},{year:2026,coveredDays:100,annualIncome:1}]}));});
test('CSV preserves the period/fraction, prior record and limits without implying a medical or tax decision',()=>{const inputs={scopeVerified:true,periodType:'exact',category:'ordinary',approvedDays:212,years:[{year:2025,coveredDays:122,annualIncome:100000},{year:2026,coveredDays:90,annualIncome:300000}],priorExempt:33424.65753424657,priorUseVerified:true},m=new Map(disabilityRows({inputs,result:disabilityEarnedLedger(inputs)}));assert.equal(m.get('Shared short-period ceiling'),81960);assert.equal(m.get('Earlier record verified'),true);assert.equal(m.get('2025.priorRecord'),true);assert.match(m.get('Scope'),/No other-income/);assert.ok(SECTION_GUIDES['9'].links.some(x=>x[1]==='year-end/disability'));});
test('All source/proof files and retained public copies match the actual reviewed bytes',async()=>{for(const folder of ['disability-exemption','disability-examples']){const m=JSON.parse(await readFile(new URL(`../research/${folder}/sources.json`,import.meta.url)));for(const s of m.sources){const b=await readFile(new URL('../'+s.path,import.meta.url));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);for(const p of s.proofs){const png=await readFile(new URL('../'+p.path,import.meta.url));assert.equal(createHash('sha256').update(png).digest('hex'),p.sha256);}}}const m=JSON.parse(await readFile(new URL('../dist/legal/disability-sources.json',import.meta.url)));assert.equal(m.sources.length,6);for(const s of m.sources){const b=await readFile(new URL('../dist/'+s.retained,import.meta.url));assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);}});
