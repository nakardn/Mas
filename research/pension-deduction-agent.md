# Section 47 pension deductions: bounded research

Checked 6 November 2026. Research only; no product code, tests, Git or deployment changed. No deposit, election, payroll instruction, claim or filing occurred.

All structured section 47 text was read in full and compared with the official-hosted reference PDF pages 47–48, both rendered and visually checked. The 2025 annual guide PDF62–64 was individually read and visually checked; only the pension continuation at the top of PDF65 was read, not all unrelated material on that page. The official 2026 payroll booklet PDF12 was individually read and visually checked. The complete one-page official-hosted age-50 regulations were downloaded, read and visually checked. Exact original/reused source hashes and bounded read scopes are in `pension-deduction/sources.json`.

## Governing sources

- Ordinance, section 47: https://www.btl.gov.il/Laws1/00_0103_000000.pdf, PDF47–48.
- Tax Authority 2025 annual guide: https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf, PDF62–65 / printed60–63.
- Tax Authority April 2026 payroll booklet: https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2026.pdf, PDF12.
- Regulations under 47(d), complete one page: https://www.btl.gov.il/Laws1/02_0103_100099.pdf. Regulations dated19December1979, published14January1980, operation from tax1979. This is the retained official-hosted consolidation, not a complete current amendment-chain certification.

## Definitions and supported current reference amounts

For 2025 and 2026, the employment qualifying-income ceiling **L=116,400**; non-employment qualifying-income ceiling **H=164,400**; the 2.5L high-income boundary **291,000**. The 2026 official table prints monthly9,700 /13,700 /24,250 and annual privileged-member reference26,436. The 2025 guide uses24,069.

These are different income definitions, not one interchangeable “pension income” field:

- **T**, all relevant taxable income before 47 and 47A, after the other applicable deductions. The guide expressly includes relevant taxable income from its ordinary-income parts and capital gain. It is not raw business receipts or necessarily cash salary. Expense/loss/exemption and special-route classification remains external.
- **W**, taxable employment income. **B**, insured employment income: pay for which the employer paid into an annuity pension fund, or pay carrying a pension entitlement by law or contract. The guide points to the actual Form106 figure. Pensionable cash pay or employee contribution amount alone does not establish B.
- **P**, actual eligible standalone annuity deposits available for the deduction calculation, with certificates and actual claimant/beneficiary established. Do not include the same amount twice as payroll and independent deposits, or invent payment from a desired saving.
- **S**, all eligible pension contributions paid for the individual that establish privileged-member status. The official guide says employer contributions for an employee count; verify actual eligible components from certificates rather than blindly adding every payroll employer amount.
- **Income for an independent member**, for privileged tier1: max(0,min(T,L)−B).
- **Additional income**, for privileged tier2: max(0,min(min(T−B,L),min(T,2.5L)−max(B,L))). Both caps and the higher-of-B-or-L subtraction matter.

The published status reference is rounded to whole shekels. Literal16%×12×12,536 =24,069.12 for2025;16%×12×13,769 =26,436.48 for2026, versus the printed24,069/26,436. Exact sub-shekel status-boundary rounding was not verified. Prefer independently verified actual status and a disclosed published-reference pool; do not automatically certify membership at a cents boundary. Section47 uses **not less than**, not a strict greater-than status test.

## Ordinary route: 47(b)

The statute's main wording describes a person who is not privileged. The official guide PDF62 nevertheless explicitly says a person meeting privileged status may request ordinary-route calculation, referring to fields233/234 and the actual official request. This is a source/administrative route distinction to retain; do not infer an unrestricted automatic optimization or submit an election.

For a supported ordinary employment-only case under50, the deduction ceiling is:

`wageBase = max(0, min(W−B, L, min(W,2.5L)−B))`

`deductionMaximum = min(P, 5% × wageBase)`

This prioritises uninsured wages within the qualifying-income amount. It is **not** the privileged-tier1 expression min(T,L)−B. The published salary200,000 / insured160,000 / independent deposit3,000 example gives wageBase40,000, deduction2,000 and1,000 residual for credit consideration. Using min(200000,116400)−160000 would wrongly give zero.

For a non-employment income N, its ordinary qualifying-income amount is min(N,H) if there is no employment income. In a mixed-income case, use min(N,max(0,H−min(W,L))) because employment is counted first for the mixed qualifying-income ceiling. The under50 non-employment deduction cap is7% of that qualifying amount, with an additional deduction of the eligible annuity payment above12% of that amount, capped at another4%. Actual total deduction cannot exceed actual eligible payments. The final maximum is11% of the relevant qualifying non-employment income, not a blanket11% of every deposit.

**Important mixed-income allocation fixture:** PDF63 uses W60,000, B50,000, N100,000, P14,000. The wage ceiling is500; nonwage qualifying income is100,000; the guide uses the **full14,000** to test14% of nonwage qualifying income and obtains9,000 nonwage deduction, total9,500. Do not silently subtract the wage500 from the payment before the12%-excess test: that would produce a different9,000 total. This guide example supports using the complete selected47 payment in that gate, with total actual deduction bounded by the available payment, rather than an invented pre-split into separate pots. Any broader mixed-source allocation/optimization still needs explicit review.

## Age50 at the start of the tax year: regulations under 47(d)

The complete regulation applies to **47(b)**, not privileged47(b1). The actual age condition is50 already at the beginning of the tax year; a birthday later in the year is different.

