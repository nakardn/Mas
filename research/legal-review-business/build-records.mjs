import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const root = new URL('../../', import.meta.url), folder = 'research/legal-review-business/';
const read = p => readFile(new URL(p, root));
const hash = b => createHash('sha256').update(b).digest('hex');
const law = JSON.parse(await read('dist/legal/ordinance.json'));
const records = [];
const commonPending = [
  'The complete original enactment, final amendment, commencement, saving, transition and later override chain remains pending. Agreement with this retained consolidation does not certify the governing version for a particular taxpayer or date.',
  'All applicable regulations, orders, judgments, administrative implementation and actual taxpayer classifications require separate review. No comprehensive legal, effective-date or regulations review is claimed.'
];
function add(number, pdfPages, summary, checks, extra = {}) {
  const e = law.entries.find(e => e.number === number);
  if (!e) throw Error('Missing target ' + number);
  records.push({ number, id: e.id, checked: '2026-11-07', result: extra.result || 'aligned', summary, pdfPages,
    checks: checks.map(([clause, finding, result = 'aligned']) => ({ clause, finding, result })),
    observations: extra.observations || [], amendmentChecks: extra.amendmentChecks || [],
    pending: [...commonPending, ...(extra.pending || [])],
    sources: ['ordinance-official', 'structured-snapshot', ...(extra.sources || [])],
    capturedTextSha256: hash(e.text), snapshotHtmlSha256: hash(e.html),
    comprehensiveLegalReview: 'pending', comprehensiveEffectiveDateReview: 'pending', comprehensiveRegulationsReview: 'pending' });
}
add('75יב', [79,80], 'All testamentary-trust definitions, attribution, elections, relief and exit provisions agree.', [
  ['75יב(א)(1)', 'The trust must be created by a will.'],
  ['75יב(א)(2)', 'All settlors must be the testators and Israeli residents when they died.'],
  ['75יב(ב)', 'Trustee income and assets are attributed to the beneficiary.'],
  ['75יב(ג)(1)', 'At least one Israeli-resident beneficiary makes the trust resident; income and asset residence follow that classification.'],
  ['75יב(ג)(2)', 'With no Israeli-resident beneficiary, 75י(c) and (e) apply.'],
  ['75יב(ד)', 'Both contribution to the trustee and distribution to a beneficiary are excluded from a Part V sale.'],
  ['75יב(ה)', 'For a single resident beneficiary, trustee and beneficiary can request beneficiary assessment and liability; 75ו and this section are displaced except (d) and (g). A resident spouse counts together only under the stated spouse condition. Filing follows 75ז(h), with its paragraphs (1)–(3) applied mutatis mutandis.'],
  ['75יב(ו)', '75ז(g) applies mutatis mutandis.'],
  ['75יב(ז)', 'First resident, veteran returning resident or returning resident under 14(a)/(c), with no other resident beneficiary in the tax year, attracts the specified 14(a)/(c)/(d), 16 or 97(b)/(b3) relief in addition to 75ו.'],
  ['75יב(ח)', 'Cessation of the beneficiary’s Israeli residence invokes 100א at that time, mutatis mutandis.']
], {pending:['Actual will, settlor death residence, beneficiary residence changes, spouse aggregation, election and newcomer exemption cohorts are not established by textual agreement.']});
add('75יג', [80], 'Both consequences of a corporate contribution agree.', [
  ['75יג opening', 'Contribution of an asset by a body of persons to a trustee triggers both listed consequences.'],
  ['75יג(1)', 'The contribution is a sale for Ordinance purposes.'],
  ['75יג(2)', 'The asset is deemed a dividend to the individual shareholders holding direct or indirect rights in that body.']
]);
add('75יד', [80], 'All termination-loss and beneficiary asset-continuity rules agree.', [
  ['75יד(א) allocation', 'After resident or foreign-settlor trust termination and asset distribution, unused losses that would have been Israeli-taxable profits pass to settlors in proportion to contribution-date asset values.'],
  ['75יד(א) definition', 'For this paragraph, resident trust excludes one whose settlors all died before the tax year.'],
  ['75יד(ב)', 'The listed foreign-beneficiary, will, Israeli-beneficiary and all-settlors-deceased resident trusts pass remaining qualifying losses to beneficiaries according to asset and income distributions over the four-year period ending with the termination year.'],
  ['75יד(ג)', 'Trustee income-source classification and carried-forward character of prior-year losses are retained.'],
  ['75יד(ד)', 'Beneficiary original cost, remaining original cost and acquisition day follow the trustee; depreciation is the amount the trustee could deduct.']
]);
add('75טו', [80], 'Trustee compliance and the precise secondary collection rules agree.', [
  ['75טו(א)', 'Tax payment, reporting, collection and penalties apply to the trustee for trust income and assets unless expressly varied by the chapter.'],
  ['75טו(ב)', 'Final tax debt of a resident-trust trustee can be collected from each settlor, including a settlor who ceased Israeli residence.'],
  ['75טו(ג)', 'The same settlor collection rule applies to a foreign-beneficiary trust where the officer finds 75י(a)(4)(b) conditions were not met despite declarations.'],
  ['75טו(ד)', 'A beneficiary receiving a distribution after the start of the debt year is also collectible, whether the trust ended or not; the cap is the lower of final tax debt and the amount or asset value received.'],
  ['75טו(ה)', 'The listed foreign-settlor, foreign-beneficiary and nonresident-beneficiary will trusts do not file a 131 return on foreign-produced/accrued trustee income merely because the trustee is resident or reports Israeli income.'],
  ['75טו(ו)', 'Final tax debt imports 119א(d) and includes fines under the Ordinance or the 1980 late-payment tax-fine law.']
]);
add('75טז', [80], 'All three general trustee provisions agree.', [
  ['75טז(א)', 'Multiple trustees are jointly and severally liable for tax on trustee income.'],
  ['75טז(ב)', 'A trust-asset holding company is not required to file under 131 or pay tax on trustee income or trust assets held for the trustee.'],
  ['75טז(ג)', 'Israeli residence of a trustee alone does not add income-tax or filing liabilities beyond those the chapter would impose with all foreign trustees.']
]);
add('75טז1', [80,81], 'Current filing duties agree; the reading copy preserves earlier newcomer exceptions while the official body prints their repeal/deletion with a cohort footnote.', [
  ['75טז1(א)', 'An Israeli-resident settlor creating a trust or contributing an asset or asset income must notify the Director within 90 days of creation or contribution.'],
  ['75טז1(א1)', 'The official body says repealed; the reading copy retains the earlier ten-year foreign-asset-only exception, subsequent 30 April or annual-return timing, and labels it repealed for first/veteran returning residents beginning in 2026. These are different current-body versus historical presentations.', 'difference'],
  ['75טז1(ב)(1)', 'The prescribed notice identifies every settlor and beneficiary, trustee and protector if any, and each person’s residence.'],
  ['75טז1(ב)(2)', 'Contributed assets or assets yielding contributed income include original/residual cost and acquisition day under 88, relevant real-estate purchase value/day and residual value under 47, and contributed asset-income details.'],
  ['75טז1(ב)(3)', 'The asset or income contribution date is required.'],
  ['75טז1(ג)(1)', 'A foreign-settlor trust becoming resident or foreign-beneficiary because the settlor becomes resident requires notice by 30 April of the next tax year or the 131 return date; asset/income details cover contributions during the five preceding years.'],
  ['75טז1(ג)(2)', 'The official body says deleted; the reading copy retains earlier newcomer exceptions: ten-year foreign-assets-only deferral, consequences of an Israeli contribution during the window, and immediate Israeli-asset-only reporting if Israeli assets already existed at arrival. Its 2026 cohort note differs from the body’s abbreviated deletion.', 'difference'],
  ['75טז1 footnotes 52–53', 'Official footnotes direct both the (a1) repeal and (c)(2) deletion to Amendment 272 section 12(a); the selected final act confirms the first-resident/veteran-returner cohort from 1 January 2026.']
], {result:'difference', sources:['amendment272'], observations:[
  'This is a governing-cohort and historical-body presentation difference, not evidence that the earlier exception remains available to a new 2026 arrival.',
  'The earlier exception wording in the reading copy was read in full, but its complete pre-2026 enactment and amendment chain has not been independently reconstructed.'
], amendmentChecks:[
  {sourceId:'amendment272',pdfPages:[2],finding:'Final Act section 2 repeals 75טז1(a1) and deletes 75טז1(c)(2).'},
  {sourceId:'amendment272',pdfPages:[4],finding:'Section 12(a) applies the listed changes, including 75טז1, to a person becoming a first Israeli resident or veteran returning resident under 14(a) from 1 January 2026.'}
], pending:['Trust filing help must distinguish actual arrival cohort, trust change date, asset location and annual-return obligation. No historical text should be used as a universal 2026 filing exemption.']});
add('75טז2', [81], 'Notice duties and the added control-person regime agree; the reading copy separately retains the deleted newcomer suffix for earlier cohorts.', [
  ['75טז2(א) opening', 'A trustee notifies the Director using the prescribed form for the listed events.'],
  ['75טז2(א)(1)', 'A testamentary trust is reported within 90 days of fulfillment of the will provisions establishing it.'],
  ['75טז2(א)(2) deadline', 'Trust type change is reported by 30 April of the following tax year, or at the 131(a)(5b) return date when required.'],
  ['75טז2(א)(2) former suffix', 'The official current paragraph omits the former newcomer-only, foreign-assets-only type-change exception; the reading copy retains it with a note that the suffix was deleted for the 2026-and-later first/veteran returner cohort.', 'difference'],
  ['75טז2(א)(3)', 'Termination of resident trusts, resident will trusts under 75יב(c)(1), or trusts holding Israeli assets is reported by following 30 April or applicable trustee/settlor return date; distribution details are all assets or Israeli assets as specified.'],
  ['75טז2(ב)', 'The same notices apply mutatis mutandis to a settlor electing assessment/liability, representative settlor or representative beneficiary under 75ו1, 75ז(h) or 75יב(e).'],
  ['75טז2(ג)(1)', 'Resident trustee not required to file under 131(a)(5b) reports the trust’s controlling persons and residence within 90 days of creation; control-person definition follows paragraph (3) of 135ב.'],
  ['75טז2(ג)(2)', 'After an initial notice, changes of controlling persons are notified by 30 April of the next tax year with post-change identities and residences.'],
  ['75טז2(ג)(3)', 'Treasury with Finance Committee approval may prescribe identification, registration, documentation, document retention and recordkeeping rules for those controlling-person details.'],
  ['75טז2 footnote 54', 'The official footnote explicitly links deletion of the (a)(2) suffix to Amendment 272 section 12(a).']
], {result:'difference', sources:['amendment272'], observations:['The new paragraph (c) must not automatically be assigned the newcomer-cohort commencement merely because it was enacted by the same amendment; the selected section 12(a) specifically names 75טז2(a)(2).'], amendmentChecks:[
  {sourceId:'amendment272',pdfPages:[2],finding:'Final Act section 3(1) deletes the (a)(2) suffix beginning with the named nonapplication words; section 3(2) inserts the three controlling-person notice paragraphs (c).'},
  {sourceId:'amendment272',pdfPages:[4],finding:'Section 12(a) explicitly includes the 75טז2(a)(2) change in the 1 January 2026 first-resident/veteran-returner cohort. Section 13 separately sets an initial 120-day notice deadline from 1 January 2026 for trusts created before publication under the newly added (c) regime.'}
], pending:['Independently establish ordinary commencement and the specific section 13 initial-notice transition for new/existing trusts, as well as actual controlling-person classifications; do not collapse all of Amendment 272 into a single universal 2026 start.']});
add('75טז3', [81], 'The deleted beneficiary-notice slot is explicitly printed and agrees.', [['75טז3', 'Both copies expressly print a repeal marker; the official page also retains the beneficiary-notice title. This is verified from actual text, not inferred from a numbering gap.']]);
add('75יז', [81], 'All six exclusions from the trust chapter agree.', [
  ['75יז(1)', '88-defined mutual fund and foreign collective-investment fund excluded.'],
  ['75יז(2)', 'Provident fund excluded.'],
  ['75יז(3)', 'Trust created to secure a particular obligation excluded.'],
  ['75יז(4)', 'Estate administrator, court-appointed guardian, bankruptcy trustee, named Companies Law officeholder, company liquidator and receiver excluded.'],
  ['75יז(5)', 'Endowment that is a public institution under 9(2) excluded.'],
  ['75יז(6)', '102-defined trustee excluded.']
]);
add('75יח', [81], 'All four regulation-making powers agree; linked regulations remain annotations.', [
  ['75יח opening', 'Treasury action requires Finance Committee approval.'],
  ['75יח(1)', 'Power concerns credit to trustee, settlor or beneficiary for foreign tax paid by those persons on trust income taxed both in Israel and abroad.'],
  ['75יח(2)', 'Power covers trustee taxable income, capital gains on trust assets, original cost and acquisition day.'],
  ['75יח(3)', 'Power covers proportionate taxation by specified foreign individual beneficiaries/settlers or eligible residents under 75ז(e), conditions/adjustments, contribution capital gains and assessment/income changes after ordinary deadlines.'],
  ['75יח(4)', 'Power includes chapter conditions, restrictions, adjustments and trusts ceasing the named resident, foreign-settlor or foreign-beneficiary classifications.']
], {observations:['The reading copy appends two 2008 regulation references. They are not additional enacted paragraphs of 75יח and are not comprehensively re-reviewed in this batch.']});
add('76', [82], 'The complete closely held company definition and aggregation rules agree.', [
  ['76(א)', 'Applies to a company controlled by at most five persons that is neither the defined subsidiary nor a company with substantial public interest.'],
  ['76(ב)', 'Direct or indirect actual, possible or acquirable control is included; the nonexhaustive tests cover majority share capital, voting power, issued capital or rights to most distributed income.'],
  ['76(ג)', 'Subsidiary exclusion requires shares representing at least 80% of capital held or controlled by companies outside the chapter.'],
  ['76(ד)(1)', 'A person and relatives count as one; relatives include spouse, sibling, parent, grandparent, descendant, spouse’s descendant and each listed person’s spouse.'],
  ['76(ד)(2)', 'Person and representative count as one.'],
  ['76(ד)(3)', 'Partners in a partnership count as one.'],
  ['76(ה)', 'Appeal under 153–158 against the Director’s exercise of powers under 77 and 78 remains available.']
], {observations:['The appended 2025 amendment heading belongs to source editorial structure; it is not another substantive paragraph of 76.']});
add('77', [82], 'All deemed-distribution conditions, amounts, definitions, consequences and the repeal marker agree.', [
  ['77(א) conditions', 'Failure to distribute at least 50% of the particular year’s profits by five years after that year; accumulated profits above NIS 10 million; ability to distribute without harming business existence/development; and avoidance or reduction of tax are cumulative conditions.'],
  ['77(א) procedure', 'Director consults the advisory committee and affords a reasonable opportunity to be heard before instructing the officer.'],
  ['77(א) amount and floor', 'Direction covers up to 50% of the year’s profits after deducting that year’s distributed dividend, while accumulated profits at both specified year ends cannot be reduced below NIS 6 million.'],
  ['77(א) accumulated profits', 'Taxable plus exempt income, including real-estate gain under 6, accumulated from incorporation through the specified year, less tax, dividends through that year and unoffset losses; capped by Companies Law 302(b) profits plus capitalized profits.'],
  ['77(א) transparent-entity adjustment', 'For a company with transparent-entity rights, the cap adds transparent-entity profits not already included in 302(b) profits.'],
  ['77(א) transparent-entity profits', 'Attributed profits retained by the transparent entity and not distributed by year end, net of tax, are included according to the company’s share.'],
  ['77(א) transparent entity', 'Body of persons in which the company holds year-end rights and whose profits and losses are attributed to right holders.'],
  ['77(א) particular-year profits', 'Year-end accumulated profits less preceding year-end accumulated profits plus dividends distributed in that tax year.'],
  ['77(ב)', 'Relevant shareholders are assessed or reassessed on deemed dividends at dates set fairly by the Director taking actual dividend dates into account.'],
  ['77(ג)', 'Both copies expressly print repealed.']
], {pending:['This discretionary five-year deemed-distribution mechanism is distinct from the annual 81ב surcharge; the arithmetic worksheet does not determine the Director’s 77 decision.']});
add('78', [82], 'The full chain of deemed dividends through closely held companies agrees.', [
  ['78 first recipient', 'A deemed dividend to a shareholder that is another closely held company is not taxed as that second company’s income but treated as distributed by it on the Director’s 77 date.'],
  ['78 further recipients', 'Shareholders are assessed/reassessed and the mechanism recurs through further closely held company shareholders until no directed undistributed profit remains treated as distributed to a closely held company.']
]);
add('79', [82], 'Company recovery of a shareholder’s unpaid deemed-dividend tax agrees.', [['79', 'Tax on an actual person’s 77/78 deemed-dividend share not paid when due becomes government debt recoverable from the company whose nondistribution produced the 77 direction.']]);
add('80', [83], 'The rule against taxing a later distribution twice agrees.', [['80', 'Profits already subject to undistributed-profit tax under 77/78 are not treated as taxable recipient income when subsequently distributed.']]);
add('81', [83], 'Committee size, independence and appointment agree.', [
  ['81 membership', 'Five members, at least three outside state employment, advise the Director on chapter powers.'],
  ['81 appointment', 'Director selects when needed from the Treasury list published by notice in the Gazette.']
], {observations:['The source’s trailing 2025 amendment heading is editorial structure, not a third operative sentence of 81.']});
add('81א', [83], 'All surcharge definitions and both exempt-profit elections agree.', [
  ['81א loan', 'Includes lending and every other debt.'],
  ['81א accumulated profits', '77(a) amount less accumulated profits attributed to a company shareholder under the Ordinance, expressly including 3(t1), 62א, 64 and 64א.'],
  ['81א taxable accumulated profits', 'Accumulated profits minus exempt accumulated profits.'],
  ['81א exempt profits election', 'Taxpayer chooses one of the two specified alternatives.'],
  ['81א exempt profits (1) opening', 'Lifetime category sum is reduced by the cost of special assets.'],
  ['81א exempt profits (1)(א)', 'Named benefited income, preferred-enterprise income of the specified five kinds, technological income or approved-enterprise income under the Investment Encouragement Law included.'],
  ['81א exempt profits (1)(ב)', 'Industrial-enterprise company’s qualifying enterprise sales income under 18א(d)(1), not already included in (a), included.'],
  ['81א exempt profits (1)(ג)', 'Company building income calculated under 8א(c) included.'],
  ['81א exempt profits (1)(ד)', 'VAT-defined financial institution’s activity income included.'],
  ['81א exempt profits (2)', 'Alternative uses the paragraph (1) categories produced during the seven tax years preceding the tax year.']
], {pending:['Actual accounting-to-tax accumulated profits, attributed amounts, exempt categories, special-asset costs and election are inputs requiring independent establishment; the existing worksheet intentionally does not classify them.']});
add('81ב', [83], 'The 2% base and strict versus inclusive exception thresholds agree exactly.', [
  ['81ב(א)', 'Each year’s surcharge is 2% of excess profits calculated under 81ג after deducting dividends distributed in that year.'],
  ['81ב(ב)(1)', 'Current-year losses under 28, 29 or 92 must exceed 10% of previous year-end accumulated profits; equality does not satisfy the printed wording.'],
  ['81ב(ב)(2)', 'Qualifying tax-paid dividends must exceed 50% of the excess profits at the end of the preceding tax year; equality does not satisfy the printed wording.'],
  ['81ב(ב)(3)', 'Qualifying tax-paid dividends at 6% or more of previous year-end accumulated profits satisfy this separate route.'],
  ['81ב qualifying dividends (א)', 'Dividend is included except a dividend omitted from the recipient’s income under 126(b).'],
  ['81ב qualifying dividends (ב)', 'A 126(b)-excluded dividend can qualify through the distributing company’s election to pay the highest dividend rate under 125ב and 121ב, according to regulations.'],
  ['81ב qualifying dividends (ג)', 'Treasury with Finance Committee approval prescribes tax payment/collection and recipient taxable-income or subsequent share-capital-gain calculation rules.']
], {observations:[
  'The linked 2025 tax-paid-dividend regulation title is a source annotation, not an additional enacted exception.',
  'Read-only inspection of dist/company-tax.mjs confirms it already uses strict greater-than for 10% losses and 50% of separately supplied previousExcess, and greater-than-or-equal for 6%; no formula change follows from this source comparison.',
  'The ordinary 2026 worksheet requires independently established route and components. This review does not verify all intercompany dividend regulations or temporary 2025–2029 distribution routes.'
], pending:['Any circular wording that rounds strict statutory boundaries into inclusive language must remain an explicit equality review; the full final amendment 277 transition chain and qualifying-dividend regulations remain pending.']});
add('81ג', [83,84], 'The complete maximum-protection calculation and all asset definitions/exclusions agree.', [
  ['81ג(א) opening', 'For each tax year at its end, subtract the largest permitted protection amount from previous year-end taxable accumulated profits.'],
  ['81ג(א)(1) cash protection', 'NIS 750,000, allocated among other closely held companies controlled by the individual; companies formally waiving their share are removed from the divisor.'],
  ['81ג(א)(1) control', '85א control, alone or together with another under 88, applies to the allocation.'],
  ['81ג(א)(2) expenses', 'Higher of current-year deductible expenses and the current-plus-two-prior-year annual average; if established in the preceding year, use only current and preceding year.'],
  ['81ג(א)(2) expense definition', 'Exclude expenses for acquiring special assets defined in paragraph (3).'],
  ['81ג(א)(3) asset protection', 'At current year end: company-asset cost minus special-asset cost, equity and related-party loan balance under 103, plus cost of a held body of persons.'],
  ['81ג(א)(3) means of control', 'Definition follows 62א.'],
  ['81ג(א)(3) equity', 'Share capital or premium under Companies Law.'],
  ['81ג(א)(3) real-estate right', 'Excludes a building whose sale income is calculated under 8א(c), and land designated for such construction.'],
  ['81ג(א)(3) held body', 'Company holds at least 10% of profit rights, directly or indirectly, except bodies deriving most value directly/indirectly from held special assets.'],
  ['81ג(א)(3) held special assets', 'Special assets excluding a security held directly at more than 10%; this strict threshold differs from the at-least-10% held-body threshold.'],
  ['81ג(א)(3) business stock', 'Imports 85.'],
  ['81ג(א)(3) company assets', 'Cash, cash equivalents, all movable/immovable property, rights and benefits, whether in Israel or abroad.'],
  ['81ג special assets (1)', '88 securities, including trading stock, except securities held by a company subject to legal own-capital requirements for meeting those requirements.'],
  ['81ג special assets (2)', 'Financial assets in paragraphs (1)–(7) of the named 2016 Financial Services Law definition, including trading stock.'],
  ['81ג special assets (3)', 'Intangible assets yielding mainly royalty income.'],
  ['81ג special assets (4) opening', 'Israeli real-estate rights and comparable foreign rights included, subject to the listed exceptions.'],
  ['81ג special assets (4)(א)', 'Own-use property under accepted accounting rules excluded even if owned by another entity in the 51כד group.'],
  ['81ג special assets (4)(ב)', 'Named rental building or institutional-rental building under 53א excluded.'],
  ['81ג special assets (5) opening', 'Debt instruments, loans, deposits, cash and cash equivalents included except the listed cases.'],
  ['81ג special assets (5)(א)', 'Cash/cash equivalents pledged or deposited under a statutory-defined financial-accompaniment agreement excluded with company accountant approval.'],
  ['81ג special assets (5)(ב)', 'Loan to a held body used by it for such pledged/deposited cash excluded with company accountant approval.'],
  ['81ג special assets (5)(ג)', 'Cash/cash equivalents held to meet legal own-capital requirements excluded.'],
  ['81ג special assets (5)(ד)', 'Loan to a held body excluded up to that body’s carried losses multiplied by the company’s share of its means of control.'],
  ['81ג special assets (6)', 'Other investment assets can be prescribed by Treasury with Finance Committee approval.'],
  ['81ג cost', 'Trading-stock cost, remaining original cost under 88, or residual real-estate acquisition value under 47 plus depreciation, as relevant.'],
  ['81ג(ב)', 'Treasury with Finance Committee approval may prescribe the expense computation and excluded expense types for (a)(2).'],
  ['81ג(ג)', 'A company choosing exempt-profit definition (1) uses only the larger cash or expense protection under (a)(1)/(2); asset protection is excluded.']
], {observations:['Read-only inspection of retainedProfitBase confirms the existing lifetime-net election excludes the asset-protection branch, matching (c); asset/category classification and related-company allocation remain independently supplied.'], pending:['No automatic balance-sheet classification, value tracing, statutory-capital assessment, group allocation, accountant certification or full regulation calculation is established by this text comparison.']});
add('81ד', [84], 'The surcharge nondeductibility rule agrees.', [['81ד', 'Surcharge amounts paid or payable under this sign are not deductible in calculating the company’s taxable income.']]);
add('81ה', [84], 'The surcharge reporting obligation agrees.', [['81ה', 'The company reports the surcharge amount or that it has no liability in its mandatory 131 return, together with the underlying computation.']]);
add('81ו', [84], 'All company-tax treatment, advance-payment and late-payment distinctions agree.', [
  ['81ו(א)', 'Surcharge generally follows company-tax treatment unless expressly varied, but is not counted as company tax for the Ordinance tax calculation.'],
  ['81ו(ב)', 'Ordinary Part X chapter 2 sign A advances do not apply; Treasury with Finance Committee approval can set specific advances and apply 180/190 with necessary changes.'],
  ['81ו(ג)', 'Despite (a) and 187(a), linkage and interest under 159א(a) start if unpaid by the earlier of the 132 return deadline and the end of the following tax year, and continue to payment.']
]);
add('82', [85], 'Both transfer-construction provisions agree.', [
  ['82(א)', 'For 83, 84 and 86, assignment includes conveyance, contract, agreement, arrangement or asset transfer.'],
  ['82(ב)', '83/84 do not prevent attribution to the transferor in other cases outside their application.']
]);
add('83', [85], 'The full under-20 assignment attribution rule agrees.', [
  ['83 conditions', 'Income paid to or for a person by a lifetime assignment while the transferor remains alive is attributed to the transferor if the person was under 20 and unmarried at the start of that tax year.'],
  ['83 breadth', 'Covers direct/indirect payment, present/future benefit, conditional or uncertain-event payment, another person’s authority/discretion and all other methods.'],
  ['83 deemed receipt', 'Also covers income deemed received by the person under chapter five.']
]);
add('84', [85], 'Both revocable-assignment rules agree.', [
  ['84(א)', 'Income under or following a revocable assignment, created before or after the Ordinance, including chapter-five deemed receipts, is attributed to the transferor in the tax year.'],
  ['84(ב) return provision', 'Revocability includes provision to transfer or return income or source asset to the transferor or spouse, directly or indirectly.'],
  ['84(ב) control provision', 'Also includes direct or indirect power of the transferor or spouse to regain control of the income or asset in any way.']
]);
add('85', [85], 'Every trading-stock deemed-sale, rental-building and diamond-stock provision agrees.', [
  ['85(א)(1)', 'Business stock remaining when a business ceases or is transferred is deemed sold at value.'],
  ['85(א)(2)', 'Stock withdrawn/transferred without full consideration, or converted into a fixed asset in the same business, is also deemed sold at value.'],
  ['85(ב)', 'For 21 and 88, deemed-sale value of converted stock becomes original cost.'],
  ['85(ג) stock', 'Property sold in ordinary business, or saleable upon maturation/completion of production/preparation/construction, includes production/preparation/construction materials.'],
  ['85(ג) business', 'Includes part of a business.'],
  ['85(ג) value', 'Willing seller/buyer value free of security rights; agreed price controls if officer is satisfied it was in good faith unaffected by special relationships, with written sale also required for real estate.'],
  ['85(ד)(1)(א)', 'Conversion into rental or institutional-rental building under Investment Encouragement Law 53א is deemed sold at cost despite (a)(2).'],
  ['85(ד)(1)(ב)', 'Approved-plan plot on which such a rental/institutional-rental building was constructed likewise qualifies at cost.'],
  ['85(ד)(1)(ג)', 'Building/plot transferred to a company owned by all business owners in matching asset-right proportions qualifies if transfer complied with Investment Centre administration requirement.'],
  ['85(ד)(2)', 'Later whole/partial sale in the listed circumstances and under the named property-tax/rental/investment regimes retains transferor-based acquisition day/value; building includes unfinished construction.'],
  ['85(ה)(1)', 'Diamond merchant trading stock is measured at cost; Treasury with Finance Committee approval may prescribe cost methods or alternative measurement for specified diamonds and conditions.'],
  ['85(ה)(2) merchant', 'Whole or part business of processing, trading or brokering diamonds.'],
  ['85(ה)(2) diamond', 'Includes ruby, emerald, sapphire and other gemstones prescribed by approved Treasury order.'],
  ['85(ה)(2) processing', 'Includes polishing, sawing, cutting, cleaving, cleaning and sorting.']
], {observations:['The reading copy’s 2018 diamond-stock valuation regulation title is an annotation; its complete operative version and practical measurement rules are outside this retained-section comparison.']});
add('85א', [85,86], 'The full international transfer-pricing provision, documentation, advance approval and loan exclusions agree.', [
  ['85א(א)', 'International related-party transactions producing less profit because of nonmarket price or terms are reported and taxed at arm’s-length conditions. Covers assets, rights, services and credit.'],
  ['85א(ב) scope', 'Definitions apply also to 85ב and 85ג.'],
  ['85א(ב) control instruments / together', 'Both import 88.'],
  ['85א(ב) credit', 'Includes every debt.'],
  ['85א(ב) special relationships', 'Includes relatives and direct/indirect control by one transaction party or a person controlling transaction parties, alone or together with another.'],
  ['85א(ב) entity', 'Body of persons includes a business unit with separate financial statements.'],
  ['85א(ב) multinational group', 'At least two entities; one is foreign resident; one directly/indirectly holds control instruments in every other entity, with either special relationships or actual/hypothetical consolidation obligations under accounting rules or law.'],
  ['85א(ב) control', 'Direct or indirect holding of at least 50% of one control instrument on at least one day in the tax year.'],
  ['85א(ב) relative', 'Imports 76(d).'],
  ['85א(ג)(1)', 'On demand, taxpayer provides held documents/data concerning the transaction or foreign transaction party and the price determination method.'],
  ['85א(ג)(2)', 'When required paragraph (1) and subsection (e) documents are supplied, the officer bears the burden for departures from party agreements.'],
  ['85א(ד)(1)', 'A party can request advance Director approval that a specified transaction or similar series between related parties is at market terms.'],
  ['85א(ד)(2)', 'Request includes all material facts, transaction/price particulars and named evidence, contracts/drafts or other documents under Director rules.'],
  ['85א(ד)(3)', 'Director may demand further documents/details needed for determination.'],
  ['85א(ד)(4)', 'Decision and reasons within 120 days of receipt of complete application/documents; recorded reasons can extend to 180 days if notice is given before the original deadline.'],
  ['85א(ד)(5)', 'Failure to answer within that period creates prima facie approval, not an unconditional final exemption.'],
  ['85א(ה)(1)', 'Treasury with Finance Committee approval may prescribe market-pricing methods and attribution of income, expenses, deductions, credits and exemptions where (a) applies.'],
  ['85א(ה)(2)', 'May set an advance-approval application fee, including a percentage of transaction value.'],
  ['85א(ה)(3)', 'May prescribe officer reports/documents and registration/documentation.'],
  ['85א(ה1)(1)', 'Director rules can disapply some/all (e) requirements if transaction is one-off or small AND nonmarket-price risk does not justify them, subject to prescribed conditions.'],
  ['85א(ה1)(2)', 'A qualifying transaction is reported as if price/terms were between unrelated parties.'],
  ['85א(ו)(1)(א)(1)', 'Excluded loan recipient must be a body controlled by the lender.'],
  ['85א(ו)(1)(א)(2)', 'Loan is unindexed and bears no interest or yield; recipient-residence currency movement is not treated as an index for that currency loan.'],
  ['85א(ו)(1)(א)(3)', 'Loan cannot be repaid before five years from grant.'],
  ['85א(ו)(1)(א)(4)', 'Repayment is subordinated to other obligations and precedes only liquidation distribution to shareholders.'],
  ['85א(ו)(1)(ב)', 'Alternative qualifying capital note/bond uses the specific inflation-adjustment fixed-asset conditions and 5 March 2008 / 31 December 2007 / 1 January–5 March 2008 historical dates.'],
  ['85א(ו)(2)', 'Exchange movement on qualifying recipient-currency loans is recognized only on repayment under Part V; shekel grant-day value is original cost and repayment-day value is proceeds, each using the stated representative currency rate.'],
  ['85א(ו)(3)', 'Recipient-residence currency also includes US dollar or euro.']
], {observations:['The source’s 2006 market-terms regulation link is editorial annotation. Statutory authority for a one-off/small-transaction rule is not evidence that every one-off transaction automatically escapes documentation.'], pending:['The full 2006 regulations and later amendment/conditional repeal of regulation 4, Director rules, actual loan facts and applicable dates remain pending. Existing special-transactions illustrations must retain their qualified scope.']});
add('85ב', [86,87], 'All multinational documentation powers and burden-of-proof provisions agree.', [
  ['85ב(א)', 'Treasury with Finance Committee approval may prescribe recording, documentation and officer reports/documents/data for a multinational-group taxpayer, generally or by class.'],
  ['85ב(ב)', 'Taxpayer must supply those reports/documents/data on officer demand.'],
  ['85ב(ג)', 'If required materials are supplied, the officer bears proof when setting findings different from party agreements.']
]);
add('85ג', [87], 'All ultimate-parent country-by-country reporting provisions agree.', [
  ['85ג(א)', 'Ultimate parent directly/indirectly holds most control instruments in other multinational group entities, must/hypothetically would consolidate under Israeli accounting rules, and has no other group parent satisfying that condition.'],
  ['85ג(ב)', 'A multinational-group entity declares status and details needed for 85א–85ג on Director form with its 131 return.'],
  ['85ג(ג)', 'Israeli-resident ultimate parent in a group with prior-year turnover exceeding NIS 3.4 billion, or a lower approved ministerial amount, reports electronically on group activity by country for each tax year within one year of its end.'],
  ['85ג(ד)', 'Breach of (c) is treated as breach of 131 reporting.'],
  ['85ג(ה)', 'Director may approve an alternate parent filing, relieving the obligated parent only if the Director receives that report.'],
  ['85ג(ו)', 'Other resident group entities may voluntarily file and then follow the obligated-entity rules for that report year.'],
  ['85ג(ז)(1)', 'Treasury with Finance Committee approval may prescribe alternate-parent approval rules.'],
  ['85ג(ז)(2)', 'May authorize Director to require another resident group entity to file despite not meeting (c) conditions.']
], {pending:['NIS 3.4 billion is the printed statutory threshold, not an independently certified current alternative order threshold. Actual group turnover, consolidation perimeter, reporting format and substitute-parent acceptance remain separate.']});
add('86', [87], 'Both anti-avoidance discretion and appeal protection agree.', [
  ['86(א) grounds', 'Officer can disregard a tax-reducing/potentially reducing transaction if artificial or fictitious, an unimplemented assignment, or a transaction with a main purpose of improper tax avoidance/reduction.'],
  ['86(א) consequences', 'Person is assessed accordingly; avoidance can be improper despite not violating law, and transaction includes an act.'],
  ['86(ב)', 'Officer discretion remains appealable under 153–158.']
], {pending:['Applicable judicial doctrines and actual commercial purpose are not resolved by textual agreement. No automatic legality or anti-avoidance verdict follows from an arithmetic illustration.']});
add('87', [87], 'The complete unapproved-fund/unlawful-payment taxing power agrees, including both deleted slots and the higher-tax override.', [
  ['87(א) opening', 'Treasury with Finance Committee approval may set tax rules, liable person and rates for the specified money.'],
  ['87(א)(1)', 'Covers exempt employer payments to unapproved benefit/pension/compensation/sick/leave or similar funds or insurance, and payments to approval-revoked funds or unlicensed managing companies, subject to protection of amounts paid before the specified approval/licence withdrawal date.'],
  ['87(א)(2)', 'Covers fund payments to members contrary to Provident Funds Law 23, or liquidation without justification in the Director’s view after consultation with the defined supervisor; decision is treated as 152(b) order for 153–158.'],
  ['87(ב)', 'Both print repealed.'],
  ['87(ג)', 'Both print repealed.'],
  ['87(ד)', 'Subsection (a) regulations do not apply where ordinary Ordinance tax would be higher; ordinary provisions then govern.']
], {observations:['The reading copy appends the 1962 regulations title and amendment headings. These are annotations rather than extra operative subsections. The paragraph itself supplies no universal 35% rate.'], pending:['Actual fund approval/payment history, withdrawal legality, full regulations and pension exemption interaction remain independently reviewed.']});
add('87א', [87], 'The historic accounting-standard exclusion agrees with its stated years.', [['87א', 'Israeli Accounting Standard 29 does not apply in determining taxable income for tax years 2007–2013 even if used in the financial statements. This sentence is not extended to tax years after 2013.']], {observations:['The trailing 2023 amendment heading belongs to the source chapter structure, not an additional tax-year extension in this paragraph.']});
add('87ב', [87,88], 'The resident-individual, aggregated turnover and registration definition agrees.', [
  ['87ב owner opening', 'An individual Israeli resident earns business or professional income.'],
  ['87ב owner (1)', 'Aggregate professional and all-business turnover for the tax year does not exceed the VAT Law 1 exempt-dealer ceiling; the statutory boundary is inclusive.'],
  ['87ב owner (2)', 'Officer registration under 87ג is required.'],
  ['87ב turnover', 'Imports the VAT-law dealer turnover definition.']
], {observations:['This section contains a dynamic VAT-law cross-reference, not the numeric 2026 ceiling. Existing MICRO_CEILING_2026 = 122833 requires its separately retained annual official support; this source comparison does not independently update that indexed amount.']});
add('87ג', [88], 'All microbusiness registration, opt-out and mandatory cancellation rules agree.', [
  ['87ג(א) request', 'Application no later than the 131 return deadline or within that return.'],
  ['87ג(א) automatic entry', 'VAT-exempt dealer is registered even without an application; officer gives notice and states the right to request cancellation.'],
  ['87ג(ב)', 'Registered individual may request cancellation by the mandatory 131 filing deadline or within that return.'],
  ['87ג(ג)(1)', 'Officer cancels if the turnover-ceiling condition in the definition is not met.'],
  ['87ג(ג)(2)', 'Officer cancels if the 87ה deduction conditions are not met.'],
  ['87ג(ג)(3)', 'Officer cancels following the individual’s subsection (b) request.']
], {pending:['Registration, tax coordination, filing exemptions and shortened reporting are separate administrative/regulatory conditions. Eligibility cannot be inferred merely from turnover arithmetic.']});
add('87ד', [88], 'The 30% deduction, training exception, depreciation adjustment and capped exit-year mechanism agree.', [
  ['87ד(א) amount', 'Deduct 30% of annual turnover from business/professional income if 87ה conditions are met.'],
  ['87ד(א) displaced deductions', '17–27 do not apply to the relevant income except 17(5א) for this chapter; 47א also does not apply for National Insurance and parallel-tax payments.'],
  ['87ד(ב)', 'On disposal of a business-use asset, maximum depreciation/amortization otherwise deductible in years using the flat deduction is added to sale value for capital-gains or real-estate-gain tax.'],
  ['87ד(ג) entry condition', 'Individual registered at the beginning of the tax year who ceases to be a microbusiness during it may retain the deduction despite not meeting all 87ה conditions.'],
  ['87ד(ג) cap and exclusions', 'Deduction capped at 30% of the VAT exempt-dealer ceiling, unavailable where 87ה(a)(2), (4), (6) or (b) applies. These precise cross-references do not exclude all other exit reasons.']
], {observations:[
  'Read-only inspection of dist/small-business.mjs confirms its exit-transition route caps the deduction at 30% of its separately established 2026 ceiling. It requires independently verified route facts and does not itself decide eligibility.',
  'The 17(5א) training-fund exception is expressly retained. A lay explanation must not say the 30% mechanism removes every business deduction without qualification.',
  'The statutory 47א exclusion concerns payments; treatment of a prior-year NI refund under 47א(b1), direct NI benefits and regulated compensation turnover cannot be settled solely from this sentence.'
], pending:['Full microbusiness regulation chain, compensation-overflow concessions, receipt classification, training fund limits and NI refund interaction remain pending; no changes to existing arithmetic are made here.']});
add('87ה', [88], 'All eight disqualifiers and the precise two-following-year restriction agree.', [
  ['87ה(א)(1)', 'Employing workers disqualifies.'],
  ['87ה(א)(2)', 'Failure to maintain acceptable books disqualifies.'],
  ['87ה(א)(3)', 'Any business/professional income not produced by personal exertion disqualifies.'],
  ['87ה(א)(4)', 'Any business/professional income from the current-year employer disqualifies.'],
  ['87ה(א)(5)', 'Income attributed from a transparent entity under 64(a) disqualifies.'],
  ['87ה(א)(6)(א)', 'More than 25% of business/professional income from a relative under 88 disqualifies; the boundary is strictly more than 25%.'],
  ['87ה(א)(6)(ב)', 'The same more-than-25% rule applies to a person who was an employer at any time in the three preceding tax years.'],
  ['87ה(א)(7)', 'Company controlling person under 32(9) disqualifies.'],
  ['87ה(א)(8)', 'Failure of another Treasury condition approved by Finance Committee disqualifies.'],
  ['87ה(ב) restriction', 'After taking the deduction, if the following year has business/professional income but no deduction, deduction is unavailable for the two tax years after that nonclaim year.'],
  ['87ה(ב) exit treatment', 'A person entitled only through 87ד(c) is treated as not having taken the deduction for this restriction.']
], {pending:['Actual workers, acceptable books, exertion, employer/relative identity, control status and multiyear deduction history must be checked before using the flat-deduction result.']});
add('87ו', [88], 'The discretionary advance-payment exemption agrees.', [['87ו', 'Officer may exempt a microbusiness from the named advance-payment regime if collection benefit is low, considering expected tax and end-of-year collection risk; no automatic exemption solely by status is inserted.']]);
add('87ז', [88], 'Both delegated powers agree; the turnover regulation reference is distinct from the enacted rule.', [
  ['87ז(א)', 'Treasury with Finance Committee approval may prescribe transactions, income or sales added to or excluded from turnover, generally or by taxpayer class and subject to conditions.'],
  ['87ז(ב)', 'Treasury with Finance Committee approval may change the percentage in 87ד(a)/(c) by order.']
], {observations:['Reading copy appends the 2025 turnover regulation title; official footnote 55 names the corresponding instrument. This is corroborated as a reference, not as a complete operative regulations review or proof that all compensation/direct-benefit classifications are settled.']});

