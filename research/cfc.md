# Bounded CFC / foreign professional company research

Checked 2026-11-06. This is a bounded source review of 75ב, 75ב1 and 75ב2, not a comprehensive legal/effective-date/regulation review. Only `dist/cfc-explanations.mjs` is a production addition. No integration files, tests, git state or publication changed.

## Sources actually read

- Local `dist/legal/ordinance.json`: exact complete text of sections 75ב, 75ב1, 75ב2, 125ב and 126 (not just their headings).
- Local `research/ordinance/official-pages.json`: captured PDF text pp.72–75, especially complete 75ב1 text on p.74 and 75ב2 on p.75.
- Local `dist/legal/income-tax-ordinance-btl.pdf`, official-hosted source https://www.btl.gov.il/Laws1/00_0103_000000.pdf : p.74 rendered and visually inspected; image at `research/cfc/ordinance-page-74.png`. Confirms the (ג) cross-reference in 75ב1(ו)(1)(א) is present in the PDF too. No correction to law text made.
- Tax Authority Circular 6/2016, 3 Nov 2016, official PDF https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-06-2016/he/Policy_IncomeTaxProfessionalInst_hoz_06_2016_acc.pdf : browser extraction, contents, pp.3–4, 14, 20–26, 29–40. See particularly §§6.3–6.4,7.3–7.4,9.4 and Appendix example 3 pp.32–36. Official interpretations remain distinct from statute.
- Tax Authority Circular 5/2016, 31 Oct 2016, official PDF https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-05-2016/he/Policy_IncomeTaxProfessionalInst_hoz05-2016.pdf : browser extraction, contents, pp.7–17, particularly §§4.2.1,4.2.2,4.3–4.4. Historical numerical fixture in guide is p.11; it is not a current-year tax computation.
- Tax Authority 2025 Form 1324, https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_1324-2025.pdf : browser extraction of whole form, especially page 2 CFC and foreign-professional panels. Current form distinguishes attribution, actual dividends, prior tax and indexed amounts; foreign-professional deemed dividend line explicitly says 23% (463, carried to 174). CFC and professional-company panels must remain separate.
- Official current Tax Authority policy catalog https://www.gov.il/he/collectors/policies/?TopicId=d4bd9e40-c777-4f25-9b36-cc48432da172&officeId=c0d8ba69-e309-4fe5-801f-855971774a90 : indexed current catalog read; lists Circular 04/2026, dated 18 Feb 2026, about completing updated Form 150. Follow-up retrieved the full official circular; see capture and findings below.
- Official annual-return service indexed contents https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals : confirms current annex inventory including 150 and 1324; direct fetch returned 403.
- Official Form 150 PDF indexed/extracted https://www.gov.il/BlobFolder/service/reporting-and-payment-2024-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2024_itc-150-2024.pdf : form identified as December 2024 revision, not assumed to incorporate Circular 04/2026.

No third-party commentary was relied upon for a substantive legal claim. Initial ordinary-sandbox PDF downloads failed DNS. Follow-up with approved network execution captured Circular 04/2026; parent separately handles the other circular/form captures, so this report makes no claim about their local capture status.

## Discrepancies and unresolved work

1. 75ב1(ו)(1)(א) refers to tax under (ג); the first-stage tax is under (ד). Both local structured law and visibly inspected official-hosted PDF p.74 show (ג). Guide flags it; do not silently repair law or calculate this corporate actual-distribution route.
2. Circular 5/2016 historical examples use 26.5%, current captured §126(a) and 2025 Form 1324 use 23%. Preserve historical fixture year/rate; never present 26.5% as current.
3. Circular 6/2016 Appendix example 4 p.39 reverses year headings against preceding data, while subsequent narrative assigns figures consistently. Do not turn its year labels into fixtures without visual reconciliation. Its conceptual lesson is actual effective tax after credits, not nominal foreign rate.
4. Form 1324 browser extraction has apparent label/acronym defects and repeated adjacent indexed labels. Numerically filling CFC panel formulas from this extraction requires visual form inspection. The guide deliberately provides no complete form-field automation.
5. Circular 04/2026 is now captured and inspected as below. Complete current online 150 behavior, full special-profession order, implementing conversion rules, complete §131 attachment duties, regulations, treaty/effective-date and pre-2014 transitions remain pending. Current newcomer temporary schemes also need separate review. Do not claim comprehensive eligibility.

