import {downloadBlob} from './localized-download.mjs';
import {foreignWorkerCredit,tallyWorkerPointMonths,workerCreditCSV,WORKER_FACTS,WORKER_MONTH_CATEGORIES,WORKER_CREDIT_YEARS,workerCreditSources,workerEmploymentIncomeLimit,WORKER_PAYROLL_SOURCES} from './foreign-worker-credit.mjs';
import {householdPayrollReference} from './salary-coordination.mjs';
import {householdNonresidentWithholding} from './tax.mjs';
const $=id=>document.getElementById(id),money=x=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'}).format(x),options=rows=>rows.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
let result=null;
const statusOptions=[['unknown','Not established'],['yes','Established / explicitly assumed'],['no','Condition not established as satisfied']];
const pointMonths=['January','February','March','April','May','June','July','August','September','October','November','December'];
const categoryLedger=`<div id="fwc-category-ledger" hidden>
 <label class="fwc-confirm"><input type="checkbox" id="fwc-use-categories"><span>Enter a confirmed category for each month</span></label>
 <div id="fwc-month-categories" hidden>
  <p>Use one category per month from your reconciled payroll or assessment records. Include all payers once. Choose confirmed zero only if your records establish that no points apply for the month.</p>
  <div class="fwc-grid">${pointMonths.map(month=>`<label>${month}<select data-fwc-category-month>${options([['','Still to check'],...WORKER_MONTH_CATEGORIES])}</select></label>`).join('')}</div>
 </div>
</div>`;
const monthlyPointTally=`<details class="fwc-evidence-panel" id="fwc-monthly-tally">
 <summary>Add up the confirmed points month by month</summary>
 <p>Enter one reconciled total for each month across all payers. If two payers used the same credit in a month, check the coordinated total before entering it. Use zero for a month confirmed to have zero points.</p>
 <div class="fwc-grid">${pointMonths.map(month=>`<label>${month}<input type="text" inputmode="decimal" data-fwc-month></label>`).join('')}</div>
 <label class="fwc-confirm"><input id="fwc-blank-months-zero" type="checkbox"><span>I checked that the remaining blank months have zero points.</span></label>
 <p id="fwc-tally-result" role="status"></p>
 <button id="fwc-use-tally" type="button" class="secondary" disabled>Use this point-month total</button>
</details>`;

function refreshPointTally(){
 const fields=[...$('fwc-monthly-tally').querySelectorAll('[data-fwc-month]')];
 const output=$('fwc-tally-result');
 const use=$('fwc-use-tally');
 use.disabled=true;
 try{
  const result=tallyWorkerPointMonths(fields.map(field=>field.value.trim()),$('fwc-blank-months-zero').checked);
  if(result.status==='reference'){
   output.textContent=`Documented total · ${result.pointMonths} point-months`;
   use.disabled=false;
   return result.pointMonths;
  }
  output.textContent=result.status==='empty'?'Enter the amounts shown on your records.':`Review the ${result.blankCount} blank months before using this total.`;
 }catch(error){
  output.textContent=error.message;
 }
 return null;
}

function resetPointTally(){
 for(const field of $('fwc-monthly-tally').querySelectorAll('[data-fwc-month]'))field.value='';
 $('fwc-blank-months-zero').checked=false;
 $('fwc-monthly-tally').open=false;
 delete $('fwc-point-months').dataset.fromTally;
 refreshPointTally();
}

function bindPointTally(){
 const target=$('fwc-point-months');
 $('fwc-monthly-tally').addEventListener('input',event=>{
  if(event.target.id!=='fwc-blank-months-zero')$('fwc-blank-months-zero').checked=false;
  if(target.dataset.fromTally){
   target.value='';
   delete target.dataset.fromTally;
  }
  refreshPointTally();
 });
 target.addEventListener('input',()=>{delete target.dataset.fromTally;});
 $('fwc-use-tally').addEventListener('click',()=>{
  const total=refreshPointTally();
  if(total===null)return;
  target.value=String(total);
  target.dispatchEvent(new Event('input',{bubbles:true}));
  target.dataset.fromTally='true';
  $('fwc-tally-result').textContent+= ' · Copied to the worksheet.';
 });
}

