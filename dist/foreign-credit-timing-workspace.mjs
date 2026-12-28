import {foreignCreditPaymentYear} from './foreign-credit-components.mjs';

const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const formatDate=value=>dateFormat.format(new Date(value+'T00:00:00Z'));

export function bindForeignCreditTiming(container){
 const panel=document.createElement('details');
 panel.id='foreignCreditTiming';
 panel.className='finance-box';
 panel.innerHTML=`<summary><strong id="foreignCreditTimingTitle" tabindex="-1">Check the foreign tax payment year</strong></summary>
 <p>Section 207B measures 24 months from the end of the Israeli tax year. Use the date the tax was actually paid abroad.</p>
 <form>
  <div class="finance-two">
   <label>Israeli tax year of the income<select name="incomeYear"><option value="2024">2024</option><option value="2025" selected>2025</option><option value="2026">2026</option></select></label>
   <label>Foreign tax payment date<input name="paidOn" type="date" required></label>
  </div>
  <label class="check"><input type="checkbox" name="verified" required><span>I verified the payment relates to this income, the Israeli tax year ends on 31 December, and the special rule for undistributed profits under §75B is outside this case.</span></label>
  <button type="submit" class="button primary">Check payment timing →</button>
  <p class="field-help" role="status" aria-live="polite"></p>
 </form>
 <section data-payment-timing-result hidden></section>
 <p class="field-help">Use this check separately for each payment. Actual eligibility, approved adjustments and any filing or reassessment deadlines require separate review.</p>
 <div class="inline-actions"><a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_207%D7%91">Read section 207ב →</a><a href="legal/income-tax-ordinance-btl.pdf#page=155" target="_blank" rel="noopener">Ordinance reference ↗</a><a href="https://www.gov.il/BlobFolder/reports/committees-reports/he/IncomeTax_intanational-tax211121.pdf" target="_blank" rel="noopener">Tax Authority explanation ↗</a></div>`;
 container.append(panel);
 const form=panel.querySelector('form');
 const output=panel.querySelector('[data-payment-timing-result]');
 const status=form.querySelector('[role="status"]');
 const verified=form.elements.namedItem('verified');
 const clear=()=>{output.hidden=true;status.textContent='';};
 form.addEventListener('input',event=>{
  if(event.target!==verified)verified.checked=false;
  clear();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clear();
  try{
   const r=foreignCreditPaymentYear({incomeYear:Number(form.elements.namedItem('incomeYear').value),
    paidOn:form.elements.namedItem('paidOn').value,ordinaryPaymentVerified:verified.checked});
   const explanation=r.withinWindow
    ? 'Use the original income year when reviewing this payment for foreign tax credit.'
    : 'Review this payment in the year it was paid. Check whether Israeli tax applies in that year to foreign income from the same source.';
   output.innerHTML=`<h4 tabindex="-1">Review tax year ${r.reviewYear}</h4>
    <p>Payment on ${formatDate(r.paidOn)} is ${r.withinWindow?'within':'after'} the ordinary 24-month window ending ${formatDate(r.windowEnds)}.</p>
    <p>${explanation}</p>`;
   output.hidden=false;
   output.querySelector('h4').focus({preventScroll:true});
  }catch(error){status.textContent=error.message;}
 });
}
