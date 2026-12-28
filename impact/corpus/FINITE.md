# Finite-domain checks across MAS

Run `node impact/corpus/finite.mjs` to regenerate, `--check` to verify the summary, or `--json` to inspect the chosen axes and outcomes by export.

Checked 272 of 580 rule exports over 738 input combinations. 308 lacked a second case with a differing eligible categorical input.

| Checked subset | Exports |
|---|---:|
| Includes a boolean axis | 19 |
| Includes a code axis | 158 |
| Includes a date axis | 109 |
| Two or more axes | 49 |
| Separate scenario edit | 139 |
| Identical versions only | 133 |
| Complete diagrams | 229 |
| Partial diagrams | 43 |
| Changed and unchanged outputs both observed | 11 |

The original calls yielded 295 changed, 329 unchanged and 114 unresolved pairs. Every decision path, outcome count, first changed witness and equivalence status was checked independently against the original modules. A novel combination can fail a validation gate. Such pairs stay unresolved and prevent a universal result.

Axes use distinct fixture values at shared paths, preferring booleans, then short code-shaped strings and ISO date strings. The heuristic cannot establish statutory membership. With multiple differing fields, one field is reserved for a separate input change and up to three categorical axes remain. Other inputs stay fixed at the first fixture. Results by axis type overlap.

These are whole-output comparisons, including status fields, labels and returned inputs. A difference need not be monetary or establish the impact of a legislative amendment. This diagnostic complements [numeric tracing](PROBE.md). It does not imply a rule has a verified general arithmetic formula.
