import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
import {localityCredit,localityCessationCredit,localityMoveCredit,shiftCredit,shiftExtensionApplies,specialSalaryCredit,searchLocalities,LOCALITY_BANDS,LOCALITY_BANDS_BY_YEAR} from '../dist/work-relief.mjs';
import {annualLedger} from '../dist/annual-ledger.mjs';
import {easternLocalityPayrollCorrection,findLocalityHistoryRow,historicLocalityCredit2003,meitarSettlementCredit} from '../dist/work-relief.mjs';
import {ADULT_RESIDENCE_ROUTES,adultResidencePayrollReview} from '../dist/locality-certificate.mjs';

test('adult locality-certificate review distinguishes municipal category 2 and payroll categories 1 and 3',()=>{
 const ready={residenceChecked:true,marked:true,travelConfirmed:true,housing:'no'};
 assert.match(ADULT_RESIDENCE_ROUTES.business.mark,/^2/);
 assert.equal(adultResidencePayrollReview({...ready,route:'business'}),'municipal-only');
 for(const route of ['employee','rental']){
  assert.equal(adultResidencePayrollReview({...ready,route}),'present-to-payroll');
  assert.equal(adultResidencePayrollReview({...ready,route,travelConfirmed:false}),'check-payroll');
  assert.equal(adultResidencePayrollReview({...ready,route,marked:false}),'check-payroll');
  assert.equal(adultResidencePayrollReview({...ready,route,housing:''}),'check-payroll');
  assert.equal(adultResidencePayrollReview({...ready,route,housing:'yes'}),'employer-housing');
  assert.equal(adultResidencePayrollReview({...ready,route,residenceChecked:false}),'check-residence');
 }
 assert.equal(adultResidencePayrollReview({route:'other'}),'refer');
 assert.equal(adultResidencePayrollReview({route:'anything'}),'choose-route');
});

test('The 2003 transition distinguishes lost, continuing and full-year exception cases',()=>{
 const verify={qualifyingIncome:150000,taxAvailable:16000,scopeVerified:true};
 const lost=historicLocalityCredit2003({...verify,route:'lost',oldRate:8,oldAnnualCeiling:131280});
 assert.deepEqual(lost.components,[{period:'January–June',income:75000,ceiling:65640,rate:8,credit:5251.2}]);
 const dimona=historicLocalityCredit2003({...verify,route:'dimona'});
 assert.equal(dimona.components.length,2);
 assert.equal(dimona.gross,26256);
 assert.equal(dimona.usable,16000);
 assert.equal(historicLocalityCredit2003({...verify,route:'netivot'}).gross,14440.8);
 assert.equal(historicLocalityCredit2003({...verify,route:'sderot'}).gross,17066.4);
 assert.throws(()=>historicLocalityCredit2003({...verify,route:'lost',oldRate:8}),/ceiling/);
 assert.throws(()=>historicLocalityCredit2003({...verify,route:'dimona',scopeVerified:false}),/Verify/);
});
import {eilatResidentCredit,scoreLocality,compareTekumaCredit,mixedCityCredit,localityRequiresRateReview,localityFullYearRoute,localityMoveReview} from '../dist/work-relief.mjs';
import {EVACUATION_GROUPS_2025, EVACUATION_LOCALITIES_2024, EVACUATION_SOURCES, evacuationPayrollGuidance, evacuationPayrollGuidance2025} from '../dist/locality-evacuation.mjs';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {RELIEF_DEDUCTIONS_EXPLANATIONS} from '../dist/relief-deductions-explanations.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {FORMS} from '../dist/data.mjs';

test('the eastern locality payroll correction tracks the current offset and remaining refund in agorot',()=>{
 const comparison=(employeeRefunds,withholdingDue)=>easternLocalityPayrollCorrection({employeeRefunds,withholdingDue,scopeVerified:true});
 assert.deepEqual(comparison(1000.01,730),{offsetThisMonth:730,withholdingAfterOffset:0,residual:270.01});
 assert.deepEqual(comparison(500,1000.01),{offsetThisMonth:500,withholdingAfterOffset:500.01,residual:0});
 assert.deepEqual(comparison(0,0),{offsetThisMonth:0,withholdingAfterOffset:0,residual:0});
 assert.throws(()=>comparison(1.001,10),RangeError);
 assert.throws(()=>easternLocalityPayrollCorrection({employeeRefunds:10,withholdingDue:5}),/Verify/);
 assert.ok(SECTION_GUIDES['166'].links.some(([,route])=>route==='year-end/work-relief/certificate'));
});
import {filterForms} from '../dist/planning.mjs';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8').then(JSON.parse),localities=await read('dist/legal/localities-2026.json');
const local=p=>localityCredit({year:2026,scopeVerified:true,rate:7,ceiling:146640,eligibleIncome:100000,availableTax:5000,...p});
test('The 2024 guide retains all three annex columns and both official notices', async () => {
  assert.equal(new Set(EVACUATION_LOCALITIES_2024).size, 106);
  assert.deepEqual([0, 35, 36, 70, 71, 105].map(index => EVACUATION_LOCALITIES_2024[index]),
    ['אביבים', 'יובל', 'יכיני', 'נירים', 'נתיב העשרה', 'תקומה']);
  assert.ok(EVACUATION_LOCALITIES_2024.includes('שוקדה'));
  const sources = [
    [EVACUATION_SOURCES.employers2024, 'evacuation-2024-employers.pdf', 'c4b5ae0548cce082d1b2039eef2791831f75120bd915e279bf1c1adbfe8c121f'],
    [EVACUATION_SOURCES.councils2024, 'evacuation-2024-councils.pdf', 'b74b2c99edd58f0ebc2527f6ad860b49b394a87b29b7cbc5a0533d0864663498'],
  ];
  for (const [url, file, hash] of sources) {
    assert.equal(new URL(url).hostname, 'www.gov.il');
    const source = await readFile(new URL('../research/work-relief/' + file, import.meta.url));
    assert.equal(createHash('sha256').update(source).digest('hex'), hash);
  }
});

