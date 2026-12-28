import {seafarerDeduction} from './seafarer.mjs';

const shekel=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const usd=new Intl.NumberFormat('en',{style:'currency',currency:'USD',maximumFractionDigits:0});

export function bindSeafarer() {
 const panel=document.createElement('details');
 panel.className='explainer dp-workspace';
 panel.id='seafarerWorkspace';
 panel.innerHTML=`<summary><strong id="seafarerTitle" tabindex="-1">Seafarer deduction · ניכוי לימאים</strong><span>＋</span></summary>
  <div class="method">
   <h3>How much of the foreign-currency pay can you deduct?</h3>
   <p>The deduction is limited to the lowest of the eligible amount your employer paid in foreign currency, half of the qualifying pay aboard, and the shekel equivalent of US$41 per qualifying day.</p>
   <form id="seafarerForm">
    <div class="rpt-grid">
     <label>Tax year<select name="year"><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></label>
     <label>Qualifying international voyage days<input name="voyageDays" type="number" min="0" max="366" step="1" required></label>
     <label>Separate approved Hadera unloading days<input name="haderaDays" type="number" min="0" max="366" step="1" value="0" required></label>
     <label>Employment income aboard qualifying vessels · ₪<input name="shipPay" type="number" min="0" max="1000000000" step=".01" required></label>
     <label>Eligible foreign-currency pay, in shekels · ₪<input name="foreignCurrencyPay" type="number" min="0" max="1000000000" step=".01" required></label>
     <label>Verified conversion for the daily cap · ₪ per US$<input name="usdRate" type="number" min=".000001" max="100" step=".000001" required></label>
    </div>
    <p class="field-help">Use your verified conversion basis. If payroll used several rates, use their day-weighted equivalent only if it reproduces the verified total cap.</p>
    <details class="dp-sources" id="seafarerConsecutive"><summary>Check a continuous period across two tax years</summary>
     <p class="field-help">Enter the first and last consecutive qualifying dates. Include only the selected year’s qualifying days in the totals above.</p>
     <div class="rpt-grid">
      <label>First qualifying day<input type="date" name="consecutiveStart"></label>
      <label>Last qualifying day<input type="date" name="consecutiveEnd"></label>
     </div>
    </details>
    <label class="rpt-check"><input name="confirmed" type="checkbox"> I checked the vessel, eligible voyages, pay and conversion. The day counts are distinct and any Hadera days meet the 24-hour rule and have employer approval.</label>
    <button type="submit" class="primary">Calculate the deduction</button>
   </form>
   <div class="dp-result" id="seafarerResult" role="status" aria-live="polite" hidden></div>
   <details class="dp-sources"><summary>Which vessel and days qualify?</summary>
    <p>The ship must be registered in Israel or required to register. A qualifying voyage goes from one country to another and includes a port that is neither Israeli nor under Israeli control. Employer-approved periods of 24 consecutive hours aboard while unloading coal off Hadera at the end of such a voyage can count. The regulations require at least 50 qualifying days in one tax year or 50 consecutive qualifying days across two tax years. Rule 3 excludes the separate specified-expense deduction under the 1972 regulations.</p>
    <div class="inline-actions">
     <a href="./legal/evidence/followup-procedure-seafarer-regulations.pdf#page=1" target="_blank" rel="noopener">1978 seafarer regulations ↗</a>
     <a href="./legal/evidence/followup-procedure-seafarer-gazette-5454.pdf#page=6" target="_blank" rel="noopener">1992 Gazette amendment ↗</a>
     <a href="./legal/evidence/followup-procedure-seafarer-employer-126-2024.pdf#page=15" target="_blank" rel="noopener">Tax Authority 2024 employer reporting, record field 51א ↗</a>
    </div>
   </details>
  </div>`;
 document.getElementById('foreignStayWorkspace').after(panel);
 const form=panel.querySelector('form');
 const field=name=>form.elements.namedItem(name);
 const result=panel.querySelector('#seafarerResult');
 form.addEventListener('input',event=>{
  result.hidden=true;
  result.textContent='';
  if(event.target!==field('confirmed'))field('confirmed').checked=false;
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  result.hidden=false;
  try{
   const args=Object.fromEntries(['voyageDays','haderaDays','shipPay','foreignCurrencyPay','usdRate'].map(name=>[name,field(name).valueAsNumber]));
   const r=seafarerDeduction({...args,year:Number(field('year').value),
    consecutiveStart:field('consecutiveStart').value,consecutiveEnd:field('consecutiveEnd').value,confirmed:field('confirmed').checked});
   const f=value=>shekel.format(value);
   result.innerHTML=`<h4>Seafarer deduction for this year · ${f(r.deduction)}</h4>
    <p>${r.days} qualifying days this year.${r.consecutiveDays ? ' The continuous period spans '+r.consecutiveDays+' days.' : ''} ${r.eligible ? 'The minimum-days condition is met.' : 'The minimum-days condition is unmet.'}</p>
    <p>Foreign-currency pay ${f(r.foreignCurrencyPay)}. Half of ship pay ${f(r.wageLimit)}. Daily limit ${usd.format(r.dailyUsd)} equivalent to ${f(r.dailyLimit)}.</p>
    <p>Ship pay after this deduction · ${f(r.remainingShipPay)}.</p>`;
  }catch(error){result.textContent=error.message;}
 });
}
