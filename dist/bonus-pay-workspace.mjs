import {downloadBlob} from './localized-download.mjs';
import {bonusPayIllustration,bonusPayRows,irregularPayWithholding} from './bonus-pay.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const withholdingMoney=(id,label)=>`<label>${label}<input id="${id}" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal"></label>`;
const irregularWithholdingPanel=`<details id="irregularWithholdingPanel"><summary>Compare actual withholding for monthly pay, daily wages or a payment during liquidation</summary>
 <p>Ask payroll for the withholding on your regular pay and on the same regular pay plus the stated slice of the one-off payment. This comparison uses those two withholding calculations to check the one-off payment.</p>
 <form id="irregularWithholdingForm">
  <div class="finance-two">
   <label>Which pay rule applies?<select id="irregularRoute" required>
    <option value="monthly">Monthly salary · regulation 4(a)</option>
    <option value="daily">Daily wage · regulation 4(b)</option>
    <option value="liquidation">Covered monthly employee payment in bankruptcy or company liquidation · regulation 4(a)</option>
   </select></label>
   <label>Separate assessing-officer direction<select id="irregularDirection" required>
    <option value="">Select the verified position</option>
    <option value="none">No separate direction for this payment</option>
    <option value="applies">A direction applies under regulation 4(c)</option>
   </select></label>
  </div>
  <p id="irregularSliceHelp" class="field-help">For monthly salary, use the month in which the payment was made and add one-twelfth of the one-off payment to the comparison pay.</p>
  <div class="finance-two">
   ${withholdingMoney('irregularAmount','Taxable one-off payment · ₪')}
   ${withholdingMoney('irregularTaxBefore','Withholding on regular pay alone · ₪')}
   ${withholdingMoney('irregularTaxAfter','Withholding on regular pay plus the slice · ₪')}
   ${withholdingMoney('irregularActual','Actual withholding on the one-off payment · ₪ (optional)')}
  </div>
  <label class="check"><input id="irregularConfirmed" type="checkbox" required><span>I verified which rule applies. Any figures entered are from the same payroll period and use the same withholding basis.</span></label>
  <button type="submit" class="button secondary">Check withholding on the payment</button>
 </form>
 <div id="irregularWithholdingResult" aria-live="polite"></div>
 <p>For a National Insurance wage-debt or severance claim, check the separate benefit rules. Use this comparison only if payroll has confirmed the payment falls within regulation 4.</p>
 <div class="inline-actions"><a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=2" target="_blank" rel="noopener">Payroll regulations · regulation 4 ↗</a><a href="https://www.gov.il/he/pages/pa110123-1" target="_blank" rel="noopener">Tax Authority · withholding booklets ↗</a><a href="https://www.btl.gov.il/benefits/bankruptcy_or_%20corporate_liquidation/pages/default.aspx" target="_blank" rel="noopener">National Insurance · employee rights in insolvency ↗</a></div>
</details>`;

function bindIrregularWithholding(){
 const form=$('irregularWithholdingForm'), output=$('irregularWithholdingResult');
 form.addEventListener('input',event=>{
  if(event.target!==$('irregularConfirmed'))$('irregularConfirmed').checked=false;
  output.replaceChildren();
  const route=$('irregularRoute').value;
  $('irregularSliceHelp').textContent=route==='daily'
   ? 'Use the wages for the workday when the payment was made. Add one-three-hundredth of the one-off payment for the comparison.'
   : 'Use the month in which the payment was made. Add one-twelfth of the one-off payment for the comparison.'+
    (route==='liquidation'?' The withholding is at least 25% of the covered payment.':'');
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  output.replaceChildren();
  try{
   const actual=$('irregularActual');
   const r=irregularPayWithholding({route:$('irregularRoute').value,direction:$('irregularDirection').value,
    bonus:$('irregularAmount').valueAsNumber,before:$('irregularTaxBefore').valueAsNumber,after:$('irregularTaxAfter').valueAsNumber,
    actual:actual.value===''?null:actual.valueAsNumber,confirmed:$('irregularConfirmed').checked});
   if(r.status!=='reference'){
    output.textContent=({
     confirm:'Confirm the applicable payroll rule.',
     direction:'Use the assessing officer’s direction. Regulation 4(c) allows that direction to change the usual withholding.',
     'check-direction':'Check whether an assessing officer’s direction applies to the payment.',
    })[r.status];
    return;
   }
   const comparison=r.difference===null?'':r.difference===0?'Actual withholding matches the reference.':
    `Actual withholding is ${money(Math.abs(r.difference))} ${r.difference>0?'above':'below'} the reference.`;
   output.innerHTML=`<p><strong>${r.abovePayment?'Formula result to verify':'Withholding reference'} · ${money(r.reference)}</strong> under regulation ${r.rule}</p>
    <dl class="bonus-pay-steps"><div><dt>Slice of the payment used in payroll comparison (1 ÷ ${r.factor})</dt><dd>${money(r.slice)}</dd></div>
    <div><dt>Withholding difference × ${r.factor}</dt><dd>${money(r.taxDifference)} × ${r.factor} = ${money(r.comparison)}</dd></div>
    ${r.minimum===null?'':`<div><dt>25% minimum for the covered payment, rounded up to the agora</dt><dd>${money(r.minimum)}</dd></div>`}</dl>
    ${r.abovePayment?'<p>The formula result exceeds the payment. Check the amounts and rounding with payroll before relying on the result.</p>':''}
    ${comparison?`<p>${comparison}</p>`:''}`;
  }catch(error){output.textContent=error.message;}
 });
}

