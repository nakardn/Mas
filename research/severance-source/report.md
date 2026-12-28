# Ordinary retirement-grant exemption — selected source research, 7 November 2026

This is bounded research for a section 9(7A)(a) worksheet, not a complete section review, current-law certificate, payroll instruction or tax election. It does not calculate a person's labour-law severance entitlement.

## Actual sources read

1. Retained official-hosted Income Tax Ordinance consolidation, PDF19–20: section9(7A)(a)(1)–(2), the distinct continuity and already-taxed-contribution limbs, death limb, abnormal-raise discretion and part-time salary provision. This is the existing BTL reference with its documented version limits, not a newly reconciled full enactment chain.
2. Official current Form161, six physical PDF pages, form marked January2024 on first page. Actual PDF3–6 read and rendered: employee choices/declarations, employer instructions/conditions and notes7–10,13,17,25,28–30. The form's four numbered form pages are followed by two explanation pages; use physical PDF6 for note28.
3. Tax Authority30December2018 general instruction invoking Director authority for increased exemption: actual one-page official PDF downloaded, extracted, rendered and read.
4. Tax Authority19April2023 new161 employer instruction: selected PDF2 and4 visually read. It supplies a useful salary example but historical effective-date/old ceiling details must not be treated as current. The current form's employer-route conditions are not identical to that older instruction.
5. Tax Authority2025 annual guide, physical PDF34/printed32: ordinary/death exemption and selected spreading orientation; actual page read/rendered. This corroborates the2025 ordinary annual ceiling of13,750 and the150% administrative practice.
6. Tax AuthorityApril2026 payroll booklet, physical/printed PDF13: exact ordinary grant ceiling13,750 per working year, and distinct death-grant ceiling27,520; actual page read/rendered.

All PDF/page proof file hashes and URLs are in `sources.json`. Direct official PowerShell downloads succeeded for the three new PDFs. Web open returned403 for the2018 and2023 instructions, but that was a reader failure, not a failed original-byte capture; direct official Form161 also parsed in web reader. Other source bytes are reused from the existing retained captures, not claimed as newly downloaded.

## Law and administration have distinct roles

Section9(7A)(a)(1) gives exemption for a capital grant received due to retirement up to one month's salary for each working year, based on the last salary, and empowers the Director to exempt some/all excess having regard to service, salary, employment conditions and retirement circumstances. Clause(a)(2) limits this to the annual ceiling for each year and a proportionate amount for a partial year. The displayed2026 consolidation has13,750 with a2026 adjustment footnote.

The2018 instruction delegates the increased calculation to an employer responsible for calculating the exemption, up to150% of the last monthly salary or the statutory annual cap, whichever is lower, subject to the prescribed161 conditions. It expressly seeks to avoid a separate assessing-office visit for ordinary qualifying cases. It does **not** apply to a controlling holder as defined by32(9), or a relative as defined by76(d) of the employer or a controlling holder; those recipients are directed to the assessing office. Do not describe150% as the literal base formula in the law or demand individual approval in every ordinary delegated employer calculation.

Current Form161 note28 makes the maximum exempt grant the lesser of (1)1.5×last monthly salary capped by the ordinary annual ceiling, multiplied by the work period, and (2)the grants reported in A9. Employee B1 choices and employer/assessor instructions remain independent of displaying that maximum. The employee may withdraw without using some/all exemption; taxable treatment then follows the actual choice and instruction.

## Input definitions

- Work period: current161 note7 says actual days employed from start to retirement, net unpaid leave, divided by365. Do not replace this with whole calendar years or automatically round down. Notes8 and9 require separate evidence for discontinuity, reduced salary and changed work extent. Exact dates/inclusion of borderline days must be reconciled to the employer's record; a calculator can safely accept the already established actual-day count.
- Salary for this purpose: note9 defines employment income excluding expense reimbursements and company-car use value. This is not automatically insured salary or the labour-law compensation-liability salary; the form has separate fields for those bases.
- Last monthly salary: note10 is the last **full** month before retirement; for nonmonthly pay use the average over the preceding12months or actual employment months if fewer. The2023 instruction PDF2 gives an explicit example: retirement15February2023 uses the full January2023 monthly salary. Do not use the short final February payslip or call this an official money-calculation example.
- All ordinary grants from that employer/period must be included across direct employer and relevant funds; note13 includes untaxed-at-deposit compensation contributions and relevant top-ups. A9 excludes the separately reported already-taxed-at-deposit payments A10. Prior conversion into pension is separately A11. Do not add A9+A10+A11 and apply note28's ordinary exemption to the combined total.
- Note17 includes payments incidental to retirement such as sick-leave redemption, adjustment grants, excess-service-year grants, notice-related compensation and specified top-ups. It explicitly excludes vacation redemption and noncompetition payments from this retirement-grant category. It does not establish the treatment of every disputed notice payment: actual classification must be independently established.
- Section9(7A)(c) lets the Director disregard an unreasonable last-minute increase designed to enlarge exemption. Section9(7A)(d) supplies the full-time salary treatment for years worked full time when the final salary was for part-time work. A one-salary worksheet must exclude or externally reconcile these cases, not multiply the reduced last salary across all historical years without review.

## Current employer instruction route: do not certify it from arithmetic

Form161 physical PDF4 C1B has seven cumulative conditions, including: relevant payer-code4/6 funds under one managing company; no controlling holder/holder-relative; specific death conditions; no tax previously charged on the listed employer compensation contributions; all B1 requests within supplied maxima; no B2 additional spreading or compensation-continuity request; and specified B3 declaration conditions. C1A is a separate default-pension-continuity route. If neither route applies, C2 directs assessing-office instructions; absence of instructions can mean withholding without applying the ordinary exemption on a direct employer grant. The source does not make a numerical worksheet an instruction to pay tax-free.

The current form differs from the older2023 employer instruction in ordering and content of C1B conditions. The current form is the operational reference in the UI; old instructions remain explicitly dated and not silently treated as interchangeable.

## Important separations and limits

- Death grants use a different two-month salary limb and27,520 cap in these years, not2×13,750. Exclude from the ordinary worksheet.
- Already-taxed-at-deposit amounts and their gains, pension conversion before retirement, continuity/default-continuity, withdrawal/reversal and previous employers/overlapping exemptions need separate treatment.
- Exempt withdrawal reduces savings and can reduce later pension exemption: Form161 B1(c) explicitly explains both. The existing section9A basket tool requires selected/indexed relevant grants, so do not automatically import an unindexed new grant as its indexed statutory offset.
- Taxable ordinary excess enters ordinary rates; it is **taxable income, not a flat tax bill**. Actual spreading, credit capacity, other income and withholding require the relevant year/approval and separate computation.
- No exhaustive final-amendment chain, subordinate-instrument review, judgment review, individual eligibility, employer approval, actual withdrawal, exemption election, deadlines, final tax or NI treatment is established here. Preserve comprehensive review flags pending.

## Test-case guidance

There is a published salary-definition example (January preceding15February retirement) and published formula/table evidence, but **no independent official money example of the new ordinary grant formula was found/read here**. Money cases constructed from the verified formula must be labelled constructed arithmetic, not official examples. Meaningful cases include small actual grant; salary below cap; salary above cap; partial-year actual days/365; multiple direct/fund amounts sharing one exemption; choosing a smaller exemption; and rejecting unsupported death/continuity/already-taxed/status cases rather than returning false precision.
