import {downloadBlob} from './localized-download.mjs';
import {COORDINATION_OFFICE_CASES,COORDINATION_SOURCES,MAX_SPLIT_PAYMENTS,SPECIAL_PAYROLL_CASES,form101Reference,form106Reference,salaryCoordinationProjection,salaryWithholdingReference,specialPayrollWithholding,splitSalaryWithholding} from './salary-coordination.mjs';
import {csv} from './exports.mjs';
import {dailyWageWithholding} from './tax.mjs';
import {PAYROLL_ROUNDING_SOURCE} from './payroll-rounding.mjs';

const $=id=>document.getElementById(id);
const formatter=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const money=amount=>formatter.format(amount/100);
const number=input=>input.value.trim()===''?NaN:Number(input.value);
const routeMessage={
 'online-candidate':'For the circumstances entered, start with the Tax Authority’s online coordination service. It issues the actual certificates.',
 'office':'Contact the assessing office about your coordination. The online service lists a restriction that applies to your answers.',
 'other-year':'Online coordination covers the current tax year. Use actual pay and withholding records for the annual reconciliation of a finished year.',
 'review':'Check the service restrictions and count all income sources before relying on the online route.',
 'single-employer-review':'This is a salary projection for one employer. Check the official service if you are applying for relief or have another type of payer.',
};

function employerRow(id){
 return `<fieldset class="finance-debt-row" data-coordinate-employer>
  <legend>Employer ${id}</legend>
  <div class="finance-two">
   <label>Gross paid through the selected month · ₪<input data-field="paid" type="text" inputmode="decimal" value="0"></label>
   <label>Expected regular gross per remaining pay month · ₪<input data-field="monthly" type="text" inputmode="decimal" value="0"></label>
   <label>Remaining pay months with this employer<input data-field="months" type="number" min="0" max="12" step="1" value="0"></label>
   <label>Additional future one-off gross payments · ₪<input data-field="oneOff" type="text" inputmode="decimal" value="0"></label>
   <label>Income tax already withheld · ₪ (optional)<input data-field="withheld" type="text" inputmode="decimal"></label>
  </div>
  <button type="button" class="subtle" data-coordinate-remove>Remove employer</button>
 </fieldset>`;
}

function splitPayment(id){
 return `<fieldset class="finance-debt-row" data-split-payment>
  <legend>Payment ${id}</legend>
  <div class="finance-two">
   <label>Taxable salary paid in this instalment · ₪<input data-split-paid type="text" inputmode="decimal" required></label>
   <label>Income tax actually withheld on this instalment · ₪ <small>Optional</small><input data-split-actual type="text" inputmode="decimal"></label>
  </div>
  <button type="button" class="subtle" data-split-remove>Remove payment</button>
 </fieldset>`;
}

function splitComparison(difference){
 if(difference===null)return '';
 if(difference===0)return 'Matches the proportional reference.';
 return `${money(Math.abs(difference))} ${difference>0?'above':'below'} the proportional reference.`;
}

