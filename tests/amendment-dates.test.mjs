import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { load } from 'cheerio';
import { amendmentDateRows, evidenceRows, evidenceSearchIndex, filterEvidence, validateEvidence } from '../dist/legal-evidence-model.mjs';
import { renderEvidenceHub, renderProvisionEvidence } from '../dist/ordinance-evidence.mjs';

const read = async path => JSON.parse(await readFile(new URL('../' + path, import.meta.url)));
const [law, evidence] = await Promise.all([read('dist/legal/ordinance.json'), read('dist/legal/review-records.json')]);

test('Disability and care timelines distinguish commencement, qualifying income and revised proof',()=>{
 const dates=number=>evidence.entries.find(entry=>entry.number===number).amendmentDates.events;
 const injury=dates('9').filter(row=>row.sourceId.endsWith('disability-amendment217'));
 assert.deepEqual(injury.map(({kind,when,pages})=>[kind,when,pages]),[
  ['commencement','2016-01-01',[2]],['publication','2016-01-14',[1,2]],
 ]);
 assert.match(injury[1].description,/₪300,000/);
 const reform=dates('9').filter(row=>row.sourceId.endsWith('disability-amendment257'));
 assert.deepEqual(reform.map(({kind,when,pages})=>[kind,when,pages]),[
  ['publication','2021-11-15',[1,55]],['commencement','2021-11-15',[56]],
  ['application-deadline','2021-12-01',[56]],['income-date','2022-01-01',[56]],
 ]);
 assert.match(reform[2].description,/inclusive/);
 assert.match(dates('37')[0].description,/either the taxpayer or their spouse/);
 for(const number of ['44','45']){
  const events=dates(number);
  assert.deepEqual(events.filter(row=>!row.sourceId.endsWith('care-amendment133')).map(({kind,when})=>[kind,when]),[
   ['tax-year','1995'],['publication','1996-02-29'],['publication','2017-01-10'],['publication','2017-10-03'],
  ]);
  const $=load(renderProvisionEvidence(law.entries.find(row=>row.number===number),evidence));
  assert.equal($('.law-amendment-dates a[href$="care-regulations2017.pdf#page=6"]').length,1);
 }
 const childPoints=dates('45').filter(row=>row.sourceId.endsWith('care-amendment133'));
 assert.deepEqual(childPoints.map(({kind,when,pages})=>[kind,when,pages]),[
  ['publication','2002-12-29',[42]],['commencement','2003-01-01',[49]],
 ]);
 assert.match(childPoints[0].description,/repeals §45\(b\)/);
 assert.ok(!dates('44').some(row=>row.sourceId.endsWith('care-amendment133')));
});

test('Family timelines distinguish the tax-year application, child-income changes and foster repeal', () => {
  const events = number => evidence.entries.find(entry => entry.number === number).amendmentDates.events;
  for (const number of ['64ב', '65', '66', '66א', '66ב']) {
    assert.deepEqual(events(number).slice(0, 2).map(({kind, when}) => [kind, when]), [
      ['publication', '1992-04-07'], ['tax-year', '1993'],
    ]);
    assert.deepEqual(events(number)[1].pages, [5]);
  }
  assert.equal(events('65א')[0].kind, 'file-opening-cohort');
  assert.equal(events('65א')[1].when, '1998-12-31');
  for (const number of ['65', '66']) {
    assert.deepEqual(events(number).filter(row => /^200[36]/.test(row.when)).map(row => row.when),
      ['2003-01-01', '2006-01-01']);
  }
  for (const number of ['64ב', '66', '67']) {
    assert.match(events(number).find(row=>row.when==='2014-01-01').description, /income produced/);
  }
  assert.deepEqual(events('66ב').slice(-2).map(({kind, when, pages}) => [kind, when, pages]), [
    ['publication', '2016-03-06', [1, 28]], ['commencement', '2016-12-06', [31]],
  ]);
  assert.match(events('9').find(row => row.when === '2016-03-06').description, /§9\(5א\).*§46\(a\)/);
  const $ = load(renderProvisionEvidence(law.entries.find(entry => entry.number === '66ב'), evidence));
  assert.equal($('.law-amendment-dates a[href$="foster-care-amendment218.pdf#page=31"]').length, 1);
});

