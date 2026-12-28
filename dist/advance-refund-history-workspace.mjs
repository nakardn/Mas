import {
 HISTORICAL_REFUND_FILING_LIMIT, HISTORICAL_REFUND_PUBLICATION, historicalAdvanceRefundDates,
} from './advance-basis.mjs';

const displayDate = new Intl.DateTimeFormat('en-IL', {dateStyle:'long', timeZone:'UTC'});
const referenceMessages = {
 'invalid-filing':'Enter the full date from the original filing receipt.',
 'before-publication':'The entered date precedes publication on 29 July 2020. Check which procedure the receipt refers to.',
 'after-cutoff':'The entered date falls after the published 29 September 2020 application cutoff.',
 'invalid-decision':'Verify the decision date. It must be on or after filing.',
};

export function bindAdvanceRefundHistory() {
 const panel = document.createElement('details');
 panel.id = 'advanceRefundHistory';
 panel.className = 'explainer';
 panel.innerHTML = `
 <summary><div><span class="eyebrow">§180(א1) · החזר מקדמות 2020</span><strong>Review a 2020 advance-tax refund</strong></div><span aria-hidden="true">＋</span></summary>
 <div class="finance-body">
  <h3 id="advanceRefundHistoryTitle" tabindex="-1">Which dates applied to the original application?</h3>
  <p>The temporary rule covered advances paid for January and February 2020. Taxpayers had one application, and the assessing office had 60 days from filing to decide. Use this worksheet to review an old receipt or decision.</p>
  <div class="grant-timeline" role="list" aria-label="Historical dates">
   <div role="listitem"><strong><time datetime="${HISTORICAL_REFUND_PUBLICATION}">29 July 2020</time></strong><span>Amendment 254 published</span></div>
   <div role="listitem"><strong><time datetime="${HISTORICAL_REFUND_FILING_LIMIT}">29 September 2020</time></strong><span>Last day to apply in the Gazette</span></div>
   <div role="listitem"><strong>31 December 2020</strong><span>End of the temporary rule in the Gazette</span></div>
  </div>
  <form>
   <fieldset class="tm-row"><legend>Dates from your 2020 records</legend>
    <div class="finance-two">
     <label>Date the application was filed<input name="filedOn" type="date" value="${HISTORICAL_REFUND_FILING_LIMIT}" required></label>
     <label>Date on the assessing office decision (optional)<input name="decisionOn" type="date"></label>
    </div>
   </fieldset>
   <div class="inline-actions"><button class="primary" type="submit">Compare the dates →</button><button class="subtle" type="reset">Reset example</button></div>
  </form>
  <p class="notice" role="status" hidden></p>
  <details class="finance-sources"><summary>Which payments and records counted?</summary>
   <ul>
    <li>Keep the receipts for advances paid for January and February. The rule excluded amounts credited under §177, such as qualifying withholding applied against advances.</li>
    <li>The assessing officer needed evidence that expected 2020 tax was below the required advances, that earlier advance reports were filed, and that required books were kept. A §7 special assessment period covering both months had to be open when the taxpayer applied.</li>
    <li>For a refund under the rule, the law adds interest and indexation under §159א, beginning with the most recent advance payment and using each applicable payment date through the refund date.</li>
   </ul>
   <p>The consolidation footnote lists 31 December 2021. The enacted text states 31 December 2020, and the basis for the later footnote date remains unverified. The separate draft about November and December advances was omitted from the published December Act.</p>
   <div class="inline-actions">
    <a href="#ordinance/סעיף_180">Read Ordinance §180 →</a>
    <a href="./legal/evidence/followup-historical-gazette-2835.pdf#page=26" target="_blank" rel="noopener">Gazette 2835 · §29 ↗</a>
    <a href="https://t.me/s/taxes_il?before=56#47" target="_blank" rel="noopener">Tax Authority launch notice ↗</a>
    <a href="#year-end/advance-basis/revision">Check a current advance reduction request →</a>
   </div>
  </details>
 </div>`;
 document.getElementById('advanceDiscountHistory').after(panel);
 const form = panel.querySelector('form');
 const output = panel.querySelector('[role=status]');
 function clear() {
  output.hidden = true;
  output.textContent = '';
 }
 form.addEventListener('input', clear);
 form.addEventListener('reset', clear);
 form.addEventListener('submit', event => {
  event.preventDefault();
  const {filedOn, decisionOn} = form.elements;
  const result = historicalAdvanceRefundDates({filedOn:filedOn.value, decisionOn:decisionOn.value});
  output.textContent = referenceMessages[result.status] ?? describeReference(result);
  output.hidden = false;
 });
}

function describeReference({decisionReference, comparison}) {
 const day = displayDate.format(new Date(decisionReference + 'T00:00:00Z'));
 const observed = comparison ? ` The entered decision date is ${comparison} the displayed date.` : '';
 return `The 60-calendar-day reference is ${day}.${observed} Check any rule affecting the last day of the period and the actual filing and decision records.`;
}
