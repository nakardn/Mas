import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {domesticRental,foreignRental,rentalExemptionCeiling,rentalExemptionMonth,rentalExemptionYear,rentalOverlap,rentalPaymentReference,rentalSaleDepreciation} from '../dist/rentals.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} ≈ ${b}`),months=(total,selected=total)=>Array.from({length:12},()=>({household:total,selected}));
test('Sole-home rental overlap clips actual dates to the selected year and includes a shared last day',()=>{
 const periods={letFrom:'2024-11-15',letTo:'2025-03-01',paidFrom:'2024-12-28',paidTo:'2025-04-15'};
 assert.deepEqual(rentalOverlap({year:2025,...periods}),{from:'2025-01-01',to:'2025-03-01'});
 assert.deepEqual(rentalOverlap({year:2024,...periods}),{from:'2024-12-28',to:'2024-12-31'});
 assert.deepEqual(rentalOverlap({year:2025,...periods,paidFrom:'2025-03-01'}),{from:'2025-03-01',to:'2025-03-01'});
 assert.equal(rentalOverlap({year:2025,...periods,paidFrom:'2025-03-02'}),null);
 assert.equal(rentalOverlap({year:2026,...periods}),null);
 assert.throws(()=>rentalOverlap({year:2025,...periods,letTo:'2025-02-29'}),/valid dates/);
 assert.throws(()=>rentalOverlap({year:2025,...periods,letTo:'2024-11-14'}),/last day/);
});
test('Section 122(c) adds verified depreciation to sale value once and preserves a signed nominal difference',()=>{
 const facts={saleValue:1800000.01,remainingAcquisitionValue:1500000.03,maximumDepreciation:30000.07,verified:true};
 assert.deepEqual(rentalSaleDepreciation(facts),{saleValue:1800000.01,remainingAcquisitionValue:1500000.03,
  maximumDepreciation:30000.07,adjustedSaleValue:1830000.08,nominalBefore:299999.98,nominalAfter:330000.05});
 const signChange=rentalSaleDepreciation({...facts,saleValue:100,remainingAcquisitionValue:110,maximumDepreciation:15});
 assert.deepEqual([signChange.nominalBefore,signChange.nominalAfter],[-10,5]);
 assert.equal(rentalSaleDepreciation({...facts,maximumDepreciation:0}).adjustedSaleValue,facts.saleValue);
 assert.throws(()=>rentalSaleDepreciation({...facts,maximumDepreciation:.001}),/agorot/);
 assert.throws(()=>rentalSaleDepreciation({...facts,verified:false}),/Confirm/);
});
test('Section 122(c) reconciles exactly one verified amount for each selected tax year',()=>{
 const annualAmounts=[{year:2022,amount:3000.03},{year:2025,amount:10200.01}];
 const facts={saleValue:1800000,remainingAcquisitionValue:1500000,annualAmounts,verified:true};
 const result=rentalSaleDepreciation(facts);
 assert.equal(result.maximumDepreciation,13200.04);
 assert.equal(result.nominalAfter,313200.04);
 assert.deepEqual(result.years,annualAmounts);
 assert.throws(()=>rentalSaleDepreciation({...facts,annualAmounts:[annualAmounts[0],annualAmounts[0]]}),/one row per tax year/);
 assert.throws(()=>rentalSaleDepreciation({...facts,annualAmounts:[{year:2025,amount:.001}]}),/agorot/);
});
// Independently transcribed bases: Tax Authority instruction 5/2024, p.14.
for(const [number,gross,qualifyingPaid,deduction,base] of [[1,150000,110000,90000,60000],[2,150000,80000,80000,70000],[3,70000,80000,70000,0]])test(`Published section 122(f) example ${number}: cap and nonnegative base`,()=>{const r=domesticRental({year:2026,gross,qualifyingPaid,tenantRelief:true,tenantConditionsVerified:true,scopeVerified:true});assert.equal(r.deduction,deduction);assert.equal(r.base,base);assert.equal(r.routeTax,base/10);assert.equal(r.completeTax,false);});
test('The plain domestic route uses the full rent and no hidden ordinary-expense allowance',()=>{const r=domesticRental({year:2025,gross:72000,scopeVerified:true});assert.equal(r.deduction,0);assert.equal(r.base,72000);assert.equal(r.routeTax,7200);});
test('Tenant payment, gross-rent and annual caps are independent and create no negative base',()=>{for(const gross of [0,1,89999,90000,90001,150000])for(const qualifyingPaid of [0,1,89999,90000,90001,180000]){const r=domesticRental({gross,qualifyingPaid,tenantRelief:true,tenantConditionsVerified:true,scopeVerified:true});assert.ok(r.deduction<=gross&&r.deduction<=qualifyingPaid&&r.deduction<=90000);assert.equal(r.base+r.deduction,gross);assert.equal(r.unrelievedPayment+r.deduction,qualifyingPaid);assert.ok(r.routeTax>=0);}});
test('Domestic route and tenant-specific conditions cannot be silently bypassed',()=>{assert.throws(()=>domesticRental({gross:72000}),RangeError);assert.throws(()=>domesticRental({gross:72000,scopeVerified:true,qualifyingPaid:1}),RangeError);assert.throws(()=>domesticRental({gross:72000,scopeVerified:true,tenantRelief:true,qualifyingPaid:1}),RangeError);assert.throws(()=>domesticRental({gross:72000,scopeVerified:true,tenantRelief:'yes'}),RangeError);});
// Published 2025 annual guide, PDF p.52, examples 1–3.
test('Official exemption example 1: 6000 each month gives 63696 exempt and 8304 ordinary remainder',()=>{const r=rentalExemptionYear({year:2025,months:months(6000),scopeVerified:true});assert.equal(r.exempt,63696);assert.equal(r.taxableBeforeExpenses,8304);assert.equal(r.ordinaryBase,8304);assert.equal(r.completeTax,false);});
test('Official expense example 2 preserves precision while matching the publication’s whole-shekel results',()=>{const r=rentalExemptionYear({year:2025,months:months(6000),apportionableExpenses:25000,scopeVerified:true});assert.equal(Math.round(r.allowedExpenses),2883);assert.equal(Math.round(r.ordinaryBase),5421);close(r.allowedExpenses,2883.333333333333);close(r.ordinaryBase,5420.666666666667);});
test('Official two-dwelling example 3 includes the 10%-route dwelling in the household ceiling',()=>{const r=rentalExemptionYear({year:2025,months:months(7000,3000),scopeVerified:true});assert.equal(r.household,84000);assert.equal(r.selected,36000);assert.equal(r.exempt,36000);assert.equal(r.ordinaryBase,0);assert.equal(r.months[0].adjustedCeiling,4308);});
test('Ceiling reduction is continuous at 5654 and reaches zero at twice the ceiling',()=>{for(const [gross,exempt,taxable] of [[0,0,0],[5653,5653,0],[5654,5654,0],[5655,5653,2],[11307,1,11306],[11308,0,11308],[11309,0,11309]]){const r=rentalExemptionMonth({household:gross,selected:gross});assert.equal(r.exempt,exempt);assert.equal(r.taxableBeforeExpenses,taxable);assert.equal(r.exempt+r.taxableBeforeExpenses,gross);}});
test('An annual average cannot erase six above-ceiling months',()=>{const mixed=[...months(6000).slice(0,6),...months(0).slice(0,6)],r=rentalExemptionYear({months:mixed,scopeVerified:true});assert.equal(r.selected,36000);assert.equal(r.exempt,31848);assert.equal(r.ordinaryBase,4152);const averaged=rentalExemptionYear({months:months(3000),scopeVerified:true});assert.equal(averaged.exempt,36000);});
test('Selected-property income is bounded by household income and the shared monthly ceiling',()=>{for(const household of [0,5000,5654,6000,9000,12000])for(const selected of [0,household/2,household]){const r=rentalExemptionMonth({household,selected});assert.ok(r.exempt<=selected&&r.exempt<=r.adjustedCeiling);assert.equal(r.exempt+r.taxableBeforeExpenses,selected);}assert.throws(()=>rentalExemptionMonth({household:5000,selected:6000}),RangeError);});
test('Expense allocation never deducts costs belonging to the exempt share',()=>{const all=rentalExemptionYear({months:months(5000),apportionableExpenses:20000,scopeVerified:true});assert.equal(all.allowedExpenses,0);const none=rentalExemptionYear({months:months(12000),apportionableExpenses:20000,scopeVerified:true});assert.equal(none.allowedExpenses,20000);assert.equal(none.ordinaryBase,124000);assert.throws(()=>rentalExemptionYear({months:months(0),apportionableExpenses:1,scopeVerified:true}),RangeError);});
test('All twelve months, verified scope and non-loss-producing inputs are required',()=>{for(const args of [{months:months(6000).slice(0,11)},{months:{}},{scopeVerified:false},{apportionableExpenses:72001}])assert.throws(()=>rentalExemptionYear({months:months(6000),scopeVerified:true,...args}),RangeError);});
test('The foreign route allows verified depreciation but no foreign credit',()=>{const r=foreignRental({year:2026,gross:100000,depreciation:20000,scopeVerified:true});assert.equal(r.base,80000);assert.equal(r.routeTax,12000);assert.equal(r.foreignCredit,0);assert.equal(r.completeTax,false);assert.equal(foreignRental({gross:1000,depreciation:1000,scopeVerified:true}).routeTax,0);});
test('Foreign depreciation-over-income and unverified facts are explicitly outside the model',()=>{assert.throws(()=>foreignRental({gross:1000,depreciation:1001,scopeVerified:true}),RangeError);assert.throws(()=>foreignRental({gross:1000,depreciation:0}),RangeError);});
test('Unsupported years, invalid amounts and numeric strings do not create plausible results',()=>{for(const year of [2022,2027,'2026']){assert.throws(()=>domesticRental({year,gross:100,scopeVerified:true}),RangeError);assert.throws(()=>foreignRental({year,gross:100,scopeVerified:true}),RangeError);assert.throws(()=>rentalExemptionYear({year,months:months(100),scopeVerified:true}),RangeError);}for(const gross of [-1,NaN,Infinity,'100',1e9+1]){assert.throws(()=>domesticRental({gross,scopeVerified:true}),RangeError);assert.throws(()=>foreignRental({gross,scopeVerified:true}),RangeError);assert.throws(()=>rentalExemptionMonth({household:gross,selected:0}),RangeError);}});
test('The 2023 rental components use their own official ceiling and the first-year sole-dwelling rule',async()=>{
 assert.equal(rentalExemptionCeiling(2023),5471);
 for(const [gross,exempt] of [[5471,5471],[5472,5470],[10941,1],[10942,0]]){
  assert.equal(rentalExemptionMonth({year:2023,household:gross,selected:gross}).exempt,exempt);
 }
 const exemption=rentalExemptionYear({year:2023,months:months(6000).map(row=>({...row,year:2026})),scopeVerified:true});
 assert.equal(exemption.exempt,59304);
 assert.equal(exemption.ordinaryBase,12696);
 assert.equal(domesticRental({year:2023,gross:150000,qualifyingPaid:110000,tenantRelief:true,tenantConditionsVerified:true,scopeVerified:true}).routeTax,6000);
 assert.equal(foreignRental({year:2023,gross:240000,depreciation:20000,scopeVerified:true}).routeTax,33000);
 const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
 assert.match(html,/<select id="rentalYear">[^<]*(?:<option[^>]*>[^<]*<\/option>)*<option value="2023">2023<\/option>/);
 assert.match(html,/id="rentalExemptionCeiling"/);
});
test('The 2024 worksheets apply the published exemption ceiling and the separate 15% foreign rate',()=>{
 const exemption=rentalExemptionYear({year:2024,months:months(6000),scopeVerified:true});
 assert.equal(exemption.exempt,63696);
 assert.equal(exemption.ordinaryBase,8304);
 const foreign=foreignRental({year:2024,gross:100000,depreciation:20000,scopeVerified:true});
 assert.equal(foreign.routeTax,12000);
 assert.equal(foreign.foreignCredit,0);
});
test('Domestic rental payment distinguishes day 30, Saturday, the service date and paid advances',async()=>{
 const ordinary=rentalPaymentReference({year:2025,advances:'none',paymentDate:'2026-01-31'});
 assert.equal(ordinary.calendarReference,'2026-01-30');
 assert.equal(ordinary.servicePageDate,'2026-01-31');
 assert.equal(ordinary.reference,'2026-01-30');
 assert.equal(ordinary.comparison,'after');
 const saturday=rentalPaymentReference({year:2026,advances:'none',paymentDate:'2027-01-31'});
 assert.equal(saturday.calendarReference,'2027-01-30');
 assert.equal(saturday.reference,'2027-01-31');
 assert.equal(saturday.comparison,'on');
 assert.equal(rentalPaymentReference({year:2026,advances:'paid'}).status,'review-advances');
 assert.equal(rentalPaymentReference({year:2026}).status,'verify-advances');
 const verified=rentalPaymentReference({
  year:2026,advances:'none',adjustedDate:'2027-02-02',adjustmentConfirmed:true,paymentDate:'2027-02-02',
 });
 assert.equal(verified.reference,'2027-02-02');
 assert.equal(verified.comparison,'on');
 const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
 assert.match(html,/<form id="rentalPaymentForm">[\s\S]*?<p id="rentalPaymentResult" role="status">/);
 assert.match(html,/rental-decision403-10\.pdf#page=30/);
 const evidence=JSON.parse(await readFile(new URL('../dist/legal/review-records.json',import.meta.url),'utf8'));
 const result=evidence.entries.find(entry=>entry.number==='122').followups.find(finding=>finding.question.includes('Amendment 159'));
 assert.match(result.temporalLimits[0],/2007.*2006/);
 assert.deepEqual(result.basis.map(({pdfPages})=>pdfPages),[[1],[30],[2],[1]]);
});
test('Monthly calculation output does not mutate the user’s records or alias input rows',()=>{const input=months(6000),r=rentalExemptionYear({months:input,scopeVerified:true});r.months[0].selected=0;assert.equal(input[0].selected,6000);assert.equal(r.months[1].selected,6000);});
test('Official rental-source PDFs retain the captured signature, size and hash',async()=>{const sources=JSON.parse(await readFile(new URL('../research/rentals/sources.json',import.meta.url),'utf8'));for(const s of sources){const bytes=await readFile(new URL('../research/rentals/'+s.file,import.meta.url));assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert.equal(bytes.length,s.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),s.sha256);if(s.file==='rental-exemption-law.pdf')assert.deepEqual(await readFile(new URL('../dist/legal/rental-exemption-law.pdf',import.meta.url)),bytes);}});
