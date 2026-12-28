# Section 9(5): bounded research for a 2025–2026 numerical component

Checked 7 November 2026. This is a focused primary-source review, not a comprehensive legal opinion or an enactment-chain audit. No medical qualification, benefit entitlement or approval classification should be inferred by the calculator. The calculation starts with an externally established exemption category and approved period. Sources, exact URLs, SHA-256 hashes, capture limits and visually inspected PDF proofs are in `sources.json`.

## Reliable earned-income calculation scope

Use annual personal-exertion income as the base, not merely wages received during approved months. Let `E` be the relevant annual personal-exertion income, `D` the approved days falling inside the selected tax year, `T` the total approved qualifying period, and `C` the applicable externally established annual ceiling. Dates and income classification must already be established. All numbers below are shekels.

| Approved period | Formula supported by law and annual guide | Ceiling |
| --- | --- | --- |
| Fewer than 185 days | No exemption under this ordinary period rule | 0 |
| 185–364 days, inclusive | `min(E × D / 365, 81,960)` | Not reduced again by `D / 365` |
| At least 365 days; covers full selected tax year | `min(E, C)` | Ordinary category 445,200; specified monthly-benefit category 684,000 |
| At least 365 days; covers only part of selected tax year | `min(E × D / 365, C × D / 365)` | Both income base and ceiling are proportioned |

For a single 185–364-day approved period spanning two tax years, the exemptions in both tax years combined cannot exceed 81,960. A year-two calculation needs the amount already used in year one; giving each year a fresh 81,960 would be wrong. The model can cap by an externally established prior-use ledger, but this review does not establish an optimal allocation across years or reassessment procedure.

The denominator is expressly **365** in section 9(5)(c), including the partial-year rule. A full tax year is a separate branch: subsection (c)(1) is triggered by approval covering only part of that tax year. Do not inflate a full-year ceiling by 366/365. The selected supported years, 2025 and 2026, are not leap years. This review found no official worked example for a full leap tax year or a short period crossing a leap-year boundary; do not advertise a broader leap-year calculation audit.

The ordinance PDF page 18 contains the operative text, including the exactly-365-day boundary. Annual guide 2025 PDF page 51 (printed 49) confirms that both annual income and ceiling are proportioned for the long partial-year branch, and only the income is proportioned for the short branch. Payroll 2026 PDF page 13 confirms the four current amounts. Its abbreviated wording ('more than a year') and subsection labels are imprecise; they do not override the law's inclusive 365-day boundary.

## Blindness and the 2022 category split

The bare Hebrew syntax in paragraph (a), 'של עיוור או של נכה שזכאי', can invite a reading that blindness alone obtains the upper ceiling. Do not implement that inference. The Tax Authority's **7 February 2022 instruction, paragraphs 1 and 2**, explicitly states that (a1) applies to a blind or disabled person **not eligible** for the specified monthly benefit, while (a) applies to a blind or disabled person **eligible** for it. The **4 January 2022 employer instruction** likewise says the higher ceiling is available only to the specified monthly-benefit recipients and places the other blind/disabled employees under the lower ceiling. Annual 2025 guide PDF 51 and current indexed official guide text support the same administrative classification.

Accordingly, 445,200 is an appropriate ordinary approved blindness/disability category for 2025/2026; blindness alone must not automatically select 684,000. The upper category requires externally verified status under the Defence (Benefits and Rehabilitation) Law or Benefits for Victims of Hostile Actions Law. Preserve the law's original text alongside these instructions; this research does not independently resolve every interpretive consequence or review the entire original amendment enactment.

Historical figures in the 2022 instructions—409,200 and 628,800—are **not** current limits. The 2025 guide and 2026 table show 445,200 and 684,000.

An important scope restriction: the 7 February instruction paragraphs 2.1 and 4.3 require a ceiling weighted by **months** when monthly-benefit entitlement covers only part of the tax year and the disability period is longer. This is distinct from the approved-disability **days/365** rule. The 4 January employer instruction directs part-year benefit certificates to the assessing officer for tax coordination. A simple constant-category component should exclude a change of benefit category within the year or accept an actual authority-reconciled annual ceiling. It must not guess a higher category for the whole year, or switch categories by disability days alone. The order of combining a separately weighted annual ceiling and partial-disability days needs authority confirmation for the actual case.

## 2022 medical transition: explanatory scope only