test('The July 2025 notice keeps northern and southern return rules distinct', () => {
  const localities = EVACUATION_GROUPS_2025.flatMap(group => group.localities);
  assert.deepEqual(EVACUATION_GROUPS_2025.map(group => group.localities.length), [4, 1, 3, 45, 4, 1]);
  assert.equal(new Set(localities).size, localities.length);
  assert.deepEqual(localities.filter(name => evacuationPayrollGuidance2025(name).temporaryHousingEnd !== null).sort(),
    ['רעים','כרם שלום','ניר יצחק','נתיב העשרה','עין השלושה','נחל עוז','נירים','סופה'].sort());
  assert.deepEqual(evacuationPayrollGuidance2025('אביבים'), { region:'north', evacuationEnd:'2025-07-31', continuesPastYear:false, temporaryHousingEnd:null });
  assert.deepEqual(evacuationPayrollGuidance2025('כרם שלום'), { region:'south', evacuationEnd:'2025-07-31', continuesPastYear:false, temporaryHousingEnd:'2026-06-30' });
  assert.deepEqual(evacuationPayrollGuidance2025('כיסופים'), { region:'south', evacuationEnd:'2025-11-30', continuesPastYear:false, temporaryHousingEnd:null });
  assert.deepEqual(evacuationPayrollGuidance2025('בארי'), { region:'south', evacuationEnd:null, continuesPastYear:true, temporaryHousingEnd:null });
  assert.equal(evacuationPayrollGuidance2025('שדרות'), null);
});
test('Locality history matches unique names across payroll years and prefers an official locality code', async () => {
  const [y2024,y2025] = await Promise.all([read('dist/legal/localities-2024.json'),read('dist/legal/localities-2025.json')]);
  const dimona = localities.rows.find(row => row.name === 'דימונה');
  const figures = [y2024,y2025,localities].map(table => {
    const {rate,ceiling} = findLocalityHistoryRow(table.rows, dimona);
    return [rate,ceiling];
  });
  assert.deepEqual(figures, [[16,213240],[18,245400],[18,245400]]);
  assert.equal(findLocalityHistoryRow(y2024.rows, localities.rows.find(row => row.name === 'נוף הגליל')), null);
  const byCode = {name:'Old spelling',code:'0001'};
  assert.equal(findLocalityHistoryRow([byCode], {name:'New spelling',code:'0001'}), byCode);
  assert.equal(findLocalityHistoryRow([byCode], {name:'Old spelling',code:'0002'}), null);
  assert.equal(findLocalityHistoryRow([{name:'Town-name'},{name:'Town name'}], {name:'Town name'}), null);
});
test('The 2023 history preserves Chapter I period bands and Chapter H source review', async () => {
  const {rows} = await read('dist/legal/localities-2023.json');
  assert.equal(new Set(rows.map(row => row.code)).size,481);
  assert.equal(rows.filter(row => row.transition).length,13);
  const acre = findLocalityHistoryRow(rows, {name:'עכו'});
  assert.deepEqual([acre.code, acre.page, acre.rate, acre.ceiling, acre.transition],
    ['7600',32,12,180000,{laterRate:7,laterCeiling:141840}]);
  const dimona = findLocalityHistoryRow(rows, {name:'דימונה'});
  assert.deepEqual([dimona.code,dimona.rate,dimona.ceiling,dimona.annualPage], ['2200',16,206400,19]);
  assert.equal(rows.filter(row => row.annualPage >= 16 && row.annualPage <= 31).length, 468);
  assert.deepEqual(rows.filter(row => row.sourceNote).map(row => Number(row.code)).sort((a,b) => a-b),
    [1246,1346,1360,1415,1416,1418]);
  const annual = await readFile(new URL('../research/legal-resolution-historical/payroll2023-annual.pdf',import.meta.url));
  assert.equal(createHash('sha256').update(annual).digest('hex'),
    'fa663d8cd154c4a7591010dc66580f0b616d31cf5d6d76cb0345d248fa1eb420');
});
test('Eastern conflict-zone rows retain their own full-year route despite sharing the ordinary 7% band', () => {
  const eastern = localities.rows.filter(row => row.source === 'eastAugust2026');
  assert.equal(eastern.length, 63);
  for (const row of eastern) {
    assert.equal(localityFullYearRoute(2026, row), 'eastern conflict-zone credit under §11(b4)');
    const result = local({rate:row.rate, ceiling:row.ceiling, eligibleIncome:200000, availableTax:20000});
    assert.deepEqual([result.eligibleBase, result.used], [146640, 10264.8]);
  }
  assert.equal(localityFullYearRoute(2026, localities.rows.find(row => row.name === 'נוף הגליל')), 'mixed-city credit under §11(b3)');
  assert.equal(localityFullYearRoute(2026, localities.rows.find(row => row.name === 'אשקלון')), 'Tekuma-area credit under §11(b2)');
  const ordinary = localities.rows.find(row => row.name === 'ראש פינה');
  const route = 'eastern conflict-zone credit under §11(b4)';
  assert.equal(localityMoveReview(2026, eastern[0], 12), null);
  assert.equal(localityMoveReview(2026, eastern[0], 5), route);
  assert.equal(localityMoveReview(2026, ordinary, 5, eastern[0]), route);
  assert.equal(localityMoveReview(2026, eastern[0], 5, ordinary), route);
  assert.equal(localityMoveReview(2026, ordinary, 5), null);
});
test('Southern credit is distinguished from other 20% rates and reviewed for both sides of a move', async () => {
  const route = 'southern conflict-zone credit under §11(b1)';
  for (const year of [2024, 2025, 2026]) {
    const {rows} = await read(`dist/legal/localities-${year}.json`);
    const southern = rows.filter(row => localityFullYearRoute(year, row) === route);
    const sderot = southern.find(row => row.name === 'שדרות');
    const northern = rows.find(row => row.rate === 20 && row.ceiling === 259920);
    assert.equal(southern.length, 55);
    assert.equal(localityFullYearRoute(year, northern), null);
    assert.equal(localityMoveReview(year, sderot, 12), null);
    assert.equal(localityMoveReview(year, sderot, 5), route);
    assert.equal(localityMoveReview(year, northern, 5, sderot), route);
    assert.equal(localityMoveReview(year, sderot, 5, northern), route);
    assert.equal(local({year, rate:sderot.rate, ceiling:sderot.ceiling, eligibleIncome:300000, availableTax:60000}).used, 53568);
  }
});
test('The mixed-city worksheet requires full-year verification and preserves the competing credit as a separate figure', () => {
  const inputs = {eligibleIncome:300000, availableTax:24000, alternativeCredit:25000};
  assert.throws(() => mixedCityCredit(inputs), /full-year residence/);
  const result = mixedCityCredit({...inputs, fullYearVerified:true});
  assert.deepEqual([result.ceiling, result.potential, result.used, result.alternativeCredit], [226560, 27187.2, 24000, 25000]);
});
test('Tekuma applies its own ceiling, and retains the separate ordinary route', () => {
  const inputs = {eligibleIncome:250000, availableTax:30000, scopeVerified:true};
  const {tekuma, ordinary} = compareTekumaCredit({...inputs, ordinaryScore:60});
  assert.deepEqual(tekuma, {rate:14, ceiling:180000, potential:25200, used:25200});
  assert.deepEqual(ordinary, {rate:12, ceiling:213240, potential:25588.8, used:25588.8});
  assert.equal(compareTekumaCredit({...inputs, ordinaryScore:25, availableTax:5000}).tekuma.used, 5000);
  assert.deepEqual(compareTekumaCredit(inputs), {
    tekuma:{rate:7, ceiling:146640, potential:10264.8, used:10264.8}, ordinary:null,
  });
  assert.throws(() => compareTekumaCredit({...inputs, ordinaryScore:24}), /verified ordinary score/);
});
test('The two Tekuma rows needing review preserve the printed rate and ceiling in the 2026 lookup', () => {
  for (const name of ['יושיביה', 'צאלים']) {
    assert.equal(localityRequiresRateReview(2026, name), true);
    assert.equal(localityRequiresRateReview(2025, name), false);
    const row = localities.rows.find(item => item.name === name);
    assert.deepEqual([row.rate, row.ceiling], [14, 213240]);
  }
  assert.equal(localityRequiresRateReview(2026, 'אשקלון'), false);
});
test('Locality scoring weights the three factors and uses the rounded total for the base band', () => {
  const score = (socioeconomicCluster, peripheralityCluster, nearBorder) => scoreLocality({socioeconomicCluster, peripheralityCluster, nearBorder});
  assert.deepEqual(score(2, 5, false), {socioeconomic:31.5, peripherality:12, border:0, unrounded:43.5, score:44, rate:7, ceiling:146640});
  assert.deepEqual(score(6, 4, true), {socioeconomic:5.25, peripherality:22, border:25, unrounded:52.25, score:52, rate:10, ceiling:180000});
  assert.equal(score(1, 6, true).rate, 12);
  assert.equal(score(7, 7, true).rate, 7);
  assert.equal(score(7, 7, false).rate, null);
  assert.throws(() => score(0, 5, false), /official clusters/);
});
test('Eilat caps the annual qualifying base then applies the verified residence fraction and tax limit', () => {
  const input = {eligibleIncome:300000, availableTax:9000, scopeVerified:true};
  for (const year of [2024, 2025, 2026]) {
    const result = eilatResidentCredit({...input, year, residentMonths:5});
    assert.deepEqual([result.eligibleBase, result.potential, result.used], [268560, 11190, 9000]);
  }
  assert.equal(eilatResidentCredit({...input, year:2026}).potential, 26856);
  const historical = eilatResidentCredit({...input, year:2023, residentMonths:5});
  assert.deepEqual([historical.eligibleBase, historical.potential, historical.used], [259800, 10825, 9000]);
  assert.equal(eilatResidentCredit({...input, year:2023}).potential, 25980);
  assert.throws(() => eilatResidentCredit({...input, year:2022}), /2023 through 2026/);
  assert.throws(() => eilatResidentCredit({...input, year:2026, residentMonths:0}), /1 to 12/);
  assert.throws(() => eilatResidentCredit({...input, year:2026, scopeVerified:false}), /Verify/);
});
test('Section 11(c) caps qualifying special salary and compares overlapping credits without adding them', () => {
  const input = {specialSalary:200000, availableTax:7000, scopeVerified:true};
  for (const year of [2024, 2025, 2026]) {
    const result = specialSalaryCredit({...input, year});
    assert.deepEqual([result.eligibleBase, result.potential, result.used, result.unused], [178320, 8916, 7000, 1916]);
  }
  for (const [fullYearLocalityCredit, expected] of [[null, null], [6000, 'special-salary'], [7000, 'equal'], [8000, 'locality']]) {
    assert.equal(specialSalaryCredit({...input, year:2026, fullYearLocalityCredit}).betterOption, expected);
  }
  const historical = specialSalaryCredit({...input, year:2023, availableTax:10000, fullYearLocalityCredit:8700});
  assert.deepEqual([historical.eligibleBase, historical.potential, historical.used, historical.betterOption],
    [172560, 8628, 8628, 'locality']);
  assert.throws(() => specialSalaryCredit({...input, year:2027}), /2023 through 2026/);
  assert.throws(() => specialSalaryCredit({...input, year:2026, scopeVerified:false}), /Verify/);
});
test('Evacuation guidance uses the revised June dates and keeps the January housing route distinct', () => {
  for (const [name, end] of [['חולית', '2026-08-31'], ['כפר עזה', '2026-08-31'], ['בארי', '2026-12-31']]) {
    assert.deepEqual(evacuationPayrollGuidance(name), { evacuationEnd: end, delayedReturnSupportEnd: '2027-07-07' });
  }
  assert.deepEqual(evacuationPayrollGuidance('ניר עוז'), { evacuationEnd: '2027-08-31', delayedReturnSupportEnd: null });
  assert.deepEqual(evacuationPayrollGuidance('כיסופים'), { changingFamilyEnd: '2026-06-30' });
  assert.equal(evacuationPayrollGuidance('שדרות'), null);
});
test('Locality cessation uses the prior score and the claim year’s ceilings',()=>{
 const inputs={year:2025,cessationYear:2025,priorScore:50,eligibleIncome:200000,availableTax:9000,scopeVerified:true,cessationVerified:true,fullYearsVerified:true};
 for(const [priorScore,rate,ceiling] of [[25,7,146640],[49,7,146640],[50,10,180000],[59,10,180000],[60,12,213240],[100,12,213240]]){
  const result=localityCessationCredit({...inputs,priorScore});
  assert.deepEqual([result.scoreYear,result.rate,result.ceiling,result.used],[2024,rate,ceiling,9000]);
 }
 assert.throws(()=>localityCessationCredit({...inputs,priorScore:24}),/official total score/);
 assert.throws(()=>localityCessationCredit({...inputs,fullYearsVerified:false}),/full-year residence/);
 assert.throws(()=>localityCessationCredit({...inputs,year:2024}),/following year/);
 for(const restoredInFollowingYear of [true,undefined])assert.throws(()=>localityCessationCredit({...inputs,year:2026,restoredInFollowingYear}),/stayed ineligible/);
 const localityInputs={...inputs,year:2026,restoredInFollowingYear:false};
 assert.equal(localityCessationCredit(localityInputs).potential,18000);
 const payer={key:'payer-1',classification:'employment',mode:'annual',recordsVerified:true,certificate:{taxable:200000,insured:0,pension:0,withheld:0}};
 const annual={year:2026,payers:[payer],monthlyPoints:Array(12).fill(2.25),pensionMode:'none',donations:0,scopeVerified:true,pointsVerified:true,noDuplicateReliefVerified:true};
 assert.equal(annualLedger({...annual,localityInputs}).modeledTax,annualLedger(annual).modeledTax-9000);
});