export function bindBonusPay({getSalary=()=>null}={}){
 if($('bonusPayWorkspace'))return;
 const host=$('salaryBracketUpdate');if(!host)return;
 let current=null;
 const el=document.createElement('details');el.id='bonusPayWorkspace';el.className='explainer';
 el.innerHTML=`<summary><div><span class="eyebrow">SECTION 164 · IRREGULAR PAY</span><strong>Does a bonus have its own tax rate?</strong></div><span>＋</span></summary><div class="method"><h3 id="bonusPayTitle" tabindex="-1">Follow one payment through the comparison.</h3><p>A payment described as a bonus is not automatically taxed at a separate flat rate. For the monthly irregular-salary route, regulation 4(a) compares the month’s tax with and without one-twelfth of the payment, then multiplies the difference by twelve.</p><p>That division is a calculation step. It does not move the bonus into future tax years. Actual payroll withholding and the final annual assessment still need their own reconciliation.</p><div class="inline-actions"><button id="bonusPayExample" type="button" class="subtle">Load constructed ₪12,000 example →</button><button id="bonusPayLoadSalary" type="button" class="subtle">Use my current monthly salary estimate →</button></div><div class="bonus-pay-grid"><form id="bonusPayForm"><label for="bonusPayYear">Tax year</label><select id="bonusPayYear"><option value="2026">2026</option><option value="2025">2025</option></select><label for="bonusPaySalary">Regular monthly taxable employment pay · ₪</label><input id="bonusPaySalary" type="number" min="0" max="1000000000" step="0.01" required><p class="field-help">The income-tax salary base, including taxable benefits where applicable. It can differ from cash salary.</p><label for="bonusPayAmount">One qualifying irregular payment · ₪</label><input id="bonusPayAmount" type="number" min="0" max="1000000000" step="0.01" required><label for="bonusPayCredits">Verified fixed monthly credit amount · ₪</label><input id="bonusPayCredits" type="number" min="0" max="1000000000" step="0.01" value="0" required><p class="field-help">An amount of tax relief, not a count of points. Keep the same verified credit amount in both comparisons. Additional pension relief or changing eligibility is outside this illustration.</p><label class="check"><input id="bonusPayScope" type="checkbox" required><span>I independently verified ordinary resident monthly-salary treatment, this payment’s irregular-salary classification and the same credit entitlement in both comparisons. No daily-worker route, bankruptcy/liquidation payment, special officer direction or extra contribution relief is being modeled.</span></label><div class="inline-actions"><button type="submit" class="button primary">Trace the comparison →</button><button type="reset" class="subtle">Clear</button></div><p id="bonusPayStatus" role="status"></p></form><div><div id="bonusPayPlaceholder" class="bonus-pay-placeholder"><span class="eyebrow">ONE PAYMENT · THREE STEPS</span><strong>Divide by 12<br>Compare monthly tax<br>Multiply the difference by 12</strong><p>The result depends on the salary slices reached and the eligible credits. The payment’s name does not supply a universal rate.</p></div><div id="bonusPayOutput" class="bonus-pay-output" hidden><div id="bonusPayResult" aria-live="polite"></div><button id="bonusPayExport" type="button" class="button secondary">↓ Download comparison record</button></div></div></div><details><summary>Source, exceptions and calculation limits</summary><p><a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=2" target="_blank" rel="noopener">Retained salary-withholding regulations · 4(a)–(c) ↗</a> specify the monthly comparison, a separate 300-based method for daily workers, a minimum 25% rule for the described bankruptcy/liquidation payment, and the assessing officer’s power to vary the stated withholding. The separate worksheet below checks those rules from verified payroll calculations. This is a selected reading of an official-hosted consolidation, not a complete amendment or payroll-direction review.</p><p>MAS uses the selected year’s ordinary earned-income bands and the salary additional-tax layer. It holds credits fixed and calculates the difference from annualized amounts before rounding that difference to agorot; the monthly amounts are displayed to two decimal places. Complete whole-shekel payroll rounding, cumulative payroll, coordination and actual eligibility need separate review. National Insurance, health and pension cash deductions are excluded, so this is not a net-bonus calculation.</p><p>When reconciling the year, use actual salary and bonus totals, including amounts already in Form 106 once. A changed salary, employment for only part of the year or other income can change the final assessment. For 2026 this remains preparation until year end.</p><a href="#year-end/reconcile">Open the annual reconciliation ledger →</a> · <a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_164">Read §164 →</a></details>${irregularWithholdingPanel}</div>`;
 host.before(el);
 bindIrregularWithholding();
 function clear(message=''){current=null;$('bonusPayOutput').hidden=true;$('bonusPayPlaceholder').hidden=false;$('bonusPayResult').replaceChildren();$('bonusPayStatus').textContent=message;}
 const unconfirm=()=>{$('bonusPayScope').checked=false;clear();};
 const form=$('bonusPayForm');
 for(const type of ['input','change'])form.addEventListener(type,event=>{if(event.target.id!=='bonusPayScope')$('bonusPayScope').checked=false;clear();});
 form.addEventListener('reset',()=>{clear();setTimeout(()=>$('bonusPayScope').checked=false,0);});
 $('bonusPayExample').addEventListener('click',()=>{form.reset();$('bonusPayYear').value='2026';$('bonusPaySalary').value=18000;$('bonusPayAmount').value=12000;$('bonusPayCredits').value=0;unconfirm();$('bonusPayStatus').textContent='Constructed example loaded: ₪18,000 regular taxable monthly pay, one ₪12,000 payment, no credits. This is not an official worked assessment; confirmations remain unchecked.';});
 $('bonusPayLoadSalary').addEventListener('click',()=>{unconfirm();const salary=getSalary();if(!salary){clear('Enter valid salary settings first.');return;}$('bonusPayYear').value='2026';$('bonusPaySalary').value=salary.taxablePay.toFixed(2);$('bonusPayCredits').value=salary.monthlyCredits.toFixed(2);$('bonusPayStatus').textContent='Current monthly salary base and credit estimate copied to agorot. Enter the irregular payment and independently verify the scope. Later salary-screen edits do not update this copy.';});
 form.addEventListener('submit',event=>{
  event.preventDefault();clear();
  try{
   current=bonusPayIllustration({year:Number($('bonusPayYear').value),taxableMonthlyPay:$('bonusPaySalary').valueAsNumber,bonus:$('bonusPayAmount').valueAsNumber,monthlyCredits:$('bonusPayCredits').valueAsNumber,scopeVerified:$('bonusPayScope').checked});
   const r=current;
   $('bonusPayResult').innerHTML=`<span class="eyebrow">${r.year} · ANNUALIZED INCOME-TAX ILLUSTRATION</span><strong class="bonus-pay-amount">${money(r.taxEffect)}</strong><p>Income-tax effect of this payment under the fixed assumptions · before the complete payroll rounding process</p><ol class="bonus-pay-steps"><li><span>1 · One-twelfth of the payment</span><strong>${money(r.bonusTwelfth)}</strong><p>Add this to ${money(r.taxableMonthlyPay)} for a comparison base of ${money(r.comparisonMonthlyPay)}.</p></li><li><span>2 · Compare monthly tax</span><strong>${money(r.monthlyTaxBefore)} → ${money(r.monthlyTaxWithTwelfth)}</strong><p>The same ${money(r.monthlyCredits)} credit amount is used in both comparisons.</p></li><li><span>3 · Multiply the difference by twelve</span><strong>${money(r.taxEffect)}</strong><p>Calculated from unrounded annualized amounts, then rounded to agorot. Display-rounded monthly figures may not multiply back exactly.</p></li></ol><p class="notice">This does not determine payroll withholding, final annual tax, a refund or the cash you will receive. No part of the payment is shifted into another tax year.</p>`;
   $('bonusPayOutput').hidden=false;$('bonusPayPlaceholder').hidden=true;$('bonusPayStatus').textContent='Comparison ready. Editing any input clears this result and its download.';
  }catch(error){$('bonusPayStatus').textContent=error.message;}
 });
 $('bonusPayExport').addEventListener('click',()=>{if(!current)return;const link=document.createElement('a'),url=URL.createObjectURL(downloadBlob([csv(bonusPayRows(current))],{type:'text/csv;charset=utf-8'}));link.href=url;link.download='MAS-'+current.year+'-irregular-pay.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
