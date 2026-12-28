import {dividendReliefSchedule,DIVIDEND_RELIEF_MAX_PORTIONS} from './foreign-credit-components.mjs';

const money=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const percent=new Intl.NumberFormat('en-IL',{style:'percent',maximumFractionDigits:4});
const formatRate=rate=>percent.format(rate/100);
const portionFields=[
 ['grossedDividend','Grossed dividend for §212 · ₪',1000000000,'0.01'],
 ['withholdingRate','Withholding rate · %',100,'any'],
 ['netIsraeliRate','Net Israeli rate under §211 · %',100,'any'],
 ['recipientRate','Recipient tax rate for this portion · %',100,'any'],
];

export function bindForeignDividendRelief(container){
 const panel=document.createElement('details');
 panel.id='foreignCreditDividend';
 panel.className='finance-box';
 panel.innerHTML=`<summary><strong id="foreignCreditDividendTitle" tabindex="-1">Trace the dividend relief adjustment</strong></summary>
 <p>Sections 211–213 concern dividends where double-tax relief affected the company’s tax. Section 211 measures the relief rate as the withholding rate minus the net Israeli rate. Section 212 can use that difference to reduce an otherwise available set-off or refund.</p>
 <p>The 1961 enactment and the government-hosted reading copy cite §163, which deals with dividend relief. The National Insurance-hosted copy and the captured text cite §136, which concerns employer reporting. Both cite §160 for the refund.</p>
 <p>Under §213, the dividend goes above other income for this adjustment. When several covered dividends apply, lower net Israeli rates go higher in the income ladder. Enter each differently taxed or exempt portion separately. Use the verified recipient rate after applying that order and enter 0% for an exempt portion.</p>
 <form>
  <div data-dividend-portions></div>
  <div class="inline-actions"><button type="button" class="button secondary" data-dividend-add>Add a dividend portion</button><button type="reset" class="text-button">Reset the worksheet</button></div>
  <label class="check"><input type="checkbox" name="verified" required><span>I verified that §§211–213 apply to these portions and checked the grossed amounts, applicable rates and income ordering.</span></label>
  <details data-dividend-reconciliation>
   <summary>Compare with a confirmed set-off or refund</summary>
   <p>Use one independently established amount before the §212 reduction and one set of dividend portions. Keep the underlying assessment and calculation for those portions together.</p>
   <div class="finance-two">
    <label>Which amount are you comparing?<select name="baselineBasis">
     <option value="">Show the reduction only</option>
     <option value="163">Verified §163 set-off</option>
     <option value="160">Verified §160 refund</option>
    </select></label>
   </div>
   <fieldset data-dividend-baseline-fields hidden disabled><legend>Amounts for this adjustment</legend>
    <div class="finance-two">
     <label>Verified amount before §212 · ₪<input name="baselineBefore" type="number" min="0" max="20000000000" step="0.01" required></label>
     <label>Actual amount recorded after §212 · ₪ (optional)<input name="baselineRecorded" type="number" min="0" max="20000000000" step="0.01"></label>
    </div>
    <label class="check"><input name="baselineConfirmed" type="checkbox" required><span>I verified that the amount before §212 and any amount recorded afterward concern these same portions and exclude unrelated adjustments.</span></label>
   </fieldset>
   <div class="inline-actions"><a href="#ordinance/סעיף_163">Read the dividend relief rule</a><a href="#year-end/procedure/refund/assessment-review">Review a disputed assessment refund</a></div>
  </details>
  <button type="submit" class="button primary">Calculate the reduction</button>
  <p class="field-help" role="status"></p>
 </form>
 <section class="finance-output" aria-label="Dividend relief adjustment" aria-live="polite" hidden></section>
 <div class="inline-actions"><a href="#ordinance/סעיף_212">Read §212 and compare the sources</a><a href="#ordinance/סעיף_213">Read §213 on dividend ordering</a><a href="./legal/evidence/followup-procedure-original1961.pdf#page=44">1961 enactment · §212</a><a href="./legal/evidence/followup-procedure-original1961.pdf#page=45">1961 enactment · §213</a><a href="./legal/evidence/followup-procedure-govreadingcopy.pdf#page=259">Government-hosted reading copy</a><a href="./legal/income-tax-ordinance-btl.pdf#page=155">National Insurance-hosted reading copy</a></div>`;
 container.append(panel);
 const form=panel.querySelector('form');
 const portions=form.querySelector('[data-dividend-portions]');
 const add=form.querySelector('[data-dividend-add]');
 const verified=form.elements.namedItem('verified');
 const {baselineBasis,baselineBefore,baselineRecorded,baselineConfirmed}=form.elements;
 const baselineFields=form.querySelector('[data-dividend-baseline-fields]');
 const output=panel.querySelector('.finance-output');
 const status=form.querySelector('[role="status"]');
 const clear=()=>{output.hidden=true;status.textContent='';};
 function syncBaseline(){
  baselineFields.hidden=baselineFields.disabled=!baselineBasis.value;
 }
 function numberPortions(){
  const count=portions.children.length;
  for(const [index,row] of Array.from(portions.children).entries()){
   row.querySelector('legend').textContent=`Dividend portion ${index+1}`;
   const remove=row.querySelector('[data-dividend-remove]');
   remove.disabled=count===1;
   remove.setAttribute('aria-label',`Remove dividend portion ${index+1}`);
  }
  add.disabled=count>=DIVIDEND_RELIEF_MAX_PORTIONS;
 }
 function addPortion(){
  const row=document.createElement('fieldset');
  row.className='finance-box';
  row.innerHTML=`<legend></legend><div class="finance-two">${portionFields.map(([name,label,max,step])=>
   `<label>${label}<input name="${name}" type="number" min="0" max="${max}" step="${step}" required></label>`).join('')}</div>
   <button type="button" class="text-button" data-dividend-remove>Remove this portion</button>`;
  portions.append(row);
  numberPortions();
  return row;
 }
 addPortion();
 add.addEventListener('click',()=>{
  if(add.disabled)return;
  verified.checked=false;
  baselineConfirmed.checked=false;
  clear();
  addPortion().querySelector('input').focus();
 });
 portions.addEventListener('click',event=>{
  const remove=event.target.closest('[data-dividend-remove]');
  if(!remove||remove.disabled)return;
  remove.closest('fieldset').remove();
  numberPortions();
  verified.checked=false;
  baselineConfirmed.checked=false;
  clear();
  add.focus();
 });
 form.addEventListener('reset',()=>{
  portions.replaceChildren();
  addPortion();
  clear();
  setTimeout(syncBaseline,0);
 });
 form.addEventListener('input',event=>{
  if(portions.contains(event.target))verified.checked=false;
  if(event.target!==verified&&event.target!==baselineConfirmed)baselineConfirmed.checked=false;
  if(event.target===baselineBasis){
   baselineBefore.value='';
   baselineRecorded.value='';
   syncBaseline();
  }
  clear();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clear();
  try{
   const rows=Array.from(portions.children,row=>Object.fromEntries(portionFields.map(([name])=>
    [name,row.querySelector(`[name="${name}"]`).valueAsNumber])));
   const baseline=baselineBasis.value?{
    basis:baselineBasis.value,before:baselineBefore.valueAsNumber,confirmed:baselineConfirmed.checked,
    recorded:baselineRecorded.value===''?undefined:baselineRecorded.valueAsNumber,
   }:undefined;
   const r=dividendReliefSchedule({portions:rows,verified:verified.checked,baseline});
   output.innerHTML=`<h4 tabindex="-1">Reduction under §212</h4><strong class="finance-amount">${money.format(r.totalReduction)}</strong>
    <p>Apply the reduction to the independently established set-off or refund. A recipient rate at or above the relief rate gives a zero reduction. Calculations use the rates entered, with amounts displayed to two decimals.</p>
    ${r.reconciliation?renderDividendReconciliation(r.reconciliation):''}
    <h5>Dividend portions from highest to lowest in the income ladder</h5>
    <ol>${r.groups.map(group=>`<li><strong>${formatRate(group.netIsraeliRate)} net Israeli rate</strong>
     ${group.portions.length>1?'<p>These portions share the same net rate. Confirm their treatment if their order affects the actual tax calculation.</p>':''}
     <dl>${group.portions.map(p=>`<div><dt>Portion ${p.number} · ${money.format(p.grossedDividend)} grossed dividend<br><small>${formatRate(p.reliefRate)} relief rate · ${formatRate(p.recipientRate)} recipient rate · ${formatRate(p.reductionRate)} reduction rate</small></dt><dd>${money.format(p.reduction)}</dd></div>`).join('')}</dl></li>`).join('')}</ol>`;
   output.hidden=false;
   output.querySelector('h4').focus({preventScroll:true});
  }catch(error){status.textContent=error.message;}
 });
}

function renderDividendReconciliation(result){
 const label=result.basis==='163'?'§163 set-off':'§160 refund';
 const rows=[[`${label} before the §212 reduction`,money.format(result.before)]];
 if(result.expected!==null)rows.push([`Expected ${label} after the reduction`,money.format(result.expected)]);
 if(result.recorded!==null)rows.push(['Actual amount recorded',money.format(result.recorded)]);
 if(result.difference!==null)rows.push(['Recorded amount minus expected amount',money.format(result.difference)]);
 return `<section class="finance-box" aria-label="Compare the recorded dividend adjustment">
  <h5>Compare the ${label}</h5><dl>${rows.map(([heading,value])=>`<div><dt>${heading}</dt><dd>${value}</dd></div>`).join('')}</dl>
  ${result.status==='reduction-exceeds-baseline'
   ?'<p>The reduction exceeds the entered starting amount. Check the covered portions and the assessment before assigning a result.</p>'
   :'<p>The comparison rounds the combined reduction to agorot once.</p>'}
 </section>`;
}
