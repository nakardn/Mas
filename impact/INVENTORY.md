# MAS compiler scope

The inventory starts with the **published implementation** in `dist/`. It discovers functions directly from source before reading any fixtures. This keeps uncaptured rules visible. The separate ordinance inventory describes legislative coverage. A calculation may refer to several sections and a section may have several calculations.

## Reproduce the census

From the repository root, after `npm ci`, run

```sh
node impact/inventory.mjs
node impact/inventory.mjs --json
node --test tests/compiler-inventory.test.mjs
```

The text output identifies candidate exports with module and definition line. JSON contains the whole module graph and every classified callable, including exclusions. In code, use

```js
import {inventory} from './impact/inventory.mjs';
const {modules, entries, rules} = inventory();
const consumers = modules.filter(m => m.dependencies.includes('tax.mjs'));
const inWorkspace = rules.filter(e => e.file.endsWith('-workspace.mjs'));
```

The audit found 350 MAS modules before counting the analysis tools themselves. There are 922 callable exports in these modules. The breakdown at this revision is below.

| Class | Callable exports | Scope |
|---|---:|---|
| Rule | 580 in 139 modules | Calculators, gates, lookups, conversions, dates, filing and procedural decisions, and domain helpers |
| Workspace | 206 | DOM controls, form state, renderers and navigation |
| Support | 136 | Presentation, examples, export rows, search, localization, tool indexes and evidence utilities |

The compiler targets all 580 rule candidates, including nonmonetary and discrete decisions. Examples include the arrow functions `disabilityYearDays` and `monthKey`, the calendar rules inside `assessment-payment.mjs`, and the procedures in `collection-routes.mjs`. The rental and points pages share the engine's `ordinaryRentalAgeComparison` and `salaryPointsComparison` with the compiler. Six computational functions live alongside browser controls and are included explicitly in the inventory regression test.

| Mixed module | Function |
|---|---|
| deposit-indexation-workspace.mjs | depositIndexationComponents |
| deposit-residency-workspace.mjs | depositResidencyTiming |
| foreign-social-workspace.mjs | reviewForeignSocialPayment |
| ruling-fee-workspace.mjs | mergerFeeTier |
| state-loan-workspace.mjs | stateLoanTransitionShare |
| water-sales-workspace.mjs | waterSalesReview |

### Dependency boundaries

Static imports and re-exports are normalized relative to `dist/`. The 139 candidate modules reach 151 modules through static imports, including localization and export helpers. For example, `annual-ledger.mjs` has 17 direct dependencies. This is a conservative import graph. A specific annual ledger scenario may bypass an imported relief. Private helpers and tables participate through the modules that use them, without becoming new public calls.

Literal dynamic imports appear separately under `dynamicImports`. A nonliteral specifier produces null, so it requires review. The extra language catalog imported by `i18n.mjs` illustrates why dynamic dependencies differ from the calculation graph. Also preserve externally supplied lookup rows when comparing rules. For instance, the locality workspace fetches year-specific `legal/localities-*.json` and passes selected data to the model. Those JSON inputs are not JavaScript imports.

The scanner flags direct references to browser globals outside function bodies and records top-level statements other than declarations. This helps identify browser startup code, including `app.mjs`. It cannot establish absence of side effects through arbitrary calls. Compilation and testing assume the trusted MAS checkout. The inventory itself only parses source. A separate test imports the non-browser MAS libraries and compares the real callable namespaces against the static names.

### Scope review and drift

- Acorn resolves exported functions, arrow and function bindings, simple aliases and named re-exports. Module keys use forward slashes. `definedIn` and `line` identify the original declaration. Destructuring that creates new functions, runtime factories and conflicting star exports would need a scanner update if introduced. Runtime parity tests protect the existing library shape.
- Review any new controller-name patterns or changes to support modules. The classification rules are in [inventory.mjs](inventory.mjs). An unknown operation in a workspace enters the rule set by default unless it matches a controller or formatting convention. The analysis pages and modules under the reserved `rule-*`, `impact-*`, `salary-impact` and `salary-affine` names have their own tooling class.
- Some UI callbacks calculate subtotals, render comparisons or select explanatory text. For instance, the financing-refund workspace previews a cap and the charter-exemption workspace selects checks for a payment route. The calculator boundary covers exported domain functions such as `financingExpenseAfterRefund`. It does not make DOM state, private rendering callbacks, HTML narratives, research scripts or source PDFs independently callable. The published site uses `dist/` as its root, as shown in [serve.mjs](../serve.mjs).
- The [corpus loader](corpus/index.mjs) joins captured repository calls and [four reviewed inputs](corpus/supplement.json). The supplements exercise an annual prize baseline, two rest-day functions requiring Date instances, and the salary formula whose final band has an Infinity sentinel. The inventory test checks these native types and results and fails if any candidate lacks an input. One or more examples per function are **entry coverage** only. They cannot certify all paths, domains, or solver support.
- The [implementation plan](../dist/legal/implementation-plan.json) and [ordinance](../dist/legal/ordinance.json) share 581 entries. The plan classifies 255 as limited, 258 as workflow and 68 as historical. These statuses say nothing about compiler success on any individual calculation. The inventory test reconciles IDs and counts independently of compiler fixtures.
