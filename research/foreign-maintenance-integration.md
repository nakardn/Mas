# Foreign-judgment maintenance deduction — 8 November 2026

Added the selected2026section20Bmonthly component and optional simple ordinary-earned-income comparison. This is partial implementation; the whole Ordinance goal remains unfinished.

## Primary source review

The four-file hashed manifest is research/foreign-maintenance/sources.json. Actual official OrdinancePDF37, official hosted one-page1982regulation and TaxAuthorityApril2026payrollPDF15were rendered/read. Official2025annualguidePDF92/printed90was read for the distinct judgment/residence summary. The current official2026payrollPDF was independently opened on the web; retained bytes match the already capturedApril2026source. The regulation was newly retrieved from BTL, retained at dist/legal/evidence/maintenance-regulations.pdf, and visually inspected.

The regulation defines a monthly payment band: the portion above the lower amount, excluding the portion above the upper payment amount. Its printed historical nominal6000/12000figures are not used as current presets. The actual2026TaxAuthoritytable explicitly supplies6660/13320permonth. Regulation2has its own July-index comparison and nearest10rounding rule; no assumption that all amounts follow120Bfreeze and no future amount projection is made.

## Model and boundaries

Requires an individual Israeli-resident payer, nonresident recipient(s), a competent foreign judicial judgment covering the payments, and payer nonresidence when the judgment was given. Unknown facts block calculation; supplied failed conditions do not produce a deduction. No court recognition or residence is adjudicated. One payer's covered payments are aggregated within each month, not granted separate bands for transfers, aliases or judgments. Multiple-judgment legal scope/allocation remains independently reviewed.

Exactly twelve ordered months are required, including zero months. Each partition is: lower band=min(paid,6660), selected deduction=max(0,min(paid,13320)-6660), excess=max(0,paid-13320). Annual totals preserve all payments. Unused limits are not moved between months; the79920maximum is only the sum of twelve fully used bands. Arrears, lump sums, advance payments, uncertain month assignment, FX, part-year residence and other-year limits are not calculated or silently spread across months.

Optional tax comparison uses the existing verified2026ordinary-earned-income tax function, full-year established points and the3%surcharge where applicable. It excludes pension/donation/foreign-credit/locality/special-rate/dependent-relief interactions, reduces the ordinary base no lower than zero, caps credits independently before/after, and creates no carry-forward for unabsorbed amounts. It is not a full annual assessment, net-pay forecast or refund calculation. No automatic import into the annual ledger occurs; product copy requires reconciling the deduction once in the full return.

A separate inventory wording error was corrected: missing section27Awork concerns replacement real-estate rights under the cited LandTaxationLawchapters, not generic equipment replacement already covered by27. This correction does not claim a27Acalculator.

## Verification

All1195automated tests pass, including24new focused tests: threshold equality, monthly cap, no annual pooling, history-dependent annual result, fractional conservation, each substantive/evidence condition, unknown facts, invalid inputs, rate-band crossing, credit capacity,3%surcharge, zero base/unabsorbed amounts, immutability, CSV, route and four official source hashes.

Browser verified: payments5000/10000/20000yield35000paid,18320withinlowerbands,10000deduction,6680abovecaps. Optional235000→225000ordinaryincome,2.25points, gives30628→27858tax and2770difference. Unknown judgment-time residence blocks calculation; edits clear results; reset returns default mode. CSV download completed. At320px viewport document305px/workspace263px; actual two-column monthly inputs inspected and readable. No horizontal document overflow observed.

Inventory now106limited/332workflow/143reading-only,49reading paths,177destinations(74calculation/94preparation/9forms),111formcards. Comprehensive legal/regulatory/effective-date review remains pending for all entries. No approved deduction, court finding, assessment, insurance change, filing, carry-forward or refund is issued.