test('2023 cessation estimates use 2023 ceilings and distinguish the loss year from a later announcement',()=>{
 const claim={year:2023,cessationYear:2023,eligibleIncome:250000,availableTax:30000,
  scopeVerified:true,cessationVerified:true,fullYearsVerified:true};
 for(const [priorScore,ceiling,potential] of [[49,141840,9928.8],[50,174120,17412],[60,206400,24768]]){
  const result=localityCessationCredit({...claim,priorScore});
  assert.deepEqual([result.scoreYear,result.ceiling,result.used],[2022,ceiling,potential]);
 }
 const following={...claim,cessationYear:2022,priorScore:50};
 assert.throws(()=>localityCessationCredit(following),/stayed ineligible/);
 assert.equal(localityCessationCredit({...following,restoredInFollowingYear:false}).scoreYear,2021);
 assert.throws(()=>localityCessationCredit({...following,cessationYear:2021,restoredInFollowingYear:false}),/following year/);
});

test('The Meitar judgment route checks cohorts and caps the confirmed period credit once',()=>{
 const claim={arrivalYear:2021,year:2023,residentMonths:8,continuousResidenceVerified:true,
  approvedPeriodCredit:6400,availableTax:5000,scopeVerified:true};
 const result=meitarSettlementCredit(claim);
 assert.deepEqual([result.residentMonths,result.potential,result.used,result.unused],[8,6400,5000,1400]);
 assert.throws(()=>meitarSettlementCredit({...claim,year:2024}),/arrivals/);
 assert.throws(()=>meitarSettlementCredit({...claim,arrivalYear:2020}),/arrivals/);
 assert.equal(meitarSettlementCredit({...claim,arrivalYear:2022,year:2024}).used,5000);
 assert.throws(()=>meitarSettlementCredit({...claim,continuousResidenceVerified:false}),/consecutive months/);
 assert.throws(()=>meitarSettlementCredit({...claim,residentMonths:0}),/confirmed months/);
 assert.throws(()=>meitarSettlementCredit({...claim,scopeVerified:false}),/Verify/);
});

