# Study-credit calendar research: 40C–40E

Checked 6 November 2026. Bounded primary-source research only. No product code, tests, Git, deployment, filing, election or payroll was changed.

All captured structured text of 40ג, 40ד and 40ה was read in full. Official-hosted consolidation PDF pages 44–45 were rendered and visually read. Two original Form 119 PDFs were downloaded and both full pages read in text; the service form was also rendered and visually checked. Both actually print revision **11.2024**, despite their different service/annual-return filenames. The annual attachment is linked under the actual 2025 return service and has a 2026 path; it is not a verified newly revised 2026 form.

The unchanged official 2025 annual guide, PDF pages 69–70 / printed pages 67–68, was read and visually inspected for the complete study-credit section. The January 2024 payroll booklet cover and study section on PDF 4–5 were read; the study pages were visually checked. The complete English Tax Authority service was read through the web tool and preserved as the observed response; direct Hebrew/PDF web-tool fetches returned 403, while direct official PDF downloads succeeded. Exact URLs, byte counts, hashes and read scopes are in `study-credit/sources.json`, with repository-root paths.

## Source basis

- Ordinance: https://www.btl.gov.il/Laws1/00_0103_000000.pdf, pages 44–45.
- Service Form119: https://www.gov.il/BlobFolder/service/itc119/he/Service_Pages_Income_tax_annual-report-2024_itc119-2024.pdf, two pages, revision11.2024.
- Annual attachment: https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_itc119n.pdf, two pages, also revision11.2024.
- Annual guide2025: https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf, PDF69–70.
- Payroll2024 transition explanation: https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2024.pdf, PDF4–5.
- Current official service: https://www.gov.il/en/service/itc119.

The 2024 booklet explicitly explains that the 2014–2022 temporary regime ended and the permanent rules apply to study completions from 2023. Its published calendar example is a 2022 completer electing the deferred benefit in 2024. Other numerical calendar scenarios below are constructed from the stated rules, not independently published worked examples.

## Implementable calendar components

These rows assume an independently verified Israeli-resident claimant, legally recognised award/certificate, legally relevant completion year, evidence, prior claims and anti-duplication coordination. They describe potential annual points, not a refund or automatic approval. The year on a ceremony invitation is not automatically the statutory completion year.

| Component | Completion cohort | Ordinary calendar | Annual points |
|---|---|---|---|
| First academic degree | 2023 onward | Starts completion+1; number of eligible study years, capped at3 | 1 each eligible year |
| Second academic degree | 2023 onward | Starts completion+1; number of eligible study years, capped at2 | 0.5 each eligible year |
| First degree | 2014–2022 | One elected year: completion+1 OR completion+2 | 1 |
| Second degree | 2014–2022 | One elected year: completion+1 OR completion+2 | 0.5 |
| Medical/dental third degree | 2023 onward | Consecutive years completion+1 through completion+5 | 1 in first3, then0.5 in next2 |
| Medical/dental third degree | 2014–2022 | Elected first year completion+1 OR completion+2; following year is the half-point year | 1 then0.5 |
| Direct doctorate: first-degree stage | Current permanent framework | Separate first-degree completion event and first-degree duration cap | Same first-degree component |
| Direct doctorate: doctoral stage | 2023 onward current framework | Separate doctoral completion+1 and+2 | 0.5 each year; statute states two years |
| Direct doctorate: old doctoral stage | 2014–2022 | One elected year doctoral completion+1 OR+2 | 0.5 |
| Professional certificate | 2023 onward | Starts completion+1; eligible study years capped at3 | 1 each eligible year |
| Professional certificate | 2018–2022 verified captured cohort | One elected year completion+1 OR+2 | 1 |

No fractional-year rounding rule was verified. Require a verified whole-number count of eligible study years, or direct the fractional case for review. Do not silently ceil/floor an actual 1.5-year course. Do not infer an internship merely from a profession name.

### Qualifying internship: first/second academic degrees only

The 40C(c1) branch concerns a first or second degree in an occupation requiring an internship, with completion of the degree being a condition for that internship. The internship must begin no later than the tax year following the degree-completion tax year. The claimant can choose the ordinary degree-completion start or the tax year after actual internship completion. Under the internship election, **start = internship-end-year+1**; there is no extra free completion+2 election after the internship. Preserve actual start/end evidence; validate end not before start and actual prerequisite/required-internship conditions.

For a post-2022 degree, the selected start shifts the permitted multi-year period. For the old first/second cohort, the credit remains a single eligible year; the specific internship branch overrides ordinary timing. Historical internship-end cohorts before2012 were not comprehensively researched. The statute does not give the medical, professional certificate or direct-doctoral doctoral-stage branches this first/second internship option. Do not extend it to them from a broad service summary.

