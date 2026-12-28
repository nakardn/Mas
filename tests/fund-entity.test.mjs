import test from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';import{createHash}from'node:crypto';import{cooperativeMembership as membership,cooperativeTax as cooperative,cooperativeRestoration as restoration,providentRentalTax as rental,fundEntityCSV}from'../dist/fund-entity.mjs';
import {cooperativeAnnualRebate} from '../dist/fund-entity.mjs';

const rebate = {taxableIncome:200000, memberTransactions:600000, totalTransactions:1000000,
 paid:150000, accountingEnd:'2025-12-31', paymentDate:'2026-09-30', confirmed:true};

test('annual member rebate caps a timely payment and identifies the deemed receipt date', () => {
 const result = cooperativeAnnualRebate(rebate);
 assert.equal(result.ordinaryReference, '2026-09-30');
 assert.equal(result.memberShare, 0.6);
 assert.equal(result.cap, 120000);
 assert.equal(result.deduction, 120000);
 assert.equal(result.unreconciledPayment, 30000);
 assert.equal(result.deemedReceiptDate, '2025-12-31');
 assert.equal(cooperativeAnnualRebate({...rebate,paid:30000}).deduction, 30000);
 assert.equal(cooperativeAnnualRebate({...rebate,taxableIncome:100,memberTransactions:1,totalTransactions:3}).cap, 33.33);
});

