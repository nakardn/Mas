# Foreign-tax credit research — 6 November 2026

Bounded primary-source review for sections199–210 and resident-worker foreign income. Four exact original official PDFs, SHA-256, actual version/year and deliberately limited read scopes are in `research/foreign-credit/sources.json`. Current structured statutory sections199–210 were read; parent separately compares the official consolidation. This is not a full treaty, current-case-law, regulations or all cross-border relief audit.

## Ordinary individual ceiling: verify the tax base before multiplying

Section204(a),(c), circular26/2002 pp12–13 and the current official2025 annual guide PDFp85(print83) give:

`ordinary basket cap = foreign ordinary taxable income in that source basket / all ordinary taxable income (including foreign) × Israeli income tax on all ordinary income AFTER personal credits and BEFORE foreign-tax credit`.

Do not use tax before credit points/personal credits, the marginal rate, foreigngrossproceeds, net foreign cash after foreign tax, total ordinary+special-rate income, or an assumed 25% rate. Section199's source income is after permitted Israeli deductions/losses; section206 bars deducting the foreigntax itself in arriving at that income. Residency, source location, legal basket grouping and Israelitax calculation remain separate classification tasks.

The special-rate branch204(b) uses the Israeli tax on the relevant special-rate same-source income, rather than the ordinary average-tax ratio. This can be an independently supplied cap for a narrowly verified special basket; it does not authorize combining ordinary/special/capital/foreign-company income automatically. Municipal taxes, penalties/interest, voluntary/nonfinal payments, tax on Israeli-exempt income and treaty-impermissible payments are not eligible merely because a foreign agency called them tax. Current guide additionally lists citizenship-only, GST/digital-turnover, purchase/local, health and trade taxes. Caution: its abbreviated exclusion of 'local tax' must not be used to override section199's express inclusion of qualifying federal-state/regional taxes and exclusion of municipal taxes. Identify the actual levy, not a translated name.

## Independent current published fixture

Official2025 guide PDFp85(print83), rendered/visually checked:

- Domestic salary100000; foreign salary50000; all ordinary income150000.
- Foreigntax20000.
- Supplied Israeli tax after personal credits14230. Do not recompute14230 from guessed age/points/pension facts.
- Ratio1/3; exact cap4743.333333333333.
- Exact current credit4743.333333333333; exact excess15256.666666666666.
- Guide prints whole-shekel4743credit/15257excess. Tests should acknowledge the publication rounding while retaining unrounded arithmetic internally.

The guide is for2025, even though returns are filed during2026. It is not an independently verified 2026 full-year salary-tax fixture.

## Five-year excess and FIFO: old before current

Section205A(a) limits ordinary excess to the same foreign-source basket during the **five following tax years**, indexed from the end of origin Israeli tax year to the end of use year. Circular26/2002 p16 says explicitly FIFO: oldest excess in the basket first. It also says a usable year's credit cannot simply be skipped and pushed forward, and excess belongs to the same taxpayer rather than being transferable to another person/company.

Current2025 forms1324 and1323 footnotes admit unused2020–2024excess, confirming that origin2020remains within the five-following-year window for2025. For2026, a general arithmetic cohort window would be2021–2025; no2026annualform was verified here. Eligibility of an actual cohort and index factors must be independently established. An amount still present in a user's spreadsheet is not proof that it survived failure to use in an earlier usable year, refund, waiver or other exclusion.

**Do not implement current-tax-first**. Circular26/2002 pp17–18 historical example corroborates old-before-current: in2005the example's old eligible portion21600 is indexed by150/100 to32400; cap25200 uses25200of that oldcredit and leaves7200oldcredit. Current-year foreigntax21000all remains as a new excess cohort. A separate old4000component remains in the royalty-onlybasket and is not silently combined. This example uses historical36%corporate rate and special205A(b)source reopening; it is useful as a FIFO arithmetic fixture only after explicitly supplying the verified cap and eligible cohort, **not** as a current corporate/treaty/basket-eligibility fixture.