## Follow-up: full Circular 04/2026 captured

Official URL discovered through official search result (not guessed): https://www.gov.il/BlobFolder/policy/professional-directives-180226-1/he/IncomeTax_professional-directives-180226-1.pdf

- Capture: `research/cfc/circular-04-2026.pdf` (33 pages).
- SHA256: `990c91e3270bb60cb8d045aa905889bb6ac6d0ed58585d02e0e86b4518e37e93`.
- Extraction: `research/cfc/circular-04-2026-pages.json` (all 33 pages, pypdf; fontTools warning affects some fonts; do not treat extraction as infallible).
- Read substantive pp.2–24; examples pp.24 onward inspected selectively; annex form at pp.31–33 identified. PDF pp.2 and 24 rendered and visually inspected in `research/cfc/circular-04-2026-page-02.png` and `research/cfc/circular-04-2026-page-24.png`. Page 24 has an actual textual anomaly in the no-access condition, not only an OCR issue.

### Exact form version and tax-year distinction

Circular is dated **18 February 2026**. It explains the **Form 150 published 8 December 2024**, required for **tax year 2023 onward**. Footnote 1 permits the older November 2022 or May 2024 form for 2023 returns submitted through **31 December 2024**; 2023 returns submitted from **1 January 2025** require the December 2024 form. Do not label this a newly issued tax-year-2026 Form 150. The reporting-year blank on the annex is distinct from circular date, PDF filename year and revision date. Form 1324 read above is explicitly the **2025** annex; do not silently call it a 2026 form because its path contains annual-report-2026.

### Reporting conditions relevant to product scope

- §2.1: form accompanies a required or voluntarily filed annual return (1301/1214/1327), with the other conditions; part-year residents and owners who sold all rights during the year can still need reporting. An individual owner's family/minor holdings need separate application of the stated rules.
- §2.1.2: first-time residents/long-term returning residents who became resident **before 1 January 2026** and to whom §134B applies are exempt from Form 150. For those becoming resident **from 1 January 2026**, the form duty applies subject to other conditions, with specified panel relief during benefit years. Ordinary returning residents have different relief and must complete professional-company panel like other residents (§2.1.3). Do not infer income-tax exemption and reporting exemption are identical.
- §2.1.5: qualifying trusts report foreign entity interests, including trust-asset companies; Form 150 is additional to Form 153 notification. Includes Israeli resident trusts, specified resident testamentary trusts, resident-beneficiary trusts other than relatives trusts, and relatives trusts choosing §75H1(d)(3); footnote 6 excludes relatives trusts choosing §75H1(d)(2). Trustee normally attaches 150 to 1327, with specified settlor/beneficiary assessment or representative elections changing who reports and on which annual return. The trust itself is generally not a foreign entity to be reported by a beneficiary/settlor under Form 150 (§2.3.1).
- §§2.4–3.3: direct unlisted interests can require reporting at any percentage. Listed entities, indirect interests, Israeli reporting intermediaries and partnerships have distinct routes. The form-controller definition is at least 10%, alone or with relatives, and must not be conflated with every substantive CFC definition. Rights reporting distinguishes share/other rights, economic profit multiplication, voting/control chains, highest annual rights and year-end rights.
- §3.3.1,4.2–4.3: noncontrollers complete limited A/B fields; controllers below the 25% tests have a different subset; holders at least 25% in a relevant right have fuller requirements. Partnerships generally A/B only. CFC/professional panels apply to stated nonpartnership foreign entities with a year-end controller; reporting yes stops the rest of that panel, while no requires the specific reasons. This is reporting logic, not an automated legal qualification.
- §§4.3.2–4.3.3: actual/deemed income reporting and status explanations are distinct. Benefit-period workarounds require the prescribed status/date explanation; selecting no profits alone is insufficient. No-access declarations have percentage/justification restrictions and may be rejected by the assessing officer.

### Follow-up source anomalies and limits

