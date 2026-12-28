import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {depositRelief,depositRateComponent,depositAccrualSplit,depositRetirementAgeCheck,depositReturn2025,depositHouseholdInputs} from '../dist/deposit-interest.mjs';
import {renderDepositAccrual} from '../dist/deposit-history-workspace.mjs';
import {depositRows} from '../dist/deposit-workspace.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {FORMS,SOURCES} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} differs from ${b}`);
const relief=p=>depositRelief({year:2025,interest:12000,lowIncome:true,broadIncome:75000,taxableIncome:75000,older:'none',qualifyingExemption:false,scopeVerified:true,...p});
const rate=p=>depositRateComponent({year:2025,interest:6240,otherEarned:63000,age60:false,kind:'unindexed',scopeVerified:true,...p});
const historical = changes => depositAccrualSplit({start:'2005-01-01',end:'2013-01-01',interest:2922,kind:'indexed',standardCutoffs:true,...changes});
test('Section 125D household breakdown adds interest once and preserves the three income readings',()=>{
 const parts={year:2026,interest:12000,otherTaxable:48000,broadOnly:20000,childAllowances:600,oldAgeBenefits:400};
 const bases=depositHouseholdInputs(parts);
 assert.deepEqual(bases,{taxableIncome:60000,broadIncome:80000,disputedBenefits:1000});
 const result=relief({year:2026,...bases});
 assert.deepEqual([result.literal.remaining,result.guide.remaining,result.onlineGuide.remaining],[1080,11240,12000]);
 assert.equal(result.remaining,null);
 assert.deepEqual(depositHouseholdInputs({year:2025,interest:.01,otherTaxable:.02,broadOnly:.03}),
  {taxableIncome:.03,broadIncome:.06,disputedBenefits:0});
 assert.throws(()=>depositHouseholdInputs({...parts,year:2025}),/2026 online guide/);
 assert.throws(()=>depositHouseholdInputs({...parts,otherTaxable:48000.001}),/agorot/);
 assert.throws(()=>depositHouseholdInputs({...parts,broadOnly:1e9}),/Total household test income/);
});
test('The older-saver deduction includes the 1 January 1948 birthday and substitutes one household ceiling for two qualifiers',()=>{
 for(const year of [2025,2026]){
  const check=(birthDate,spouseBirthDate)=>depositRetirementAgeCheck({year,birthDate,spouseBirthDate});
  assert.equal(check('1948-01-01').ceiling,15000);
  const late=check('1948-01-02');
  assert.deepEqual(late.claimant,{mandatoryAge:true,age55In2003:false});
  assert.equal(late.category,'none');
  assert.equal(check('1958-12-31','1948-01-01').category,'one');
  const both=check('1942-02-28','1948-01-01');
  assert.equal(both.category,'both');
  assert.equal(both.ceiling,18360);
  assert.equal(relief({year,interest:20000,lowIncome:false,older:both.category}).remaining,1640);
  assert.equal(check(`${year-67}-12-31`).claimant.mandatoryAge,true);
  assert.equal(check(`${year-66}-01-01`).claimant.mandatoryAge,false);
  assert.throws(()=>check('1948-01-01',''),/spouse/);
  assert.throws(()=>check('1947-02-29'),/valid birth date/);
 }
});
test('The 2025 deposit return adds certificates by verified rate and spouse column and preserves gross withholding',()=>{
 const result=depositReturn2025({verified:true,refundPrincipal:500.10,rows:[
  {column:'shared',rate15:120.20,rate20:320,rate25:500,withheld:900.30},
  {column:'shared',rate15:80.10,rate20:0,rate25:700,withheld:80.10},
  {column:'registered',rate15:12,rate20:51,rate25:18,withheld:0},
  {column:'other',rate15:42,rate20:53,rate25:90,withheld:19.80},
 ]});
 assert.deepEqual(result.income.map(({field,amount})=>[field,amount]),[
  ['078',200.30],['217',12],['317',42],['126',320],['226',51],['326',53],['142',1200],['242',18],['342',90],
 ]);
 assert.deepEqual(result.withholding,{item:85,field:'043',amount:1000.20});
 assert.equal(result.netWithholding,500.10);
});
test('The 2025 deposit return distinguishes missing refunds, verified zero and inconsistent records',()=>{
 const record={column:'shared',rate15:100,rate20:0,rate25:0,withheld:15};
 const prepare=(patch={})=>depositReturn2025({verified:true,rows:[record],...patch});
 assert.equal(prepare().netWithholding,null);
 assert.equal(prepare({refundPrincipal:0}).netWithholding,15);
 assert.equal(prepare({refundPrincipal:15}).netWithholding,0);
 assert.deepEqual(prepare().income,[{item:21,field:'078',amount:100}]);
 assert.throws(()=>prepare({verified:false}),/Confirm/);
 assert.throws(()=>prepare({rows:[]}),/at least one/);
 assert.throws(()=>prepare({rows:[{...record,column:'unknown'}]}),/column/);
 assert.throws(()=>prepare({rows:[{...record,withheld:NaN}]}),/withholding/);
 assert.throws(()=>prepare({rows:[{...record,rate25:0.009}]}),/two decimal places/);
 assert.throws(()=>prepare({refundPrincipal:15.01}),/exceeds/);
});
test('Listed-share gains can change the higher-income spouse and the 35% exemption',()=>{
 const r=relief({interest:10000,lowIncome:false,qualifyingExemption:true,
  incomeA:90000,incomeB:80000,listedGains:{claimant:0,spouse:30000}});
 assert.equal(r.higherIncome,90000);
 assert.equal(r.qualifyingBase,10000);
 assert.equal(r.exemptionPotential,3500);
 assert.equal(r.listedGainComparison.higherIncome,110000);
 assert.equal(r.listedGainComparison.qualifyingBase,3160);
 near(r.listedGainComparison.exemptionPotential,1106);
 assert.equal(r.literal.remaining,6500);
 assert.equal(r.listedGainComparison.included[0].remaining,8894);
 assert.equal(r.requiresReview,true);
 assert.equal(r.remaining,null);
});
test('Listed-share comparison preserves a shared result when §125D already absorbs the interest',()=>{
 const facts={interest:10000,lowIncome:false,qualifyingExemption:true,incomeA:90000,incomeB:80000,
  listedGains:{claimant:0,spouse:40000}};
 const r=relief({...facts,older:'one'});
 assert.equal(r.listedGainComparison.exemptionPotential,0);
 assert.equal(r.listedGainComparison.changesRemaining,false);
 assert.equal(r.requiresReview,false);
 assert.equal(r.remaining,0);
 const mixed=relief({...facts,lowIncome:true,broadIncome:100000,taxableIncome:72000});
 assert.equal(mixed.listedGainComparison.included.length,2);
 assert.equal(mixed.listedGainComparison.included[0].deduction,mixed.literal.deduction);
 assert.equal(mixed.listedGainComparison.included[1].deduction,mixed.guide.deduction);
 assert.throws(()=>relief({...facts,qualifyingExemption:false}),/Select the §125E/);
 assert.throws(()=>relief({...facts,listedGains:{claimant:-1,spouse:0}}),/Claimant listed-share gain/);
});
test('Older deposits split across both cutoffs, including leap days and the correct rate by indexation', () => {
  const indexed = historical();
  assert.deepEqual(indexed.slices.map(s => [s.days,s.interest,s.rate]), [[365,365,15],[2191,2191,20],[366,366,25]]);
  assert.equal(indexed.referenceTax,584.45);
  assert.equal(historical({kind:'unindexed'}).referenceTax,420.05);
  assert.match(renderDepositAccrual(indexed), /584\.45/);
});
test('Adjacent cutoff dates do not overlap and rounded amounts conserve the input', () => {
  const split=historical({start:'2005-12-31',end:'2012-01-02',interest:0.01});
  assert.deepEqual(split.slices.map(s=>s.days),[1,2191,1]);
  assert.deepEqual(split.slices.map(s=>s.interest),[0,0.01,0]);
  const exactlyToCutoff=historical({start:'2011-12-31',end:'2012-01-01',interest:5});
  assert.deepEqual(exactlyToCutoff.slices.map(s=>s.rate),[20]);
});
test('Older deposit calculator requires valid dates and independently verified transitions', () => {
  for (const input of [{start:'2005-02-29'}, {start:'2002-12-31'}, {end:'2005-01-01'}, {standardCutoffs:false}, {interest:0.001}, {interest:Infinity}, {kind:'unknown'}]) {
    assert.throws(()=>historical(input),RangeError);
  }
});
test('The 2003 reform follows the distinct boundaries in Tax Authority examples A and B', () => {
  const earlier=historical({start:'2000-01-01',end:'2006-01-01',interest:2192,reform2003:{cohort:'before-may-2000',taxableFrom:'2005-01-01',priorExemptionVerified:true}});
  assert.deepEqual(earlier.slices.map(s=>[s.days,s.interest,s.priorExemption]),[[1827,1827,true],[365,365,false]]);
  assert.equal(earlier.referenceTax,54.75);
  const newer=historical({start:'2002-01-01',end:'2004-01-01',interest:730,kind:'unindexed',reform2003:{cohort:'may-2000-onward',priorExemptionVerified:true}});
  assert.deepEqual(newer.slices.map(s=>[s.from,s.days,s.rate]),[['2002-01-01',365,0],['2003-01-01',365,10]]);
  assert.equal(newer.referenceTax,36.5);
  assert.match(renderDepositAccrual(earlier),/Prior exemption/);
});
test('The 2003 transition uses a verified accrual boundary and leaves overlapping later rules for review', () => {
  const reform2003={cohort:'before-may-2000',taxableFrom:'2007-01-01',priorExemptionVerified:true};
  assert.throws(()=>historical({reform2003}),/overlaps later rate changes/);
  assert.throws(()=>historical({reform2003:{...reform2003,taxableFrom:'2003-01-01'}}),/after 1 January/);
  assert.throws(()=>historical({reform2003:{...reform2003,priorExemptionVerified:false}}),/pre-reform exemption/);
  const exempt=historical({end:'2006-01-01',reform2003});
  assert.equal(exempt.referenceTax,0);
  assert.deepEqual(exempt.slices.map(s=>[s.days,s.priorExemption]),[[365,true]]);
});
test('Verified contract dates can postpone both later transitions without double counting days', () => {
  const contractCutoffs={established:'2005-01-01',from2006:'2007-01-01',from2012:'2013-01-01',verified:true};
  const split=historical({end:'2014-01-01',interest:3287,standardCutoffs:false,contractCutoffs});
  assert.deepEqual(split.slices.map(s=>[s.from,s.days,s.rate,s.interest]),[
    ['2005-01-01',730,15,730],['2007-01-01',2192,20,2192],['2013-01-01',365,25,365],
  ]);
  assert.equal(split.referenceTax,639.15);
  const laterOnly=historical({start:'2011-12-31',end:'2012-01-02',interest:100,contractCutoffs:{...contractCutoffs,established:'2011-12-05',from2006:'2006-01-01'}});
  assert.deepEqual(laterOnly.slices.map(s=>[s.days,s.rate]),[[2,20]]);
});
test('Contract dates enforce both publication gates, confirmation and chronological order', () => {
  const c={established:'2005-08-09',from2006:'2007-01-01',from2012:'2013-01-01',verified:true};
  assert.throws(()=>historical({contractCutoffs:{...c,established:'2005-08-10'}}),/2006 contract exception/);
  assert.throws(()=>historical({contractCutoffs:{...c,established:'2011-12-06',from2006:'2006-01-01'}}),/2012 contract exception/);
  assert.throws(()=>historical({contractCutoffs:{...c,from2006:'2013-01-01'}}),/overlapping boundaries/);
  assert.throws(()=>historical({contractCutoffs:{...c,from2012:'2011-12-31'}}),/cannot precede/);
  assert.throws(()=>historical({contractCutoffs:{...c,verified:false}}),/Confirm the applicable dates/);
});
test('Published2025annualguide PDF43:75000/12000 gives5760deduction and6240remaining',()=>{const r=relief();near(r.literal.lowPotential,5760);near(r.literal.lowUsed,5760);near(r.remaining,6240);assert.equal(r.baseConflict,false);});
test('Published2025annualguide PDF43:60000/80000 with8000interest gives2800qualifyingexemption',()=>{const r=relief({interest:8000,lowIncome:false,qualifyingExemption:true,incomeA:60000,incomeB:80000});near(r.higherIncome,80000);near(r.qualifyingBase,8000);near(r.exemptionPotential,2800);near(r.remaining,5200);});
test('Separate total gate and taxable phase preserve the unresolved different-base outcome',()=>{const r=relief({broadIncome:80000,taxableIncome:60000});near(r.literal.lowPotential,10920);near(r.literal.remaining,1080);near(r.guide.lowPotential,760);near(r.guide.remaining,11240);assert.equal(r.baseConflict,true);assert.equal(r.remaining,null);});
test('The 2026 benefits comparison changes only the online-guide income bases',()=>{
 const input={year:2026,broadIncome:69000,taxableIncome:69000,disputedBenefits:5000};
 const r=relief(input);
 assert.deepEqual([r.literal.gateIncome,r.guide.gateIncome,r.onlineGuide.gateIncome],[69000,69000,74000]);
 assert.deepEqual([r.literal.lowPotential,r.guide.lowPotential,r.onlineGuide.lowPotential],[10920,10920,6760]);
 assert.equal(r.onlineGuide.remaining,5240);
 assert.equal(r.remaining,null);
 assert.equal(r.baseConflict,true);
 const p=relief({...input,disputedBenefits:840});
 assert.equal(p.onlineGuide.lowPotential,10920);
 assert.equal(p.remaining,1080);
 assert.equal(relief({...input,disputedBenefits:0}).onlineGuide,null);
 assert.throws(()=>relief({...input,year:2025}),/2026 income-tested/);
 assert.throws(()=>relief({...input,lowIncome:false}),/2026 income-tested/);
});
test('The deposit export carries the third scenario and the online guide source',()=>{
 const r=relief({year:2026,broadIncome:69000,taxableIncome:69000,disputedBenefits:5000});
 const rows=new Map(depositRows({
  inputs:{year:2026,disputedBenefits:5000},relief:r,literal:rate({interest:r.literal.remaining}),
  guide:rate({interest:r.guide.remaining}),online:rate({interest:r.onlineGuide.remaining}),
 }));
 assert.equal(rows.get('onlineGuide.gateIncome'),74000);
 assert.equal(rows.get('onlineGuide.remaining'),5240);
 assert.match(rows.get('2026 online guide'),/gov\.il/);
 assert.equal(rows.get('Single combined remaining interest'),'Not established');
});
test('Income threshold, exact phase-out and small actual interest never create a negative base',()=>{const x=relief({broadIncome:69840,taxableIncome:69840});near(x.literal.lowPotential,10920);const y=relief({broadIncome:80760,taxableIncome:80760});near(y.literal.lowPotential,0);near(y.remaining,12000);near(relief({interest:100,broadIncome:1000,taxableIncome:1000}).remaining,0);});
test('The one/two older-spouse amounts are alternatives, cumulative with the low-income deduction',()=>{near(relief({interest:50000,lowIncome:false,older:'one'}).literal.olderUsed,15000);near(relief({interest:50000,lowIncome:false,older:'both'}).literal.olderUsed,18360);const r=relief({interest:50000,broadIncome:60000,taxableIncome:60000,older:'both'});near(r.literal.deduction,10920+18360);assert.equal(r.reliefAssignedToOneSpouse,true);});
test('125E uses gross interest and higher spouse income, with39606maximum in both supported years',()=>{for(const year of [2025,2026]){const r=relief({year,interest:200000,lowIncome:false,qualifyingExemption:true,incomeA:0,incomeB:0});near(r.qualifyingBase,113160);near(r.exemptionPotential,39606);}const r=relief({interest:50000,lowIncome:false,older:'one',qualifyingExemption:true,incomeA:60000,incomeB:0});near(r.exemptionPotential,17500);near(r.literal.exemptionUsed,17500);near(r.remaining,17500);});
test('Combined actual use conserves interest and cannot double-exempt the same income',()=>{const r=relief({interest:20000,broadIncome:50000,taxableIncome:50000,older:'one',qualifyingExemption:true,incomeA:0,incomeB:0});near(r.exemptionPotential,7000);near(r.literal.lowUsed,10920);near(r.literal.olderUsed,9080);near(r.literal.exemptionUsed,0);near(r.remaining,0);for(const branch of [r.literal,r.guide])near(branch.lowUsed+branch.olderUsed+branch.exemptionUsed+branch.remaining,r.interest);});
test('Higher125E income can reduce qualifying base to zero; zero interest remains zero',()=>{near(relief({lowIncome:false,qualifyingExemption:true,incomeA:113160,incomeB:50000}).exemptionPotential,0);near(relief({interest:0,broadIncome:0,taxableIncome:0}).remaining,0);});
test('Ordinary15%reference is separate from fulltax, and25%is capped against eligible ordinary slices',()=>{near(rate().taxBeforeCredits,936);const r=rate({year:2026,interest:100000,otherEarned:0,age60:true,kind:'indexed'});near(r.taxBeforeCredits,10635.2);near(r.ceilingTax,25000);assert.equal(r.additionalTaxIncluded,false);assert.equal(r.completeAssessment,false);});
test('Age60 fixed15%lower-band question withholds one conclusion where the figures differ',()=>{const r=rate({interest:10000,otherEarned:0,age60:true});near(r.ceilingTax,1500);near(r.lowerBandIllustration,1000);assert.equal(r.rateReview,true);assert.equal(r.taxBeforeCredits,null);const high=rate({otherEarned:300000,age60:true});assert.equal(high.rateReview,false);near(high.taxBeforeCredits,936);});
test('2025/2026 middle-band changes are used only in their own supported years',()=>{const a=rate({year:2025,interest:100000,otherEarned:180000,age60:true,kind:'indexed'}),b=rate({year:2026,interest:100000,otherEarned:180000,age60:true,kind:'indexed'});assert.ok(a.taxBeforeCredits>b.taxBeforeCredits);assert.equal(rate({year:2024,interest:100000,otherEarned:180000,age60:true,kind:'indexed'}).taxBeforeCredits,a.taxBeforeCredits);for(const year of [2027,'2025'])assert.throws(()=>rate({year}));});
test('Scope, categories, separate bases and monetary values are validated',()=>{assert.throws(()=>relief({scopeVerified:false}));for(const year of [2024,2027,'2025'])assert.throws(()=>relief({year}));assert.throws(()=>relief({taxableIncome:80000,broadIncome:75000}));assert.throws(()=>relief({interest:80000,broadIncome:75000}));assert.throws(()=>relief({older:'two'}));assert.throws(()=>relief({lowIncome:'yes'}));for(const k of ['interest','broadIncome','taxableIncome'])for(const value of [-1,NaN,Infinity,'1'])assert.throws(()=>relief({[k]:value}));for(const k of ['incomeA','incomeB'])assert.throws(()=>relief({qualifyingExemption:true,incomeA:0,incomeB:0,[k]:NaN}));assert.throws(()=>rate({kind:'business'}));assert.throws(()=>rate({scopeVerified:false}));assert.throws(()=>rate({age60:'yes'}));});
test('CSV preserves both source branches, rates and review limits rather than inventing a final answer',()=>{const r=relief({broadIncome:80000,taxableIncome:60000}),v={inputs:{year:2025,scopeVerified:true},relief:r,literal:rate({interest:r.literal.remaining}),guide:rate({interest:r.guide.remaining})},m=new Map(depositRows(v));assert.equal(m.get('Single combined remaining interest'),'Not established');assert.equal(m.get('literal.remaining'),1080);assert.equal(m.get('guide.remaining'),11240);assert.match(m.get('Scope'),/No mixed-rate/);});
test('Interest directory, form evidence and all four ordinance links expose the limited component',()=>{for(const n of ['125ג','125ד','125ה','125ו'])assert.ok(SECTION_GUIDES[n].links.some(x=>x[1]==='investments/interest'));assert.deepEqual(filterForms(FORMS,{goal:'deposit-interest'}).map(x=>x.id),['135','1301','116','867','116ב']);assert.match(SOURCES.depositRequest.note,/2017/);assert.notEqual(SOURCES.depositRequest.url,SOURCES.coordination?.url);});
test('Reviewed source/proof bytes and retained public PDFs match their provenance',async()=>{for(const folder of ['deposit-relief','deposit-rate']){const m=JSON.parse(await readFile(new URL(`../research/${folder}/sources.json`,import.meta.url)));for(const s of m.sources){const b=await readFile(new URL('../'+s.path,import.meta.url));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);for(const p of s.proofs){const png=await readFile(new URL('../'+p.path,import.meta.url));assert.equal(createHash('sha256').update(png).digest('hex'),p.sha256);}}}const m=JSON.parse(await readFile(new URL('../dist/legal/deposit-sources.json',import.meta.url)));assert.equal(m.sources.length,5);for(const s of m.sources){const b=await readFile(new URL('../dist/'+s.retained,import.meta.url));assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);}});
