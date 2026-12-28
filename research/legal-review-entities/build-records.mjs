import fs from 'node:fs';
import crypto from 'node:crypto';

// These are manual source-comparison findings, not machine-generated legal conclusions.
const base = 'research/legal-review-entities';
const law = JSON.parse(fs.readFileSync('dist/legal/ordinance.json', 'utf8'));
const targets = law.entries.filter(e => e.partId === 'part-04').slice(0, 40);
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const file = path => ({ path, bytes: fs.statSync(path).size, sha256: sha(fs.readFileSync(path)) });
const records = [];
const add = (number, pdfPages, groups, observations = [], difference = false, extra = {}) => {
  const entry = targets.find(e => e.number === number);
  if (!entry) throw new Error(`Unexpected entry ${number}`);
  records.push({
    number, id: entry.id, checked: '2026-11-07',
    result: difference ? 'difference' : 'aligned',
    summary: difference
      ? 'All displayed operative text was compared with the identified PDF pages. A separately identified annotation or presentation difference is recorded below; no operative wording discrepancy was found in this comparison.'
      : 'All displayed operative text, nested conditions, definitions, cross-references and any explicit inactive slots were compared with the identified PDF pages; no operative discrepancy was found.',
    pdfPages,
    comparisonMeaning: 'Manual bounded source comparison against the retained official-hosted consolidation. Aligned does not mean byte equality, independent current-law certification, verification of every cited instrument or comprehensive effective-date review.',
    checks: groups.map(([clause, finding, result = 'aligned']) => ({ clause, finding, result })),
    observations,
    amendmentChecks: [],
    pending: [
      'Complete final enactment, amendment, commencement, saving, transition, historical and judgment reconciliation remains pending.',
      'Applicable subordinate instruments, approvals, classifications, elections, forms and cross-referenced substantive provisions require separate review.',
      'This comparison does not determine final tax, make an election, file a return or establish eligibility for an actual person or entity.'
    ],
    sources: ['ordinance-official', 'structured-snapshot'],
    capturedTextSha256: sha(entry.text), snapshotHtmlSha256: sha(entry.html),
    comprehensiveLegalReview: 'pending', comprehensiveEffectiveDateReview: 'pending', comprehensiveRegulationsReview: 'pending',
    ...extra
  });
};

