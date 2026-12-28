import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
import {companyAccumulatedProfitComponents,companyExemptProfitMethods,companyProtectionComponents,companyRetainedProfitInterest,companyRetainedProfitTiming,companySurcharge,EXEMPT_PROFIT_CATEGORIES,retainedProfitBase} from '../dist/company-tax.mjs';
import {COMPANY_EXPLANATIONS} from '../dist/company-explanations.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {FORMS} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
import {companyAlternativeDividend, companyDividendBalance, companyIntercompanyDividend, FIRST_ALTERNATIVE_RECIPIENT} from '../dist/company-tax.mjs';
import {prepareCompanyAdditionReturn,reconcileCompanyAddition} from '../dist/company-tax.mjs';
import {companyIntercompanyMarkup} from '../dist/company-intercompany-workspace.mjs';
import {attributeCompanyDividend, FIRST_RECIPIENT} from '../dist/company-dividend-attribution.mjs';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8'),json=async p=>JSON.parse(await read(p));
const base=p=>retainedProfitBase({accumulated:2000000,cashProtection:750000,expenseProtection:400000,assetProtection:600000,...p});
const calc=p=>companySurcharge({year:2026,recordsVerified:true,ordinaryRouteVerified:true,accumulated:2000000,cashProtection:750000,expenseProtection:400000,assetProtection:600000,previousExcess:1000000,dividends:100000,qualifyingDividends:100000,...p});

const timing = overrides => companyRetainedProfitTiming({ year:2025, route:'addition', filingDate:'2026-07-31', recordsVerified:true, ...overrides });

test('Section 81D restores only the addition already deducted and works from a loss figure', () => {
 assert.deepEqual(reconcileCompanyAddition({startingIncome:970000,deductedAddition:30000,verified:true}),
  {startingIncome:970000,addback:30000,adjustedIncome:1000000});
 assert.equal(reconcileCompanyAddition({startingIncome:1000000,deductedAddition:0,verified:true}).adjustedIncome,1000000);
 assert.equal(reconcileCompanyAddition({startingIncome:-45.05,deductedAddition:30.50,verified:true}).adjustedIncome,-14.55);
 assert.throws(()=>reconcileCompanyAddition({startingIncome:10,deductedAddition:2}),/Confirm the starting figure/);
});

test('2025 reporting separates the field 073 base from the charge and preserves a zero position', () => {
 const input = {accumulated:2000000,excess:1500000,dividends:100000,position:'payable',verified:true};
 const prepare = overrides => prepareCompanyAdditionReturn({...input,...overrides});
 const payable = prepare();
 assert.equal(payable.field167,1500000);
 assert.equal(payable.field073,1400000);
 assert.equal(payable.addition,28000);
 const excepted = prepare({position:'zero-exception'});
 assert.equal(excepted.remainingBase,1400000);
 assert.equal(excepted.field073,null);
 assert.equal(excepted.addition,0);
 assert.equal(prepare({dividends:1600000,position:'zero-base'}).field073,0);
 assert.equal(prepare({accumulated:749999.99}).belowAnnexThreshold,true);
 assert.equal(prepare({accumulated:750000}).belowAnnexThreshold,false);
 assert.throws(()=>prepare({position:'zero-base'}),/positive base/);
 assert.throws(()=>prepare({dividends:1500000}),/no positive base/);
});

test('Sections 81D and 81E link the return bridge and retain the field 169 discrepancy', async () => {
 const bundle = await json('dist/legal/review-records.json');
 const reconciliation = '/return-reconciliation';
 assert.ok(SECTION_GUIDES['81ד'].links.some(([,path])=>path.endsWith(reconciliation)));
 assert.ok(SECTION_GUIDES['81ה'].links.some(([,path])=>path.endsWith(reconciliation)));
 const conflict = bundle.entries.find(row=>row.number==='81ה').followups.find(finding=>finding.result==='conflicting');
 assert.match(conflict.conclusion,/accumulated profits/);
 assert.match(conflict.conclusion,/excess profits/);
 const instruction = await json('research/company-shareholder/instruction09-2026-pages.json');
 assert.match(instruction[16],/169/);
 assert.match(instruction[18],/073/);
 for (const id of conflict.sources) {
  const source = bundle.sources[id];
  const bytes = await readFile(new URL('../dist/'+source.referenceCopy,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),source.sha256);
 }
});

