import {
 companyDirectServiceAttribution, companyDividendAlternative2025, companyLegacyLoan, companyOrdinaryAttribution2025, companyOwnerAttribution,
 companyProfitabilityElection, companyServiceExpenseAllocation, companyServicePresumption,
} from './company-tax.mjs';

const LAW = 'https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=12';
const CIRCULAR = 'https://www.gov.il/BlobFolder/policy/professional-directives-191025/he/IncomeTax_professional-directives-080226.pdf#page=9';
const SIMULATOR = 'https://www.gov.il/he/service/simulator-calculating-attribution-taxable-income';
const REPORTING = 'https://www.gov.il/BlobFolder/policy/inst-09-2026/he/IncomeTax_inst-09-2026.pdf';
const CASE = 'https://www.gov.il/he/pages/undistributed-profits-131026';
const FORM_1362 = 'https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_itc1362-2025.pdf';
const FORM_1301 = 'https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_itc1301-2025.pdf';
const INDIVIDUAL_GUIDE = 'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf';
const ORDINANCE = 'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=52';
const YEARS = [2023, 2024, 2025];
const money = (name, min = 0) => `<input name="${name}" type="number" inputmode="decimal" step="0.01" min="${min}" max="1000000000" required>`;
const running = label => `<div class="inline-actions"><button class="button primary" type="submit">${label} →</button><button class="subtle" type="reset">Clear figures</button></div><p data-status class="field-help" role="status"></p>`;
const output = `<div data-transition-result hidden><div data-output aria-live="polite"></div><button type="button" class="button secondary" data-export>↓ Download calculation CSV</button></div>`;
const eq = (label, value) => `<div><span>${label}</span><b>${value}</b></div>`;
const pct = number => `${Intl.NumberFormat('en-IL', { maximumFractionDigits: 6 }).format(number)}%`;

export const companyLoanMarkup = `<details class="company-example-source company-transition" id="companyLoanTransition">
 <summary>Check whether an older loan can be excluded from special assets</summary>
 <p>Amendment 277 section 5(d) protects the commencement value of certain loans made before 1 January 2025. Check the loan category, whether the capital-note term changed after commencement, and how much of the borrower’s value comes from held special assets.</p>
 <form>
  <div class="company-transition-dates">
   <label>Verified loan category<select name="kind" required><option value="">Choose…</option><option value="capital-note">Section 3(y)(10) · capital note</option><option value="cross-border">Section 85A(f)(1)(a) · qualifying cross-border loan</option><option value="other">Another loan category</option></select></label>
   <label>Loan origination date<input type="date" name="issuedOn" required></label>
   <label>Did the capital-note term change after 1 January 2025?<select name="termChanged" required><option value="">Choose…</option><option value="no">No</option><option value="yes">Yes</option></select></label>
   <label>Loan value at 1 January 2025 (₪)${money('openingValue')}</label>
   <label>Verified total borrower value (₪)${money('borrowerValue', 0.01)}</label>
   <label>Value from held special assets, directly or indirectly (₪)${money('heldSpecialValue')}<small>Exclude securities held directly at more than 10% from this special-asset figure.</small></label>
  </div>
  ${running('Check loan treatment')}
 </form>
 ${output}
 <p>Use verified classifications and valuations for the borrower and its underlying assets. The result covers the stated commencement amount. Other loan rules and the company’s overall asset protection can affect the final calculation.</p>
 <p><a href="${LAW}" target="_blank" rel="noopener">Enacted §5(d) ↗</a> · <a href="${CIRCULAR}" target="_blank" rel="noopener">Tax Authority Circular 7/2025 §§2.19–2.20 ↗</a></p>
</details>`;

export const companyElectionMarkup = `<details class="company-example-source company-transition" id="companyProfitabilityElection" hidden>
 <summary>Compare the two 2025 profitability tests</summary>
 <p>For 2025, amendment 277 section 5(e) allows the taxpayer to use the average of the 2023, 2024 and 2025 profitability rates for section 62A. Each annual rate is taxable income from personal-effort activity plus qualifying related-company payments, divided by income from that activity. Enter the statutory amounts after any applicable adjustments.</p>
 <form>
  ${YEARS.map(year => `<fieldset class="company-distribution"><legend>${year}</legend><div class="company-transition-dates">
   <label>Personal-effort activity income (₪)${money(`activity${year}`, 0.01)}</label>
   <label>Taxable income from that activity (₪)${money(`taxable${year}`, -1000000000)}</label>
   <label>Qualifying related-company payments (₪)${money(`related${year}`)}</label>
  </div></fieldset>`).join('')}
  <label class="check"><input type="checkbox" name="verified" required><span>I verified the statutory amounts under section 62A, including any applicable partnership and related-company treatment.</span></label>
  ${running('Compare profitability')}
 </form>
 ${output}
 <p>The worksheet checks the strict more-than-25% profitability condition. For an election using the average, Tax Authority Instruction 9/2026 calls for an accompanying calculation sheet. The official simulator takes the additional company and shareholder information needed to work out attribution.</p>
 <p><a href="https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=5" target="_blank" rel="noopener">Section 62A profitability definition ↗</a> · <a href="${LAW}" target="_blank" rel="noopener">Enacted §5(e) ↗</a> · <a href="${SIMULATOR}" target="_blank" rel="noopener">Tax Authority attribution simulator ↗</a></p>
</details>`;

