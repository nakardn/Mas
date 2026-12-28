# National Insurance deduction and refunds — bounded primary-source review

Checked 6 November 2026. Research only. No product, test, Git, deployment, claim, payment or filing changes. Source originals, byte counts, SHA-256 values and actual read scopes are recorded in `ni-deduction/sources.json`; independent conditional arithmetic is in `ni-deduction/fixtures.json`.

## Operative ordinary rule

Direct section **47A(a)** permits a deduction of **52% of eligible amounts actually paid during the tax year** for income other than employment income, excluding the stated late-payment addition, and capped at taxable income before the deduction. The official 2025 Tax Authority guide, **PDF 65 / printed page 63, section 54**, expressly limits the ordinary deduction to taxable **nonwage** income before this deduction. It excludes:

- health-insurance contributions;
- ordinary employee contributions on salary/wages;
- penalties and indexation arising from late payment.

Do not call all indexation in every possible assessment a late-payment addition: use the actual certificate/charge classification. Payments made this year for earlier income years belong to the actual payment-year evidence; an estimate of the final liability is not a substitute for payments actually made. The guide requires the **annual certificate**, not monthly receipts alone. The entire eligible payment is reported in the payment field; the tax system derives the 52% deduction. The deduction is not a 52% tax refund. An amount unusable because of the income ceiling is not recorded as a loss or automatically carried forward.

The ordinary guide's nonwage cap is narrower than a casual reading of the statute's general taxable-income phrase. A supported ordinary calculator should require the relevant nonwage base rather than use all salary to absorb the deduction. Separate special section 47A(b) circumstances need their own verification.

## Actual 2025 commencement: prior-year refunds

Captured the **final official Gazette**, not merely the bill:

- `https://fs.knesset.gov.il/25/law/25_lsr_2572039.pdf`
- Gazette **3045**, dated **31 May 2023**, 32 PDF pages.
- Amendment **266**, section **40**, on PDF 31 / printed 177 inserts 47A(b1).
- Commencement section **41**, PDF 32 / printed 178, applies it to determining taxable income **from tax year 2025 onward**.
- Original: **414,996 bytes**, SHA-256 `6d90d3c4393a55874bca61b2cf7d3a57cba60ec900df57560563d1d2cc7474af`.

For 2025/2026 ordinary cases, eligible prior-year contribution refund **principal received in the selected year** reduces this year's eligible payments. If refunds exceed payments, **52% of the excess is deemed business/professional earnings or profit in the receipt year**, rather than a negative deduction or a business loss. The rule excludes the statutory addition paid under National Insurance Act section 362. It does not limit itself to original payments made after 2025 or require the calculator to reconstruct the actual earlier-year tax saving; unresolved exceptional cases still need actual legal review.

The official 2025 guide PDF 65 explicitly says to reduce current-year payments for these refunds, not amend prior-year returns merely because this refund was received. It directs the 52% excess to fields **250/270**. This should not be generalized into a prohibition on correcting unrelated errors or revised legal classifications in an earlier return.

### Source-year trap

Tax Authority instruction **7/2025**, retained at `research/credits/annual-routing-2024.pdf`, is published 26 March 2025 but concerns **tax-year 2024** returns. Its PDF 40, section 9.1.1, describes ignoring prior-year refunds following the earlier Supreme Court judgment. That instruction must **not** override the new 2025/2026 rule because its publication year is 2025. I personally read its cover and relevant paragraph for this comparison. No 2024 numerical route is certified by the new fixture set.

## National Insurance Act: what was refunded and when

Captured the official National Insurance Act **chapter XV**, `https://www.btl.gov.il/Laws1/00_0001_000015.pdf`, 34 PDF pages. Relevant sections were read and visually checked:

- **362(a)–(c), PDF 24:** principal and statutory additions are separate; receipt can include a cheque sent, bank credit, **debt setoff**, or money otherwise made available. Do not define receipt as bank cash only or the date a refund request was filed.
- **362(d)–(e), PDF 25:** the statutory addition is not income for the Income Tax Ordinance. This supports excluding an actual section 362 addition from the 47A refund principal. It is not a claim that arbitrary bank interest or every refund accessory is exempt.
- The late-payment heading **364 [old 179]** corresponds to the old numbering used in 47A; the annual guide independently confirms the late-penalty/indexation exclusion.

Certificate/data integrity matters: if an annual certificate is already net of refunds, subtracting the same refund again is wrong. Establish whether the source is gross eligible payments plus separately identified refund principal, or an already reconciled net figure. No sampled personal certificate or private portal was accessed.

The current official NI certificate page (`https://www.btl.gov.il/טפסים%20ואישורים/אישורים/Pages/default.aspx`) states that the annual payments certificate includes nonemployee insurance payments. Its separate **annual income-tax certificate—insurance/collection** section currently says web ordering is temporarily unavailable and points to the branch/inquiry route. The message is a checked-date observation, not a permanent instruction or a claim about every authenticated portal option. No certificate was ordered.

