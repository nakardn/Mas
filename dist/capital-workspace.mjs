import {downloadBlob} from './localized-download.mjs';
import {departureGain,ordinaryDisposal} from './capital-components.mjs';
import {CAPITAL_ROUTES,REPO_RECORD_CHECKS,REPO_PROCEEDING_START,repoSaleReference,repoProceedingReference,deferredExitGain,DIGITAL_PAYMENT_SALE_MAX,DIGITAL_PAYMENT_SALE_MIN,digitalPaymentSaleDates,exitHoldingPeriods,fundStatusChangeDates,rdSubscriptionWindow} from './capital-routes.mjs';
import {csv} from './exports.mjs';
import {inventoryEntryReference,inventoryHoldingReference,inventoryHoldingStatus,inventorySaleLedger} from './inventory-valuation.mjs';
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n),num=id=>$(id).value===''?NaN:Number($(id).value);
const GUIDE='https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf',FORM='https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_1399y-2025.pdf';
let current=null;
function inventorySaleLedgerPanel(){
 return `<details id="inventorySaleLedgerPanel" hidden>
  <summary>Reconcile conversion tax across several sales</summary>
  <p>Use one deferred conversion assessment. Enter the later sales in order. For each partial sale, enter the total consideration already received and verified for that sale as of the same date. If a buyer paid in installments, add them together for that sale. Separately enter the total conversion tax already paid.</p>
  <form id="inventorySaleLedgerForm">
   <div class="finance-two">
    <label>Assessed conversion tax principal (₪)<input type="number" name="assessed" min="0" max="1000000000" step="0.01" required></label>
    <label>Verified principal already paid toward that assessment (₪)<input type="number" name="paid" min="0" max="1000000000" step="0.01" required></label>
   </div>
   <div data-inventory-sales></div>
   <template data-inventory-sale-template><fieldset>
    <legend></legend>
    <label>Stock sold<select name="sale"><option value="part">Part of the stock</option><option value="whole">All remaining stock</option></select></label>
    <label data-inventory-sale-proceeds>Consideration received as of the reconciliation date (₪)<input type="number" name="proceeds" min="0" max="1000000000" step="0.01" required></label>
    <button class="button secondary" type="button" data-remove-inventory-sale>Remove sale</button>
   </fieldset></template>
   <div class="inline-actions"><button type="button" class="button secondary" data-add-inventory-sale>Add a sale</button></div>
   <label class="check"><input type="checkbox" name="records" required><span>I verified that the ordinary deferral applies and that each sale, receipt and tax payment is included once for this assessment.</span></label>
   <button type="submit" class="button secondary">Reconcile the sales</button>
   <div role="status"></div>
  </form>
  <p>Use the assessment and receipt records to check installment timing, interest, indexation, credits and tax on the inventory sales.</p>
 </details>`;
}

function bindInventorySaleLedger(){
 const panel=$('inventorySaleLedgerPanel'),form=$('inventorySaleLedgerForm');
 const rows=form.querySelector('[data-inventory-sales]'),template=form.querySelector('[data-inventory-sale-template]');
 const add=form.querySelector('[data-add-inventory-sale]'),output=form.querySelector('[role="status"]');
 const clear=()=>{
  form.elements.records.checked=false;
  output.replaceChildren();
 };
 const updateRows=()=>{
  [...rows.children].forEach((row,index)=>{
   row.querySelector('legend').textContent='Sale '+(index+1);
   const proceeds=row.querySelector('[data-inventory-sale-proceeds]');
   proceeds.hidden=proceeds.querySelector('input').disabled=row.querySelector('select').value==='whole';
   const remove=row.querySelector('[data-remove-inventory-sale]');
   remove.disabled=rows.children.length===1;
   remove.setAttribute('aria-label','Remove sale '+(index+1));
  });
  add.disabled=rows.children.length>=40;
 };
 function addSale(){
  rows.append(template.content.cloneNode(true));
  updateRows();
 }
 addSale();
 add.addEventListener('click',()=>{
  addSale();
  clear();
  rows.lastElementChild.querySelector('select').focus();
 });
 rows.addEventListener('click',event=>{
  const remove=event.target.closest('[data-remove-inventory-sale]');
  if(!remove||rows.children.length===1)return;
  remove.closest('fieldset').remove();
  updateRows();
  clear();
  add.focus();
 });
 form.addEventListener('input',event=>{
  if(event.target.name==='sale') updateRows();
  if(event.target!==form.elements.records) clear();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const result=inventorySaleLedger({assessedTax:form.elements.assessed.valueAsNumber,paidTax:form.elements.paid.valueAsNumber,
    sales:[...rows.children].map(row=>({sale:row.querySelector('select').value,proceeds:row.querySelector('input').valueAsNumber})),
    verified:form.elements.records.checked});
   output.innerHTML=`<dl>
    <dt>Conversion tax released for payment by these sales</dt><dd>${fmt(result.activated)}</dd>
    <dt>Verified principal payments</dt><dd>${fmt(result.paid)}</dd>
    <dt>Released tax unpaid in this comparison</dt><dd>${fmt(result.activatedUnpaid)}</dd>
    <dt>Tax still deferred by the sales rule</dt><dd>${fmt(result.deferred)}</dd>
    <dt>Total tax principal unpaid</dt><dd>${fmt(result.totalUnpaid)}</dd>
   </dl>
   ${result.paidAboveReference?`<p>Payments exceed the amount released by ${fmt(result.paidAboveReference)}. Check how that amount was credited before relying on the deferred balance.</p>`:''}
   <h5>Release by sale</h5>
   <ol>${result.rows.map(row=>`<li>${row.sale==='part'?`Partial sale, ${fmt(row.proceeds)} received`:'Sale of all remaining stock'}. Released ${fmt(row.applied)}. Still deferred ${fmt(row.deferred)}.</li>`).join('')}</ol>`;
  }catch(error){output.textContent=error.message;}
 });
 return enabled=>{
  panel.hidden=!enabled;
  if(!enabled) panel.open=false;
  clear();
 };
}

