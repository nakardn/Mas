# How the comparison works

This document covers the rounded earned-income mode. See [Monthly salary methods](SALARY.md) for the shared salary formula, symbolic breakpoints and operational grid comparison.

## Repository assessment

MAS uses browser ES modules in `dist`, Node's test runner, independent fixtures and a large legal evidence library. There is no single universal tax function. Imperative worksheets combine year-indexed tables, eligibility gates, formulas and separate display logic. The evidence and ordinance indexes help locate provisions. They do not define an executable population or dependency graph.

| Entry point | Representation and relevance |
|---|---|
| [tax.mjs](../dist/tax.mjs) | `incomeTax` maps six bands, adds surcharge and caps points and pension credits by capacity. `calculate` adds employee insurance and pension. `annualEstimate` calls donation relief. These use Number intermediates. |
| Same module, `earnedTaxUnits` | 2015–2026 bands, annual or monthly thresholds, percentage rounding to integers, decimal scaling, BigInt, final zero floor. `incomeTaxRoundedToAgorot` rounds once to cents. This is the selected target. |
| [payroll-rounding.mjs](../dist/payroll-rounding.mjs) | A different whole-shekel threshold. Daily and household withholding gross up pay, then divide and round. The difference API in tax.mjs also rounds in a different order. None is substituted for the selected target. |
| [credit-points.mjs](../dist/credit-points.mjs) and [foreign-worker-credit.mjs](../dist/foreign-worker-credit.mjs) | Confirmed resident components and service schedules, plus historical annual point values. Only the numerical value table is borrowed from the worker module. No worker status is inferred. |
| [donations.mjs](../dist/donations.mjs) and [annual-ledger.mjs](../dist/annual-ledger.mjs) | Strict donation qualification, taxable-income ceilings, deductions, exclusions, partial credits and cross-worksheet dependencies. These need additional variables and attention to floating-point behavior. |
| [fixtures](../tests/fixtures.json), [tax tests](../tests/tax.test.mjs) | Published cumulative whole-shekel examples, hand calculations, payroll rounding and reconciliation checks. These constrain examples and interfaces. They do not enumerate the population. |

The actual downstream route demonstrated here is `reconcileEarly2026Withholding`. Its inputs include multiple months, previous withholding and corrections. The [youth worksheet](../dist/youth-salary.mjs) is another concrete validation target. Other consumers, including foreign-worker credit capacity, have separate scope gates. No automated whole-repository dependency discovery is claimed.

## Extraction and domain

[model.mjs](model.mjs) reads the trusted local tax source, normalizes newlines and checks a digest of the table and arithmetic fragment. It exposes the private historical tables in an isolated function, and replaces just the table lookup with an argument for counterfactual replay. Only that reviewed code goes to Node's compiler. No JSON values are interpolated into code. Public historical calls go directly to the imported MAS function. For changed points MAS receives the resulting nominal credit. The point-to-credit conversion and profile lookup are separate modeling steps.

On source drift review the bracket loop, precision, years and floor before accepting a new digest. Re-run the tests and compare the Lean formulas to the new tables. The guard covers the selected fragment only. Imported profile and point data are part of the trust boundary. The current adapter assumes a trusted local checkout.

A profile fixes the point totals on each side. The full input is a union of labeled rectangles of integer agorot (x,c), optionally intersected with zero old tax. This separates a mathematical grid from externally verified scope and from real administrative records. No population data were used. Some points or credit amounts may be impossible for a given individual. Only the resident lookup imposes the MAS child and election checks. For historical comparisons confirm the same nominal point count is meaningful or supply both totals. No months of service or other status are inferred by the core analyzer.

## Exact reduction

A band contributes its occupied width times a whole percentage. Over the union of both schedules' band starts and surcharge thresholds, each unrounded gross numerator has the form m x + b in hundredths of an agora. [regions.mjs](regions.mjs) computes the accumulated full slices and active marginal slope. Surcharge adds a separate hinge. At a shared boundary either adjacent line gives the same value. We assign the boundary to the next interval. The special 2017 annual threshold comes from MAS.

