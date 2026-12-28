# Trusts and attribution — 6 November 2026

This increment adds 21 scoped trust guides for sections 75C–75R, including inserted and repealed entries, alongside three separately researched CFC/professional-company guides. See `cfc.md` for those three guides and `trusts/sources.json` for document hashes, page-specific reading scope and unresolved checks. These are expanded orientation guides, not comprehensive legal verification.

## Sources actually examined

The complete captured statutory text for the 21 trust entries was read against rendered pages 75–81 of the official National Insurance-hosted consolidation. The consolidation includes amendment 292 of June 2026. All amendment, commencement, regulation and historical reconciliation flags remain pending.

Tax Authority Circular 03/2016 is dated 9 August 2016. Pages 1–2, 13–16, 29–35, 50 and 52–53 were examined; page 51 was partly examined. The entire 55-page circular is not claimed as reviewed. Pages 33–35 support the profit-first distribution component, proportional allocation across recipients and separate designated-income treatment. PDF metadata retains a draft title; the rendered cover is dated and labelled Circular 3/2016. Both observations are retained, and its age is explicit.

The original text of amendment 272, Gazette 3205 pages 786–788 of 7 April 2024, was read from a clearly labelled third-party mirror and checked against the later official consolidation. Its newcomer reporting changes distinguish arrivals from 1 January 2026; annual disclosures have their own commencement and existing trusts have a separate transition. No automatic legal deadline is calculated. The former newcomer reporting exceptions in old circulars/forms are not applied automatically to new cohorts.

The trustee annual-return service currently displays 2024 Form 1327. Its first page was rendered and inspected. Forms 147 and 143 were read; legacy-font forms 148, 151H and 142 required rendered-page inspection, with exact pages recorded in the inventory. These older templates are not represented as new 2026 forms. Form 144's official service identifies the section 75F1 representative route; Form 148 concerns sections 75G(h)/75L(e), a distinct attribution route. Form 151H is not presented as a newly created 2026 controlling-owner notice.

Current Circular 04/2026, section 2.1.5 and footnote 6, was directly checked for trust/foreign-entity reporting. The designated 25% relatives-trust route is included in its Form 150 annex treatment. The 30% distribution route has the stated annex exclusion. This exclusion does not decide other reporting obligations. See the CFC inventory for the broader bounded review of the 33-page circular.

## Limited worksheets

At `#year-end/attribution/relatives`, the distribution component requires independently verified ordinary 2026 scope, one foreign cash event, available post-2013 profit, proven qualifying contributed capital, all recipient cash amounts and residence. Profit is distributed first, then capital, proportionately across the event. Only the Israeli-resident profit share receives the 30% component. Nonresident tax is `null`, displayed as not calculated. Closing pools are arithmetic, not certified balances for another event.

The constructed case uses profit 80,000, capital 120,000, resident cash 60,000 and nonresident cash 40,000. The 100,000 event distributes 80,000 profit and 20,000 capital. The resident's 48,000 profit gives a 14,400 component; nonresident tax remains uncalculated. This is a constructed illustration, not an official worked example.

The designated-income worksheet separately applies 25% to an independently verified taxable designated foreign-income base under an already valid timely established route. A 100,000 base gives 25,000. MAS neither elects that route nor compares unlike earning-year and distribution-year bases as an optimizer. Later distributions require separate tracing and are not calculated.

Both worksheets exclude eligibility classification, earlier cohorts, noncash assets, Israeli-source income, already-taxed designated distributions, foreign credits, losses, newcomer benefits, additional tax, withholding and final liability/refund. CSV preserves unrounded arithmetic and these exclusions. Inputs and anonymous evidence notes remain local; there is no filing or document collection.

## Known source issues and unfinished work

Section 75H1(i)'s printed cross-reference is preserved rather than silently corrected. The older foreign-settlor label in 75C is distinguished from the current 75I framework. Form 1327's assets wording is not substituted for the inclusive threshold in section 131. Legacy form dates and source metadata conflicts are visible in the product and coverage plan.

The 2016 loss-apportionment and noncash valuation examples have not been implemented. Full trust status, foreign-company status, indirect control/profit rights, cohort reconstruction, credits, losses, treaty interaction, historical elections, estate interactions and integrated returns remain unfinished. Every comprehensive review flag remains pending.

## Validation

Nineteen new tests exercise allocation conservation, profit priority, recipient order, zero events, scope and monetary validation, precision, source anomalies, form routing and UI state structure. The full suite passes 347 tests. Browser verification covers the 14,400 and 25,000 examples, result hiding after edits, rejected insufficient pools, one/ten-recipient bounds, separate mode validity, real component/preparation downloads, foreign-entity form routing and no horizontal overflow at 390px/320px. Screenshots and release checks are recorded in `QA.md`.
