# Monthly salary impact

Run `npm start` and follow the **Salary impact analyzer** link in My salary, or open [the local page](http://127.0.0.1:4173/impact.html). English and Hebrew are supported. No build, account or network service is required for the analysis. The CSV contains the selected monthly payslip and scenario parameters. Treat exported salary information as private.

The [combined example](examples/salary.json) raises the monthly credit point to ₪260, moves the third ceiling to ₪22,000 and raises the upper employee National Insurance rate to 8%. These are hypothetical edits. At ₪24,000 gross, 2.25 points and a 6% employee contribution, income tax falls by ₪370.50 and National Insurance rises by ₪162.97. Take-home pay rises by ₪207.53. At ₪19,000 it falls by ₪72.47. The [complete report](examples/salary.md) includes sign intervals and extrema for the chosen grid.

## Reproduce or change a rule

```sh
node impact/cli.mjs --salary
node impact/cli.mjs --salary impact/examples/salary.json --json
node --test tests/salary-impact.test.mjs
```

```js
import {compareSalary} from './dist/salary-impact.mjs';

const comparison = compareSalary({
  profile: {points: 2.25, pensionRate: 6, taxableBenefits: 800, insuranceBenefits: 400},
  original: {},
  proposed: {pensionRate: 7, nationalHigh: 600, healthHigh: 450}
});
console.log(comparison.at(18000.25)); // both MAS outputs and all monetary changes
console.log(comparison.symbolic().net); // exact rational decimal-model intervals
console.log(comparison.scan({from: 7600, to: 8100, step: 0.01})); // every agora
```

All amounts use monthly **ILS**. API rates use **basis points** (600 means 6%) except the existing employee `pensionRate`, which uses percentage points (6 means 6%). The page displays rates in percent. Each version starts from the same MAS 2026 defaults and shared profile. Changes on the original side do not carry over. The CLI additionally takes `salary` and `grid` keys.

| Scope | Fields |
|---|---|
| `profile` or either version | `points` (0–200), `pensionRate` (0–100), `pensionCredit` boolean, `taxableBenefits`, `insuranceBenefits`, `pensionBase`. Omitted insurance benefits follow taxable benefits. Omitted pension base follows cash salary. An explicit base stays fixed while the salary varies. |
| `original` or `proposed` | `point` for monthly point value, `pensionCap` for eligible monthly contributions, `niLow` and `niCap` for shared insurance thresholds, `surchargeThreshold`. |
| Version rates, 0–10,000 integer basis points | `nationalLow`, `nationalHigh`, `healthLow`, `healthHigh`, `employerLow`, `employerHigh`, `pensionLimit` for the eligible share of insured income, `pensionRelief` for its credit rate, `surchargeRate`. |
| Version brackets | `bracketYear` selects 2025 or 2026 bands only. Insurance, pension and other rules stay fixed unless edited. `changes` is a list such as `[{"band":3,"ceiling":22000,"bps":2100}]`. One edit per band, starting at 1. The last band stays open. |

Monetary inputs accept zero through ₪1 billion in agorot. The page shows salaries up to ₪120,000. It models a steady monthly employee payslip, with independently supplied benefits and eligibility. Employer insurance is separate from employee deductions. Changes in pension savings are distinct from cash take-home changes. No annual reconciliation, benefit valuation, employer pension or additional payroll items are inferred.

## Arithmetic and guarantees

1. **Concrete payslips.** [tax.mjs](../dist/tax.mjs) exposes a shared formula for the existing calculator and counterfactuals. Numerical operations preserve the original JS Number order, including contribution multiplication before division, clamping credits, adding tax then National Insurance then health, and subtracting pension last. No rounding occurs before differencing. Screen values round for display. The API and CSV retain raw values. The percentage-of-salary field is available in each concrete result only.
2. **Symbolic explanation.** [salary-affine.mjs](../dist/salary-affine.mjs) executes the same formula on a symbolic nonnegative cash salary. It lifts decimal constants to BigInt fractions, joins piece boundaries, solves each min/max intersection, and merges equal adjacent lines. The new-minus-old result splits again at zero crossings. In each component, `from`, `slope` and `intercept` are rational strings. Evaluate slope × salary + intercept from that start until the next one. The last interval continues indefinitely in this mathematical model. `signAt` describes the exact boundary and `signAfter` the following open interval. `salary` and `change` are plotting approximations. The graph connects engine values at cent-aligned breakpoints. Symbolic results hold for the continuous decimal interpretation. They cannot certify binary64 equality between endpoints.
3. **Operational extrema and membership.** [salary-impact.mjs](../dist/salary-impact.mjs) executes both numerical versions at every requested salary. `scan` defaults to ₪0–80,000 in ₪1 steps, with a maximum of 10,000,001 positions. Endpoints must align. The page uses the displayed range in ₪1 steps in a worker, independent of the selected point. `previouslyUntaxed: true` filters for zero original income tax. `EXACT_GRID` covers that discrete set only. `EMPTY` provides no conclusion. Unsupported arguments throw. Runs use inclusive endpoints and the requested stride. The first 500 runs are retained with a truncation flag. All positions contribute to counts and extrema. A profile stays fixed across each scan. No demographic frequencies are inferred.

One real divergence occurs at ₪44,753 in the combined example. The idealized line crosses zero there while Number subtraction yields +3.637978807091713e−12 ILS. The engine scan counts a positive result and flags it below one agora. It is economically negligible. A favorable one-agora movement under a rounded payroll convention would be a different question. The Lean and SMT checks in this directory apply only to the earlier rounded tax calculation.

## Validation

Before removing the temporary copy of the original engine, 20,000 seeded salary calls and 20,000 income-tax calls matched it by deep equality, including intermediate fields. A repeatable [regression test](../tests/salary-impact.test.mjs) stores the digest of 2,000 serialized pre-change outputs. Additional tests exercise contribution exhaustion, fixed bases, different taxable and insurance benefits, employer isolation, low and high insurance rates, changed cutoffs, a conditional cent grid, invalid scenarios, and the decimal curves near each generated breakpoint. These are empirical checks of the shared formula.

On Windows with Node 24.20.0 the full repository suite passed 2,701 tests. Browser checks covered the salary link, chart drag, English and Hebrew, 320 and 390 pixel viewport settings, invalid band order, preset changes, the sub-agora warning and CSV download. The demo evaluates 60,001 monthly salaries. Grid time grows linearly with the number of salaries, while the symbolic pass depends on intersections in the formula.