function inventoryEntryPanel(){
 return `<section id="capitalInventoryEntry" class="capital-card" hidden aria-labelledby="capitalInventoryEntryTitle">
  <h4 id="capitalInventoryEntryTitle">Check a transfer into business inventory</h4>
  <p>When the assessing officer accepts a change in use, the tax treatment depends on the asset and how long it was held. Use the acquisition day and change-of-use date established for this exact asset.</p>
  <form id="capitalInventoryEntryForm">
   <label>Applicable rule<select name="asset">
    <option value="capital">Income Tax Ordinance §100 · capital asset</option>
    <option value="property">Real Estate Taxation Law §5(b) · property right</option>
   </select></label>
   <div class="finance-two">
    <label>Established acquisition day (optional)<input type="date" name="acquiredOn" min="1900-01-01" max="9995-12-31" aria-describedby="inventoryDateHelp"></label>
    <label>Accepted change-of-use date (optional)<input type="date" name="convertedOn" min="1900-01-01" max="9999-12-31" aria-describedby="inventoryDateHelp"></label>
   </div>
   <p id="inventoryDateHelp">Enter both dates for a four-year calendar comparison, or leave both blank and use the holding period in your records. If the change of use falls on the calendar date shown, verify the holding period before selecting it below.</p>
   <p data-entry-date-status role="status"></p>
   <label>Holding period from your records<select name="held">
    <option value="">Use the dates when they are conclusive</option><option value="under">Four years had not elapsed</option><option value="elapsed">Four years had elapsed</option>
   </select></label>
   <label data-entry-approval hidden>Approval for the property right after conversion<select name="rentalApproval" disabled>
    <option value="">Eligibility still to verify</option>
    <option value="outside">The rental-building exception does not apply</option>
    <option value="verified">Verified qualifying rental or institutional-rental approval after conversion</option>
   </select></label>
   <label data-entry-cost-method hidden>How would you like to enter the remaining value?<select name="costMethod" disabled>
    <option value="direct">Use a verified remaining value</option>
    <option value="components">Calculate it from verified components</option>
   </select></label>
   <label data-entry-cost hidden><span data-entry-cost-label>Verified remaining cost (₪)</span>
    <input type="number" name="remainingCost" min="0" max="1000000000" step="0.01" required disabled>
   </label>
   <fieldset data-entry-cost-components hidden disabled>
    <legend>Remaining original cost under §88</legend>
    <label>Verified statutory original cost before the additions below (₪)
     <input type="number" name="original" min="0" max="1000000000" step="0.01" required>
    </label>
    <label>Verified additions to original cost, if any (₪)
     <input type="number" name="additions" min="0" max="1000000000" step="0.01" value="0" required>
    </label>
    <label>Verified cumulative depreciation that reduces original cost (₪)
     <input type="number" name="depreciation" min="0" max="1000000000" step="0.01" required>
    </label>
    <p>Use the original cost recognized for tax. Eligible additions can include improvement or holding expenses that have not already been allowed as deductions. Check the tax depreciation through the date of conversion, including amounts that the law requires you to subtract even if you did not claim them. Use unindexed amounts and count every item once.</p>
    <p><a href="./legal/income-tax-ordinance-btl.pdf#page=89">Read the cost and depreciation definitions in §88</a> · <a href="./legal/evidence/followup-procedure-capital-treatment-2025-form1399.pdf#page=1">See the cost breakdown on Tax Authority Form 1399י</a></p>
   </fieldset>
   <fieldset data-entry-property-cost hidden disabled>
    <legend>Remaining acquisition value under §47</legend>
    <div class="finance-two">
     <label>Established acquisition value of the right (₪)<input type="number" name="propertyAcquisition" min="0" max="1000000000" step="0.01" required></label>
     <label>Eligible §§39 and 39A expenses through conversion (₪)<input type="number" name="propertyExpenses" min="0" max="1000000000" step="0.01" value="0" required></label>
     <label>Verified depreciation to subtract under §47 (₪)<input type="number" name="propertyDepreciation" min="0" max="1000000000" step="0.01" required></label>
    </div>
    <p>Use amounts for the same right. Keep expenses already included in the acquisition value or already deducted out of the additions.</p>
    <label>Expenses paid after conversion<select name="propertyLaterMethod">
     <option value="direct">Enter the verified statutory value, or zero</option><option value="payments">Calculate from qualifying payments</option>
    </select></label>
    <label data-property-later-direct>Verified statutory value of eligible expenses paid later (₪)<input type="number" name="propertyLaterExpenses" min="0" max="1000000000" step="0.01" value="0" required></label>
    <fieldset data-property-later-payments hidden disabled>
     <legend>Eligible §39 payments after the conversion date</legend>
     <p>Enter the acquisition and accepted conversion dates above. Use the applicable index known on each date, from the same series and with the same base. Each entry includes only interest and linkage actually paid for the period from conversion to payment.</p>
     <label>Index known on the conversion date<input type="number" name="propertyEventIndex" min="0.000001" max="1000000" step="0.000001" required></label>
     <div data-property-payment-rows></div>
     <template data-property-payment-template><fieldset>
      <legend></legend>
      <div class="finance-two">
       <label>Payment date<input data-property-payment="date" type="date" min="1900-01-01" max="9999-12-31" required></label>
       <label>Eligible §39 expense paid (₪)<input data-property-payment="expense" type="number" min="0" max="1000000000" step="0.01" required></label>
       <label>Qualifying interest and linkage paid (₪)<input data-property-payment="charges" type="number" min="0" max="1000000000" step="0.01" value="0" required></label>
       <label>Index known on the payment date<input data-property-payment="paymentIndex" type="number" min="0.000001" max="1000000" step="0.000001" required></label>
      </div>
      <button type="button" class="button secondary" data-remove-property-payment>Remove payment</button>
     </fieldset></template>
     <button type="button" class="button secondary" data-add-property-payment>Add a payment</button>
     <p>The worksheet adds the unrounded amounts and rounds the total to the nearest agora. <a href="./legal/evidence/followup-property-late-expense-gazette.pdf#page=1">Read the enacted formula</a>.</p>
    </fieldset>
    <p>Deductible depreciation is generally subtracted. The Supreme Court’s PIV BV ruling allows an exception where lawful reporting, payment and non-deduction are proven. Check any special rental rules before entering your total.</p>
    <p><a href="./legal/evidence/followup-property-acquisition-value-law.pdf#page=8">Read the quoted §47 definitions</a> · <a href="./legal/evidence/followup-property-piv-supreme.pdf#page=18">Read the Supreme Court ruling</a></p>
   </fieldset>
   <fieldset data-entry-payment hidden disabled>
    <legend>Later inventory sale</legend>
    <label>Has the inventory been sold?<select name="sale"><option value="unsold">None has been sold</option><option value="part">Only part was sold in this transaction</option><option value="whole">All remaining inventory was sold</option></select></label>
    <label data-entry-tax hidden>Verified unpaid conversion tax immediately before this sale (₪)<input type="number" name="outstandingTax" min="0" max="1000000000" step="0.01" required disabled></label>
    <label data-entry-proceeds hidden>Consideration actually received for this partial sale (₪)<input type="number" name="proceeds" min="0" max="1000000000" step="0.01" required disabled></label>
   </fieldset>
   <label class="check"><input type="checkbox" name="records" required><span>I verified the asset, the assessing officer’s acceptance of the change of use, the dates or holding period, and the cost or tax figures I entered.</span></label>
   <button class="button secondary" type="submit">Show the inventory entry treatment</button>
   <div role="status"></div>
  </form>
  ${inventorySaleLedgerPanel()}
  <p><a href="./legal/income-tax-ordinance-btl.pdf#page=98">Read §100</a> · <a href="./legal/evidence/followup-inventory-conversion-iyun.pdf#page=14">Read §5(b)’s ordinary conversion rules</a> · <a href="./legal/evidence/followup-rental-gazette2933.pdf#page=172">Read the institutional-rental amendment</a> · <a href="./legal/evidence/followup-inventory-rental-circular-04-2025.pdf#page=7">Read the Tax Authority’s rental-building guidance</a></p>
  <p><a href="./legal/evidence/followup-procedure-interpretation-law-1981.pdf#page=3">Read the calendar rule in Interpretation Law §10(b)</a> · <a href="#year-end/special/inventory">Check a transfer out of inventory under §85</a></p>
 </section>`;
}
function bindLaterPropertyPayments(form){
 const rows=form.querySelector('[data-property-payment-rows]');
 const template=form.querySelector('[data-property-payment-template]');
 const add=form.querySelector('[data-add-property-payment]');
 const refresh=()=>{
  [...rows.children].forEach((row,i)=>{
   const remove=row.querySelector('[data-remove-property-payment]');
   row.querySelector('legend').textContent='Later payment '+(i+1);
   remove.disabled=rows.children.length===1;
   remove.setAttribute('aria-label','Remove payment '+(i+1));
  });
  add.disabled=rows.children.length>=40;
 };
 const append=()=>rows.appendChild(template.content.firstElementChild.cloneNode(true));
 append();
 refresh();
 add.addEventListener('click',()=>{
  const row=append();
  refresh();
  form.dispatchEvent(new Event('input'));
  row.querySelector('input').focus();
 });
 rows.addEventListener('click',event=>{
  const remove=event.target.closest('[data-remove-property-payment]');
  if(!remove||rows.children.length===1)return;
  remove.closest('fieldset').remove();
  refresh();
  form.dispatchEvent(new Event('input'));
  add.focus();
 });
 return ()=>[...rows.children].map(row=>Object.fromEntries([...row.querySelectorAll('[data-property-payment]')].map(input=>[
  input.dataset.propertyPayment,input.type==='date'?input.value:input.valueAsNumber,
 ])));
}

