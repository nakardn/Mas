import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {reitWithholding,REIT_EXAMPLE,REIT_RATES,reitAssociationAttribution,reitAssetTests,reitDistributionTests,reitFounderTransfer,reitIncomeAttribution,reitListedTransfer,reitPurchaseTax,reitRentalHousingDates,reitShareLoss,reitSupervisedResale} from '../dist/reit.mjs';
import {REIT_EXPLANATIONS} from '../dist/reit-explanations.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8'),json=async p=>JSON.parse(await read(p));
const calc=(extra={})=>reitWithholding({year:2026,classificationVerified:true,holderScopeVerified:true,...REIT_EXAMPLE,...extra});

const attribution={category:'irregular',earnedYear:2025,transferDate:'2026-04-30',total:10000,transferred:9000,shareholderShare:300,confirmed:true};

test('Section 64A4 taxes the retained irregular amount at 60% and the verified shareholder share at 70% in its transfer year',()=>{
 assert.deepEqual(reitIncomeAttribution(attribution),{fundYear:2025,shareholderYear:2026,transferred:9000,
  fund:{base:1000,rate:60,tax:600},shareholder:{base:300,rate:70,tax:210}});
 assert.throws(()=>reitIncomeAttribution({...attribution,shareholderShare:9000.01}),/must fit/);
 assert.throws(()=>reitIncomeAttribution({...attribution,transferDate:'2024-12-31'}),/transfer date/);
});

test('Section 64A4 assigns the fixed rate only to the covered side of a rental or short-held category',()=>{
 const rental=reitIncomeAttribution({...attribution,category:'rental'});
 assert.equal(rental.shareholder.tax,60);
 assert.equal(rental.fund.tax,null);
 const shortHeld=reitIncomeAttribution({...attribution,category:'shortHeld'});
 assert.equal(shortHeld.fund.tax,230);
 assert.equal(shortHeld.shareholder.tax,null);
});

const association={acquired:'2024-07-01',control:50,fundHolding:60,annualResult:366000,assets:2e6,liabilities:800000,
 otherProfitRights:25,postAcquisitionResult:100000,confirmed:true};

test('REIT association income is prorated in the leap year while snapshot assets and other shareholder amounts use separate bases',()=>{
 assert.deepEqual(reitAssociationAttribution(association),{days:184,fullDays:366,fundResult:110400,fundAssets:1200000,
  fundLiabilities:480000,otherResult:25000,legacy:null});
 assert.equal(reitAssociationAttribution({...association,annualResult:-366000}).fundResult,-110400);
 assert.throws(()=>reitAssociationAttribution({...association,control:49.9999}),/at least 50%/);
});

test('REIT association historical profit uses holding and a four-year reference independent of current profit rights',()=>{
 const historical={eligibleProfit:80000,holding:20,paidOn:'2028-07-01'};
 const r=reitAssociationAttribution({...association,historical});
 assert.deepEqual(r.legacy,{base:16000,reference:'2028-07-01',later:false});
 assert.equal(reitAssociationAttribution({...association,historical:{...historical,paidOn:'2028-07-02'}}).legacy.later,true);
});

const supervised={rentalStart:'2022-03-01',sale:'2037-03-01',value:2e6,certification:'pending',followup:'pending',confirmed:true};

test('Supervised REIT resale starts at the 15-year reference and ends before the 20-year reference',()=>{
 assert.equal(reitSupervisedResale({...supervised,sale:'2037-02-28'}).status,'before-15');
 assert.deepEqual(reitSupervisedResale(supervised),{status:'review',firstSale:'2037-03-01',fullTerm:'2042-03-01',special:300000,initial:null});
 assert.equal(reitSupervisedResale({...supervised,sale:'2042-02-28',certification:'absent'}).status,'special');
 assert.equal(reitSupervisedResale({...supervised,sale:'2042-03-01'}).status,'at-or-after-20');
});

test('Supervised REIT resale keeps the verified initial tax and special amount separate',()=>{
 const approved={...supervised,certification:'approved',followup:'current',conditionalTax:120000};
 const r=reitSupervisedResale(approved);
 assert.equal(r.status,'conditional');
 assert.equal(r.special,300000);
 assert.equal(r.initial,120000);
 assert.equal(reitSupervisedResale({...approved,followup:'missing'}).status,'special');
 assert.equal(reitSupervisedResale({...approved,followup:'missing'}).initial,null);
});