add('49', [49], [
  ['49(a), (a)(1)', 'General insurance company, wholly or partly Israeli profit; gross premiums, interest and other Israeli receipts or receivables less refunded premiums and reinsurance premiums.'],
  ['49(a)(2)', 'Closing unexpired-risk reserve deducted and opening reserve added, using the company-wide percentage subject to a reasonable and appropriate maximum.'],
  ['49(a)(3)(a)–(c)', 'Actual losses net of reinsurance recoveries, Israeli management and agency expenses, and fair proportional foreign head-office expenses all preserved.'],
  ['49(b)', 'Actual cessation of a type of Israeli insurance business during the year or preceding year prevents that reserve deduction.']
]);
add('50', [49], [
  ['50, complete paragraph', 'Life-only or mixed insurer uses section 49 with actuarial reserves and necessary modifications; reserves capped by a reasonable and appropriate actuarial calculation basis.']
]);
add('51', [49], [
  ['51, complete paragraph', 'Life-contract acquisition expenses including agent payments allocated to the year incurred or credited to the agent, whether or not charged to that year in the company profit-and-loss account.']
]);
add('52', [49], [
  ['52, complete paragraph', 'For life insurer receiving most premiums abroad: greater of the Israel-premium proportion of total investment income and actual Israeli investment income, less local branch or agency and fair foreign head-office expenses.']
]);
add('53', [49], [
  ['53, scope and deemed-profit rule', 'Nonresident insurance business; premiums for Israeli property, events possible only in Israel, or Israeli resident insured persons; absence of authorized Israeli branch or policy-issuing representative; deemed Israeli profit at 10% of the specified premiums.'],
  ['53, proviso', 'A profit report submitted to the assessing officer and satisfactory to the Director replaces the deemed rule with sections 49 or 50–52 as appropriate.']
]);
add('53א', [49], [
  ['53A, operative paragraph', 'Sections 9(16B), 17(5A), 45A and 47; reservist or spouse served during October 7–December 31, 2023; business or professional income; 2024 own-account independent-member training or pension contributions; request to institutional body to attribute all or part to 2023; first-payment date January 1, 2024 for section 9(16B).'],
  ['53A, all four definitions', 'Spouse refers to Real Estate Taxation Law; institutional body to Insurance Financial Services Supervision Law, 1981; self-employed training fund to 17(5A); reserve service to Reserve Service Law, 2008.'],
  ['53A, reference footnote 49', 'The PDF footnote states commencement on August 1, 2024 and application to amounts paid in 2024; this footnote is not part of the structured operative body.'],
  ['Amendment 273, sections 1 and 2', 'Final Gazette PDF 2, printed page 1124, directly confirms the complete inserted 53A text. Section 2(a) supplies August 1, 2024 commencement and 2024 payment application; section 2(b) requires the request from commencement through the end of tax year 2024. The request-window condition is outside the codified 53A body.']
], [
  'Historical 2023/2024 attribution provision. Presence in the current reading library does not create a fresh 2026 request window.',
  'Tax Authority August 5, 2024 instruction, PDF 1 paragraphs A(1)–(5), corroborates attribution for tax benefits only, no duplicate 2024 benefits, request no later than December 31, 2024, and no change in insurance coverage. This is a selected administrative check, not a whole-instruction review.'
], false, {
  amendmentChecks: [{ source: 'amendment273', scope: 'Both pages visually inspected; section 1 inserted text and section 2 commencement, application and request window directly read.', result: 'aligned' }],
  sources: ['ordinance-official', 'structured-snapshot', 'amendment273', 'reserve-deposits-2024']
});
add('54', [50], [
  ['54(a), member definition', 'Year-end cooperative-kibbutz rights and duties including membership candidate; renewing-kibbutz member aged 21 or more, excluding economically independent member under mutual-guarantee regulation 10.'],
  ['54(a), renewing kibbutz (1)', 'Cooperative classification and earlier-of majority-of-year classification or specified bylaw provisions under classification regulation 2(5)(B).'],
  ['54(a), renewing kibbutz (2)', 'Cooperative kibbutz request to Director before tax year for renewing-kibbutz treatment; request irrevocable.'],
  ['54(a), remaining definitions', 'Cooperative-kibbutz classification excluding the electing body; exact titles and years of classification regulations, 1995, and mutual-guarantee regulations, 2005.'],
  ['54(b)', 'Express preservation of section 9(2).']
]);
add('55', [50], [
  ['55(a)', 'Kibbutz and member assessments governed by this sign despite other Ordinance provisions.'],
  ['55(b)', 'Member income not transferred to cooperative kibbutz assessed separately without reuse of rates or credits used in kibbutz assessment or kibbutz losses.']
]);
add('56', [50], [
  ['56, complete paragraph', 'Membership-based maintenance supplied to members, spouses and nonmember children is part of kibbutz taxable income and not members income.']
]);
add('57', [50], [
  ['57(a)', 'Equal allocation of all kibbutz taxable income as members sole taxable income; sections 34–46A and 47 and Part IV chapter 3 except 66; family composition; pension-entitled outside income excluded for section 47 deductions.'],
  ['57(b)(1)(a)–(c) and closing sentence', 'Optional separate computation requires both spouses main work to be qualifying, each necessary for income, and accurate all-member internal and external work records; eligible amount excludes income other than section 2(1) or 2(2).'],
  ['57(b)(2), (2A)', 'Section 66(c) applies to separate computation despite (a); sections 38 and 39 do not apply to income for which it is claimed.'],
  ['57(b)(3) and definitions', 'Finance Minister with Finance Committee approval can prescribe conditions and adjustments, including worker categories and section 66(c); qualifying work covers 2(1) income or 2(2) employment and excludes direct or indirect member maintenance; kibbutz refers to 54.'],
  ['57(c)', 'Cooperative kibbutz must electronically file section 131 report detailing income.']
]);
add('58', [50], [
  ['58, complete paragraph', 'Cooperative kibbutz entitled to credits its members would receive under section 38 if responsible for supporting their children.']
]);
add('58א', [50, 51], [
  ['58A(a)', 'Training-fund payments in member names deductible after subtracting 2.5% of determining income; deductible amounts capped at 4.5% of that income.'],
  ['58A(b)', 'Member receipts from the training fund treated as income under this sign when received; section 9(16A) applied with necessary modifications as though member were employee.'],
  ['58A(c), determining income', 'Taxable income before (a) deduction capped at nominal NIS 156,000 per qualifying member for whom payment is made.'],
  ['58A(c), all other definitions and conditions (1)–(3)', 'Member as in 54, at least 21 and under 70 during tax year, no additional training-fund deposits, regular permanent kibbutz work or work on its behalf; cooperative kibbutz and member training fund definitions.'],
  ['58A(c), amount annotation', 'Reading copy adds 1996 nominal-year label, NIS 283,905 for 2023 and NIS 293,397 for 2024–2027. Reference page 51 prints only NIS 156,000 without these year annotations. This is an indexed-amount presentation difference; the added amounts were not independently certified by this comparison.', 'difference']
], ['Do not replace the nominal statutory amount with a current indexed amount solely on the basis of this source comparison. Annual adjustment and freeze enactments require separate reconciliation.'], true);
add('59', [51], [['59, entire entry', 'The official page explicitly prints this individual section as repealed; the structured entry also says repealed.']]);
add('60', [51], [['60, entire entry', 'The official page explicitly prints this individual section as repealed; the structured entry also says repealed.']]);
add('60א', [51], [
  ['60A(a), taxable income and (1)–(3)', 'Includes members taxable non-kibbutz-work income and untransferred exempt income; prevents duplicate budget recognition, excludes work for another member from kibbutz framework, and deducts lawful pension, training and life-insurance amounts.'],
  ['60A(a), benefit, residual income and member budget', 'Cash, money worth, product or service benefit; residual taxable income less grossed budgets; member or nonmember-relative receipts, employer or kibbutz benefits; general benefits and individually exempt receipts excluded; no additional exemption in member budget for exempt kibbutz-asset income.'],
  ['60A(a), grossed member budget', 'Budget plus attributable National Insurance, health insurance and tax necessary to leave net budget as sole income; amounts computed by actual member income source and applicable rates.'],
  ['60A(b)(1), (2)', 'Special assessment rule and unreported member-income exception, with no reuse of rates, credits or kibbutz losses.'],
  ['60A(b)(3), (4)', 'Member section 130 books and 131 filing duties preserved; kibbutz assessment pays tax on budget and reported income; failure to report all income requires full report including allocated residual and distributed taxable profit, crediting tax paid.'],
  ['60A(c)(1), (2)', 'Kibbutz tax equals aggregated member tax: own grossed budget by source/rate, then equal residual income and loss allocation by source/rate.'],
  ['60A(d)(1)', 'Electronic 131 report plus Director-form declaration with member names, addresses, source-based entitlement and assigned rate.'],
  ['60A(d)(2)', 'Missing known required member information produces maximum 121 and 121B rates on that member residual share plus taxable profit paid; kibbutz bears burden of proving lack of knowledge.']
]);
add('60ב', [51, 52], [
  ['60B(a)', 'Member-income definition excludes income from kibbutz assets.'],
  ['60B(b)(1), (2), (c)', 'Alternative to 60A requires general assembly decision and written majority consent; notification to assessing officer irrevocable; member income assessed to member.'],
  ['60B(d)', 'Work, service and mutual-guarantee-regulations 2/3 payments treated under 2(2) or 2(5); kibbutz treated as payer for 164.'],
  ['60B(e)', 'Certified member payments for needs under mutual-guarantee-regulations 2/3 deductible on 131 or 160 claim subject to Director rules; filing-exempt member may request kibbutz report; deducted sums become kibbutz income.'],
  ['60B(f)(1), (2)', 'Electronic 131 asset-income report and declaration of names, addresses, source-based shares and rates; missing member details trigger maximum 121 and 121B on asset income.'],
  ['60B(g)', 'Asset-income rates use Part IV chapter 3, member income under (c)/(d) and allocated share; personal exemptions/credits used only once; sources proportionately attributed.'],
  ['60B(h)', 'Member assessment corrected where allocated asset-income tax did not correspond to actual member income data.']
]);
add('61', [52], [
  ['61(a)', 'Director discretion to apply sign A to collective moshavim or agricultural settlement cooperatives and members on proof their business administration resembles cooperative or renewing kibbutz as appropriate.'],
  ['61(b)', 'Separate Director power for urban kibbutz and members on resemblance to cooperative kibbutz; urban-kibbutz definition uses cooperative classification regulations, 1995.']
]);
add('62', [52], [
  ['62, entire operative paragraph', 'Agricultural cooperative classification for stamp-duty purposes; annual partnership treatment upon 131 return with member names, addresses and taxable-income shares; general assembly decision under bylaws and written majority consent.']
]);
add('62א', [52, 53, 54], [
  ['62A(a), opening and (1)', 'Closely held company, partnership-attributed-income exclusion and foreign professional-company exclusion; controlling individual officeholder/management services attribution under 2(1), 2(2) or 2(10); related-side inclusion and 25% control exception.'],
  ['62A(a)(2), (3)', 'Employee-like activities; 70% income or taxable-income concentration excluding defined special income/profits; individual, relative or employees, direct/indirect services including related company; same customer/relative for 22 months in three years; retrospective attribution from service start for tax only; both special-income and special-profit definitions.'],
  ['62A(a)(4), (5)(a), (b)', 'Paragraph (4) explicitly deleted in both; four-worker exception; no more than four hours counts half, part-year proportion, individual and specified relative count as one.'],
  ['62A(a1)(1)(a), (b)', 'Personal-effort taxable income reduced by 25% of income less related-company payments; active-shareholder proportional 2(1) attribution; income below NIS 30 million times controlling holders counted with relatives, profitability above 25%.'],
  ['62A(a1)(2)(a), (b)(1), (2)', 'Avoid duplicate (a) attribution; partnership shares at least 10% bring in proportional partnership income and expense; under 10% uses (a2).'],
  ['62A(a1)(2)(c)(1), (2) and both definitions', 'Substantial-holder exception and alternative cumulative no-other-controlled-company plus NIS 750,000 accumulated-profit tests; inactive-company/no-profit exclusion; defined profit-holding person and 30% substantial holder including together-with-another reference. The counterintuitive not-exceeding wording in the profit-holding definition is also printed in the PDF; no editorial correction inferred.'],
  ['62A(a2)', '55% of attributed partnership taxable income, less controlling holder employment/business remuneration paid by company; personal-effort and under-10% partnership-share conditions; allocation by profit rights.'],
  ['62A(a3)', '55% dividend attribution where controlling holder active in dividend-paying company but recipient company not controlling payer; separate active-holder definition includes management, excludes director-only role.'],
  ['62A(b), (c)', '175 advance-payment turnover aggregation and collection from company or individual.'],
  ['62A(c1)', 'Only expenditure incurred to obtain special income deducted under 17; where unidentifiable, proportional production expenses by special-to-total income ratio.'],
  ['62A(c2)(1)–(5)', 'Company recognizes payment, deemed individual service income and corresponding company expense, previously personally taxed distributed profit disregarded; same-year dividend election offsets proportionate corporation tax and dividend withholding against individual liability, preserving Companies Law.'],
  ['62A(d), control and holder definitions', 'Means of control 88(1)–(4); active shareholder resident individual 30% or personally productive holder including management but not director-only; control reference 75B(a)(3), with company included for (a3).'],
  ['62A(d), other income (1)–(6), both personal-effort definitions', 'Interest/indexation/discount, dividends including capital profits, rent, asset-sale consideration, inventory securities and domestic or foreign-equivalent land/right association sales; personal-effort income is residual and personal-effort taxable income the attributable portion.'],
  ['62A(d), company, relations, officeholder, related party and partner', 'Section 76 company excluding foreign professional/controlled, preferred/benefited and approved enterprises; 85A(b) special relations; company/nonprofit/parallel officeholder branches; related party 103; partner profit/capital entitlement and loss participation.'],
  ['62A(d), profitability and related-company payments (1)–(3)', 'Profitability numerator adds related-company payments to personal-effort taxable income, denominator personal-effort income; related-company deductible-payment definition, avoidance purpose or missing declaration or Finance Committee-approved minister designation.']
], ['The PDF includes the expanded personal-effort, partnership and dividend attribution regime. It must not be treated as only the older officeholder or one-customer rule. No actual company attribution calculator was verified by this research-only batch.']);
add('63', [54], [
  ['63(a)(1)', 'Partnership activity to assessing-officer satisfaction; annual profit share treated as each partners income and reported in individual return.'],
  ['63(a)(2), (3)', 'First named resident partner or acting principal partner reports on request with all names, addresses and shares; if none resident, Israeli attorney, agent, manager or broker; nonfiling/information provisions apply.'],
  ['63(b), (c)', 'If partnership not proven, officer may assess selected person entitled to profits and partnership not body of persons for 162; discretion appeal under 153–158 preserved.'],
  ['63(d)', 'Finance Minister may designate partnership types as companies with distributions as dividends; defined publicly offered and exchange-traded partnership including other minister-designated exchange.'],
  ['63(e)(1), (2)', 'Director designated limited business partnerships and qualifying limited partners, whole or partial capital-gain classification for up to 183 days with conditions; definitions from Partnership Ordinance, 1975; minister with committee may extend by regulations.'],
  ['63(d), order publication annotation', 'Reading copy adds a sentence identifying the 2017 Income Tax Order on partnership types treated as companies. No such publication sentence is printed on official PDF page 54. It is an instrument locator rather than an additional operative condition; that order itself was not reviewed here.', 'difference']
], [], true);
add('64', [54, 55, 56], [
  ['64(a), all six definitions', 'Taxable income includes land gain; right refers to 103; house company to (b); profits include exempt income net benefit-year losses and company-paid uncharged shareholder tax; benefit years and transparent entity definitions.'],
  ['64(b)(1)(a), (b)(1), (2)', 'Section 76 company, at most 20 shareholders; transparent-entity look-through; specified relatives and members of named kibbutz/moshav classifications count as one.'],
  ['64(b)(2)(a), (b)', 'No annually elective transparent holder; agricultural cooperative written 30-day fixed partnership-status election and consequences of reversal while holding or after sale.'],
  ['64(b)(3)(a)–(d)', 'From six months after incorporation only specified buildings/land, permitted cash, qualifying-company shares or acquired land-association shares above 50%; five-year build, discretionary two-year extension, 70% buildable-area completion; 12-month investment-cash limit and qualifying retained-profit cash.'],
  ['64(b)(4)–(7)', 'Only qualifying property holding; foreign company transparent in residence states; Investment Encouragement exclusion with limited chapter 7(1) individual benefits; unanimous election within three months of incorporation.'],
  ['64(c), (1)–(4)', 'Income/loss allocation from incorporation by profit rights; personally taxed distributions disregarded; 175 advance base; collection from entity or holders to proportionate liability; pre-benefit shareholder loss exclusion.'],
  ['64(c)(5)(a), (b)', 'Share sale adjusts seller consideration and buyer basis for personally taxed undistributed profit, including company-acquired/allotted shares; 94B and Real Estate Taxation Law 71A excluded for those profits.'],
  ['64(c)(5)(c)(1), (2)', 'Assigned negative net benefit-year losses increase seller consideration; unused qualifying 28 or 92 losses may offset real gain or real land gain.'],
  ['64(d)(1), (2)', 'Failed condition ends house status from year start; building-sale/no-remaining-assets exception if qualifying property or shares bought next year or company liquidated next year.'],
  ['64(e), (f)', 'Unanimous withdrawal no later than month before year start, status ends following tax year; no re-entry.'],
  ['64(g)(1), (2)', 'Shareholder assessment or correction within later of ordinary limit or two years after entity assessment year; entity appeals assessment and holder appeals attribution/effect only, references 150 and 153.'],
  ['64(h)', 'Part V2 excluded except 104, 104A, 104B(a)–(c), 104D–104G.']
]);
add('64א', [56, 57], [
  ['64A(a), opening', 'Family company members within 88 relative paragraphs (1)/(2); taxable income includes land gain and losses; request within three months of incorporation; attribution to greatest-profit-right holder or nominated tied greatest holder with written consent.'],
  ['64A(a)(1), (2)', 'Benefit-period and (a3)-taxed dividend profit distributions disregarded including later distribution; definition includes exempt income net benefit-year losses and company-paid uncharged taxpayer tax; (2) explicitly deleted.'],
  ['64A(a)(3)–(6)', 'Retirement/death grants for family-company years neither expense nor member income; fund-payment and salary restriction for 47; combined advances; entity or taxpayer collection; pre-benefit losses excluded.'],
  ['64A(a)(7)(a), (b)', 'Seller consideration and buyer basis reduce by proportional undistributed profits; complete profit and purchaser definitions including (a3) dividends; no 94B for benefit years.'],
  ['64A(a)(7)(c)(1), (2)', 'Negative net losses assigned since 2014 increase seller consideration; exception if attributed taxpayer died before sale; unused 28/92 losses offset real gain or real land gain.'],
  ['64A(a)(8)', 'Specified disability, newcomer/returning resident, capital and nonresident advantages only to taxpayers proportional profit interest, references 9(5), 14(a)/(c), 97(b).'],
  ['64A(a1), (a2)', 'Qualifying replacement taxpayer notification within 60 days; missed notification or company failure ends eligible family status from year start.'],
  ['64A(a3)(1), (2) and definitions', 'Dividend in loss-of-status year taxed under 125B(3), no 126(b); death or acquisition of 25% by unrelated person uses 126(b); related party 103 and purchase includes allotment.'],
  ['64A(b)(1), (2)', 'Withdrawal notice no later than month before tax year start, effect from following tax year; no re-entry.'],
  ['64A(c), (d)', 'Company status retained for 9(14), 19 and Industry Encouragement (Taxes) Law except chapter 5; Part V2 exclusion and exact 104-series exceptions.'],
  ['64A, conditional-repeal annotation', 'Reading copy prefixes a note making repeal conditional on commencement of regulations under 64A1. Official PDF pages 56–57 print the operative section without this prefixed note. This is an effective-date annotation difference, not evidence that 64A is currently repealed.', 'difference']
], ['Current commencement status and final amendment 132 transition chain were not conclusively established in this comparison. Do not infer that a printed 64A1 regime is presently electable.'], true);
add('64א1', [57, 58], [
  ['64A1(a), shareholder, taxable income and benefit years', 'Shareholder is transparent-company member; taxable income includes land gain; benefit years are years of transparent-company status.'],
  ['64A1(a), company conditions (1)–(4)', 'Israeli resident private company with no public conversion under articles; at most 50 holders or Director-approved higher number; spouse/children, heirs and involuntary transferees aggregation; all resident individuals; one economic share class and only voting-right variation.'],
  ['64A1(a), company conditions (5)–(8)', 'Profit rights solely by shares and same as liquidation entitlement; not VAT-law financial institution; unanimous request within 60 days of incorporation.'],
  ['64A1(b), (1), (2)', 'Income, dividends and loss pass-through by profit rights for tax/rates/loss/exemption purposes; distributed taxable profits not income; distribution definition adds exempt income and subtracts company-paid uncharged holder tax.'],
  ['64A1(b)(3)(a)–(c), (4)', 'Current losses first against same-company income, previous assigned losses only holder income; (3)(c) explicitly deleted; source retained and personal-effort status requires active holder role.'],
  ['64A1(b)(5)–(7)', 'Proportional foreign-tax credit using 199; 175 advance-turnover allocation includes dividends/losses; collection from company and holders to proportional liability.'],
  ['64A1(b)(8)(a)–(c)', 'Proportional undistributed-profit seller/buyer adjustments; profit net loss floor at zero and purchaser definition; no 94B benefit years; negative net assigned losses reduce adjusted original cost up to that cost.'],
  ['64A1(b)(9), (10)', 'Holder sale notification within 90 days; Part V2 except its third chapter excluded.'],
  ['64A1(b)(11)(a), (b)', 'Liquidation assets transferred by rights exempt under Ordinance/land law absent change of use under 85/100/land 5(b); 0.5% purchase tax where land gain exempt; minister/committee exception, basis/date/value, losses, income-allocation and appreciation rule powers.'],
  ['64A1(c)(1), (2)', 'Minister/committee cessation rules with no re-entry; Director-approved liquidation request within year after breach year and deemed liquidation-start date at breach.'],
  ['64A1(d)(1), (2)', 'Later-of-two-year/ordinary holder assessment period; company assessment appeals and holder attribution/effect-only appeals, references 150/153.'],
  ['64A1(e)(1)–(10)', 'Delegated rules for basis, consideration, assessment, appeals, company advances and 181B excess-expense advances, profit allocation and rounding, midyear sales, returns, loss restrictions and active-role conditions.'],
  ['64A1, conditional-commencement annotation', 'Reading copy prefixes commencement conditional on regulations under this section. The official PDF pages 57–58 print the body without this prefixed warning. Current commencement is a separate unresolved question, not an operative wording conflict.', 'difference']
], ['The library must preserve the conditional warning. Presence of statutory wording in either source is insufficient to establish that this regime is available to a company today.'], true);
add('64א2', [58, 59, 60], [
  ['64A2(a), control/cost/relative/gain references and additional-rights request', 'Five terms refer to 88; complete planning application definition, residential and employment/commercial planning references 62A/62A2 and 83A1 acceptance conditions, all for long-term rental.'],
  ['64A2(a), depreciation income and taxable income', 'Depreciation-deduction amount under Ordinance or Inflation Adjustments Law for income property; taxable income includes land gain.'],
  ['64A2(a), exceptional income (1), (2)(a)–(c)', 'Inventory sale; other income above 5% except qualifying property, construction, rental and existing-building-right income, exchange securities/state loans/deposits and inflation-law section 7 business income; paragraph (4) rental sales within 20 years excluded from permitted rental income unless sale to lessor.'],
  ['64A2(a), exceptional income (3), (4) and closing definition', 'Paragraph (4) housing sales within 20 rental years except qualifying lessor sale; construction-acquired property sold within four rental years; income includes land gain but excludes specified urban-renewal sales under 49KB, 49LG and 49LG1.'],
  ['64A2(a), long-term rental, government company, planning law and first listing', 'Written contract containing planning-law schedule 6 long-term-rental definition (1)–(4); government decision 770 of October 9, 2013; Planning and Building Law 1965; first listing refers to 64A3(a)(2).'],
  ['64A2(a), sale to lessor', 'All specified paragraph (4) rented dwellings sold to one buyer committed to at least ten further rental years, after at least ten rental years before sale.'],
  ['64A2(a), tax, real estate and construction property', 'Tax includes land gain under land-law 6/7; foreign real estate included but association right excluded unless 64A7C; uncompleted property intended for income use with enabling plan on purchase date.'],
  ['64A2(a), short-held property (1), (2)', 'Ordinary property sold in under four years from purchase including exempt sale; rental housing sold within four years of becoming income property, except housing-definition paragraph (4).'],
  ['64A2(a), rental-housing-property opening', 'Acquisition window June 7, 2016–December 31, 2033; ordinary five-year and Negev/Galilee or timely additional-rights-request seven-year conversion windows; earlier-of formulation; Director extension up to three years or seven for more than 250 units, recorded special reasons.'],
  ['64A2(a), rental-housing-property (1)–(3)', 'State or government-company tender with at least half units rental for at least 15 years and only rental units/common share eligible; approved plan by December 31, 2033; government-company marketing and purchase agreement securing at least 15 years rental.'],
  ['64A2(a), rental-housing-property (4)(a)–(c)', 'Initial and annual government-company long-term-rental approvals; 20 contiguous units purchased/built in five years or seven with timely additional rights; special tender/seven-year branch with no permit obtainable within 30 months; 15 contiguous Negev/Galilee units and seven-year construction branch.'],
  ['64A2(a), income property and plan (a), (b)', 'Rental/ancillary 2(1) or 2(6) income ignoring temporary gaps, at least 70% buildable area and direct-use movables; specified managed-use and business-inventory exclusions; Israeli planning-law or foreign applicable plan definitions.'],
  ['64A2(a), income rental housing and asset', 'June 7, 2016–December 31, 2033 acquisition and residential-only letting with housing-definition (1)–(4); asset includes domestic/foreign realty, movables, rights and benefits.'],
  ['64A2(a), issuance/proceeds assets (1)–(3)', 'State loan, deposit or cash held from first Israeli listed issuance for two years, later issuance for one year, or property-sale consideration for one year.'],
  ['64A2(a), REIT, rental plan and determining period; (b)', 'REIT refers to 64A3; at least 15-year residential plan may include ancillary uses; determining period seven years from Amendment 222 commencement; other terms adopt Real Estate Taxation Law absent contrary provision.'],
  ['64A2, date gloss and punctuation', 'Reading copy adds June 7, 2016 in parentheses after the determining-period definition; the PDF page 60 has no parenthetic date. It also has an isolated ASCII opening quotation mark before the rental-housing definition body not present on PDF page 59. These are annotation/transcription artifacts rather than additional eligibility terms.', 'difference']
], ['The retained official consolidation already contains the expanded rental-property windows and 2033 end date. Prior 2018 circulars are historical support and cannot substitute for this wording. A full final Amendment 285 and transition-chain review is still pending.'], true);
add('64א3', [60, 61], [
  ['64A3(a)(1)–(4), including (3A)', 'Israeli incorporation, management and control; 24-month first listing or 48-month rental-property branch with 30% tests at 24/36 months; prelisting permitted activity only, continuing Israeli trading, no Part V2 or land section 70 asset transfer.'],
  ['64A3(a)(5)(a)–(d)', 'June 30/December 31 prelisting tests: qualifying assets at least 95%, construction actual cost at most 20%, specified receivables, cash and securities; deleted (b)/(d); Israeli income/rental property at least 75% of relevant real estate.'],
  ['64A3(a)(5A)(a), (b)', 'Postlisting same dates and (5) tests; income/rental/issuance assets at least 75% and NIS 200 million; leverage 60% ordinary income property plus 80% rental property plus 20% other assets.'],
  ['64A3(a)(6)(a)–(c)', 'Five-or-fewer holders under 70% from three years after listing, under 50% from five; individual cap 30% then 20% after three more years; fund/insured/unit-holder look-through, relatives aggregation, Securities Law holding definition.'],
  ['64A3(a)(7), (8)', 'Income transfer from listing under 64A9; annual 131 accountant certificate for conditions (1)–(7) from incorporation.'],
  ['64A3(b)(1), (2), (c)', 'Annual all-asset election between adjusted historic cost and unencumbered willing-buyer value, less unused-land improvements until rental income; unutilized-land definition; minister/committee valuation and inclusion powers.'],
  ['64A3(c1)', 'Minister/committee power to prescribe minimum rental-property holdings and limits for housing-specific benefits.'],
  ['64A3(c2)(1)–(4)', 'Excess single-holder shares lose rights and become dormant under Companies Law 308; if collective concentration still failed, substantial holders dormant proportionately, floor 9.99% of nondormant shares.'],
  ['64A3(d)(1)–(3)', 'Loss of condition ends status; (5A) limited cure within three months maintained continuously one year, otherwise retrospective to first failed test; liquidation ends status.'],
  ['64A3(d)(4)(1), (2) and definitions', 'Elective cessation later of selected date or 90 days; general-assembly approval with three quarters disinterested/noncontrolling votes excluding abstentions and Companies Law 276 disclosure, or opposing votes at most 2%; control 268 and personal-interest definitions.']
]);
add('64א4', [61, 62], [
  ['64A4(a), (b)', 'Transferred taxable income under 64A9 attributed to holders for tax, rates and loss use; tax at transfer time.'],
  ['64A4(c)(1)–(3)', 'Exceptional income 70% without exemption/deduction/credit/offset; short-held property under 121/126; qualifying non-short-held rental income and real land gain 20%.'],
  ['64A4(d)(1)–(3)', 'Source follows fund; no personal-effort classification; depreciation amount and transfer beyond income plus 64A9(b) depreciation treated as capital/land gain.'],
  ['64A4(e)(1)–(3)', 'Unattributed fund income: short-held gain at 126, exceptional income 60%, other income under general law.'],
  ['64A4(f)(1), (2)', 'Qualified retirement fund or public institution with half land-sale-tax exemption, references 9(2); treaty-country analogous retirement/long-term savings and pension funds with exempt residence-state retirement profits; exceptional and specified short-held housing-sale income excluded.'],
  ['64A4(g)–(i)', 'Foreign taxes deducted from relevant income without credit to fund/holders; fund losses not passed to holders; Investment Encouragement chapter 7(1) excluded.']
]);
add('64א5', [62], [
  ['64A5(a), (1), (1A)', 'Fund or Director-approved bank/exchange member withholds; gain and depreciation under 91 or land-law 48A with short-held/housing exclusions; qualifying rental income/gain at 20%.'],
  ['64A5(a)(2), (3)', 'Exceptional income 70%; other income maximum 121 or approved minister rate, or 126(a), as relevant.'],
  ['64A5(a)(4)(a)–(c)', 'Exempt mutual fund final-tax treatment despite 129C with no tax relief/offset; ordinary gain no withholding, exceptional 60%, other 126(a); short-held gain exception preserved.'],
  ['64A5(b)', 'No withholding for 64A4(f) holder except exceptional or specified short-held housing-sale income.'],
  ['64A5(c)(1), (2)', 'Fund income already taxed under 64A4(e) becomes dividend on transfer, ordinary/substantial-holder dividend withholding, no holder credit for fund tax.'],
  ['64A5(d), (e)', 'Officer written waiver/reduction for lower or exempt liability; withheld amounts paid on prescribed date with prescribed report.']
]);
add('64א6', [62], [
  ['64A6(1)', 'Assessing officer or land-tax Director can assess fund income and tax after holder transfer under applicable assessment law.'],
  ['64A6(2)', 'Only fund challenges its own assessment; holder can challenge effect on own income but not fund assessment.'],
  ['64A6(3)', 'Assessment-related additional tax collected only from fund and refunds made only to fund.']
]);
add('64א7', [62, 63], [
  ['64A7(a), transfer conditions (1)–(4)', 'Qualifying property to future REIT for shares with optional other consideration; proportional value, before listing, all rights transferred and prior Director approval.'],
  ['64A7(a), all other definitions', 'Share-exchanged portion only; founder substantial-holder timing including earlier of 180 days from formation or transfer and rental-specific from-transfer branch; allotted shares and qualifying income/rental property.'],
  ['64A7(b)', 'Other terms here and 64A7A–C adopt Part V or Real Estate Taxation Law absent express contrary provision.'],
  ['64A7(c)(1)–(3)', 'No land-gain tax on share-exchanged transfer; later share sale uses Part V and carried proportional original cost, acquisition day and adjusted cost under land-law 47.'],
  ['64A7(d)(1), (2)', 'Failure to list under 64A3(a)(2) or founder substantial-holder status recaptures deferred tax from transfer date with interest/indexation.'],
  ['64A7(e)(1)', 'Company purchase tax 0.5%; if nonshare consideration exceeds half, reduced rate only share-exchanged part and ordinary rate on other part.'],
  ['64A7(e)(2), (3)', 'Listing failure recaptures purchase-tax difference with interest/indexation; company carries proportional property basis and founder acquisition day.']
]);
add('64א7א', [63], [
  ['64A7A(a), (1)–(3)', '0.5% purchase tax for qualifying rental housing/income housing; recapture with indexation/interest if no listing, no income use within five/seven-year regional/additional-rights windows or Director extension, or short-held classification.'],
  ['64A7A(b)', 'Director determines purchase value where only part of planned dwellings are rental housing.']
]);
add('64א7ב', [63, 64], [
  ['64A7B(a), transfer (1)–(4)', 'Qualifying property to listed REIT for proportionate allotted shares within determining period; all rights, after listing and approved trustee custody, other consideration permitted.'],
  ['64A7B(a), all remaining definitions', 'Share-exchanged portion, earlier of actual share sale and 60-month deferral end, transferor not substantial holder immediately after transfer, allotted shares, qualifying property and Director-approved trustee; end value averages closing price on preceding 30 trading days.'],
  ['64A7B(b)(1)–(3)(a)–(c)', 'Deferred land gain on share-exchanged portion; Part V deemed sale at earlier date, actual proceeds or end value, carried proportional basis, acquisition day and adjusted acquisition cost.'],
  ['64A7B(c), (d)', 'Individual share-sale rate under land-law 48A; fund property basis is immediate post-transfer value and acquisition day fund acquisition date.'],
  ['64A7B(e)(1), (2)', 'Post-deferral actual share sale uses deemed reacquisition at end date and deemed consideration as original cost.'],
  ['64A7B(f)(1), (2)', 'Trustee written notice of deferral end and sale withholding under (b)/(c), remitted within seven days.']
]);
add('64א7ג', [64, 65], [
  ['64A7C(a), association definition and (1)', 'Includes foreign-equivalent land association and formerly listed association delisted before purchase; at most ten shareholders.'],
  ['64A7C(a)(2)(a)(1), (2), (b), transparent entity', 'Resident association not transparent unless from formation with restrictions on annually elective holders; family-company and agricultural-cooperative 30-day locked election branches, no post-sale changed election; transparent entity income attributed to owners. The reference to formation/purchase of a house company in the cooperative branch is also present in the PDF; no corrective substitution made.'],
  ['64A7C(a)(3)–(5), purchase date', 'Only direct land rights; no present/past Investment Encouragement treatment; no Part V2/land 70; acquisition date first satisfaction of (b)(1).'],
  ['64A7C(b)(1), (2)', 'At least 50% control acquired other than allotment without Part V2/land 70 and retained; foreign association prior Director approval and transparent in residence jurisdictions.'],
  ['64A7C(c)(1)–(4)', 'Fund proportionate pass-through income/loss/assets/liabilities from purchase; prorated acquisition year; old losses only against same association; new foreign losses use 29.'],
  ['64A7C(c)(5), undistributed-profit definition', 'Pre-purchase accumulated profits passed to holders as dividends under 125B or 126; definition includes taxed/exempt-equivalent profits less tax, distributed dividend and unused association loss.'],
  ['64A7C(c)(6)–(9), loss/benefit-year definitions', 'Association-right purchase creates no property depreciation/gain step-up; original asset basis/day retained; foreign tax 64A4(g); assigned negative net benefit-year losses added on association-share sale; cessation ends pass-through and restores ordinary applicable laws.'],
  ['64A7C(d), (e)(1), (2)', 'Other holders subject to (c)(3)/(4) and (e); proportional taxable income/loss pass-through; personally taxed distribution disregarded and advance base under 175.'],
  ['64A7C(e)(3), (4)', 'Other holders pre-purchase 125B dividend profits deemed distributed on transition; four-year tax deferral without interest/indexation, then 159A(a) accrual after deferral end.'],
  ['64A7C(e)(5)(a), (b)', 'Sale of pre-transition assets: individual, foreign entity and 9(2) holder subject to time-apportioned pre-transition maximum 121 or 126(a), and post-transition 91(b)(1)/(2), land 48A(b)(1)/(1A) or 126(a).'],
  ['64A7C(e)(6)(a)–(c), (7)', 'Share sale reduces seller consideration/buyer cost by proportionate personally taxed undistributed profit; no 94B/land 71A; negative net assigned losses added; complete purchaser, loss and benefit-year definitions; pre-purchase holder loss cannot offset association-sourced income.'],
  ['64A7C(f)(1), (2)', 'Holder assessment within later of normal limit and two years from association-assessment year; association challenges under 150/153, holder challenges attribution/effect but not association assessment.']
]);
add('64א8', [65], [
  ['64A8, complete paragraph', 'Same-year loss on fund-share sale offset under 92 or against fund income transferred to holder that year except exceptional income.']
]);
add('64א9', [66], [
  ['64A9(a)(1)', 'At least 90% taxable income excluding gain on income-property sale, plus exempt income less nondeductible expenses, transferred by following April 30.'],
  ['64A9(a)(2)(a), (b)', 'Gain on income-property sale transferred within 12 months; exempt replacement-property gain under land chapter 5(3) excluded if qualifying replacement within statutory period.'],
  ['64A9(b)(1), (2)', 'Despite Companies Law 302(b) profit definition, depreciation-income distribution permitted by following April 30; amount reduces future distributable profits and gain on same income property.']
]);
add('64א10', [66], [
  ['64A10(1), (2)', 'Special chapter continues for pre-cessation income transferred by following April 30; no special chapter for post-cessation income; cessation-day definition.']
]);
add('64א10א', [66], [
  ['64A10A(a)', 'Sale to lessor of definition (4) dwellings before 20 rental years: purchaser 15% purchase tax unless government housing company certifies at least ten residential-rental years and annual actual use except temporary gaps.'],
  ['64A10A(b)', 'Ordinary qualifying purchase tax paid by land-law 90A deadline plus Director-satisfactory security for possible 15% tax.']
]);
add('64א11', [66], [
  ['64A11 opening and (1)', 'Finance Minister/committee powers for REIT and holder income including land gain; income relating to another holders period, possible no exemption, rates and withholding despite 64A5.'],
  ['64A11(2)–(4)', 'Reclassifying share capital gain under Part II with conditions, distribution order and source/profit/land-gain attribution and loss restrictions, other implementation and post-REIT adjustments.']
]);
add('64ב', [66, 67], [
  ['64B(a)', 'Officer may designate registered spouse whose taxable income two years before first relevant year exceeded half combined taxable income.'],
  ['64B(b)', 'Joint written election at least three months before year start, elected spouse preceding-year income at least 25% of other; common-source income excluded where 66(d) conditions fail, including for (d)(2).'],
  ['64B(c)', 'If neither had taxable income in reference year officer may select, preserving joint-election right.'],
  ['64B(d)(1), (2), (e)', 'Designation/election lasts at least five years except no longer spouses or Director decision; elected spouse under 25% in actual year permits redesignation that year; Director rulemaking power.']
]);
add('65', [67], [
  ['65, opening and aggregation', 'Spousal income charged to registered spouse; aggregation of transparent-company 64A1 income, interest/discount/indexation, REIT 64A2 income and capital gain of minor child under 18.'],
  ['65, exception', 'Exception for assets yielding interest, REIT income or gain that were inherited or arose from compensation/insurance for bodily injury.']
], ['Transparent-company cross-reference is literal printed wording; it does not resolve the separate conditional commencement of section 64A1.']);
add('65א', [67], [
  ['65A(a)', 'Assessing-officer file concerning spousal income must bear both spouses names.'],
  ['65A(b)', 'Historical until-end-of-1998 exception for files opened before January 1, 1989, unless Director decision or written request by either/both spouses.']
], ['The displayed 1998 transition is a historical retained clause, not a new present-day exception.']);

