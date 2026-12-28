import {RULES} from './tax.mjs';
import {
 MINOR_FILE_APPLICANTS,MINOR_FILE_CHANGES,MINOR_FILING_YEARS,YOUTH_SALARY_SOURCES,minorFilingThreshold,
 prepareMinorFileChange,prepareMinorTaxFile,youthAnnualSalary,youthMonthlyInsurance,
} from './youth-salary.mjs';

const $=id=>document.getElementById(id);
const ils=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
const money=value=>ils.format(value);
const monthName=new Intl.DateTimeFormat('en',{month:'long',timeZone:'UTC'});
const monthOptions=Array.from({length:12},(_,index)=>
 `<option value="${index+1}">${monthName.format(new Date(Date.UTC(2000,index,1)))}</option>`,
).join('');
const checkItems=items=>`<ul class="checklist">${items.map(text=>`<li><label class="check"><input type="checkbox"><span>${text}</span></label></li>`).join('')}</ul>`;

export function bindYouthSalary(){
 const host=$('salaryBracketUpdate');
 if(!host||$('youthSalaryWorkspace'))return;
 const element=document.createElement('details');
 element.id='youthSalaryWorkspace';
 element.className='explainer';
 const sources=YOUTH_SALARY_SOURCES;
 element.innerHTML=`<summary><div><span class="eyebrow">SECTION 40ב · FIRST JOB</span><strong>Income tax for working teens</strong></div><span>＋</span></summary>
  <div class="method"><h3 id="youthSalaryTitle" tabindex="-1">What does the extra credit point save?</h3>
  <p>The ${RULES.year} rule gives an extra point to workers in the qualifying age category. Use your total taxable salary for the whole year, including all summer jobs.</p>
  <form id="youthSalaryForm" class="finance-two">
   <label>Birth year<input id="youthBirthYear" type="number" min="1900" max="${RULES.year}" step="1" placeholder="${RULES.year-16}"></label>
   <label>Basic resident points for this example<select id="youthBaseProfile"><option value="">Select your applicable points</option><option value="resident">2.25 points</option><option value="resident-plus-half">2.75 points including the §36א half point</option></select></label>
   <label>Total taxable salary for ${RULES.year} · ₪<input id="youthAnnualPay" type="number" min="0" max="1000000000" step="0.01"></label>
   <label>Income tax withheld in ${RULES.year} · ₪ (optional)<input id="youthWithheld" type="number" min="0" max="1000000000" step="0.01"></label>
   <label class="check"><input id="youthScope" type="checkbox"><span>This estimate covers my own separately calculated salary as a full-year resident, using the basic points shown here. I included all jobs and checked whether any other income or relief needs to be added.</span></label>
  </form>
  <p id="youthSalaryStatus" role="status"></p>
  <div id="youthSalaryProfile" hidden></div>
  <div id="youthSalaryComparison" hidden></div>
  <p>Use Form 101 to claim the point through payroll. With several employers, coordinate withholding. Use the annual ledger for other income or relief.</p>
  <div class="inline-actions"><a href="${sources.guide}" target="_blank" rel="noopener">Tax Authority guide for working teens ↗</a><a href="${sources.form}" target="_blank" rel="noopener">Form 101 ↗</a><a href="#salary/coordination">Tax coordination →</a><a href="#year-end/reconcile">Annual reconciliation →</a></div>
  <hr>
  <h4>Check the insurance lines on one payslip</h4>
  <p>Income tax looks at the age you reach during the year. This 2026 insurance check looks at the payroll month. In the ordinary under-18 category, the employer pays National Insurance and the employee insurance deductions are zero.</p>
  <form id="youthInsuranceForm" class="finance-two">
   <label>Birth year<input id="youthInsuranceBirthYear" type="number" min="1900" max="2026" step="1" required></label>
   <label>Birth month<select id="youthInsuranceBirthMonth" required><option value="">Choose a month</option>${monthOptions}</select></label>
   <label>Payroll month in 2026<select id="youthInsurancePayMonth" required><option value="">Choose a month</option>${monthOptions}</select></label>
   <label>Pay subject to National Insurance · ₪<input id="youthInsuredPay" type="number" min="0" max="1000000000" step="0.01" required></label>
   <label>Employee insurance deductions on payslip · ₪ (optional)<input id="youthRecordedInsurance" type="number" min="0" max="1000000000" step="0.01"></label>
   <label class="check"><input id="youthInsuranceScope" type="checkbox"><span>I checked this is regular resident employee pay from one employer. The pay amount is the insurance base for this month, with any pay adjustments already checked.</span></label>
  </form>
  <p id="youthInsuranceStatus" role="status"></p>
  <div id="youthInsuranceResult" hidden></div>
  <div class="inline-actions"><a href="${sources.youthInsurance}" target="_blank" rel="noopener">2026 National Insurance circular ↗</a><a href="${sources.insurance}" target="_blank" rel="noopener">Adult payroll insurance rates ↗</a></div>
  <hr>
  <h4 id="youthFilingTitle" tabindex="-1">Do I need to file an annual return as a minor?</h4>
  <p>Section 131(a)(3) uses your age on 1 January and your taxable income for the entire year. Compare the dated order amounts for 1987–2023 and the Tax Authority’s references for 2024 and 2025.</p>
  <form id="youthFilingForm" class="finance-two">
   <label>Tax year<select id="youthFilingYear">${MINOR_FILING_YEARS.map(year=>`<option>${year}</option>`).join('')}</select></label>
   <label>Age at the start of that year<select id="youthFilingAge"><option value="">Choose</option><option value="minor">Under 18 on 1 January</option><option value="adult">Already 18 or older on 1 January</option></select></label>
   <label>Annual taxable income · ₪<input id="youthFilingIncome" type="number" min="0" max="1000000000" step="0.01"></label>
   <label class="check"><input id="youthFilingScope" type="checkbox"><span>I checked Israeli residence and total taxable income legally attributed to this person for the selected year.</span></label>
  </form>
  <p id="youthFilingStatus" role="status"></p>
  <div class="eq-result" id="youthFilingResult" aria-live="polite" hidden></div>
  <details class="rpt-sources">
   <summary>How the law and Tax Authority guidance describe the threshold</summary>
   <p>The Ordinance covers Israeli residents under 18 at the start of the year. It includes income at the threshold. The 2024 and 2025 annual guides also include equality, and describe ages 16 to 18. The 2026 file-opening instruction uses under 18 and describes income above the threshold.</p>
   <p>The order lists amounts through 2023. The 2024 and 2025 annual guides both show ₪91,450. The 2024 payroll booklet makes its figure conditional on signature and publication. Verify the signed order for the applicable year and ask the assessing office about an exact-threshold case. The 2026 amount still needs verification.</p>
   <div class="inline-actions"><a href="./legal/income-tax-ordinance-btl.pdf#page=125" target="_blank" rel="noopener">Ordinance · §131(a)(3) ↗</a><a href="${sources.minorFilingOrder}" target="_blank" rel="noopener">Threshold order ↗</a><a href="${sources.minorFilingGuide2024}" target="_blank" rel="noopener">2024 annual guide ↗</a><a href="${sources.minorFilingGuide2025}" target="_blank" rel="noopener">2025 annual guide ↗</a><a href="${sources.minorFilingInstruction}" target="_blank" rel="noopener">Instruction 4/2026 ↗</a></div>
  </details>
  <details class="rpt-sources">
   <summary>Prepare a minor’s file with a parent or guardian</summary>
   <p>Choose the applicant’s documented situation to see what to prepare. The Tax Authority handles new minor files at the assessing office using paper Form 5329.</p>
   <div class="finance-two">
    <label>Who is preparing the request?<select id="minorFileApplicant"><option value="">Choose a situation</option>${Object.entries(MINOR_FILE_APPLICANTS).map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select></label>
    <label id="minorFileAgeField" hidden>Minor’s age when applying<select id="minorFileAge" disabled><option value="">Choose</option><option value="under-16">Before the 16th birthday</option><option value="exactly-16">On the 16th birthday</option><option value="over-16">After the 16th birthday</option></select></label>
   </div>
   <div class="eq-result" id="minorFileChecklist" aria-live="polite" hidden></div>
   <p class="field-help">Keep identity and court documents for the official process. This checklist uses only the selected categories.</p>
   <div class="inline-actions"><a href="#ordinance/סעיף_131">Read §131 →</a><a href="${sources.minorFilingInstruction}" target="_blank" rel="noopener">Tax Authority instruction 4/2026 ↗</a><a href="${sources.form5329}" target="_blank" rel="noopener">Form 5329 ↗</a><a href="#year-end/family/child-income">Check who reports investment or assigned income →</a><a href="#year-end/procedure/refund">Check the separate refund route →</a></div>
  </details>
  <details class="rpt-sources">
   <summary>Open a withholding file or report that activity stopped</summary>
   <p>A withholding file is used for taxes taken out of certain payments to workers or suppliers. It has its own records and status.</p>
   <label>What changed?<select id="minorFileChange"><option value="">Choose a change</option>${Object.entries(MINOR_FILE_CHANGES).map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select></label>
   <div class="eq-result" id="minorFileChangeChecklist" aria-live="polite" hidden></div>
  </details>
  </div>`;
 host.before(element);
 const form=$('youthSalaryForm');
 function refresh(){
  const result=youthAnnualSalary({birthYear:$('youthBirthYear').valueAsNumber,baseProfile:$('youthBaseProfile').value,
   annualPay:$('youthAnnualPay').valueAsNumber,withheld:$('youthWithheld').value===''?null:$('youthWithheld').valueAsNumber,
   scopeConfirmed:$('youthScope').checked});
  const profile=$('youthSalaryProfile'),comparison=$('youthSalaryComparison');
  profile.hidden=result.totalPoints===undefined;
  comparison.hidden=result.status!=='reference';
  const message={
   'birth-year-needed':'Enter a valid birth year to check the annual age rule.',
   'age-outside':`You turn ${result.ageReached} in ${RULES.year}. The youth point applies in the year you turn 16 or 17.`,
   'profile-needed':'Choose the applicable basic resident points to see the youth credit.',
   'scope-needed':'Confirm the scope and enter annual pay to compare the tax amounts.',
   'pay-needed':'Enter taxable pay for the whole year. If you give a withholding amount, check it against the same pay records.',
   reference:'Annual income-tax comparison ready.',
  };
  $('youthSalaryStatus').textContent=message[result.status];
  profile.innerHTML=profile.hidden?'':`<dl><div><dt>Full-year credit points</dt><dd>${result.basePoints} basic + 1 youth = <strong>${result.totalPoints}</strong></dd></div><div><dt>Extra point’s annual value before the tax cap</dt><dd><strong>${money(result.additionalPointValue)}</strong></dd></div><div><dt>Taxable annual salary before income tax starts</dt><dd>About <strong>${money(result.annualZeroTaxThreshold)}</strong>, or ${money(result.monthlyZeroTaxThreshold)} a month with even pay.</dd></div></dl>`;
  if(comparison.hidden){comparison.replaceChildren();return;}
  const scale=Math.max(1,result.taxWithoutYouth);
  const withholding=result.withheldDifference===null?'':`<p>Withholding entered ${money(result.withheld)}. ${result.withheldDifference===0?'This equals the selected annual estimate.':`${money(Math.abs(result.withheldDifference))} ${result.withheldDifference>0?'above':'below'} the selected annual estimate.`} Use actual tax records to check the final balance.</p>`;
  comparison.innerHTML=`<div class="finance-two">
    <div><p><strong>Without the youth point · ${money(result.taxWithoutYouth)}</strong></p><meter aria-label="Tax without youth credit" min="0" max="${scale}" value="${result.taxWithoutYouth}"></meter></div>
    <div><p><strong>With the youth point · ${money(result.taxWithYouth)}</strong></p><meter aria-label="Tax with youth credit" min="0" max="${scale}" value="${result.taxWithYouth}"></meter></div>
   </div><p>The extra point reduces this estimate by <strong>${money(result.youthCreditUsed)}</strong>. It can reduce tax to zero.</p>${withholding}`;
 }
 form.addEventListener('input',event=>{
  if(event.target.id==='youthBirthYear'||event.target.id==='youthBaseProfile')$('youthScope').checked=false;
  refresh();
 });
 form.addEventListener('submit',event=>event.preventDefault());
 refresh();

 const insuranceForm=$('youthInsuranceForm');
 const insuranceScope=$('youthInsuranceScope');
 const recorded=$('youthRecordedInsurance');
 const status=$('youthInsuranceStatus');
 const insuranceResult=$('youthInsuranceResult');
 function refreshInsurance(){
  const result=youthMonthlyInsurance({
   birthYear:$('youthInsuranceBirthYear').valueAsNumber,
   birthMonth:Number($('youthInsuranceBirthMonth').value),
   payMonth:Number($('youthInsurancePayMonth').value),
   insuredPay:$('youthInsuredPay').valueAsNumber,
   recordedEmployeeInsurance:recorded.value===''?null:recorded.valueAsNumber,
   scopeConfirmed:insuranceScope.checked,
  });
  const messages={
   'year-unverified':'Check the rates for the payroll year.',
   'dates-needed':'Enter the birth year, birth month and a payroll month after birth.',
   'birthday-month':'Ask payroll which insurance category applies in the month you turn 18.',
   'adult-payroll':'This month falls after your 18th birthday month. Check the applicable adult employee category.',
   'scope-needed':'Confirm the payroll details to see the insurance amounts.',
   'pay-needed':'Enter your insured pay and any recorded deduction in shekels and agorot.',
  };
  status.textContent=messages[result.status]??'';
  insuranceResult.hidden=result.status!=='reference';
  if(insuranceResult.hidden){insuranceResult.replaceChildren();return;}
  const recordedCheck=result.recordedEmployeeInsurance===null?''
   :result.recordedEmployeeInsurance===0?'<p>The recorded employee deduction matches this estimate.</p>'
   :`<p>Your payslip shows ${money(result.recordedEmployeeInsurance)} in employee insurance deductions. Ask payroll to check the amount and category for this month.</p>`;
  insuranceResult.innerHTML=`<dl class="finance-two">
   <div><dt>National Insurance deducted from your pay</dt><dd><strong>${money(result.employeeNational)}</strong></dd></div>
   <div><dt>Health insurance deducted from your pay</dt><dd><strong>${money(result.employeeHealth)}</strong></dd></div>
   <div><dt>National Insurance paid by your employer</dt><dd><strong>${money(result.employerNational)}</strong></dd></div>
  </dl><p>The employer pays ${result.reducedRate}% on ${money(result.reducedPay)}${result.fullPay>0?` and ${result.fullRate}% on the next ${money(result.fullPay)}`:''}.${result.aboveCap>0?` Another ${money(result.aboveCap)} is above the monthly ceiling.`:''}</p>${recordedCheck}`;
 }
 insuranceForm.addEventListener('input',event=>{
  if(event.target.id!=='youthInsuranceScope'&&event.target!==recorded)insuranceScope.checked=false;
  refreshInsurance();
 });
 insuranceForm.addEventListener('submit',event=>event.preventDefault());
 refreshInsurance();

 const filingForm=$('youthFilingForm');
 const filingScope=$('youthFilingScope');
 const filingOutput=$('youthFilingResult');
 const filingStatus=$('youthFilingStatus');
 function refreshFiling(){
  const year=Number($('youthFilingYear').value);
  const age=$('youthFilingAge').value;
  const taxableIncome=$('youthFilingIncome').valueAsNumber;
  const result=minorFilingThreshold({
   year,
   under18AtStart:age===''?null:age==='minor',
   taxableIncome,
   residentAndIncomeConfirmed:filingScope.checked,
  });
  const messages={
   'year-unverified':'A year-specific threshold still needs verification. Check with the assessing office.',
   'adult-at-start':'Use the ordinary filing rules. The minor’s income threshold applies to someone under 18 on 1 January.',
   'age-needed':'Choose the age category on 1 January.',
   'scope-needed':'Confirm residence and taxable income to check the threshold.',
   'income-needed':'Enter the year’s taxable income in shekels and agorot.',
  };
  filingStatus.textContent=messages[result.status]??'';
  filingOutput.hidden=result.status!=='comparison';
  if(filingOutput.hidden){filingOutput.replaceChildren();return;}
  const equalNote=result.comparison==='equal'
   ? '<p>The Ordinance includes income exactly at the threshold. The 2026 file-opening instruction describes income above it. Ask the assessing office which procedure to use.</p>'
   : '';
  const filingNote=result.provisional
   ? year===2024
    ? 'The 2024 Tax Authority booklet lists this amount subject to signature and Gazette publication. Confirm the signed order before relying on the comparison.'
    : 'The 2025 Tax Authority annual guide publishes this amount. Confirm the signed order with the assessing office before relying on the comparison.'
   : result.comparison==='above'
    ? 'This income crosses the minor’s statutory filing threshold. Check the return and file-opening steps with the assessing office.'
    : result.comparison==='below'
     ? 'The income is below this filing threshold. Separately check any other filing requirement or refund route.'
     : '';
  const comparison=result.comparison==='equal'?'exactly at':`${money(Math.abs(taxableIncome-result.threshold))} ${result.comparison}`;
  filingOutput.innerHTML=`<p><strong>${money(taxableIncome)}</strong> taxable income is ${comparison} the ${money(result.threshold)} ${result.provisional?'published reference':'filing threshold'}.</p>${filingNote?`<p>${filingNote}</p>`:''}${equalNote}
   <p><a href="${result.source}" target="_blank" rel="noopener">Read the source for this year ↗</a></p>`;
 }
 filingForm.addEventListener('input',event=>{
  if(event.target!==filingScope)filingScope.checked=false;
  refreshFiling();
 });
 filingForm.addEventListener('submit',event=>event.preventDefault());
 refreshFiling();

 const applicant=$('minorFileApplicant');
 const ageAtApplication=$('minorFileAge');
 const checklist=$('minorFileChecklist');
 function refreshMinorFile(){
  const showAge=applicant.value==='parents-together';
  $('minorFileAgeField').hidden=!showAge;
  ageAtApplication.disabled=!showAge;
  if(!showAge)ageAtApplication.value='';
  const result=prepareMinorTaxFile({applicant:applicant.value,ageAtApplication:ageAtApplication.value});
  checklist.hidden=result===null;
  if(!result){checklist.replaceChildren();return;}
  checklist.innerHTML=`${checkItems(result.items)}
   <p><a href="${sources.minorFilingInstruction}#page=${result.page}" target="_blank" rel="noopener">Read paragraph ${result.paragraph} in the Tax Authority instruction ↗</a></p>`;
 }
 applicant.addEventListener('change',refreshMinorFile);
 ageAtApplication.addEventListener('change',refreshMinorFile);
 refreshMinorFile();

 const fileChange=$('minorFileChange');
 const changeChecklist=$('minorFileChangeChecklist');
 fileChange.addEventListener('change',()=>{
  const result=prepareMinorFileChange(fileChange.value);
  changeChecklist.hidden=result===null;
  if(!result){changeChecklist.replaceChildren();return;}
  changeChecklist.innerHTML=`${checkItems(result.items)}<div class="inline-actions">${result.links.map(([label,url])=>
   `<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`,
  ).join('')}</div>`;
 });
}
