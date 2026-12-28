# MAS — Your taxes, a little clearer

A buildless Israeli salary-tax explorer, interactive learning guide, year-end preparation hub and full-ordinance source library.

## Who gains from a payroll amendment?

Why would a higher pension contribution and lower insurance rates make some workers better off and others worse off? [Read the article](impact/article/README.md) or [open the illustrated PDF](output/pdf/Who-Gains-from-a-Payroll-Amendment.pdf). Follow the [proposed changes](impact/examples/salary-compiler.json) through the [payroll calculation](dist/tax.mjs), [replay the comparison](impact/article/replay.mjs), or check the Lean proofs for the [allowance](impact/article/Allowance.lean) and [net salary](impact/article/Salary.lean).

## Use locally

Node.js 22+ is sufficient to run the site. No runtime dependency installation is needed. Use Node 22.15+ on the 22.x line or Node 24 and `npm ci` for the compiler and complete test suite.

Open the [Tax rule explorer](dist/rules.html) for 24 interactive comparisons in English and Hebrew. Start with [child credit points and take-home pay](dist/rules.html#family) or the [combined insurance threshold](dist/rules.html#insurance-band). To change a rule in any calculation, follow the [compiler guide](impact/COMPILER.md). The compiler builds isolated versions locally.

Open **Salary impact analyzer** on the salary page or visit [impact.html](dist/impact.html) through the local server. Run `node impact/cli.mjs --salary` to compare monthly take-home pay or `node impact/cli.mjs` for the separate rounded tax path. See the [analyzer guide](impact/README.md).

```sh
npm start
```

Open http://127.0.0.1:4173. Deploy `dist/` as static assets.

## What is included

- **Hebrew and English.** The header language selector remembers the preference locally and applies right-to-left layout in Hebrew. Users can switch languages with their worksheet inputs in place. Hebrew localization covers the walkthrough, tool directory, form descriptions, worksheets, calculation results, ordinance guides, and text and CSV exports. The catalogs in `dist/locales/` combine curated terms with generated translations.

- **Business and personal deductions:** `#year-end/deductions` adds ordinary Form 1320 reconciliation, one-use expense add-backs, review/loss gates, selected self-employed training deductions with salary coordination, and 2025/2026 NI principal/refund treatment under 47A. Actual business, micro, training and NI source snapshots connect to the annual ledger; micro retains the training exception and displaces NI deduction. The actual statutory bases and mixed-source allocation remain verified inputs. Filing rounding is not inferred; a specified amount within the training formula can be traced. Historical 53A and current expense-compliance evidence have distinct workflows. See `research/business-deductions-integration.md`. The finder has 102 cards.

- **Family assessment and credits:** `#year-end/family` distinguishes registered spouse, tax calculation and filing. Verified selected 37/38/39/40A/40B components, source-conflict review at the clean 38(b) boundary, an explicit 41 marriage calendar, the 64B notice-year income comparison and distinct family evidence routes. Supported individual/separate components join annual credit capacity once; a marriage calendar replaces annual points explicitly. Combined family tax, status, actual elections and deadlines remain external. Refreshed notes cover twelve provisions; three official service cards bring the finder to 100. See `research/family-relief.md` and the two source manifests.

- **Annual evidence ledger:** `#year-end/reconcile` combines up to 20 payers, reconciled monthly cash/noncash detail or annual totals, exclusions for benefits already in Form 106, a verified point-equivalent calendar and pooled insured-payroll relief. Selected 45A/47 pension and 44/45 care inputs can be loaded from their live worksheets; matching year/base checks, source-edit invalidation and combined credit capacity prevent duplicate use. Section 47 lowers both the donation ceiling and care floor. Download includes the unrounded evidence trace. It is an ordinary-earned-income estimate for 2025/2026, not a complete return, assessment or NI/health refund calculation. Exact-207 donations and unresolved credit exhaustion against additional tax withhold the final balance. Primary-source read scopes and independent fixtures: `research/annual-{payroll,relief,examples}*`.

- **My salary:** 2026 take-home estimate with separately verified noncash tax/insurance additions and visible cash/taxable/insurance/pension bases, basic resident profiles or manually verified total points, pension settings, a live mobile summary, tax layers, a raise comparison, CSV and print/PDF.
- **Interactive guide:** six steps using the real calculator, a bracket question, live salary/profile/pension changes and a choice of next task. Native modal keyboard and Escape behavior.
- **Year-end:** routing assistance for short refund returns versus full annual returns, 2020–2026 preparation checklists, optional evidence for life events, progress and a downloadable checklist. Current-year filing is explicitly gated as preparation only.
- **Annual estimate:** 2025 or 2026 annual taxable salary and withholding comparison. Supports actual annual totals and work gaps; calculates either a modeled overpayment or underpayment. It does not calculate National Insurance refunds. Full-year residency and constant credit-point entitlement are required assumptions.
- **Donation worksheet:** current-year individual section 46 relief for 2025/2026, approval/evidence guidance, annual limits, credit floor, excess-donation carry-forward window and explicit treatment of the ₪207 wording discrepancy. Accessible directly at `#year-end/donations`. Prior-year balances and spouses’ allocation remain outside the model.
- **Selected points:** verified resident/child components, maternal birth-year elections, the 2026 combatant-reserve table and separate study-credit calendars. Nominal value is separated from usable salary relief. An explicit action replaces the salary points total, and notes export locally. Academic/certificate cohorts, qualifying internship starts, medical and modern direct-doctorate stages retain their separate calendars. Historical/mixed or unresolved prior-use study cases and extra personal/family credits remain outside this component worksheet. Direct link: `#salary/points`.
- **Advances and withholding:** verified 2026 percentage/fixed demand components, eligible same-year non-salary withholding, ordered offsets and unused balances, with constructed illustrations and precise local CSV. Distinct certificates, payer reports, approvals and a section 167/168 assessment route. No final tax, outstanding debt, deadline or filing is determined. Direct link: `#year-end/advances`.
- **Estate preparation:** distinguish heirs/administrator notification, unresolved interim-file cases and verified income/payment allocation. Optional 2026 section 120 arithmetic, source-based guidance, anonymous shares, rounding-gap disclosure and local CSV. No heirs, taxable bases, periodic demands, final tax or filing are determined. Direct link: `#year-end/estate`.
- **Retirement:** first-eligibility-in-2026 section 9A basket, relevant grant and commutation reductions, eight official worked cases, visible guide/statutory-coefficient distinction, evidence and election guidance, local CSV. Earlier fixations, grant selection/indexing, fund permission and full tax remain outside this component. Direct link: `#year-end/retirement`.
- **Procedure guide:** identify the tax system and actual document, distinguish reporting, assessment, objection, court, books and ruling routes, prepare evidence and export local notes. A dedicated section 119A collection route uses its own Director/court framework. Optional independently verified dates require confirmation; MAS computes no legal deadline. Direct link: `#year-end/procedure`.
- **Forms:** searchable official services and schedules for 101, 106, 116, 119, 135, 1301, 1320, 1322, 1324, 1325, 1399י, 1342, 1343, 1344, 161, 161ד, 161ח, 2805, 4449, 2279א, 806/857, 2542, 2216א, 126/856, withholding lookup, advances service, 1219, 116ד, 116א, 1516, 169, 1312/1312א, 116ע, 1348, statutory rulings, rental reporting, 1321, company 1214/1281/1362/1214ב and official 62A simulator, partnership 1504, kibbutz/member 1228/1229/1229א/1229ב/1443, small-business income-tax registration/shortened reporting, separate VAT-exempt registration and National Insurance coordination. Each explains the purpose, evidence and next action. Official service links perform filing; MAS does not collect documents or submit returns.
- **Rentals:** domestic 10% with verified section 122(f) deduction, monthly residential exemption and proportionate-expense base, and foreign 15% less eligible depreciation without foreign credit. Six official cases, per-month bars and CSVs. Full ordinary assessment and complete route optimization remain outside these components. Direct links: `#investments/rent/domestic`, `#investments/rent/exemption`, `#investments/rent/foreign`.
- **REITs:** fourteen scoped guides for 64A2–64A11 and a three-path investor/fund/property-transfer workspace. Verified 2026 ordinary-individual reference withholding by income category, constructed example, source notes distinguishing the 2018 circular from amendment 285 and local full-precision CSV. No fund status, property relief, loss offset, fund tax or final annual tax is calculated. Route: `#investments/reit/investor`. See `research/reit.md`.
- **Authority, rights and schedules:** every captured numbered provision and all four schedules now have scoped explanations. Nineteen grouped preparation routes and an optional anonymous actual-event timeline preserve evidence, original dates and actual decisions without determining guilt, privilege, immunity, service or deadlines. Four version-labelled reference/service cards bring the finder to 91. Source-page footer contamination is excluded from the second schedule while all twelve legal paragraphs remain. Route: `#year-end/rights/privilege`. See `research/administration-parent/review.md`.
- **Payments and foreign credits:** all 101 captured Part XIV provisions have scoped guides. Twelve collection preparation routes distinguish notices, extensions, interest, penalties, waivers, enforcement and institutional/provider reports. A verified-snapshot taxpayer-year allocation ledger preserves exact proportions; a separate ordinary individual foreign-credit ledger traces the source cap, oldest eligible excess first, current tax and original cohort years. Three new cards bring the finder to 87. No debt, eligibility, charge, final tax, credit claim, deadline or payment is determined. Routes: `#year-end/collection/allocation` and `#year-end/foreign-credit`. See `research/payments-parent/review.md`.
- **Restructuring:** all 43 captured merger/transfer/demerger entries now have scoped explanations, with eleven preparation routes, a checked ordinary five-year merger-loss ledger and a separate ordinary shareholder-basis adjustment ledger. Six version-labelled forms bring the finder to 84. Enacted279, stale PDF wording, exact approval boundaries and official arithmetic errors remain explicit; no qualification, approval, filing or final tax is determined. Route: `#year-end/restructuring/loss`. The former capital-market Part also has eleven historical repeal/expiry guides. See `research/restructuring-parent/review.md`.
- **Reporting and records:** all 38 captured Part XII and 29 Part XIII entries have scoped explanations. Eight evidence routes, a strict numerical position-threshold comparison and an ordinary 2026 net-to-gross model illustration. Four version-labelled disclosure forms bring the finder to 78. No filing duty, legal merits, final payroll, contract approval or deadline is determined. Route: `#year-end/reporting/position`. See `research/reporting-parent/review.md`.
- **Capital disposals:** all 30 captured Part V entries now have scoped guides. Twelve preparation paths and an ordinary 2026 component separate statutory value, complete nominal/adjusted bases, inflation, verified loss used and the highest capped income slice. Includes age-year lower-band entitlement and distinct unindexed-debt treatment; preserves source/form discrepancies. No classification, credits, special-case assessment, deadline or final tax is determined. Route: `#investments/capital/sale`. See `research/capital-gains.md`.
- **Investments:** separate FX security-component and 2025/2026 additional-tax worksheets, eight official published numerical checks, comparative diagrams, source-example buttons and CSV exports. Explicit scope confirmations; no complete investment tax or return is calculated.
- **Loss-route worksheet:** current versus carried domestic individual business losses, the three-condition salary exception, explicit record/recognition checks, separate foreign/capital/building routes and a downloadable offset worksheet. No tax/refund or certified carry-forward is calculated.
- **Cross-border preparation:** five evidence paths for overseas work, holding-company shares, nonresident payments/representation, transport and foreign journalists/athletes; all ten captured 2513/2 payment/evidence categories, separate ordinary/bank form cards and a verified single-cohort 67I credit component with precise CSV. Current-source discrepancies are visible; no residence, treaty, status, filing or final tax is determined. Route: `#year-end/cross-border/overseas`. See `research/cross-border.md`.
- **Special transactions:** all 118 captured Part IV entries now have scoped explanations. Seven preparation paths cover assignments, inventory, transfer pricing, multinational reporting, substance/procedure, fund withdrawals and historical accounting. A verified April-2026-rate low-income fund worksheet traces the separate service amount; six new form cards bring the finder to 74. No valuation, pricing approval, withdrawal entitlement, legal deadline or final tax is determined. Route: `#year-end/special/withdrawal`. See `research/special-transactions.md`.
- **Trusts and foreign-company attribution:** eight evidence paths, 24 scoped guides, current Form 150 reporting distinctions and 13 official-service cards. Separate verified 2026 relatives-trust profit/capital distribution and designated-income components, anonymous recipients and precise local CSV. No eligibility, election, foreign credit, loss offset or final tax is determined. Route: `#year-end/attribution/relatives`. See `research/trusts.md` and `research/cfc.md`.
- **Company/shareholder:** separate active-owner/special-company preparation and ordinary 2026 retained-profit components; verified exempt methods and maximum protection, distinct distribution/loss bases, exact-boundary source differences, two published 2025 base checks and local CSVs. No complete status, transition, asset classification, company/shareholder tax or filing is determined. Routes: `#year-end/company/retained`, `#year-end/company/attribution`, `#year-end/company/pass-through`. See `research/company-shareholder.md`.
- **Entity/member preparation:** five frameworks for ordinary partnerships, cooperative/renewing kibbutzim and the agricultural-cooperative claim. Local evidence checklists and exports, explicit election/source-label differences, and optional fixed-share ordinary partnership income arithmetic alongside separate cash drawings. No entity status, taxable profit, loss entitlement, member/partner final tax or filings are determined. Direct route: `#year-end/entity/partnership`. See `research/entity-members.md`.
- **Small-business income components:** 2026 ordinary, separately confirmed compensation-overflow FAQ and qualified exit-year routes, with distinct receipt categories, deduction bases, exact-boundary review, filing guidance and unrounded CSV. No automatic eligibility, registration, final tax or salary changes. Routes: `#year-end/small-business/ordinary`, `#year-end/small-business/compensation-overflow`, `#year-end/small-business/exit-transition`. See `research/small-business.md`.
- **Locality and shift credits:** 2026 captured lookup of 554 published locality rows (April table plus corrected eastern additions), full-year credit/tax-capacity component, and annual single-employer shift-credit component with separate income and credit ceilings. Constructed examples, explicit scope, detailed arithmetic and unrounded CSVs. No personal eligibility, partial-year/evacuation decision, payroll change or final tax is calculated. Routes: `#year-end/work-relief/locality` and `#year-end/work-relief/shift`.
- **Learn and sources:** tax explanations, a quiz, VAT extraction, source provenance, independently published cumulative-tax examples and calculation limits.
- **Coverage and source audit:** six common reading paths are shown first, with all 27 available; a live coverage disclosure separates 42 provisions linked to limited calculations, 316 workflow links and 223 reading-only provisions. Three annotated repeal markers are correctly classified. A bounded 280–292 amendment ledger distinguishes indexed official metadata, enacted texts, failed capture and pending bills; comprehensive reconciliation remains unfinished. See `research/completion-audit.md` and `research/currency-audit-agent.md`.
- **Ordinance library:** 577 numbered provisions in the captured source, all 16 parts and four schedules, Hebrew text, cross-references, permalinks, reading paths and explicit coverage labels. 581 expanded entry explanations across 581 reading notes add checkpoints, synthetic examples, scope limits and reference PDF pages. All 577 captured numbered provisions and four schedules now have expanded scoped guides; comprehensive review and many applicable calculations remain unfinished. Section 9 includes all 59 top-level clause guides, bilingual heading/topic lookup, exact clause links and a disability-relief orientation, with source conflicts visible. See `ORDINANCE-EXPANSION.md`; comprehensive explanation and calculation coverage remains in progress.

## Verification

```sh
npm test
```

The suite has 443 tests. `tests/fixtures.json` distinguishes independently published numbers from hand-derived examples. Six income-tax fixtures come directly from the Ministry of Finance's April 2026 cumulative table. Insurance fixtures are independent arithmetic from official National Insurance rates. Annual fixtures are salary-only hand calculations under the cited rules, not official assessments. Ordinance tests compare all canonical source identifiers, preserve late and historical provisions, validate schedules and source hashes, and check sanitization and navigation.

Additional coverage includes all tax and insurance boundaries, surcharge, pension limits, partial insured salary, zero-tax floors, invalid inputs, annual/monthly consistency, gross conservation, return routing, deadline distinctions, form search, CSV/checklist exports, duplicate HTML IDs and label targets.

Browser QA covers the six-step guide, salary profiles, invalid inputs, annual overpayment and underpayment, stale-result clearing, checklist progress, form search, all published examples, downloads, quiz/VAT and responsive layouts at desktop, 390px and 320px. See `QA.md` and `RESEARCH.md` for evidence and limits. The older `test-tax.mjs` remains as an additional legacy numerical smoke check.

## Files

- `dist/tax.mjs`: isolated financial calculations. Immutable regulatory tables; no display rounding internally.
- `dist/planning.mjs`: preparation routing and form filtering.
- `dist/data.mjs`: human explanations and official-source metadata.
- `dist/exports.mjs`: CSV and checklist serialization.
- `dist/app.mjs`: browser interactions, view navigation and guide.
- `dist/index.html`, `dist/style.css`: semantic interface and responsive design.

Inputs and checklist state stay in browser memory and are lost on reload. Downloads are generated locally. Google Fonts supplies optional typography with local fallbacks. There is no analytics, account system or document collection.

## Maintenance

Research checked on 3 November 2026. Before changing years, recheck tax brackets, insurance rates/ceilings, credit point values, pension limits, eligibility and filing services. Update the current-year preparation gate and refund windows as well as the engine. Keep numeric fixtures independent of production calculations, preserve source provenance, and run the full suite and affected browser flows before publishing.

The ordinance library was retrieved and checked on 6 November 2026; its captured source revision is dated 6 September 2026 and the official-hosted reference includes amendment 292 of 8 June 2026. These version claims are separate from the earlier salary-rule research date. Read the source-access and coverage limits in `ORDINANCE-EXPANSION.md` before updating it.

The scoped annual pension ledger at `#year-end/pension` covers selected 2025/2026 sections 45A/47 deductions and credits, conserved payment allocations, official component examples, source conflicts, CSV and an optional salary-only annual comparison. It is not a universal optimizer or complete return. See `research/pension-relief.md`. The form finder now has 92 cards.

The separate `#salary/periods` worksheet traces verified immigrant and discharged-service month calendars under 35/39A, with stages, externally classified pauses/presence, nominal credit, optional salary-only annual tax capacity and exact CSV. It does not infer status, service tier or partial-month decisions. See `research/period-credits.md`.

The `#investments/equity` workspace adds section102 evidence routes, verified trustee benefit/employment/capital components, eligible capital-loss use and separately scoped 2025/2026 band/additional-tax comparisons. Historical official examples remain labelled as formula checks. Plan approval,146/156reporting and employee annual reconciliation are distinct. Finder:95cards; see `research/employee-equity.md`.

The separate `#year-end/care` ledger covers selected44institutional payments and verified annual45points, with qualifying-relative income tests, one shared care floor, same-child route alternatives and externally established tax capacity. It includes specific approved guardian handling, evidence preparation and exact CSV, without medical decisions or a global family optimum. Finder:97cards. See `research/care-relief.md`.
# Rental comparison expansion

`#investments/rent/compare` connects ordinary rental bands, age60 treatment, the shared monthly exemption, route-specific cost/credit bases and additional tax. Evidence, actual browser checks and limits: [research/rental-comparison-integration.md](research/rental-comparison-integration.md). All619 tests pass. This increment does not complete the full-Ordinance goal.
# Legal source evidence

The Ordinance reader now includes dedicated source-comparison cards, independent evidence filters and downloadable581-row CSV/JSON inventories. The first complete chapter batch covers13PartII entries with108clause checkpoints; exhaustive legal/regulation/effective-date review remains unfinished. Rebuild with `node scripts/build-legal-evidence.mjs` then `node scripts/build-coverage-plan.mjs`. Evidence and verification: [research/legal-evidence-integration.md](research/legal-evidence-integration.md).635tests pass.

# Expanded chapter evidence

The legal library now has 103 dedicated comparisons and 413 clause checkpoints, with statutory Hebrew part references, evidence-finding search and complete filtered CSV exports. All 638 tests pass. Comprehensive legal and applicability review remains unfinished. See [research/legal-chapters-integration.md](research/legal-chapters-integration.md).

# Relief-source comparisons and navigation

All 86 entries of the income-calculation/relief part now have comparison records. The library totals 189 records and 916 checkpoints, with explicit unresolved results and checkpoint-to-Hebrew navigation. Two exemption citation starts were corrected to PDF18. All 645 tests pass; comprehensive legal/applicability work remains unfinished. See [research/legal-reliefs-integration.md](research/legal-reliefs-integration.md).

# Special-taxpayer source comparisons

All 118 entries in חלק ד׳ now have bounded comparison records: 307 records and 1,477 checkpoints overall. A 20-row part/schedule coverage table filters the library and exports counts; individual dates distinguish inventory generation from actual comparison. All 648 tests pass. Comprehensive legal/applicability review remains pending. See [research/legal-special-parts-integration.md](research/legal-special-parts-integration.md).

# Investment, structure and schedule evidence

The inventory now contains 413 comparison records and 2,086 checkpoints, including definitions, capital gains, employee shares, restructuring, historical capital-market provisions, representation and all four schedules. Final acts corroborate specific employer-definition, repo-authority and restructuring differences. Schedule checkpoints link to retained Hebrew paragraphs with return focus. All 650 tests pass; 168 dedicated comparisons and comprehensive legal/applicability work remain pending. See [research/legal-capital-structure-integration.md](research/legal-capital-structure-integration.md).

# Complete captured-entry comparison track

All 581 captured entries now have comparison records and 2,580 checkpoints: 499 aligned, 76 flagged differences and six unresolved. New reporting/assessment/collection evidence corrects the company accounting-documentation duty and explains the selected 2027 individual wealth-report channel transition. All 654 tests pass; full legal/effective-date/regulations review and applicable tool completion remain pending. See [research/legal-procedure-integration.md](research/legal-procedure-integration.md).

# Selected enactment follow-ups

Eleven provisions now have separate follow-up findings: ten supported selected conclusions and one open question, with 42 source/page basis records. Historical disposition and selected wording/commencement evidence appear alongside unchanged copy-comparison outcomes. Dedicated filter, searchable findings and CSV/JSON exports preserve scope, provenance and remaining work. All 662 tests pass. See [research/legal-resolution-integration.md](research/legal-resolution-integration.md). The full goal remains active.


## Ordinary departure grants and forward allocation · 7 November 2026

The new #year-end/severance workspace separates an ordinary2025/2026 grant exemption from taxable grant income and illustrates forward allocations without forecasting tax. Current161 definitions, statutory versus Authority150% bases, a shared annual ceiling, fractional service and pension interaction remain explicit. Exactlysixyears is an unresolved circular/form boundary with no schedule. Retained sources, local exports and official116ג guidance accompany31reading paths/103form cards. All comprehensive review flags and the full goal remain active; see research/severance-integration.md.


## Deposit-interest components · 7 November 2026

Sections125C–125F now link to selected2025/2026 bank-interest deductions, qualifying exemption and a single-rate component. Published relief examples, separate income definitions, shared spouse use, current limits and explicit unestablished source/rate branches are preserved. The new route has visual breakdowns, retained sources, local exports and867/116B evidence cards. There are32reading paths and105form cards; all comprehensive reviews and the full goal remain active. See research/deposit-integration.md.


## Approved disability-period income component · 7 November 2026

The #year-end/disability ledger traces verified9(5)personal-exertion periods, annual income/ceiling fractions and the short-period shared ceiling. Total approval duration is separate from covered days in one year. A two-year short period requires actual earlier use; other-income/injury-interest use, medical qualification and benefit-category changes remain outside the component. Source PDFs, constructed independent examples and local CSV accompany33reading paths/105form cards. Full goal and all comprehensive review flags remain active. See research/disability-integration.md.


## Searchable tool directory · 7 November 2026

The new #tools directory indexes all129distinct provision-linked routes plus the year-end and full-form starting points:131destinations, comprising40with selected arithmetic,86guided-preparation destinations and5form/service finders. Search supports English, Hebrew and exact section numbers; situation/capability filters, pagination and related-law links expose the existing scopes. These are route counts, not completed provisions or additional numerical implementation. The581-entry legal inventory,66limited numerical entries,326workflow entries,189reading-only entries,33reading paths,105form cards and all pending comprehensive reviews remain unchanged. See research/tool-directory-integration.md. The full goal remains active.


## Capital-loss allocation · 7 November 2026

The new #investments/losses ledger traces verified current and carried pools across classified income, respecting foreign-source priority, current securities-income limits and each gain’s real/taxable-inflation pairing. Editable row order, explicit scope, step records and unrounded local exports accompany the retained law/circular and actual2025accessible1322source discrepancy. Coverage is now67limited/326workflow/188reading-only entries,34reading paths and105form cards; the directory has132destinations. All731tests pass. The full goal and comprehensive legal reviews remain active/pending. See research/capital-loss-integration.md.


## Implementation inventory audit · 7 November 2026

All581entries now have an implementation scope/remaining-work record. The188reading-only entries divide into55calculation gaps,34workflow gaps,19implementing-instrument reviews,1activation review,11definition/authority references and68historical-context entries. Library filters, per-entry disclosures and full-filter CSV/JSON exports expose those distinctions without promoting existing tools or changing legal text/status/comparison outcomes. All738tests pass. No comprehensive review or full-goal completion is claimed. See research/implementation-inventory-audit.md.


## Dividends and statutory fund distributions · 7 November 2026

The new #investments/dividends workspace traces verified ordinary25%/substantial-holder30%dividends,125B1fund-holder treatment, selected current securities losses, separately recorded taxes and an optional disjoint-baseline additional-tax increment. No final liability, credit, refund, status decision or filing is produced. Coverage is now69limited/326workflow/186reading-only entries,35paths/105cards and133directory destinations. The53remaining reading-only calculation gaps and all comprehensive reviews/full goal remain open. All752tests pass. See research/dividend-distributions-integration.md.
