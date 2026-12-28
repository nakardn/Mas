# Family credits and assessment — 6 November 2026

## 2024 extension — 14 November 2026

The selected sections 37–39, 40A–40B and 41 worksheets now include 2024. The retained [2024 Tax Authority guide](https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2024.pdf#page=63) gives ₪2,904 per annual point on PDF page 63 and documents the section 38 thresholds of ₪25,410 and ₪29,040, the separate-assessment half-point example, and the 24-hour/nine-month helping-spouse conditions on p. 64. PDF pp. 91–92 list the spouse categories, the remarried taxpayer and youth points, and the section 41 month proration. The annual guide and the retained Ordinance provision support applying the verified unmarried point group and the applicable section 66 group by twelfths. The retained guide SHA-256 is `80dea8571f7241a89fe9d6bc59b1716302eb15dfb8c9cd7bb6505228539a93bc`.

The annual ledger checks the selected tax year before changing family linkage or replacing any monthly points. An illustrative 2024 case with six months at 2.25 points and six at 3.25 gives 33 point-months, worth ₪7,986 before checking available tax. Tests exercise both handoff paths, the low-income boundaries, and cross-year rejection. The existing section 38(b) wording conflict and the need for verified legal month classifications still apply.

This increment adds `#year-end/family`, refreshes twelve existing Ordinance guides and connects supported selected components to the annual evidence ledger. It does not complete family taxation, determine actual status or claim comprehensive legal review.

## Source basis

- `family-credit-agent.md`, `family-credit/sources.json` and `family-credit/fixtures.json`: direct sections 37–39, 40A–40B and 41, official 2025 annual guide, April 2026 payroll values and the January 2026 electronic Form 101 instructions. The latter original is retained, with SHA-256 `3faf431244704200dc177e0d7f91e52a7be3513ecfc0b1dcde612ab1050f66fc`.
- `family-assessment-agent.md`, `family-assessment/sources.json` and `family-assessment/constructed-fixtures.json`: direct sections 64B–67, relevant statutory spouse definition, official guide assessment/reporting/property discussion and captured original Forms 4435, 4430 and 4440. Manifests distinguish extraction, personal visual inspection and inaccessible service-page captures.

The Hebrew law remains unchanged. Section 38(b) in both captured copies literally names the registered spouse in the income-exclusion phrase; the detailed official guide instead excludes the low-income nonregistered spouse. The worksheet discloses that conflict, shows the known fractional-credit boundary and withholds a taxable-base/final-capacity result there. The statute/detailed guide include equality at the clean thresholds; a short guide table uses a different phrase. The guide’s age-9/19 inconsistency is not used to derive child-allowance entitlement.

## Implemented scope

1. Selected annual credits: section 37 full point in verified combined context or half point under separate calculation; the clean section 38 component including its quarter travel point and conditional low-income branch; section 39 recorded weekly/month thresholds with an exclusive route selection; a documented stable remarriage/former-spouse-maintenance case; and the individual’s own unmarried youth birth-year category. Eligibility, actual allocation and evidence must be established independently. The payroll evidence process is distinguished from the complete annual statutory inquiry.
2. Section 41: twelve externally classified months and independently established unmarried/married point baskets. It calculates the statutory twelfths for those selected groups. It infers no partial wedding month, residency or work-month proration and does not purport to cover every other personal point. Female 36A and mixed entitlements require separate reconciliation.
3. Section 64B(b): the inclusive 25%-of-partner arithmetic with income from the year preceding the notice year. It is distinct from the officer’s strict-more-than-half comparison and certifies neither designation nor a timely notice. Future target years illustrate the captured rule; they do not guarantee future legislation.
4. Evidence routes distinguish actual registered-spouse choice, personal-exertion calculation, shared-source work/contribution/home conditions, original premarriage/inherited property, marriage/reunion-year reporting, living-apart evidence and both spouses’ rights. Form 4435, marriage-year 4430 and living-apart 4440 have separate official-service cards. Court-document wording and the different notice/choice reference-year wording remain visible.

The registered spouse, the tax calculation and the way reports are submitted are separate questions. Two submitted reports do not automatically mean separate tax calculations. No full favorable-family comparison is inferred by adding two salary outputs. Nonpersonal income, minor-property attribution, pensions, shared-source economics, same-property substitutions, actual maintenance/status, implementing rules and complete family optimization remain external.

## Annual handoff and integrity

Supported same-year individual/separate family components join the annual nominal-credit pool once. Their separately supplied source capacity is ignored when recomputing annual capacity; the points must be excluded from the ordinary calendar. Combined-assessment components are rejected by the single-person annual scope.

The section 41 action explicitly replaces the annual calendar. Its points stay inside that calendar and are not added as a second family credit. Independently established additional points may be reviewed separately. Stable-status family credit inputs and a part-year marriage input cannot be stacked in this bounded route.

Source edits clear the annual result and block a stale linked family claim until it is rebuilt/reloaded or explicitly removed. Removing a calendar linkage preserves its copied values with an explicit review message. Downloads preserve unrounded arithmetic, assumptions and preparation progress locally. No tax registration, claim, election, filing, payment or sharing change occurs.

## Verification

All **563 automated tests** pass, including 24 new checks of direct component arithmetic, both years, birth-year and hours/month boundaries, separate-assessment exclusions, section 38 equality/conflict handling, section 41 conservation and invalid classifications, correct registered-spouse reference years, annual integration, immutability and captured-source hashes. Coverage tests preserve the source wording and every pending comprehensive-review flag.

Actual local browser checks confirmed:

- Official component illustrations: half point nominal ₪1,452, with separately entered ₪1,000 capacity; working-spouse/allowance component two points nominal ₪5,808. These source illustrations are not complete published tax assessments.
- The clean ₪29,040 equality branch suppresses section 38 fractional credits and withholds base/capacity determination. It does not exclude the registered spouse’s own income automatically.
- Half-point annual handoff: constructed ₪216,000 income, ordinary calendar ₪6,534 and standard pension credit ₪2,851.80 produce ₪21,754.20 income tax after the additional nominal ₪1,452. The separate source’s ₪1,000 capacity is not another claim.
- Constructed marriage calendar: six selected months at 2.25 and six at 3.25 produce 33 point-month equivalents, 2.75 annual-equivalent points and ₪7,986 nominal. Annual use produces that same calendar credit with zero extra family-credit line.
- Editing the source calendar invalidates and blocks the annual result. Own youth turning 16 produces one point; turning 18 produces zero in this category. The 25%-of-partner equality passes the arithmetic and one shekel below fails, with no registration decision.
- Property evidence explicitly distinguishes the same original asset from replacement/inherited-cash purchases. The family form filter returns seven relevant cards, not the whole finder.
- The actual calendar CSV download was opened and inspected. No duplicate DOM IDs or browser errors were found; the salary baseline remains ₪13,404.
- Desktop, 390px and 320px screens were checked. The narrow calendar uses two columns to keep numeric point values intact. Proof images are retained in the task visualization directory.

The inventory remains **581** captured entries with explanations: **57 limited numerical**, **320 workflow** and **204 reading-only** classifications; **29 reading paths** and **100 form/service cards**. All comprehensive legal, regulations and effective-date reviews remain pending. The full user goal remains active.