test('Historical locality inventories drive the year-specific credit and annual estimate',async()=>{
 for(const [year,count,rate,ceiling,page] of [[2024,482,16,213240,23],[2025,485,18,245400,22]]){
  const table=JSON.parse(await readFile(new URL(`../dist/legal/localities-${year}.json`,import.meta.url),'utf8'));
  assert.equal(table.rows.length,count);
  assert.equal(new Set(table.rows.map(row=>row.name)).size,count);
  assert.equal(searchLocalities(table.rows,'Ashkelon').length,0);
  const [row]=searchLocalities(table.rows,'Dimona');
  assert.deepEqual([row.rate,row.ceiling,row.page],[rate,ceiling,page]);
  const bands=new Set(table.rows.map(value=>JSON.stringify([value.rate,value.ceiling])));
  assert.deepEqual(bands,new Set(LOCALITY_BANDS_BY_YEAR[year].map(value=>JSON.stringify(value))));
  const localityInputs={year,rate,ceiling,eligibleIncome:230000,availableTax:10000,scopeVerified:true};
  const result=localityCredit(localityInputs);
  assert.equal(result.potential,year===2024?34118.4:41400);
  const payer={key:'payer-1',classification:'employment',mode:'annual',recordsVerified:true,certificate:{taxable:230000,insured:0,pension:0,withheld:0}};
  const annual={year,payers:[payer],monthlyPoints:Array(12).fill(2.25),pensionMode:'none',donations:0,scopeVerified:true,pointsVerified:true,noDuplicateReliefVerified:true};
  assert.equal(annualLedger({...annual,localityInputs}).modeledTax,annualLedger(annual).modeledTax-10000);
 }
 assert.throws(()=>local({year:2024,rate:18,ceiling:245400}),/selected year/);
});
const shift=p=>shiftCredit({year:2026,scopeVerified:true,totalEmployerIncome:150000,qualifyingShiftIncome:30000,availableTax:8000,...p});

