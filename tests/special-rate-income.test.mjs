import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {specialRateIncome,deathIncomeFields,keyMoneyPaymentTrail,specialRateCSV,survivorWageWithholding,keyMoneyFilingReference,approvedIncomeSpread,reviewApprovedSpreadAtLiquidation,KEY_MONEY_RETURN_2025} from '../dist/special-rate-income.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {filterTools} from '../dist/tool-directory.mjs';
const scope={classificationVerified:true,baseVerified:true,placementVerified:true,scopeVerified:true};
const creator=p=>specialRateIncome({...scope,kind:'creator',year:2025,mode:'scenario',gross:100000,reductions:0,ordinaryBelow:500000,bandBasis:'nonpersonal',asset:'patent',ownCreationVerified:true,outsideOccupationVerified:true,...p});
const key=p=>specialRateIncome({...scope,kind:'key',year:2025,mode:'scenario',gross:100000,ordinaryBelow:500000,bandBasis:'nonpersonal',accounting:'cash',receiptDate:'2025-06-01',governingDueDate:'2025-07-01',payments:[{date:'2025-06-20',amount:35000}],paymentBaseVerified:true,deadlineVerified:true,...p});
const death=p=>specialRateIncome({...scope,kind:'death',year:2025,mode:'scenario',gross:100000,ordinaryBelow:500000,bandBasis:'personal',deathRoute:'employment',deathDate:'2025-06-01',receiptDate:'2026-02-01',afterDeathVerified:true,recipientYearVerified:true,...p});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('§8(d) moves only amounts assigned after the company liquidation start year', () => {
  const input={approved:true,taxable:'1000.91',schedule:'2028 200.03\n2024 500.02\n2027 150.41\n2026 150.45'};
  const result=reviewApprovedSpreadAtLiquidation({...input,liquidationYear:2026,defaultTreatment:true});
  assert.deepEqual(result,{liquidationYear:2026,originalAmount:150.45,laterAmount:350.44,liquidationAmount:500.89,
    laterRows:[{year:2027,amount:150.41},{year:2028,amount:200.03}]});
  assert.equal(reviewApprovedSpreadAtLiquidation({...input,liquidationYear:2026}).liquidationAmount,null);
  assert.equal(reviewApprovedSpreadAtLiquidation({...input,liquidationYear:2028}).liquidationAmount,200.03);
  assert.equal(reviewApprovedSpreadAtLiquidation({...input,liquidationYear:2030}).liquidationAmount,0);
  assert.throws(()=>reviewApprovedSpreadAtLiquidation({...input,liquidationYear:2026,taxable:'1000.92'}),/Reconcile/);
  assert.throws(()=>reviewApprovedSpreadAtLiquidation({...input,liquidationYear:2026,approved:false}),/approval/);
  assert.throws(()=>reviewApprovedSpreadAtLiquidation({...input,liquidationYear:2026.1}),/four-digit/);
});
test('2025 key-money filing guidance follows the taxable amount and payment outcome', () => {
  assert.equal(keyMoneyFilingReference(key()), 'office-review-065');
  const accrual = {accounting:'accrual',section132Date:'2025-06-19',governingDueDate:'2025-06-19'};
  assert.equal(keyMoneyFilingReference(key(accrual)), 'ordinary-section-8');
  assert.equal(keyMoneyFilingReference(key({payments:[]})), 'ordinary-section-8');
  assert.equal(keyMoneyFilingReference(key({reductions:100000,payments:[]})), 'no-taxable-component');
  assert.equal(keyMoneyFilingReference(key({year:2026,receiptDate:'2026-06-01',governingDueDate:'2026-07-01',payments:[]})), null);
  assert.equal(keyMoneyFilingReference(creator()), null);
});
test('2025 key-money filing references resolve to the retained PDF copies', async () => {
  for (const reference of Object.values(KEY_MONEY_RETURN_2025)) {
    const pdf = await readFile(new URL(reference, new URL('../dist/', import.meta.url)));
    assert.equal(pdf.subarray(0, 5).toString('ascii'), '%PDF-');
  }
});
test('§8(a) reconciles the supplied amounts at agora precision without inferring equal shares or a six-year limit', () => {
  const input = {approved:true,taxable:'20000.75',schedule:'2033 6000.25\r\n\r\n2025 14000.50'};
  assert.deepEqual(approvedIncomeSpread(input), {
    rows:[{year:2025,amount:14000.50},{year:2033,amount:6000.25}],allocated:20000.75,difference:0,
  });
  assert.equal(approvedIncomeSpread({...input,taxable:'20000.76'}).difference,0.01);
  assert.equal(approvedIncomeSpread({...input,taxable:'20000.74'}).difference,-0.01);
});
test('§8(a) requires an approval, positive taxable base and distinct valid yearly records', () => {
  const input={approved:true,taxable:'100',schedule:'2025 50\n2026 50'};
  for (const changed of [{approved:false},{taxable:'0'},{taxable:'100.001'},{schedule:'2025 100'},
    {schedule:'2025 50\n2025 50'},{schedule:'2025 -5\n2026 105'},{schedule:'2025 5e1\n2026 50'},
    {schedule:'2025 1,000\n2026 50'},{schedule:'2025 1000000000000.01\n2026 50'}]) {
    assert.throws(()=>approvedIncomeSpread({...input,...changed}),RangeError);
  }
});
test('regulation 6(a) uses the lower withholding on the same covered wages', () => {
  const wages = {taxable: 12400.01, confirmed: true};
  assert.deepEqual(survivorWageWithholding({...wages, employeeTax: 4200.49, actualTax: 4250}), {
    atForty: 4960, employeeTax: 4200.49, reference: 4200.49, difference: 49.51,
  });
  assert.deepEqual(survivorWageWithholding({...wages, employeeTax: 5800, actualTax: 0}), {
    atForty: 4960, employeeTax: 5800, reference: 4960, difference: -4960,
  });
  assert.equal(survivorWageWithholding({...wages, employeeTax: 0}).reference, 0);
  assert.equal(survivorWageWithholding({...wages, employeeTax: 4960}).difference, null);
});
test('survivor wage withholding requires verified inputs on one positive taxable base', () => {
  const input = {taxable: 1000, employeeTax: 200, confirmed: true};
  for (const fields of [{confirmed: false}, {taxable: 0}, {employeeTax: 1000.01}, {actualTax: 1000.01}, {actualTax: -1}]) {
    assert.throws(() => survivorWageWithholding({...input, ...fields}), RangeError);
  }
});
test('maximum40rate preserves lower35slice and caps only47slice',()=>{const r=creator();near(r.bands[0].base,60280);near(r.bands[1].base,39720);near(r.cappedComponent,60280*.35+39720*.4);near(r.capReduction,39720*.07);assert.equal(r.bands[0].appliedRate,.35);assert.equal(r.bands[1].appliedRate,.4);});
test('other income starts31while age60and qualifying personal income can use lower bands',()=>{assert.equal(creator({ordinaryBelow:0,gross:50000}).cappedComponent,15500);for(const bandBasis of ['age60','personal'])assert.equal(creator({ordinaryBelow:0,gross:50000,bandBasis}).cappedComponent,5000);});
test('2026expanded ordinary bands are used independently of the40ceiling',()=>{const a=creator({year:2025,ordinaryBelow:0,gross:250000,bandBasis:'personal'}),b=creator({year:2026,ordinaryBelow:0,gross:250000,bandBasis:'personal'});assert.ok(b.cappedComponent<a.cappedComponent);assert.equal(b.cap,.4);});
test('verified reductions apply once before the ceiling and cannot generate an invented loss',()=>{const r=creator({gross:100000,reductions:25000});assert.equal(r.taxable,75000);near(r.bands.reduce((s,b)=>s+b.base,0),75000);assert.throws(()=>creator({reductions:100001}),/Negative/);});
test('zero taxable income gives no cap saving or new credit/refund',()=>{const r=creator({reductions:100000});assert.equal(r.cappedComponent,0);assert.equal(r.capReduction,0);assert.equal(r.refund,null);assert.equal(r.finalTax,null);assert.equal(r.withholdingCredit,null);});
test('creator route requires the actual inventor/creator and outside-occupation conditions',()=>{for(const p of [{ownCreationVerified:false},{outsideOccupationVerified:false},{asset:'royalty'},{asset:'purchased-right'}])assert.throws(()=>creator(p));for(const asset of ['patent','model','design','copyright'])assert.equal(creator({asset}).cap,.4);});
test('key-money35cap is conditional on full allocated tax payment by the reviewed date',()=>{const r=key();assert.equal(r.cap,.35);near(r.cappedComponent,35000);assert.equal(r.payment.paymentConditionMet,true);assert.equal(r.payment.requiredAt35,35000);assert.equal(r.payment.refund,null);});
test('late or insufficient payments leave ordinary tax in the comparison',()=>{for(const payments of [[{date:'2025-07-02',amount:35000}],[{date:'2025-06-20',amount:34999.99}],[]]){const r=key({payments});assert.equal(r.cap,null);assert.equal(r.capReduction,0);near(r.cappedComponent,r.ordinaryComponent);}});
test('key-money payment condition remains35percent even when ordinary bands produce lower tax',()=>{const r=key({ordinaryBelow:0,bandBasis:'age60'});assert.equal(r.payment.requiredAt35,35000);assert.ok(r.cappedComponent<35000);assert.equal(r.payment.allRecorded,35000);assert.equal(r.withholdingCredit,null);});
test('multiple allocated payments share the single35percent requirement and retain late amounts',()=>{const r=key({payments:[{date:'2025-06-01',amount:15000},{date:'2025-07-01',amount:20000},{date:'2025-07-02',amount:7000}]});assert.equal(r.payment.paidByDate,35000);assert.equal(r.payment.allRecorded,42000);assert.equal(r.cap,.35);});
test('accrual reference is the earlier filing date or receiptplus30and supports pre-receipt due date',()=>{const r=key({accounting:'accrual',section132Date:'2025-05-31',governingDueDate:'2025-05-31',payments:[{date:'2025-05-30',amount:35000}]});assert.equal(r.payment.receiptPlus30,'2025-07-01');assert.equal(r.payment.unadjustedReference,'2025-05-31');assert.equal(r.cap,.35);const later=key({accounting:'accrual',section132Date:'2025-08-31'});assert.equal(later.payment.unadjustedReference,'2025-07-01');});
test('different governing dates require explicit independent calendar treatment and remain noncertified',()=>{assert.throws(()=>key({governingDueDate:'2025-07-02'}),/calendar/);const r=key({governingDueDate:'2025-07-02',calendarAdjustmentVerified:true});assert.equal(r.payment.dateAdjustment,true);assert.equal(r.payment.legalDeadlineDetermination,null);});
test('§124 counts consecutive final-day holidays and accepts full payment on the adjusted date', () => {
  const input = {year:2026, receiptDate:'2026-08-13', governingDueDate:'', payments:[{date:'2026-09-14',amount:35000}]};
  assert.equal(key(input).cap, null);
  const result = key({...input,usePaymentRestCalendar:true});
  assert.equal(result.payment.receiptPlus30,'2026-09-12');
  assert.deepEqual(result.payment.skippedReceiptDays.map(day=>day.date),['2026-09-12','2026-09-13']);
  assert.equal(result.payment.governingDueDate,'2026-09-14');
  assert.equal(result.payment.independentlyAdjusted,false);
  assert.equal(result.cap,.35);
  assert.ok(specialRateCSV(result).includes('"payment.skippedReceiptDays.0.date","2026-09-12"'));
});
test('§124 accrual uses the verified return date when it comes before the adjusted receipt window', () => {
  const result = key({year:2026,accounting:'accrual',receiptDate:'2026-08-13',section132Date:'2026-09-11',
    governingDueDate:'',usePaymentRestCalendar:true,payments:[{date:'2026-09-14',amount:35000}]});
  assert.equal(result.payment.receiptCalendarReference,'2026-09-14');
  assert.equal(result.payment.governingDueDate,'2026-09-11');
  assert.equal(result.cap,null);
});
test('§124 asks for a confirmed date if the chosen rest calendar does not cover day 30', () => {
  const input = {year:2026,receiptDate:'2026-12-04',governingDueDate:'',usePaymentRestCalendar:true};
  assert.throws(()=>key(input),/separately verified/);
  assert.throws(()=>key({...input,governingDueDate:'2027-01-03'}),/separately verified/);
  const result = key({...input,governingDueDate:'2027-01-03',calendarAdjustmentVerified:true});
  assert.equal(result.payment.calendarReference,null);
  assert.equal(result.payment.governingDueDate,'2027-01-03');
  assert.equal(result.payment.independentlyAdjusted,true);
});
test('key-money evidence, calendar dates, reporting basis and payment bounds are validated',()=>{for(const p of [{paymentBaseVerified:false},{deadlineVerified:false},{receiptDate:'2025-02-30'},{accounting:'unknown'},{accounting:'accrual',section132Date:''},{payments:[{date:'bad',amount:1}]},{payments:[{date:'2025-06-20',amount:-1}]},{year:2026}])assert.throws(()=>key(p));});
test('official2025employment example1keeps100000inordinaryfields',()=>{const r=death({ordinaryBelow:400000});assert.equal(r.death.fields.ordinary,100000);assert.equal(r.death.fields.special,0);});
test('official2025employment example2places100000inspecialfields',()=>{const r=death({ordinaryBelow:1000000});assert.equal(r.death.fields.ordinary,0);assert.equal(r.death.fields.special,100000);assert.equal(r.cappedComponent,40000);});
test('official2025employment example3splits60280and39720withoutdoubleclaim',()=>{const r=death();assert.equal(r.death.fields.ordinary,60280);assert.equal(r.death.fields.special,39720);near(r.death.fields.ordinary+r.death.fields.special,r.taxable);assert.equal(r.death.fields.threshold,560280);});
test('at the560280boundarynoextra special-field income is invented',()=>{const r=death({ordinaryBelow:460280});assert.equal(r.death.fields.special,0);assert.equal(r.death.fields.ordinary,100000);});
test('employment uses reviewed deathyearandpersonalbasis, not the later receipt year',()=>{assert.equal(death().year,2025);assert.equal(death().death.taxpayer,'deceased employment assessment');assert.throws(()=>death({year:2026}),/death-year/);assert.throws(()=>death({bandBasis:'nonpersonal'}),/personal-exertion/);});
test('qualified cashbusiness uses entitledrecipientreceipt yearanddoesnotcopyemploymentfields',()=>{const r=death({deathRoute:'cash-business',cashBusinessVerified:true,year:2026,bandBasis:'nonpersonal'});assert.equal(r.death.taxpayer,'entitled recipient');assert.equal(r.death.fields,null);assert.throws(()=>death({deathRoute:'cash-business',cashBusinessVerified:true}),/receipt year/);assert.throws(()=>death({deathRoute:'cash-business',year:2026}),/cashBusinessVerified/);});
test('deathgrant includes only supplied taxable balance and 2026forms are not asserted reviewed',()=>{const r=death({deathRoute:'death-grant',reductions:30000});assert.equal(r.taxable,70000);assert.equal(deathIncomeFields({year:2026,ordinaryBelow:500000,income:100000,route:'employment'}),null);assert.throws(()=>deathIncomeFields({year:2025,ordinaryBelow:0,income:1,route:'cash-business'}));});
test('postdeathdatesandevent/source/yearconfirmationsarenecessary',()=>{for(const p of [{receiptDate:'2025-05-31'},{deathDate:'2025-02-30'},{afterDeathVerified:false},{recipientYearVerified:false},{deathRoute:'all-inheritance'}])assert.throws(()=>death(p));assert.equal(death({receiptDate:'2025-06-01'}).death.receiptDate,'2025-06-01');});
test('additional tax is separate from40ceilingandincludes general and classified capital layers',()=>{const r=creator({ordinaryBelow:800000,annual:{enabled:true,total:800000,capital:800000,componentClass:'nonpersonal',basesVerified:true,capitalClassVerified:true}});assert.equal(r.cappedComponent,40000);near(r.annual.generalIncrement,3000);near(r.annual.capitalIncrement,2000);near(r.selectedComponent,45000);});
test('annual threshold crossing uses disjoint basesandemploymentexcludescapitalincrement',()=>{const r=death({ordinaryBelow:700000,annual:{enabled:true,total:700000,capital:0,componentClass:'personal',basesVerified:true,capitalClassVerified:true}});near(r.annual.generalIncrement,78440*.03);assert.equal(r.annual.capitalIncrement,0);assert.throws(()=>death({annual:{enabled:true,total:700000,capital:0,componentClass:'nonpersonal',basesVerified:true,capitalClassVerified:true}}),/personal-exertion/);});
test('invalid annual subsets, missing confirmationsandbaselineoverlapare refused',()=>{const a={enabled:true,total:700000,capital:0,componentClass:'nonpersonal',basesVerified:true,capitalClassVerified:true};for(const p of [{...a,total:1},{...a,capital:800000},{...a,basesVerified:false},{...a,capitalClassVerified:false},{...a,componentClass:'guess'}])assert.throws(()=>creator({annual:p}));});
test('every shared scope confirmationandnumeric/year/categoryboundis enforced',()=>{for(const k of Object.keys(scope))assert.throws(()=>creator({[k]:false}));for(const p of [{year:2027},{kind:'all'},{bandBasis:'guess'},{mode:'guess'},{gross:NaN},{gross:Infinity},{ordinaryBelow:-1},{gross:1e13}])assert.throws(()=>creator(p));});
test('band conservationandceilinginequalitiesholdacrossboundary cases',()=>{for(const year of [2025,2026])for(const ordinaryBelow of [0,84120,120720,269280,301200,560280,900000])for(const gross of [0,1,100000,1e6]){const r=creator({year,ordinaryBelow,gross});near(r.bands.reduce((s,b)=>s+b.base,0),gross);assert.ok(r.cappedComponent<=r.ordinaryComponent+1e-7);assert.ok(r.cappedComponent<=gross*.4+1e-7);assert.ok(r.capReduction>=-1e-7);}});
test('CSV retains the component, scenario, payment/year/field trailsandseparate annual layers',()=>{assert.match(specialRateCSV(creator()),/scenario/);assert.match(specialRateCSV(key()),/payment.governingDueDate/);assert.match(specialRateCSV(death()),/60280/);assert.match(specialRateCSV(death()),/39720/);assert.match(specialRateCSV(creator({gross:1/3})),/0.3333333333333333/);});
test('allthree sections have distinct discoverable scopedcalculationsandsharedreadingpath',()=>{for(const[n,r]of[['124','key'],['125','creator'],['125א','death']]){assert.equal(SECTION_GUIDES[n].status,'partial');assert.ok(filterTools({query:n}).some(t=>t.route==='year-end/special-rates/'+r));}assert.ok(READING_PATHS.find(p=>p.id==='special-rate-income').sections.includes('121ב'));});
test('primarysourcesretainexactreviewedhashesanddisclosedconflicts',async()=>{const m=JSON.parse(await readFile(new URL('../research/special-rate-income/sources.json',import.meta.url),'utf8'));assert.equal(m.sources.length,2);assert.equal(m.differences.length,2);for(const s of m.sources){const b=await readFile(new URL('../'+s.path,import.meta.url));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);}});

