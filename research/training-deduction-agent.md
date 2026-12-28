# Self-employed training-fund deductions — bounded primary-source research

Checked 6 November 2026. Research only. No product, tests, Git, filing, election, deposit or publication changes. Captured originals, SHA-256 values and actual reading scopes are recorded in `training-deduction/sources.json`.

## Implementation findings

### 17(5A): the deduction is not the withdrawal exemption

Direct section 17(5A) allows actual individual payments to a self-employed training fund up to **4.5% of the relevant qualifying taxable business/professional income**, before the deduction under that paragraph. The current indexed qualifying-income cap is **293,397** in both 2025 and 2026. The actual eligible payment and income base must first be established. Do not treat an employer payment, employee payroll contribution or every bank transfer to a savings product as an own eligible self-employed payment.

Literal arithmetic at the full income cap is **293,397 × 4.5% = 13,202.865**. The official annual guide’s summary (PDF92/printed90) publishes **13,203**, rounded to whole shekels. The guide’s actual mixed-income example also rounds its result. Preserve exact arithmetic and distinguish it from printed whole-shekel presentation; this review did not establish a general final-return rounding rule that converts the mathematical cap into an exact extra allowance of 0.135.

The 2025 official annual deductions table, PDF12, and April 2026 payroll booklet, PDF12, both publish:

- qualifying-income cap for self-employed training: **293,397**;
- employee qualifying salary for employer training: **188,544 annually**;
- favorable-deposit amount relevant to section 9(16A)/(16B): **20,566**.

The current captured statutory §9(16ב) transcription also annotates ₪20,566 for 2025 and 2026. The Ministry of Education’s 2024 exam table shows ₪20,520. The Tax Authority’s updated 2024 booklet explicitly gives ₪20,566 in its 30 April 2025 correction on PDF page 8 and in the resulting table on page 11.

The 20,566 amount concerns the deposit whose qualifying growth can be exempt when withdrawal conditions are met. It is not a 20,566 current-income deduction or a guarantee that a withdrawal is tax-free. Section 9(16B) supplies the six-year/qualifying three-year/retirement/death framework and imports the relevant 9(16A)(b)–(d) account rules. Actual fund eligibility, account history, permitted purpose, deposit attribution, closing/aggregation rules and withdrawal entitlement remain separate. No tax-free withdrawal date or actual entitlement is certified here.

### Employee plus self-employed: coordinate the salary base once

Current official annual guide PDF61 (printed59), sections 51–52, states the mixed-income computation as the lower of:

1. actual relevant taxable business/professional income;
2. **293,397 less the qualifying salary for which an employer paid to a training fund**, with the published maximum salary reference **188,544**.

The deduction is capped at **4.5% of that coordinated base** and actual own eligible self-employed deposits. It is not 4.5% of business income plus 4.5% of salary. The subtraction is from the statutory cap as shown in the official worked example; do not implement the erroneous `min(businessIncome, cap) − salary` formula.

The salary field is the salary on which employer training contributions were made, **not the employer’s contribution amount**, not insured pension income and not necessarily all gross salary. The guide says to report actual payments in annual-return section51, and the salary for which employer training was paid in section52, from **Form106 codes218/219**. If the employer paid no training-fund contribution, enter zero there. Multiple employer/certificate amounts require reconciliation and the actual statutory qualifying-salary treatment. This research does not certify that raw cash salary can always be automatically capped at an annual amount in every part-year/excess-contribution case.

The legal coordination is **regulation 2(5), Income Tax (Deduction of Certain Expenses) Regulations, 1972**, under the section31 framework. Its current transcription states the actual-payment/4.5% coordinated-cap rule. The Tax Authority’s 2018 professional-division report, PDF99/printed98, confirms the statutory and matching regulatory change removing the old prerequisite extra2.5% deposit. The unchanged Gazette amendment at KT8067, page2762, published2September2018, was captured from an identified third-party mirror and visually checked: it deletes that prerequisite phrase from2(5) and commences1January2017. It is labelled a mirror of the original legal document, not an official-hosted capture or proof of every intervening amendment.

### Actual official worked example

The **2025 Tax Authority annual guide PDF61**, visually inspected, publishes:

- business income **140,000**;
- salary **200,000**, on which the employer paid to a training fund;
- own self-employed training-fund payment **7,000**;
- coordinated cap **293,397 − 188,544 = 104,853**;
- lower of140,000 and104,853: **104,853**;
- printed deduction **4,718**, the lower of actual7,000 and4.5% of104,853.

