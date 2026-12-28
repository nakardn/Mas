# Business and personal deductions — 6 November 2026

## 2024 extension — 14 November 2026

- The [2024 Form 1320](https://www.gov.il/BlobFolder/service/reporting-and-payment-2024-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2024_itc1320-2024.pdf) confirms the worksheet’s expense rows, inventory calculation, exclusions for personal training-fund contributions, and add-back and depreciation lines. The workpaper still requires the actual tax treatment of each cost.
- The [2024 annual guide](https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2024.pdf#page=58) prints a ₪4,718 deduction for the worked training-fund case. The worksheet retains ₪4,718.385 before filing rounding. The [2024 payroll booklet](https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2024.pdf) lists the ₪20,566 growth-exemption deposit reference separately. A Ministry of Education exam table lists a different figure. The worksheet labels the Tax Authority reference and determines no withdrawal exemption.
- [Tax Authority Instruction 7/2025](https://www.gov.il/BlobFolder/policy/inst-07-2025/he/IncomeTax_inst-07-2025.pdf#page=40) covers tax year 2024. Sections 9.1.1 and 9.1.3 direct ordinary self-employed filers to use eligible gross payments and disregard prior-year assessment-difference refunds. Amendment 266 applies section 47A(b1) from tax year 2025. For 2024 the worksheet requires separate payment and refund lines, so it can distinguish payments from a net certificate figure, and flags a refund under the employer exception for separate review. The instruction is retained at `research/credits/annual-routing-2024.pdf` (SHA-256 `8495a5f54cb608bb94db884ef3ea707ec58db0ca648164769f734b69460ea020`).

This increment adds `#year-end/deductions`, connects supported components to the annual ledger, and refreshes ten existing Ordinance guides. It remains a bounded income-tax model, not a complete business return, NI/health liability calculation, legal expense determination or comprehensive Ordinance review.

## Primary evidence and reading scopes

- `ordinary-expenses-agent.md`, `ordinary-expenses/sources.json` and `ordinary-expenses/fixtures.json`: direct 17/18/30/31/32/32A/33, the actual two-page tax-year 2025 Form 1320 (revision 12.2025), annual-guide expense/reconciliation discussion, official Circular 03/2026 and dedicated VAT Instruction 01/2025. The filename’s `annual-report-2026` segment does not change the form’s printed tax year.
- `training-deduction-agent.md`, `training-deduction/sources.json` and `training-deduction/fixtures.json`: the official mixed-income training example, 2025/2026 tables, regulation 2(5) evidence and provenance, final Amendment 273, the August 2024 instruction and historical Form 159ג. A captured Gazette mirror is explicitly identified rather than represented as an official-hosted capture.
- `ni-deduction-agent.md`, `ni-deduction/sources.json` and `ni-deduction/fixtures.json`: direct 47A, final Amendment 266 sections 40–41 and 2025 commencement, actual 2025 Form 1301 (revision 1.2026), NI Act refund/receipt provisions and the public certificate options. No private certificate was accessed or ordered.

All original bytes and actual read scopes are retained. Every referenced original/proof with a recorded hash is checked by the test suite. These records do not claim every regulation, judgment or intervening amendment was reviewed.

## Ordinary business workpaper

The workpaper uses one actual business and externally established tax/VAT/reporting bases. Cost of sales is opening inventory plus purchases less closing inventory. Fifteen categories correspond to the captured annex; a category does not itself approve an expense.

Recorded-cost/add-back and already-net allowed expense are alternative representations. An already-net row cannot also add back the same disallowance. Positive unresolved expense treatment blocks the tax-basis total. Private/capital/tax reference payments and customer withholding are not subtracted as business expenses. Ordinary and additional depreciation require actual allowance evidence; vehicle depreciation is not repeated in nonvehicle depreciation.

The result is before personal pension/training/NI/disability deductions and separately permitted loss offsets. A negative component routes to loss review; it does not recognize a loss or generate an automatic salary refund. The visual expense/income split is a tax-basis reconciliation, not a cash-flow statement or automatically filled Form 1320.

Current evidence routes preserve distinct commencement rules: the 32(18) expense-payment restriction from August 2025, strengthened 32A and cash-law sanction provisions for relevant 2026 payments, actual recipient/reporting exceptions, and the May 31 / June 1 invoice-threshold source difference. They determine no VAT obligation, cash-law violation, sanction, acceptable books or general home-office percentage.

## Training-fund component

For 2025/2026, the selected formula uses actual own eligible payments and an independently established business-income base, coordinated with the actual statutory salary-funded training base. The model does not derive that base or every period/excess treatment from raw salary or turnover.

The official example is business income 140,000, salary funding employer training 200,000 and own deposits 7,000: coordinated base 293,397 − 188,544 = 104,853; exact 4.5% is 4,718.385, printed as 4,718. The full formula maximum is 13,202.865; the official table prints 13,203. The tool preserves the distinction and does not certify the final filing-rounding rule.

A specified selected deduction can be traced within the actual payment/formula maximum, including the printed example’s 4,718. A specified amount above the raw formula is not silently accepted from a rounding assumption. The separate 20,566 growth-deposit reference is not a current income deduction, deposit recommendation or tax-free withdrawal determination.

Section 87D expressly retains the training exception alongside the verified micro 30% route. It does not permit adding ordinary actual expenses or an ordinary 47A NI deduction. Historical 53A concerns the actual 2024-to-2023 classification and the enacted August–December 2024 request window, with both affected returns and the institutional certificate; it is not a rolling current extension.

## NI component and annual coordination

The NI model uses either clean eligible principal paid and prior-year principal refunded separately, or an independently reconciled signed net-principal figure. It does not net an already-net certificate again. Health, ordinary wage NI and the specified late/refund additions remain outside eligible principal; reference fields are not subtracted a second time.

From tax year 2025, 52% of positive net eligible principal is a deduction within the actual cap; 52% of excess prior-year refund principal is a current business/professional income component. Receipt can include statutory offset or money made available. Earlier returns are not automatically amended for that receipt. Tax-year 2024 instructions published in 2025 are not transplanted into the new rule.

The ordinary guide’s nonwage cap and actual mixed pension/nonwage allocation must be independently established. The employer-not-liable exception requires actual legal liability conditions, not an employer merely failing to pay. Historical medical/parallel-tax wording creates no ordinary current private-health deduction. In the micro route, any known prior-year refund remains a review boundary: the reviewed sources do not establish its complete income treatment, so no automatic zero or charge is certified.

Annual integration represents ordinary profit and micro components as distinct business-income records, with no insured/payroll-pension values. Source year, profit and business withholding are reconciled exactly. A micro source with direct taxable NI benefits must match a separate included other-earned record. Ordinary and micro expense classifications are not stacked.

Selected training and NI amounts enter once before annual bands, donation ceilings and the care base. Pension qualifying income restores 47/47A but reflects selected training relief; a privileged credit base must reflect actual post-deduction uninsured income. NI deemed income is not automatically assigned to every special pension-business credit base: its actual contribution-base treatment remains independently established. A loaded NI income addition requires explicit confirmation that it is not already in payer income.

These are consistency checks on verified inputs, not a universal mixed-income ordering or family optimizer. An actual base that does not fit the limited scope requires evidence review, not altering records to satisfy the calculator. Source edits invalidate linked results. Explicit source removal preserves copied income with a review message. Reopening an unchanged micro route preserves its valid source instead of unnecessarily clearing it.

## Verification

All **597 automated tests** pass, including **34 new checks** for independent profit/add-back formulas, inventory and capital boundaries, unresolved/negative results, official training arithmetic and precision, salary coordination, the retained micro exception, NI principal/net/refund alternatives, exclusions/caps, employer exception, source matching, pension/NI coordination, separate benefit records, immutability, evidence routes, original hashes and honest coverage metadata.

Actual browser checks confirmed these explicitly constructed extensions:

- Book reconciliation 300,000 income, 55,000 cost of sales, 160,000 total recorded costs and 27,500 included vehicle disallowance gives **167,500** before personal deductions. The net-expense alternative gives the same result and rejects a duplicate add-back. An unresolved positive allowance withholds the component.
- That 2025 component with 2.25 independently assumed points and no selected pension/other relief gives **16,358** modeled tax. Eligible NI 10,000 less refund 2,000 gives a 4,160 deduction and **15,526** modeled tax. Refund 20,000 against payment 10,000 instead adds 5,200 of income once and gives **17,398** under those same assumptions.
- The official training component renders exact/printed distinctions. A selected **4,718** deduction in a constructed 340,000 combined-income case gives 335,282 taxable income and **68,117.50** modeled 2025 tax with the selected basic points and no other relief.
- A verified 2026 micro component of 70,000 plus selected training deduction 3,150 gives **66,850** taxable income and **151** modeled income tax under the constructed basic-point/no-other-relief assumptions. A micro NI refund is blocked for review; source edits invalidate the linked result.
- A constructed ordinary pension/NI trace uses 100,000 business income, 11,000 selected pension deduction, independently established 89,000 NI cap, 5,200 NI deduction and 1,750 selected pension credit, yielding **96** modeled tax. This excludes any further unselected credit and is not a published final assessment or an optimized entitlement.
- Actual annual, business and training CSV downloads were opened and checked, including exact training arithmetic. The form finder shows eight relevant cards. Desktop, 390px and 320px layouts were inspected; narrow legends preserve full monetary values. No duplicate DOM IDs or browser errors were found. The salary baseline remains **₪13,404**.

The unchanged inventory has **581** captured entries with scoped explanations: **60 limited numerical**, **326 workflow** and **195 reading-only** classifications, **30 reading paths** and **102 form/service cards**. All comprehensive legal, regulations and effective-date flags remain pending. No filing, deposit, payment, notice, election or sharing change is made. The full goal remains active.