test('deathgrantclaimantandyearareindependentlyestablishedratherthanautomaticallyassignedtothedeceased',()=>{const r=death({deathRoute:'death-grant',year:2026});assert.equal(r.death.taxpayer,'independently established death-grant claimant');assert.equal(r.death.fields,null);assert.equal(r.year,2026);});

for (const [year, threshold, expectedOrdinary, expectedSpecial, instruction] of [
  [2023, 542160, 42160, 57840, 'inst-05-2024'],
  [2024, 560280, 60280, 39720, 'inst-07-2025'],
]) {
  test(`Tax Authority ${year} death-grant examples stay within the receipt and use the year's bands`, () => {
    const input = {year, deathRoute: 'death-grant', deathDate: `${year}-06-01`, receiptDate: `${year}-07-01`};
    for (const [ordinaryBelow, ordinary, special] of [[400000, 100000, 0], [1000000, 0, 100000], [500000, expectedOrdinary, expectedSpecial], [threshold - 100000, 100000, 0]]) {
      const result = death({...input, ordinaryBelow});
      const {fields} = result.death;
      assert.equal(fields.threshold, threshold);
      assert.equal(fields.ordinary, ordinary);
      assert.equal(fields.special, special);
      assert.ok(fields.source.includes(instruction));
      near(result.cappedComponent, ordinary * .35 + special * .4);
    }
  });
}

