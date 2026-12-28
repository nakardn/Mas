# Numeric tracing across MAS

Rebuild with `node impact/corpus/probe.mjs`. Use `--check` to check this summary or `--json` for each export, case index, selected axis and result field.

The probe executed 1146 fixtures for 580 inventory exports, with 1510 accepted neighboring inputs and 324 rejected perturbations. Every fixture and accepted neighbor was checked against the original implementation.

| Strongest observed result | Exports | Meaning |
|---|---:|---|
| arithmetic | 313 | A changing, non-echo output shares one x-dependent arithmetic graph across neighboring values. |
| literals | 20 | A changing, non-echo output needs separate constant pieces. This can reflect branching or loss of symbolic information. |
| fallback | 12 | Changing non-echo values required a fallback or multiple traces without one shared arithmetic graph. |
| echo | 31 | A changing scalar only repeats the input values on the tested grid. |
| flat | 11 | A numeric output exists but no common numeric leaf changed on these probes. |
| nonnumeric | 29 | No numeric leaf was available across two accepted calls. |
| rejected | 17 | No supported neighbor was accepted. |
| untested | 147 | No eligible numerical input axis was found. |

The search tries up to eight finite numeric leaves with at most two decimal places per fixture, favoring amounts. It varies one input by one unit or by 0.01 for fractional inputs, skips negative neighbors for nonnegative values and stays within ±1 billion. An exception or nullish MAS result rejects that perturbation. A returned review state can still count as a successful invocation.

For each axis it tests up to four changing output leaves, preferring non-echoes. The probe runs an identical-version comparison and replays every selected piece on all two or three grid values. A disagreement fails the run. The first applicable category in the table wins per export, and search stops on arithmetic success.

These are local tracing diagnostics. They provide no guarantee for other inputs, policy changes, untested branches or legal eligibility. A constant piece may conceal an arithmetic expression the compiler cannot recover.
