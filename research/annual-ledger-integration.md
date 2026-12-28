# Annual evidence ledger — 6 November 2026

The ordinary annual ledger and salary-only estimate now support 2024. The retained Tax Authority guide verifies the ordinary payroll limit of 7% of qualifying employment income up to ₪116,400 (PDF page 68) and the donation example of ₪36,000 in gifts on ₪100,000 of taxable income (PDF page 70). The result is a ₪30,000 eligible donation base and a ₪10,500 nominal credit. Same-year study, arrival and discharged-service calendar links also support 2024. Specialist pension, care, family and other linked computations require a source worksheet for the same year.

Published increment scope: ordinary personal-exertion income for a full-year resident in 2025 or planning for 2026, with externally established source classification and point entitlement. This is not a complete annual assessment or a certification of the whole Ordinance.

## Primary evidence

Read scopes, unchanged originals and hashes are retained in:

- `annual-payroll/sources.json` and `annual-payroll-agent.md`: annual basis, employment benefits already in Form106, multiple-payer aggregation, National Insurance duplicates, contribution reconciliation, annual points and withholding.
- `annual-relief/sources.json` and `annual-relief-agent.md`: pooled insured-payroll component, section47 before bands and the44/46 bases, contribution conservation, combined credit capacity and unresolved121B coordination.
- `annual-examples/sources.json`, `annual-examples-agent.md` and `annual-examples/independent-fixtures.json`: independent arithmetic from official bands and expressly distinguished published component examples.

Section41 concerns part-year marriage; it is not implemented as a generic months-worked/residence proration. The twelve values represent independently established point equivalents, including entitlement in zero-work months. Actual child/study/immigration/discharge entitlement must be established under its own rule.

## Data integrity and integration

The annual ledger can load the same-year study component from a completed points worksheet for 2025 or 2026. Only the study inputs travel across. The ledger rebuilds the legal calendar, displays the annual points and their nominal value, and adds that value to the shared income-tax credit pool. The monthly entries and tax withheld are preserved. The user confirms that the imported study points are excluded from the monthly inputs. Edits to the source require a fresh load or explicit removal. The download retains the stage and completion-year trace. Form 119 guidance is available from the Tax Authority at https://www.gov.il/en/service/itc119.

Local browser verification used the two-payer example and a 2025 direct-doctorate completion for the 2026 tax year. The main breakdown showed ₪1,452 in nominal study credit, ₪21,754.20 in modeled tax, and ₪25,200 in withholding. Switching to 2025 cleared the calculated result and showed the loaded credit's 2026 year. Editing the source completion year also cleared the result and required reloading or removing the credit. The verified page had no duplicate IDs or horizontal overflow at the preview viewport.

The annual ledger can also load same-year §35 arrival and §39א discharged-service inputs. It recomputes the calendar, displays each component and preserves its monthly detail in the evidence trail and download. Only the nominal credit reaches the shared tax pool. The optional salary comparison and its withholding are ignored. The user must confirm the full-year resident and ordinary earned-income scope and leave imported points out of the manual calendar. Editing or resetting the source requires reloading or removing the linked credit.

Browser verification used the official August 2022 discharge example. Eight qualifying months in 2025 yielded ₪3,872. Loading this into the constructed two-payer ledger yielded ₪21,776.20 of modeled annual income tax with ₪25,200 in withholding. A change of tax year or a change to the source service tier cleared the estimate and showed the appropriate message. The remove button cleared the linked credit.