const percentInput = name => `<input name="${name}" type="number" inputmode="decimal" step="0.0001" min="0" max="100" required>`;
const rightsInput = `<label>Owner’s share of company profit rights (%)${percentInput('profitRights')}</label>`;
const ROUTE_LABELS = {
 profitability: 'Section 62A(a1) · personal-effort activity',
 partnership: 'Section 62A(a2) · share of a partnership’s income',
 dividend: 'Section 62A(a3) · dividend from another company',
};
const NOTES = {
 profitability: 'Confirm the owner is active, the company is within the statutory scope, and the prior-profit and ownership exclusions do not apply. This component uses the selected year’s profitability rate. Compare the separate worksheet if using the 2025 averaging election.',
 partnership: 'Confirm that the company is a partner within the statutory definition and that the partnership earned income through the selected controlling owner’s personal effort. The owner payment entered must already be reconciled for this source.',
 dividend: 'Confirm that the receiving company does not control the payer, and that the selected controlling owner is an active shareholder of the payer. This check covers one verified eligible controlling owner for this dividend.',
};

export const companyAttributionMarkup = `<details class="company-example-source company-transition" id="companyAttributionComponents" hidden>
 <summary>Trace income attributed to an active owner</summary>
 <p>Section 62A can treat part of a company’s income as the owner’s personal income or dividend income. Use verified figures for one source and owner at a time.</p>
 <form>
  <label>Attribution route<select name="route">${Object.entries(ROUTE_LABELS).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select></label>
  <fieldset class="company-distribution" data-route="profitability"><legend>Company and owner figures</legend><div class="company-transition-dates">
   <label>Personal-effort activity income (₪)${money('revenue', 0.01)}<small>Include reconciled partnership revenue under §62A(a1) where applicable.</small></label>
   <label>Taxable income from that activity (₪)${money('taxable')}<small>Use the same scope as the activity income.</small></label>
   <label>Qualifying related-company payments (₪)${money('related')}</label>
   <label>Count of controlling owners<input name="controllerCount" type="number" step="1" min="1" max="1000" required><small>Group a controlling owner and their relative as required by the statute.</small></label>
   ${rightsInput}
   <label>Income for this owner already attributed under §62A(a) (₪)${money('alreadyAttributed')}</label>
  </div></fieldset>
  <fieldset class="company-distribution" data-route="partnership" hidden disabled><legend>Partnership and owner figures</legend><div class="company-transition-dates">
   <label>Company’s share of partnership income (%)${percentInput('participation')}</label>
   <label>Partnership taxable income attributed to this company (₪)${money('partnershipIncome')}</label>
   ${rightsInput}
   <label>Reconciled §2(1) or §2(2) payments to this owner (₪)${money('ownerPay')}<small>Enter the amount available for deduction from this attribution after reconciling other company income and payments.</small></label>
  </div></fieldset>
  <fieldset class="company-distribution" data-route="dividend" hidden disabled><legend>Dividend received by the company</legend>
   <label>Qualifying dividend received (₪)${money('dividend')}</label>
   <label class="check"><input type="checkbox" name="verified25Percent"><span>I verified that the basic 25% dividend rate applies to this owner and distribution.</span></label>
  </fieldset>
  <p class="field-help" data-attribution-scope>${NOTES.profitability}</p>
  <label class="check"><input type="checkbox" name="verified" required><span>I verified the company, owner and source conditions for this route, and the amounts entered.</span></label>
  ${running('Trace attributed income')}
 </form>
 ${output}
 <p>The resulting figure is a component of the owner’s annual return. The company’s report and the owner’s Annex 1362 reconcile the separate routes. Payments already attributed, withholding credits and final company or individual tax need their own calculation.</p>
 <p><a href="https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=2" target="_blank" rel="noopener">Enacted §62A amendment ↗</a> · <a href="${CASE}" target="_blank" rel="noopener">Tax Authority’s worked case 2 ↗</a> · <a href="${REPORTING}#page=4" target="_blank" rel="noopener">Filing instruction 9/2026 ↗</a></p>
</details>`;

