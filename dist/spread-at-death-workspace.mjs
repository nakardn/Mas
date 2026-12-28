import {reviewApprovedSpreadAtDeath,APPROVED_SPREAD_FIRST_DEATH_YEAR,SPREADING_LAST_RECEIPT_YEAR} from './income-timing.mjs';
import {reviewApprovedSpreadAtLiquidation} from './special-rate-income.mjs';

const ils = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const money = agorot => ils.format(agorot / 100);
const form116c = './legal/evidence/severance-form116c.pdf';

function mountLiquidationSpread(parent) {
 const panel = document.createElement('details');
 panel.className = 'finance-sources sr-approved-spread';
 panel.innerHTML = `
  <summary>Check an approved spread when company liquidation begins</summary>
  <p>Under §8(d), if liquidation begins before the approved period ends, income assigned to later tax years is added to company income in the tax year liquidation began. Use the confirmed start year and original approved amounts.</p>
  <form>
   <div class="finance-two">
    <label>Verified tax year liquidation began<input name="liquidationYear" type="number" min="1900" max="9999" required></label>
    <label>Original approved taxable total (₪)<input name="taxable" type="number" min="0.01" max="1000000000000" step="0.01" required></label>
   </div>
   <label for="companySpreadSchedule">Original approved amounts by tax year</label>
   <textarea id="companySpreadSchedule" name="schedule" rows="4" placeholder="2025 14000.50&#10;2026 6000.25" aria-describedby="companySpreadHelp" required></textarea>
   <p class="field-help" id="companySpreadHelp">Enter one line per year. Separate the year and amount with a space. Leave out commas and currency symbols.</p>
   <label class="check"><input name="approved" type="checkbox" required><span>I checked the start year and the complete schedule approved for this company.</span></label>
   <label class="check"><input name="defaultTreatment" type="checkbox"><span>I verified that the default §8(d) addition applies to these amounts. Payment, withholding and special regimes have been checked.</span></label>
   <div class="inline-actions"><button type="submit" class="primary">Compare the liquidation-year amounts →</button><button type="reset" class="subtle">Clear</button></div>
   <p role="status"></p>
  </form>
  <div class="finance-output" data-liquidation-result aria-live="polite" hidden></div>
  <p><a href="./legal/income-tax-ordinance-btl.pdf#page=15" target="_blank" rel="noopener">Ordinance text · §8(ד) ↗</a> · <a href="#ordinance/סעיף_93">Read the separate liquidation rules under §93 →</a></p>`;
 parent.append(panel);
 const form = panel.querySelector('form');
 const fields = form.elements;
 const status = form.querySelector('[role="status"]');
 const output = panel.querySelector('[data-liquidation-result]');
 const clear = () => {status.textContent='';output.hidden=true;output.replaceChildren();};
 form.addEventListener('input', event => {
  if (event.target !== fields.approved && event.target !== fields.defaultTreatment) fields.approved.checked = fields.defaultTreatment.checked = false;
  clear();
 });
 form.addEventListener('reset', clear);
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
   const result = reviewApprovedSpreadAtLiquidation({
    liquidationYear:fields.liquidationYear.valueAsNumber, taxable:fields.taxable.value, schedule:fields.schedule.value,
    approved:fields.approved.checked, defaultTreatment:fields.defaultTreatment.checked,
   });
   const fmt = amount => ils.format(amount);
   const treatment = result.laterAmount === 0 ? '<p>The schedule has no income assigned to later tax years to add.</p>' :
    result.liquidationAmount === null ? '<p>Confirm that the default addition applies before using a liquidation-year amount.</p>' :
    `<p>Income from this spread in the liquidation start year <strong>${fmt(result.liquidationAmount)}</strong></p>`;
   const yearlyAmounts = result.laterRows.length ? `<h5>Later years in the original approval</h5><dl class="invest-breakdown">${result.laterRows.map(row=>`<div><dt>${row.year}</dt><dd>${fmt(row.amount)}</dd></div>`).join('')}</dl>` : '';
   output.innerHTML = `<h5>Original approval · ${result.liquidationYear}</h5>
    <dl class="invest-breakdown"><div><dt>Originally assigned to the start year</dt><dd>${fmt(result.originalAmount)}</dd></div>
    <div><dt>Originally assigned to later years</dt><dd>${fmt(result.laterAmount)}</dd></div></dl>
    ${treatment}${yearlyAmounts}<p>Use this amount only for the approved spread. Company and shareholder tax on liquidation require a separate calculation.</p>`;
   output.hidden=false;
  } catch (error) {
   status.textContent=error.message;
  }
 });
}

