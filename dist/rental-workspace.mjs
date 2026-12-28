import {downloadBlob} from './localized-download.mjs';
import {domesticRental,foreignRental,rentalExemptionYear,rentalExemptionCeiling,rentalOverlap,rentalPaymentReference,rentalSaleDepreciation,RENT_MONTHS,RENT_EXAMPLES} from './rentals.mjs';
import {bindRentalComparison} from './rental-comparison-workspace.mjs';
import {residentialRentalDepreciation} from './rental-comparison.mjs';
import {bindForeignRentalComparison} from './foreign-rental-comparison-workspace.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),num=id=>Number($(id).value),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const keys={domestic:'Domestic',exemption:'Exemption',foreign:'Foreign'},state={domestic:null,exemption:null,foreign:null};const examples={domestic:'',exemption:'',foreign:''};
function mark(){document.querySelectorAll('[data-rental-example]').forEach(b=>b.setAttribute('aria-pressed',String(Object.values(examples).includes(b.dataset.rentalExample))));}
function clear(mode,{keepExample=false}={}){state[mode]=null;if(!keepExample){examples[mode]='';mark();}const k=keys[mode];$('rental'+k+'Result').innerHTML='<span class="eyebrow">INPUTS CHANGED</span><h3>Calculate again to update this route.</h3><p>The earlier result and download have been cleared.</p>';$('rental'+k+'Status').textContent='Review the amounts and route conditions, then calculate.';if(mode==='domestic')syncRentalReport();}
function syncTenant(){const yes=$('rentalTenant').checked;$('rentalTenantFields').hidden=!yes;for(const id of ['rentalPaid','rentalTenantVerified']){$(id).disabled=!yes;$(id).required=yes;}}
function syncExemptionCeiling(){const year=num('rentalYear');$('rentalExemptionCeiling').textContent=`Monthly ceiling for ${year} · ${fmt(rentalExemptionCeiling(year))}.`;}
function reveal(mode){const result=$('rental'+keys[mode]+'Result'),heading=result.querySelector('h3');heading.tabIndex=-1;heading.focus({preventScroll:true});result.scrollIntoView({behavior:'instant',block:'start'});}
function rows(){return RENT_MONTHS.map((_,i)=>({household:num('rentalTotal'+i),selected:num('rentalSelected'+i)}));}
function breakdown(items){return '<dl class="invest-breakdown">'+items.map(([label,n])=>`<div><dt>${label}</dt><dd>${fmt(n)}</dd></div>`).join('')+'</dl>';}
function resultFooter(mode){return `<p class="rental-notice"><strong>One route component.</strong> Eligibility, filing duty, additional tax and the complete ordinary assessment remain separate. No tax return or payment has been submitted.</p><button type="button" class="button secondary" data-rental-download="${mode}">↓ Download route worksheet</button>`;}
function renderDomestic(){const r=domesticRental({year:num('rentalYear'),gross:num('rentalGross'),tenantRelief:$('rentalTenant').checked,qualifyingPaid:$('rentalTenant').checked?num('rentalPaid'):0,scopeVerified:$('rentalDomesticScope').checked,tenantConditionsVerified:$('rentalTenantVerified').checked});state.domestic=r;
 $('rentalDomesticResult').innerHTML=`<span class="eyebrow">SECTION 122 · ${r.year}${examples.domestic?' · PUBLISHED INPUTS':''}</span><h3>10% of the verified route base.</h3><strong class="invest-big">${fmt(r.routeTax)}</strong><p class="rental-caption">Domestic route tax component · before additional tax</p>${breakdown([['Annual gross rent',r.gross],['Permitted §122(f) deduction',r.deduction],['Base subject to 10%',r.base]])}${r.tenantRelief?`<div class="rental-cap"><strong>The minimum of three amounts</strong><p>${fmt(r.qualifyingPaid)} qualifying payment · ${fmt(r.gross)} rent · ₪90,000 annual cap.</p><p>${fmt(r.unrelievedPayment)} of the payment is outside this deduction. It is not a loss or carry-forward calculated by MAS.</p></div>`:'<p>No ordinary expenses, depreciation, exemption or personal credits have been deducted in this component.</p>'}${resultFooter('domestic')}`;$('rentalDomesticStatus').textContent=examples.domestic?'Published inputs calculated under the selected year’s verified rule. Conditions are source-example assumptions, not a personal assessment.':'10% component calculated within the confirmed scope.';syncRentalReport();reveal('domestic');}
