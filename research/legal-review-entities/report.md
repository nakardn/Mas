# Sections 49–65A: bounded source comparison

Compared on **November 7, 2026**. This batch accounts for exactly the first 40 entries selected by `law.entries.filter(e => e.partId === 'part-04').slice(0, 40)`. It includes the insurance provisions, reserve-service contributions, cooperative and renewing kibbutzim, agricultural cooperatives, closely held companies, partnerships, house and family companies, the transparent-company text, the complete REIT chapter, registered-spouse rules and sections 65/65A.

The result is **40 records with 194 clause-group checks**: 35 aligned and five with separately identified annotation or presentation differences. **No operative wording discrepancy was identified against this retained PDF.** Every record binds the actual captured entry text and HTML with separate SHA-256 values. This is a bounded source comparison, not a certificate of current legal applicability.

## Evidence and method

The reference is the retained official-hosted Income Tax Ordinance PDF at `dist/legal/income-tax-ordinance-btl.pdf`, hosted by the National Insurance Institute at [the official PDF](https://www.btl.gov.il/Laws1/00_0103_000000.pdf). Its 2,823,399 bytes hash to `6deb4dc4ee99460cbdc6d468618169db411812847bb23ee653ad6cce6b14b815`. This original was already retained before the November 7 comparison; it was not freshly downloaded or independently established as the complete governing law as of that day.

All 19 relevant PDF pages, **49 through 67**, were freshly rendered at 100 dpi and personally visually inspected. The paired structured texts were read in full in bounded batches. Rendered pages controlled where Hebrew extraction order was unreliable. The comparison includes the operative opening sentences, every displayed nested condition, every definition, cross-references, explicit deletion or repeal slots, and the identified source annotations. Page 67 also displays section 66, which belongs to another batch and was not reviewed here.

The structured reading copy is Wikisource revision 3080806, retained in `dist/legal/ordinance.json`. It is an unofficial transcription. Whole-file and per-entry hashes identify precisely which text was compared; a whole-file hash does not claim review of all entries in that file. Existing entity, company and REIT research supplied locators only. It was not substituted for direct clause comparison.

The detailed results are in [reviews.json](reviews.json); exact source sizes, hashes, read scopes and rendered proof hashes are in [sources.json](sources.json). The checked date records this comparison, while source capture notes distinguish reused originals. [build-records.mjs](build-records.mjs) reproduces the normalized records and manifest from the retained originals and explicitly authored manual findings.

## Differences and their significance

| Section | What differs from the retained official PDF | Classification and product significance |
| --- | --- | --- |
| 58A | The reading copy adds a 1996 nominal-year label, NIS 283,905 for 2023 and NIS 293,397 for 2024–2027. PDF page 51 prints the nominal NIS 156,000 only. | Indexed-amount annotation, not a changed operative cap in this comparison. Do not certify annual indexation/freeze applicability from this source match alone. |
| 63(d) | The reading copy adds a publication sentence identifying the 2017 order concerning partnerships treated as companies; PDF page 54 prints the authorizing provision without that locator. | Added subordinate-instrument locator, not an omitted live paragraph. The actual order and its complete applicability remain pending. |
| 64A | The reading copy prefixes conditional repeal on commencement of regulations under 64A1; the printed PDF heading/body does not show that warning. | Effective-date annotation. It is not evidence that the family-company regime is presently repealed. |
| 64A1 | The reading copy prefixes commencement conditional on regulations under this section; the printed PDF body does not show the warning. | Effective-date annotation. A printed statute is insufficient to establish present availability of a transparent-company election. Preserve the warning pending final enactment/regulation reconciliation. |
| 64A2 | The reading copy adds June 7, 2016 after the seven-year determining-period definition and has an isolated opening ASCII quotation mark before the rental-property definition. | Date gloss and transcription punctuation, not new eligibility conditions. |

Generic amendment labels attached to source boundaries were not treated as independent operative sentences. None of these five findings establishes an omitted substantive live clause. No product calculations or source text were changed by this research-only batch.

## Selected external checks and historical limits

For **53A**, both rendered pages of the official final [Amendment 273](https://fs.knesset.gov.il/25/law/25_lsr_4730155.pdf), Gazette 3262 of July 25, 2024, were directly inspected. Section 1 matches the complete codified body. Section 2(a) commences the law on August 1, 2024 and applies it to amounts paid in 2024. Importantly, section 2(b), outside the codified body, requires the request from commencement through the end of tax year 2024. Thus the complete 53A body in the library does not itself show the complete request window. The consolidation footnote prints the commencement and payment-year application but not that whole request-window sentence.

The Tax Authority [August 5, 2024 instruction](https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info-050824-1/he/IncomeTax_IncomeTaxRepresentInfo_represent-info-050824-1.pdf), PDF page 1, independently corroborates the 2023/2024 attribution, tax-benefits-only purpose, December 31, 2024 request limit, no duplicate 2024 benefits and unchanged insurance coverage. Only that selected page was newly inspected in this batch. This historical rule must not be presented as a fresh 2026 filing opportunity. This is the only selected final enactment newly checked in detail here; the complete later amendment chain remains pending.

For **62A**, the retained reference itself contains the expanded personal-effort, partnership and dividend attribution clauses. The comparison covers them rather than only the older officeholder and concentrated-customer branches. The unusual literal not-exceeding-NIS-750,000 wording within the profit-holding-person definition appears in both sources and was not silently corrected. Current administrative guidance, real company facts and the full final enactment chain require separate review.

For **64A2 and 64A7A**, the retained consolidation already contains the expanded additional-rights, extension and construction windows and the December 31, 2033 acquisition deadline. An older 2018 REIT circular is not an adequate replacement for this text. A live search located the national-legislation database entry for final Amendment 285, but direct opening redirected to a geographic maintenance page. A third-party mirror from earlier research was not promoted to a freshly verified official original. The full final Amendment 285 and transition chain remain pending.

For **64A/64A1**, a historical government economic-plan proposal surfaced in search discussing uncommenced transparent-company regulations. It was not used as an enacted law or proof of current 2026 status. The uncertainty is explicitly retained in both records.

Sections **59 and 60** are each individually printed as repealed on reference page 51. The nested inactive slots 62A(a)(4), 64A(a)(2), 64A1(b)(3)(c), 64A3(a)(5)(b) and (d) are also explicitly printed. There was no missing historical slot in this batch requiring an invented comparison. Section 65A(b)'s end-of-1998 transition remains historical retained text, not a new present-day exception.

## Remaining work

Every record continues to mark comprehensive legal, effective-date and subordinate-legislation review **pending**. Open work includes complete final acts and amendment chains; commencement, savings and cohort transitions; regulations and ministerial orders; actual classifications, approvals, elections and forms; judgments; and interaction with all cross-referenced provisions. The record-level alignment results are bounded to the identified retained PDF and the selected 53A check. They do not establish final tax or validate an actual taxpayer election.

No app code, tests, Git operations or deployment changes were made in this batch.
