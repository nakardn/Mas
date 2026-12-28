import {specialForeignCredit} from './foreign-credit-components.mjs';

const money=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});

export function bindSpecialForeignCredit(container){
 const panel=document.createElement('details');
 panel.id='foreignCreditSpecial';
 panel.className='finance-box';
 panel.innerHTML=`<summary><strong id="foreignCreditSpecialTitle" tabindex="-1">Check the credit on special-rate or exempt foreign income</strong></summary>
 <p>For an eligible special-rate source, the ceiling is the Israeli tax on that same income. If the income is exempt in Israel, tax paid abroad on it gives no credit under §201(a).</p>
 <form>
  <label>Verified treatment in Israel<select name="treatment" required><option value="">Choose the treatment</option><option value="special">Special rate that permits a foreign-tax credit</option><option value="exempt">Fully exempt foreign income</option></select></label>
  <div class="finance-two">
   <label data-source-tax hidden>Israeli tax on this foreign-income source before the credit · ₪<input name="sourceTax" type="number" min="0" max="1000000000" step="0.01" required disabled></label>
   <label>Foreign tax paid on the same source · ₪<input name="foreignTax" type="number" min="0" max="1000000000" step="0.01" required></label>
  </div>
  <label class="check"><input name="verified" type="checkbox" required><span>I verified the treatment, source, amount paid and applicable tax year. For the special-rate case, I checked that the rate allows this credit, the tax is eligible, and there is no prior excess credit available to use.</span></label>
  <button type="submit" class="primary">Compare the source taxes</button>
  <p class="field-help" role="status"></p>
 </form>
 <section class="finance-output" aria-label="Foreign-tax credit comparison" hidden></section>
 <p class="field-help">If you chose the §122א foreign rental route, check its specific restriction on foreign-tax credits. For regular-rate taxable income, use the ordinary basket calculator above.</p>
 <div class="inline-actions"><a href="#ordinance/סעיף_201">Read §201</a><a href="#ordinance/סעיף_204">Read §204</a><a href="./legal/income-tax-ordinance-btl.pdf#page=154">Ordinance PDF</a><a href="./legal/foreign-credit-circular26-2002.pdf#page=13">Tax Authority Circular 26/2002 · §4.1.2</a></div>`;
 container.append(panel);
 const form=panel.querySelector('form');
 const field=name=>form.elements.namedItem(name);
 const output=panel.querySelector('.finance-output');
 const status=form.querySelector('[role="status"]');
 const treatment=field('treatment');
 const sourceTax=field('sourceTax');
 const verified=field('verified');
 const clear=()=>{output.hidden=true;status.textContent='';};
 form.addEventListener('input',event=>{
  if(event.target!==verified)verified.checked=false;
  if(event.target===treatment){
   const exemptOrUnset=treatment.value!=='special';
   sourceTax.disabled=exemptOrUnset;
   panel.querySelector('[data-source-tax]').hidden=exemptOrUnset;
   sourceTax.value='';
  }
  clear();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clear();
  try{
   const r=specialForeignCredit({treatment:treatment.value,israeliSourceTax:sourceTax.valueAsNumber,foreignTax:field('foreignTax').valueAsNumber,verified:verified.checked});
   const share=r.cap?100*r.credit/r.cap:0;
   const heading=r.treatment==='exempt'?'Fully exempt income · no credit':'Credit against the tax on this source';
   const rows=[['Israeli tax on this source before the credit',r.cap],['Israeli tax remaining on this source',r.remainingIsraeliTax],['Foreign tax unapplied in this comparison',r.unappliedForeignTax]];
   output.innerHTML=`<h4 tabindex="-1">${heading}</h4><strong class="finance-amount">${money.format(r.credit)}</strong>
    ${r.cap?`<div class="finance-stack" role="img" aria-label="${money.format(r.credit)} credit out of ${money.format(r.cap)} Israeli tax on this source"><i style="width:${share}%"></i></div>`:''}
    <dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${money.format(value)}</dd></div>`).join('')}</dl>
    <p>${r.treatment==='exempt'?'The foreign tax does not create excess credit under this route.':'Check §205א separately for any unused eligible tax and its future use.'}</p>`;
   output.hidden=false;
   output.querySelector('h4').focus({preventScroll:true});
  }catch(error){status.textContent=error.message;}
 });
}