export function bindSpreadAtDeathWorkspace() {
 const panel = document.createElement('details');
 panel.id = 'spreadAtDeathWorkspace';
 panel.className = 'explainer';
 panel.innerHTML = `
  <summary><div><span class="eyebrow">§8(ד) · פטירה או פירוק במהלך פריסה</span><strong>Check an approved tax spread after death or liquidation</strong></div><span aria-hidden="true">＋</span></summary>
  <div class="finance-body">
   <h3 id="spreadAtDeathTitle" tabindex="-1">What happens to the later allocation years?</h3>
   <p>For an individual who died during an approved spread, start with the written approval for equal annual shares. For company liquidation, use the separate worksheet below.</p>
   <form>
    <fieldset class="tm-row"><legend>Original approved spread</legend>
     <div class="finance-two">
      <label>Year of death<input name="deathYear" type="number" min="${APPROVED_SPREAD_FIRST_DEATH_YEAR}" max="${SPREADING_LAST_RECEIPT_YEAR}" value="${SPREADING_LAST_RECEIPT_YEAR}" required></label>
      <label>First approved allocation year<input name="originalFirstYear" type="number" min="1900" max="${SPREADING_LAST_RECEIPT_YEAR+1}" value="2024" required></label>
      <label>Number of approved years<input name="originalYears" type="number" min="1" max="6" value="6" required></label>
      <label>Total taxable amount in the approval (₪)<input name="amount" type="number" min="0.01" max="999999999.99" step="0.01" value="120000" required></label>
     </div>
     <label>Tax payment for the years after death<select name="paymentStatus"><option value="unknown">Needs verification</option><option value="none">No qualifying advance or withholding</option><option value="qualifying">Qualifying advance or §164 withholding confirmed</option></select></label>
     <div data-paid hidden>
      <label>Verified tax for the years after death (₪)<input name="futureTaxAmount" type="number" min="0.01" max="999999999.99" step="0.01" required disabled></label>
      <p class="field-help">Enter the amount the records attribute to the years after death. Keep any tax for the death year or earlier years separate.</p>
     </div>
     <fieldset data-election hidden disabled><legend>Optional alternatives to compare</legend>
      <label>Verified first year for a new equal allocation<input name="newFirstYear" type="number" min="1900" max="${SPREADING_LAST_RECEIPT_YEAR}" step="1"></label>
      <p class="field-help">Leave blank until the assessing office confirms the period. The new allocation divides the full original income and ends in the death year.</p>
      <label>One heir’s verified share in the estate (%)<input name="heirSharePercent" type="number" min="0.000001" max="100" step="any"></label>
      <label class="check"><input name="securityVerified" type="checkbox"><span>The assessing office has accepted security for the heirs’ tax under this option.</span></label>
     </fieldset>
     <label class="check"><input name="scopeVerified" type="checkbox" required><span>I verified the original approval, equal shares and payment records. The payment status describes the entire amount assigned to later years.</span></label>
    </fieldset>
    <div class="inline-actions"><button type="submit" class="primary">Compare the amounts and options →</button><button type="reset" class="subtle">Reset example</button></div>
    <p data-spread-at-death-status role="status"></p>
   </form>
   <section class="finance-output arrears-output" aria-labelledby="spreadAtDeathResult" aria-live="polite" hidden></section>
   <details class="finance-sources"><summary>Check the approval, payment records and sources</summary>
    <p>Keep the original approval, payer certificate, allocation by year, payment record and succession documents. Check any partial payment, dispute or missing breakdown with the assessing office.</p>
    <p>Form 116ג mentions a 40% limit in its description of amounts attributed to heirs. Verify the income category and any applicable §125א rule before using that rate.</p>
    <div class="inline-actions">
     <a href="#ordinance/סעיף_8">Read Ordinance §8(ד) →</a>
     <a href="./legal/income-tax-ordinance-btl.pdf#page=15" target="_blank" rel="noopener">Ordinance text · §8(ד) ↗</a>
     <a href="${form116c}#page=1" target="_blank" rel="noopener">Form 116ג · declaration and heirs’ options ↗</a>
     <a href="#year-end/late-retirement-grant">Grant established only after death →</a>
    </div>
   </details>
  </div>`;
 document.getElementById('lateRetirementGrantWorkspace').after(panel);
 mountLiquidationSpread(panel.querySelector('.finance-body'));
 const form = panel.querySelector('form');
 const fields = form.elements;
 const paid = form.querySelector('[data-paid]');
 const election = form.querySelector('[data-election]');
 const status = form.querySelector('[data-spread-at-death-status]');
 const output = panel.querySelector('section');

 function refresh() {
  paid.hidden = fields.paymentStatus.value !== 'qualifying';
  fields.futureTaxAmount.disabled = paid.hidden;
  election.hidden = election.disabled = fields.paymentStatus.value !== 'none';
  fields.newFirstYear.max = fields.deathYear.value;
  fields.newFirstYear.min = fields.deathYear.valueAsNumber - 5;
  output.hidden = true;
  output.replaceChildren();
  status.textContent = '';
 }

 form.addEventListener('input', event => {
  if (event.target !== fields.scopeVerified) fields.scopeVerified.checked = false;
  refresh();
 });
 form.addEventListener('reset', () => queueMicrotask(refresh));
 form.addEventListener('submit', event => {
  event.preventDefault();
  const v = name => fields[name].valueAsNumber;
  const optional = name => fields[name].value === '' ? null : v(name);
  try {
   const r = reviewApprovedSpreadAtDeath({
    deathYear:v('deathYear'),originalFirstYear:v('originalFirstYear'),originalYears:v('originalYears'),
    amount:fields.amount.value,paymentStatus:fields.paymentStatus.value,futureTaxAmount:fields.futureTaxAmount.value,
    newFirstYear:optional('newFirstYear'),heirSharePercent:optional('heirSharePercent'),
    securityVerified:fields.securityVerified.checked,scopeVerified:fields.scopeVerified.checked,
   });
   const rows = items => `<ol class="arrears-chart">${items.map(row=>`<li><strong>${row.year}</strong><span aria-hidden="true"><i style="width:100%"></i></span><b>${money(row.agorot)}</b></li>`).join('')}</ol>`;
   const treatment = {
    completed:()=>'<p>The original spread has no allocation after the death year.</p>',
    review:()=>'<p>Reconcile any qualifying advance and withholding for the later years. The worksheet leaves their treatment open until that is confirmed.</p>',
    paid:()=>`<p><strong>${money(r.futureTax)}</strong> is the verified tax already attributed to later years. Under §8(ד), qualifying tax for those years is treated as the tax due on that income.</p>`,
    unpaid:()=>`
     <h5>Default addition to the death year</h5><p><strong>${money(r.deathYearAmount)}</strong> of the original spread is attributed to ${r.deathYear} after adding the later years.</p>
     <h5>New allocation ending in the death year</h5>${r.newSchedule ? rows(r.newSchedule.rows) : '<p>Use the verified first year if the assessing office confirms this option.</p>'}
     <h5>One heir’s share kept in the original later years</h5>${r.heirSchedule ? rows(r.heirSchedule) : '<p>This option requires a verified estate share and security accepted by the assessing office.</p>'}`,
   }[r.status]();
   output.innerHTML = `
    <h4 id="spreadAtDeathResult">Income allocated under the original approval</h4>
    <dl class="invest-breakdown"><div><dt>Assigned to the death year originally</dt><dd>${money(r.originalDeathAmount)}</dd></div><div><dt>Originally assigned to later years</dt><dd>${money(r.futureAmount)}</dd></div></dl>
    ${treatment}<p class="field-help">Amounts are limited to this approved spread. Verify any other income, interest and the death-year assessment separately.</p>`;
   output.hidden = false;
   status.textContent = 'The original spread and applicable options are shown.';
  } catch (error) {
   refresh();
   status.textContent = error.message;
  }
 });
 refresh();
}