function bindInventoryEntryPanel(){
 const form=$('capitalInventoryEntryForm'),fields=form.elements,output=form.querySelector('div[role="status"]');
 const approval=form.querySelector('[data-entry-approval]'),cost=form.querySelector('[data-entry-cost]');
 const costLabel=form.querySelector('[data-entry-cost-label]'),payment=form.querySelector('[data-entry-payment]');
 const method=form.querySelector('[data-entry-cost-method]'),components=form.querySelector('[data-entry-cost-components]');
 const propertyComponents=form.querySelector('[data-entry-property-cost]');
 const directLater=form.querySelector('[data-property-later-direct]'),latePayments=form.querySelector('[data-property-later-payments]');
 const readLatePayments=bindLaterPropertyPayments(form);
 const tax=form.querySelector('[data-entry-tax]'),proceeds=form.querySelector('[data-entry-proceeds]');
 const dateStatus=form.querySelector('[data-entry-date-status]');
 const setLedger=bindInventorySaleLedger();
 form.addEventListener('input',event=>{
  if(event.target!==fields.records) fields.records.checked=false;
  if(event.target===fields.asset) fields.costMethod.value='direct';
  let holding=null;
  dateStatus.textContent='';
  try{
   const reference=inventoryHoldingReference(fields.acquiredOn.value,fields.convertedOn.value);
   holding=inventoryHoldingStatus(fields.held.value,reference);
   if(reference){
    const detail=reference.relation==='on'
     ? 'The change of use falls on that date. Use the documented holding period for this boundary case.'
     : `The change of use falls ${reference.relation} that date.`;
    dateStatus.textContent=`Four-year calendar date ${reference.anniversary}. ${detail}`;
   }
  }catch(error){dateStatus.textContent=error.message;}
  const property=fields.asset.value==='property',elapsed=holding==='elapsed';
  approval.hidden=fields.rentalApproval.disabled=!property||!elapsed;
  const showCost=holding==='under'||(property&&elapsed&&fields.rentalApproval.value==='verified');
  const useComponents=showCost&&fields.costMethod.value==='components';
  method.hidden=fields.costMethod.disabled=!showCost;
  components.hidden=components.disabled=!useComponents||property;
  propertyComponents.hidden=propertyComponents.disabled=!useComponents||!property;
  const calculateLater=!propertyComponents.disabled&&fields.propertyLaterMethod.value==='payments';
  directLater.hidden=fields.propertyLaterExpenses.disabled=calculateLater;
  latePayments.hidden=latePayments.disabled=!calculateLater;
  cost.hidden=fields.remainingCost.disabled=!showCost||useComponents;
  costLabel.textContent=property?'Verified remaining acquisition value under §47 (₪)':'Verified remaining original cost (₪)';
  payment.hidden=payment.disabled=!elapsed||(property&&fields.rentalApproval.value!=='outside');
  if(['asset','held','acquiredOn','convertedOn','rentalApproval'].includes(event.target.name))setLedger(!payment.hidden);
  tax.hidden=fields.outstandingTax.disabled=payment.hidden||fields.sale.value==='unsold';
  proceeds.hidden=fields.proceeds.disabled=payment.hidden||fields.sale.value!=='part';
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const originalCost=components.disabled?null:{original:fields.original.valueAsNumber,additions:fields.additions.valueAsNumber,
    depreciation:fields.depreciation.valueAsNumber};
   const propertyCost=propertyComponents.disabled?null:{acquisition:fields.propertyAcquisition.valueAsNumber,
    expenses:fields.propertyExpenses.valueAsNumber,laterExpenseValue:fields.propertyLaterExpenses.valueAsNumber,
    depreciation:fields.propertyDepreciation.valueAsNumber,
    ...(latePayments.disabled?{}:{eventIndex:fields.propertyEventIndex.valueAsNumber,laterPayments:readLatePayments()})};
   const r=inventoryEntryReference({asset:fields.asset.value,held:fields.held.value,acquiredOn:fields.acquiredOn.value,
    convertedOn:fields.convertedOn.value,rentalApproval:fields.rentalApproval.value,
    remainingCost:fields.remainingCost.valueAsNumber,originalCost,propertyCost,sale:fields.sale.value,outstandingTax:fields.outstandingTax.valueAsNumber,
    proceeds:fields.proceeds.valueAsNumber,verified:fields.records.checked});
   if(r.status==='review') output.textContent='Verify whether the four years had elapsed before choosing a rule.';
   else if(r.status==='approval-review') output.textContent='Confirm whether the same property right received qualifying approval after the change of use before choosing the exemption or deferral.';
   else if(r.status==='continuing-cost'||r.status==='rental-exempt'){
    output.innerHTML=r.status==='continuing-cost'
     ?`<p>The change of use is not treated as a sale. Inventory cost carries forward at <strong>${fmt(r.cost)}</strong>.</p>`
     :`<p>The change of use is treated as an exempt sale under §5(b)(1A). Inventory cost for the later §53C calculation is <strong>${fmt(r.cost)}</strong>. The actual sale still has its own tax calculation.</p>`;
    if(r.costComponents){
     const c=r.costComponents;
     output.insertAdjacentHTML('beforeend',`<dl><dt>Original cost before additions</dt><dd>${fmt(c.original)}</dd>
      <dt>Verified additions</dt><dd>${fmt(c.additions)}</dd><dt>Depreciation subtracted</dt><dd>${fmt(c.depreciation)}</dd></dl>`);
    }
    if(r.propertyComponents){
     const c=r.propertyComponents;
     output.insertAdjacentHTML('beforeend',`<dl><dt>Acquisition value</dt><dd>${fmt(c.acquisition)}</dd>
      <dt>Eligible expenses through conversion</dt><dd>${fmt(c.expenses)}</dd>
      <dt>Statutory value of eligible later-paid expenses</dt><dd>${fmt(c.laterExpenseValue)}</dd>
      <dt>Depreciation subtracted</dt><dd>${fmt(c.depreciation)}</dd></dl>`);
    }
    if(r.propertyPayments){
     output.insertAdjacentHTML('beforeend',`<h5>Expenses valued at the conversion date</h5>
      <ul>${r.propertyPayments.map(p=>`<li>${p.date} · ${fmt(p.eligiblePaid)} paid · ${fmt(p.value)} at conversion</li>`).join('')}</ul>`);
    }
   }else{
    output.innerHTML=`<p>The change of use is treated as a sale. Payment of the conversion tax is deferred until the stock is sold.</p>
     <dl><dt>Conversion tax payable for this sale stage</dt><dd>${fmt(r.payment)}</dd>
     ${r.unpaid===null?'':`<dt>Remaining unpaid conversion tax</dt><dd>${fmt(r.unpaid)}</dd>`}</dl>
     <p>Use the assessment and sale records to check interest, indexation and tax on the inventory sale itself.</p>`;
   }
  }catch(error){output.textContent=error.message;}
 });
}
function bindRepoReference(){
 const form=$('capitalRepoReference'),type=$('capitalRepoType'),agreement=$('capitalRepoAgreement');
 const checks=$('capitalRepoChecks'),result=$('capitalRepoResult');
 function showChecks(){
  checks.innerHTML=REPO_RECORD_CHECKS[type.value].map(text=>`<label class="check"><input type="checkbox" data-repo-record><span>${text}</span></label>`).join('');
  agreement.value='';
  result.textContent='';
 }
 showChecks();
 form.addEventListener('input',event=>{
  if(event.target===type)showChecks();
  else result.textContent='';
 });
 form.addEventListener('reset',()=>setTimeout(showChecks,0));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const status=repoSaleReference({type:type.value,agreement:agreement.value,verified:[...checks.querySelectorAll('input')].map(input=>input.checked)});
  result.textContent={
   'definition-review':'Check the unresolved facts under §1 before applying the Act’s rule. For a repo outside the Act, §4(b) preserves the separate question of sale treatment under other law.',
   'contract-review':'Review the express contract term. Section 4(a) lets the parties agree otherwise. An express departure does not establish loan treatment for income tax.',
   'agreement-review':'Check whether the signed agreement expressly departs from the Act’s sale rule.',
   'sale-reference':'On the facts confirmed, §4(a) gives the Act’s sale reference. The income-tax classification still depends on the applicable tax rules and the contract.',
  }[status];
 });
 const proceeding=$('capitalRepoProceeding'),started=$('capitalRepoProceedingStart');
 const pending=$('capitalRepoPartTenPending'),output=$('capitalRepoProceedingResult');
 proceeding.addEventListener('input',event=>{
  if(event.target===started)pending.checked=false;
  const beforeStart=started.value!==''&&started.value<REPO_PROCEEDING_START;
  pending.disabled=!beforeStart;
  const status=repoProceedingReference({startedOn:started.value,pendingPartTen:beforeStart&&pending.checked});
  output.textContent={
   'check-start':'Enter the start date from the proceeding record.',
   'amended-definition':'The proceeding meets the start-date rule for the amended definition, which includes proceedings for approval of a debt arrangement. Confirm the actual type of proceeding before applying the close-out rules.',
   'prior-part-ten':'Section 14(c) preserves the prior Part Ten rules for this pending proceeding. Review the earlier framework and court record.',
   'before-amendment':'The proceeding began before the amended definition takes effect. Check whether it was a qualifying Part Ten proceeding still pending immediately before 1 February 2026.',
  }[status];
 });
}
function download(name,rows){const u=URL.createObjectURL(downloadBlob([csv(rows.map(r=>r.map(v=>typeof v==='number'?String(v):v)))],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function clear(){current=null;$('capitalResult').hidden=true;$('capitalPlaceholder').hidden=false;$('capitalStatus').textContent='Verify the complete bases and supported case. Edits clear the result and download.';}
function unconfirm(){for(const id of ['capitalRecords','capitalScope'])$(id).checked=false;clear();}
function kind(){const k=$('capitalKind').value;$('capitalHolderLabel').textContent=k==='debt'?'Independently verified §91(b)(3) 20% debt status':'Verified securities substantial-shareholder rule';$('capitalAdjusted').disabled=k==='debt';$('capitalAdjusted').required=k!=='debt';$('capitalSubstantial').disabled=k==='ordinary';if(k==='ordinary')$('capitalSubstantial').value='no';$('capitalKindHelp').textContent=k==='debt'?'Only the specified unindexed debt branch: all gain is real, with a 15% ceiling or 20% for the verified substantial-holder case. Indexed basis is unused.':k==='security'?'Ordinary security: 25% ceiling, or 30% for the verified substantial-shareholder sale/prior-twelve-month case. Full adjusted basis must already be verified.':'Ordinary non-security asset: 25% ceiling. The substantial-shareholder 30% rule is not a generic asset-sale rate.';unconfirm();validate();}
function validate(){const debt=$('capitalKind').value==='debt',c=num('capitalCost'),a=num('capitalAdjusted'),nominal=Math.max(0,num('capitalGross')-num('capitalExpenses')-c),inf=debt?0:Math.min(nominal,Math.max(0,a-c)),real=nominal-inf;$('capitalAdjusted').setCustomValidity(!debt&&Number.isFinite(a)&&Number.isFinite(c)&&a<c?'Declining-index cases need a separate calculation. Adjusted remaining cost must not be below nominal remaining cost here.':'');$('capitalLoss').setCustomValidity(Number.isFinite(real)&&num('capitalLoss')>real?'Verified permissible loss used must not exceed the real gain in this event.':'');}
export function setCapitalTopic(topic='sale'){if(!Object.hasOwn(CAPITAL_ROUTES,topic))topic='sale';const t=CAPITAL_ROUTES[topic];$('capitalTopic').value=topic;$('capitalTag').textContent=t.tag;$('capitalTopicTitle').textContent=t.title;$('capitalIntro').textContent=t.intro;$('capitalChecks').innerHTML=t.checks.map((s,i)=>`<label class="check"><input type="checkbox" data-capital-evidence="${i}"><span>${s}</span></label>`).join('');$('capitalProgress').textContent='0 of 3 evidence checkpoints reviewed';$('capitalNext').textContent=t.next;
 const sources=$('capitalRouteSources');
 sources.hidden=!t.sources;
 sources.replaceChildren(...(t.sources??[]).map(([label,url])=>{
  const item=document.createElement('li'),link=document.createElement('a');
  link.textContent=label;link.href=url;link.target='_blank';link.rel='noopener';item.append(link);
  return item;
 }));
 $('capitalLaw').href='#ordinance/'+encodeURIComponent('סעיף_'+t.section);$('capitalForms').href='#forms/'+t.forms;$('capitalCalculation').hidden=topic!=='sale';$('capitalRdDates').hidden=topic!=='rd';$('fundStatusChange').hidden=topic!=='fund';$('digitalPaymentSale').hidden=topic!=='digital';$('digitalPaymentSaleForm').reset();$('capitalRevaluationSources').hidden=topic!=='revaluation';$('capitalInventoryEntry').hidden=topic!=='conversion';$('capitalRepoSources').hidden=topic!=='repo';$('capitalRepoSources').open=topic==='repo';$('capitalRdDate').value='';showRdDate();$('capitalExit').hidden=topic!=='exit';$('capitalExitForm').reset();$('capitalDepartureForm').reset();unconfirm();}
function showRdDate(){
 const field=$('capitalRdDate');
 const result=rdSubscriptionWindow(field.value);
 $('capitalRdDateResult').textContent=result??(field.validity.badInput?'Enter a complete calendar date.':'Enter the payment date from your subscription records.');
}
function loadExample(age=false,debt=false){for(const [id,v] of Object.entries({capitalGross:age?160000:debt?130000:220000,capitalExpenses:age||debt?0:20000,capitalCost:100000,capitalAdjusted:age||debt?100000:110000,capitalLoss:age||debt?0:10000,capitalOther:age||debt?0:180000}))$(id).value=v;$('capitalKind').value=debt?'debt':'ordinary';$('capitalAge').value=age?'yes':'no';$('capitalSubstantial').value='no';kind();$('capitalStatus').textContent='Constructed example loaded. Verify both confirmations; this is not an official worked assessment.';}
export function bindCapitalWorkspace(){const e=document.createElement('div');e.id='invest-capital';e.hidden=true;e.innerHTML=`<header class="capital-hero"><div><span class="eyebrow">CAPITAL GAINS / רווחי הון</span><h3>From sale price<br>to taxable gain.</h3><p>Keep the value, tax basis, inflation and rate separate. Special events need their own history.</p><label for="capitalTopic">Choose a preparation path</label><select id="capitalTopic">${Object.entries(CAPITAL_ROUTES).map(([k,v])=>`<option value="${k}">${v.title}</option>`).join('')}</select></div><aside><span>01</span><strong>What left your ownership?</strong><span>02</span><strong>Which cost and date follow it?</strong><span>03</span><strong>What does the law tax?</strong></aside></header><article class="capital-card"><span class="eyebrow" id="capitalTag"></span><h4 id="capitalTopicTitle"></h4><p id="capitalIntro"></p><div id="capitalChecks"></div><p class="field-help" id="capitalProgress" role="status"></p><p class="notice" id="capitalNext"></p><ul class="field-help" id="capitalRouteSources" aria-label="Sources for this route" hidden></ul><div class="inline-actions"><button type="button" id="capitalNotes" class="button secondary">↓ Download preparation notes</button><a id="capitalLaw">Read the relevant provision →</a><a id="capitalForms">Find official forms →</a></div></article>
<section id="digitalPaymentSale" class="capital-card" hidden aria-labelledby="digitalPaymentSaleTitle">
 <h4 id="digitalPaymentSaleTitle">Check the 30-day sale notice</h4>
 <p>Use the date you sold, swapped or spent the cryptocurrency in the verified disposal. The ordinary sale notice covers gains and losses. If tax is due on a gain, check the advance for the transaction as well.</p>
 <form id="digitalPaymentSaleForm">
  <div class="finance-two">
   <label>Disposal date (2024–2026)<input name="saleDate" type="date" min="${DIGITAL_PAYMENT_SALE_MIN}" max="${DIGITAL_PAYMENT_SALE_MAX}" required></label>
   <label>Date Form 1399י was filed (optional)<input name="filedOn" type="date" min="${DIGITAL_PAYMENT_SALE_MIN}" max="9999-12-31"></label>
  </div>
  <label class="check"><input name="confirmed" type="checkbox" required><span>I checked the date and confirmed this is an ordinary capital disposal.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Show calendar date →</button><button type="reset" class="button secondary">Clear</button></div>
 </form>
 <p id="digitalPaymentSaleResult" class="notice" role="status" hidden></p>
 <div class="inline-actions">
  <a href="#ordinance/סעיף_91">Read Ordinance §91(d)(1) →</a>
  <a href="#investments/capital/sale">Calculate a verified ordinary 2026 disposal →</a>
 </div>
 <details class="capital-sources"><summary>Preparing the 2025 annual return</summary>
  <p>For the standard virtual-currency sale route the 2025 Tax Authority guide lists transaction symbol 77 with code 71 in Form 1399י. It permits monthly grouping in the annual filing, with each transaction calculated separately and a supporting workpaper. Check each sale’s 30-day notice separately and use the instructions for the tax year you are filing.</p>
 </details>
</section>
<section id="fundStatusChange" class="capital-card" hidden aria-labelledby="fundStatusChangeTitle">
 <h4 id="fundStatusChangeTitle">Check the dates when a taxable fund becomes exempt</h4>
 <p>Use the prescribed notice filed by the fund manager. Under §88א, the fund’s assets are treated as sold and its income as received on the last day of that tax year. The manager pays the tax within 30 days of that day.</p>
 <form id="fundStatusChangeForm">
  <div class="finance-two">
   <label>Date the manager filed the notice<input name="noticeDate" type="date" required></label>
   <label>Actual date the manager paid · optional<input name="paidOn" type="date"></label>
  </div>
  <label class="check"><input name="confirmed" type="checkbox" required><span>I checked the prescribed notice and the year it was filed.</span></label>
  <button type="submit" class="button primary">Compare the dates</button>
 </form>
 <p id="fundStatusChangeResult" class="notice" role="status" hidden></p>
 <p class="field-help">For the specified holder whose gain on selling a unit is exempt, the same year-end date becomes the acquisition date and that day’s unit value becomes original cost. Keep the manager’s notice and the year-end valuation. Check any applicable rules on counting the final day.</p>
 <a href="legal/income-tax-ordinance-btl.pdf#page=90">Read §88א in the Ordinance ↗</a>
</section>
<section id="capitalExit" class="capital-card" hidden aria-labelledby="capitalExitTitle">
 <span class="eyebrow">§100א / EXIT TAX</span>
 <h4 id="capitalExitTitle">Which exit-tax calculation applies?</h4>
 <label for="capitalExitRoute">Choose the facts you have verified</label>
 <select id="capitalExitRoute" aria-controls="capitalExitDeferred capitalExitDeparture capitalExitRealization capitalExitPending">
  <option value="deferred">Payment deferred and the asset has been sold · §100א(b)</option>
  <option value="departure">Calculate the deemed sale at departure · §100א(a)</option>
  <option value="realization">Deferred payment and the actual sale is taxable in Israel · §100א(c)</option>
  <option value="pending">The asset is unsold or the route is still unclear</option>
 </select>
 <details class="capital-sources">
  <summary>Check the deemed sale date and holding days</summary>
  <p>Enter the date Israeli tax residence ceased after it has been established. Add both other dates to count elapsed calendar days from acquisition. Check any special holding history before using the counts.</p>
  <div class="capital-fields">
   <div><label for="capitalExitCessationDate">Date Israeli tax residence ceased</label><input id="capitalExitCessationDate" type="date"></div>
   <div><label for="capitalExitAcquisitionDate">Tax acquisition date (optional)</label><input id="capitalExitAcquisitionDate" type="date"></div>
   <div><label for="capitalExitActualDate">Actual sale date (optional)</label><input id="capitalExitActualDate" type="date"></div>
  </div>
  <p id="capitalExitDateResult" role="status">Enter the verified cessation date.</p>
  <button type="button" class="button secondary" id="capitalExitApplyDays" hidden>Copy holding days to the deferred calculation</button>
 </details>
 <div id="capitalExitDeparture" hidden>
  <p>The law treats the asset as sold on the day before Israeli residence ceased. Use the verified value and tax basis for that deemed sale. Keep the valuation, acquisition records, assessment and payment evidence together.</p>
  <p>Example: ₪180,000 of deemed consideration, ₪100,000 of original cost and ₪120,000 of adjusted cost give ₪80,000 of nominal gain, of which ₪60,000 is real gain.</p>
  <button type="button" class="button secondary" id="capitalDepartureExample">Load departure example →</button>
  <form id="capitalDepartureForm">
   <div class="capital-fields">
    <div><label for="capitalDepartureValue">Verified consideration for the deemed sale · ₪</label><input id="capitalDepartureValue" type="number" min="0" step="any" required></div>
    <div><label for="capitalDepartureCost">Remaining original cost · ₪</label><input id="capitalDepartureCost" type="number" min="0" step="any" required></div>
    <div><label for="capitalDepartureAdjusted">Adjusted remaining cost on the deemed sale date · ₪</label><input id="capitalDepartureAdjusted" type="number" min="0" step="any" required></div>
   </div>
   <p class="field-help">Use one ordinary asset and the values established under §88. Enter the same original and adjusted cost if there is no adjustment. Cases where adjusted cost falls below original cost need separate review.</p>
   <label class="check"><input id="capitalDepartureVerified" type="checkbox" required><span>I verified the deemed sale date, consideration and both costs for this asset.</span></label>
   <div class="inline-actions"><button type="submit" class="button primary">Calculate departure gain →</button><button type="reset" class="text-button">Clear</button></div>
  </form>
  <p id="capitalDepartureResult" role="status"></p>
  <button type="button" class="button secondary" id="capitalDepartureDownload" hidden>↓ Download departure calculation</button>
 </div>
 <div id="capitalExitRealization" hidden>
  <p>The tax on the capital gain at actual sale takes the place of the deferred exit-tax calculation. Verify why the sale is taxable in Israel, then check the actual sale year, relief and any treaty or foreign-tax treatment.</p>
  <p>For example, the Tax Authority committee report discusses a former resident who became an Israeli resident again before selling. If the sale meets the ordinary worksheet’s scope, use the actual sale figures and the applicable sale-year rules.</p>
  <a href="#investments/capital/sale">Open the ordinary 2026 sale worksheet →</a>
 </div>
 <div id="capitalExitPending" hidden>
  <p>If payment was deferred and the asset is still held, keep the acquisition and residence-cessation records. The deferred gain calculation uses real gain at actual sale. If the route is unclear, first verify the departure assessment, payment history and Israeli tax treatment of the sale.</p>
 </div>
 <div id="capitalExitDeferred">
 <h5>Calculate the share of real gain</h5>
 <p>Multiply the real gain at sale by the share of the total holding period up to the day Israeli residence ceased. The deemed sale date under §100א(a) is the preceding day.</p>
 <p>For example, with a real gain of ₪120,000 and 600 out of 900 holding days before residence ceased, the calculation uses ₪80,000 of the gain.</p>
 <button type="button" class="button secondary" id="capitalExitExample">Load this example →</button>
 <form id="capitalExitForm">
  <div class="capital-fields">
   <div><label for="capitalExitRealGain">Verified real gain at actual sale · ₪</label><input id="capitalExitRealGain" type="number" min="0" step="any" required></div>
   <div><label for="capitalExitBefore">Holding days from acquisition to cessation of residence</label><input id="capitalExitBefore" type="number" min="0" step="1" required></div>
   <div><label for="capitalExitTotal">Holding days from acquisition to actual sale</label><input id="capitalExitTotal" type="number" min="1" step="1" required></div>
   <div><label for="capitalExitRate">Verified single rate for this gain · % (optional)</label><input id="capitalExitRate" type="number" min="0" max="100" step="any" aria-describedby="capitalExitRateHelp"></div>
  </div>
  <p id="capitalExitRateHelp" class="field-help">Use the rate verified for the deemed sale at departure if it applies to the entire apportioned gain. Leave this blank if rates vary across portions of the gain or the applicable rate is unclear. A statutory ceiling alone may differ from the applicable rate.</p>
  <label class="check"><input id="capitalExitVerified" type="checkbox" required><span>I verified the figures, any rate I entered and that §100א(b) applies. If the actual sale is independently taxable in Israel, select §100א(c) above.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Calculate deferred component →</button><button type="reset" class="text-button">Clear</button></div>
 </form>
 <p id="capitalExitResult" role="status"></p>
 <div id="capitalExitShare" hidden>
  <p><label for="capitalExitMeter">Share of the holding period through cessation of residence</label></p>
  <meter id="capitalExitMeter" min="0" max="1" value="0"></meter>
  <span id="capitalExitPercent"></span>
 </div>
 <p id="capitalExitTax" hidden></p>
 <button type="button" class="button secondary" id="capitalExitDownload" hidden>↓ Download deferred calculation</button>
 <p class="field-help">The worksheet shows the apportioned gain and, when you supply a verified single rate, its tax component before credits, additional tax, interest and indexation. Under §100א(b), interest and indexation run from actual sale until payment.</p>
 </div>
 <div class="inline-actions">
  <a href="legal/income-tax-ordinance-btl.pdf#page=98" target="_blank" rel="noopener">Ordinance · §100א ↗</a>
  <a href="https://www.gov.il/BlobFolder/reports/committees-reports/he/IncomeTax_intanational-tax211121.pdf#page=11" target="_blank" rel="noopener">Tax Authority committee report · explanation of the formula ↗</a>
 </div>
</section>
${inventoryEntryPanel()}
<details id="capitalRepoSources" class="capital-card" hidden>
 <summary>Check the sale rule in the Financial Assets Agreements Act</summary>
 <p>Use the signed contract and transaction records. Section 4 gives the Act’s sale rule, subject to an express agreement otherwise. Section 6 separately authorizes regulations for income-tax loan treatment. An applicable regulation remains unverified here.</p>
 <form id="capitalRepoReference">
  <label for="capitalRepoType">Transaction to review</label>
  <select id="capitalRepoType"><option value="repo">Securities repurchase</option><option value="exposure">Exposure transfer</option></select>
  <fieldset><legend>Facts confirmed in the records</legend><div id="capitalRepoChecks"></div></fieldset>
  <label for="capitalRepoAgreement">Does the agreement expressly depart from the sale rule?</label>
  <select id="capitalRepoAgreement"><option value="">Choose from the signed agreement</option><option value="default">No express departure</option><option value="different">Yes, it expressly provides different treatment</option></select>
  <div class="inline-actions"><button class="button secondary" type="submit">Check the sale reference</button><button class="text-button" type="reset">Clear answers</button></div>
  <p id="capitalRepoResult" role="status"></p>
 </form>
 <details id="capitalRepoProceeding" class="capital-sources">
  <summary>Check the 2026 transition for a debt-arrangement proceeding</summary>
  <p>Use the date the proceeding began from the court record. Amendment 5 adds proceedings for approval of a debt arrangement to the insolvency definition. This date check helps you find the wording to review before applying any early-termination clause.</p>
  <label for="capitalRepoProceedingStart">Date the proceeding began</label>
  <input id="capitalRepoProceedingStart" type="date">
  <label class="check"><input id="capitalRepoPartTenPending" type="checkbox" disabled><span>I verified that this was a Part Ten proceeding still pending immediately before 1 February 2026.</span></label>
  <p id="capitalRepoProceedingResult" role="status">Enter the start date from the proceeding record.</p>
  <p class="field-help">The date comparison applies §§11 and 14 of the 2026 Act. The framework agreement, actual court order and tax treatment require separate review.</p>
 </details>
 <div class="inline-actions">
  <a href="./legal/evidence/gazette-2054.pdf#page=25" target="_blank" rel="noopener">Financial Assets Agreements Act · definitions ↗</a>
  <a href="./legal/evidence/gazette-2054.pdf#page=27" target="_blank" rel="noopener">Sections 4 and 6 · sale and tax rules ↗</a>
  <a href="./legal/evidence/followup-historical-financial-assets-2026.pdf#page=19" target="_blank" rel="noopener">2026 amendment · debt arrangements ↗</a>
  <a href="https://www.boi.org.il/publications/pressreleases/6-2-25/" target="_blank" rel="noopener">Bank of Israel · how repos work ↗</a>
 </div>
</details>
<details id="capitalRevaluationSources" class="capital-card" hidden>
 <summary>Check the distributor and recipient separately</summary>
 <p>Amendment 197 sets the company exclusions and the conditions for a deemed sale on distribution. For assets outside Israel, the Act requires approved double-tax regulations to be in force.</p>
 <p>The Supreme Court held that the recipient companies in the joined appeals could not exclude the dividends from untaxed revaluation gains under §126(b). The 2025 list repeats the Tax Authority’s Position 01/2016. It asks whether the distributor would have met the company-law profit test without the gains. Confirm the source and amount before reconciling the recipient’s ordinary profit.</p>
 <div class="inline-actions">
  <a href="./legal/evidence/followup-historical-trust-a197.pdf#page=33" target="_blank" rel="noopener">Company definition and distribution rule ↗</a>
  <a href="./legal/evidence/followup-historical-trust-a197.pdf#page=39" target="_blank" rel="noopener">Foreign assets · §42(g) ↗</a>
  <a href="https://www.capitax.co.il/Attachments/19052025-1.pdf" target="_blank" rel="noopener">Ministry of Finance consultation draft · May 2025 (archived copy) ↗</a>
  <a href="./legal/evidence/followup-historical-revaluation-ca2515-18.pdf#page=24" target="_blank" rel="noopener">Supreme Court judgment ↗</a>
  <a href="./legal/evidence/long-projects-position2025.pdf#page=6" target="_blank" rel="noopener">Tax Authority Position 01/2016 ↗</a>
  <a href="#year-end/corporate/ordinary">Reconcile the recipient’s ordinary company profit →</a>
  <a href="#ordinance/סעיף_131ה">Check reporting requirements under §131ה →</a>
 </div>
</details>
<section id="capitalRdDates" class="capital-card" hidden aria-labelledby="capitalRdTitle">
 <h4 id="capitalRdTitle">Check the public-offering payment date</h4>
 <p>Original window: <strong>1 July 2016 to 30 June 2019</strong>. Revived window: <strong>31 July 2023 to 31 December 2026</strong>. Each includes both endpoints.</p>
 <p>The 2026 amendment to the Knowledge-Intensive Industry Act concerns a company’s acquisition of control under §5. It leaves these §92א subscription dates in place.</p>
 <label for="capitalRdDate">Date you paid for the shares</label>
 <input type="date" id="capitalRdDate" aria-describedby="capitalRdDateResult">
 <p id="capitalRdDateResult" role="status"></p>
 <div class="inline-actions">
  <a href="legal/evidence/followup-historical-rd2540.pdf#page=2" target="_blank" rel="noopener">Amendment 220 · Gazette reproduction ↗</a>
  <a href="legal/evidence/followup-historical-rd3071.pdf#page=13" target="_blank" rel="noopener">2023 amendment · Gazette ↗</a>
  <a href="https://fs.knesset.gov.il/25/law/25_lsr_12846788.pdf#page=38" target="_blank" rel="noopener">2026 law · company acquisition relief ↗</a>
 </div>
</section><section id="capitalCalculation"><div class="capital-section-heading"><span class="eyebrow">ONE VERIFIED 2026 DISPOSAL / ORIGINAL ACQUISITION ON OR AFTER 1 JANUARY 2012</span><h4>A ceiling is the maximum rate for each slice.</h4><p>The optional component applies the ordinary annual bands to the highest income slice, with the verified statutory ceiling. It stops before personal credits, foreign credits, spreading, withholding and additional tax.</p></div><div class="capital-examples"><button type="button" id="capitalExample" class="button secondary">Load ordinary example →</button><button type="button" id="capitalAgeExample" class="button secondary">Load age-60 example →</button><button type="button" id="capitalDebtExample" class="button secondary">Load unindexed-debt example →</button></div><div class="capital-grid"><form id="capitalForm" class="capital-card"><label for="capitalKind">Independently verified asset/rate category</label><select id="capitalKind"><option value="ordinary">Ordinary non-security asset</option><option value="security">Ordinary security · 25% / 30% ceilings</option><option value="debt">Specified unindexed debt · 15% / 20% ceilings</option></select><p id="capitalKindHelp" class="field-help"></p><fieldset><legend>1 / Value and complete tax bases · ₪</legend><div class="capital-fields"><div><label for="capitalGross">Statutory gross sale value</label><input id="capitalGross" type="number" min="0" max="1000000000" step="any" value="220000" required></div><div><label for="capitalExpenses">Verified eligible selling expenses</label><input id="capitalExpenses" type="number" min="0" max="1000000000" step="any" value="20000" required></div><div><label for="capitalCost">Remaining original tax cost</label><input id="capitalCost" type="number" min="0" max="1000000000" step="any" value="100000" required></div><div><label for="capitalAdjusted">Adjusted remaining tax cost</label><input id="capitalAdjusted" type="number" min="0" max="1000000000" step="any" value="110000" required></div></div><p class="field-help">Value is not necessarily cash. Complete bases must include the correct depreciation, improvements and prior adjustments. Do not deduct expenses already included elsewhere. No index lookup or basis valuation is performed.</p></fieldset><fieldset><legend>2 / Verified offsets and rate facts</legend><div class="capital-fields"><div><label for="capitalLoss">Permissible capital loss used · ₪</label><input id="capitalLoss" type="number" min="0" max="1000000000" step="any" value="10000" required></div><div><label for="capitalOther">Other ordinary taxable income · ₪ / year</label><input id="capitalOther" type="number" min="0" max="1000000000" step="any" value="180000" required></div><div><label for="capitalAge">Verified age-60 lower-band entitlement · 2026</label><select id="capitalAge"><option value="no">No · unearned-income 31% floor before ceiling</option><option value="yes">Yes · all applicable lower-band conditions verified</option></select></div><div><label id="capitalHolderLabel" for="capitalSubstantial">Verified securities substantial-shareholder rule</label><select id="capitalSubstantial"><option value="no">No</option><option value="yes">Yes · actual higher-ceiling case verified</option></select></div></div><p class="field-help">Other income is the independently verified ordinary taxable base before this one gain, with no other capital/special-rate gains. Loss recognition, foreign-first order and carry-forward balances are not certified. Age means the statutory tax-year entitlement. Section 121(b)(2) denies reduced bands on income requiring acceptable books if those books were not kept; verify any applicable condition.</p></fieldset><label class="check"><input id="capitalRecords" type="checkbox" required><span>I have verified individual/resident investment treatment, actual asset category, original acquisition history on or after 1 January 2012, complete value/bases, permissible loss and all annual rate facts, including any applicable acceptable-books condition for reduced bands.</span></label><label class="check"><input id="capitalScope" type="checkbox" required><span>One ordinary 2026 event. No declining index, historic split, exemption, employee award, fund/REIT, business income, property-tax regime, exit, financing deduction, corporate action, linked loan, liquidation, distributable-profit or rollover adjustment remains to be applied.</span></label><div class="inline-actions"><button type="submit" class="button primary">Trace the capital component →</button><button type="reset" class="text-button">Reset disposal inputs</button></div><p id="capitalStatus" role="status" class="field-help"></p></form><div><div class="capital-placeholder" id="capitalPlaceholder"><span aria-hidden="true">↳</span><h4>The receipt is<br>only the starting point.</h4><p>First establish the statutory gain. Then place its taxable part above your other income, subject to the applicable ceiling.</p><p>Use the age-60 example to see why “25% on every gain” can overstate the component.</p></div><div id="capitalResult" class="capital-card" aria-live="polite" hidden></div></div></div></section><details class="capital-sources"><summary>Source versions, printed discrepancies and remaining checks</summary><p><a href="legal/income-tax-ordinance-btl.pdf#page=89" target="_blank" rel="noopener">Official-hosted ordinance · pp.89–100 ↗</a> supplies definitions, rates and the special-event rules. Complete regulations, historical transitions, treaty/judgment and effective-date review remain pending.</p><p><a href="${GUIDE}#page=48" target="_blank" rel="noopener">Tax Authority 2025 annual guide · PDF pp.48–50 ↗</a> explains nominal/inflation/real gains, ceilings, age-60 bands, replacement basis and reporting. These are 2025 instructions used with separately verified 2026 statutory bands; no current-year filing form or deadline is inferred.</p><p><a href="${FORM}" target="_blank" rel="noopener">Actual 2025 Form 1399י · revised January 2026 ↗</a> retains stale printed row references after the new row 23, including row 24’s formula and older 22א references. MAS preserves that source and uses independent statutory arithmetic; it does not automatically map fields or fill the form. The dedicated service still lists older form versions. For the 20% unindexed-debt branch, MAS requires independently verified section 91(b)(3) rate status; it does not automatically import the securities twelve-month wording into that distinct branch.</p><p>A loss notification and annual electronic transmission are different duties. The guide’s statement about not electronically transmitting a loss must not be read as a blanket exemption from reporting the disposal.</p><p>Section 92A’s structured introduction says July 2017 while the official PDF footnote says July 2016; the qualifying investment window and temporary provision end are separate. Repealed 100C–100E slots are preserved from the structured source although the nearby PDF does not separately print them. The structured 101A authorization list also contains a repurchase paragraph (13) not separately printed in the reference PDF’s list ending at (12). Revaluation-distribution activation, this list discrepancy, historic listing elections and exit/treaty treatment require their own reconciliation.</p><p>Examples here are constructed. Historical section 96 cases in the 2007 instruction use earlier dates and rates and are not current-year fixtures. MAS collects no asset documents and submits no notice, election, tax return or payment.</p></details>`;$('panel-investments').append(e);
 bindRepoReference();
 bindInventoryEntryPanel();
 $('capitalRdDate').addEventListener('input',showRdDate);
 const fundForm=$('fundStatusChangeForm'),fundResult=$('fundStatusChangeResult');
 fundForm.addEventListener('input',event=>{
  if(event.target.name!=='confirmed')fundForm.elements.confirmed.checked=false;
  fundResult.hidden=true;
  fundResult.textContent='';
 });
 fundForm.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(fundForm);
  const r=fundStatusChangeDates({...Object.fromEntries(data),confirmed:data.has('confirmed')});
  fundResult.textContent=r.status==='reference'
   ? 'Deemed sale and receipt date: '+r.deemedSaleDate+'. Manager’s 30-day payment reference: '+r.paymentReference+'.'+(r.comparison?' The recorded payment was '+r.comparison+' that date.':'')
   : 'Check the notice and payment dates. The payment date must be on or after the deemed sale date.';
  fundResult.hidden=false;
 });
 const exitForm=$('capitalExitForm'),exitResult=$('capitalExitResult'),exitShare=$('capitalExitShare');
 const exitTax=$('capitalExitTax'),exitDownload=$('capitalExitDownload');
 const departureDownload=$('capitalDepartureDownload');
 const exitSource='https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=98';
 let exitRows=null,departureRows=null;
 const clearExit=()=>{
  exitRows=null;
  exitDownload.hidden=true;
  exitResult.textContent='';
  exitShare.hidden=true;
  exitTax.hidden=true;
  exitTax.textContent='';
 };
 const exitRoute=$('capitalExitRoute');
 const exitDateFields=['capitalExitCessationDate','capitalExitAcquisitionDate','capitalExitActualDate'].map($);
 const applyExitDays=$('capitalExitApplyDays');
 let copiedExitDates=null;
 const departureForm=$('capitalDepartureForm'),departureResult=$('capitalDepartureResult');
 const clearDeparture=()=>{
  departureRows=null;
  departureDownload.hidden=true;
  departureResult.textContent='';
 };
 const readExitDates=()=>{
  const [cessationDate,acquisitionDate,saleDate]=exitDateFields.map(field=>field.value);
  const periods=exitHoldingPeriods({cessationDate,acquisitionDate,saleDate});
  return periods&&{cessationDate,acquisitionDate,saleDate,...periods};
 };
 const showExitDates=()=>{
  const dates=readExitDates();
  const hasCounts=dates?.totalDays!==undefined;
  applyExitDays.hidden=!hasCounts||exitRoute.value!=='deferred';
  $('capitalExitDateResult').textContent=dates
   ?`Deemed sale date ${dates.deemedSaleDate}.${hasCounts?` ${dates.daysToExit} elapsed days to cessation and ${dates.totalDays} to actual sale.`:''}`
   :exitDateFields.some(field=>field.value||field.validity.badInput)
    ?'Enter the cessation date alone, or all three dates with acquisition before cessation and actual sale after cessation.'
    :'Enter the verified cessation date.';
 };
 exitDateFields.forEach(field=>field.addEventListener('input',()=>{
  if(field===exitDateFields[0]){
   $('capitalDepartureVerified').checked=false;
   clearDeparture();
  }
  if(copiedExitDates){
   $('capitalExitBefore').value='';
   $('capitalExitTotal').value='';
   $('capitalExitVerified').checked=false;
   copiedExitDates=null;
   clearExit();
  }
  showExitDates();
 }));
 applyExitDays.addEventListener('click',()=>{
  const dates=readExitDates();
  if(dates?.totalDays===undefined||exitRoute.value!=='deferred')return;
  $('capitalExitBefore').value=dates.daysToExit;
  $('capitalExitTotal').value=dates.totalDays;
  $('capitalExitVerified').checked=false;
  copiedExitDates=dates;
  clearExit();
  exitResult.textContent='Holding days copied. Check the counts and confirm the deferred route.';
 });
 $('capitalDepartureExample').addEventListener('click',()=>{
  departureForm.reset();
  $('capitalDepartureValue').value=180000;
  $('capitalDepartureCost').value=100000;
  $('capitalDepartureAdjusted').value=120000;
  departureResult.textContent='Example loaded. Confirm the figures to run the calculation.';
 });
 departureForm.addEventListener('reset',clearDeparture);
 departureForm.addEventListener('input',event=>{
  clearDeparture();
  if(event.target.id!=='capitalDepartureVerified')$('capitalDepartureVerified').checked=false;
 });
 departureForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(exitRoute.value!=='departure')return;
  clearDeparture();
  const inputs={
   deemedConsideration:num('capitalDepartureValue'),
   remainingCost:num('capitalDepartureCost'),
   adjustedRemainingCost:num('capitalDepartureAdjusted'),
   recordsVerified:$('capitalDepartureVerified').checked
  };
  const result=departureGain(inputs);
  if(!result){
   departureResult.textContent='Verify the figures and enter an adjusted cost at least as high as original cost.';
   return;
  }
  departureResult.textContent=result.nominalLoss
   ?`Arithmetic shortfall ${fmt(result.nominalLoss)}. Check whether tax law recognizes a loss in your case.`
   :`Nominal gain ${fmt(result.nominalGain)} − inflation component ${fmt(result.inflation)} = ${fmt(result.realGain)} real gain before offsets and tax.`;
  const cessationDate=exitDateFields[0].value;
  const dates=exitHoldingPeriods({cessationDate});
  departureRows=[
   ['MAS departure gain','§100א(a)'],
   ...(dates?[['Residence cessation date supplied',cessationDate],['Deemed sale date',dates.deemedSaleDate]]:[]),
   ['Deemed consideration (₪)',inputs.deemedConsideration],
   ['Remaining original cost (₪)',inputs.remainingCost],
   ['Adjusted remaining cost (₪)',inputs.adjustedRemainingCost],
   ['Nominal gain (₪)',result.nominalGain],['Inflation component (₪)',result.inflation],
   ['Real gain before offsets (₪)',result.realGain],['Arithmetic shortfall (₪)',result.nominalLoss],
   ['Scope','One ordinary asset using supplied deemed-sale figures. Loss recognition, offsets and tax require separate review.'],
   ['Ordinance',exitSource]
  ];
  departureDownload.hidden=false;
 });
 departureDownload.addEventListener('click',()=>{
  if(departureRows&&exitRoute.value==='departure')download('MAS-exit-tax-departure.csv',departureRows);
 });
 exitRoute.addEventListener('change',()=>{
  showExitDates();
  exitForm.reset();
  departureForm.reset();
  for(const [route,id] of Object.entries({deferred:'capitalExitDeferred',departure:'capitalExitDeparture',realization:'capitalExitRealization',pending:'capitalExitPending'})){
   $(id).hidden=exitRoute.value!==route;
  }
 });
 $('capitalExitExample').addEventListener('click',()=>{
  exitForm.reset();
  $('capitalExitRealGain').value=120000;
  $('capitalExitBefore').value=600;
  $('capitalExitTotal').value=900;
  exitResult.textContent='Example loaded. Tick the box to confirm the deferred route for this illustration.';
 });
 exitForm.addEventListener('input',event=>{
  clearExit();
  if(['capitalExitBefore','capitalExitTotal'].includes(event.target.id))copiedExitDates=null;
  if(event.target.id!=='capitalExitVerified')$('capitalExitVerified').checked=false;
 });
 exitForm.addEventListener('reset',()=>{
  copiedExitDates=null;
  clearExit();
 });
 exitForm.addEventListener('submit',event=>{
  event.preventDefault();
  const before=num('capitalExitBefore'),total=num('capitalExitTotal'),gain=num('capitalExitRealGain');
  if(exitRoute.value!=='deferred')return;
  clearExit();
  const rate=$('capitalExitRate').value===''?undefined:num('capitalExitRate');
  const result=deferredExitGain({realGain:gain,daysToExit:before,totalDays:total,routeVerified:$('capitalExitVerified').checked,verifiedRatePercent:rate});
  exitResult.textContent=result
   ?`${fmt(gain)} × ${before.toLocaleString('en-IL')} ÷ ${total.toLocaleString('en-IL')} = ${fmt(result.taxableGain)} of real gain in the deferred calculation.`
   :'Enter valid holding periods. The total must be longer than the period before residence ceased.';
  exitShare.hidden=!result;
  if(result){
   $('capitalExitMeter').value=result.share;
   $('capitalExitPercent').textContent=result.share.toLocaleString('en-IL',{style:'percent',maximumFractionDigits:2});
   if(result.taxComponent!==undefined){
    exitTax.textContent=`${fmt(result.taxableGain)} × ${rate}% = ${fmt(result.taxComponent)} in tax before other adjustments.`;
    exitTax.hidden=false;
   }
   exitRows=[
    ['MAS deferred exit calculation','§100א(b) and (d)'],
    ['Holding-day source',copiedExitDates?'Elapsed days from supplied dates':'Manually entered counts'],
    ...(copiedExitDates?[
     ['Tax acquisition date',copiedExitDates.acquisitionDate],
     ['Residence cessation date',copiedExitDates.cessationDate],
     ['Deemed sale date',copiedExitDates.deemedSaleDate],
     ['Actual sale date',copiedExitDates.saleDate]
    ]:[]),
    ['Real gain at actual sale (₪)',gain],['Holding days to cessation of residence',before],['Total holding days to actual sale',total],
    ['Holding-period share (fraction)',result.share],['Apportioned real gain (₪)',result.taxableGain],
    ['Verified rate (%)',rate??'Not supplied'],['Tax component (₪)',result.taxComponent??'Not calculated'],
    ['Scope','One verified deferred sale. Tax component is before credits, additional tax, interest and indexation.'],
    ['Ordinance',exitSource]
   ];
   exitDownload.hidden=false;
  }
 });
 exitDownload.addEventListener('click',()=>{
  if(exitRows&&exitRoute.value==='deferred')download('MAS-exit-tax-deferred.csv',exitRows);
 });
 const digitalForm = $('digitalPaymentSaleForm');
 const digitalResult = $('digitalPaymentSaleResult');
 const clearDigitalResult = () => { digitalResult.hidden = true; digitalResult.textContent = ''; };
 digitalForm.addEventListener('input', event => {
  if (event.target !== digitalForm.elements.confirmed) digitalForm.elements.confirmed.checked = false;
  clearDigitalResult();
 });
 digitalForm.addEventListener('reset', clearDigitalResult);
 digitalForm.addEventListener('submit', event => {
  event.preventDefault();
  const {saleDate, filedOn, confirmed} = digitalForm.elements;
  const plan = digitalPaymentSaleDates({saleDate:saleDate.value, filedOn:filedOn.value, confirmed:confirmed.checked});
  if (!plan || plan.comparison === 'check-filing-date') {
   digitalResult.textContent = 'Check the dates. Filing cannot precede the disposal.';
  } else {
   const label = new Intl.DateTimeFormat('en-IL', {dateStyle:'long', timeZone:'UTC'}).format(new Date(plan.reference + 'T00:00:00Z'));
   const comparison = plan.comparison ? ' Your filing date falls ' + plan.comparison + ' this reference.' : '';
   digitalResult.textContent = '30-day calendar reference: ' + label + '.' + comparison + ' Verify any applicable final-day rule or extension.';
  }
  digitalResult.hidden = false;
 });
 $('capitalTopic').addEventListener('change',()=>{setCapitalTopic($('capitalTopic').value);history.replaceState(null,'','#investments/capital/'+$('capitalTopic').value);});$('capitalChecks').addEventListener('change',()=>{$('capitalProgress').textContent=$('capitalChecks').querySelectorAll('input:checked').length+' of 3 evidence checkpoints reviewed';});$('capitalNotes').addEventListener('click',()=>{const t=CAPITAL_ROUTES[$('capitalTopic').value];download('MAS-capital-gains-preparation.csv',[['MAS capital-gains preparation','No classification, valuation, election, filing, deadline or final tax'],['Path',t.title],['Framework',t.intro],...t.checks.map((s,i)=>['Evidence '+(i+1),$('capitalChecks').querySelectorAll('input')[i].checked?'Reviewed':'Not reviewed',s]),['Next',t.next],['Statutory section',t.section],...(t.sources??[]),['Official guide',GUIDE]]);});$('capitalExample').addEventListener('click',()=>loadExample());$('capitalAgeExample').addEventListener('click',()=>loadExample(true));$('capitalDebtExample').addEventListener('click',()=>loadExample(false,true));$('capitalKind').addEventListener('change',kind);$('capitalForm').addEventListener('input',event=>{if(!['capitalRecords','capitalScope'].includes(event.target.id))unconfirm();else clear();validate();});$('capitalForm').addEventListener('reset',()=>{clear();setTimeout(kind,0);});
 $('capitalForm').addEventListener('submit',event=>{event.preventDefault();validate();if(!$('capitalForm').reportValidity())return;const k=$('capitalKind').value;current=ordinaryDisposal({year:2026,kind:k,grossValue:num('capitalGross'),sellingExpenses:num('capitalExpenses'),remainingCost:num('capitalCost'),adjustedRemainingCost:k==='debt'?undefined:num('capitalAdjusted'),lossUsed:num('capitalLoss'),otherOrdinaryIncome:num('capitalOther'),age60:$('capitalAge').value==='yes',substantial:k==='ordinary'?false:$('capitalSubstantial').value==='yes',recordsVerified:$('capitalRecords').checked,scopeVerified:$('capitalScope').checked});const r=current;$('capitalResult').innerHTML=`<span class="eyebrow">2026 / ORDINARY COMPONENT BEFORE PERSONAL RELIEF</span><h4>The taxable slice, with its ceiling.</h4><strong class="capital-amount">${fmt(r.taxComponent)}</strong><p>Rate component before personal credits, foreign credits, spreading and additional tax. This is not final annual tax or an advance demand.</p><dl class="capital-breakdown"><div><dt>Net statutory consideration</dt><dd>${fmt(r.consideration)}</dd></div><div><dt>Remaining original cost</dt><dd>${fmt(r.remainingCost)}</dd></div><div><dt>${r.nominalLoss?'Arithmetic nominal loss · not certified':'Positive nominal gain'}</dt><dd>${fmt(r.nominalLoss||r.nominalGain)}</dd></div><div><dt>Exempt inflation component</dt><dd>${fmt(r.inflation)}</dd></div><div><dt>Real gain before loss used</dt><dd>${fmt(r.realGain)}</dd></div><div><dt>Verified permissible loss used</dt><dd>${fmt(r.lossUsed)}</dd></div><div><dt>Taxable real-gain component</dt><dd>${fmt(r.taxableRealGain)}</dd></div></dl>${r.nominalGain?`<div class="capital-stack" role="img" aria-label="Nominal gain ${fmt(r.nominalGain)}: real ${fmt(r.realGain)}, inflation ${fmt(r.inflation)}"><i style="width:${r.realGain/r.nominalGain*100}%"></i><b style="width:${r.inflation/r.nominalGain*100}%"></b></div><p class="field-help">Green = real gain before the loss input; gold = exempt inflation. Specified unindexed debt treats all gain as real.</p>`:''}<h5>Placed above ${fmt(r.otherOrdinaryIncome)} other ordinary income</h5><p class="field-help">Verified ceiling: ${Math.round(r.ceiling*100)}%. ${r.age60?'Age-60 lower starting bands apply.':'Unearned-income 31% floor applies before the lower capital ceiling.'}</p><div class="capital-bands">${r.bands.length?r.bands.map(b=>`<div><span>${fmt(b.base)} × ${Math.round(b.rate*100)}%</span><strong>${fmt(b.tax)}</strong></div>`).join(''):'<p>No positive taxable real-gain slice in this component.</p>'}</div><p class="notice">No eligibility, certified loss/carry-forward, actual withholding, advance, additional tax, final annual bill or refund is determined. Reconcile all income, relief, paid tax and reporting separately.</p><div class="inline-actions"><button type="button" id="capitalDownload" class="button secondary">↓ Download this component</button><a href="#investments/surcharge">Review additional-tax layers →</a><a href="#forms/investor">Find reporting forms →</a></div>`;$('capitalResult').hidden=false;$('capitalPlaceholder').hidden=true;$('capitalStatus').textContent='Component updated. No tax form, election or payment has been submitted.';const h=$('capitalResult').querySelector('h4');h.tabIndex=-1;h.focus({preventScroll:true});$('capitalResult').scrollIntoView({behavior:'instant',block:'start'});});e.addEventListener('click',event=>{if(!event.target.closest('#capitalDownload')||!current)return;const r=current;download('MAS-2026-ordinary-capital-component.csv',[['MAS ordinary capital-disposal component','Not classification, certified loss, form mapping, advance, final annual tax or refund'],...Object.entries(r).filter(([k])=>k!=='bands').map(([k,v])=>[k,v===null?'Not calculated':v]),['Annual band from','Annual band to','Gain slice','Statutory band rate','Applicable age/floor reference rate','Capped component rate','Component'],...r.bands.map(b=>[b.from,b.to===Infinity?'No ceiling':b.to,b.base,b.ordinaryRate,b.referenceRate,b.rate,b.tax]),['Scope','One verified original acquisition on or after 1 January 2012 ordinary 2026 resident-individual event; independent full bases/loss/rate facts; no declining index, special regime, historic split, personal/foreign credits, spreading, withholding, additional tax or final assessment'],['Statute','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=89'],['Official guide',GUIDE+'#page=48'],['Form source discrepancy','2025Form1399 revisedJan2026 has stale row references; no automated field mapping']]);});kind();setCapitalTopic();}
