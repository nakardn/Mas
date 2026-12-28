# Long projects and construction allocations · 7 November 2026

This increment adds selected section8A(a)/(b)/(c) and18(d) calculations. It does not finish either provision or the full Ordinance. Current inventory:96limited calculation provisions,323workflow provisions,162reading-only provisions;29reading-only calculations still needed. There are46reading paths and158discoverable destinations:64calculation,86preparation and8finder routes. Comprehensive legal, regulation and effective-date reviews remain pending for all581entries.

## Evidence and source differences

The manifest records exact hashes/bytes of five official retained PDFs: the consolidated Ordinance; Accountants Council2020/2021questions and worked solutions; original2019Tax Authority positions; and the actual2025Tax Authority positions collection. The last PDF's cover identifies2025although search metadata calls it2022. Actual PDF28–29 preserves positions63/2019and64/2019; the original2019copy places these on25–26. The2025PDF includes strikeouts elsewhere, so the actual63/64pages were inspected visually rather than assuming all old positions remained.

Actual Ordinance PDF15(section8A) and35–36(section18(d)) were rendered and read. Actual worked-solution PDF22in each exam and position pages were rendered/read. Question pages7–8were read from extracted actual PDF text. The model relies on statutory language and the Tax Authority's actual positions; the Council examples are independent official government arithmetic checks, not individualized Tax Authority assessments.

The2020worked solution uses financial inputs expressed in thousands of shekels. The site converts those to shekels for its source-example buttons.2018:450mactual cost plus990mremaining cost gives31.25%completion and a40mforecast loss, not recognized below50%.2019:1,200mactual plus220mremaining gives exact60/71progress and80mforecast profit. Exact current result is4,800m/71=67,605,633.8028169shekels. The source prints67,608(thousands) using84.51%; another row prints84.50%. This rounding difference is disclosed in the UI and not copied into the formula.

The2021building example recognizes20mprior sales in2020when electricity connected, despite2021certificate issue;13mwhole-building cost and50%sold area yield13.5msales less cost. Its separate head-office table rounds7/17and10/17to41/59and prints410k/590k. The exact statutory fractions give411,764.7058823529and588,235.2941176471. The tool discloses that difference and does not silently claim to reproduce the printed13.09mfinal figure.

Tax Authority position63limits qualifying unfinished-project losses to completed proportion after50%completion. Position64uses the statutory allocation framework and expressly preserves the qualified direct-attribution exception under circular7/2001. The actual embedded link was extracted from the2025official PDF. Retrieval of that old taxes.gov.ilPDF was inaccessible via web; no invented local file/hash or complete exception implementation is claimed. The UI identifies this remaining exception and does not present statutory allocation as an unrestricted user choice.

## Components and boundaries

### Customer work

The current-year reconciliation establishes work lasting more than a year, section2(1)/8Aclassification, the originally chosen monetary or quantitative basis, current cumulative actual cost plus remaining cost, forecast/final revenue, signed cumulative prior amounts actually reported and whether recognition started previously. Monetary progress is cumulative cost/(cumulative+remaining); quantity progress is independently established completed quantity/total quantity. The originally chosen basis cannot switch in the model.

Estimated positive income starts at25%; a previously started reporting state continues even if a revised denominator falls below25%. Qualifying unfinished-project loss uses the50%threshold and completed proportion. The cumulative target less signed prior actual reporting gives this year's reconciliation. Completion uses the actual full result less signed prior reporting and requires no remaining cost and full progress.

Negative estimate reversals that would reduce earlier income while the project remains profitable, or reverse prior income below the unfinished-project loss gate, are explicitly pending: candidate arithmetic is shown, but current recognition is null. These cases are not silently treated as approved deductions or zero taxable adjustments. Negative signed prior amounts are preserved. No loss-use capacity or approved offset is inferred. The8A(b)(3)accountant-certified explanatory report remains an actual preparation requirement that MAS cannot certify or submit.

### Owner-built business-inventory building

Readiness uses the earliest supplied actual electricity-connection or date completion-certificate conditions were met, not the certificate's issue date. Empty event dates require affirmative no-trigger evidence before returning a pre-readiness scenario. The first ready year includes prior plus current sales and corresponding nonparking sold area; later years use current sales/area only. Before readiness this component does not recognize revenue or building loss.

Cost allocation is whole reconciled building cost × recognized nonparking sold area / whole permitted area. Parking is excluded from the sold-area numerator while the supplied actual permit denominator stays whole. Prior sales cannot be included again after the first ready year. Actual sale classification/timing, partial readiness/building boundaries, cost revisions and prior true-ups, parking-cost treatment, land/inventory valuation, expense release and actual loss-use rules remain independently required. This is not a homeowner capital-property or rental calculator.

### Construction expense allocation

Work-unit head-office share uses current execution expenditure / (all current work-unit execution expenditure + statutory other income). Inventory land has no current-work head-office numerator. Interest share uses cumulative work/land expenditure including actual statutory prior-year allocations / (all such cumulative bases + statutory other income). The current year's allocation is not inserted into its own denominator.

Remaining interest is split by preferred income / defined other income. Head-office residue still requires17/18(c)and ordinary eligibility review. The actual18(d)work-unit, interest, head-office and other-income definitions are evidence requirements; they are not inferred from labels. No automatic current-year expense, release year, circular7/2001exception or import into a building/annual ledger is generated.

## Verification and experience

Three integrated routes:year-end/projects/contract,building,allocation. Each is linked to the actual provision and shared business form finder. Source-example buttons preserve historical-year labels, convert monetary units correctly and handle cross-route navigation. Edits clear results/confirmations and downgrade source-example mode to scenario. Extra work/land rows can be added/removed, with duplicate/invalid base checks. Aliases are escaped. Browser-local CSV contains full-precision inputs/results, primary URLs and explicit null boundaries; formula-leading text is neutralized while negative financial numbers remain numeric.

35new focused tests cover official examples and rounding differences, exact25/50boundaries, prior signed income/loss reconciliation, continued original basis, quantity scope, completion, pending reversals, readiness dates/no-trigger evidence, first/subsequent ready years, parking numerator, separate allocation denominators, preferred-interest residue, zero denominators, unit validation, pool conservation, input immutability, CSV types, directory integration and exact evidence hashes. All1,069tests pass before publication.

Browser QA verified2018zero recognition below the loss threshold;2019exact67,605,633.80; actual downloaded CSV values; editing clears output/checks and source label; source building button cross-navigation and13.5mcomponent; no-trigger refusal and20mdeferred sales after confirmation; exact411,764.71/588,235.29expense shares; pending negative20reconciliation; quantitative25%and20,000result; work-unit add/remove. At320px all three routes were tested. A shared-table min-content overflow was found and fixed with zero minimum width on grid children and an internal scroll area; the document then measured305pxwide at a320pxviewport. Currency/controls were visually inspected, and the viewport override was reset.

All original Hebrew sources and comprehensive pending-review flags remain unchanged. The full goal remains active and unfinished.
