# Evaluation

All amounts below describe the checked-out MAS rules or clearly identified hypothetical inputs. No private data, network calls or external solver service are needed to run these experiments.

The [whole-rulebase evaluation](COMPILER.md#evaluation) covers compiler replay, generated browser comparisons, numeric traces, decision diagrams and unresolved cells. The narrower earned-income analysis below uses different proof methods.

## Main findings

- **[2025 → 2026](examples/widening.md)**. Holding common credits fixed, the ideal monthly saving before credits reaches 0.11 × 2,850 + 0.04 × 2,660 = ₪419.90. It grows first over ₪16,150–19,000, stays at ₪313.50 up to ₪22,440, then grows again to ₪25,100. Final rounding leaves the same maximum but moves the first attaining income to ₪25,099.79 with zero credits. The first saving occurs at ₪16,150.02. Zero-credit savings disappear at .03, .04 and .08, and persist from .09. At ₪18,000 the gross reduction is ₪203.50, but ₪2,800 common credit leaves only ₪119.50 of benefit. The annual maximum is ₪5,038.80. Common credits at least equal to the original rounded gross tax eliminate the benefit entirely.
- **[Point value](examples/points.md)**. A hypothetical ₪242 → ₪250 raises annual capacity by ₪96 times points. For 2.25 points the first saving occurs at ₪65,340.05 and the full ₪216 is possible from ₪67,499.95. For the verified example allocation with a child turning three, 5.75 points permit ₪552, disproving a proposed ₪500 cap. The same change cannot increase liability on this grid.
- **[Combined amendment](examples/tradeoff.md)**. Raising the third rate to 21%, lowering its ceiling to ₪18,500 and increasing the point value to ₪250 produces both signs. With 2.25 points one can save ₪18 or lose ₪121.40 per month. The additional gross tax reaches ₪139.40. The first loss appears at ₪11,860.12. Rounding interleaves equality and losses near the crossover.
- **[Reserve schedule](examples/reserve.md)**. Switching the MAS temporary formula to its ordinary counterpart while holding other 2026 inputs fixed leaves 0–19 days and 110–365 days unaffected. At 45–89 days the maximum reaches ₪3,630 per year. Income and available tax still matter.
- **Payslips**. The three-month test includes different income domains and a single ₪517 correction. The bracket reduction ranges from ₪517 to ₪623.40. The reconciliation difference ranges from −₪2,206 to zero. A larger reduction need not imply a larger overpayment when taxable pay also varies.

## Checks and replication

Run `node --test tests/impact.test.mjs`, `npm test`, `node impact/benchmark.mjs` and the Lean command in the [README](README.md). Setting Z3 to the executable path enables the optional checks in tests and benchmarks. The source of each Markdown example is exercised by a snapshot test. The full run with Z3 enabled passed 2,694 tests including the 11 analyzer tests, with no skips or failures.

- The differential sweep covers 12 years × 2 periods × 7 gross regions × 34 incomes × 5 credit choices = 28,560 comparisons with the public engine, including duplicates at zero. It uses deterministic pseudorandom inputs, generated cuts, ±1-agora neighbors, end points and saturation. Six published fixture values are checked at their printed precision.
- The six exhaustive rectangles contain 36,005 candidate pairs before filtering. Tests compare all group counts, membership of every projected income, every extremal projection, metric bounds and witness substitutions to concrete enumeration. Other tests replay the zero-credit historical transition at 804 inputs near four cuts, test the annual youth worksheet and reconcile monthly tuples.
- **Mutation checks** detect substitution of the 2025 table, a one-percentage-point change, a one-shekel cut movement, point removal, and loss of a youth point. Moving the reserve entry condition from ≥30 to >30 isolates day 30 with a maximum ₪1,452 loss. At ₪0.05 a fixture using truncation differs by one agora from MAS. Truncation is a concrete negative control, outside the symbolic rule language. A shared 11% first band passes equivalence but violates an independently supplied ₪10 ceiling on [0,100]. Changing a replay amount also causes the SMT exporter to reject the witness. These are targeted fixtures, with no claim of a general mutation score.
- Lean 4.31.0 accepted all three printed results of [Widening.lean](Widening.lean). Bounds and affected membership depend on propext, Classical.choice and Quot.sound. Attainment has no axiom dependencies. This proof file was 1,504 bytes with LF. The correspondence between its definitions and the JS engine remains outside the proof.
- For each benchmark Z3 returned UNSAT for the single disjunction of bound violations. A separate reserve check also returned UNSAT. The analyzer has no mandatory solver calls. SMT-LIB queries are reproducible verification artifacts, with no independently checked proof trace.

## Measured performance

One local Windows x64 run using Node v24.20.0 and Z3 5.5.0. Wall times are medians after one warm-up, five analysis runs and three verification or enumeration runs. Verification includes query construction, witness checks and starting a Z3 process. Process peak RSS across the benchmark was 97,772 KiB, excluding child processes.

| Input | Joined regions | Feasible cells | Candidate vertices | Distinct replays | Analysis ms | SMT bytes | Verification ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| 100,001 incomes, no credits | 1 | 105 | 205 | 2 | 0.74 | 2,043 | 32.77 |
| Widening, both axes through ₪1 billion | 9 | 910 | 6,625 | 4 | 5.10 | 2,061 | 104.01 |
| Points, three profiles | 7 | 3,300 | 6,000 | 3 | 5.56 | 2,162 | 31.67 |
| Combined amendment | 6 | 1,200 | 2,100 | 4 | 2.48 | 2,044 | 88.59 |
| 100 point profiles, variable credits | 7 | 149,405 | 778,712 | 3 | 376.25 | 5,629 | 44.52 |

Direct enumeration of the first row took 223.55 ms using two public engine calls per income. Winners and both bounds agreed. The full widening grid has 100,000,000,001² pairs. It was analyzed by partitioning, with no unresolved cells. The SMT comparison checks supplied bounds and does less work than discovering them and constructing projections. Timing is sensitive to warm-up, scheduling and solver version.

Cost is proportional to profiles × joined intervals × at most 100 remainders × a bounded number of crossings, plus sorting projection events. Reusing the joined intervals across profiles helps. The reserve example collapses 366 day values into 20 adjacent groups using both versions' point totals. Caching arbitrary programs or merging unrelated populations would need stronger dependency tracking. Finer rate denominators, independent axes such as pension base and partial-year histories, and intermediate rounding can multiply cases. No extrapolation to the entire MAS codebase is warranted.