const listed={transfer:'2020-02-29',reviewDate:'2025-04-01',units:1000,confirmed:true};

test('A listed REIT transfer uses actual proceeds before 60 months and pauses on a same-day actual sale',()=>{
 assert.deepEqual(reitListedTransfer({...listed,saleDate:'2025-02-27',saleProceeds:15000}),
  {status:'actual-sale',end:'2025-02-28',event:'2025-02-27',proceeds:15000});
 assert.deepEqual(reitListedTransfer({...listed,saleDate:'2025-02-28'}),{status:'boundary',end:'2025-02-28'});
 assert.equal(reitListedTransfer({...listed,reviewDate:'2025-02-27'}).status,'open');
 assert.equal(reitListedTransfer({...listed,transfer:'2023-06-08'}).status,'outside-window');
});

test('Deemed proceeds use exactly 30 trading-day closes and provide a reference for a later sale',()=>{
 const prices=Array.from({length:30},(_,i)=>i+1);
 const r=reitListedTransfer({...listed,prices,saleDate:'2025-03-03'});
 assert.deepEqual(r,{status:'deemed-sale',end:'2025-02-28',event:'2025-02-28',average:15.5,proceeds:15500,reacquisitionDate:'2025-02-28'});
 assert.equal(reitListedTransfer(listed).status,'prices-needed');
 assert.throws(()=>reitListedTransfer({...listed,prices:prices.slice(1)}),/30 verified/);
 assert.throws(()=>reitListedTransfer({...listed,prices,confirmed:false}),/historical transfer/);
});

const founder={purchase:'2025-02-27',shareConsideration:1e6,otherConsideration:1e6,
 propertyValue:2e6,propertyForShares:950000,ordinaryTaxOnOther:63000,listing:'pending',confirmed:true};

test('Founder transfer uses the whole property at 50% and the verified property allocation one agora above',()=>{
 const boundary=reitFounderTransfer(founder);
 assert.equal(boundary.split,false);
 assert.equal(boundary.initial,10000);
 assert.equal(boundary.propertyForShares,950000);
 const split=reitFounderTransfer({...founder,otherConsideration:1e6+.01});
 assert.equal(split.split,true);
 assert.equal(split.reducedBase,950000);
 assert.equal(split.ordinaryBase,1050000);
 assert.equal(split.initial,67750);
});

test('A missed REIT listing compares verified ordinary full tax with the whole initial amount',()=>{
 const split={...founder,otherConsideration:1100000,listing:'missed',ordinaryTaxOnAll:120000};
 const r=reitFounderTransfer(split);
 assert.equal(r.additional,52250);
 assert.equal(r.indexationStarts,'2025-02-27');
 assert.equal(reitFounderTransfer({...split,ordinaryTaxOnOther:null}).additional,null);
 assert.throws(()=>reitFounderTransfer({...split,ordinaryTaxOnAll:60000}),/reconcile/i);
});

const purchaseTax={purchase:'2026-06-30',reviewDate:'2031-06-30',value:2e6,ordinaryTax:120000,
 listing:'met',shortHolding:'met',conversionReference:'2031-06-30',confirmed:true};

test('REIT purchase-tax difference becomes calculable once a verified trigger appears',()=>{
 const open=reitPurchaseTax(purchaseTax);
 assert.equal(open.reduced,10000);
 assert.equal(open.status,'pending');
 assert.equal(open.principal,null);
 const late=reitPurchaseTax({...purchaseTax,reviewDate:'2031-07-01'});
 assert.equal(late.conditions.conversion,'failed');
 assert.equal(late.principal,110000);
 assert.equal(late.indexationStarts,'2026-06-30');
 assert.equal(reitPurchaseTax({...purchaseTax,productive:'2031-06-30'}).status,'no-trigger');
});

test('REIT listing or short holding can independently trigger a difference',()=>{
 const p={...purchaseTax,alreadyProductive:true,conversionReference:''};
 assert.equal(reitPurchaseTax({...p,listing:'failed',shortHolding:'pending'}).principal,110000);
 assert.equal(reitPurchaseTax({...p,shortHolding:'failed',ordinaryTax:null}).status,'difference');
 assert.throws(()=>reitPurchaseTax({...p,listing:'failed',ordinaryTax:9999.99}),/ordinary acquisition-date tax/);
 assert.throws(()=>reitPurchaseTax({...purchaseTax,productive:'2031-07-01'}),/income-producing date/);
});

