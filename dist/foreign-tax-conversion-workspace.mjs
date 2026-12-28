import {foreignTaxRateDate,translateForeignTax} from './foreign-credit-components.mjs';

const amountFormat=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const bank='https://www.boi.org.il/en/economic-roles/financial-markets/exchange-rates/';
const gazette='./legal/evidence/followup-procedure-foreign-currency-gazette6280.pdf';

export function bindForeignTaxConversion(container){
 const panel=document.createElement('details');
 panel.id='foreignTaxConversion';
 panel.className='finance-box';
 panel.innerHTML=`<summary><strong id="foreignTaxConversionTitle" tabindex="-1">Convert foreign tax paid into shekels</strong></summary>
 <p>The conversion uses the payment date or the last day of the original Israeli tax year, depending on when the foreign tax was paid. Use one actual payment at a time.</p>
 <form data-conversion-date>
  <div class="finance-two">
   <label>Israeli tax year of the income<select name="year"><option>2024</option><option selected>2025</option><option>2026</option></select></label>
   <label>Actual foreign tax payment date<input name="paid" type="date" required></label>
  </div>
  <label class="check"><input name="confirmed" type="checkbox" required><span>I verified the payment, its original Israeli tax year ending on 31 December, and that the ordinary foreign-tax payment rule applies.</span></label>
  <button type="submit" class="primary">Find the exchange-rate date</button>
  <p class="field-help" role="status"></p>
 </form>
 <section class="finance-output" data-quote-panel hidden>
  <h4 tabindex="-1" data-rate-date></h4><p data-date-rule></p>
  <p>Look up the Bank of Israel representative rate for the date shown. If there was no publication that day, use the most recent rate published beforehand. Currencies without a published rate require the separate US-dollar conversion rule.</p>
  <div class="inline-actions"><a href="${bank}">Look up representative rates</a></div>
  <form data-conversion-quote>
   <div class="finance-two">
    <label>Foreign tax paid · foreign-currency units<input name="amount" type="number" min="0" max="1000000000" step="any" required></label>
    <label>Published rate · ₪ per quoted unit or bundle<input name="quote" type="number" min="0.00000001" max="1000000000" step="any" required></label>
    <label>Foreign-currency units in the published quote<input name="quoteUnits" type="number" min="1" max="1000000" step="1" value="1" required></label>
   </div>
   <label class="check"><input name="verified" type="checkbox" required><span>I checked the representative rate for the date shown and how many units it quotes.</span></label>
   <button type="submit" class="primary">Convert to shekels</button>
   <p role="status"></p>
  </form>
 </section>
 <div class="inline-actions"><a href="${gazette}#page=7">Read conversion rule 6</a><a href="${gazette}#page=6">Read the rate definition</a><a href="#ordinance/סעיף_240א">Read §240א</a></div>`;
 container.append(panel);
 const timingForm=panel.querySelector('[data-conversion-date]');
 const quotePanel=panel.querySelector('[data-quote-panel]');
 const quoteForm=panel.querySelector('[data-conversion-quote]');
 const heading=panel.querySelector('[data-rate-date]');
 const dateStatus=timingForm.querySelector('[role="status"]');
 const quoteStatus=quoteForm.querySelector('[role="status"]');
 const timingFields=timingForm.elements, quoteFields=quoteForm.elements;
 const clearQuote=()=>{quotePanel.hidden=true;quoteForm.reset();quoteStatus.textContent='';};
 timingForm.addEventListener('input',event=>{
  if(event.target!==timingFields.confirmed)timingFields.confirmed.checked=false;
  clearQuote();
  dateStatus.textContent='';
 });
 timingForm.addEventListener('submit',event=>{
  event.preventDefault();
  clearQuote();
  try{
   const r=foreignTaxRateDate({incomeYear:Number(timingFields.year.value),paidOn:timingFields.paid.value,ordinaryPaymentVerified:timingFields.confirmed.checked});
   heading.textContent='Exchange-rate date · '+r.rateDate;
   const basis=r.rule==='6(2)'?'Use the last day of the original Israeli tax year.':'Use the actual payment date.';
   panel.querySelector('[data-date-rule]').textContent='Rule '+r.rule+' · '+basis+' For the Israeli credit, review tax year '+r.reviewYear+(r.sameSourcePaymentYearReview?' and Israeli tax on foreign income from the same source.':'.');
   quotePanel.hidden=false;
   heading.focus({preventScroll:true});
  }catch(error){dateStatus.textContent=error.message;}
 });
 quoteForm.addEventListener('input',event=>{
  if(event.target!==quoteFields.verified)quoteFields.verified.checked=false;
  quoteStatus.textContent='';
 });
 quoteForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(quotePanel.hidden||!quoteFields.verified.checked)return;
  try{
   const value=translateForeignTax({amount:quoteFields.amount.valueAsNumber,quote:quoteFields.quote.valueAsNumber,quoteUnits:quoteFields.quoteUnits.valueAsNumber});
   quoteStatus.textContent=amountFormat.format(value)+' · foreign tax translated into shekels. Apply the applicable credit rules to determine how much is usable.';
  }catch(error){quoteStatus.textContent=error.message;}
 });
}