test('Ordinary percent comparisons preserve a strict exact boundary in agorot', () => {
 const loss = calc({accumulated:0.70,currentNetLoss:0.07,dividends:0,qualifyingDividends:0});
 assert.equal(loss.tests.loss,false);
 assert.equal(loss.boundaryReview.loss,true);
 assert.equal(calc({accumulated:0.70,currentNetLoss:0.08}).tests.loss,true);
 assert.equal(calc({accumulated:5.50,dividends:0.33,qualifyingDividends:0.33}).tests.sixPercent,true);
});

test('Section 81B evidence binds the Gazette, enactment, and both worksheet links', async () => {
 const bundle = await json('dist/legal/review-records.json');
 const entry = bundle.entries.find(row => row.number === '81ב');
 const prefix = 'followup/retained-dividends/';
 assert.deepEqual(entry.followups.filter(finding => finding.id.startsWith('retained-dividends:')).map(finding=>finding.result), ['supported','conflicting','supported','supported']);
 const source = bundle.sources[prefix+'gazette12040'];
 const copy = await readFile(new URL('../dist/'+source.referenceCopy,import.meta.url));
 assert.equal(createHash('sha256').update(copy).digest('hex'), source.sha256);
 assert.ok(SECTION_GUIDES['81ב'].links.some(([,path])=>path.endsWith('/dividend-onward')));
 assert.ok(SECTION_GUIDES['81ב'].links.some(([,path])=>path.endsWith('/dividend-withholding')));
});

const alternateLink = (type, detail={}) => ({id:'B', parentId:FIRST_ALTERNATIVE_RECIPIENT,
 type, gross:1000000, distributedOn:'2026-10-05', evidence:true, ...detail});
const alternate = (links, detail={}) => companyAlternativeDividend({gross:1000000,distributedOn:'2026-10-01',
 links,certificates:true,attached:true,routeVerified:true,...detail});

test('Circular 02/2026 §6.4 supports both alternative onward routes for the original distributing company', () => {
 const withheld = alternate([alternateLink('intercompany',{paid:350000})]);
 assert.equal(withheld.qualifyingGross,1000000);
 assert.equal(withheld.intercompanyWithholding,350000);
 const forward = alternate([alternateLink('forward'),alternateLink('final',{id:'A',parentId:'B',distributedOn:'2026-10-07'})]);
 assert.deepEqual(forward.issues,[]);
 assert.equal(forward.qualifyingGross,1000000);
 assert.equal(forward.intercompanyWithholding,0);
 assert.equal(forward.reportingDeadline,'2027-04-30');
});

test('Regulation 4 checks the whole chain, dates, reconciled amounts and evidence', () => {
 const mixed = [alternateLink('intercompany',{gross:600000,paid:210000}),alternateLink('final',{id:'A',gross:400000})];
 assert.equal(alternate(mixed).qualifyingGross,1000000);
 assert.equal(alternate(mixed,{attached:false}).qualifyingGross,0);
 assert.match(alternate([alternateLink('intercompany',{paid:349999})]).issues[0],/350,000/);
 assert.match(alternate([alternateLink('final',{distributedOn:'2027-01-01'})]).issues[0],/same tax year/);
 assert.match(alternate([alternateLink('final',{distributedOn:'2026-09-30'})]).issues[0],/follow receipt/);
 assert.match(alternate([alternateLink('forward')]).issues[0],/full gross receipt/);
 assert.match(alternate([alternateLink('final',{gross:900000})]).issues[0],/100,000/);
 assert.match(alternate([alternateLink('final',{evidence:false})]).issues[0],/route evidence/);
 assert.throws(()=>alternate([alternateLink('final',{parentId:'unknown'})]),/earlier receiving company/);
});