For integer credit d, write G = floor((m x + b + 50)/100). The original engine rounds max(0, m x + b − 100d) in hundredths of an agora. This equals max(0, G − d) because integer translation commutes with rounding and the value at zero rounds to zero. This identity fails for arbitrary sub-agora credits. For instance MAS at ₪40.15 and ₪0.001 credit returns ₪4.01, while zero credit gives ₪4.02. Sub-agora inputs are rejected.

Let A = old G − old point credit and B = new G − new point credit. After other credits c, old tax = max(0,A − c) and new tax = max(0,B − c). The change is negative exactly when A > B and c < A. It is positive exactly when B > A and c < B. Equal A and B or c at least their maximum gives equality. No unknown computations are canceled. In particular, even matching gross schedules can produce different liabilities.

1. Within each joined income interval, use x = first + 100k for each available remainder. Rounded gross is then G(first) + m k. This step handles both ties and short intervals.
2. Partition integer k by every crossing of A, B and the two credit limits L,H. For each nonconstant difference cut at the floor of its root and the next integer, within the interval. This isolates integer equalities. The ordering is fixed within each cell. When old tax must be zero use l = max(L,A), otherwise l = L. Discard cells with l > H.
3. At each k the affected prefix has width max(0,min(H+1,max(A,B)) − l) if A differs from B. Its sign and emptiness stay fixed, and its width is affine on the cell. Sum the arithmetic progression from its two ends using BigInt. For each group the union of feasible income progressions is projected by toggling one bit per residue at the start and after the end. Disjoint input cells ensure each residue is either present once or absent.
4. For fixed k all six metrics are affine between l, H and any interior A or B. These vertex locations are affine in k, so evaluating them at the first and last k suffices for global extrema. Tax change is monotone in c for fixed A,B. This also gives each profile's complete income projection for attaining its extrema. Nonempty domains are finite. All bounds are attained, with no open-limit cases.
5. [analyze.mjs](analyze.mjs) replays the distinct extremal witnesses, then checks the properties from those bounds. For independent payslips extrema add. With withholding fixed, the largest reconciliation difference uses the smallest proposed total tax. [payslips.mjs](payslips.mjs) replays the entire attaining tuple. Correlated months require another domain.

All currency arguments are limited to ₪1 billion. Thus x,c ≤ 10¹¹. Even a 100% rate plus 3% surcharge gives a numerator ≤ 1.03 × 10¹³. Occupied slices and line coefficients, offsets and interval sums stay below 2⁵³. A monthly ceiling scaled by 12 and 100 is at most 1.2 × 10¹². The largest point credit is 2.4 × 10⁹ agorot. A distinct noninteger root from dividing a difference by a slope has distance at least 1/103 from an integer, well above binary64 error at the relevant magnitudes. Decimal ILS at this scale round-trip via Number at cent precision. Multiplication by the cell length for **counts** happens only after conversion to BigInt. No floating tolerance is used to decide equality.

## Assurance

- The exact algorithm trusts table extraction, the reduction above, JavaScript integer bounds and implementation. An unsupported input, empty intersection or failing replay cannot produce a successful comparison.
- [verify.mjs](verify.mjs) translates occupied slices separately into SMT-LIB linear integer arithmetic. It floors after subtracting credits and clamping. It rechecks attaining witnesses and asks whether **any** of the six ranges can be exceeded. UNSAT is a solver result for that encoding. The checker shares input normalization and rule data. It does not independently check projections, counts, or the meaning of the inputs. SAT, timeout, missing solver or malformed output must be investigated.
- [Widening.lean](Widening.lean) uses rate increments at each cut, with separate terms for the two moved cuts. Lean checks no loss, the upper bound, attainment examples and the affected-set predicate for the encoded common-credit comparison. The proof applies to integer amounts without the JavaScript grid cap. Its definition-to-MAS correspondence is reviewed and tested, outside Lean.
- Differential and mutation tests are evidence about the translation. None of these checks decides the legality of an input, the accuracy of the underlying rules, or total household disposable income.