if (records.length !== 40 || new Set(records.map(x => x.id)).size !== 40 || targets.some(e => !records.find(r => r.id === e.id))) throw new Error('Scope accounting failed');
records.sort((a, b) => targets.findIndex(e => e.id === a.id) - targets.findIndex(e => e.id === b.id));
fs.writeFileSync(`${base}/reviews.json`, JSON.stringify({
  checked: '2026-11-07',
  scope: 'Exactly the first 40 entries of law.entries.filter(e => e.partId === part-04).slice(0, 40), sections 49 through 65A including insurance, kibbutzim, partnerships, companies, REITs and spouse rules.',
  counts: { entries: records.length, checks: records.reduce((n, r) => n + r.checks.length, 0), aligned: records.filter(r => r.result === 'aligned').length, difference: records.filter(r => r.result === 'difference').length, inconclusive: 0 },
  reviews: records
}, null, 2) + '\n');

const training = JSON.parse(fs.readFileSync('research/training-deduction/sources.json', 'utf8')).documents;
const sources = [
  {
    id: 'ordinance-official', title: 'Income Tax Ordinance: retained official-hosted consolidation',
    ...file('dist/legal/income-tax-ordinance-btl.pdf'), url: 'https://www.btl.gov.il/Laws1/00_0103_000000.pdf',
    readScope: 'All target operative text on PDF pages 49–67 compared with the 40 structured entries. All 19 pages freshly rendered and personally visually inspected; only 49 through 65A reviewed, not the later section 66 text also visible on page 67.',
    capture: 'Existing unchanged source retained in repository and rehashed on November 7, 2026; not a fresh capture and not independently certified as governing current law.'
  },
  {
    id: 'structured-snapshot', title: 'Unofficial structured reading copy, revision 3080806',
    ...file('dist/legal/ordinance.json'), url: 'https://he.wikisource.org/w/index.php?title=%D7%A4%D7%A7%D7%95%D7%93%D7%AA_%D7%9E%D7%A1_%D7%94%D7%9B%D7%A0%D7%A1%D7%94&oldid=3080806',
    readScope: 'Exactly all 40 target entries read in full, including their operative text and displayed annotations; whole-file hash identifies snapshot, not whole-Ordinance review.',
    capture: 'Existing unchanged captured snapshot reused. Entry text and HTML each separately hashed in review records.'
  },
  {
    id: 'official-extraction', title: 'Derived official consolidation page extraction',
    ...file('research/ordinance/official-pages.json'), url: null,
    readScope: 'Page locator and extracted text for pages 49–67. Actual rendered images controlled the comparison where extracted Hebrew ordering was unreliable.',
    capture: 'Existing derived extraction reused; not a second legal authority.'
  },
  ...[
    ['amendment273', 'research/training-deduction/amendment273-gazette.pdf', 'Final Amendment 273, Gazette 3262 of July 25, 2024', 'Both rendered pages personally visually inspected; section 1 inserted 53A and section 2 commencement, payment-year application and request window directly read. This selected final act does not establish a complete subsequent amendment chain.'],
    ['reserve-deposits-2024', 'research/training-deduction/reserve-deposits-2024.pdf', 'Tax Authority August 5, 2024 reserve-service contribution instruction', 'Rendered PDF page 1 personally visually inspected, especially A(1)–(5) and initial administrative steps; later pages and whole instruction not newly reviewed in this batch.']
  ].map(([id, path, title, readScope]) => ({id, title, ...file(path), url: training.find(d => d.path === path).url, readScope, capture: 'Existing official-hosted original reused and rehashed on November 7, 2026.'}))
];
const renderedProofs = [
  ...Array.from({length: 19}, (_, i) => `${base}/law-${String(i + 49).padStart(3, '0')}.png`),
  'research/training-deduction/amendment273-001.png',
  'research/training-deduction/amendment273-002.png',
  'research/training-deduction/reserve-deposits-001.png'
].map(file);
fs.writeFileSync(`${base}/sources.json`, JSON.stringify({
  checked: '2026-11-07', sources, renderedProofs,
  renderCommand: 'pdftoppm -f 49 -l 67 -r 100 -png dist/legal/income-tax-ordinance-btl.pdf research/legal-review-entities/law',
  webChecks: [
    {url: 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info-231225-1/he/spokesman_announcment_pa231225-1.pdf', result: 'Official December 23, 2025 collection guidance located in search, but direct web fetch returned 403. Not used as a paragraph-comparison authority or current-law conclusion.'},
    {url: 'https://main.knesset.gov.il/activity/legislation/laws/pages/LawBill.aspx?lawitemid=1056856&t=LawReshumot', result: 'Final Amendment 285 national legislation database locator appeared in search; direct open redirected to geographic maintenance page. No final-act text was verified from this page.'},
    {url: 'https://www.gov.il/BlobFolder/guide/economic-plan/he/EconomicPlan_PreviousYears_2013-2014_proposed%20economic%20plan%20for%202013-2014.pdf', result: 'Search located historical proposal discussing uncommenced transparent-company regulations. Proposal not treated as final legislation or proof of 2026 commencement status.'}
  ],
  limits: [
    'No full final-amendment, commencement, transition, subordinate-legislation, order or judgment chain is certified.',
    'Existing entity, company-shareholder and REIT research was used only to locate issues. It did not substitute for direct comparison of target clauses on pages 49–67.',
    'All individual deleted or repealed slots in this 40-entry scope are explicitly printed in the reference: 59, 60, 62A(a)(4), 64A(a)(2), 64A1(b)(3)(c), 64A3(a)(5)(b) and (d). No missing printed historical slot was invented.',
    'Indexed amounts, source annotations and historical/cohort provisions are distinguished from operative wording and present availability.'
  ]
}, null, 2) + '\n');
console.log(JSON.stringify({entries: records.length, checks: records.reduce((n,r)=>n+r.checks.length,0), differences: records.filter(r=>r.result==='difference').map(r=>r.number)}));
