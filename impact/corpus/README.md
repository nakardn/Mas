# MAS compiler replay inputs

Use `import {cases} from './impact/corpus/index.mjs'` from the project root. Each row holds a module relative to `dist/`, its exported function name, a source test basename and the positional arguments. Clone arguments with `structuredClone` before varying them. Calculate reference outputs with the original engine on each run.

Run from the repository root with Node 22.15+ or 24 and the project development dependencies installed.

```sh
node impact/corpus/build.mjs
node impact/corpus/build.mjs --check
node --test tests/compiler-corpus.test.mjs tests/compiler-inventory.test.mjs
node impact/corpus/probe.mjs --check
node impact/corpus/finite.mjs --check
```

The builder uses the [rule inventory](../INVENTORY.md) to select exports. A synchronous module hook instruments their bindings in isolated test workers, including helpers called from other rules. Unmodified test assertions must pass before any captured file is published. The original test modules and production files stay untouched. Tests for the compiler, showcases and impact analyzer itself are excluded from capture to avoid feeding generated examples back into the corpus.

Each call snapshots arguments before execution. Throws, nullish results, promises, oversized inputs, markup, paths and HTTP references are omitted. Plain inputs must round-trip through JSON without changing types or values. A bounded score prioritizes nonzero numerical outputs and inputs. Deterministic ordering retains up to two distinct argument lists per export. Provenance refers to the test worker that exercised the call, including indirect calls.

The builder selected 1,142 cases for 576 exports. The [supplement](supplement.json) adds four reviewed cases, including calendar rules using native Dates and the salary policy containing an infinite final threshold. Only this file uses tagged values, decoded by the loader. Its cases are checked explicitly in [the inventory test](../../tests/compiler-inventory.test.mjs). The [replay test](../../tests/compiler-corpus.test.mjs) compares two uninstrumented executions of each case and checks for input mutation.

These are synthetic examples from the local test suite. A successful call can return a review state or an eligibility decision. Replay demonstrates one reachable invocation per covered entry point at minimum. It does not establish branch coverage, input admissibility, or symbolic equivalence over an entire domain.

The [numeric probe](PROBE.md) varies nearby inputs and distinguishes shared arithmetic expressions from echoes, constant pieces, and cases without a supported numeric sweep. The [finite-domain probe](FINITE.md) checks categorical decision diagrams against independent engine calls using combinations of booleans, codes and dates observed in the fixtures. Both diagnostics run separately from the ordinary test suite.
