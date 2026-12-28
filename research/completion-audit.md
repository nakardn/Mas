# Completion audit: full-ordinance MAS goal

Audited 6 November 2026 against local source HEAD `43c76eb57eb40e5425b13ea14caed4978e52eadc`. This is an independent code/evidence audit, not a fresh reading of every statutory subsection. No product code, Git state or publication was changed by this auditor. Parent work may subsequently supersede these counts or findings.

The unchanged objective is to cover all parts of the Income Tax Ordinance with a verified inventory, readable explanations, transparent coverage, appropriate interactive calculations/workflows, preserved salary experience, research, tests and publication. The earlier user emphasis on taxes paid by an ordinary working person remains a priority within that broad scope. This does not require inventing calculators for descriptions, legal powers, criminal responsibility or historical repeal markers. It does require distinguishing those cases from genuinely missing numerical components.

## Requirement-by-requirement findings

| Requirement | Authoritative local evidence inspected | Result and limit |
|---|---|---|
| All captured numbered provisions and schedules retained | `dist/legal/ordinance.json`, importer, raw-source inventory tests and `coverage-plan.json` | 577 numbered entries + four schedules across 20 containers, unique identifiers and source-order equality. Complete relative to captured raw revision, not independent proof that every operative amending/transition instrument has been included. |
| Verified legal source and currency | `meta`, recorded unchanged reference/Gazette hashes, research source manifests and `version-policy.md` | Actual provenance and many bounded comparisons exist. Complete amendment/commencement/regulation reconciliation is explicitly pending for all 581 entries. A raw-to-import equality test verifies import fidelity, not present-day legal completeness. Current legislative-index evidence should be recorded separately from a complete enactment-chain claim. |
| Readable explanations throughout | Imported `EXPLANATIONS`, `SECTION_GUIDES`, reader/model and all-entry tests | All 581 captured entries have scoped explanations with source pages, checkpoints, examples and limits; none is missing a guide. This proves breadth, not a fresh legal merits review of all prose. Schedule IDs are correctly used rather than empty numbers. |
| Transparent implementation coverage | Coverage plan, tool links, statuses, model and reader | 39 entries are marked limited scope, 316 workflow guidance, 226 “not implemented or not yet classified.” Limits are generally explicit. The combined unknown/unimplemented class does not yet tell users or maintainers which rules genuinely need arithmetic and which need only explanation/reference. |
| Appropriate calculations and workflows | `tax.mjs`, component modules, workspace bindings, preparation routes | Many independently checked components and extensive workflows exist. Important ordinary-worker calculations remain explicitly excluded. A manually entered total or preverified `lossUsed` is not implementation of the underlying entitlement/allocation rule. See ranked gaps below. |
| Preserve the salary experience and polished presentation | `tax.mjs`, `app.mjs`, HTML, points workspace, QA evidence | Default standard employee computation and simple starting screen preserved; latest recorded browser checks show ₪13,404 and responsive layouts. This auditor did not repeat visual browser testing. Library/year-end now contain many routes; navigation density deserves a separate usability check, not an invented failure claim. |
| Verification | Actual `node --test tests/*.test.mjs` execution by this auditor | 431 tests passed, zero failures, at the audited source. Many tests meaningfully cover independent numerical fixtures, boundaries, source bytes, inventory/sanitisation and UI contracts. Passing tests do not establish unimplemented rules or every legal interpretation. |
| Published expansion | Publication record and QA | The publication record reported success. This audit did not verify the live site or compare the deployed files with the local source. |

The original goal is not proved complete at this snapshot. The explanation-inventory milestone is real; numerical/implementation classification and material worker-facing gaps remain. This conclusion does not impose universal legal certification or require arithmetic for every clause.

## All-container inventory rollup

These are application ordinal containers, not substituted legal Part numbers. Each row has complete explanation/note coverage of its captured entries. L = limited calculation; W = workflow guidance; U = not implemented **or not yet classified**. Counts refer to coverage records, not unique calculators.