### Overlap and prior-use boundaries

The 2025 annual guide expressly has a combined first+second degree code12 for a person entitled to both in the same year. Thus independently verified ordinary first and second components can total1.5 in a common year. One first and one second degree are addressed; repeating an additional first degree is not a new unbounded credit stream.

Section40E requires the choice between academic and professional-study relief where both apply. Do not stack certificate points with degree points or automatically optimise/elect the choice. Form119 says one qualifying certificate, requires no duplicate claim through another source and distinguishes employer/coordination/annual-return use.

Medical after a previously credited first degree has explicit **supplementary** treatment in Form119p2 paragraph7(d). The form supplies no complete numerical reconciliation of prior used years/points, so the simple medical mode should require no related prior first-degree credit or independently completed professional coordination. Do not add a fresh medical five-year schedule on top of unrelatedly entered past first-degree credits without that review.

The direct-doctoral first and doctoral stages have distinct completion events. However, a complete **mixed historical/permanent whole-program transition** was not established here: the old form wording refers to a direct doctorate completed during2014–2022, while the first-degree component may occur earlier. Recommended product: expose separately labelled, independently verified stage components; require actual prior-stage/election coordination. Do not infer a combined cross-cohort programme merely from two dates. No automatic combination of medical/direct modes with ordinary first/master modes is supported by this bounded review.

Unused tax capacity does not freely move points to another year or reset the entitlement window. The ordinary post2023 window starts by the statutory event/election, not by the year the person finds sufficiently paid work. A qualifying point is potential relief limited by actual tax and the wider assessment. No complete income-tax result follows from this calendar alone.

## Source differences to disclose

1. The live service groups direct doctorate and medicine as if they automatically form consecutive 3×1 plus2×0.5 years. Actual40C(d)(2), Form119 and annual-guide70 split direct doctorate into first-degree and doctoral stages. Follow the law and precise form/guide, and flag the service shorthand rather than reproducing it.
2. Current Form119's professional old-cohort paragraph loosely says2014–2022 at one point. Older official materials distinguish half-point years through2016, three-quarters in2017 and one from2018. Do not infer all old professional cohorts from the current shorthand; the captured statute separately retains2018–2022. The proposed current component should support2023+ and, if needed,2018–2022 only. Earlier professional history remains outside it.
3. The service describes a recognised institution for professional study. Form119 explicitly allows government-recognised certificates and requisite1,700 equivalent academic hours even when the training institution is not recognised by the Council for Higher Education. Do not automatically reject/accept the certificate using only an institution-name lookup. Recognition, volume and qualification are external verified facts.
4. The service attachment and annual attachment both print11.2024. The service copy includes an old “usable from2008” footnote not present in the annual attachment. Neither filename proves a new tax-year form revision.

## Constructed calendar checks useful to the parent

- First degree completed2024 with3 verified years: 1 in2025,2026,2027; zero2024/2028.
- First degree completed2023 with2 verified years: 1 in2024/2025; zero2026. This must not become an automatic three-year maximum for everybody.
- Master completed2024 with1 verified year: 0.5 in2025 only; with2 years also2026.
- Old medical completion2022, first year elected2024: 1 in2024 and0.5 in2025; zero2026.
- Post2023 medical completion2023: 1 in2024–2026,0.5 in2027–2028.
- First degree2023, qualifying internship starts2024/ends2025, internship election: start2026; a start in2025 fails the stated latest-start condition. No arbitrary2027 start.
- Direct doctorate first degree2023 and doctoral completion2026: label first stage separately from the half-point doctoral years2027–2028. These are constructed dates, not a certification of programme eligibility or historical overlap.
- Professional certificate completed2024 with2 verified years: 1 in2025/2026; not an extra credit if the actual40E choice selects academic relief.

## Claim workflow and limits

The service requires a separate request for each eligible year, relevant completion/entitlement certificate, payslip(s), and other-benefit evidence. It distinguishes Form119 attached to101, online coordination and annual/prior-year return routes. Its stated direct employer route assumes one employer throughout the year. A mandatory filer seeking correction uses the actual return-amendment limits; the nonfiler refund route is different. These are guidance, not automatic duty/eligibility/deadline decisions.

Comprehensive enactment/commencement, pre2014 and pre2018 historical rates, direct-program mixed-cohort transitions, medical prior-use supplementation, fractional study-year interpretation, institutional/certificate recognition and actual prior elections/claims remain unfinished. No public official worked 2025/2026 salary amount specifically for these study examples was verified. Use constructed calendar tests clearly labelled, preserve nominal versus actually usable credit, and do not infer a refund, election, payroll approval or legal entitlement.