The 7 February instruction states that amendment 257 was published on 15 November 2021 and applies to personal-exertion income produced from 1 January 2022. It differentiates the medical calculation conditions, and protects some earlier applications. Paragraphs 3.1–3.4 preserve the earlier medical conditions for an existing qualifying determination and qualifying requests made by **1 December 2021**, subject to proof. For requests to the tax-office medical committee, the complete form 169, supporting medical documents and payment must all have been submitted by that date. Requests from 2 December 2021 use the new conditions unless a qualifying earlier request is proved. Paragraph 4.1 makes clear that retaining earlier medical qualification does not itself retain the higher ceiling for a person without the specified monthly benefit.

The ordinary newer multiple-impairment route includes a 40% impairment requirement; the specified monthly-benefit category has different medical calculation conditions. These are descriptions of the official instruction, not a medical eligibility algorithm. No raw percentage, blindness label, benefit name or application date alone should produce an entitlement decision in the tool.

## Non-earned income: confirmed amounts, unresolved automation edges

Paragraph (b), annual guide PDF 51 and payroll 2026 PDF 13 establish the ordinary combined ceiling of **81,960**, including personal-exertion and non-earned income. It is not an extra 81,960 stacked on the earned-income exemption. The annual guide describes eligibility when personal-exertion income is below 81,960 or absent. Paragraph (c)(1) proportionally reduces both the income base and paragraph (b)'s ceiling for a qualifying long period covering part of the tax year.

However, no captured primary worked example resolves the precise **gate and priority** when the actual annual personal-exertion income exceeds a prorated 81,960 but is below the full annual 81,960. The wording can be read at different stages of the proportioning operation. Do not claim that this review established whether to compare the actual annual earned amount against the full annual or prorated threshold. A numerical non-earned component should therefore require externally established paragraph-(b) eligibility and remaining allocation, or clearly refer this case for review.

For interest from deposits, savings or a provident fund funded by qualifying injury compensation or insurance proceeds, paragraph (b) instead provides a combined **337,200** ceiling. Traceability and income classification are material. The annual 2025 guide explicitly calls this a replacement of 81,960, rather than an additional allowance. An indexed official Tax Authority savings guide says personal-exertion income can be below **this 337,200 ceiling** for the special interest relief. That indexed excerpt was not captured as full-page HTML and must not be presented as a full-body audit. It does caution against automatically applying an invariant 81,960 earned-income gate to the special-interest limb.

This review did not resolve a primary-source worked example for (1) simultaneous ordinary passive income and qualifying injury-funded interest and their allocation priority; (2) the precise partial-year special-interest gate; or (3) interaction of the 337,200 limb with a short 185–364-day period and the express two-year shared 81,960 rule. A standalone earned-income component is much more strongly verified than a fully automatic mixed-income optimizer. Do not silently infer those edges.

## Suggested constructed arithmetic checks

These are **constructed checks of the transcribed formula**, not examples published by the Tax Authority. All assume the income is approved personal-exertion income and the category and period are externally established.

- Ordinary full-year 2025/2026, E=500,000 and T≥365: exempt 445,200, remaining E=54,800.
- Upper full-year category, E=700,000 and T≥365: exempt 684,000, remaining E=16,000.
- Long-period partial year, E=500,000, C=445,200 and D=100: eligible income 136,986.301369863; ceiling/exemption 121,972.602739726. Preserve precision until presentation.
- Short period, E=200,000 and D=T=185: annual proportional income 101,369.863013699; exemption 81,960. This catches erroneous extra ceiling prorating.
- One short period spanning two years: if externally established prior-year exemption is 60,000, the maximum remaining shared ceiling is 21,960, subject also to the current year's proportional income.
- T=184 should produce no exemption under this period rule; T=185 enters the short-period branch; T=364 remains short; T=365 enters the long-period branch. Full-year category changes are outside this simple branch test.

## Capture and review limits

Both new 2022 official PDFs were downloaded directly, extracted in full, rendered and visually inspected. Previously retained official law, annual guide and payroll PDFs were reused with hashes recorded; selected relevant pages were rendered and visually inspected again. PDF 19 of the law continues to paragraph 9(6), rather than containing a missing part of 9(5). The complete live current annual-return guide and deposits guide were not fetched successfully as full HTML; Cloudflare HTTP 403 was observed. Indexed excerpts are recorded separately from captured primary PDF evidence. No medical-qualification audit, assessment-specific ruling, numerical result against an official independent calculator, legislative amendment-chain audit, or whole-ordinance completeness claim is made here.
