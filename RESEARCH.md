# Research and calculation evidence

Checked: 3 November 2026. This is a steady-salary educational model and filing-preparation aid, not a tax assessment.

## Rule provenance

| Rule or workflow | Authoritative basis | Use |
| --- | --- | --- |
| 2026 personal earned-income brackets | Tax Authority 30 March 2026 circular and April payroll booklet; Income Tax Ordinance s.121 | 10%, 14%, 20%, 31%, 35%, 47%; monthly ceilings 7,010; 10,060; 19,000; 25,100; 46,690. Widening applies from 1 January 2026. |
| Cumulative tax verification | Ministry of Finance, Wage and Labor Agreements Department, April 2026 table | Published before-credit totals at six ceilings, stored verbatim in the fixture file. Compare with the source's whole-shekel rounding. |
| 2025 brackets | Consolidated Ordinance s.121, 2024–2025 table; Tax Authority payroll index for 2025 | Middle ceilings 16,150 and 22,440; other modeled thresholds unchanged. |
| Credit points | Ordinance ss.33A, 34, 36, 36A; payroll booklet p.12 | 242/month, resident baseline 2.25, resident woman 2.75. Additional eligibility must be supplied by the user, not inferred. |
| Salary surcharge | Ordinance s.121B; payroll booklet p.11 | 3% on annual taxable salary over 721,560 (monthly equivalent 60,130). Capital-income surcharge is excluded. |
| Standard insured employee pension credit | Ordinance s.45A; booklet's qualifying employment-income limit 9,700/month | Credit 35% of eligible deposits; deposit cap 7% of insured pay and 679/month (8,148 annually). No s.47 or uninsured-income deductions. |
| National and health insurance | National Insurance employee-rates page, 2026 thresholds | Threshold 7,703, ceiling 51,910; employee national rates 1.04% / 7%, health 3.23% / 5.17%. Resident employees age 18 to retirement. |
| Standard VAT | Knesset VAT rate amendment | 18% from 1 January 2025. Included VAT = final standard-rated price × 18/118. |
| Refund return 135 | Tax Authority service, Ordinance s.160 | Short return only for eligible people not required to file a full return. Six-year refund window; 2020 generally ends 31 December 2026. |
| Full return 1301 | Tax Authority 2025 annual-return service | Verify duty, schedules and current deadlines. A refund window does not extend a mandatory-return deadline. |
| Annual certificate 106 | Tax Authority Form 106 service | Each employer issues it by 31 March of the following year. The employee does not author their own certificate. |
| Declaration 101 | Tax Authority service and 2026 electronic-form instructions | At starting employment, each year and when information changes. Give to the employer. |
| Tax coordination 116 | Tax Authority online coordination service | Current-year process; approvals go to relevant payers. Separate from prior-year returns and National Insurance coordination. |
| Departure 161 | Tax Authority departure-reporting service | Employer departure report and relevant employee severance choices through official process. No elections are made by MAS. |
| Study benefit 119 | Tax Authority study-benefit service | Verify qualifications and graduation year; apply for each eligible year. |
| Insurance coordination | National Insurance previous-year coordination page | Current year via employer/pension payer. Previous-year routes depend on circumstances; 657 and 752 differ. Can produce a credit or charge. |

Core source URLs are centralized in `dist/data.mjs`; later modules also retain source-specific URLs and provenance in their module/data inventories, linked in the product. This file provides provenance, not legal advice or a substitute for the complete source conditions.

## Source access limits

Several gov.il endpoints returned 403 to direct retrieval. Official indexed excerpts were accessible. The complete April 2026 Tax Authority booklet was accessible at the explicitly labeled Capitax mirror. Current tax brackets were also checked against the consolidated law and Ministry of Finance table. The source list labels Wikisource as an unofficial consolidation, and the mirror as third-party hosting; neither is presented as an official hosting endpoint.

The published Ministry table was available as official indexed content, including cumulative values. `tests/fixtures.json` records its exact URL, publisher, edition and rounding. Numerical cases independently derived from official rates are labeled as derivations rather than falsely attributed as published worked examples. No personalized result from the official simulator or a tax assessment is claimed.

## Annual model

The yearly comparison uses total taxable salary, standard pension relief and twelve months of constant point entitlement. It does not divide annual pay into worked months or subtract insurance as income tax. A person resident and entitled to points throughout the year can have twelve months of point entitlement despite working fewer months. Changes in entitlement, other income, benefits, spouse taxation, deductions and exemptions require a complete official calculation.

The illustrative six-month example is fictional: 2026 taxable salary 108,000, employee pension 6,480, insured salary 108,000 and 2.25 points for the full year. Before-credit tax is 11,755.20; points are 6,534 and pension relief 2,268; modeled tax is 2,953.20. Withholding of 11,603.10 gives a modeled difference of 8,649.90. This is explicitly labeled as a planning example, not a promised refund.

## Scope decisions

The default salary screen is kept to gross salary and a basic credit profile; pension and verified extra points are optional. The guide operates the same engine as the calculator. Form routing defaults to uncertainty and official verification. Checklists do not infer complete legal filing eligibility, generate an official filled return, upload evidence or submit anything. The year-end options provide preparation and access to official filing, with 2026 held as preparation until final forms and certificates exist.


## 6 November 2026 — direct booklet capture and work-relief expansion

The official April 2026 payroll-booklet URL is now directly accessible and the unchanged 32-page PDF was captured in `research/work-relief/` with SHA-256 provenance. This updates the earlier access limitation for that source, while preserving the historical record of the original research. Later eastern-locality official-authored documents were captured from an explicitly labelled mirror because direct official index access remained blocked. See `research/work-relief.md` for exact source rows, correction handling, consolidation conflicts, arithmetic scope and tests. Source hosting and current legal applicability remain separate questions.