export const companyDividendAlternativeMarkup = `<details class="company-example-source company-transition" id="companyDividendAlternative" hidden>
 <summary>Reconcile credits for the same-year dividend option · 2025</summary>
 <p>Under section 62A(c2)(5), a qualifying same-year dividend is handled through the shareholder’s attributed personal-effort income. The 2025 return records two credits for that shareholder: company income tax paid on the attributed income, and tax withheld when the company paid the dividend.</p>
 <form>
  <div class="company-transition-dates">
   <label>Certified gross §62A(a) amount · field 084 (₪)${money('income084')}<small>Enter zero if this field does not apply.</small></label>
   <label>Certified gross §62A(a1) and (a2) amount · field 092 (₪)${money('income092')}<small>Enter zero if this field does not apply.</small></label>
   <label>Covered dividend before withholding (₪)${money('dividendBeforeWithholding', 0.01)}</label>
   <label>Company tax paid for this shareholder’s attributed income (₪)${money('companyTaxPaid')}<small>Use the company’s certification for this income.</small></label>
   <label>Dividend withholding · field 040 (₪)${money('withholding')}<small>Use the amount shown on the company’s withholding certificate.</small></label>
   <label>Tax on this income before these credits · optional (₪)<input name="sectionTaxBeforeCredits" type="number" step="0.01" min="0" max="1000000000" inputmode="decimal"><small>Use a verified figure based on the shareholder’s personal tax calculation.</small></label>
  </div>
  <button type="button" class="button secondary" data-dividend-example>Load the Tax Authority’s example</button>
  <label class="check"><input type="checkbox" name="verified" required><span>I verified the company’s same-year dividend option and the attributed amounts, allocated company tax and withholding for this shareholder in 2025.</span></label>
  ${running('Reconcile the credits')}
 </form>
 ${output}
 <p>Reconcile the totals with Form 1362, the company’s income and tax certification and Form 857. Instruction 9/2026 excludes this dividend from the 6% and 50% distribution tests under section 81B(b). The company and individual returns still require their other income and payments.</p>
 <p><a href="https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=4" target="_blank" rel="noopener">Enacted §62A(c2)(5) ↗</a> · <a href="${REPORTING}#page=15" target="_blank" rel="noopener">Filing instructions and worked example ↗</a> · <a href="${FORM_1362}" target="_blank" rel="noopener">Form 1362 ↗</a></p>
</details>`;

export const companyServiceMarkup = `<details class="company-example-source company-transition" id="companyServicePresumption" hidden>
 <summary>Check when company services are treated as employment</summary>
 <p>A controlling owner’s company can be treated as providing employee-like services for income tax if at least 70% of its income or taxable income comes from one client group and the service ran for at least 22 months within three years. This presumption has a four-worker exception.</p>
 <form>
  <div class="company-transition-dates">
   <label>Calendar tax year<select name="year"><option>2025</option><option>2026</option></select></label>
   <label>Verified service months within the relevant three years<input name="serviceMonths" type="number" min="0" max="36" step="1" inputmode="numeric" required><small>Count qualifying service to the same client group, including indirect service where the law applies. Reconcile any part months before entering the count.</small></label>
   <label>Adjusted company income (₪)${money('totalIncome')}<small>Exclude the special income specified in §62A(a)(3), such as dividends and relevant asset or real-estate disposals.</small></label>
   <label>Adjusted income from the client group (₪)${money('clientIncome')}</label>
   <label>Adjusted company taxable income (₪)${money('totalTaxable', -1000000000)}<small>Exclude the special profits specified in §62A(a)(3). A zero or negative total leaves this percentage unresolved here.</small></label>
   <label>Adjusted taxable income from the client group (₪)${money('clientTaxable', -1000000000)}</label>
  </div>
  <fieldset class="company-distribution"><legend>Worker count · verified employment periods</legend>
   <p class="field-help">For this count, a worker employed at most four hours a day counts as half. Weight part-year employment by the share of the year employed. Treat a person and their relative as one worker using paragraphs (1) and (2) of the §88 definition of relative. Reconcile the employment periods and family grouping before adding days here. For example, four unrelated full-weight employees employed throughout 2025 contribute 1,460 full-weight days.</p>
   <div class="company-transition-dates">
    <label>Total full-weight days employed<input name="fullWeightDays" type="number" min="0" max="1000000" step="1" inputmode="numeric" required></label>
    <label>Total half-weight days employed<input name="halfWeightDays" type="number" min="0" max="1000000" step="1" inputmode="numeric" required></label>
   </div>
  </fieldset>
  <label class="check"><input type="checkbox" name="verified" required><span>I verified the company and controlling-owner status, the grouped client and worker records, the applicable service period, and both adjusted income bases.</span></label>
  ${running('Check the employment presumption')}
 </form>
 ${output}
 <p>This check concerns the statutory presumption in §62A(a)(3). Employee-like activity can also be examined directly under §62A(a)(2). Management or office-holder activity under §62A(a)(1) has separate tests, including its own ownership exception. If the presumption applies, the law treats the services as employee-like for tax purposes from the start of service, subject to the amendment’s commencement and actual filing years.</p>
 <p><a href="${ORDINANCE}" target="_blank" rel="noopener">Ordinance §62A(a)(2)–(5) ↗</a> · <a href="https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=2" target="_blank" rel="noopener">Enacted amendment 277 ↗</a> · <a href="${REPORTING}#page=7" target="_blank" rel="noopener">Tax Authority company filing instructions ↗</a></p>
</details>`;