| Container | Captured subject | Entries / guides | L | W | U |
|---|---|---:|---:|---:|---:|
| 01 | Interpretation | 1 / 1 | 0 | 0 | 1 |
| 02 | Imposition/source/period | 13 / 13 | 1 | 0 | 12 |
| 03 | Income computation, relief and credits | 86 / 86 | 11 | 2 | 73 |
| 04 | Special computations/entities | 118 / 118 | 10 | 83 | 25 |
| 05 | Capital gains | 30 / 30 | 2 | 20 | 8 |
| 06 | Employee shares | 1 / 1 | 0 | 0 | 1 |
| 07 | Restructuring | 43 / 43 | 3 | 38 | 2 |
| 08 | Former capital-market Part | 11 / 11 | 0 | 0 | 11 |
| 09 | Representative taxation | 16 / 16 | 1 | 1 | 14 |
| 10 | Indexation | 2 / 2 | 0 | 0 | 2 |
| 11 | Rates | 28 / 28 | 4 | 0 | 24 |
| 12 | Returns/information | 38 / 38 | 2 | 31 | 5 |
| 13 | Assessment/rulings/objections/appeals | 29 / 29 | 0 | 18 | 11 |
| 14 | Payments/collection/international relief | 101 / 101 | 5 | 72 | 24 |
| 15 | Offences | 23 / 23 | 0 | 23 | 0 |
| 16 | General provisions | 37 / 37 | 0 | 24 | 13 |
| 17 | Inactive First Schedule | 1 / 1 | 0 | 1 | 0 |
| 18 | First Schedule A | 1 / 1 | 0 | 1 | 0 |
| 19 | First Schedule A1 | 1 / 1 | 0 | 1 | 0 |
| 20 | Second Schedule | 1 / 1 | 0 | 1 | 0 |
| **Total** | | **581 / 581** | **39** | **316** | **226** |

There are 27 reading paths and 91 form/service cards at this snapshot. All 581 records retain pending comprehensive legal, effective-date and regulation fields. Those exhaustive-review flags are distinct from actual bounded checks already completed.

## Concrete defect found: annotated repeal markers lose historical status

`105יא`, `105טו` and `105יט` in the former capital-market container currently have `legalStatus: "text"`. Their complete text is a repeal marker followed by a `[תיקון: …]` amendment annotation. `scripts/build-ordinance.mjs` tests the entire annotated text against an exact repeal/expiry regex, so these three do not receive the historical badge/filter treatment. Their expanded explanations do describe repeal, but the status is inconsistent.

The marker is itself inside `.law-note` within `.law-main`; **do not remove every `.law-note`** to detect status. A status-only clone can exclude the trailing `.law-sec-desc` amendment annotation while retaining the actual marker, or read the operative body separately. Preserve original display text and raw snapshots. Add a regression proving all nine former repeals and two expiries retain their appropriate status and historical filtering, without treating every old date or annotation as a repeal.

Snapshot status counts are 520 text, 57 repealed, three expired and one historical. Correcting these three identified markers would change that rollup; no broader status classification was claimed reviewed here.

## Worker-facing gaps, ranked by useful next work

### 1. Pension deductions/credits and annual insured versus uninsured income

`incomeTax()` explicitly implements only standard insured employee deposits and excludes section 47. The eligible base is the minimum of supplied contributions, the standard cap, and 7% of supplied insured income. `annualEstimate()` reuses that component. Section 45A/47 explanations and retirement-basket work do not implement the full deduction/credit allocation for additional deposits or uninsured income. This is a high-impact numerical gap for ordinary earners.

Next useful component: independently establish the supported year and taxpayer/deposit categories; show eligible deduction, taxable-income effect, credit base/credit used and unused relief separately. Reconcile employer deposits and actual annual certificates; do not assume a universal optimal allocation. Add independent official examples and interaction tests with salary brackets, credit floors and annual inputs.

### 2. Study/professional training credits

At the audited commit, `selectedPoints()` has only basic profile, child rows and certified combatant reserve days. Its export explicitly excludes study relief. Form 119/service links and 40C–40E explanations are useful guidance, but manual points are not a cohort/timing implementation.

