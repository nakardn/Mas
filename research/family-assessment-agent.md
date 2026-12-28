# Family assessment: bounded primary-source research

Checked 6 November 2026. Research only: no product, test, Git, deployment, filing or election changes. Source inventory: `family-assessment/sources.json`.

## Implementation conclusions

Keep three different questions separate:

1. **Who is the registered spouse?** Section 64B establishes a statutory file/assessment role; choosing a person on a calculator does not give that person the role.
2. **How are the incomes calculated?** Sections 65–67 establish combined treatment and conditions for separately calculating particular income. The registered-spouse choice does not itself establish separate-calculation eligibility.
3. **How is the report submitted?** The current official 2025 guide, PDF16–17 (printed14–15), says two separately submitted reports are normally absorbed as one shared family report. Separate filing is not the same thing as separate tax calculation. Marriage/reunion-year Form4430 is a distinct procedural choice.

The current guide states that the more favorable combined/separate calculation is used for someone who requested and qualifies for separate calculation, with personal deductions/credits affecting the comparison. Do not implement a universal optimizer by simply summing two existing salary-calculator outputs: combined and separate credit rules differ, and each spouse’s actual income source, ownership, entitlement and relief allocation must first be established.

## Direct statute: usable conditions and exact boundaries

### 64B: designation, choice and continuity

- **Officer designation, 64B(a):** the selected person’s taxable income in the year **two years before** the first relevant tax year must exceed50%of both spouses’ total taxable income. This is a strict comparison, not “at least half.” An equal-income tie is not resolved by that comparison. Under64B(c), where neither had taxable income in that reference year, the officer may designate one; the joint-choice right remains.
- **Joint choice, 64B(b):** both spouses notify the officer in writing at least three months before the beginning of the target tax year. The chosen other spouse’s income in the year **preceding the year the notice was given** must be at least25%of the partner’s income. The denominator is the **partner’s income**, not combined family income. For(b)and(d)(2), remove income from a shared source under66(d)that does not satisfy that section. Actual classification/exclusion must be separately established.
- **Continuity, 64B(d)(1):** designation/choice normally remains for at least five tax years, subject to64B(b), ceasing to be spouses or a Director decision. Do not present five years as an absolute prohibition without these exceptions.
- **Current-year change, 64B(d)(2):** if the spouse selected by choice has income below25%of the partner’s income in that same year, the officer may designate a registered spouse for that year. Equality does not meet the “below” condition; the change is discretionary, not automatic.
- **Rules, 64B(e):** the Director can establish designation/choice procedures. The complete implementing-rule chain was not reviewed. Do not compute or certify an actual last-notice date from the three-month phrase without resolving calendar/service/extension rules. No current official source giving a universal September30/October1 boundary was established by the bounded search.

**Constructed arithmetic checks, not published taxpayer assessments:**

- Chosen-spouse relevant income25,000; partner100,000: the25%comparison is met at equality, although the chosen person has only20%of combined125,000income.24,999against100,000does not meet the test.
- Officer-designation reference incomes50,000and50,000: neither exceeds half.50,001and49,999: the former exceeds half. These comparisons do not replace an actual designation.
- Chosen-spouse same-year income25,000against100,000is not below25%;24,999is below and can permit the officer’s64B(d)(2)action.
- Example of reference years only: for a target2026year, a notice actually made in2025uses2024income under64B(b). The ordinary initial officer-designation reference under64B(a)for2026is also2024, but they are different statutory mechanisms; an earlier notice would have a different(b)comparison year. No notice date, status or actual election is certified.

### 65–65A: baseline family treatment and file

- Section65attributes spouses’ income to the registered spouse for taxation. It also identifies specified passive/transparent-company/REIT/capital income of a child who has not reached18during the tax year, with the listed inherited-asset/body-injury compensation/insurance exceptions. It is not a general rule putting every child’s earned wages into the parents’ salary.
- Section65A(a)requires the file to carry both spouses’ names. The old subsection(b)transitional language concerning pre1989files/end1998is historical; it is not a present new-file option.
- The statutory section1definition of spouse concerns a married person living together and maintaining a shared household. The current guide separately explains the population-register marriage and shared-household context. Whether a couple qualifies, has separated or has a recognized nonstandard status must not be determined from a casual UI checkbox alone.

### 66: separate calculation is income-specific

