# Period-based credits: independent evidence and fixtures

Checked 6 November 2026. Research only. No product files, tests, Git, deployment, real request or financial action changed. Source paths, hashes and bounded read scopes are in `period-examples/sources.json`; separately labelled published and constructed arithmetic is in `period-examples/fixtures.json`.

## Published checks

The Tax Authority's 2025 annual guide, PDF69 / printed67, contains an actual section39A example: discharge31August2022 after30service months; period ends31August2025; eight months qualify in2025. The first eligible month is September2022. For the high verified tier, independently multiplying eight months by two monthly point-equivalents gives16point-months,4/3annualpoints and nominalILS3,872 at242per monthly point. These last calculations are derived, not printed as that guide's final tax result. The guide expressly excludes career service, requires evidence even if relief appeared on Form106, and limits the credit to personal-exertion income.

Knesset Research and Information Center report dated15July2025, PDF2 table1, independently provides modern immigrant credit stages and monetary totals: first12months have242monthly nominal, next18have726, next12have484, last12have242. At2025point values these sum to24,684, equivalent to102monthly point-equivalents or8.5annualpoints. This is an official table, not a personal worked tax assessment. It explicitly starts at the arrival month. It links the Tax Authority guide at `https://www.gov.il/he/pages/immigrant-guide-1?chapterIndex=3`; that live page was403/Cloudflareblocked in both web and shell. No inaccessible content is claimed read.

The Ministry of Defense income-tax article labels its own table2025. It distinguishes military23male/22female fullmonths from national/civilservice24months(high) and12months(low). Its listed tax-free income thresholds are approximate2025 guidance and should not become2026engine fixtures. Its half-year work example is10,000salary fromJulytoDecember=60,000annual; this illustrates annual reconciliation, not independent proof of a discharge credit amount. Ordinary basic full-year resident points alone can eliminate income tax at that annual total, so the example cannot establish incremental39Arelief.

## Independent constructed timelines

These are arithmetic validations, not published official worked examples. All require actual statutory status, first-entry/arrival month and whole-month classification already established; no absences, pauses, special spouse assessment or other unreviewed changes:

- September2022 arrival: firststageSeptember2022–August2023; three-point monthly stageSeptember2023–February2025; two-point stageMarch2025–February2026; one-point stageMarch2026–February2027. In2025:2months×3+10×2=26point-months,13/6annualpoints,6,292nominal. In2026:2×2+10×1=14point-months,3,388nominal.
- September2021 arrival, older42-month schedule: lastmonthFebruary2025. January/February2025 eachone monthly point-equivalent, total484nominal.
- DischargeFebruary2026, verified high tier: firstmonthMarch2026, lastFebruary2029. Ten eligible2026months,20point-months,4,840nominal.
- DischargeDecember2025, high tier: entire2026eligible;24point-months,5,808nominal.
- DischargeNovember2022, low tier: December2022–November2025;11eligible2025months,2,662nominal.

A monthly point-equivalent means1,2or3 points valued at242permonth. The statute instead expresses annual-point fractions1/12,1/6,1/4 per qualifying month, valued against the annual point2,904. Keep this distinction visible: one-sixth of an annual point is484, not one-sixth of242. Do not round annual fractional points before money arithmetic.

## Incorporated discharge definitions and unresolved civil-service interpretation

Official-hosted Nevo consolidation `discharged-law.pdf`, PDF4, section1, was read and visually checked. It defines qualifying dischargedstatus by at least12months, with health/disabilityexceptions, includes qualifying national/civil service and excludes career/noncounted service. For the discharged-person definition expressly, a splitcivilservice month countsonehalf and an intermediate monththreequarters. The scope phrase is important: it does not automatically establish how those weighted months apply to section39A's own23/22tier threshold. The captured consolidation's latest amendment notes end2017; comprehensive current amendments were not verified. Therefore a separately verified actual tier is preferable to inventing weighted credit entitlement from a service label.

## Exclusions and interpretation limits

The immigrant guide permits request-based clock exclusions for qualifying absence, regularIDF service and postsecondary studies. The statute has inclusive6-to36month absence bounds; some summaries say morethan6. No clean published example settles partial day-to-calendar-month boundaries, overlapping pauses or simultaneous pause-and-credit treatment for an in-Israel study month. A ledger can consume externally established whole-month exclusion decisions and presence records with explicit priorclaim/no-duplicate confirmation; it should not infer those legal decisions. Failure to earn enough taxable income is not a general clock pause or credit carryforward.

The Knesset table describes2025values, not future cash promises. Cohort stage forecasts can show point factors while future law/annual point values remain subject to verification. Newcomer residence, adaptation-year elections, spouse combined assessment, returning-minor/special historical status and separate new2026domesticemployment exemption must remain distinct from ordinary section35arithmetic.

## Read-only implementation review

Reviewed `dist/period-credits.mjs` and `dist/period-workspace.mjs` after parent implementation. No product/test/Git edits made. Independent live module calls reproduced September2022arrival2025pointmonths26/nominal6,292,2026pointmonths14/nominal3,388 and lastclockFebruary2027; olderSeptember2021arrival2025nominal484; officialAugust2022discharge2025nominal3,872. A constructed independently verified July–December2025absence pause fromJanuary2025arrival yields2026monthsJan–Junat1andJul–Decat3,pointmonths24/nominal5,808,lastclockDecember2029. UncheckingJanuary2025presence consumes that clockmonthwithoutcreditanddoesnotchangeexpiry. A low-tax salary scenario correctly useszeroof3,872nominalperiodcreditandreports3,872unused,withoutnegativeincomeTax/refundcertification.

The UI distinguishes the printed discharge example from a constructed arrival calendar, conventionalmonthlyunits from statutoryannualfractions, nominalcredit from combinedtaxcapacity, and actualcreditedmembership/status from mathematicaldates. Excluded study/service/absence months explicitly require independent requests, exactmonthclassification and no-credit confirmation. The engine does not infer civilservice tiers or combined-credit priority. No main arithmetic defect was found in this bounded read-only review. It does not certify unresolved partialmonthclassification, originalspecialrules amendment chain, status/productdeterminations or browserbehavior. Absence interval labels alone are intentionally not a numeric6–36actualduration validation; actualdate-basedqualification stays separatelyverified.
