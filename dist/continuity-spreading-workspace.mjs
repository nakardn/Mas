import {allocateContinuityWithdrawal,CONTINUITY_FIRST_RECEIPT_YEAR,SPREADING_LAST_RECEIPT_YEAR} from './income-timing.mjs';

const ils = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const money = agorot => ils.format(agorot / 100);
const circular = './legal/evidence/severance-circular2-2022.pdf';

export function bindContinuitySpreadingWorkspace() {
 const panel = document.createElement('details');
 panel.id = 'continuitySpreadingWorkspace';
 panel.className = 'explainer';
 panel.innerHTML = `
  <summary><div><span class="eyebrow">§8(ג)(3) · חזרה מרצף</span><strong>Spread a withdrawal from severance or pension continuity</strong></div><span aria-hidden="true">＋</span></summary>
  <div class="finance-body">
   <h3 id="continuitySpreadingTitle" tabindex="-1">Which years can share the taxable withdrawal?</h3>
   <p>If you left retirement-grant money in a fund under a continuity arrangement and later withdraw it, use the confirmed taxable amount. The earlier election and any previous spreading approval affect which years you can request.</p>
   <form>
    <fieldset class="tm-row"><legend>Continuity withdrawal</legend>
     <div class="finance-two">
      <label>Original continuity choice<select name="kind"><option value="pension">Pension continuity · רצף קצבה</option><option value="severance">Severance continuity · רצף פיצויים</option></select></label>
      <label>Allocation direction<select name="direction"><option value="backward">Backward</option><option value="forward">Forward</option></select></label>
      <label>Year of reversal and receipt<input name="reversalYear" type="number" min="${CONTINUITY_FIRST_RECEIPT_YEAR}" max="${SPREADING_LAST_RECEIPT_YEAR}" value="${SPREADING_LAST_RECEIPT_YEAR}" required></label>
      <label>Verified taxable withdrawal in shekels<input name="amount" type="number" min="0.01" max="999999999.99" step="0.01" value="60000" required></label>
     </div>
     <fieldset data-prior><legend>Earlier pension-continuity decision</legend>
      <label>Spreading approved for the taxable grant at this retirement<select name="priorDirection" required><option value="">Choose from the verified records</option><option value="none">No approval</option><option value="backward">Backward spreading</option><option value="forward">Forward spreading</option></select></label>
     </fieldset>
     <fieldset data-work-years><legend>Work years when the money accrued</legend>
      <div class="finance-two">
       <label>First covered work tax year<input name="firstWorkYear" type="number" min="1900" max="${SPREADING_LAST_RECEIPT_YEAR}" required></label>
       <label>Last covered work tax year<input name="lastWorkYear" type="number" min="1900" max="${SPREADING_LAST_RECEIPT_YEAR}" required></label>
      </div>
      <p class="field-help">Use a verified continuous work period for these funds. Only its overlap with the six-year window ending in the reversal year is used.</p>
     </fieldset>
     <fieldset data-original-years hidden disabled><legend>Original retirement schedule</legend>
      <div class="finance-two">
       <label>First originally available allocation year<input name="originalFirstYear" type="number" min="1900" max="${SPREADING_LAST_RECEIPT_YEAR}" required></label>
       <label>Years originally available<input name="originalYears" type="number" min="1" max="6" required></label>
      </div>
      <p class="field-help">Verify the original forward period that could have applied to the taxable grant. This calculation starts at reversal and uses only the original years still available.</p>
     </fieldset>
     <fieldset data-severance-years hidden disabled><legend>Forward request at severance reversal</legend>
      <label>Verified service years used for the grant<input name="serviceYears" type="number" min="0.000001" max="80" step="any" required></label>
      <label>First allocation year<select name="start"><option value="retirement">Reversal year · ordinary start</option><option value="late">Following year · confirmed late-reversal condition</option><option value="defer">Following year · give up one allocation year</option></select></label>
     </fieldset>
     <p class="field-help" data-continuity-help></p>
     <label class="check"><input name="scopeVerified" type="checkbox" required><span>I verified the original choice, the taxable withdrawal, the years entered, and the conditions for this request. This withdrawal reverses a single continuity type outside a new employer retirement.</span></label>
    </fieldset>
    <div class="inline-actions"><button type="submit" class="primary">Show the calculation years →</button><button type="reset" class="subtle">Reset</button></div>
    <p data-continuity-status role="status"></p>
   </form>
   <section data-continuity-result class="finance-output arrears-output" aria-labelledby="continuityResultTitle" aria-live="polite" hidden></section>
   <details class="finance-sources"><summary>Prepare the request and check the sources</summary>
    <p>Gather the earlier Forms 161, continuity approvals, current balance records and any transfer confirmation. Form 161ג covers the withdrawal request. Its Part D points to Form 116ג for spreading the taxable grant.</p>
    <p>When the request involves both continuity types, multiple linked balances or retirement from another employer, reconcile the covered amounts and events with the assessing office first.</p>
    <div class="inline-actions">
     <a href="#ordinance/סעיף_8">Income spreading under §8(ג)(3) →</a>
     <a href="#year-end/spreading-approval">Check payment and returns after forward approval →</a>
     <a href="#ordinance/סעיף_9">Continuity rules under §9(7א) →</a>
     <a href="./legal/evidence/followup-procedure-continuity-form161c.pdf#page=2" target="_blank" rel="noopener">Form 161ג · instructions ↗</a>
     <a href="https://www.gov.il/he/service/compensation-and-annuity-sequence" target="_blank" rel="noopener">Official Form 161ג service ↗</a>
     <a href="${circular}#page=11" target="_blank" rel="noopener">Circular 2/2022 §§5–6 ↗</a>
    </div>
   </details>
  </div>`;
 document.getElementById('severanceWorkspace').after(panel);
 const form = panel.querySelector('form');
 const fields = form.elements;
 const help = panel.querySelector('[data-continuity-help]');
 const status = panel.querySelector('[data-continuity-status]');
 const output = panel.querySelector('[data-continuity-result]');
 const modes = {
  prior:form.querySelector('[data-prior]'),
  work:form.querySelector('[data-work-years]'),
  original:form.querySelector('[data-original-years]'),
  severance:form.querySelector('[data-severance-years]'),
 };

 function refresh() {
  const pension = fields.kind.value === 'pension';
  const backward = fields.direction.value === 'backward';
  modes.prior.hidden = modes.prior.disabled = !pension;
  modes.work.hidden = modes.work.disabled = !backward;
  modes.original.hidden = modes.original.disabled = backward || !pension;
  modes.severance.hidden = modes.severance.disabled = backward || pension;
  for (const field of [fields.lastWorkYear, fields.firstWorkYear, fields.originalFirstYear]) {
   field.max = fields.reversalYear.valueAsNumber || SPREADING_LAST_RECEIPT_YEAR;
  }
  help.textContent = pension
   ? 'Check any earlier spreading approval for the same retirement grant. A new request follows that direction when the circular’s restriction applies.'
   : 'Confirm the severance continuity conditions, including the two-year withdrawal rule for this route. The forward calculation treats reversal as the retirement event.';
  output.replaceChildren();
  output.hidden = true;
  status.textContent = '';
 }

 form.addEventListener('input', event => {
  if (event.target !== fields.scopeVerified) fields.scopeVerified.checked = false;
  if (event.target === fields.kind) fields.priorDirection.value = '';
  refresh();
 });
 form.addEventListener('reset', () => queueMicrotask(refresh));
 form.addEventListener('submit', event => {
  event.preventDefault();
  const v = name => fields[name].valueAsNumber;
  try {
   const result = allocateContinuityWithdrawal({
    reversalYear:v('reversalYear'), amount:fields.amount.value,
    kind:fields.kind.value, direction:fields.direction.value, priorDirection:fields.priorDirection.value,
    firstWorkYear:v('firstWorkYear'), lastWorkYear:v('lastWorkYear'),
    originalFirstYear:v('originalFirstYear'), originalYears:v('originalYears'),
    serviceYears:v('serviceYears'), start:fields.start.value,
    lateRetirementVerified:fields.scopeVerified.checked, scopeVerified:fields.scopeVerified.checked,
   });
   if (result.status !== 'illustration') {
    output.innerHTML = `<h4 id="continuityResultTitle">${result.status === 'review' ? 'Confirm the forward period' : 'Allocation unavailable'}</h4><p>${result.reason}</p><a href="${circular}#page=12" target="_blank" rel="noopener">Read the circular ↗</a>`;
    status.textContent = result.reason;
   } else {
    const {rows,reversalYear,total} = result;
    const years = rows.map(row=>row.year);
    const period = years.length === 1 ? String(years[0]) : `${years[0]}–${years.at(-1)}`;
    const forward = result.direction === 'forward';
    const reportingYears = years[0] > reversalYear ? [reversalYear,...years] : years;
    output.innerHTML = `
     <h4 id="continuityResultTitle">${period} calculation years</h4>
     <p>${money(total)} in ${years.length} ${years.length === 1 ? 'allocation year' : 'equal annual shares'}. The withdrawal took place in ${reversalYear}.</p>
     <ol class="arrears-chart" aria-label="Taxable withdrawal by calculation year">${rows.map(row=>`<li><strong>${row.year}</strong><span aria-hidden="true"><i style="width:${100 / years.length}%"></i></span><b>${money(row.agorot)}</b></li>`).join('')}</ol>
     ${result.roundedShares ? '<p class="field-help">Displayed shares are rounded. Use the exact total on the request.</p>' : ''}
     <p>${forward
      ? `Check the required advance and the annual returns for ${reportingYears.join(', ')}.`
      : `Gather income records for the earlier calculation years. Prepare the request for ${reversalYear} and verify your separate filing duties.`}</p>`;
    status.textContent = `Calculation years shown for ${period}.`;
   }
   output.hidden = false;
  } catch (error) {
   refresh();
   status.textContent = error.message;
  }
 });
 refresh();
}
