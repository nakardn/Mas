# Compare changes across MAS

Use the compiler to compare two versions of a MAS calculation. It can change a rule inside an imported module, follow the result into a larger calculation and show which inputs gain or lose. Every reported grid point goes through the engine. The compiler also extracts formulas that reproduce those results.

**Start with a paycheck.** Run `npm start` and open [More pension, lower insurance](http://127.0.0.1:4173/impact.html#pension-insurance). The proposed employee contribution rises from 6% to 7%. The upper National Insurance rate falls from 7% to 6%, and the upper health insurance rate falls from 5.17% to 4.5%. The 2026 example uses 2.25 points and no extra benefits.

| Gross pay | Income tax change | National Insurance change | Health change | Pension change | Take-home change |
|---:|---:|---:|---:|---:|---:|
| ₪8,000 | −₪28.00 | −₪2.97 | −₪1.99 | +₪80.00 | **−₪47.04** |
| ₪14,000 | ₪0 | −₪62.97 | −₪42.19 | +₪140.00 | **−₪34.84** |
| ₪24,000 | ₪0 | −₪162.97 | −₪109.19 | +₪240.00 | **+₪32.16** |

At ₪8,000 the additional pension deposit creates a ₪28 credit. At ₪24,000 the eligible pension amount is already capped. The reduction in both insurance deductions now exceeds the extra contribution. Amounts in this table are displayed to agorot. The comparison uses the unrounded MAS values.

Try [the 24 bilingual examples](http://127.0.0.1:4173/rules.html), including [the insurance threshold](http://127.0.0.1:4173/rules.html#insurance-band), [child credits](http://127.0.0.1:4173/rules.html#family) and [the annual donation cutoff](http://127.0.0.1:4173/rules.html#annual-donation). The site works from the checked-in static assets. The editable salary page recalculates locally. The example explorer evaluates generated formulas or, for the family example, a decision diagram followed by the live salary calculation.

## Run a comparison

From the repository root, use Node 24 or Node 22.15+ on the 22.x line. The compiler uses Acorn and Node's synchronous module hooks.

```sh
npm ci
node impact/compiler/cli.mjs report impact/examples/salary-compiler.json
node impact/compiler/cli.mjs compare impact/examples/annual-donation.json
node impact/compiler/cli.mjs report impact/examples/strict-donation.json
node impact/compiler/cli.mjs report impact/examples/child-amendment.json
node impact/compiler/cli.mjs downstream impact/examples/donation-edit.json
```

`report` prints a short Markdown explanation, with at most 50 rows per section. `compare` returns the full JSON result, including the executable formulas or decision diagram. The [salary scenario](examples/salary-compiler.json) checks ₪0 through ₪40,000 in ₪10 increments. This gives 2,080 gains, 1,920 losses and one unchanged value. Changing the range or step changes the question. The salary page defaults to a different range and checks every whole shekel.

### Start from any rule

```sh
node impact/inventory.mjs
node impact/compiler/cli.mjs example "tax.mjs#calculate"
node impact/compiler/cli.mjs constants tax.mjs
node impact/compiler/cli.mjs operators donations.mjs
```

The [inventory](INVENTORY.md) lists all callable domain functions. `example` returns a runnable input from the [synthetic corpus](corpus/README.md). Save that JSON, check its assumptions, then add the proposed change. For example, the following compares complete paychecks at a single salary.

```json
{
  "module": "tax.mjs",
  "name": "calculate",
  "args": [{"salary":24000,"points":2.25,"pensionRate":6}],
  "proposed": {
    "set": {"0.pensionRate":7},
    "edits": [
      {"module":"tax.mjs","key":"SALARY_POLICY.nationalHigh","expected":0.07,"value":0.06},
      {"module":"tax.mjs","key":"SALARY_POLICY.healthHigh","expected":0.0517,"value":0.045}
    ]
  }
}
```

- Each version starts independently from the same positional `args` and source. `original` and `proposed` both accept `set` for existing input paths and `edits` for source changes. The first positional argument is `0`. Paths can cross objects and array indices. A version cannot overwrite an independent axis.
- Keep the units of the original code. Here `pensionRate` is in percentage points and the two policy literals are fractions. The separate [salary API](SALARY.md) uses basis points for most rates.
- Prefer named fields such as `BRACKETS.2.0`. Otherwise use the displayed one-based `@line:column` literal site. Review the surrounding code. A literal can be an array index, a loop bound or the magnitude under a unary minus. Invalid, duplicate, ambiguous, unreachable or stale edits fail. An edit targets one source site. Update all relevant sites if the same policy is repeated.
- Numbers, BigInt literals such as `{"$bigint":"3"}` and valid ISO date values such as `"2026-06-16"` can be replaced with values of the same type. Use `operators` to find `op@line:column` sites for ordered comparisons, equality comparisons and Math rounding methods. Changes stay within the listed family. The [strictness example](examples/strict-donation.json) changes a single `>` to `>=`.
- Native Date inputs use `{"$date":"2026-04-22T00:00:00.000Z"}`. The unbounded final salary band uses `{"$positiveInfinity":true}`. These special tags are needed only where the underlying function expects those types.

### Choose the domain

| Mode | Add these fields | Interpretation |
|---|---|---|
| Point | No axes | `POINT` compares the entire original and proposed return values by deep equality. |
| Numeric grid | `"axis":"0.salary","from":0,"to":40000,"step":10,"output":"net","higherBetter":true` | `EXACT_GRID` covers every aligned point, endpoints included. Use the empty output path for a scalar return. |
| Finite product | `"axes":{"0.birthYear":[2024,2025,2026],"0.allocation":["column1","column2"]},"output":"points","higherBetter":true` | `EXACT_FINITE` covers the Cartesian product, including joint conditions. Omit `higherBetter` for deep equality of dates, booleans, records or other selected outputs. |

Numeric change is proposed minus original. Set `higherBetter` to false for tax liability and true for disposable income. `min` and `max` are attained signed changes with witnesses. `noLosers` accounts for the chosen direction. No tolerance or display rounding enters sign tests. Counts describe inputs. There are no population weights or inferred eligibility constraints.

Use at most 1,000,000 input combinations per comparison. Grid coordinates and increments must round-trip as hundredths through ±1 billion. Finite products allow up to 20 nonoverlapping axes of distinct strings, finite numbers, booleans or null. Fix other inputs, split correlated domains into valid subsets and check any returned review flags. A successful invocation can still represent a review case in MAS.

If an input fails, a field is missing or translation disagrees with the native result, the sweep returns `PARTIAL` and withholds global extrema and equivalence. Inspect `firstFailure` and unresolved counts. Invalid specifications or failed executions can also yield `UNSUPPORTED` or `UNKNOWN`. The CLI isolates calculations in a worker with a 60-second timeout and a 512 MiB old-generation limit. Incomplete or failed commands exit nonzero. Use trusted local code and reviewed inputs. In-process APIs do not have the worker limits.

## How results are obtained

1. [Scan](inventory.mjs) published JavaScript before reading examples. Follow imports and private helpers from each exported rule. Browser controls, HTML, PDFs and external lookup data remain separate. Locality rows can be supplied as inputs.
2. [Compile](compiler/transform.mjs) the module graph for both versions. The native version retains the original code apart from explicit substitutions. The lifted version uses the same control flow with arithmetic, comparisons, type conversions and guards routed through a [tracing runtime](compiler/trace.mjs). [ES module identities](compiler/repository.mjs) isolate proposals and share unchanged dependencies. No production source is rewritten to apply a proposal.
3. [Compare](compiler/compare.mjs) both complete return values with their respective native versions at each input before projecting an output. One symbolic run proposes an ordered expression graph. Reuse it while both sides reproduce the native outputs exactly, starting a new piece at a mismatch. Decimal spelling, BigInt arithmetic, rounding calls and ordinary floating-point operations keep their evaluation order. A lost dependency can produce several constant pieces. If tracing fails, a checked literal can still represent an output. `fallbacks` counts explicit fallbacks and does not detect every lost dependency.
4. For multiple inputs, [build a reduced ordered decision diagram](compiler/diagram.mjs). Equal subtrees share an ID. Conditions that make no difference disappear. Leaves encode a signed change, an equality class or an unresolved result. Reported extrema and the first difference are replayed. The computation is exhaustive on the supplied finite domain. No result interpolates between grid points or proves a property of arbitrary JavaScript.
5. [Build the gallery](compiler/build.mjs) only after checking both versions of each curve, rejecting partial results, explicit fallbacks and excessive piece counts. The [browser evaluator](../dist/rule-expression.mjs) uses a fixed vocabulary of operations. Tests replay serialized artifacts directly against both native policies. Regenerate after source changes.

The [earned-income analyzer](README.md) has a separate specialized symbolic partition, proof artifacts and a wider quantification over credits. The [salary analyzer](SALARY.md) also gives an idealized rational explanation. Those proof claims apply only to their stated models. The general compiler trades broader language coverage for bounded verification. See the [research assessment](RESEARCH.md).

## Evaluation

- The full audit replayed **1,146 calls covering 580 functions in 139 modules**, reaching 151 modules through static imports. It checked every return record. This establishes entry coverage. Additional diagnostics found [313 changing arithmetic expressions](corpus/PROBE.md) shared across neighboring inputs. They also checked [272 categorical diagrams](corpus/FINITE.md). Of 738 categorical combinations, 114 were unresolved, so 43 diagrams were partial. These exploratory combinations include rejected inputs.
- [Raising the donation threshold](examples/annual-donation.json) from ₪207 to ₪300 at ₪180,000 gross and 2.25 points increases annual tax at 9,300 of 20,001 donation amounts. The loss starts at ₪207.01 and reaches ₪105 at ₪300. At ₪300.01 both versions grant relief. The independent strictness mutation changes only ₪207 on the three-point test. The browser view uses ₪0.10 increments and therefore first shows a difference at ₪207.10.
- [The family amendment](examples/child-amendment.json) changes four of 60 cells. Only the 2024 and 2025 birth years with column 1 or both columns acquire an extra half point. The four-node diagram drives the browser. With one child born in 2025, column 1, 2.25 base points and 6% pension, net pay rises by ₪0, ₪44.85 and ₪121 at monthly salaries of ₪9,000, ₪14,000 and ₪24,000 respectively. The extra credit cannot offset more income tax than remains.
- [Raising the donation credit rate](examples/donation-edit.json) from 35% to 40% reaches 24 modules by imports. Of 302 relevant fixture calls, 14 changed across eight functions including `annualEstimate` and `annualLedger`. `downstream` reports affected fields and fixture indices. An unchanged fixture cannot establish that a module is unaffected for other inputs.
- In one Windows run under Node 24, a cold audit took 1.34 seconds. In the same process the donation grid took 0.73 seconds, the child diagram 6 milliseconds, the downstream test 77 milliseconds and the gallery build 0.98 seconds. Resident memory after the last stage was 423 MiB. Timing depends on hardware, cache state and concurrent work.

### Reproduce and extend

```sh
node impact/compiler/cli.mjs audit
node impact/compiler/test-mas.mjs
node impact/corpus/build.mjs --check
node impact/corpus/probe.mjs --check
node impact/corpus/finite.mjs --check
node impact/compiler/build.mjs --check
node --test tests/compiler.test.mjs
npm test
```

The first test runner loads the existing MAS tests through the transform. The normal test command keeps an independent engine for comparisons. To add a curve, edit [the comparison inputs](../dist/rule-examples.mjs) or [the policy proposals](../dist/rule-amendments.mjs), then run `node impact/compiler/build.mjs` and the tests. Verify both languages after changing an example. All calculations and synthetic fixtures stay local.