test('Circular 02/2026 §5.11 uses one remaining balance across dividends and both partial sales', () => {
 const result=companyDividendBalance({verified:true,events:[
  {type:'attribution',year:2025,amount:1000000},
  {type:'attribution',year:2026,amount:2000000},
  {type:'distribution',year:2026,amount:800000},
  {type:'sale',year:2027,amount:5000000,percent:40},
  {type:'sale',year:2028,amount:7000000,percent:100},
 ]});
 assert.deepEqual(result.rows.map(row => [row.change,row.balance,row.remainder]),[
  [650000,650000,null],[1300000,1950000,null],[-800000,1150000,0],
  [-460000,690000,4540000],[-690000,0,6310000],
 ]);
 assert.equal(result.closing,0);
});

test('Regulation 3 balance caps the cash component and requires an ordered, eligible holding', () => {
 const run = (events, opening = 0) => companyDividendBalance({events,opening,verified:true});
 const distribution = {type:'distribution',year:2026,amount:100};
 const sale = {type:'sale',year:2026,amount:20,percent:100};
 assert.deepEqual(run([distribution],85).rows[0],{...distribution,balance:0,change:-85,remainder:15});
 assert.equal(run([{type:'attribution',year:2025,amount:0.03}]).closing,0.01);
 assert.equal(run([{...sale,percent:33.3333}],1).closing,0.67);
 assert.throws(() => run([distribution,{...sale,year:2025}]), /transaction order/);
 assert.throws(() => run([sale,distribution],20), /entire remaining holding/);
 assert.throws(() => run([sale],30), /greater than the sale consideration/);
 assert.throws(() => run([{...sale,percent:28.27492}]), /four decimal/);
});

const ownership = (id, parentId, share, final = true) => ({id,parentId,label:id,share,final});

test('Circular 02/2026 §5.7 traces the dividend and original withholding over three paths', () => {
 const links = [
  ownership('Tomer',FIRST_RECIPIENT,'1/3'),
  ownership('Company A',FIRST_RECIPIENT,'1/3',false),
  ownership('House company C',FIRST_RECIPIENT,'1/3',false),
  ownership('Ronit','Company A','100%'),
  ownership('Merav','House company C','100%'),
 ];
 const {allocations} = attributeCompanyDividend({gross:900000,withheld:315000,links,verified:true});
 assert.deepEqual(allocations.filter(row => row.final).map(row => [row.label,row.deemedDividend,row.withholdingShare]),[
  ['Tomer',300000,105000],['Ronit',300000,105000],['Merav',300000,105000],
 ]);
 assert.equal(allocations.find(row => row.label === 'Merav').parent,'House company C');
});

test('Dividend attribution applies successive profit rights and requires a complete ownership chain', () => {
 const links = [ownership('Company B',FIRST_RECIPIENT,'24.25%',false),ownership('Noa',FIRST_RECIPIENT,'75.75%'),
  ownership('First','Company B','1/4'),ownership('Second','Company B','75%')];
 const calculate = overrides => attributeCompanyDividend({gross:100000,withheld:35000,links,verified:true,...overrides});
 const final = calculate().allocations.filter(row => row.final);
 assert.equal(final[1].portion,0.060625);
 assert.equal(final[1].deemedDividend,6062.5);
 assert.equal(final.reduce((sum,row) => sum + row.withholdingShare,0),35000);
 assert.throws(() => calculate({links:links.slice(0,3)}), /Company B must add up/);
 assert.throws(() => calculate({links:[ownership('Child','Child','100%')]}), /entered above/);
 assert.throws(() => calculate({links:[ownership('Noa',FIRST_RECIPIENT,'1\/0')]}), /greater than zero/);
 assert.throws(() => calculate({links:[ownership('Noa',FIRST_RECIPIENT,'33.333333%')]}), /exactly 100%/);
 assert.throws(() => calculate({verified:false}), /Confirm the receipt/);
});

test('Circular 02/2026 example 2 counts the gross intercompany dividend when the 35% tax is paid', () => {
 const result = companyIntercompanyDividend({total:6e6,directlyQualifying:3e6,intercompany:3e6,paid:1050000,routeVerified:true});
 assert.equal(result.expectedWithholding,1050000);
 assert.equal(result.recognizedIntercompany,3e6);
 assert.equal(result.qualifyingDividends,6e6);
 // The circular does not supply prior excess. Use a fixture that leaves the separate 50% test false.
 const setup = {accumulated:100e6,assetProtection:50e6,previousExcess:20e6};
 const charge = calc({...setup,dividends:result.total,qualifyingDividends:result.qualifyingDividends});
 assert.deepEqual(charge.tests,{loss:false,halfExcess:false,sixPercent:true});
 assert.equal(charge.surcharge,0);
 const lower = companyIntercompanyDividend({total:4e6,directlyQualifying:2e6,intercompany:2e6,paid:700000,routeVerified:true});
 assert.equal(calc({...setup,dividends:lower.total,qualifyingDividends:lower.qualifyingDividends}).surcharge,920000);
});