Next component: verified completion cohort, actual first/second/medical/direct-doctorate/professional route, allowed years/election/internship conditions, anti-duplication and a visible year-by-year points trail. Parent has begun separate primary-source research; this audit does not pre-empt its conclusions or certify an implementation not yet present.

### 3. Immigrant and discharged-service point periods

Sections 35 and 39A have explanations but no dedicated period/point component in the inspected selected-points engine. Relevant cohorts, monthly periods, actual qualifying service and anti-duplication must be researched. Residency/newcomer forms and general cross-border preparation do not calculate these employment credits. A supported verified cohort component with explicit start/end months and tax-capacity limits is useful; nationality/name must never determine status.

### 4. Annual/multiple-payer reconciliation and changing entitlement during the year

The existing annual estimate handles an annual salary total, withholding, insured income, pension and cash donations. The UI invokes it with constant full-year points; its CSV says so. This can already compare manually aggregated multiple-payer totals **when the supported assumptions hold**, so it should not be described as having no annual estimate at all.

Missing depth: a clear per-payer/month evidence ledger, changing point entitlements, non-identical insured pay/pension deposits, taxable noncash/bonuses and explicit integration of supported annual relief. Official tax-coordination and insurance links exist, but tests only show that multiple jobs expose those services. Do not infer official employer withholding instructions or a National Insurance refund from an income-tax reconciliation.

### 5. Employee equity, section 102

The employee-share Part consists of one captured provision with an explanation and U classification. There is no dedicated equity workspace/component among the inspected modules. Ordinary capital-disposal arithmetic is not a substitute for trustee/nontrustee routes, grant/vesting/disposal/payroll events, lock-up conditions and mixed employment/capital components.

Start with an evidence/event workflow for actual plan/election, trustee, instrument, dates, payroll and sale records; then implement independently verified ordinary route components supported by official examples. This is especially useful for salaried technology workers, but the correct treatment cannot be inferred from an option’s label.

### 6. Disability-related child points and institutional care

The current service cards correctly distinguish section 45 child points and section 44 institutional-care credit; the worksheet explicitly excludes these personal reliefs. No medical/status decision should be automated. Where entitlement and expenses have already been verified, a bounded numeric component could compare permitted nonduplicative routes, income/expense conditions, actual credit base and available tax. Official eligibility proof remains separate.

### 7. Capital/loss/foreign-credit/annual interactions

`ordinaryDisposal()` receives an independently verified `lossUsed` and explicitly returns no final annual tax/additional tax/refund. `foreignSecurityResult()` isolates eligible versus currency-related loss. The loss route handles a limited domestic business case and directs capital/foreign/building cases elsewhere. The foreign-credit ledger accepts already classified baskets and indexed cohorts. These are real components, but they do not collectively implement complete capital-loss allocation, cross-basket elections, annual mixed-income ordering or foreign-credit coordination.

After common employee credits, implement one clearly supported annual interaction at a time with a visible ledger preventing double use of loss, donation, personal credit or withheld tax. Preserve the separate additional-tax test and actual year/source status. Do not market the aggregate of independent widgets as a final full return.

## What appropriately does not need a new tax calculator

- Definitions, year labels and powers generally need precise explanation, links and classification rather than a pretend tax amount.
- Repealed/expired slots require accurate historical markers and operative-year references; reconstructing every former calculator is not implied by retaining the slot.
- Offences, intent, professional privilege, legal service, court authority and compounding acceptance require actual legal decisions/evidence. The preparation/event maps are appropriate; an automatic guilt, immunity, sentence or deadline estimator would not advance the user's task.
- The trust-form/treaty-territory schedules need verified legal-form/treaty context, not a status decision from a name or country. Special custody requires actual invoking law and records; no generic tax figure follows from its presence.
- Generic rate/power clauses can point to an implemented component where applicable, but the actual parameter and external instrument still require year-specific evidence.

## Practical completion gates without expanding the task indefinitely

