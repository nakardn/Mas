# MAS symbolic tax impact

The [MAS rule compiler](COMPILER.md) extends comparisons to all 580 computational exports in the [inventory](INVENTORY.md). Run `npm ci` and `node impact/compiler/cli.mjs report impact/examples/annual-donation.json` for a worked amendment. The [interactive examples](http://127.0.0.1:4173/rules.html) include a [child-credit comparison](http://127.0.0.1:4173/rules.html#family) with live monthly paychecks. General compiler claims are limited to their declared finite domains.

Compare monthly take-home pay in the [interactive salary analyzer](SALARY.md) or use the independent rounded earned-income comparison below. Both run locally. The salary mode uses the same monthly formula as the main site and includes employee pension, National Insurance and health insurance.

Run `npm start` and open [the interactive page](http://127.0.0.1:4173/impact.html). Choose a proposal, edit any rate, drag the chart or select an extremum. For the same combined example in Node, use `node impact/cli.mjs --salary`. See the [salary report](examples/salary.md) and [scenario](examples/salary.json).

## Rounded earned-income comparison

**Example finding.** Under the 2025 → 2026 MAS schedules, the monthly saving is between ₪0 and ₪419.90 for any common credit amount. At ₪25,099.79 with zero credits, rounded tax falls from ₪5,226.83 to ₪4,806.93. With enough unused credits the same person sees no change. See the [historical report](examples/widening.md) and [Lean proof](Widening.lean).

## Run from the repository root

The rounded and salary commands below use Node 22 or newer and no package dependencies. For the general compiler and full suite use Node 22.15+ on the 22.x line or Node 24 and run `npm ci` in a fresh checkout.

```sh
node impact/cli.mjs
node impact/cli.mjs impact/examples/points.json
node impact/cli.mjs impact/examples/tradeoff.json --json
node impact/reserve.mjs
node --test tests/impact.test.mjs
npm test
```

Copy a JSON example, edit it and pass its path to the CLI. Markdown is the default. Input money is in **ILS**, output fields in **agorot** unless stated. A minimal comparison looks like this.

```json
{
  "original": {"year": 2026},
  "proposed": {"year": 2026, "pointValue": 250, "changes": [{"band": 3, "percent": 21}]},
  "income": [0, 40000],
  "credits": [0, 500],
  "profiles": [{"name": "Base", "points": 2.25}],
  "property": {"metric": "netChange", "op": ">=", "value": 0}
}
```

- Each side starts from its own MAS year, 2015–2026. Edits on one side never carry over to the other. Band numbers start at 1. Set a whole `percent` from 0 to 100, a finite whole monthly ILS `ceiling` up to 1 billion, or both. Ceilings must stay positive and ordered. The top band remains open. Surcharge follows the selected year.
- `periods` is 1 (default) or 12. Annual income and other credits are totals. Band changes and `pointValue` always use monthly units. Point values are whole ILS from 0 to 10,000. Annual calculations multiply by 12 and round once.
- Inclusive `income` defaults to [0, 1000000000]. Inclusive `credits` defaults to [0, 0]. Each accepts nonnegative amounts up to ₪1 billion at agora precision. Credits are common to both versions and **additional** to the listed points. Set `previouslyUntaxed` to true for the intersection with zero original liability.
- Provide 1–500 uniquely named profiles. Default is zero points. Use quarter-step `points` between 0 and 200, with optional `proposedPoints` for eligibility changes. Each profile represents one scenario, with the stated points in every month. A נקודת זיכוי is a credit point. Its nominal amount only reduces tax to zero.
- Alternatively use `resident` as in the [child profiles](examples/points.json). Supply `base`, `children` and `scopeVerified: true` only for a confirmed scenario. MAS validates birth years, allocation columns and election inputs through [selectedPoints](../dist/credit-points.mjs) for 2024–2026. Birth years stay fixed across years, so age can change. Restrict profiles to answer subgroup questions.
- Optional `property` compares any reported metric with a signed ILS constant via `<=`, `>=` or `==`. A false property returns a replayed witness. Equality refers to liability. `grossTaxChange` measures tax before credits, `usedCreditChange` captures the change in relief actually used, and `netChange` is the change in income less this tax. Positive `taxChange` means a loss. Insurance, pension and benefits are outside this net measure.

## Read and replay a result

```js
import {compare, evaluate} from './impact/analyze.mjs';

const input = {original: {year: 2025}, proposed: {year: 2026}, credits: [0, 3000]};
const report = compare(input);
if (report.status !== 'EXACT') throw new Error(report.reason);
console.log(report.profiles[0].incomes.winners, report.properties.noLosers);
const {name, x, c} = report.bounds.netChange.max;
console.log(evaluate(input, name, x, c)); // x and c in agorot, checks both MAS runs
```

`pieces` contains the exact gross formulas. For each side use floor((slope × x + intercept + 50) / 100), subtract its profile credit and c, then take the maximum with zero. All ranges include their endpoints. If a row lists `residues`, also require x modulo 100 in that list. A projected range means at least one admissible c exists. `minimumAt` and `maximumAt` refer to tax change within that profile. Decimal strings preserve large input counts exactly. Profiles may describe overlapping real populations. Counts have no demographic interpretation.

`EXACT` means complete for the chosen grid and model. `PROVED` and `DISPROVED` are results of this algorithm. `EMPTY`, `UNSUPPORTED` and `UNKNOWN` carry no universal claim. CLI errors exit nonzero. The [methods](METHODS.md) explain the assurance levels.

## Examples and verification

- [Widening](examples/widening.md) varies income and common credits simultaneously. [Points](examples/points.md) raises the monthly point value from ₪242 to ₪250. [Combined reform](examples/tradeoff.md) also raises a rate and lowers a ceiling. [Reserve service](examples/reserve.md) changes the schedule across all 366 possible day counts. The last three are counterfactuals.
- [Payslip API](payslips.mjs) propagates independent January–March domains through MAS. For example, `early2026({months:[{income:[18000,19000], credits:[600,700]}], withheld:2500, correction:100})` returns minimum and maximum bracket reduction and reconciliation difference, with inputs and the full original worksheet result in ILS.
- Run `node impact/cli.mjs --smt` to emit the independent bound query or `node impact/cli.mjs --verify` with Z3 on PATH (or set the Z3 environment variable to the executable path). Only UNSAT passes. The optional solver has a 15 second timeout. A missing solver returns UNKNOWN. Run `lean +leanprover/lean4:v4.31.0 impact/Widening.lean` with that elan toolchain for the historical proof. No Mathlib is needed.
- [Evaluation](EVALUATION.md) gives the benchmark, mutations and remaining risks. [Research assessment](RESEARCH.md) explains the choice of algorithm.

This is an analysis of repository behavior. Status, eligibility, other taxes and the legal completeness of these scenarios need separate review. Keep inputs synthetic or local.
