import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {pensionTransfer,transferShare,pensionTransferCSV,pensionSeveranceElection} from '../dist/pension-transfer.mjs';import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';import {filterTools} from '../dist/tool-directory.mjs';import {FORMS} from '../dist/data.mjs';import {findForms} from '../dist/planning.mjs';
const flags={routeVerified:true,allBalancesVerified:true,uniformEventVerified:true,classificationVerified:true,valuationVerified:true,scopeVerified:true};const row=p=>({id:'A',label:'Fund A',kind:'ordinary',principal:2000000,returnAmount:0,...p});const calc=p=>pensionTransfer({...flags,year:2026,mode:'scenario',totalMonths:360,sharedMonths:288,transferPercent:40,rows:[row()],reportState:'missing',instructionState:'none',...p});const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const election={gross:100000,pensionAccount:40000,separateAccount:35000,directPayment:25000,
 separateWithheld:5100,directWithheld:2500,eligibilityNoticeDate:'2025-04-09',
 transferReferenceDate:'2025-04-10',electionDate:'2025-04-07',recordsVerified:true};
test('Form 5 can split severance among all three destinations and uses recorded withholding on each alternative', () => {
 const result=pensionSeveranceElection(election);
 assert.equal(result.pensionAccount,40000);
 assert.deepEqual(result.separateAccount,{allocation:35000,withheld:5100,net:29900});
 assert.deepEqual(result.directPayment,{allocation:25000,withheld:2500,net:22500});
 assert.equal(pensionSeveranceElection({...election,directWithheld:null}).directPayment.net,null);
 assert.equal(pensionSeveranceElection({...election,directWithheld:0}).directPayment.net,25000);
 assert.throws(()=>pensionSeveranceElection({...election,directWithheld:25001}),/exceeds/);
 assert.throws(()=>pensionSeveranceElection({...election,pensionAccount:39999}),/add up/);
 assert.throws(()=>pensionSeveranceElection({...election,recordsVerified:false}),/Verify/);
});
test('the severance release checks the latest statutory event and holds same-day order for review', () => {
 for (const [releaseDate,timing] of [['','awaiting-date'],['2025-04-09','before'],['2025-04-10','check-event-order'],['2025-04-11','after']]) {
   const result=pensionSeveranceElection({...election,releaseDate});
   assert.equal(result.latestDate,'2025-04-10');
   assert.equal(result.timing,timing);
 }
 assert.equal(pensionSeveranceElection({...election,electionDate:'2025-04-22'}).latestDate,'2025-04-22');
 assert.equal(pensionSeveranceElection({...election,eligibilityNoticeDate:'2025-04-23'}).latestDate,'2025-04-23');
 assert.throws(()=>pensionSeveranceElection({...election,electionDate:'2025-02-29'}),/valid date/);
 assert.ok(SECTION_GUIDES['3'].links.some(([,route])=>route==='year-end/pension-transfer/severance'));
 assert.ok(filterTools({query:'Severance election after separation'}).some(tool=>tool.route==='year-end/pension-transfer/severance'));
});
test('actual Form159B30/24year example gives80shared and40maximum transfer percent',()=>{const r=transferShare({totalMonths:360,sharedMonths:288,transferPercent:40});assert.equal(r.sharedFraction,.8);assert.equal(r.maximumPercent,40);assert.equal(r.fraction,.4);});
test('judgment percentage cannot exceed half the shared fraction and is not chosen by the tool',()=>{assert.throws(()=>calc({transferPercent:40.01}),/half/);assert.equal(calc({transferPercent:30}).share.fraction,.3);});
test('zero shared period permits only zero transfer and whole-month periods are checked',()=>{assert.equal(calc({sharedMonths:0,transferPercent:0}).grossTransfer,0);for(const p of [{sharedMonths:0,transferPercent:1},{totalMonths:0},{sharedMonths:361},{sharedMonths:1.5},{totalMonths:1201}])assert.throws(()=>calc(p));});
test('constructed2millionpool transfers800000anduses the excess302600once',()=>{const r=calc();assert.equal(r.ceiling,1697400);assert.equal(r.grossTransfer,800000);assert.equal(r.excess,302600);assert.equal(r.exempt,497400);assert.equal(r.taxable,302600);assert.equal(r.baseTax,60520);});
test('the selected60520tax is divided30260per side not20percent from each side',()=>{const r=calc();assert.equal(r.memberHalf,30260);assert.equal(r.recipientHalf,30260);assert.equal(r.memberAfterBaseTax,1169740);assert.equal(r.recipientAfterBaseTax,769740);assert.equal(r.incomeRecipient,'transferring member under3(ה7)(1)');});
test('total balances are conserved after one gross transfer and the equal selected tax deductions',()=>{const r=calc();near(r.memberAfterBaseTax+r.recipientAfterBaseTax+r.baseTax,r.totalBalance);assert.equal(r.transferApproved,false);assert.equal(r.finalTax,null);assert.equal(r.refund,null);assert.equal(r.additionalTax,null);});
test('below-ceiling and exact-ceiling pools exempt the whole selected transfer',()=>{for(const principal of [1600000,1697400]){const r=calc({rows:[row({principal})]});assert.equal(r.exempt,r.grossTransfer);assert.equal(r.taxable,0);assert.equal(r.baseTax,0);}});
test('a balance1above the ceiling creates1taxable transfer not a cliff on the whole pool',()=>{const r=calc({rows:[row({principal:1697401})]});assert.equal(r.taxable,1);near(r.baseTax,.2);});
test('exemption is floored at zero and never creates negative taxable income',()=>{const r=calc({rows:[row({principal:4000000})]});assert.equal(r.grossTransfer,1600000);assert.equal(r.exempt,0);assert.equal(r.taxable,1600000);assert.equal(r.baseTax,320000);});
test('excess is not multiplied by the transfer fraction a second time',()=>{const r=calc({transferPercent:20});assert.equal(r.grossTransfer,400000);assert.equal(r.taxable,302600);assert.equal(r.exempt,97400);});
test('two funds share one ceiling rather than independently obtaining full exemptions',()=>{const r=calc({rows:[row({principal:1000000}),row({id:'B',label:'Fund B',principal:1000000})]});assert.equal(r.baseTax,60520);assert.equal(r.components[0].exempt,248700);assert.equal(r.components[1].exempt,248700);});
test('exemption and base tax follow component total-balance proportions in the uniform event',()=>{const r=calc({rows:[row({principal:1500000}),row({id:'B',label:'Other',principal:500000})]});near(r.components[0].exempt/r.exempt,.75);near(r.components[1].baseTax/r.baseTax,.25);near(r.components.reduce((s,x)=>s+x.exempt,0),r.exempt);});
test('exempt contribution principal and returns are excluded from the accumulated balance but retained in totals',()=>{const r=calc({rows:[row({principal:1600000}),row({id:'B',label:'Protected',kind:'exempt-contributions',principal:300000,returnAmount:100000})]});assert.equal(r.totalBalance,2000000);assert.equal(r.excludedBalance,400000);assert.equal(r.accumulatedBalance,1600000);assert.equal(r.grossTransfer,800000);assert.equal(r.baseTax,0);assert.equal(r.components[1].transferredPrincipal,120000);assert.equal(r.components[1].transferredReturn,40000);});
test('new9Aaccount component is separately recorded without erasing original principal-return continuity',()=>{const r=calc({rows:[row({principal:1600000}),row({id:'B',label:'New account',kind:'new-account',principal:350000,returnAmount:50000})]});assert.equal(r.excludedBalance,400000);assert.equal(r.components[1].transferredPrincipal,140000);assert.equal(r.components[1].transferredReturn,20000);});
test('statutory proportional allocation is not replaced with a free choice of tax-exempt component',()=>{const r=calc({rows:[row(),row({id:'B',label:'Protected',kind:'exempt-contributions',principal:500000})]});assert.equal(r.accumulatedBalance,2000000);assert.equal(r.taxable,302600);near(r.components[1].exempt/r.exempt,.2);near(r.components[1].baseTax/r.baseTax,.2);});
test('negative recorded return reduces the established balance without inventing a deductible loss',()=>{const r=calc({rows:[row({principal:2100000,returnAmount:-100000})]});assert.equal(r.totalBalance,2000000);assert.equal(r.baseTax,60520);assert.equal(r.components[0].transferredReturn,-40000);assert.equal(r.refund,null);});
test('negative reconciled balances and invalid principal or return figures are refused',()=>{for(const p of [{principal:-1},{principal:100,returnAmount:-101},{returnAmount:NaN},{returnAmount:Infinity},{principal:1e13}])assert.throws(()=>calc({rows:[row(p)]}));});
test('zero and above-range complete pools are refused while a zero transfer is valid',()=>{assert.throws(()=>calc({rows:[row({principal:0})]}));assert.equal(calc({transferPercent:0}).baseTax,0);assert.throws(()=>calc({rows:[row({principal:1e12}),row({id:'B',principal:1})]}));});
test('row IDs, labels, sizes and actual supported pension category are validated',()=>{for(const rows of [[],[row(),row()],[row({label:''})],[row({kind:'investment-savings'})],[row({kind:'rights-accrual'})],Array.from({length:13},(_,i)=>row({id:String(i)}))])assert.throws(()=>calc({rows}));});
test('missing or incomplete report prepares officer review independently of a zero modeled tax',()=>{for(const reportState of ['missing','incomplete']){const r=calc({rows:[row({principal:1600000})],reportState});assert.equal(r.baseTax,0);assert.equal(r.preparation,'assessing-officer-review');assert.equal(r.reportAmount,null);}});
test('matching complete current report under the ceiling supports evidence review not approval',()=>{const r=calc({rows:[row({principal:1600000})],reportState:'complete',reportAmount:1600000,reportReconciled:true});assert.equal(r.preparation,'fund-evidence-review');assert.equal(r.reportMatches,true);assert.equal(r.transferApproved,false);});
test('above-ceiling current report still uses the assessing-officer preparation route',()=>{const r=calc({reportState:'complete',reportAmount:2000000,reportReconciled:true});assert.equal(r.preparation,'assessing-officer-review');});
test('report amount inconsistent with the modeled basis is surfaced rather than granted a shortcut',()=>{const r=calc({reportState:'complete',reportAmount:1500000,reportReconciled:true});assert.equal(r.preparation,'reconcile-report-bases');assert.equal(r.baseTax,60520);});
test('officer instruction is recorded for reconciliation not silently parsed as a new exemption',()=>{const r=calc({instructionState:'supplied'});assert.equal(r.preparation,'reconcile-officer-instruction');assert.equal(r.baseTax,60520);});
test('complete report requires separate reconciliation and valid reported amount',()=>{for(const p of [{reportState:'complete',reportAmount:2000000},{reportState:'complete',reportAmount:-1,reportReconciled:true},{reportState:'guess'},{instructionState:'guess'}])assert.throws(()=>calc(p));});
test('fallback full-transfer withholding stays illustrative and its difference is not a refund',()=>{const r=calc();assert.equal(r.fallback.tax,160000);assert.equal(r.fallback.memberHalf,80000);assert.equal(r.fallback.recipientHalf,80000);assert.equal(r.fallback.differenceFromModeledBaseTax,99480);assert.equal(r.fallback.refund,null);assert.equal(r.fallback.illustrativeOnly,true);});
test('2025guide field preparation is not silently reused as a reviewed2026form',()=>{assert.match(calc({year:2025}).fieldPreparation,/338\/288/);assert.equal(calc({year:2026}).fieldPreparation,null);assert.throws(()=>calc({year:2027}));});
test('2023 uses the published ₪9,120 qualifying pension ceiling and the 2024 ceiling is higher', () => {
 const older=calc({year:2023});
 assert.equal(older.ceiling,1641600);
 assert.equal(older.exempt,441600);
 assert.equal(older.taxable,358400);
 assert.equal(older.baseTax,71680);
 assert.equal(older.memberHalf,35840);
 assert.equal(calc({year:2023,rows:[row({principal:1641600})]}).baseTax,0);
 assert.equal(calc({year:2023,rows:[row({principal:1641601})]}).taxable,1);
 assert.equal(calc({year:2024}).baseTax,60520);
 for (const year of [2023,2024,2025]) {
  const result=calc({year});
  assert.equal(result.reporting.item,28);
  assert.equal(result.reporting.fields,'338/288');
  assert.equal(result.reporting.taxableForReview,result.taxable);
  assert.ok(result.reporting.formUrl.includes(`1301-${year}.pdf#page=2`));
 }
 assert.equal(calc().reporting,null);
 assert.ok(pensionTransferCSV(older).includes('"reporting.taxableForReview","358400"'));
});
test('the July 2024 fund guidance depends on the transfer date, with earlier reports held for review', () => {
 const details={rows:[row({principal:1600000})],reportState:'complete',reportAmount:1600000,reportReconciled:true};
 assert.equal(calc({...details,year:2023}).preparation,'historical-instructions-review');
 assert.equal(calc({...details,year:2024}).preparation,'transfer-date-review');
 assert.equal(calc({...details,year:2024,transferDate:'2024-07-02'}).preparation,'historical-instructions-review');
 assert.equal(calc({...details,year:2024,transferDate:'2024-07-03'}).preparation,'fund-evidence-review');
 assert.equal(calc({...details,year:2023,instructionState:'supplied'}).preparation,'reconcile-officer-instruction');
 assert.throws(()=>calc({year:2024,transferDate:'2023-07-03'}),/transfer date/);
 assert.throws(()=>calc({year:2024,transferDate:'2024-02-30'}),/transfer date/);
});
test('a taxable transfer adds to the member’s general additional-tax base at the year-specific threshold', () => {
 const annual={enabled:true,total:500000,baselinesVerified:true};
 for (const [year,threshold,increment] of [[2023,698280,4803.6],[2024,721560,2431.2]]) {
   const result=calc({year,annual});
   assert.equal(result.additionalTax.threshold,threshold);
   near(result.additionalTax.generalIncrement,increment);
   assert.equal(result.additionalTax.maxCapitalIncrement,0);
   assert.equal(result.additionalTax.capitalReviewPending,false);
   assert.equal(result.memberHalf,result.baseTax/2);
   assert.equal(result.recipientHalf,result.baseTax/2);
 }
});
test('2025 additional tax separates verified and unresolved capital-source portions', () => {
 const annual={enabled:true,total:800000,capital:700000,baselinesVerified:true};
 const review=calc({year:2025,annual});
 near(review.additionalTax.generalIncrement,9078);
 assert.equal(review.additionalTax.minCapitalIncrement,0);
 near(review.additionalTax.maxCapitalIncrement,5620.8);
 assert.equal(review.additionalTax.capitalReviewPending,true);
 const verified=calc({year:2025,annual:{...annual,capitalClassification:'verified',transferCapital:100000}});
 near(verified.additionalTax.minCapitalIncrement,1568.8);
 near(verified.additionalTax.maxCapitalIncrement,1568.8);
 assert.equal(verified.additionalTax.capitalReviewPending,false);
 assert.equal(verified.baseTax,review.baseTax);
 assert.equal(verified.memberAfterBaseTax,review.memberAfterBaseTax);
 assert.equal(verified.finalTax,null);
 assert.ok(pensionTransferCSV(verified).includes('"additionalTax.transferCapital","100000"'));
 assert.throws(()=>calc({year:2025,annual:{...annual,capitalClassification:'verified',transferCapital:400000}}),/exceeds the taxable transfer/);
 assert.throws(()=>calc({year:2025,annual:{...annual,capital:810000}}),/subset/);
 assert.throws(()=>calc({year:2025,annual:{...annual,baselinesVerified:false}}),/Verify/);
 const exempt=calc({year:2025,annual,rows:[row({principal:1600000})]});
 assert.equal(exempt.additionalTax.generalIncrement,0);
 assert.equal(exempt.additionalTax.capitalReviewPending,false);
});
test('all six legal scope confirmations and explicit evidence modes are required',()=>{for(const k of Object.keys(flags))assert.throws(()=>calc({[k]:false}),/Verify/);assert.throws(()=>calc({mode:'guess'}));assert.equal(calc({mode:'records'}).mode,'records');});
test('component and account conservation holds over several boundary and fractional inputs',()=>{for(const principal of [1,1697400,1697401,2000000,4000000])for(const transferPercent of [0,1,20,40]){const r=calc({rows:[row({principal,returnAmount:.12345})],transferPercent});near(r.grossTransfer,r.exempt+r.taxable);near(r.memberAfterBaseTax+r.recipientAfterBaseTax+r.baseTax,r.totalBalance);near(r.components.reduce((s,x)=>s+x.baseTax,0),r.baseTax);assert.ok(r.exempt>=0&&r.exempt<=r.grossTransfer);}});
test('CSV retains raw precision, scenario labels, proportional component records and formula-inert aliases',()=>{const r=calc({rows:[row({label:'=SUM(A1:A2)',principal:2000000.123456})]}),c=pensionTransferCSV(r);assert.match(c,/scenario/);assert.ok(c.includes("'=SUM"));assert.match(c,/2000000.123456/);assert.match(c,/fallback.refund/);assert.match(c,/transferredPrincipal/);});
test('one new scoped section, reading path, actual form and discoverable routes are integrated',()=>{assert.equal(SECTION_GUIDES['124ג'].status,'partial');assert.ok(READING_PATHS.find(p=>p.id==='pension-transfer').sections.includes('3'));assert.ok(filterTools({query:'124ג'}).some(t=>t.route==='year-end/pension-transfer'));assert.ok(FORMS.some(f=>f.id==='159ב'));assert.ok(findForms('pension-transfer').includes('159ב'));});
test('five actual primary-source records retain reviewed byte sizes and hashes',async()=>{const m=JSON.parse(await readFile(new URL('../research/pension-transfer/sources.json',import.meta.url),'utf8'));assert.equal(m.sources.length,5);for(const s of m.sources){const b=await readFile(new URL('../'+s.path,import.meta.url));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);}assert.equal(m.differences.length,2);});