1. Correct the concrete historical-status defect and keep the complete captured source/explanation inventory reproducible.
2. Add an explicit implementation classification for each entry: descriptive/reference, historical, preparation workflow, supported numerical component, or missing numerical/workflow work. Keep uncertainty separate; do not reclassify every U entry as descriptive merely to close the goal.
3. Record a concrete applicability/dependency boundary for every supported numeric component, with current primary-source evidence and independent examples where available. Preserve actual discrepancies rather than demanding that the product settle every possible legal controversy.
4. Close the material ordinary-worker gaps above, and identify which remaining broader-ordinance rules call for a bounded calculator versus an appropriate workflow. The user's all-parts expansion cannot be reduced to salary only, but the original ordinary-worker focus should guide prioritisation.
5. Verify interactions and a representative end-to-end path, navigation/keyboard/mobile quality, no stale or duplicated relief, and the unchanged simple salary starting experience. Use the production publication result and matching source provenance; report any authenticated-production verification limit honestly.
6. Re-audit each objective requirement against actual files/results. Only then assess completion. Existing scoped limits are acceptable when they accurately describe the requested tool's remaining applicability; they must not conceal required, unimplemented functionality.

## Subsequent progress · 6 November 2026

The snapshot above remains historical. Published increments since it corrected annotated repeal classification, implemented scoped study calendars, and added the annual45A/47pension ledger. The current period-credit increment adds35/39Aselected calendars and a separate salary-only capacity comparison; see research/period-credits.md for actual boundaries. These do not certify complete entitlement or resolve every listed interaction. Current coverage is581scoped explanations,45limited numerical entries,316workflow entries and220reading-only;27paths/92forms. Full legal/effective-date/regulatory flags remain pending. Remaining ordinary-worker priorities include per-payer/month annual reconciliation with changing entitlement,102employee equity,44/45care/disability components and integrated capital/loss/foreign-credit/annual ordering. The all-parts objective is still unproven.

## Subsequent section102 progress · 6 November 2026

The employee-equity increment adds eight role/event evidence routes, verified ordinary trustee benefit/split and capital-only loss use, plus separately scoped annual band/additional-tax scenarios. See employee-equity.md for exact source/qualification/withholding/foreign/history limits. Current581entryclassification:46limited/316workflow/219reading-only;27paths/95forms/498passingtests. This does not prove the full goal complete. Remaining priorities include multiple-payer/month annual reconciliation and changing entitlement,44/45care/disability and integrated annual capital/loss/foreign-credit ordering; broader rule/regulation/effective-date review remains pending.

## Subsequent44/45progress · 6 November 2026

The care increment adds the selected multi-relative/shared-floor ledger, actual annual-point/relative-income conditions, same-child alternative comparisons, specific approved guardian support and role-appropriate evidence. See care-relief.md for exact qualification, spousal, partial-year, capacity and regulatory-history limits. Current classification:581scoped entries,48limited/316workflow/217reading-only;27paths/97cards/518passingtests. Fullgoal remains unproven. Next material ordinary-worker gap is per-payer/month annual reconciliation with changing entitlement and non-identical pay/pension evidence; mixed capital/loss/foreign-credit/annual ordering and broader numerical/descriptive classification/legal-regulation reviews remain.

## Section3 employee-loan progress · 7 November2026

All21 top-level section3 clauses now have searchable editorial guides and exact retained Hebrew links. A selected employee-loan monthly valuation uses independently reconciled statutory balances, annual/CPI routes, contractual accrual and regulation4(d) additions. Full repayment/CPI/timing automation and all other section3 calculations remain unfinished. See employee-loans-integration.md and employee-loans/sources.json. Current engineering inventory:70limited/326workflow/185reading-only;36paths/105cards/134destinations;770tests pass. Comprehensive legal/effective-date/regulation reviews remain pending. The all-parts goal remains active and is not achieved.

## Employer-deposit/Form134 progress · 7 November2026

