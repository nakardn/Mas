# Independent pension-example audit

Checked 6 November 2026. Bounded research only: no product code, tests, Git or deployment changed. The task was to find official worked examples, independently verify their arithmetic and identify integration risks. Sources are original official captures already retained in the repository; their exact bytes, hashes and bounded reading scopes are recorded in `pension-examples/sources.json`.

## What was read

The 2025 Tax Authority annual guide, PDF pages 62–64 and 71–72 (printed 60–62 and 69–70), was read for the pension definitions, route instructions and all relevant worked examples. The pension-continuation paragraph on PDF65 confirms the remaining 5,065 amount. PDF63–64/71–72 were rendered and visually checked. Other topics on those pages are not claimed as a comprehensive review.

Section 47 was read in the captured structured source and compared with rendered official-hosted consolidation PDF47–48, particularly the two income bases, second-pool threshold reservation and exclusion of deducted amounts from 45A. The 2026 payroll booklet's entire PDF12 table was rendered and visually checked for the current pension caps and threshold. Original files remain unchanged; local images/text are research derivatives.

- [2025 guide](https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf)
- [2026 payroll booklet](https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2026.pdf)
- [Official-hosted Ordinance](https://www.btl.gov.il/Laws1/00_0103_000000.pdf)

Machine-readable research transcriptions are in `pension-examples/fixtures-research.json`. Valid examples and conflicting published examples are deliberately separated. They are not production fixtures or assessments.

## Usable independently published checks

All amounts below are 2025 source examples. They do not establish status/eligibility or permit relabelling the example as 2026.

| Official example | Inputs | Independently checked result | Exact scope |
|---|---|---|---|
| PDF63, nonemployment A | Income 100,000; independent pension payment 10,000 | Deduction 7,000; remainder for credit review 3,000 | Ordinary nonprivileged deduction, no age-50 enhancement |
| PDF63, nonemployment B | Income 100,000; payment 14,500 | 7,000 + (14,500−12,000) = 9,500 deduction; remainder 5,000 | Additional 2.5% above the 12% payment threshold |
| PDF63, employee | Salary 200,000; insured salary 160,000; independent payment 3,000 | Uninsured 40,000; deduction 2,000; remainder 1,000 | The example supplies no separate ordinary employee payment, so it is not a complete pension-credit fixture |
| PDF64, privileged mixed C | Salary 100,000, insured 80,000, rent 90,000; salaried contributions including employer 15,000; independent payment 10,000 | Tier-one base 36,400/deduction 4,004; second income 73,600; second pool 931/deduction 931; total 4,935; independent remainder 5,065 | Nominal 2025 membership threshold 24,069; the same total deposit 25,000 would not establish privileged membership in 2026 |
| PDF71, all-credit mixed | Uninsured salary 80,000; business 75,000; pension payment 10,000 entered for credit | Credit bases 5,600 + 3,750 = 9,350; 35% = 3,272.50 | Guide prints whole-shekel 3,273. No deduction is requested in this example |
| PDF72, integrated ordinary business | Business income 100,000; payment 17,000; age through 49; no preferred disability-insurance deduction and actual additional-credit conditions | Deduction 11,000; residual 6,000; ordinary credit base 5,000/credit 1,750; remaining 1,000; extra base 500/credit 175; final unrelieved payment 500 | A complete source deduction/ordinary-credit/additional-credit allocation check, still not final income tax or a refund |

The mixed ordinary deduction example on PDF63 prints 500 salary deduction + 9,000 other-income deduction = 9,500 from a 14,000 payment. Its arithmetic is readable, but the shared-payment allocation basis must be reconciled with the complete implementation; it should not be used to infer an unreviewed universal allocation/optimisation policy.

## Material errors and source conflicts

### 1. Privileged employee example ignores its printed threshold-reserved pool

PDF64 example A supplies salary 300,000, insured salary 120,000, salaried deposits including employer 18,000 and independent deposits 20,000: total 38,000. It correctly has zero tier-one income, but then uses all 20,000 as the second-tier payment and prints deduction 12,804.

The immediately preceding guide rule and section 47(b1)(2) reserve deposits up to the privileged threshold from that second tier. Using the guide's nominal 24,069 threshold gives:

`second pool = min(38,000 − 24,069, 20,000 − 0) = 13,931`

The second income is 116,400; its 12% threshold is 13,968. Thus 13,931 is below that threshold and there is no extra-above-12% component. The stated formula yields `7% × 116,400 = 8,148`, limited by the larger 13,931 pool. It does **not** yield 12,804 from the published inputs. Do not use the printed 12,804 as an unqualified fixture or silently change the inputs.

### 2. Privileged nonemployment example has a typo and early rounding

PDF64 example B uses income 240,000 and payment 40,000. Its first-tier line prints 12,408, while `11% × 116,400 = 12,804`; its later total uses 12,804.

The second pool is `40,000−24,069 = 15,931`, less than the independent remainder after tier one. The guide rounds the payment share to 13.7%, then applies a rounded 8.7% deduction and prints 10,127 for tier two, total 22,931.

Exact arithmetic under the stated formula is `8,148 + (15,931−13,968) = 10,111` for tier two, total `12,804+10,111 = 22,915`. The undeducted payment is 17,085, not the guide's 17,069. Preserve the source discrepancy and calculate unrounded fractions.

### 3. Life-premium example's credited base exceeds stated payments

PDF71 example 1 supplies own life premium 8,000 and spouse life premium 1,800. It then calculates the own credit on the 8,220 ceiling, giving 2,055, and separately gives the spouse 450 on all 1,800.

The own credited base exceeds the stated own premium by 220. More decisively, the printed total 2,505 exceeds 25% of the stated combined premiums 9,800, which is 2,450. An unprinted allocation/additional payment would be needed, but the stated spouse line already uses the whole spouse payment. This example is not self-contained; do not adopt 2,055 as a valid premium-to-credit fixture. The isolated `25% × 1,800 = 450` and `35% × 1,800 = 630` arithmetic is correct, but does not repair the whole example.

## 2026 values and membership boundary caution

The official PDF12 table states monthly 9,700 qualifying employment income, 13,700 nonemployment income, 189 minimum credit payment, 19,400 privileged credit income cap, 9,700 first deduction base cap and 24,250 additional-income reference cap. Annual equivalents are 116,400; 164,400; 2,268; 232,800; 116,400; 291,000. These caps match those used in the 2025 examples; the membership threshold does not.

Published threshold: 2025 guide 24,069; 2026 table 26,436. Direct statutory-rate multiplication of the published monthly average wage gives 24,069.12 and 26,436.48 respectively. A definitive exact-cent membership boundary/rounding rule was not established by this example audit. At that boundary, require the applicable verified status or stronger rounding authority rather than silently treating the rounded printed integer as the complete legal determination.

## Annual integration and double-use requirements

1. Keep the original tax-year inputs and distinct legal income definitions. Section 47 bases are before the 47/47A deductions. Do not replace every legal base with a single net-pay field; 45A credit-income definitions require their own complete review.
2. Track each payment once. Deducted pension amounts are excluded from 45A. Residual independent amounts can move to credit review; an amount already entered through a deduction field must not also be independently copied into a credit field. The official guide explicitly describes its automatic residual transfer.
3. Compare user-selected deduction/credit allocations transparently rather than assuming a global optimum from the marginal rate alone. Deduction can affect other relief and, for a self-employed insured person, National Insurance. The guide warns that the best choice depends on the whole assessment.
4. A deduction changes the taxable-income computation; a credit reduces tax afterwards and is limited by available tax. The existing standard pension credit must be disabled/replaced when a complete supported pension credit is separately applied, to avoid adding it twice. Do not subtract the actual savings contribution twice from cash pay.
5. Employer/salaried contributions used to establish privileged-member status are not the same as the claimant's own independent deduction-eligible payment. Separate those roles. Verify budgetary-pension and other categories rather than inferring deposits from salary percentage.
6. Spouse/child attribution, insurance sublimits, age-50 regulations, preferred disability premiums, old pension-preservation categories and the full annual-return interaction need their actual provisions and evidence. These examples alone do not establish a universal engine.

No status, allocation election, deduction entitlement, final tax, legal deadline, payment or refund was determined or submitted. Comprehensive legal/current-regulation review remains pending.
