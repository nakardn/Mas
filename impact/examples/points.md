# Earned-income tax impact · 2026 → 2026

MAS rounded calculation · annual · ILS unless indicated.

Income 0.00 … 1,000,000,000.00, other credits 0.00.

Each input is one profile, income and other-credit amount on the agora grid. Counts describe this grid only.

## Effects

| Amount | Minimum | Maximum |
|---|---:|---:|
| originalTax | 0.00 | 499,856,849.60 |
| proposedTax | 0.00 | 499,856,633.60 |
| taxChange | -552.00 | 0.00 |
| netChange | 0.00 | 552.00 |
| grossTaxChange | 0.00 | 0.00 |
| usedCreditChange | 0.00 | 552.00 |

Changes are proposed minus original. Net is income less this tax alone. Gross tax precedes all credits.

- Tax change min · One child turning 3, income 139,290.00, other credits 0.00, tax 552.00 → 0.00
- Tax change max · Resident base, income 0.00, other credits 0.00, tax 0.00 → 0.00

## Checks

- Equal liability everywhere · DISPROVED · One child turning 3, income 139,290.00, other credits 0.00, tax 552.00 → 0.00
- Nobody pays more · PROVED
- Proposed liability is nonnegative · PROVED
- netChange <= 500 ILS · DISPROVED · One child turning 3, income 139,290.00, other credits 0.00, tax 552.00 → 0.00

## Who is affected?

For each profile the ranges show incomes with **at least one** admissible other-credit amount in each group. Ranges include both endpoints and can overlap. The formulas below classify individual pairs.

### Resident base

Points 2.25 → 2.25. Point credits P = 653400, Q = 675000 agorot.

- winners (99993465996 inputs) · 65,340.05 … 1,000,000,000.00
- losers (0 inputs) · none
- unaffected (6534005 inputs) · 0.00 … 65,340.04
- Minimum tax change -216.00 · 67,499.95 … 1,000,000,000.00
- Maximum tax change 0.00 · 0.00 … 65,340.04

### One child turning 3

Points 5.75 → 5.75. Point credits P = 1669800, Q = 1725000 agorot.

- winners (99986346998 inputs) · 136,530.03 … 1,000,000,000.00
- losers (0 inputs) · none
- unaffected (13653003 inputs) · 0.00 … 136,530.02
- Minimum tax change -552.00 · 139,289.98 … 1,000,000,000.00
- Maximum tax change 0.00 · 0.00 … 136,530.02

### One child turning 6

Points 3.25 → 3.25. Point credits P = 943800, Q = 975000 agorot.

- winners (99990855140 inputs) · 91,448.61 … 1,000,000,000.00
- losers (0 inputs) · none
- unaffected (9144861 inputs) · 0.00 … 91,448.60
- Minimum tax change -312.00 · 93,677.11 … 1,000,000,000.00
- Maximum tax change 0.00 · 0.00 … 91,448.60

## Exact piecewise calculation

Use **agorot** for x (income), c (other credits), P, Q and formula results. R rounds half up to an integer. Income ranges in the first column are ILS.

| Income | Original gross G | Proposed gross H |
|---|---|---|
| 0.00 … 84,119.99 | R(10x/100) | R(10x/100) |
| 84,120.00 … 120,719.99 | R(14x/100 − 336480) | R(14x/100 − 336480) |
| 120,720.00 … 227,999.99 | R(20x/100 − 1060800) | R(20x/100 − 1060800) |
| 228,000.00 … 301,199.99 | R(31x/100 − 3568800) | R(31x/100 − 3568800) |
| 301,200.00 … 560,279.99 | R(35x/100 − 4773600) | R(35x/100 − 4773600) |
| 560,280.00 … 721,559.99 | R(47x/100 − 11496960) | R(47x/100 − 11496960) |
| 721,560.00 … 1,000,000,000.00 | R(50x/100 − 13661640) | R(50x/100 − 13661640) |

Set A = G − P and B = H − Q. Tax change is max(0, B − c) − max(0, A − c).

- If A > B and c < A, the saving is min(A − B, A − c).
- If B > A and c < B, the loss is min(B − A, B − c).
- If A = B or c ≥ max(A, B), tax is unchanged.

Exact over the stated grid · 3300 cells · 3 distinct extremal witnesses replayed. Eligibility is assumed.

## Reproduction input

```json
{
  "original": {
    "year": 2026
  },
  "proposed": {
    "year": 2026,
    "pointValue": 250
  },
  "periods": 12,
  "profiles": [
    {
      "name": "Resident base",
      "points": 2.25
    },
    {
      "name": "One child turning 3",
      "resident": {
        "base": 2.25,
        "children": [
          {
            "birthYear": 2023,
            "allocation": "column1"
          }
        ],
        "scopeVerified": true
      }
    },
    {
      "name": "One child turning 6",
      "resident": {
        "base": 2.25,
        "children": [
          {
            "birthYear": 2020,
            "allocation": "column2"
          }
        ],
        "scopeVerified": true
      }
    }
  ],
  "property": {
    "metric": "netChange",
    "op": "<=",
    "value": 500
  }
}
```