The actual2025Form134companion adds category-specific employer deposits, prior payroll charges, union contribution months and the preferred income-protection employee/business/shared-limit arithmetic. It reproduces the official ₪5,000 deduction example and preserves printed coefficient/equality differences instead of closing legal applicability. See employer-contributions-integration.md and employer-contributions/sources.json. Current581-entry classification:71limited/325workflow/185reading-only;37paths/106cards/135destinations;793tests pass. Full statutory monthly valuation, special employer-fund/severance routes, other years and comprehensive legal/effective-date/regulation review remain unfinished. The all-parts goal remains active, not achieved.

## Prize-income progress · 7 November2026

Selected2א/9(28)/124ב arithmetic now includes the current exemption taper, full-unit-before-owner allocation, verified17(11) expense and optional incremental121ב layers. The interface retains official examples, source differences and independently reviewed classification requirements. See prizes-integration.md and prizes/sources.json. Current581-entry classification:73limited/325workflow/183reading-only;38paths/107cards/136destinations;815tests pass. Award qualification, final assessment, foreign-credit/filing routes, full regulatory history and comprehensive legal/effective-date review remain unfinished. The all-parts goal remains active, not achieved.

## Other retirement-income progress · 7 November2026

Selected9B recurring-income exemption,9C hypothetical-resident foreign-pension tax cap and2025single-asset9D former-business rental relief are implemented as separate scoped routes. The rental component checks the statutory55-by2003cohort, complete tax years, net-income ceiling and actual official9800example. See retired-income-integration.md and retired-income/sources.json. Current581-entry classification:76limited/325workflow/180reading-only;39paths/107cards/139destinations;835tests pass. Full eligibility, survivor/commutation interactions, multi-asset/discontinuous rental histories, tax-country/treaty/foreign-credit/final-assessment ordering and comprehensive legal/effective-date/regulatory review remain unfinished. The all-parts goal remains active, not achieved.

## Foreign-loss progress · 7 November2026

The selected section29ledger adds passive/building-depreciation/current/carried business pools, statutory allocation stages, reviewed within-stage priorities,28(c)skips and explicit domestic controlled-business elections.207Dcreates a separate affected-year review, not a denied-credit tax calculation. See foreign-loss-integration.md and foreign-loss/sources.json. Current581-entry classification:77limited/325workflow/179reading-only;40paths/107cards/140destinations;861tests pass. Actual recognition, taxability/foreign-credit eligibility, historic prior uses, special/entity regimes,207Ddenied-credit/reassessment arithmetic, integrated annual ordering and comprehensive legal/effective-date/regulation reviews remain unfinished. The all-parts goal is active, not achieved.

##207Dcredit-restriction progress · 7 November2026

A selected ordinary-credit companion now keeps taxable income unchanged, recalculates proportional foreign tax/caps/credits for independently allocated affected-year bases, checks the shared event budget, labels scenarios/missing years and accepts an explicit loss-event handoff without inferring income allocations. See credit-restriction-integration.md and credit-restriction/sources.json. Current581-entry classification:78limited/324workflow/179reading-only;40paths/107cards/141destinations;884tests pass. Legal year/source allocation, mixed/old-excess/overlapping regimes, actual assessment correction/payment/deadline and certified carry remain unfinished. The full all-parts goal remains active, not achieved.

## Income-timing progress · 7 November 2026

Selected8B receipt/later-expense amendments and noncash improvement event/value trails, plus consecutive8G fixed-principal FX accrual, are implemented with explicit independently reviewed scope and scenario labels. See income-timing-integration.md and income-timing/sources.json. Current581-entry classification:80limited/324workflow/177reading-only;41paths/107cards/143destinations;914tests pass. Actual expense/valuation qualification, excluded improvement arrangements, deferred costs/capital basis, negative FX loss eligibility, mixed transactions, final tax/refund/assessment procedures and comprehensive legal/effective-date/regulatory review remain unfinished. The all-parts goal remains active, not achieved.

## Maximum-rate income progress · 7 November 2026

