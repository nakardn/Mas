import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {INDEXATION_GROUPS,indexationCategory,ROUNDING_PROFILES,roundAdjustedAmount,roundWholeShekel,ordinaryJanuaryAdjustment,januaryFreezeTrail,allowancePoint2026,indexationCSV} from '../dist/indexation.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {TOOLS} from '../dist/tool-directory.mjs';
import {READING_IMPLEMENTATION} from '../dist/implementation-inventory.mjs';

test('Final balance rounding preserves precision on both sides of the statutory half-shekel tie',()=>{
 assert.equal(roundWholeShekel('1250.499999').rounded,1250);
 assert.equal(roundWholeShekel('1250.500000').rounded,1251);
 assert.equal(roundWholeShekel('1250.500001').rounded,1251);
 assert.equal(roundWholeShekel('0').rounded,0);
 assert.equal(roundWholeShekel('1000000000').rounded,1000000000);
 for(const amount of ['', '-1', '1250.4999999', '1000000000.000001']){
  assert.throws(()=>roundWholeShekel(amount),RangeError);
 }
});
const b={mode:'scenario',label:'Constructed indexation',scopeVerified:true,profileVerified:true};
test('The statutory scope lookup covers the defined groups, point values and unresolved references',()=>{
 const citations=Object.values(INDEXATION_GROUPS).flatMap(rows=>rows.map(([,citation])=>citation));
 assert.equal(citations.length,new Set(citations).size);
 for(const citation of ['§121','§121ב','§33א','§120ב(b)','§9(5)','§9(7א)','§9(16א), (16ב)','§9(18א)','§9(20)','§9א(a)','§17(5א)','§32(9)','§44(a)(1)','§45א','§47','§57(b)(1)','§58א(c)','§66(e)(2)','§125ד','§46(a)'])assert.ok(indexationCategory(citation),citation);
 for(const citation of ['§57(b)(1)','§66(e)(2)','§9(18א)','§9(20)'])assert.equal(indexationCategory(citation).route,null,citation);
 for(const citation of ['§57(b)(1)','§66(e)(2)']){
  assert.equal(indexationCategory(citation).historicalAssessmentCeiling,true);
  assert.match(indexationCategory(citation).note,/1 January 2014/);
 }
 assert.equal(indexationCategory('§120ב(b)').route,'allowance');
 assert.match(indexationCategory('§121').note,/₪228,000/);
 assert.match(indexationCategory('§33א').note,/₪242/);
 assert.equal(indexationCategory('__proto__'),null);
 const route='year-end/indexation/scope';
 for(const section of ['120א','120ב'])assert.ok(SECTION_GUIDES[section].links.some(([,link])=>link===route));
 assert.equal(TOOLS.find(tool=>tool.route===route).type,'preparation');
});
const rounded=p=>roundAdjustedAmount({...b,unitsVerified:true,profile:'credit',amount:'2909.99',...p});
const ordinary=p=>ordinaryJanuaryAdjustment({...b,baseVerified:true,indicesVerified:true,ordinaryRuleVerified:true,profile:'credit',base:'2903.7',start:'100',end:'103',...p});
const indices=()=>[{indexYear:2024,start:'100',end:'103'},{indexYear:2025,start:'103',end:'106.09'},{indexYear:2026,start:'106.09',end:'109.2727'},{indexYear:2027,start:'109.2727',end:'112.550881'}];
const freeze=p=>januaryFreezeTrail({...b,baseVerified:true,indicesVerified:true,amendmentsVerified:true,profile:'credit',base2024:'2903.7',throughYear:2028,replace2026:false,indices:indices(),...p});
const allowance=p=>allowancePoint2026({...b,year:2026,agreementVerified:true,baseVerified:true,indicesVerified:true,agreementEstablished:true,month:6,baseJanuary2024:'100.4',start:'100',end:'103',...p});
test('Order2 credit-point boundary just below2910rounds down to2904',()=>{const r=rounded({amount:'2909.999999'});assert.equal(r.rounded,2904);assert.equal(r.roundsUp,false);assert.equal(r.unroundedExact,'2909999999/1000000');assert.equal(r.nextAdjustmentBaseExact,r.unroundedExact);});
test('Exactly halfway rounds upward, not banker rounding',()=>{const r=rounded({amount:'2910'});assert.equal(r.rounded,2916);assert.equal(r.half,6);assert.equal(r.remainder,6);assert.equal(r.roundsUp,true);});
const fixtures=[['income','84179.999999',84120,'84180',84240,120],['credit','2909.999999',2904,'2910',2916,12],['allowance','100.499999',100,'100.5',101,1],['disabilityEarned','614999.999999',614400,'615000',615600,1200],['disabilityOther','81899.999999',81840,'81900',81960,120],['grant','13754.999999',13750,'13755',13760,10],['employee','1193.999999',1188,'1194',1200,12],['qualifyingPension','9424.999999',9420,'9425',9430,10],['pensionExempt','5421.499999',5421,'5421.5',5422,1],['medical','79979.999999',79920,'79980',80040,120],['pensionCredit','8129.999999',8124,'8130',8136,12],['eligibleIncome','232199.999999',231600,'232200',232800,1200],['nonfilingFine','254.999999',250,'255',260,10]];
for(const[k,below,low,half,high,unit]of fixtures)test('Golden order boundary: '+k,()=>{assert.equal(ROUNDING_PROFILES[k].unit,unit);assert.equal(rounded({profile:k,amount:below}).rounded,low);assert.equal(rounded({profile:k,amount:half}).rounded,high);});
test('Zero and exact multiples remain stable',()=>{assert.equal(rounded({amount:0}).rounded,0);const r=rounded({profile:'income',amount:'228000'});assert.equal(r.rounded,228000);assert.equal(r.roundingDifference,0);assert.equal(r.unroundedExact,'228000/1');});
test('Ordinary January adjustment multiplies the unrounded base and preserves its exact result',()=>{const r=ordinary();assert.equal(r.unroundedExact,'2990811/1000');assert.equal(r.rounded,2988);assert.equal(r.nextAdjustmentBaseExact,'2990811/1000');assert.equal(r.baseExact,'29037/10');});
test('Feeding a displayed rounded value back can change the following rounding result',()=>{const correct=ordinary({base:'2990.811'}),incorrect=ordinary({base:'2988'});assert.equal(correct.rounded,3084);assert.equal(incorrect.rounded,3072);assert.equal(correct.nextAdjustmentBaseExact,'308053533/100000');});
test('The supplied statutory ratio supports a decrease without a fabricated zero floor',()=>{const r=ordinary({profile:'income',base:'100000',start:'100',end:'98'});assert.equal(r.unrounded,98000);assert.equal(r.rounded,98040);assert.ok(r.indexChangePercent<0);});
test('Freeze holds the relevant unrounded2024base through2027 and rounds it for each display',()=>{const r=freeze();assert.deepEqual(r.rows.slice(0,3).map(x=>x.rounded),[2904,2904,2904]);assert.ok(r.rows.slice(0,3).every(x=>x.appliedFactor===1&&x.unroundedExact==='29037/10'));});
test('2028uses only the2027ratio, not four years of catch-up inflation',()=>{const r=freeze();assert.equal(r.lastUnroundedExact,'2990811/1000');assert.equal(r.lastRounded,2988);assert.equal(r.rows[3].indexRatioExact,'103/100');assert.equal(r.rows[3].appliedFactorExact,'103/100');assert.equal(r.usesOnly2027ChangeFor2028,true);assert.equal(r.actualFutureAmount,null);});
test('Act288replacement starts2026, keeps2025unchanged and supplies the deemed base for2028',()=>{const r=freeze({profile:'income',base2024:'193800',replace2026:true,replacementBase:'228000',replacementVerified:true});assert.deepEqual(r.rows.map(x=>x.rounded),[193800,228000,228000,234840]);assert.deepEqual(r.rows.map(x=>x.replacementApplied),[false,true,false,false]);assert.equal(r.rows[3].baseBeforeAdjustmentExact,'228000/1');});
test('2025-onlytrail does not retroactively apply a2026replacement',()=>{const r=freeze({throughYear:2025,indices:indices().slice(0,1),profile:'income',base2024:'193800',replace2026:true,replacementBase:'228000',replacementVerified:true});assert.equal(r.lastRounded,193800);assert.equal(r.rows[0].replacementApplied,false);});
test('Separate replacement needs the actual applicable category and evidence',()=>{for(const p of [{profile:'credit',replacementVerified:true},{profile:'income',replacementVerified:false},{profile:'income',replacementVerified:'yes'}])assert.throws(()=>freeze({replace2026:true,replacementBase:'228000',...p}));assert.throws(()=>freeze({replace2026:'false'}));});
test('Future2027/2028amounts cannot be labeled supplied actual records in this2026review',()=>{assert.throws(()=>freeze({mode:'records'}),/scenario-only/);assert.throws(()=>freeze({mode:'records',throughYear:2027,indices:indices().slice(0,3)}),/scenario-only/);assert.equal(freeze({mode:'records',throughYear:2026,indices:indices().slice(0,2)}).rows.length,2);});
test('Trails require exact ordered periods, length and continuous reconciled CPI base',()=>{for(const p of [{indices:[]},{throughYear:2029},{throughYear:2024},{throughYear:2026.5},{indices:indices().map((x,i)=>i===2?{...x,indexYear:2024}:x)},{indices:indices().map((x,i)=>i===1?{...x,start:'100'}:x)}])assert.throws(()=>freeze(p));});
test('Even frozen supplied CPI pairs must be valid evidence inputs',()=>{for(const v of ['0','-1','1e2','Infinity','0.0000001'])assert.throws(()=>freeze({indices:indices().map((x,i)=>i===0?{...x,start:v}:x)}));});
test('Nonfiling-fine rounding is not silently put under120Bannual adjustment or freeze',()=>{assert.equal(rounded({profile:'nonfilingFine',amount:'255'}).rounded,260);assert.throws(()=>ordinary({profile:'nonfilingFine'}),/rounding-only/);assert.throws(()=>freeze({profile:'nonfilingFine'}),/rounding-only/);});
test('2026allowance-point agreement branch remains frozen and distinct from tax credit points',()=>{const r=allowance();assert.equal(r.rounded,100);assert.equal(r.unappliedOrdinaryReference.rounded,103);assert.equal(r.appliedFactor,1);assert.equal(r.nextAdjustmentBaseExact,'502/5');assert.match(r.scope,/not income-tax credit points/);});
test('Allowance point needs actual agreement facts, effective month and selected year',()=>{for(const p of [{agreementEstablished:'unknown'},{agreementEstablished:false},{year:2028},{month:0},{month:13},{month:6.5},{agreementVerified:false}])assert.throws(()=>allowance(p));});
test('All components require explicit evidence state, alias and scope',()=>{for(const fn of [rounded,ordinary,freeze,allowance])for(const p of [{scopeVerified:false},{scopeVerified:'yes'},{mode:'published'},{label:''},{label:'x'.repeat(121)}])assert.throws(()=>fn(p));});
test('Rounding and adjustment do not accept unsupported input precision or unsafe magnitude',()=>{for(const amount of ['-1','1e6','0.0000001',NaN,Infinity,null,'1000000000.000001'])assert.throws(()=>rounded({amount}));assert.throws(()=>ordinary({base:'1000000000',start:'0.000001',end:'1000000'}),/supported1trillion/);assert.throws(()=>rounded({profile:'toString'}));assert.throws(()=>rounded({profile:'unknown'}));});
test('Input values with fractional halfway precision are not rounded by floating-point conversion',()=>{assert.equal(rounded({profile:'grant',amount:'999999994.999999'}).rounded,999999990);assert.equal(rounded({profile:'grant',amount:'999999995'}).rounded,1000000000);});
test('CSV preserves exact base fractions and guards formula-looking aliases',()=>{const csv=indexationCSV(ordinary({label:'=HYPERLINK("example")'}));assert.ok(csv.startsWith('\uFEFF'));assert.match(csv,/2990811\/1000/);assert.match(csv,/'=HYPERLINK\(""example""\)/);assert.match(csv,/Not determined/);});
test('Results explicitly issue no threshold, entitlement, deadline or salary change',()=>{for(const r of [rounded(),ordinary(),freeze(),allowance()]){assert.equal(r.publishedThresholdIssued,null);assert.equal(r.entitlementDetermined,false);assert.equal(r.changesSalary,false);assert.equal(r.filesAnything,false);assert.equal(r.legalDeadline,null);}});
test('All four destinations preserve partial scope and one120Bprovision link',()=>{assert.equal(SECTION_GUIDES['120ב'].status,'partial');assert.equal(READING_IMPLEMENTATION['120ב'],undefined);for(const key of ['rounding','ordinary','freeze','allowance']){const route='year-end/indexation/'+key;assert.ok(SECTION_GUIDES['120ב'].links.some(x=>x[1]===route));assert.equal(TOOLS.find(x=>x.route===route).type,'calculation');}assert.ok(READING_PATHS.some(x=>x.id==='indexation'));});
test('Workspace is bound and future/rounding limits remain explicit',async()=>{const app=await readFile(new URL('../dist/app.mjs',import.meta.url),'utf8'),ui=await readFile(new URL('../dist/indexation-workspace.mjs',import.meta.url),'utf8');assert.match(app,/bindInvestmentReliefWorkspace\(\);bindIndexationWorkspace\(\);bindInsurerWorkspace\(\);bindAreaSourceWorkspace\(\);bindFundEntityWorkspace\(\);bindMutualFundWorkspace\(\);bindHolidayReportingWorkspace\(\);bindCollectionWorkspace/);assert.match(ui,/unrounded base/);assert.match(ui,/hypothetical/);assert.match(ui,/not applied retroactively/);assert.match(ui,/actual 3-page/);});
test('Actual rounding order and enacted288PDF retain the researched official bytes',async()=>{for(const[path,hash]of [['../dist/legal/evidence/indexation-rounding-order.pdf','05cc9216a62a8bae5907937a48d645181528e0038b798fe27508aad287bbff75'],['../dist/legal/evidence/indexation-amend288.pdf','72244dba261c44d2818f80708fa2dece5d8b99f75e788f48e290942ff4734155']])assert.equal(createHash('sha256').update(await readFile(new URL(path,import.meta.url))).digest('hex'),hash);});
