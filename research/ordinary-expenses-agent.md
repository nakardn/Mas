# Ordinary business expenses and profit preparation

Checked 6 November 2026. Research only; no product, tests, Git, deployment, filing or elections changed. Captured originals, SHA-256 values and actual read scopes: `ordinary-expenses/sources.json`. Independent component fixtures: `ordinary-expenses/fixtures.json`.

## Recommended ledger contract

Treat gross business income, bookkeeping costs, legally allowed deductions, personal deductions, withholding and tax payments as different quantities. A receipt or a bank debit does not establish an allowed expense. A customer payment net of withholding is not the full business revenue. A withholding payment is not itself a business expense.

For an ordinary individual business, accept amounts already reconciled to the applicable tax year, cash/accrual basis, source classification and VAT treatment. Require the actual books, expense substantiation, regulated allowance, current/capital treatment and compliance status to be established independently. Do not auto-allow a user-selected category at 100%, invent a general home-office percentage, or assume every purchase is a deductible expense.

One coherent presentation is **income minus selected allowed expenses**. Another is **book profit plus disallowed amounts already included, minus separately established additional depreciation**. They are alternative reconciliations of the same amounts; do not combine a net-allowed deduction and its add-back again. An evidence trail can keep a private/capital/excluded item visible without subtracting it from income.

Useful row states are current expense with established allowance; regulated/mixed expense with a separately established allowance; capital asset awaiting its own depreciation treatment; excluded private/nonbusiness payment; and unresolved evidence/timing/compliance. An unresolved item should remain a review item rather than becoming a zero-cost or fully deductible assumption. A positive profit can feed an appropriate annual-income route once; a negative component needs the separate loss recognition/offset route, not an automatic refund.

## Actual 2025 Form 1320

Captured both original pages from the official annual-return service attachment. The front actually says **2025**, with a printed revision **12.2025**. Both pages were extracted and visually inspected. Do not mislabel its filename's `annual-report-2026` segment as tax year 2026.

- It is Annex A to 1301/1327, for business/professional taxable income, not capital disposal gains/losses. A separate annex is required for each business of either spouse; agricultural income requires branch detail.
- All amounts exclude VAT **except an exempt VAT dealer**. Use a verified tax-basis amount instead of automatically converting all cash payments. Full handling of other nonrecoverable VAT was not established by this review. VAT status and income-tax micro status are different.
- It explicitly asks for cash or accrual reporting and adjustments if the books use another basis. The back asks about acceptable books, double-entry obligations, inventory, partnerships, vehicles and landlord/property information. MAS need not collect the real names, IDs, addresses or invoice numbers; those belong in the actual evidence/offical return.
- Row 1: total business income, including the stated indirect-damage compensation. Classification of any receipt remains external.
- Row 2: cost of sales is **opening inventory + purchases − closing inventory**. Opening inventory follows prior closing inventory. Do not subtract all purchases and then also subtract cost of sales.
- Rows 3–17 cover wages/related costs, subcontracting/services, finance, vehicle, current maintenance, office, accounting/report, rent/leasing, regulated costs, municipal charges, business insurance, bad debts, other expenses and depreciation. These headings do not independently establish deduction eligibility.
- Row 7 includes the full vehicle-cost record, including vehicle depreciation, with its regulated allowed portion. Vehicle depreciation must not also enter nonvehicle depreciation row 17.
- Row 15 bad debts is explicitly for accrual reporters. A cash reporter generally has not already recognized an unpaid receipt; do not deduct it again merely because it is unpaid.
- Footnote 5 explicitly excludes **own self-employed training-fund payments and loss-of-working-capacity insurance payments** from other-expense row 16. They go to the personal-deduction section of the actual annual return. Actual 1301 PDF page 3 corroborates separate training/disability/NI fields. This agent read that shared captured page, not the entire 1301.
- Row 18 aggregates the expense entries; row 19 = row 1 − row 18. Row 20 adds back disallowed expenses **already included above**. Row 21 deducts separately established additional depreciation with Form 1343. Row 22 = row 19 + row 20 − row 21. Row 23 concerns the actual partnership share; do not treat a share input as a universal sole-trader adjustment. Allowed loss offsets require Form 1344 and their own conditions before transfer to the return.