The exact percentage result is **4,718.385**, whose whole-shekel rounding is the printed4,718. This is a genuine published deduction example, **not a published final income-tax assessment, NI balance or refund**. Independent fixtures retain both literal and printed amounts.

## Ordering and prevention of duplicate deductions

The official guide PDF29 (printed27) explicitly instructs a self-employed person **not to include** the own training-fund and own disability-insurance amounts as ordinary expenses in the P&L annex. It directs them to separate fields: **136/137 for training**, **112/113 for disability insurance**; business income fields150/170 are before the personal deductions in Part12B. Thus an integration must not subtract the same amount in both the business-expense ledger and the annual personal-deduction stage.

Direct section47 defines its qualifying-income categories **before deductions under47 and47A**; it does not similarly add back every ordinary deduction. Direct17(5A) defines its own base as taxable business income before that paragraph’s own deduction. **This bounded investigation did not establish a complete authoritative calculation order for all interactions of17(5A),47,47A, disability insurance, losses, mixed sources and the new NI-refund income.** Neither the form’s visual field order nor a statement that training is an ordinary deduction proves that every requested automatic base is simply raw profit before all personal deductions.

Recommended contract: require the actual statutory **training qualifying-income base** to be independently established, apply the verified mixed-salary coordination, and preserve the resulting amount exactly once in the taxable-income ledger. Reconcile separately supplied pension and NI bases. Any assertion that the module automatically derives the entire base/ordering from raw business profit needs stronger primary evidence than the sources reviewed here. My earlier preliminary parent message suggesting a general before-NI order was an inference and is **not** a verified conclusion.

## Micro-business route: important express exception

Direct **87D(a)** disapplies sections17–27 for the micro30% route **except17(5A)**; it separately disapplies47A for NI payments. Therefore the self-employed training deduction is an expressly retained exception, not universally incompatible with the micro30% deduction. Actual route eligibility, statutory base, other restrictions and deduction allocation must still be established. Do not add ordinary actual expenses or an ordinary47A NI deduction merely because17(5A) survives. A constructed training-base example after a selected micro calculation is not itself a complete official mixed-regime assessment.

## Historical 53A reserve-deposit attribution

Captured and read the final official **Amendment273**, Gazette SH3262,25July2024, PDF2/page1124, alongside current53A and the official **5August2024 instruction** and **Form159ג revised8.2024**. These are explicitly about actual2024 own deposits attributed for tax-benefit purposes to2023, for the specified self-employed reservist/spouse conditions and service7October–31December2023.

The final amendment’s **section2** starts1August2024, applies to2024 amounts and requires the request from commencement through the end of2024. The instruction and Form159ג state no later than31December2024. No primary evidence found in this bounded search establishes a generic2025/2026 rolling extension. Parliamentary discussion of possibly extending a law later is not an enacted current extension.

Important operational distinctions:

- the actual fund/institution receives the classification request and issues its classification certificate;
- the same classified2023 amount cannot also receive2024 relief;
- the instruction says that once the institution performs the classification, the member cannot retract it;
- it confers tax-benefit attribution, not retroactive investment returns or insurance cover;
- **159ג and the classification certificate** accompany the2023 return/correction and the2024 return;
- for a first2024 training account with the specified classification, the first-payment date for relevant seniority is1January2024, not a fictitious2023 investment start;
- the special spouse definition is by the referenced land-tax law; the form says it includes a known partner. It must not silently be replaced by the ordinary shared-household spouse definition used elsewhere in the Ordinance.

The web search reader mis-rendered some section numbers in the2024 instruction and159ג. Reading the captured original PDFs confirms the actual53A/9(16B)/17(5A)/45A/47 references; those OCR errors are not legal conflicts. Use the actual originals.

## Read scope and limitations

Personally read direct structured17(5A),9(16B) and imported account cross-reference,47 definitions,47A,53A and87D(a). Visually inspected the official-hosted law PDF23 and34, final Amendment273 PDF2, official guide PDF61, annual-deductions2025 PDF12, payroll2026 PDF12, professional-division2018 PDF99 and the2018 Gazette amendment mirror. Read all three pages of the official2024 instruction and all of actual159ג via extracted text, with first-page instruction visual comparison. Full supporting regulations, current administrative positions/judgments, account-merger conditions, full year-by-year amendment chain and actual personal entitlement remain pending.

`training-deduction/fixtures.json` contains independently calculated source-component fixtures. Only the mixed140,000/200,000/7,000 case is marked a published official worked example. Other amounts are constructed arithmetic, not claimed published assessments.
