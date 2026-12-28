import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {annualDepreciation as annual,depreciationBasis,replacementDeduction as replace,depreciationContinuity as continuity,depreciationControlReference,accessibilityDepreciationReference,citrusDepreciationCap,depreciationCSV,DEPRECIATION_RATES} from '../dist/depreciation.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {filterTools} from '../dist/tool-directory.mjs';
const base={year:2025,mode:'scenario',label:'Side-business computer',eligibilityVerified:true,historyVerified:true,basisVerified:true,fullYearVerified:true,sourceVerified:true,rateVerified:true,basisMode:'gross',cost:12000,land:0,grant:2000,forgivenDebt:0,inputVAT:0,priorAllowance:0,sourceIncome:20000,source:'business',category:'personal'};
const replacement={...base,replacementVerified:true,lossVerified:true,privateCar:false,oldCost:100000,oldDepreciation:70000,saleProceeds:10000,newCost:15000,capitalLoss:20000};
test('Historical public-building accessibility includes the cutoff day and caps the 16.5% amount',()=>{
 const records={completionDate:'1981-03-31',expense:100000,priorAllowance:90000,confirmed:true};
 assert.deepEqual(accessibilityDepreciationReference(records),{fullYear:16500,remaining:10000,reference:10000});
 assert.throws(()=>accessibilityDepreciationReference({...records,completionDate:'1981-04-01'}),/excludes/);
 assert.throws(()=>accessibilityDepreciationReference({...records,confirmed:false}),/Confirm/);
 assert.throws(()=>accessibilityDepreciationReference({...records,priorAllowance:100001}),/exceeds/);
});
test('The citrus cost cap disregards pre-1950 depreciation and wear alone',()=>{
 const records={basis:100000,earlier:70000,from1950:94000,annual:12000,confirmed:true};
 assert.deepEqual(citrusDepreciationCap(records),{excludedEarlier:70000,remaining:6000,allowance:6000});
 assert.equal(citrusDepreciationCap({...records,annual:3000}).allowance,3000);
 assert.equal(citrusDepreciationCap({...records,from1950:100000}).allowance,0);
 assert.throws(()=>citrusDepreciationCap({...records,from1950:100001}),/exceed/);
 assert.throws(()=>citrusDepreciationCap({...records,confirmed:false}),/Confirm/);
});
const transfer={...base,continuityVerified:true,directorDecisionVerified:true,noTaxExceptionVerified:true,taxExceptionVerified:true,route:'retained-control',continuingBasis:100000,continuingPrior:60000,counterfactualAnnual:10000,newPrice:180000,recipientCost:180000,taxedInflation:5000};
test('ordinary presets match both official regulations and printed79 of the 2025 guide',()=>{assert.deepEqual(Object.fromEntries(Object.entries(DEPRECIATION_RATES).map(([k,v])=>[k,v.rate])),{personal:33,otherComputer:25,furniture:6,equipment:7,air:10,books:15});for(const r of Object.values(DEPRECIATION_RATES))assert.ok(r.page&&r.provision);});
test('section21 cost reconciliation subtracts disjoint land, grant, qualifying debt and deducted VAT once',()=>{const r=depreciationBasis({...base,cost:100000,land:20000,grant:5000,forgivenDebt:4000,inputVAT:1000});assert.equal(r.basis,70000);assert.equal(r.excluded,30000);});
test('already-net basis is an alternative representation, not a second exclusion',()=>{assert.equal(annual({...base,basisMode:'net',cost:10000,grant:0}).allowance,3300);assert.throws(()=>annual({...base,basisMode:'net'}),/second time/);});
test('the full-year ordinary computer allowance is based on adjusted original cost, not remaining book value',()=>{const r=annual({...base,priorAllowance:3300});assert.equal(r.allowance,3300);assert.equal(r.openingRemaining,6700);assert.equal(r.closingRemaining,3400);});
test('33 percent is literal: the last computer year has one percent, not an invented three-year write-off',()=>{const r=annual(base);assert.deepEqual(r.schedule.map(x=>x.allowance),[3300,3300,3300,100]);assert.equal(r.schedule.reduce((a,x)=>a+x.allowance,0),10000);assert.equal(r.schedule.at(-1).remaining,0);});
test('2026 ordinary components preserve 2025 amounts and stamp the selected year in the schedule and CSV',()=>{
 const r=annual({...base,year:2026});
 assert.equal(r.allowance,annual(base).allowance);
 assert.deepEqual(r.schedule.map(row=>row.year),[2026,2027,2028,2029]);
 assert.match(depreciationCSV(r),/selected 2026 component/);
 assert.match(depreciationCSV(r),/02_0103_100026\.pdf#page=9/);
 assert.equal(replace({...replacement,year:2026}).deduction,replace(replacement).deduction);
 assert.equal(continuity({...transfer,year:2026}).annualAllowance,continuity(transfer).annualAllowance);
 assert.throws(()=>replace({...replacement,year:2027}),RangeError);
 assert.throws(()=>continuity({...transfer,year:2027}),RangeError);
});
test('section23 caps the allowance at the exact remaining cost',()=>{assert.equal(annual({...base,priorAllowance:9900}).allowance,100);assert.equal(annual({...base,priorAllowance:10000}).allowance,0);assert.deepEqual(annual({...base,priorAllowance:10000}).schedule,[]);assert.throws(()=>annual({...base,priorAllowance:10001}),/exceed/);});
test('zero basis has no allowance or future schedule',()=>{const r=annual({...base,cost:0,grant:0});assert.equal(r.allowance,0);assert.deepEqual(r.schedule,[]);});
test('section22 income capacity leaves current unused allowance while the full allowance consumes lifetime cost',()=>{const r=annual({...base,sourceIncome:1000});assert.equal(r.absorbed,1000);assert.equal(r.unabsorbed,2300);assert.equal(r.closingRemaining,6700);assert.equal(r.sourceAfterCurrent,-2300);assert.match(r.lossRoute,/Section 28/);assert.equal(r.approvedCarry,null);});
test('negative source income does not create negative absorption or consume the same income twice',()=>{const r=annual({...base,sourceIncome:-500});assert.equal(r.absorbed,0);assert.equal(r.unabsorbed,3300);assert.equal(r.sourceAfterCurrent,-3800);});
test('other domestic source unused allowance remains the same-source following-year route',()=>{assert.match(annual({...base,source:'other',sourceIncome:0}).lossRoute,/same source only/);assert.throws(()=>annual({...base,source:'foreign'}));});
test('full-year scope and source/rate evidence are mandatory even for a scenario',()=>{for(const key of ['eligibilityVerified','historyVerified','basisVerified','fullYearVerified','sourceVerified','rateVerified'])assert.throws(()=>annual({...base,[key]:false}),key);for(const year of [2024,2027,'2025',NaN])assert.throws(()=>annual({...base,year}));for(const category of ['vehicle','building','manual','__proto__'])assert.throws(()=>annual({...base,category}));});
test('all monetary inputs reject NaN, infinity, strings, out-of-range and negative cost components',()=>{for(const k of ['cost','land','grant','forgivenDebt','inputVAT','priorAllowance'])for(const v of [NaN,Infinity,'1',-1,1e12+1])assert.throws(()=>annual({...base,[k]:v}),k+':'+v);for(const sourceIncome of [NaN,Infinity,'1',-1e12-1])assert.throws(()=>annual({...base,sourceIncome}));assert.throws(()=>annual({...base,cost:1,grant:2}),/exceed/);});
test('replacement deduction uses the lower old residual and new expenditure',()=>{const r=replace(replacement);assert.equal(r.oldResidual,20000);assert.equal(r.deduction,15000);assert.equal(r.capitalLossReduction,15000);assert.equal(r.capitalLossAfter,5000);assert.equal(r.newAssetDepreciableBasis,null);assert.equal(r.taxSaved,null);});
test('a larger replacement cost cannot increase the old residual deduction',()=>{assert.equal(replace({...replacement,newCost:40000}).deduction,20000);assert.equal(replace({...replacement,newCost:0}).deduction,0);});
test('zero/negative old residual does not create a negative section27 deduction',()=>{for(const saleProceeds of [30000,50000]){const r=replace({...replacement,saleProceeds});assert.equal(r.deduction,0);assert.equal(r.capitalLossAfter,20000);}});
test('capital-loss reduction cannot produce a negative loss and no absent capital loss is invented',()=>{for(const capitalLoss of [0,5000]){const r=replace({...replacement,capitalLoss});assert.equal(r.capitalLossReduction,capitalLoss);assert.equal(r.capitalLossAfter,0);assert.equal(r.deduction,15000);}});
test('private cars, unreconciled replacement history and invalid depreciation are refused',()=>{for(const privateCar of [true,undefined,'false'])assert.throws(()=>replace({...replacement,privateCar}),/private motor/);for(const k of ['replacementVerified','lossVerified'])assert.throws(()=>replace({...replacement,[k]:false}));assert.throws(()=>replace({...replacement,oldDepreciation:100001}));});
test('retained-control continuity ignores a higher new price and retains the old allowance position',()=>{const r=continuity(transfer);assert.equal(r.annualAllowance,10000);assert.equal(r.newPriceDepreciationUplift,0);assert.equal(r.closingRemaining,30000);assert.equal(continuity({...transfer,newPrice:900000}).annualAllowance,10000);});
test('the continuing allowance is capped by the original remaining cost',()=>{assert.equal(continuity({...transfer,continuingPrior:95000}).annualAllowance,5000);assert.equal(continuity({...transfer,continuingPrior:100000}).annualAllowance,0);assert.throws(()=>continuity({...transfer,continuingPrior:100001}));});
test('a retained-control transaction requires the actual director decision',()=>{assert.throws(()=>continuity({...transfer,directorDecisionVerified:false}));assert.throws(()=>continuity({...transfer,noTaxExceptionVerified:false}));});
test('§26א uses the actual, connected or first series date and keeps §26(b) tied to the actual transfer',()=>{
 const transferDate='2024-07-10',restorationDate='2025-04-20';
 for(const [connection,connectedDate,determiningDate] of [
  ['transfer','','2024-07-10'],
  ['connected','2024-08-01','2024-08-01'],
  ['series','2023-11-02','2023-11-02']
 ]){
  const r=continuity({...transfer,controlDates:{connection,transferDate,connectedDate,restorationDate}});
  assert.deepEqual(r.controlDates,{connection,actualTransfer:transferDate,determiningDate,controlRestored:restorationDate});
  assert.equal(r.annualAllowance,continuity(transfer).annualAllowance);
  assert.ok(depreciationCSV(r).includes(`"result.controlDates.determiningDate","${determiningDate}"`));
  assert.ok(depreciationCSV(r).includes(`"result.controlDates.controlRestored","${restorationDate}"`));
 }
});
test('date records are optional and reject impossible dates or a return of control before transfer',()=>{
 const controlDates={connection:'transfer',transferDate:'2024-02-29'};
 assert.equal(continuity({...transfer,controlDates}).controlDates.controlRestored,null);
 assert.equal(Object.hasOwn(continuity(transfer),'controlDates'),false);
 assert.equal(Object.hasOwn(continuity({...transfer,route:'reacquisition',controlDates}),'controlDates'),false);
 for(const invalid of [
  {...controlDates,connection:''},
  {...controlDates,transferDate:'2025-02-29'},
  {...controlDates,connection:'series',connectedDate:''},
  {...controlDates,restorationDate:'2024-02-28'}
 ])assert.throws(()=>continuity({...transfer,controlDates:invalid}),RangeError);
});
test('§25 worksheet compares the recorded right above, at and below half without rounding',()=>{
 const input={right:'votes',before:'50',after:'50.000001',confirmed:true};
 assert.deepEqual(depreciationControlReference(input).percentages,[
  {when:'before',percent:50,relation:'half'},
  {when:'after',percent:50.000001,relation:'majority'},
 ]);
 assert.equal(depreciationControlReference({...input,before:'49.999999'}).percentages[0].relation,'below');
 for(const changes of [{right:'__proto__'},{after:'100.000001'},{after:'50.0000001'},{confirmed:false}] ){
  assert.throws(()=>depreciationControlReference({...input,...changes}),RangeError);
 }
 assert.throws(()=>depreciationControlReference({confirmed:true}),/Enter a verified right or transfer date/);
});
test('§26 worksheet keeps the restoration anniversary separate from the linked-series date',()=>{
 const dates={connection:'series',transferDate:'2024-02-29',connectedDate:'2023-11-08'};
 for(const [restorationDate,relation] of [
  ['',null],['2024-02-29','same-day'],['2027-02-27','before'],['2027-02-28','on'],['2027-03-01','after'],
 ]){
  const result=depreciationControlReference({dates:{...dates,restorationDate},confirmed:true});
  assert.equal(result.anniversary,'2027-02-28');
  assert.equal(result.dateRelation,relation);
  assert.equal(result.record.determiningDate,'2023-11-08');
  assert.deepEqual(result.percentages,[]);
 }
 for(const number of ['25','26','26א']){
  assert.equal(SECTION_GUIDES[number].status,'partial');
  assert.equal(SECTION_GUIDES[number].links[0][1],'year-end/depreciation/continuity');
 }
});
test('seller reacquisition has continuity arithmetic without inventing a director decision',()=>{assert.equal(continuity({...transfer,route:'reacquisition',directorDecisionVerified:false}).annualAllowance,10000);});
test('24c exception subtracts the taxed inflationary component and does not invent an annual rate',()=>{const r=continuity({...transfer,route:'taxed-transfer',directorDecisionVerified:false,noTaxExceptionVerified:false});assert.equal(r.adjustedOriginalCost,175000);assert.equal(r.annualAllowance,null);assert.equal(r.priorHistory,null);assert.throws(()=>continuity({...transfer,route:'taxed-transfer',taxExceptionVerified:false}));assert.throws(()=>continuity({...transfer,route:'taxed-transfer',taxedInflation:180001}));});
test('CSV contains actual inputs, calculation outputs, null boundaries and primary sources',()=>{const s=depreciationCSV(annual({...base,label:'=HYPERLINK("bad")'}));assert.ok(s.startsWith('\uFEFF'));assert.match(s,/'=HYPERLINK/);assert.ok(s.includes('result.inputs.cost'));assert.ok(s.includes('result.unabsorbed'));assert.ok(s.includes('Not determined'));assert.ok(s.includes('02_0103_100026.pdf'));});
test('all five newly scoped provisions have real routes and one readable depreciation path',()=>{for(const n of ['21','22','23','24','27']){assert.equal(SECTION_GUIDES[n].status,'partial');assert.ok(filterTools({query:n}).some(t=>t.route.startsWith('year-end/depreciation/')));}assert.ok(READING_PATHS.find(p=>p.id==='depreciation').sections.includes('27א'));});
test('UI retains conditional schedule, evidence invalidation, escaping, source conflicts and a form connection',async()=>{const s=await readFile(new URL('../dist/depreciation-workspace.mjs',import.meta.url),'utf8');for(const x of ['Conditional schedule','for(const c of','esc(r.label)','differ','forms/business','same source','dp-export'])assert.ok(s.includes(x),x);});
test('retained official source manifest hashes match the exact read evidence files',async()=>{const manifest=JSON.parse(await readFile(new URL('../research/depreciation/sources.json',import.meta.url),'utf8'));for(const s of manifest.sources){const b=await readFile(new URL('../'+s.path,import.meta.url));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);}});
