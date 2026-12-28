import {recreationPayParticipation,recreationPayReporting,recreationPayComparison2026,RECREATION_ORDER_DAY_2026} from './recreation-pay.mjs';

const shekels=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const payrollMonth=new Intl.DateTimeFormat('en-IL',{month:'long',year:'numeric',timeZone:'UTC'});
const formatMonth=value=>payrollMonth.format(new Date(value+'-01T00:00:00Z'));
const calendarMonth=new Intl.DateTimeFormat('en-IL',{month:'long',timeZone:'UTC'});
const monthName=month=>calendarMonth.format(new Date(Date.UTC(2000,month-1,1)));
const monthOptions='<option value="">Choose a month</option>'+Array.from({length:12},(_,index)=>`<option value="${index+1}">${monthName(index+1)}</option>`).join('');
const formatPeriod=({firstMonth,lastMonth})=>firstMonth===lastMonth?monthName(firstMonth):monthName(firstMonth)+'–'+monthName(lastMonth);
const references={
 2024:{law:'./legal/evidence/followup-procedure-recreation-law2024.pdf#page=7',benefitLaw:'./legal/evidence/followup-procedure-recreation-law2024.pdf#page=3',instructions:'./legal/evidence/followup-procedure-recreation-instruction2024.pdf#page=3',returnItem:57,returnForm:'./legal/evidence/recreation-form1301-2024.pdf#page=3',returnGuide:'./legal/evidence/recreation-return-guide2024.pdf#page=63',employerForm:'./legal/evidence/recreation-form126-2024.pdf#page=14'},
 2025:{law:'./legal/evidence/followup-procedure-recreation-law2025.pdf#page=24',benefitLaw:'./legal/evidence/followup-procedure-recreation-law2025.pdf#page=18',instructions:'./legal/evidence/followup-procedure-recreation-instruction2025.pdf#page=4',returnItem:60,returnForm:'./legal/evidence/followup-donations-form1301-2025-print.pdf#page=3',returnGuide:'./legal/evidence/deposit-annual2025.pdf#page=66',employerForm:'./legal/evidence/recreation-form126-2025.pdf#page=14'},
};

function recreationComparisonMarkup(){
 return `<details id="recreationComparison2026">
  <summary><strong>Compare recreation pay for 2026</strong></summary>
  <p>The 2026 extension order sets the day rate at ${shekels.format(RECREATION_ORDER_DAY_2026)} where it applies. The order excludes workers paid under or linked to public-sector collective agreements and workers in the specified sheltered workplaces. Use the applicable rate from your own agreement or payroll record if it differs.</p>
  <p>If your employer had a duty to update recreation pay, the 2024 and 2025 laws require the amounts that would have applied without the temporary freezes to be taken into account for 2026. If your payslip combines periods, ask payroll to identify the amount for the 2026 days you enter here.</p>
  <form data-recreation-comparison>
   <div class="finance-two">
    <label>Applicable 2026 day rate<select name="rateBasis" required>
     <option value="">Choose the verified basis</option>
     <option value="extension-order">2026 extension order · ${shekels.format(RECREATION_ORDER_DAY_2026)}</option>
     <option value="other-verified">Different rate verified for my job</option>
    </select></label>
    <label data-recreation-other-rate hidden>Verified day rate · ₪<input name="verifiedRate" type="number" min="0.01" max="1000000" step="0.01" required disabled></label>
    <label>Equivalent 2026 days for the period<input name="eligibleDays" type="number" min="0" max="366" step="any" required></label>
    <label>Gross recreation pay already received for those days · ₪<input name="paid" type="number" min="0" max="1000000000" step="0.01" required></label>
   </div>
   <p class="field-help">Enter the days after any employment-share and part-period adjustments. Include gross arrears or top-ups already paid for these days. The result is a gross payroll comparison before tax and other deductions.</p>
   <label class="check"><input name="verified" type="checkbox" required><span>I verified the applicable rate, equivalent days and gross payments for the same 2026 period.</span></label>
   <div class="inline-actions"><button type="submit" class="button primary">Compare with my payroll →</button><button class="subtle" type="reset">Reset</button></div>
  </form>
  <div class="finance-output" data-recreation-comparison-result role="status" hidden></div>
  <div class="inline-actions">
   <a href="./legal/evidence/followup-procedure-recreation-extension-order2026.pdf" target="_blank" rel="noopener">2026 extension order ↗</a>
   <a href="./legal/evidence/followup-procedure-recreation-law2025.pdf#page=20" target="_blank" rel="noopener">2025 law · update rule ↗</a>
   <a href="./legal/evidence/followup-procedure-recreation-law2025.pdf#page=24" target="_blank" rel="noopener">Amendment to the 2024 law ↗</a>
  </div>
 </details>`;
}