test('The 2027 shift extension includes 10 February and ends before 11 February',()=>{
 assert.equal(shiftExtensionApplies('2027-01-01'),true);
 assert.equal(shiftExtensionApplies('2027-02-10'),true);
 assert.equal(shiftExtensionApplies('2027-02-11'),false);
 assert.equal(shiftExtensionApplies('2027-12-31'),false);
 for (const date of ['2026-12-31','2028-01-01','2027-02-29','2027-02-1','']) {
  assert.throws(()=>shiftExtensionApplies(date),/valid work date in 2027/);
 }
});

test('The published 2024–2026 shift thresholds produce the same credit for the same records',()=>{
 for(const year of [2024,2025,2026]){
  const result=shift({year});
  assert.equal(result.eligibleBase,23040);
  assert.equal(result.used,3456);
  assert.equal(shift({year,totalEmployerIncome:120000,qualifyingShiftIncome:100000,availableTax:20000}).potential,12540);
 }
 assert.throws(()=>shift({year:2021}),/2022 through 2026/);
 assert.throws(()=>shift({year:2027}),/2022 through 2026/);
});

test('2022 shift credit uses its own official income ceiling and maximum credit',()=>{
 const result=shift({year:2022});
 assert.equal(result.incomeCeiling,131520);
 assert.equal(result.creditCeiling,11520);
 assert.equal(result.eligibleBase,11520);
 assert.equal(result.used,1728);
 assert.equal(shift({year:2022,totalEmployerIncome:131520,qualifyingShiftIncome:80000,availableTax:20000}).used,11520);
 assert.equal(shift({year:2022,totalEmployerIncome:161520}).used,0);
});

test('2023 uses both published shift ceilings and still limits the credit to available tax',()=>{
 const slice=shift({year:2023});
 assert.deepEqual([slice.incomeCeiling,slice.excessEmployerIncome,slice.eligibleBase,slice.used],[138480,11520,18480,2772]);
 const capped=shift({year:2023,totalEmployerIncome:120000,qualifyingShiftIncome:100000,availableTax:11000});
 assert.deepEqual([capped.creditCeiling,capped.potential,capped.used,capped.unused],[12120,12120,11000,1120]);
 assert.equal(shift({year:2023,totalEmployerIncome:168480}).potential,0);
});

test('The annual ledger applies the verified locality amount and requires coordination with a shift credit',()=>{
 const payer={key:'payer-1',classification:'employment',mode:'annual',recordsVerified:true,certificate:{taxable:150000,insured:0,pension:0,withheld:12000}};
 const base={year:2026,payers:[payer],monthlyPoints:Array(12).fill(2.25),pensionMode:'none',donations:0,scopeVerified:true,pointsVerified:true,noDuplicateReliefVerified:true};
 const localityInputs={year:2026,rate:7,ceiling:146640,eligibleIncome:150000,availableTax:5000,scopeVerified:true};
 const after=annualLedger({...base,localityInputs});
 assert.equal(after.locality.eligibleBase,146640);
 assert.equal(after.locality.used,5000);
 assert.equal(after.modeledTax,annualLedger(base).modeledTax-5000);
 assert.equal(after.withheld,12000);
 assert.throws(()=>annualLedger({...base,year:2025,localityInputs}),/tax year/);
 assert.throws(()=>annualLedger({...base,localityInputs:{...localityInputs,eligibleIncome:150001}}),/after deductions/);

 const shiftSource={payerKey:payer.key,inputs:{year:2026,totalEmployerIncome:150000,qualifyingShiftIncome:30000,availableTax:1000,scopeVerified:true}};
 assert.throws(()=>annualLedger({...base,localityInputs,shiftSource}),/both/);
 const coordinated=annualLedger({...base,localityInputs,shiftSource,workCreditsCoordinated:true});
 assert.equal(coordinated.modeledTax,after.modeledTax-1000);
 const partial=annualLedger({...base,localityInputs:{...localityInputs,residentMonths:5,continuousResidenceVerified:true}});
 assert.equal(partial.locality.used,4277);
 assert.equal(partial.modeledTax,annualLedger(base).modeledTax-4277);
});

test('A move uses each locality’s ceiling and verified months, with one tax capacity',()=>{
 const periods=[
  {localityId:'first',rate:7,ceiling:146640,residentMonths:5,continuousResidenceVerified:true},
  {localityId:'second',rate:12,ceiling:226560,residentMonths:7,continuousResidenceVerified:true}
 ];
 const input={year:2026,eligibleIncome:180000,availableTax:10000,scopeVerified:true,allocationVerified:true,periods};
 const result=localityMoveCredit(input);
 assert.deepEqual(result.periods.map(row=>row.potential),[4277,12600]);
 assert.equal(result.potential,16877);
 assert.equal(result.used,10000);
 assert.throws(()=>localityMoveCredit({...input,allocationVerified:false}),/only once/);
 assert.throws(()=>localityMoveCredit({...input,periods:[periods[0],periods[0]]}),/distinct/);
 assert.throws(()=>localityMoveCredit({...input,periods:[periods[0],{...periods[1],residentMonths:8}]}),/cannot exceed twelve/);
 assert.throws(()=>localityMoveCredit({...input,periods:[periods[0],{...periods[1],continuousResidenceVerified:false}]}),/12 continuous/);
 const payer={key:'payer-1',classification:'employment',mode:'annual',recordsVerified:true,certificate:{taxable:180000,insured:0,pension:0,withheld:0}};
 const base={year:2026,payers:[payer],monthlyPoints:Array(12).fill(2.25),pensionMode:'none',donations:0,scopeVerified:true,pointsVerified:true,noDuplicateReliefVerified:true};
 assert.equal(annualLedger({...base,localityInputs:input}).modeledTax,annualLedger(base).modeledTax-10000);
});

