import {forwardSpreadApproval, FORWARD_SPREAD_FIRST_APPROVAL, FORWARD_SPREAD_LAST_APPROVAL} from './income-timing.mjs';

const dateFormat = new Intl.DateTimeFormat('en-IL', {dateStyle: 'long', timeZone: 'UTC'});
const displayDate = date => dateFormat.format(new Date(date + 'T00:00:00Z'));
const comparisons = {before: 'before', on: 'on', after: 'after'};

export function bindSpreadingApprovalWorkspace() {
 const panel = document.createElement('details');
 panel.id = 'spreadingApprovalWorkspace';
 panel.className = 'explainer';
 panel.innerHTML = `
  <summary><div><span class="eyebrow">§8(ג)(3) · אישור פריסה קדימה</span><strong>Track an approved forward tax spread</strong></div><span aria-hidden="true">＋</span></summary>
  <div class="finance-body">
   <h3 id="spreadingApprovalTitle" tabindex="-1">When do I pay and which years do I file?</h3>
   <p>A forward spread allocates taxable income across several annual returns. If the assessing office sets an advance, you pay it under the approval terms. The final tax is worked out in each year’s assessment.</p>
   <form>
    <fieldset class="tm-row"><legend>Dates and years from the written approval</legend>
     <div class="finance-two">
      <label>Date the approval was granted<input name="approvalDate" type="date" min="${FORWARD_SPREAD_FIRST_APPROVAL}" max="${FORWARD_SPREAD_LAST_APPROVAL}" value="2026-11-18" required></label>
      <label>Year you received the income<input name="receiptYear" type="number" min="1900" max="2026" value="2026" required></label>
      <label>First approved allocation year<input name="firstYear" type="number" min="1900" max="2027" value="2027" required></label>
      <label>Number of consecutive allocation years<input name="allocationYears" type="number" min="1" max="6" value="3" required></label>
     </div>
     <label>Advance under this approval<select name="advanceStatus"><option value="assigned">Advance required</option><option value="none">Approval confirms no advance</option><option value="unknown">Still checking the advance terms</option></select></label>
     <fieldset data-advance><legend>Optional payment records</legend>
      <div class="finance-two">
       <label>Different deadline confirmed as applicable<input name="writtenDeadline" type="date"></label>
       <label>Verified date the advance was paid in full<input name="fullPaymentDate" type="date"></label>
      </div>
      <p class="field-help">Use the date the office confirmed, including any applicable extension. Enter a full payment only if the record shows that it satisfied this specific advance, including any payment through your payer.</p>
     </fieldset>
     <label class="check"><input name="scopeVerified" type="checkbox" required><span>I checked the written approval and the approved allocation years.</span></label>
    </fieldset>
    <div class="inline-actions"><button type="submit" class="primary">Show my payment and filing plan →</button><button type="reset" class="subtle">Reset example</button></div>
    <p data-spreading-status role="status"></p>
   </form>
   <section class="finance-output arrears-output" aria-labelledby="spreadingApprovalResult" aria-live="polite" hidden></section>
   <details class="finance-sources"><summary>Documents, advance requests and legal sources</summary>
    <p>For the allocation-year returns keep the original approval, each payer’s annual payment and withholding certificate, and any proof that the advance was paid. If your start was deferred, keep your receipt-year return too.</p>
    <p>Form 116ג allows you to request no advance based on projected tax after credits, including a route for approved §9(5) disability covering every allocation year. The assessing office decides the request. The annual returns still apply when no advance is due.</p>
    <p>For ordinary retirement grants the circular says a required advance that is unpaid under the terms and by the stated time cancels the approval. Get the office’s confirmation for any disputed payment, extension or cancellation.</p>
    <div class="inline-actions">
     <a href="#ordinance/סעיף_8">Ordinance §8(ג)(3) →</a>
     <a href="./legal/evidence/severance-form116c.pdf#page=1" target="_blank" rel="noopener">Form 116ג · Part D ↗</a>
     <a href="./legal/evidence/severance-circular2-2022.pdf#page=4" target="_blank" rel="noopener">Circular 2/2022 · advance deadline ↗</a>
     <a href="./legal/evidence/severance-circular2-2022.pdf#page=5" target="_blank" rel="noopener">Circular 2/2022 · annual returns and no-advance requests ↗</a>
     <a href="./legal/evidence/severance-circular2-2022.pdf#page=6" target="_blank" rel="noopener">Circular 2/2022 · retirement records ↗</a>
     <a href="./legal/evidence/followup-procedure-forward-spread-filing-regulations.pdf#page=2" target="_blank" rel="noopener">Filing exemption regulations · rule 3(a)(3) ↗</a>
     <a href="#year-end/procedure/prepare">Check the separate annual return deadlines →</a>
    </div>
   </details>
  </div>`;
 document.getElementById('spreadAtDeathWorkspace').after(panel);
 const form = panel.querySelector('form');
 const fields = form.elements;
 const paymentFields = form.querySelector('[data-advance]');
 const status = form.querySelector('[data-spreading-status]');
 const output = panel.querySelector('section');

 function refresh() {
  paymentFields.hidden = paymentFields.disabled = fields.advanceStatus.value !== 'assigned';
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
  refresh();
  try {
   const result = forwardSpreadApproval({
    approvalDate: fields.approvalDate.value,
    receiptYear: fields.receiptYear.valueAsNumber,
    firstAllocationYear: fields.firstYear.valueAsNumber,
    allocationYears: fields.allocationYears.valueAsNumber,
    advanceStatus: fields.advanceStatus.value,
    writtenDeadline: fields.writtenDeadline.value,
    fullPaymentDate: fields.fullPaymentDate.value,
    scopeVerified: fields.scopeVerified.checked,
   });
   const deadline = result.deadline;
   let paymentSummary = result.advanceStatus === 'none'
    ? '<p>The approval confirms no advance. Prepare the annual returns listed below.</p>'
    : '<p>Check the written terms for an advance. Prepare the annual returns listed below.</p>';
   if (deadline) {
    paymentSummary = `
     <p><strong>${deadline.usesWrittenDate ? 'Confirmed applicable deadline' : 'Ordinary calendar deadline'} · <time datetime="${deadline.operativeDate}">${displayDate(deadline.operativeDate)}</time></strong></p>
     <p>The ordinary deadline is the later of <strong>${displayDate(deadline.yearEnd)}</strong> (end of the approval year) and <strong>${displayDate(deadline.day90)}</strong> (90 calendar days after approval).${deadline.usesWrittenDate ? ' The payment comparison uses the confirmed date you entered.' : ' Verify any applicable holiday, special arrangement or extension before relying on this date.'}</p>
     ${deadline.payment ? `<p>The full payment was recorded on <strong>${displayDate(deadline.payment)}</strong>, ${comparisons[deadline.comparison]} the displayed date.${deadline.comparison === 'after' ? ' Check the approval status with the assessing office.' : ''}</p>` : ''}`;
   }
   const returnYears = result.filingYears.map(({year, reason}) =>
    `<div role="listitem"><strong>${year}</strong><span>${reason === 'deferred-start' ? 'Receipt year · the spread starts the following year' : 'Approved allocation year'}</span></div>`
   ).join('');
   output.innerHTML = `<h4 id="spreadingApprovalResult">Payment and filing plan</h4>${paymentSummary}
    <h5 id="spreadingReturnYears">Annual returns under §131</h5>
    <div class="grant-timeline" role="list" aria-labelledby="spreadingReturnYears">${returnYears}</div>
    <p>Report the amount assigned in the approval for each allocation year. <a href="#year-end/procedure/prepare">Check the separate annual-return deadlines</a>.</p>`;
   output.hidden = false;
  } catch (error) {
   status.textContent = error.message;
  }
 });
 refresh();
}
