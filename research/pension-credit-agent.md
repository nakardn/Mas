# Section45A pension and insurance credit research

Research date:2026-11-06. Bounded research only; no product implementation, Git action, or deployment. Original-source URLs, SHA256 hashes, sizes and precise reading scopes are in `research/pension-credit/sources.json`. PDF page numbers below are physical, one-based pages. This report does not certify the entire Ordinance or a universal optimal contribution allocation.

## Primary evidence

- Official consolidated Ordinance: https://www.btl.gov.il/Laws1/00_0103_000000.pdf — complete45A visually checked on PDF46; complete45A and47 read in transcription. Section1 definition of taxable income visually checked on official PDF5.
- Tax Authority2025 annual-return guide: https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf —47 on PDF62–64;45A and examples on PDF71–72 (printed69–70); summary PDF96. The guide is the detailed return-filling instruction used here; no separate1301-instruction document was audited.
- Official2025 annual deductions booklet: https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/he/generalInformation_income-tax-yearly-deductions-booklet_yearly-deductions-booklet-2025.pdf — PDF12. Cover identifies2025; document updated21January2026.
- Official2026 payroll booklet: https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2026.pdf — PDF12.
- Historical Tax Authority circular04/2008: https://www.gov.il/BlobFolder/policy/income-tax-inst-04-2008/he/Policy_IncomeTaxInst_hor04-2008.pdf — PDF8–13, amendment153 implementation. Supports route distinction and weighted mixed-income reading; historical amounts are not2025/2026 parameters.

## Parameters verified separately for2025 and2026

All amounts annual NIS. Both current booklets show: employment qualifying cap116400; nonemployment qualifying cap164400; privileged credit-income ceiling232800; minimum eligible-payment base2268;47 additional-income outer ceiling291000. The privileged-member annual contribution threshold changes:24069 in2025,26436 in2026.2026 monthly values9700,13700,19400,189 and24250 corroborate the respective annual limits. Published threshold rounding is retained rather than silently replacing26436 with26436.48.

Privileged-member status under47(a)(7) depends on qualifying pension contributions paid for the member during that tax year, including employer contributions. It does not mean the employer contribution itself earns the individual's45A credit. Keep status contributions, own employee contributions and independent contributions in separate ledger fields. Insured income means the employment income covered by employer pension contributions or a pension entitlement under law/contract, not the employer-deposit amount.

## What earns which rate

-45A(a):25% on actual qualifying pure death-risk life insurance for self/spouse, subject to the statutory residence condition. Exclude savings and survivor-pension payments from this category.
-45A(b):35% on actual qualifying pension-fund payments and specified pension-right preservation payments for self/spouse; also35% on pure risk survivor-pension insurance. Survivor-pension insurance includes survivor pension payments and is distinct from ordinary life insurance.
-45A(b1): privileged member may also claim the corresponding relief for own payments for a child aged18 or above in that tax year. Do not infer that a nonprivileged member may claim child payments.
- Spouse payments do not justify duplicating the same payment in two taxpayers' returns. The guide discusses attribution/transfer choices and consequences, but does not establish a universal most-beneficial allocation. Preserve payer, beneficiary and annual-certificate evidence.

All credit bases are limited by payments actually made and still available. A2268 minimum is a minimum *payment-base ceiling*, not a2268 tax credit and not free credit without a payment. Actual allowable credit is further limited by the applicable tax liability in the wider return calculation.

## Nonprivileged route45A(d)

Define qualifying employment Qw=min(eligible employment income before47/47A,116400). Define qualifying other income Qo=min(other eligible income before47/47A,max(0,164400−Qw)). The guide gives7%Qw+5%Qo as the overall weighted percentage ceiling where there are both categories. It explicitly gives7%employment and5%nonemployment; the historical official circular PDF12–13 does likewise. Do not implement7% of all mixed qualifying income merely from a short reading of45A(d)(2)(b)(2).

Without employment, percentage ceiling is5%Qo. With employment, preserve the statutory sublimits: survivor insurance1.5% of qualifying income; life plus survivor insurance and payments attributed to nonemployment income together no more than5% of qualifying income. The available ordinary payment-base ceiling is max(2268, relevant weighted percentage ceiling), bounded by actual eligible payments. Rates then depend on the category:25%life or35%pension/survivor. The official guide does not provide a complete general priority algorithm for competing categories and the minimum floor. Do not label a pension-first or life-first implementation as legally mandated or globally optimal without additional evidence.

## Privileged route45A(e)

No insured income: ordinary percentage ceiling5% of taxable income, with taxable income capped232800. Survivor insurance sublimit1.5% of qualifying income. Note that this branch's survivor denominator is qualifying income, not automatically the232800 ceiling.