export const companyOrdinaryMarkup = `<details class="company-example-source company-transition" id="companyOrdinaryAttribution" hidden>
 <summary>Allocate expenses and reconcile ordinary attribution</summary>
 <section data-expense-allocation>
  <h4>Expenses against special income · §62A(c1)</h4>
  <p>Special income includes income from a controlling individual’s work or the company’s personal-effort-intensive activity. Deduct the eligible expenses incurred to earn that income where they can be identified. If they cannot be determined, the law uses the share of company income classified as special income to allocate expenses.</p>
  <form>
   <div class="company-transition-dates">
    <label>How are the eligible expenses determined?<select name="method"><option value="direct">Identified directly</option><option value="proportional">Allocate by share of company income</option></select></label>
    <label>Gross special income (₪)${money('specialIncome')}</label>
    <label data-total-income hidden>Total company income on the same basis (₪)<input name="totalIncome" type="number" min="0.01" max="1000000000" step="0.01" inputmode="decimal" required disabled></label>
    <label><span data-expense-label>Eligible expenses directly attributable to special income (₪)</span>${money('eligibleExpense')}</label>
   </div>
   <label class="check"><input type="checkbox" name="verified" required><span>I verified the income classification, deductible expenses under section 17, and which allocation route applies.</span></label>
   ${running('Allocate eligible expenses')}
  </form>
  ${output}
 </section>
 <section class="company-example-source" data-ordinary-return>
  <h4>Ordinary attribution · 2025 returns</h4>
  <p>Under §62A(c2)(1)–(4), the company records the income it received and deducts the amount attributed to the individual. The individual reports that amount in the applicable personal-income category. Use the certified attribution amounts here. An allocated expense from the calculation above does not, by itself, determine the owner’s attributed income.</p>
  <form>
   <div class="company-transition-dates">
    <label>Certified §62A(a) attribution · field 351 (₪)${money('income351')}<small>Enter zero if the subsection does not apply.</small></label>
    <label>Certified §62A(a1) and (a2) attribution · field 087 (₪)${money('income087')}<small>Enter zero if neither subsection applies.</small></label>
    <label>Company taxable result before this owner’s attribution (₪)${money('companyIncomeBeforeAttribution', -1000000000)}<small>Use the verified company figure with this owner’s income included and the corresponding attribution expense still to be deducted.</small></label>
    <label>Verified withholding assigned to the shareholder · field 040 (₪)${money('personalWithholding')}<small>Enter only the share independently assigned to the individual. Reconcile it with the company’s return so it is claimed once.</small></label>
   </div>
   <label class="check"><input type="checkbox" name="verified" required><span>I verified the ordinary 2025 route, both attribution amounts, the company figure and the allocation of withholding.</span></label>
   ${running('Reconcile ordinary attribution')}
  </form>
  ${output}
  <p>Use Form 1362 and the company’s certificate. Carry the certified income to the applicable personal-income fields, 158/172 or 150/170. Attributed dividend income under §62A(a3) and the same-year dividend option have separate reporting rules.</p>
 </section>
 <p><a href="https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=4" target="_blank" rel="noopener">Enacted §§62A(c1) and (c2) ↗</a> · <a href="${REPORTING}#page=8" target="_blank" rel="noopener">Tax Authority instruction for the ordinary route ↗</a> · <a href="${FORM_1362}" target="_blank" rel="noopener">2025 Form 1362 ↗</a> · <a href="${INDIVIDUAL_GUIDE}" target="_blank" rel="noopener">2025 individual filing guide ↗</a></p>
</details>`;

export const companyDirectServiceMarkup = `<details class="company-example-source company-transition" id="companyDirectServiceAttribution" hidden>
 <summary>Trace office-holder, management or employee-like income</summary>
 <p>Section 62A(a) can treat taxable income from a controlling individual’s work through a closely held company as that individual’s income. Use the taxable amount from the verified service stream, excluding taxable income attributed to the company from a partnership.</p>
 <form>
  <div class="company-transition-dates">
   <label>Tax year<select name="year"><option>2025</option><option>2026</option></select></label>
   <label>Service route<select name="route"><option value="office">Office-holder or management work · §62A(a)(1)</option><option value="employee">Employee-like services · §62A(a)(2)</option></select></label>
   <label>Verified taxable income from the selected services (₪)${money('sourceTaxableIncome')}<small>Use the amount after applicable deductions and allocation of expenses.</small></label>
  </div>
  <fieldset class="company-distribution" data-direct-route="office"><legend>Office-holder or management facts</legend>
   <p class="field-help">The income must come from the individual’s qualifying work in another entity or a related party. Check that the individual or the closely held company held office in the other entity.</p>
   <div class="company-transition-dates">
    <label>Did the individual or closely held company hold that office?<select name="officeHolder" required><option value="">Choose…</option><option value="yes">Yes</option><option value="no">No</option></select></label>
    <label>Highest direct or indirect stake in any means of control (%)${percentInput('recipientControl')}<small>Use the highest verified stake in the other entity on any day in the selected year.</small></label>
    <label>Verified personal income classification<select name="personalIncomeSource" required><option value="">Choose…</option><option value="2(1)">§2(1) · business or profession</option><option value="2(2)">§2(2) · employment</option><option value="2(10)">§2(10) · other source</option></select></label>
   </div>
  </fieldset>
  <fieldset class="company-distribution" data-direct-route="employee" hidden disabled><legend>Employee-like services facts</legend>
   <label>Verified basis for employee-like treatment<select name="employeeBasis" required><option value="">Choose…</option><option value="direct">The activity itself meets §62A(a)(2)</option><option value="presumption">The statutory presumption applies under §62A(a)(3)</option><option value="unestablished">Neither basis has been established</option></select></label>
   <p class="field-help">The related employment check can help verify the presumption. The law can also apply based on the actual nature of the work.</p>
  </fieldset>
  <label class="check"><input type="checkbox" name="verified" required><span>I verified that the company and individual are within scope, the taxable amount comes from the person’s work, and these facts are supported.</span></label>
  ${running('Trace the attributed taxable income')}
 </form>
 ${output}
 <p>The 25% ownership exception applies to the office-holder or management route. The employee-like services route has its own tests. MAS shows the income for the selected route and leaves the annual tax and any unresolved classification to the full return.</p>
 <p><a href="${ORDINANCE}" target="_blank" rel="noopener">Ordinance §62A(a) ↗</a> · <a href="https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=2" target="_blank" rel="noopener">Enacted amendment 277 ↗</a> · <a href="${CASE}" target="_blank" rel="noopener">Tax Authority worked case 1 ↗</a> · <a href="${FORM_1362}" target="_blank" rel="noopener">2025 Form 1362 ↗</a></p>
</details>`;