const householdPayrollPanel=`<details class="fwc-evidence-panel" id="fwc-household">
 <summary>Check payroll for a foreign worker paid by a private household</summary>
 <p>These payroll rules apply to salary an individual pays directly in their private household. If a nursing agency also pays you, check the agency’s payslip separately.</p>
 <form id="fwc-household-form">
  <div class="fwc-grid">
   <label>Who made this payment?<select name="payer" required><option value="">Choose payer</option><option value="household">Individual in their own household</option><option value="other">Agency, company or other employer</option></select></label>
   <label>Verified Israeli tax residence<select name="residence"><option value="">Still to verify</option><option value="resident">Israeli resident</option><option value="nonresident">Nonresident</option></select></label>
   <label>Resident payroll basis<select name="frequency"><option value="">Still to verify</option><option value="monthly">Monthly salary</option><option value="daily">Daily wages</option></select></label>
   <label>Date the household paid the wages <small>Optional</small><input name="payment" type="date"></label>
  </div>
  <fieldset id="fwc-household-amounts" hidden disabled><legend>Optional · show the 2026 Schedule C amount</legend>
   <p>Check payroll’s applicable credits separately. Schedule C prints the §36א half-point rule. A different credit under §48א, any tax coordination and special assessing-officer instructions must be checked against the actual payslip.</p>
   <div class="fwc-grid">
    <label>Monthly taxable household pay · ₪<input name="wage" type="number" min="0" max="1000000000" step=".01" inputmode="decimal"></label>
    <label>Verified points for this month’s withholding<input name="points" type="number" min="0" max="100" step=".01" inputmode="decimal"></label>
   </div>
   <label class="fwc-confirm"><input name="verifiedSchedule" type="checkbox"><span>I confirmed Schedule C, the points to use and that no separate payroll direction changes this reference.</span></label>
  </fieldset>
  <button type="submit" class="secondary">Show the payroll reference</button>
 </form>
 <div id="fwc-household-result" aria-live="polite"></div>
 <p>The reporting date is the ordinary reference under regulation 11(d). Check any applicable extension, current filing instructions and National Insurance reporting separately.</p>
 <div class="inline-actions"><a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=1" target="_blank" rel="noopener">Payroll definition · regulation 1 ↗</a><a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=2" target="_blank" rel="noopener">Payroll tables · regulation 3(d) ↗</a><a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=4" target="_blank" rel="noopener">Form 102ז · regulation 11(d) ↗</a><a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=5" target="_blank" rel="noopener">Schedule C ↗</a><a href="./legal/evidence/deposit-payroll2026.pdf#page=12" target="_blank" rel="noopener">Tax Authority · 2026 point value ↗</a></div>
</details>`;

