import { companyIntercompanyDividend } from './company-tax.mjs';

const GAZETTE = 'https://olaw.org.il/takanot/takanot-12040.pdf#page=2';
const LAW = 'https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=8';
const CIRCULAR = 'https://www.gov.il/BlobFolder/policy/professional-directives-250126-1/he/IncomeTax_professional-directives-250126-1.pdf';
const DIRECT_SHAREHOLDER_INSTRUCTION = 'https://www.gov.il/BlobFolder/policy/inst-09-2026/he/IncomeTax_inst-09-2026.pdf#page=11';

export const companyIntercompanyMarkup = `<details class="company-example-source company-transition" id="companyIntercompanyDividend">
 <summary>Check dividends paid between companies · 2026</summary>
 <p>A dividend covered by §126(b) can count toward the retained-profits exception when the distributing company uses the main route and withholds and pays tax under regulation 2. The test counts the gross dividend. The 35% withholding is a separate amount.</p>
 <form>
  <div class="company-transition-dates">
   <label>Total gross dividends for the retained-profits calculation (₪)<input name="total" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" value="0" required></label>
   <label>Other gross dividends already confirmed as qualifying (₪)<input name="directlyQualifying" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" value="0" required></label>
   <label>Gross §126(b) dividends in this check (₪)<input name="intercompany" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" value="0" required></label>
   <label>Withholding paid to the Tax Authority on this portion (₪)<input name="paid" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" value="0" required></label>
  </div>
  <label class="check"><input name="routeVerified" type="checkbox"><span>I confirmed that the company used regulation 2 for this entire §126(b) portion and paid the required withholding.</span></label>
  <p class="field-help">Use distinct amounts for the two portions. For the same-year §62א dividend option, see the <a href="${DIRECT_SHAREHOLDER_INSTRUCTION}" target="_blank" rel="noopener">Tax Authority’s guidance on amounts excluded from the tests ↗</a>. The worksheet compares the payment with 35%, rounded to the nearest agora.</p>
  <div class="inline-actions"><button type="submit" class="button primary">Check dividend amounts →</button><button type="button" class="button secondary" data-intercompany-example>Load the Tax Authority example</button><button type="reset" class="subtle">Clear dividend figures</button></div>
  <p class="field-help" role="status" data-intercompany-status></p>
 </form>
 <div data-transition-result hidden>
  <dl class="company-dividend-results" data-intercompany-output></dl>
  <label class="check" data-intercompany-full-year><input type="checkbox"><span>These are the full-year totals for the ordinary 2026 worksheet. I confirmed the distribution amounts and any other applicable qualifying dividends.</span></label>
  <button type="button" class="button secondary" data-intercompany-copy disabled>Copy both dividend totals to the 2% worksheet</button>
  <p class="field-help" role="status" data-intercompany-copy-status></p>
 </div>
 <p>Regulation 2 ties payment to the deadline for December dividend withholding. For a regular filing, it also calls for a withholding certificate by 20 March and an online report by 30 April of the following year. Check the circular for a December-attributed election, extensions or late-payment interest.</p>
 <p>Use the ownership worksheet below for the deemed dividend and its allocated withholding under regulation 3. Regulation 4 provides an alternative when the receiving company distributes the dividend onward in the same tax year.</p>
 <p><a href="${LAW}" target="_blank" rel="noopener">Enacted §81B(b)(3) ↗</a> · <a href="${GAZETTE}" target="_blank" rel="noopener">Regulation 2 · Gazette 12040 (archive copy) ↗</a> · <a href="${CIRCULAR}#page=6" target="_blank" rel="noopener">Tax Authority Circular 02/2026 · example 2 ↗</a> · <a href="${CIRCULAR}#page=10" target="_blank" rel="noopener">Withholding and reporting instructions ↗</a></p>
</details>`;

export function bindCompanyIntercompany(panel, { fmt, applyToOrdinary }) {
 const form = panel.querySelector('form');
 const { total, directlyQualifying, intercompany, paid, routeVerified } = form.elements;
 const status = panel.querySelector('[data-intercompany-status]');
 const result = panel.querySelector('[data-transition-result]');
 const output = panel.querySelector('[data-intercompany-output]');
 const fullYear = panel.querySelector('[data-intercompany-full-year]');
 const confirmed = fullYear.querySelector('input');
 const copy = panel.querySelector('[data-intercompany-copy]');
 const copyStatus = panel.querySelector('[data-intercompany-copy-status]');
 let current = null;

 function clear() {
  current = null;
  result.hidden = true;
  status.textContent = '';
  confirmed.checked = false;
  copy.disabled = true;
  copyStatus.textContent = '';
 }

 function render(values, { example = false } = {}) {
  clear();
  try {
   current = companyIntercompanyDividend(values);
   const { expectedWithholding, recognizedIntercompany, qualifyingDividends } = current;
   const entries = [
    ['Total gross dividends entered', current.total],
    ['Expected withholding at 35%', expectedWithholding],
    ['Gross intercompany amount counted by this check', recognizedIntercompany],
    ['Combined gross amount for the dividend exception tests', qualifyingDividends],
   ];
   output.innerHTML = entries.map(([label, amount]) => `<div><dt>${label}</dt><dd>${fmt(amount, 2)}</dd></div>`).join('');
   result.hidden = false;
   fullYear.hidden = example;
   copy.hidden = example;
   if (example) status.textContent = 'Illustration from Circular 02/2026. The ₪6 million qualifying total is exactly 6% of the company’s ₪100 million opening accumulated profits.';
   else if (current.intercompany > 0 && recognizedIntercompany === 0) {
    status.textContent = 'The §126(b) portion stays out of the qualifying total until the payment matches and you confirm the route. Reconcile any payment difference before using the result.';
    if (routeVerified.checked && !current.paymentMatches) fullYear.hidden = copy.hidden = true;
   }
  } catch (error) {
   status.textContent = error.message;
  }
 }

 form.addEventListener('input', event => {
  if (event.target !== routeVerified) routeVerified.checked = false;
  clear();
 });
 form.addEventListener('reset', clear);
 form.addEventListener('submit', event => {
  event.preventDefault();
  render({ total: total.valueAsNumber, directlyQualifying: directlyQualifying.valueAsNumber,
   intercompany: intercompany.valueAsNumber, paid: paid.valueAsNumber, routeVerified: routeVerified.checked });
 });
 form.querySelector('[data-intercompany-example]').addEventListener('click', () => {
  form.reset();
  render({ total: 6e6, directlyQualifying: 3e6, intercompany: 3e6, paid: 1050000, routeVerified: true }, { example: true });
 });
 confirmed.addEventListener('change', () => { copy.disabled = !confirmed.checked; });
 copy.addEventListener('click', () => {
  if (current && confirmed.checked && !copy.hidden) copyStatus.textContent = applyToOrdinary(current);
 });
}
