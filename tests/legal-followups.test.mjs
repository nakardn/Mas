import {parseFollowupRoute} from '../dist/legal-evidence-model.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
import {validateEvidence,followupStats,filterEvidence,evidenceSearchIndex,evidenceRows} from '../dist/legal-evidence-model.mjs';
import {filterOrdinance} from '../dist/ordinance-model.mjs';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {renderFollowupEvidence,renderProvisionEvidence,renderEvidenceHub,evidenceBadge} from '../dist/ordinance-evidence.mjs';
import {companyPaymentMarkup} from '../dist/company-payment-workspace.mjs';
import {protectionMarkup} from '../dist/company-protections-workspace.mjs';
import {providerIndexationTrail,providerIndexationRows} from '../dist/provider-indexation.mjs';
import {csv} from '../dist/exports.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
const root=new URL('../',import.meta.url),law=JSON.parse(await readFile(new URL('dist/legal/ordinance.json',root))),bundle=JSON.parse(await readFile(new URL('dist/legal/review-records.json',root))),clone=()=>structuredClone(bundle),digest=b=>createHash('sha256').update(b).digest('hex');
test('Provider indexation follows the CBS November release series and exposes both rounding results',async()=>{
 const bytes=await readFile(new URL('research/legal-resolution-historical/provider-cpi-2019-2025.json',root));
 assert.equal(digest(bytes),bundle.sources['followup/historical/provider-cpi-2019-2025'].sha256);
 const {month}=JSON.parse(bytes);
 assert.equal(month[0].code,120010);
 const observations=month[0].date.filter(row=>row.month===10).sort((a,b)=>a.year-b.year);
 const inputs=observations.map(row=>[row.currBase,...row.prevBase].find(value=>value.baseDesc==='Average 2018').value);
 const base=[50000,120000],round=amount=>100*Math.round(amount/100);
 let rounded=base;
 const expected=inputs.map((index,i)=>{
  rounded=rounded.map(amount=>round(amount*index/inputs[Math.max(i-1,0)]));
  return {year:observations[i].year+1,publishedIn:observations[i].year,cpi:index,roundedCarry:rounded,exactCarry:base.map(amount=>round(amount*index/inputs[0]))};
 });
 const trail=providerIndexationTrail();
 assert.deepEqual(trail,expected);
 assert.deepEqual(trail.at(-1).roundedCarry,[58600,140900]);
 assert.deepEqual(trail.at(-1).exactCarry,[58700,140800]);
 const exported=csv(providerIndexationRows());
 assert.ok(exported.includes('"2026","2025","118.7550000018","58600","140900","58700","140800"'));
 assert.ok(exported.includes('Confirm the operative figures and rounding method'));
 assert.ok(SECTION_GUIDES['141א'].links.some(([,route])=>route==='year-end/collection/provider'));
});
test('The shared-source and farm guides link the enacted 2014 transition and the current return fields',()=>{
 const render=number=>load(renderFollowupEvidence(law.entries.find(entry=>entry.number===number),bundle));
 const shared=render('66'),farm=render('67');
 assert.match(shared('.supported').text(),/most of its activity must take place there/);
 assert.equal(shared('a[href$="filing-form1301-2025.pdf#page=1"]').length,1);
 assert.match(farm('.supported').text(),/repealed section 67\(b\)/);
 assert.equal(farm('a[href$="indexation2426.pdf#page=14"]').length,1);
});
test('Both child attribution provisions link to the enacted wording and distinguish the open exception question',()=>{
 const render=number=>load(renderFollowupEvidence(law.entries.find(entry=>entry.number===number),bundle));
 const combined=render('65'),separate=render('66');
 assert.match(combined('.supported').text(),/bodily-injury compensation or insurance proceeds/);
 assert.match(separate('.not-established').text(),/does not repeat the inheritance or bodily-injury exception/);
 for(const $ of [combined,separate])assert.equal($('a[href$="amendment-147.pdf#page=12"]').length,1);
});
test('Sections 65 and 66 link ordinary attribution and separate-property claims to the filing guide',()=>{
 const render=number=>load(renderFollowupEvidence(law.entries.find(entry=>entry.number===number),bundle));
 assert.match(render('65').text(),/generally treats the spouses' income as income of the registered spouse/);
 const $=render('66');
 assert.match($.text(),/A positive tie is not expressly addressed/);
 assert.match($.text(),/original qualifying asset/);
 assert.equal($('a[href$="deposit-annual2025.pdf#page=37"]').length,1);
});
test('Section 66A ties procedural notices and collection to the enacted and retained text',()=>{
 const $=load(renderFollowupEvidence(law.entries.find(entry=>entry.number==='66א'),bundle));
 assert.match($.text(),/notifies both spouses.*separately requires notice/);
 assert.match($.text(),/lack of knowledge and reasonable preventive steps/);
 assert.equal($('a[href$="immigrant-amendment89.pdf#page=4"]').length,2);
 assert.equal($('a[href$="income-tax-ordinance-btl.pdf#page=68"]').length,2);
});
test('Section 64B links the ordinary tests and the existing-file response guidance at the relevant pages',()=>{
 const $=load(renderFollowupEvidence(law.entries.find(entry=>entry.number==='64ב'),bundle));
 assert.match($('.law-followup-card.supported').text(),/two years before.*same-year|two years before.*very tax year/);
 assert.match($('.law-followup-card.conflicting').text(),/45 days from the letter date/);
 assert.equal($('a[href$="family-officer2023.pdf#page=3"]').length,1);
 assert.equal($('a[href$="family-form4435.pdf#page=1"]').length,1);
});
test('Family guides expose the section 38 wording conflict and the source pages for work and marriage rules',()=>{
 const render=number=>load(renderFollowupEvidence(law.entries.find(e=>e.number===number),bundle));
 const disputed=render('38');
 assert.match(disputed('.law-followup-card.conflicting').text(),/text presented for final readings.*excluded the nonregistered spouse’s income.*Gazette as published instead names the registered spouse/);
 assert.equal(disputed('a[href$="immigrant-amendment89.pdf#page=2"]').length,1);
 assert.equal(disputed('a[href$="immigrant-amendment89-plenum.pdf#page=72"]').length,1);
 assert.equal(disputed('a[href$="followup-costs-registryguide2024.pdf#page=64"]').length,1);
 const helping=render('39');
 assert.match(helping('.law-followup-card.supported').text(),/24 hours in each relevant week over nine qualifying months/);
 const calendar=render('41');
 assert.match(calendar('.law-followup-card.supported').text(),/months and divided by 12/);
 assert.equal(calendar('a[href$="deposit-annual2025.pdf#page=95"]').length,1);
});
test('Section 35 ties special status, requested exclusions and the 2022 cohort to their original sources',()=>{
 const section=law.entries.find(e=>e.number==='35');
 const $=load(renderFollowupEvidence(section,bundle));
 assert.match($.text(),/postsecondary institution.*when the taxpayer asks/);
 assert.match($.text(),/first became an immigrant from 1 January 2022/);
 assert.match($.text(),/five times the combined money value/);
 assert.equal($('a[href$="immigrant-amendment89.pdf#page=1"]').length,1);
 for(const page of ['immigrant-gazette3769.pdf#page=2','immigrant-gazette4169.pdf#page=4','immigrant-amendment262.pdf#page=2']){
  assert.equal($('a[href$="'+page+'"]').length,1);
 }
 assert.match(EXPLANATIONS['35'].paragraphs.join(' '),/earlier schedule lasts 42 months/);
});
test('Retained-profit worksheets expose source limits and distinguish the two advance-payment regimes',()=>{
 const expense=load(renderFollowupEvidence(law.entries.find(e=>e.number==='81ג'),bundle));
 assert.match(expense('.law-followup-card.not-established').text(),/Finance Committee approval/);
 assert.ok(expense('a[href$="amendment-277.pdf#page=10"]').length);
 assert.match(expense('.law-followup-card.conflicting').text(),/NIS 15 million qualifying held investment/);
 assert.ok(expense('a[href$="updated7.pdf#page=23"]').length);
 const protection = load(protectionMarkup);
 assert.match(protection.text(),/costs still capitalized.*depreciation and financing costs/);
 assert.equal(protection('input[name="heldCostAlreadyIncluded"][required]').length,1);
 const advances=load(renderFollowupEvidence(law.entries.find(e=>e.number==='81ו'),bundle));
 assert.match(advances('.law-followup-card.conflicting').text(),/Part X.*Part V/);
 assert.ok(advances('a[href$="owner-advances-2025.pdf#page=1"]').length);
 const payment=load(companyPaymentMarkup);
 assert.match(payment.text(),/ordinary Part X advances.*Part V.*attributed to shareholders under §62A/);
 assert.equal(payment('a[href$="pa231225-1.pdf#page=1"]').length,1);
});
test('Both Amendment 277 sections show the court outcome and distinguish PDF from web decision links',()=>{
 for(const number of ['62א','81ב']){
  const entry=law.entries.find(e=>e.number===number);
  const $=load(renderFollowupEvidence(entry,bundle));
  assert.match($.text(),/unanimously dismissed the constitutional petitions/);
  assert.match($.text(),/refused a further hearing/);
  assert.equal($('a[href$="hcj-amendment-277.pdf#page=49"]').text(),'Read compared PDF page 49 ↗');
  assert.equal($('a[href^="https://psikan.com/"][href$="#page-6"]').text(),'Read compared web page 6 ↗');
  const record=bundle.entries.find(e=>e.id===entry.id);
  const exported = evidenceRows(bundle,[record.id]).find(row=>row[0]===record.id);
  assert.match(exported.join(' '),/web pages 2, 5, 6/);
 }
 const invalid=clone();
 const record=invalid.entries.find(e=>e.number==='62א');
 const basis=record.followups.find(f=>f.basis.some(b=>b.webPages)).basis.find(b=>b.webPages);
 basis.pdfPages=basis.webPages;
 delete basis.webPages;
 assert.throws(()=>validateEvidence(invalid,law));
});
test('Section 100א distinguishes the repealed securities definitions from the later exit-tax rule',()=>{
 const guide=EXPLANATIONS['100א'];
 assert.match(guide.paragraphs.join(' '),/1994.*defined securities.*1 January 1995.*exit-tax provision.*1 January 2003/);
 const entry=law.entries.find(e=>e.number==='100א');
 const $=load(renderFollowupEvidence(entry,bundle));
 assert.equal($('a[href$="amendment100.pdf#page=2"]').length,1);
 assert.equal($('a[href$="amendment-132.pdf#page=25"]').length,1);
 assert.equal($('a[href$="amendment-132.pdf#page=52"]').length,1);
});
test('Former §100ב explains the election and links to the Gazette page containing it',()=>{
 const guide=EXPLANATIONS['100ב'];
 assert.match(guide.summary,/20%/);
 assert.match(guide.paragraphs[0],/30 days.*net loss.*§100ג or §100ד/);
 const entry=law.entries.find(e=>e.number==='100ב');
 const $=load(renderFollowupEvidence(entry,bundle));
 assert.equal($('a[href$="amendment100.pdf#page=3"]').length,1);
 assert.match($.text(),/1 January 1995/);
});
test('Former securities entries explain distinct rules and identify their shared repeal date',()=>{
 for(const [number,subject,page] of [['100ג',/10%.*capital gain/,4],['100ד',/15%.*gain/,6],['100ה',/joint owners.*family sales/,7]]){
  const guide=EXPLANATIONS[number];
  assert.match(guide.summary,subject);
  assert.match(guide.paragraphs.join(' '),/17 March 1995.*same 1 January/);
  assert.ok(guide.related.includes('100ב'));
  const entry=law.entries.find(e=>e.number===number);
  const $=load(renderFollowupEvidence(entry,bundle));
  assert.ok($(`a[href$="amendment100.pdf#page=${page}"]`).length);
  assert.ok($('a[href$="amendment102.pdf#page=3"]').length);
 }
});
test('Historical early-filing relief and the successor provision cross-link and cite the original payment windows',()=>{
 const old=EXPLANATIONS['132א'],current=EXPLANATIONS['187א'];
 assert.ok(old.related.includes('187א'));
 assert.ok(current.related.includes('132א'));
 assert.match(old.paragraphs.join(' '),/30 April.*May.*June/);
 assert.match(old.paragraphs.join(' '),/repealed §132א.*tax year 1980/);
 const entry=law.entries.find(e=>e.number==='132א');
 const $=load(renderFollowupEvidence(entry,bundle));
 assert.match($.text(),/full by 30 April, half for payment in May and a quarter for payment in June/);
 assert.equal($('a[href*="followup-historical-a38.pdf#page=1"]').length,1);
});
test('Historical medical-expense relief cites both the repeal and the 1975 version of §44',()=>{
 const historical=EXPLANATIONS['35א'];
 assert.ok(historical.related.includes('44'));
 assert.ok(historical.related.includes('45'));
 assert.ok(EXPLANATIONS['44'].related.includes('35א'));
 assert.match(historical.paragraphs.join(' '),/35%.*12\.5%.*medical committee/);
 const entry=law.entries.find(e=>e.number==='35א');
 const $=load(renderFollowupEvidence(entry,bundle));
 assert.match($.text(),/Section 29 enacts a new §44/);
 assert.equal($('a[href*="followup-historical-a22.pdf#page=10"]').length,1);
});
test('Section 44 evidence distinguishes replacement, transition and the earlier travel regulation',()=>{
 const entry=law.entries.find(e=>e.number==='44');
 const finding=bundle.entries.find(e=>e.id===entry.id).followups.find(f=>f.basis.some(b=>b.sourceId.endsWith('/arrangements1990-care')));
 assert.match(finding.conclusion,/1 July 1990/);
 assert.match(finding.remaining.join(' '),/section 19\(a\)/);
 const $=load(renderFollowupEvidence(entry,bundle));
 for(const href of ['arrangements1990-care.pdf#page=6','arrangements1990-care.pdf#page=9','medical-travel-1976.pdf#page=1']){
  assert.equal($(`a[href$="${href}"]`).length,1);
 }
});
test('Former §46ג identifies the old donation provisions and cites the transition',()=>{
 const historical=EXPLANATIONS['46ג'];
 assert.match(historical.summary,/credit or deduction.*same donation/);
 for(const number of ['46','46א','46ב']){
  assert.ok(historical.related.includes(number));
  assert.ok(EXPLANATIONS[number].related.includes('46ג'));
 }
 const entry=law.entries.find(e=>e.number==='46ג');
 const $=load(renderProvisionEvidence(entry,bundle));
 const deadline=$('time[datetime="1984-06-10"] + [data-kind="application-deadline"]').closest('li');
 assert.match(deadline.text(), /before 10 June 1984.*April or May 1984.*half the donation/);
 assert.equal(deadline.find('a[href$="followup-historical-a65.pdf#page=2"]').length,1);
 const findings=$('.law-followup-card.supported');
 assert.match(findings.text(), /§8\(c\).*1983.*35%.*§8\(d\).*1984/);
 const libi=findings.filter((_,node)=>$(node).text().includes('temporary deduction for individual Libi donors'));
 assert.equal(libi.length,1);
 assert.match(libi.text(), /1980 through 1984.*1985/);
 assert.match(libi.text(), /25% of taxable income.*successive years/);
 assert.ok(libi.find('a[href$="followup-historical-a48-libi.pdf#page=2"]').length);
 assert.ok(libi.find('a[href$="followup-historical-a52-libi.pdf#page=2"]').length);
});
test('Open-follow-up filters and badges include aligned copies with a later unresolved finding',async()=>{
 const open=filterEvidence(law.entries,bundle,'followup-unresolved');
 const section48=bundle.entries.find(entry=>entry.number==='48');
 assert.equal(section48.textStatus,'aligned');
 assert.ok(open.some(entry=>entry.id===section48.id));
 assert.ok(!filterEvidence(law.entries,bundle,'flagged-open').some(entry=>entry.id===section48.id));
 assert.ok(!open.some(entry=>entry.number==='35א'));
 const badge=load(evidenceBadge(section48));
 assert.equal(badge('.aligned').length,1);
 assert.equal(badge('.inconclusive').text(),'Open follow-up');
 const hub=load(renderEvidenceHub(bundle));
 assert.match(hub('[data-evidence-filter="followup-unresolved"]').text(),new RegExp(String(open.length)));
 const page=load(await readFile(new URL('dist/index.html',root),'utf8'));
 assert.equal(page('#lawReview option[value="followup-unresolved"]').length,1);
});
test('Open-finding links resolve to the precise rendered evidence card',()=>{
 const hub=load(renderEvidenceHub(bundle));
 const links=hub('#lawOpenFollowups li > a').toArray();
 assert.ok(links.length>0);
 assert.equal(new Set(links.map(link=>link.attribs.href)).size,links.length);
 for(const link of links){
  const href=link.attribs.href;
  const {section,question}=parseFollowupRoute(href.slice('#ordinance/'.length));
  const entry=bundle.entries.find(record=>record.id===decodeURIComponent(section));
  const matches=entry.followups.filter(finding=>finding.question===question);
  assert.equal(matches.length,1);
  assert.notEqual(matches[0].result,'supported');
  const reader=load(renderFollowupEvidence(entry,bundle));
  const card=reader('.law-followup-card').toArray().find(node=>node.attribs.id==='law-finding-'+matches[0].id);
  assert.ok(card);
  assert.equal(reader(card).find('a').toArray().some(node=>node.attribs.href===href),true);
 }
 assert.deepEqual(parseFollowupRoute('section/finding/%ZZ'),{section:'section',question:''});
 assert.deepEqual(parseFollowupRoute('section/subclause'),{section:'section/subclause',question:null});
});
test('Enacted child-credit timeline appears on both affected provisions',()=>{
 for(const number of ['40','66']){
  const entry=law.entries.find(row=>row.number===number);
  const record=bundle.entries.find(row=>row.id===entry.id);
  const $=load(renderProvisionEvidence(entry,bundle));
  assert.equal(record.textStatus,'difference');
  assert.match($('.law-followup-card.supported').text(),/2022.*2023.*2024/s);
  assert.equal($('.law-followup-card a[href$="parent-credit-2023-guide.pdf#page=15"]').length,1);
 }
});
test('Demerger and instalment findings link to their retained primary documents',()=>{
 const checks=[
  ['105ג',/funds of the same type/,['fund-split-2002.pdf#page=10','gazette-3384.pdf#page=8']],
  ['186',/full-file office arrangements/,['office-instalments.pdf#page=2','representative-instalments.pdf#page=2']]
 ];
 for(const [number,description,links] of checks){
  const $=load(renderProvisionEvidence(law.entries.find(row=>row.number===number),bundle));
  assert.match($('.law-followup-card.supported').text(),description);
  for(const link of links)assert.equal($(`.law-followup-card a[href$="${link}"]`).length,1);
 }
});
test('Section 120א keeps the copy difference and traces both historical ceilings to enactment and the published amount',()=>{
 const entry=law.entries.find(row=>row.number==='120א');
 const record=bundle.entries.find(row=>row.id===entry.id);
 assert.equal(record.textStatus,'difference');
 assert.equal(record.comprehensiveLegalReview,'pending');
 const $=load(renderProvisionEvidence(entry,bundle));
 assert.match($('.law-followup-card.supported').text(),/₪49,680 annually for 2013.*1 January 2014/);
 for(const reference of ['indexation2057.pdf#page=4','indexation2426.pdf#page=13','indexation2013.pdf#page=11']){
  assert.ok($('.law-followup-card a').toArray().some(link=>$(link).attr('href').endsWith(reference)));
 }
});
test('The evidence hub links all six inconclusive comparisons with supported findings to their individual records', () => {
  const $ = load(renderEvidenceHub(bundle));
  const entries = bundle.entries.filter(entry => entry.textStatus === 'inconclusive');
  assert.equal(entries.length, 6);
  const repeals = $('#lawDocumentedRepeals');
  assert.deepEqual(repeals.find('a[href^="#ordinance/"]').map((_, link) => $(link).attr('href')).get(),
    entries.map(entry => '#ordinance/' + encodeURIComponent(entry.id) + '/finding/' +
      encodeURIComponent(entry.followups.find(finding => finding.result === 'supported').question)));
  assert.match(repeals.find('summary').text(), /Official Acts document repeal or replacement for 6 omitted entries/);
  assert.equal(repeals.find('a[target="_blank"]').length, 6);
  assert.equal($('a[href$="followup-capital-amendment102.pdf#page=2"]').length, 3);
  for (const entry of entries) {
    assert.ok(entry.followups.some(finding => finding.result === 'supported'));
    assert.match(evidenceBadge(entry), /Repeal documented.*Comparison unresolved/);
    assert.equal(entry.comprehensiveLegalReview, 'pending');
  }
  for (const [number, publication, year] of [['35א','1975-07-20','1975'],['46ג','1984-07-11','1984'],['132א','1981-03-31','1980']]) {
    const entry = law.entries.find(row => row.number === number);
    const provision = load(renderProvisionEvidence(entry, bundle));
    assert.equal(provision(`.law-amendment-dates time[datetime="${publication}"] + [data-kind="publication"]`).length, 1);
    assert.ok(provision(`.law-amendment-dates time[datetime="${year}"] + [data-kind="tax-year"]`).length);
    assert.match(provision('.law-evidence-card').text(), /Repeal or replacement documented/);
  }
});
test('Historical reader distinguishes publication-day commencement from later tax-year application', () => {
 for (const [number, date, year] of [['35א', '1973-08-02', '1975'], ['132א', '1980-04-03', '1980']]) {
  const entry = law.entries.find(row => row.number === number);
  const $ = load(renderProvisionEvidence(entry, bundle));
  assert.equal($(`.law-amendment-dates time[datetime="${date}"] + [data-kind="publication"]`).length, 1);
  const commencement = $(`.law-amendment-dates time[datetime="${date}"] + [data-kind="commencement"]`);
  assert.equal(commencement.length, 1);
  const event = commencement.closest('li');
  assert.match(event.text(), /took effect on publication/);
  assert.equal(event.find('a[href$="followup-historical-law-administration-1948.pdf#page=2"]').length, 1);
  assert.ok($(`.law-amendment-dates time[datetime="${year}"] + [data-kind="tax-year"]`).length);
  assert.equal($('.law-followup-card a[href$="followup-historical-justice-legislation-drafting.pdf#page=22"]').length, 1);
 }
});
test('Pension-adviser evidence keeps the enacted power separate from unresolved fee treatment', () => {
  const entry = law.entries.find(row => row.number === '47ג');
  const $ = load(renderProvisionEvidence(entry, bundle));
  assert.match($('.law-followup-card.supported').text(), /3\(ה3\), 17\(5א\), 45א and 47/);
  assert.match($('.law-followup-card.not-established').text(), /180\/135 and 269\/268/);
  assert.equal($('a[href$="followup-pension-advice-form135.pdf#page=4"]').length, 1);
  assert.deepEqual($('.law-date-marker time').map((_, date) => $(date).attr('datetime')).get(), ['2005-08-10', '2011-03-10']);
});
test('Selected follow-ups preserve all original copy-comparison outcomes and pending comprehensive flags',()=>{assert.deepEqual(followupStats(bundle),{provisions:581,findings:861,supported:803,open:25,conflicting:33,basis:2032});assert.deepEqual(filterEvidence(law.entries,bundle,'followup').map(e=>e.number),['1','2','2א','3','3א','4','4א','5','6','7','8','8א','8ב','8ג','9','9א','9ב','9ג','9ד','10','11','11א','11ב','11ג','12','13','13א','14','14א','14ב','15','15א','15ב','16','16א','16ב','16ג','16ד','16ה','17','18','19','20','20א','20א1','20א2','20א3','20ב','21','22','23','24','25','26','26א','27','27א','28','29','30','31','32','32א','33','33א','34','35','35א','36','36א','37','38','39','39א','39ב','40','40א','40ב','40ג','40ד','40ה','40ו','41','41א','42','43','44','45','45א','45ב','46','46א','46ב','46ג','47','47א','47ב','47ג','48','48א','49','50','51','52','53','53א','54','55','56','57','58','58א','59','60','60א','60ב','61','62','62א','63','64','64א','64א1','64א2','64א3','64א4','64א5','64א6','64א7','64א7א','64א7ב','64א7ג','64א8','64א9','64א10','64א10א','64א11','64ב','65','65א','66','66א','66ב','67','67א','67ב','67ג','67ד','67ה','67ו','67ז','67ח','67ט','67י','67יא','68','68א','68ב','69','70','71','72','73','74','75','75א','75ב','75ב1','75ב2','75ג','75ד','75ה','75ו','75ו1','75ז','75ח','75ח1','75ט','75י','75יא','75יב','75יג','75יד','75טו','75טז','75טז1','75טז2','75טז3','75יז','75יח','76','77','78','79','80','81','81א','81ב','81ג','81ד','81ה','81ו','82','83','84','85','85א','85ב','85ג','86','87','87א','87ב','87ג','87ד','87ה','87ו','87ז','88','88א','89','90','91','92','92א','93','93א','94','94א','94ב','94ג','94ד','95','96','97','98','98א','99','100','100א','100א1','100ב','100ג','100ד','100ה','101','101א','101ב','102','103','103א','103א1','103ב','103ג','103ד','103ה','103ו','103ז','103ח','103ט','103י','103יא','103יב','103יג','103יד','103טו','103טז','103יז','103יח','103יט','103כ','104','104א','104ב','104ג','104ד','104ה','104ו','104ז','104ח','105','105א','105ב','105ג','105ד','105ה','105ו','105ז','105ח','105ט','105י','105י1','105יא','105יב','105יג','105יד','105טו','105טז','105יז','105יח','105יט','105יט1','105יט2','106','107','108','109','110','111','112','113','114','115','116','117','118','119','119א','120','120א','120ב','121','121א','121ב','122','122א','123','124','124א','124ב','124ג','125','125א','125ב','125ב1','125ג','125ד','125ה','125ו','126','126א','127','128','129','129א','129ב','129ג','129ד','129ה','130','130א','131','131א','131ב','131ג','131ד','131ה','132','132א','133','134','134א','134ב','135','135א','135א1','135ב','135ג','135ד','135ה','135ה1','135ו','135ז','135ח','136','137','138','139','140','140א','141','141א','141ב','142','143','144','144א','145','145א','145א1','145א2','145ב','146','147','148','149','150','150א','151','152','153','154','155','156','157','158','158א','158ב','158ג','158ד','158ה','158ו','159','159א','160','160א','161','162','163','164','165','166','167','168','169','170','171','172','173','173א','173ב','174','174א','175','176','177','178','179','180','181','181א','181ב','181ג','182','183','184','185','186','187','187א','188','189','190','190א','191','191א','191ב','191ג','192','192א','193','193א','194','194א','195','195א','195ב','195ג','195ד','195ה','195ו','195ז','195ח','195ט','195י','195יא','195יב','195יג','195יד','195טו','195טז','195יז','195יח','195יט','195כ','195כא','195כב','195כג','195כד','196','197','198','199','200','201','202','203','204','205','205א','206','207','207א','207ב','207ג','207ד','208','209','210','211','212','213','214','214א','214ב','214ג','214ד','215','215א','215ב','216','216א','216ב','216ג','217','218','219','220','220א','220ב','221','222','223','224','224א','225','226','227','228','228א','229','230','230א','231','232','233','234','235','235א','235ב','235ג','235ד','236','236א','236ב','236ב1','236ג','236ד','236ה','236ו','236ז','236ח','236ט','237','238','239','240','240א','240ב','241','242','243','244','244א','245','246','247','','','','']);for(const e of bundle.entries.filter(e=>e.followups)){assert.equal(e.comprehensiveLegalReview,'pending');assert.equal(e.comprehensiveEffectiveDateReview,'pending');assert.equal(e.comprehensiveRegulationsReview,'pending');}for(const n of ['35א','46ג','100ג','100ד','100ה','132א'])assert.equal(bundle.entries.find(e=>e.number===n).textStatus,'inconclusive');assert.equal(bundle.entries.find(e=>e.number==='160').followups.find(f=>f.question.includes('BTL-only')).result,'not-established');});
test('Final-act basis references and conclusions retain their narrow historical scope',()=>{const get=n=>bundle.entries.find(e=>e.number===n).followups[0];assert.match(get('197').conclusion,/Amendment 207 section 1.*Chapter Four/);assert.match(get('195ז').conclusion,/Amendment 210/);assert.match(get('100ג').conclusion,/Amendment102section5|Amendment 102 section 5/);const openRefund=bundle.entries.find(e=>e.number==='160').followups.find(f=>f.result==='not-established');assert.match(openRefund.conclusion,/extra paragraph.*remains unverified/i);assert.ok(openRefund.basis.some(b=>b.sourceId==='followup/procedure/refund-hold-gazette'&&b.pdfPages.includes(39)));assert.ok(get('46ג').temporalLimits.some(t=>t.includes('1985')));});
test('Institutional penalty evidence distinguishes commencement, the extension cap and FATCA-specific reductions',()=>{
 const warning=bundle.entries.find(e=>e.number==='195כד');
 assert.deepEqual(warning.amendmentDates.events.map(e=>[e.kind,e.when]),[
  ['publication','2016-07-14'],['publication','2016-08-04'],['commencement','2017-02-04'],
 ]);
 assert.match(warning.followups[0].temporalLimits.join(' '),/4 February 2022.*does not establish that any extension was made/);
 const reduction=bundle.entries.find(e=>e.number==='195טו').followups[0];
 assert.match(reduction.conclusion,/85% cap.*₪500 minimum/);
 assert.match(reduction.remaining.join(' '),/CRS authority/);
 const $=load(renderProvisionEvidence(law.entries.find(e=>e.number==='195כד'),bundle));
 assert.equal($('.law-amendment-dates time[datetime="2017-02-04"]').length,1);
 assert.ok($('a[href$="amendment-227.pdf#page=14"]').length);
});
test('Follow-up binding rejects stale hashes, missing limits, invalid dates, unsupported claims and invented source pages',()=>{for(const mutate of [f=>f.entryId='סעיף_999',f=>f.textSha256='0'.repeat(64),f=>f.htmlSha256='0'.repeat(64),f=>f.result='verified-current-law',f=>f.checked='9999-12-31',f=>f.remaining=[],f=>f.basis=[],f=>f.basis[0].sourceId='missing',f=>f.basis[0].pdfPages=[0],f=>f.basis[0].pdfPages=[1.5],f=>f.sources=[]]){const b=clone();mutate(b.entries.find(e=>e.followups).followups[0]);assert.throws(()=>validateEvidence(b,law));}const b=clone(),f=b.entries.find(e=>e.followups).followups[0];b.entries.find(e=>e.followups).followups.push(structuredClone(f));assert.throws(()=>validateEvidence(b,law));});
test('Follow-up reader keeps supported historical finding alongside the unresolved retained-copy card',()=>{const e=law.entries.find(e=>e.number==='100ג'),$=load(renderProvisionEvidence(e,bundle));assert.equal($('.law-followup-card.supported').length,1);assert.equal($('.law-evidence-card.inconclusive').length,1);assert.match($.text(),/does not change|do not change/);assert.match($.text(),/Comprehensive legal review: pending/);assert.ok($('.law-followup-basis a[href$="#page=2"]').length);const withoutFindings=clone();withoutFindings.entries.find(e=>e.number==='104א').followups=[];assert.equal(renderFollowupEvidence(law.entries.find(e=>e.number==='104א'),withoutFindings),'');assert.match(renderEvidenceHub(bundle),/Explore 581 provisions with selected follow-up evidence/);assert.match(renderEvidenceHub(bundle),/All 581 entries have at least one targeted source check/);assert.doesNotMatch(renderEvidenceHub(withoutFindings),/All 581 entries have at least one targeted source check/);});
test('Follow-up findings are searchable and compose with the comparison filter',()=>{const evidenceText=evidenceSearchIndex(bundle),question=bundle.entries.find(e=>e.number==='197').followups[0].question;assert.deepEqual(filterEvidence(filterOrdinance(law,{query:question,evidenceText}),bundle,'followup').map(e=>e.number),['197']);assert.deepEqual(filterEvidence(law.entries,null,'followup'),[]);});
test('Full and filtered evidence CSV retain follow-up conclusion, basis, limits and source IDs',()=>{const rows=evidenceRows(bundle,['סעיף_197']),header=rows.find(r=>r[0]==='ID'),row=rows.find(r=>r[0]==='סעיף_197');assert.match(row[header.indexOf('Selected follow-up findings')],/Selected finding supported.*Chapter Four/);assert.match(row[header.indexOf('Follow-up basis and limits')],/PDF 2/);assert.match(row[header.indexOf('Follow-up basis and limits')],/pending/);assert.match(row[header.indexOf('Follow-up source IDs')],/followup\/exchange\/amendment207/);});
test('Follow-up UI escapes text and labels archive links without claiming an official host',()=>{const b=clone(),e=law.entries.find(e=>e.number==='197'),f=b.entries.find(v=>v.id===e.id).followups[0];f.question='<img src=x onerror=alert(1)>';const html=renderFollowupEvidence(e,b),$=load(html);assert.equal($('img,script,iframe').length,0);assert.match(html,/&lt;img/);assert.doesNotMatch(html,/Original official host/);assert.match(html,/Original source host/);});
test('All new source bytes, inspected proof hashes and per-entry bindings are reproducible',async()=>{for(const group of ['historical','capital','procedure','exchange','pension-advice','deposit-history','water-sales','foreign-social','state-loan','deposit-residency','real-interest','appeal-procedure','ruling-fee','advance-discount','charter-exemption','debt-indexation','preferred-dividend','company-income-direction','transparent-company','reserve-credit','vocational-credit','care-payer','pension-wage']){const folder='research/legal-resolution-'+group,inventory=JSON.parse(await readFile(new URL(folder+'/sources.json',root))),findings=JSON.parse(await readFile(new URL(folder+'/findings.json',root)));for(const s of [...inventory.sources,...inventory.renderedProofs]){const b=await readFile(new URL(s.path,root));assert.equal(b.length,s.bytes);assert.equal(digest(b),s.sha256);}for(const f of findings.findings){const e=law.entries.find(e=>e.id===f.id);assert.equal(digest(e.text),f.capturedTextSha256);assert.equal(digest(e.html),f.snapshotHtmlSha256);}}});
test('Advance offset evidence exposes the enacted deletion and retains the later guide discrepancy',()=>{
 for(const number of ['177','190א']){
  const entry=bundle.entries.find(e=>e.number===number);
  const finding=entry.followups[0];
  assert.equal(finding.result,'conflicting');
  assert.match(finding.conclusion,/Amendment 118/);
  assert.deepEqual(finding.basis.filter(b=>b.pdfPages).map(b=>b.pdfPages),[[1],[1,2],[119]]);
  if(number==='177')assert.ok(finding.basis.some(b=>b.sourceId.endsWith('/advance-cutoff-committee')));
  const $=load(renderProvisionEvidence(law.entries.find(e=>e.number===number),bundle));
  assert.ok($('.law-followup-basis a[href$="followup-historical-a118.pdf#page=1"]').length);
 }
});