export function bindCompanyElectionChecks({ loanPanel, electionPanel, attributionPanel, dividendPanel, servicesPanel, ordinaryPanel, directServicePanel }, { fmt, download }) {
 bindCheck(loanPanel, download, fields => {
  const r = companyLegacyLoan({
   kind: fields.kind.value, issuedOn: fields.issuedOn.value, termChanged: fields.termChanged.value === 'yes',
   openingValue: fields.openingValue.valueAsNumber, borrowerValue: fields.borrowerValue.valueAsNumber,
   heldSpecialValue: fields.heldSpecialValue.valueAsNumber,
  });
  const tests = [
   ['Qualifying category', r.qualifyingCategory], ['Originated before 1 January 2025', r.beforeCommencement],
   ['Capital-note term remained unchanged', !r.termChanged], ['Held special assets comprise at most half of borrower value', !r.assetMajority],
  ];
  return {
   html: `<h4>${r.exceptionMet ? `${fmt(r.commencementValueCovered)} of commencement value meets this exclusion` : 'The entered loan falls outside this transition'}</h4>
   <div class="company-equation">${eq('Borrower value from held special assets', pct(r.assetShare))}${tests.map(([label, pass]) => eq(label, pass ? 'Met' : 'Outside scope')).join('')}</div>`,
   rows: [['Loan transition', 'Amendment 277 §5(d)'], ['Category', r.kind], ['Origination', r.issuedOn],
    ['Loan value at commencement', r.openingValue], ['Borrower value', r.borrowerValue], ['Held special-asset value', r.heldSpecialValue],
    ...tests, ['Commencement value covered', r.commencementValueCovered ?? 'Outside scope'], ['Enacted law', LAW], ['Tax Authority circular', CIRCULAR]],
  };
 }, 'MAS-special-asset-loan-transition.csv');

 bindCheck(electionPanel, download, fields => {
  const years = Object.fromEntries(YEARS.map(year => [year, {
   activityIncome: fields[`activity${year}`].valueAsNumber, taxableIncome: fields[`taxable${year}`].valueAsNumber,
   relatedPayments: fields[`related${year}`].valueAsNumber,
  }]));
  const r = companyProfitabilityElection({ years, recordsVerified: fields.verified.checked });
  const condition = met => met ? 'Exceeds 25%' : 'At or below 25%';
  return {
   html: `<h4>2025 profitability comparison</h4><div class="company-equation">
     ${r.annual.map(row => eq(`${row.year} rate`, pct(row.percent))).join('')}
     ${eq('2025 only', condition(r.yearOnlyAbove25))}
     ${eq('2023–2025 average', `${pct(r.averagePercent)} · ${condition(r.averageAbove25)}`)}
    </div><p>The calculation gives each year equal weight and tests 25% before rounding the displayed figures.</p>`,
   rows: [['Profitability test', 'Amendment 277 §5(e)'], ['Year', 'Activity income', 'Taxable activity income', 'Related payments', 'Annual rate'],
    ...r.annual.map(row => [row.year, row.activityIncome, row.taxableIncome, row.relatedPayments, String(row.percent)]),
    ['Three-year average', String(r.averagePercent)], ['2025 only', condition(r.yearOnlyAbove25)], ['Three-year election', condition(r.averageAbove25)],
    ['Enacted law', LAW], ['Tax Authority simulator', SIMULATOR]],
  };
 }, 'MAS-2025-profitability-election.csv');

 bindOwnerAttribution(attributionPanel, { fmt, download });
 bindDividendAlternative(dividendPanel, { fmt, download });
 bindServicePresumption(servicesPanel, { download });
 bindOrdinaryAttribution(ordinaryPanel, { fmt, download });
 bindDirectServiceAttribution(directServicePanel, { fmt, download });
}

