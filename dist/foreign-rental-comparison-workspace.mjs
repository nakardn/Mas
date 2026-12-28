import {foreignRentalComparison} from './rental-comparison.mjs';

const money = value => new Intl.NumberFormat('en-IL', {
 style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2
}).format(value);
const fields = [
 ['earned','Other taxable earned income'],
 ['expenses','Other expenses deductible under ordinary taxation'],
 ['foreignTax','Eligible foreign income tax paid on this rent'],
 ['ordinaryCredits','Verified personal credits on the ordinary route'],
 ['flatCredits','Verified personal credits for earned income on the 15% route']
];

export function bindForeignRentalComparison(){
 const panel=document.getElementById('rental-foreign');
 const details=document.createElement('details');
 details.className='card rental-reading';
 details.innerHTML=`<summary><strong>Compare 15% with ordinary taxation</strong></summary>
 <p>Both routes use the gross rent and allowable depreciation entered above. Under ordinary taxation, other eligible expenses can reduce the taxable rent, and foreign income tax may qualify for a credit.</p>
 <form class="rental-input">
  <div class="finance-two">
   ${fields.map(([name,label])=>`<label>${label} · ₪<input type="number" name="${name}" value="0" min="0" max="1000000000" step="any" inputmode="decimal" required></label>`).join('')}
   <label>Age by the end of this tax year<select name="age" required><option value="">Select age group</option><option value="under-60">Under 60</option><option value="60-plus">60 or older</option></select></label>
  </div>
  <p class="field-help">Enter shekel amounts for this year. Keep eligible foreign income tax out of deductible expenses. Enter route-specific Israeli personal credits, excluding foreign tax.</p>
  <label class="check"><input type="checkbox" name="verified" required><span>I verified full-year Israeli residence, attributed rent from one foreign rental income category, applicable expenses and current foreign tax. My other income is earned income. No prior credit balance, loss or other foreign income needs to be included.</span></label>
  <button class="button primary" type="submit">Compare Israeli tax →</button>
  <p class="field-help" role="status"></p>
 </form>
 <div data-foreign-rental-result hidden></div>
 <div class="inline-actions">
  <a href="#year-end/foreign-credit">Review foreign-credit balances →</a>
  <a href="#year-end/foreign-credit/payment-date">Check which year the foreign payment belongs to →</a>
  <a href="https://fs.knesset.gov.il/15/law/15_lsr_300605.pdf" target="_blank" rel="noopener">Section 122A as enacted ↗</a>
  <a href="https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-26-2002/he/Policy_IncomeTaxInst_hoz26-2002.pdf" target="_blank" rel="noopener">Tax Authority foreign-credit guidance ↗</a>
 </div>`;
 panel.append(details);
 const form=details.querySelector('form');
 const status=form.querySelector('[role="status"]');
 const result=details.querySelector('[data-foreign-rental-result]');
 const source=id=>document.getElementById(id);
 const number=input=>input.value===''?NaN:Number(input.value);
 const verified=form.elements.namedItem('verified');
 const clearResult=()=>{result.hidden=true;status.textContent='';};
 const clear=()=>{verified.checked=false;clearResult();};

 form.addEventListener('input',event=>{
  if(event.target===verified)clearResult();
  else clear();
 });
 source('rentalYear').addEventListener('change',clear);
 source('rentalForeignForm').addEventListener('input',clear);
 source('rentalForeignForm').addEventListener('reset',clear);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  result.hidden=true;
  try{
   const r=foreignRentalComparison({
    year:number(source('rentalYear')),gross:number(source('rentalForeignGross')),depreciation:number(source('rentalDepreciation')),
    scopeVerified:source('rentalForeignScope').checked,comparisonVerified:verified.checked,
    age60:form.elements.namedItem('age').value==='60-plus',
    ...Object.fromEntries(fields.map(([name])=>[name,number(form.elements.namedItem(name))]))
   });
   const {ordinary,fixed,difference}=r;
   const total=route=>route.total===null?'Needs review':money(route.total);
   const summary=difference===null?'Review how credits interact with additional tax before comparing totals.':
    Math.abs(difference)<.005?'Both routes give the same modeled Israeli income tax.':
    `${difference>0?'The 15% route':'Ordinary taxation'} gives ${money(Math.abs(difference))} less Israeli income tax in this comparison.`;
   result.innerHTML=`<h4 tabindex="-1">Israeli income tax · ${r.year}</h4><p>${summary}</p>
    <div class="finance-two">
     <section class="card"><h5>Ordinary taxation</h5><strong>${total(ordinary)}</strong>
      <p>Taxable rent ${money(ordinary.base)}. Israeli tax after personal credits, before the foreign credit and additional tax, ${money(ordinary.taxAfterPersonal)}.</p>
      <p>Foreign credit up to ${money(ordinary.foreignCreditCap)}. Used ${money(ordinary.foreignCredit)} of the eligible ${money(r.foreignTax)} paid abroad.</p>
      <p class="field-help">The limit is the rent’s share of ordinary taxable income multiplied by Israeli tax on ordinary income after personal credits.</p>
      <p>Additional tax before any credit coordination ${money(ordinary.additional.total)}.</p></section>
     <section class="card"><h5>15% route</h5><strong>${total(fixed)}</strong>
      <p>Taxable rent ${money(fixed.base)}. Tax on rent ${money(fixed.routeTax)}. Tax on earned income after personal credits ${money(fixed.earnedTaxAfterPersonal)}.</p>
      <p>Foreign credit ${money(0)}. Additional tax before any credit coordination ${money(fixed.additional.total)}.</p></section>
    </div><p class="field-help">The totals are before Israeli payments or withholding. Claim any foreign credit using the applicable return and supporting records.</p>`;
   result.hidden=false;
   result.querySelector('h4').focus({preventScroll:true});
   status.textContent='Comparison calculated.';
  }catch(error){status.textContent=error.message;}
 });
}