With insured income I: insured qualifying base B=min(I,116400). Insured pool7%B. Within it, life plus survivor payments cannot exceed5%B and survivor payments cannot exceed1.5%B. Additional independent pool5%×min(taxable uninsured income,232800−B). Survivor payments in the additional pool have a1.5% taxable-uninsured-income sublimit. Apply the overall2268 payment-base floor, actual-payment conservation, category-specific rates and statutory sublimits; do not duplicate the floor per pool.

**Independent deposit restriction:** annual guide PDF71 and96 expressly excludes employee-member contributions from the uninsured-income credit. An actual independent-member payment must support that part; payroll deposit overflow does not fill it. The guide distinguishes the independent section76 entry from employee section75. Keep employee deposit credit and independent deposit credit separate even if both ultimately earn35%.

### Before or after47: important distinction

Section1 defines taxable income after permitted deductions, offsets and exemptions.47(a)(1) expressly defines *qualifying income* before47 and47A.45A(e), however, uses *taxable income* for the privileged no-insured base and uninsured pool. The express pre47 exception must not silently be imported from qualifying income into a different statutory term.

Accordingly the statute-level interpretation is that the privileged uninsured45A(e) income base is after the selected47 deduction and any other relevant deductions. For the bounded salary-only scenario with total salary S, insured salary I, no other deduction/offset/exemption, and independently selected valid47 deduction D: Ucredit=max(0,S−I−D), independent credit cap=.05×min(Ucredit,232800−min(I,116400)). The insured base remains min(I,116400); D is not an employer pension contribution and does not alter which gross salary was insured.

This conclusion is derived from the direct definitions and branch wording. **No official worked privileged example resolving before/after47 was found in the bounded sources.** The published100000/17000 example below is nonprivileged and therefore does not establish a contrary privileged rule. For complex mixed income, do not assume that all unrelated deductions are allocated to uninsured salary: derive the actual taxable income by category or require its independently established value. Distinguish pre47 qualifying inputs from post-deduction45A(e) taxable inputs explicitly.

## Overlap47 and independent contribution ledger

47(c) prohibits counting any amount deducted under47(b)/(b1) for45A. Record an independently selected, legally bounded47 allocation; subtract the actual deduction once from the contribution ledger before ordinary45A credit. The guide says the annual-return computation transfers unused qualifying independent payments for credit, and permits a choice to request direct credit instead of deduction with attribution recorded on the certificate. This does not establish an automatic globally optimal allocation across deductions, tax brackets, credits, national insurance, spouse attribution and contribution categories.

Do not multiply the credit rate by all pension contributions or by all unused deposits irrespective of annual income caps. Do not deduct employer contributions from the individual's income. The parent's separately researched47 formula and eligibility rules still apply; this report does not replace the full deduction analysis, including age50 regulations.

## Extra45A(f) credit

35% on unused own independent pension payments not already deducted or credited, capped at0.5%×min(business/professional income,max(0,232800−I)); condition: no deduction was taken for preferred loss-of-working-capacity insurance under32(14)(b). It is additional to the ordinary45A credit, but still cannot reuse a contribution. It requires business/professional income; salary-only uninsured earnings do not create this extra0.5% allowance. The guide says unused independent contributions are exhausted before employee contributions in identifying the excess eligible for this extra credit. Do not use life or survivor insurance as the extra pension deposit.

## Official arithmetic and detected source error

1. Guide PDF71, nonprivileged salary80000 uninsured plus business75000, independent pension10000 all requested as credit: qualifying bases80000 and75000; ordinary credit base5600+3750=9350; credit1960+1312.50=3272.50, printed as3273. This confirms weighted7%employment plus5%other and does not include a47 deduction.
2. Guide PDF72, nonprivileged business100000, age≤49, own independent pension17000 and no preferred-WCI deduction:47 deduction11000; remaining contribution6000; ordinary credit base5000 using pre47 qualifying100000; ordinary credit1750; residual1000; extra45A(f) base500; extra credit175. Contribution ledger11000+5000+500+500unused=17000. This is a supported integrated fixture, not proof that the same allocation is optimal for every taxpayer.
3. Guide PDF71 first life-insurance example states actual own life payment8000 but calculates25% on8220 and prints2055. This violates actual-payment conservation. Correct arithmetic on the stated payment is2000, subject to other eligibility. Do not adopt2055 as a valid fixture. The separate spouse-life payment1800 has credit450; although5% of spouse income24000 is1200, the2268 floor admits the full actual1800. At35% an equivalent qualifying pension payment1800 produces630.

## Explicit remaining limits

- No primary official judgment was captured for reported Supreme Court BRM4413/23. No conclusion here relies on a secondary case summary; the current official guide itself establishes the independent-deposit restriction.
- No universal category-priority, spouse optimization, minimum-floor survivor exception, or discretionary best-tax-outcome allocator is certified. Report selected allocations and unused balances visibly. Where simultaneous category caps conflict, require a bounded allocation rather than inventing priority.
- The current annual guide and payroll booklets support2025/2026 amounts; the historical2008 circular supports interpretation only. No historical amount is applied to current calculations.
