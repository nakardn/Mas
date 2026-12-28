import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ordinaryRentalBands,rentalComparison,foreignRentalComparison,residentialRentalDepreciation,workRelocationRent,developmentAreaLodging} from '../dist/rental-comparison.mjs';
const repeat=n=>Array(12).fill(n),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} differs from ${b}`);
const property=(key=1,monthly=6000)=>({key:'rental-'+key,months:repeat(monthly),expenses:0,exemptionExpenses:0,mixedExpenses:0});
const args=(overrides={})=>({year:2026,earned:200000,age60:false,properties:[property()],otherHousehold:repeat(0),exemptionKey:'rental-1',otherRoute:'ten',tenantRelief:false,qualifyingPaid:0,credits:{baseline:6534,ordinary:6534,ten:6534,mixed:6534},scopeVerified:true,attributionVerified:true,expensesVerified:true,creditsVerified:true,exemptionVerified:true,...overrides});
const find=(r,id)=>r.scenarios.find(s=>s.id===id);
test('Development-area rent and nightly lodging use distinct caps and honor an exact qualifying break',()=>{
 const rent={year:2026,kind:'rent',startDate:'2020-01-01',expenseDate:'2026-04-03',paid:2550,confirmed:true,breakStart:'2024-04-01',resumed:'2025-04-01'};
 assert.deepEqual(developmentAreaLodging(rent),{year:2026,kind:'rent',periodStart:'2025-04-01',threeYearReference:'2028-04-01',cap:1990,deduction:1990,aboveCap:560});
 assert.throws(()=>developmentAreaLodging({...rent,resumed:'2025-03-31'}),/at least one year/);
 assert.throws(()=>developmentAreaLodging({...rent,breakStart:'',resumed:''}),/outside/);
 assert.equal(developmentAreaLodging({...rent,kind:'night',nightlyLimit:500}).deduction,500);
 assert.equal(developmentAreaLodging({...rent,year:2023,expenseDate:'2023-03-03',breakStart:'',resumed:'',startDate:'2022-01-01'}).cap,1930);
});
test('Work relocation applies the five-year reference and caps the deduction at matched rent',()=>{
 const records={year:2026,moveDate:'2021-06-15',paid:43000,received:36000,confirmed:true};
 const result=workRelocationRent(records);
 assert.equal(result.fiveYearReference,'2026-06-15');
 assert.equal(result.deduction,36000);
 assert.equal(result.matchedRentAfterDeduction,0);
 assert.equal(result.unusedRentPaid,7000);
 assert.equal(workRelocationRent({...records,paid:24000}).matchedRentAfterDeduction,12000);
 assert.throws(()=>workRelocationRent({...records,moveDate:'2020-12-31'}),/outside the five-year reference/);
 assert.throws(()=>workRelocationRent({...records,confirmed:false}),/Confirm/);
 assert.equal(workRelocationRent({...records,moveDate:'2020-02-29',year:2025}).fiveYearReference,'2025-02-28');
});
test('Applied residential depreciation is counted once for the ordinary plan only',()=>{
 const source={year:2026,value:500000,valuationIndex:100,openingIndex:120,closingIndex:126,months:6,confirmed:true};
 const first={...property(1),expenses:1000};
 const before=rentalComparison(args({properties:[first,property(2)],otherRoute:'ordinary',exemptionKey:'rental-2'}));
 const request=args({properties:[{...first,ordinaryDepreciation:source},property(2)],otherRoute:'ordinary',exemptionKey:'rental-2'});
 const after=rentalComparison(request);
 near(after.properties[0].expenses,7150);
 near(after.properties[0].ordinaryDepreciation,6150);
 near(after.properties[1].ordinaryDepreciation,0);
 near(find(before,'ordinary').ordinaryBase-find(after,'ordinary').ordinaryBase,6150);
 assert.deepEqual(find(after,'ten'),find(before,'ten'));
 assert.deepEqual(find(after,'mixed'),find(before,'mixed'));
 assert.throws(()=>rentalComparison({...request,year:2025}),/selected tax year/);
 assert.throws(()=>rentalComparison({...request,properties:[{...first,months:repeat(1),ordinaryDepreciation:source},property(2)]}),/rental-loss/);
});
test('Residential rental depreciation indexes the valuation and prorates only complete months',()=>{
 const fields={year:2025,value:500000,valuationIndex:100,openingIndex:120,closingIndex:126,months:6,confirmed:true};
 const result=residentialRentalDepreciation(fields);
 near(result.adjustedValue,615000);
 near(result.fullYear,12300);
 near(result.allowance,6150);
 near(residentialRentalDepreciation({...fields,months:0}).allowance,0);
 for(const invalid of [{confirmed:false},{months:6.5},{valuationIndex:0},{closingIndex:119},{year:2027}]){
  assert.throws(()=>residentialRentalDepreciation({...fields,...invalid}),RangeError);
 }
});
test('Both 2023 comparisons use the confirmed ordinary bands and the single additional-tax layer',()=>{
 const zeroCredits={baseline:0,ordinary:0,ten:0,mixed:0};
 const domestic=rentalComparison(args({year:2023,earned:250000,credits:zeroCredits}));
 near(find(domestic,'ordinary').ordinary.rentalTax,24779.2);
 near(find(domestic,'mixed').exemption.exempt,59304);
 near(find(domestic,'mixed').ordinary.rentalTax,4022.8);
 const foreignInput={year:2023,gross:240000,depreciation:20000,expenses:40000,earned:0,age60:false,
  foreignTax:10000,ordinaryCredits:0,flatCredits:0,scopeVerified:true,comparisonVerified:true};
 const foreign=foreignRentalComparison(foreignInput);
 near(foreign.fixed.total,33000);
 near(foreign.ordinary.total,45800);
 const highForeign=foreignRentalComparison({...foreignInput,gross:740000,foreignTax:0});
 near(highForeign.fixed.additional.generalTax,651.6);
 near(highForeign.fixed.additional.capitalTax,0);
 const highDomestic=rentalComparison(args({year:2023,earned:0,credits:zeroCredits,properties:[property(1,60000)]}));
 near(find(highDomestic,'ten').additional.generalTax,651.6);
 near(find(highDomestic,'ten').additional.capitalTax,0);
 const younger=ordinaryRentalBands({year:2023,earned:0,passive:81480,age60:false});
 const older=ordinaryRentalBands({year:2023,earned:0,passive:81480,age60:true});
 near(younger.rentalTax,25258.8);
 near(older.rentalTax,8148);
});
test('Foreign rent compares the same receipts with two expense bases and a source-basket credit',()=>{
 const input={year:2026,gross:100000,depreciation:20000,expenses:30000,earned:84120,age60:false,
  foreignTax:10000,ordinaryCredits:6534,flatCredits:6534,scopeVerified:true,comparisonVerified:true};
 for(const year of [2024,2025,2026]){
  const r=foreignRentalComparison({...input,year});
  const ordinaryBeforeForeign=8412+15500-6534;
  const cap=ordinaryBeforeForeign*50000/134120;
  near(r.ordinary.base,50000);
  near(r.ordinary.foreignCreditCap,cap);
  near(r.ordinary.foreignCredit,cap);
  near(r.ordinary.uncreditedForeignTax,10000-cap);
  near(r.ordinary.total,ordinaryBeforeForeign-cap);
  near(r.fixed.routeTax,12000);
  near(r.fixed.foreignCredit,0);
  near(r.fixed.total,8412-6534+12000);
  near(r.difference,r.ordinary.total-r.fixed.total);
 }
 const older=foreignRentalComparison({...input,age60:true,foreignTax:500});
 near(older.ordinary.foreignCredit,500);
 assert.ok(older.ordinary.bands.rentalTax<15500);
});

test('Foreign rent keeps additional tax visible while unresolved credit coordination prevents a ranking',()=>{
 const input={year:2026,gross:800000,depreciation:60000,expenses:0,earned:216000,age60:false,
  foreignTax:10000,ordinaryCredits:0,flatCredits:0,scopeVerified:true,comparisonVerified:true};
 const r=foreignRentalComparison(input);
 near(r.ordinary.additional.generalTax,7033.2);
 near(r.fixed.additional.capitalTax,368.8);
 assert.equal(r.ordinary.total,null);
 assert.equal(r.difference,null);
 assert.ok(foreignRentalComparison({...input,foreignTax:0}).ordinary.total>0);
 assert.equal(foreignRentalComparison({...input,flatCredits:100000}).fixed.total,null);
 for(const invalid of [{year:2022},{comparisonVerified:false},{age60:'yes'},{scopeVerified:false},{expenses:740001},{foreignTax:-1}]){
  assert.throws(()=>foreignRentalComparison({...input,...invalid}),RangeError);
 }
});
test('Independent ordinary rate fixtures distinguish source tables from constructed mixed-income cases',async()=>{const f=JSON.parse(await readFile(new URL('../research/rental-ordinary/fixtures.json',import.meta.url)));for(const v of f.constructedOrdinary){const r=ordinaryRentalBands({year:v.year,earned:v.earned,passive:v.passive,age60:v.age60DuringYear});near(r.rentalTax,v.passiveTax);if(v.earnedTax!==undefined)near(r.earnedTax,v.earnedTax);if(v.taxBeforeCredits!==undefined)near(r.beforeCredits,v.taxBeforeCredits);}for(const v of f.publishedTableChecks){near(ordinaryRentalBands({year:v.year,earned:0,passive:v.income,age60:true}).beforeCredits,v.initial10TaxExact??v.initial10Tax);near(ordinaryRentalBands({year:v.year,earned:0,passive:v.income,age60:false}).beforeCredits,v.initial31TaxExact??v.initial31Tax);}});
test('Passive rent occupies the remaining combined ladder, not a second salary-free ladder',()=>{const r=ordinaryRentalBands({year:2026,earned:280000,passive:60000,age60:false});near(r.rentalTax,21200*.31+38800*.35);near(r.bands.reduce((n,b)=>n+b.rentalBase,0),60000);});
test('Age60 uses the annual lower scale but retains earned-first ordering',()=>{const young=ordinaryRentalBands({year:2025,earned:100000,passive:100000,age60:false}),older=ordinaryRentalBands({year:2025,earned:100000,passive:100000,age60:true});near(young.earnedTax,older.earnedTax);near(young.rentalTax,31000);near(older.rentalTax,19438.8);});
test('2024 and 2025 keep the earlier ordinary bands',()=>{for(const year of [2024,2025])near(ordinaryRentalBands({year,earned:280000,passive:60000,age60:false}).rentalTax,21000);near(ordinaryRentalBands({year:2026,earned:280000,passive:60000,age60:false}).rentalTax,20152);});
test('Published mixed-property example3 is compared using its explicit equal monthly receipts',()=>{const r=rentalComparison(args({year:2025,earned:0,properties:[property(1,4000),property(2,3000)],exemptionKey:'rental-2'})),m=find(r,'mixed');near(m.exemption.household,84000);near(m.exemption.exempt,36000);near(m.ordinaryBase,0);near(m.specialBase,48000);near(m.specialTax,4800);near(m.total,4800);});
test('Example4 published annual arithmetic is not represented as a published monthly pattern',async()=>{const f=JSON.parse(await readFile(new URL('../research/rental-exemption-review/fixtures.json',import.meta.url))),v=f.published.find(v=>v.id==='guide-2025-mixed-4');const r=rentalComparison(args({year:2025,earned:0,properties:[property(1,71000/12),property(2,47000/12)],exemptionKey:'rental-2'})),m=find(r,'mixed');near(m.exemption.exempt,v.selectedExempt);near(m.ordinaryBase,v.selectedOrdinaryRemainder);near(m.specialTax,v.derivedTenPercentTax);near(find(r,'ten').specialTax,v.derivedAllTenPercentTax);assert.match(v.notes,/added scenario assumption/);});
test('Monthly ceiling cannot be reconstructed from a yearly average',()=>{const p=property();p.months=[...repeat(6000).slice(0,6),...repeat(0).slice(0,6)];const r=rentalComparison(args({properties:[p]}));near(find(r,'mixed').exemption.exempt,31848);near(find(r,'mixed').ordinaryBase,4152);});
test('Other-family rent reduces the shared ceiling without being taxed as this taxpayer income',()=>{const r=rentalComparison(args({earned:0,properties:[property(1,3000)],otherHousehold:repeat(4000)}));near(r.gross,36000);near(find(r,'mixed').exemption.exempt,36000);near(find(r,'ten').specialBase,36000);near(find(r,'mixed').specialBase,0);const high=rentalComparison(args({earned:0,properties:[property(1,3000)],otherHousehold:repeat(10000)}));near(find(high,'mixed').exemption.exempt,0);near(find(high,'mixed').ordinaryBase,36000);});
test('Ordinary, exemption and mixed-property expense bases are independent',()=>{const p1={...property(1,4000),expenses:15000,mixedExpenses:8000},p2={...property(2,6000),expenses:35000,exemptionExpenses:25000};const r=rentalComparison(args({properties:[p1,p2],exemptionKey:'rental-2',otherRoute:'ordinary'}));near(find(r,'ordinary').ordinaryBase,70000);near(find(r,'mixed').ordinaryBase,40000+(72000-15696)*(1-25000/72000));near(find(r,'ten').specialBase,120000);near(find(r,'mixed').specialBase,0);});
test('The proportional expense pool can differ from the all-ordinary route eligible costs',()=>{const r=rentalComparison(args({properties:[{...property(),expenses:10000,exemptionExpenses:25000}]}));near(find(r,'mixed').exemption.allowedExpenses,25000*8304/72000);near(find(r,'ordinary').ordinaryBase,62000);});
test('Separate route-specific ordinary credit caps never reduce the10% charge',()=>{const r=rentalComparison(args({earned:0,age60:true,properties:[property(1,5000)],credits:{baseline:6534,ordinary:6534,ten:6534,mixed:6534}}));near(find(r,'ordinary').total,0);near(find(r,'ten').total,6000);near(find(r,'ten').unusedCredits,6534);near(find(r,'mixed').total,0);near(find(r,'ordinary').increment,0);});
test('Different verified credit entitlements remain explicit in each alternative',()=>{const r=rentalComparison(args({credits:{baseline:1000,ordinary:2000,ten:3000,mixed:4000}}));for(const [k,v]of Object.entries({ordinary:2000,ten:3000,mixed:4000}))near(find(r,k).usedCredits,v);near(r.baseline.usedCredits,1000);near(find(r,'ten').total-r.baseline.total,5200);});
test('Both additional-tax layers use the route’s taxable rental base, age60 does not erase capital status',async()=>{const f=JSON.parse(await readFile(new URL('../research/rental-ordinary/fixtures.json',import.meta.url)));const r=rentalComparison(args({earned:100000,age60:true,properties:[{...property(1,800000/12),expenses:100000}],credits:{baseline:0,ordinary:0,ten:0,mixed:0}}));for(const [id,i]of [['ten',0],['ordinary',1]]){const s=find(r,id),v=f.constructedAdditionalTaxBeforeRelief[i];near(s.additional.totalTaxable,v.totalBase);near(s.additional.capitalTaxable,v.capitalBase);near(s.additional.generalTax,v.general);near(s.additional.capitalTax,v.capital);near(s.additional.total,v.sum);}near(find(r,'ten').specialTax,80000);});
test('122f deduction is confined to the all10% plan and reduces its verified income base once',()=>{const r=rentalComparison(args({earned:100000,properties:[property(1,800000/12)],tenantRelief:true,tenantVerified:true,qualifyingPaid:100000,credits:{baseline:0,ordinary:0,ten:0,mixed:0}})),s=find(r,'ten');near(s.tenantDeduction,90000);near(s.specialBase,710000);near(s.specialTax,71000);near(s.additional.generalTax,2653.2);near(s.additional.capitalTax,0);near(find(r,'ordinary').ordinaryBase,800000);});
test('Unused general credits plus additional tax withhold total rather than certify coordination',()=>{const r=rentalComparison(args({earned:0,properties:[property(1,800000/12)]}));assert.equal(find(r,'ten').reviewPending,true);assert.equal(find(r,'ten').total,null);assert.equal(find(r,'ten').increment,null);assert.equal(find(r,'ordinary').reviewPending,false);});
test('A review-needed no-rent baseline withholds every incremental comparison',()=>{const r=rentalComparison(args({earned:800000,credits:{baseline:1000000,ordinary:0,ten:0,mixed:0}}));assert.equal(r.baseline.total,null);for(const s of r.scenarios)assert.equal(s.increment,null);});
test('Negative recognized losses and costs exceeding receipts are not invented',()=>{for(const key of ['expenses','exemptionExpenses','mixedExpenses'])assert.throws(()=>rentalComparison(args({properties:[{...property(),[key]:72001}]})),/loss/);});
test('No special deduction without exact sole-dwelling route confirmations',()=>{for(const change of [{tenantRelief:true},{tenantRelief:true,tenantVerified:true,properties:[property(1),property(2)]},{qualifyingPaid:1}])assert.throws(()=>rentalComparison(args(change)),RangeError);});
test('Every classification and source confirmation is required',()=>{for(const k of ['scopeVerified','attributionVerified','expensesVerified','creditsVerified','exemptionVerified'])assert.throws(()=>rentalComparison(args({[k]:false})),RangeError);});
test('Years, age, invalid keys, ambiguous routes and missing months reject stale-looking output',()=>{for(const change of [{year:2022},{year:'2026'},{age60:'60'},{properties:[]},{properties:[property(),property()]},{properties:[{...property(),months:repeat(1).slice(1)}]},{properties:[{...property(),key:'unknown'}]},{otherHousehold:[]},{exemptionKey:'rental-3'},{otherRoute:'cheapest'},{credits:{}},{earned:NaN},{earned:'100'}])assert.throws(()=>rentalComparison(args(change)),RangeError);});
test('Output keeps independent inputs and no false election, final assessment or optimization claim',()=>{const p=args(),r=rentalComparison(p);r.properties[0].months[0]=1;r.sourceInputs.properties[0].months[1]=2;assert.equal(p.properties[0].months[0],6000);assert.equal(p.properties[0].months[1],6000);assert.equal(r.completeAssessment,false);assert.equal(r.exhaustiveOptimization,false);});
test('Current official originals and rendered proofs match recorded sizes and hashes',async()=>{const root=new URL('../',import.meta.url),ordinary=JSON.parse(await readFile(new URL('research/rental-ordinary/sources.json',root))),exemption=JSON.parse(await readFile(new URL('research/rental-exemption-review/sources.json',root)));for(const v of [...ordinary.sources,...ordinary.renderedProofs]){const b=await readFile(new URL(v.path,root));assert.equal(b.length,v.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),v.sha256);}for(const v of [...exemption.documents,...exemption.renderedProofs]){const b=await readFile(new URL('research/rental-exemption-review/'+v.file,root));assert.equal(b.length,v.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),v.sha256);}});