function bindRecreationComparison(panel){
 const form=panel.querySelector('[data-recreation-comparison]'),fields=form.elements;
 const custom=panel.querySelector('[data-recreation-other-rate]');
 const output=panel.querySelector('[data-recreation-comparison-result]');
 function clear(){
  custom.hidden=fields.verifiedRate.disabled=fields.rateBasis.value!=='other-verified';
  output.hidden=true;
  output.replaceChildren();
 }
 form.addEventListener('input',event=>{
  if(event.target!==fields.verified)fields.verified.checked=false;
  if(event.target===fields.rateBasis)fields.verifiedRate.value='';
  clear();
 });
 form.addEventListener('reset',()=>setTimeout(clear,0));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const result=recreationPayComparison2026({rateBasis:fields.rateBasis.value,verifiedRate:fields.verifiedRate.valueAsNumber,
    eligibleDays:fields.eligibleDays.valueAsNumber,paid:fields.paid.valueAsNumber,verified:fields.verified.checked});
   const title=result.difference>0?'Gross difference to check with payroll':result.difference<0?'Gross pay is above the entered reference':'Gross pay matches the entered reference';
   output.innerHTML=`<h5 tabindex="-1">${title}</h5><strong class="finance-amount">${shekels.format(Math.abs(result.difference))}</strong>
    <dl><div><dt>Day rate × equivalent days</dt><dd>${shekels.format(result.rate)} × ${result.eligibleDays}</dd></div>
    <div><dt>Gross amount for the entered days</dt><dd>${shekels.format(result.expected)}</dd></div>
    <div><dt>Gross amount already paid</dt><dd>${shekels.format(result.paid)}</dd></div></dl>`;
   output.hidden=false;
   output.querySelector('h5').focus({preventScroll:true});
  }catch(error){output.textContent=error.message;output.hidden=false;}
 });
}

