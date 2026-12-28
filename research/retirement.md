# Section 9A retirement increment — 6 November 2026

This adds a first-eligibility-in-2026 exemption-basket illustration, preparation guidance, two form cards, an ordinance reading path and a scoped explanation of section 9A. It does not complete retirement taxation or the ordinance expansion.

## Primary sources

- [Official-hosted ordinance consolidation](https://www.btl.gov.il/Laws1/00_0103_000000.pdf), section 9A, PDF pp.26–27; section 9(7A) supplies the annual grant ceiling referenced by the coefficient. Existing source capture and version limits remain in `research/ordinance/`.
- [Tax Authority 2026 Form 161D guide](https://www.gov.il/BlobFolder/guide/2026-filling-out-form-161d/he/Guides_IncomeTax_filling-out-form-161d-2026.pdf), 13 pages. Eight worked scenarios span pp.3–4, 6–8 and 10–12; selection/exclusions are on pp.6–9 and choices/restrictions on pp.12–13.
- [2026 pension-exemption instructions](https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-020226-1/he/IncomeTax_employers-info-020226-1.pdf), 8 pages, 2 February 2026. Earlier fixation certificates depend on the original allocation of future increases; they are outside this new-eligibility model.
- [Circular 2/2013](https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-02-2013/he/Policy_IncomeTaxInst_hoz02-2013.pdf), p.6, explains the offset and protected additional component and calls 1.35 approximate. Its historical future-rate schedule is superseded by amendment 275 and the 2026 sources.
- [Official rights-fixation service](https://www.gov.il/he/service/itc-request-for-fixed-rights-at-retirement-age). The guide itself confirms the prescribed form/process. Direct web retrieval of this page returned 403; no authenticated application was submitted or personalized assessment used.

Original downloaded PDFs, size/SHA256 records and extracted pages are in `research/retirement/`. Rendered guide pp.3, 4, 7, 8, 10, 11 and 12, circular p.6 and update p.1 were visually inspected. The circular’s extracted text misreads some digits; the rendered original is the numerical reference.

## Arithmetic and an explicit source distinction

2026 ceiling 9,430 × total exemption rate .575 × 180 = 976,005 capital capacity. The basic .35 component is 594,090; additional component is 381,915. A monthly exemption cannot exceed the actual qualifying pension.

The guide uses a grant reduction of selected/indexed exempt grants × 1.35, limited so grants alone do not consume the additional component. Exempt commutation is then deducted from the remaining capital. Remaining capital ÷ 180 is monthly capacity. Exceeding the available guide basket raises an error rather than treating excess withdrawal as exempt. Commutation can consume the additional component too.

The statutory coefficient is a ratio: .35 × 9,430 × 180 ÷ (13,750 × 32) = 1.3502045454545455 using the published rounded ceilings. The result exposes a second arithmetic view with this ratio and the same grant-protection interpretation. It does not decide individual coefficient/rounding practice. For selected grants 440,000, the guide view gives 382,005 remaining capital and 2,122.25 monthly; the substitution gives 381,915 and 2,121.75. A commutation can fit the guide basket while exceeding the substituted-ratio basket; that is explicitly flagged. Export preserves the coefficient to ten decimal places as text so the shared two-decimal money serializer does not erase the distinction.

Independent remaining-capital expectations from the eight official worked examples: 976,005; 976,005; 976,005; 382,005; 571,005; 0; 476,005; 306,005. Corresponding displayed monthly exempt pension: 5,422; 5,422; 5,400; 2,122; 3,172; 0; 2,644; 1,700. MAS retains precise arithmetic before displaying cents, and explicitly distinguishes the guide’s whole-shekel figures.

The final source example prints 306,005 as remaining capital, but 306,055 in the next division line. Its subtraction 976,005 − 270,000 − 400,000 is 306,005. MAS uses that consistent amount and discloses the typo in the example, legal guide and regression test. Both division values round to the guide’s displayed 1,700.

## Scope

Users must verify first eligibility in 2026, qualifying-pension classification, grants selected for up to 32 actual pre-eligibility working years, exclusions/indexing and commutation allocation. MAS does not reconstruct employment history or apply actual index series. The example with a 40-year grant receives the already selected 550,000 × 32/40 = 440,000, not all 550,000. Historical or period-limited commutations requiring adjustments are excluded. Actual pension after a commutation must be verified separately.

Recognized/survivor pensions, disability qualification, earlier fixations, transitional formulas, beneficiary cases, fund withdrawal permission, complete tax and assessment are excluded. The 90-day restriction is explained from first actual pension exemption, not guessed from birth, retirement or first pension. No date is calculated. The optional future-increase note records a consideration only; it makes no election and does not project 2027/2028 approvals.

All inputs and notes remain in memory. Downloads are local. No documents, identifiers or bank details are collected, and no form is submitted.

## Verification

Sixteen new tests cover all eight official scenarios, protected additional relief, zero pension, coefficient differences and incompatible commutation boundary, excess withdrawal, years/scope/invalid numbers, the guide typo, form routing and captured source hashes. Full suite: 190 passing tests. Existing salary fixtures remain unchanged.

Browser QA covers default and published D/H results, source/ordinance tool links, confirmation, edits clearing stale output and example selection, over-basket rejection, forms, CSV and desktop/390px/320px layout. Native reset and source precision were also checked. The worksheet is a limited component, not comprehensive section 9A implementation. Every entry’s comprehensive legal/effective-date/regulatory review stays pending in the coverage plan.