const target = law.entries.filter(e => e.partId === 'part-04').slice(80);
if (target.length !== 38 || records.length !== 38 || target.some((e, i) => e.id !== records[i].id)) throw Error('Business target coverage/order mismatch.');
await writeFile(new URL(folder + 'reviews.json', root), JSON.stringify({checked:'2026-11-07',scope:'Complete retained-source comparison of all 38 entries in internal part-04 slice(80), 75יב through 87ז. Every displayed operative paragraph, definition, condition, cross-reference and deleted slot compared with official PDF pages 79–88; selected Amendment 272 clauses checked separately. This is not comprehensive governing-law verification.',reviews:records},null,2)+'\n');
const specs = [
  {id:'ordinance-official',path:'dist/legal/income-tax-ordinance-btl.pdf',url:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf',title:'Income Tax Ordinance · retained official-hosted consolidation',capture:'Existing unchanged official original reused and rehashed; no fresh PDF download claimed.',readScope:'All target paragraphs 75יב–87ז on PDF pages 79–88 read against all 38 structured entries. All ten target pages freshly rendered and visually inspected. Earlier page-sharing trust text is not claimed reviewed in this batch.'},
  {id:'structured-snapshot',path:'dist/legal/ordinance.json',url:'https://he.wikisource.org/w/index.php?title=%D7%A4%D7%A7%D7%95%D7%93%D7%AA_%D7%9E%D7%A1_%D7%94%D7%9B%D7%A0%D7%A1%D7%94&oldid=3080806',title:'Unofficial structured reading copy · revision 3080806',capture:'Existing retained snapshot reused and rehashed.',readScope:'Exactly the last 38 internal part-04 entries, including all historical alternatives, cohort notes, references and expressly repealed slots, read in full. Whole-file hash identifies the snapshot, not a claim to have reviewed all 581 entries.'},
  {id:'amendment272',path:'research/legal-review-exemptions/amendment272.pdf',url:'https://www.gov.il/BlobFolder/legalinfo/law272/he/LegalInformation_kesher_%D7%A1%D7%A4%D7%A8%20%D7%94%D7%97%D7%95%D7%A7%D7%99%D7%9D-3205.pdf',title:'Final Amendment 272 · selected trust-reporting changes and cohort/initial-notice transitions',capture:'Retained official government-hosted Gazette 3205 original reused and rehashed; previously captured 6 November 2026.',readScope:'Existing rendered pages 2–4 visually inspected. Section 2 on PDF 2 repeals/deletes 75טז1 clauses; section 3 on PDF 2 deletes 75טז2(a)(2) suffix and adds (c); section 12(a) on PDF 4 confirms 1 January 2026 newcomer cohort; section 13 on PDF 4 sets 120-day initial notice from 1 January 2026 for pre-publication trusts. Other changes were incidentally visible, not comprehensively audited.'}
];
const sources=[];
for(const s of specs){ const b=await read(s.path); sources.push({...s,bytes:b.length,sha256:hash(b)}); }
const renderedProofs=[];
for(const f of (await readdir(new URL(folder,root))).filter(f=>/^law-\d+\.png$/.test(f)).sort()){
  const path=folder+f,b=await read(path);renderedProofs.push({path,bytes:b.length,sha256:hash(b)});
}
for(const n of [2,3,4]){const path=`research/legal-review-exemptions/amend272-${n}.png`,b=await read(path);renderedProofs.push({path,bytes:b.length,sha256:hash(b)});}
await writeFile(new URL(folder+'sources.json',root),JSON.stringify({checked:'2026-11-07',sources,renderedProofs,webChecks:[{url:'https://www.gov.il/he/pages/undistributed-profits-131026',result:'Fresh official indexed result identified the October 2026 retained-profits hub; direct open returned HTTP 403. Not used as evidence replacing the retained official statute, and no hub circular contents or complete regulation chain claimed re-read.'}],limits:['All comprehensive legal, effective-date and regulations review flags remain pending.','Statutory body, retained historical cohorts, editorial regulation references, numeric thresholds and actual tool limitations are distinguished.','No app, calculation, test, Git or deployment changes in this research-only batch.']},null,2)+'\n');
console.log(JSON.stringify({reviews:records.length,checks:records.reduce((s,r)=>s+r.checks.length,0),differences:records.filter(r=>r.result==='difference').map(r=>r.number),inconclusive:records.filter(r=>r.result==='inconclusive').map(r=>r.number),sources:sources.length,proofs:renderedProofs.length}));
