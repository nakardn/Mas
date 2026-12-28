import {cooperativeAnnualRebate} from './fund-entity.mjs';

const shekels = new Intl.NumberFormat('en-IL', {style:'currency',currency:'ILS'});
const percent = new Intl.NumberFormat('en', {style:'percent',maximumFractionDigits:4});

export function bindCooperativeRebate() {
 const panel = document.createElement('details');
 panel.id = 'cooperativeRebateWorkspace';
 panel.className = 'explainer dp-workspace';
 panel.innerHTML = `<summary><strong id="cooperativeRebateTitle" tabindex="-1">A cooperative’s annual member rebate · הטבה שנתית לחברי אגודה שיתופית</strong><span>＋</span></summary>
  <div class="method">
   <h3>How much of the annual rebate can the cooperative deduct?</h3>
   <p>Start with the share of all transactions carried out with members. Apply that share to the cooperative’s taxable income before the rebate. The deduction cannot exceed either that cap or the qualifying amount the cooperative actually returned to members in proportion to their dealings.</p>
   <form id="cooperativeRebateForm">
    <div class="rpt-grid">
     <label>Total transactions · ₪<input name="totalTransactions" type="number" min=".01" max="1000000000000" step=".01" required></label>
     <label>Transactions with members · ₪<input name="memberTransactions" type="number" min="0" max="1000000000000" step=".01" required></label>
     <label>Taxable income before the rebate · ₪<input name="taxableIncome" type="number" min="0" max="1000000000000" step=".01" required></label>
     <label>Annual rebate actually paid · ₪<input name="paid" type="number" min="0" max="1000000000000" step=".01" required></label>
     <label>End of the accounting year<input name="accountingEnd" type="date" min="2023-01-01" max="2026-12-31" required></label>
     <label>Date the rebate was paid<input name="paymentDate" type="date" required></label>
     <label>Verified later date, if applicable<input name="applicableThrough" type="date" aria-describedby="rebateDateHelp"></label>
    </div>
    <p id="rebateDateHelp" class="field-help">Enter a later date only if it applies to this payment, for example a date set by the Tax Authority Director or an applicable calendar adjustment. The ordinary reference is nine months from the accounting-year end.</p>
    <label class="rpt-check"><input type="checkbox" name="confirmed"> I verified the actual single payment date, the transaction totals, allocation in proportion to each member’s transactions and the applicable time limit.</label>
    <button type="submit" class="primary">Calculate the deduction</button>
   </form>
   <div class="dp-result" id="cooperativeRebateResult" role="status" aria-live="polite" hidden></div>
   <details class="dp-sources"><summary>Source and reporting context</summary>
    <p>Section 17(9) treats a qualifying benefit as received by members at the end of the accounting year. The District Court distinguishes an actual annual payment under §17(9) from attributing income under §62 and the special cooperative-level rate under §129. In 2022 the Supreme Court dismissed the appeal after it was withdrawn. Check your filing, tax classification and any rebate paid in installments separately.</p>
    <div class="inline-actions">
     <a href="./legal/income-tax-ordinance-btl.pdf#page=34" target="_blank" rel="noopener">Ordinance §17(9) ↗</a>
     <a href="./legal/evidence/cooperative-judgment2020.pdf#page=7" target="_blank" rel="noopener">District Court discussion ↗</a>
     <a href="./legal/evidence/followup-procedure-cooperative-rebate-appeal.pdf#page=1" target="_blank" rel="noopener">Supreme Court appeal disposition ↗</a>
     <a href="./legal/evidence/followup-procedure-interpretation-law-1981.pdf#page=3" target="_blank" rel="noopener">Interpretation Law §10 ↗</a>
     <a href="https://www.gov.il/he/service/reporting-and-payment-annual-tax-report-2025-companies" target="_blank" rel="noopener">Tax Authority cooperative filing guide ↗</a>
    </div>
   </details>
  </div>`;
 document.getElementById('fundEntityWorkspace').after(panel);
 const form = panel.querySelector('form');
 const field = name => form.elements.namedItem(name);
 const result = panel.querySelector('#cooperativeRebateResult');
 form.addEventListener('input',event => {
  result.hidden = true;
  result.textContent = '';
  if (event.target !== field('confirmed')) field('confirmed').checked = false;
 });
 form.addEventListener('submit',event => {
  event.preventDefault();
  result.hidden = false;
  try {
   const r = cooperativeAnnualRebate({
    ...Object.fromEntries(['totalTransactions','memberTransactions','taxableIncome','paid'].map(name => [name,field(name).valueAsNumber])),
    ...Object.fromEntries(['accountingEnd','paymentDate','applicableThrough'].map(name => [name,field(name).value])),
    confirmed:field('confirmed').checked,
   });
   result.innerHTML = `<h4>Deduction for this payment · ${shekels.format(r.deduction)}</h4>
    <p>Members accounted for ${percent.format(r.memberShare)} of transactions. That sets the deduction ceiling at ${shekels.format(r.cap)}.</p>
    <div class="device-track" aria-hidden="true"><span style="width:${r.memberShare * 100}%"></span></div>
    <p>Nine-month reference ${r.ordinaryReference}.${r.appliedDate !== r.ordinaryReference ? ' Verified adjusted date '+r.appliedDate+'.' : ''} The payment was ${r.timely ? 'within' : 'after'} the applicable time limit.</p>
    ${r.deemedReceiptDate ? `<p>A qualifying benefit is treated as received by members on ${r.deemedReceiptDate}.</p>` : ''}
    ${r.unreconciledPayment ? `<p>${shekels.format(r.unreconciledPayment)} of the payment falls outside this deduction.</p>` : ''}`;
  } catch (error) {
   result.textContent = error.message;
  }
 });
}