Selected124key-money payment/ceiling,125inventor/creator ordinary-band ceiling and125Apost-death source/recipient/year components now have separate interactive routes, per-slice visuals, optional121Bcomparison and2025employment-field examples. See special-rate-income-integration.md and special-rate-income/sources.json. Current581-entry classification:83limited/324workflow/174reading-only;42paths/107cards/146destinations;944tests pass. Actual qualification/claimants, calendar/payment acceptance, exemptions, section8spreading, mixed special-rate ordering, credits/final assessment and comprehensive legal/effective-date/regulatory review remain unfinished. The full all-parts goal remains active, not achieved.

## Pension savings transfer progress · 7 November 2026

A selected complete uniform3(ה7)(1)/9(17א)/124גevent now traces the shared ceiling, proportional component exemption, fixed20%base tax and equal account deductions, with separate report/instruction preparation and an actual Form159Bfinder. See pension-transfer-integration.md and pension-transfer/sources.json. Current581-entry classification:84limited/324workflow/173reading-only;43paths/108cards/148destinations;976tests pass. Actual judgment/product qualification, statutory valuation, nonuniform/repeated transfers, excluded investment/rights-accrual/severance alternatives, report/instruction acceptance, annual additional tax, refunds and comprehensive legal/effective-date/regulatory review remain unfinished. The full all-parts goal remains active, not achieved.

## Research funding and donation coordination progress · 7 November 2026

Selected20Aexpense routes and payment timing,20A1shared40%limit,46Acombined50%benefit bases and20A2/46Bactual tax-benefit add-backs now have two interactive routes plus official-guidance preparation. See research-donations-integration.md and research-donations/sources.json. Current581-entry classification:89limited/324workflow/168reading-only;44paths/109cards/151destinations;1008tests pass. Actual approval/eligibility, prior/future cohorts, combined-limit carry treatment, company/mixed-income exceptions, monthly offsets/operator-overfunding instruments, final assessment and comprehensive legal/effective-date/regulatory review remain unfinished. The full all-parts goal remains active, not achieved.


### 7 November 2026 · selected depreciation components

Added2025 ordinary asset basis/rate/lifetime-cap and current unused-allowance calculations (21–23), established continuity/taxable-transfer components(24), and replacement/capital-loss coordination(27). New official depreciation-regulation evidence retained and hashed; annual-guide vehicle/49-year wording differences remain visible. See research/depreciation-integration.md for source review, scope and tests. Inventory:94limited/324workflow/163reading-only; comprehensive reviews remain pending and the goal is unfinished. Automated suite:1,034passing, including26new focused depreciation tests.


### 7 November 2026 · long projects, owner-built inventory and shared construction expenses

Added selected8Aprogress/25%income/50%proportional loss/completion reconciliation and owner-built building readiness/sold-area cost components, plus statutory18(d)current/cumulative expense allocations. Actual2025Tax Authority positions63/64and two official government worked examples were read/rendered; numeric rounding differences remain explicit. See research/long-projects-integration.md and the five-file hashed manifest. Negative estimate reversals, direct-attribution exceptions and comprehensive legal/regulatory/effective-date work remain open. Inventory96limited/323workflow/162reading-only;46paths;158destinations(64calculation/86preparation/8finders). All1,069tests pass, including35new project tests. Goal remains unfinished.


### 7 November 2026 · statutory representative duties

Added ten role-specific routes for106and108–119, including distinct agency/broker/control/retail/manager duties,118notice/receipt/signed-list preparation and selected112officer-percentage /119gross-net fund arithmetic. Official Ordinance PDF115–117rendered/read; current Tax Authority2279Aservice read only for the separate professional-authorization handoff. Source hash and observation manifest retained. Inventory98limited/334workflow/149reading-only;168destinations(66calculation/94preparation/8finders).32new focused tests;1,101full-suite tests pass. Actual roles, decisions, signed lists, payments/indemnity, remedies and comprehensive reviews remain unresolved. Goal remains unfinished. See research/representative-duties-integration.md.


### 7 November 2026 · excess-expense advances and paid-cohort history

