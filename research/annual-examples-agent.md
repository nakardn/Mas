# Annual reconciliation: independent examples research

Checked 6 November 2026. Research-only contribution; no product, test, Git or deployment changes. Owned files are this report and `research/annual-examples/`.

The fixtures distinguish a genuinely published official example from arithmetic constructed from official rates. No product calculator generated expected results. The 2025 annual guide gives annual bands, whereas the April 2026 payroll booklet explicitly provides the widened 2026 annual bands. Thus annual216000 before credits is35034 in2025 and32592 in2026. The arithmetic retains agorot; the guide's printed cumulative2025 table rounds some rows to whole shekels, including269280→51551 versus exact51550.80.

`annual-examples/independent-fixtures.json` contains separate annual216000 examples for each year, equivalent multiple-payer salary ledgers, a calendar point-change example, pooled salary-pension-credit example, a deduction-before-donation-ceiling example, and the actual guide donation example. These are narrow salary-reconciliation fixtures, not comprehensive pension entitlement determinations. In particular, the8148 annual eligible payment base concerns the ordinary insured-salary employee-credit component and does not resolve privileged-member or uninsured-income allocations.

## Published examples and evidential limits

The Tax Authority guide PDF72-73 (printed70-71) gives taxable income100000 and donations36000. Current qualifying base30000, credit10500 and excess donation principal6000 follow. The excess may be used subject to the ceiling in the following three years. This is not a published final-personal-tax example after every credit. The same guide PDF73 explains how payroll donation evidence and Form106 are reported in the annual return; payroll credit must not become an extra annual credit on top of recomputing the donation entitlement.

The official Ministry of Defense discharged-service article gives a July start at10000 monthly, six-month salary60000, explaining annual taxation and possible coordination/refund. It publishes no precise withholding or refund. A constructed full-year resident2.25-point extension yields zero income tax on60000, but that calculation is ours and does not establish39A eligibility. The article is official Ministry of Defense guidance, not a Tax Authority article.

The Tax Authority guide PDF30 (printed28) has an actual cross-year maternity example:84000 benefit and21000 tax withheld for105 entitlement days,61 in2024 and44 in2025. It allocates48800/12200 to2024 and35200/8800 to2025. This is optional benefit spreading requiring annual returns for affected years, not a general rule for moving salary to the year worked. Same page says employment cash and noncash values belong in salary income and that National Insurance reserve payments already included in106 must not be entered a second time as direct benefits.

Guide PDF31 says employer pension and study-fund taxable excess calculations aggregate all employers and use Form134. Those employer-contribution ceilings must not be confused with employee45A credit caps. Guide PDF72 explicitly says full pension-credit utilization following tax coordination for several workplaces or salary plus pension occurs within the annual return.

## Integration implications

- Sum taxable salary and eligible annual components across payers before applying one annual set of brackets and relevant personal caps. Tax withheld is a payment credit against the annual result, not an income deduction. Positive estimate is not an approved refund.
- Use calendar credit units once per month across all employers. Explicit externally verified point-months can demonstrate arithmetic, but a generic monthly switch must not invent statutory eligibility/proration for every relief type.
- Preserve the distinction between taxable salary and cash salary. Adding an employer noncash value changes the tax base without adding cash to take-home pay. Form106 salary already includes reported taxable values.
- Keep employee pension contributions, employer contributions and deductible pension allocations separate. Never deduct and credit the same allocation twice.
- A permitted deduction reduces taxable income before brackets and the donation30% ceiling. Donation credit is then bounded by available tax. Excess donation principal above the ceiling is distinct from unusable credit due to the zero-tax floor.
- Do not reconstruct annual National Insurance or health charges by applying annual income-tax averaging. No numerical NI fixture is certified here; the equivalent ledgers intentionally assert income-tax equivalence only. Monthly NI coordination belongs in its own calculation scope.
- The2025 guide's multiple-employer filing-exemption conditions (PDF5) concern return-filing duties and withholding arrangements. They do not prescribe a separate final annual rate for second-job income.

## Read scope and verification

Read relevant extracted text from guide PDF5,30,31,71,72,73,98 and payroll PDF10-12; visual inspection performed here on guide PDF98 annual table, guide PDF73 donation continuation and payroll PDF10 annual table. PNG evidence is saved under `annual-examples/`. MOD article tax explanation was read from locally archived HTML with markup removed. No claim of full-document or complete legislative-chain review.

Instruction12/2025 payroll donation integration was discovered through official search, but direct PDF retrieval was unavailable (403/DNS reported by sibling). Its search snippet is discovery only and is not used as certified evidence or fixture input.
