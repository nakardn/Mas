import {institutionOverlapReference} from './assessment-payment.mjs';

const evidenceOptions='<option value="unknown">Still to verify</option><option value="yes">Yes</option><option value="no">No</option>';

export function renderInstitutionOverlap(formatMoney){
 const panel=document.createElement('details');
 panel.id='institutionOverlapPanel';
 panel.className='finance-sources';
 panel.innerHTML=`<summary>Check overlapping penalties or a criminal case</summary>
  <p>Start with the conduct alleged in each notice or indictment. Compare the institution, act, reporting period and cited provision.</p>
  <form id="institutionOverlapForm">
   <div class="finance-two">
    <label>Which documents are you comparing?<select name="route" required><option value="">Choose the records</option><option value="penalties">Two financial penalty records</option><option value="criminal">Institutional penalty and criminal proceedings</option></select></label>
    <label>Do the records concern the same act or breach?<select name="sameAct">${evidenceOptions}</select></label>
   </div>
   <fieldset class="finance-debt-row" id="institutionOverlapPenalties" hidden disabled><legend>Two penalty records</legend>
    <label>Does the act breach both a provision listed in §195י and a provision under another law?<select name="otherLaw">${evidenceOptions}</select></label>
   </fieldset>
   <fieldset class="finance-debt-row" id="institutionOverlapCriminal" hidden disabled><legend>Criminal case records</legend>
    <p class="field-help">Use this route for conduct covered by §195י that is also a criminal offence. Payment of the financial penalty leaves criminal responsibility in place under §195כג(a).</p>
    <div class="finance-two">
     <label>What stage is shown by the records?<select name="criminalStage"><option value="">Check the case documents</option><option value="intention">An intention notice was sent and there is no filed indictment</option><option value="filed-after-notice">An indictment was filed after the intention notice was sent</option><option value="filed-other">An indictment was filed and the notice sequence differs or is unclear</option></select></label>
     <label hidden>Does the record establish new facts justifying the indictment under §195כג(b)?<select name="newFacts" disabled>${evidenceOptions}</select></label>
     <label hidden>Was the penalty paid before the indictment was filed?<select name="paidBeforeIndictment" disabled>${evidenceOptions}</select></label>
    </div>
   </fieldset>
   <fieldset class="finance-debt-row" id="institutionOverlapRefund" hidden disabled><legend>Paid penalty and refund records</legend>
    <div class="finance-two">
     <label>Penalty paid · ₪<input type="number" name="principal" min="0.01" max="999999999.99" step="0.01" inputmode="decimal" required></label>
     <label>Payment date<input type="date" name="paymentDate" required></label>
     <label>Indictment filing date<input type="date" name="indictmentDate" required></label>
     <label>Refund date, if posted<input type="date" name="refundDate"></label>
    </div>
   </fieldset>
   <label class="check"><input type="checkbox" name="confirmed" required><span>I checked the documents and verified the facts I selected above.</span></label>
   <button type="submit" class="button primary">Review the overlap →</button>
  </form>
  <div id="institutionOverlapResult" aria-live="polite"></div>
  <div class="inline-actions"><a href="legal/evidence/amendment-227.pdf#page=11" target="_blank" rel="noopener">Read §195כ on the single-act penalty limit ↗</a><a href="legal/evidence/amendment-227.pdf#page=12" target="_blank" rel="noopener">Read §195כג on criminal proceedings ↗</a></div>`;

 const form=panel.querySelector('form'),fields=form.elements;
 const penalties=panel.querySelector('#institutionOverlapPenalties');
 const criminal=panel.querySelector('#institutionOverlapCriminal');
 const refund=panel.querySelector('#institutionOverlapRefund');
 const out=panel.querySelector('#institutionOverlapResult');
 form.addEventListener('input',event=>{
  penalties.hidden=penalties.disabled=fields.route.value!=='penalties';
  criminal.hidden=criminal.disabled=fields.route.value!=='criminal';
  const afterNotice=!criminal.disabled&&fields.criminalStage.value==='filed-after-notice';
  for(const field of [fields.newFacts,fields.paidBeforeIndictment])field.closest('label').hidden=field.disabled=!afterNotice;
  refund.hidden=refund.disabled=!afterNotice||fields.sameAct.value!=='yes'||fields.newFacts.value!=='yes'||fields.paidBeforeIndictment.value!=='yes';
  if(event.target!==fields.confirmed)fields.confirmed.checked=false;
  out.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const result=institutionOverlapReference({...Object.fromEntries(new FormData(form)),confirmed:fields.confirmed.checked});
  const guidance={
   'different-act':'The selected records describe different acts. Review the basis and outcome of each case.',
   'check-act':'Compare the dates, conduct and cited provisions in both records to verify that they concern the same act.',
   'single-penalty':'Section 195כ allows only one financial penalty for this same act under the two legal bases. Check both written decisions to see how the authorities reconciled the cases.',
   'check-penalty-laws':'Verify the exact provisions. Section 195כ covers the combination of a provision listed in §195י and a provision under another law.',
   'intention-notice':'After the intention notice is sent, §195כג(b) requires new facts that justify an indictment for the same offence. Check the case for a filed indictment and any decision on those grounds.',
   'check-stage':'Check the actual intention notice and whether an indictment has been filed.',
  };
  if(result.status!=='filed'){
   out.textContent=guidance[result.status]??'Check and confirm the documents.';
   return;
  }
  const other=result.problem?'Check the amount paid and the payment, indictment and refund record.':'For the refund branch, verify the subsection (b) circumstances and whether this penalty was paid before indictment.';
  const credit=result.refund;
  const copy=credit?`<h5>${formatMoney(credit.principal)} paid principal</h5><p>Interest and indexation period · ${credit.from} to ${credit.to??'the actual refund date'}${credit.to?` (${credit.days} elapsed days)`:''}.</p>`:`<p>${other}</p>`;
  out.innerHTML=`<div class="finance-output"><p>With a filed indictment for the same breach, §195כג(c) directs the Director to stop proceedings for that breach under this penalty subdivision.</p>${copy}</div>`;
 });
 return panel;
}
