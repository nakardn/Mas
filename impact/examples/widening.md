# Earned-income tax impact · 2025 → 2026

MAS rounded calculation · monthly · ILS unless indicated.

Income 0.00 … 1,000,000,000.00, other credits 0.00 … 1,000,000,000.00.

Each input is one profile, income and other-credit amount on the agora grid. Counts describe this grid only.

## Effects

| Amount | Minimum | Maximum |
|---|---:|---:|
| originalTax | 0.00 | 499,989,035.20 |
| proposedTax | 0.00 | 499,988,615.30 |
| taxChange | -419.90 | 0.00 |
| netChange | 0.00 | 419.90 |
| grossTaxChange | -419.90 | 0.00 |
| usedCreditChange | -419.90 | 0.00 |

Changes are proposed minus original. Net is income less this tax alone. Gross tax precedes all credits.

- Tax change min · No points, income 25,099.79, other credits 0.00, tax 5,226.83 → 4,806.93
- Tax change max · No points, income 0.00, other credits 0.00, tax 0.00 → 0.00

## Checks

- Equal liability everywhere · DISPROVED · No points, income 25,099.79, other credits 0.00, tax 5,226.83 → 4,806.93
- Nobody pays more · PROVED
- Proposed liability is nonnegative · PROVED
- netChange <= 419.89 ILS · DISPROVED · No points, income 25,099.79, other credits 0.00, tax 5,226.83 → 4,806.93

## Who is affected?

For each profile the ranges show incomes with **at least one** admissible other-credit amount in each group. Ranges include both endpoints and can overlap. The formulas below classify individual pairs.

### No points

Points 0 → 0. Point credits P = 0, Q = 0 agorot.

- winners (2499890354026419753296 inputs) · 16,150.02 / 16,150.05 … 16,150.07 / 16,150.09 … 1,000,000,000.00
- losers (0 inputs) · none
- unaffected (7500109646173580246705 inputs) · 0.00 … 1,000,000,000.00
- Minimum tax change -419.90 · 25,099.79 / 25,099.82 / 25,099.85 / 25,099.88 / 25,099.90 … 25,099.91 / 25,099.93 … 1,000,000,000.00
- Maximum tax change 0.00 · 0.00 … 1,000,000,000.00

## Exact piecewise calculation

Use **agorot** for x (income), c (other credits), P, Q and formula results. R rounds half up to an integer. Income ranges in the first column are ILS.

| Income | Original gross G | Proposed gross H |
|---|---|---|
| 0.00 … 7,009.99 | R(10x/100) | R(10x/100) |
| 7,010.00 … 10,059.99 | R(14x/100 − 28040) | R(14x/100 − 28040) |
| 10,060.00 … 16,149.99 | R(20x/100 − 88400) | R(20x/100 − 88400) |
| 16,150.00 … 18,999.99 | R(31x/100 − 266050) | R(20x/100 − 88400) |
| 19,000.00 … 22,439.99 | R(31x/100 − 266050) | R(31x/100 − 297400) |
| 22,440.00 … 25,099.99 | R(35x/100 − 355810) | R(31x/100 − 297400) |
| 25,100.00 … 46,689.99 | R(35x/100 − 355810) | R(35x/100 − 397800) |
| 46,690.00 … 60,129.99 | R(47x/100 − 916090) | R(47x/100 − 958080) |
| 60,130.00 … 1,000,000,000.00 | R(50x/100 − 1096480) | R(50x/100 − 1138470) |

Set A = G − P and B = H − Q. Tax change is max(0, B − c) − max(0, A − c).

- If A > B and c < A, the saving is min(A − B, A − c).
- If B > A and c < B, the loss is min(B − A, B − c).
- If A = B or c ≥ max(A, B), tax is unchanged.

Exact over the stated grid · 910 cells · 4 distinct extremal witnesses replayed. Eligibility is assumed.

## Reproduction input

```json
{
  "original": {
    "year": 2025
  },
  "proposed": {
    "year": 2026
  },
  "credits": [
    0,
    1000000000
  ],
  "property": {
    "metric": "netChange",
    "op": "<=",
    "value": 419.89
  }
}
```