Added selected 181B expense/advance reconciliation, 181C nominal/indexed analytical cohort history and 190A triple-reference components, with distinct 3(g) direct-tax treatment. Added Forms 1235 and 1227 preparation cards; retained six hashed official PDF sources and explicit form-year/index-unit limits. All 1,133 tests pass, including 32 new tests; browser examples matched. Inventory: 101 limited / 334 workflow / 146 reading-only; 47 paths; 111 forms; 172 destinations (69 calculation / 94 preparation / 9 forms). Full provisions, remaining expense regulations, actual CPI/account mapping, legal deadlines and comprehensive reviews remain pending. Goal remains unfinished. See research/excess-expenses-integration.md.


### 8 November 2026 · advance-setting and excessive-reduction components

Added four selected2026routes:178disputed/final comparison;180distinct reduction/return-increase/forecast-threshold/bookkeeping-transition branches;181supplied estimated-tax allocation/declaration preparation;190(a)(2)/(3)exposure principal and remainder-first payment allocation. Two hashed official PDFs reviewed, with primary-service language mismatch and unverified orders explicitly disclosed.38new focused tests; all1,171tests pass. Browser examples, stale clearing, CSV, mobile and salary baseline verified. Inventory105limited/332workflow/144reading-only;48paths;176destinations(73calculation/94preparation/9forms);111formcards. All comprehensive reviews remain pending; full goal unfinished. See research/advance-basis-integration.md.


### 8 November 2026 · foreign-judgment maintenance

Added selected2026section20Bmonthly payment-band deduction and optional ordinary-earned-income tax comparison. Newly retained/rendered official regulation, actual2026monthlyamounttable, statute and annual-guide qualification summary reviewed; four hashes retained. Unknown facts block output; arrears/lumpsum/part-year/FX and full relief interactions stay open.24new tests;1195suite tests pass. Browser monthly/tax examples, stale clearing, reset, CSV and mobile inputs verified. Inventory106limited/332workflow/143reading-only;49paths;177destinations(74calculation/94preparation/9forms);111cards. Corrected27Abacklog description to its distinct real-estate right replacement framework without claiming implementation. All comprehensive reviews remain pending; full goal unfinished. See research/foreign-maintenance-integration.md.


### 8 November 2026 · ordinary company income and corporate dividend credits

Added four selected2026components for126/203: ordinary accounting-to-tax reconciliation, actual domestic-source exclusion/expense addback/loss inputs, corporate foreign-source cap,126(d)underlying Israeli-tax credit and direct/indirect foreign-dividend groups. Current117/2025replacement of90/2020and87/2020limits checked; source examples recomputed at23%without copying historic36%or hypothetical25%. Actual2025Form1323rate discrepancy disclosed. Four hashed primary PDFs reviewed.31new focused tests;1226suite tests pass. Four browser routes, mixed-method stale/disabled handling, CSV/mobile inspected. Inventory108limited/331workflow/142reading-only;50paths;181destinations(78calculation/94preparation/9forms);111cards. Derived audit dates updated; source text/comparison dates preserved. Comprehensive reviews and full goal remain unfinished. See research/corporate-components-integration.md.


### 8 November 2026 · directed deemed dividends and profit history

Added five selected77–80components: statutory accumulated-profit snapshot; conditional current10m/6mnumerical envelope; actual ownership-tree allocation; original-company unpaid assessed-tax reconciliation; later same-cohort charged-profit distribution ledger. Actual Act277threshold/definition/commencement and current law rendered/read; official20/2018formula examples checked with oldthresholds explicitly distinguished. Three source hashes retained.27new tests;1253fullsuite tests pass. All five browser examples, ownership-kind stale/disabled handling, CSV and nested mobile controls verified. Inventory112limited/331workflow/138reading-only;51paths;186destinations(83calculation/94preparation/9forms);111cards. Director findings, actual classification, dates, wider graphs, terminal tax, share-sale/changed-owner cases and all comprehensive reviews remain open. Full goal unfinished. See research/deemed-distributions-integration.md.
