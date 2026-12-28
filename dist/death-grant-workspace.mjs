import {allocateDeathGrant,DEATH_GRANT_FIRST_YEAR,SPREADING_LAST_RECEIPT_YEAR} from './income-timing.mjs';

const ils = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const money = agorot => ils.format(agorot / 100);
const circular = './legal/evidence/severance-circular2-2022.pdf';
const form161b = './legal/evidence/followup-procedure-death-grant-form161b.pdf';

export function bindDeathGrantWorkspace() {
 const panel = document.createElement('details');
 panel.id = 'deathGrantWorkspace';
 panel.className = 'explainer';
 panel.innerHTML = `
  <summary><div><span class="eyebrow">§9(7א)(ב) · מענק עקב פטירה</span><strong>Calculate and spread a grant paid because of an employee’s death</strong></div><span aria-hidden="true">＋</span></summary>
  <div class="finance-body">
   <h3 id="deathGrantTitle" tabindex="-1">Which part of the grant is taxable?</h3>
   <p>Use this worksheet for a grant triggered by death during employment, received in the same tax year. A pension paid to a survivor or a retirement grant for an earlier departure follows separate rules.</p>
   <form>
    <fieldset class="tm-row"><legend>Grant and work history</legend>
     <label>Tax treatment<select name="route"><option value="recipient">Income of the survivor or heir</option><option value="deceased-election">Confirmed election to treat the whole grant as the deceased’s retirement grant</option></select></label>
     <div class="finance-two">
      <label>Year of death and receipt<input name="deathYear" type="number" min="${DEATH_GRANT_FIRST_YEAR}" max="${SPREADING_LAST_RECEIPT_YEAR}" value="${SPREADING_LAST_RECEIPT_YEAR}" required></label>
      <label>First covered work tax year<input name="firstWorkYear" type="number" min="1900" max="${SPREADING_LAST_RECEIPT_YEAR}" value="2017" required></label>
     </div>
     <label><span data-death-amount-label></span><input name="amount" type="number" min="0.01" max="999999999.99" step="0.01" value="400000" required></label>
     <fieldset data-death-recipient><legend>Recipient’s share</legend>
      <div class="finance-two">
       <label>Verified last monthly salary in shekels<input name="lastSalary" type="number" min="0.01" max="999999999.99" step="0.01" value="15000" required></label>
       <label>Verified service period in years<input name="serviceYears" type="number" min="0.000001" max="80" step="any" value="10" required></label>
       <label>Recipient category<select name="recipient"><option value="survivor">Statutory survivor</option><option value="statutory-heir">Heir · statutory succession shares</option><option value="other-heir">Heir · different or unverified division</option></select></label>
       <label>Recipient’s verified share of the grant (%)<input name="sharePercent" type="number" min="0.000001" max="100" step="any" value="50" required></label>
      </div>
      <p class="field-help">The ordinary exemption uses two months of the verified last salary per year of service, up to ₪27,520 per year for 2024–2026. Check separately for any increase approved by the Tax Authority.</p>
     </fieldset>
     <p class="field-help" data-death-election hidden>Use the independently established taxable balance of the entire grant under the ordinary retirement grant rules. A recipient’s share and the death-grant exemption do not determine that balance.</p>
     <label class="check"><input name="scopeVerified" type="checkbox" required><span>I verified the grant, the applicable treatment and the continuous work period through the year of death. The grant was received in the same year.</span></label>
    </fieldset>
    <div class="inline-actions"><button class="primary" type="submit">Show the exempt amount and allocation →</button><button class="subtle" type="reset">Reset example</button></div>
    <p data-death-grant-status role="status"></p>
   </form>
   <section data-death-grant-result class="finance-output arrears-output" aria-labelledby="deathGrantResultTitle" aria-live="polite" hidden></section>
   <details class="finance-sources"><summary>Prepare the forms and check the sources</summary>
    <p>The Form 161ב service asks for the employer’s Form 161, the last three payslips of the deceased and applicants, current fund balance statements, and succession documents for heirs. Use Form 116ג to request spreading and check any required earlier income records with the assessing office.</p>
    <p>The circular allows a backward request for this death-grant category. If the payment relates to a retirement that occurred before death and eligibility was established afterward, read the separate rules in §8.2 of the circular.</p>
    <div class="inline-actions">
     <a href="${form161b}" target="_blank" rel="noopener">Form 161ב ↗</a>
     <a href="https://www.gov.il/he/service/itc-161b" target="_blank" rel="noopener">Official Form 161ב service ↗</a>
     <a href="https://www.gov.il/he/service/itc-request-spread-income-over-number-years" target="_blank" rel="noopener">Official Form 116ג service ↗</a>
     <a href="${circular}#page=7" target="_blank" rel="noopener">Circular 2/2022 §§4.4–4.5 ↗</a>
     <a href="${circular}#page=14" target="_blank" rel="noopener">Other income after death · circular §8 ↗</a>
     <a href="#year-end/late-retirement-grant">Compare a grant from an earlier retirement →</a>
     <a href="#ordinance/סעיף_9">Read the exemption under §9(7א) →</a>
    </div>
   </details>
  </div>`;
 document.getElementById('continuitySpreadingWorkspace').after(panel);
 const form = panel.querySelector('form');
 const fields = form.elements;
 const recipient = panel.querySelector('[data-death-recipient]');
 const election = panel.querySelector('[data-death-election]');
 const label = panel.querySelector('[data-death-amount-label]');
 const status = panel.querySelector('[data-death-grant-status]');
 const output = panel.querySelector('[data-death-grant-result]');

 function refresh() {
  const elected = fields.route.value === 'deceased-election';
  recipient.disabled = recipient.hidden = elected;
  election.hidden = !elected;
  label.textContent = elected ? 'Verified taxable balance of the whole grant in shekels' : 'Total qualifying grant across all payers in shekels';
  fields.firstWorkYear.max = fields.deathYear.valueAsNumber || SPREADING_LAST_RECEIPT_YEAR;
  status.textContent = '';
  output.replaceChildren();
  output.hidden = true;
 }

 form.addEventListener('input', event => {
  if (event.target !== fields.scopeVerified) fields.scopeVerified.checked = false;
  if (event.target === fields.route) fields.amount.value = '';
  refresh();
 });
 form.addEventListener('reset', () => queueMicrotask(refresh));
 form.addEventListener('submit', event => {
  event.preventDefault();
  const v = name => fields[name].valueAsNumber;
  try {
   const result = allocateDeathGrant({
    deathYear:v('deathYear'), receiptYear:v('deathYear'), firstWorkYear:v('firstWorkYear'),
    route:fields.route.value, recipient:fields.recipient.value, amount:fields.amount.value,
    lastSalary:fields.lastSalary.value, serviceYears:v('serviceYears'), sharePercent:v('sharePercent'),
    scopeVerified:fields.scopeVerified.checked,
   });
   const elected = result.route === 'deceased-election';
   const heading = elected ? 'Taxable grant attributed to the deceased' : 'Taxable share for this recipient';
   const annual = result.rows ? `
    <p>Equal shares for the covered work years within the six-year window ending in ${result.deathYear}.</p>
    <ol class="arrears-chart" aria-label="Taxable grant by calculation year">${result.rows.map(row=>`<li><strong>${row.year}</strong><span aria-hidden="true"><i style="width:${100 / result.rows.length}%"></i></span><b>${money(row.agorot)}</b></li>`).join('')}</ol>
    ${result.roundedShares ? '<p class="field-help">Displayed shares are rounded to the nearest agora.</p>' : ''}` : `<p>${result.reason}</p>`;
   output.innerHTML = `
    <h4 id="deathGrantResultTitle">${heading}</h4>
    <p><strong>${money(result.allocationAmount)}</strong></p>
    ${elected ? '<p>The whole-grant election uses the deceased’s ordinary retirement grant treatment. The §125א 40% ceiling for a recipient’s taxable death grant does not apply to this election.</p>' : `
     <dl class="invest-breakdown"><div><dt>Ordinary exemption for the whole grant</dt><dd>${money(result.exempt)}</dd></div><div><dt>Remaining taxable amount for all recipients</dt><dd>${money(result.taxable)}</dd></div><div><dt>Recipient share</dt><dd>${result.sharePercent}%</dd></div></dl>
     <p>Section 125א caps the applicable rate on this taxable death-grant share at 40%. The actual calculation depends on the recipient’s income and relief.</p>
     <a href="#year-end/special-rates/death">Check the rate ceiling for an unspread payment →</a>`}
    ${annual}`;
   output.hidden = false;
   status.textContent = result.status === 'illustration' ? 'Grant amounts and calculation years shown.' : result.reason;
  } catch (error) {
   refresh();
   status.textContent = error.message;
  }
 });
 refresh();
}
