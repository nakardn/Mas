# Income, deductions and losses: scoped explanations and route worksheet

Checked 6 November 2026. This increment adds twelve expanded section explanations and a limited domestic business-loss workflow. It does not complete the legal review or calculation implementation of these sections.

## Sources inspected

The unchanged [official-hosted consolidation](https://www.btl.gov.il/Laws1/00_0103_000000.pdf) was already captured with SHA-256 in `research/ordinance/sources.json`. The current official PDF was opened during this increment. Its text was compared with the captured structured legal entries for the general principles and checkpoints described in the guides:

| Section | Subject checked | PDF page |
| --- | --- | --- |
| 2 | Taxable sources; resident/nonresident opening; cash and non-cash employment receipts | 7–8 |
| 4א | Source-category location rules and subsection (b) exceptions | 14 |
| 6 | Annual taxable-income frame | 14 |
| 17 | General deduction test, illustrative categories and linked restrictions | 34–35 |
| 18 | Specified payment timing, preferred-income allocation, construction and nonresident-payment conditions | 35–36 |
| 21 | Ownership/use, prescribed depreciation, basis adjustments and special cases | 37 |
| 28 | Current versus carried business losses, salary exception, election, agriculture and building route | 38–39 |
| 29 | Foreign passive/business baskets, order, controlled-business routes and loss-year return | 39 |
| 30 | Amount limited by income-producing needs and preserved appeal route | 39 |
| 31 | Regulatory authority over method, amounts, conditions and proof | 39 |
| 32 | Opening disallowances and selected later categories; not every amendment or exception | 40–41 |
| 33 | Books-related deduction/loss restrictions | 42 |

This is an editorial source comparison, not an independent legal opinion or exhaustive reconciliation of commencement provisions, case law or every regulation. The UI states that limit next to the source link. Statutory text remains available in full. Detailed explanations have paragraphs, statutory checkpoints, an explicitly synthetic example, scope limits, related provisions and the exact reference PDF page.

The [Tax Authority 2025 annual return service](https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals) was readable in full. Its annex list verifies Form 1320 (profit/loss), 1342 (asset details), 1343 (depreciation deduction) and 1344 (carried losses and offsets). Forms finder cards link to that official year-specific service; no 2026 forms are represented as published or ready to file. The [business-opening guide](https://www.gov.il/he/pages/income-tax-guide-open-business) was checked for context; direct content retrieval was incomplete, and it is not used as a substitute for the deduction/loss provisions.

## Workflow mapping

`dist/losses.mjs` implements a limited individual domestic business-loss route, not the full return:

- **28(a):** an established current-year domestic business/professional loss whose corresponding profit would be taxable can offset the entered eligible salary, ordinary business income or business capital gain in the same year.
- **28(b):** a verified carried business loss can target ordinary business/professional income or a business capital gain. A usable earlier-year offset may not simply be skipped.
- **Carried loss against salary:** all three conditions must be confirmed separately: no business/professional income in the offset year; the loss-making activity ceased; the loss is not from the specified house, family or transparent company sources. A negative answer prevents this worksheet’s salary route; an unknown answer yields review guidance and no numbers.
- **33:** recognition/unused balance and record-keeping eligibility must be verified. The tool does not adjudicate acceptable books or recognize a loss itself.
- **Separate routes:** foreign (29), capital (92), building (28(h), plus foreign-building interaction with 29, and other investment-income targets receive guidance and legal links without domestic offset arithmetic. The 28(c) election is not implemented.

Arithmetic is only `used=min(verified loss, eligible entered income)`, `income after=income-used`, `remaining loss=loss-used`. These amounts do not calculate tax, a refund, all current-year offsets, a certified future balance, agricultural rules, spouse/entity attribution or foreign baskets. The remaining balance may need further current-year offsets before carry-forward. A synthetic 20,000 loss against 80,000 eligible income produces 20,000 used and 60,000 of that income remaining. It is not presented as an official worked assessment.

The browser worksheet hides and disables irrelevant amount/confirmation fields for separate routes. Hidden invalid numerical values are ignored. Changing an input clears the previous result and download state. Reset updates field visibility after native form defaults are restored. CSV contains the assumptions and inputs along with the result.

## Verification

Eleven numerical/branch tests cover loss-type separation, all three salary conditions independently, unverified records, business capital gains, amount limits, zero inputs, invalid values and conservation. Four explanation tests check attachment to real sections, exact source-page presence, related references, English search and honest workflow labels. A forms test checks the five-card business preparation route. With previous tests, the total is 93. These checks support the stated scope; they do not prove that every legal condition in the ordinance is implemented.