The official guide PDF 82 expressly warns not to adjust an expense twice where it was already adjusted in its vehicle/travel category. The labels and arithmetic do not mean that a simple worksheet has completed the official return.

## Statutory conditions and ordinary categories

Read complete structured sections 17, 18, 30, 31, 32A and 33, and selected section 32 opening and paragraphs 14–18. Visually checked official-hosted law pages 34, 41 and 42. This was not a complete subsection/amendment/regulations audit.

- **17:** the general test is expenditure wholly in producing the year's income and for that purpose, subject to section 31 restrictions. Rent for income-producing premises, actual current repairs, qualifying business financing, certain bad debts and reporting costs have their specific conditions. A headline category does not decide a mixed, private, capital or reimbursed item.
- **18:** specified employee benefits have payment-year conditions and a narrow final-month fund timing rule. Closely held company/controller payments, preferred/exempt income, construction units and nonresident payments have additional timing/allocation conditions. Ordinary ledger inputs should exclude unresolved versions of those cases instead of assuming the cash date always supplies the correct year.
- **30:** an expense cannot exceed income-production needs. The Director's determination and appeal route are not resolved by an invoice amount.
- **31:** regulations can change the method, amount, rate, conditions and proof. Vehicle, telephone, travel, accommodation, gifts, refreshments, leasing and other regulated items need their own applicable year and category review. Do not implement every regulation from one summary table.
- **32:** private/household, ordinary commuting, care, capital/improvement, recoverable/reimbursable and other excluded items must be separated. Professional updating to preserve existing skills is distinguished from acquiring an academic education/profession under 32(15); a course title alone proves neither. Section 32(14)'s qualified disability-insurance exception is a separate personal-deduction inquiry. Income tax itself is not an ordinary deductible business cost.
- **33:** missing/unacceptable books can change expense estimation and restrict depreciation, interest, bad debts, losses and other relief. The SO's actual finding/required books matter. A user ticking “I kept records” is not a legal adjudication of acceptability.

The guide's ordinary category explanations distinguish repairs from capital improvements, require financing to relate to income production, and say interest income is displayed as income rather than netted invisibly against interest expense. Tax-preparation costs follow the actual reporting basis; a court/records-committee finding of an unjustified vexatious appeal can disallow the legal costs, and awarded costs reduce the claimed expense.

## Current compliance amendments — dates matter

Captured and read official **Income Tax Circular 03/2026**, dated **9 February 2026**, original seven-page PDF. Its operative expense discussion is PDF pages 2–4. The captured law text agrees with the amended operative provisions, but the complete gazette/commencement chain was not independently reconstructed.

### 32(18): invoice allocation

The income-tax deduction restriction parallels disallowed input VAT under VAT Law 38(a1) for a transaction requiring an allocation number. Circular 03/2026 PDF 3 says it applies to **expenses paid from 1 August 2025 onward**. This is not a rule that begins only in January 2026.

The dedicated official **VAT Instruction 01/2025**, dated **7 December 2025**, PDF 1, gives the clean thresholds before VAT: strictly above ₪20,000 in 2025; strictly above ₪10,000 from 1 January 2026; strictly above ₪5,000 from 1 June 2026. Equality is not “above.” It also requires the actual relevant invoice/VAT/buyer/request conditions; invoices only for exempt or zero-rated transactions are treated separately. An advance “allocation approval” for a proforma is not the final invoice allocation number and cannot itself support input-VAT deduction.