- §4.3.2(d),(f), and §4.3.3(f),(h) say nonmajority ratios should be below 50%; exactly 50% is not a majority under the statute. Do not create a rule that excludes exactly 50% from all no-majority reporting paths solely from that prose.
- §4.3.3(t)(3), p.24, visibly says the equivalent of **less than 25% and above** in a no-access condition. CFC counterpart p.22 says less than 25%, while §3.3.1 uses none of the rights at 25% for limited reporting. Do not silently choose an interpretation or implement that malformed professional-panel condition.
- §4.3.1(d), p.18, invokes reportable position 111/2022 for all types of exempt/out-of-base passive income, beyond the dividend/gain wording of §75B1(c)(1). This is a source distinction requiring separate position/legal review before a tax-base engine. The guide describes the statutory text and does not endorse a complete computation.
- PDF remains an explanatory circular; neither source capture nor form completion proves substantive CFC/professional eligibility, treaty status, benefit entitlement or final tax.

### Additional official reporting fixture

Circular §5.1, p.24: resident owns 60% of X, X owns 80% of Y. The form reports X and Y; Y holding quantity and voting rights 80%, economic profit rights 48%. This is an official example demonstrating why one generic ownership percentage is inadequate. It should be a future ownership-reporting fixture, not a CFC eligibility result.

## Recommended useful workflow scope

Build an evidence-and-cohort worksheet now, without a general CFC eligibility or tax calculator: entity identity/residence/year; ownership and control vs economic profit rights; reviewer-confirmed status; source accounts and mandatory tax adjustments; passive vs professional profit split; profit year/cohort; deemed dividend previously attributed; actual Israeli tax paid vs offsets; later distribution gross/withholding; comparable index evidence; previous reductions; share identity and disposal/distribution linkage. Export a worksheet for professional reconciliation. Flag missing evidence and collisions between CFC and professional company income; no silent route selection.

The most defensible later arithmetic scope is a single independently verified post-2013 CFC actual-dividend cohort: eligible deemed dividend times externally verified index factor; reduce actual gross dividend by no more than that actual dividend. This is a taxable-base reduction only, with explicit eligibility/tax-paid conditions, not a tax credit or refund result. Avoid declining-index interpretation, multi-cohort allocation, sales, and all 75ב(ד1) foreign-credit allocation until the full applicable conditions and form presentation are verified. Keep professional first-stage and distribution-stage workflows separate.

## Suggested fixtures (recommendations only; no tests edited)

- Constructed pure attribution: confirmed statutory unpaid passive profit 100,000, confirmed full-year economic profit rights 40% -> attributed 40,000. This does not decide control or residence.
- Constructed pure later-distribution reduction: confirmed eligible prior deemed dividend 20,000, index factor 1.10, actual gross dividend 30,000 -> reduction 22,000; remainder 8,000. With actual dividend 15,000 -> reduction capped 15,000; remainder zero. Missing prior-tax/offset eligibility must block a validated result. Reusing the same cohort requires an explicit balance ledger.
- Official historical CFC source fixture: Circular 6/2016 Appendix example 3A pp.32–34 assumes prior deemed and later gross dividend each 240,000, prior tax and later foreign withholding each 72,000, zero index change. Later taxable dividend is zero. Its foreign-credit sequence uses 5,000 against interest, 60,000 against foreign salary, then 7,000 returned, under the example's verified caps and other income/tax assumptions. This is a historical integrated fixture, NOT authorization for a standalone general refund calculator.
- Official historical foreign-professional first-stage fixture: Circular 5/2016 p.11, detailed in the guide; separately test the statutory credit ceiling and no negative Israeli first-stage balance. Do not reuse its 26.5% for a current year.
- Constructed current-rate professional illustration only after confirmation: verified gross base 100,000, profit rights 80%, allocated actual foreign corporate tax 12,000, §126(a) 23% -> gross first-stage tax 18,400, credit 12,000, balance 6,400. This adapts the statute and is NOT an official current numerical example. No second-stage dividend result follows from it.
- Boundary/workflow checks: passive effective tax exactly 15% is within that rate limb, but does not establish the other CFC conditions; exactly 50% upstream control breaks the specified indirect-chain route, while economic profit rights remain a different calculation; exactly 10% controller grouping comparison is inclusive; do not assert entity status from these tests alone.

## Validation

`node --check dist/cfc-explanations.mjs` passed. Guide module has precisely three exports keyed 75ב, 75ב1 and 75ב2 through `CFC_EXPLANATIONS`, each with the requested existing guide shape. No implementation tests required for static explanatory content.