function bindDirectServiceAttribution(panel, { fmt, download }) {
 const form = panel.querySelector('form');
 const sections = Array.from(form.querySelectorAll('[data-direct-route]'));
 function showRoute(route) {
  for (const section of sections) {
   section.hidden = section.dataset.directRoute !== route;
   section.disabled = section.hidden;
  }
 }
 form.elements.route.addEventListener('input', () => showRoute(form.elements.route.value));
 form.addEventListener('reset', () => showRoute('office'));
 bindCheck(panel, download, fields => {
  const r = companyDirectServiceAttribution({
   year: Number(fields.year.value), route: fields.route.value, recipientControl: fields.recipientControl.valueAsNumber,
   officeHolder: fields.officeHolder.value === 'yes', employeeBasis: fields.employeeBasis.value,
   personalIncomeSource: fields.personalIncomeSource.value, sourceTaxableIncome: fields.sourceTaxableIncome.valueAsNumber,
   recordsVerified: fields.verified.checked,
  });
  const facts = r.route === 'office'
   ? [['Office held in the other entity', r.officeHolder ? 'Yes' : 'No'], ['Highest stake on any day', pct(r.recipientControl)],
    ['Ownership exception at 25% or more', r.ownershipException ? 'Applies' : 'Below threshold']]
   : [['Employee-like treatment', fields.employeeBasis.selectedOptions[0].textContent]];
  const figures = [['Statutory route', r.section], ...facts, ['Taxable income entered', fmt(r.sourceTaxableIncome)]];
  if (r.applies) {
   figures.push(['Individual income source', `§${r.personalIncomeSource}`]);
   if (r.reportingField) figures.push(['Ordinary 2025 return · field 351', fmt(r.attributedIncome)]);
  }
  return {
   html: `<h4>${r.applies ? `${fmt(r.attributedIncome)} · taxable income attributed` : 'The selected route is outside scope on these facts'}</h4><div class="company-equation">${figures.map(([label, value]) => eq(label, value)).join('')}</div><p>${r.applies ? 'Use the company’s certified amount to reconcile the individual return and any available credits. The same-year dividend option has separate filing fields.' : 'Review whether a separate attribution route applies to the income.'}</p>`,
   rows: [['MAS · direct service attribution', r.section], ['Tax year', r.year], ...figures,
    ['Attributed taxable income', r.attributedIncome ?? 'Outside scope on these facts'], ['Consolidated ordinance', ORDINANCE], ['Tax Authority reporting case', CASE]],
  };
 }, 'MAS-direct-service-attribution.csv');
}

function bindOrdinaryAttribution(panel, { fmt, download }) {
 const allocation = panel.querySelector('[data-expense-allocation]');
 const form = allocation.querySelector('form');
 const totalIncome = allocation.querySelector('[data-total-income]');
 const expenseLabel = allocation.querySelector('[data-expense-label]');
 function showMethod(method) {
  const direct = method === 'direct';
  totalIncome.hidden = direct;
  form.elements.totalIncome.disabled = direct;
  expenseLabel.textContent = direct ? 'Eligible expenses directly attributable to special income (₪)'
   : 'Eligible expenses incurred to earn total company income (₪)';
 }
 form.elements.method.addEventListener('input', () => showMethod(form.elements.method.value));
 form.addEventListener('reset', () => showMethod('direct'));
 bindCheck(allocation, download, fields => {
  const r = companyServiceExpenseAllocation({ method: fields.method.value, specialIncome: fields.specialIncome.valueAsNumber,
   totalIncome: fields.totalIncome.valueAsNumber, eligibleExpense: fields.eligibleExpense.valueAsNumber,
   recordsVerified: fields.verified.checked });
  const figures = [
   ['Gross special income', fmt(r.specialIncome)],
   ...(r.incomeShare === null ? [] : [['Special income as a share of total income', pct(r.incomeShare * 100)]]),
   ['Eligible expenses entered', fmt(r.eligibleExpense)], ['Expenses allocated to special income', fmt(r.allocatedExpense)],
  ];
  return {
   html: `<h4>${fmt(r.netSpecialIncome)} · special income after allocated expenses</h4><div class="company-equation">${figures.map(([label, value]) => eq(label, value)).join('')}</div><p>Use this component when establishing taxable special income. The attribution and treatment of any loss require the applicable rules.</p>`,
   rows: [['MAS · expense allocation', 'Section 62A(c1)'], ['Method', r.method], ['Gross special income', r.specialIncome],
    ['Total company income', r.totalIncome ?? 'Direct method'], ['Eligible expenses', r.eligibleExpense],
    ['Allocated expenses', r.allocatedExpense], ['Special income after allocated expenses', r.netSpecialIncome]],
  };
 }, 'MAS-special-income-expense-allocation.csv');

 bindCheck(panel.querySelector('[data-ordinary-return]'), download, fields => {
  const numeric = ['income351', 'income087', 'companyIncomeBeforeAttribution', 'personalWithholding'];
  const r = companyOrdinaryAttribution2025({ ...Object.fromEntries(numeric.map(name => [name, fields[name].valueAsNumber])),
   recordsVerified: fields.verified.checked });
  const figures = [
   ['Shareholder attribution · field 351', r.income351], ['Shareholder attribution · field 087', r.income087],
   ['Corresponding company expense', r.correspondingCompanyExpense],
   ['Company taxable result after this attribution', r.companyIncomeAfterAttribution],
   ['Verified shareholder withholding · field 040', r.personalWithholding],
  ];
  return {
   html: `<h4>${fmt(r.attributedIncome)} · total attributed to this shareholder</h4><div class="company-equation">${figures.map(([label, value]) => eq(label, fmt(value))).join('')}</div><p>The company result reflects this owner’s entry. Apply any other owners’ verified amounts and the remaining company and individual tax rules in their respective returns.</p>`,
   rows: [['MAS · ordinary 2025 owner attribution', 'Section 62A(c2)(1)–(4)'], ...figures,
    ['Form 1362', FORM_1362], ['Tax Authority reporting instruction', REPORTING]],
  };
 }, 'MAS-2025-ordinary-owner-attribution.csv');
}

