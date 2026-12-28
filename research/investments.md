# Investment income increment

Checked 6 November 2026. Adds nine scoped explanations and two individual worksheets. This is not a complete implementation of capital taxation, dividends, interest, employee shares or section 121B.

## Direct legal text and official sources

The captured official-hosted ordinance (`dist/legal/income-tax-ordinance-btl.pdf`) was compared with the structured entries for sections 88 (page 89), 89/91 (91), 92 (93), 97 (97), 102 (100), 121ב (118) and 125ב/125ג (120). The new guides describe selected principles and checkpoints; limits explicitly preserve pending work on exceptions, regulations, historical allocations, residency, treaties and final liability. Existing source hashes remain in the ordinance manifest.

- [Tax Authority instruction 5/2025](https://www.gov.il/BlobFolder/policy/inst-05-2025/he/IncomeTax_inst-05-2025.pdf), 25 February 2025, supplies the additional-tax examples. The three cases, statutory threshold and commencement/freeze notes were inspected. Whole-shekel publication rounding is distinguished from the engine’s retained precision.
- [Tax Authority circular 10/2025](https://www.gov.il/BlobFolder/policy/professional-directives-271125-1/he/IncomeTax_professional-directives-271125-1.pdf), 27 November 2025, supplies the five annex calculations for individual foreign-currency securities, including the variation under example 2. These are component calculations, not complete tax bills.
- [Official 2025 individual annual-return service](https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals) confirms schedules 1322, 1325, 1324 and 1399י. Cards link to the year-specific official service and do not imply that annual filing always replaces transaction reporting.

Both circular PDFs were captured unchanged under `research/investments/`, outside published static assets. The manifest records URL, bytes and SHA-256. Example pages were also rendered locally and visually inspected. Low-resolution ambiguity in a table was resolved by rendering at higher resolution and checking the extracted text; no source-number discrepancy remained. The examples were transcribed into `tests/investment-fixtures.json`, separately from the implementation.

## Additional-tax worksheet

Supports 2025 and 2026 only. Inputs are already verified statutory annual taxable-income bases after applicable deductions, offsets and exemptions: total taxable income and its capital-source subset. The two calculations are:

```text
general layer = 3% × max(total taxable income − 721,560, 0)
capital layer = 2% × max(capital-source taxable income − 721,560, 0)
additional layers = general layer + capital layer
```

The capital subset is not added to total income again. The UI rejects a subset exceeding the total. It does not determine the bases, classify property-sale inclusion, spread income, allocate foreign credits, apply personal relief or reconcile withholding. A scope confirmation excludes property sales and spreading from the worksheet. It presents the additional layers before any applicable relief and does not label them a final amount due. Capital-source income is the statutory category; business, employment and other personal-exertion income are excluded from that subset.

Official fixtures: case 3.1 gives zero; case 3.2 gives 11,353 at publication rounding (engine 11,353.20); case 3.3 gives 30,922. The first layer’s salary-only result is also cross-checked with the existing annual engine.

## Foreign-currency security worksheet

One ordinary listed-security lot, purchased after 2012 and disposed of by an individual outside a business, with no special exemption, employee award, fee, distribution, corporate action or multi-lot allocation. Applicable tax exchange rates and basis must be verified by the user. Companies/family companies, derivatives, property and complete portfolio offsets are excluded. It calculates components only, without selecting a tax rate or approving a loss balance.

Let C/P be foreign-currency acquisition cost/proceeds and R0/R1 the purchase/sale ILS-per-unit rates. The worksheet computes nominal result `N=P×R1−C×R0` and index change `I=C×(R1−R0)`. For a gain, the exempt inflationary component is `min(max(N,0),max(I,0))`; taxable real gain is the positive nominal result less that component. For a loss, the potentially eligible component is limited to both the nominal loss and the nonnegative security-price loss translated at sale rate: `min(max(−N,0),max((C−P)×R1,0))`. The remaining nominal loss is shown as excluded. Thus a currency-only loss is not automatically converted into an offsettable loss, and a declining security price with sufficient currency appreciation can leave an exempt nominal gain rather than an eligible loss.

The five annex results reproduced are taxable gain 740; eligible loss 440; a variation with nominal gain 600 and taxable gain zero; taxable gain 380; and nominal loss 640 split into eligible 340 and excluded 300. The original annex’s numbered cases are 1–4; the UI identifies the unnumbered variation as “2 · variation.”

## UI, exports and verification

The Investments view keeps these two questions in separate, linked worksheets. Published-example buttons load labeled source data, select the example visually and move focus to the result. Editing inputs clears stale results/downloads and requires scope confirmation again. Resets clear subset-validation state after native reset. Downloads contain inputs, component results, scope, source URL and example status. No identifying documents or account data are collected.

Seventeen new tests cover eight published calculations, independent-base thresholds, subset validation, salary-engine agreement, pure currency loss, price-gain/currency-loss interactions, unchanged currency, component conservation, invalid/overflow inputs and hashes of the captured PDFs. An additional forms test covers investment routing. The full suite totals 111. Source-page/reference and explanation tests now include all 21 expanded guides. These tests substantiate the limited modules, not completeness of the ordinance implementation.