function renderForeign(){const r=foreignRental({year:num('rentalYear'),gross:num('rentalForeignGross'),depreciation:num('rentalDepreciation'),scopeVerified:$('rentalForeignScope').checked});state.foreign=r;$('rentalForeignResult').innerHTML=`<span class="eyebrow">SECTION 122A · ${r.year}</span><h3>15% after eligible depreciation.</h3><strong class="invest-big">${fmt(r.routeTax)}</strong><p class="rental-caption">Foreign route tax component · before additional tax</p>${breakdown([['Verified gross rent in shekels',r.gross],['Eligible depreciation',r.depreciation],['Base subject to 15%',r.base],['Foreign-tax credit in this route',0]])}<p>Other expenses and foreign tax paid are not subtracted. Compare a complete ordinary assessment separately; this figure does not establish the preferred route.</p>${resultFooter('foreign')}`;$('rentalForeignStatus').textContent='15% component calculated. Shekel conversion and depreciation are user-verified inputs.';reveal('foreign');}
function renderExemption(){const r=rentalExemptionYear({year:num('rentalYear'),months:rows(),apportionableExpenses:num('rentalExpenses'),scopeVerified:$('rentalExemptionScope').checked});state.exemption=r;
 $('rentalExemptionResult').innerHTML=`<span class="eyebrow">MONTHLY EXEMPTION BASE · ${r.year}${examples.exemption?' · PUBLISHED INPUTS':''}</span><h3>${fmt(r.exempt)} of the selected rent is exempt.</h3><p>The ${fmt(r.months[0].ceiling)} exemption ceiling was tested separately in every month using all relevant household residential rent.</p>${breakdown([['Household residential rent · all dwellings',r.household],['Selected property rent',r.selected],['Selected property exempt income',r.exempt],['Selected remainder before expenses',r.taxableBeforeExpenses],['Proportionate eligible expenses',r.allowedExpenses]])}<div class="rental-base"><span>Selected ordinary-assessment base</span><strong>${fmt(r.ordinaryBase)}</strong><p>This is income, not tax due. The remainder of this property is not taxed at 10% inside the exemption route.</p></div>${r.apportionableExpenses?`<p class="field-help">Expense allocation: ${fmt(r.apportionableExpenses)} × ${(r.expenseFraction*100).toFixed(4)}% taxable share. The worksheet does not recognize unverified expenses or a loss.</p>`:''}<details class="rental-month-result" open><summary>See all twelve monthly tests</summary><p class="field-help">Green = selected exempt rent; gold = selected remainder before expenses. Other properties are included in the ceiling test but their tax is not calculated.</p>${r.months.map(m=>`<div class="rental-month-line"><strong>${m.month.slice(0,3)}</strong><div><div class="rental-month-track" role="img" aria-label="${m.month}: ${fmt(m.exempt)} exempt; ${fmt(m.taxableBeforeExpenses)} before expenses"><i style="width:${m.selected?m.exempt/m.selected*100:0}%"></i><b style="width:${m.selected?m.taxableBeforeExpenses/m.selected*100:0}%"></b></div><small>${fmt(m.exempt)} exempt · ${fmt(m.taxableBeforeExpenses)} remainder</small></div></div>`).join('')}</details>${resultFooter('exemption')}`;$('rentalExemptionStatus').textContent=examples.exemption?'Published inputs calculated. Source whole-shekel rounding is distinguished from unrounded arithmetic.':'Monthly exemption and proportionate base calculated within the confirmed scope.';reveal('exemption');}
