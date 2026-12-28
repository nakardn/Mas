# International, family and early trusts comparison

Checked 7 November 2026. This batch covers exactly the middle forty entries of internal `part-04`: `law.entries.filter(e => e.partId === 'part-04').slice(40, 80)`, from section 66 through section 75יא. The forty records contain 137 named comparison units. Thirty-seven records are substantively aligned with the retained official-hosted consolidation; three record specific differences. No record is a certificate of current governing law or a comprehensive review.

## Evidence and method

The complete captured text of every target entry was read against the actual printed official National Insurance-hosted Income Tax Ordinance, supported by its retained page extraction. PDF pages 65–80 were freshly rendered and visually inspected. The target operative text occupies pages 67–79; the other pages establish surrounding boundaries. The actual printed repealed groups for 66ב on page 68 and 68 on page 70 were seen. No missing historical enactment was reconstructed.

The official PDF is the unchanged retained 2,823,399-byte original, SHA256 `6deb4dc4ee99460cbdc6d468618169db411812847bb23ee653ad6cce6b14b815`. It is a consolidation hosted by an official body, rather than an independently reconciled Gazette amendment chain. The unofficial structured snapshot is Wikisource revision 3080806. Whole-file hashes identify the copies, not a review of all their contents. `sources.json` records sizes, hashes, original URLs, capture provenance, precise reading scopes and nineteen visual proof files. `reviews.json` hashes both the text and HTML of each reviewed entry.

The full forty entries were compared for operative paragraphs, nested thresholds and conditions, definitions, formula bases, timing tests, cross-references, delegated powers and inactive slots. The scope includes separate spouse assessment and all child-credit bands, overseas work rule-making, Israeli holding-company qualification and cessation, nonresident representatives and transport, foreign journalists/athletes, complete CFC and foreign professional-company provisions, and trust definitions through foreign-beneficiary-trust cessation. Grouped checks name the constituent paragraphs and conditions rather than pretending each grouped record is a separate completed legal research project.

## Differences between the retained copies

1. **66:** the snapshot calls 66(c)(4)(d) and 66(c)(5a) expired; the print calls them deleted and footnotes 50–51 identify their former 2022–2023 period. The snapshot also repeats the birth/majority-year definition after the inactive 66(c)(4) slots. Both copies keep the disputed slots inactive. These observations do not change the current child-credit band arithmetic.
2. **75ב(a)(9):** the snapshot retains the former treaty-state/agreement definition names with a deleted marker. The print has only a repealed marker. Neither supplies an operative definition in that slot.
3. **75ג, foreign-resident definition:** snapshot deleted versus print repealed. This is a historical-label discrepancy, not permission to revive a definition.

The snapshot includes editorial publication notes not printed as operative text in 67א, 69, 75א and 75ב1. In particular, 75א includes lodging/meal summaries and amounts for 2024–2027 derived from named regulations. This comparison verifies the parent provision, not those regulations or the annual annotated monetary values. These notes are identified in the entry records and do not count as additional operative paragraphs proven by the PDF.

## Ambiguities shared by both copies

The reference to subsection **(c)** in 75ב1(f)(1)(a) appears in the printed page 74 as well as the snapshot, although the first-stage deemed charge is in subsection (d). Likewise, both references to **(d)(1)** in 75ח1(i) appear in printed pages 78–79; (d)(1) concerns notification while the distribution-charge paragraph is (d)(2). These are observations and outstanding interpretation issues, not differences between the copies. The statute text must not be silently corrected.

The older `foreign-settlor trust` label in the 75ג definition points to 75ט, whose operative heading and tests concern a foreign-residents trust. Both copies preserve this distinction. The source label alone must not determine classification.

## Selected current transition check

The official Gazette version of final Amendment 272 was rediscovered through a current official-government search. The unchanged official source previously captured on 6 November 2026 was reused. Its actual rendered pages 2–4 were read for sections 1–3 and 12–13: section 1 changes the adaptation-year references in 14, including the foreign professional-company reference; sections 2–3 change later trust notification provisions outside this target batch. The 1 January 2026 newcomer cohort in section 12(a), annual-return commencement in section 12(b), and existing-trust notification transition in section 13 are distinct. This narrow scan does not complete a section-by-section amendment chain, or establish an actual filing date for any user.

Existing CFC, trusts, family and cross-border research served as locators and product-impact context. Their older circulars, current forms, regulations and numerical examples are not newly represented as fully re-read here. In particular, the 2016 trust guidance cannot establish an unqualified reporting exemption for a 2026 newcomer. Current official policy search also identifies Circular 04/2026 on Form 150; that discovery does not certify every online form or reporting route.

## Effect on the existing tool and unfinished work

No production file was changed in this research-only batch. The three copy discrepancies do not substantiate a payroll, child-credit, thirty-percent distribution-component or twenty-five-percent designated-income arithmetic change. The two cross-reference ambiguities already disclosed by the CFC and trust guides remain unresolved. Preserve their disclosure and keep the two relatives-trust worksheets separately scoped; they do not establish status, make an election or calculate final liability. No new exemption or deduction should be inferred from a heading, an inactive slot or an editorial publication note.

Every comprehensive legal, effective-date and subordinate-instrument flag remains pending. Outstanding work includes complete enactment and historical amendment chains, commencement/savings, all applicable orders and regulations, treaty interaction, judgments, special-profession classification, indirect ownership and rights tracing, trust residence and changes, foreign credits, losses, newcomer cohorts, prior elections, actual reporting obligations and integrated final tax. No product tests, Git operations, deployment or publication were performed by this batch.

## Reproduction

Run `node research/legal-review-international/build-records.mjs` to regenerate the forty JSON records and evidence manifest from the retained unchanged originals and existing proof images. It checks exact target ID order, hashes every reviewed text/HTML and hashes each cited source/proof. The result is 40 entries, 137 comparison units, 37 aligned and 3 difference records, with 19 proof images.
