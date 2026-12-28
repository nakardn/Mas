# Who Gains from a Payroll Amendment?

*From the Mamash allowance to the MAS compiler*

28 December 2026

Near the end of *Symbolic Analysis of a Capped Payroll Allowance* [1, §8.1], a salary of 8,333.21 shekels produces two possible payments, 1,499.98 and 1,499.99. They differ by one agora because one calculation rounds an intermediate amount. Could that one agora also change the largest gain anyone can receive?

It can. The original article proves a maximum increase of 250 shekels under exact arithmetic. Under the rounding convention below, exactly two salaries give an increase of **250.01**. A review of every whole-shekel salary would miss both.

This follow-up takes that question into [MAS](https://github.com/nakardn/Mas), a JavaScript implementation of Israeli tax calculations. We will see a pension proposal reduce take-home pay, then increase it, then reduce it again as salary rises. The practical question for a compiler is when it can establish such a result without running every paycheck.

## 1  Where the extra agora comes from

Keep the original rule. Rank 6 or above earns a percentage of basic salary. At least ten years of service adds 250 shekels independently of rank. Activity level 3 multiplies the subtotal by 1.20. The payment cannot exceed 1,500. Raise the salary rate from 10% to 12%.

Assume a nonnegative salary in whole agorot. Round the percentage component to the nearest agora, add seniority, apply the multiplier, round again and cap the payment. Half ties go up. This is a proposed interpretation of the fictional rule. The Mamash host’s actual convention remains an empirical question.

| Rank 6, nine years of service, level 3 | Old rate | New rate |
|:--|--:|--:|
| Percentage of 10,416.63 NIS | 1,041.6630 | 1,249.9956 |
| After the first rounding | 1,041.66 | 1,250.00 |
| After multiplication by 1.20 | 1,249.992 | 1,500.000 |
| Final payment in NIS | 1,249.99 | 1,500.00 |

**Why no larger gain is possible.** Work in agorot. Let *u* and *v* be the exact old and new amounts before the cap, and *A* and *B* their rounded counterparts before the cap. The salary part grows by one fifth and the seniority part stays fixed, so 5*v* ≤ 6*u*.

The first rounding error is at most half an agora, amplified by at most 1.20. The second adds at most 0.4 agora, since multiplying an integer by 6/5 gives a multiple of one fifth. Each total error is therefore at most one agora. It follows that 5*B* − 6*A* ≤ 11.

If *A* reaches the cap, the gain is zero. Otherwise set *b* = min(150000, *B*). Then

> 6(*b* − *A*) = *b* + (5*b* − 6*A*) ≤ 150000 + 11. (1)

The gain is an integer, so it cannot exceed 25,001 agorot. The table attains the bound. The [Lean proof](https://github.com/nakardn/Mas/blob/main/impact/article/Allowance.lean) also identifies every maximizer. Salary must be **10,416.63 or 10,416.64 NIS**, rank at least 6, service under ten years and activity level 3.

---

## 2  A pension change enters the paycheck twice

The previous article followed a payment into a second paragraph that deducted 5% of it [1, §7.3]. In MAS, one change can enter the same paycheck twice. A higher employee pension deposit reduces cash pay directly and may reduce income tax through a credit. A change in insurance rates adds a third effect.

Consider a [hypothetical amendment](https://github.com/nakardn/Mas/blob/main/impact/examples/salary-compiler.json) to the 2026 MAS settings. Let *s* be monthly gross pay in shekels. All of it is pensionable and insurable. There are no benefits in kind. The worker qualifies for the ordinary employee pension credit. The example payslip uses 2.25 credit points. We measure cash available this month and assign no present value to future pension benefits.

| Parameter | Original | Proposed |
|:--|--:|--:|
| Employee pension contribution | 6.00% | 7.00% |
| National Insurance, upper employee rate | 7.00% | 6.00% |
| Health insurance, upper employee rate | 5.17% | 4.50% |

We first interpret all decimal rates as exact fractions, with no intermediate rounding. The upper insurance band starts at 7,703 NIS and stops at 51,910 NIS. The lower rates stay fixed. Write *H* for pay in the upper band and *Cᵣ* for the nominal pension credit at contribution rate *r* percent. The model credits 35% of eligible contributions up to 679 NIS. Both deposits stay within the additional limit of 7% of pay.

> *H*(*s*) = max(0, min(*s*, 51910) − 7703) (2)

> *Cᵣ*(*s*) = 0.35 min(*rs*/100, 679) (3)

Let *q* denote income tax after other credits, before pension relief and before the zero floor. It may vary with salary. The two versions share it. With [*z*]₊ = max(0, *z*), the actual tax saving *R* and the change in cash pay are

> *R* = [*q* − *C*₆]₊ − [*q* − *C*₇]₊ (4)

> Δ(*s*, *q*) = 0.0167 *H*(*s*) − 0.01*s* + *R*. (5)

At 8,000 NIS the additional deposit costs 80. Insurance falls by 4.9599 and the pension credit saves 28 in tax. Net pay falls by 47.0401. At 24,000 both credits have reached their cap. The insurance saving of 272.1599 exceeds the extra deposit of 240.

### 2.1  Eliminating the tax schedule

We can determine the sign of (5) without knowing anyone’s tax bracket. The extra contribution is 0.01*s*. The cap can only reduce its eligible portion. Each additional shekel of credit reduces tax by at most one shekel, so 0 ≤ *R* ≤ *C*₇ − *C*₆ ≤ 0.0035*s*. Below the insurance threshold, a positive salary loses at least 0.0065*s*.

Between 7,703 and 679/0.06, even the largest possible saving gives

> Δ ≤ 0.0102*s* − 128.6401 ≤ −13.2101. (6)

From 679/0.06 onward both nominal credits equal 237.65, so *R* is exactly zero. We can now solve the rest of the comparison using only the insurance band and the extra deposit. The same argument works for any common *q*, even if it changes abruptly with salary.

---

## 3  Two crossings and a maximum

Once the credits agree, every additional shekel in the upper band saves 1.67 agorot of insurance and costs one agora of pension. Above 51,910 the saving stops growing. The contribution continues to rise. Equation (5) therefore reduces to two straight lines.

| Gross salary *s* in NIS | Change in cash pay | Salary at equality |
|:--|--:|--:|
| 679/0.06 ≤ *s* ≤ 51,910 | 0.0067*s* − 128.6401 | 1,286,401 / 67 |
| *s* ≥ 51,910 | 738.2569 − 0.01*s* | 73,825.69 |

![Change in monthly take-home pay](salary.png)

**Figure 1.** Monthly cash change in the decimal model with 2.25 points. The small bends at the left are due to tax relief. The peak occurs at the insurance ceiling. A graph ending at 40,000 would show only the first reversal.

The first root is about 19,200.014925 NIS. It falls between two admissible salaries. The second root is itself an admissible salary. Treating both boundaries as open intervals without checking the endpoints would lose that distinction.

| Gross pay (NIS) | Change (NIS) | What the two displayed nets show |
|--:|--:|:--|
| 19,200.01 | −0.000033 | Both show 14,124.05 |
| 19,200.02 | +0.000034 | Both show 14,124.06 |
| 51,910.00 | +219.156900 | 29,051.74 becomes 29,270.90 |
| 73,825.69 | 0.000000 | Both show 38,941.24 |
| 80,000.00 | −61.743100 | 41,657.94 becomes 41,596.20 |

**What did we compare?** The middle column uses the unrounded difference, shown to six decimal places. The last column rounds each net to agorot. Equal displayed amounts can conceal a change of either sign. A payroll rule that rounds each deduction earlier would pose a third question.

**Proof.** In the exact decimal model on the agora grid, take-home pay increases from **19,200.02 through 73,825.68 NIS** inclusive. Only zero and 73,825.69 tie. The unique maximum gain is **219.1569 NIS at 51,910**. [Lean](https://github.com/nakardn/Mas/blob/main/impact/article/Salary.lean) checked these statements for every nonnegative salary in agorot and every common residual tax amount in millionths of a shekel.

**Execution.** For the example profile we also [ran both native MAS versions](https://github.com/nakardn/Mas/blob/main/impact/article/replay.mjs) at every agora from zero to 120,000 NIS. The signs agreed at all 12,000,001 inputs. There were 5,462,567 gains, 6,537,432 losses and two ties. This is a finite result for one profile. The proof above concerns a separately written mathematical model.

---

## 4  What the MAS compiler does today

The original article describes a symbolic state that keeps both outcomes of an assignment [1, eq. 3]. The MAS prototype works directly on JavaScript. It has no Mamash parser. We can inspect the source and execute it. The challenge is to preserve its meaning while extracting useful formulas, a problem familiar from the reconstruction of the French tax compiler [2].

### 4.1  From a source edit to a checked trace

The salary example starts at [`calculate`](https://github.com/nakardn/Mas/blob/main/dist/tax.mjs#L177-L179) in [`dist/tax.mjs`](https://github.com/nakardn/Mas/blob/main/dist/tax.mjs). One input changes, the pension percentage. The two insurance rates are constants in the salary policy. The scenario gives each constant’s name, expected value and replacement. The loader rejects a stale value and loads the alternative in a separate module graph. The baseline remains available in the same process.

For each version the compiler keeps two executions. One runs ordinary JavaScript with only the requested substitutions. The other redirects arithmetic through a [tracing library](https://github.com/nakardn/Mas/blob/main/impact/compiler/trace.mjs). At each input the two must agree on the complete return record, including the deductions, before we select net pay. This checks the transformation. Both executions can share a mistaken choice of which constant to amend.

A further run replaces salary with a value carrying its expression. Arithmetic builds a graph. A branch takes its observed outcome. The compiler tries the graph again at the next salary, rebuilding it if either version disagrees with the native result. When tracing fails, it can record the checked output as a literal.

The original 0 to 40,000 NIS sweep used 4,001 inputs and **one pair of graphs**. A single graph can contain several minima and maxima. It can cross a threshold without changing its shape. The general compiler still checked every input.

### 4.2  Three ways to represent the answer

| Route in the repository | What it establishes |
|:--|:--|
| [`impact/compiler/compare.mjs`](https://github.com/nakardn/Mas/blob/main/impact/compiler/compare.mjs) | Ordered expressions reproduce the selected outputs at every successful grid point. |
| [`impact/compiler/diagram.mjs`](https://github.com/nakardn/Mas/blob/main/impact/compiler/diagram.mjs) | Equal outcomes share subtrees after enumeration. A 60-cell [child-credit example](https://github.com/nakardn/Mas/blob/main/impact/examples/child-amendment.json) reduces to four nodes. |
| [`dist/salary-affine.mjs`](https://github.com/nakardn/Mas/blob/main/dist/salary-affine.mjs) | The salary formula runs with exact rational lines. Intersections split intervals and roots mark sign changes, including those between grid points. |

The third route produced the roots in Figure 1. The first checked a particular finite range. A compact expression alone tells us very little about which of those two claims we have earned.

### 4.3  How far the implementation reaches

The [repository audit](https://github.com/nakardn/Mas/blob/main/impact/COMPILER.md#evaluation) replayed 1,146 synthetic calls across 580 exported computations in 139 modules. Local probes found a changing arithmetic expression shared across neighboring inputs for 313 functions. Another 147 had no suitable numerical axis in the fixtures. A calendar decision, for example, may need a different kind of test.

The categorical probe found 114 unresolved pairs among 738 combinations. Those cases remained open. They illustrate why the domain of an amendment must specify which combinations are admissible and which still require review.

---

## 5  Compile the two versions together

The most useful improvement would be to let the compiler discover the argument in §2.1. We eliminated a large income-tax calculation using a short statement about the credit. The same idea appears in the original article’s equation (10), where the remaining room under a cap limits the gain.

### 5.1  Teach the compiler one reusable identity

Let *a* be the original amount of a credit, *e* ≥ 0 the increase and *q* the tax available before that credit. In exact arithmetic the decrease in tax is

> [*q* − *a*]₊ − [*q* − *a* − *e*]₊ = min(*e*, [*q* − *a*]₊). (7)

There are three cases. If *q* ≤ *a*, the old credit already exhausts the tax. If *a* < *q* < *a* + *e*, only the balance *q* − *a* is usable. Otherwise the worker receives the full increase. The proof needs no information about the code that computed *q*, provided both sides use the same value.

The family example on the MAS site gives an extra half point to a parent claiming column 1 for a child turning one or two in 2026. For a child born in 2025 the nominal increase is 121 NIS. With 2.25 base points and a 6% pension deposit, the remaining income tax determines how much reaches the paycheck.

| Gross pay | Tax still due before the amendment | Net gain |
|--:|--:|--:|
| 9,000 NIS | 0.00 | 0.00 |
| 14,000 NIS | 44.85 | 44.85 |
| 24,000 NIS | 2,594.85 | 121.00 |

### 5.2  Keep the condition with the value

I would build one graph for both versions, sharing inputs and unchanged calculations. Each node would carry its source location, effective version, unit and arithmetic. A conditional node would retain its predicate and both outcomes. A trace could suggest the next branch to explore. A separate check would establish the region where that branch applies. This combines correlated program comparison [3] with the use of concrete executions to explore legal rules [4].

Consider the [annual donation example](https://github.com/nakardn/Mas/blob/main/impact/examples/annual-donation.json). Raising the minimum from 207 to 300 creates four possible truth assignments to the two eligibility tests. The combination “new qualifies, old fails” requires *d* > 300 and *d* ≤ 207. Adding the two bounds gives a contradiction. The only changed eligibility region is **207 < *d* ≤ 300**.

Even there a taxpayer with no remaining tax may see no monetary change. To compute the tax increase, apply (7) with the versions reversed. For an example with 180,000 NIS annual gross pay and 2.25 points, there is enough tax to use the entire credit in this interval. A donation of 300 costs the taxpayer 105 in lost relief. At 300.01 the difference vanishes.

### 5.3  A test for the proposed algorithm

Keep the threshold at 207 and [change only the comparison](https://github.com/nakardn/Mas/blob/main/impact/examples/strict-donation.json) from strict to inclusive. In the same example the difference occurs at exactly one amount, 207. The compiler should return that singleton even when no test input lands on it. A checker can reject any proposed partition that omits the equality case.

---

## 6  A common language for the two compilers

A reviewer ought to be able to challenge a single step, such as the disappearance of income tax from the answer. I would put a small intermediate language between each source program and the proof checker. The Mamash and JavaScript readers would have separate responsibilities. They would agree on how to describe a calculation once its meaning is known.

### 6.1  Translate only the part needed for the question

Start at the requested field, such as monthly net pay. Follow its operands and the conditions that decide whether it exists. Keep validation failures and exceptions as possible outcomes. If one version rejects an input and the other pays it, there is a change worth reporting even though subtracting the amounts makes no sense.

For the salary example, a fragment of the proposed representation would read as follows. Each line binds a value once. The pair on the last line preserves which version uses which credit.

```
H       = max(0, min(s, 51910) - 7703)
Q       = common_tax_before_pension(person, month)
credit  = pair(0.35 * min(0.06*s, 679), 0.35 * min(0.07*s, 679))
tax     = pair(max(0, Q - credit.old), max(0, Q - credit.new))
```

This fragment uses decimal arithmetic. The JavaScript translation must also retain the original order of operations. If the two versions read different tables, or if one can fail before computing *Q*, sharing the call requires a proof. An unknown but deterministic calculation can remain opaque when its arguments, environment and meaning agree.

### 6.2  Give each operation a precise meaning

| Source operation | Information the compiler must preserve |
|:--|:--|
| Read a rate or limit | Unit, time period, effective date, source location and the exact table version used. |
| Branch on eligibility | Predicate, outcomes and any validity condition. An untaken branch must not trigger an error. |
| Round a component | Scale, rounding point and tie rule. Keep integer division distinct from division of real numbers. |
| Add two JavaScript numbers | Operand order and binary64 semantics. Reassociation requires a separate justification. |

This also gives the compiler a way to reuse work. A change to a date table should invalidate every proof that read it, including proofs that used the date only to exclude a branch. A proof depending on an unchanged table can survive a new release if its assumptions and translation still hold.

### 6.3  Follow the change across modules

In a separate experiment, [raising the donation credit rate](https://github.com/nakardn/Mas/blob/main/impact/examples/donation-edit.json) from 35% to 40% reached 24 modules through imports. Among 302 relevant test calls, 14 results changed across eight functions. The difference between those counts matters. Imports tell us where to look. Tests tell us what happened on those inputs.

I would store a condition on each link from one result to the next. A later credit may already be exhausted. Proving that fact for a whole region lets the compiler stop following that link there. A single unchanged payslip cannot justify the same shortcut.

---

## 7  What evidence should travel with a result?

The original checker can reject an impossible branch by adding two inequalities [1, §7.1]. In MAS I would ask the compiler to return a small proof for each region together with a record of which arithmetic justifies each step. The following calculation shows why.

### 7.1  A margin of 33 millionths

Let *n* be gross salary in agorot and measure the net change in millionths of a shekel. On the rising line of §3 the change is the integer 67*n* − 128640100. The last losing salary and the first winning salary give

> 67 × 1920001 − 128640100 = −33 (8)

> 67 × 1920002 − 128640100 = 34. (9)

The [accompanying proof](https://github.com/nakardn/Mas/blob/main/impact/article/Salary.lean) establishes a stronger fact over the whole domain. Every change is at most −33, exactly zero or at least 34 in these units. This gives a precise target for checking the JavaScript calculation.

If a checker could bound the absolute error in the **difference** strictly below 0.000033 NIS, every nonzero sign would transfer. The two exact ties would still require separate checks. This bound would establish signs only. Proving the same maximum would require a further argument about the order of nearby values.

JavaScript evaluates the two paychecks in binary floating point. Even (10000 + 0.1) − 10000 produces 0.1000000000003638. Cancelling the common term changes the result. A checked roundoff analysis with interval subdivision [5] could justify a transfer on some regions. For the others we could enumerate a finite remainder or report the region as open. The transfer bound is a proposal. The exhaustive run in §3 supplies separate evidence.

### 7.2  What to implement first

**First, preserve the question.** Store the source versions, table snapshots, admissible inputs, chosen output and rounding points with the result. Require a reason to exclude a rejected input. Keep a separate policy assertion, such as the original rank restriction. At rank 4, with 12 years of service and activity level 3, both versions pay 300 and pass an equality check.

**Then, check the partition.** Require every split to cover its parent, including equality at the boundary. Use rational inequalities on affine regions and integer quotient constraints at explicit rounding steps. For example, if *a* is a nonnegative integer numerator, *d* a fixed positive denominator and *k* the nearest integer to *a*/*d* with half ties upward, require

> 2*dk* ≤ 2*a* + *d* < 2*d*(*k* + 1). (10)

These linear constraints capture a rounding step without enumerating salaries. They cease to be linear if *d* is itself an input. In that case split a small finite set of denominators, invoke a suitable solver, or leave the case open.

**Finally, check the answer.** For a maximum, verify an upper bound on every region and replay one attaining input. A language model can explain those records. It should leave an unresolved branch visible.

A good first test would be to give the compiler the existing salary amendment and withhold the two roots. Can it derive both reversals, explain why other credits disappear from the sign test, and identify exactly which claims still depend on executing MAS?

---

## 8  Reproducing the comparison

All amendments here are hypothetical. The two proofs concern specified arithmetic models. The execution results refer to this MAS checkout. The behavior of the original Mamash host remains unverified.

### 8.1  Two proofs and an experiment

Clone [github.com/nakardn/Mas](https://github.com/nakardn/Mas) and run these commands from its root with Lean 4.31.0. Both proofs use the standard library and state the models independently of the JavaScript compiler.

```sh
lean +leanprover/lean4:v4.31.0 impact/article/Allowance.lean
lean +leanprover/lean4:v4.31.0 impact/article/Salary.lean
```

[`Allowance.lean`](https://github.com/nakardn/Mas/blob/main/impact/article/Allowance.lean) checks the rounded bound, every attaining salary and the unchanged rank counterexample. [`Salary.lean`](https://github.com/nakardn/Mas/blob/main/impact/article/Salary.lean) checks the signs, the unique maximum and the separation from zero. Both files print their axiom dependencies. Their statements were written by hand. Checking them leaves translation from the source as a separate obligation.

With Node 24 and the project dependencies installed by `npm ci`, run the [replay](https://github.com/nakardn/Mas/blob/main/impact/article/replay.mjs) and [compiler audit](https://github.com/nakardn/Mas/blob/main/impact/compiler/cli.mjs).

```sh
node impact/article/replay.mjs
node impact/article/replay.mjs --all
node impact/compiler/cli.mjs audit
```

The first command checks the two allowance witnesses, the original salary scenario, a wider whole-shekel comparison and selected boundaries. The second also runs native MAS in steps of one agora. It uses a separate loop because the general compiler limits one grid to a million inputs. The audit checks the inventoried entry points against the synthetic corpus. Neither the number of calls nor the number of salaries estimates the number of people affected.

### 8.2  Finding the source

The monthly calculation in [`dist/tax.mjs`](https://github.com/nakardn/Mas/blob/main/dist/tax.mjs) uses [`salaryFormula`](https://github.com/nakardn/Mas/blob/main/dist/tax.mjs#L158-L175) and [`taxFormula`](https://github.com/nakardn/Mas/blob/main/dist/tax.mjs#L99-L121). The [salary scenario](https://github.com/nakardn/Mas/blob/main/impact/examples/salary-compiler.json) specifies the amendment. The [compiler guide](https://github.com/nakardn/Mas/blob/main/impact/COMPILER.md) describes the [transformation, tracing and comparison passes](https://github.com/nakardn/Mas/tree/main/impact/compiler). See the [inventory](https://github.com/nakardn/Mas/blob/main/impact/INVENTORY.md), [arithmetic probes](https://github.com/nakardn/Mas/blob/main/impact/corpus/PROBE.md) and [categorical results](https://github.com/nakardn/Mas/blob/main/impact/corpus/FINITE.md) for coverage and limitations.

Run `npm start` and open the local salary analyzer at `/impact.html#pension-insurance`. Select the 120,000 NIS range to see both reversals. The [family](https://github.com/nakardn/Mas/blob/main/impact/examples/child-amendment.json) and [donation](https://github.com/nakardn/Mas/blob/main/impact/examples/annual-donation.json) examples are at `/rules.html#family` and `/rules.html#annual-donation`.

## References

[1] *Symbolic Analysis of a Capped Payroll Allowance. A worked example in Mamash.* 27 December 2026. Especially §§5 through 8.1 and equations (3), (10) and (11).

[2] Denis Merigoux, Raphaël Monat and Jonathan Protzenko. [A Modern Compiler for the French Tax Code](https://arxiv.org/abs/2011.07966). CC, 2021.

[3] Nimrod Partush and Eran Yahav. [Abstract Semantic Differencing for Numerical Programs](https://doi.org/10.1007/978-3-642-38856-9_14). SAS, 2013.

[4] Pierre Goutagny, Aymeric Fromherz and Raphaël Monat. [CUTECat: Concolic Execution for Computational Law](https://pierregoutagny.fr/static/cutecat_paper.pdf). 2025.

[5] Joachim Bard, Heiko Becker and Eva Darulova. [Formally Verified Roundoff Errors using SMT-based Certificates and Subdivisions](https://malyzajko.github.io/papers/fm2019.pdf). 2019.
