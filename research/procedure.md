# Reporting, assessment and procedure increment

Checked 6 November 2026. This increment adds 39 scoped guides, bringing the library to 60 expanded explanations across 79 section notes. Every coverage-plan entry still records comprehensive review as pending.

## Primary materials

The unchanged official-hosted ordinance is `dist/legal/income-tax-ordinance-btl.pdf`, from https://www.btl.gov.il/Laws1/00_0103_000000.pdf. Guides refer to PDF pages 123–129, 135–141 and 146. The captured statutory text and annotations were read alongside those pages. The official Tax Authority 2025 annual guide was downloaded from https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf. Its unchanged bytes, SHA-256 and URL are recorded in `procedure/sources.json`; `annual-guide-pages.json` preserves extracted text. PDF pages 11–12 (printed 9–10) explain reporting, assessments, missing returns and refunds.

Official annual-return service guidance, the capital-statement service https://www.gov.il/he/service/itc1219 and statutory-ruling service https://www.gov.il/he/service/preliminary-taxation-decisions were checked. The capital-statement page had a direct access limitation; official indexed content and service identity were used. These are service routes, not evidence of completed filing. Capital-statement and ruling cards bring the finder to 18.

## Rules compared and implementation

- Sections 130–135: records, returns, online filing, statutory dates, reporting exemptions, information requests and representative responsibility have distinct conditions. MAS does not decide whether a person must file. A reference-date capital statement is separate from an annual income return.
- Sections 143–158A: self-assessment receipt, changed assessment, missing-return assessment, objection order, books decision and court appeal are different documents. Section 150(a)'s ordinary written-objection period is thirty days from service, with a conditional extension power. Under section 150(b), the missing return ordinarily constitutes the objection to a section 145(b) assessment. A books challenge does not replace an assessment objection. Section 153 court proceedings use their own procedural regulations; the tool does not reuse section 150's period for court proceedings.
- Sections 158B–158F: income-tax ruling requests may be before or after the transaction subject to the actual return deadline; VAT and real-estate requests are before the transaction under section 158D(b). Withdrawal requires consent. Agreement, appeal treatment, facts and conditions must be read together. A fee power is not presented as a universal quoted fee.
- Sections 159–160A: refund authority, return-based refunds, overpayments and withholding a refund are separated. The conditional ninety-day/31 July framework is not an unconditional promise. Section 160's six-year route does not extend mandatory annual-return deadlines.
- Sections 182–184 and 187: filing payment, undisputed balances and interest/indexation are separate from challenging an assessment. The workflow does not claim that an objection automatically stops collection or calculate interest.

The twelve-stage worksheet at `#year-end/procedure` asks for tax system and actual document, supplies preparation steps and section links, tracks local progress and exports notes. It computes no deadline. An optional independently verified date requires confirmation; changing tax/stage clears it. Edits clear prior results and checks. There is no submission, stored identity or document upload.

## Differences retained for review

1. The annual guide's refund-interest footnote appears to point to 158A(a); the statutory refund definition used here is 159A(a). The guide does not overwrite statutory numbering.
2. Older structured section 134B wording is not a blanket reporting exemption for everyone arriving in 2026. The official-hosted PDF's transition footnote is called out. Income exemption and reporting exemption are distinct. The complete amendment commencement chain remains pending; no eligibility calculator is offered.
3. The structured source annotates future electronic capital-statement wording with 1 January 2027. The reference PDF footnote refers to commencement by ministerial order following online-filing rules. The current official service offers online and manual routes. MAS does not declare online-only filing for everyone now.
4. The annual guide includes print/signature instructions; the current return service describes full-online, combined and manual routes. The workflow asks for the acknowledgement applicable to the actual route rather than imposing printing on every online submission.

These are bounded comparisons. Exhaustive amendment reconciliation, regulations, emergency extensions, service-date determinations and personal eligibility remain unfinished.

## Verification

All 130 tests pass. Eighteen procedure tests cover all branches, tax-system separation, missing returns and court distinctions, ruling timing, source hashes, calendar validity, date confirmation, fresh output arrays and preparation-only exports. Form routing and all 60 explanation references are tested. New numeric section-page references are compared against the reference PDF extraction.

Browser checks cover deep links, checklist progress, stale-result clearing, missing returns, court orders, books disputes, VAT separation and VAT ruling timing. Fictional verified date 2026-12-01 exported with explicit wording that MAS did not calculate or validate it. Reset cleared the date and restored income-tax defaults. At 390px and 320px there was no horizontal overflow; the 320px map was adjusted to two columns. The library reports 60 guides and 79 notes; English “missing return” finds 145 and 150. The procedure filter returns two cards, 1219 search isolates its service, salary remains ₪13,404 and browser errors were empty.
