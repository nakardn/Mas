import {downloadBlob} from './localized-download.mjs';
import {SPECIAL_ROUTES} from './special-routes.mjs';
import {lowIncomeWithdrawal,WITHDRAWAL_SERVICE} from './withdrawal-component.mjs';
import {csv} from './exports.mjs';
import {equityRechargeSplit} from './employee-equity.mjs';
import {LOAN_EXCEPTION_CONDITIONS,internationalLoanReference,internationalLoanTaxReference} from './international-loan.mjs';
import {INVENTORY_EVENTS,RENTAL_INVENTORY_EVENTS,RENTAL_RESALE_LAWS,INSTITUTIONAL_RATE_PERIODS,inventoryValuation,rentalResaleBasis,institutionalRentalTax,institutionalDepreciationOffset,diamondInventoryValue,perpetualDiamondCost} from './inventory-valuation.mjs';
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
let result=null;
function diamondCostPanel(){
 return `<details id="diamondCostPanel" class="special-card" hidden>
  <summary>Calculate cost for a pool of similar diamonds</summary>
  <p>Use this when you cannot identify the cost of each stone. Enter opening stock and subsequent movements in the order recorded, using the same quantity unit throughout. Use the cost method applied consistently to inventory of similar nature and use.</p>
  <form id="diamondCostForm">
   <label>Cost method<select name="method">
    <option value="fifo">First in, first out (FIFO)</option>
    <option value="average">Moving weighted average</option>
   </select></label>
   <div data-diamond-movements></div>
   <div class="inline-actions"><button type="button" class="button secondary" data-diamond-add>Add a movement</button>
    <button type="button" class="text-button" data-diamond-example>Load a worked illustration</button></div>
   <label class="check"><input name="verified" type="checkbox" required><span>I verified the pool, the order of movements and the method used in the inventory records.</span></label>
   <button class="button secondary" type="submit">Trace the inventory cost</button><div role="status"></div>
  </form>
  <p><a href="./legal/evidence/followup-diamond-gazette7954.pdf#page=1">Read regulations 2 and 5</a> · <a href="./legal/evidence/followup-diamond-gazette7954.pdf#page=2">Read the 2019 application rule</a></p>
 </details>`;
}
function bindDiamondCostPanel(){
 const form=$('diamondCostForm'),f=form.elements,rows=form.querySelector('[data-diamond-movements]');
 const add=form.querySelector('[data-diamond-add]'),output=form.querySelector('[role="status"]');
 function clear(){
  f.verified.checked=false;
  output.replaceChildren();
 }
 function sync(){
  add.disabled=rows.children.length>=100;
  [...rows.children].forEach((row,index)=>{
   row.querySelector('legend').textContent='Movement '+(index+1);
   const issue=row.querySelector('select').value==='issue',cost=row.querySelector('[data-diamond-cost]');
   cost.hidden=cost.querySelector('input').disabled=issue;
   row.querySelector('button').disabled=rows.children.length===1;
  });
 }
 function addRow(kind='receipt',quantity='',cost=''){
  const row=document.createElement('fieldset');
  row.innerHTML=`<legend></legend><label>Movement type<select><option value="receipt">Opening stock or receipt</option><option value="issue">Stock issued</option></select></label>
   <label>Quantity<input data-diamond-quantity type="number" min="0.001" max="1000000" step="0.001" required></label>
   <label data-diamond-cost>Total inventory cost for this receipt (₪)<input type="number" min="0" max="1000000000" step="0.01" required></label>
   <button class="text-button" type="button">Remove movement</button>`;
  row.querySelector('select').value=kind;
  row.querySelector('[data-diamond-quantity]').value=quantity;
  row.querySelector('[data-diamond-cost] input').value=cost;
  row.querySelector('button').addEventListener('click',()=>{
   row.remove();sync();clear();add.focus();
  });
  rows.append(row);
  return row;
 }
 add.addEventListener('click',()=>{const row=addRow();sync();clear();row.querySelector('select').focus();});
 form.querySelector('[data-diamond-example]').addEventListener('click',()=>{
  rows.replaceChildren();
  for(const data of [['receipt',10,1000],['issue',4],['receipt',4,700],['issue',3]])addRow(...data);
  sync();clear();
 });
 form.addEventListener('input',event=>{
  if(event.target!==f.verified)clear();else output.replaceChildren();
  sync();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const movements=[...rows.children].map(row=>({kind:row.querySelector('select').value,
    quantity:row.querySelector('[data-diamond-quantity]').valueAsNumber,cost:row.querySelector('[data-diamond-cost] input').valueAsNumber}));
   const r=perpetualDiamondCost({method:f.method.value,movements,verified:f.verified.checked});
   output.innerHTML=`<dl><dt>Stock remaining</dt><dd>${r.closingQuantity}</dd><dt>Remaining cost</dt><dd>${fmt(r.closingCost)}</dd>
    <dt>Cost of stock issued</dt><dd>${fmt(r.totalIssuedCost)}</dd></dl>
    <ol>${r.rows.map(row=>`<li>${row.kind==='issue'?'Issued '+row.quantity+' at '+fmt(row.issueCost):'Received '+row.quantity} · ${row.quantityOnHand} remaining · ${fmt(row.valueOnHand)} on hand</li>`).join('')}</ol>`;
  }catch(error){output.textContent=error.message;}
 });
 addRow();sync();
}
function diamondInventoryPanel(){
 const amount=(name,label,value='')=>`<label>${label}<input name="${name}" type="number" min="0" max="1000000000" step="0.01" value="${value}"></label>`;
 return `<details id="diamondInventoryPanel" class="special-card" hidden>
  <summary>Check a year-end diamond inventory write-down</summary>
  <p>Start with the specific cost of the stone. If cost cannot be traced individually, the regulations allow a consistent perpetual FIFO or weighted-average method for similar inventory, subject to the applicable conditions. Enter the verified cost from your records.</p>
  <form id="diamondInventoryForm">
   <label>Calendar tax year<input name="year" type="number" min="2017" max="9997" step="1" value="2026" required></label>
   <label>Date acquired<input name="acquired" type="date" min="2017-01-01" required></label>
   <label>Weight in carats<input name="carats" type="number" min="0" step="any" required></label>
   ${amount('cost','Verified inventory cost (₪)')}
   <label>Year-end valuation evidence<select name="evidence">
    <option value="">No valuation evidence entered</option>
    <option value="centre">Opinion of a qualifying valuation centre</option>
    <option value="gemologist">Independent gemologist’s appraisal</option>
    <option value="other">Other independent evidence</option>
   </select></label>
   <fieldset data-diamond-values hidden disabled>
    <legend>Year-end market value before costs</legend>
    ${amount('saleEstimate','Estimated ordinary-course selling price (₪)')}
    ${amount('completionCosts','Estimated completion costs (₪)',0)}
    ${amount('saleCosts','Estimated selling costs (₪)',0)}
    <div data-diamond-list hidden>${amount('priceList','Value from the applicable listed price guide (₪)')}</div>
   </fieldset>
   <label class="check"><input name="verified" type="checkbox" required><span>I checked that these regulations apply to this stone and verified its cost, purchase date, weight and any market figures.</span></label>
   <button class="button secondary" type="submit">Check the year-end value</button><div role="status"></div>
  </form>
  <p><a href="./legal/evidence/followup-diamond-gazette7954.pdf#page=1">Read the valuation regulations</a> · <a href="./legal/evidence/followup-diamond-gazette2677.pdf#page=1">Read Amendment 244</a></p>
 </details>`;
}
function bindDiamondInventoryPanel(){
 const form=$('diamondInventoryForm'),f=form.elements,output=form.querySelector('[role="status"]');
 const values=form.querySelector('[data-diamond-values]'),list=form.querySelector('[data-diamond-list]');
 const advice={
  'under-weight':'This branch applies from one carat.',
  'held-too-short':'The 13-month reference falls after the selected year-end.',
  'evidence-review':'Supply the required valuation evidence. Above three carats, use a qualifying valuation centre or independent gemologist.',
 };
 form.addEventListener('input',event=>{
  if(event.target!==f.verified)f.verified.checked=false;
  values.hidden=values.disabled=!f.evidence.value;
  list.hidden=f.priceList.disabled=f.evidence.value!=='other';
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const r=diamondInventoryValue({year:f.year.valueAsNumber,acquired:f.acquired.value,carats:f.carats.valueAsNumber,cost:f.cost.valueAsNumber,
    evidence:f.evidence.value,saleEstimate:f.saleEstimate.valueAsNumber,completionCosts:f.completionCosts.valueAsNumber,
    saleCosts:f.saleCosts.valueAsNumber,priceList:f.priceList.valueAsNumber,verified:f.verified.checked});
   output.innerHTML=`<p>13-month calendar reference <time datetime="${r.holdingReference}">${r.holdingReference}</time>.</p>
    ${r.status==='calculated'?`<p>Market value after estimated costs and any price-guide floor <strong>${fmt(r.marketValue)}</strong>.</p>`:`<p>${advice[r.status]}</p>`}
    ${r.closingValue===null?'':`<dl><dt>Year-end inventory value</dt><dd>${fmt(r.closingValue)}</dd><dt>Write-down from cost</dt><dd>${fmt(r.allowance)}</dd></dl>`}`;
  }catch(error){output.textContent=error.message;}
 });
}
function inventoryPanel(){
 const options=entries=>Object.entries(entries).map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
 return `<section id="inventoryValuePanel" class="special-card" hidden>
  <h4>Calculate the value treated as a sale</h4>
  <p>Use the inventory and tax cost from the same event. Enter actual cash separately so you can see the difference between the transaction and its tax value.</p>
  <p><a href="#investments/capital/conversion">Check a transfer into inventory under §100 or the Real Estate Taxation Law</a>.</p>
  <form id="inventoryValueForm">
   <label>Verified inventory event<select name="event">${options(INVENTORY_EVENTS)}</select></label>
   <label>Valuation basis<select name="basis">
    <option value="market">Verified unencumbered market value</option>
    <option value="accepted-price">Agreed sale price accepted by the assessing officer</option>
    <option value="rental-cost">Verified rental-property exception · §85(d)(1)</option>
   </select></label>
   <fieldset data-inventory-basis="market">
    <legend>Market value</legend>
    <label>Value between a willing buyer and seller, free of the stated security burdens (₪)<input name="marketValue" type="number" min="0" max="1000000000" step="0.01" required></label>
   </fieldset>
   <fieldset data-inventory-basis="accepted-price" hidden disabled>
    <legend>Accepted agreed price</legend>
    <label>Accepted price (₪)<input name="agreedPrice" type="number" min="0" max="1000000000" step="0.01" required></label>
    <label class="check"><input name="priceAccepted" type="checkbox" required><span>The assessing officer accepted the price as set in good faith and unaffected by special relationships.</span></label>
    <label>Asset type<select name="land"><option value="no">Other inventory</option><option value="yes">Real property</option></select></label>
    <label class="check" data-written-price hidden><input name="writtenSale" type="checkbox" required disabled><span>The sale of the real property was made in writing.</span></label>
   </fieldset>
   <fieldset data-inventory-basis="rental-cost" hidden disabled>
    <legend>Qualifying rental property</legend>
    <label>Independently verified §85(d)(1) category<select name="rentalEvent">${options(RENTAL_INVENTORY_EVENTS)}</select></label>
    <p>Confirm the approved plan or transfer conditions. The deadline to apply under the old scheme differs from the deadline to switch an approved plan. <a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_85">Check the dates in the §85 reader</a>. Use the worksheet below for a later sale under §85(d)(2).</p>
   </fieldset>
   <label>Verified tax cost of this inventory (₪)<input name="taxCost" type="number" min="0" max="1000000000" step="0.01" required></label>
   <label>Cash actually received (₪)<input name="cash" type="number" min="0" max="1000000000" step="0.01" value="0" required></label>
   <label class="check"><input type="checkbox" name="verified" required><span>I checked the inventory, event, tax cost and valuation evidence. Any special diamond inventory treatment has been reviewed separately.</span></label>
   <button class="button secondary" type="submit">Show the inventory calculation</button>
   <div role="status"></div>
  </form>
  <p><a href="./legal/income-tax-ordinance-btl.pdf#page=85">Read §85</a> · <a href="https://www.gov.il/he/pages/income-tax-guide-open-business?chapterIndex=6">Tax Authority guide to closing a business</a></p>
 </section>`;
}
function bindInventoryPanel(){
 const form=$('inventoryValueForm'),fields=form.elements,output=form.querySelector('[role="status"]');
 const written=form.querySelector('[data-written-price]');
 form.addEventListener('input',event=>{
  if(event.target!==fields.verified)fields.verified.checked=false;
  for(const group of form.querySelectorAll('[data-inventory-basis]')){
   group.hidden=group.disabled=group.dataset.inventoryBasis!==fields.basis.value;
  }
  written.hidden=fields.writtenSale.disabled=fields.land.value!=='yes';
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const r=inventoryValuation({event:fields.event.value,basis:fields.basis.value,marketValue:fields.marketValue.valueAsNumber,
    agreedPrice:fields.agreedPrice.valueAsNumber,priceAccepted:fields.priceAccepted.checked,land:fields.land.value==='yes',
    writtenSale:fields.writtenSale.checked,rentalEvent:fields.rentalEvent.value,taxCost:fields.taxCost.valueAsNumber,
    cash:fields.cash.valueAsNumber,verified:fields.verified.checked});
   output.innerHTML=`<dl><dt>Value treated as sale proceeds</dt><dd>${fmt(r.deemedProceeds)}</dd>
    <dt>Inventory value less verified tax cost</dt><dd>${fmt(r.inventoryDifference)}</dd>
    <dt>Actual cash</dt><dd>${fmt(r.cashReceived)}</dd>
    ${r.fixedAssetBasis===null?'':`<dt>Original fixed-asset basis for §§21 and 88</dt><dd>${fmt(r.fixedAssetBasis)}</dd>`}</dl>
    <p>Use the separate applicable rules for depreciation, VAT and final business income.</p>`;
  }catch(error){output.textContent=error.message;}
 });
}
function rentalResalePanel(){
 const laws=Object.entries(RENTAL_RESALE_LAWS).map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
 return `<section id="rentalResalePanel" class="special-card" hidden>
  <details>
   <summary>Trace acquisition records for a later rental-property sale · §85(d)(2)</summary>
   <p>When the rule applies, the seller uses the acquisition day and value that would have applied if the person who transferred the property had made this same sale. This can cover a building still under construction. For a partial sale, use the records for the exact interest sold.</p>
   <form id="rentalResaleForm">
    <label>Property sold<select name="asset">
     <option value="">Choose the property type</option>
     <option value="building">Building, including one under construction</option>
     <option value="lot-with-building">Land with a building, including one under construction</option>
     <option value="bare-lot">Land without a building</option>
    </select></label>
    <label>Law applicable to the later sale<select name="law">
     <option value="">Applicability still needs review</option>
     ${laws}
     <option value="other">Another law, with none of the listed provisions applicable</option>
    </select></label>
    <fieldset hidden disabled>
     <legend>Acquisition records for the interest sold</legend>
     <label>Interest sold<select name="interest"><option value="whole">Whole property</option><option value="part">Part of the property</option></select></label>
     <label>Date of the later sale<input name="saleDate" type="date" min="0001-01-01" max="9999-12-31" required></label>
     <label>Acquisition day that would apply to the transferor<input name="basisDate" type="date" min="0001-01-01" max="9999-12-31" required></label>
     <label>Acquisition value that would apply to the transferor (₪)<input name="basisValue" type="number" min="0" max="1000000000" step="0.01" required></label>
     <label>Sale value for the same interest (₪, optional)<input name="saleValue" type="number" min="0" max="1000000000" step="0.01"></label>
     <label class="check"><input name="records" type="checkbox" required><span>I verified that §85(d)(1) applied before this sale, the seller received the property in those circumstances, and the transferor’s acquisition records apply to the same interest under the selected law.</span></label>
    </fieldset>
    <button class="button secondary" type="submit">Check the acquisition records</button>
    <div role="status"></div>
   </form>
   <p><a href="./legal/income-tax-ordinance-btl.pdf#page=85">Read §85(d)(2)</a> · <a href="https://www.gov.il/he/service/real-estate-tax-7000">Tax Authority real-estate reporting forms</a></p>
  </details>
 </section>`;
}
function bindRentalResalePanel(){
 const form=$('rentalResaleForm'),fields=form.elements,output=form.querySelector('[role="status"]');
 const records=form.querySelector('fieldset');
 const refresh=()=>{
  const ready=['building','lot-with-building'].includes(fields.asset.value)&&Object.hasOwn(RENTAL_RESALE_LAWS,fields.law.value);
  records.hidden=records.disabled=!ready;
  output.replaceChildren();
 };
 form.addEventListener('input',event=>{
  if(event.target!==fields.records) fields.records.checked=false;
  refresh();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const r=rentalResaleBasis({asset:fields.asset.value,law:fields.law.value,interest:fields.interest.value,
    saleDate:fields.saleDate.value,basisDate:fields.basisDate.value,basisValue:fields.basisValue.valueAsNumber,
    saleValue:fields.saleValue.value===''?null:fields.saleValue.valueAsNumber,verified:fields.records.checked});
   if(r.status==='review'){
    output.textContent='Check the property type, applicable law and earlier §85(d)(1) treatment before using the carryover rule.';
    return;
   }
   if(r.status==='outside'){
    output.textContent='The selected facts fall outside §85(d)(2). Confirm the acquisition day and value under the law that governs this sale.';
    return;
   }
   output.innerHTML=`<dl><dt>Interest sold</dt><dd>${r.interest==='part'?'Part of the property':'Whole property'}</dd>
    <dt>Later sale date</dt><dd><time datetime="${r.saleDate}">${r.saleDate}</time></dd>
    <dt>Acquisition day carried forward</dt><dd><time datetime="${r.basisDate}">${r.basisDate}</time></dd>
    <dt>Acquisition value carried forward</dt><dd>${fmt(r.basisValue)}</dd>
    ${r.nominalDifference===null?'':`<dt>Sale value less acquisition value, before adjustments</dt><dd>${fmt(r.nominalDifference)}</dd>`}</dl>
    <p>The reporting calculation still needs the applicable expenses, adjustments, exemptions and tax rates.</p>`;
  }catch(error){output.textContent=error.message;}
 });
}
function institutionalRentalPanel(){
 const periods=INSTITUTIONAL_RATE_PERIODS.map(({label},i)=>`<option value="${i}">${label}</option>`).join('');
 const rows=INSTITUTIONAL_RATE_PERIODS.map(({label,individual,company})=>`<tr><th scope="row">${label}</th><td>${individual}%</td><td>${company}%</td></tr>`).join('');
 return `<section id="institutionalRentalPanel" class="special-card" hidden>
  <details>
   <summary>Calculate tax on approved institutional rental income or a sale</summary>
   <p>Use one amount from an approved institutional-rental plan under Chapter Seven 1. The rates apply to qualifying taxable income, after any deductions or adjustments that are part of establishing that amount.</p>
   <table class="special-rating-table">
    <caption>Rates when the applicable rental and holding conditions are met</caption>
    <thead><tr><th scope="col">Statutory rate starts</th><th scope="col">Individual</th><th scope="col">Company</th></tr></thead>
    <tbody>${rows}</tbody>
   </table>
   <p>The first date usually comes from completion of the building for the builder or acquisition for a continuing lessor. A qualifying switch from the old scheme can use the date the Authority received the election notice.</p>
   <form id="institutionalRentalForm">
    <label>Income type<select name="kind"><option value="rent">Qualifying rent</option><option value="sale">Qualifying apartment sale</option><option value="dividend">Qualifying dividend paid from after-tax profit</option></select></label>
    <fieldset data-rental-income>
     <legend>Rent or sale rate</legend>
     <label>Income is taxable under<select name="taxpayer"><option value="individual">§121 · Individual rates</option><option value="company">§126 · Company rates</option></select></label>
     <label>Applicable plan treatment<select name="tender"><option value="ordinary">Standard institutional-rental rates</option><option value="tender">Verified state-tender transition under §68(a)</option></select></label>
     <label data-rental-period>Verified rate tier<select name="period" required><option value="">Choose the tier that applies</option>${periods}</select></label>
     <p>Check the applicable tax year, qualifying rental periods and minimum holding period. A sale can qualify for a different tier from rent in the same period. Use the Tax Authority’s sale column and the applicable conditions for the actual sale.</p>
    </fieldset>
    <p data-rental-dividend hidden>Use the actual dividend paid from qualifying rental or sale income after the tax on that income. The dividend rate in §53C(d2) is 20%.</p>
    <label><span data-rental-taxable>Qualifying taxable amount (₪)</span><input type="number" name="taxable" min="0" max="1000000000" step="0.01" required></label>
    <label class="check"><input type="checkbox" name="records" required><span data-rental-confirmation>I verified the approved plan, taxable amount, and applicable rental, holding and rate conditions.</span></label>
    <button class="button secondary" type="submit">Calculate this tax component</button>
    <div role="status"></div>
   </form>
   <p><a href="./legal/evidence/followup-rental-gazette2933.pdf#page=167">Read §53C(d1)–(d2)</a> · <a href="./legal/evidence/followup-rental-gazette2933.pdf#page=169">Read the §68(a) tender transition</a> · <a href="./legal/evidence/followup-institutional-rent-circular-05-2025.pdf#page=5">Compare the Tax Authority’s rent and sale table</a></p>
  </details>
 </section>`;
}
function bindInstitutionalRentalPanel(){
 const form=$('institutionalRentalForm'),fields=form.elements,output=form.querySelector('[role="status"]');
 const income=form.querySelector('[data-rental-income]'),period=form.querySelector('[data-rental-period]');
 const dividendNote=form.querySelector('[data-rental-dividend]'),amount=form.querySelector('[data-rental-taxable]');
 const confirmation=form.querySelector('[data-rental-confirmation]');
 form.addEventListener('input',event=>{
  if(event.target!==fields.records) fields.records.checked=false;
  const dividend=fields.kind.value==='dividend';
  income.hidden=income.disabled=dividend;
  period.hidden=fields.period.disabled=dividend||fields.tender.value==='tender';
  dividendNote.hidden=!dividend;
  amount.textContent=dividend?'Qualifying dividend paid (₪)':'Qualifying taxable amount (₪)';
  confirmation.textContent=dividend?'I verified the dividend was paid from qualifying income after the tax on that income.':
   'I verified the approved plan, taxable amount, and applicable rental, holding and rate conditions for the selected treatment.';
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const {rate,tax}=institutionalRentalTax({kind:fields.kind.value,taxpayer:fields.taxpayer.value,
    period:fields.period.value===''?null:Number(fields.period.value),tender:fields.tender.value==='tender',
    taxable:fields.taxable.valueAsNumber,verified:fields.records.checked});
   output.innerHTML=`<dl><dt>Rate on this amount</dt><dd>${rate}%</dd><dt>Tax component</dt><dd>${fmt(tax)}</dd></dl>
    <p>Use this component in the full calculation for the taxpayer, with any applicable additional tax, credits or taxes on the transaction.</p>`;
  }catch(error){output.textContent=error.message;}
 });
}
function institutionalDepreciationPanel(){
 const amount=(name,label,value='')=>`<label>${label} (₪)<input name="${name}" type="number" min="0" max="1000000000" step="0.01" value="${value}" required></label>`;
 return `<section id="institutionalDepreciationPanel" class="special-card" hidden>
  <details>
   <summary>Check an institutional-rental depreciation loss against other income</summary>
   <p>Depreciation is a deduction for the cost of a building over time. If the allowed depreciation exceeds this building’s taxable income, the excess is a loss from depreciation. Enter the income and depreciation for one building in the year the loss arose.</p>
   <form id="institutionalDepreciationForm">
    <label>Verified status at the time of the offset<select name="phase">
     <option value="restricted">Fewer than five years since the start of rental</option>
     <option value="after">At least five years since the start of rental</option>
    </select></label>
    ${amount('income','Taxable income from this building before depreciation')}
    ${amount('depreciation','Verified depreciation for this building')}
    <fieldset data-depreciation-phase="restricted">
     <legend>During the first five years</legend>
     <p>Use available taxable income from other approved institutional-rental buildings of the same taxpayer after their own deductions. Keep ordinary rentals, the old rental scheme, salary and other income out of this offset.</p>
     ${amount('otherInstitutionalIncome','Available taxable income from other institutional-rental buildings','0')}
    </fieldset>
    <fieldset data-depreciation-phase="after" hidden disabled>
     <legend>Once five years have elapsed</legend>
     <p>Review the remaining depreciation loss under §28. Include earlier offsets you have already made against this same loss, so they aren’t counted twice.</p>
     ${amount('priorUsed','Earlier offsets of this loss, excluding the §28 amount below','0')}
     ${amount('section28Used','Verified excess used under §28, or zero if none','0')}
     <p><a href="#learn/losses">Open the §28 loss guidance</a></p>
    </fieldset>
    <label class="check"><input name="records" type="checkbox" required><span>I verified the plan, the start of rental, the allowable depreciation and the amounts for this taxpayer. Each amount is counted once.</span></label>
    <button class="button secondary" type="submit">Show the deduction and loss</button>
    <div role="status"></div>
   </form>
   <p>Keep the unused amount and any §28 offset in the building’s sale records. Whether depreciation reduces the acquisition cost on sale depends on how it was used.</p>
   <p><a href="./legal/evidence/followup-rental-gazette2933.pdf#page=169">Read the amendment to §53C(e)</a> · <a href="./legal/evidence/followup-institutional-rent-circular-05-2025.pdf#page=6">Read the Tax Authority’s depreciation guidance</a> · <a href="./legal/income-tax-ordinance-btl.pdf#page=38">Read Ordinance §28</a></p>
  </details>
 </section>`;
}
function bindInstitutionalDepreciationPanel(){
 const form=$('institutionalDepreciationForm'),fields=form.elements,output=form.querySelector('[role="status"]');
 const phases=form.querySelectorAll('[data-depreciation-phase]');
 form.addEventListener('input',event=>{
  if(event.target!==fields.records) fields.records.checked=false;
  for(const group of phases) group.hidden=group.disabled=group.dataset.depreciationPhase!==fields.phase.value;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const r=institutionalDepreciationOffset({phase:fields.phase.value,income:fields.income.valueAsNumber,
    depreciation:fields.depreciation.valueAsNumber,otherInstitutionalIncome:fields.otherInstitutionalIncome.valueAsNumber,
    priorUsed:fields.priorUsed.valueAsNumber,section28Used:fields.section28Used.valueAsNumber,verified:fields.records.checked});
   output.innerHTML=`<dl><dt>Depreciation deducted against this building’s income</dt><dd>${fmt(r.ownDeduction)}</dd>
    <dt>This building’s taxable income after this deduction</dt><dd>${fmt(r.taxableAfterDeduction)}</dd>
    <dt>Depreciation loss before offset</dt><dd>${fmt(r.excess)}</dd>
    ${fields.phase.value==='after'?`<dt>Earlier offsets of this loss</dt><dd>${fmt(r.priorUsed)}</dd>`:''}
    <dt>${fields.phase.value==='restricted'?'Offset against other institutional-rental income':'Verified offset under §28'}</dt><dd>${fmt(r.allowedOffset)}</dd>
    <dt>Unused depreciation loss in this worksheet</dt><dd>${fmt(r.remaining)}</dd></dl>`;
  }catch(error){output.textContent=error.message;}
 });
}
const rechargeQuestions={
 vested:'Have the relevant awards vested, with no remaining work condition?',
 accountingValue:'Does the identified payment match the documented accounting value for those awards?',
 priorAgreement:'Was the reimbursement agreement signed before those awards were granted?',
 section85aCost:'Was the identified expense included in the §85א pricing calculation?',
};
function internationalLoanPanel(){
 return `<section id="internationalLoanPanel" class="special-card" hidden>
  <h4>Check a long-term international loan and its exchange-rate result</h4>
  <p>Use this for one advance in a qualifying foreign currency and, if repaid, one full repayment with the same principal. Check the conditions before using the special reporting route on Form 1485.</p>
  <form id="internationalLoanForm">
   <label>Advance date<input name="grant" type="date" min="2011-01-01" required></label>
   <label>Full repayment date, if repaid<input name="repayment" type="date" min="2011-01-01"></label>
   <label>Loan currency<select name="currency"><option value="unknown">Unknown</option><option value="usd">US dollar</option><option value="eur">Euro</option><option value="borrower">Another foreign currency of the borrower’s tax residence</option><option value="other">Shekels or another currency</option></select></label>
   ${Object.entries(LOAN_EXCEPTION_CONDITIONS).map(([name,label])=>`<label>${label}<select name="${name}">
    <option value="unknown">Unknown</option><option value="yes">Yes</option><option value="no">No</option>
   </select></label>`).join('')}
   <fieldset data-loan-rates hidden disabled>
    <legend>Repayment calculation</legend>
    <label>Same principal advanced and repaid, in the loan currency<input name="principal" type="number" min="0" max="1000000000" step="any"></label>
    <label>Official representative rate at advance, in ₪ per currency unit<input name="grantRate" type="number" min="0" max="1000000000" step="any"></label>
    <label>Official representative rate at repayment, in ₪ per currency unit<input name="repaymentRate" type="number" min="0" max="1000000000" step="any"></label>
    <label>Optional tax estimate before offsets, 2024–2026<select name="lender">
     <option value="">Show the nominal result only</option>
     <option value="company">Israeli-resident company subject to ordinary corporate tax</option>
     <option value="individual">Israeli-resident individual under the unindexed-loan rules</option>
    </select></label>
    <div data-loan-company hidden>
     <label>Verified price index at advance<input name="grantIndex" type="number" min="0" step="any" disabled></label>
     <label>Verified price index at repayment<input name="repaymentIndex" type="number" min="0" step="any" disabled></label>
    </div>
    <div data-loan-individual hidden>
     <label>Applicable rate ceiling<select name="substantial" disabled><option value="no">15% · ordinary case</option><option value="yes">20% · substantial-shareholder case</option></select></label>
     <label>Lower tax bands under the age-60 rules<select name="age60" disabled><option value="no">Ordinary passive-income floors apply</option><option value="yes">Verified eligibility for the lower bands</option></select></label>
     <label>Annual taxable income below this gain (₪)<input name="otherOrdinaryIncome" type="number" min="0" step="any" value="0" disabled></label>
    </div>
   </fieldset>
   <label class="check"><input type="checkbox" name="verified" required><span>I checked the related international transaction and supplied records. Any repayment is in full. If I selected a tax estimate, I verified the lender classification and rate conditions.</span></label>
   <button class="button secondary" type="submit">Check the loan</button><div role="status"></div>
  </form>
  <p><a href="./legal/income-tax-ordinance-btl.pdf#page=86">Read §85א(ו)</a> · <a href="./legal/income-tax-ordinance-btl.pdf#page=91">Read §91</a> · <a href="./legal/evidence/followup-loan-circular13-2018.pdf#page=10">Read Circular 13/2018</a> · <a href="./legal/evidence/followup-loan-form1485.pdf">Read Form 1485</a></p>
 </section>`;
}
function bindInternationalLoanPanel(){
 const form=$('internationalLoanForm'),fields=form.elements,output=form.querySelector('[role="status"]');
 const rates=form.querySelector('[data-loan-rates]');
 form.addEventListener('input',event=>{
  if(event.target!==fields.verified)fields.verified.checked=false;
  rates.hidden=rates.disabled=!fields.repayment.value;
  for(const lender of ['company','individual']){
   const group=form.querySelector(`[data-loan-${lender}]`);
   group.hidden=fields.lender.value!==lender;
   for(const input of group.querySelectorAll('input,select'))input.disabled=group.hidden;
  }
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  output.replaceChildren();
  try{
   const conditions=Object.fromEntries(Object.keys(LOAN_EXCEPTION_CONDITIONS).map(name=>[name,fields[name].value]));
   const r=internationalLoanReference({grant:fields.grant.value,repayment:fields.repayment.value,currency:fields.currency.value,conditions,
    principal:fields.principal.valueAsNumber,grantRate:fields.grantRate.valueAsNumber,repaymentRate:fields.repaymentRate.valueAsNumber,verified:fields.verified.checked});
   const messages={
    'currency-review':'Check the currency and any separate reporting rules for this loan.',
    outside:'At least one condition fails or repayment was entered before the five-year reference. Check the ordinary pricing treatment from the advance date.',
    review:'Resolve the unknown loan conditions before using the special treatment.',
    'open-loan':'The entered conditions fit the exception so far. The exchange-rate result is measured at repayment.',
   };
   output.innerHTML=`<p>Five-year calendar reference <time datetime="${r.fiveYearReference}">${r.fiveYearReference}</time>. Confirm the contract’s actual terms.</p>
    ${r.status==='repaid'? `<dl><dt>Principal in shekels at advance</dt><dd>${fmt(r.originalCost)}</dd>
     <dt>Principal in shekels at repayment</dt><dd>${fmt(r.proceeds)}</dd><dt>Nominal exchange-rate difference</dt><dd>${fmt(r.difference)}</dd></dl>
     <p>The optional tax estimate applies before loss offsets, foreign tax credits and additional income tax.</p>` : `<p>${messages[r.status]}</p>`}`;
   if(r.status!=='repaid'||!fields.lender.value)return;
   const tax=internationalLoanTaxReference({loan:r,repayment:fields.repayment.value,lender:fields.lender.value,
    grantIndex:fields.grantIndex.valueAsNumber,repaymentIndex:fields.repaymentIndex.valueAsNumber,
    otherOrdinaryIncome:fields.otherOrdinaryIncome.valueAsNumber,age60:fields.age60.value==='yes',
    substantial:fields.substantial.value==='yes',verified:fields.verified.checked});
   if (tax.status==='no-positive-gain'){
    output.insertAdjacentHTML('beforeend','<p>There is no positive gain to tax in this estimate. Confirm any allowable loss separately.</p>');
    return;
   }
   output.insertAdjacentHTML('beforeend',`<dl><dt>Inflationary portion</dt><dd>${fmt(tax.inflation)}</dd><dt>Real gain</dt><dd>${fmt(tax.realGain)}</dd>
    <dt>${tax.year} tax estimate before offsets</dt><dd>${fmt(tax.taxComponent)}</dd></dl>`);
  }catch(error){
   const message=document.createElement('p');
   message.textContent=error.message;
   output.append(message);
  }
 });
}
function rechargePanel(){
 return `<section id="equityRechargePanel" class="special-card" hidden>
  <h4>Separate an employee-equity reimbursement from the rest of the payment</h4>
  <p>Use Circular 1/2021 for a documented payment to the related company that issued employee awards. Identify the part of this payment attributable to qualifying award costs. Review any other awards or expense periods separately before treating the remainder as outside reimbursement.</p>
  <form id="equityRechargeForm">
   <label>Total payment to the issuer (₪)<input name="payment" type="number" min="0" max="1000000000" step="0.01" required></label>
   <label>Part of the payment supported by the reconciled award and expense records (₪)<input name="supportedCost" type="number" min="0" max="1000000000" step="0.01" required></label>
   ${Object.entries(rechargeQuestions).map(([name,label])=>`<label>${label}<select name="${name}">
    <option value="unknown">Unknown</option><option value="yes">Yes</option><option value="no">No</option>
   </select></label>`).join('')}
   <label class="check"><input type="checkbox" name="confirmed" required><span>I verified the payment allocation and the underlying award and expense records. I checked any other amounts in this payment separately.</span></label>
   <div class="inline-actions"><button class="button secondary" type="submit">Check the payment</button><button class="text-button" type="button" id="rechargeExample">Load the circular’s example</button></div>
   <div role="status"></div>
  </form>
  <p><a href="./legal/evidence/followup-equity-recharge-circular1-2021.pdf#page=2">Read Circular 1/2021 §2</a> · <a href="./legal/evidence/followup-equity-recharge-circular1-2021.pdf#page=4">Read the worked example</a> · <a href="#investments/equity">Check the separate employer deduction</a></p>
 </section>`;
}
function bindRechargePanel(){
 const form=$('equityRechargeForm'),fields=form.elements,output=form.querySelector('[role="status"]');
 form.addEventListener('input',event=>{
  if(event.target!==fields.confirmed) fields.confirmed.checked=false;
  output.replaceChildren();
 });
 $('rechargeExample').addEventListener('click',()=>{
  fields.payment.value='300';
  fields.supportedCost.value='50';
  for(const name of Object.keys(rechargeQuestions)) fields[name].value='yes';
  fields.confirmed.checked=false;
  output.textContent='The example’s agreement covers a vested award, but only ₪50 of its expense was included in the pricing calculation. The other award amounts do not qualify.';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const answers=Object.fromEntries(Object.keys(rechargeQuestions).map(name=>[name,fields[name].value]));
   const r=equityRechargeSplit({...answers,payment:fields.payment.valueAsNumber,supportedCost:fields.supportedCost.valueAsNumber,confirmed:fields.confirmed.checked});
   if(r.status==='review'){
    output.textContent='Resolve the unknown conditions before classifying this payment.';
    return;
   }
   output.innerHTML=`<dl><dt>Supported reimbursement</dt><dd>${fmt(r.reimbursement)}</dd><dt>Amount outside reimbursement</dt><dd>${fmt(r.remaining)}</dd></dl>
    <p>The circular treats the remainder as a dividend or, where applicable, a capital reduction. The payment itself does not create an additional deductible expense.</p>`;
  }catch(error){
   output.textContent=error.message;
  }
 });
}
function download(name,rows){const u=URL.createObjectURL(downloadBlob([csv(rows.map(r=>r.map(v=>typeof v==='number'?String(v):v)))],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function clear(){result=null;$('withdrawalResult').hidden=true;$('withdrawalPlaceholder').hidden=false;$('withdrawalStatus').textContent='Verify the route and complete records to trace the service amount. Edits clear the result and download.';}
function unconfirm(){for(const id of ['withdrawalRecords','withdrawalScope'])$(id).checked=false;clear();}
function renderWithdrawal(r){
 const {timing}=r;
 const shared=r.priorCoverage?.sharedMonths??[];
 const timingNotes={
  within:'The entered receipt date falls within the 60-day count and uses one of the two preceding months.',
  'before-month-end':'Use a completed income month. The entered receipt date falls in or before that month.',
  'after-ordinary-window':'The receipt date is after day 60. Check any applicable last-day rule with the fund.',
  'guidance-difference':'Day 60 falls in a third calendar month. The Tax Authority’s guidance identifies the two preceding months. Confirm with the fund whether it will accept this date.',
 };
 const amountTitle=shared.length?'Resolve the overlapping request':timing.status==='within'?'Amount under the Tax Authority’s formula':'Amount before resolving the filing date';
 const coverage=r.priorCoverage?`<p>${shared.length
  ?'The requests share '+shared.join(', ')+'. Contact the fund handling the existing request about a corrected declaration or a change in coverage before filing.'
  :'The entered request covers '+r.priorCoverage.start+' through '+r.priorCoverage.end+'. It shares no month with the proposed period.'}</p>`:'';
 $('withdrawalResult').innerHTML=`<h4>${amountTitle}</h4>${shared.length?'':`<strong class="special-amount">${fmt(r.serviceAmountLimit)}</strong>`}
  ${coverage}
  <p>Day 60 after the income month is <time datetime="${timing.lastDay}">${timing.lastDay}</time>. ${timingNotes[timing.status]}</p>
  <dl><div><dt>Threshold for the income month</dt><dd>${fmt(r.threshold)}</dd></div>
   <div><dt>Total monthly income</dt><dd>${fmt(r.totalMonthlyIncome)}</dd></div>
   <div><dt>Monthly difference</dt><dd>${fmt(r.monthlyGap)}</dd></div></dl>
  <div class="withdrawal-period" aria-label="Months in the Tax Authority's published three-month formula">
   ${timing.serviceMonths.map(month=>`<div><small>${month}</small><strong>${shared.length?(shared.includes(month)?'Shared':'Proposed'):fmt(r.monthlyGap)}</strong></div>`).join('')}
  </div>
  <p class="field-help">The public instructions and Form 159A show the income month plus two months. The National Insurance Institute’s copy of regulation 34(b)(2) says three additional months. This estimate follows the Tax Authority’s published procedure. Ask the fund about an amendment to an existing declaration or any different treatment.</p>
  <div class="inline-actions">
   <button type="button" id="withdrawalDownload" class="button secondary">↓ Download this calculation</button>
   <a href="${WITHDRAWAL_SERVICE}" target="_blank" rel="noopener">Read the official service ↗</a>
   <a href="legal/evidence/followup-withdrawal-form.pdf" target="_blank" rel="noopener">Official Form 159A ↗</a>
   <a href="legal/evidence/followup-withdrawal-directive.pdf" target="_blank" rel="noopener">Tax Authority timing instructions ↗</a>
   <a href="legal/evidence/followup-withdrawal-reg.pdf#page=10" target="_blank" rel="noopener">Regulation 34(b)(2) ↗</a>
   <a href="legal/evidence/followup-withdrawal-${r.rateVintage==='April 2025'?'wage.pdf#page=4':'minact.pdf#page=2'}" target="_blank" rel="noopener">Monthly minimum wage source ↗</a>
  </div>`;
 $('withdrawalResult').hidden=false;
 $('withdrawalPlaceholder').hidden=true;
 $('withdrawalStatus').textContent=shared.length?'Review the overlapping period with the fund.':'The fund confirms receipt, available balance, and approval.';
 const heading=$('withdrawalResult').querySelector('h4');
 heading.tabIndex=-1;
 heading.focus({preventScroll:true});
 $('withdrawalResult').scrollIntoView({behavior:'instant',block:'start'});
}
export function setSpecialRoute(route='assignment'){
 if(!Object.hasOwn(SPECIAL_ROUTES,route))route='assignment';const t=SPECIAL_ROUTES[route];$('specialRoute').value=route;$('specialTag').textContent=t.tag;$('specialRouteTitle').textContent=t.title;$('specialIntro').textContent=t.intro;$('specialChecks').innerHTML=t.checks.map((s,i)=>`<label class="check"><input type="checkbox" data-special-check="${i}"><span>${s}</span></label>`).join('');$('specialProgress').textContent='0 of 3 evidence checkpoints reviewed';$('specialNext').textContent=t.next;$('specialLaw').href='#ordinance/'+encodeURIComponent('סעיף_'+t.section);$('specialForms').href='#forms/'+t.forms;$('withdrawalComponentArea').hidden=route!=='withdrawal';$('equityRechargePanel').hidden=route!=='pricing';$('internationalLoanPanel').hidden=route!=='pricing';$('inventoryValuePanel').hidden=route!=='inventory';$('rentalResalePanel').hidden=route!=='inventory';$('institutionalRentalPanel').hidden=route!=='inventory';$('institutionalDepreciationPanel').hidden=route!=='inventory';$('diamondInventoryPanel').hidden=route!=='inventory';$('diamondCostPanel').hidden=route!=='inventory';unconfirm();
}
export function bindSpecialWorkspace(){
 const e=document.createElement('details');e.id='specialWorkspace';e.className='special-workspace';e.innerHTML=`<summary><span><span class="eyebrow">SPECIAL TRANSACTIONS / עסקאות מיוחדות</span><strong>Follow the rights. Then the tax treatment.</strong></span><span class="special-toggle">＋</span></summary><div class="special-body"><header class="special-header"><div><span class="eyebrow">WHAT CHANGED, WHO BENEFITS, WHAT TO RECORD</span><h3 id="specialTitle">A transfer is more than a payment.</h3><p>Income can stay with its original owner. Inventory can be sold for tax without cash. International related parties need evidence for their price.</p><label for="specialRoute">Choose a preparation path</label><select id="specialRoute">${Object.entries(SPECIAL_ROUTES).map(([k,v])=>`<option value="${k}">${v.title}</option>`).join('')}</select></div><aside><span>01</span><strong>Rights & substance</strong><p>Read the actual arrangement.</p><span>02</span><strong>Value & timing</strong><p>Separate cash, income and basis.</p><span>03</span><strong>Evidence & reporting</strong><p>Use the applicable official route.</p></aside></header><article class="special-card"><span class="eyebrow" id="specialTag"></span><h4 id="specialRouteTitle"></h4><p id="specialIntro"></p><div id="specialChecks"></div><p class="field-help" id="specialProgress" role="status"></p><p class="notice" id="specialNext"></p><div class="inline-actions"><button type="button" class="button secondary" id="specialExport">↓ Download preparation notes</button><a id="specialLaw">Read the relevant provision →</a><a id="specialForms">Find official forms →</a><a href="#year-end/procedure">Review an actual notice →</a></div></article><section id="withdrawalComponentArea" hidden><span class="eyebrow">FORM 159A</span><h4>Check the income month and filing date</h4><p>Use the household income for one completed month. The form asks for all sources, including exempt income and any income it requires you to include for minor children.</p><div class="special-grid"><form id="withdrawalForm"><label for="withdrawalMonth">Income month on the declaration</label><input type="month" id="withdrawalMonth" min="2025-08" max="2026-12" required><label for="withdrawalDate">Actual or planned date the fund receives the declaration</label><input type="date" id="withdrawalDate" min="2025-10-26" required><label for="withdrawalIncome">Total verified household income for that month (₪)</label><input type="number" id="withdrawalIncome" min="0" max="1000000000" step="any" value="4000" required><p class="field-help">Every relevant source, including exempt income. Enter a nonnegative total; losses are not automatically deducted here.</p><label for="withdrawalChild">Verified statutory child condition</label><select id="withdrawalChild"><option value="no">No qualifying child under 18</option><option value="yes">Qualifying child under 18 · double threshold</option></select><fieldset><legend>Compare an existing request · optional</legend><p class="field-help">Form 159A requires a single request across your own funds for the same period. To compare one existing request, enter the months shown in the latest fund record. Leave both blank if you checked all your funds and found no request to compare. If you have more than one earlier request, check every period separately.</p><label for="withdrawalPriorStart">First month covered</label><input type="month" id="withdrawalPriorStart"><label for="withdrawalPriorEnd">Last month covered</label><input type="month" id="withdrawalPriorEnd"></fieldset><label class="check"><input type="checkbox" id="withdrawalRecords" required><span>I verified the income, child condition, fund route and my existing requests. I will sign the form only if there is no overlapping request.</span></label><label class="check"><input type="checkbox" id="withdrawalScope" required><span>The details are current. A corrected declaration or a fund notice can change the amount or period.</span></label><div class="inline-actions"><button type="submit" class="button primary">Check the date and estimate the amount →</button><button type="reset" class="text-button">Reset withdrawal inputs</button><button type="button" id="withdrawalExample" class="text-button">Load a constructed example</button></div><p id="withdrawalStatus" class="field-help" role="status"></p></form><div><div id="withdrawalPlaceholder" class="special-placeholder"><span aria-hidden="true">↳</span><h4>Count all income.<br>Keep approval separate.</h4><p>The fund checks the real request, available funds and conditions. MAS moves no money and submits no declaration.</p></div><div id="withdrawalResult" class="special-card" hidden aria-live="polite"></div></div></div></section>${inventoryPanel()}${rentalResalePanel()}${institutionalRentalPanel()}${institutionalDepreciationPanel()}${diamondCostPanel()}${diamondInventoryPanel()}${rechargePanel()}${internationalLoanPanel()}<details class="special-sources"><summary>Source dates, historical rules and remaining checks</summary><p><a href="legal/income-tax-ordinance-btl.pdf#page=85" target="_blank" rel="noopener">Official-hosted ordinance · pp.85–87 ↗</a> is compared with each scoped guide. Section 83 uses under 20 at the beginning of the year. Section 87A names 2007–2013 and is kept historical.</p><p><a href="https://www.gov.il/he/pages/professional-directives-110225" target="_blank" rel="noopener">Circular 01/2025 · CbCr ↗</a> separates Israeli thresholds, foreign thresholds and exchange/alternate-parent conditions. The 2022 documentation amendment has conditional commencement provisions: no unconditional repeal of one-off regulation 4 is assumed. Full original regulations and later Director rules remain under review.</p><p>Transfer-pricing percentages need their actual conditions and evidence. The 14% internal approval threshold in <a href="https://www.gov.il/BlobFolder/policy/professional-directives-021125-1/he/IncomeTax_professional-directives-021125-1.pdf" target="_blank" rel="noopener">Circular 08/2025 ↗</a> is not a universal benchmark or safe harbor. Templates 1385/1585 were revised December 2022, 1485 August 2018 and 1685 June 2023; they are not labelled new 2026 forms.</p><p><a href="${WITHDRAWAL_SERVICE}" target="_blank" rel="noopener">Current Form 159A service ↗</a>, updated 12 August 2026, publishes ₪6,443.85 from April 2026 and its doubled child threshold. Its September 2025 template describes a monthly payment and continuing two-month period; the service states the three-times-gap request limit. Corrections and cessation can change the actual period. The template’s month-end example is not used to compute a 60-day legal deadline.</p><p><a href="https://www.gov.il/he/service/itc-financial-compensation-without-deduction-tax" target="_blank" rel="noopener">Medical/disability Form 159 service ↗</a> links both a July 2021 revised template and older attachments. The actual form’s kinship, medical expense, reimbursement and timing conditions require separate verification. No medical entitlement or final withdrawal tax is calculated.</p></details></div>`;$('annualEstimator').before(e);
 $('specialRoute').addEventListener('change',()=>{setSpecialRoute($('specialRoute').value);history.replaceState(null,'','#year-end/special/'+$('specialRoute').value);});$('specialChecks').addEventListener('change',()=>{$('specialProgress').textContent=$('specialChecks').querySelectorAll('input:checked').length+' of 3 evidence checkpoints reviewed';});$('specialExport').addEventListener('click',()=>{const t=SPECIAL_ROUTES[$('specialRoute').value];download('MAS-special-transactions-preparation.csv',[['MAS special-transactions preparation','No classification, valuation, approval, filing, deadline or final tax'],['Path',t.title],['Framework',t.intro],...t.checks.map((s,i)=>['Evidence '+(i+1),$('specialChecks').querySelectorAll('input')[i].checked?'Reviewed':'Not reviewed',s]),['Next',t.next],['Section',t.section],['Source','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=85']]);});
 $('withdrawalForm').addEventListener('input',event=>{if(!['withdrawalRecords','withdrawalScope'].includes(event.target.id))unconfirm();else clear();});$('withdrawalForm').addEventListener('reset',()=>clear());$('withdrawalExample').addEventListener('click',()=>{$('withdrawalIncome').value=4000;$('withdrawalChild').value='no';$('withdrawalMonth').value='2026-04';$('withdrawalDate').value='2026-05-15';$('withdrawalPriorStart').value='';$('withdrawalPriorEnd').value='';unconfirm();$('withdrawalStatus').textContent='Constructed example loaded: total monthly income 4,000 with the single threshold. Verify both confirmations; this is not an official worked case.';});
 $('withdrawalForm').addEventListener('submit',event=>{
  event.preventDefault();
  if(!$('withdrawalForm').reportValidity())return;
  try{
   result=lowIncomeWithdrawal({year:2026,
    totalMonthlyIncome:$('withdrawalIncome').valueAsNumber,childUnder18:$('withdrawalChild').value==='yes',
    recordsVerified:$('withdrawalRecords').checked,scopeVerified:$('withdrawalScope').checked,
    referenceMonth:$('withdrawalMonth').value,filedOn:$('withdrawalDate').value,
    priorCoverageStart:$('withdrawalPriorStart').value,priorCoverageEnd:$('withdrawalPriorEnd').value});
   renderWithdrawal(result);
  }catch(error){
   clear();
   $('withdrawalStatus').textContent=error.message;
  }
 });
 e.addEventListener('click',event=>{
  if(!event.target.closest('#withdrawalDownload')||!result)return;
  const {timing,priorCoverage,...amounts}=result;
  download('MAS-low-income-withdrawal.csv',[
   ['MAS Form 159A calculation','Tax Authority service formula and ordinary 60-day reference'],
   ...Object.entries(amounts).map(([key,value])=>[key,value??'Not determined']),
   ['Income month',timing.referenceMonth],['Receipt date',timing.filedOn],['Day 60',timing.lastDay],
   ['Date review',timing.status],['Months in the service formula',timing.serviceMonths.join(' ')],
   ...(priorCoverage?[
    ['Existing period first month',priorCoverage.start],['Existing period last month',priorCoverage.end],
    ['Shared months',priorCoverage.sharedMonths.join(' ')||'None in the entered period'],
   ]:[]),
   ['Source',WITHDRAWAL_SERVICE],
  ]);
 });
 bindInventoryPanel();
 bindRentalResalePanel();
 bindInstitutionalRentalPanel();
 bindInstitutionalDepreciationPanel();
 bindDiamondCostPanel();
 bindDiamondInventoryPanel();
 bindRechargePanel();
 bindInternationalLoanPanel();
 setSpecialRoute();
}
