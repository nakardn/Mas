import { prepareCompanyAdditionReturn, reconcileCompanyAddition } from './company-tax.mjs';

const LAW = 'https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=11';
const INSTRUCTION = 'https://www.gov.il/BlobFolder/policy/inst-09-2026/he/IncomeTax_inst-09-2026.pdf#page=17';
const FORM_1214 = 'https://www.gov.il/BlobFolder/service/reporting-and-payment-annual-tax-report-2025-companies/he/Service_Pages_Income_tax_annual-report-2026_1214-2025.pdf#page=2';
const FORM_1281 = 'https://www.gov.il/BlobFolder/service/reporting-and-payment-annual-tax-report-2025-companies/he/Service_Pages_Income_tax_annual-report-2026_itc1281.pdf';

export const companyReturnReconciliationMarkup = `<details class="company-example-source company-transition" id="companyReturnReconciliation">
 <summary>Reconcile the addition and prepare the company return</summary>
 <h4>Adjust the starting income figure · §81D</h4>
 <p>The company cannot deduct this addition from taxable income, whether it has already paid the amount or still owes it. Add back only the charge already subtracted from the figure you enter.</p>
 <form data-company-addback-form>
  <div class="company-transition-dates">
   <label>Starting income or loss before this adjustment (₪)<input name="startingIncome" type="number" min="-1000000000" max="1000000000" step="0.01" required></label>
   <label>Amount of the addition already subtracted from that figure (₪)<input name="deductedAddition" type="number" min="0" max="1000000000" step="0.01" required><small>Enter 0 if the starting figure already excludes the charge.</small></label>
  </div>
  <label class="check"><input name="verified" type="checkbox" required><span>I confirmed how the addition was treated in the starting figure, including any add-back made already.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Reconcile this adjustment →</button><button type="reset" class="subtle">Clear income figures</button></div>
  <p class="field-help" role="status"></p>
  <dl class="company-dividend-results" data-bridge-results hidden></dl>
 </form>
 <h4>Prepare the 2025 reporting figures · §81E</h4>
 <p>Keep a calculation for the addition or the reason no addition is due. This worksheet uses figures you have already established under the applicable 2025 rules. It maps selected figures to the published forms.</p>
 <form data-company-2025-return>
  <div class="company-transition-dates">
   <label>Accumulated profits at the end of 2024 (₪)<input name="accumulated" type="number" min="0" max="1000000000" step="0.01" required></label>
   <label>2025 excess profits before deducting dividends (₪)<input name="excess" type="number" min="0" max="1000000000" step="0.01" required></label>
   <label>2025 dividends deductible from that excess (₪)<input name="dividends" type="number" min="0" max="1000000000" step="0.01" required></label>
   <label>Verified position<select name="position" required><option value="">Choose the reason</option><option value="payable">2% addition payable</option><option value="zero-exception">No addition due · qualifying loss or dividend exception</option><option value="zero-base">No addition due · zero remaining base</option></select></label>
  </div>
  <label class="check"><input name="verified" type="checkbox" required><span>I confirmed the 2025 position and entered the amounts after accounting for applicable transitions and other adjustments.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Prepare the reporting figures →</button><button type="reset" class="subtle">Clear reporting figures</button></div>
  <p class="field-help" role="status"></p>
  <dl class="company-dividend-results" data-bridge-results hidden></dl>
 </form>
 <p class="field-help">Check field 169 in the actual filing system. Instruction 9/2026 describes prior-year accumulated profits. The printed 2025 Form 1214 labels it prior-year excess profits.</p>
 <p><a href="${LAW}" target="_blank" rel="noopener">Enacted §§81D–81F ↗</a> · <a href="${INSTRUCTION}" target="_blank" rel="noopener">Tax Authority Instruction 9/2026 §4.1 ↗</a> · <a href="${FORM_1214}" target="_blank" rel="noopener">2025 Form 1214 ↗</a> · <a href="${FORM_1281}" target="_blank" rel="noopener">Annex 1281 ↗</a></p>
</details>`;

export function bindCompanyReturnReconciliation(panel, { fmt }) {
 for (const form of panel.querySelectorAll('form')) {
  const fields = form.elements;
  const status = form.querySelector('[role="status"]');
  const result = form.querySelector('[data-bridge-results]');
  const clear = () => { result.hidden = true; status.textContent = ''; };
  form.addEventListener('input', event => {
   clear();
   if (event.target !== fields.verified) fields.verified.checked = false;
  });
  form.addEventListener('reset', clear);
  form.addEventListener('submit', event => {
   event.preventDefault();
   clear();
   try {
    let rows;
    if (form.hasAttribute('data-company-addback-form')) {
     const r = reconcileCompanyAddition({ startingIncome: fields.startingIncome.valueAsNumber,
      deductedAddition: fields.deductedAddition.valueAsNumber, verified: fields.verified.checked });
     rows = [['Starting figure', fmt(r.startingIncome, 2)], ['Addition to add back', fmt(r.addback, 2)], ['Figure after this adjustment', fmt(r.adjustedIncome, 2)]];
    } else {
     const r = prepareCompanyAdditionReturn({ accumulated: fields.accumulated.valueAsNumber, excess: fields.excess.valueAsNumber,
      dividends: fields.dividends.valueAsNumber, position: fields.position.value, verified: fields.verified.checked });
     rows = [['Prior accumulated profits · Annex 1281 part B', fmt(r.accumulated, 2)],
      ['Excess before dividends · field 167', fmt(r.field167, 2)],
      ['Remaining excess after dividends', fmt(r.remainingBase, 2)],
      ['Field 073 · base for the 2% addition', r.field073 === null ? 'Check the online return for this exception' : fmt(r.field073, 2)],
      ['Addition for the confirmed position', fmt(r.addition, 2)]];
     status.textContent = r.belowAnnexThreshold
      ? 'Instruction 9/2026 says Annex 1281 is not mandatory below ₪750,000 in prior accumulated profits. Confirm the actual filing requirements and retain the calculation.'
      : 'Reconcile the figures with the actual return and the records supporting the position you selected.';
    }
    result.innerHTML = rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
    result.hidden = false;
   } catch (error) {
    status.textContent = error.message;
   }
  });
 }
}
