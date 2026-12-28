import {taiwanEmploymentReview} from './taiwan-employment.mjs';

const agreement='./legal/evidence/followup-historical-taiwan-agreement.pdf';
const order='./legal/evidence/followup-historical-taiwan-gazette6861.pdf';
const tests=['No more than 183 days in every relevant 12-month period','Pay by or on behalf of an employer outside the work territory','Pay not borne by the employer’s permanent establishment or fixed base in the work territory'];

export function mountTaiwanEmployment(root){
 const panel=document.createElement('section');
 panel.id='rightsTaiwanEmployment';
 panel.className='finance-box';
 panel.hidden=true;
 const answers='<option value="unknown">Still to verify</option><option value="yes">Yes</option><option value="no">No</option>';
 panel.innerHTML=`<h4 id="rightsTaiwanEmploymentTitle" tabindex="-1">Check the Taiwan agreement’s short-stay rule for wages</h4>
 <p>Article 15 starts with where the employment was exercised. Use this check if you established treaty residence in one territory and performed the work in the other.</p>
 <form>
  <label>Where did you perform the covered work?<select name="work"><option value="Taiwan">Taiwan · treaty resident in Israel</option><option value="Israel">Israel · treaty resident in Taiwan</option></select></label>
  <label>Highest verified day count in any relevant 12-month period<input name="days" type="number" min="0" max="366" step="1" required></label>
  <p class="field-help">Check every 12-month period starting or ending in the relevant calendar year, including windows that cross New Year. Use the highest verified count.</p>
  <label>Was pay made by or on behalf of an employer resident in the work territory?<select name="localEmployer">${answers}</select></label>
  <label>Was pay borne by the employer’s permanent establishment or fixed base there?<select name="localBase">${answers}</select></label>
  <label class="check"><input type="checkbox" name="verified" required><span>I verified treaty residence, work location, the day count and that ordinary Article 15 employment applies. I’ve marked any unresolved employer facts as unknown.</span></label>
  <button type="submit" class="primary">Compare the three conditions</button><p class="field-help" role="status"></p>
 </form>
 <section class="finance-output" aria-label="Article 15 short-stay conditions" hidden></section>
 <div class="inline-actions"><a href="${agreement}#page=13">Read Article 15</a><a href="${order}#page=38">Read the Israeli order</a><a href="#year-end/foreign-credit">Review foreign tax paid and credit records</a></div>`;
 root.querySelector('.finance-body').append(panel);
 const form=panel.querySelector('form'), f=form.elements;
 const output=panel.querySelector('.finance-output'), status=form.querySelector('[role="status"]');
 const clear=()=>{output.hidden=true;status.textContent='';};
 form.addEventListener('input',event=>{
  if(event.target!==f.verified)f.verified.checked=false;
  clear();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clear();
  try{
   const r=taiwanEmploymentReview({days:f.days.valueAsNumber,localEmployer:f.localEmployer.value,localBaseBearsPay:f.localBase.value,verified:f.verified.checked});
   const territory=f.work.value==='Taiwan'?'Taiwan':'Israel';
   const heading={
    'short-stay':'All three short-stay conditions met',
    'ordinary-rule':'A short-stay condition is not met',
    'needs-evidence':'Further employer evidence is needed',
   }[r.status];
   const next={
    'short-stay':'On the verified facts, Article 15(2) assigns the covered wages only to the territory of treaty residence for taxation. Check any residence certificate and relief procedure.',
    'ordinary-rule':territory+' may tax the covered wages under Article 15(1). Check local law and any relief in the territory of treaty residence.',
    'needs-evidence':'The short-stay exception needs all three conditions. Check the employer’s residence and the records showing which business bore the wages.',
   }[r.status];
   output.innerHTML=`<h4 tabindex="-1">${heading}</h4><dl>${tests.map((label,i)=>`<div><dt>${label}</dt><dd>${r.checks[i]===null?'Pending':r.checks[i]?'Met':'Not met'}</dd></div>`).join('')}</dl><p>${next}</p>`;
   output.hidden=false;
   output.querySelector('h4').focus({preventScroll:true});
  }catch(error){status.textContent=error.message;}
 });
}
