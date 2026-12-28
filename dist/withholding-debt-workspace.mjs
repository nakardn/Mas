import {allocateWithholdingDebt} from './debt-allocation.mjs';

const amounts=[['principal','Tax principal'],['interest','Interest'],['indexation','Indexation']];

export function renderWithholdingDebtWorkspace(formatMoney){
 const panel=document.createElement('details');
 panel.id='withholdingDebtPanel';
 panel.className='finance-sources';
 panel.innerHTML=`<summary>Allocate a payment to withholding-agent debts</summary>
  <p>Use this worksheet if you owe tax as a payer who was required to withhold it, for example as an employer. Enter each debt associated with a particular payment to someone else. Section 195א(b)(2) starts with the earliest debt, then divides the amount within each debt proportionally.</p>
  <form id="withholdingDebtForm">
   <div class="finance-two">
    <div><label for="withholdingDebtCapacity">What capacity does the payment specify?</label><select id="withholdingDebtCapacity" name="capacity" required><option value="">Check the payment record</option><option value="withholding">Withholding-agent debt</option><option value="unspecified">No capacity specified</option></select></div>
    <div><label for="withholdingDebtPayment">Amount to illustrate · ₪</label><input id="withholdingDebtPayment" name="payment" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" required></div>
   </div>
   <p class="field-help">Section 195א(a)(1) assigns an unspecified payment to withholding-agent debt. If you specified your own taxpayer debt, use the taxpayer worksheet below.</p>
   <p class="field-help">Use the verified date each debt arose. If several debts have the same date and the payment only partially covers them, check their order with the Tax Authority.</p>
   <div data-debt-rows></div>
   <button type="button" data-add-debt class="button secondary">Add a withholding debt</button>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified the payment capacity, the dates and balances, and that this payment stays within the listed debts. I checked for other charges, later accrual and special allocation rules.</span></label>
   <button type="submit" class="button primary">Illustrate the allocation →</button>
  </form>
  <div id="withholdingDebtResult" aria-live="polite"></div>
  <div class="inline-actions"><a href="legal/income-tax-ordinance-btl.pdf#page=150" target="_blank" rel="noopener">Read §195א in the Ordinance ↗</a><a href="https://www.gov.il/he/service/payment-of-taxes-deductions" target="_blank" rel="noopener">Tax Authority withholding-payment service ↗</a></div>`;

 const form=panel.querySelector('form');
 const rows=form.querySelector('[data-debt-rows]');
 const addButton=form.querySelector('[data-add-debt]');
 const out=panel.querySelector('#withholdingDebtResult');

 function clearResult(){
  form.elements.confirmed.checked=false;
  out.replaceChildren();
 }

 function updateRows(){
  const entries=[...rows.children];
  entries.forEach((row,index)=>{
   row.querySelector('legend').textContent=`Withholding debt ${index+1}`;
   row.querySelector('button').disabled=entries.length===1;
  });
  addButton.disabled=entries.length>=6;
 }

 function addRow(){
  const row=document.createElement('fieldset');
  row.className='finance-debt-row';
  row.innerHTML=`<legend></legend><div class="finance-two">
   <label>Date the debt arose<input data-field="arose" type="date" required></label>
   ${amounts.map(([key,label])=>`<label>${label} · ₪<input data-field="${key}" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" required></label>`).join('')}
   </div><button type="button" class="text-button">Remove this debt</button>`;
  row.querySelector('button').addEventListener('click',()=>{
   row.remove();
   updateRows();
   clearResult();
  });
  rows.append(row);
  updateRows();
  return row;
 }

 addRow();
 addButton.addEventListener('click',()=>{
  addRow().querySelector('input').focus();
  clearResult();
 });
 form.addEventListener('input',event=>{
  if(event.target===form.elements.confirmed)out.replaceChildren();
  else clearResult();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const debts=[...rows.children].map(row=>Object.fromEntries([...row.querySelectorAll('[data-field]')].map(input=>[
   input.dataset.field,input.type==='date'?input.value:input.valueAsNumber,
  ])));
  try{
   const result=allocateWithholdingDebt({debts,payment:form.elements.payment.valueAsNumber,capacity:form.elements.capacity.value,confirmed:form.elements.confirmed.checked});
   out.innerHTML=`<div class="finance-output"><h5>${formatMoney(result.payment)} applied in the illustration</h5>
    <p>Listed balance after allocation ${formatMoney(result.remaining)}.</p>
    <div class="finance-cohorts">${result.allocations.map(debt=>`<article class="finance-cohort"><h5>Debt ${debt.number} · ${debt.arose}</h5><dl>
     ${[['Opening balance',debt.opening],['Applied',debt.applied],...amounts.map(([key,label])=>[label, debt.allocation[key]]),['Remaining',debt.remaining]].map(([label,value])=>`<div><dt>${label}</dt><dd>${formatMoney(value)}</dd></div>`).join('')}
     </dl></article>`).join('')}</div>
   </div>`;
  }catch(error){
   if(!(error instanceof RangeError))throw error;
   out.textContent=error.message;
  }
 });
 return panel;
}
