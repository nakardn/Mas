# Earned-income tax impact · 2026 → 2026

MAS rounded calculation · monthly · ILS unless indicated.

Income 0.00 … 40,000.00, other credits 0.00.

Each input is one profile, income and other-credit amount on the agora grid. Counts describe this grid only.

## Effects

| Amount | Minimum | Maximum |
|---|---:|---:|
| originalTax | 0.00 | 9,477.50 |
| proposedTax | 0.00 | 9,598.90 |
| taxChange | -18.00 | 121.40 |
| netChange | -121.40 | 18.00 |
| grossTaxChange | 0.00 | 139.40 |
| usedCreditChange | 0.00 | 18.00 |

Changes are proposed minus original. Net is income less this tax alone. Gross tax precedes all credits.

- Tax change min · 2.25 points, income 5,625.00, other credits 0.00, tax 18.00 → 0.00
- Tax change max · 2.25 points, income 18,999.92, other credits 0.00, tax 2,371.48 → 2,492.88

## Checks

- Equal liability everywhere · DISPROVED · 2.25 points, income 18,999.92, other credits 0.00, tax 2,371.48 → 2,492.88
- Nobody pays more · DISPROVED · 2.25 points, income 18,999.92, other credits 0.00, tax 2,371.48 → 2,492.88
- Proposed liability is nonnegative · PROVED
- netChange >= 0 ILS · DISPROVED · 2.25 points, income 18,999.92, other credits 0.00, tax 2,371.48 → 2,492.88

## Who is affected?

For each profile the ranges show incomes with **at least one** admissible other-credit amount in each group. Ranges include both endpoints and can overlap. The formulas below classify individual pairs.

### 2.25 points

Points 2.25 → 2.25. Point credits P = 54450, Q = 56250 agorot.

- winners (641445 inputs) · 5,445.05 … 11,859.11 / 11,859.13 … 11,859.16 / 11,859.18 … 11,859.21 / 11,859.23 … 11,859.26 / 11,859.28 … 11,859.30 / 11,859.33 … 11,859.35 / 11,859.38 … 11,859.40 / 11,859.43 … 11,859.45 / 11,859.48 … 11,859.49 / 11,859.53 … 11,859.54 / 11,859.58 … 11,859.59 / 11,859.63 … 11,859.64 / 11,859.68 … 11,859.69 / 11,859.73 / 11,859.78 / 11,859.83 / 11,859.88
- losers (2813951 inputs) · 11,860.12 / 11,860.17 / 11,860.22 / 11,860.27 / 11,860.31 … 11,860.32 / 11,860.36 … 11,860.37 / 11,860.41 … 11,860.42 / 11,860.46 … 11,860.47 / 11,860.50 … 11,860.52 / 11,860.55 … 11,860.57 / 11,860.60 … 11,860.62 / 11,860.65 … 11,860.67 / 11,860.70 … 11,860.72 / 11,860.74 … 11,860.77 / 11,860.79 … 11,860.82 / 11,860.84 … 11,860.87 / 11,860.89 … 40,000.00
- unaffected (544605 inputs) · 0.00 … 5,445.04 / 11,859.12 / 11,859.17 / 11,859.22 / 11,859.27 / 11,859.31 … 11,859.32 / 11,859.36 … 11,859.37 / 11,859.41 … 11,859.42 / 11,859.46 … 11,859.47 / 11,859.50 … 11,859.52 / 11,859.55 … 11,859.57 / 11,859.60 … 11,859.62 / 11,859.65 … 11,859.67 / 11,859.70 … 11,859.72 / 11,859.74 … 11,859.77 / 11,859.79 … 11,859.82 / 11,859.84 … 11,859.87 / 11,859.89 … 11,860.11 / 11,860.13 … 11,860.16 / 11,860.18 … 11,860.21 / 11,860.23 … 11,860.26 / 11,860.28 … 11,860.30 / 11,860.33 … 11,860.35 / 11,860.38 … 11,860.40 / 11,860.43 … 11,860.45 / 11,860.48 … 11,860.49 / 11,860.53 … 11,860.54 / 11,860.58 … 11,860.59 / 11,860.63 … 11,860.64 / 11,860.68 … 11,860.69 / 11,860.73 / 11,860.78 / 11,860.83 / 11,860.88
- Minimum tax change -18.00 · 5,624.95 … 10,060.11 / 10,060.13 … 10,060.16 / 10,060.18 … 10,060.21 / 10,060.23 … 10,060.26 / 10,060.28 … 10,060.30 / 10,060.33 … 10,060.35 / 10,060.38 … 10,060.40 / 10,060.43 … 10,060.45 / 10,060.48 … 10,060.49 / 10,060.53 … 10,060.54 / 10,060.58 … 10,060.59 / 10,060.63 … 10,060.64 / 10,060.68 … 10,060.69 / 10,060.73 / 10,060.78 / 10,060.83 / 10,060.88
- Maximum tax change 121.40 · 18,999.92 / 18,999.96 … 18,999.97 / 18,999.99 … 40,000.00

## Exact piecewise calculation

Use **agorot** for x (income), c (other credits), P, Q and formula results. R rounds half up to an integer. Income ranges in the first column are ILS.

| Income | Original gross G | Proposed gross H |
|---|---|---|
| 0.00 … 7,009.99 | R(10x/100) | R(10x/100) |
| 7,010.00 … 10,059.99 | R(14x/100 − 28040) | R(14x/100 − 28040) |
| 10,060.00 … 18,499.99 | R(20x/100 − 88400) | R(21x/100 − 98460) |
| 18,500.00 … 18,999.99 | R(20x/100 − 88400) | R(31x/100 − 283460) |
| 19,000.00 … 25,099.99 | R(31x/100 − 297400) | R(31x/100 − 283460) |
| 25,100.00 … 40,000.00 | R(35x/100 − 397800) | R(35x/100 − 383860) |

Set A = G − P and B = H − Q. Tax change is max(0, B − c) − max(0, A − c).

- If A > B and c < A, the saving is min(A − B, A − c).
- If B > A and c < B, the loss is min(B − A, B − c).
- If A = B or c ≥ max(A, B), tax is unchanged.

Exact over the stated grid · 1200 cells · 4 distinct extremal witnesses replayed. Eligibility is assumed.

## Reproduction input

```json
{
  "original": {
    "year": 2026
  },
  "proposed": {
    "year": 2026,
    "pointValue": 250,
    "changes": [
      {
        "band": 3,
        "percent": 21,
        "ceiling": 18500
      }
    ]
  },
  "income": [
    0,
    40000
  ],
  "profiles": [
    {
      "name": "2.25 points",
      "points": 2.25
    }
  ],
  "property": {
    "metric": "netChange",
    "op": ">=",
    "value": 0
  }
}
```
