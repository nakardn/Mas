import test from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';import{createHash}from'node:crypto';import{improvementRecognition,rentalTimingLedger,exchangeAccrualLedger,timingCSV,lateWageLookback,lateWageCompensation}from'../dist/income-timing.mjs';import{SECTION_GUIDES,READING_PATHS}from'../dist/ordinance-content.mjs';import{filterTools}from'../dist/tool-directory.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`),rScope={classificationVerified:true,receiptVerified:true,expenseVerified:true,capacityVerified:true,scopeVerified:true},fScope={classificationVerified:true,valuationVerified:true,continuityVerified:true,scopeVerified:true};
const receipt=(o={})=>({id:'R',label:'Advance rent',kind:'cash',source:'2(6)',amount:120000,receiptDate:'2025-12-15',mode:'records',...o}),expense=(o={})=>({id:'E',label:'Later cost',receiptId:'R',date:'2026-06-30',amount:10000,mode:'records',...o}),cap=(o={})=>({year:2026,amount:15000,mode:'records',...o}),rent=p=>rentalTimingLedger({...rScope,receipts:[receipt()],expenses:[expense()],capacities:[cap()],...p}),imp=(o={})=>({leaseStart:'2020-01-01',leaseEnd:'2028-12-31',saleDate:'2025-06-01',valuationDate:'2025-06-01',value:200000,constructionCost:500000,applicabilityVerified:true,valuationVerified:true,...o}),fx=p=>exchangeAccrualLedger({...fScope,principal:10000,openingRate:3.5,openingType:'acquisition',currency:'USD',side:'asset',rows:[{year:2025,rate:3.8,settled:false,mode:'records'},{year:2026,rate:3.9,settled:true,mode:'records'}],...p});
test('advance rent is recognized wholly in its actual receipt year rather than spread over service years',()=>{const r=rent({expenses:[],capacities:[]});assert.equal(r.totalIncome,120000);assert.equal(r.origins[0].year,2025);assert.equal(r.years.length,1);assert.equal(r.years[0].recognizedIncome,120000);});
test('§8ב amendment ranges combine independent expense years without changing the total deduction',()=>{
 const receipts=[receipt({id:'R23',receiptDate:'2023-12-15'}),receipt({id:'R24',receiptDate:'2024-12-15'}),receipt({id:'R25'})];
 const expenses=[expense({id:'A',receiptId:'R23'}),expense({id:'B',receiptId:'R23',amount:5000}),
  expense({id:'C',receiptId:'R24',amount:20000}),expense({id:'D',receiptId:'R25',amount:5000}),
  expense({id:'E',receiptId:'R24',date:'2025-06-30',amount:7000}),expense({id:'F',receiptId:'R23',date:'2025-06-30'})];
 const input={receipts,expenses,capacities:[cap(),cap({year:2025,amount:8000})]};
 const forward=rent(input),reverse=rent({...input,expenses:expenses.toReversed()});
 assert.deepEqual(forward.amendmentRanges,[{originYear:2023,entered:9000,minimum:2000,maximum:24000},
  {originYear:2024,entered:20000,minimum:5000,maximum:27000},{originYear:2025,entered:5000,minimum:0,maximum:5000}]);
 assert.deepEqual(reverse.amendmentRanges.map(({entered,...range})=>range),forward.amendmentRanges.map(({entered,...range})=>range));
 assert.deepEqual(reverse.amendmentRanges.map(x=>x.entered),[17000,17000,0]);
 assert.equal(reverse.originAmendments,forward.originAmendments);
 assert.equal(forward.originAmendments,34000);
 assert.equal(forward.currentDeductions,23000);
 assert.match(timingCSV(forward),/"2023","9000","2000","24000"/);
});
test('§8ב amendments are fixed when there is one original year or no competing capacity',()=>{
 const receipts=[receipt(),receipt({id:'S',receiptDate:'2025-12-20'})];
 const expenses=[expense(),expense({id:'F',receiptId:'S'})];
 const group=rent({receipts,expenses});
 assert.deepEqual(group.amendmentRanges,[{originYear:2025,entered:5000,minimum:5000,maximum:5000}]);
 const differentYear=[receipts[0],{...receipts[1],receiptDate:'2024-12-20'}];
 for(const [capacity,expected] of [[0,10000],[20000,0]]) {
  const fixed=rent({receipts:differentYear,expenses,capacities:[cap({amount:capacity})]});
  assert.deepEqual(fixed.amendmentRanges.map(r=>[r.entered,r.minimum,r.maximum]),[[expected,expected,expected],[expected,expected,expected]]);
 }
});
test('gross rent references retain receipt years and exclude scenarios, rights income and noncash income', async () => {
 const {rentalGrossReceiptGroups} = await import('../dist/income-timing.mjs');
 const ledger = rent({
  receipts: [
   receipt({id:'2023', receiptDate:'2023-12-29', amount:13500}),
   receipt({id:'2024', receiptDate:'2024-12-31', amount:12000}),
   receipt({id:'2025', amount:14000}),
   receipt({id:'2025-second', amount:16000}),
   receipt({id:'scenario', mode:'scenario'}),
   receipt({id:'rights', source:'2(7)'}),
   receipt({id:'noncash', kind:'improvements', ...imp()}),
   receipt({id:'future', receiptDate:'2027-01-01', mode:'scenario'})
  ],
  expenses:[expense({receiptId:'2025'})],
  capacities:[cap({amount:0})]
 });
 assert.deepEqual(rentalGrossReceiptGroups(ledger).map(({year,receipts}) => [year, receipts.map(r => r.amount)]), [
  [2023,[13500]],
  [2024,[12000]],
  [2025,[14000,16000]]
 ]);
 assert.equal(ledger.origins.find(r => r.id === '2025').amendedReceiptBase,4000);
 assert.deepEqual(rentalGrossReceiptGroups(fx()),[]);
});
test('annual rental inputs and timing results link in both directions', async () => {
 const timing = await readFile(new URL('../dist/income-timing-workspace.mjs',import.meta.url),'utf8');
 const annual = await readFile(new URL('../dist/annual-rental-workspace.mjs',import.meta.url),'utf8');
 assert.ok(timing.includes("innerHTML=html+(r.kind==='rent'?renderGrossRentReference(r):'')"));
 assert.ok(timing.includes('href="#year-end/reconcile"'));
 assert.ok(annual.includes('href="#year-end/timing/rent"'));
 assert.match(timing,/data-tm-domestic-confirm/);
 assert.match(timing,/loadDomesticRentalGross\(\{year:Number\(reference.dataset.tmRentReference\),gross:selectedGross\(reference\)\}\)/);
});
test('loading a 2023 receipt subtotal clears the destination through its existing input events', async () => {
 const {loadDomesticRentalGross} = await import('../dist/rental-workspace.mjs');
 const fields = Object.fromEntries(['rentalYear','rentalGross','rentalTenant','rentalDomesticStatus'].map(id=>[id,new EventTarget()]));
 fields.rentalTenant.checked = true;
 const seen = [];
 fields.rentalYear.addEventListener('change',()=>seen.push(fields.rentalYear.value));
 fields.rentalGross.addEventListener('input',()=>seen.push(fields.rentalGross.value));
 const previousDocument=globalThis.document,previousLocation=globalThis.location;
 globalThis.document={getElementById:id=>fields[id]};
 globalThis.location={};
 try {
  loadDomesticRentalGross({year:2023,gross:13500});
  assert.deepEqual(seen,['2023','13500']);
  assert.equal(fields.rentalTenant.checked,false);
  assert.match(fields.rentalDomesticStatus.textContent,/confirm the 10% route/);
  assert.equal(globalThis.location.hash,'#investments/rent/domestic');
  assert.throws(()=>loadDomesticRentalGross({year:2023,gross:0}),RangeError);
 } finally {
  if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;
  if(previousLocation===undefined)delete globalThis.location;else globalThis.location=previousLocation;
 }
});
test('two later expenses share the same annual capacity exactly once',()=>{const r=rent({expenses:[expense(),expense({id:'E2',label:'Second cost',amount:20000})]});assert.equal(r.totalExpenses,30000);assert.equal(r.currentDeductions,15000);assert.equal(r.originAmendments,15000);assert.deepEqual(r.allocations.map(e=>[e.currentDeduction,e.originAmendment]),[[10000,0],[5000,15000]]);assert.equal(r.capacities[0].remaining,0);assert.equal(r.origins[0].amendedReceiptBase,105000);});
test('zero capacity explicitly moves the whole later deduction to its actual origin year',()=>{const r=rent({capacities:[cap({amount:0})]});assert.equal(r.currentDeductions,0);assert.equal(r.originAmendments,10000);assert.equal(r.allocations[0].originYear,2025);assert.equal(r.interestAmount,null);assert.equal(r.amendmentDeadline,null);});
test('absence of a capacity row is not silently treated as zero capacity',()=>{assert.throws(()=>rent({capacities:[]}),/explicit/);});
test('origin-year deduction is not silently capped at the receipt or declared a recognized loss',()=>{const r=rent({receipts:[receipt({amount:1000})],expenses:[expense({amount:3000})],capacities:[cap({amount:0})]});assert.equal(r.origins[0].amendedReceiptBase,-2000);assert.equal(r.years[0].selectedSignedBase,-2000);assert.equal(r.recognizedLoss,null);assert.equal(r.finalTax,null);assert.equal(r.refund,null);});
test('costs in the receipt year or before recognition use separate rules, not the later-year mechanism',()=>{for(const date of ['2025-12-31','2024-12-31'])assert.throws(()=>rent({expenses:[expense({date})]}));});
test('each expense follows its own recognized receipt rather than a shared arbitrary origin year',()=>{const r=rent({receipts:[receipt(),receipt({id:'R2',label:'Later receipt',receiptDate:'2026-01-02',amount:50000})],expenses:[expense({date:'2027-01-01',receiptId:'R2',mode:'scenario'})],capacities:[cap({year:2027,amount:0,mode:'scenario'})]});assert.equal(r.allocations[0].originYear,2026);assert.equal(r.origins[0].amendmentDeduction,0);assert.equal(r.origins[1].amendmentDeduction,10000);assert.equal(r.hasScenarios,true);});
test('the reviewed expense row order can change origin allocation without changing shared deductions',()=>{const p={receipts:[receipt(),receipt({id:'R2',label:'Other receipt',amount:50000})],expenses:[expense(),expense({id:'E2',receiptId:'R2'})],capacities:[cap({amount:10000})]},a=rent(p),b=rent({...p,expenses:[...p.expenses].reverse()});assert.equal(a.currentDeductions,b.currentDeductions);assert.equal(a.origins[0].amendmentDeduction,0);assert.equal(b.origins[0].amendmentDeduction,10000);});
test('receipt/expense IDs, origin references, capacity uniqueness and source categories are checked',()=>{for(const p of [{receipts:[receipt(),receipt()]},{expenses:[expense({receiptId:'missing'})]},{capacities:[cap(),cap()]},{receipts:[receipt({source:'2(1)'})]},{expenses:[expense({amount:NaN})]},{receipts:[]}])assert.throws(()=>rent(p));});
test('future receipts, expenses and capacity cannot be represented as actual records',()=>{assert.throws(()=>rent({receipts:[receipt({receiptDate:'2027-01-01'})],expenses:[],capacities:[]}),/future/);assert.throws(()=>rent({expenses:[expense({date:'2027-01-01',mode:'scenario'})],capacities:[cap({year:2027})]}),/future/);});
test('all five rental evidence categories are required',()=>{for(const k of Object.keys(rScope))assert.throws(()=>rent({[k]:false}),/Verify/);});
test('tenant-improvement sale uses its recognition value200000, not construction cost500000',()=>{const r=improvementRecognition(imp());assert.equal(r.trigger,'non-deferral-sale');assert.equal(r.year,2025);assert.equal(r.recognized,200000);assert.equal(r.constructionCost,500000);assert.equal(r.capitalBasisAdjustment,null);});
test('earliest relevant landlord-use or compensation event precedes later sale/lease end',()=>{const r=improvementRecognition(imp({useDate:'2025-02-01',compensationDate:'2025-04-01',valuationDate:'2025-02-01',value:60000}));assert.equal(r.trigger,'landlord-free-or-below-market-use');assert.equal(r.recognized,60000);const c=improvementRecognition(imp({compensationDate:'2025-01-15',valuationDate:'2025-01-15'}));assert.equal(c.trigger,'compensation-entitlement');});
test('a later-date appraisal is not applied silently to an earlier recognition event',()=>{assert.throws(()=>improvementRecognition(imp({useDate:'2025-02-01'})),/earliest/);});
test('actual removal at lease end can yield zero, without erasing an earlier benefit',()=>{const a=improvementRecognition(imp({saleDate:'',leaseEnd:'2025-12-31',valuationDate:'2025-12-31',removedAtEnd:true}));assert.equal(a.recognized,0);assert.equal(a.removedAtEnd,true);const b=improvementRecognition(imp({removedAtEnd:true}));assert.equal(b.recognized,200000);assert.equal(b.removedAtEnd,false);});
test('same-day competing sale is not automatically erased by a removal checkbox',()=>{assert.equal(improvementRecognition(imp({leaseEnd:'2025-06-01',removedAtEnd:true})).recognized,200000);});
test('improvement applicability, valid event dates and post-publication lease scope are required',()=>{for(const p of [{leaseStart:'2009-01-01'},{leaseEnd:'2019-01-01'},{saleDate:'2019-01-01'},{valuationDate:'2025-02-30'},{applicabilityVerified:false},{valuationVerified:false}])assert.throws(()=>improvementRecognition(imp(p)));});
test('the rent ledger integrates the selected noncash trigger without inventing a cost deduction',()=>{const r=rent({receipts:[receipt({kind:'improvements',...imp(),amount:200000})],expenses:[],capacities:[]});assert.equal(r.totalIncome,200000);assert.equal(r.origins[0].date,'2025-06-01');assert.equal(r.totalExpenses,0);});
test('fixed-principal exchange income accrues3000then1000 before counting settlement cash again',()=>{const r=fx();near(r.rows[0].positiveAccruedIncome,3000);near(r.rows[1].positiveAccruedIncome,1000);near(r.positiveIncome,4000);near(r.lifetimeSettlementFX,4000);near(r.signedMovement,4000);});
test('§9(13) comparison keeps qualifying exchange gains and negative movements distinct from cash settlement',()=>{
 const rows=[{year:2025,rate:3.8,settled:false,mode:'records'},{year:2026,rate:3.6,settled:true,mode:'records'}];
 const options={rows,exchangeTreatment:'private-deposit',privateDepositVerified:true};
 const result=fx(options);
 near(result.positiveExemptionCandidate,3000);
 near(result.lifetimeSettlementFX,1000);
 near(result.negativeReview,2000);
 assert.equal(result.positiveTaxableComponent,0);
 assert.equal(result.deductibleLoss,null);
 assert.match(timingCSV(result),/Verify actual receipt and filing treatment separately/);
 assert.equal(fx({rows}).positiveExemptionCandidate,0);
 near(fx({rows}).positiveTaxableComponent,3000);
 assert.throws(()=>fx({...options,privateDepositVerified:false}),/statutory conditions/);
 assert.throws(()=>fx({...options,side:'liability'}),/deposit asset/);
 assert.throws(()=>fx({...options,exchangeTreatment:'unreviewed'}),/supported exchange-difference treatment/);
});
test('cash-basis reporting does not defer the unsettled first-year positive movement',()=>{const r=fx({rows:[{year:2025,rate:3.8,settled:false,mode:'records'}]});near(r.positiveIncome,3000);assert.equal(r.settled,false);assert.equal(r.lifetimeSettlementFX,null);});
test('negative FX movement is preserved for a separate loss review rather than netted as an automatic deduction',()=>{const r=fx({rows:[{year:2025,rate:3.8,settled:false,mode:'records'},{year:2026,rate:3.6,settled:true,mode:'records'}]});near(r.positiveIncome,3000);near(r.negativeReview,2000);near(r.signedMovement,1000);assert.equal(r.deductibleLoss,null);});
test('a liability has the opposite movement sign while the principal remains separate',()=>{const r=fx({side:'liability',openingRate:3.8,rows:[{year:2025,rate:3.5,settled:true,mode:'records'}]});near(r.positiveIncome,3000);assert.equal(r.rows[0].closingILS,35000);near(r.lifetimeSettlementFX,3000);});
test('a prior-close opening does not establish lifetime cash FX gain',()=>{const r=fx({openingType:'prior-close'});assert.equal(r.lifetimeSettlementFX,null);near(r.signedMovement,4000);});
test('FX years must be consecutive, ordered and stop at settlement',()=>{for(const rows of [[{year:2025,rate:3.8,settled:false,mode:'records'},{year:2027,rate:3.9,settled:true,mode:'scenario'}],[{year:2025,rate:3.8,settled:true,mode:'records'},{year:2026,rate:3.9,settled:true,mode:'records'}],[{year:2025,rate:3.8,settled:false,mode:'records'},{year:2025,rate:3.9,settled:false,mode:'records'}]])assert.throws(()=>fx({rows}));});
test('future exchange valuations require scenario labels, not guessed actual rates',()=>{assert.throws(()=>fx({rows:[{year:2027,rate:4,settled:false,mode:'records'}]}),/future/);assert.equal(fx({rows:[{year:2027,rate:4,settled:false,mode:'scenario'}]}).hasScenarios,true);});
test('each FX evidence category and sensible fixed-principal/rate/currency inputs is required',()=>{for(const k of Object.keys(fScope))assert.throws(()=>fx({[k]:false}),/Verify/);for(const p of [{principal:0},{openingRate:0},{currency:'ILS'},{currency:'<x>'},{side:'short'},{openingType:'guess'},{rows:[]}])assert.throws(()=>fx(p));});
test('both timing ledgers conserve income/expense and covered FX movement without hidden rounding',()=>{const r=rent({expenses:[expense({amount:10000.123}),expense({id:'E2',amount:20000.456})]});near(r.totalExpenses,r.currentDeductions+r.originAmendments);const f=fx();near(f.positiveIncome-f.negativeReview,f.signedMovement);near(f.signedMovement,10000*(3.9-3.5));assert.equal(f.finalTax,null);assert.equal(f.refund,null);});
test('exports retain precision, signed balances, source limits and formula-inert labels',()=>{const r=rent({receipts:[receipt({label:'=SUM(A1:A2)',amount:1})],expenses:[expense({amount:1/3})],capacities:[cap({amount:0})]}),c=timingCSV(r);assert.ok(c.includes("'=SUM"));assert.ok(c.includes('0.3333333333333333'));assert.match(c,/Original-year|Original year|Origin-year|origin/);assert.match(timingCSV(fx()),/Negative movements, not automatic deductions/);});
test('both sections expose distinct scoped calculation routes and one timing reading path',()=>{for(const[n,r]of[['8ב','rent'],['8ג','fx']]){assert.equal(SECTION_GUIDES[n].status,'partial');assert.ok(filterTools({query:n}).some(t=>t.route==='year-end/timing/'+r));}assert.ok(READING_PATHS.find(p=>p.id==='income-timing').sections.includes('159א'));});
test('retained official timing evidence matches its reviewed source hashes and bytes',async()=>{const m=JSON.parse(await readFile(new URL('../research/income-timing/sources.json',import.meta.url),'utf8'));assert.equal(m.sources.length,3);for(const s of m.sources){const b=await readFile(new URL('../'+s.path,import.meta.url));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);}assert.ok(m.open.length>=3);});
test('arrears allocation reproduces Circular 2/2022 example A and combines same-year amounts exactly', async () => {
 const {allocateArrears} = await import('../dist/income-timing.mjs');
 const items = [
  {year:2012, amount:10000}, {year:2013, amount:20000},
  {year:2014, amount:8000}, {year:2015, amount:9000},
  {year:2016, amount:35000},
 ];
 const result = allocateArrears({receiptYear:2021, items});
 assert.equal(result.firstYear, 2016);
 assert.equal(result.total, 8200000);
 assert.equal(result.older, 4700000);
 assert.deepEqual(result.rows.filter(row=>row.agorot), [
  {year:2016, agorot:3500000},
  {year:2021, agorot:4700000},
 ]);
 const cents = allocateArrears({receiptYear:2026,items:[{year:2020,amount:'0.01'},{year:2026,amount:'1.03'}]});
 assert.equal(cents.rows.at(-1).agorot, 104);
 assert.throws(()=>allocateArrears({receiptYear:2026,items:[{year:2027,amount:1}]}), /attributed year/);
 assert.throws(()=>allocateArrears({receiptYear:2026,items:[{year:2026,amount:'1.001'}]}), /two decimal places/);
});
test('a 2011 receipt includes 2006 in its pension arrears window and keeps older amounts in 2011', async () => {
 const {allocateArrears, allocateVacationPayout} = await import('../dist/income-timing.mjs');
 const items = [{year:2005, amount:3000}, {year:2006, amount:6000}];
 const result = allocateArrears({receiptYear:2011, items});
 assert.equal(result.firstYear, 2006);
 assert.deepEqual(result.rows.filter(row=>row.agorot), [
  {year:2006, agorot:600000}, {year:2011, agorot:300000},
 ]);
 assert.throws(()=>allocateArrears({receiptYear:2010, items}), /2011 to 2026/);
 assert.throws(()=>allocateVacationPayout({receiptYear:2011, amount:1000, eligibleYears:2, requestedYears:2}), /2021 to 2026/);
});
test('pension lump-sum allocation matches the circular’s employer, incapacity and survivor windows', async () => {
 const {allocatePensionLumpSum} = await import('../dist/income-timing.mjs');
 const inputs={receiptYear:2021, amount:82000, scopeVerified:true};
 const ordinary=allocatePensionLumpSum({...inputs,kind:'ordinary',firstEntitlementYear:2013});
 assert.equal(ordinary.firstYear,2016);
 assert.deepEqual(ordinary.rows.map(row=>row.year),[2016,2017,2018,2019,2020,2021]);
 assert.ok(ordinary.rows.every(row=>row.agorot===8200000/6));
 assert.equal(ordinary.roundedShares,true);
 for(const kind of ['incapacity','survivor']){
  const result=allocatePensionLumpSum({...inputs,kind,firstEntitlementYear:2018});
  assert.deepEqual(result.rows.map(row=>row.year),[2018,2019,2020,2021]);
  assert.ok(result.rows.every(row=>row.agorot===2050000));
 }
 assert.throws(()=>allocatePensionLumpSum({...inputs,kind:'ordinary',firstEntitlementYear:2022}),/first verified entitlement year/);
 assert.throws(()=>allocatePensionLumpSum({...inputs,kind:'ordinary',firstEntitlementYear:2021,scopeVerified:false}),/Verify/);
});
test('ordinary pension forward spreading starts at receipt and applies rounding, minimum and cap', async () => {
 const {allocatePensionLumpSumForward} = await import('../dist/income-timing.mjs');
 const inputs={receiptYear:2026,kind:'ordinary',amount:60000,scopeVerified:true,ageRule:'ordinary'};
 const run=(commutedYears,overrides)=>allocatePensionLumpSumForward({...inputs,commutedYears,...overrides});
 assert.equal(run(6).status,'unavailable');
 assert.deepEqual(run(9.999).rows.map(row=>row.year),[2026,2027]);
 assert.deepEqual(run(10).rows.map(row=>row.year),[2026,2027,2028]);
 assert.equal(run(32).rows.length,6);
 assert.throws(()=>run(12,{firstYearChoice:'late'}),/starts in the receipt year/);
});
test('the pension age schedule matches the published examples and flags divergent readings', async () => {
 const {allocatePensionLumpSumForward} = await import('../dist/income-timing.mjs');
 const inputs={receiptYear:2026,kind:'ordinary',amount:60000,scopeVerified:true,ageRule:'section75',commutedYears:24};
 for(const [ageAtCommutation,years] of [[73,6],[74,5],[77,5],[78,4],[93,1]]){
  const result=allocatePensionLumpSumForward({...inputs,ageAtCommutation});
  assert.equal(result.ageLimit,years);
  assert.equal(result.rows.length,years);
 }
 assert.equal(allocatePensionLumpSumForward({...inputs,ageAtCommutation:94}).status,'unavailable');
 const shorter={...inputs,ageAtCommutation:74,commutedYears:12};
 assert.equal(allocatePensionLumpSumForward(shorter).status,'review');
 assert.equal(allocatePensionLumpSumForward({...shorter,confirmedYears:2}).rows.length,2);
 assert.throws(()=>allocatePensionLumpSumForward({...shorter,confirmedYears:4}),/confirmed allocation/);
});
test('incapacity and survivor pension forward schedules use confirmed counts and distinct delay options', async () => {
 const {allocatePensionLumpSumForward} = await import('../dist/income-timing.mjs');
 for (const kind of ['incapacity','survivor']){
  const inputs={receiptYear:2026,kind,amount:60000,scopeVerified:true,confirmedYears:3};
  const run=(firstYearChoice)=>allocatePensionLumpSumForward({...inputs,firstYearChoice});
  assert.deepEqual(run('receipt').rows.map(row=>row.year),[2026,2027,2028]);
  assert.deepEqual(run('late').rows.map(row=>row.year),[2027,2028,2029]);
  assert.deepEqual(run('defer').rows.map(row=>row.agorot),[3000000,3000000]);
  assert.equal(allocatePensionLumpSumForward({...inputs,confirmedYears:1,firstYearChoice:'defer'}).status,'unavailable');
  assert.throws(()=>allocatePensionLumpSumForward({...inputs,confirmedYears:7}),/one to six/);
 }
});
test('continuity withdrawal uses the work-year overlap in both published backward examples', async () => {
 const {allocateContinuityWithdrawal} = await import('../dist/income-timing.mjs');
 const inputs={reversalYear:2021,amount:60000,direction:'backward',scopeVerified:true,firstWorkYear:1993};
 const pension=allocateContinuityWithdrawal({...inputs,kind:'pension',priorDirection:'none',lastWorkYear:2017});
 const severance=allocateContinuityWithdrawal({...inputs,kind:'severance',lastWorkYear:2019});
 assert.deepEqual(pension.rows,[{year:2016,agorot:3000000},{year:2017,agorot:3000000}]);
 assert.deepEqual(severance.rows.map(row=>row.year),[2016,2017,2018,2019]);
 assert.ok(severance.rows.every(row=>row.agorot===1500000));
 assert.equal(allocateContinuityWithdrawal({...inputs,kind:'severance',lastWorkYear:2015}).status,'unavailable');
 assert.equal(allocateContinuityWithdrawal({...inputs,kind:'pension',priorDirection:'forward',lastWorkYear:2017}).status,'unavailable');
});
test('pension and severance continuity have different forward clocks', async () => {
 const {allocateContinuityWithdrawal} = await import('../dist/income-timing.mjs');
 const inputs={reversalYear:2026,amount:60000,direction:'forward',scopeVerified:true};
 const pension={...inputs,kind:'pension',priorDirection:'forward',originalFirstYear:2023,originalYears:6};
 assert.deepEqual(allocateContinuityWithdrawal(pension).rows.map(row=>row.year),[2026,2027,2028]);
 assert.equal(allocateContinuityWithdrawal({...pension,originalYears:3}).status,'unavailable');
 assert.equal(allocateContinuityWithdrawal({...pension,priorDirection:'backward'}).status,'unavailable');
 assert.throws(()=>allocateContinuityWithdrawal({...pension,priorDirection:''}),/earlier grant/);
 const severance={...inputs,reversalYear:2021,kind:'severance',serviceYears:24};
 assert.deepEqual(allocateContinuityWithdrawal(severance).rows.map(row=>row.year),[2021,2022,2023,2024,2025,2026]);
 assert.equal(allocateContinuityWithdrawal({...severance,serviceYears:6}).status,'review');
 assert.equal(allocateContinuityWithdrawal({...severance,start:'defer'}).rows[0].year,2022);
 assert.throws(()=>allocateContinuityWithdrawal({...severance,start:'late'}),/late-retirement condition/);
});
test('death grant uses the shared exemption, verified recipient share and death-year window', async () => {
 const {allocateDeathGrant} = await import('../dist/income-timing.mjs');
 const base={deathYear:2026,receiptYear:2026,firstWorkYear:2017,route:'recipient',recipient:'survivor',amount:400000,lastSalary:15000,serviceYears:10,sharePercent:50,scopeVerified:true};
 const result=allocateDeathGrant(base);
 assert.equal(result.exempt,27520000);
 assert.equal(result.taxable,12480000);
 assert.equal(result.allocationAmount,6240000);
 assert.equal(result.statutoryMaximumRate,0.4);
 assert.deepEqual(result.rows,Array.from({length:6},(_,i)=>({year:2021+i,agorot:1040000})));
 for(const year of [2024,2025]){
  const fractional=allocateDeathGrant({...base,deathYear:year,receiptYear:year,firstWorkYear:year-2,serviceYears:2.5,lastSalary:10000});
  assert.equal(fractional.exempt,5000000);
  assert.equal(fractional.rows.length,3);
 }
 assert.equal(allocateDeathGrant({...base,amount:10000}).status,'zero');
 assert.throws(()=>allocateDeathGrant({...base,receiptYear:2025}),/different year/);
});
test('the death grant election and unverified heir distribution follow distinct treatments', async () => {
 const {allocateDeathGrant} = await import('../dist/income-timing.mjs');
 const base={deathYear:2026,receiptYear:2026,firstWorkYear:2024,amount:60000,scopeVerified:true};
 const election=allocateDeathGrant({...base,route:'deceased-election'});
 assert.equal(election.statutoryMaximumRate,null);
 assert.equal(election.exempt,undefined);
 assert.deepEqual(election.rows.map(row=>row.agorot),[2000000,2000000,2000000]);
 const heir=allocateDeathGrant({...base,route:'recipient',recipient:'other-heir',lastSalary:10000,serviceYears:1,sharePercent:25});
 assert.equal(heir.allocationAmount,1000000);
 assert.equal(heir.status,'review');
 assert.equal(heir.rows,undefined);
});
test('late retirement grant comparison reproduces all three circular examples', async () => {
 const {compareLateRetirementGrant} = await import('../dist/income-timing.mjs');
 const inputs={firstWorkYear:1994,retirementYear:2017,deathYear:2018,receiptYear:2021,amount:240000,serviceYears:24,scopeVerified:true};
 const a=compareLateRetirementGrant(inputs);
 const years=option=>option.rows.map(row=>row.year);
 assert.deepEqual(years(a.unspread),[2018]);
 assert.deepEqual(years(a.backward),[2016,2017]);
 assert.deepEqual(years(a.forward),[2017,2018]);
 assert.equal(a.forward.rows[0].agorot,12000000);
 const b=compareLateRetirementGrant({...inputs,retirementYear:2014});
 assert.deepEqual(years(b.unspread),[2018]);
 assert.equal(b.backward.status,'unavailable');
 assert.equal(b.forward.status,'unavailable');
 const c=compareLateRetirementGrant({...inputs,retirementYear:2019,deathYear:2020});
 assert.deepEqual(years(c.unspread),[2020]);
 assert.deepEqual(years(c.backward),[2016,2017,2018,2019]);
 assert.deepEqual(years(c.forward),[2019,2020]);
});
test('posthumous retirement grant preserves the forward filing window and the death-year cutoff', async () => {
 const {compareLateRetirementGrant} = await import('../dist/income-timing.mjs');
 const inputs={firstWorkYear:1994,retirementYear:2016,deathYear:2018,receiptYear:2021,amount:240000,serviceYears:24,scopeVerified:true};
 assert.equal(compareLateRetirementGrant({...inputs,retirementYear:2015}).forward.status,'unavailable');
 assert.equal(compareLateRetirementGrant(inputs).forward.rows.length,3);
 assert.deepEqual(compareLateRetirementGrant({...inputs,start:'defer'}).forward.rows.map(row=>row.year),[2017,2018]);
 assert.equal(compareLateRetirementGrant({...inputs,start:'defer',deathYear:2016}).forward.status,'unavailable');
 assert.equal(compareLateRetirementGrant({...inputs,serviceYears:6}).forward.status,'review');
 assert.throws(()=>compareLateRetirementGrant({...inputs,deathYear:2015}),/chronological/);
 assert.throws(()=>compareLateRetirementGrant({...inputs,scopeVerified:false}),/before|earlier retirement/);
});
test('death during an approved spread transfers only later years to the default death-year amount', async () => {
 const {reviewApprovedSpreadAtDeath} = await import('../dist/income-timing.mjs');
 const inputs={deathYear:2026,originalFirstYear:2024,originalYears:6,amount:120000,paymentStatus:'none',scopeVerified:true};
 const r=reviewApprovedSpreadAtDeath(inputs);
 assert.equal(r.originalDeathAmount,2000000);
 assert.equal(r.futureAmount,6000000);
 assert.equal(r.deathYearAmount,8000000);
 assert.deepEqual(r.futureRows.map(row=>row.year),[2027,2028,2029]);
 assert.equal(reviewApprovedSpreadAtDeath({...inputs,originalYears:3}).status,'completed');
 const deferred=reviewApprovedSpreadAtDeath({...inputs,originalFirstYear:2027});
 assert.equal(deferred.originalDeathAmount,0);
 assert.equal(deferred.deathYearAmount,12000000);
 assert.equal(reviewApprovedSpreadAtDeath({...inputs,paymentStatus:'unknown'}).status,'review');
});
test('approved spread death options keep the original income, heir share and earlier tax separate', async () => {
 const {reviewApprovedSpreadAtDeath} = await import('../dist/income-timing.mjs');
 const base={deathYear:2026,originalFirstYear:2024,originalYears:6,amount:120000,paymentStatus:'none',scopeVerified:true};
 const input={...base,newFirstYear:2023,heirSharePercent:25};
 const r=reviewApprovedSpreadAtDeath({...input,securityVerified:true});
 assert.deepEqual(r.newSchedule.rows.map(row=>row.agorot),[3000000,3000000,3000000,3000000]);
 assert.deepEqual(r.heirSchedule.map(row=>row.agorot),[500000,500000,500000]);
 assert.equal(reviewApprovedSpreadAtDeath(input).heirSchedule,null);
 const paid=reviewApprovedSpreadAtDeath({...input,paymentStatus:'qualifying',futureTaxAmount:11000,securityVerified:true});
 assert.equal(paid.status,'paid');
 assert.equal(paid.futureTax,1100000);
 assert.equal(paid.newSchedule,undefined);
 assert.equal(paid.deathYearAmount,undefined);
 assert.throws(()=>reviewApprovedSpreadAtDeath({...input,newFirstYear:2020}),/ending in death/);
});
test('vacation redemption matches the circular’s example and applies the separate service limit', async () => {
 const {allocateVacationPayout} = await import('../dist/income-timing.mjs');
 const criteria = {receiptYear:2021, amount:60000, eligibleYears:10, requestedYears:6};
 const result = allocateVacationPayout(criteria);
 assert.equal(result.firstYear, 2016);
 assert.equal(result.rows.at(-1).year, 2021);
 assert.deepEqual(result.rows.map(row=>row.agorot), Array(6).fill(1000000));
 const shorter = allocateVacationPayout({...criteria, amount:'100.00', eligibleYears:4, requestedYears:3});
 assert.equal(shorter.firstYear, 2019);
 assert.equal(shorter.maximumYears, 4);
 assert.equal(shorter.roundedShares, true);
 assert.ok(shorter.rows.every(row=>row.agorot===10000/3));
 assert.throws(()=>allocateVacationPayout({...criteria,eligibleYears:5}), /1 to 5 calculation years/);
});

test('§9(21) uses the strict monthly threshold for each lookback year',()=>{
 const result=lateWageCompensation({receivedDate:'2025-01-15',monthlyMaxima:{2023:8760,2024:9000},
  compensation:1200.03,linkageAndInterest:1000.02,recordsVerified:true});
 assert.deepEqual(result.lookback,{first:'2023-01',last:'2024-12',years:[{year:2023,ceiling:8760},{year:2024,ceiling:9000}]});
 assert.equal(result.limitTriggered,false);
 assert.equal(result.aboveCap,200.01);
 assert.equal(result.taxComponent,0);
 assert.equal(result.remainingExempt,1000.02);
 const next=lateWageLookback('2026-06-30');
 assert.equal(next.first,'2024-06');
 assert.equal(next.last,'2026-05');
 assert.deepEqual(next.years,[2024,2025,2026].map(year=>({year,ceiling:9000})));
});

test('§9(21) keeps the tax component apart from compensation outside the exemption cap',()=>{
 const input={receivedDate:'2025-06-30',monthlyMaxima:{2023:8760.01,2024:9000,2025:9000},
  compensation:1200.03,linkageAndInterest:1000.02,recordsVerified:true};
 const pending=lateWageCompensation(input);
 assert.equal(pending.limitTriggered,true);
 assert.equal(pending.cappedCompensation,1000.02);
 assert.equal(pending.aboveCap,200.01);
 assert.equal(pending.taxComponent,null);
 assert.equal(pending.remainingExempt,null);
 const known=lateWageCompensation({...input,taxComponent:25.01});
 assert.equal(known.taxComponent,25.01);
 assert.equal(known.remainingExempt,975.01);
 assert.equal(lateWageCompensation({...input,linkageAndInterest:0}).remainingExempt,0);
 assert.throws(()=>lateWageCompensation({...input,taxComponent:1000.03}),/cannot exceed/);
 assert.throws(()=>lateWageCompensation({...input,monthlyMaxima:{2023:0,2024:0}}),/income for 2025/);
 assert.throws(()=>lateWageCompensation({...input,recordsVerified:false}),/Verify/);
 assert.throws(()=>lateWageLookback('2024-06-30'),/2025 or 2026/);
});
