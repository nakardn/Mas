import {downloadBlob} from './localized-download.mjs';
import {lossRoute, rentalLossCarryforward} from './losses.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
let current=null;
const input=()=>({type:$('lossType').value,target:$('lossTarget').value,verified:$('lossVerified').value,books:$('lossBooks').value,noBusinessIncome:$('lossNoBusiness').value,ceased:$('lossCeased').value,ordinaryOrigin:$('lossOrigin').value,loss:$('lossAmount').disabled?0:Number($('lossAmount').value),income:$('lossIncome').disabled?0:Number($('lossIncome').value)});
function fields(){const domestic=['current-business','carried-business'].includes($('lossType').value)&&$('lossTarget').value!=='other';$('lossDomesticFields').hidden=!domestic;for(const el of $('lossDomesticFields').querySelectorAll('input,select'))el.disabled=!domestic;$('lossSalaryConditions').hidden=!domestic||$('lossType').value!=='carried-business'||$('lossTarget').value!=='salary';}
function clear(){current=null;$('lossResult').innerHTML='<span class="eyebrow">CHECK THE ROUTE</span><h4>Review the conditions, then check.</h4><p>The result is cleared when inputs change, so an earlier calculation cannot be mistaken for the new route.</p>';$('lossStatus').textContent='Inputs changed. Check this route again.';}
function render(){const values=input(),r=lossRoute(values);current={...r,inputs:values};const numbers=r.status==='calculation'?`<div class="loss-numbers"><div><span>Loss used in this worksheet</span><strong>${fmt(r.used)}</strong></div><div><span>Entered income after this offset</span><strong>${fmt(r.incomeAfter)}</strong></div><div><span>Loss balance remaining</span><strong>${fmt(r.remaining)}</strong></div></div><p class="notice">This is one offset against one eligible income stream. A remaining loss may need to offset other current-year income before any carry-forward. It is not an approved future balance, a final taxable-income calculation or a refund.</p><button type="button" id="downloadLoss" class="button secondary">↓ Download this worksheet</button>`:'';
 $('lossResult').innerHTML=`<span class="eyebrow">${r.status==='calculation'?'LIMITED OFFSET CALCULATION':'ROUTE GUIDANCE'}</span><h4>${r.title}</h4><p>${r.explanation}</p>${numbers}${values.type==='capital'?'<a class="button secondary" href="#investments/losses">Open the separate capital-loss allocation ledger →</a>':''}${values.type==='building'?'<a class="button secondary" href="#learn/losses/building">Open the same-building loss worksheet →</a>':''}<div class="law-related">${r.sections.map(n=>`<a href="#ordinance/${encodeURIComponent('סעיף_'+n)}">§ ${n}</a>`).join('')}</div>`;
 $('lossStatus').textContent=r.status==='calculation'?'Worksheet updated. Eligibility and the complete return still need verification.':'Route guidance updated. No offset amount was calculated.';
}
export function bindLossWorkspace(){fields();$('lossForm').addEventListener('input',()=>{fields();clear();});$('lossForm').addEventListener('submit',e=>{e.preventDefault();if($('lossForm').reportValidity())render();});$('lossForm').addEventListener('reset',()=>{clear();setTimeout(fields,0);});$('lossResult').addEventListener('click',event=>{if(event.target.id!=='downloadLoss'||current?.status!=='calculation')return;const r=current,blob=downloadBlob([csv([['MAS loss-offset worksheet','Not an assessment'],...Object.entries(r.inputs),['Offset used',r.used],['Entered income after offset',r.incomeAfter],['Remaining loss',r.remaining],['Scope','One ordinary domestic business loss against one eligible income stream. No tax/refund calculation, elections, foreign/property allocation or approval of carry-forward.'],['Legal reference','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=38']])],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='MAS-loss-offset-worksheet.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});}
export function bindRentalLossWorkspace() {
 const panel = document.createElement('details');
 panel.id = 'rentalLossWorkspace';
 panel.className = 'explainer';
 panel.innerHTML = `
  <summary><div><span class="eyebrow">§28(h) · הפסד מהשכרת בניין</span><strong id="rentalLossTitle" tabindex="-1">Carry a rental loss forward for one building</strong></div><span aria-hidden="true">＋</span></summary>
  <div class="finance-body">
   <p>Start with a verified unused loss from this building in an earlier year. Apply it to later eligible net rental income from the same building, and keep the balance visible for the following year.</p>
   <p><a href="#year-end/special/inventory">For depreciation under an approved institutional-rental plan, open the separate worksheet</a>.</p>
   <form class="tm-row">
    <label>Opening unused loss in shekels<input name="opening" type="number" min="0" max="1000000000" step="0.01" value="17000" required></label>
    <div class="finance-two">
     <label>First year<select name="first"><option>2024</option><option>2025</option><option>2026</option></select></label>
     <label>Last year<select name="last"><option>2024</option><option>2025</option><option selected>2026</option></select></label>
    </div>
    <p class="field-help">Use ordinary taxable rental income after allowed expenses, before this carried loss. Enter zero for a year with no eligible income. The amounts shown are an example.</p>
    <div class="finance-two" data-rental-loss-years></div>
    <label class="check"><input type="checkbox" name="confirmed" required><span>I verified the unused opening balance after earlier claims and the ordinary taxable net rent from the same building in Israel for every entered year.</span></label>
    <div class="inline-actions"><button class="button primary" type="submit">Show the loss by year</button><button class="subtle" type="reset">Reset example</button></div>
    <p role="status" data-rental-loss-status></p>
   </form>
   <section class="finance-output arrears-output" data-rental-loss-output hidden></section>
   <p class="field-help">The worksheet follows one opening balance. Property sales, losses arising within these years, foreign properties, exempt rent, the 10% route and business rental activity have their own rules.</p>
   <p><a href="#ordinance/סעיף_28">Income Tax Ordinance §28(h)</a> · <a href="./legal/evidence/followup-procedure-business-loss-form1344.pdf#page=1" target="_blank" rel="noopener">Form 1344 · 2025 ↗</a></p>
  </div>`;
 $('lossWorkspace').after(panel);
 const form = panel.querySelector('form');
 const {opening,first,last,confirmed} = form.elements;
 const fields = panel.querySelector('[data-rental-loss-years]');
 const output = panel.querySelector('[data-rental-loss-output]');
 const status = panel.querySelector('[data-rental-loss-status]');
 const example = {2024:'6000',2025:'0',2026:'14000'};
 const enteredRent = new Map();
 function clearResult() {
  confirmed.checked = false;
  output.hidden = true;
  output.replaceChildren();
  status.textContent = '';
 }
 function renderYears() {
  if (Number(last.value) < Number(first.value)) last.value = first.value;
  fields.replaceChildren();
  for (let year = Number(first.value); year <= Number(last.value); year++) {
   const label = document.createElement('label');
   label.textContent = year + ' net rent in shekels';
   const input = document.createElement('input');
   input.type = 'number';
   input.min = '0';
   input.max = '1000000000';
   input.step = '0.01';
   input.required = true;
   input.dataset.lossYear = year;
   input.value = enteredRent.get(year) ?? example[year];
   label.append(input);
   fields.append(label);
  }
 }
 renderYears();
 form.addEventListener('input', event => {
  if (event.target === confirmed && confirmed.checked) return;
  if (event.target.dataset.lossYear) enteredRent.set(Number(event.target.dataset.lossYear),event.target.value);
  clearResult();
 });
 for (const picker of [first,last]) picker.addEventListener('change', () => { renderYears(); clearResult(); });
 form.addEventListener('reset', () => queueMicrotask(() => {
  enteredRent.clear();
  renderYears();
  clearResult();
 }));
 form.addEventListener('submit', event => {
  event.preventDefault();
  try {
   const result = rentalLossCarryforward({
    openingLoss:opening.valueAsNumber, firstYear:Number(first.value), confirmed:confirmed.checked,
    years:Array.from(fields.querySelectorAll('input'), input => ({
     year:Number(input.dataset.lossYear), income:input.valueAsNumber,
    })),
   });
   output.innerHTML = `
    <h4>${fmt(result.used)} of the opening loss used</h4>
    <p>${fmt(result.remaining)} remains after ${result.rows.at(-1).year} within the entered period.</p>
    <ol class="tm-timeline" aria-label="Rental loss by year">${result.rows.map(row => `
     <li><b>${row.year}</b><div><p>${fmt(row.opening)} opening loss · ${fmt(row.income)} eligible net rent</p>
     <p><strong>${fmt(row.used)} offset</strong> · ${fmt(row.incomeAfter)} rent after offset · ${fmt(row.remaining)} loss remaining</p></div></li>`).join('')}</ol>`;
   output.hidden = false;
   status.textContent = 'The year-by-year allocation is shown below.';
  } catch(error) {
   output.hidden = true;
   status.textContent = error.message;
  }
 });
}