const shareLoss={saleYear:2026,transferYear:2026,loss:2500,usedElsewhere:700,attributed:1000,
 depreciation:250,irregular:300,alreadyTaxed:200,confirmed:true};

test('REIT share loss uses eligible taxable distributions and depreciation without counting irregular income or taxed dividends',()=>{
 assert.deepEqual(reitShareLoss(shareLoss),{sameYear:true,available:1800,eligible:1250,applied:1250,
  remainingLoss:550,remainingAttributed:0,irregular:300,alreadyTaxed:200});
 const limited=reitShareLoss({...shareLoss,usedElsewhere:1800});
 assert.equal(limited.applied,700);
 assert.equal(limited.remainingAttributed,550);
});

test('REIT share loss is unavailable against another year and rejects duplicate loss use',()=>{
 const otherYear=reitShareLoss({...shareLoss,transferYear:2025});
 assert.equal(otherYear.applied,0);
 assert.equal(otherYear.remainingLoss,1800);
 assert.throws(()=>reitShareLoss({...shareLoss,usedElsewhere:2500.01}),/cannot exceed/);
 assert.throws(()=>reitShareLoss({...shareLoss,confirmed:false}),/same fund/);
});

test('REIT required distributions use separate annual and property-gain bases and calendar references',()=>{
 const result=reitDistributionTests({year:2024,taxableIncome:1000,exemptIncome:100,nondeductibleExpenses:50,annualTransferred:900,
  sale:{kind:'appreciation',date:'2024-02-29',gain:600,exception:200,transferred:350},
  depreciation:{amount:70,date:'2025-04-30'},confirmed:true});
 assert.deepEqual(result.annual,{minimum:945,transferred:900,difference:45,date:'2025-04-30',base:1050});
 assert.deepEqual(result.property,{minimum:400,transferred:350,difference:50,date:'2025-02-28',gain:600,exception:200});
 assert.deepEqual(result.optional,{amount:70,date:'2025-04-30',within:true});
});

test('REIT annual rounding and the property exchange exception do not affect the depreciation calendar',()=>{
 const p={year:2025,taxableIncome:1.01,exemptIncome:0,nondeductibleExpenses:0,annualTransferred:.90,confirmed:true};
 assert.equal(reitDistributionTests(p).annual.minimum,.91);
 assert.equal(reitDistributionTests({...p,taxableIncome:-1}).annual.minimum,0);
 assert.equal(reitDistributionTests({...p,depreciation:{amount:4,date:'2026-05-01'}}).optional.within,false);
 assert.throws(()=>reitDistributionTests({...p,sale:{kind:'capital',date:'2025-02-28',gain:10,exception:1,transferred:0}}),/only reduce eligible/);
});

const assets={date:'2026-06-30',listedOn:'2026-06-30',confirmed:true,ordinaryProperty:160e6,rentalHousing:120e6,
 israeliProperty:210e6,constructionValue:80e6,paidConstructionCost:80e6,financialAssets:20e6,issueProceeds:20e6,
 otherAssets:20e6,loans:216e6};

test('REIT asset and borrowing comparisons include equality and keep the two subsets separate',()=>{
 const r=reitAssetTests(assets);
 const rows=Object.fromEntries(r.rows.map(row=>[row.id,row]));
 assert.equal(r.total,400e6);
 assert.equal(rows.permitted.amount,380e6);
 assert.equal(rows['listed-share'].amount,300e6);
 assert.equal(rows.borrowing.limit,216e6);
 assert.ok(r.rows.every(row=>row.pass));
 assert.equal(reitAssetTests({...assets,loans:216e6+1}).rows.at(-1).pass,false);
 assert.throws(()=>reitAssetTests({...assets,issueProceeds:20e6+1}),/already included/);
});

test('REIT test separates construction valuation from paid cost and checks listing at the snapshot',()=>{
 const r=reitAssetTests({...assets,listedOn:'2026-07-01',paidConstructionCost:80e6+1,loans:undefined});
 assert.equal(r.listed,false);
 assert.deepEqual(r.rows.map(row=>row.pass),[false,null,true]);
 assert.throws(()=>reitAssetTests({...assets,date:'2026-06-29'}),/30 June or 31 December/);
});

