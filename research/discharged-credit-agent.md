# Discharged-service credit: bounded section 39A research

Checked 6 November 2026. Research only. No product files, tests, Git, deployment, official claim, tax-coordination request or personal eligibility decision were changed. Six original/reused source hashes and actual read scopes are in `discharged-credit/sources.json`.

## Governing rule and arithmetic

The complete current section39A was read from the structured legal import and visually compared against the official-hosted Ordinance PDF43. The provision concerns **tax on personal-exertion income** of a qualifying discharged soldier. It uses **the first36months after the month in which regular service ended**. The discharge month itself is excluded; the36th succeeding calendar month is included. A day is unnecessary for this bounded month ledger once the legal service-end month is independently established.

For a male soldier with at least23full months, or female soldier with at least22full months, the annual point fraction for **each eligible month** is1/6. For a shorter qualifying service it is1/12. These fractions are annual point units:12eligible months produce2annual points or1annual point. A presentation-friendly conventional monthly tier of2or1 therefore satisfies:

- annualPoints = eligibleCalendarMonths × tier /12;
- nominalAnnualCredit = eligibleCalendarMonths × tier ×242 for verified2025/2026 values;
- the statutory monthly **annual-point fraction** is tier/12, not tier itself.

Do not multiply1/6 by the monthly242value: that loses a factor12. Likewise do not treat every eligible month as2annual points. Actual use is bounded by relevant tax capacity; an unused credit is not an automatic payment/refund. Salary-only capacity may be compared with a separate supported income-tax calculation. Mixed income requires correct personal-exertion tax identification and other-credit coordination, not subtraction from every tax basket.

There is **no pause/deferral branch in39A itself**. Its window is consecutive after the service-end month. Employment gaps, studies or unemployment do not extend it under the examined provision. Do not copy the separate immigrant pauses into39A. Career service does not count toward the regular-service duration; moving directly into career service does not postpone the39A window. Actual service-end and qualifying length should come from the certificate rather than elapsed days or manually inferred status.

## Official corroboration and worked example

The official TaxAuthority2025annual guide PDF69/printed67 was read and visually inspected. Its complete discharged-service passage confirms the above thresholds, fractions, income restriction, no career-service duration, next-month start and proportional discharge-year credit. It requires the discharge/completion certificate showing date and service months **even if the employer already gave the relief on Form106**.

The guide's clean explicit example is discharge**31August2022**, following**30service months**. The36month period ends**31August2025**; **8months** fall in2025. The guide provides the month count, not an independently printed shekel result. Derived statutory fixture:2025monthsJanuary–August;8×1/6=4/3annualpoints;2904×4/3=**3872nominal credit**. September2025andall2026months are outside. The source's annual-return fields are discharge082022 and service30; these are evidence, not a separate automatic filing workflow.

Additional independently constructed calendar fixtures (not claimed published examples):

| Endmonth | Certified tier | Taxyear | First / last eligibility month | Eligible months | Annualpoints | Nominal at242/month |
|---|---:|---:|---|---:|---:|---:|
|2025-02|2|2025|2025-03 /2028-02|10|5/3|4840|
|2025-02|2|2026|same|12|2|5808|
|2025-12|1|2025|2026-01 /2028-12|0|0|0|
|2025-12|1|2026|same|12|1|2904|
|2022-12|2|2025|2023-01 /2025-12|12|2|5808|
|2022-11|2|2025|2022-12 /2025-11|11|11/6|5324|

The official2026payroll booklet PDF12 supplies242per monthly point. The2025annual guide's point-value summary and2025MODtable corroborate the same year's convention; parent already has2025point-value fixtures. No later-year currency value is extrapolated here.

## Definitions, national/civil service and limits

39A incorporates the definitions of discharged soldier and regular service in the Discharged Soldiers Absorption Law1994. It does not mean every person leaving any service is automatically entitled. The MinistryofDefense official summary (`mod-law.html`) says12months minimum, with health-related early-release exception. Its current page still calls2017the last amendment; this is **not** a current full amendment-chain certification. Independent agent `/root/period_examples_research` captured the official-hosted2017consolidation at `research/period-examples/discharged-law.pdf` and read definitionPDF4. That definition has12month or medical/disability branches and split/intermediate civil-service conversion **for the definition**. Do not silently carry those factors into23/22tax-tier duration without specific authority.

MOD's official tax page (`mod-tax.html`, table explicitly labelled2025) gives national/civilservice24months→2points,12months→1point. The Ordinance's23/22male/female wording and this administrative24month shorthand are **not a verified basis for automatically resolving22/23monthnational-service edge cases**. Use an independently certified1or2tier for this ledger, show the source thresholds, and leave actual category/medical exception/equivalent duration determination external. Common complete24monthnational service maps to the2point row; the unresolved edge must not be inferred from gender alone. Police/BorderPolice and national/civil frameworks also require the incorporated legal definition.

The MOD tax page also includes generic tax-free wage estimates and total-point examples4.25/4.75. Those are distinct from the **additional**2or1point tier and should not overwrite an independently verified complete personal-points total or act as a tax-rate fixture. The table's lower row visually overlaps endpoints with its upper row (23–12 /22–12); the statute's strict less-than threshold controls actual military threshold comparisons. Whole-year/part-year salary, pensions and other personal credits can change actual liability.

The official TaxAuthority guide service `https://www.gov.il/he/pages/guide-to-discharged-soldier?chapterIndex=2` was found in the official index but direct web opening returned403. The existing annual guide provides the actual complete passage, so no model depends on an unread service page. CurrentForm101 service also returned403. A separately downloaded official12January2026electronic101instructionPDF was read onPDF1for date/title andPDF20row14for evidence and visually checked: selecting the discharged/nationalservice row requires start/end service dates and a discharge/completion certificate. The URL is under `/ar/` but the actual PDF is Hebrew2026. No taxauthorityapproved101system status is claimed for MAS.

Historical2003official guidance found in search uses24monthwindow and24monthtier; it is old and must not be applied to the supported current2025/26calculation. Earliest relevant ordinary discharge for2025isJanuary2022 (one finalmonthJanuary2025); a UI lower bound2022therefore covers all current-window cases and avoids implying oldcohort reconstruction. No claim is made that every pre2022case is conceptually impossible under all special/historical law; the current unpausedwindow has simply ended by2025.

## Recommended implementation boundary

Take an independently verified service-end month, a certified additional-point tier1or2 and explicit certificate/personal-exertion/coordination confirmations. Return36month inclusive calendar, selected-year monthly ledger, annual point fraction and nominal value with tax-capacity limit kept separate. No gender/status classification, medical decision, national/civil duration conversion, income-source classification, historic law reconstruction, actual claim, employer instruction or refund approval should be automated from this limited component.
