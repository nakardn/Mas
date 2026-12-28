import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {departureGain,ordinaryDisposal} from '../dist/capital-components.mjs';
import {CAPITAL_EXPLANATIONS} from '../dist/capital-gains-explanations.mjs';
import {CAPITAL_ROUTES,repoSaleReference,repoProceedingReference,deferredExitGain,digitalPaymentSaleDates,exitHoldingPeriods,fundStatusChangeDates,rdSubscriptionWindow} from '../dist/capital-routes.mjs';

test('The repurchase workflow holds the sale reference open when a condition or contract term is unresolved',()=>{
 const verified=[true,true,true,true];
 for(const type of ['repo','exposure']){
  assert.equal(repoSaleReference({type,verified,agreement:'default'}),'sale-reference');
  assert.equal(repoSaleReference({type,verified,agreement:'different'}),'contract-review');
  assert.equal(repoSaleReference({type,verified}),'agreement-review');
  assert.equal(repoSaleReference({type,verified:[true,true,false,true],agreement:'default'}),'definition-review');
 }
 assert.equal(repoSaleReference({type:'other',verified,agreement:'default'}),'definition-review');
});

test('The debt-arrangement transition uses the proceeding start and the confirmed status of older Part Ten cases',()=>{
 assert.equal(repoProceedingReference({startedOn:'2026-02-30'}),'check-start');
 assert.equal(repoProceedingReference({startedOn:'2026-01-31'}),'before-amendment');
 assert.equal(repoProceedingReference({startedOn:'2026-01-31',pendingPartTen:true}),'prior-part-ten');
 assert.equal(repoProceedingReference({startedOn:'2026-02-01',pendingPartTen:true}),'amended-definition');
});