test('annual member rebate distinguishes ordinary timing from a verified later date', () => {
 const later = {...rebate,paymentDate:'2026-10-01'};
 assert.equal(cooperativeAnnualRebate(later).deduction, 0);
 assert.equal(cooperativeAnnualRebate(later).deemedReceiptDate, null);
 assert.equal(cooperativeAnnualRebate({...later,applicableThrough:'2026-10-01'}).deduction, 120000);
 assert.throws(() => cooperativeAnnualRebate({...later,applicableThrough:'2026-09-29'}), /later date/);
 assert.throws(() => cooperativeAnnualRebate({...rebate,memberTransactions:1000000.01}), /Reconcile/);
});
const common={year:2026,mode:'scenario',label:'Constructed entity',scopeVerified:true,recordsVerified:true};
const members={individualMembers:40,cooperativeMembers:0,underlyingMembers:0,agriculturalMajorityMembers:30};
const cp=(p={})=>({...common,...members,membershipVerified:true,businessVerified:true,incomeAllocationVerified:true,ordinaryThreePctVerified:true,ordinaryEntityRegimeVerified:true,businessRelation:'members-only',majorityMarketingProcessing:true,turnover:10000000,marketingProcessing:600000,inputsEquipment:100000,ownAgriculture:300000,membersAgricultureThroughPct:95,ordinaryOther:0,...p});
const rp=(p={})=>({...common,historicalReliefVerified:true,distributionTracingVerified:true,rateHistoryVerified:true,priorRestorationVerified:true,paymentMappingVerified:true,originalYear:2025,pool:300000,priorRestoredBase:50000,currentRestoredBase:100000,originalOrdinaryPct:23,originalReducedPct:20,matchedCurrentPayment:0,...p});
const building={alias:'Building A',constructionYear:1991,builtByFund:true,rentalBusiness:true,taxableIncome:100000};
const fp=(p={})=>({...common,fundStatusVerified:true,buildingHistoryVerified:true,businessClassificationVerified:true,taxableBasesVerified:true,otherRegimesVerified:true,providentFund:true,rows:[{...building}],...p});
test('Individuals-only membership needs at least40and each counted agricultural member mostly agricultural',()=>{assert.equal(membership(members).numericConditionsPassed,true);assert.equal(membership({...members,individualMembers:39}).minimumPassed,false);});
test('Exactly51%qualifying members passes;50%does not',()=>{assert.equal(membership({...members,individualMembers:100,agriculturalMajorityMembers:51}).agriculturalPassed,true);assert.equal(membership({...members,individualMembers:100,agriculturalMajorityMembers:50}).agriculturalPassed,false);});
test('All-cooperative minimum uses5cooperatives AND200underlying members',()=>{const m={individualMembers:0,cooperativeMembers:5,underlyingMembers:200,agriculturalMajorityMembers:3};assert.equal(membership(m).numericConditionsPassed,true);assert.equal(membership({...m,underlyingMembers:199}).minimumPassed,false);assert.equal(membership({...m,cooperativeMembers:4}).minimumPassed,false);});
test('Mixed membership minimum is30individuals AND5cooperatives',()=>{const m={individualMembers:30,cooperativeMembers:5,underlyingMembers:0,agriculturalMajorityMembers:18};assert.equal(membership(m).numericConditionsPassed,true);assert.equal(membership({...m,individualMembers:29}).minimumPassed,false);assert.equal(membership({...m,cooperativeMembers:4}).minimumPassed,false);});
test('Impossible or fractional member counts do not produce qualification results',()=>{assert.throws(()=>membership({...members,individualMembers:40.5}));assert.throws(()=>membership({...members,agriculturalMajorityMembers:41}));assert.throws(()=>membership({...members,individualMembers:0,agriculturalMajorityMembers:0}));});
test('Cooperative default allocates300000at20%and700000at23%giving221000',()=>{const r=cooperative(cp());assert.equal(r.totalIncome,1000000);assert.equal(r.eligibleIncome,1000000);assert.equal(r.turnoverLimit,300000);assert.equal(r.reducedBase,300000);assert.equal(r.ordinaryBase,700000);assert.equal(r.reducedTax,60000);assert.equal(r.ordinaryTax,161000);assert.equal(r.taxComponent,221000);assert.equal(r.selectedReduction,9000);});
test('Turnover cap is an income-base ceiling, not3%tax on turnover',()=>{const r=cooperative(cp({turnover:1000000}));assert.equal(r.reducedBase,30000);assert.equal(r.reducedTax,6000);assert.equal(r.selectedReduction,900);});
test('Income below ceiling is not increased to the cap',()=>{const r=cooperative(cp({marketingProcessing:100000,inputsEquipment:0,ownAgriculture:0}));assert.equal(r.reducedBase,100000);assert.equal(r.taxComponent,20000);});
test('Own-agriculture branch strictly exceeds90%; exactly90%goes to ordinary remainder',()=>{const a=cooperative(cp({turnover:100000000,membersAgricultureThroughPct:90})),b=cooperative(cp({turnover:100000000,membersAgricultureThroughPct:90.001}));assert.equal(a.excludedAgriculture,300000);assert.equal(a.eligibleIncome,700000);assert.equal(a.taxComponent,209000);assert.equal(b.eligibleIncome,1000000);assert.equal(b.taxComponent,200000);});
test('No own-agriculture income does not require an unused ratio',()=>assert.equal(cooperative(cp({ownAgriculture:0,membersAgricultureThroughPct:undefined})).excludedAgriculture,0));
test('Other selected ordinary income is never swept into the reduced-rate pool',()=>{const r=cooperative(cp({turnover:100000000,ordinaryOther:500000}));assert.equal(r.reducedBase,1000000);assert.equal(r.ordinaryBase,500000);assert.equal(r.taxComponent,315000);});
test('Failed numerical member conditions block the rate calculation',()=>assert.throws(()=>cooperative(cp({agriculturalMajorityMembers:20}))));
test('Actual predominance and member dealings are prerequisites, not inferred percentages',()=>{assert.throws(()=>cooperative(cp({majorityMarketingProcessing:'unknown'})));assert.throws(()=>cooperative(cp({businessRelation:'unknown'})));for(const businessRelation of ['members-only','insignificant-nonmembers','occasional-nonmembers'])assert.equal(cooperative(cp({businessRelation})).taxComponent,221000);});
test('No ministerial ceiling increase or alternative member regime is assumed automatically',()=>{assert.throws(()=>cooperative(cp({ordinaryThreePctVerified:false})));assert.throws(()=>cooperative(cp({ordinaryEntityRegimeVerified:false})));});
test('Zero turnover leaves no reduced-rate capacity while preserving selected ordinary income',()=>{const r=cooperative(cp({turnover:0}));assert.equal(r.reducedBase,0);assert.equal(r.taxComponent,230000);});
test('Restoration uses the original rate difference on supplied taxable-profit basis',()=>{const r=restoration(rp());assert.equal(r.restorationPrincipal,3000);assert.equal(r.remainingPool,150000);assert.equal(r.unpaidPrincipal,3000);assert.equal(r.deadline,null);});
test('Historical ordinary rate is not replaced by today’s23%rate',()=>{const r=restoration(rp({originalYear:2000,originalOrdinaryPct:36}));assert.equal(r.restorationPrincipal,16000);assert.equal(r.rateDifferencePct,16);});
test('Earlier restored base cannot be restored again',()=>assert.throws(()=>restoration(rp({priorRestoredBase:250001}))));
test('Exact pool exhaustion works and leaves no additional profit basis',()=>assert.equal(restoration(rp({priorRestoredBase:200000})).remainingPool,0));
test('Mapped payment reduces only this principal and excess is not approved refund',()=>{const r=restoration(rp({matchedCurrentPayment:4000}));assert.equal(r.unpaidPrincipal,0);assert.equal(r.paymentAbovePrincipal,1000);assert.equal(r.refund,null);});
test('Equal/reversed original rate pair and future cohort fail',()=>{assert.throws(()=>restoration(rp({originalOrdinaryPct:20})));assert.throws(()=>restoration(rp({originalReducedPct:24})));assert.throws(()=>restoration(rp({originalYear:2027})));});
test('Nonnegative profit-basis restoration does not compute a cash-dividend gross-up',()=>{const r=restoration(rp({currentRestoredBase:80000}));assert.equal(r.currentRestoredBase,80000);assert.equal(r.restorationPrincipal,2400);assert.equal(r.makesPayment,false);});
test('Rental construction beginning1991qualifies for selected20%component',()=>{const r=rental(fp());assert.equal(r.coveredIncome,100000);assert.equal(r.taxComponent,20000);assert.equal(r.finalTax,null);});
test('A1990building is outside selected rule without an automatic23%alternative',()=>{const r=rental(fp({rows:[{...building,constructionYear:1990}]}));assert.equal(r.coveredIncome,0);assert.equal(r.outsideSelectedRule,100000);assert.equal(r.taxComponent,0);});
test('Mixed buildings keep qualified income separate from outside-selected-rule income',()=>{const r=rental(fp({rows:[building,{...building,alias:'Old building',constructionYear:1990,taxableIncome:60000}]}));assert.equal(r.enteredIncome,160000);assert.equal(r.coveredIncome,100000);assert.equal(r.outsideSelectedRule,60000);assert.equal(r.taxComponent,20000);});
test('Not built by fund and nonbusiness rent stay outside this component',()=>{for(const key of ['builtByFund','rentalBusiness'])assert.equal(rental(fp({rows:[{...building,[key]:false}]})).coveredIncome,0);});
test('Necessary unknown fund construction/business/date blocks coverage',()=>{for(const row of [{...building,constructionYear:null},{...building,builtByFund:'unknown'},{...building,rentalBusiness:'unknown'}])assert.throws(()=>rental(fp({rows:[row]})));});
test('Established prior1991start makes unnecessary unknown other facts harmless to exclusion',()=>assert.equal(rental(fp({rows:[{...building,constructionYear:1990,builtByFund:'unknown',rentalBusiness:'unknown'}]})).coveredIncome,0));
test('An individual saver or landlord cannot use the fund-level rule',()=>{assert.throws(()=>rental(fp({providentFund:false})));assert.throws(()=>rental(fp({providentFund:'unknown'})));});
test('Future/malformed construction year, duplicate aliases and negative income are rejected',()=>{assert.throws(()=>rental(fp({rows:[{...building,constructionYear:2027}]})));assert.throws(()=>rental(fp({rows:[building,{...building,alias:'BUILDING A'}]})));assert.throws(()=>rental(fp({rows:[{...building,taxableIncome:-1}]})));});
test('All models preserve required evidence, current-year scope and finite inputs',()=>{for(const[fn,p]of [[cooperative,cp()],[restoration,rp()],[rental,fp()]]){for(const patch of [{year:2027},{label:''},{recordsVerified:false},{mode:'unknown'}])assert.throws(()=>fn({...p,...patch}));}assert.throws(()=>cooperative(cp({turnover:Infinity})));});
test('CSV neutralizes formula aliases and inputs snapshot remains independent',()=>{const p=fp({label:'=SUM(1,2)'}),r=rental(p);p.rows[0].taxableIncome=0;assert.equal(r.inputs.rows[0].taxableIncome,100000);const c=fundEntityCSV(r);assert.ok(c.startsWith('\uFEFF'));assert.ok(c.includes("'=SUM"));assert.ok(c.includes('deadline'));});
test('All three routes are calculation destinations while129and129Bremain partial',async()=>{const{TOOLS}=await import('../dist/tool-directory.mjs'),{SECTION_GUIDES}=await import('../dist/ordinance-content.mjs');for(const r of ['cooperative','restoration','rental'])assert.ok(TOOLS.some(t=>t.route==='year-end/fund-entity/'+r&&t.type==='calculation'));for(const n of ['129','129ב'])assert.equal(SECTION_GUIDES[n].status,'partial');assert.equal(SECTION_GUIDES['129ג'].status,'partial');});
test('Workspace binding and contained table are present',async()=>{const app=await readFile('dist/app.mjs','utf8'),css=await readFile('dist/depreciation.css','utf8');assert.match(app,/bindAreaSourceWorkspace\(\);bindFundEntityWorkspace\(\);bindMutualFundWorkspace\(\);bindHolidayReportingWorkspace\(\);bindCollectionWorkspace/);assert.match(css,/\.fe-table\{max-width:100%;overflow-x:auto/);});
test('Primary law, official reporting form and court context retain researched hashes',async()=>{for(const[path,hash]of [['dist/legal/income-tax-ordinance-btl.pdf','6deb4dc4ee99460cbdc6d468618169db411812847bb23ee653ad6cce6b14b815'],['dist/legal/evidence/excess-form1214-2025.pdf','54e28d14911f3b8ae6d2268ef9746ada1f844f2329a446060476a108cbd6c939'],['dist/legal/evidence/cooperative-judgment2020.pdf','5c005b9f6bef85b3f24e167b39d6d063a726ac5cad1ea6a12e5f355d61423338']])assert.equal(createHash('sha256').update(await readFile(path)).digest('hex'),hash);});