function bindServicePresumption(panel, { download }) {
 const labels = {
  met: 'The employee-like services presumption is met',
  'not-established': 'The entered figures do not establish the presumption',
  'needs-review': 'The concentration test requires further review',
 };
 const ratio = (share, met) => share === null ? 'Unresolved · no positive total' : `${pct(share)} · ${met ? 'meets 70%' : 'below 70%'}`;
 bindCheck(panel, download, fields => {
  const numeric = Array.from(panel.querySelectorAll('input[type=number]'), input => [input.name, input.valueAsNumber]);
  const r = companyServicePresumption({ ...Object.fromEntries(numeric), year: Number(fields.year.value), recordsVerified: fields.verified.checked });
  const count = Intl.NumberFormat('en-IL', { maximumFractionDigits: 6 }).format(r.staffCount);
  const explanation = r.staffingException ? 'The company reaches the four-worker exception to this presumption.'
   : r.presumption === 'met' ? 'The service period and at least one income ratio reach their thresholds, and the weighted worker count is below four.'
   : 'Review the period and both income ratios shown here. The general employee-like services provision may still apply.';
  const figures = [
   ['Adjusted income from the client group', ratio(r.incomeShare, r.incomeMet)],
   ['Adjusted taxable income from the client group', ratio(r.taxableShare, r.taxableMet)],
   ['Service months within three years', `${r.serviceMonths} · ${r.durationMet ? 'meets 22 months' : 'below 22 months'}`],
   ['Weighted worker count', `${count} · ${r.staffingException ? 'four or more' : 'below four'}`],
  ];
  return {
   html: `<h4>${labels[r.presumption]}</h4><div class="company-equation">${figures.map(([label, value]) => eq(label, value)).join('')}</div><p>${explanation}</p>`,
   rows: [['MAS · employee-like services', 'Section 62A(a)(3) and (a)(5)'], ['Tax year', r.year], ...numeric,
    ...figures, ['Presumption', labels[r.presumption]], ['Ordinance', ORDINANCE], ['Filing instruction', REPORTING]],
  };
 }, 'MAS-employee-like-services-presumption.csv');
}

function bindDividendAlternative(panel, { fmt, download }) {
 const form = panel.querySelector('form');
 panel.querySelector('[data-dividend-example]').addEventListener('click', () => {
  const example = { income084: 0, income092: 750_000, dividendBeforeWithholding: 577_500, companyTaxPaid: 172_500, withholding: 173_250 };
  for (const [name, value] of Object.entries(example)) form.elements[name].value = value;
  form.elements.sectionTaxBeforeCredits.value = '';
  form.dispatchEvent(new Event('input', { bubbles: true }));
  panel.querySelector('[data-status]').textContent = 'Published example loaded. The instructions give no personal tax amount before the credits.';
 });
 bindCheck(panel, download, fields => {
  const values = Object.fromEntries(Array.from(form.querySelectorAll('input[type=number]'), input => [input.name, input.valueAsNumber]));
  const r = companyDividendAlternative2025({
   ...values, sectionTaxBeforeCredits: fields.sectionTaxBeforeCredits.value === '' ? null : values.sectionTaxBeforeCredits,
   recordsVerified: fields.verified.checked,
  });
  const balance = r.remainingTaxComponent === null ? '' : eq('Tax remaining from the entered section liability', fmt(r.remainingTaxComponent));
  return {
   html: `<h4>${fmt(r.combinedCredits)} · combined credits for the 2025 return</h4><div class="company-equation">
    ${eq('Attributed income carried to field 150 or 170', fmt(r.attributedIncome))}
    ${eq('Company tax credit · field 100', fmt(r.reportableCompanyCredit))}
    ${eq('Ceiling of 23% on the company tax credit', fmt(r.companyCreditCeiling))}
    ${eq('Dividend withholding · field 040', fmt(r.withholding))}
    ${eq('Dividend cash after withholding', fmt(r.dividendCash))}${balance}
    </div>${r.companyTaxAboveCeiling > 0 ? `<p>${fmt(r.companyTaxAboveCeiling)} of the entered company tax lies above the field 100 ceiling. Reconcile the certification before filing.</p>` : ''}
    ${r.creditsAboveEnteredTax > 0 ? `<p>Credits exceed the entered tax by ${fmt(r.creditsAboveEnteredTax)}. The individual return determines how the overall balance is handled.</p>` : ''}`,
   rows: [['MAS · 2025 dividend alternative', 'Section 62A(c2)(5)'], ['Field 084', r.income084], ['Field 092', r.income092],
    ['Gross attributed amount for field 150 or 170', r.attributedIncome], ['Field 100', r.reportableCompanyCredit], ['Field 040', r.withholding],
    ['Field 100 ceiling', r.companyCreditCeiling], ['Company tax entered above ceiling', r.companyTaxAboveCeiling],
    ['Dividend before withholding', r.dividendBeforeWithholding], ['Dividend cash after withholding', r.dividendCash],
    ['Combined credits', r.combinedCredits], ['Tax on this income before credits', r.sectionTaxBeforeCredits ?? 'Undetermined'],
    ['Remaining tax component', r.remainingTaxComponent ?? 'Undetermined'], ['Credits above entered tax', r.creditsAboveEnteredTax ?? 'Undetermined'],
    ['Form 1362', FORM_1362], ['Reporting instruction', REPORTING], ['Individual annual return guide', INDIVIDUAL_GUIDE]],
  };
 }, 'MAS-2025-dividend-alternative-credits.csv');
}

