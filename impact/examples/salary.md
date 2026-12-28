# Monthly salary impact

Amounts are ILS for a fixed profile. The changes below are proposed minus original. A larger deduction reduces take-home pay.

| Component | Original | Proposed | Change |
|---|---:|---:|---:|
| Cash salary | 24000.00 | 24000.00 | 0.00 |
| Income tax | 3683.85 | 3313.35 | -370.50 |
| National Insurance | 1220.90 | 1383.87 | 162.97 |
| Health insurance | 1091.36 | 1091.36 | 0.00 |
| Employee pension | 1440.00 | 1440.00 | 0.00 |
| Take-home pay | 16563.89 | 16771.42 | 207.53 |
| Pension credit before capacity | 237.65 | 237.65 | 0.00 |
| Employer NI (separate) | 1585.98 | 1585.98 | 0.00 |

## MAS arithmetic

Checked 0 to 60000 inclusive in 1 ILS steps. Classification uses the sign of the full unrounded difference.

- 29889 gains, including 1 below one agora
- 23218 losses, including 0 below one agora
- 6894 unchanged
- Minimum -72.47000000000116 at salary 19000
- Maximum 227.52999999999884 at salary 22000

| From | Through | Net effect |
|---:|---:|---|
| 0 | 6892 | unchanged |
| 6893 | 11752 | gain |
| 11753 | 11753 | unchanged |
| 11754 | 19724 | loss |
| 19725 | 44753 | gain |
| 44754 | 60000 | loss |

## Idealized net change

Continuous decimal calculation, independent of grid limits and filtering. Each row gives slope × salary + intercept until the next start. A zero at a start can differ from MAS by floating-point noise.

| Start | Slope | Intercept |
|---:|---:|---:|
| 0 | 0 | 0 |
| 544500/79 | 79/1000 | -1089/2 |
| 7010 | 119/1000 | -8249/10 |
| 865400/119 | 0 | 81/2 |
| 7703 | -1/100 | 11753/100 |
| 11753 | -1/100 | 11753/100 |
| 19000 | 1/10 | -197247/100 |
| 197247/10 | 1/10 | -197247/100 |
| 22000 | -1/100 | 44753/100 |
| 44753 | -1/100 | 44753/100 |
| 51910 | 0 | -7157/100 |

## Replay input

```json
{
  "profile": {
    "points": 2.25,
    "pensionRate": 6
  },
  "proposed": {
    "point": 260,
    "changes": [
      {
        "band": 3,
        "ceiling": 22000
      }
    ],
    "nationalHigh": 800
  },
  "salary": 24000,
  "grid": {
    "from": 0,
    "to": 60000,
    "step": 1
  }
}
```
