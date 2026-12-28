# Research assessment

The design is a specialization of established methods. The useful engineering result here is the combination of a shared MAS band partition, exact cent remainders and elimination of the other-credit axis. No claim of algorithmic priority is made.

## Why this representation

[Partush and Yahav](https://yahave.github.io/homepage/papers/sas13-diff.pdf) correlate two numerical executions and retain disjunctions where abstraction would lose precision. MAS needs no speculative matching for this loop. The same income, period and credit inputs flow through a joined list of cuts. We retain both slopes until the credit floor and subtract afterward. A shared difference also supports several queries, like the common error circuit in [MCAC](https://arxiv.org/pdf/2411.10037). Here the counts come from arithmetic progressions, avoiding bit-level model counting.

[Imandra's region decomposition](https://docs.imandra.ai/imandrax/decomp/) suggests reporting input conditions and residual formulas. We separate a small human-facing formula table from the finer arithmetic partition. Plain polyhedral reasoning over real variables would miss the observed holes at the start of the widening. Exact rational LP could handle each unrounded affine branch. Once cents, divisibility and guards are present, the fixed denominator gives a particularly cheap integer decomposition. Decision diagrams or mixed integer programming may become worthwhile when many independent conditions interact.

General JavaScript symbolic execution would require handling native Math functions, coercion, BigInt conversion, truth tests, array loops and exceptions. Arithmetic operator overloading alone cannot intercept all those decisions. An AST interpreter could widen coverage but would need a semantics for each accepted operation. The selected fragment instead reuses tables and the original concrete loop, with a reviewed symbolic translation of its financial effects. [CUTECat](https://pierregoutagny.fr/static/cutecat_paper.pdf) uses concolic exploration, pruning and witness heuristics for law programs. Those techniques look useful for discovering branch fixtures in longer worksheets. Path samples alone would leave quantitative coverage unresolved.

## Tax implementation and proof

The [French tax formalization](https://rmonat.fr/data/pubs/2020/jfla20.pdf) shows how solver queries can expose interactions between earnings and benefits. The [M compiler study](https://arxiv.org/pdf/2011.07966) examines the costs of changing numerical representations. Both inform the separation between arithmetic agreement and legal correctness. Here we choose a path already operating on decimal units. The unrounded JavaScript salary path would require separate analysis, potentially with floating-point SMT or certified error envelopes, especially around discontinuities.

[Programming Z3](https://theory.stanford.edu/~nikolaj/programmingz3.html) and the [optimization guide](https://microsoft.github.io/z3guide/docs/optimization/intro/) describe general alternatives. Optimization could search for bounds and counterexamples, while quantifier elimination could project inputs. For MAS the hand elimination of c yields compact sign conditions and exact counts in the same pass. A separate quantifier-free linear integer query uses conditional expressions and constant division to verify all supplied bounds. Representing unknown functions as equal would risk losing year or status dependencies, so unsupported operations fail closed.

[Isac et al.](https://arxiv.org/pdf/2206.00512) use case splits and linear infeasibility witnesses to support external checking. [Carcara](https://github.com/ufmg-smite/carcara) checks Alethe proofs. We did not build a trace converter or assume that an SMT-LIB query is a proof certificate. A compact Lean statement was feasible for the flagship rule. A next step is a checked theorem for the generic cell algorithm, including integer residues and cardinality, or generating checkable obligations for each joined band from a versioned rule description.

## Independent reading of Retirement Tax Proofs

The [project](https://github.com/peyton-thalman/retirement-tax-proofs) distinguishes formal implications inside its tax engine from external validation. I inspected [Stacked.lean](https://github.com/peyton-thalman/retirement-tax-proofs/blob/main/TaxCliffs/Stacked.lean) and [Audit.lean](https://github.com/peyton-thalman/retirement-tax-proofs/blob/main/TaxCliffs/Audit.lean) through GitHub. The former rewrites the tax expression into affine pieces using interval hypotheses. Its difference theorem compares two ordered withdrawals within the same interval, so a full one-dollar step must stay inside that interval. Multiplying 1.85 × 1.06 × 0.27 independently gives the claimed 0.52947 slope. The fixed profile and rational arithmetic matter. This result alone cannot establish incidence across households or cent-rounded returns.

The audit file contained 127 axiom-print commands, including the interval rate theorem. Counting those commands does not check their output. I did not rebuild that project, audit all reform theorems, or reproduce the unpublished comparison engine or population estimates. The transferable practice is exposing mathematical scope, attainment and proof dependencies. MAS supplies its own small proof and executable comparison tests.

## Next experiments

1. Extend the domain to an income-dependent pension credit with an explicit intermediate rounding contract. Compare residue growth with a direct integer solver.
2. Add a typed ledger of dependencies and verified input constraints for one more worksheet. Cache by complete version, period and status context. Keep the current direct-replay tests as a guard.
3. Check projections and population totals independently, then study which outputs can safely be reused after an amendment. The existing benchmark shares calculations within a run and measures complete recomputation across runs.