test('Parent credits distinguish the temporary end date and both January 2024 starts',()=>{
  for(const number of ['40','66']){
    const entry=evidence.entries.find(row=>row.number===number);
    const events=entry.amendmentDates.events.slice(-8);
    assert.deepEqual(events.map(({kind,when})=>[kind,when]),[
      ['commencement','2022-01-01'],['publication','2022-05-18'],
      ['publication','2023-04-20'],['publication','2023-06-07'],['expiry','2023-12-31'],
      ['commencement','2024-01-01'],['commencement','2024-01-01'],['publication','2024-03-20'],
    ]);
    assert.match(events[2].description,/1 June/);
    assert.match(events[5].description,/6 through 17/);
    assert.deepEqual(events[6].pages,[6]);
    const $=load(renderProvisionEvidence(law.entries.find(row=>row.id===entry.id),evidence));
    assert.equal($('.law-amendment-dates a[href$="parent-credit-271.pdf#page=6"]').length,1);
  }
});

test('Microbusiness dates distinguish chapter commencement, turnover rules and return-year transitions', () => {
 const find=number=>evidence.entries.find(entry=>entry.number===number).amendmentDates;
 for(const number of ['87ב','87ג','87ד','87ה','87ו','87ז','134א']){
  assert.deepEqual(find(number).events.slice(0,2).map(({kind,when})=>[kind,when]),
   [['publication','2023-05-31'],['commencement','2024-01-01']]);
  assert.deepEqual(find(number).events[1].pages,[27]);
 }
 const turnover=find('87ז').events;
 assert.deepEqual(turnover.slice(2).map(({kind,when})=>[kind,when]),
  [['publication','2025-12-22'],['tax-year','2026']]);
 assert.match(turnover.at(-1).description,/may request.*2024 or 2025/);
 const threshold=find('87ב').events.find(e=>e.kind==='commencement'&&e.when==='2026-01-01');
 assert.match(threshold.description,/index published before 1 January 2025/);
 const returnEvents=find('134א').events;
 assert.deepEqual(returnEvents.slice(2).map(({kind,when})=>[kind,when]),[
  ['publication','2024-11-26'],['tax-year','2024'],['publication','2025-12-22'],
  ['tax-year','2025'],['filing-extension','2025-12-31'],
 ]);
 const $=load(renderProvisionEvidence(law.entries.find(entry=>entry.number==='134א'),evidence));
 assert.ok($('.law-amendment-dates a[href$="micro-report-gazette-11554.pdf#page=3"]').length);
 assert.ok($('.law-amendment-dates a[href$="micro-gazette-12133.pdf#page=2"]').length);
});

test('The business-notice and prize timelines link to the enacted changes and commencement', () => {
  const find = number => evidence.entries.find(entry => entry.number === number).amendmentDates;
  assert.deepEqual(find('134').events.map(({kind, when, pages}) => [kind, when, pages]), [
    ['publication', '1978-08-22', [10]], ['publication', '1980-01-31', [1]],
    ['publication', '2003-06-01', [38]], ['commencement', '2003-07-01', [45, 46]],
  ]);
  for (const number of ['2א', '4א', '124ב', '164']) {
    const timeline = find(number);
    assert.match(timeline.events[1].description, /produced or accruing/);
    assert.deepEqual(timeline.events[1].pages, [45]);
  }
  const rateChanges = find('124ב').events.filter(event => event.kind === 'commencement');
  assert.deepEqual(rateChanges.map(event => event.when), ['2003-07-01', '2014-01-01', '2017-01-01']);
  assert.match(rateChanges[1].description, /30%/);
  assert.match(rateChanges[2].description, /35%/);
  const prize = load(renderProvisionEvidence(law.entries.find(entry => entry.number === '124ב'), evidence));
  assert.equal(prize('.law-amendment-dates a[href$="followup-historical-trust-a197.pdf#page=37"]').length, 1);
  assert.equal(prize('.law-amendment-dates a[href$="followup-vocational-credit-gazette2592.pdf#page=104"]').length, 1);
  const $ = load(renderProvisionEvidence(law.entries.find(entry => entry.number === '134'), evidence));
  assert.equal($('.law-amendment-dates a[href$="gazette-1892.pdf#page=38"]').length, 1);
});

