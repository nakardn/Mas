import {compareLateRetirementGrant,LATE_RETIREMENT_FIRST_RECEIPT_YEAR,SPREADING_LAST_RECEIPT_YEAR} from './income-timing.mjs';

const ils = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const money = agorot => ils.format(agorot / 100);
const circular = './legal/evidence/severance-circular2-2022.pdf';
const choices = [
 ['unspread','Death-year assessment','The full taxable grant is attributed to the deceased in the death year.'],
 ['backward','Backward spreading','Use covered work years within six tax years ending in receipt.'],
 ['forward','Forward spreading from retirement','Start from the eligible retirement period and end by the death year.'],
];

export function bindLateRetirementGrantWorkspace() {
 const panel = document.createElement('details');
 panel.id = 'lateRetirementGrantWorkspace';
 panel.className = 'explainer';
 panel.innerHTML = `
  <summary><div><span class="eyebrow">§8(ג)(3) · מענק פרישה לאחר פטירה</span><strong>Compare the years for a retirement grant established after death</strong></div><span aria-hidden="true">＋</span></summary>
  <div class="finance-body">
   <h3 id="lateRetirementGrantTitle" tabindex="-1">When was the grant taxable?</h3>
   <p>Use this comparison when the employee retired before death and entitlement to the retirement grant was confirmed only afterward. The year the money was paid, the retirement year and the death year each matter.</p>
   <form>
    <fieldset class="tm-row"><legend>Retirement, death and payment</legend>
     <div class="finance-two">
      <label>First work tax year covered by the grant<input name="firstWorkYear" type="number" min="1900" max="${SPREADING_LAST_RECEIPT_YEAR}" value="1994" required></label>
      <label>Retirement and last covered work year<input name="retirementYear" type="number" min="1900" max="${SPREADING_LAST_RECEIPT_YEAR}" value="2017" required></label>
      <label>Year of death<input name="deathYear" type="number" min="1900" max="${SPREADING_LAST_RECEIPT_YEAR}" value="2018" required></label>
      <label>Receipt year<input name="receiptYear" type="number" min="${LATE_RETIREMENT_FIRST_RECEIPT_YEAR}" max="${SPREADING_LAST_RECEIPT_YEAR}" value="2021" required></label>
      <label>Verified taxable amount in shekels<input name="amount" type="number" min="0.01" max="999999999.99" step="0.01" value="240000" required></label>
      <label>Verified service years<input name="serviceYears" type="number" min="0.000001" max="80" step="any" value="24" required></label>
     </div>
     <label>First year for the forward comparison<select name="start"><option value="retirement">Retirement year</option><option value="late">Following year · confirmed late-retirement condition</option><option value="defer">Following year · give up one allocation year</option></select></label>
     <label class="check"><input name="scopeVerified" type="checkbox" required><span>I verified the work period, the taxable amount, the selected start condition and that entitlement was established only after death. The money was unavailable to the employee before death.</span></label>
    </fieldset>
    <div class="inline-actions"><button type="submit" class="primary">Compare the three treatments →</button><button type="reset" class="subtle">Reset example</button></div>
    <p data-late-grant-status role="status"></p>
   </form>
   <section class="finance-output arrears-output" aria-labelledby="lateGrantResultTitle" aria-live="polite" hidden></section>
   <details class="finance-sources"><summary>Prepare the request and see the examples</summary>
    <p>Gather the employer’s retirement record, confirmation of when the entitlement and payout first became available, and the verified taxable amount. Verify earlier income and any available disability exemption for the appropriate year with the assessing office.</p>
    <p>The earlier retirement grant follows the deceased’s ordinary marginal tax rates under the circular’s guidance. A grant triggered by death during employment or wages, pension arrears and vacation pay received after death follow their own rules.</p>
    <div class="inline-actions">
     <a href="${circular}#page=14" target="_blank" rel="noopener">Circular §8.2 · rules ↗</a>
     <a href="${circular}#page=15" target="_blank" rel="noopener">Circular §8.2.3 · examples ↗</a>
     <a href="https://www.gov.il/he/service/itc-request-spread-income-over-number-years" target="_blank" rel="noopener">Official Form 116ג service ↗</a>
     <a href="#year-end/death-grant">Grant triggered by death during employment →</a>
     <a href="#year-end/spread-at-death">Check an existing approval when death occurs mid-spread →</a>
     <a href="#ordinance/סעיף_8">Read Ordinance §8(ג)(3) →</a>
    </div>
   </details>
  </div>`;
 document.getElementById('deathGrantWorkspace').after(panel);
 const form = panel.querySelector('form');
 const fields = form.elements;
 const status = form.querySelector('[data-late-grant-status]');
 const output = panel.querySelector('section');

 function clear() {
  output.hidden = true;
  output.replaceChildren();
  status.textContent = '';
 }

 form.addEventListener('input', event => {
  if (event.target !== fields.scopeVerified) fields.scopeVerified.checked = false;
  clear();
 });
 form.addEventListener('reset', clear);
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  const number = name => fields[name].valueAsNumber;
  try {
   const comparison = compareLateRetirementGrant({
    firstWorkYear:number('firstWorkYear'),retirementYear:number('retirementYear'),
    deathYear:number('deathYear'),receiptYear:number('receiptYear'),serviceYears:number('serviceYears'),
    amount:fields.amount.value,start:fields.start.value,scopeVerified:fields.scopeVerified.checked,
    lateRetirementVerified:fields.scopeVerified.checked,
   });
   output.innerHTML = `
    <h4 id="lateGrantResultTitle">Three ways to attribute ${money(comparison.total)}</h4>
    ${choices.map(([key,title,help])=>{
     const option = comparison[key];
     return `<article data-late-grant-option="${key}">
      <h5>${title}</h5><p>${help}</p>
      ${option.rows ? `<ol class="arrears-chart" aria-label="${title}">${option.rows.map(row=>`<li><strong>${row.year}</strong><span aria-hidden="true"><i style="width:${100 / option.rows.length}%"></i></span><b>${money(row.agorot)}</b></li>`).join('')}</ol>` : `<p><strong>${option.reason}</strong></p>`}
     </article>`;
    }).join('')}
    <p class="field-help">Use the exact taxable amount for the request. Displayed annual shares may be rounded. Each option compares income by year. The assessing office determines the treatment and tax.</p>`;
   output.hidden = false;
   status.textContent = 'Death-year, backward and forward treatments compared.';
  } catch (error) {
   status.textContent = error.message;
  }
 });
}