test('Regulation 2 worksheet requires matching remittance and route confirmation and keeps direct amounts separate', () => {
 const values = {total:100,directlyQualifying:19.95,intercompany:10.10,paid:3.54,routeVerified:true};
 const check = overrides => companyIntercompanyDividend({...values,...overrides});
 assert.equal(check().expectedWithholding,3.54);
 assert.equal(check().qualifyingDividends,30.05);
 for (const overrides of [{paid:3.53},{paid:3.55},{routeVerified:false},{intercompany:0.01,paid:0}]) {
  assert.equal(check(overrides).qualifyingDividends,19.95);
 }
 assert.throws(() => check({total:30.04}), /fit within/);
 assert.throws(() => check({intercompany:0}), /section 126/);
 assert.throws(() => check({paid:3.541}), /nearest agora/);
 const $ = load(companyIntercompanyMarkup);
 assert.equal($('#companyIntercompanyDividend form').length,1);
 assert.equal($('[data-intercompany-copy]:disabled').length,1);
 assert.equal($('a[href$="#page=6"]').length,1);
});

test('Section 81F uses the earlier deadline and counts late days only with an actual payment date', () => {
 assert.equal(timing().paymentDeadline,'2026-07-31');
 assert.equal(timing().paymentDaysLate,null);
 assert.equal(timing({ paidOn:'2026-07-31' }).paymentDaysLate,0);
 assert.equal(timing({ paidOn:'2026-08-01' }).paymentDaysLate,1);
 const cap = timing({ year:2026, filingDate:'2028-01-31', paidOn:'2028-02-29' });
 assert.equal(cap.paymentDeadline,'2027-12-31');
 assert.equal(cap.paymentDaysLate,60);
 assert.throws(() => timing({ filingDate:'2025-12-31' }), /must follow/);
 assert.throws(() => timing({ paidOn:'2026-02-29' }), /valid calendar date/);
});

test('The published December-attributed dividend example keeps filing and January withholding distinct', () => {
 const date = timing({ route:'december-dividend', filingDate:'2026-08-31', electionReportedOn:'2026-08-31', paidOn:'2026-08-31' });
 assert.equal(date.deemedDistributionDate,'2025-12-31');
 assert.equal(date.reportDeadline,'2026-08-31');
 assert.equal(date.reportDaysLate,0);
 assert.equal(date.paymentDeadline,'2026-01-16');
 assert.equal(date.paymentDaysLate,227);
 assert.equal(timing({ route:'december-dividend', filingDate:'2027-01-15', electionReportedOn:'2027-01-02' }).reportDaysLate,2);
});

const lateInterest = values => companyRetainedProfitInterest({ timing: timing({ paidOn:'2026-10-29' }), principal: 20_000,
 startIndex:'100', endIndex:'103', recordsVerified:true, ...values });

test('Section 81F late-payment illustration indexes principal before accruing 4% annual interest', () => {
 const result = lateInterest();
 assert.equal(result.days,90);
 assert.equal(result.amounts.indexation,600);
 assert.equal(result.amounts.indexed,20_600);
 assert.equal(result.amounts.interest.toFixed(2),'203.18');
 assert.equal(result.amounts.total.toFixed(2),'20803.18');
});

test('The late-payment illustration leaves declining CPI open and respects on-time payments and route boundaries', () => {
 assert.equal(lateInterest({ endIndex:'99.9' }).amounts,null);
 assert.equal(lateInterest({ timing:timing({ paidOn:'2026-07-31' }), endIndex:'99.9' }).amounts.total,20_000);
 assert.throws(() => lateInterest({ timing:timing() }), /full payment date/);
 assert.throws(() => lateInterest({ timing:timing({ route:'december-dividend', paidOn:'2026-10-29' }) }), /full payment date/);
 assert.throws(() => lateInterest({ endIndex:'0' }), /positive CPI/);
});

