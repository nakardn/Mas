# Selected historical dispositions: 35א, 46ג, 132א

Checked 2026-11-07. Research only; no production or comparison-result changes.

The retained official consolidation's omission of an individually printed slot does not prove its repeal. Here, actual official Knesset-hosted Gazette scans independently establish the **selected historical dispositions** for all three slots. None of these findings certifies the current legal position, the full amendment chain, or the completeness of all commencement/savings provisions in external enactments. The previous inconclusive copy-comparison results remain inconclusive and unchanged.

## Findings

- **35א:** Amendment 19 (1973), section 2 inserts a medical-expense credit. Two official correction notices correct its wording. Amendment 22 (1975), section 23 expressly repeals 35א. Section 84 includes sections 20–26 and applies them from tax year 1975 onwards. Sections 85–88 were inspected for relevant transitions; no 35א-specific exception was found there. That bounded negative observation is not a claim that no external savings rule exists.
- **46ג:** Amendment 42 (1980), section 2 inserts a restriction against double donation relief; section 7 applies sections 1–3 from tax year 1980. Amendment 65 (1984), section 3 replaces the entire 46–46ג block with 46, 46א and 46ב. The old 46ג is therefore removed by replacement. Section 8 makes the transition apply generally from tax year 1984, with Libi-specific application from 1985, a particular April/May 1984 donation saving, and institution-approval savings. Those distinctions matter for historical use.
- **132א:** Amendment 38 (1980), section 2 inserts an early-return/payment incentive. Amendment 44 (1981), section 6 amends its periods and special assessment-year treatment; section 10(c) applies it to returns for tax year 1980 onwards. Amendment 46 (1981), section 6 expressly repeals 132א, section 8 inserts related rules at 187א, and section 10(c) applies sections 6–8 regarding tax year 1980 onwards. This establishes a historical pathway; it does not certify today's later-amended 187א.

No express standalone commencement clause was located in the full original Amendment 19 or 38 act bodies. This report gives their publication dates, without inventing a default legal commencement date.

## Retained original source files

All nine evidentiary PDFs are the directly downloaded original binaries from the official `fs.knesset.gov.il` host. The accompanying fresh PNGs are inspection proofs, not replacement source documents. Exact URLs, sizes, SHA256 digests, PDF-page indexes, Gazette printed pages and inspection scope appear in `sources.json`. Indexes are one-based.

| ID | Local original | Official original | Relevant act sections |
|---|---|---|---|
| a19 | [amendment19.pdf](./amendment19.pdf) | [Gazette 711, pp.238–239](https://fs.knesset.gov.il/7/law/7_lsr_208764.pdf) | 2 |
| a19-c1 | [amendment19-correction1.pdf](./amendment19-correction1.pdf) | [Gazette 719, p.16](https://fs.knesset.gov.il/8/law/8_lsr_ec_317432.pdf) | printing correction to new35א(a) |
| a19-c2 | [amendment19-correction2.pdf](./amendment19-correction2.pdf) | [Gazette 733, p.78](https://fs.knesset.gov.il/8/law/8_lsr_ec_317770.pdf) | correction A to new35א(a) |
| a22 | [amendment22.pdf](./amendment22.pdf) | [Gazette774, pp.175,190–193](https://fs.knesset.gov.il/8/law/8_lsr_208771.pdf) | 23,84–88 |
| a38 | [amendment38.pdf](./amendment38.pdf) | [Gazette967,p.101](https://fs.knesset.gov.il/9/law/9_lsr_208784.pdf) | 2 |
| a42 | [amendment42.pdf](./amendment42.pdf) | [Gazette988,pp.18–19](https://fs.knesset.gov.il/9/law/9_lsr_208789.pdf) | 2,7 |
| a44 | [amendment44.pdf](./amendment44.pdf) | [Gazette1003,pp.89–90](https://fs.knesset.gov.il/9/law/9_lsr_211696.pdf) | 6,10(c) |
| a46 | [amendment46.pdf](./amendment46.pdf) | [Gazette1014,pp.155–156](https://fs.knesset.gov.il/9/law/9_lsr_208790.pdf) | 6,8,10(c) |
| a65 | [amendment65.pdf](./amendment65.pdf) | [Gazette1121,pp.186–187](https://fs.knesset.gov.il/10/law/10_lsr_210212.pdf) | 3,8 |

## Search attempts and provenance

1. Examined the existing three structured entries and historical locators as locators only. The current entries each contain `(בוטל).`; their exact text/HTML hashes are bound in `findings.json`.
2. Searched web locators including [Knesset tracker](https://knesset-tracker.co.il/knesset/statute/2000944), a Fridman legal-consolidation page, and Flipbuilder mirrors. These suggested amendment numbers and provided links; they were not accepted as statutory proof.
3. Followed links to actual Knesset publication PDFs. The browser web-reader failed for several official URLs with cache/migration/geo-maintenance responses. Direct HTTPS binary downloads via PowerShell succeeded from the same official host. All nine retained evidence files parse as PDFs and were rendered afresh with `pdftoppm`.
4. Retained `charity-proposal1983.pdf` from [official bill scan](https://fs.knesset.gov.il/10/law/10_ls1_291531.PDF) as an **unused locator**. It is a bill numbered 62, not the final Amendment65. It is deliberately excluded from the evidentiary source registry and findings; its amounts must not be mistaken for enacted figures. This locator's filename is not reliable legal dating.
5. Personally inspected all PNG proofs listed in `sources.json`, including Amendment22's final commencement/transition pages and both pages of Amendment65. These were not accepted merely from extracted text. Unrelated material sharing the scanned pages was outside scope.

There was no identified contradictory primary enactment in this bounded search. That is not evidence of a complete search of all later laws. No statutory claim is based on an inferred PDF filename, a search snippet, a proposal, or absence from a consolidation.

## Product recommendation

Add a separate historical-evidence note, preserving the prior copy-comparison badge:

- 35א: “בוטל במפורש בתיקון22, סעיף23; תחולה משנת המס1975 לפי סעיף84.” Include original insertion and corrections as an expandable historical trail.
- 46ג: “הוסר בהחלפת סעיפים46–46ג בתיקון65, סעיף3.” Open a visible transition note for section8, especially Libi and saved approvals. Do not label it as a separately printed express repeal.
- 132א: “בוטל בתיקון46, סעיף6; באותו תיקון נוסף187א.” Explain the tax-year1980 application and link to187א without implying its current wording is identical.

Use the bounded label “Selected historical disposition supported”, not “current law verified” or “complete chain reviewed”. Keep all `comprehensiveChainComplete` and `currentLawCertified` flags false. Historical amounts/credits must not feed the modern calculator.

## Reproduction

Run `node research/legal-resolution-historical/build-records.mjs` from the repository root. The builder rehashes retained originals, proof images and the bound current entries and writes the two JSON records. It does not download, render, re-inspect, or change application data. The signed-off visual observations are manual research observations, not automatically repeatable verification. Any changed underlying binaries or entry hashes require renewed review before accepting the rebuilt findings.