function bindHouseholdPayroll() {
 const form=$('fwc-household-form'), fields=form.elements, output=$('fwc-household-result');
 const amounts=$('fwc-household-amounts');
 const sync=()=>{
  fields.residence.disabled=fields.payer.value!=='household';
  fields.frequency.disabled=fields.residence.disabled||fields.residence.value!=='resident';
  fields.payment.disabled=fields.residence.disabled;
  const yearMatches=fields.payment.value===''||fields.payment.value.startsWith('2026-');
  amounts.disabled=amounts.hidden=fields.residence.disabled||fields.residence.value!=='nonresident'||!yearMatches;
 };
 sync();
 form.addEventListener('input',event=>{
  event.stopPropagation();
  if(event.target!==fields.verifiedSchedule)fields.verifiedSchedule.checked=false;
  output.replaceChildren();
  sync();
 });
 form.addEventListener('change',event=>event.stopPropagation());
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const r=householdPayrollReference({payer:fields.payer.value,residence:fields.residence.value,
   payFrequency:fields.frequency.value,payment:fields.payment.value});
  if(r.status!=='reference'){
   output.textContent=({
    'other-payer':'This household route applies only to wages paid directly by an individual in their own household. Check the other payer’s payroll basis separately.',
    'check-payer':'Identify who made this payment.',
    'check-residence':'Establish the worker’s Israeli tax residence for the payment.',
    'check-pay-frequency':'Confirm whether payroll uses monthly salary or daily wages.',
    'check-payment-date':'Enter a complete date for the wage payment.',
   })[r.status];
   return;
  }
  let amountHtml='';
  if(!amounts.disabled&&(fields.wage.value!==''||fields.points.value!==''||fields.verifiedSchedule.checked)){
   try{
    const s=householdNonresidentWithholding({wage:fields.wage.valueAsNumber,points:fields.points.valueAsNumber,
     confirmed:fields.verifiedSchedule.checked});
    amountHtml=`<dl class="bonus-pay-steps"><div><dt>Annualized household pay</dt><dd>${money(s.annualized)}</dd></div><div><dt>Annual tax after verified points</dt><dd>${money(s.annualTax)}</dd></div><div><dt>Monthly withholding after whole-shekel rounding</dt><dd>${money(s.withholding)}</dd></div></dl>`;
   }catch{
    amountHtml='<p>Enter the monthly taxable pay and verified points, then confirm the Schedule C assumptions to calculate an amount.</p>';
   }
  }
  output.innerHTML=`<p><strong>Payroll table · Schedule ${r.schedule}</strong></p>${amountHtml}${r.report?`<p>Form 102ז reporting period · ${r.report.from} through ${r.report.through}. Ordinary filing and remittance reference · <strong>${r.report.due}</strong>.</p>`:''}
   ${r.schedule==='B'?'<p><a href="#salary/coordination">Open the daily wage calculator →</a></p>':''}`;
 });
}