An ordinary cohort model can require each opening balance already indexed to the targetyear, sort originyears oldest-first, reject duplicate or out-of-windowyears, consume the supplied cap using oldcohorts before current eligibleforeigntax, and preserve unused amounts with original originyears. It must not reset an oldremainingbalance's five-yearclock merely because it was used/partlycarried in a later year. The current eligibleforeigntax remainder forms the currentyearcohort; eligibility/certification remains external. Exempt/voluntary/waivedforeigntax is not an eligible new excess.

205A(b) can reopen the **loss-origin** basket for part of excess created when a foreignsource loss offsets a different foreignsource. That is a separate classified cross-basket exception; do not generalize it into free netting of all foreigntaxcredits. Keep it outside the ordinary model or accept only an already independently approved allocation.

## Payment timing, changes and employee cases

Section207B ordinarily links credit to foreigntaxpaid within24months after the relevant Israelitaxyear end; later payments use the paymentyear same-source framework. The current statute additionally has its specific unpaid-profits/CFC exception; the2002circular predates that modern wording. A numerical model should not calculate statutory payment deadlines or silently move a latepayment into an earlier year.

Section207C addresses employment treated as Israeli-source **only** by4A(b)(1), for the specified public/government-type employer circumstances. It treats that income and foreigntax as foreign for this credit system. It is not a credit for every Israeli employee abroad; actual source, employer and residence remain external.

Section207D's controlled-business-loss restrictions, indirect corporate/dividend credit203/207/207A, trusts/CFC/professional companies, nonresident currencies, foreign-pension9C,15%foreignrent122A and elections/waivers need separate routes. In particular1324footnote7 confirms15%foreignrent gets no foreigncredit; the ordinary-rent option is distinct.

Current1324 and1323 both declare that changes/refunds of earlier claimed foreigntax must be reported. Circular26/2002p8 likewise requires notice of every foreignchange/refund affecting finaltax. Section210's special reassessment/correction period operates from relevant Israeli/foreign assessments, changes and decisions; do not claim a final refund or generate a deadline from an amount change alone. Under208waiver,205Acarry is also unavailable; do not treat waivedcredit as future excess.

## Forms and source limitations

-1324: actualtaxyear2025, revisedJanuary2026; individual1301/trust1327 annex. Two complete pages read and visually inspected. It asks for income categories, separate spouse information, country, actual eligibletax/evidence, oldexcess, refunds and distinct foreigncompany fields. Noautomaticfield mapping is justified for those specialpanels.
-1323: actualtaxyear2025, revisedJanuary2026; company1214annex. Two complete pages read. Ordinary23%corporate buckets, indirectdividend/incentive/CFC/professional panels and refund declaration are distinct from an individual's204averagecap. Noordinarycompany23%finaltax assumption should be imported into the individualmodel.
-Circular26/2002: dated31December2002,22pages in capturedofficialPDF. It references appendicesA/B/C but those appendices are not present in this22-page capture. Bounded read scope is recorded; obsolete corporate rates/older capital-market categories must not become current defaults.
-Confirmed historical source arithmetic typo onp18: the remaining royalty-only4000 is printed with the parenthetical subtraction `25,000 - 21,600`, which would be3400; the preceding computed totalexcess25600gives4000. Do not copy that parenthetical as a numeric fixture. The main indexedFIFO32400→25200→7200 sequence itself is internally consistent.

All recommended calculations are scoped arithmetic from externally verified facts, not residency/basket/treaty eligibility, a certified loss/credit balance, full final tax, refund approval or submission. No personal data, reports, elections or tax payments were transmitted.

## Payment-year check under §207B

The foreign-credit workspace checks the ordinary calendar-year payment rule for 2024–2026. The admission window is measured from the end of the Israeli tax year, and a payment on the last day of the 24-month period remains in the original-year review. A later payment goes to payment-year review against Israeli tax on foreign income from the same source. The worksheet requires a verified payment-to-income match and excludes the undistributed-profits exception, special assessment periods and unresolved adjustments. It does not determine the amount of credit, a carry balance, an appeal or a filing date. The Ordinance reader, tool finder and rental comparison link directly to the payment check. [Government international taxation report, current-law discussion](https://www.gov.il/BlobFolder/reports/committees-reports/he/IncomeTax_intanational-tax211121.pdf) · [Ordinance §207B](https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=155)
