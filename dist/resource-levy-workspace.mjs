import {resourceLevyLedger} from './resource-levy.mjs';

const shekel = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});

export function bindResourceLevy() {
 const panel=document.createElement('details');
 panel.className='explainer dp-workspace';
 panel.id='resourceLevyWorkspace';
 panel.innerHTML=`<summary><strong id="resourceLevyTitle" tabindex="-1">Natural-resource levy payments and refunds · היטלי רווחי נפט ורווחי יתר</strong><span>＋</span></summary>
  <div class="method">
   <h3>Track what was paid and what came back</h3>
   <p>Section 17(15) allows the liable taxpayer to deduct a qualifying petroleum or excess-profit levy that was paid. Under §3(ג1), an overpayment returned to the liable taxpayer is business income when received. Follow these movements by tax year for one taxpayer and one project or resource right.</p>
   <form id="resourceLevyForm">
    <div id="resourceLevyMovements"></div>
    <button type="button" class="secondary" id="resourceLevyAdd">Add payment or refund</button>
    <p class="field-help">Use verified qualifying amounts and actual payment or receipt dates. Keep unpaid assessments, unmatched bank amounts, and any portions requiring separate treatment out of this ledger.</p>
    <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified the liable taxpayer, claim or refund documents, and that no entry is duplicated or already accounted for in the amounts being reconciled.</label>
    <button type="submit" class="primary">Total by tax year</button>
   </form>
   <div class="dp-result" id="resourceLevyResult" role="status" aria-live="polite" hidden></div>
   <details class="dp-sources"><summary>Law and return context</summary>
    <p>Form 5520 documents the two amounts in separate columns for each petroleum project. Check which return applies to the taxpayer. This calculation uses the levy amounts you supply and leaves the calculation of the levy itself to the governing law and assessment.</p>
    <div class="inline-actions">
     <a href="./legal/evidence/followup-procedure-petroleum-levy-2011.pdf#page=19" target="_blank" rel="noopener">Original 2011 enactment ↗</a>
     <a href="./legal/evidence/gazette-2511.pdf#page=17" target="_blank" rel="noopener">2015 Gazette, Amendment 208 ↗</a>
     <a href="./legal/evidence/followup-procedure-petroleum-form5520-2023.pdf#page=1" target="_blank" rel="noopener">Tax Authority 2023 Form 5520 ↗</a>
     <a href="https://www.gov.il/he/service/itc5520_2025" target="_blank" rel="noopener">Tax Authority 2025 filing service ↗</a>
    </div>
   </details>
  </div>`;
 document.getElementById('seafarerWorkspace').after(panel);
 const form=panel.querySelector('form');
 const rows=panel.querySelector('#resourceLevyMovements');
 const result=panel.querySelector('#resourceLevyResult');
 const add=panel.querySelector('#resourceLevyAdd');
 const clear=()=>{
  result.hidden=true;
  result.textContent='';
  form.elements.namedItem('confirmed').checked=false;
 };
 const addRow=()=>{
  const row=document.createElement('fieldset');
  row.innerHTML=`<legend>Levy movement</legend><div class="rpt-grid">
   <label>Type<select data-levy-kind><option value="payment">Levy payment</option><option value="refund">Refund received</option></select></label>
   <label>Actual payment or receipt date<input type="date" data-levy-date min="2023-01-01" max="2026-12-31" required></label>
   <label>Qualifying amount · ₪<input type="number" data-levy-amount min=".01" max="1000000000000" step=".01" required></label>
   <div class="inline-actions"><button type="button" class="secondary" data-remove-levy aria-label="Remove this movement">Remove</button></div>
  </div>`;
  rows.append(row);
  add.disabled=rows.children.length>=50;
  return row;
 };
 addRow();
 add.addEventListener('click',()=>{
  clear();
  addRow().querySelector('select').focus();
 });
 rows.addEventListener('click',event=>{
  const button=event.target.closest('[data-remove-levy]');
  if(!button)return;
  button.closest('fieldset').remove();
  if(!rows.children.length)addRow();
  add.disabled=false;
  clear();
  add.focus();
 });
 form.addEventListener('input',event=>{
  if(event.target!==form.elements.namedItem('confirmed'))clear();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  result.hidden=false;
  try{
   const totals=resourceLevyLedger({
    confirmed:form.elements.namedItem('confirmed').checked,
    movements:Array.from(rows.children,row=>({
     kind:row.querySelector('[data-levy-kind]').value,date:row.querySelector('[data-levy-date]').value,
     amount:row.querySelector('[data-levy-amount]').valueAsNumber,
    })),
   });
   const f=value=>shekel.format(value);
   result.innerHTML=`<h4>Income-tax treatment by year</h4><ul>${totals.map(row=>`<li>
    <strong>${row.year}</strong> · Deduction ${f(row.deduction)} · Business income ${f(row.businessIncome)} · Net change to income ${f(row.netTaxableChange)}
   </li>`).join('')}</ul>`;
  }catch(error){result.textContent=error.message;}
 });
}
