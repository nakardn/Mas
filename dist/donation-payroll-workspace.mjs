import {DIRECT_PAYROLL_DONATION_LIMIT, reconcilePayrollDonations} from './donations.mjs';

const ils = new Intl.NumberFormat('en-IL', {style:'currency', currency:'ILS'});
const money = amount => ils.format(amount);

export function bindDonationPayrollWorkspace() {
 const panel = document.createElement('details');
 panel.id = 'donationPayrollReconciliation';
 panel.className = 'explainer donation-worksheet';
 panel.innerHTML = `
  <summary><div><span class="eyebrow">§46 · 2026 / תרומות ישראל</span><strong>Reconcile donation credit already applied in payroll</strong></div><span aria-hidden="true">＋</span></summary>
  <div class="finance-body donation-body">
   <h3 id="donationPayrollReconciliationTitle" tabindex="-1">How much credit is still available after payroll?</h3>
   <p>One record gives the amount you donated. Another gives the tax reduction you actually received. Use your digital donation records and payroll figures to compare them when preparing your annual return.</p>
   <form>
    <fieldset class="tm-row"><legend>2026 individual donation and payroll records</legend>
     <div class="finance-two">
      <label>Total unique qualifying cash donations (₪)<input name="donations" type="number" min="0" max="1000000000" step="0.01" required value="30000"></label>
      <label>Eligible donation amount reported through direct payroll (₪)<input name="payrollDonations" type="number" min="0" max="1000000000" step="0.01" required value="${DIRECT_PAYROLL_DONATION_LIMIT}"></label>
      <label>Annual taxable income for the §46 ceiling (₪)<input name="taxableIncome" type="number" min="0" max="1000000000" step="0.01" required value="100000"></label>
      <label>Annual income tax available before donation credit (₪)<input name="taxAvailable" type="number" min="0" max="1000000000" step="0.01" required value="12000"></label>
      <label>Donation tax credit actually applied by payroll (₪, optional)<input name="appliedCredit" type="number" min="0" max="1000000000" step="0.01" value="8750"></label>
     </div>
     <p class="field-help">Use the Form 106 amount for donations processed through the direct system, or the verified payroll equivalent while the year is in progress. For the last field, use the confirmed reduction in tax across payroll records, including any tax-coordination credit actually applied. Leave it blank if you only have an approval or the donation amount. Enter zero if payroll confirms no credit was applied.</p>
     <label class="check"><input name="recordsVerified" type="checkbox" required><span>I counted each eligible 2026 donation once, removed cancellations, and verified the annual figures and any applied credit. My figures exclude prior-year balances, joint allocation, non-cash gifts and treaty claims.</span></label>
    </fieldset>
    <div class="inline-actions"><button type="submit" class="primary">Compare payroll and annual credit →</button><button type="reset" class="subtle">Reset example</button></div>
    <p data-donation-payroll-status role="status"></p>
   </form>
   <section class="finance-output" aria-live="polite" aria-labelledby="donationPayrollResultTitle" hidden></section>
   <details class="finance-sources"><summary>Which figure belongs in the annual estimate?</summary>
    <p>Include each qualifying donation once, including donations already processed by payroll, and use the income tax actually withheld after any payroll credit. The difference in this worksheet compares credits only. The annual tax balance depends on all your tax and withholding figures.</p>
    <p>The direct payroll route covers up to ₪25,000 of donations a year. The annual statutory limit is separate. The Form 106 field codes depend on the applicable reporting instructions.</p>
    <div class="inline-actions">
     <a href="#ordinance/סעיף_46">Read Ordinance §46 →</a>
     <a href="./legal/evidence/followup-donations-payroll-2026.pdf#page=3" target="_blank" rel="noopener">Payroll limit · official instruction ↗</a>
     <a href="./legal/evidence/followup-donations-payroll-2026.pdf#page=4" target="_blank" rel="noopener">Form 106 and tax coordination · official instruction ↗</a>
     <a href="#year-end/donations">Open the annual salary estimate →</a>
    </div>
   </details>
  </div>`;
 document.getElementById('annualEstimator').after(panel);
 const form = panel.querySelector('form');
 const {donations, taxableIncome, taxAvailable, payrollDonations, appliedCredit, recordsVerified} = form.elements;
 const status = panel.querySelector('[data-donation-payroll-status]');
 const output = panel.querySelector('section');

 function clear() {
  output.hidden = true;
  output.replaceChildren();
  status.textContent = '';
 }
 form.addEventListener('input', event => {
  if (event.target !== recordsVerified) recordsVerified.checked = false;
  clear();
 });
 form.addEventListener('reset', clear);
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
   const result = reconcilePayrollDonations({
    donations:donations.valueAsNumber, taxableIncome:taxableIncome.valueAsNumber, taxAvailable:taxAvailable.valueAsNumber,
    payrollDonations:payrollDonations.valueAsNumber, appliedCredit:appliedCredit.value === '' ? null : appliedCredit.valueAsNumber,
    recordsVerified:recordsVerified.checked,
   });
   output.innerHTML = renderComparison(result);
   output.hidden = false;
  } catch (error) {
   status.textContent = error.message;
  }
 });
}

function renderComparison({annual, payrollDonations, donationsOutsideDirectPayroll, appliedCredit, difference}) {
 let comparison = '<p>Enter the credit actually applied to compare it with the annual estimate.</p>';
 if (annual.boundaryReview) comparison = '<p>Exactly ₪207 needs review because official guidance differs at this boundary. MAS follows the wording in §46 and leaves the comparison open.</p>';
 else if (difference !== null) {
  const headline = difference > 0 ? 'Estimated credit beyond payroll' : difference < 0 ? 'Applied credit above annual estimate' : 'Difference in modeled credit';
  comparison = `<p><strong>${headline} · ${money(Math.abs(difference))}</strong></p>
   ${difference < 0 ? '<p>Check the payroll and annual figures together. This difference alone does not establish tax due.</p>' : ''}`;
 }
 const rows = [
  ['Donations reported through the direct payroll system', money(payrollDonations)],
  ['Donations outside that payroll amount', money(donationsOutsideDirectPayroll)],
  ['Annual donation base within the §46 ceiling', money(annual.eligibleDonations)],
  ['Modeled annual credit after the available-tax limit', money(annual.creditUsed)],
  ['Documented credit already applied', appliedCredit === null ? 'Check payroll' : money(appliedCredit)],
 ];
 return `<h4 id="donationPayrollResultTitle">From donation amount to tax credit</h4>
  <dl class="capital-breakdown">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
  ${comparison}<p>Use the actual tax withheld when comparing this year’s income tax with payments.</p>`;
}