test('2023 creator and 2024 key money use their own tax bands and earlier-year annual surcharge', () => {
  const annual = {enabled:true, total:690000, basesVerified:true};
  const creator2023 = creator({year:2023, ordinaryBelow:540000, annual});
  assert.equal(creator2023.bands[0].to, 542160);
  near(creator2023.cappedComponent, 2160 * .35 + 97840 * .40);
  near(creator2023.annual.generalIncrement, 91720 * .03);
  const key2024 = key({
    year:2024, receiptDate:'2024-06-01', payments:[{date:'2024-06-20', amount:35000}],
    governingDueDate:'2024-07-01', calendarAdjustmentVerified:true, ordinaryBelow:560000, annual,
  });
  assert.equal(key2024.bands[0].to, 560280);
  assert.equal(key2024.cap, .35);
  assert.equal(key2024.cappedComponent, 35000);
  near(key2024.annual.generalIncrement, 68440 * .03);
  for (const result of [creator2023, key2024]) {
    assert.equal(result.annual.capitalIncrement, 0);
    assert.equal(result.annual.componentClass, null);
  }
});

test('earlier-year reporting references match the retained Tax Authority files', async () => {
  const manifest = JSON.parse(await readFile(new URL('../research/special-rate-income/sources.json', import.meta.url),'utf8'));
  for (const source of manifest.priorYearSources) {
    const bytes = await readFile(new URL('../' + source.path, import.meta.url));
    assert.equal(bytes.length, source.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), source.sha256);
    const fields = deathIncomeFields({year: source.year, ordinaryBelow: 500000, income: 100000, route: 'death-grant'});
    assert.equal(fields.source, source.url);
  }
});
