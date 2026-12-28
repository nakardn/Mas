# Section-by-section source evidence — 6 November 2026

This increment turns the research inventory into an inspectable source-comparison track in the Ordinance reader. It does not declare all581 provisions legally verified or complete the unchanged full-Ordinance goal.

## What was actually compared

The whole captured PartII batch is covered:2,2A,3,3A,4,4A,5,6,7,8,8A,8B,8C (Hebrew identifiers are preserved in the data). Research records are in `legal-review-charge/`, `legal-review-source/` and `legal-review-timing/`. Each has original-source inventories, rendered proofs, a report and dedicated section records. Across13 records there are108 named clause checkpoints:46charge,28source and34timing. The review compared operative wording, conditions, cross-references and source/deletion annotations, not merely a shared general principle. Source versions and actual reading scopes are retained; hashing an entire file does not claim whole-file reading.

Three records have source differences.2(10) has literal reading-copy`לא הוצא` versus referencePDF`לא מוצא`; no substantive effect is inferred.3/3A retain deleted-slot/definition markers absent or grouped in the referencePDF; these are historical presentation differences, not proven missing operative rules. Other annotation differences are kept in aligned records, not mislabeled as live textual conflicts.

The actual final132 insertion of4A and its commencement/application clause, the Gazette1892 lottery-source addition and distinct July2003 application, and the DesignsLaw2017 tax insertion/commencement were checked within their stated scopes. Section5’s original132deletion versus retained current wording remains a historical-chain gap. Circular07/2017’s corporate-shareholder statement is explicitly historical and differs from both captured current statutory definitions. Circular2/2022’s April2024 update, reserve-benefit notice and Form2604’s actual July2021 revision are supporting evidence, not substitutes for final legislation or a comprehensive temporal chain.

No comprehensive legal, effective-date or regulations flag is promoted. Full amendment chronology, original/historical reconstruction, regulations/orders, treaties/judgments, actual classification and complete relevant computations/workflows remain unfinished.

## Reproducible evidence inventory

`node scripts/build-legal-evidence.mjs` rehashes all original/proof inputs, checks the13review identifiers against all PartII entries, binds reviewed text/HTML and the complete structured/raw snapshot, and emits `dist/legal/review-records.json`. Every canonical entry has one row in the same order:581total,13dedicated comparisons,10aligned,3source-difference records,568pending dedicated comparisons. The full source manifests include16scoped source references, including repeated documents with distinct read scopes; these are not16different legal instruments.

Compared final enactments132, Gazette1892 and DesignsLaw2017 are supplied as unchanged reference copies under `dist/legal/evidence/`; the existing official-hosted OrdinancePDF remains unchanged. Only legislative texts are added as public fixed copies. Administrative guidance originals remain retained in research with official links, precise read scopes and hashes. Every public reference copy is byte-checked against its original. Original official-host links remain available beside compared copies.

`research/ordinance/text-review-build-inputs.json` binds the researcher-record/manifests and generated output hashes. `node scripts/build-coverage-plan.mjs` incorporates the separate text-comparison status and links without changing comprehensive flags. The two build commands run in that order. The Hebrew source text is preserved.

## Product behavior

The library shows a distinct evidence hub and source-comparison filter, separate from text/explanation/tool coverage. Filter buttons expose dedicated comparisons, recorded source differences or pending comparisons. They compose with the existing section search, part/schedule, reading-path and coverage controls. Clear resets every filter.

Each reader has a source evidence card. Compared records expose actual clause checkpoints, precise observations, selected enactment/supporting checks, pending work and original-source fingerprints/capture descriptions. Source-difference cards open automatically. Pending records still link to their orientation reference and explain its narrower scope; they do not inherit a verified-law label from a calculator or a reading note. A missing/mismatched evidence dataset leaves the legal text usable and disables its evidence filter instead of promoting unknown review status.

CSV exports all581rows, full clause findings/limits and original source metadata. JSON downloads the complete validated dataset. Both use localBlob downloads; an initial direct-file JSON download did not complete in the in-app browser, so it was replaced with the workingBlob path and retested. No private account, identity record, tax return, payment, legal election or sharing setting is involved.

## Verification

All635 tests pass, including16new evidence checks. They cover canonical order/coverage, all13PartII reviews, exact snapshot/entry/source/proof bindings, literal versus historical differences, the version-limited circular and uncertified rate annotation, selected commencement facts, composable filters, invalid/stale/duplicate/missing records, blocked false promotion, safe source URLs/local-copy paths, escaped rendering, fallback semantics, downloadable rows and exact retained enactment bytes. Existing financial tests remain passing.

Actual browser checks verified13/3/pending filters, section4Asearch composition, ordinary pending section46, clause/enactment details, source fingerprints and download behavior. DownloadedCSV contains the literal difference and the last schedule; JSON contains581rows/13reviews and matches the generated dataset bytes at the checked version. A download observation timed out while using the first directJSON link; authoritative browser/file state was inspected, no duplicate publish occurred, and theBlob replacement completed.

Desktop,390px and320px views were inspected. The320px check exposed a long slash-delimited phrase overflowing; evidence-body wrapping was corrected and rechecked with document width305against320viewport. Source fingerprints wrap within their container. The existing reader’s nested scrolling and mobile single-column layout are preserved. No duplicateDOMIDs were observed. Screenshot proofs are saved outside the deployable tree. The salary experience remains within its unchanged stated scope; comprehensive goal completion is not claimed.
