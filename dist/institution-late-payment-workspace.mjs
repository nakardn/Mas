import {institutionPenaltyLatePayment} from './assessment-payment.mjs';

export function renderInstitutionLatePayment(formatMoney){
 const panel=document.createElement('details');
 panel.id='institutionLatePaymentPanel';
 panel.className='finance-sources';
 panel.innerHTML=`<summary>Check a late payment under §195יח</summary>
  <p>Section 195יח adds indexation and interest for the period of delay until payment. Enter the actual due date after checking any extension or stay. Use one unchanged penalty principal for the period.</p>
  <form id="institutionLatePaymentForm">
   <div class="finance-two">
    <label>Verified due date<input type="date" name="dueDate" required></label>
    <label>Date you want to check<select name="recordType" required><option value="">Choose the record</option><option value="paid">Actual credited payment date</option><option value="snapshot">Unpaid as of a statement date</option></select></label>
    <label>Payment or statement date<input type="date" name="throughDate" required></label>
    <label>Verified penalty principal · ₪<input type="number" name="principal" min="0.01" max="999999999.99" step="0.01" inputmode="decimal" required></label>
   </div>
   <fieldset class="finance-debt-row"><legend>Optional price index comparison</legend>
    <p class="field-help">Use the verified consumer price index values for the start and end of the delay, on the same index base. The amount is an illustration using elapsed days divided by 365.</p>
    <div class="finance-two">
     <label>Verified starting index<input type="number" name="startIndex" min="0.000001" step="any" inputmode="decimal"></label>
     <label>Verified ending index<input type="number" name="endIndex" min="0.000001" step="any" inputmode="decimal"></label>
    </div>
    <label class="check"><input type="checkbox" name="indicesConfirmed"><span>I verified that these index values apply to this penalty and period.</span></label>
   </fieldset>
   <label class="check"><input type="checkbox" name="confirmed" required><span>I verified the due date, balance and payment or statement date. The principal stayed the same until that date.</span></label>
   <button type="submit" class="button primary">Review the delay →</button>
  </form>
  <div id="institutionLatePaymentResult" aria-live="polite"></div>
  <div class="inline-actions"><a href="legal/evidence/amendment-227.pdf#page=11" target="_blank" rel="noopener">Read the enacted late-payment rule ↗</a><a href="legal/evidence/followup-procedure-rate-5547.pdf#page=2" target="_blank" rel="noopener">Read the order setting 4% annual interest ↗</a></div>`;

 const form=panel.querySelector('form'),fields=form.elements;
 const out=panel.querySelector('#institutionLatePaymentResult');
 form.addEventListener('input',event=>{
  if(event.target!==fields.confirmed&&event.target!==fields.indicesConfirmed)fields.confirmed.checked=false;
  if([fields.dueDate,fields.throughDate,fields.recordType,fields.startIndex,fields.endIndex].includes(event.target))fields.indicesConfirmed.checked=false;
  out.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const result=institutionPenaltyLatePayment({...Object.fromEntries(new FormData(form)),confirmed:fields.confirmed.checked,indicesConfirmed:fields.indicesConfirmed.checked});
  if(!Object.hasOwn(result,'days')){
   out.textContent=result.status==='check-principal'?'Check the verified principal.':'Check the dates and confirm the penalty records.';
   return;
  }
  const end=result.recordType==='paid'?'Credited payment':'Statement date for unpaid charge';
  const detail={
   'no-delay':'The entered date is on or before the due date.',
   period:'Verify the applicable index values to illustrate the amount.',
   'check-indices':'Check that both verified index values are valid and on the same base.',
   'review-deflation':'The ending index is lower. Ask the office how it applied the index change.',
  }[result.status];
  const comparison=result.amounts?`<dl class="finance-ledger"><div><dt>Indexation</dt><dd>${formatMoney(result.amounts.indexation)}</dd></div><div><dt>Interest at 4% annually, prorated</dt><dd>${formatMoney(result.amounts.interest)}</dd></div><div><dt>Illustrated total</dt><dd>${formatMoney(result.amounts.total)}</dd></div></dl>`:`<p>${detail}</p>`;
  out.innerHTML=`<div class="finance-output"><h5>${result.days} day${result.days===1?'':'s'} after the verified due date</h5><p>Due ${result.dueDate} · ${end} ${result.throughDate} · Principal ${formatMoney(result.principal)}.</p>${comparison}</div>`;
 });
 return panel;
}
