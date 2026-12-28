import {businessBadDebt} from './business-deductions.mjs';

const money = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});

export function bindBusinessBadDebt() {
 const panel = document.createElement('details');
 panel.className = 'explainer dp-workspace';
 panel.id = 'businessBadDebtWorkspace';
 panel.innerHTML = `<summary><strong id="businessBadDebtTitle" tabindex="-1">Bad debts and later recoveries · חובות רעים וגבייה</strong><span>＋</span></summary>
  <div class="method">
   <h3>Follow one debt from write-off to collection</h3>
   <p>A business debt is considered in the year the evidence shows it became bad. A doubtful debt may be deducted only to the extent that it is established as bad. If you later collect a previously written-off or deducted amount, that part is a business receipt in the collection year.</p>
   <form id="businessBadDebtForm">
    <div class="rpt-grid">
     <label>Tax year<select name="year"><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></label>
     <label>Work with<select name="route"><option value="deduction">A new bad-debt deduction</option><option value="recovery">A later collection</option></select></label>
     <label><span id="badDebtDateLabel"></span><input name="eventDate" type="date" required></label>
     <label><span id="badDebtAvailableLabel"></span><input name="available" type="number" min="0" max="1000000000" step=".01" required></label>
     <label><span id="badDebtMatchedLabel"></span><input name="matched" type="number" min="0" max="1000000000" step=".01" required></label>
     <label id="badDebtPriorField">Year of the earlier write-off or deduction<input name="priorYear" type="number" min="1900" step="1" required></label>
     <label id="badDebtTotalField">Total collected in this payment · ₪<input name="total" type="number" min="0" max="1000000000" step=".01" required></label>
    </div>
    <label class="rpt-check"><input name="confirmed" type="checkbox"> <span id="badDebtConfirmText"></span></label>
    <button type="submit" class="primary">Trace the amount</button>
   </form>
   <div class="dp-result" id="businessBadDebtResult" role="status" aria-live="polite" hidden></div>
   <details class="dp-sources"><summary>Which records do I need?</summary>
    <p>Keep the invoice and accounting history, the evidence of uncollectibility or the payment record, and the allocation to any earlier write-off. The assessing officer must be satisfied that the business debt became bad in the claimed year, even if it originally fell due earlier. Review any bookkeeping restrictions, same-year reversals, and VAT separately.</p>
    <div class="inline-actions">
     <a href="./legal/income-tax-ordinance-btl.pdf#page=34" target="_blank" rel="noopener">Ordinance §17(4) ↗</a>
     <a href="./legal/evidence/deposit-annual2025.pdf#page=80" target="_blank" rel="noopener">Tax Authority guide, expense item 15 ↗</a>
    </div>
   </details>
  </div>`;
 document.getElementById('taxProcedureExpenseWorkspace').after(panel);
 const byId = id => panel.querySelector('#'+id);
 const form = byId('businessBadDebtForm');
 const field = name => form.elements.namedItem(name);
 const result = byId('businessBadDebtResult');
 const isRecovery = () => field('route').value === 'recovery';
 const sync = () => {
  const recovery = isRecovery();
  byId('badDebtPriorField').hidden = !recovery;
  byId('badDebtTotalField').hidden = !recovery;
  field('priorYear').disabled = !recovery;
  field('total').disabled = !recovery;
  field('priorYear').max = Number(field('year').value)-1;
  byId('badDebtDateLabel').textContent = recovery ? 'Collection date' : 'Verified date the debt became bad';
  byId('badDebtAvailableLabel').textContent = recovery ? 'Balance from the earlier write-off still outstanding · ₪' : 'Debt still outstanding before this claim · ₪';
  byId('badDebtMatchedLabel').textContent = recovery ? 'This payment’s portion matched to the earlier write-off · ₪' : 'Verified portion that qualifies as bad · ₪';
  byId('badDebtConfirmText').textContent = recovery
   ? 'I verified the earlier write-off or deduction, prior recoveries and the part of this payment against that balance.'
   : 'I verified the business debt, the portion that became bad in this year, and that this portion was previously included in business income and has not already been deducted.';
 };
 sync();
 form.addEventListener('input',event => {
  result.hidden = true;
  result.textContent = '';
  if (event.target !== field('confirmed')) field('confirmed').checked = false;
  if (event.target === field('route')) {
   for (const name of ['eventDate','available','matched','priorYear','total']) field(name).value = '';
  }
  sync();
 });
 form.addEventListener('submit',event => {
  event.preventDefault();
  result.hidden = false;
  try {
   const r = businessBadDebt({
    year:Number(field('year').value), route:field('route').value, eventDate:field('eventDate').value,
    available:field('available').valueAsNumber, matched:field('matched').valueAsNumber,
    total:field('total').valueAsNumber, priorYear:field('priorYear').valueAsNumber,
    confirmed:field('confirmed').checked,
   });
   const f = value => money.format(value);
   result.innerHTML = isRecovery()
    ? `<h4>Business receipt in the collection year · ${f(r.recovery)}</h4>
       <p>${f(r.remaining)} of the earlier write-off remains outstanding. Review the separate tax treatment of any unmatched amount (${f(r.unmatchedReceipt)}).</p>`
    : `<h4>Bad-debt deduction in the selected year · ${f(r.deduction)}</h4>
       <p>${f(r.remaining)} remains outside this claim. Keep the written-off portion in your records so that a future collection can be traced.</p>`;
  } catch (error) {
   result.textContent = error.message;
  }
 });
}