- Employment branch: the rate becomes7.5%, but the ordinary original5%×L monetary deduction ceiling remains **5,820**. A supported calculation can show min(P,7.5%×verified wageBase,5820). The insured/high-income base limitations still need to be preserved; the increase is not7.5% of all salary.
- Non-employment branch: base rate10.5%, subject to its original7%×H cap **11,508**. The additional rule starts only where the actual annuity payment exceeds the deduction allowed under that base paragraph **plus5% of the qualifying income**. The excess can add up to6% of that income, with overall original11%×H cap **18,084**. Do not substitute the under50 generic12%-of-income trigger: the regulation expressly uses actual allowed base deduction plus5%.
- In derived arithmetic, ordinary nonwage age50 base=min(10.5%×Q,11508), additional=min(max(P−base−5%×Q,0),6%×Q), combined nonwage cap=min(base+additional,18084), then actual payment conservation. This is a direct formula derivation, not a newly found official worked numeric fixture.

The guide PDF63 repeats the higher rates and unchanged caps. No independently published complete numeric age50 example was found in this bounded research. Full special classifications, spouse allocation and all historic regulations remain pending.

## Privileged route: 47(b1)

With independently verified privileged status and eligible actual claimant/deposits:

`A=max(0,min(T,L)−B)`

`D1max=min(P,11%×A)`

`C=max(0,min(min(T−B,L),min(T,2.5L)−max(B,L)))`

`P2=max(0,min(S−publishedStatusReference,P−actualD1))`

`D2max=min(P2,7%×C + min(max(P2−12%×C,0),4%×C))`

The actual first-tier amount is excluded from the second-tier pool. Amounts bringing the member up to the status threshold are also excluded there. Remaining standalone contributions not deducted can enter45A consideration; they are not automatically fully creditable. Section47(c) expressly prevents using a deducted amount again under45A, and47(b2) prevents deducting it under both routes.

Choosing a smaller first-tier deduction changes the actual second-tier pool. For a **maximum-only** component, taking maximumD1 gives a maximum total47 deduction: D1+g(min(S−threshold,P−D1)) is nondecreasing because g's slopes are0 or1. A constructed conserving trace for a user-selected totalD not exceeding that maximum is D1chosen=min(D,D1max), D2chosen=D−D1chosen. This is a mathematical inference, not an official mandated allocation sequence or an actual election. It should be labelled as such; the actual chosen allocation and broader tax interactions remain separate.

No spouse transfer is inferred for establishing privileged status or moving certificates. The statute's spouse/beneficiary and adult-child branches require actual records; the guide requires Form158 for the adult-child route. Do not include spouse/child deposits automatically in an ordinary employee model.

## Independent official fixtures and confirmed source conflicts

Clean ordinary fixtures, PDF63:

1. Non-employment taxable100,000, annuity payment10,000 →7,000 deduction; payment14,500 →9,500 deduction.
2. Employment200,000, insured160,000, independent payment3,000 →2,000 deduction.
3. Employment60,000, insured50,000, nonemployment100,000, payment14,000 →500+9,000=9,500 deduction.

Clean privileged fixture **C**, PDF64 and continuation65:

W100,000, B80,000, N90,000, salaried contributions including employer15,000, independent10,000, total25,000. A36,400 →D1=4,004. C73,600. P2=min(25,000−24,069=931,10,000−4,004=5,996)=931. D2=931, totalD=4,935, independent residual5,065. This is a2025 source fixture, not a2026 membership/threshold fixture.

Confirmed visually in the original PDF64, not an OCR-only issue:

- Example **A**: W300,000, B120,000, salaried18,000, independent20,000, total38,000. The preceding text's P2 minimum gives13,931, but the example uses20,000 and prints12,804 deduction. Using the stated pool rule and exact arithmetic gives7%×116,400=8,148 because13,931 is below12%×116,400=13,968. Do **not** use the printed12,804 as an unqualified verified full fixture. The conflict needs interpretation/source reconciliation, not silent law changes.
- Example **B**: first-tier line prints11%×116,400=12,408; correct arithmetic is12,804 and the later total uses that correct figure. Second-tier15,931/116,400 is rounded to13.7%, leading to printed10,127. Exact excess calculation is8,148+(15,931−13,968)=10,111; exact total22,915 rather than printed22,931. Keep source rounding/typo explicit; do not copy rounded intermediate rates into the engine.
- Example **C**'s displayed931/73,600≈1.2% is rounded but below the trigger, so the final4,935 remains unaffected.

The independent pension-examples researcher separately reported the same A/B/C findings to the parent.

## Implementation limits and practical workflow

A useful annual worksheet should separate actual taxable income, insured pay, actual employee versus employer versus independent deposits, externally established member/route status, deduction ceiling, selected deduction, remaining deposit and actual45A credit capacity. Recompute the income-tax bands on the reduced taxable base rather than multiplying a deduction by the highest marginal rate regardless of bracket crossing. Distinguish nominal relief, usable relief and tax actually withheld; a deduction or credit is not a deposit refund.

Use annual certificates and all Form106 records, retain actual claim/election evidence, reconcile already allowed payroll relief and avoid reusing deposits between spouses, routes, deduction and credit. Full recognized-contribution categories, special income/exemption/loss interaction, mandatory deposits, National Insurance effects, child/spouse allocation, life/survivor/disability insurance and full pension optimization require their own verified treatment. This research supplies the section47 deduction basis and selected official examples, not a complete45A engine, product recommendation or full assessment.

All comprehensive legal, amendment/commencement, regulation and interpretation review remains pending. The example conflicts, exact membership cents boundary, special age50/mixed cases and actual taxpayer elections must remain visible.
