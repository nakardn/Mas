import test from 'node:test';import assert from 'node:assert/strict';import{readFile}from'node:fs/promises';import{createHash}from'node:crypto';
import {prizeSplit,prizeLedger,prizeCSV}from'../dist/prizes.mjs';import{SECTION_GUIDES,READING_PATHS}from'../dist/ordinance-content.mjs';import{EXEMPTION_CLAUSES}from'../dist/exemption-catalog.mjs';import{findForms}from'../dist/planning.mjs';import{FORMS}from'../dist/data.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`),unit=(o={})=>({id:'A',label:'Award A',source:'israel',kind:'cash',gross:50000,shareNumerator:1,shareDenominator:1,capitalClass:'unreviewed',israeliWithholding:0,foreignTax:0,...o}),run=(o={})=>prizeLedger({units:[unit()],recordsVerified:true,scopeVerified:true,groupingVerified:true,...o});
test('the actual2025TaxAuthority example reproduces17680exempt and32320taxable, then computes the35%component',()=>{const r=run({year:2025});assert.equal(r.exempt,17680);assert.equal(r.taxable,32320);assert.equal(r.baseTax,11312);assert.equal(r.annual,null);assert.equal(r.finalTax,null);assert.equal(r.refund,null);});
test('2013 reproduces the official taper example and keeps annual additional tax out of payer withholding', () => {
  const example=prizeSplit({year:2013,gross:70000});
  assert.equal(example.exempt,51440);
  assert.equal(example.taxable,18560);
  assert.equal(example.baseTax,4640);
  assert.equal(prizeSplit({year:2013,gross:60720}).taxable,0);
  assert.equal(prizeSplit({year:2013,gross:121440}).exempt,0);
  const result=run({year:2013,units:[unit({gross:1_000_000,israeliWithholding:250000})],
    baseline:{total:0,verified:true},withholdingReferenceVerified:true});
  near(result.annual.generalIncrement,3768.80);
  assert.equal(result.withholdingReference.expected,250000);
  assert.equal(result.withholdingReference.threshold,null);
  assert.equal(result.withholdingReference.difference,0);
  assert.equal(result.reporting.incomeItem,24);
  assert.equal(result.reporting.incomeFields,'227');
  assert.equal(result.reporting.withholdingItem,77);
  assert.equal(result.reporting.withholdingField,'040');
  assert.match(prizeCSV(result),/25% base/);
  assert.doesNotMatch(prizeCSV(result),/Historical payer withholding|Payer comparison · payment threshold/);
});
test('2017–2022 use each year’s distinct prize exemption and §121B threshold', () => {
  for(const [year,ceiling,exempt,threshold] of [
    [2017,49320,48640,640000],[2018,49560,49120,641880],[2019,30500,11000,649560],
    [2020,30600,11200,651600],[2021,30360,10720,647640],[2022,31200,12400,663240],
  ]) {
    assert.equal(prizeSplit({year,gross:ceiling}).taxable,0);
    assert.equal(prizeSplit({year,gross:2*ceiling}).exempt,0);
    const result=run({year,baseline:{total:threshold-100,verified:true}});
    assert.equal(result.exempt,exempt);
    near(result.baseTax,(50000-exempt)*.35);
    near(result.annual.generalIncrement,(50000-exempt-100)*.03);
    assert.equal(result.annual.capitalIncrement,0);
    const payer=run({year,units:[unit({gross:1000000})],withholdingReferenceVerified:true}).withholdingReference;
    assert.equal(payer.threshold,threshold);
    near(payer.expected,350000+(1000000-threshold)*.03);
  }
});
test('both supported years use33840with the published inclusive threshold instruction',()=>{for(const year of [2025,2026]){const r=prizeSplit({year,gross:33840});assert.equal(r.exempt,33840);assert.equal(r.taxable,0);assert.equal(r.exactCeiling,true);}assert.throws(()=>prizeSplit({year:2027,gross:50000}),/Supported/);});
test('2014–2016 use their year’s ceiling, 30% base rate and 2% annual additional tax', () => {
  for(const [year,ceiling,annualThreshold] of [[2014,50000,811560],[2015,49920,810720],[2016,49560,803520]]) {
    assert.equal(prizeSplit({year,gross:ceiling}).taxable,0);
    assert.equal(prizeSplit({year,gross:2*ceiling}).exempt,0);
    const result=run({year,units:[unit({gross:70000,israeliWithholding:500})],baseline:{total:annualThreshold-100,verified:true}});
    const taxable=2*(70000-ceiling);
    assert.equal(result.rate,.30);
    near(result.baseTax,taxable*.30);
    assert.equal(result.annual.before.generalRate,.02);
    near(result.annual.generalIncrement,(taxable-100)*.02);
    assert.equal(result.israeliWithholding,500);
    assert.throws(()=>run({year,withholdingReferenceVerified:true}),/unavailable for 2014–2016/);
    assert.match(prizeCSV(result),/earlier text of regulation 2 specifies 25% withholding/);
    assert.match(prizeCSV(result),/2015 payroll booklet lists 30% withholding/);
    assert.match(prizeCSV(result),/2% additional-tax charge after the assessment was reopened/);
  }
  assert.doesNotMatch(prizeCSV(run({year:2017})),/Historical payer withholding/);
});
test('the taper immediately above the ceiling doubles taxable value and has a70%marginal base component',()=>{const r=prizeSplit({gross:33841});assert.equal(r.exempt,33839);assert.equal(r.taxable,2);assert.equal(r.baseTax,.7);const a=prizeSplit({gross:50000}),b=prizeSplit({gross:50001});near(b.baseTax-a.baseTax,.7);});
test('at twice the ceiling the exemption is zero and the whole unit is taxable',()=>{for(const gross of [67680,67681,100000]){const r=prizeSplit({gross});assert.equal(r.exempt,0);assert.equal(r.taxable,gross);near(r.baseTax,gross*.35);}const a=prizeSplit({gross:67680}),b=prizeSplit({gross:67681});near(b.baseTax-a.baseTax,.35);});
test('one shared90000unit is tested before a one-third ownership allocation',()=>{const r=run({units:[unit({gross:90000,shareNumerator:1,shareDenominator:3})]});assert.equal(r.rows[0].full.taxable,90000);assert.equal(r.gross,30000);assert.equal(r.exempt,0);assert.equal(r.taxable,30000);assert.equal(r.baseTax,10500);});
test('genuinely distinct30000units do not lose their exemptions merely because the annual sum exceeds the ceiling',()=>{const r=run({units:[unit({gross:30000}),unit({id:'B',label:'Separate award B',gross:30000})]});assert.equal(r.gross,60000);assert.equal(r.exempt,60000);assert.equal(r.baseTax,0);});
test('shared-unit component totals conserve gross, exemption, taxable value and base tax across owners',()=>{const whole=prizeSplit({gross:50000}),owners=[1,2].map(n=>run({units:[unit({shareNumerator:n,shareDenominator:3})]}));for(const k of ['gross','exempt','taxable','baseTax'])near(owners.reduce((s,r)=>s+r[k],0),whole[k]);});
test('an eligible allocated17(11)expense reduces the selected annual prize base exactly once',()=>{const r=run({filingExpense:1320,expenseVerified:true});assert.equal(r.taxableBeforeExpense,32320);assert.equal(r.taxable,31000);assert.equal(r.baseTax,10850);assert.throws(()=>run({filingExpense:1}),/17\(11\)/);assert.throws(()=>run({filingExpense:32321,expenseVerified:true}),/cannot exceed/);});
test('recorded withholding and foreign tax do not reduce gross value, the taper or a declared refund',()=>{const r=run({units:[unit({israeliWithholding:12000,foreignTax:3000})]});assert.equal(r.baseTax,11312);assert.equal(r.taxable,32320);assert.equal(r.israeliWithholding,12000);assert.equal(r.foreignTax,3000);assert.equal(r.foreignCredit,null);assert.equal(r.refund,null);});
test('the 2026 payer comparison reproduces the published million-shekel cash-prize example', () => {
  const result = run({year:2026,withholdingReferenceVerified:true,units:[unit({gross:1000000,israeliWithholding:363922})]});
  const check = result.withholdingReference;
  assert.equal(check.base,350000);
  near(check.general,8353.2);
  near(check.capital,5568.8);
  assert.equal(check.expected,363922);
  assert.equal(check.difference,0);
  assert.equal(result.selectedTaxComponent,350000);
  assert.equal(result.finalTax,null);
  assert.ok(prizeCSV(result).includes('"Payer comparison · expected withholding","363922"'));
});
test('payer withholding follows the tax year and stays separate from return expenses and annual taxes', () => {
  const prize=unit({gross:1000000,capitalClass:'nonpersonal',israeliWithholding:350000});
  for (const [year,threshold] of [[2023,698280],[2024,721560]]) {
    const {withholdingReference:check}=run({year,units:[prize],withholdingReferenceVerified:true});
    assert.equal(check.threshold,threshold);
    near(check.expected,350000+(1000000-threshold)*.03);
    assert.equal(check.capital,0);
  }
  const result=run({year:2025,units:[prize],withholdingReferenceVerified:true,filingExpense:1000,expenseVerified:true,
    baseline:{total:800000,capital:0,verified:true}});
  assert.equal(result.withholdingReference.expected,363922);
  assert.equal(result.withholdingReference.difference,-13922);
  assert.equal(result.baseTax,349650);
  near(result.annual.generalIncrement,29970);
  for(const gross of [33840,50000,721560]) {
    const {withholdingReference:check}=run({withholdingReferenceVerified:true,units:[unit({gross})]});
    assert.equal(check.expected,prizeSplit({gross}).baseTax);
  }
});
test('the payer comparison is optional and requires one qualified cash award with a consistent classification', () => {
  assert.equal(run().withholdingReference,null);
  for (const units of [[unit({kind:'noncash'})],[unit({shareDenominator:2})],[unit({source:'foreign'})],[unit(),unit({id:'B'})]]) {
    assert.throws(()=>run({units,withholdingReferenceVerified:true}),/single Israeli cash prize/);
  }
  assert.throws(()=>run({recipient:'nonresident',withholdingReferenceVerified:true}),/single Israeli cash prize/);
  assert.throws(()=>run({units:[unit({capitalClass:'personal'})],withholdingReferenceVerified:true}),/conflicting classification/);
});
test('2025 domestic Form 1301 preparation separates the taxable share from recorded Israeli withholding', () => {
  const result = run({year:2025, units:[unit({shareNumerator:1,shareDenominator:2,israeliWithholding:5600})]});
  assert.equal(result.reporting.taxableForReview,16160);
  assert.equal(result.reporting.incomeItem,26);
  assert.equal(result.reporting.incomeFields,'227 / 286 / 346');
  assert.equal(result.reporting.withholdingField,'040');
  assert.equal(result.reporting.recordedWithholdingForReview,5600);
  assert.equal(result.reporting.certificate,'0806 / 0857');
  assert.equal(result.filingRequired,null);
  assert.ok(prizeCSV(result).includes('"Recorded Israeli prize withholding to reconcile with certificate","5600"'));
});
test('the prize form preview is year- and source-specific and holds a filing expense for review', () => {
  assert.equal(run({year:2026}).reporting,null);
  assert.equal(run({year:2025,recipient:'nonresident'}).reporting,null);
  assert.equal(run({year:2025,units:[unit({source:'foreign'})]}).reporting.foreignAnnex.taxableForReview,32320);
  assert.equal(run({year:2025,units:[unit({foreignTax:1})]}).reporting,null);
  const result = run({year:2025,filingExpense:1000,expenseVerified:true});
  assert.equal(result.taxable,31320);
  assert.equal(result.reporting.taxableForReview,null);
});
test('Appendix D separates foreign prize income, local withholding and recorded foreign tax across supported returns', () => {
  for (const [year, expected, incomeItem, withholdingItem] of [
    [2016,440,26,82],
    [2017,680,27,83],[2018,440,26,82],[2019,19500,26,81],
    [2020,19400,27,83],[2021,19640,27,83],[2022,18800,27,82],
    [2023,17240,26,82],[2024,16160,26,83],[2025,16160,26,87],
  ]) {
    const units = [
      unit({gross:100000,israeliWithholding:35000}),
      unit({id:'B',source:'foreign',shareDenominator:2,foreignTax:2750}),
    ];
    const result = run({year,units});
    const {reporting} = result;
    assert.equal(reporting.incomeItem,incomeItem);
    assert.equal(reporting.incomeFields,'227 / 286 / 346');
    assert.equal(reporting.withholdingItem,withholdingItem);
    assert.equal(reporting.withholdingField,'040');
    assert.equal(reporting.formMirror,[2017,2019].includes(year));
    assert.equal(reporting.taxableForReview,100000+expected);
    assert.equal(reporting.recordedWithholdingForReview,35000);
    assert.equal(reporting.foreignAnnex.taxableField,'427');
    assert.equal(reporting.foreignAnnex.taxableForReview,expected);
    assert.equal(reporting.foreignAnnex.foreignTaxField,'416');
    assert.equal(reporting.foreignAnnex.recordedTaxForReview,2750);
    assert.equal(reporting.foreignAnnex.returnTotalField,'290');
    assert.equal(reporting.foreignAnnex.mirror,[2016,2017].includes(year));
    const annexEdition=year===2016?'1324%20-%202016':year===2018?'1324_18':year===2017?'1324_2017':`1324-${year}`;
    assert.match(reporting.foreignAnnex.url,new RegExp(`${annexEdition}(?:%20)?\\.pdf$`));
    assert.equal(result.foreignCredit,null);
    assert.equal(result.baseTax,(100000+expected)*(year===2016?.30:.35));
    assert.ok(prizeCSV(result).includes('"Form 1324 recorded foreign tax · field 416","2750"'));
    assert.ok(prizeCSV(result).includes(`"Selected taxable prize amount for item ${incomeItem} review","${100000+expected}"`));
  }
});
test('2014 and 2015 provide verified Form 1301 fields and point to the correct archive for foreign prizes', () => {
  for(const [year,withholdingItem,chapter] of [[2014,80,5],[2015,81,4]]){
    const result=run({year,units:[unit({source:'foreign',foreignTax:2750})]});
    const {reporting}=result;
    assert.equal(reporting.incomeItem,26);
    assert.equal(reporting.incomeFields,'227 / 286 / 346');
    assert.equal(reporting.withholdingItem,withholdingItem);
    assert.equal(reporting.withholdingField,'040');
    assert.equal(reporting.formMirror,year===2014);
    assert.equal(reporting.foreignAnnex,null);
    assert.equal(new URL(reporting.foreignAnnexArchive).searchParams.get('chapterIndex'),String(chapter));
    assert.equal(run({year}).reporting.foreignAnnexArchive,null);
    assert.ok(prizeCSV(result).includes(reporting.foreignAnnexArchive));
  }
});
test('Appendix D preserves the foreign tax record while reviewing expense allocation and keeps pure domestic rows out', () => {
  const units = [unit({source:'foreign',foreignTax:2750})];
  const result = run({year:2025,units,filingExpense:1000,expenseVerified:true});
  assert.equal(result.reporting.taxableForReview,null);
  assert.equal(result.reporting.foreignAnnex.taxableForReview,null);
  assert.equal(result.reporting.foreignAnnex.recordedTaxForReview,2750);
  assert.equal(run({year:2025}).reporting.foreignAnnex,null);
  assert.equal(run({year:2026,units}).reporting,null);
});
test('the 2023 Authority example uses its own exemption ceiling and the 2024 ceiling differs', () => {
  const older = prizeSplit({year:2023,gross:50000});
  assert.equal(older.ceiling,32760);
  assert.equal(older.exempt,15520);
  assert.equal(older.taxable,34480);
  assert.equal(older.baseTax,12068);
  assert.equal(prizeSplit({year:2023,gross:32760}).taxable,0);
  assert.equal(prizeSplit({year:2023,gross:65520}).exempt,0);
  const newer = prizeSplit({year:2024,gross:50000});
  assert.equal(newer.ceiling,33840);
  assert.equal(newer.taxable,32320);
});
test('2023 and 2024 add only the 3% layer and export the matching withholding item and form', () => {
  for (const [year, threshold, withholdingItem] of [[2023,698280,82],[2024,721560,83]]) {
    const result = run({year,baseline:{total:threshold-10000,verified:true}});
    assert.equal(result.annual.before.threshold,threshold);
    near(result.annual.increment,(result.taxable-10000)*.03);
    assert.equal(result.annual.capitalIncrement,0);
    assert.equal(result.rows[0].capitalClass,null);
    assert.equal(result.reporting.incomeItem,26);
    assert.equal(result.reporting.withholdingItem,withholdingItem);
    assert.ok(prizeCSV(result).includes(`"${year} Form 1301 item ${withholdingItem} field","040"`));
    assert.ok(result.reporting.formUrl.endsWith(`1301-${year}.pdf`));
    const withCapital = run({year,baseline:{total:1000000,capital:900000,verified:true},
      units:[unit({capitalClass:'nonpersonal'})]});
    assert.equal(withCapital.annual.capitalIncrement,0);
  }
});
test('noncash awards are valued by supplied records rather than treated as cash take-home',()=>{const r=run({units:[unit({kind:'noncash',gross:100000})]});assert.equal(r.rows[0].kind,'noncash');assert.equal(r.baseTax,35000);assert.equal(r.finalTax,null);});
test('resident foreign-source units are supported; a nonresident foreign-source unit is not silently assigned zero tax',()=>{assert.equal(run({units:[unit({source:'foreign'})]}).baseTax,11312);assert.equal(run({recipient:'nonresident'}).baseTax,11312);assert.throws(()=>run({recipient:'nonresident',units:[unit({source:'foreign'})]}),/outside/);});
test('a constructed million-shekel nonpersonal prize adds to each disjoint annual base once',()=>{const r=run({units:[unit({gross:1000000,capitalClass:'nonpersonal'})],baseline:{total:300000,capital:0,verified:true}});assert.equal(r.annual.after.totalTaxable,1300000);assert.equal(r.annual.after.capitalTaxable,1000000);near(r.annual.generalIncrement,17353.2);near(r.annual.capitalIncrement,5568.8);near(r.annual.increment,22922);near(r.selectedTaxComponent,372922);});
test('verified other personal-exertion prize income affects the3%base but not the2%capital-source subset',()=>{const r=run({units:[unit({gross:1000000,capitalClass:'personal'})],baseline:{total:300000,capital:0,verified:true}});assert.equal(r.annual.after.capitalTaxable,0);assert.equal(r.annual.capitalIncrement,0);near(r.selectedTaxComponent,367353.2);});
test('additional-tax increments remove preexisting baseline additional tax rather than count it again',()=>{const r=run({units:[unit({gross:100000,capitalClass:'nonpersonal'})],baseline:{total:900000,capital:800000,verified:true}});near(r.annual.increment,5000);near(r.selectedTaxComponent,40000);});
test('mixed annual classifications require a verified conserving expense allocation',()=>{const units=[unit({gross:100000,capitalClass:'nonpersonal'}),unit({id:'B',label:'B',gross:50000,capitalClass:'personal'})],p={units,filingExpense:10000,expenseVerified:true,baseline:{total:800000,capital:700000,verified:true}};assert.throws(()=>run(p),/allocation/);const r=run({...p,baseline:{...p.baseline,capitalExpense:7000,feeAllocationVerified:true}});assert.equal(r.taxable,122320);assert.equal(r.annual.capitalTaxable,93000);assert.equal(r.annual.capitalExpense,7000);assert.equal(r.annual.personalExpense,3000);assert.equal(r.annual.after.totalTaxable,922320);assert.equal(r.annual.after.capitalTaxable,793000);});
test('a single reviewed basket receives the expense without a duplicated or arbitrary split',()=>{const r=run({units:[unit({gross:100000,capitalClass:'nonpersonal'})],filingExpense:1000,expenseVerified:true,baseline:{total:800000,capital:700000,verified:true}});assert.equal(r.annual.capitalExpense,1000);assert.equal(r.annual.capitalTaxable,99000);assert.equal(r.annual.after.totalTaxable,899000);});
test('unreviewed taxable classifications cannot be used in annual comparisons, while exempt units add no tax base',()=>{assert.throws(()=>run({baseline:{total:0,capital:0,verified:true}}),/classification/);const r=run({units:[unit({gross:20000})],baseline:{total:800000,capital:700000,verified:true}});assert.equal(r.annual.increment,0);});
test('missing scope/grouping, malformed ownership, duplicate IDs and invalid amounts fail before a result',()=>{for(const key of ['recordsVerified','scopeVerified','groupingVerified'])assert.throws(()=>run({[key]:false}),/Verify/);for(const o of [{shareNumerator:2,shareDenominator:1},{shareNumerator:0},{shareNumerator:1.5},{shareDenominator:1000001},{gross:NaN},{gross:0},{kind:'other'},{capitalClass:'capital'}])assert.throws(()=>run({units:[unit(o)]}));assert.throws(()=>run({units:[unit(),unit()]}),/unique/);assert.throws(()=>run({baseline:{total:0,capital:1,verified:true},units:[unit({capitalClass:'nonpersonal'})]}),/subset/);});
test('the exemption/base plot conserves every tested prize and remains monotone across both boundaries',()=>{let last=-1;for(const gross of [0,1,10000,33839.99,33840,33840.01,50000,67679.99,67680,67680.01,100000]){const r=prizeSplit({gross});near(r.exempt+r.taxable,gross);assert.ok(r.afterBaseComponent>=last);assert.ok(r.baseTax>=0&&r.baseTax<=gross);last=r.afterBaseComponent;}});
test('CSV preserves unrounded shared values, neutralizes formula labels and records source/method limits',()=>{const r=run({units:[unit({label:'=SUM(A1:A2)',shareNumerator:1,shareDenominator:3})]}),c=prizeCSV(r);assert.ok(c.includes(String(r.taxable)));assert.ok(c.includes("'=SUM(A1:A2)"));assert.ok(c.includes('Not calculated'));assert.ok(c.includes('inclusive'));assert.ok(c.includes('Full unit gross'));});
test('new routes link both charging provisions, the9(28)catalog and the appropriate official evidence guide',()=>{for(const n of ['2א','124ב']){assert.equal(SECTION_GUIDES[n].status,'partial');assert.ok(SECTION_GUIDES[n].links.some(l=>l[1]==='year-end/prizes'));}assert.equal(EXEMPTION_CLAUSES.find(c=>c.clause==='28').toolRoute,'year-end/prizes');assert.ok(READING_PATHS.some(p=>p.id==='prizes'));assert.deepEqual(findForms('prizes'),['PRIZE','1301','135','1324']);assert.ok(FORMS.some(f=>f.id==='PRIZE'&&f.source==='prizeGuide'));});

test('retained prize evidence matches its reviewed byte and SHA256 manifest',async()=>{const m=JSON.parse(await readFile(new URL('../research/prizes/sources.json',import.meta.url),'utf8'));assert.equal(m.sources.length,6);for(const s of m.sources){const b=await readFile(new URL('../'+s.path,import.meta.url));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);}assert.match(m.sources.find(s=>s.id==='order').provenance,/stale/);assert.match(m.sources.find(s=>s.id==='amendment2018').provenance,/Third-party/);});