function download(mode){const r=state[mode];if(!r)return;let list=[['MAS rental route worksheet',mode],['Tax year',r.year],['Scope','Selected route component only; not complete tax, filing duty, approval or payment']];
 if(mode==='domestic')list.push(['Annual gross rent',r.gross],['Section 122(f) used',r.tenantRelief],['Verified qualifying payment',r.qualifyingPaid],['Allowed deduction',r.deduction],['Payment outside deduction; no loss determined',r.unrelievedPayment],['10% route base',r.base],['Route tax before additional layers',r.routeTax],['Conditions','Individual nonbusiness Israeli residential rent; 122(f) requires sole dwelling, family aggregation, eligible overlapping-period payment, no relative and no duplicate deduction']);
 if(mode==='foreign')list.push(['Verified shekel gross rent',r.gross],['Verified Israeli tax depreciation',r.depreciation],['15% route base',r.base],['Route tax before additional layers',r.routeTax],['Foreign-tax credit under this route',0],['Conditions','Individual nonbusiness foreign real estate; other expenses, offsets, credits and exemptions excluded; conversion and depreciation verified outside MAS']);
 if(mode==='exemption')list.push(['Household annual rent',r.household],['Selected property rent',r.selected],['Selected exempt income',r.exempt],['Remainder before expenses',r.taxableBeforeExpenses],['Verified apportionable expenses',r.apportionableExpenses],['Taxable share',r.expenseFraction],['Proportionate expenses',r.allowedExpenses],['Ordinary-assessment base; not tax',r.ordinaryBase],['Limits','One selected eligible property; monthly household total includes other residential rents. No other-property tax, complete ordinary tax or approved loss calculated.'],[],['Month','Household total','Selected rent','Adjusted ceiling','Exempt selected rent','Remainder before expenses'],...r.months.map(m=>[m.month,m.household,m.selected,m.adjustedCeiling,m.exempt,m.taxableBeforeExpenses]));
 list.push([],['Law','Income Tax Ordinance sections 121, 121B, 122, 122A; separate residential exemption law'],['Reference','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=119'],['Exemption law','https://www.btl.gov.il/Laws1/02_0103_100002.pdf'],['No filing','MAS submits nothing. Verify the applicable official service, deadlines, payment and acknowledgement.']);
 const url=URL.createObjectURL(downloadBlob([csv(list)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=`MAS-${r.year}-rental-${mode}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function setRentalMode(mode='domestic'){const modes=['compare',...Object.keys(keys)];mode=modes.includes(mode)?mode:'domestic';for(const name of modes){$('rental-'+name).hidden=name!==mode;const a=document.querySelector(`[data-rental-mode="${name}"]`);if(name===mode)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}}
export function loadDomesticRentalGross({year,gross}){
 rentalExemptionCeiling(year);
 if(!Number.isFinite(gross)||gross<=0||gross>1e9)throw new RangeError('The selected gross must be positive and at most ₪1 billion.');
 const yearField=$('rentalYear'),grossField=$('rentalGross');
 yearField.value=String(year);
 yearField.dispatchEvent(new Event('change',{bubbles:true}));
 $('rentalTenant').checked=false;
 grossField.value=String(gross);
 grossField.dispatchEvent(new Event('input',{bubbles:true}));
 $('rentalDomesticStatus').textContent='Selected receipts loaded. Add any other rent for this year and confirm the 10% route before calculating.';
 location.hash='#investments/rent/domestic';
}
function bindRentalPayment(){
 const form=$('rentalPaymentForm'),output=$('rentalPaymentResult');
 const {adjustmentConfirmed}=form.elements;
 const format=new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'});
 const date=value=>format.format(new Date(value));
 form.addEventListener('input',event=>{
  if(['adjustedDate','advances'].includes(event.target.name))adjustmentConfirmed.checked=false;
  output.textContent='';
 });
 $('rentalYear').addEventListener('change',()=>{
  form.reset();
  output.textContent='';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const result=rentalPaymentReference({
   ...Object.fromEntries(new FormData(form)),year:num('rentalYear'),adjustmentConfirmed:adjustmentConfirmed.checked,
  });
  if(result.status==='review-advances'){
   output.textContent='Section 122(a1) makes an exception for §175 advances paid in the same tax year. Check your advances and any remaining balance with the Tax Authority.';
   return;
  }
  if(result.status!=='reference'){
   output.textContent='Verify whether §175 advances were paid during the tax year.';
   return;
  }
  const messages=[`Day 30 after year-end is ${date(result.calendarReference)}.`];
  if(result.skippedLastDays.length)messages.push(`It falls on Saturday. The statutory rest-day reference is ${date(result.lastDayReference)}.`);
  messages.push(`The Tax Authority’s online service page gives 31 January of the following year as its general date.`);
  if(result.lastDayReference!==result.servicePageDate)messages.push('The dates differ for this year. Check any applicable direction for your payment.');
  if(result.adjustment==='confirmed')messages.push(`The separately verified date is ${date(result.reference)}.`);
  if(result.adjustment==='unverified')messages.push('Confirm the adjusted date to use it.');
  if(result.adjustment==='review-date')messages.push('Check that the adjusted deadline is a valid date on or after the 30th day.');
  const comparison={before:'before',on:'on',after:'after'}[result.comparison];
  if(comparison)messages.push(`The payment date you entered is ${comparison} ${date(result.reference)}, the ${result.adjustment==='confirmed'?'verified deadline':'statutory reference'}.`);
  if(result.comparison==='check-filing-date')messages.push('Check the payment date.');
  output.textContent=messages.join(' ');
 });
}
function bindRentalSaleDepreciation(){
 const panel=document.createElement('details');
 panel.id='rentalSaleDepreciation';
 panel.className='card rental-input';
 const amount=(name,label)=>`<label>${label} (₪)<input type="number" name="${name}" min="0" max="1000000000" step="0.01" required></label>`;
 panel.innerHTML=`<summary><strong>What changes when you sell a home rented at 10% tax?</strong></summary>
 <p>Section 122(c) adds the maximum allowable depreciation for the periods you paid the 10% rental tax to the sale value used for real-estate gains tax. The buyer’s actual payment stays the same.</p>
 <form>
  <div class="rental-controls">
   ${amount('saleValue','Verified sale value before this addition')}
   ${amount('remainingAcquisitionValue','Verified remaining acquisition value')}
  </div>
  <label>Depreciation records<select name="method"><option value="total">Enter the verified total</option><option value="years">Build the total by tax year</option></select></label>
  <div data-rental-sale-total>${amount('maximumDepreciation','Verified maximum depreciation or amortization for the 10% periods')}</div>
  <fieldset data-rental-sale-history hidden disabled>
   <legend>Years when you paid 10% rental tax</legend>
   <p>Use one entry per tax year, with the maximum that applies to the verified 10% part of that year. Use the 1989 calculation for 2023–2026 only if you have verified that it gives the applicable maximum if §122(c) were set aside. See §122(c) for how the addition applies when you sell.</p>
   <div data-rental-sale-rows></div>
   <template data-rental-sale-template><fieldset>
    <legend></legend>
    <div class="rental-controls">
     <label>Tax year<input name="year" type="number" min="1900" max="9999" step="1" required></label>
     <label>Amount for this year<select name="source"><option value="verified">Use a verified amount</option><option value="regulations">Calculate the 1989 regulation amount</option></select></label>
    </div>
    <fieldset data-rental-sale-source="verified"><legend>From your records</legend>${amount('amount','Verified maximum for the qualifying period')}</fieldset>
    <fieldset data-rental-sale-source="regulations" hidden disabled>
     <legend>1989 regulations · 2% of adjusted value</legend>
     <div class="rental-controls">
      ${amount('value','Verified statutory dwelling value for this ownership share')}
      <label>Index on the prescribed valuation date<input name="valuationIndex" type="number" min="0.000001" step="any" required></label>
      <label>Index known at the start of the tax year<input name="openingIndex" type="number" min="0.000001" step="any" required></label>
      <label>Index known at the end of the tax year<input name="closingIndex" type="number" min="0.000001" step="any" required></label>
      <label>Complete qualifying months<input name="months" type="number" min="0" max="12" step="1" required></label>
     </div>
     <p>Use the same index series and base for all three figures. The worksheet rounds the reference for each year to the nearest agora before adding it.</p>
    </fieldset>
    <button type="button" class="button secondary" data-remove-rental-sale-year>Remove year</button>
   </fieldset></template>
   <button type="button" class="button secondary" data-add-rental-sale-year>Add a year</button>
   <p><a href="./legal/evidence/followup-procedure-residential-rental-regulations.pdf#page=1">Read the 1989 regulations</a> · <a href="./legal/evidence/deposit-annual2025.pdf#page=83">Read the Tax Authority’s index example</a></p>
  </fieldset>
  <p>Include only the periods for this home when you paid tax under §122(a). If you used multiple rental routes or claimed the §122(f) deduction, confirm which periods and amounts apply. Keep this same depreciation out of any reduction you enter in the acquisition value.</p>
  <label class="check"><input type="checkbox" name="verified" required> I verified the 10% periods, the depreciation addition and the sale and acquisition values for the same ownership share.</label>
  <button class="button secondary" type="submit">Compare the sale values</button>
  <div role="status"></div>
 </form>
 <p><a href="./legal/income-tax-ordinance-btl.pdf#page=119">Read §122(c)</a> · <a href="./legal/evidence/followup-property-piv-supreme.pdf#page=9">Read the Supreme Court’s explanation</a></p>`;
 $('rentalPaymentForm').closest('details').after(panel);
 const form=panel.querySelector('form'),f=form.elements,output=form.querySelector('[role="status"]');
 const direct=form.querySelector('[data-rental-sale-total]'),history=form.querySelector('[data-rental-sale-history]');
 const rows=form.querySelector('[data-rental-sale-rows]'),template=form.querySelector('[data-rental-sale-template]');
 const add=form.querySelector('[data-add-rental-sale-year]');
 const refresh=()=>{
  direct.hidden=f.maximumDepreciation.disabled=f.method.value==='years';
  history.hidden=history.disabled=!direct.hidden;
  [...rows.children].forEach((row,i)=>{
   const source=row.querySelector('select').value;
   row.querySelector('legend').textContent='Tax-year entry '+(i+1);
   for(const group of row.querySelectorAll('[data-rental-sale-source]'))group.hidden=group.disabled=group.dataset.rentalSaleSource!==source;
   const remove=row.querySelector('[data-remove-rental-sale-year]');
   remove.disabled=rows.children.length===1;
   remove.setAttribute('aria-label','Remove tax-year entry '+(i+1));
  });
  add.disabled=rows.children.length>=50;
 };
 const append=()=>rows.appendChild(template.content.firstElementChild.cloneNode(true));
 append();
 refresh();
 add.addEventListener('click',()=>{
  const row=append();
  form.dispatchEvent(new Event('input'));
  row.querySelector('input').focus();
 });
 rows.addEventListener('click',event=>{
  const remove=event.target.closest('[data-remove-rental-sale-year]');
  if(!remove||rows.children.length===1)return;
  remove.closest('fieldset').remove();
  form.dispatchEvent(new Event('input'));
  add.focus();
 });
 form.addEventListener('input',event=>{
  if(event.target!==f.verified)f.verified.checked=false;
  refresh();
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const annualAmounts=history.disabled?null:[...rows.children].map(row=>{
    const num=name=>row.querySelector(`input[name="${name}"]`).valueAsNumber;
    const year=num('year');
    if(row.querySelector('select').value==='verified')return {year,amount:num('amount')};
    const result=residentialRentalDepreciation({year,value:num('value'),valuationIndex:num('valuationIndex'),
     openingIndex:num('openingIndex'),closingIndex:num('closingIndex'),months:num('months'),confirmed:f.verified.checked});
    return {year,amount:Number(result.allowance.toFixed(2))};
   });
   const r=rentalSaleDepreciation({saleValue:f.saleValue.valueAsNumber,remainingAcquisitionValue:f.remainingAcquisitionValue.valueAsNumber,
    maximumDepreciation:f.maximumDepreciation.valueAsNumber,annualAmounts,verified:f.verified.checked});
   output.innerHTML=`${breakdown([['Sale value before the adjustment',r.saleValue],['Depreciation added under §122(c)',r.maximumDepreciation],
    ['Sale value used after this adjustment',r.adjustedSaleValue],['Remaining acquisition value',r.remainingAcquisitionValue],
    ['Difference before the adjustment',r.nominalBefore],['Difference after the adjustment',r.nominalAfter]])}
    ${r.years?`<h4>Amount added by tax year</h4>${breakdown(r.years.map(({year,amount})=>[year,amount]))}`:''}
    <p>These differences are before indexation, exemptions and the rest of the property tax calculation.</p>`;
  }catch(error){output.textContent=error.message;}
 });
}

function bindRentalOverlap(){
 const form=$('rentalOverlapForm'),fields=form.elements,payment=$('rentalOverlapPayment');
 const status=$('rentalOverlapStatus'),paid=$('rentalPaid'),domestic=$('rentalDomesticForm');
 const dateNames=['letFrom','letTo','paidFrom','paidTo'];
 const formatDate=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'});
 let applied=false;
 function showOverlap(){
  const year=num('rentalYear');
  const dates=Object.fromEntries(dateNames.map(name=>[name,fields[name].value]));
  let overlap=null;
  status.textContent=`Enter the four dates to check the shared period in ${year}.`;
  if(Object.values(dates).every(Boolean)){
   try{
    overlap=rentalOverlap({year,...dates});
    status.textContent=overlap
     ? `Shared dates in ${year}: ${formatDate.format(new Date(overlap.from))} through ${formatDate.format(new Date(overlap.to))}.`
     : `These periods have no dates in common in ${year}.`;
   }catch(error){status.textContent=error.message;}
  }
  payment.hidden=payment.disabled=!overlap;
  return overlap;
 }
 function clearApplied(){
  if(!applied)return;
  paid.value='';
  paid.dispatchEvent(new Event('input',{bubbles:true}));
 }
 form.addEventListener('input',event=>{
  clearApplied();
  if(event.target!==fields.amount)fields.amount.value='';
  showOverlap();
 });
 $('rentalYear').addEventListener('change',()=>{
  clearApplied();
  fields.amount.value='';
  showOverlap();
 });
 paid.addEventListener('input',()=>{applied=false;});
 domestic.addEventListener('reset',()=>{
  applied=false;
  form.reset();
  showOverlap();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!showOverlap()||!form.reportValidity())return;
  $('rentalTenant').checked=true;
  paid.value=fields.amount.value;
  paid.dispatchEvent(new Event('input',{bubbles:true}));
  applied=true;
  $('rentalTenantVerified').focus();
  $('rentalDomesticStatus').textContent='The payment was copied. Review the §122(f) and 10% route conditions before calculating.';
 });
 showOverlap();
 return ()=>{applied=false;};
}

function syncRentalReport(){
 const year=num('rentalYear'),route=$('rentalReportRoute').value;
 const prior=$('rentalReportPrior'),history=$('rentalReportHistory').value;
 const output=$('rentalReportOutput'),result=state.domestic;
 prior.hidden=prior.disabled=route!=='annual';
 if(!route){output.textContent=`Choose a filing route for ${year} to see the reporting steps.`;return;}

 let steps;
 if(route==='direct'){
  steps=`<li>Sign in to the rental reporting service and select ${year}. To claim the sole-home deduction, choose the option for renting out your dwelling while paying for your own housing.</li>
   <li>Enter the rent received and the qualifying payment information requested. For the rent you pay on another dwelling, the instructions ask for its details first, followed by the dwelling you let.</li>
   <li>Review the rental report, submit it and use the service to pay the final amount it shows. For a newly opened file, the instructions say payment is available after one business day. Keep the report and payment receipt.</li>`;
 }else{
  const next={
   no:'When you enter the rental income in the annual return, follow the prompt to the rental service, add the property information and upload the contracts. Pay through the annual return balance.',
   yes:'Use the previously submitted report and any payment record to reconcile the rental income and what was already paid for this tax year. Follow the annual return prompts if you are changing routes.',
   '':'Choose whether you already reported the rent to see which steps to take next.'
  };
  steps=`<li>Include the 10% rental income in Form 1301 for ${year}.</li><li>${next[history]}</li>`;
 }
 const amounts=route==='annual'&&year===2025?`
  <h4>2025 Form 1321 · section 3</h4>
  ${result?breakdown([['Gross rent on the 10% route',result.gross],['Allowable sole-home deduction',result.deduction],
   ['Rent after the deduction · Form 1301 item 24',result.base]]):'<p>Calculate the 10% component above to see the three amounts for this schedule.</p>'}
  <p>Section 3 asks for the sole-dwelling declaration where applicable and the property details in section 5. It directs the net amount to field 222. On Form 1301, item 24 shows 222 in the joint-income column, 284 for separately reported income of the registered spouse, and 344 for separately reported income of the other spouse. The separate columns concern qualifying premarital or inherited income. Verify which column applies before filing.</p>
  <p><a href="legal/rental-schedule1321-2025.pdf#page=1">2025 Form 1321 ↗</a> · <a href="legal/evidence/filing-form1301-2025.pdf#page=8">2025 Form 1301 · item 24 ↗</a></p>`
  :route==='annual'?'<p>Use the Form 1301 and rental schedule for your selected year when assigning the amounts to fields.</p>':'';
 const documents=year>=2024
  ?'<p>If you lack a lease for the property you let, §4 of the reporting instructions calls for an affidavit signed before a lawyer. It includes the property, landlord, tenant, rental period and monthly rent. <a href="legal/evidence/followup-procedure-ita-rental-reporting.pdf#page=3">Tax Authority instruction · §4 ↗</a></p>'
  :'';
 output.innerHTML=`<ol>${steps}</ol>${amounts}<h4>Records to have on hand</h4>
  <p>Gather the lease for the property you let and, if you rent another home for the deduction, the lease for that home. For a qualifying care payment, keep the agreement and payment records and confirm what to upload with the Tax Authority.</p>${documents}`;
}

export function bindRentalWorkspace(){
 bindRentalComparison();
 bindForeignRentalComparison();
 bindRentalPayment();
 bindRentalSaleDepreciation();
 const releaseOverlapAmount=bindRentalOverlap();
 for(const id of ['rentalReportRoute','rentalReportHistory'])$(id).addEventListener('change',syncRentalReport);
 $('rentalYear').addEventListener('change',()=>{
  $('rentalReportRoute').value=$('rentalReportHistory').value='';
  syncRentalReport();
 });
 syncRentalReport();
 $('rentalMonths').innerHTML=RENT_MONTHS.map((name,i)=>`<div class="rental-month-row"><span>${name.slice(0,3)}</span><input id="rentalTotal${i}" type="number" min="0" max="1000000000" step="any" value="6000" required inputmode="decimal" aria-label="${name} household residential rent"><input id="rentalSelected${i}" type="number" min="0" max="1000000000" step="any" value="6000" required inputmode="decimal" aria-label="${name} selected property rent"></div>`).join('');
 for(const mode of Object.keys(keys)){const k=keys[mode];$('rental'+k+'Form').addEventListener('input',event=>{if(event.target.id!=='rental'+k+'Scope')$('rental'+k+'Scope').checked=false;if(mode==='domestic'){if(['rentalTenant','rentalPaid'].includes(event.target.id))$('rentalTenantVerified').checked=false;syncTenant();}clear(mode,{keepExample:event.target.type==='checkbox'});});$('rental'+k+'Form').addEventListener('submit',event=>{event.preventDefault();try{if($('rental'+k+'Form').reportValidity())({domestic:renderDomestic,foreign:renderForeign,exemption:renderExemption}[mode])();}catch(error){clear(mode);$('rental'+k+'Status').textContent=error.message;}});$('rental'+k+'Form').addEventListener('reset',()=>{clear(mode);if(mode==='domestic')setTimeout(syncTenant,0);});$('rental'+k+'Result').addEventListener('click',event=>{const button=event.target.closest('[data-rental-download]');if(button)download(button.dataset.rentalDownload);});}
 syncExemptionCeiling();
 $('rentalYear').addEventListener('change',()=>{syncExemptionCeiling();for(const mode of Object.keys(keys)){$('rental'+keys[mode]+'Scope').checked=false;clear(mode);}$('rentalTenantVerified').checked=false;});
 $('fillRentalMonths').addEventListener('click',()=>{if(!$('rentalFillTotal').reportValidity()||!$('rentalFillSelected').reportValidity()||$('rentalFillTotal').value===''||$('rentalFillSelected').value===''){clear('exemption');$('rentalExemptionStatus').textContent='Enter both valid constant monthly amounts.';return;}for(let i=0;i<12;i++){$('rentalTotal'+i).value=$('rentalFillTotal').value;$('rentalSelected'+i).value=$('rentalFillSelected').value;}$('rentalExemptionScope').checked=false;clear('exemption');});
 for(const mode of ['domestic','exemption'])$('rental'+keys[mode]+'Examples').innerHTML=RENT_EXAMPLES.filter(e=>e.mode===mode).map(e=>`<button type="button" class="subtle" data-rental-example="${e.id}" aria-pressed="false">${e.label}</button>`).join('');
 document.querySelectorAll('[data-rental-example]').forEach(button=>button.addEventListener('click',()=>{const e=RENT_EXAMPLES.find(x=>x.id===button.dataset.rentalExample);clear(e.mode);if(e.mode==='domestic'){releaseOverlapAmount();$('rentalGross').value=e.gross;$('rentalTenant').checked=true;$('rentalPaid').value=e.paid;$('rentalTenantVerified').checked=false;syncTenant();}else{for(let i=0;i<12;i++){$('rentalTotal'+i).value=e.household;$('rentalSelected'+i).value=e.selected;}$('rentalExpenses').value=e.expenses;}$('rental'+keys[e.mode]+'Scope').checked=false;examples[e.mode]=e.id;mark();$('rental'+keys[e.mode]+'Status').textContent='Published inputs loaded. Confirm the stated source-example conditions before calculating.';$('rental'+keys[e.mode]+'Form').scrollIntoView({behavior:'instant',block:'start'});}));syncTenant();setRentalMode();
}
