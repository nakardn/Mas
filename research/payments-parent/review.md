# Payments, collection and foreign-credit review

Checked 6 November 2026. This is a bounded source and implementation review, not comprehensive legal certification.

The parent read the complete structured text for the 69 newly explained provisions (41 collection and 28 treaty/foreign-credit entries), plus the relevant existing 187/190A context. The parent rendered and visually read reference-PDF pages 146–156, retained here as law-146.png through law-156.png. The previously explained 190A is present in the source inventory; it is not a missing provision. All 101 captured Part XIV entries now have scoped explanations. Earlier explanations are not claimed to have undergone a new comprehensive review.

Primary reference: https://www.btl.gov.il/Laws1/00_0103_000000.pdf, 165 pages, 2,823,399 bytes, SHA-256 6deb4dc4ee99460cbdc6d468618169db411812847bb23ee653ad6cce6b14b815. Captured structured source remains Wikisource revision 3080806; the hosted consolidation includes June 2026 amendment 292 but has stale/ambiguous clauses and footnotes. Direct enactments, complete regulations, treaties, case law and historical/commencement reconciliation remain unfinished. Every comprehensive coverage flag remains pending.

## Official corroboration and source boundaries

See ../foreign-credit-agent.md and ../foreign-credit/sources.json for four captured original official PDFs, exact byte hashes and bounded read pages. See ../collection-agent.md and ../collection/sources.json for the waiver procedure, observed provider notice, reused payroll booklet and annual guide. The foreign manifest paths are relative to its directory; the collection manifest explicitly uses repository-root paths. Tests verify all eight recorded files. These are deliberately bounded reading claims.

In addition to the ordinance pages, the parent visually inspected foreign-credit/annual-guide-085.png, circular-16.png and circular-18.png, and collection/guide-121.png and payroll-15.png. The annual-guide example is PDF page 85 / printed page 83; the allocation example is PDF 121 / printed 119. The provider notice was read through the normal browser because direct HTTP returned 403; its observed state is preserved by the researcher.

## Arithmetic and legal distinctions

The 2025 published individual example supplies domestic salary 100,000, foreign salary 50,000, ordinary Israeli tax after personal credits 14,230 and foreign tax 20,000. MAS independently calculates 14,230 × 50,000 / 150,000 = 4,743.333333333333. The guide prints 4,743 and 15,257 excess; the ledger retains full precision. It does not reconstruct the supplied Israeli tax from a guessed profile. The relevant ratio uses all ordinary taxable income including the basket, and ordinary Israeli tax after personal/before foreign credits. Special-rate tax, additional tax and other coordination remain outside the component.

Circular 26/2002 page 16 expressly applies FIFO and requires use in an available year. Old eligible excess in the same taxpayer/source basket is used before current foreign tax. Origin years never reset. Opening amounts must already be independently eligible and indexed to the target-year end; the model performs no index lookup or reconstruction of missed prior usable years. Five following years allow a 2020 cohort in 2025 but exclude it in 2026. Changing the UI year clears all supplied opening balances to avoid relabelling origins.

The circular’s historical page 18 illustrates 32,400 old indexed excess, 25,200 cap, 7,200 old residual and 21,000 new current excess. Its old 36% company rate is not a current company fixture. The printed parenthesis 25,000−21,600 conflicts with the preceding 25,600 and stated 4,000 result. Referenced appendices A/B/C are absent from the captured 22-page PDF. Both limitations are visible. Forms 1324 and 1323 are actual 2025 annexes revised January 2026; filenames do not establish a 2026 form. No 2026 annex was verified, and that target year is preparation only.

The debt illustration first clears the 2023 2,500 balance and applies 7,500 to 2024’s 11,500 snapshot. Exact principal allocation is 7,500 × 10,000 / 11,500 = 6,521.739130434783, whereas the guide rounds the share to 87% and prints 6,525. MAS keeps exact proportions. The guide combines interest and indexation; the default equal split (250/250 and 750/750) is explicitly constructed. The tool requires separate verified amounts for a real review. Taxpayer oldest-year order is not the withholding-agent rule or the statute’s default capacity. Specific applicable year instructions and other charges/costs are excluded.

## Preserved discrepancies and unfinished work

- Structured 187(d) says 59A(a); PDF page 146 says 159A(a). Historical footnotes on that page are not a current interest-rate table.
- The raw 191 deficiency definition expressly distinguishes returns from 2029; the consolidation can obscure that future boundary. No current penalty engine is inferred. Its ruling cross-reference also needs reconciliation.
- Captured 188 amounts labelled 2016 are not verified 2026 amounts. No 188 calculator is provided.
- The April 2026 payroll table gives 195B amounts 600 / 6,000 and 195J amounts 5,950 / 59,500 / 29,750. The notice/demand-date provisions select the applicable amounts; these reference rows alone establish no duty, breach or final penalty. One research manifest shorthand says 195I, but the rendered table and product correctly identify 195J (Hebrew 195י).
- The October 2026 provider notice separately confirms the 600 no-activity branch; it concerns licensed providers and is not an ordinary individual-return rule.
- The 3 February 2025 waiver procedure supersedes the 2011 instructions. Written reasons/evidence, actual authorized decision and its implementation remain separate. A request generally does not suspend collection. Officer monetary tables on pages 5–8 were not audited.
- The guide’s 0.2% weekly charge cites the separate Tax Law (Late Payment Penalty), 1980. It is not the 190 advance formula.
- The temporary warning-first provision requires actual commencement/extension history; no automatic current entitlement is asserted.
- Section 199’s qualifying federal-state/regional income taxes are distinct from excluded municipal levies; translated local-tax shorthand must not erase that distinction.
- Refunds, payment timing, treaty limits, indirect corporate credits, controlled-business losses, pension and special-rent routes, waiver consequences and correction powers remain guidance. Captured section 212’s reference to 136 requires historical/cross-reference reconciliation.

Neither component classifies residence, source, eligible foreign tax, a breach or intention. Neither certifies tax, carry-forward, enforceability, debt, interest accrual, deadline, waiver, settlement, actual posting or refund. No real election, report, claim, financial instruction or payment was made.

## Verification and remaining inventory

422 automated tests pass, including 18 new tests. Browser QA checked published and constructed credit examples, year/confirmation clearing, invalid income, debt rows and invalid duplicates/overpayment, reset, responsive results at 390px/320px, unique IDs, unchanged 13,404 salary, empty error console, relevant form/preparation routes and real CSV downloads retaining full precision. See ../../QA.md.

The library now has 531 expanded explanations, 534 section notes, 24 reading paths and 87 form/service cards. Part XV has 23 entries awaiting expanded guides; Part XVI has 23 further entries; four schedules also need scoped explanations. Complete applicable calculations and all comprehensive legal reviews remain unfinished. The original full-ordinance goal remains active.