test('The locality worksheet applies the guide’s five-twelfths ratio after the annual ceiling',()=>{
 const input={year:2026,rate:7,ceiling:146640,eligibleIncome:180000,availableTax:10000,scopeVerified:true,residentMonths:5};
 assert.throws(()=>localityCredit(input),/12 continuous months/);
 const verified={...input,continuousResidenceVerified:true};
 const result=localityCredit(verified);
 assert.equal(result.fullYearPotential,10264.8);
 assert.equal(result.potential,4277);
 assert.equal(localityCredit({...verified,availableTax:1000}).used,1000);
 for(const residentMonths of [0,2.5,13,NaN])assert.throws(()=>localityCredit({...verified,residentMonths}),/1 to 12/);
});

test('The 2024 annual estimate uses the linked shift credit once within verified capacity',()=>{
 const payer={key:'payer-1',classification:'employment',mode:'annual',recordsVerified:true,certificate:{taxable:150000,insured:0,pension:0,withheld:12000}};
 const base={year:2024,payers:[payer],monthlyPoints:Array(12).fill(2.25),pensionMode:'none',donations:0,scopeVerified:true,pointsVerified:true,noDuplicateReliefVerified:true};
 const inputs={year:2024,totalEmployerIncome:150000,qualifyingShiftIncome:30000,availableTax:1000,scopeVerified:true};
 const shiftSource={payerKey:payer.key,inputs};
 const before=annualLedger(base),after=annualLedger({...base,shiftSource});
 assert.equal(after.shift.potential,3456);
 assert.equal(after.shift.used,1000);
 assert.equal(after.modeledTax,before.modeledTax-1000);
 assert.equal(after.withheld,before.withheld);
 assert.throws(()=>annualLedger({...base,year:2025,shiftSource}),/same tax year/);
 assert.throws(()=>annualLedger({...base,shiftSource:{...shiftSource,inputs:{...inputs,totalEmployerIncome:149999}}}),/annual income/);
 assert.throws(()=>annualLedger({...base,payers:[{...payer,classification:'other-earned'}],shiftSource}),/employment payer/);
});
test('Constructed Ashkelon example distinguishes nominal credit, usable tax and unused capacity',()=>{const r=local();assert.equal(r.potential,7000);assert.equal(r.used,5000);assert.equal(r.unused,2000);assert.equal(r.remainingTaxComponent,0);assert.equal(r.finalTax,null);assert.equal(r.refund,null);});
test('Published Nof HaGalil band caps income before applying its rate',()=>{const town=localities.rows.find(r=>r.name==='נוף הגליל'),r=local({rate:town.rate,ceiling:town.ceiling,eligibleIncome:300000,availableTax:40000});assert.equal(r.ceiling,226560);assert.equal(r.eligibleBase,226560);assert.equal(r.potential,27187.2);assert.equal(r.used,27187.2);assert.equal(r.incomeAboveCeiling,73440);});
test('Published southern row uses the payroll-table ceiling rather than the stale consolidation amount',()=>{const town=localities.rows.find(r=>r.name==='שדרות');assert.equal(town.rate,20);assert.equal(town.ceiling,267840);const r=local({rate:town.rate,ceiling:town.ceiling,eligibleIncome:300000,availableTax:100000});assert.equal(r.potential,53568);});
test('Locality zero income and zero tax do not manufacture a payment',()=>{assert.equal(local({eligibleIncome:0}).used,0);assert.equal(local({availableTax:0}).used,0);assert.equal(local({availableTax:0}).unused,7000);});
test('Every published band obeys its income and tax limits without early rounding',()=>{for(const [rate,ceiling] of LOCALITY_BANDS){for(const income of [0,1.234567,ceiling-1,ceiling,ceiling+1,1e9]){const r=local({rate,ceiling,eligibleIncome:income,availableTax:1234.567});assert.equal(r.potential,Math.min(income,ceiling)*rate/100);assert.equal(r.used+r.unused,r.potential);assert.ok(r.used<=r.availableTax&&r.used<=r.potential);assert.equal(r.remainingTaxComponent+r.used,r.availableTax);}}});
test('Locality component rejects unverified scope, unsupported years and invented rate/ceiling combinations',()=>{assert.throws(()=>local({scopeVerified:false}));assert.throws(()=>local({scopeVerified:'true'}));for(const year of [2022,2027,'2026'])assert.throws(()=>local({year}));assert.throws(()=>local({rate:7,ceiling:267840}));for(const key of ['eligibleIncome','availableTax'])for(const value of [-1,NaN,Infinity,'100',1e9+1])assert.throws(()=>local({[key]:value}));});
test('The 2023 calculator uses the applicable full-year band, including the May extension',()=>{
 const inputs={year:2023,rate:12,ceiling:180000,eligibleIncome:200000,availableTax:20000};
 assert.equal(local(inputs).potential,21600);
 assert.equal(local(inputs).used,20000);
 assert.equal(local({...inputs,rate:7,ceiling:141840}).potential,9928.8);
 assert.equal(local({...inputs,rate:16,ceiling:206400}).potential,32000);
 assert.throws(()=>local({...inputs,rate:7,ceiling:180000}),/published locality rate/);
 const partYear={...inputs,residentMonths:5,continuousResidenceVerified:true};
 assert.throws(()=>local(partYear),/confirm the 2023 urban credit election/i);
 assert.equal(local({...partYear,urbanElectionVerified:true}).potential,9000);
});
test('Ordinary 2023 move claims prorate each verified annual credit and share one tax limit',()=>{
 const inputs={year:2023,eligibleIncome:200000,availableTax:12000,scopeVerified:true};
 const first={localityId:'first',rate:7,ceiling:141840,residentMonths:5,continuousResidenceVerified:true};
 const second={localityId:'second',rate:12,ceiling:206400,residentMonths:7,continuousResidenceVerified:true};
 assert.equal(localityCredit({...inputs,...first}).potential,4137);
 assert.throws(()=>localityCredit({...inputs,...first,continuousResidenceVerified:false}),/12 continuous months/);
 const moved=localityMoveCredit({...inputs,periods:[first,second],allocationVerified:true});
 assert.deepEqual(moved.periods.map(period=>period.potential),[4137,14000]);
 assert.equal(moved.used,12000);
 const urban={...second,ceiling:180000};
 assert.throws(()=>localityMoveCredit({...inputs,periods:[first,urban],allocationVerified:true}),/urban credit election/);
 const elected=localityMoveCredit({...inputs,periods:[first,{...urban,urbanElectionVerified:true}],allocationVerified:true});
 assert.deepEqual(elected.periods.map(period=>period.potential),[4137,12600]);
 assert.equal(elected.used,12000);
 assert.throws(()=>localityMoveCredit({...inputs,periods:[first,{...second,rate:20,ceiling:259080}],allocationVerified:true}),/full-year residence/);
});
test('2023 §11(b) supplements and confirmed urban elections prorate while the southern route stays full-year',async()=>{
 const {rows}=await read('dist/legal/localities-2023.json');
 const claim={year:2023,eligibleIncome:300000,availableTax:30000,residentMonths:6,continuousResidenceVerified:true};
 const eligible=rows.filter(row=>!row.sourceNote&&!localityMoveReview(2023,row,6));
 assert.equal(eligible.length,420);
 for(const row of eligible){
  const result=local({...claim,rate:row.rate,ceiling:row.ceiling,urbanElectionVerified:Boolean(row.transition)});
  assert.equal(result.potential,row.ceiling*row.rate/200,row.code);
 }
 const byCode=code=>rows.find(row=>row.code===code);
 assert.equal(localityMoveReview(2023,byCode('2200'),6),null);
 assert.equal(localityMoveReview(2023,byCode('7600'),6),null);
 assert.match(localityMoveReview(2023,byCode('399'),6),/southern conflict-zone/);
});
test('Section 10 highest-slice rule removes the employer-income excess from qualifying shifts',()=>{const r=shift();assert.equal(r.excessEmployerIncome,6960);assert.equal(r.excludedShiftIncome,6960);assert.equal(r.eligibleBase,23040);assert.equal(r.beforeCreditCeiling,3456);assert.equal(r.used,3456);assert.equal(r.remainingTaxComponent,4544);});
test('Shift credit has a separate annual cap after the income-slice calculation',()=>{const r=shift({totalEmployerIncome:120000,qualifyingShiftIncome:100000,availableTax:20000});assert.equal(r.eligibleBase,100000);assert.equal(r.beforeCreditCeiling,15000);assert.equal(r.potential,12540);assert.equal(r.creditCeilingReduction,2460);assert.equal(r.used,12540);});
test('An employer total above the ceiling can remove all qualifying shift income',()=>{const r=shift({totalEmployerIncome:170000,qualifyingShiftIncome:20000});assert.equal(r.excessEmployerIncome,26960);assert.equal(r.excludedShiftIncome,20000);assert.equal(r.eligibleBase,0);assert.equal(r.used,0);});
test('Shift relief is continuous around the income ceiling and stops when the entire shift slice is above it',()=>{for(const total of [143039,143040,143041,163039,163040,163041]){const r=shift({totalEmployerIncome:total,qualifyingShiftIncome:20000});assert.equal(r.eligibleBase,Math.max(0,Math.min(20000,143040-(total-20000))));assert.ok(r.used>=0);assert.ok(r.used<=r.availableTax);assert.equal(r.excludedShiftIncome+r.eligibleBase,20000);}});
test('Insufficient shift-credit tax capacity leaves unused credit, not a computed refund',()=>{const r=shift({availableTax:1000});assert.equal(r.potential,3456);assert.equal(r.used,1000);assert.equal(r.unused,2456);assert.equal(r.finalTax,null);assert.equal(r.refund,null);assert.equal(shift({availableTax:0}).used,0);});
test('Shift portion, year, scope and invalid annual amounts are validated',()=>{assert.throws(()=>shift({totalEmployerIncome:10000,qualifyingShiftIncome:10001}));assert.throws(()=>shift({year:2027}));assert.throws(()=>shift({scopeVerified:false}));for(const key of ['totalEmployerIncome','qualifyingShiftIncome','availableTax'])for(const value of [-1,NaN,Infinity,'100',1e9+1])assert.throws(()=>shift({[key]:value}));assert.equal(shift({totalEmployerIncome:0,qualifyingShiftIncome:0,availableTax:0}).used,0);});
test('Fractional shift inputs remain unrounded and the functions do not mutate records',()=>{const p={year:2026,scopeVerified:true,totalEmployerIncome:143040.123456,qualifyingShiftIncome:1234.56789,availableTax:300},before={...p},r=shiftCredit(p);assert.deepEqual(p,before);assert.equal(r.eligibleBase,1234.56789-(143040.123456-143040));assert.ok(Math.abs(r.beforeCreditCeiling-r.eligibleBase*.15)<1e-10);});
test('All April locality rows can be traced to the actual captured name/rate/ceiling text and page',async()=>{const pages=await read('research/work-relief/payroll-2026-pages.json'),rows=localities.rows.filter(r=>r.source==='payroll2026');assert.equal(rows.length,491);for(const r of rows){const text=pages[r.page-1].replace(/\s+/g,' ');assert.ok(text.includes(`${r.sourceName} ${r.rate}% ${r.ceiling.toLocaleString('en-US')}`),r.name);}assert.ok(rows.some(r=>r.sourceName.startsWith(')')&&r.name.endsWith(')')&&!r.name.startsWith(')')));});
test('Corrected eastern inventory contains all 63 published coded rows and excludes the superseded Barkan entry',async()=>{const aug=(await read('research/work-relief/east-august02-mirror-pages.json'))[0],old=(await read('research/work-relief/east-july09-mirror-pages.json'))[1];const rows=localities.rows.filter(r=>r.source==='eastAugust2026');assert.equal(rows.length,63);assert.equal(new Set(rows.map(r=>r.code)).size,63);for(const r of rows){assert.ok(aug.replace(/\s+/g,' ').includes(`${r.code} ${r.sourceName} 7% 146,640`),r.name);}assert.match(old,/ברקן/);assert.doesNotMatch(aug,/ברקן/);assert.equal(localities.rows.filter(r=>r.name==='ברקן').length,0);assert.equal(localities.excluded[0].name,'ברקן');});
test('Locality lookup handles Hebrew, common English aliases, source codes, punctuation and missing names',()=>{assert.ok(searchLocalities(localities.rows,'אשקלון').some(r=>r.name==='אשקלון'));assert.ok(searchLocalities(localities.rows,'nof hagalil').some(r=>r.name==='נוף הגליל'));assert.deepEqual(searchLocalities(localities.rows,'3793').map(r=>r.name),['אבני חפץ']);assert.ok(searchLocalities(localities.rows,'נילי').some(r=>r.name==='ניל"י'));assert.equal(searchLocalities(localities.rows,'missingzzzz').length,0);assert.equal(searchLocalities(localities.rows).length,554);});
test('Every Part III section now has an expanded scoped explanation without claiming comprehensive review',async()=>{const d=await read('dist/legal/ordinance.json'),plan=await read('research/ordinance/coverage-plan.json');for(const e of d.entries.filter(e=>e.partId==='part-03')){assert.ok(EXPLANATIONS[e.number],e.number);const p=plan.entries.find(p=>p.id===e.id);assert.equal(p.orientation,'scoped-section-explanation');assert.equal(p.comprehensiveLegalReview,'pending');assert.equal(p.comprehensiveRegulationsReview,'pending');assert.equal(p.comprehensiveEffectiveDateReview,'pending');}assert.equal(Object.keys(RELIEF_DEDUCTIONS_EXPLANATIONS).length,20);});
test('New numerical section citations locate their section starts in the captured official consolidation',async()=>{const pages=await read('research/ordinance/official-pages.json');for(const n of ['10','11','14','16','19','20','22','23','24','25','26','27'])assert.match(pages[RELIEF_DEDUCTIONS_EXPLANATIONS[n].pdfPage-1],new RegExp('(?:^|\\s)'+n+'\\s*\\.'),n);assert.match(pages[36],/20א1\./);assert.match(pages[36],/20א2\./);assert.match(pages[36],/20א3\./);});
test('The new component links remain distinct from the residency preparation route',()=>{assert.equal(SECTION_GUIDES['10'].status,'partial');assert.equal(SECTION_GUIDES['11'].status,'partial');assert.equal(SECTION_GUIDES['14'].links[0][1],'forms/residency');assert.equal(SECTION_GUIDES['10'].links[0][1],'year-end/work-relief/shift');assert.equal(SECTION_GUIDES['11'].links[0][1],'year-end/work-relief/locality');assert.deepEqual(filterForms(FORMS,{goal:'residency',query:'116ע'}).map(f=>f.id),['116ע']);assert.deepEqual(filterForms(FORMS,{goal:'locality',query:'1312א'}).map(f=>f.id),['1312א']);});
test('Finder options for locality/residency stay separate from supported procedural tax systems',async()=>{const html=load(await readFile(new URL('../dist/index.html',import.meta.url),'utf8'));assert.equal(html('#formGoal option[value="locality"]').length,1);assert.equal(html('#formGoal option[value="residency"]').length,1);assert.deepEqual(html('#procedureTax option').toArray().map(n=>html(n).attr('value')),['income','estate','vat','unknown']);});
test('Official and mirrored source PDF bytes match the recorded provenance',async()=>{const sources=await read('research/work-relief/sources.json');for(const s of sources.documents){const bytes=await readFile(new URL('../research/work-relief/'+s.file,import.meta.url));assert.equal(bytes.length,s.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),s.sha256);assert.ok(['official','third-party mirror of official document'].includes(s.hosting));}});
test('shift roster comparison checks the second and third shift boundaries independently', async () => {
 const {shiftScheduleCheck} = await import('../dist/work-relief.mjs');
 const second = {shift:'second', startTime:'14:00', consecutiveMinutes:420, regularFullShift:true, followsPriorShift:true};
 assert.equal(shiftScheduleCheck(second).matchesSchedule, true);
 assert.equal(shiftScheduleCheck({...second, startTime:'13:59'}).matchesSchedule, false);
 assert.equal(shiftScheduleCheck({...second, consecutiveMinutes:419}).matchesSchedule, false);
 assert.equal(shiftScheduleCheck({...second, followsPriorShift:false}).matchesSchedule, false);
 const third = {...second, shift:'third', startTime:undefined, consecutiveMinutes:360};
 assert.equal(shiftScheduleCheck(third).matchesSchedule, true);
 assert.equal(shiftScheduleCheck({...third, consecutiveMinutes:359}).matchesSchedule, false);
 assert.equal(shiftScheduleCheck({...third, regularFullShift:false}).matchesSchedule, false);
 assert.throws(()=>shiftScheduleCheck({...second,startTime:'24:00'}), /valid second-shift/);
});