const pool = entries => ({ ...Object.fromEntries(EXEMPT_PROFIT_CATEGORIES.map(key => [key, 0])), ...entries });
const exemption = changes => companyExemptProfitMethods({ year: 2025, accumulated: 23_000_000, specialAssetCost: 16_540_000,
 sevenYears: pool({ building: 12_500_000 }), sinceFormation: pool({ building: 18_500_000 }), recordsVerified: true, ...changes });

test('Case 4 reproduces the exempt and taxable amounts under both statutory methods', () => {
 const r = exemption();
 assert.deepEqual([r.windowStart,r.openingYear],[2018,2024]);
 assert.deepEqual(r.methods['seven-year'], { exempt: 12_500_000, taxableAccumulated: 10_500_000, assetProtectionAllowed: true, transferable: true });
 assert.deepEqual(r.methods['lifetime-net'], { exempt: 1_960_000, taxableAccumulated: 21_040_000, assetProtectionAllowed: false, transferable: true });
 assert.equal(base({ accumulated:r.accumulated, method:'lifetime-net', exempt:r.methods['lifetime-net'].exempt }).assetAllowed,false);
});

test('Signed source balances stay visible and amounts outside the existing calculator range stay in the comparison', () => {
 const r = exemption({ accumulated: 2, specialAssetCost: 10, sevenYears: pool({ technology: 5, industrialSales: -1 }), sinceFormation: pool({ building: 7 }) });
 assert.equal(r.methods['seven-year'].exempt, 4);
 assert.equal(r.methods['seven-year'].transferable, false);
 assert.equal(r.methods['lifetime-net'].exempt, -3);
 assert.equal(r.methods['lifetime-net'].transferable, false);
 assert.throws(() => exemption({ sevenYears: { building: 0 } }), /Seven-year/);
});

const taxOpening = { taxableIncome: 8_000_000, otherIncome: 500_000, taxPaid: 1_400_000, dividends: 2_000_000, unusedLoss: 100_000, includedAttribution: 0 };
const accountingOpening = { retained: 4_500_000, capitalized: 0, transparent: 1_000_000, equityMethod: 0, includedAttribution: 0 };
const opening = input => companyAccumulatedProfitComponents({ year: 2025, tax: taxOpening, accounting: accountingOpening, recordsVerified: true, ...input });

test('Circular 7/2025 case 2 takes the lower ₪5 million balance after adding the transparent share separately', () => {
 const result = opening();
 assert.equal(result.openingYear, 2024);
 assert.equal(result.taxBasis, 5_000_000);
 assert.equal(result.accountingBasis, 5_500_000);
 assert.equal(result.openingAmount, 5_000_000);
 assert.equal(result.controllingBasis, 'tax');
});

test('Circular case 1 removes earlier attribution once and reverses the signed equity-method result', () => {
 const result = opening({
  tax: { ...taxOpening, taxableIncome: 100_000_000 },
  accounting: { retained: 100_000_000, capitalized: 0, transparent: 0, equityMethod: 17_500_000 - 12_000_000, includedAttribution: 10_000_000 },
 });
 assert.equal(result.accountingBasis, 94_500_000);
 assert.equal(result.accountingAdjusted, 84_500_000);
 assert.equal(result.openingAmount, 84_500_000);
 assert.equal(opening({ accounting: { ...accountingOpening, equityMethod: -500_000 } }).accountingBasis, 6_000_000);
});

test('Opening profits compare independently adjusted bases and flag a negative tax balance', () => {
 assert.equal(opening({ tax: { ...taxOpening, includedAttribution: 1_000_000 } }).openingAmount, 4_000_000);
 assert.equal(opening({ accounting: { ...accountingOpening, retained: -2_000_000 } }).openingAmount, 0);
 const negative = opening({ tax: { ...taxOpening, unusedLoss: 5_100_000.01 } });
 assert.equal(negative.lowerAdjustedBasis, -0.01);
 assert.equal(negative.openingAmount, null);
 assert.throws(() => opening({ recordsVerified: false }), /Confirm/);
});

