# Section 102: independent examples and interaction research

Checked 6 November 2026. Bounded research only. No product files, tests, Git, deployment, actual election, financial action or tax filing changed. Exact original/reused file hashes and read scopes are in `equity-examples/sources.json`; actual printed versus independently calculated values are separated in `fixtures-research.json`.

## Governing arithmetic and published Circular 3/2003 example

Full structured section 102 was read. The actual official-hosted current consolidation PDF100/101 was visually checked for its definitions and operative routes. The benefit is realization proceeds/value less acquisition payments adjusted from their actual payment dates to realization, less actual sale expenses. The 102(b)(3) listed/within-90-days-listed route identifies an employment/business component from the relevant thirty-trading-day average, less adjusted acquisition payments, then adjusts that net reference to realization and caps it at actual benefit. The remainder is capital at 25% subject to the actual route/holding conditions.

Tax Authority Circular 3/2003 PDF3–7 applicable passages were read; PDF6's actual A/B table was rendered and visually inspected. The numeric formula remains corroborated by the current statutory text. Its old year-end holding-period wording and historical no-regulations statements must not be adopted as current timing rules. The applicable current 12/24-month clock must be established separately.

Both printed examples have proceeds/value 4,000, option payment 200 at index100, exercise payment 300 at index120, sale expenses200 and realization index150. Adjusted acquisition cost is 300+375=675, so benefit is exactly3,125. Listing/reference index is103. In A, the thirty-day total average is1,500; in B it is3,900.

The exact listed reference is `(average - 200*103/100 - 300*103/120)*150/103`. Importantly, the exercise payment occurs **after** the listing reference, but the official table still includes it by the backward103/120 ratio. The model must not reject an otherwise valid payment merely because it was made after the reference date, as long as it was actually paid before realization and is otherwise eligible. Sale expenses are deducted once in benefit, not again from the average reference.

For A the unindexed net reference is1,036.5, indexed reference1,509.4660194174757; employment component is the same, capital is1,615.5339805825243 and isolated25% capital tax403.8834951456311. The circular prints1,036,1,509 and1,616. Its intermediate drops0.5; do not treat printed whole figures as exact unrounded fixtures. For B the true unindexed net reference is3,436.5 and indexed reference5,004.611650485437; the source prints3,436/5,004. Capping gives employment3,125, capital0, so the printed final split agrees despite intermediate truncation.

## Independent newer official worked example

The Ministry of Justice CPA Council's fall2022 exam/official solution was captured from its official gov.il URL. The web reader returned403, while direct download succeeded. The complete options question PDF8 and complete solution PDF22 were read/rendered/visually checked; other exam questions were not audited.

The scenario is historical: 350 options granted1January2017 at2 each paid on grant, exercise1February2019 at6 each, transfer from trustee1February2020 when shares are110 each. The company was already listed; the relevant thirty-day average is35 per share. Index values are100 on grant,120 on exercise and150 at transfer. No sale expenses are supplied. Transfer—not option conversion—is the stated realization event. Twenty-four months had elapsed. The question independently stipulates a47% marginal rate and expressly disregards surcharge.

Exact totals: proceeds38,500; indexed option cost1,050; indexed exercise cost2,625; benefit34,825. Indexed average is18,375 and the employment component is14,700. The capital component is20,125. Given-rate employment tax is6,909 and isolated capital tax5,031.25, total11,940.25; the official solution displays rounded5,031/11,940. Employer deduction14,700 is also printed but is not an employee tax-output requirement and is conditional under102(d).

These historical inputs are a current-formula component check, not authority for relabelling the original event2026 or using its given47% as a current incremental-bracket fixture.

## Current employment-band increment and annual interactions

The actual April2026 payroll booklet PDF10 annual personal-exertion rate table was read/rendered/visually checked; PDF11 additional-tax threshold/rates were read. A supported before-credit incremental scenario can compute ordinary band tax on `other ordinary earned taxable income + employment component` minus ordinary band tax on that same base alone. This is arithmetic for an independently verified ordinary-earned-income base, not a section102-specific legal instruction assigning an award the highest slice of every mixed-income return. Credits, special rates, personal circumstances, foreign allocation, spreading and National Insurance remain separate.

Independent constructed2026 cross-band fixture: other ordinary earned taxable income220,000 and employment component14,700 gives8,000 at20% plus6,700 at31%=3,677 before credits/surcharge. Under2025 ordinary bands that same14,700 is entirely at31%=4,557. A2026 other base600,000 with employment10,000 gives4,700 before credits/surcharge. These are independent arithmetic fixtures, not printed personal assessments. The fixed25% capital component does not become an all-in tax promise.

Tax Authority Circular10/2025 PDF8 section6.6 was read and visually inspected. It expressly **permits** an eligible section92 capital loss against the section102 capital component. It prohibits using that capital loss against benefit classified as2(1)/2(2) income. Its footnote refers to Position02/2025. Therefore do not say all102income is immune to capital-loss offsets, and do not let a capital-loss input erase employment. Full loss eligibility/order/prior-use/foreign-source classification must still be independently established; the section6.6 passage alone is not a full allocation algorithm.

Tax Authority Instruction5/2025 PDF2 was read/rendered/visually inspected. It explicitly includes section102 income classified as capital gain in capital-source taxable income for the additional2% test, while employment/business and personal-exertion exclusions apply to their actual components. The normal3% test uses the correct total annual taxable income. At the verified annual threshold721,560, one can compare3% excess of total before/after and2% excess of capital-source base before/after; a supplied other-capital amount must not exceed supplied other-total amount. These must be independently correct net annual bases after applicable classification/offsets, with no second use of an already allocated loss. Constructed boundary fixtures are in the JSON. A marginal band increment must not secretly include3% while a separate surcharge ledger adds it again.

## Remaining boundaries

No independent primary example found here settles negative benefit/negative average-reference treatment, a foreign-currency index election, classification of every RSU/ESPP/repricing/exit arrangement, vesting versus plan approval, controller/employer/residence status, mixed-country allocation, an early employment-route grant-tax-plus-interest comparison, current reporting duties or actual withholding. These need the other research/workflow or explicit scope limits. Do not turn an economic loss into an automatically deductible capital loss or an early-release case into25% solely from an award label.

## Read-only implementation review

After research completion, parent requested independent read-only review of `dist/employee-equity.mjs`. Direct calls reproduced both Circular3/2003 examples, the CPA split, the constructed2026increment3,677, both additional-tax deltas and the loss allocation without input mutation. The after-reference exercise payment uses the correct backward reference ratio; sale expenses reduce benefit exactly once. A10,000eligible capital loss on the CPA split leaves employment14,700 unchanged, capital taxable10,125, capital tax2,531.25. With pre-award total/capital both700,000 it produces general additional97.95 and capital additional0.

One substantive baseline-consistency validation gap was reported to parent: with both ordinary salary and annual additional comparisons enabled, totalBefore must contain both disjoint other-earned-income and capital-source bases. Checking each independently is insufficient; otherOrdinary700,000, capitalBefore700,000 and totalBefore700,000 cannot describe one correctly classified baseline. Recommend totalBefore at least their sum, with ordinary/earned scope retained. Parent owns the fix and final regression/browser verification; no product/test files changed by this review.

The completed-period trustee arithmetic is otherwise consistent within its stated external qualification/index/classification scope. This review does not certify current full implementing rules or expand early/nontrustee workflow branches into numeric coverage.
