import {financingExpenseAfterRefund} from './business-deductions.mjs';

const format = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const thresholdFormat = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',maximumFractionDigits:4});
const amounts = [
 ['expense','Otherwise deductible interest and linkage on the loan'],
 ['exemptReturn','Total exempt interest and linkage received this year'],
 ['requiredReturn','Interest and linkage on excess tax demanded or withheld at source'],
 ['selfAssessmentTax','Tax due under the self-assessment'],
 ['incomeTaxOverpayment','Overpaid income tax principal'],
 ['withinThresholdReturn','Interest and linkage attributable to the qualifying principal'],
];

export function bindFinancingRefund() {
 const panel=document.createElement('details');
 panel.className='explainer dp-workspace';
 panel.id='financingRefundWorkspace';
 panel.innerHTML=`<summary><strong id="financingRefundTitle" tabindex="-1">Loan interest and a tax refund · ריבית והפרשי הצמדה על מס יתר</strong><span>＋</span></summary>
  <div class="method">
   <h3>How does exempt refund interest affect the financing deduction?</h3>
   <p>If you claim eligible interest or linkage on borrowed money and receive exempt interest or linkage in the same year, §17(1)(b) can reduce the deduction. Compare the two exceptions and set aside the larger amount before reducing the claim.</p>
   <form id="financingRefundForm">
    <div class="rpt-grid">
     <label>Tax year<select name="year"><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></label>
     ${amounts.map(([name,label])=>`<label>${label} · ₪<input name="${name}" type="number" min="0" max="1000000000" step=".01" value="0" required${name==='withinThresholdReturn'?' aria-describedby="financingThresholdHelp"':''}></label>`).join('')}
    </div>
    <p id="financingThresholdHelp" class="field-help">The second exception looks at the interest and linkage attributable to the part of the overpayment up to 15% of the self-assessed tax. Use the verified amount attributable to that principal. Keep refund principal separate from interest and linkage.</p>
    <p id="financingPrincipalHint" class="field-help" aria-live="polite"></p>
    <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified the loan use, the expense otherwise deductible, the §9(24) exemption and both refund allocations for the same taxpayer. The deduction and receipt are in the same tax year.</label>
    <button type="submit" class="primary">Calculate the remaining deduction</button>
   </form>
   <div class="dp-result" id="financingRefundResult" role="status" aria-live="polite" hidden></div>
   <details class="dp-sources"><summary>Source and scope</summary>
    <p>Section 9(24) excludes cases where the interest or linkage is business income under §2(1). This worksheet uses one verified income-tax overpayment reference for the 15% exception. Check multiple refunds, other tax types and allocation across periods separately.</p>
    <div class="inline-actions">
     <a href="./legal/income-tax-ordinance-btl.pdf#page=34" target="_blank" rel="noopener">Ordinance §17(1) ↗</a>
     <a href="./legal/income-tax-ordinance-btl.pdf#page=24" target="_blank" rel="noopener">Ordinance §9(24) ↗</a>
     <a href="./legal/evidence/deposit-annual2025.pdf#page=77" target="_blank" rel="noopener">Tax Authority financing expenses guide ↗</a>
    </div>
   </details>
  </div>`;
 document.getElementById('businessBadDebtWorkspace').after(panel);
 const form=panel.querySelector('form');
 const field=name=>form.elements.namedItem(name);
 const result=panel.querySelector('#financingRefundResult');
 const hint=panel.querySelector('#financingPrincipalHint');
 const updatePrincipal=()=>{
  const tax=field('selfAssessmentTax').valueAsNumber;
  const principal=field('incomeTaxOverpayment').valueAsNumber;
  hint.textContent=tax>0&&principal>0
   ? 'Principal within the 15% threshold · '+thresholdFormat.format(Math.min(principal,tax*0.15))
   : '';
 };
 form.addEventListener('input', event=>{
  result.hidden=true;
  result.textContent='';
  if(event.target!==field('confirmed'))field('confirmed').checked=false;
  updatePrincipal();
 });
 form.addEventListener('submit', event=>{
  event.preventDefault();
  result.hidden=false;
  try{
   const r=financingExpenseAfterRefund({year:Number(field('year').value),confirmed:field('confirmed').checked,
    ...Object.fromEntries(amounts.map(([name])=>[name,field(name).valueAsNumber]))});
   result.innerHTML=`<h4>Financing deduction after this restriction · ${format.format(r.deduction)}</h4>
    <p>The larger exception is ${format.format(r.exception)}. The remaining exempt amount is ${format.format(r.restriction)}.</p>
    <p>The amount deducted from the financing claim is ${format.format(r.deductionReduction)}.</p>`;
  }catch(error){result.textContent=error.message;}
 });
}
