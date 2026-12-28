import {FATCA_REDUCTION_GROUNDS,fatcaPenaltyReduction} from './collection-routes.mjs';

export function renderFatcaReduction(formatMoney){
 const panel=document.createElement('details');
 panel.id='fatcaReductionPanel';
 panel.className='finance-sources';
 panel.innerHTML=`<summary>Estimate a FATCA penalty reduction</summary>
  <p>Choose the documented grounds for a reduction under the 2018 FATCA regulations. The result shows the reduction if the Director accepts the selected grounds.</p>
  <form id="fatcaReductionForm">
   <div class="finance-two">
    <label>FATCA violation<select name="branch" required><option value="">Check the notice</option><option value="ordinary">Ordinary covered FATCA breach</option><option value="nil-report">Rule 6(f) declaration when there were no reportable accounts</option></select></label>
    <label>Verified base penalty · ₪<input name="base" type="number" min="0.01" max="999999999.99" step="0.01" inputmode="decimal" required></label>
   </div>
   <label>Prior breach history under regulation 1(a)<select name="history"><option value="none">No history ground selected</option><option value="five-clean">30% · No breach of any provision in Sign G for five years</option><option value="three-same-clean">10% · No breach of the same provision for three years</option></select></label>
   <p class="field-help">Select the applicable history rate for this illustration. Check any overlap with the Director.</p>
   <fieldset class="finance-debt-row"><legend>Additional documented grounds</legend>
    ${Object.entries(FATCA_REDUCTION_GROUNDS).map(([key,text])=>`<label class="check"><input type="checkbox" name="grounds" value="${key}"><span><strong>50%</strong> · ${text}</span></label>`).join('')}
   </fieldset>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified this is a FATCA penalty covered by these regulations, the base amount, the breach classification and the selected facts. This illustration uses a case with no repeat-breach addition.</span></label>
   <button type="submit" class="button primary">Illustrate the reduction →</button>
  </form>
  <div id="fatcaReductionResult" aria-live="polite"></div>
  <div class="inline-actions"><a href="legal/evidence/fatca-reduction-2018.pdf#page=1" target="_blank" rel="noopener">Read the reduction regulations ↗</a><a href="legal/evidence/fatca-regulations-2016.pdf#page=8" target="_blank" rel="noopener">Read the FATCA nil-report duty in rule 6(f) ↗</a></div>`;

 const form=panel.querySelector('form'),out=panel.querySelector('#fatcaReductionResult');
 form.addEventListener('input',event=>{
  if(event.target!==form.elements.confirmed)form.elements.confirmed.checked=false;
  out.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=fatcaPenaltyReduction({...Object.fromEntries(data),grounds:data.getAll('grounds'),confirmed:form.elements.confirmed.checked});
  if(result.status!=='reference'){
   out.textContent=result.status==='check-nil-base'?'Check the verified base amount with the office before using the nil-report exception.':'Check the base amount and the selected FATCA grounds.';
   return;
  }
  const rule=result.limit==='nil-floor'?'Regulation 3 allows more than 85% for a covered nil-report breach. At least ₪500 must remain.':'Regulation 2 caps the combined reduction at 85% of the base penalty.';
  const percentage=new Intl.NumberFormat('en-IL',{style:'percent',maximumFractionDigits:2}).format(result.appliedRate/100);
  out.innerHTML=`<div class="finance-output"><h5>${formatMoney(result.remaining)} illustrated remaining penalty</h5>
   <p>Selected grounds total ${result.selectedRate}% before limits. ${rule}</p>
   <div class="finance-stack" role="img" aria-label="Reduction ${formatMoney(result.reduction)}, remaining ${formatMoney(result.remaining)}"><i style="width:${result.appliedRate}%"></i></div>
   <p>Base ${formatMoney(result.base)} · Illustrated reduction ${formatMoney(result.reduction)} (${percentage}).</p>
   <p class="field-help">The reduction is rounded down to the nearest agora to stay within the cap. Use the Director’s written decision for the actual amount.</p></div>`;
 });
 return panel;
}