const protections = input => companyProtectionComponents({
 year: 2026, formationYear: 2020, companyCount: 4, waiverCount: 1, selectedWaived: false,
 expenses: { 2026: 100_000, 2025: 600_000, 2024: 500_000 }, recordsVerified: true, ...input,
});

test('Cash protection is divided among non-waiving companies and waived companies get no share', () => {
 assert.equal(protections().cashProtection, 250_000);
 assert.equal(protections({ selectedWaived: true }).cashProtection, 0);
 assert.equal(protections({ companyCount: 1, waiverCount: 0 }).cashProtection, 750_000);
 assert.equal(protections({ waiverCount: 4, selectedWaived: true }).cashProtection, 0);
 assert.throws(() => protections({ waiverCount: 4 }), /Reconcile/);
});

test('Expense protection compares current expenses with the correct annual average', () => {
 assert.equal(protections().expenseProtection, 400_000);
 assert.deepEqual(protections({ formationYear: 2025 }).expenseYears, [2026, 2025]);
 assert.equal(protections({ formationYear: 2025 }).expenseProtection, 350_000);
 assert.equal(protections({ formationYear: 2026 }).expenseProtection, 100_000);
 assert.equal(protections({ expenses: { 2026: 500_000, 2025: 100_000, 2024: 100_000 } }).expenseProtection, 500_000);
});

