# Income classification and verified noncash salary additions

Checked 6 November 2026. Thirty new scoped explanations bring the library to **160 expanded guides across 167 section notes**. Definitions, selected income/timing provisions, selected pension/property exemptions and exemption powers are explained. Large provisions such as sections 1 and 3 are explicitly scoped guides, not exhaustive subsection reviews. Sections 9/9A, locality relief and the full residence/international framework still need further work.

## Primary evidence

Income Tax Ordinance section 2(2), official-hosted consolidation PDF page 7, includes specified noncash employment benefits and the vehicle/mobile valuation framework. Section 3's contribution/benefit regimes are separate, on pages 8–13. The new definitions/source/timing guides refer to pages 5, 8, 13–16; selected exemption guides to pages 27, 31 and 33. Captured Hebrew text was read alongside the official-hosted PDF and its extraction; all references and relationships are tested. The general principles and listed checkpoints were compared, not every exception or effective date.

National Insurance's official employer page, https://www.btl.gov.il/Insurance/Maasik/Pages/hacnasaHacayevet.aspx, expressly includes monetary and nonmonetary section 2(2) employment income in the contribution base and discusses minimum-pay and maximum-pay rules. The HTML was downloaded, extracted and inspected. Its unchanged bytes/size/hash are recorded in `benefits/sources.json`. Existing independently checked 2026 rates and ceiling remain unchanged. The model excludes minimum-pay contribution adjustments and special insurance arrangements; it cannot infer hours/days worked from a monthly amount.

The Tax Authority company-car service, https://www.gov.il/en/service/itc-mm_usecar10, explains the model/registration inputs and the valuation framework. MAS links it to establish a verified value; it does not calculate a car value, choose a current model cap or apply electric/hybrid reductions. A draft announcement is not used as enacted valuation law. The existing official 2026 bracket and pension sources continue to supply the numerical tax rules.

## Main salary implementation

The existing simple salary screen now has a collapsed noncash-values section, also accessible at `#salary/benefits`. Cash salary is treated as fully taxable/insured employment pay; exempt reimbursements and special cash exclusions are outside this model. A verification checkbox is required to enable a result with noncash values. Changing those values clears confirmation and stale output.

The pure `calculate` function accepts `taxableBenefits` and `insuranceBenefits` (the latter defaults to the former). Income-tax pay is cash salary plus the verified tax addition. Insurance pay is cash salary plus the separately verified insurance addition, with the existing insurance ceiling. Pensionable pay defaults to cash salary; an explicit pension base is capped at taxable employment pay. Pension credit remains the limited standard insured-employee case, not full sections 3/45A/47 optimization.

The cash balance is **cash salary minus income tax, employee National Insurance, health and employee pension**. The noncash value is not paid into the cash result. The result shows cash gross, income-tax pay, uncapped insurance pay and pensionable pay separately. Cash reconciliation, CSV and the ×12 display use this distinction. The raise comparison retains the same noncash settings; the credit-points comparison also preserves them. Published cash-only examples explicitly clear noncash mode to avoid contamination.

Where modeled deductions exceed cash, the result is labeled a cash balance/shortfall and the proportional cash-allocation bar is hidden. No employer recovery, tax gross-up or negative bank payment is inferred. The zero-cash case is a model stress test, not an approved payslip under minimum-pay rules. Negative/invalid/nonfinite values and overflowing combined bases are rejected; UI amounts are further bounded.

Excluded: benefit taxability/valuation determinations, employee car charges, employer gross-up, taxable employer pension-contribution calculations, bonus/payment period allocation, multi-payer coordination, special exemptions, retirement and special insurance profiles. Accepting a verified noncash input does not implement the law used to determine that value. These remain within the active full expansion goal.

## Verification

All **174 tests pass**. Ten new financial tests independently derive the 18,000 cash + 3,000 benefit result: income-tax base 21,000; tax 2,753.85; National Insurance 1,010.9012; health 936.2618; pension 1,080; cash balance 12,218.987. Compared with the original default, the benefit crosses the 19,000 bracket and costs 820 income tax plus 365.10 employee insurance/health. Separate verified insurance additions, the insurance ceiling, pension-base choice, surcharge, shortfall, invalid inputs and cash conservation are checked. All existing financial fixtures pass unchanged. Thirty new guide structures/references and numeric PDF section locations are checked.

Browser checks confirm the unverified gate, 12,219 rounded cash result and visible separate bases, an explicitly different insurance addition (12,584 rounded cash), the zero-cash 128.10 shortfall and hidden chart, the ×12 result/bases, stale-output removal and reset to the original 13,404 default. The salary CSV downloaded and its exact inputs, separate bases, deductions and scope were inspected. Desktop, 390px and 320px have no horizontal overflow. Screenshot `mas-benefits.png` shows the cash/taxable-base distinction.

The official 19,000 cash-only example still shows 2,916 before credits after noncash mode is cleared. Library filters show 160 expanded explanations and 167 notes; centre-of-life search finds section 1. Browser error logs were empty. Final publication/verification limits are recorded in `QA.md`; comprehensive legal/effective-date/regulations review remains pending throughout the coverage plan.
