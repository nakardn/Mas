import {foreignCreditCorrection} from './foreign-credit-components.mjs';

const shekels=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});

export function bindForeignCreditCorrection(container){
 const panel=document.createElement('details');
 panel.id='foreignCreditCorrection';
 panel.className='finance-box';
 panel.innerHTML=`<summary><strong id="foreignCreditCorrectionTitle" tabindex="-1">Compare a revised foreign-tax credit</strong></summary>
 <p>A foreign refund or a changed assessment can alter the Israeli credit for the same income. Compare the original credit with the recomputed amount. Use the Israeli credit figures after applying the relevant source ceiling and any excess-credit rules.</p>
 <form>
  <div class="finance-two">
   <label>Reason for the review<select name="cause" required><option value="">Choose the reason</option><option value="foreign-tax">Foreign tax changed, including a refund</option><option value="israeli-tax">Israeli tax changed</option><option value="controlled-loss">The §207ד controlled-business loss restriction applies</option></select></label>
   <label>Original Israeli foreign-tax credit · ₪<input type="number" name="originalCredit" min="0" max="1000000000" step="0.01" required></label>
   <label>Recomputed Israeli foreign-tax credit · ₪<input type="number" name="revisedCredit" min="0" max="1000000000" step="0.01" required></label>
  </div>
  <p class="field-help">For an optional calendar comparison, identify the relevant assessment, change or decision using the Israeli and foreign records. Use the applicable event date after reviewing the whole record.</p>
  <div class="finance-two">
   <label>Verified relevant event date<input type="date" name="decisionDate"></label>
   <label>Assessment or claim date<input type="date" name="actionDate"></label>
  </div>
  <label class="check"><input type="checkbox" name="verified" required><span>I compared the same taxpayer, income source and year, and independently verified the credit amounts and any dates I entered.</span></label>
  <button type="submit" class="primary">Compare the credit amounts</button>
  <p class="field-help" role="status"></p>
 </form>
 <section class="finance-output" aria-label="Credit correction comparison" hidden></section>
 <p>Retain the original return and credit calculation, both tax authorities’ records, and proof of additional payments or refunds. The 2025 foreign-income annexes include a commitment to inform the assessing officer of changes or refunds to foreign tax reported on the form.</p>
 <div class="inline-actions"><a href="#ordinance/סעיף_210">Read §210</a><a href="./legal/income-tax-ordinance-btl.pdf#page=155">Ordinance PDF</a><a href="./legal/foreign-credit-circular26-2002.pdf#page=22">Tax Authority Circular · §9</a><a href="./legal/evidence/followup-historical-worksource1324.pdf#page=2">2025 individual annex 1324</a><a href="./legal/evidence/corporate-form1323-2025.pdf#page=2">2025 corporate annex 1323</a></div>`;
 container.append(panel);
 const form=panel.querySelector('form');
 const field=name=>form.elements.namedItem(name);
 const verified=field('verified');
 const output=panel.querySelector('.finance-output');
 const status=form.querySelector('[role="status"]');
 const clear=()=>{output.hidden=true;status.textContent='';};
 form.addEventListener('input',event=>{
  if(event.target!==verified)verified.checked=false;
  clear();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clear();
  try{
   const r=foreignCreditCorrection({cause:field('cause').value,originalCredit:field('originalCredit').valueAsNumber,revisedCredit:field('revisedCredit').valueAsNumber,verified:verified.checked,decisionDate:field('decisionDate').value,actionDate:field('actionDate').value});
   const heading=r.difference<0?'Lower recomputed credit':r.difference>0?'Higher recomputed credit':'No change to the credit amount';
   const comparisons={'preceding-event':'The entered action predates the entered event. Check both dates.',before:'The entered action is before that reference.',on:'The entered action falls on that reference. Check the applicable last-day rules.',after:'The entered action is after that reference.'};
   output.innerHTML=`<h4 tabindex="-1">${heading}</h4><strong class="finance-amount">${shekels.format(Math.abs(r.difference))}</strong><p>Difference between the two Israeli credit amounts. Check the assessment separately for any resulting payment or refund.</p>
    ${r.reference?`<p><strong>Two-year calendar reference · ${r.reference}</strong></p><p>${comparisons[r.comparison]??'Enter an assessment or claim date to compare.'} Confirm the qualifying event and counting rules for the actual file.</p>`:''}`;
   output.hidden=false;
   output.querySelector('h4').focus({preventScroll:true});
  }catch(error){status.textContent=error.message;}
 });
}