test('2026 brackets distinguish commencement from publication and the older indexation base', () => {
  const brackets = evidence.entries.find(row => row.number === '121').amendmentDates;
  assert.deepEqual(brackets.events.map(({kind, when}) => [kind, when]),
    [['commencement', '2026-01-01'], ['publication', '2026-03-31']]);
  assert.match(brackets.summary, /₪228,000 and ₪301,200/);
  const indexation = evidence.entries.find(row => row.number === '120ב').amendmentDates;
  assert.match(indexation.events.find(event => event.when === '2026-03-31').description, /1 January 2024.*1 January 2026/);
  assert.match(indexation.events.find(event => event.when === '2028-01-01').description, /unrounded 1 January 2024 amounts and the 2027 index/);
  const surcharge = evidence.entries.find(row => row.number === '121ב').amendmentDates;
  assert.equal(surcharge.events.find(event => event.kind === 'commencement').when, '2025-01-01');
  const $ = load(renderProvisionEvidence(law.entries.find(row => row.number === '121'), evidence));
  assert.equal($('.law-amendment-dates a[href$="gazette-3511.pdf#page=4"]').length, 2);
});

test('amendment date download has one row per event and preserves both source types', () => {
  const [header, ...rows] = amendmentDateRows(evidence, 'https://mas.example/#ordinance');
  assert.equal(rows.length, evidence.entries.reduce((count, row) => count + (row.amendmentDates?.events.length ?? 0), 0));
  const area = rows.filter(row => row[0] === '3א');
  const pdf = area.find(row => row[3] === '1978-08-22' && row[4] === 'Published');
  const api = area.find(row => row[3] === '1994-12-28' && row[4] === 'Commencement');
  assert.match(pdf[header.indexOf('Retained source pages')], /area-original-32\.pdf#page=1.*area-original-32\.pdf#page=2/);
  assert.match(api[header.indexOf('Official source')], /KNS_IsraelLaw/);
  assert.equal(api[header.indexOf('PDF pages')], '');
  assert.match(decodeURI(api[header.indexOf('Provision')]), /#ordinance\/סעיף_3א$/);
  const $ = load(renderEvidenceHub(evidence));
  assert.equal($('[data-evidence-download="amendment-dates"]').length, 1);
});

test('Historical locality histories distinguish publication, commencement and preserved credits', () => {
 const get=number=>evidence.entries.find(entry=>entry.number===number).amendmentDates.events;
 assert.equal(get('11א')[0].when,'2000');
 for(const number of ['11א','11ב']) {
  const events=get(number);
  assert.equal(events.at(-2).when,'2003-06-01');
  assert.equal(events.at(-1).when,'2003-07-01');
  assert.equal(events.at(-1).sourceId,'followup/historical/locality2003');
 }
 assert.match(get('11ב').at(-1).description,/Netivot and Sderot/);
});

test('Section 9 displays the former multiple-home exemption and its judicial invalidation', () => {
 const provision = law.entries.find(entry => entry.number === '9');
 const record = evidence.entries.find(entry => entry.id === provision.id);
 assert.equal(record.textStatus, 'difference');
 assert.deepEqual(record.amendmentDates.events.filter(event => event.when >= '2016-12-29').slice(0, 3).map(({kind, when}) => [kind, when]), [
  ['publication', '2016-12-29'], ['commencement', '2017-01-01'], ['judicial-decision', '2017-08-06'],
 ]);
 const finding = record.followups.find(row => row.question.includes('former §9(18ב)'));
 assert.equal(finding.result, 'supported');
 const $ = load(renderProvisionEvidence(provision, evidence));
 assert.match($('.law-amendment-dates').text(), /Court decision/);
 assert.equal($('.law-amendment-dates a[href$="multi-home-shatul-2020.pdf#page=4"]').length, 1);
});

test('collection timelines distinguish the court route from the registrar cross-reference correction', () => {
  const record = number => evidence.entries.find(entry => entry.number === number);
  assert.deepEqual(record('194').amendmentDates.events.map(event => event.when), ['1961-04-25','1975-01-31','2014-07-15']);
  assert.deepEqual(record('194א').amendmentDates.events.map(event => event.when), ['2014-08-07','2014-11-25','2023-05-31']);
  assert.match(record('194א').amendmentDates.events[1].description, /Real Estate.*VAT.*194ב to §194א/);
  const $ = load(renderProvisionEvidence(law.entries.find(entry => entry.number === '194א'), evidence));
  assert.equal($('.law-amendment-dates a[href$="followup-procedure-collection-205.pdf#page=1"]').length, 1);
  assert.equal($('.law-amendment-dates a[href$="followup-procedure-collection-205-errata.pdf#page=3"]').length, 1);
});

test('amendment dates are searchable and filterable without promoting a comprehensive review', () => {
  const selected = filterEvidence(law.entries, evidence, 'amendment-dates');
  assert.deepEqual(selected.map(entry => entry.number), ['1', '2א', '3א', '4א', '5', '8', '8א', '8ב', '8ג', '9', '11', '11א', '11ב', '13א', '14', '14א', '14ב', '15', '15א', '15ב', '16', '16ב', '16ג', '17', '20', '21', '23', '24', '25', '26', '26א', '27א', '32', '32א', '33', '35א', '37', '39ב', '40', '40ד', '44', '45', '46ג', '47ג', '48', '53א', '54', '55', '56', '57', '58', '58א', '60א', '60ב', '61', '62א', '64א1', '64א2', '64א3', '64א7א', '64ב', '65', '65א', '66', '66א', '66ב', '67', '75א', '75טז1', '75טז2', '77', '81א', '81ב', '81ג', '81ד', '81ה', '81ו', '85', '87ב', '87ג', '87ד', '87ה', '87ו', '87ז', '100א1', '100ג', '100ד', '100ה', '101א', '103', '103ג', '103ד', '103ו', '104א', '104ב', '104ג', '104ד', '105ג', '105י', '120ב', '121', '121ב', '122', '124ב', '125ג', '129ה', '131', '132א', '134', '134א', '134ב', '135', '135א1', '141א', '158ב', '158ג', '158ד', '158ה', '158ו', '159א', '160', '160א', '164', '180', '181א', '191', '193', '193א', '194', '194א', '195א', '195ב', '195ו', '195ז', '195כד', '197', '214ב', '214ג', '220ב', '223', '225', '227', '235', '240', '241', '247']);
  assert.match(evidenceSearchIndex(evidence)['סעיף_100ג'], /1995-01-01 · Transaction date threshold/);
  assert.match(evidenceSearchIndex(evidence)['סעיף_100ג'], /1995-01-01 · Commencement/);
  const rental = evidence.entries.find(entry => entry.number === '122').amendmentDates;
  assert.deepEqual(rental.events.map(({kind, when, pages}) => [kind, when, pages]), [
    ['publication', '2023-05-31', [17, 18]], ['tax-year', '2023', [18]],
  ]);
  assert.match(rental.events[1].description, /rental income received/);
  const $ = load(renderEvidenceHub(evidence));
  assert.match($('[data-evidence-filter="amendment-dates"]').text(), /146 provisions/);
  assert.ok(evidence.entries.every(entry => entry.comprehensiveEffectiveDateReview === 'pending'));
});

test('§8 distinguishes the pension payment threshold from publication and the later design amendment', () => {
  const { amendmentDates } = evidence.entries.find(entry => entry.number === '8');
  const pension = amendmentDates.events.filter(event => event.sourceId.endsWith('timing-amendment190'));
  assert.deepEqual(pension.map(({kind, when, pages}) => [kind, when, pages]), [
    ['commencement', '2011-01-01', [7]], ['publication', '2012-05-14', [2]],
  ]);
  assert.match(pension[0].description, /arrears paid from this date/);
  const designs = amendmentDates.events.filter(event => event.sourceId.endsWith('designs-law-2017'));
  assert.deepEqual(designs.map(({kind, when, pages}) => [kind, when, pages]), [
    ['publication', '2017-08-07', [1, 25]], ['commencement', '2018-08-07', [1, 28]],
  ]);
});

test('§§8א–8ג use the Amendment 54 application clause for tax year 1982', () => {
  for (const number of ['8א', '8ב', '8ג']) {
    const { amendmentDates } = evidence.entries.find(entry => entry.number === number);
    const [publication, application] = amendmentDates.events;
    assert.equal(publication.when, '1982-08-26');
    assert.equal(application.kind, 'tax-year');
    assert.equal(application.when, '1982');
    assert.equal(application.sourceId, 'followup/procedure/depreciation-amendment54');
    assert.ok(application.pages.includes(4));
    assert.match(application.description, /§18\(a\)/);
  }
});

test('§24 distinguishes the seller reacquisition application from publication and the later title change', () => {
  const record = evidence.entries.find(entry => entry.number === '24');
  const events = record.amendmentDates.events;
  assert.deepEqual(events.map(({ kind, when }) => [kind, when]), [
    ['publication', '1961-04-25'], ['publication', '1965-01-10'],
    ['publication', '1975-01-31'], ['publication', '1975-07-20'],
    ['publication', '1978-08-22'], ['publication', '1982-08-26'],
    ['tax-year', '1982'], ['publication', '2004-12-30'], ['commencement', '2005-01-01'],
  ]);
  assert.deepEqual(events[6].pages, [5]);
  assert.match(events[6].description, /sales made from tax year 1982/);
  assert.equal(events[8].sourceId, 'followup/procedure/depreciation-amendment142');
  assert.equal(record.comprehensiveEffectiveDateReview, 'pending');
});

test('Amendment 272 distinguishes the trust transition, return year and exchange commencement', () => {
  const find = number => evidence.entries.find(row => row.number === number).amendmentDates.events;
  const trustee = find('75טז2');
  assert.deepEqual(trustee.map(({kind, when}) => [kind, when]), [
    ['publication','2024-04-07'], ['residence-cohort','2026-01-01'], ['transition','2026-01-01'],
  ]);
  assert.match(trustee[0].description, /90-day.*30 April/);
  assert.match(trustee[2].description, /120-day.*before publication/);
  assert.deepEqual(find('131').at(-1).when, '2025');
  for (const number of ['214ב', '214ג']) assert.deepEqual(find(number).at(-1).when, '2024-10-01');
  const $ = load(renderProvisionEvidence(law.entries.find(row => row.number === '75טז2'), evidence));
  assert.match($('.law-date-kind[data-kind="transition"]').text(), /Transition window starts/);
  assert.equal($('.law-amendment-dates a[href$="newcomer-amendment272.pdf#page=4"]').length, 2);
});

test('Provider reporting shows the privacy start separately from the first amended reporting date', () => {
  const events = number => evidence.entries.find(row => row.number === number).amendmentDates.events;
  assert.deepEqual(events('141א').filter(event => event.kind === 'commencement').map(event => event.when),
    ['2025-08-14']);
  assert.match(events('195ב')[0].description, /no-activity penalty/);
  const [header, ...rows] = amendmentDateRows(evidence, 'https://mas.example/');
  for (const number of ['141א', '195ב']) {
    const statutory = events(number).find(event => event.kind === 'reporting-date');
    assert.equal(statutory.when, '2026-10-10');
    assert.equal(statutory.sourceId, 'followup/historical/a286-provider-reporting');
    const extension = events(number).find(event => event.kind === 'filing-extension');
    assert.equal(extension.when, '2026-12-10');
    assert.equal(extension.sourceId, 'followup/historical/provider-filing-nov2026');
    const link = evidence.sources[extension.sourceId].url;
    const $ = load(renderProvisionEvidence(law.entries.find(row => row.number === number), evidence));
    assert.equal($(`.law-amendment-dates li:has([data-kind="filing-extension"]) a[href="${link}"]`).length, 1);
    const csv = rows.find(row => row[0] === number && row[4] === 'Extended filing deadline');
    assert.equal(csv[header.indexOf('Official source')], link);
    assert.equal(csv[header.indexOf('PDF pages')], '');
  }
});

test('Section 11 keeps its separate Gazette sources and the two temporary horizons', () => {
  const entry = law.entries.find(row => row.number === '11');
  const $ = load(renderProvisionEvidence(entry, evidence));
  assert.equal($('.law-amendment-dates time[datetime="2026-01-01"]').length, 2);
  assert.equal($('.law-amendment-dates time[datetime="2027-12-31"]').length, 1);
  assert.equal($('.law-amendment-dates time[datetime="2029"]').length, 2);
  assert.match($('.law-amendment-dates').text(), /fewer than 100,000/);
  assert.equal($('.law-amendment-dates a[href$="gazette-3515.pdf#page=2"]').length, 2);
});

test('The REIT transition covers the rental-housing changes and keeps the asset test separate', () => {
  const events = number => evidence.entries.find(row => row.number === number).amendmentDates.events;
  for (const number of ['64א2', '64א7א']) {
    assert.match(events(number).find(event => event.kind === 'transition').description, /prior definition/);
  }
  assert.deepEqual(events('64א3').map(event => event.kind), ['publication']);
  assert.match(events('64א3')[0].description, /actually paid.*20%/);
  assert.match(events('32').find(event => event.sourceId.endsWith('a284-top-up-tax') && event.kind === 'commencement').description, /tax year beginning on or after/);
});

test('Amendment 280 keeps the expense payment dates separate and the recreation-pay sunset distinct', () => {
  const events = number => evidence.entries.find(row => row.number === number).amendmentDates.events;
  assert.match(events('32').find(event => event.when === '2025-08-01').description, /32\(18\).*paid/);
  assert.match(events('32').find(event => event.when === '2026-01-01').description, /32\(16א\).*payments/);
  assert.deepEqual(events('32א').filter(event => event.kind === 'commencement').map(event => event.when), ['2026-01-01']);
  assert.match(events('247').find(event => event.when === '2030-12-31').description, /payroll events are in 2025/);
});

test('Amendment 279 distinguishes the new transaction date from the selected earlier restructurings', () => {
  const entries = ['103', '103ג', '103ד', '103ו', '104א', '104ב', '104ג', '104ד', '105ג', '105י'];
  const events = number => evidence.entries.find(row => row.number === number).amendmentDates.events;
  for (const number of entries) {
    assert.equal(events(number).find(event => event.kind === 'transaction').when, '2025-05-01');
  }
  assert.deepEqual(entries.filter(number => events(number).some(event => event.kind === 'transition')),
    ['103ג', '104א', '104ב', '104ג', '105ג']);
  assert.match(events('103ג').find(event => event.kind === 'transition').description, /only paragraph \(8\)/);
  assert.match(events('104א').find(event => event.kind === 'transition').description, /notice route.*five-year period/);
});

test('The undistributed-profits reform separates profit timing from the deficiency return year', () => {
  const events = number => evidence.entries.find(row => row.number === number).amendmentDates.events;
  assert.match(events('62א').find(event => event.kind === 'commencement').description, /income produced from/);
  assert.match(events('81ב').find(event => event.kind === 'commencement').description, /profits accumulated before/);
  assert.equal(events('81ב').find(event => event.kind === 'expiry').when, '2025-11-30');
  assert.deepEqual(events('191').map(event => [event.kind, event.when]),
    [['publication', '2024-12-31'], ['tax-year', '2029']]);
});

test('the kibbutz income-tax amendment uses the January start and cites the separate insurance rule', () => {
  const entry = law.entries.find(row => row.number === '60ב');
  const $ = load(renderProvisionEvidence(entry, evidence));
  assert.match($('.law-amendment-dates time[datetime="2017-01-01"]').parent().next().text(), /1 July 2017.*National Insurance/);
  for (const page of [69, 71, 73, 78, 104]) {
    assert.equal($(`.law-amendment-dates a[href$="gazette2592.pdf#page=${page}"]`).length, 1);
  }
  const fund = evidence.entries.find(row => row.number === '58א');
  assert.match(fund.amendmentDates.remaining, /adjusted per-member ceiling separately/);
  assert.deepEqual(fund.amendmentDates.events.slice(0,4).map(({when})=>when),['1996-01-08','1996','1997','1998']);
});

test('tax ruling timeline cites the enacted fee power and the chapter’s commencement separately', () => {
  const entry = law.entries.find(row => row.number === '158ה');
  const record = evidence.entries.find(row => row.id === entry.id);
  const $ = load(renderProvisionEvidence(entry, evidence));
  assert.equal(record.amendmentDates.checked, '2026-11-14');
  assert.equal(evidence.entries.find(row => row.number === '100ג').amendmentDates.checked, '2026-11-13');
  assert.deepEqual(record.amendmentDates.events.map(({kind, when}) => [kind, when]),
    [['publication', '2005-08-10'], ['commencement', '2006-01-01']]);
  assert.equal($('.law-amendment-dates a[href$="amendment-147.pdf#page=42"]').length, 1);
  assert.equal($('.law-amendment-dates a[href$="amendment-147.pdf#page=55"]').length, 1);
  assert.match(record.amendmentDates.remaining, /verify any fee/);
});

test('the area-resident credit order starts on publication under the cited default rule', () => {
  const entry = law.entries.find(row => row.number === '48');
  const record = evidence.entries.find(row => row.id === entry.id);
  const $ = load(renderProvisionEvidence(entry, evidence));
  assert.deepEqual(record.amendmentDates.events.map(({kind, when}) => [kind, when]),
    [['publication', '1994-12-28'], ['commencement', '1994-12-28'], ['publication', '1995-04-06'], ['commencement', '1995-04-06'], ['tax-year', '2024']]);
  const registerLink = $('.law-amendment-dates a').filter((_, link) => $(link).text().includes('Open source record'));
  assert.equal(registerLink.attr('href'), 'https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_IsraelLaw(2000690)?$format=json');
  const areaDefinition = evidence.entries.find(row => row.number === '3א');
  assert.deepEqual(areaDefinition.amendmentDates.events.map(({kind, when}) => [kind, when]),
    [['publication', '1978-08-22'], ['commencement', '1978-08-22'], ['publication', '1979-04-06'],
     ['tax-year', '1989'], ['publication', '1990-02-08'], ['tax-year', '1991'],
     ['publication', '1994-12-28'], ['commencement', '1994-12-28'], ['tax-year', '1995'],
     ['publication', '2002-08-04'], ['commencement', '2003-01-01'],
     ['publication', '2016-07-05'], ['commencement', '2016-07-05']]);
  const areaLaw = law.entries.find(row => row.id === areaDefinition.id);
  const areaPage = load(renderProvisionEvidence(areaLaw, evidence));
  assert.equal(areaPage('.law-date-review time').attr('datetime'), areaDefinition.amendmentDates.checked);
  assert.deepEqual(areaPage('.law-date-kind[data-kind=tax-year]').map((_, kind) => areaPage(kind).prev().attr('datetime')).get(), ['1989', '1991', '1995']);
  assert.equal(areaPage('.law-amendment-dates a[href$="followup-historical-primary-law-commencement.pdf#page=4"]').length, 2);
  assert.equal(areaPage('.law-amendment-dates a[href$="followup-historical-area-definitions-81.pdf#page=3"]').length, 2);
  assert.equal(areaPage('.law-amendment-dates a[href$="followup-historical-area-investment-226.pdf#page=2"]').length, 1);
  const rows = evidenceRows(evidence, [entry.id]);
  const dateColumn = rows.find(row => row[0] === 'ID').indexOf('Selected amendment dates and remaining work');
  assert.match(rows.find(row => row[0] === entry.id)[dateColumn], /amendment101-register · Source record/);
  assert.equal($('.law-amendment-dates a[href$="followup-worker-gazette-start-rule.pdf#page=39"]').length, 1);
  assert.match(record.amendmentDates.remaining, /proposed repeal/);
});

test('render and export preserve the different legal meanings and link both repeal pages', () => {
  const entry = law.entries.find(row => row.number === '100ג');
  const $ = load(renderProvisionEvidence(entry, evidence));
  assert.deepEqual($('.law-date-marker time').map((_, date) => $(date).attr('datetime')).get(),
    ['1994-12-02', '1994-12-28', '1995-01-01', '1995-01-01', '1995-03-17']);
  assert.equal($('.law-amendment-dates a[href$="amendment101.pdf#page=3"]').length, 1);
  assert.equal($('.law-amendment-dates a[href$="amendment102.pdf#page=2"]').length, 1);
  assert.equal($('.law-amendment-dates a[href$="amendment102.pdf#page=3"]').length, 1);
  const rows = evidenceRows(evidence, [entry.id]);
  const header = rows.find(row => row[0] === 'ID');
  const dateColumn = header.indexOf('Selected amendment dates and remaining work');
  const data = rows.find(row => row[0] === entry.id);
  assert.match(data[dateColumn], /1995-03-17 · Published/);
  assert.match(data[dateColumn], /Still to verify/);
});

test('deposit timelines distinguish the 1985 application and publication from the 2003 repeal', () => {
  const entry = law.entries.find(row => row.number === '15א');
  const $ = load(renderProvisionEvidence(entry, evidence));
  assert.deepEqual($('.law-date-marker time').map((_, date) => $(date).attr('datetime')).get(),
    ['1985-10-01', '1985-10-16', '1995-03-01', '1995-04-06', '2003-01-01']);
  assert.equal($('.law-amendment-dates a[href$="followup-deposit-history-gazette6214.pdf#page=12"]').length, 1);
  assert.match($('.law-followup-card.supported').text(), /actually held for at least one year/);
});

test('preferred-dividend timeline distinguishes tax-year application, publication and repeal commencement', () => {
  const entry = law.entries.find(row => row.number === '13א');
  const $ = load(renderProvisionEvidence(entry, evidence));
  assert.deepEqual($('.law-date-marker time').map((_, date) => $(date).attr('datetime')).get(),
    ['1962', '1963-12-12', '2002-12-19', '2003-01-01']);
  assert.match($('.law-followup-card.supported').text(), /total company income/);
  assert.ok($('a[href$="followup-preferred-dividend-order1963.pdf#page=1"]').length);
  assert.ok($('a[href$="followup-deposit-history-gazette6214.pdf#page=12"]').length);
});

test('invalid dates, missing source pages and stale snapshot bindings fail validation', () => {
  for (const change of [
    timeline => { timeline.events[0].when = '1994-02-31'; },
    timeline => { timeline.events[0].kind = 'claimed-deadline'; },
    timeline => { timeline.events[0].sourceId = 'missing'; },
    timeline => { timeline.events[0].pages = []; },
    timeline => { timeline.textSha256 = '0'.repeat(64); },
  ]) {
    const copy = structuredClone(evidence);
    change(copy.entries.find(row => row.number === '100ג').amendmentDates);
    assert.throws(() => validateEvidence(copy, law), /amendment/i);
  }
});

test('temporary advance refund distinguishes the filing deadline from disputed expiry dates', () => {
  const entry = law.entries.find(row => row.number === '180');
  const $ = load(renderProvisionEvidence(entry, evidence));
  assert.deepEqual($('.law-date-marker time').map((_, date) => $(date).attr('datetime')).get(),
    ['2020-07-29', '2020-09-29', '2020-12-31', '2021-12-31']);
  assert.match($('.law-amendment-dates time[datetime="2020-09-29"]').parent().text(), /Application deadline/);
  assert.match($('.law-amendment-dates').text(), /60 days after filing/);
  assert.match($('.law-followup-card.conflicting').text(), /31 December 2020.*31 December 2021/s);
  assert.match($('.law-followup-card.supported').text(), /3 August Tax Authority launch/);
  assert.equal($('.law-amendment-dates a[href$="gazette-2835.pdf#page=26"]').length, 3);
  assert.equal($('.law-amendment-dates a[href$="income-tax-ordinance-btl.pdf#page=145"]').length, 1);
});

test('information-sharing timeline distinguishes the two temporary powers and privacy transition', () => {
  const entry = law.entries.find(row => row.number === '235');
  const $ = load(renderProvisionEvidence(entry, evidence));
  assert.deepEqual($('.law-date-marker time').map((_, date) => $(date).attr('datetime')).get(),
    ['2020-07-29', '2022-02-28', '2025-03-27', '2025-04-01', '2025-08-14', '2027-06-30']);
  assert.match($('.law-followup-card.supported').text(), /National Insurance.*Accountant General/s);
  assert.equal($('.law-amendment-dates a[href$="gazette-3287.pdf#page=67"]').length, 1);
});