test('The asset component reproduces Circular 7/2025 example 4 after reconciling the held cost once', () => {
 const balances = { assetCost: 34_540_000, specialCost: 16_540_000, contributedEquity: 2_000_000,
  relatedLoan: 7_000_000, heldCost: 15_000_000, heldCostAlreadyIncluded: 15_000_000 };
 const result = protections({ year: 2025, assets: balances, expenses: { 2025: 4_000_000, 2024: 0, 2023: 0 } });
 assert.equal(result.assetProtection, 9_000_000);
 assert.equal(result.largestProtection, 9_000_000);
 assert.equal(protections({ assets: { ...balances, assetCost: 19_540_000, heldCostAlreadyIncluded: 0 } }).assetProtection, 9_000_000);
 assert.equal(protections({ assets: { ...balances, assetCost: 24_540_000, heldCostAlreadyIncluded: 5_000_000 } }).assetProtection, 9_000_000);
 assert.throws(() => protections({ assets: { ...balances, heldCostAlreadyIncluded: 16_000_000 } }), /overlap cannot exceed/);
 assert.throws(() => protections({ assets: { ...balances, assetCost: 24_540_000 } }), /overlap cannot exceed/);
 assert.equal(protections({ assets: null }).assetProtection, null);
 assert.equal(protections({ assets: { assetCost: 10, specialCost: 0, contributedEquity: 20, relatedLoan: 1, heldCost: 0 } }).assetProtection, -11);
 assert.throws(() => protections({ assets: { ...balances, specialCost: 35_000_000 } }), /cannot exceed/);
});
test('Ordinary constructed 2026 case uses the largest protection once and the current dividend deduction',()=>{const r=calc();assert.equal(r.protection,750000);assert.equal(r.excess,1250000);assert.equal(r.afterDividends,1150000);assert.equal(r.beforeExceptions,23000);assert.equal(r.surcharge,23000);assert.equal(r.exceptionMet,false);assert.equal(r.finalCompanyTax,null);assert.equal(r.shareholderTax,null);assert.equal(r.eligibilityDetermined,false);});
test('Official 2025 example 4 seven-year base matches the independently published 1.5m excess and 30k pre-exception component',()=>{const r=base({accumulated:23000000,exempt:12500000,method:'seven-year',expenseProtection:4000000,assetProtection:9000000});assert.equal(r.taxableAccumulated,10500000);assert.equal(r.protection,9000000);assert.equal(r.excess,1500000);assert.equal(r.excess*.02,30000);});
test('Official 2025 example 4 lifetime base excludes the 9m asset amount and matches 17.04m / 340800',()=>{const r=base({accumulated:23000000,exempt:1960000,method:'lifetime-net',expenseProtection:4000000,assetProtection:9000000});assert.equal(r.assetAllowed,false);assert.equal(r.assetProtection,null);assert.equal(r.taxableAccumulated,21040000);assert.equal(r.protection,4000000);assert.equal(r.excess,17040000);assert.equal(r.excess*.02,340800);});
test('Inactive asset protection never participates or invalidates the lifetime method',()=>{for(const assetProtection of [NaN,-1e9,1e9,'bad']){const r=base({method:'lifetime-net',assetProtection});assert.equal(r.protection,750000);assert.equal(r.assetProtection,null);}});
test('Loss comparison is strictly greater than 10%; equality is flagged for source review',()=>{assert.equal(calc({currentNetLoss:199999}).tests.loss,false);const equal=calc({currentNetLoss:200000});assert.equal(equal.tests.loss,false);assert.equal(equal.boundaryReview.loss,true);assert.equal(equal.surcharge,23000);const above=calc({currentNetLoss:200000.01});assert.equal(above.tests.loss,true);assert.equal(above.surcharge,0);});
test('Half-excess test uses separately supplied prior excess and a strict comparison',()=>{const r=calc({dividends:100000,qualifyingDividends:100000,previousExcess:200000});assert.equal(r.excess,1250000);assert.equal(r.halfExcessThreshold,100000);assert.equal(r.tests.halfExcess,false);assert.equal(r.boundaryReview.halfExcess,true);assert.equal(r.surcharge,23000);assert.equal(calc({dividends:100000.01,qualifyingDividends:100000.01,previousExcess:200000}).tests.halfExcess,true);});
test('Six-percent comparison is inclusive, and the 2025 special five percent is not reused',()=>{assert.equal(calc().tests.sixPercent,false);const r=calc({dividends:120000,qualifyingDividends:120000});assert.equal(r.sixPercentThreshold,120000);assert.equal(r.tests.sixPercent,true);assert.equal(r.beforeExceptions,22600);assert.equal(r.surcharge,0);assert.equal(calc({dividends:119999.99,qualifyingDividends:119999.99}).tests.sixPercent,false);});
test('Total dividends and qualifying-tax-paid dividends have separate roles and a subset constraint',()=>{const r=calc({dividends:500000,qualifyingDividends:0});assert.equal(r.afterDividends,750000);assert.equal(r.surcharge,15000);assert.equal(r.tests.halfExcess,false);assert.equal(r.tests.sixPercent,false);assert.throws(()=>calc({dividends:100000,qualifyingDividends:100001}));});
test('Excess and post-dividend bases stop at zero, without a refund or negative tax',()=>{assert.equal(base({accumulated:100000}).excess,0);const r=calc({dividends:2000000,qualifyingDividends:0});assert.equal(r.afterDividends,0);assert.equal(r.surcharge,0);assert.equal(r.refund,null);});
test('Allocated cash protection is not assumed and ties are not added',()=>{assert.equal(base({cashProtection:0,expenseProtection:0,assetProtection:0}).excess,2000000);const r=base({cashProtection:500000,expenseProtection:500000,assetProtection:500000});assert.equal(r.protection,500000);assert.equal(r.excess,1500000);assert.throws(()=>base({cashProtection:750001}));});
test('Negative verified asset component is supported without reducing the greatest other protection',()=>{const r=base({assetProtection:-400000});assert.equal(r.assetProtection,-400000);assert.equal(r.protection,750000);});
test('Method and exempt-profit constraints prevent impossible combinations',()=>{assert.throws(()=>base({method:'guess'}));assert.throws(()=>base({exempt:1}));assert.throws(()=>base({method:'seven-year',exempt:2000001}));assert.equal(base({method:'seven-year',exempt:2000000}).excess,0);});
test('Ordinary-route and source confirmations reject truthy substitutes and unsupported years',()=>{for(const key of ['recordsVerified','ordinaryRouteVerified'])for(const value of [false,'true',1,null])assert.throws(()=>calc({[key]:value}));for(const year of [2025,2027,'2026'])assert.throws(()=>calc({year}));});
test('Negative/nonfinite/malformed/over-limit financial amounts fail explicitly',()=>{for(const key of ['accumulated','exempt','cashProtection','expenseProtection','dividends','qualifyingDividends','currentNetLoss','previousExcess'])for(const value of [-1,NaN,Infinity,'100',null,1e9+1])assert.throws(()=>calc({[key]:value}));for(const value of [NaN,Infinity,'100',null,-1e9-1,1e9+1])assert.throws(()=>calc({assetProtection:value}));});
test('Fractions stay unrounded and the calculation does not mutate its input',()=>{const p={year:2026,recordsVerified:true,ordinaryRouteVerified:true,accumulated:2000000.123456,cashProtection:250000.12345,expenseProtection:400000.23456,assetProtection:600000.34567,dividends:100000.45678,qualifyingDividends:0,previousExcess:1000000.56789},before={...p},r=companySurcharge(p);assert.deepEqual(p,before);assert.equal(r.protection,600000.34567);assert.equal(r.surcharge,Math.max(p.accumulated-p.assetProtection-p.dividends,0)*.02);});
test('All sixteen company guides are sourced, searchable and retain pending comprehensive reviews',async()=>{const plan=await json('research/ordinance/coverage-plan.json'),pages=await json('research/ordinance/official-pages.json');assert.equal(Object.keys(COMPANY_EXPLANATIONS).length,16);for(const [n,g] of Object.entries(COMPANY_EXPLANATIONS)){const e=plan.entries.find(e=>e.number===n);assert.ok(e,n);assert.equal(e.orientation,'scoped-section-explanation');assert.equal(e.comprehensiveLegalReview,'pending');assert.equal(e.comprehensiveEffectiveDateReview,'pending');assert.equal(e.comprehensiveRegulationsReview,'pending');assert.ok(pages[g.pdfPage-1].includes(n.match(/^\d+/)[0]));}assert.equal(SECTION_GUIDES['81ב'].status,'partial');assert.equal(SECTION_GUIDES['62א'].status,'partial');assert.equal(SECTION_GUIDES['64א1'].status,'guidance');assert.match(COMPANY_EXPLANATIONS['64א1'].summary,/separate regulatory commencement conditions/);assert.ok(READING_PATHS.find(p=>p.id==='company-owner').sections.includes('81ו'));});
test('Official source byte provenance is checked independently of how much was read',async()=>{const s=await json('research/company-shareholder/sources.json');for(const d of s.documents){const b=await readFile(new URL('../research/company-shareholder/'+d.file,import.meta.url));assert.equal(b.length,d.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),d.sha256);assert.equal(d.hosting,'official');assert.ok(d.readPages.length<=d.pages);}assert.equal(s.documents.find(d=>d.file==='circular07-2025-updated2026.pdf').date,'2026-02-08');assert.deepEqual(s.documents.find(d=>d.file==='circular02-2026.pdf').readPages,[1]);});
test('Captured example and boundary conflict text support the independent fixtures and transparent limits',async()=>{const p=await json('research/company-shareholder/circular07-2025-updated2026-pages.json'),hub=await json('research/company-shareholder/hub-evidence.json');assert.match(p[22],/1,500,000/);assert.match(p[22],/17,040,000/);assert.match(p[22],/340/);assert.match(p[9],/לפחות/);assert.ok(hub.links.some(l=>l.text.includes('1/2025')&&l.url.includes('200126')));assert.ok(hub.links.some(l=>l.text.includes('2/2025')&&l.url.includes('250126')));});
test('Company finder keeps company return, addition, owner attribution, dividend report and simulator distinct',async()=>{assert.deepEqual(filterForms(FORMS,{goal:'company'}).map(f=>f.id),['1214','1281','1362','1214ב','62ASIM','1301']);assert.deepEqual(filterForms(FORMS,{goal:'company',query:'1362'}).map(f=>f.id),['1362']);const h=load(await read('dist/index.html'));assert.equal(h('#formGoal option[value="company"]').length,1);assert.equal(h('#procedureTax option[value="company"]').length,0);});
test('Workspace keeps source-year examples, exact-boundary warnings, original numeric CSV precision and full-tax limits',async()=>{const ui=await read('dist/company-workspace.mjs'),app=await read('dist/app.mjs');assert.match(ui,/published 2025 example/);assert.match(ui,/strict statutory tests/);assert.match(ui,/String\(v\)/);assert.doesNotMatch(ui,/toFixed/);assert.match(ui,/not total company tax/);assert.match(ui,/2025 special 5% route is not reused/);assert.match(app,/bindCompanyWorkspace\(\)/);assert.match(app,/setCompanyTopic\(topic, worksheet\)/);});
