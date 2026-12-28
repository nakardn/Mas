import {institutionPenaltyAppealReference} from './assessment-payment.mjs';
import {institutionPenaltyRateSource} from './collection-routes.mjs';

export function renderInstitutionPenaltyAppeal(formatMoney){
 const panel=document.createElement('details');
 panel.id='institutionAppealPanel';
 panel.className='finance-sources';
 panel.innerHTML=`<summary>Appeal a final financial-institution penalty decision</summary>
  <p>Section 195כא provides 30 days from delivery of the Director’s final decision to appeal to the Magistrates’ Court where the president of the Magistrates’ Court sits. Check the applicable last-day rules and the court details in the decision.</p>
  <form id="institutionAppealForm">
   <div class="finance-two">
    <label>Verified delivery of the final decision<input type="date" name="delivered" required></label>
    <label>Verified appeal filing date, if filed<input type="date" name="filed"></label>
    <label>Payment stay during the appeal<select name="stay"><option value="none">No verified stay</option><option value="director">Director consented to a stay</option><option value="court">Court ordered a stay</option></select></label>
    <label>Date of the court decision on the appeal, if given<input type="date" name="decision"></label>
   </div>
   <label class="check"><input name="refundOrdered" type="checkbox"><span>The court accepted the appeal and ordered a full or partial refund of the penalty.</span></label>
   <fieldset class="finance-debt-row" id="institutionAppealRefundFields" hidden disabled><legend>Payment or deposit and refund records</legend>
    <div class="finance-two">
     <label>Verified amount paid or deposited · ₪<input type="number" name="paidAmount" min="0.01" max="999999999.99" step="0.01" inputmode="decimal" required></label>
     <label>Principal the court ordered returned · ₪<input type="number" name="orderedAmount" min="0.01" max="999999999.99" step="0.01" inputmode="decimal" required></label>
     <label>Date of payment or deposit<input type="date" name="fundingDate" required></label>
     <label>Refund date, if posted<input type="date" name="refunded"></label>
    </div>
   </fieldset>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified the final decision and any filing, stay or refund records entered here for the same penalty.</span></label>
   <button type="submit" class="button primary">Review the appeal records →</button>
  </form>
  <div id="institutionAppealResult" aria-live="polite"></div>
  <p class="field-help">Section 195כב requires the Tax Authority to publish the filing and outcome of an appeal in the same way it published the penalty, subject to its disclosure limits.</p>
  <div class="inline-actions"><a href="legal/evidence/amendment-227.pdf#page=11" target="_blank" rel="noopener">Read the enacted appeal provision ↗</a><a href="legal/income-tax-ordinance-btl.pdf#page=152" target="_blank" rel="noopener">Read §195כא in the Ordinance ↗</a></div>`;

 const form=panel.querySelector('form'), fields=form.elements;
 const refundFields=panel.querySelector('#institutionAppealRefundFields');
 const out=panel.querySelector('#institutionAppealResult');
 form.addEventListener('input',event=>{
  refundFields.hidden=!fields.refundOrdered.checked;
  refundFields.disabled=!fields.refundOrdered.checked;
  if(event.target!==fields.confirmed)fields.confirmed.checked=false;
  out.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const result=institutionPenaltyAppealReference({...Object.fromEntries(new FormData(form)),confirmed:fields.confirmed.checked,refundOrdered:fields.refundOrdered.checked});
  if(result.status!=='reference'){
   const messages={
    'check-filing-dates':'Check the dates of delivery and appeal filing.',
    'check-appeal':'Enter the verified filing date before reviewing a stay, decision or refund.',
    'check-decision':'Check when the court decided the appeal.',
    'check-refund-amounts':'Check the payment or deposit and the principal ordered returned by the court.',
    'check-refund-dates':'Check the court decision, payment or deposit and actual refund dates.',
   };
   out.textContent=messages[result.status]??'Verify the decision and appeal records.';
   return;
  }
  const comparisons={before:'before day 30',on:'on day 30',after:'after day 30'};
  const stay=result.stay==='none'?'A filing alone leaves the payment period in place.':'Use the terms of the verified stay. Under §195טז, a stayed appeal uses the date of the appeal decision to select the published amount.';
  const recalculation=result.revisedAmountDate?`<p>Appeal decision date for the indexed amount · ${result.revisedAmountDate}</p>`:result.stay!=='none'?'<p>The revised amount date awaits the appeal decision.</p>':'';
  const transfer=institutionPenaltyRateSource(result.revisedAmountDate)?`<button type="button" class="button secondary" data-institution-amount-date="${result.revisedAmountDate}">Use this date in the amount check ↑</button>`:'';
  const refund=result.refund;
  out.innerHTML=`<div class="finance-output"><h5>Appeal day 30 · ${result.day30}</h5><p>${result.comparison?`The filing was recorded ${comparisons[result.comparison]}. `:''}Check the case-specific deadline.</p><p>${stay}</p>${recalculation}${transfer}${refund?`<h5>Court-ordered principal · ${formatMoney(refund.principal)}</h5><p>Interest and indexation period · ${refund.from} to ${refund.to??'the actual refund date'}${refund.to?` (${refund.days} elapsed days)`:''}.</p>`:''}</div>`;
 });
 return panel;
}
