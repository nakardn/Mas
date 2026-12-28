# Section 46: current-year individual donation worksheet

Checked 6 November 2026. Supports tax years 2025 and 2026; not a complete implementation of section 46 or an institutional approval determination.

## Governing text and official guidance

- Unchanged official-hosted consolidation, [National Insurance PDF](https://www.btl.gov.il/Laws1/00_0103_000000.pdf), page 47, section 46(a). Local copy: `dist/legal/income-tax-ordinance-btl.pdf`. The extracted official PDF explicitly contains 207, 35%, 30%, 10,354,816 and the following three tax years. Cross-checked against the captured structured section, revision 3080806.
- [Tax Authority refund guide, chapter 6](https://www.gov.il/he/pages/tax-return-application-guide?chapterIndex=6): 2026 amounts and donation fields 037/237. Official indexed text read; direct fetch returned 403.
- [Tax Authority individual donation guide](https://www.gov.il/he/pages/tax-credit-for-donations-to-individuals), published 25 May 2026, updated 11 June 2026. Hebrew direct fetch returned 403; its Arabic official version and indexed official text were readable. This provides the credit rate, base limits and excess-donation carry-forward description. Its minimum wording differs from the statute, as described below.
- [Official Form 135 for 2025](https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_itc135-2025.pdf): donation minimum 207 and ceiling 10,354,816 or 30% of taxable income for 2025, indexed official instructions.
- [Approval lookup](https://www.gov.il/he/service/confirmation-of-donations): check approval for the relevant donation date.
- [Digital donation information](https://www.gov.il/he/pages/info_digital_donation_system) and [official FAQ](https://www.gov.il/he/pages/faq-digital-donation-system), updated 23 December 2025: 2026 institution reporting, cancellations and payroll integration with donor consent. FAQ exceptions exist for small collection receipts, so the UI does not claim that every paper receipt is ineligible in 2026.

## Wording discrepancy and implementation decision

The official-hosted statute says “סכום העולה על” the minimum. The 2026 refund guide also uses exceeding 207. The individual donation guide describes at least 207. This is a real boundary discrepancy, not permission to silently change the statutory test. MAS uses `donations > 207`; exactly 207 yields no modeled credit and an explicit review notice. Above the threshold, the whole qualifying amount is considered, rather than subtracting 207.

The digital-system FAQ loosely describes the ceiling as a limit on the credit. Section 46(a) and the refund guide clearly apply it to donation principal; the engine caps the donation base first, then calculates 35%.

## Model and limits

The claim guide is available from the Section 46 reader and tool directory at `#year-end/donations/claim`. It explains the 2026 digital main-employer route and its ₪25,000 annual donation limit, current-year tax coordination, and year-end filing or refund requests. Instruction 12/2025, pp. 3–4, supplies the employer authorization steps and describes donations that do not go to the employer through the system. The 2025 assessment instructions, pp. 56–57, confirm the strict minimum and annual ceiling. The guide shares the annual worksheet without changing its calculation.

The annual estimate assumes taxable income equals all entered taxable salary. It has no business or research deductions, so it does not model the combined research/donation limit under section 46A. It also excludes non-cash gifts, foreign treaty claims, spouse allocation and prior-year donation balances. Users confirm these limits and recipient/record eligibility for a positive donation input. Relief already granted through payroll is reflected in actual withholding; it is not an extra benefit added to the annual difference.

Eligible donation base = min(qualifying current-year donations, 30% of taxable salary, 10,354,816). Potential credit = 35% of that base. Used credit = min(potential credit, remaining modeled income tax after point and standard employee pension credits). Tax is floored at zero.

Only donation principal above the annual donation ceiling is shown as potential carry-forward for the following three tax years. Unused credit due to insufficient tax is displayed separately and is not turned into carry-forward. The worksheet does not allocate balances between years, certify an assessed balance or project future-year tax rules.

## Verification

`tests/donations.test.mjs` tests source-derived constants and separately hand-calculated synthetic examples, boundaries, annual interactions, withholding double-count prevention and conservation. These are not purported official personalized simulator results. The ordinary six-month example remains unchanged with donations zero. With a qualifying 1,000 gift it saves 350: annual income tax 2,603.20 and modeled overpayment 8,999.90.