- One to twenty local payer references, without names, IDs or uploads. Annual totals are used once and remain unallocated in the monthly chart. Monthly cash/noncash, insured income, own pension and withholding must reconcile to the annual source. Inactive monthly detail is ignored when annual-only mode is deliberately selected.
- Already-included references must point to an included payer; they contribute neither income nor withholding/pension. Self-reference, chains and duplicate identities are rejected. Corrected certificates replace originals.
- One standard insured-payroll pool across all payers, explicitly a limited component rather than full pension entitlement. The selected pension worksheet replaces this pool. Loaded year/employment/other/insured/payroll bases must match exactly, and section47 is deducted before the annual tax calculation.
- Live pension and care worksheets expose cloned source inputs only for a valid current result. Recalculation establishes their formula afresh. Care must match the resulting post-deduction taxable base. Its prior available-tax allocation is ignored; nominal care/child amounts join one annual credit pool. A source edit clears the result, and stale care remains blocked until explicitly reloaded or removed.
- Calendar, selected pension, selected care and donation nominal credits share ordinary-band tax capacity without declaring a mandatory priority or an individual allocation of unused credits. Donation excess principal is kept separate from credit unused at zero tax. No automatic claim or carry-forward is made.
- A3% additional-tax component is shown; when credits exceed ordinary-band capacity while that layer applies, final tax and balance remain undetermined pending the unverified coordination rule. Exactly207of donations also withholds final balance. Capital2%, nonresident/spouse/foreign/special income, other deductions, spreading, NI/health and full assessment remain outside scope.

## Verification

539automated tests pass, including21new tests of annual arithmetic, both years, simultaneous payers, changing entitlement, cash/noncash reconciliation, duplicate-benefit exclusions, invalid evidence, loaded relief base matching, deduction order, zero-tax floors, donation principal, the surcharge review edge, immutability and actual source hashes. The inventory is **581** entries:577numbered sections plus4schedules, unchanged.

Browser QA on the actual local app confirmed:

- Two simultaneous jobs:216000income, single2851.80pension credit,23206.20income tax and1993.80estimated excess withholding.
- Sequential jobs and changing verified points:228000income,7986point credit,24154.20tax and154.20estimated shortfall.
- One-unit certificate mismatch hides the old result and blocks calculation. Included30000benefit does not raise180000certificate income or20000withholding.
- Actual selected pension handoff:200000income−2000deduction=198000taxable,350pension credit,59400eligible donation principal and1318tax in2026. Loaded care on the198000base adds5337.50nominal to the same pool; it does not reuse the source worksheet’s1000capacity allocation.
- Care-source edit invalidates and blocks the prior loaded claim. CSV download was opened from the actual Downloads directory and retains unrounded values and source links.
-320px and390px layouts fit without document overflow; monthly tables have an explicit scrolling region. Final numeric typography fits320px. Desktop screenshots retained in the task visualization directory.
- Salary baseline remains13404take-home. Ordinance section6links to the new route. No duplicate DOM IDs. Browser errors checked before publication.

Coverage now50limited numerical entries,316workflow entries and215reading-only entries;28reading paths. All581comprehensive legal/regulations/effective-date reviews remain pending. No filing, payment, message, tax election or sharing change is authorized or performed by this increment.

## Foreign property rent on the 15% route

The annual ledger can combine verified §122A rent with ordinary earned income and the existing domestic rental and investment routes for 2024–2026. Enter gross nonbusiness rent and independently verified allowable depreciation converted to shekels. The ledger applies 15% to the difference and includes that amount of taxable income in the general additional-tax base and, from 2025, the capital-income base. Only Israeli tax already applied to the ledger year enters the payment total. The statutory route excludes other expenses, loss offsets, exemptions and credits, including foreign tax credits. The ledger keeps the existing separate review where special-rate investment placement can change an age-60 component, and the detailed pension worksheet still needs income allocation review when this rent is included. For the 2025 annual return, Form 1324 field 482 directs the income to Form 1301 fields 225, 285 or 345. [Amendment 132, enacted §51](https://fs.knesset.gov.il/15/law/15_lsr_300605.pdf) · [Tax Authority additional-tax instruction 05/2025](https://www.gov.il/BlobFolder/policy/inst-05-2025/he/IncomeTax_inst-05-2025.pdf) · [Form 1324 for 2025](https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_1324-2025.pdf)
