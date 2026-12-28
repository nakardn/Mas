# Indexation, rounding and the freeze · 8 November 2026

This increment adds four selected120Bcomponents and preserves the original salary presets. It does not close the full Ordinance goal or comprehensive legal, regulatory or effective-date reviews.

## Actual authority checked

- Official-hosted Ordinance PDF7 and118 were rendered/read: section1’s CPI/published-index period-boundary definition,120B(a)ordinary January adjustment,120B(b)allowance-point agreement, rounding authority,2025–2027freeze and2028restart from the unrounded2024base using the2027change only.120Adefinition context was read separately in the retained structured text; complete modern category/cross-reference review remains pending.
- The actual three-page1986Rounding Order was retained fromBTL. All text was read through official web extraction; pages1–2were rendered and visually read. Clauses1–13give category-specific steps and half-up thresholds;14is a historical1985conversion;15preserves the unrounded next adjustment base;16repeals the old order;17commences1January1986. The fine profile under13is rounding-only; no120Bfreeze is inferred for188.
- Actual enacted Gazette3511,PDF4/printed416was rendered/read. Act288clause5widens the relevant121brackets;6applies from1January2026to income then onwards;7deems the specified amounts adjusted January2024bases for120B(e). The tool applies a supplied replacement from2026, not retroactively to2025.
- Official2026Tax Authority payroll PDF4,10,12text corroborates the separate amendment,228000/301200annual boundaries and242monthly credit-point value. Official2025annual guide PDF98corroborates the prior193800annual20%boundary. The example explicitly assumes that rounded old amount as an unrounded starting illustration; it does not reconstruct an unknown hidden base.

Exact source URLs, byte counts, hashes, read scope and unresolved items are in `indexation/sources.json`. The new rounding-order PDF and existing Gazette are served locally as evidence. No real2027CPI is invented.

## New routes

- `#year-end/indexation/rounding`:13selected order profiles. Enter an established amount in its actual statutory units; choose the applicable rounding profile. The model uses exact positive rational arithmetic, including six-decimal input boundaries, and retains an exact numerator/denominator trail. It does not infer eligibility or an updater from a monetary amount.
- `#year-end/indexation/ordinary`: generic applicable ordinary January CPI ratio applied to the actual unrounded base before rounding. The next base remains the adjusted unrounded amount. This is not a2025–2027freeze override or arbitrary historical/future legal-year reconstruction.
- `#year-end/indexation/freeze`: ordered2025–2028trail with continuous same-base CPI pairs, explicit2026substantive replacement and scenario-only future values.2028uses only the2027ratio on the relevant unrounded/deemed2024base; skipped2024–2026changes are not compounded into a catch-up increase. No actual future threshold is issued.
- `#year-end/indexation/allowance`: actual agreement/month evidence under120B(b), distinct allowance point and selected2026freeze. The ordinary reference is explicitly unapplied, not an increase in salary credit points.

The thirteen steps are120,12,1,1200,120,10,12,10,1,120,12,1200,10for order clauses1–13 respectively. Later category/cross-reference amendments and statutory periodic units still need independent establishment. Donation and other updaters are not automatically generalized from these profiles. Display approximations never drive rounding or the next base; high-precision approximations and exact fractions are available in the trail/CSV.

## Verification

38new focused tests cover all13halfway profiles, just-below versus exact-half boundaries, zero/exact multiples, fractional precision at large amounts, exact unrounded carry, the consequence of incorrectly reusing a rounded base, decreasing supplied ratios, freeze and2027-only restart,288effective/deemed-base coordination, no2025retroactivity, actual-versus-future scenario guards, continuous CPI/rebasing conditions, excluded fine updater, actual agreement/month/year gates, invalid magnitudes/precision, CSV safety, non-actions, routes and immutable source hashes. The complete suite passes1,360tests.

Browser checks:2909.999999rounds to2904while2910rounds to2916under the credit-point profile; changing examples clears results/confirmations.2903.7×103/100gives2990.811before rounding and2988display; next base visibly remains2990.811. Reset clears confirmations/result. The freeze default holds2904for2025–2027then produces hypothetical2988in2028from only the2027ratio. The amended-bracket illustration gives193800,228000,228000,hypothetical234840; future records-mode calculation is rejected and no stale result remains. Selected2026allowance100.4gives100frozen versus103unapplied reference. CSV download completes.

At320×740,the document width is305px; the520pxdata table stays inside its187pxkeyboard-focusable scroll container. Chart labels were enlarged/abbreviated for mobile, with full values in the table and an explicit note; the visual result was inspected. The viewport was reset. Desktop calculations and exact-base presentation were inspected. The private production site requires sign-in in this browser session; native deployment success remains the production publication evidence.

## Inventory and remaining work

The inventory becomes118limited-calculation-backed /334workflow-backed /129reading-only entries;54reading paths;198destinations(92calculation /97preparation /9forms),196provision-linked routes and17directory pages. All581entries retain explanations; comprehensive legal/regulatory/effective-date review remains pending. Actual CPI/cutoffs/rebasing, historical hidden bases, complete category/period modernization, all separate amendments/other-law updaters and the rest of the Ordinance remain active work. A limited component is not a completion certificate.