export function bindSalaryCoordination(){
 const host=$('salaryBracketUpdate');
 if(!host||$('salaryCoordinationWorkspace'))return;
 const currentYear=Number(new Intl.DateTimeFormat('en',{timeZone:'Asia/Jerusalem',year:'numeric'}).format(new Date()));
 const element=document.createElement('details');
 element.id='salaryCoordinationWorkspace';
 element.className='explainer';
 const source=COORDINATION_SOURCES;
 element.innerHTML=`<summary><div><span class="eyebrow">SECTION 164 · תיאום מס</span><strong>Prepare tax coordination for more than one job</strong></div><span>＋</span></summary>
 <div class="method"><h3 id="salaryCoordinationTitle" tabindex="-1">Put this year’s pay from each job side by side.</h3>
 <p>Tax coordination tells employers how much income tax to withhold. Use your payslips and expected pay to prepare the gross amounts for your request.</p>
 <div class="finance-two">
  <label>Tax year<input id="coordinateYear" type="number" min="1900" max="9999" step="1" value="${currentYear}"></label>
  <label>Months already included in actual pay<select id="coordinateMonth"><option value="0">No months yet</option>${Array.from({length:12},(_,i)=>`<option value="${i+1}">Through ${new Intl.DateTimeFormat('en',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,i,1)))}</option>`).join('')}</select></label>
 </div>
 <p class="field-help">Use gross amounts from your records. A bonus, holiday pay or other one-off amount already included in actual pay belongs there once. Enter any future one-off amounts in their own field. Jobs can overlap, and a job you left can have zero months remaining.</p>
 <div id="coordinateEmployers">${employerRow(1)}${employerRow(2)}</div>
 <button id="coordinateAdd" type="button" class="button secondary">＋ Add an employer</button>
 <fieldset class="finance-debt-row"><legend>Which filing route fits the request?</legend>
  <label for="coordinateOtherSources">Other reportable income sources, such as pension payers (count only)</label><input id="coordinateOtherSources" type="number" min="0" max="100" step="1" value="0">
  ${Object.entries(COORDINATION_OFFICE_CASES).map(([key,label])=>`<label class="check"><input type="checkbox" data-coordinate-case="${key}"><span>${label}</span></label>`).join('')}
  <label class="check"><input id="coordinateReviewed" type="checkbox"><span>I reviewed the restrictions and counted the relevant income sources, including those outside salary.</span></label>
 </fieldset>
 <p id="coordinateStatus" role="status"></p><div id="coordinateResult" hidden></div>
 <button id="coordinateDownload" type="button" class="button secondary" hidden>↓ Download preparation notes</button>
 <details><summary>What to bring and what to do with the certificates</summary>
 <p>Have each payer’s withholding file number, a payslip with gross pay and one-off amounts, and documents for any relief you request. Use Part E of Form 101 to disclose other income and check where brackets and credit points are already applied. The payroll regulations describe ordinary withholding and the rules for additional employment. The Tax Authority’s certificate supplies the instructions for each payer.</p>
 <p>Give each employer its certificate and keep it with your payslips. Update the coordination if your income changes. Use the annual reconciliation for actual year-end tax and withholding.</p>
 <div class="inline-actions"><a href="${source.service}" target="_blank" rel="noopener">Tax Authority coordination service ↗</a><a href="${source.guide}" target="_blank" rel="noopener">Coordination guide ↗</a><a href="${source.form101}" target="_blank" rel="noopener">Form 101 ↗</a><a href="${source.instructions101}" target="_blank" rel="noopener">2026 Form 101 instructions ↗</a><a href="${source.form116}" target="_blank" rel="noopener">Form 116 · Income and withholding ↗</a><a href="${source.regulations}" target="_blank" rel="noopener">Payroll withholding regulations ↗</a><a href="#year-end/reconcile">Annual reconciliation →</a></div>
 </details>
 <details id="coordinateForm101Panel"><summary>When is Form 101 due?</summary>
  <p>Check the ordinary date for starting a job, renewing the form in January or reporting a change to your employer.</p>
  <p>For a new job, use the earlier of your first payday and seven days after you started. The Tax Authority’s service page summarizes the seven-day rule. Regulation 2 also includes the first-payday rule.</p>
  <form id="coordinateForm101Form">
   <div class="finance-two">
    <label>Situation<select name="kind"><option value="start">Starting a job</option><option value="annual">New tax year at the same job</option><option value="change">Change in details on Form 101</option></select></label>
    <label data-form101-event="annual" hidden>Tax year<input name="year" type="number" min="1900" max="9999" step="1" value="${currentYear}" disabled required></label>
    <label data-form101-event="start">Date you started work<input name="started" type="date" required></label>
    <label data-form101-event="start">Date you received your first paycheck <small>Optional</small><input name="firstPayment" type="date"></label>
    <label data-form101-event="change" hidden>Date the details changed<input name="changed" type="date" disabled required></label>
    <label>Date you gave the form or update to your employer <small>Optional</small><input name="submitted" type="date"></label>
   </div>
   <button type="submit" class="button secondary">Compare dates</button>
  </form>
  <div id="coordinateForm101Result" role="status"></div>
  <p class="field-help">These dates cover the ordinary employee rules. Daily workers and workers who meet the regulations’ foreign-worker definition have separate treatment. Check any last-day adjustment or approved employer arrangement separately.</p>
  <div class="inline-actions"><a href="${source.regulations}" target="_blank" rel="noopener">Payroll regulations · rule 2 ↗</a><a href="${source.form101}" target="_blank" rel="noopener">Get Form 101 from the Tax Authority ↗</a><a href="${source.instructions101}" target="_blank" rel="noopener">Tax Authority instructions for electronic Form 101 ↗</a></div>
 </details>
 <details id="coordinateForm106Panel"><summary>When should I get Form 106?</summary>
  <p>Each employer issues its own certificate of salary and tax withheld, including when no tax was withheld. Keep each certificate for the return or refund claim.</p>
  <form id="coordinateForm106Form">
   <div class="finance-two">
    <label>Tax year on the certificate<input name="year" type="number" min="1993" max="9998" step="1" value="${currentYear}" required></label>
    <label>Date employment ended in that tax year <small>Leave blank for the annual reference</small><input name="employmentEnd" type="date"></label>
    <label>Date you received the certificate <small>Optional</small><input name="received" type="date"></label>
    <label>Date of a wage payment to check <small>Optional</small><input name="payment" type="date"></label>
    <label>Which period did that wage payment cover?<select name="paymentPeriod"><option value="">Still to verify</option><option value="prior">Prior tax years</option><option value="current">The year of payment</option></select></label>
   </div>
   <button type="submit" class="button secondary">Check certificate and dates</button>
  </form>
  <div id="coordinateForm106Result" role="status"></div>
  <p class="field-help">For a payment from 1 to 13 January, check the period it covers with payroll. The certificate rule is separate from any tax assessment or income-spreading election.</p>
  <div class="inline-actions"><a href="${source.certificate106}" target="_blank" rel="noopener">Official Form 106 ↗</a><a href="${source.certificateRegulations}" target="_blank" rel="noopener">Regulation 13 · issue dates ↗</a><a href="${source.certificateJanuary}" target="_blank" rel="noopener">Regulation 13(c) · January wages ↗</a><a href="#year-end/reconcile">Reconcile your annual tax →</a></div>
 </details>
 <details id="coordinateMaximumPanel"><summary>Why was income tax withheld at 47%?</summary>
  <p>Check one 2026 employee payslip under regulations 3 and 5. The 47% reference applies to the verified taxable pay for the selected maximum-rate case.</p>
  <form id="coordinateMaximumForm">
   <div class="finance-two">
    <label>Form 101 or pay category<select name="category" required>
     <option value="">Select the verified category</option><option value="missing-form">Form 101 was missing</option>
     <option value="missing-disclosure">Other-income section of Form 101 was incomplete</option>
     <option value="second-job">Additional job declared as such on Form 101</option>
     <option value="partial">Partial salary without a verified sole-income declaration</option>
     <option value="sole-partial">Partial salary with the sole-income declaration verified under regulation 5(c)</option>
     <option value="ordinary">Ordinary monthly salary with Form 101 verified</option></select></label>
    <label>Applicable coordination certificate<select name="certificate"><option value="none">None for this payslip</option><option value="valid">Verified and applicable</option><option value="unverified">Still checking</option></select></label>
    <label>Taxable pay on this payslip · ₪<input name="gross" type="text" inputmode="decimal"></label>
    <label>Income tax withheld · ₪ <small>Optional</small><input name="actual" type="text" inputmode="decimal"></label>
   </div>
   <label class="check"><input type="checkbox" name="confirmed" required><span>I verified the category, any certificate and the taxable pay. This is ordinary employee pay with no special withholding rule.</span></label>
   <button type="submit" class="button secondary">Check withholding</button>
  </form>
  <p id="coordinateMaximumResult" role="status"></p>
  <p class="field-help">This is a withholding reference before any separate adjustment or additional tax. Final tax depends on all income and credits for the year.</p>
  <div class="inline-actions"><a href="${source.regulations}" target="_blank" rel="noopener">Payroll regulations · rules 3 and 5 ↗</a><a href="${source.maximumGuide}" target="_blank" rel="noopener">Tax Authority guidance on the 47% rate ↗</a></div>
 </details>
 <details id="coordinateDailyPanel"><summary>Check tax withheld from a day’s wages</summary>
  <p>Use this for one 2026 workday when your employer applies the daily wage table. The regulations multiply one day’s taxable wages by 300, calculate annual tax using your verified credit points, then divide by 300.</p>
  <form id="coordinateDailyForm">
   <div class="finance-two">
    <label>Taxable wages for this day · ₪<input name="wage" type="number" min="0" max="1000000000" step=".01" required inputmode="decimal"></label>
    <label>Verified credit points used by this employer<input name="points" type="number" min="0" max="100" step=".01" required inputmode="decimal"></label>
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified that the daily table applies and that the points belong on this payslip. I have checked any sole-income declaration or coordination certificate.</span></label>
   <button type="submit" class="button secondary">Calculate the daily reference</button>
  </form>
  <div id="coordinateDailyResult" role="status"></div>
  <p class="field-help">The calculation uses the same whole-shekel rule for wages and for tax. Special payroll adjustments, payroll taxes other than income tax and final annual liability are separate.</p>
  <div class="inline-actions"><a href="${PAYROLL_ROUNDING_SOURCE}" target="_blank" rel="noopener">Payroll regulations · Schedule B ↗</a><a href="${source.instructions101}" target="_blank" rel="noopener">Tax Authority Form 101 instructions ↗</a></div>
 </details>
 <details id="coordinateSplitPanel"><summary>Check tax when a month’s salary is paid in instalments</summary>
  <p>If a payment represents 30% of your monthly salary, it generally carries 30% of that month’s withholding. Use the whole month’s taxable salary and withholding from the same employer’s payroll calculation.</p>
  <form id="coordinateSplitForm">
   <div class="finance-two">
    <label>Whole month’s taxable salary · ₪<input name="salary" type="text" inputmode="decimal" required></label>
    <label>Withholding due for the whole month · ₪<input name="monthlyTax" type="text" inputmode="decimal" required></label>
   </div>
   <div id="coordinateSplitPayments">${splitPayment(1)}${splitPayment(2)}</div>
   <button id="coordinateSplitAdd" type="button" class="subtle">Add payment</button>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified that these are parts of one employer’s ordinary monthly salary, with no separate bonus or special withholding rule.</span></label>
   <button type="submit" class="button secondary">Compare the instalments</button>
  </form>
  <div id="coordinateSplitResult" aria-live="polite"></div>
  <p class="field-help">References are rounded to the nearest agora for display. The subtotal and each instalment round separately. Your payroll system may apply whole-shekel rounding or a correction on a later slip.</p>
  <div class="inline-actions"><a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=2" target="_blank" rel="noopener">Payroll regulations · regulation 3(b) ↗</a><a href="https://www.gov.il/he/pages/taxes-glossary#:~:text=%D7%A0%D7%99%D7%9B%D7%95%D7%99%20%D7%9E%D7%A1%20%D7%91%D7%9E%D7%A7%D7%95%D7%A8" target="_blank" rel="noopener">Tax Authority · withholding explained ↗</a></div>
 </details>
 <details id="coordinateSpecialPanel"><summary>Check special withholding on a payroll payment</summary>
  <p>Some payments use a specific withholding rate or ceiling. Check one payment against regulation 6 and compare it with the amount the payer deducted.</p>
  <form id="coordinateSpecialForm">
   <div class="finance-two">
    <label>Payment category<select name="category" aria-describedby="coordinateSpecialScope" required>
     <option value="">Select the verified category</option>
     ${Object.entries(SPECIAL_PAYROLL_CASES).map(([id,c])=>`<option value="${id}">${c.label}</option>`).join('')}
    </select></label>
    <label><span id="coordinateSpecialBase">Taxable amount covered by the rule</span> · ₪<input name="gross" type="text" inputmode="decimal" required></label>
    <label>Ordinary income tax withheld on this amount · ₪ <small>Optional</small><input name="actual" type="text" inputmode="decimal"></label>
   </div>
   <p id="coordinateSpecialScope" class="field-help"></p>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified the payment category, payer and tax base, and checked for a separate withholding instruction.</span></label>
   <button type="submit" class="button secondary">Compare this payment</button>
  </form>
  <p id="coordinateSpecialResult" role="status"></p>
  <p class="field-help">Any applicable additional tax is handled separately under regulation 6(יא). Use the annual reconciliation to review what you may owe for the year.</p>
  <div class="inline-actions"><a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=3" target="_blank" rel="noopener">Payroll regulations · special rates ↗</a><a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=1" target="_blank" rel="noopener">Payroll definitions · sabbatical ↗</a><a href="https://www.gov.il/he/pages/pa110123-1" target="_blank" rel="noopener">Tax Authority · withholding booklets ↗</a><a href="#year-end/reconcile">Annual reconciliation →</a></div>
 </details></div>`;
 host.before(element);
 let current=null;
 const splitForm=$('coordinateSplitForm');
 const splitPayments=$('coordinateSplitPayments');
 const splitResult=$('coordinateSplitResult');
 const resetSplitComparison=()=>{
  splitForm.elements.confirmed.checked=false;
  splitResult.replaceChildren();
 };
 const updateSplitPayments=()=>{
  $('coordinateSplitAdd').disabled=splitPayments.children.length>=MAX_SPLIT_PAYMENTS;
  for(const [index,row] of [...splitPayments.children].entries()){
   row.querySelector('legend').textContent=`Payment ${index+1}`;
   row.querySelector('[data-split-remove]').disabled=splitPayments.children.length<=1;
  }
 };

 function refresh(){
  const employers=[...element.querySelectorAll('[data-coordinate-employer]')].map((row,index)=>{
   row.querySelector('legend').textContent=`Employer ${index+1}`;
   const input=field=>row.querySelector(`[data-field="${field}"]`);
   return {paid:input('paid').value,monthly:input('monthly').value,months:number(input('months')),
    oneOff:input('oneOff').value,withheld:input('withheld').value.trim()};
  });
  const r=salaryCoordinationProjection({currentYear,year:number($('coordinateYear')),throughMonth:number($('coordinateMonth')),
   employers,otherSources:number($('coordinateOtherSources')),eligibilityReviewed:$('coordinateReviewed').checked,
   officeCases:[...element.querySelectorAll('[data-coordinate-case]:checked')].map(input=>input.dataset.coordinateCase)});
  const result=$('coordinateResult');
  current=r.status==='reference'?r:null;
  $('coordinateDownload').hidden=!current;
  result.hidden=!current;
  if(!current){
   result.replaceChildren();
   $('coordinateStatus').textContent=({
    'period-needed':'Enter a valid tax year and select how many months are in actual pay.',
    'employers-needed':'Add a salary source to prepare the projection.',
    'sources-needed':'Enter a whole number of other income sources.',
    'review-employer':`Check employer ${r.row} in the list. Enter actual or expected pay, keep remaining months within the year, and check the amounts and withholding against the same records.`,
   })[r.status];
   return;
  }
  $('coordinateStatus').textContent=routeMessage[r.route];
  const nextLink=r.route==='other-year'?['#year-end/reconcile','Open annual reconciliation →']:
   r.route==='office'?[source.guide,'Read the assessing-office instructions ↗']:[source.service,'Open the official coordination service ↗'];
  result.innerHTML=`<div class="finance-two"><p><strong>Projected salary · ${money(r.annualSalary)}</strong><br>${r.rows.length} salary sources · ${r.totalSources} income sources counted for routing</p><p><strong>Tax withheld in entered records · ${money(r.withheldToDate)}</strong><br>${r.withholdingRecords} of ${r.rows.length} employer records</p></div>
  <ol class="bonus-pay-steps">${r.rows.map((row,index)=>`<li><span>Employer ${index+1} · projected annual gross</span><strong>${money(row.annual)}</strong><p>Paid ${money(row.paid)} · remaining regular pay ${money(row.future)} · future one-offs ${money(row.oneOff)}</p></li>`).join('')}</ol>
  ${r.reasons.length?`<ul>${r.reasons.map(reason=>`<li>${reason}</li>`).join('')}</ul>`:''}
  <p class="field-help">These are salary projections and a record of withholding you entered. The amount due or refundable depends on the full year and your applicable tax rules.</p>
  <a href="${nextLink[0]}"${r.route==='other-year'?'':' target="_blank" rel="noopener"'}>${nextLink[1]}</a>`;
 }
 element.addEventListener('input',event=>{
  if(event.target.closest?.('#coordinateSplitForm')){
   if(event.target!==splitForm.elements.confirmed)resetSplitComparison();
   else splitResult.replaceChildren();
   return;
  }
  const specialForm=event.target.closest?.('#coordinateSpecialForm');
  if(specialForm){
   const {category,confirmed}=specialForm.elements;
   if(event.target!==confirmed)confirmed.checked=false;
   $('coordinateSpecialScope').textContent=SPECIAL_PAYROLL_CASES[category.value]?.scope||'';
   $('coordinateSpecialBase').textContent=category.value==='recognized-pension'?'Relative profit component covered by §9א':'Taxable amount covered by the rule';
   $('coordinateSpecialResult').textContent='';
   return;
  }
  if(event.target.closest?.('#coordinateDailyForm')){
   const form=event.target.closest('#coordinateDailyForm');
   if(event.target!==form.elements.confirmed)form.elements.confirmed.checked=false;
   $('coordinateDailyResult').textContent='';
   return;
  }
  if(event.target.closest?.('#coordinateForm106Form')){
   $('coordinateForm106Result').textContent='';
   return;
  }
  if(event.target.closest?.('#coordinateForm101Form')){
   const form=event.target.closest('#coordinateForm101Form');
   for(const label of form.querySelectorAll('[data-form101-event]')){
    label.hidden=label.dataset.form101Event!==form.elements.kind.value;
    label.querySelector('input').disabled=label.hidden;
   }
   $('coordinateForm101Result').textContent='';
   return;
  }
  if(event.target.closest?.('#coordinateMaximumForm')){
   const form=event.target.closest('#coordinateMaximumForm');
   if(event.target!==form.elements.confirmed)form.elements.confirmed.checked=false;
   $('coordinateMaximumResult').textContent='';
   return;
  }
  if(['coordinateOtherSources','coordinateYear'].includes(event.target.id)||event.target.hasAttribute('data-coordinate-case'))$('coordinateReviewed').checked=false;
  refresh();
 });
 element.addEventListener('submit',event=>{
  if(event.target===splitForm){
   event.preventDefault();
   const f=splitForm.elements;
   const payments=[...splitPayments.children].map(row=>({
    gross:row.querySelector('[data-split-paid]').value.trim(),
    actual:row.querySelector('[data-split-actual]').value.trim(),
   }));
   const r=splitSalaryWithholding({salary:f.salary.value,tax:f.monthlyTax.value,payments,confirmed:f.confirmed.checked});
   if(r.status!=='reference'){
    splitResult.textContent=({
     'unconfirmed':'Confirm that all amounts belong to one ordinary monthly salary.',
     'check-month':'Check the full month’s salary and withholding due.',
     'check-payment':`Check the amounts in payment ${r.row}.`,
     'exceeds-month':'The instalments total more than the full month’s taxable salary.',
    })[r.status];
    return;
   }
   splitResult.innerHTML=`<div class="finance-output">
    <p><strong>Proportional withholding on entered payments · ${money(r.paidTax)}</strong></p>
    <label for="coordinateSplitProgress">Salary entered · ${money(r.paid)} of ${money(r.base)}</label>
    <progress id="coordinateSplitProgress" value="${r.paid}" max="${r.base}"></progress>
    ${r.remaining?`<p>Salary still to account for · ${money(r.remaining)}. Its proportional withholding is ${money(r.remainingTax)}.</p>`:''}
    <ol class="bonus-pay-steps">${r.rows.map((row,i)=>`<li><span>Payment ${i+1} · ${money(row.part)} taxable pay</span><strong>${money(row.reference)} withholding</strong>${row.withheld===null?'':`<p>Recorded · ${money(row.withheld)}. ${splitComparison(row.difference)}</p>`}</li>`).join('')}</ol>
    ${r.records?`<p>Recorded tax · ${money(r.recordedTax)} across ${r.records} of ${r.rows.length} payments. ${splitComparison(r.recordedDifference)}</p>`:''}
   </div>`;
   return;
  }
  if(event.target.id==='coordinateSpecialForm'){
   event.preventDefault();
   const f=event.target.elements;
   const r=specialPayrollWithholding({category:f.category.value,gross:f.gross.value.trim(),actual:f.actual.value.trim(),confirmed:f.confirmed.checked});
   const messages={unconfirmed:'Confirm the payment facts first.','review-category':'Select the applicable category.',
    'invalid-amounts':'Enter a positive taxable amount and check any actual withholding entered.'};
   const out=$('coordinateSpecialResult');
   if(messages[r.status]){out.textContent=messages[r.status];return;}
   let comparison='';
   if(r.difference!==null){
    if(r.status==='ceiling')comparison=r.difference>0?` The entered withholding exceeds the ceiling by ${money(r.difference)}.`:' The entered withholding is within the ceiling.';
    else if(r.difference===0)comparison=' The entered withholding matches the reference.';
    else comparison=` The entered withholding is ${money(Math.abs(r.difference))} ${r.difference>0?'above':'below'} the reference.`;
   }
   out.textContent=`${r.status==='ceiling'?'Withholding ceiling':'Ordinary withholding reference'} · ${money(r.reference)} (${r.rate}% of ${money(r.base)}, regulation ${r.rule}).${comparison}`;
   return;
  }
  if(event.target.id==='coordinateDailyForm'){
   event.preventDefault();
   const f=event.target.elements, out=$('coordinateDailyResult');
   try{
    const r=dailyWageWithholding({wage:f.wage.valueAsNumber,points:f.points.valueAsNumber,confirmed:f.confirmed.checked});
    out.innerHTML=`<p><strong>Income tax for one workday · ${formatter.format(r.withholding)}</strong></p>
     <dl class="bonus-pay-steps"><div><dt>Rounded daily taxable wage</dt><dd>${formatter.format(r.roundedWage)}</dd></div>
     <div><dt>Annualized wage for the calculation</dt><dd>${formatter.format(r.annualized)}</dd></div>
     <div><dt>Annual tax after the entered credit points</dt><dd>${formatter.format(r.annualTax)}</dd></div>
     <div><dt>Daily tax before rounding</dt><dd>₪${r.beforeRounding.toLocaleString('en-IL',{maximumFractionDigits:6})}</dd></div></dl>`;
   }catch(error){out.textContent=error.message;}
   return;
  }
  if(event.target.id==='coordinateForm106Form'){
   event.preventDefault();
   const f=event.target.elements;
   const r=form106Reference({year:f.year.valueAsNumber,employmentEnd:f.employmentEnd.value,received:f.received.value,
    payment:f.payment.value,forPriorYears:({prior:true,current:false})[f.paymentPeriod.value]});
   const out=$('coordinateForm106Result');
   if(r.status!=='reference'){out.textContent='Check the dates. An employment end entered here must be in the certificate year.';return;}
   const received={before:'Receipt was before this reference.',on:'Receipt matches this reference.',after:'Receipt was after this reference.'};
   const messages={'previous-year':`Under regulation 13(c), include this payment in the ${r.january?.certificateYear} Form 106 as paid in that tax year.`,
    'verify-period':'Check whether the January payment covered prior tax years before choosing the certificate.',
    'outside-exception':'The entered facts fall outside the January exception in regulation 13(c). Check the payroll certificate for the payment.'};
   out.textContent=`${r.basis==='annual'?'Annual delivery reference':'Employment-end reference'} ${r.reference}. ${received[r.comparison]||''}${r.january?' '+messages[r.january.status]:''}`;
   return;
  }
  if(event.target.id==='coordinateForm101Form'){
   event.preventDefault();
   const f=event.target.elements, kind=f.kind.value;
   const r=form101Reference({event:kind,date:kind==='change'?f.changed.value:f.started.value,
    year:f.year.valueAsNumber,firstPayment:f.firstPayment.value,submitted:f.submitted.value});
   const out=$('coordinateForm101Result');
   if(r.status!=='reference'){out.textContent='Check the dates for the selected situation.';return;}
   const bases={january:'The annual renewal reference is 1 January.',
    'first-pay':`The first paycheck sets this reference. The seven-day date is ${r.week}.`,
    week:kind==='change'?'The reference is one week after the details changed.':'The seven-day date comes before the first paycheck.'};
   const comparisons={before:'Your submitted date is before this reference.',on:'Your submitted date matches this reference.',
    after:'Your submitted date is after this reference.',
    'check-first-payment':'Enter the first paycheck date to compare your submission with the earlier of the two dates.'};
   const basis=r.provisional?'The first paycheck may set an earlier date.':bases[r.basis];
   out.textContent=`${r.provisional?'Seven-day reference':'Ordinary reference'} ${r.reference}. ${basis}${r.comparison?' '+comparisons[r.comparison]:''}`;
   return;
  }
  if(event.target.id!=='coordinateMaximumForm')return;
  event.preventDefault();
  const f=event.target.elements;
  const r=salaryWithholdingReference({category:f.category.value,certificate:f.certificate.value,gross:f.gross.value.trim(),
   actual:f.actual.value.trim(),confirmed:f.confirmed.checked});
  const messages={unconfirmed:'Confirm the payslip facts first.','review-form':'Check the Form 101 category.',
   certificate:'Follow the applicable withholding instructions in the verified certificate.',
   'review-certificate':'Verify the certificate and whether it applies to this employer and pay period.',
   'monthly-table':'The monthly withholding table applies to the facts selected. Use the salary estimate with your verified credits.',
   'invalid-amounts':'Check the positive taxable pay and any entered withholding on the same payslip.'};
  const difference=r.difference===null?'':r.difference===0?' The entered withholding matches this reference.':
   ` The entered withholding is ${money(Math.abs(r.difference))} ${r.difference>0?'above':'below'} this reference.`;
  $('coordinateMaximumResult').textContent=r.status==='maximum'?`${money(r.expected)} at 47% of ${money(r.base)} taxable pay.${difference}`:messages[r.status];
 });
 element.addEventListener('click',event=>{
  if(event.target.id==='coordinateSplitAdd'&&splitPayments.children.length<MAX_SPLIT_PAYMENTS){
   splitPayments.insertAdjacentHTML('beforeend',splitPayment(splitPayments.children.length+1));
   updateSplitPayments();
   resetSplitComparison();
   splitPayments.lastElementChild.querySelector('[data-split-paid]').focus();
  }
  if(event.target.hasAttribute('data-split-remove')&&splitPayments.children.length>1){
   event.target.closest('[data-split-payment]').remove();
   updateSplitPayments();
   resetSplitComparison();
   $('coordinateSplitAdd').focus();
  }
  if(event.target.id==='coordinateAdd'){
   const container=$('coordinateEmployers');
   container.insertAdjacentHTML('beforeend',employerRow(container.children.length+1));
   $('coordinateReviewed').checked=false;
   refresh();
  }
  if(event.target.hasAttribute('data-coordinate-remove')){
   event.target.closest('[data-coordinate-employer]').remove();
   $('coordinateReviewed').checked=false;
   refresh();
  }
 });
 $('coordinateDownload').addEventListener('click',()=>{
  if(!current)return;
  const r=current;
  const rows=[['MAS salary coordination preparation',r.year],['Gross paid through month',r.throughMonth],['Route',routeMessage[r.route]],
   ...r.reasons.map(reason=>['Route restriction',reason]),['Other income sources counted',r.otherSources],
   ['Employer in list','Gross paid','Remaining regular gross','Future one-offs','Projected gross','Recorded withholding'],
   ...r.rows.map((row,i)=>[i+1,row.paid/100,row.future/100,row.oneOff/100,row.annual/100,row.withheld===null?'':row.withheld/100]),
   ['Projected salary total',r.annualSalary/100],['Withholding entered',r.withheldToDate/100],['Tax Authority service',source.service]];
  const link=document.createElement('a');
  const url=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'}));
  link.href=url;link.download=`MAS-${r.year}-salary-coordination.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 refresh();
}