## Verified actual Form 1301 fields

Captured current official **tax-year 2025 Form 1301**, printed revision **1.2026**:

`https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_itc1301-2025.pdf`

Original: **1,745,508 bytes**, SHA-256 `4a08b47df48805e1577e72c34d0d0b9bc9630499093666e0bfa1585983c87c2a`. Personally visually checked all four pages with targeted reading; no form was filled.

- PDF **3**, personal-deduction row **54**, fields **030/089**: eligible nonwage NI **payments**, not the resulting 52% deduction.
- Official guide PDF **65** identifies online-only fields **130/189** for payments made this year for earlier years; they do not appear on the printed form. Avoid entering the same amount in both categories.
- PDF **2**, ordinary personal-exertion income row **2(a)**, fields **250/270**: taxable NI receipts/refunds for self-employed income not included elsewhere. The guide specifically directs the 52% excess-refund inclusion here.
- Row **2(b)**, fields **194/196**, concerns employee-related taxable NI receipts not in Form 106. These are different from contribution deductions and ordinary employee NI withholding.
- This is field evidence, not a complete automated form mapping, spouse assignment or full annual return.

## Ordering and interaction with pension/training relief

The official guide **PDF 62 / printed 60** expressly defines pension **qualifying income** after other applicable deductions, including the disability-insurance and self-employed training-fund deductions, but **before section 47 and 47A deductions**. Direct section 47 definitions likewise say before those deductions. Thus do not reduce the qualifying-income ceiling by NI relief and then apply the section 47 pension percentage to that reduced amount. Section 45A's ordinary qualifying-income references inherit this definition.

For privileged-member section 45A branches using **taxable income** instead, the actual post-deduction uninsured base must reflect relevant 47A treatment as well as section 47. Existing salary-only derivation with zero ordinary 47A is not independent proof for a mixed-income case.

For the **47A deduction ceiling**, the phrase “taxable income before the deduction” and section 1's taxable-income definition support treating actual other permitted deductions, including an actual section 47 deduction, before determining the remaining cap. **This is a statutory-definition inference**, not a clean official combined worked example found in this review. I found no primary example that completely resolves allocation of a mixed wage/nonwage section 47 deduction for every 47A cap. Require an independently established remaining nonwage cap for unresolved mixed cases rather than silently using all annual salary.

The excess-refund inclusion is independently computed from payment/refund principal; it is not limited by the positive-income deduction cap. Its downstream allocation into every possible training/pension qualifying base was not established by an official integrated example. The actual source classification and statutory definitions must govern; avoid an undocumented universal ordering/optimizer.

## Microbusiness and distinct historical/special routes

**Section 87D** expressly disapplies 47A for NI/parallel-tax payments on the 30% microbusiness income route. The official guide **PDF 20 / printed 18** specifically blocks the NI-payment deduction fields 030/089 there. A microbusiness cannot add this ordinary 52% deduction to its 30% norm merely because it has a certificate.

However, the reviewed official micro guidance and retained FAQ evidence do **not** resolve the new 47A(b1) **excess-refund income inclusion** when the 30% route applies. Do not convert disallowance of the deduction into either automatic zero taxable refund or an automatically certified income charge. Keep that interaction for review. The guide's separate ordinary NI-benefit fields 250/270 discussion is not a specific answer about excess contribution refunds.

**Section 47A(b)** extends the stated rule where the employer is **not legally liable** for the relevant NI payment but the individual is liable for own contributions on wage income. An employer merely failing to pay is not that statutory condition; ordinary employee NI remains excluded. Actual legal liability, contributions and the applicable cap must be verified separately. No current clean official numerical example for this special branch was found.

**Section 47A(c)–(d)** preserves historical parallel-tax/approved-medical-body language, with the parallel-tax provisions ending **31 December 1996**. It is not an ordinary 2025/2026 private-health or dental-insurance deduction. Preserve it in historical reading/workflow rather than activating a modern health-premium calculator.

## Independent fixtures and limits

`ni-deduction/fixtures.json` contains ten constructed arithmetic cases, not published personal assessments: ordinary payment, net refund, equality, excess income, no current payment, health/wage/late exclusions, binding/zero cap, payment for an earlier liability year and an explicitly inferred post-47 cap case. Examples: 12,000 paid less 3,000 refund produces 4,680 nominal deduction before cap; 5,000 paid and 11,000 refund produces 3,120 deemed business income and no deduction; a 3,000 cap limits a 4,160 nominal deduction with no loss/carry assumption. No production calculation module was imported or called.

No complete official worked example was found containing current ordinary business income, every pension/training allocation, NI refunds, all credits, withholding and assessed final tax. This research does not certify NI contribution liability, all regulations/judgments, actual spouse/source allocation, every effective-date dependency or the complete annual assessment.