function clear(){result=null;$('fwc-result').hidden=true;$('fwc-status').textContent='';$('fwc-placeholder').hidden=false;}
function syncCategoryMonths(){
 const year=Number($('fwc-year').value),documentedOnly=WORKER_CREDIT_YEARS[year].documentedOnly;
 const supported=year>=2019&&!documentedOnly&&$('fwc-mode').value==='records';
 const checkbox=$('fwc-use-categories');
 $('fwc-category-ledger').hidden=!supported;
 if(!supported)checkbox.checked=false;
 $('fwc-month-categories').hidden=!checkbox.checked;
 $('fwc-category-fields').hidden=Boolean(documentedOnly)||checkbox.checked;
 $('fwc-months').disabled=Boolean(documentedOnly)||checkbox.checked;
 $('fwc-month-fact-label').textContent=checkbox.checked
  ?'Each month and its points category checked across all payers, with no duplicated month'
  :WORKER_FACTS.months;
}
function resetCategoryMonths(){
 $('fwc-use-categories').checked=false;
 for(const field of $('fwc-month-categories').querySelectorAll('select'))field.value='';
 syncCategoryMonths();
}
function syncRuleSources(root){
 const year=Number($('fwc-year').value);
 const {documentedOnly}=WORKER_CREDIT_YEARS[year];
 $('fwc-documented').hidden=!documentedOnly;
 $('fwc-transition').hidden=year<2017||year>=2019;
 $('fwc-original-rules').hidden=year>=2017;
 $('fwc-other-example').textContent=year>=2017&&year<2019?'Other lawful worker · full year':'Other lawful worker · 6 months';
 $('fwc-point-months').disabled=!documentedOnly;
 $('fwc-checks').hidden=Boolean(documentedOnly);
 $('fwc-examples').hidden=Boolean(documentedOnly);
 $('fwc-mode').disabled=Boolean(documentedOnly);
 if(documentedOnly)$('fwc-mode').value='records';
 syncCategoryMonths();
 const limit=workerEmploymentIncomeLimit(year);
 syncExamples(root);
 $('fwc-point-value').textContent=money(WORKER_CREDIT_YEARS[year].annualPointValue);
 $('fwc-employment-income').max=String(limit);
 $('fwc-employment-limit').textContent=money(limit);
 $('fwc-rule-sources').innerHTML=workerCreditSources(year).map(x=>`<li><a href="${x.url}" target="_blank" rel="noopener">${x.title}</a></li>`).join('');
}
function syncExamples(root){
 for(const button of root.querySelectorAll('[data-fwc-example]'))button.disabled=$('fwc-mode').value==='records';
}
function syncCapacityMethod(){
 const method=$('fwc-capacity-method').value,split=method!=='direct',employment=method==='employment';
 $('fwc-employment-field').hidden=!employment;$('fwc-employment-income').disabled=!employment;
 $('fwc-direct-field').hidden=split;
 $('fwc-split-fields').hidden=!split;
 $('fwc-capacity').disabled=split;
 $('fwc-before-credits').disabled=!split||employment;$('fwc-before-field').hidden=employment;
 $('fwc-other-credits').disabled=!split;
}
function capacityInputs(){
 if($('fwc-capacity-method').value==='employment')return {taxableEmploymentIncome:$('fwc-employment-income').valueAsNumber,otherCreditsUsed:$('fwc-other-credits').valueAsNumber};
 return $('fwc-capacity-method').value==='breakdown'
  ?{taxBeforeCredits:$('fwc-before-credits').valueAsNumber,otherCreditsUsed:$('fwc-other-credits').valueAsNumber}
  :{taxCapacity:$('fwc-capacity').valueAsNumber};
}
function example(category='other',half='without-half',months=6){$('fwc-mode').value='scenario';$('fwc-category').value=category;$('fwc-half').value=half;$('fwc-months').value=months;$('fwc-capacity-method').value=category==='nursing'?'breakdown':'direct';$('fwc-employment-income').value='';$('fwc-capacity').value='2000';$('fwc-before-credits').value=category==='nursing'?'2300':'';$('fwc-other-credits').value=category==='nursing'?'300':'';syncCapacityMethod();for(const k of Object.keys(WORKER_FACTS))$('fwc-fact-'+k).value='yes';$('fwc-evidence').value='Constructed illustration: category, permits, qualifying months, half-point position and tax capacity are assumed. These are not personal records.';$('fwc-confirm').checked=false;clear();}
function resetWorksheet(root){
 $('fwc-year').value='2025';
 $('fwc-point-months').value='';
 resetPointTally();
 example();
 resetCategoryMonths();
 syncRuleSources(root);
}
function clearRecordInputs(){
 for(const id of ['category','half'])$('fwc-'+id).value='unknown';
 for(const k of Object.keys(WORKER_FACTS))$('fwc-fact-'+k).value='unknown';
 for(const id of ['months','capacity','before-credits','other-credits','employment-income','point-months','evidence'])$('fwc-'+id).value='';
 resetPointTally();
 resetCategoryMonths();
 $('fwc-capacity-method').value='direct';
 syncCapacityMethod();
 $('fwc-checks').open=true;
}
function creditValueSteps(r){
 if(Object.hasOwn(r.inputs,'pointMonths')){
  return `<li><span>Confirmed point-months</span><b>${r.inputs.pointMonths}</b></li><li><span>Face value · point-months × ${money(r.annualPointValue/12)}</span><b>${money(r.nominalCredit)}</b></li>`;
 }
 return `<li><span>Selected full-year points</span><b>${r.fullYearPoints}</b></li><li><span>Stay-month fraction</span><b>${r.inputs.months} ÷ 12</b></li><li><span>Face value · points × months ÷ 12 × ${money(r.annualPointValue)}</span><b>${money(r.nominalCredit)}</b></li>`;
}
function unresolvedMessage(r){
 if(r.branch==='pre-2019-part-year-review')return '<p>The available sources differ on the proration of the new non-nursing credit before 2019. Check your dated assessment or credit record for this part-year case.</p>';
 if(r.inputs.categoryMonths)return '<p>Review all 12 months, the evidence note and each condition above. Use an explicit zero for a verified month with no points.</p>';
 return Object.hasOwn(r.inputs,'pointMonths')
  ?'<p>Enter the confirmed point-month total and a reference to its supporting record.</p>'
  :'<p>No credit amount is produced. Review the category, half-point position, evidence note and each condition above. An unresolved or unsatisfied input does not establish a denial under another legal regime.</p>';
}
export function bindForeignWorkerCredit(){
 const root=document.createElement('details');root.id='foreignWorkerCreditWorkspace';root.className='explainer dp-workspace';
 root.innerHTML=`<summary><strong id="foreignWorkerCreditTitle" tabindex="-1">Foreign-worker credits · זיכוי לעובדים זרים</strong><span>＋</span></summary><div class="method fwc-body"><span class="eyebrow">SECTION 48א · FOREIGN-WORKER TAX CREDITS</span><h3>A credit lowers the tax.<br>Months change its value.</h3><p>For the selected year, one credit point is worth <strong id="fwc-point-value"></strong> for a full year. It reduces income tax already calculated on the relevant income. Its value depends on the regulatory worker category and qualifying stay months. The amount you can use also depends on the tax available to absorb it.</p><div class="fwc-examples" id="fwc-examples"><button type="button" class="secondary" id="fwc-other-example" data-fwc-example="other">Other lawful worker · 6 months</button><button type="button" class="secondary" data-fwc-example="nursing">Nursing + half point · full year</button></div><form id="fwc-form"><div class="fwc-grid"><label>Working with<select id="fwc-mode">${options([['scenario','Constructed illustration'],['records','My reconciled records']])}</select></label><label>Tax year<select id="fwc-year">${options(Object.keys(WORKER_CREDIT_YEARS).reverse().map(year=>[year,year]))}</select></label></div><div class="fwc-grid" id="fwc-category-fields"><label>Independently established regulatory category<select id="fwc-category">${options([['unknown','Not established / outside this selected scope'],['other','Other lawful foreign worker'],['nursing','Lawful nursing worker · actual regulatory conditions']])}</select></label><label>Independently established 36A position<select id="fwc-half">${options([['unknown','Not established'],['without-half','Without the female half point'],['with-half','With the female half point']])}</select></label><label>Reconciled qualifying stay months<input id="fwc-months" type="number" min="0" max="12" step="1" required></label></div>${categoryLedger}<p id="fwc-transition" hidden>For this year, the other lawful-worker example covers a full year. The 2017 guide describes proration broadly, while the enacted regulation added the new paragraph to the proration rule from 2019. A shorter stay outside nursing needs individual review.</p><p id="fwc-original-rules" hidden>In 2015 and 2016, the non-nursing credit consists of the half point under §36א where it applies. The original rule prorates that half point and the nursing credit by qualifying months.</p><div id="fwc-documented" hidden><label>Confirmed 2026 point-months<input id="fwc-point-months" type="number" min="0" step="0.0001" disabled></label><p>Add the points confirmed for each eligible month. For example, one credit point in each of seven months totals seven point-months. If your record gives a single annual figure already adjusted for the qualifying months, multiply it by 12 to convert it to point-months. Use a reconciled record covering all payers.</p>${monthlyPointTally}</div><div class="fwc-grid"><label>How will you enter the remaining tax?<select id="fwc-capacity-method"><option value="direct">I have the remaining tax amount</option><option value="breakdown">Calculate it from tax and credits</option><option value="employment">Estimate it from annual taxable employment pay</option></select></label></div>
<div class="fwc-grid" id="fwc-direct-field"><label>Remaining tax on relevant section 2(1)/(2) income · ₪<input id="fwc-capacity" type="number" min="0" max="1000000000" step="0.01" required></label></div>
<div class="fwc-grid" id="fwc-split-fields" hidden><label id="fwc-before-field">Tax on relevant section 2(1)/(2) income before credits · ₪<input id="fwc-before-credits" type="number" min="0" max="1000000000" step="0.01" required disabled></label><label>Other credits actually used against that tax · ₪<input id="fwc-other-credits" type="number" min="0" max="1000000000" step="0.01" required disabled></label></div>
<div id="fwc-employment-field" hidden><label>Annual taxable employment pay after exemptions and deductions · ₪<input id="fwc-employment-income" type="number" min="0" step="0.01" required disabled></label><p>Enter the complete taxable employment pay for the selected year, across all employers. This illustration uses the ordinary earned-income bands with zero resident points, rounds tax to agorot, then subtracts the other credits you enter. The pay estimate covers up to <strong id="fwc-employment-limit"></strong>, the point above which additional tax starts for this year. Check other income and any special tax treatment separately.</p></div>
<p class="dp-note">Start with the annual tax on the relevant income and subtract the other credits actually used against it. Leave this foreign-worker credit out of both amounts. Keep income tax withheld by payers for the later comparison with your annual tax.</p>
<details class="fwc-evidence-panel"><summary>Preparing records from two or more payers</summary>
<p>In home care, the household and a nursing agency can each pay part of your wages. Identify who paid each amount. For employment income, gather a Form 106 from each employer where available, plus records of any other payments. Use payslips to check what the annual documents already include so each payment is counted once. Keep a separate total of the income tax withheld, and clarify any missing records before using the worksheet.</p>
<p>Use the official coordination service for the current year if it applies to you. For a prior tax year, use the year-end records and check the Tax Authority’s filing or refund guidance for your circumstances.</p>
<ul>${WORKER_PAYROLL_SOURCES.map(x=>`<li><a href="${x.url}" target="_blank" rel="noopener">${x.title}</a></li>`).join('')}</ul></details><details class="fwc-evidence-panel" id="fwc-checks"><summary>Establish the category, months and evidence</summary><p>The regulatory conditions are cumulative. Nationality, job title or tax residence alone do not establish them. Nursing requires the actual nursing permit and the extension condition under section 3א(ב) of the Entry into Israel Law. Expert and guest-lecturer exclusions refer to the named 1979 expense regulations.</p><div class="fwc-grid">${Object.entries(WORKER_FACTS).map(([k,t])=>`<label><span ${k==='months'?'id="fwc-month-fact-label"':''}>${t}</span><select id="fwc-fact-${k}">${options(statusOptions)}</select></label>`).join('')}</div><p>Partial-month counting, interrupted stays, changing categories and overlapping claims require their actual legal and payroll reconciliation. Use the established category for each whole month or one category with a verified month count; it does not infer those facts from travel dates.</p></details><label>Record reference or illustration assumptions<textarea id="fwc-evidence" rows="3" maxlength="1000" required></textarea></label><label class="fwc-confirm"><input id="fwc-confirm" type="checkbox" required><span>I have reviewed this tax year and the supplied facts or illustration assumptions. This arithmetic does not establish eligibility or a refund.</span></label><button type="submit" class="primary">Trace the credit</button><button type="reset" class="secondary">Reset worksheet</button><p id="fwc-status" role="status" aria-live="polite"></p></form><div id="fwc-placeholder" class="fwc-placeholder"><span>01 · Establish the points</span><span>02 · Find their value</span><span>03 · Apply the tax ceiling</span></div><section id="fwc-result" hidden aria-label="Conditional foreign-worker credit result"></section><details class="fwc-sources"><summary>Read the rule and understand the limits</summary><p>For 2015–2025, the full-year nursing base is 2.25 points. The non-nursing base is zero before 2017, 0.5 point in 2017 and 1 point from 2018. Add a separately established 0.5 point where applicable. Multiply by qualifying months ÷ 12. The final 2018 proration amendment takes effect from 2019; the earlier draft’s proposed 2018 date is not used.</p><p>The selected year’s Tax Authority tables give the point value and income-tax bands. The retained regulations give the worker categories and the rules for counting months. Gazette copies below are disclosed third-party reproductions. Matching official-hosted copies, later amendments and the complete current-law chain remain under review. The 2026 payroll booklet gives ₪242 per point-month. The Knesset committee called for a review of the credit policy in July 2026. Use independently confirmed 2026 credit records while the applicable regulation chain remains under review.</p><ul id="fwc-rule-sources"></ul><p><a href="#ordinance/${encodeURIComponent('סעיף_48א')}">Open section 48א and its source findings →</a></p></details>${householdPayrollPanel}</div>`;
 $('rightsWorkspace').insertAdjacentElement('afterend',root);resetWorksheet(root);bindHouseholdPayroll();bindPointTally();
 root.addEventListener('input',ev=>{clear();if(ev.target.id!=='fwc-confirm')$('fwc-confirm').checked=false;});
 root.addEventListener('change',ev=>{clear();if(ev.target.id!=='fwc-confirm')$('fwc-confirm').checked=false;if(ev.target.id==='fwc-year'){syncRuleSources(root);if($('fwc-mode').value==='records')clearRecordInputs();}if(ev.target.id==='fwc-capacity-method')syncCapacityMethod();if(['fwc-mode','fwc-use-categories'].includes(ev.target.id))syncCategoryMonths();if(ev.target.id==='fwc-mode'&&ev.target.value==='records')clearRecordInputs();syncExamples(root);});
 root.addEventListener('click',ev=>{const kind=ev.target.dataset.fwcExample;if(kind&&!ev.target.disabled)example(kind,kind==='nursing'?'with-half':'without-half',kind==='nursing'||!$('fwc-transition').hidden?12:6);if(ev.target.id==='fwc-export'&&result){const u=URL.createObjectURL(downloadBlob([workerCreditCSV(result)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='MAS-foreign-worker-credit-'+result.year+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});
 $('fwc-form').addEventListener('reset',()=>setTimeout(()=>resetWorksheet(root),0));
 $('fwc-form').addEventListener('submit',ev=>{ev.preventDefault();try{const r=foreignWorkerCredit({year:Number($('fwc-year').value),mode:$('fwc-mode').value,scopeVerified:$('fwc-confirm').checked,category:$('fwc-category').value,half:$('fwc-half').value,months:Number($('fwc-months').value),pointMonths:$('fwc-point-months').value===''?null:$('fwc-point-months').valueAsNumber,...($('fwc-use-categories').checked?{categoryMonths:[...$('fwc-month-categories').querySelectorAll('select')].map(field=>field.value)}:{}),...capacityInputs(),facts:Object.fromEntries(Object.keys(WORKER_FACTS).map(k=>[k,$('fwc-fact-'+k).value])),evidence:$('fwc-evidence').value});result=r;const known=r.usableCredit!==null,ratio=known&&r.nominalCredit>0?r.usableCredit/r.nominalCredit*100:0;$('fwc-result').innerHTML=`<span class="eyebrow">${r.year} · ${r.mode==='scenario'?'ILLUSTRATION ASSUMPTIONS':'SUPPLIED RECONCILED RECORDS'}</span><h4>${known?'Follow each step.':'Establish the outstanding conditions.'}</h4>${known?`<div class="fwc-total">${money(r.usableCredit)}</div><p>Conditional usable credit within the supplied tax pool</p><ol class="fwc-sequence">${creditValueSteps(r)}${r.inputs.taxBeforeCredits===undefined?'':`${r.inputs.taxableEmploymentIncome===undefined?'':`<li><span>Annual taxable employment pay</span><b>${money(r.inputs.taxableEmploymentIncome)}</b></li>`}<li><span>Tax before credits</span><b>${money(r.inputs.taxBeforeCredits)}</b></li><li><span>Other credits used</span><b>${money(r.inputs.otherCreditsUsed)}</b></li>`}<li><span>Remaining tax available for this credit</span><b>${money(r.inputs.taxCapacity)}</b></li><li><span>Usable component · lower of those amounts</span><b>${money(r.usableCredit)}</b></li><li><span>Tax pool after this component</span><b>${money(r.remainingPool)}</b></li></ol><div class="fwc-bar" role="img" aria-label="${Math.round(ratio)} percent of the face-value credit fits within the supplied tax pool"><span style="width:${ratio}%"></span></div><p>${money(r.unusedCredit)} of face value does not fit within this pool. This unused arithmetic value is not a refund or a carry-forward award.</p>`:unresolvedMessage(r)}<p class="dp-note">No personal eligibility, actual credit award, final annual tax or refund is determined. Refunds depend on the complete tax calculation and tax already paid.</p><button id="fwc-export" type="button" class="secondary">Download this credit trace · CSV</button>`;$('fwc-placeholder').hidden=true;$('fwc-result').hidden=false;$('fwc-status').textContent=known?'Conditional credit trace updated.':'Conditions remain unresolved.';}catch(error){clear();$('fwc-status').textContent=error.message;}});
}
