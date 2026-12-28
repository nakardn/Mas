# Business, trusts and special transactions: retained-source comparison

Comparison date: **7 November 2026**. Scope: exactly the final **38 entries** in `law.entries.filter(e => e.partId === 'part-04').slice(80)`, from **75יב through 87ז**. The existing official-hosted consolidated Ordinance PDF was reused unchanged. This report does not imply a fresh official PDF capture or comprehensive governing-law verification.

## Result

There are **38 records and 230 explicit checkpoints**: **36 aligned**, **2 differences**, and **0 inconclusive** overall records. All **10 relevant official PDF pages, 79–88**, were freshly rendered and visually inspected against the complete target reading text. The beneficiary-notice repeal at **75טז3 is expressly printed on page 81**; its status was not inferred from a numbering gap.

The two differences concern how the retained sources present trust-reporting exceptions for earlier newcomer cohorts:

| Entry | Official consolidation | Structured reading copy | Selected final-act evidence |
| --- | --- | --- | --- |
| 75טז1 | Pages 80–81 print `(א1)` repealed and `(ג)(2)` deleted, with footnotes pointing to Amendment 272 section 12(a). | Retains the earlier ten-year foreign-asset exceptions, associated timing and asset-location alternatives, and notes that their repeal/deletion applies to first residents and veteran returning residents beginning in 2026. | Amendment 272 section 2 on PDF 2 performs the repeal/deletion. Section 12(a) on PDF 4 applies the listed changes to a person becoming a first Israeli resident or veteran returning resident under 14(a) from **1 January 2026**. |
| 75טז2 | Page 81 omits the former newcomer suffix in `(א)(2)` and prints the added controlling-person notices in `(ג)`. | Retains the earlier foreign-assets-only suffix with the 2026 cohort note, alongside the same current controlling-person provisions. | Amendment 272 section 3 on PDF 2 deletes the suffix and inserts `(ג)`. Section 12(a) specifically names the `(א)(2)` change. Section 13 on PDF 4 separately gives pre-publication trusts an initial notice deadline **within 120 days from 1 January 2026**. |

These are verified body-versus-history presentation differences. They do not establish that an earlier exception remains available to a new 2026 arrival. The entire historical wording chain and the ordinary commencement of every added provision remain pending. In particular, the new controlling-person paragraph `(ג)` must not be assigned the newcomer cohort date merely because it appeared in the same amending act.

## Exact scope and boundaries

The checkpoints cover every displayed operative paragraph, definition, condition, numerical boundary, cross-reference and repealed slot of these entries:

* Trusts: 75יב, 75יג, 75יד, 75טו, 75טז, 75טז1, 75טז2, 75טז3, 75יז, 75יח.
* Closely held companies and retained profits: 76, 77, 78, 79, 80, 81, 81א, 81ב, 81ג, 81ד, 81ה, 81ו.
* Assignments, stock, international transactions and unlawful fund payments: 82, 83, 84, 85, 85א, 85ב, 85ג, 86, 87.
* Historic accounting rule and microbusiness: 87א, 87ב, 87ג, 87ד, 87ה, 87ו, 87ז.

Reading-copy references to regulations and amendment headings were distinguished from enacted paragraphs. For example, the 2008 trust regulations, 2018 diamond-stock regulations, 2006 market-terms regulations, 2025 tax-paid-dividend regulations and microbusiness turnover instrument are references; their presence is not proof that their complete applicable versions were audited here. Official footnote 55 corroborates the microbusiness regulation reference but does not supply the full regulation text.

The NIS 3.4 billion figure in 85ג is the printed statutory threshold with a power to prescribe a lower amount. The microbusiness ceiling in 87ב is a dynamic VAT-law cross-reference. Neither sentence alone independently certifies every current order or indexed amount.

## Consequences for the existing tools

Read-only inspection of the existing arithmetic modules identified no formula correction established by this batch:

* **81ב:** the statute uses **more than 10%** for the loss exception, **more than 50%** of **preceding-year excess profits** for that dividend exception, and **6% or more** of preceding-year accumulated profits for the other dividend route. The existing company worksheet already uses those strict/inclusive comparisons and accepts `previousExcess` separately. Any official circular shorthand treating an exact 10% or 50% boundary inclusively still needs explicit reconciliation. No inclusive statutory boundary was invented.
* **81ג:** the lifetime-net exempt-profit election excludes the asset-protection branch. The existing worksheet already makes that distinction. Its numerical inputs do not establish asset classification, group allocation, tracing, statutory-capital status or accountant approval.
* **77:** the discretionary five-year deemed-distribution power is distinct from the annual 81ב surcharge. The arithmetic worksheet does not decide the Director’s discretion or business-development conditions.
* **87ד:** the flat deduction is 30%; the **17(5א) training-fund exception is expressly retained**. The exit-year mechanism is capped at 30% of the VAT ceiling, with the precise exclusions in 87ה(a)(2), (4), (6) and (b). The existing exit-transition arithmetic already caps the amount and requires independently verified route facts.
* **87ה:** current-employer income, more-than-25% relative/former-employer income, three preceding employer years, and the two following years of deduction restriction are separate eligibility facts. A turnover result does not decide them.
* **85א:** statutory authority for conditional one-off/small-transaction rules does not itself exempt all one-off transactions. The full regulations and conditional commencement/repeal chain remain pending.
* **75טז1/75טז2:** explanatory filing guidance must preserve actual arrival cohort, the particular amended paragraph and the separate initial-notice transition; no universal old newcomer filing exemption follows from the retained historic text.

The ordinary microbusiness boundary is inclusive in the statute. Its separately modeled compensation-overflow concession and boundary caveat are not settled by this section comparison. National Insurance refunds, direct benefits, compensation turnover and applicable subordinate concessions still require their own complete source chain. This batch neither changes formulas nor silently expands eligibility.

## Evidence and reproducibility

`reviews.json` contains all 38 ordered records, per-clause findings, actual official page numbers, source IDs, observations, selected amendment checks and pending scope. Each record binds both the captured text and HTML with SHA-256. `sources.json` records repository paths, exact source URLs, titles, byte counts, hashes, capture status and actual read scope, plus hashes of all 10 fresh statutory renders and 3 reused Amendment 272 page proofs.

The official Ordinance PDF hash is `6deb4dc4ee99460cbdc6d468618169db411812847bb23ee653ad6cce6b14b815`. The structured snapshot hash is `c63ce4a92158b4e2d028d0f86ac20ad716aceb398629d35651517196d8c488cd`. The unchanged official Amendment 272 original hash is `66380f3fa933a6e726a0bc9400a3db7dafe28e01bc988ab8053c0e6d7967d80a`.

The official October 2026 retained-profits hub was freshly located in indexed results; direct opening returned HTTP 403. No linked circular or regulation was treated as newly read merely because its link appeared in that result. Earlier research inventories served as locators and support, not a substitute for this section comparison.

Run `node research/legal-review-business/build-records.mjs` to regenerate the JSON and assert the exact 38-entry order. The script reports the record/checkpoint counts and results. All records retain `comprehensiveLegalReview`, `comprehensiveEffectiveDateReview` and `comprehensiveRegulationsReview` as **pending**. Full final enactment/amendment chains, historical versions, subordinate instruments, later overrides, case law and actual taxpayer facts remain independently unfinished.

Only files in `research/legal-review-business/` were written. No app, arithmetic, tests, Git or deployment mutation was made.