function bindOwnerAttribution(panel, { fmt, download }) {
 const form = panel.querySelector('form');
 const selector = form.elements.route;
 const sections = Array.from(form.querySelectorAll('fieldset[data-route]'));
 function showRoute(route) {
  sections.forEach(section => {
   section.hidden = section.dataset.route !== route;
   section.disabled = section.hidden;
  });
  panel.querySelector('[data-attribution-scope]').textContent = NOTES[route];
 }
 form.addEventListener('input', event => {
  if (event.target === selector) showRoute(selector.value);
 });
 form.addEventListener('reset', () => showRoute('profitability'));
 bindCheck(panel, download, fields => {
  const route = selector.value;
  const active = sections.find(section => section.dataset.route === route);
  const values = Object.fromEntries(Array.from(active.querySelectorAll('input'), input => [input.name, input.type === 'checkbox' ? input.checked : input.valueAsNumber]));
  const r = companyOwnerAttribution({ route, ...values, recordsVerified: fields.verified.checked });
  let figures;
  let review = '';
  if (route === 'profitability') {
   figures = [['Activity income ceiling', fmt(r.ceiling)], ['Below the ceiling', r.belowCeiling ? 'Yes' : 'No'],
    ['Profitability for the year', pct(r.profitability)], ['Strictly above 25%', r.profitTest ? 'Yes' : 'No'],
    ['25% of activity income after related payments', fmt(r.retainedComponent)], ['Company income above that component', fmt(r.companyExcess)],
    ['Owner’s share before removing earlier attribution', fmt(r.incomeBeforeAdjustments)], ['Earlier attribution for this owner', fmt(r.alreadyAttributed)]];
   if (r.income === null) review = 'Review an unmet threshold or the net adjustment before determining an attributed amount for this route.';
  } else if (route === 'partnership') {
   figures = [['Company’s share of partnership income', pct(r.participation)], ['Below 10%', r.routeMet ? 'Yes' : 'No']];
   if (r.routeMet) figures.push(['Owner’s share of the 55% component before payment deduction', fmt(r.incomeBeforeAdjustments)], ['Reconciled payments deducted', fmt(r.ownerPay)]);
   if (r.income === null) review = r.routeMet ? 'Review the payment adjustment before determining the amount.' : 'Review the separate §62A(a1) treatment for an income share of 10% or more.';
  } else {
   figures = [['Dividend paid to the company', fmt(r.dividend)], ['Share treated as dividend income of the selected owner', '55%']];
   if (r.basicDividendTax !== null) {
    figures.push(['Basic dividend tax component · 25%', fmt(r.basicDividendTax)]);
    review = `The basic tax component is before any annual additional tax, credits or withholding. The <a href="${FORM_1301}" target="_blank" rel="noopener">2025 return ↗</a> identifies field 085 for the §62A(a3) 25% income.`;
   } else review = 'The attributed dividend amount can be traced here. Confirm the applicable dividend rate to calculate the basic tax.';
  }
  return {
   html: `<h4>${r.income === null ? 'Amount requires further review' : `${fmt(r.income)} · attributed ${route === 'dividend' ? 'dividend income' : 'personal-effort income'}`}</h4><div class="company-equation">${figures.map(([label, value]) => eq(label, value)).join('')}</div>${review ? `<p>${review}</p>` : ''}`,
   rows: [['MAS · active-owner income component', ROUTE_LABELS[route]], ...Object.entries(values), ...figures,
    ['Attributed income', r.income ?? 'Undetermined'], ['Tax Authority worked example', CASE], ['Filing instruction', REPORTING]],
  };
 }, 'MAS-active-owner-attribution.csv');
}

function bindCheck(panel, download, calculate, filename) {
 const form = panel.querySelector('form');
 const result = panel.querySelector('[data-transition-result]');
 const status = panel.querySelector('[data-status]');
 let rows = null;
 function clear() {
  rows = null;
  result.hidden = true;
  status.textContent = '';
 }
 form.addEventListener('input', event => {
  const verified = form.elements.verified;
  if (verified && event.target !== verified) verified.checked = false;
  clear();
 });
 form.addEventListener('reset', clear);
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
   const calculated = calculate(form.elements);
   rows = calculated.rows;
   panel.querySelector('[data-output]').innerHTML = calculated.html;
   result.hidden = false;
   status.textContent = 'Calculated from the entered figures.';
  } catch (error) {
   status.textContent = error.message;
  }
 });
 panel.querySelector('[data-export]').addEventListener('click', () => {
  if (rows) download(rows, filename);
 });
}