export function mountRecreationPay(root){
 const panel=document.createElement('section');
 panel.id='rightsRecreationPay';
 panel.className='finance-box';
 panel.hidden=true;
 panel.innerHTML=`<h4 id="rightsRecreationPayTitle" tabindex="-1">Check a 2024 or 2025 recreation-pay reduction</h4>
 <p>Compare a cash payment, a vacation or other benefit provided in its place, or a listed officeholder’s reduction. The employee’s reduction and the employer’s total payment are separate figures.</p>
 <form>
  <div class="finance-two">
   <label>Payroll year<select name="year"><option>2024</option><option selected>2025</option></select></label>
   <label>Payroll case<select name="kind"><option value="annual">Employee · annual cash payment</option><option value="installment">Employee · monthly or periodic cash payment</option><option value="in-kind">Employee · vacation or other benefit instead of cash</option><option value="officeholder">Listed officeholder · no recreation pay</option></select></label>
  </div>
  <div class="finance-two">
   <label data-cash>Verified full-time day value used for the year · ₪<input name="dayPrice" type="number" min="0.01" max="1000000000" step="0.01" required></label>
   <label data-benefit hidden>Total taxable value of the benefit before reduction · ₪<input name="benefitValue" type="number" min="0.01" max="1000000000" step="0.01" required disabled></label>
   <label data-prorate>Position share for calculating the reduction · %<input name="payFraction" type="number" min="0" max="100" step="any" required value="100"></label>
   <label data-installment hidden>First month covered by this installment<select name="firstMonth" required disabled>${monthOptions}</select></label>
   <label data-installment hidden>Last month covered by this installment<select name="lastMonth" required disabled>${monthOptions}</select></label>
   <label data-worked>Share of the relevant period actually employed · %<input name="employmentFraction" type="number" min="0" max="100" step="any" required value="100"></label>
   <label data-employee>Position share for the reduced-pay test · %<input name="thresholdFraction" type="number" min="0" max="100" step="any" required value="100"></label>
   <label data-employee>Average monthly gross pay for the statutory reference period · ₪<input name="averagePay" type="number" min="0" max="1000000000" step="any" required></label>
   <label data-entitled>Recreation days you would have been entitled to in cash<input name="entitledDays" type="number" min="0.01" max="366" step="any" required></label>
   <label>Verified employer portion · ₪ (optional)<input name="employerPart" type="number" min="0" max="1000000000" step="0.01"></label>
  </div>
  <fieldset class="finance-debt-row" data-catch-up hidden disabled>
   <legend>Earlier installments to include in the first reduction</legend>
   <p class="field-help">Add only earlier installments in this tax year whose reductions were still outstanding when the first reduction was made. Enter each installment separately if the position share changed.</p>
   <div data-catch-up-rows></div>
   <button type="button" class="secondary" data-add-installment>Add an earlier installment</button>
   <template data-installment-template>
    <fieldset class="finance-cohort">
     <legend>Earlier installment</legend>
     <div class="finance-two">
      <label>First covered month<select data-first required>${monthOptions}</select></label>
      <label>Last covered month<select data-last required>${monthOptions}</select></label>
      <label>Position share · %<input data-share type="number" min="0" max="100" step="any" required></label>
     </div>
     <button type="button" class="secondary" data-remove-installment>Remove installment</button>
    </fieldset>
   </template>
  </fieldset>
  <p class="field-help" data-reference-period></p>
  <p class="field-help" data-installment-note hidden>Use whole months. For a monthly payment, choose the same month twice. For hourly workers, use the applicable hours credited for recreation pay divided by the customary full-time hours, up to 100%. <a data-installment-guide>Read the Tax Authority’s installment examples</a></p>
  <p class="field-help" data-benefit-rule hidden><span></span> <a data-benefit-law>Read the benefit formula in the law</a></p>
  <p class="field-help">Leave the employer portion blank if you only have the payslip. Where applicable, the employer portion includes related savings from the freeze and employer payments specified in the law.</p>
  <label class="check"><input name="verified" type="checkbox" required><span>I verified the statutory payroll case and the figures entered, including the reference-period pay and applicable employment shares.</span></label>
  <button class="primary" type="submit">Compare the payroll figures</button><p class="field-help" role="status"></p>
 </form>
 <section class="finance-output" aria-label="Recreation-pay result" hidden></section>
 <section aria-labelledby="recreationReturnTitle">
  <h5 id="recreationReturnTitle">From your Form 106 to the annual return</h5>
  <p>Use the recreation-pay reduction recorded on your Form 106 for the selected year. On Form 1301, use <strong data-return-item></strong>, field <strong>011</strong> for the registered spouse or <strong>012</strong> for the other spouse. The guide uses this amount to work out tax relief for pension contributions. Keep the employer’s share and ordinary income tax withheld in their own records.</p>
  <p data-combined-reporting>The 2025 employer specification maps a separate temporary public-sector salary reduction to the same annual codes. If both reductions appear on Form 106, verify how the filing system combines them before entering the total.</p>
  <div class="inline-actions"><a data-return-form>Open the selected Form 1301</a><a data-return-guide>Read the filing guide</a></div>
 </section>
 <details>
  <summary>Check the payroll month and reporting</summary>
  <p>Check which payroll record to look at and what the Ordinance says about withholding. For collective agreements, use the applicable agreement and the year’s instructions.</p>
  <form data-reporting-form>
   <div class="finance-two">
    <label>Payroll event for <span data-reporting-year></span>
     <select name="event" required>
      <option value="">Choose the event from your records</option>
      <option value="payment">Recreation pay paid on or after publication</option>
      <option value="first-periodic-reduction">First periodic payment with catch-up reductions</option>
      <option value="officeholder">Listed officeholder without recreation pay</option>
      <option value="full-prepayment">All 2025 recreation pay provided before publication</option>
      <option value="settled-before-law">Employment ended and all pay settled before the law took effect</option>
     </select>
    </label>
    <label data-reporting-payment hidden>Date of the actual payment<input name="paymentDate" type="date" required disabled></label>
    <label data-reporting-employment hidden>Final employment month
     <select name="lastEmploymentMonth" required disabled>
      <option value="">Choose from your records</option>
      ${[1,2,3,4,5,6].map(month=>`<option value="${month}">${formatMonth('2025-0'+month).replace(' 2025','')}</option>`).join('')}
      <option value="7">July or later</option>
     </select>
    </label>
   </div>
   <p class="field-help" data-reporting-help></p>
   <button class="primary" type="submit">Check payroll timing</button>
   <p class="field-help" role="status" data-reporting-result></p>
  </form>
  <div class="inline-actions"><a data-reporting-law>Read the timing provision</a><a data-reporting-guide>Read the Form 102 instructions</a></div>
  <p>On the employer’s Form 126, record 20 uses field 50 for the employee reduction and field 51ב for the employer share. Record 40 carries the separate annual totals and the monthly Form 102 figures. Check the payslip, withholding report and actual payment record together.</p>
  <div class="inline-actions"><a data-employer-form>Read the selected Form 126 specification</a></div>
 </details>
 <div class="inline-actions"><a data-pay-law>Read the enacted law</a><a data-pay-instructions>Read the Tax Authority instructions</a></div>
 ${recreationComparisonMarkup()}`;
 root.querySelector('.finance-body').append(panel);
 bindRecreationComparison(panel);
 const form=panel.querySelector('form'), fields=form.elements;
 const reportingForm=panel.querySelector('[data-reporting-form]'), reporting=reportingForm.elements;
 const reportingResult=panel.querySelector('[data-reporting-result]');
 const reportingHelp=panel.querySelector('[data-reporting-help]');
 const paymentLabel=panel.querySelector('[data-reporting-payment]');
 const employmentLabel=panel.querySelector('[data-reporting-employment]');
 const output=panel.querySelector('.finance-output'), status=form.querySelector('[role="status"]');
 const callout=panel.querySelector('[data-reference-period]');
 const catchUp=panel.querySelector('[data-catch-up]'), catchUpRows=panel.querySelector('[data-catch-up-rows]');
 const addInstallment=panel.querySelector('[data-add-installment]');
 const installmentTemplate=panel.querySelector('[data-installment-template]');
 const clear=()=>{output.hidden=true;status.textContent='';};
 const changeInstallments=()=>{
  addInstallment.disabled=catchUpRows.children.length>=11;
  fields.verified.checked=false;
  clear();
 };
 const show=(selector,shown)=>panel.querySelectorAll(selector).forEach(label=>{
  label.hidden=!shown;
  label.querySelector('input,select').disabled=!shown;
 });
 const setReportingFields=()=>{
  const event=reporting.event.value;
  const needsDate=event==='payment'||event==='first-periodic-reduction';
  paymentLabel.hidden=reporting.paymentDate.disabled=!needsDate;
  employmentLabel.hidden=reporting.lastEmploymentMonth.disabled=event!=='full-prepayment';
  reportingHelp.textContent=event==='settled-before-law'
   ?'Use this case only if employment ended and the employer paid all amounts owed, including recreation pay and adjustments, before the law took effect.'
   :event==='first-periodic-reduction'
   ?'Use the first payment after publication that includes the current reduction and the outstanding amounts for earlier installments.'
   :event==='full-prepayment'
   ?'Use this case for full 2025 cash or in-kind recreation pay provided before 27 March 2025. If employment had already ended and all amounts were settled before the law took effect, choose that case instead.'
   :'Compare the result with the actual payroll, withholding and payment records.';
  reportingResult.textContent='';
 };
 const configure=(yearChanged=true)=>{
  const year=Number(fields.year.value), annual=fields.kind.value==='annual', inKind=fields.kind.value==='in-kind';
  const periodic=fields.kind.value==='installment';
  const employee=annual||inKind||periodic;
  show('[data-employee]',employee);
  show('[data-cash]',annual||periodic);
  show('[data-benefit]',inKind);
  show('[data-entitled]',inKind||(employee&&year===2024));
  show('[data-prorate]',annual||periodic||(inKind&&year===2025));
  show('[data-worked]',annual||(!periodic&&year===2025));
  show('[data-installment]',periodic);
  catchUp.hidden=catchUp.disabled=!periodic;
  panel.querySelector('[data-installment-note]').hidden=!periodic;
  const benefitRule=panel.querySelector('[data-benefit-rule]');
  benefitRule.hidden=!inKind;
  benefitRule.querySelector('span').textContent=year===2024
   ?'Divide the benefit’s taxable value by the cash entitlement days. The 2024 benefit formula uses that quotient directly for the day value.'
   :'Divide the benefit’s taxable value by the cash entitlement days, then apply the ₪418–₪471.40 bounds before the employment shares. If the full benefit was already provided before 27 March, use the payroll timing check below for the separate salary rule.';
  benefitRule.querySelector('a').href=references[year].benefitLaw;
  callout.textContent=employee?(year===2024
   ?'Use January–March 2024 for the gross-pay test, or the three last months with pay entitlement before April 2024 where the statutory substitute applies. The half-day rule also requires exactly five entitlement days.'
   :'Use October–December 2024 for the gross-pay test, or the three last months with pay entitlement before January 2025 where the statutory substitute applies. The day-price base for the reduction is bounded by ₪418 and ₪471.40 before prorating.')
   :(year===2024?'The statutory officeholder amount is ₪471.40 in the July 2024 salary.':'The statutory officeholder amount starts at ₪471.40 in the July 2025 salary and is prorated for a partial year of service.');
  const reference=references[year];
  panel.querySelector('[data-installment-guide]').href=reference.instructions.split('#')[0]+(year===2024?'#page=2':'#page=3');
  panel.querySelector('[data-pay-law]').href=reference.law;
  panel.querySelector('[data-pay-instructions]').href=reference.instructions;
  panel.querySelector('[data-return-item]').textContent='item '+reference.returnItem;
  panel.querySelector('[data-return-form]').href=reference.returnForm;
  panel.querySelector('[data-return-guide]').href=reference.returnGuide;
  panel.querySelector('[data-employer-form]').href=reference.employerForm;
  panel.querySelector('[data-combined-reporting]').hidden=year!==2025;
  if(!yearChanged)return;
  fields.firstMonth.value=fields.lastMonth.value='';
  catchUpRows.replaceChildren();
  changeInstallments();
  panel.querySelector('[data-reporting-year]').textContent=year;
  const prepayment=reporting.event.querySelector('[value="full-prepayment"]');
  prepayment.hidden=prepayment.disabled=year!==2025;
  panel.querySelector('[data-reporting-law]').href=reference.law;
  panel.querySelector('[data-reporting-guide]').href=reference.instructions.split('#')[0]+(year===2024?'#page=6':'#page=7');
  reportingForm.reset();
  setReportingFields();
 };
 form.addEventListener('input',event=>{
  if(event.target!==fields.verified)fields.verified.checked=false;
  if(event.target===fields.year||event.target===fields.kind)configure(event.target===fields.year);
  clear();
 });
 addInstallment.addEventListener('click',()=>{
  catchUpRows.append(installmentTemplate.content.cloneNode(true));
  changeInstallments();
  catchUpRows.lastElementChild.querySelector('[data-first]').focus();
 });
 catchUpRows.addEventListener('click',event=>{
  const remove=event.target.closest('[data-remove-installment]');
  if(!remove)return;
  remove.closest('fieldset').remove();
  changeInstallments();
  addInstallment.focus();
 });
 reportingForm.addEventListener('input',event=>{
  if(event.target===reporting.event){
   reporting.paymentDate.value='';
   reporting.lastEmploymentMonth.value='';
  }
  setReportingFields();
 });
 reportingForm.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const result=recreationPayReporting({year:Number(fields.year.value),event:reporting.event.value,
    paymentDate:reporting.paymentDate.value,lastEmploymentMonth:Number(reporting.lastEmploymentMonth.value)});
   if(result.status==='settled-before-law'){
    reportingResult.textContent='The Tax Authority’s instructions give no employer participation duty for this settled case.';
    return;
   }
   const employeeMonth=formatMonth(result.employeeMonth), withholdingMonth=formatMonth(result.withholdingMonth);
   const timing=result.status==='different-months'
    ?`Check the employee’s ${employeeMonth} payroll under §3(a)(2). Ordinance §247 names the ${withholdingMonth} salary for its deemed-withholding rule. Check the actual filing and remittance before deciding the reporting period for this case.`
    :`The employee reduction and deemed withholding point to the payment in ${employeeMonth}.`;
   reportingResult.textContent=timing+` The Tax Authority instructions use Form 102, deduction type ${result.form102Type}, for the employer’s participation.`;
  }catch(error){reportingResult.textContent=error.message;}
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clear();
  const number=name=>fields[name].valueAsNumber;
  try{
   const kind=fields.kind.value, inKind=kind==='in-kind';
   const earlierInstallments=kind==='installment'?Array.from(catchUpRows.children,row=>({
    firstMonth:Number(row.querySelector('[data-first]').value),
    lastMonth:Number(row.querySelector('[data-last]').value),
    payFraction:row.querySelector('[data-share]').valueAsNumber/100,
   })):[];
   const payFraction=number('payFraction')/100;
   const r=recreationPayParticipation({year:Number(fields.year.value),kind,dayPrice:number('dayPrice'),benefitValue:number('benefitValue'),payFraction,employmentFraction:number('employmentFraction')/100,thresholdFraction:number('thresholdFraction')/100,averagePay:number('averagePay'),entitledDays:number('entitledDays'),employerPart:fields.employerPart.value===''?null:number('employerPart'),verified:fields.verified.checked,
    installment:{firstMonth:Number(fields.firstMonth.value),lastMonth:Number(fields.lastMonth.value),payFraction},earlierInstallments,
   });
   const rows=[['Full-day amount used in the comparison',shekels.format(r.dayBase)]];
   if(inKind){
    rows.unshift(['Taxable value divided by cash entitlement days',shekels.format(r.unadjustedDay)]);
    rows.push(['Benefit value after the reduction',r.valueAfter===null?'Review the payroll record. The calculated reduction exceeds the benefit value.':shekels.format(r.valueAfter)]);
   }
   if(r.threshold!==null)rows.push(['Gross-pay threshold for the entered position share',shekels.format(r.threshold)],['Reduction category',r.halfDay?'Half day':'One day']);
   if(r.current){
    rows.push([`Current installment · ${formatPeriod(r.current)}`,shekels.format(r.current.reduction)]);
    for(const period of r.earlier)rows.push([`Earlier installment · ${formatPeriod(period)}`,shekels.format(period.reduction)]);
    if(r.earlier.length)rows.push(['Catch-up subtotal',shekels.format(r.catchUp)]);
   }
   if(r.total!==null)rows.push(['Employer participation to reconcile',shekels.format(r.total)]);
   output.innerHTML=`<h4 tabindex="-1">${inKind?'Calculated reduction in benefit value':'Employee or officeholder reduction'}</h4><strong class="finance-amount">${shekels.format(r.reduction)}</strong><dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
   if(r.earlier?.length)output.insertAdjacentHTML('beforeend','<p class="field-help">The total uses amounts before rounding to agorot. Compare the result with the actual payroll rounding.</p>');
   output.hidden=false;
   output.querySelector('h4').focus({preventScroll:true});
  }catch(error){status.textContent=error.message;}
 });
 configure();
}
