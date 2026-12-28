# Annual salary relief integration: bounded primary-source research

Checked 6 November 2026. Research only. No product, test, Git, publishing, claim or filing changes. Sources and bounded read scopes: `annual-relief/sources.json`.

## Recommended integration contract

1. Aggregate actual taxable employment income and actual tax withheld across all payers once for the tax year. Keep insured employment income, own payroll pension payments and independently paid pension contributions as separate fields. Employer contributions establish some pension status conditions; they are not own payments eligible for the employee credit.
2. Establish the applicable section 47 route and actual deduction using the existing bounded pension module. Subtract that deduction before the ordinary annual tax bands. Section 1 defines taxable income after permitted deductions, offsets and exemptions. Section 47(c) expressly removes the deducted payment from the section 45A credit pool. Preserve the contribution ledger, rather than adding the standard payroll credit and the complete pension-module credit for the same payments.
3. For the existing *standard insured-payroll component*, pool actual own payroll payments across all employers, then apply one annual component base `min(ownPayrollPaid, 0.07*insuredEmploymentIncome, 8,148)` and 35% credit. This is not a full section 45A entitlement determination: ordinary membership can involve qualifying employment income beyond insured salary, the 2,268 payment-base floor exists, and privileged/uninsured/life/survivor pools have their own rules. If the complete pension module is selected, use its single result instead of independently adding this component.
4. Value independently established monthly credit-point entitlements once per calendar month. Do not repeat the same point-month for each simultaneous payer. The point entitlement and statutory part-year rule must be established separately; this research does not certify a generic monthly-proration rule for every point.
5. Section 46's 30% ceiling applies to **donation principal**, using the resulting taxable-income base after section 47, not salary before deduction. The 2025 official annual guide PDF72–73 explicitly illustrates taxable income 100,000, donation 36,000, qualifying principal 30,000, credit 10,500 and excess principal 6,000 eligible for the next three years subject to the annual limits. Maintain the existing exact-207 boundary review. A credit left unused only because the tax reaches zero is not thereby the statutory excess-donation principal.
6. Section 44's 12.5% expense floor also uses the legally relevant claimant taxable-income base. Section 45(c) excludes section 45 child points where section 44 relief was received for the same child. Resolve the same-child selection, shared section 44 floor and actual spouse/requester assessment before assigning capacity; do not silently add both routes.
7. Apply actual withholding only once to final annual liability. Payroll relief already granted changes actual withholding; it is not a further annual credit. Do not subtract a payroll donation credit and then the full annual donation credit separately.

## Credit ordering and the additional-tax boundary

The reviewed direct text of 44, 45, 45A and 46 does not supply a comprehensive ordering rule among every personal credit. For a salary-only ledger in which all selected credits reduce the same ordinary-income tax and no separate limitation applies, the final tax floor depends on the sum of the eligible credits. A displayed running order must be identified as a presentation/allocation convention; it must not be presented as a legislated priority that determines who owns the unused capacity. Keep nominal credit, total used credit and unused amount; a unique per-relief used allocation requires an explicit chosen convention.

Section 121B(a) imposes 3% above annual taxable income 721,560 in 2025/26, and its definition refers to section 1. Accordingly a supported section 47 deduction reduces the taxable-income base used for that salary-only additional-tax calculation. Section 121B(a1)'s further 2% excludes section 2(2) employment income; it is not a second salary surcharge.

**Unresolved:** This bounded investigation did not establish from an operative Tax Authority instruction a blanket rule that sections 44/45/45A/46 and every credit-point type can exhaust the 121B additional-tax layer after ordinary tax is exhausted. Existing `incomeTax` engine behavior subtracting credits from bands plus surcharge is an implementation, not independent legal evidence. Official Ministry of Justice exam search results show deductions of resident points after an amount described as including additional tax, but that does not establish the low-capacity edge where ordinary tax is exhausted. Do not cite those snippets as a complete answer. A bounded integrated ledger may calculate selected credits against verified ordinary tax capacity and separately disclose the additional-tax amount; alternatively obtain the actual applicable assessment rule before certifying that edge. This is a scope boundary, not a claim that the law necessarily prohibits credits against the layer.

## Clean, independently calculated fixtures

These are derived arithmetic fixtures under explicitly selected conditions, not published assessments. All income is ordinary taxable salary, no exemptions/offsets or other income, independently established point entitlement, no spouse transfer, no life/survivor premiums, no business extra credit, and no 121B layer.

### One annual pension cap across two payers

Payer A own payroll pension 6,000; payer B own payroll pension 6,000; combined actual insured employment income 200,000. For the selected standard insured-payroll component: annual payment 12,000; 7% income limit 14,000; one cap 8,148; eligible base 8,148; nominal credit **2,851.80**. Applying a separate 8,148 cap to both employers would be wrong. This fixture does not certify the full 45A treatment of every payment beyond this selected component.

### Section 47 feeds both annual bands and donation base

Salary 200,000, insured salary 160,000, independent own pension payment 3,000; ordinary under-50 deduction route, actual non-privileged status independently established; no payroll pension payments. Deduction wage base `min(40,000,116,400,200,000−160,000)=40,000`; section47 deduction **2,000**, remaining independently paid amount **1,000**. Qualifying pension credit base 1,000; nominal 45A credit **350**. Annual point entitlement 2.25 throughout: **6,534**. Taxable income after deduction **198,000**. Actual qualifying domestic section46 gifts **60,000**: 30% base **59,400**, eligible credit **20,790**, excess principal **600** (possible later-year use subject to conditions, not automatically certified).

2025 ordinary tax before credits: `84,120*10% + 36,600*14% + 73,080*20% + 4,200*31% = 29,454`. After points 22,920; after pension 22,570; after donation **1,780**.

2026 ordinary tax before credits: `84,120*10% + 36,600*14% + 77,280*20% = 28,992`. After points 22,458; after pension 22,108; after donation **1,318**.

The donor ceiling must not remain 60,000, which would incorrectly grant an extra 210 credit. The credited pension payment must not include the 2,000 already deducted.

### Capacity floor, with no invented legal priority

Verified ordinary annual tax after independently established points = 1,000; eligible pension nominal credit = 350; eligible donation principal = 3,000 with nominal credit = 1,050. Aggregate remaining ordinary tax is **0**, total used selected credit **1,000**, total unused nominal credit **400**. Displaying pension first would assign 350 to pension and 650 to donations, but this research does not certify that as a legally mandatory allocation. Do not carry the 400 nominal unused amount merely because the tax floor was reached.

## Access and verification limits

Personally read structured sections 44,45,45A,46,47,121B and the section1 taxable-income definition. Personally inspected rendered official guide PDF71 and72, and extracted/read the donation discussion on PDF73. The authoritative guide explicitly warns on PDF72 that taxpayers who coordinated multiple jobs/pension and salary may need an annual return to exhaust pension credit; coordination itself does not establish complete annual entitlement. Reused prior pension and donation reports only as navigation and cross-checks; the manifest distinguishes this from personal primary-source reading.

Official Instruction12/2025 (2026 digital payroll donations) was discovered at `https://www.gov.il/BlobFolder/policy/inst-12-2025/he/IncomeTax_inst-12-2025.pdf`; shell download failed DNS and web fetch returned403. No retained original or invented hash; no operative finding depends on it. Current source PDFs are retained shared repository originals. This is not a whole-guide, whole-Ordinance or amendment-chain certification.