- Under66(a)(1), the nonregistered spouse may claim separate calculation on personal-exertion business/profession/employment income and the specified section1personal-exertion categories. Pension treatment has the express underlying-employment/prior-five-years eligibility conditions; do not treat every pension as automatically separate.
- Under66(a)(2), non-personal-exertion taxable income is added to the spouse with the higher taxable personal-exertion income; if neither has taxable personal-exertion income, it is attributed to the registered spouse. An equal-positive-earned-income tie is not resolved by the reviewed wording; do not invent a tie-breaker.
- Under66(b), a spouse can claim separate calculation on income from property owned **a year before marriage**, or property inherited **during marriage**; where that spouse also has other separately calculated income, the property income is added to it. Ownership itself is not a separate rate exemption.
- Current guide PDF37(printed35)adds an important evidentiary qualification: this must be the **same property** held before marriage or inherited, not automatically replacement property or an asset bought with inherited money. Keep an ownership/acquisition/substitution trail and obtain actual classification for replacements.
- Under66(c)(1), the specified deductions/credits apply to each spouse separately. Under66(c)(2), section37relief for a qualifying individual is only half a point, and sections38/39points are unavailable in separate calculation. These provisions explain why copying both standalone credit totals into a combined comparison is not sufficient.
- Under66(c)(1A), a spouse can request separate calculation of personal-exertion income even if the partner lacks personal-exertion income, with the specified child-point treatment. Child-related points in(c)(4)/(5)operate against tax on personal-exertion income; the female half-point under36Ais separately described. Do not infer an unrestricted transfer of unused child credits to the other spouse.
- **Shared source, 66(d):** dependence between one spouse’s source and the other spouse’s source triggers three cumulative conditions: both personal contributions must be necessary; each income must correspond directly to that person’s production contribution; if produced at the home, the home must serve the source permanently and most source activity must occur there. Working together is not automatically disqualifying; declaring an arbitrary income split is not proof of the conditions. The “home” condition is conditional, not an extra demand for couples whose source is elsewhere.
- The former66(e)route is repealed. Do not reuse its historical special income cap as a current shared-source maximum. Full case law, dependent-source identification and actual economic contribution remain outside a source-based questionnaire’s certification.
- Child passive-income attribution under66(a)(3)must be read separately with65and the defined categories. This task does not certify a complete implementation of all child-property exceptions/interactions.

### 66A: independent rights, liability and notices

- A nonregistered spouse may object/appeal concerning their income share. Where one spouse has already objected/appealed, the other’s same-year procedure has the specific thirty-day period after the officer notifies both spouses of the first proceeding. This is **not** a universal replacement of the ordinary assessment objection deadline.
- Collection/offence provisions also apply to the nonregistered spouse’s income share, subject to the stated no-knowledge/reasonable-prevention protection for duties imposed on the registered spouse. Neither automatic innocence nor automatic joint criminal guilt should be inferred.
- The officer must notify the nonregistered spouse of action that can affect their tax liability; procedural periods for that person run from receipt of the notice.
- Following a64B(b)choice, specified marriage-period tax debts can be collected from the former assessed/registered person or the current registered spouse; corresponding refund rules also apply. Changing the registered spouse does not erase old tax debts.

### 67: farm income

Personal-exertion income of spouses in an agricultural operation taxable under2(8)is treated as their income according to66(d). The statute does not direct an automatic half-and-half division. Both contributions, economic allocation and actual shared-source conditions need evidence. Subsection(b)is repealed.

## Current official forms and service distinctions

- **4435, registered-spouse choice:** service `https://www.gov.il/he/service/itc4435`; captured original attachment `https://www.gov.il/BlobFolder/service/itc4435/ar/Service_Pages_Income_tax_4435.ai_.pdf`. It is Hebrew despite the/ar/path, revised11.2014. Both spouses sign. The printed form says preceding the “choice year”; statute64B(b)is more precise about the notice year. Preserve that distinction instead of silently interpreting it as the year before the target tax year. The service body was available in search extraction, but direct web/shell capture returned403; no full original HTML is claimed.
- **4430, marriage/reunion-year reporting declaration:** service `https://www.gov.il/he/service/family-status-change-annual-report-4430`; captured attachment `https://www.gov.il/BlobFolder/service/family-status-change-annual-report-4430/he/itc4430.pdf`, revised2.2021. Separate filing here uses the status before marriage/reunion, and the other spouse undertakes to file separately. The current2025guide PDF16describes completing the declaration in the full online return flow and signed4430attachment. The generic service emphasizes printing and office submission. Show the current online-guide route without claiming the generic service has no paper path.
- **4440, married but living apart:** service `https://www.gov.il/he/service/itc4440`; captured attachment `https://www.gov.il/BlobFolder/service/itc4440/he/Service_Pages_Income_tax_itc4440.pdf`, revised12.2009. It is a lawyer-attested affidavit concerning permanent separate living/no common household. Completing it alone does not establish tax status; the officer must be satisfied. Separate affidavits are possible if the spouses will not sign one form together. The current service says court/tribunal evidence and further documents should accompany the request; the printed form says attach a court/tribunal document **if one exists**. Do not present a court document as the only possible proof, or promise recognition merely from an affidavit. The service mentions sending the other spouse an affidavit with21days to return it; that is an office follow-up described by the service, not a universal taxpayer filing deadline.

No form was filled with personal data or submitted. No registered-spouse election or separate-calculation claim was made.

## Verification limits and useful next work

Personally read structured64B–67and the relevant section1definition; visually inspected original official-hosted Ordinance PDF66–68. Personally read guide PDF16–18,20and37through retained text, visually checked16and20. Read4435and4430original extracts, visually checked4435and4440;4440has unusable extracted Hebrew encoding, so the rendered original was essential. Original PDF hash/byte records and proof images are retained.

The bounded current-guide/service search did not yield an official clean two-earner family **final-tax worked assessment** covering all deductions, credits and the current two calculation routes. The numerical ratio checks above are expressly constructed. Historical glossary2010point-value examples and2014shared-source limits must not become2025/2026fixtures. Full implementing rules, amendment/effective-date chain, case law, nonstandard family status, original-asset substitutions, spouse transfers and full annual assessment remain pending.
