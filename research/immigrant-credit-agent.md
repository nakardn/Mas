# Section 35: immigrant-credit period research

Checked 6 November 2026. Bounded research only. No product, test, Git or deployment changes. Sources, original-file hashes and exact read scopes are in `immigrant-credit/sources.json`; access limitations in `immigrant-credit/access-observations.json`. Research extraction/render files are retained beside them.

## Direct law and official corroboration

The full captured section 35 was read and compared visually with official-hosted ordinance PDF42 and its subsection(e) continuation on PDF43. The law distinguishes arrivals before 2022 from 2022 onward; footnote40 explicitly preserves the earlier rule for those who first became an immigrant before1January2022. It also addresses annual calculation by actual Israel months, first-time immigrant status, the request-based absence exclusion, defined immigrant/returnee categories and special-rule powers.

The Tax Authority2025annualguide section69, PDF68–69 (printed66–67), was individually read and visually inspected. It expressly starts with the first month of entry as immigrant or qualifying A/1 temporary resident. It confirms 42/54-month cohorts, requested absence/service/study exclusions and evidence: immigrant certificate plus relevant study, absence or regular-service documents. The online return has a helper that can exclude specified months. The section35summary on PDF94 was also read/visually checked.

Knesset Research and Information Center report dated15July2025, PDF2 table1, independently confirms the modern stages, start in arrival month,8.5aggregate annualpoints and reference nominal24,684 at2025pointvalue. This is a government research report, not an operative tax instruction. Its actual TaxAuthorityguide link is `https://www.gov.il/he/pages/immigrant-guide-1?chapterIndex=3`; direct reader403 and shellCloudflare prevented current-guide capture. Do not claim its updated text was read.

## Cohorts, units and calendar arithmetic

For first arrival before2022 the successive consuming-month counts and annual-point fraction per credited calendar month are18×1/4,12×1/6,12×1/12. Total42months and7.5annual-point equivalents across the whole period.

For first arrival2022onward they are12×1/12,18×1/4,12×1/6,12×1/12. Total54months and8.5annual-point equivalents across the whole period. These are not8.5points each year. At an annual point value2904, the respective monthly nominal additions are242,726,484,242.

For a chosen taxyear, sum the annual-point fractions for its actually credited months. Multiply that sum by the annual pointvalue for nominal annual credit. Equivalently sum monthly-equivalent points1/3/2/1, divide by12, then multiply by2904. Do not divide an already annual fraction by12 again. Income-tax capacity can restrict actual use; unused nominal points are not an automatic cash payment or carryforward. Section35is not limited on its face to personal-exertion income, unlike39A; a salary comparison may deliberately use narrower supported assumptions.

Independent constructed calendarmath, not published official workedexamples, is in `fixtures-research.json`. September2022 arrival has modern stage intervalsSep22–Aug23,Sep23–Feb25,Mar25–Feb26,Mar26–Feb27;2025annualpoints13/6,nominal6292;2026annualpoints7/6,nominal3388. December2021 arrival underoldcohort has five credited months in2025 at1/12,annualpoints5/12,nominal1210. References2904used for other years in fixture file are hypothetical constant-value arithmetic, not certified historical/futurevalues.

## Pauses, presence and boundary caveats

Law35(c) allows, on request, a continuous absence of at least six months and not more than three years to be omitted from the clock. Exactlysix qualifies under the literalstatute and fullannualguide. **Source discrepancy:** PDF94summary says an absence greaterthan sixmonths; PDF68–69saysatleastsix, agreeing with statute. Do not adoptstrict>6.

Officialguide also permits requested regularIDF-service and postsecondary-study exclusions. These are not exclusions of all unemployment, all army-related activity or every educational course. The full1977special-rules original instrument was not captured from an officialhost. The observed BTLIncomeTaxcompanion index does not list it. Secondary reproductions show fourrules, commencement1975, rule3service/study pause with old42-month wording; currentofficialguide explicitly says42or54. Preserve this regulatory-history limitation.

A selected ledger should separate (a) externally verified clock-excluded fullmonths and (b) other verified noncreditable Israel-presence months. An ordinary short absence can consume the clock without generating a credit; a requested qualifying pause does not consume it. The same calendar month cannot both be preserved by the selected exclusion and claimed as credited in this ledger. This last conservation choice is a necessary modelling boundary, not a newly discovered automatic legal entitlement. Actual prior claims/requests and exact excluded periods must be verified. An exclusion after ordinary expiry must not silently resurrect an already exhausted clock. Overlapping exclusion intervals must not be counted twice.

**Partial months unresolved:** Neither targeted primarysource sets gives a general date-to-month rounding rule for midmonth departures, returns or partial service/study months. Arrival month is expressly included, but that does not establish every partial-absence rule. Accept already verified legal full-month classification or flag/reject unresolved cases; do not infer wholemonths from arbitrary dates. No statutory maximum service/study pause duration was found in these targeted sources. The three-year cap belongs to the absence branch, not a global limit on all pause types. A practical arrival-range or timeline-length restriction must be labelled as application scope, not law. Special pre1977restoration, priorimmigration/minor-returnee status and special startdates require separate historical verification.

## Eligibility and interactions

No nationality/name or tax-residence inference should establish immigrant status. Law35(d) includes exact immigration documents and a narrow historical returned-resident category: returning to Israeli residence16May2010–30September2012 after sixcontinuous foreign-residenceyears. Ordinary present-day returnee/veteran-returnee status does not automatically confer35points. Special minor-returnee paths are mentioned by guide but require actual classification and start/cohort verification.

Law35(b) has a separate joint-spouse assessment/income condition; do not implement it by adding a spouse’s points to the salary ledger. First-time entitlement, actual prioruse and accepted request boundaries remain external evidence. KnessetMMM PDF2 confirms35points can coexist with other independently eligible points, including studies and dischargedservice; do not globally prohibit35+39A stacking merely because both are period-based.

Adaptation-year cases need separate review. TaxAuthority2March2009instruction captured in `adaptation-2009.pdf`, all3extractedpagesread and PDF3visually inspected, says the person is treated as nonresident during the elected year and is not entitled to resident points underPartIIIChapter3. It does **not** establish an automatic35clock pause for that year. Reject or isolate adaptationyear inputs rather than assuming the35period starts one year later.

Separate2026temporary newcomer domestic-work exemption is mentioned in currentpayrollbookletPDF4. It has different legalbasis, cohorts and income conditions. It must not be silently merged with35or represented as implemented merely by this pointtimeline. Full tax/exemption interaction is outside this research component.
