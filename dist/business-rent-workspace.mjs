import {businessRentWithholding} from './business-rent.mjs';

const shekel=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});

export function bindBusinessRent() {
 const panel=document.createElement('details');
 panel.className='explainer dp-workspace';
 panel.id='businessRentWorkspace';
 panel.innerHTML=`<summary><strong id="businessRentTitle" tabindex="-1">Business rent and withholding · דמי שכירות וניכוי במקור</strong><span>＋</span></summary>
  <div class="method">
   <h3>Check rent paid and tax withheld</h3>
   <p>When the rent falls under the withholding order, the tenant generally withholds 35% unless a verified written instruction sets a lower rate. Compare the tax expected, the amount withheld, and what was remitted. Use the result to prepare your deduction records.</p>
   <form id="businessRentForm">
    <div class="rpt-grid">
     <label>Actual payment date<input type="date" name="paidOn" min="2023-01-01" max="2026-12-31" required></label>
     <label>Rent otherwise eligible for deduction · ₪<input name="rent" type="number" min="0" max="1000000000" step=".01" required></label>
     <label>Verified withholding base · ₪<input name="withholdingBase" type="number" min="0" max="1000000000" step=".01" required></label>
     <label>Tax actually withheld · ₪<input name="withheld" type="number" min="0" max="1000000000" step=".01" value="0" required></label>
     <label>Withheld tax actually remitted · ₪<input name="remitted" type="number" min="0" max="1000000000" step=".01" value="0" required></label>
     <label>Rate to check<select name="mode"><option value="ordinary">Ordinary 35%</option><option value="written">Written lower rate or zero rate</option></select></label>
    </div>
    <fieldset id="businessRentCertificate">
     <legend>Written instruction</legend>
     <div class="rpt-grid">
      <label>Approved rate · %<input type="number" name="rate" min="0" max="35" step=".0001" required></label>
      <label>Valid from<input type="date" name="from" required></label>
      <label>Valid through<input type="date" name="through" required></label>
     </div>
    </fieldset>
    <label class="rpt-check"><input name="reportVerified" type="checkbox"> I checked the required reporting and identification, or confirmed why a particular filing was not required.</label>
    <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified one payment, the withholding order and scope, the amounts and any written rate for this lessor.</label>
    <button type="submit" class="primary">Compare withholding</button>
   </form>
   <div class="dp-result" id="businessRentResult" role="status" aria-live="polite" hidden></div>
   <details class="dp-sources"><summary>Which filings and records are involved?</summary>
    <p>The rent order can include payments in cash or in kind and reimbursements of the lessor’s rental expenses. Regulation 6 calls for recording each payment on Form 0851 within a week. For annual filing, check the Tax Authority’s online Form 856 instructions under §166(b) and any extension for your year. The rent amount shown is for deduction review under the applicable rules, including §32א.</p>
    <div class="inline-actions">
     <a href="./legal/evidence/followup-procedure-business-rent-order-1998.pdf#page=1" target="_blank" rel="noopener">1998 rent order ↗</a>
     <a href="./legal/evidence/followup-procedure-business-rent-withholding-1998.pdf#page=1" target="_blank" rel="noopener">1998 withholding regulations ↗</a>
     <a href="./legal/evidence/deposit-annual2025.pdf#page=78" target="_blank" rel="noopener">Tax Authority expenses guide ↗</a>
     <a href="https://www.gov.il/he/pages/report126" target="_blank" rel="noopener">Online Form 856 filing ↗</a>
     <a href="https://www.gov.il/he/service/itc806" target="_blank" rel="noopener">Lessor certificate 0806/0857 ↗</a>
    </div>
   </details>
  </div>`;
 document.getElementById('deductionsWorkspace').after(panel);
 const form=panel.querySelector('form');
 const field=name=>form.elements.namedItem(name);
 const result=panel.querySelector('#businessRentResult');
 const certificate=panel.querySelector('#businessRentCertificate');
 const sync=()=>{
  certificate.hidden=field('mode').value!=='written';
  certificate.disabled=certificate.hidden;
 };
 sync();
 form.addEventListener('input',event=>{
  result.hidden=true;
  result.textContent='';
  if(event.target!==field('confirmed'))field('confirmed').checked=false;
  sync();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  result.hidden=false;
  try{
   const number=name=>field(name).valueAsNumber;
   const r=businessRentWithholding({paidOn:field('paidOn').value,rent:number('rent'),
    withholdingBase:number('withholdingBase'),withheld:number('withheld'),remitted:number('remitted'),
    certificate:certificate.disabled?null:{rate:number('rate'),from:field('from').value,through:field('through').value},
    reportVerified:field('reportVerified').checked,confirmed:field('confirmed').checked});
   const f=value=>shekel.format(value);
   result.innerHTML=`<h4>Expected withholding at ${r.rate}% · ${f(r.expected)}</h4>
    <p>Withholding shortfall ${f(r.shortfall)}. Withheld and still to remit ${f(r.notRemitted)}. Excess withheld ${f(r.excessWithheld)}.</p>
    <p>${r.expenseForReview===null?'Check the withholding, remittance and reporting before carrying the rent to the deduction.':'Rent to carry to the deduction review · '+f(r.expenseForReview)+'.'}</p>
    <p>Dates in the rent regulations · Form 0851 record ${r.cardReference} · Monthly 0102 and payment ${r.monthlyReference} · Lessor certificate 0857 ${r.certificateReference} · Annual summary under regulation 6 ${r.annualReference}. Check the online Form 856 instructions for the applicable filing date.</p>`;
  }catch(error){result.textContent=error.message;}
 });
}