test('REIT acquisitions and conversion dates have separate cutoffs',()=>{
 const p={purchase:'2033-12-31',confirmed:true};
 assert.equal(reitRentalHousingDates({...p,purchase:'2034-01-01'}).status,'outside-window');
 assert.equal(reitRentalHousingDates({...p,purchase:'2016-06-06'}).status,'outside-window');
 const r=reitRentalHousingDates({...p,productive:'2036-02-29'});
 assert.equal(r.baseReference,'2038-12-31');
 assert.equal(r.withinReference,true);
 assert.equal(r.ends,'2036-02-29');
 assert.equal(reitRentalHousingDates({...p,productive:'2039-01-01'}).withinReference,false);
});

test('REIT transition and documented extensions use independent conditions',()=>{
 const p={purchase:'2024-02-29',confirmed:true};
 assert.equal(reitRentalHousingDates(p).status,'verify-transition');
 assert.equal(reitRentalHousingDates({...p,priorPeriodOpen:false}).status,'prior-rules');
 const timely={...p,priorPeriodOpen:true,rightsFiled:'2026-02-28'};
 assert.equal(reitRentalHousingDates(timely).baseReference,'2031-02-28');
 assert.equal(reitRentalHousingDates({...timely,rightsFiled:'2026-03-01'}).baseYears,5);
 assert.equal(reitRentalHousingDates({...p,priorPeriodOpen:true,areaVerified:true}).baseYears,7);
 assert.throws(()=>reitRentalHousingDates({...timely,approvedUntil:'2034-03-01'}),/extension limit/);
 const approved=reitRentalHousingDates({...timely,approvedUntil:'2034-03-01',above250Verified:true});
 assert.equal(approved.reference,'2034-03-01');
 assert.equal(approved.outerReference,'2038-02-28');
});
test('Independent constructed REIT payment gives 3680 withholding and 6320 cash, without final tax',()=>{const r=calc();assert.equal(r.gross,10000);assert.equal(r.withholding,3680);assert.equal(r.cash,6320);assert.deepEqual(r.components.map(c=>c.withholding),[1880,600,500,700]);assert.equal(r.finalAnnualTax,null);assert.equal(r.refundOrDebt,null);assert.equal(r.fundTax,null);assert.equal(r.eligibilityDetermined,false);});
test('Each verified income source uses its own reference withholding and no cross-source offsets',()=>{for(const [kind,expected] of [['ordinary',470],['rental',200],['capital',250],['irregular',700]]){const p=Object.fromEntries(Object.keys(REIT_RATES).map(k=>[k,k===kind?1000:0]));const r=calc(p);assert.equal(r.withholding,expected);assert.equal(r.cash,1000-expected);}});
test('Zero distributions do not create negative cash or a refund',()=>{const r=calc({ordinary:0,rental:0,capital:0,irregular:0});assert.equal(r.gross,0);assert.equal(r.cash,0);assert.equal(r.withholding,0);});
test('Both confirmations are strict booleans and the supported year is explicit',()=>{for(const k of ['classificationVerified','holderScopeVerified'])for(const value of [false,1,'true',null,undefined])assert.throws(()=>calc({[k]:value}));for(const year of [2025,2027,'2026',null])assert.throws(()=>calc({year}));});
test('Bad or missing gross components fail explicitly',()=>{for(const k of Object.keys(REIT_RATES))for(const v of [-1,NaN,Infinity,'100',null,undefined,1e9+1])assert.throws(()=>calc({[k]:v}));assert.doesNotThrow(()=>calc({ordinary:1e9}));});
test('Fractional components preserve precision and input records remain untouched',()=>{const p={year:2026,classificationVerified:true,holderScopeVerified:true,ordinary:123.456789,rental:234.567891,capital:345.678912,irregular:456.789123},before={...p},r=reitWithholding(p);assert.deepEqual(p,before);assert.equal(r.components[0].withholding,123.456789*.47);assert.equal(r.withholding,p.ordinary*.47+p.rental*.20+p.capital*.25+p.irregular*.70);assert.equal(r.cash,r.gross-r.withholding);});
test('Amounts conserve gross across independent source sweeps and do not mutate rate constants',()=>{for(const n of [0,.01,1,99.999,1e6,1e9]){const r=calc({ordinary:n,rental:n,capital:n,irregular:n});assert.equal(r.gross,4*n);assert.ok(Math.abs(r.cash+r.withholding-r.gross)<=Number.EPSILON*Math.max(r.gross,1)*4);assert.ok(r.cash>=0);}assert.throws(()=>{REIT_RATES.irregular=.60;});});
test('All fourteen REIT sections have scoped guides and retain all comprehensive pending flags',async()=>{const p=await json('research/ordinance/coverage-plan.json'),pages=await json('research/ordinance/official-pages.json');assert.equal(Object.keys(REIT_EXPLANATIONS).length,14);for(const [n,g] of Object.entries(REIT_EXPLANATIONS)){const e=p.entries.find(e=>e.number===n);assert.equal(e.orientation,'scoped-section-explanation');assert.equal(e.sourceReconciliation.status,'incomplete');for(const flag of ['comprehensiveLegalReview','comprehensiveEffectiveDateReview','comprehensiveRegulationsReview'])assert.equal(e[flag],'pending');assert.ok(pages[g.pdfPage-1].includes('64'));assert.ok(e.tools.some(t=>t.route.startsWith('investments/reit/')));}assert.equal(SECTION_GUIDES['64א5'].status,'partial');assert.equal(SECTION_GUIDES['64א3'].status,'partial');assert.equal(READING_PATHS.find(p=>p.id==='reit').sections.length,14);});
test('Source inventory preserves exact bytes, publication years and official-versus-mirror provenance',async()=>{const s=await json('research/reit/sources.json');for(const d of s.documents){const b=await readFile(new URL('../research/reit/'+d.file,import.meta.url));assert.equal(b.length,d.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),d.sha256);assert.ok(d.readPages.every(p=>p>0&&p<=d.pages));}assert.equal(s.documents[0].date,'2018-02-18');assert.equal(s.documents[0].hosting,'official');assert.ok(s.documents.slice(1).every(d=>d.hosting.startsWith('third-party-mirror')));assert.equal(s.documents[1].pages,2);assert.equal(s.documents[2].pages,1);});
test('Current amendment and position text support the updated chapter distinctions',async()=>{const p=await json('research/reit/amendment285-gazette-mirror-pages.json'),position=await json('research/reit/position05-2026-mirror-pages.json');assert.match(p[0],/2033/);assert.match(p[0],/20%/);assert.match(p[0],/250/);assert.match(p[1],/טרם/);assert.match(position[0],/05\/2026/);assert.match(position[0],/לפני מכירת/);assert.match(REIT_EXPLANATIONS['64א2'].paragraphs.join(' '),/2033/);assert.match(REIT_EXPLANATIONS['64א7ב'].paragraphs.join(' '),/separately from the rental acquisition window ending in 2033/);});
test('Circular withholding distinctions independently support the selected components and loss exclusions',async()=>{const p=await json('research/reit/circular04-2018-pages.json');assert.match(p[23],/70%/);assert.match(p[25],/20%/);assert.match(p[27],/60%/);assert.match(p[29],/הפסד/);assert.match(REIT_EXPLANATIONS['64א8'].limits,/exhausting applicable same-year offsets/);});
test('UI routes, stale-result clearing, source limits and precise CSV remain connected',async()=>{const ui=await read('dist/reit-workspace.mjs'),app=await read('dist/app.mjs'),invest=await read('dist/investment-workspace.mjs');assert.match(ui,/current=null/);assert.match(ui,/\.checked=false/);assert.match(ui,/addEventListener\('reset',clear\)/);assert.match(ui,/not an official worked example/);assert.match(ui,/third-party mirror of the Tax Authority document/);assert.match(ui,/gazette-amendment-285.pdf#page=2/);assert.match(ui,/followup-historical-reit-gazette2933.pdf#page=171/);assert.match(ui,/no historic split/);assert.match(ui,/c\.gross,c\.rate,c\.withholding,c\.cash/);assert.doesNotMatch(ui,/toFixed/);assert.match(ui,/String\(v\)/);assert.match(app,/bindReitWorkspace\(\)/);assert.match(invest,/const subsection=location.hash.split\('\/'\)\[2\]/);assert.match(invest,/if\(mode==='reit'\)setReitTopic\(subsection\)/);});