**Source difference:** Circular 03/2026 PDF 7 says the second 2026 reduction is from **31 May 2026**. The dedicated VAT instruction PDF 1 and current official allocation service/24 May 2026 notice say **1 June 2026**. Rechecked against Gazette 3384 §§17–18 on 26 November 2026. The enacted wording ends the ₪10,000 period on 31 May and governs invoices issued from 1 January 2026. The worksheet uses 1 June 2026 for the lower threshold and retains the circular’s date as a source discrepancy. Invoice date, expense payment date, VAT disallowance, actual allocation and exceptions are distinct facts; this research supports a compliance checklist, not a full VAT eligibility engine.

### 32(16A): cash-law sanction

The circular says this income-tax disallowance applies to relevant **payments/expenses paid from 1 January 2026**. It requires the actual cash-law violation determination **and an imposed administrative financial sanction under section 9**. It is not triggered merely by an allegation or by every payment someone describes as cash. A successful court appeal against the sanction has the stated excess-tax refund/indexation/interest consequences. MAS should not determine a violation, impose a sanction or compute an actual refund from this explanation.

### 32A: withholding, remittance and reporting

The stronger amended income-tax rule applies to **payments/expenses paid from 1 January 2026** according to Circular 03/2026 PDF 4. Do not mechanically apply the current strengthened text to every 2025 expense without the year review.

Where withholding is required, the amended ordinary route requires actual deduction/remittance and the required recipient-identifying report under 166/171. Exceptions require proof satisfactory to the assessing officer: the recipient included the receipt and paid the tax; withholding/remittance was performed under the office's actual approval; or no withholding obligation applies. The circular separately describes a contemporaneous exemption.

The circular says the **entire** mainly private home-rental expense is not denied under 32A alone merely because a portion was allocated to business use without withholding; dominance is assessed by activity areas. It immediately preserves the substantive expense/deduction and individual audit inquiries. This is **not** a new universal home-office deduction or a safe percentage. Do not automate a home's business share from that paragraph.

## Micro 30% interaction

Personally read 87D–87E. The ordinary actual-expense ledger and the 30% route are not stacked. Section 87D(a) displaces sections 17–27 **except 17(5A) self-employed training**, and displaces 47A NI deduction. The training exception must not be blocked solely because the micro route is selected. Section 87D(b) has a separate deemed-depreciation consequence on a later capital disposal; that does not create another annual expense deduction.

The official small-business FAQ corroborates 30% instead of actual expenses. VAT exemption does not itself establish micro eligibility; income-source, workers, books, employer/related-party receipts and other 87E conditions remain separate.

## Independent examples and limits

The actual 2025 guide PDF 78 / printed 76 publishes this vehicle component: ordinary M1 passenger car, price group 2, first registered before 2010, business use through the year; total vehicle cost ₪50,000 and annual use value ₪40,920. Compare ₪9,080 with 45% × ₪50,000 = ₪22,500; allowed amount is **₪22,500**. It is a specific published 2025 component example, not a universal 2026 vehicle rule or a full tax assessment.

The expressly constructed profit fixture uses income 300,000; opening stock 10,000 + purchases 60,000 − closing stock 15,000 = 55,000 cost of sales; other costs 45,000; full vehicle book cost 50,000, allowed 22,500; separately established nonvehicle depreciation 10,000. Book expenses 160,000, book profit 140,000, vehicle add-back 27,500 → **167,500** tax-basis business component. Equivalently, deduct net allowed expenses 132,500 once. Adding the same 27,500 again after using net expenses would wrongly give 195,000.

No clean official example covering a complete current ordinary sole-trader profit, every personal deduction, mixed salary, all pension allocation, withholding and final refund was found in this bounded review. The guide contains historical/stale-looking amounts in its initial-deduction discussion (PDF 82: a 2021 footnote and a 2024 software amount inside the 2025 guide); these must not be promoted to a blanket current rate table. The full category regulations, VAT treatment of every nonrecoverable amount, asset rates, construction/controller/nonresident branches, every amendment, judicial expense classification and actual books/evidence decisions remain unfinished.
