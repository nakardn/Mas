import {downloadBlob} from './localized-download.mjs';
import {microAssetSale,microAssetYears,MICRO_ASSET_FORM,MICRO_ASSET_LAW} from './small-business.mjs';
import {csv} from './exports.mjs';

const money=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});

export function bindMicroAssetSale(host){
 const panel=document.createElement('details');
 panel.className='micro-sources';
 panel.id='microAssetSale';
 panel.innerHTML=`
  <summary><strong>After selling a business asset · §87ד(b)</strong></summary>
  <div>
   <p>When you claim the flat 30% deduction, you normally leave depreciation out of your expense entries. If you later sell an asset used in the business, §87ד(b) adds the maximum depreciation or amortization that could have been deducted for those years to the value used for tax.</p>
   <form id="microAssetForm">
    <div class="finance-two">
     <label>Tax year of sale<select name="saleYear"><option>2026</option><option>2025</option><option>2024</option></select></label>
     <label>First year the asset was used in the business<input name="firstUseYear" type="number" min="1900" max="2026" step="1" required></label>
    </div>
    <label>Sale value before this adjustment (₪)<input name="saleValue" type="text" inputmode="decimal" required></label>
    <p class="field-help">Use one asset. Verify its sale value and its depreciation or amortization under the rules for that asset, including the applicable period and remaining amount. Enter the amount for each year in which you actually claimed the 30% deduction.</p>
    <div id="microAssetYears"></div>
    <label class="check"><input name="confirmed" type="checkbox" required><span>I matched the sale and asset register to the actual 30% deduction claims and checked that this adjustment is not already included in the sale value.</span></label>
    <div class="inline-actions"><button type="submit" class="button primary">Calculate the sale value for tax</button><button type="reset" class="subtle">Clear asset</button></div>
   </form>
   <p id="microAssetStatus" role="status"></p>
   <div id="microAssetResult" class="micro-equation" hidden aria-live="polite"></div>
   <p class="field-help">Use the adjusted amount when reconciling the sale-value side of the calculation. Check any cost-basis adjustments for ordinary depreciation in other years. Keep this addition visible once, with the corresponding years and records. For land appreciation tax, use the applicable real estate reporting route.</p>
   <div class="inline-actions"><a href="${MICRO_ASSET_LAW}">Read the enacted §87ד(b)</a><a href="${MICRO_ASSET_FORM}">2025 Form 1399י · individual asset sales</a><a href="#investments/capital/reporting">Review the asset sale and filing steps</a></div>
  </div>`;
 host.querySelector('.micro-body').append(panel);
 const form=panel.querySelector('form'),fields=form.elements;
 const status=panel.querySelector('#microAssetStatus'),out=panel.querySelector('#microAssetResult');
 const yearFields=panel.querySelector('#microAssetYears');
 let result=null;
 const clear=()=>{
  result=null;
  status.textContent='';
  out.hidden=true;
  out.replaceChildren();
 };
 const renderYears=()=>{
  const previous=new Map([...yearFields.querySelectorAll('fieldset')].map(row=>[
   row.dataset.assetYear,[row.querySelector('select').value,row.querySelector('input').value],
  ]));
  const saleYear=Number(fields.saleYear.value);
  fields.firstUseYear.max=String(saleYear);
  const years=microAssetYears(fields.firstUseYear.valueAsNumber,saleYear);
  yearFields.innerHTML=years.map(year=>`<fieldset class="finance-two micro-asset-year" data-asset-year="${year}">
   <legend>${year}</legend>
   <label>Was the flat deduction claimed?
    <select required><option value="">Check this year</option><option value="claimed">Claimed</option><option value="not-claimed">No flat deduction claimed</option></select>
   </label>
   <label hidden>Maximum depreciation or amortization (₪)<input type="text" inputmode="decimal" required disabled></label>
  </fieldset>`).join('');
  for(const row of yearFields.querySelectorAll('fieldset')){
   const [choice,maximum]=previous.get(row.dataset.assetYear)??['',''];
   row.querySelector('select').value=choice;
   const input=row.querySelector('input');
   input.disabled=input.parentElement.hidden=choice!=='claimed';
   input.value=maximum;
  }
 };
 form.addEventListener('input',event=>{
  clear();
  if(event.target!==fields.confirmed)fields.confirmed.checked=false;
  if(event.target===fields.saleYear||event.target===fields.firstUseYear)renderYears();
  else if(event.target.matches('[data-asset-year] select')){
   const input=event.target.closest('fieldset').querySelector('input');
   input.disabled=input.parentElement.hidden=event.target.value!=='claimed';
   if(input.disabled)input.value='';
  }
 });
 form.addEventListener('reset',()=>queueMicrotask(()=>{
  yearFields.replaceChildren();
  renderYears();
  clear();
 }));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clear();
  try{
   result=microAssetSale({
    firstUseYear:fields.firstUseYear.valueAsNumber,saleYear:Number(fields.saleYear.value),
    saleValue:fields.saleValue.value,confirmed:fields.confirmed.checked,
    years:[...yearFields.querySelectorAll('fieldset')].map(row=>({
     year:Number(row.dataset.assetYear),status:row.querySelector('select').value,maximum:row.querySelector('input').value,
    })),
   });
   const fraction=result.adjustedSaleValue ? 100*result.addition/result.adjustedSaleValue : 0;
   out.innerHTML=`
    <div><span>Sale value before this adjustment</span><strong>${money.format(result.saleValue)}</strong></div>
    <div><span>Depreciation or amortization added under §87ד(b)</span><strong>${money.format(result.addition)}</strong></div>
    <div><span>Adjusted sale value for the tax calculation</span><strong>${money.format(result.adjustedSaleValue)}</strong></div>
    <div class="micro-bar" aria-hidden="true"><i style="width:${100-fraction}%"></i><span style="width:${fraction}%"></span></div>
    <p class="field-help">The adjusted sale value is one input to the gain calculation.</p>
    <ul>${result.years.map(row=>`<li>${row.year} · ${row.status==='claimed'?money.format(row.addition)+' added':'No flat deduction claimed'}</li>`).join('')}</ul>
    <button type="button" class="button secondary" data-micro-asset-download>Download the asset adjustment</button>`;
   out.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
 out.addEventListener('click',event=>{
  if(!event.target.closest('[data-micro-asset-download]')||!result)return;
  const rows=[['MAS · §87ד(b) asset sale adjustment',result.saleYear],['Sale value before adjustment',result.saleValue],['Amount added',result.addition],['Adjusted sale value',result.adjustedSaleValue],['Tax year','Flat deduction','Amount added'],...result.years.map(row=>[row.year,row.status,row.addition])];
  const url=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='MAS-microbusiness-asset-sale.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
}