test('verified cryptocurrency disposal reports compare the sale date plus 30 calendar days', () => {
 const example = {saleDate:'2025-12-12', confirmed:true};
 assert.deepEqual(digitalPaymentSaleDates(example), {reference:'2026-01-11',comparison:null});
 assert.equal(digitalPaymentSaleDates({...example,filedOn:'2026-01-11'}).comparison,'on');
 assert.equal(digitalPaymentSaleDates({...example,filedOn:'2026-01-12'}).comparison,'after');
 assert.equal(digitalPaymentSaleDates({...example,filedOn:'2025-12-11'}).comparison,'check-filing-date');
 assert.equal(digitalPaymentSaleDates({...example,confirmed:false}),null);
 assert.equal(digitalPaymentSaleDates({...example,saleDate:'2024-02-30'}),null);
 assert.equal(digitalPaymentSaleDates({...example,saleDate:'2023-12-31'}),null);
 assert.equal(digitalPaymentSaleDates({...example,saleDate:'2027-01-01'}),null);
});
test('Exit-tax dates distinguish the preceding deemed sale day from both elapsed holding periods',()=>{
 const dates={acquisitionDate:'2024-02-28',cessationDate:'2024-03-01',saleDate:'2024-04-01'};
 assert.deepEqual(exitHoldingPeriods(dates),{deemedSaleDate:'2024-02-29',daysToExit:2,totalDays:33});
 assert.deepEqual(exitHoldingPeriods({cessationDate:'2026-01-01'}),{deemedSaleDate:'2025-12-31'});
 for(const change of [{acquisitionDate:''},{saleDate:'2024-03-01'},{acquisitionDate:'2024-03-02'},{cessationDate:'2025-02-29'},{cessationDate:'0001-01-01'}]){
  assert.equal(exitHoldingPeriods({...dates,...change}),null);
 }
});
test('Deemed departure gain splits the verified consideration into real gain and inflation',()=>{
 const facts={deemedConsideration:180000,remainingCost:100000,adjustedRemainingCost:120000,recordsVerified:true};
 assert.deepEqual(departureGain(facts),{nominalResult:80000,nominalGain:80000,nominalLoss:0,inflation:20000,realGain:60000});
 assert.equal(departureGain({...facts,deemedConsideration:110000}).realGain,0);
 assert.equal(departureGain({...facts,deemedConsideration:90000}).nominalLoss,10000);
 assert.equal(departureGain({...facts,adjustedRemainingCost:99000}),null);
 assert.equal(departureGain({...facts,recordsVerified:false}),null);
});
test('§92א payment dates include both endpoints and exclude the gap and later sunset period',()=>{
 for(const date of ['2016-07-01','2019-06-30'])assert.match(rdSubscriptionWindow(date),/original subscription window/);
 for(const date of ['2023-07-31','2024-02-29','2026-12-31'])assert.match(rdSubscriptionWindow(date),/revived subscription window/);
 for(const date of ['2016-06-30','2019-07-01','2023-07-30','2027-01-01','2028-12-31'])assert.match(rdSubscriptionWindow(date),/outside both/);
 for(const date of ['',null,'2023-02-29','2024-02-30','2026-13-01','0000-01-01'])assert.equal(rdSubscriptionWindow(date),null);
});
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {FORMS,SOURCES} from '../dist/data.mjs';
const p={year:2026,kind:'ordinary',grossValue:220000,sellingExpenses:20000,remainingCost:100000,adjustedRemainingCost:110000,lossUsed:10000,otherOrdinaryIncome:180000,age60:false,substantial:false,recordsVerified:true,scopeVerified:true};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} vs ${b}`);
test('Constructed ordinary case traces net200000,nominal100000,inflation10000,real90000,loss10000 and20000rate component',()=>{const r=ordinaryDisposal(p);for(const [k,v] of Object.entries({consideration:200000,nominalGain:100000,inflation:10000,realGain:90000,taxableRealGain:80000,taxComponent:20000}))assert.equal(r[k],v);});
test('Substantial securities case uses30percent ceiling while a generic asset cannot select it',()=>{const r=ordinaryDisposal({...p,kind:'security',substantial:true});assert.equal(r.ceiling,.30);assert.equal(r.taxComponent,24000);assert.throws(()=>ordinaryDisposal({...p,substantial:true}));});
test('Verified age60 entitlement permits6000 on a60000gain rather than an automatic15000',()=>{const r=ordinaryDisposal({...p,grossValue:160000,sellingExpenses:0,adjustedRemainingCost:100000,lossUsed:0,otherOrdinaryIncome:0,age60:true});assert.equal(r.realGain,60000);assert.equal(r.taxComponent,6000);assert.equal(r.bands.length,1);});
test('Gain is the highest slice: other80000 plus gain100000 uses4120at10,36600at14 and59280at20',()=>{const r=ordinaryDisposal({...p,grossValue:200000,sellingExpenses:0,adjustedRemainingCost:100000,lossUsed:0,otherOrdinaryIncome:80000,age60:true});assert.deepEqual(r.bands.map(b=>[b.base,b.rate]),[[4120,.10],[36600,.14],[59280,.20]]);assert.equal(r.taxComponent,17392);});
test('Higher ordinary bands are capped per slice at25or30 without taxing the other-income base again',()=>{for(const substantial of [false,true]){const r=ordinaryDisposal({...p,kind:'security',substantial,otherOrdinaryIncome:600000,age60:true});assert.equal(r.taxComponent,80000*(substantial?.30:.25));assert.ok(r.bands.every(b=>b.rate===r.ceiling));}});
test('Specified unindexed debt treats all gain as real and ignores inactive indexed-basis input',()=>{for(const substantial of [false,true]){const r=ordinaryDisposal({...p,kind:'debt',grossValue:130000,sellingExpenses:0,adjustedRemainingCost:NaN,lossUsed:0,substantial});assert.equal(r.realGain,30000);assert.equal(r.inflation,0);assert.equal(r.adjustedRemainingCost,null);assert.equal(r.taxComponent,substantial?6000:4500);}});
test('Low age60 debt gain can still use a lower ordinary band below its15percent ceiling',()=>{const r=ordinaryDisposal({...p,kind:'debt',grossValue:160000,sellingExpenses:0,lossUsed:0,otherOrdinaryIncome:0,age60:true});assert.equal(r.ceiling,.15);assert.equal(r.taxComponent,6000);});
test('Inflation is limited to positive nominal gain and cannot create a real capital loss',()=>{const r=ordinaryDisposal({...p,grossValue:105000,sellingExpenses:0,adjustedRemainingCost:120000,lossUsed:0});assert.equal(r.nominalGain,5000);assert.equal(r.inflation,5000);assert.equal(r.realGain,0);assert.equal(r.taxComponent,0);});
test('Verified loss used cannot exceed real gain; complete use yields zero rather than refund',()=>{assert.throws(()=>ordinaryDisposal({...p,lossUsed:90000.01}));const r=ordinaryDisposal({...p,lossUsed:90000});assert.equal(r.taxComponent,0);assert.equal(r.refundOrDebt,null);});
test('A nominal loss is arithmetic only and does not certify an eligible carry-forward',()=>{const r=ordinaryDisposal({...p,grossValue:80000,sellingExpenses:0,lossUsed:0});assert.equal(r.nominalLoss,20000);assert.equal(r.eligibleLoss,null);assert.equal(r.taxComponent,0);assert.equal(r.inflation,0);});
test('Verified sale expenses can exceed receipts without manufacturing negative tax',()=>{const r=ordinaryDisposal({...p,grossValue:1000,sellingExpenses:1500,remainingCost:2000,adjustedRemainingCost:2000,lossUsed:0});assert.equal(r.consideration,-500);assert.equal(r.nominalLoss,2500);assert.equal(r.taxComponent,0);});
test('Unsupported years, kinds, declining index and truthy scope/status substitutes are rejected',()=>{for(const year of [2025,2027,'2026',NaN])assert.throws(()=>ordinaryDisposal({...p,year}));for(const kind of ['reit','business','crypto-special',null])assert.throws(()=>ordinaryDisposal({...p,kind}));assert.throws(()=>ordinaryDisposal({...p,adjustedRemainingCost:99999}));for(const k of ['age60','substantial'])for(const v of [0,1,null,undefined,'true'])assert.throws(()=>ordinaryDisposal({...p,[k]:v}));for(const k of ['recordsVerified','scopeVerified'])for(const v of [false,1,'true',null,undefined])assert.throws(()=>ordinaryDisposal({...p,[k]:v}));});
test('Malformed or out-of-range active monetary inputs fail explicitly',()=>{for(const k of ['grossValue','sellingExpenses','remainingCost','adjustedRemainingCost','lossUsed','otherOrdinaryIncome'])for(const v of [-1,NaN,Infinity,-Infinity,undefined,null,'1000',1e9+.1])assert.throws(()=>ordinaryDisposal({...p,[k]:v}),k);});
test('Slices conserve taxable gain and their rates never exceed the selected ceiling over boundaries',()=>{for(const age60 of [false,true])for(const otherOrdinaryIncome of [0,84119,84120,120720,227999,228000,301200,560280,800000])for(const gain of [0,.01,1,100000,800000]){const r=ordinaryDisposal({...p,grossValue:100000+gain,sellingExpenses:0,adjustedRemainingCost:100000,lossUsed:0,otherOrdinaryIncome,age60});near(r.bands.reduce((s,b)=>s+b.base,0),gain);assert.ok(r.taxComponent>=0&&r.taxComponent<=gain*.25+1e-8);}});
test('Fractional calculations remain unrounded and verified inputs are not mutated',()=>{const input=Object.freeze({...p,grossValue:220000.123456789,sellingExpenses:20000.012345678,lossUsed:10000.003456789}),r=ordinaryDisposal(input);assert.notEqual(r.taxComponent,Number(r.taxComponent.toFixed(2)));assert.equal(input.grossValue,220000.123456789);near(r.realGain+r.inflation,r.nominalGain);for(const k of ['eligibleLoss','finalAnnualTax','additionalTax','refundOrDebt'])assert.equal(r[k],null);});
test('Every30captured PartV entry has a scoped guide while all comprehensive flags stay pending',async()=>{const d=JSON.parse(await readFile(new URL('../dist/legal/ordinance.json',import.meta.url))),plan=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url))),entries=d.entries.filter(e=>e.partId==='part-05');assert.equal(entries.length,30);assert.equal(Object.keys(CAPITAL_EXPLANATIONS).length,25);for(const e of entries){assert.ok(EXPLANATIONS[e.number],e.number);const c=plan.entries.find(c=>c.id===e.id);for(const k of ['comprehensiveLegalReview','comprehensiveRegulationsReview','comprehensiveEffectiveDateReview'])assert.equal(c[k],'pending');}assert.equal(READING_PATHS.find(p=>p.id==='capital-events').sections.length,30);assert.equal(SECTION_GUIDES['91'].status,'partial');});
test('Captured official PDFs retain exact original bytes and bounded review inventories',async()=>{const inv=JSON.parse(await readFile(new URL('../research/capital-gains/sources.json',import.meta.url)));assert.equal(inv.documents.length,5);for(const d of inv.documents){const b=await readFile(new URL('../research/capital-gains/'+d.file,import.meta.url));assert.equal(b.length,d.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),d.sha256);}assert.deepEqual(inv.documents.find(d=>d.file==='annual-guide-2025.pdf').readPages,[40,46,47,48,49,50]);});
test('Form year/revision and printed discrepancies remain distinct from verified statutory arithmetic',async()=>{const note=await readFile(new URL('../research/capital-gains-agent.md',import.meta.url),'utf8');assert.match(note,/17-12\+9/);assert.match(note,/22א/);assert.match(note,/2025.*2026/s);assert.match(SOURCES.capitalDisposal.note,/stale row/);assert.match(FORMS.find(f=>f.id==='1399י').description,/2025/);assert.match(CAPITAL_EXPLANATIONS['92א'].paragraphs.join(' '),/July 2016.*2017.*December 2026.*December 2028/);assert.match(CAPITAL_EXPLANATIONS['100ג'].paragraphs.join(' '),/does not separately reproduce/);});
test('Workspace integrates fourteen distinct paths, active-field disabling, exact exports and all investment modes',async()=>{assert.equal(Object.keys(CAPITAL_ROUTES).length,14);for(const t of Object.values(CAPITAL_ROUTES)){assert.ok(t.checks.length===3);assert.ok(SECTION_GUIDES[t.section]);}const ui=await readFile(new URL('../dist/capital-workspace.mjs',import.meta.url),'utf8'),host=await readFile(new URL('../dist/investment-workspace.mjs',import.meta.url),'utf8');assert.match(ui,/capitalAdjusted'\).disabled=k==='debt'/);assert.match(ui,/capitalSubstantial'\).disabled=k==='ordinary'/);assert.match(ui,/current=null/);assert.match(ui,/String\(v\)/);assert.match(host,/if\(mode==='capital'\)setCapitalTopic/);assert.match(host,/capital:'invest-capital'/);});
test('Deferred exit gain applies the verified holding-period fraction and excludes invalid inputs',()=>{
 const facts={realGain:120000,daysToExit:600,totalDays:900,routeVerified:true};
 assert.deepEqual(deferredExitGain(facts),{share:2/3,taxableGain:80000});
 assert.ok(Math.abs(deferredExitGain({...facts,verifiedRatePercent:25.125}).taxComponent-20100)<1e-9);
 assert.equal(deferredExitGain({...facts,verifiedRatePercent:0}).taxComponent,0);
 assert.equal(deferredExitGain({...facts,verifiedRatePercent:100}).taxComponent,80000);
 for(const verifiedRatePercent of [-1,100.01,NaN,Infinity,'25',null]){
  assert.equal(deferredExitGain({...facts,verifiedRatePercent}),null);
 }
 assert.equal(deferredExitGain({...facts,realGain:0}).taxableGain,0);
 for(const change of [{routeVerified:false},{totalDays:600},{totalDays:599},{daysToExit:3.5},{realGain:-100},{realGain:Infinity}]){
  assert.equal(deferredExitGain({...facts,...change}),null);
 }
 assert.equal(SECTION_GUIDES['100א'].status,'partial');
});

test('Fund conversion dates run from the notice year end',()=>{
 const input={noticeDate:'2025-09-01',confirmed:true};
 assert.deepEqual(fundStatusChangeDates(input),{status:'reference',deemedSaleDate:'2025-12-31',paymentReference:'2026-01-30',comparison:null});
 assert.equal(fundStatusChangeDates({...input,paidOn:'2026-01-30'}).comparison,'on');
 assert.equal(fundStatusChangeDates({...input,paidOn:'2026-01-31'}).comparison,'after');
 assert.equal(fundStatusChangeDates({...input,paidOn:'2025-12-30'}).status,'check-dates');
 assert.equal(fundStatusChangeDates({...input,confirmed:false}).status,'verify-notice');
});
