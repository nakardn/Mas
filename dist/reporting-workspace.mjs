import {downloadBlob} from './localized-download.mjs';
import {positionThresholds,netToGross,netPayNoticeReference,withholdingCreditReference,annualWithholdingReportReference,annualWithholdingCorrection,informationDemandCalendar} from './reporting-components.mjs';
import {REPORTING_ROUTES} from './reporting-routes.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),num=id=>$(id).value===''?NaN:Number($(id).value),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const FORM='https://www.gov.il/BlobFolder/service/itc1346/he/Service_Pages_Income_tax_Income-tax-1346-2025.pdf',POSITIONS='https://www.gov.il/BlobFolder/policy/tax-report-station-2025/he/ReportStation_2025_1.pdf';
let position=null,net=null;
const informationDemandMarkup=`<section class="reporting-tool" id="informationDemandCalendar" aria-labelledby="informationDemandTitle" hidden>
 <h4 id="informationDemandTitle" tabindex="-1">Check the dates on a request for information</h4>
 <p>Read the section number on the request. Sections 136, 138 and 142 use the period stated in the request. Sections 137 and 139 give you at least 30 calendar days from service. Section 140 uses 30 days from the demand unless it states a different date.</p>
 <div class="reporting-grid">
  <form id="informationDemandForm">
   <label>Provision governing the request<select name="section">
    <option value="137">§137 · Income received or paid for someone else</option>
    <option value="135א">§135א · Business records about other parties</option>
    <option value="136">§136 · Employer report about workers and pay</option>
    <option value="138">§138 · Occupier report on the owner and rent</option>
    <option value="139">§139 · Residents or tenants</option>
    <option value="140">§140 · Information held by a public-body employee</option>
    <option value="142">§142 · Additional or fuller report</option>
   </select></label>
   <label id="informationDemandNoticeDate" hidden>Date shown on the notice<input type="date" name="noticeDate" disabled required></label>
   <label><span id="informationDemandTriggerLabel">Verified date the notice was served</span><input type="date" name="triggerDate" required></label>
   <label id="informationDemandStatedDate">Deadline stated in the request · if specified<input type="date" name="statedDate"></label>
   <label><span id="informationDemandResponseLabel">Recorded date you responded · optional</span><input type="date" name="responseDate"></label>
   <label class="check"><input type="checkbox" name="confirmed" required><span>I checked the section and dates against the actual request and service record.</span></label>
   <button type="submit" class="button primary">Compare the dates</button>
  </form>
  <div class="reporting-result" role="status" id="informationDemandResult" hidden></div>
 </div>
 <p>Check the service record and whether a rest day, holiday, court order or other applicable rule changes the operative date. For §140, statutory confidentiality exceptions apply to certain public records.</p>
 <div class="inline-actions"><a href="legal/income-tax-ordinance-btl.pdf#page=129">Ordinance · §135א</a><a href="legal/income-tax-ordinance-btl.pdf#page=133">Ordinance · §§136–140</a><a href="legal/income-tax-ordinance-btl.pdf#page=135">Ordinance · §142</a><a href="https://fs.knesset.gov.il/9/law/9_lsr_209361.PDF#page=2">Interpretation Law · counting periods</a><a href="#year-end/notices/delivery">Check evidence of service</a></div>
</section>`;

function bindInformationDemandCalendar(){
 const form=$('informationDemandForm'), output=$('informationDemandResult'), fields=form.elements;
 form.addEventListener('input',({target})=>{
  const residence=fields.section.value==='139', workload=fields.section.value==='135א';
  $('informationDemandStatedDate').hidden=fields.statedDate.disabled=workload;
  $('informationDemandResponseLabel').textContent=workload?'Date you notified the officer about substantial work · optional':'Recorded date you responded · optional';
  $('informationDemandNoticeDate').hidden=fields.noticeDate.disabled=!residence;
  $('informationDemandTriggerLabel').textContent=fields.section.value==='140'?'Verified date of the demand':workload?'Verified date you received the request':'Verified date the notice was served';
  if(target.name==='section') for(const name of ['noticeDate','triggerDate','statedDate','responseDate'])fields[name].value='';
  if(target.name!=='confirmed') fields.confirmed.checked=false;
  output.hidden=true;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=informationDemandCalendar({...Object.fromEntries(data),confirmed:data.has('confirmed')});
  output.hidden=false;
  if(result.status!=='reference'){
   output.textContent='Check the dates against the request. The notice date must be on or before service, and the stated deadline and response must be on or after the starting date.';
   return;
  }
  const lines=[
   [result.section==='135א'?'15-calendar-day notice reference':'30-calendar-day reference', result.calendarDate],
   ['Deadline stated in the request', result.statedDate],
   ['Three-month residence lookback', result.residenceStart?`${result.residenceStart} to notice date ${result.noticeDate}`:null],
  ];
  output.innerHTML=`<dl>${lines.filter(([,date])=>date).map(([label,date])=>`<div><dt>${label}</dt><dd>${date}</dd></div>`).join('')}</dl>
   ${result.section==='135א'?'<p>The 15 days concern telling the officer that collecting the material involves substantial administrative work. If you give timely notice on that ground, you must let the officer collect the material. Section 135א(b) preserves legal confidentiality duties of lawyers, doctors and psychologists.</p>':''}
   ${result.statedBeforeMinimum?'<p>The stated date is before the 30-day minimum reference. Check it with the issuing office.</p>':''}
   ${result.comparison?`<p>The recorded ${result.section==='135א'?'notice to the officer':'response'} was <strong>${result.comparison}</strong> ${result.comparisonDate}, the date used for this comparison.</p>`:''}
   ${result.section==='136'?'<p>Use the requested year and collect the employee, payment and allowance particulars the notice calls for.</p>':''}
   ${result.section==='138'?'<p>Use the period set in the notice. Keep the owner’s name and address, actual rent and any other consideration. Questions about whether the time allowed is reasonable need a separate review.</p>':''}
   ${result.section==='142'?'<p>Compare the supplementary notice with the original reporting obligation. Questions about whether the time allowed is reasonable need a separate review.</p>':''}
   ${result.residenceStart?'<p>Use the date shown on the notice to check residence. The person must be resident on that date and throughout the preceding three months, allowing for temporary absences.</p>':''}
   ${!result.comparisonDate&&!result.statedBeforeMinimum?'<p>Enter the stated deadline to check the response date.</p>':''}`;
 });
}
const netPayNoticeMarkup=`<section class="reporting-tool" aria-labelledby="netPayNoticeTitle">
 <span class="eyebrow">SECTION 141 / NOTICE OF A NET-PAY AGREEMENT</span>
 <h4 id="netPayNoticeTitle" tabindex="-1">When should each side give notice?</h4>
 <p>When an agreement guarantees minimum employment income after §164 withholding, both the payer and the recipient have a 30-day notice duty. Count from when the agreement was made.</p>
 <div class="reporting-grid">
  <form id="netPayNoticeForm">
   <label for="netPayAgreementDate">Date the agreement was made</label><input id="netPayAgreementDate" type="date" required>
   <label for="netPayPayerDate">Payer’s documented notice date (optional)</label><input id="netPayPayerDate" type="date">
   <label for="netPayRecipientDate">Recipient’s documented notice date (optional)</label><input id="netPayRecipientDate" type="date">
   <label class="check"><input id="netPayRestCalendar" type="checkbox"><span>Apply the Jewish statutory rest-day and national days-off calendar if available (2025–2027).</span></label>
   <label class="check"><input id="netPayAgreementVerified" type="checkbox" required><span>I verified that the agreement guarantees a minimum employment amount after §164 withholding and confirmed the agreement date.</span></label>
   <button type="submit" class="button primary">Compare notice dates →</button>
   <button type="reset" class="text-button">Clear dates</button>
   <p id="netPayNoticeStatus" role="status" class="field-help"></p>
  </form>
  <div>
   <div id="netPayNoticeResult" class="reporting-result" aria-live="polite" hidden></div>
   <h5>Prepare both parties’ notice records</h5>
   <p>Include the agreement particulars and any additional details the Director requests. Attach a copy if the agreement is written. Confirm the submission channel with the Tax Authority and keep dated evidence for each party.</p>
   <div class="inline-actions"><a href="./legal/income-tax-ordinance-btl.pdf#page=133" target="_blank" rel="noopener">Read §141 ↗</a><a href="https://www.btl.gov.il/Laws1/00_0086_000000.pdf#page=2" target="_blank" rel="noopener">Read the calendar rule ↗</a><a href="https://www.gov.il/he/service/personal_area_taxes" target="_blank" rel="noopener">Ask the Tax Authority about the channel ↗</a></div>
  </div>
 </div>
</section>`;

function bindNetPayNotice(){
 const form=$('netPayNoticeForm'),result=$('netPayNoticeResult'),status=$('netPayNoticeStatus');
 const verified=$('netPayAgreementVerified');
 const clear=()=>{result.hidden=true;status.textContent='';};
 form.addEventListener('input',event=>{
  if(event.target.id==='netPayAgreementDate')verified.checked=false;
  clear();
 });
 form.addEventListener('reset',clear);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clear();
  try{
   const r=netPayNoticeReference({agreementDate:$('netPayAgreementDate').value,scopeVerified:verified.checked,
    payerDate:$('netPayPayerDate').value,recipientDate:$('netPayRecipientDate').value,useJewishCalendar:$('netPayRestCalendar').checked});
   const labels={before:'Before the reference date',on:'On the reference date',after:'After the reference date','check-filing-date':'Check the recorded date'};
   const rows=[['30th calendar day',r.calendarReference],['Payer',labels[r.payerComparison]??'Date not entered'],['Recipient',labels[r.recipientComparison]??'Date not entered']];
   if(r.lastDayReference)rows.splice(1,0,['With applicable rest days',r.lastDayReference]);
   result.innerHTML=`<h5>Notice date comparison</h5><dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    ${r.skippedLastDays.length?`<p>Last days skipped · ${r.skippedLastDays.map(({date,reason})=>`${date} (${reason})`).join(', ')}</p>`:''}
    <p>${r.lastDayReference?'Both dates are compared with the selected calendar reference.':'Both dates are compared with the raw 30th day. Check any applicable last-day adjustment.'} Verify any special extension and whether the Tax Authority received each notice.</p>`;
   result.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
}

const annualWithholdingMarkup=`<section class="reporting-tool" aria-labelledby="annualWithholdingTitle">
 <span class="eyebrow">SECTION 166 / FORMS 126 AND 856</span>
 <h4 id="annualWithholdingTitle" tabindex="-1">Was the annual withholding report completed in time?</h4>
 <p>The Tax Authority requires both online transmission and separate online approval. A successful upload generates a barcode for the approval step. Keep the final online confirmation for the same file.</p>
 <div class="reporting-grid">
  <form id="annualWithholdingForm">
   <label for="annualWithholdingYear">Tax year of the report</label><select id="annualWithholdingYear" name="year"><option>2025</option><option>2026</option><option>2024</option><option>2023</option></select>
   <label for="annualWithholdingType">Income Tax Authority report</label><select id="annualWithholdingType" name="reportType"><option value="126">126 · Wages and salaries</option><option value="856">856 · Other payments subject to withholding</option></select>
   <label for="annualWithholdingSent">Date of successful transmission</label><input id="annualWithholdingSent" name="transmitted" type="date">
   <label for="annualWithholdingApproved">Date of approval in the separate system</label><input id="annualWithholdingApproved" name="approved" type="date">
   <label class="check"><input name="proof" type="checkbox"><span>I have the final online confirmation for this form, year and file.</span></label>
   <button type="submit" class="button primary">Check the dates →</button> <button type="reset" class="text-button">Clear dates</button>
   <p class="field-help" role="status"></p>
  </form>
  <div>
   <div id="annualWithholdingResult" class="reporting-result" aria-live="polite" hidden></div>
   <p>Check Form 126 or 856 for each required file. This date comparison covers the original report. Use the guide below to prepare a correction or respond to a filing demand.</p>
   <div class="inline-actions"><a href="https://www.gov.il/he/service/report126" target="_blank" rel="noopener">Tax Authority transmission ↗</a><a href="https://www.gov.il/he/service/serving-approval-system" target="_blank" rel="noopener">Tax Authority approval ↗</a><a href="#ordinance/סעיף_166">Read §166 →</a></div>
  </div>
 </div>
 <details class="reporting-sources" id="annualWithholdingCorrection">
  <summary>Correct a report or dispute a filing demand</summary>
  <p>Use the same year, form and withholding file throughout the request. Keep the official response and a copy of what was ultimately filed.</p>
  <label for="annualCorrectionRoute">What needs to happen?</label>
  <select id="annualCorrectionRoute"><option value="">Choose an action</option><option value="additional">Add new records to the submitted file</option><option value="replacement">Replace existing records</option><option value="cancel-file">Ask to cancel the file and transmit it again</option><option value="withdraw-demand">Ask the office to cancel the annual filing demand</option></select>
  <fieldset id="annualCorrectionFileFields" hidden disabled><legend>Original submission and permission</legend>
   <label class="check" id="annualCorrectionTransmissionField"><input type="checkbox" id="annualCorrectionTransmission"><span>I have the confirmation that the first transmission was valid.</span></label>
   <label for="annualCorrectionFirstFile" id="annualCorrectionChannelField">How was the first report submitted?</label>
   <select id="annualCorrectionFirstFile"><option value="">Check the original channel</option><option value="uploaded">By file upload</option><option value="entered">By direct data entry</option></select>
   <div id="annualCorrectionReplacementFields" hidden>
    <label class="check"><input type="checkbox" id="annualCorrectionApproved"><span>The original report also has final online filing approval.</span></label>
    <label class="check"><input type="checkbox" id="annualCorrectionSender"><span>The user sending the replacement is the one who sent the original.</span></label>
   </div>
   <label class="check"><input type="checkbox" id="annualCorrectionPermission"><span>The national withholding centre confirmed the route and opened transmission.</span></label>
  </fieldset>
  <fieldset id="annualCorrectionDemandFields" hidden disabled><legend>Annual filing demand</legend>
   <label class="check"><input type="checkbox" id="annualCorrectionDemandCleared"><span>The assessing office confirmed cancellation of this year’s demand.</span></label>
  </fieldset>
  <p id="annualCorrectionNext" role="status"></p>
  <div id="annualCorrectionRecords"></div>
  <p><a href="#year-end/deductions/withholding">Check how the report affects a business expense →</a></p>
  <div class="inline-actions"><a href="https://www.gov.il/he/service/report126" target="_blank" rel="noopener">Tax Authority service and contact details ↗</a><a href="https://www.gov.il/he/service/logical-tests-for-reports-126-856" target="_blank" rel="noopener">Check the file before transmission ↗</a><a href="#year-end/filing-duties/closure">Track a withholding-file closure →</a></div>
 </details>
</section>`;

function bindAnnualWithholdingCorrection(){
 const panel=$('annualWithholdingCorrection'),field=name=>$('annualCorrection'+name);
 const route=field('Route');
 const messages={
  'choose-route':'Choose an action to see the steps and records.',
  'check-transmission':'Find the confirmation of a valid first transmission.',
  'check-original-channel':'Check whether the initial report was uploaded as a file or entered in the online form.',
  'data-entry-limit':'The service limits direct-entry reports to one file. Ask the withholding centre how to correct that submission.',
  'check-online-approval':'Complete or verify the original report in the separate online approval system before requesting a replacement.',
  'original-transmitter-needed':'A replacement must be sent by the user who transmitted the original. If that user is unavailable, ask the withholding centre how to proceed.',
  'request-permission':'Send a reasoned written request and the valid-transmission printout to the national withholding centre. Wait for its approval.',
  'transmit-as-authorized':'Transmit the authorized file and check its status and approval in the official systems.',
  'request-file-cancellation':'Send a reasoned written cancellation request to the national withholding centre. Wait for instructions about retransmission.',
  'retransmit-as-directed':'Use the centre’s instructions to retransmit the corrected file and keep the completed filing confirmation.',
  'contact-local-office':'Send a reasoned request to the withholding unit at your assessing office. List the Form 102 reports for the same tax year.',
  'keep-cancellation':'Keep the assessing office’s cancellation confirmation with the year and form to which it applies.',
 };
 const records={
  additional:'Include only new records. If a different user will send the additional file, identify that in the request. Include the withholding-file number, tax year, employer or payer ID and form type in the official request.',
  replacement:'Identify the records to replace. In the official request include the withholding-file number, tax year, employer or payer ID and form type.',
  'cancel-file':'The procedure for cancelling a submitted file and retransmitting it is separate from asking the office to cancel a filing demand. Keep the original confirmation and the centre’s response.',
  'withdraw-demand':'The published service says annual demands generally follow the file’s classification and the periodic Form 102 reports during that year. Check whether a demand remains after closure and keep the office’s decision.'
 };
 function sync(){
  const selected=route.value,additional=selected==='additional',replacement=selected==='replacement';
  const demand=selected==='withdraw-demand',original=additional||replacement;
  const fileFields=field('FileFields'),demandFields=field('DemandFields');
  fileFields.hidden=fileFields.disabled=!selected||demand;
  demandFields.hidden=demandFields.disabled=!demand;
  for(const name of ['FirstFile','ChannelField'])field(name).hidden=!additional;
  field('TransmissionField').hidden=!original;
  field('ReplacementFields').hidden=!replacement;
  const result=annualWithholdingCorrection({route:selected,firstFile:field('FirstFile').value,
   transmissionVerified:field('Transmission').checked,approvalVerified:field('Approved').checked,
   originalTransmitter:field('Sender').checked,permissionVerified:field('Permission').checked,
   demandCancellationVerified:field('DemandCleared').checked});
  field('Next').textContent=messages[result];
  field('Records').textContent=records[selected]??'';
 }
 panel.addEventListener('input',({target})=>{
  if(target===route){
   for(const input of panel.querySelectorAll('input'))input.checked=false;
   field('FirstFile').value='';
  }else if(![field('Permission'),field('DemandCleared')].includes(target)){
   field('Permission').checked=false;
  }
  sync();
 });
 sync();
}

function bindAnnualWithholdingReport(){
 const form=$('annualWithholdingForm'),fields=form.elements,result=$('annualWithholdingResult');
 const status=form.querySelector('[role=status]');
 const clear=()=>{result.hidden=true;status.textContent='';};
 form.addEventListener('input',event=>{if(event.target!==fields.proof)fields.proof.checked=false;clear();});
 form.addEventListener('reset',clear);
 form.addEventListener('submit',event=>{
  event.preventDefault();clear();
  try{
   const r=annualWithholdingReportReference({year:Number(fields.year.value),form:fields.reportType.value,
    transmitted:fields.transmitted.value,approved:fields.approved.value,proofHeld:fields.proof.checked});
   const messages={
    'proof-needed':'Enter both dates and confirm the final online filing receipt to compare the completed report.',
    'within-published-window':'The records fall within the published timely-filing window.',
    'sanction-relief-window':'The recorded approval is after the timely-filing cutoff and within the published late-submission monetary-sanction relief window.',
    'after-published-window':'The recorded approval is after the published windows. Check any separate extension for this file.',
    'by-statutory-reference':'The recorded approval is on or before 30 April. Check the Tax Authority’s current timetable for this report.',
    'after-statutory-reference':'The recorded approval is after 30 April. Check the Tax Authority’s current timetable for any extension.',
   };
   const rows=[['Statutory reference',r.statutoryDate]];
   if(r.notice)rows.push(['Extended filing date',r.notice.extension],['Transmission and approval treated as timely through',r.notice.approvalCutoff]);
   if(r.notice?.sanctionRelief)rows.push(['Late-submission monetary-sanction relief through',r.notice.sanctionRelief]);
   result.innerHTML=`<h5>Form ${r.form} · ${r.year}</h5><dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl><p>${messages[r.status]}</p>
    ${r.notice?`<p><a href="${r.notice.notice}" target="_blank" rel="noopener">Tax Authority notice${r.year===2025?' of 28 May 2026, reproduced':''} ↗</a>${r.year===2024?' · <a href="https://www.gov.il/en/pages/sa150625-1" target="_blank" rel="noopener">Monetary-sanction relief ↗</a>':''}</p>`:''}`;
   result.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
}

const withholdingCreditMarkup=`<section class="reporting-tool" aria-labelledby="withholdingCreditTitle">
 <span class="eyebrow">SECTION 165 / CREDIT FOR TAX WITHHELD</span>
 <h4 id="withholdingCreditTitle" tabindex="-1">How much tax already deducted can go against this bill?</h4>
 <p>Match one documented deduction to the income and the year on the assessment. Start with the tax still due before applying the unused part of this withholding.</p>
 <div class="reporting-grid">
  <form id="withholdingCreditForm">
   <label for="withholdingCreditYear">Tax year when the amount was deducted</label><select id="withholdingCreditYear" name="year"><option>2026</option><option>2025</option><option>2024</option></select>
   <label for="withholdingCreditAssigned">Year recorded by the assessing officer</label>
   <select id="withholdingCreditAssigned" name="assigned"><option value="">Confirm the year</option><option value="same">The withholding year</option><option value="next">The following year</option></select>
   <label for="withholdingCreditActual">Tax actually deducted (₪)</label><input id="withholdingCreditActual" name="withheld" type="number" min="0" max="1000000000" step="0.01" required>
   <label for="withholdingCreditBooked">Part of that amount already counted in this balance (₪)</label><input id="withholdingCreditBooked" name="booked" type="number" min="0" max="1000000000" step="0.01" value="0" required>
   <label for="withholdingCreditBalance">Tax remaining before applying the unused part (₪)</label><input id="withholdingCreditBalance" name="tax" type="number" min="0" max="1000000000" step="0.01" required>
   <label for="withholdingCreditStatus">Recipient’s status under §32(9)</label>
   <select id="withholdingCreditStatus" name="recipient"><option value="unresolved">Still to verify</option><option value="ordinary">Recipient is outside the controlling-holder rule</option><option value="controlling">Recipient is a controlling holder under that rule</option></select>
   <fieldset data-withholding-controller hidden disabled>
    <legend>Controlling holder</legend>
    <label class="check"><input name="remitted" type="checkbox"><span>The amount entered was remitted to the assessing officer.</span></label>
    <div data-withholding-exception>
     <label for="withholdingCreditControl">Verified percentage of control, if established</label><input id="withholdingCreditControl" name="control" type="number" min="0" max="100" step="any">
     <label class="check"><input name="exception" type="checkbox"><span>The officer accepted proof that I was unaware of the missing remittance or took all reasonable steps to secure it.</span></label>
    </div>
   </fieldset>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I checked the deduction, the same income on the assessment and the amount already counted.</span></label>
   <button type="submit" class="button primary">Compare the remaining credit →</button> <button type="reset" class="text-button">Clear records</button>
   <p id="withholdingCreditMessage" role="status" class="field-help"></p>
  </form>
  <div>
   <div id="withholdingCreditResult" class="reporting-result" aria-live="polite" hidden></div>
   <p>For salary, start with Form 106. Reconcile other deductions against the matching payer certificate and recorded tax payments so each amount is used once.</p>
   <p>If you hold under 50% control and the amount was unremitted, the statutory exception depends on proof accepted by the assessing officer.</p>
   <div class="inline-actions"><a href="./legal/income-tax-ordinance-btl.pdf#page=142" target="_blank" rel="noopener">Read §165 ↗</a><a href="https://www.gov.il/he/service/itc-106" target="_blank" rel="noopener">Tax Authority Form 106 ↗</a><a href="#year-end/reconcile">Open the annual ledger →</a></div>
  </div>
 </div>
</section>`;

function bindWithholdingCredit(){
 const form=$('withholdingCreditForm'),fields=form.elements,result=$('withholdingCreditResult'),status=$('withholdingCreditMessage');
 const controller=form.querySelector('[data-withholding-controller]'),exception=form.querySelector('[data-withholding-exception]');
 const sync=()=>{
  controller.hidden=controller.disabled=fields.recipient.value!=='controlling';
  exception.hidden=fields.control.disabled=fields.exception.disabled=controller.disabled||fields.remitted.checked;
 };
 const clear=()=>{result.hidden=true;status.textContent='';};
 form.addEventListener('input',event=>{
  if(event.target!==fields.confirmed)fields.confirmed.checked=false;
  if(event.target===fields.year)fields.assigned.value='';
  if([fields.year,fields.withheld,fields.recipient].includes(event.target))fields.remitted.checked=false;
  if([fields.year,fields.withheld,fields.recipient,fields.remitted,fields.control].includes(event.target))fields.exception.checked=false;
  clear();sync();
 });
 form.addEventListener('reset',()=>{clear();setTimeout(sync,0);});
 form.addEventListener('submit',event=>{
  event.preventDefault();clear();
  const year=Number(fields.year.value);
  try{
   const r=withholdingCreditReference({withholdingYear:year,selectedYear:fields.assigned.value?year+Number(fields.assigned.value==='next'):null,
    recordsVerified:fields.confirmed.checked,withheld:fields.withheld.valueAsNumber,alreadyIncluded:fields.booked.valueAsNumber,
    taxBeforeThisCredit:fields.tax.valueAsNumber,recipientStatus:fields.recipient.value,remitted:fields.remitted.checked,
    controlPercent:fields.control.value===''?null:fields.control.valueAsNumber,exceptionConfirmed:fields.exception.checked});
   const note={
    'review-recipient':'Check whether the controlling-holder condition applies.',
    'review-year':'Confirm the assessing officer’s choice of tax year for this credit.',
    'review-remittance':'Verify that the amount was remitted or that the less-than-50% exception was accepted.',
   }[r.status];
   result.innerHTML=`<p>Withheld amount available to reconcile ${fmt(r.available)}. Section 165(a) gives ${r.possibleYears.join(' or ')} as the possible years.</p>${note?`<p>${note}</p>`:
    `<dl><div><dt>Credit against the entered ${r.selectedYear} tax</dt><dd>${fmt(r.creditAgainstTax)}</dd></div><div><dt>Tax remaining</dt><dd>${fmt(r.taxRemaining)}</dd></div><div><dt>Excess withholding to reconcile</dt><dd>${fmt(r.excess)}</dd></div></dl><p>Check any excess against the full assessment and the applicable refund procedure.</p>`}`;
   result.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
 sync();
}
function download(name,rows){const u=URL.createObjectURL(downloadBlob([csv(rows.map(r=>r.map(v=>typeof v==='number'?String(v):v)))],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
export function setReportingRoute(key='position'){if(!$('reportingRoute'))return;key=Object.hasOwn(REPORTING_ROUTES,key)?key:'position';$('reportingRoute').value=key;$('informationDemandCalendar').hidden=key!=='demand';const r=REPORTING_ROUTES[key];$('reportingRouteBody').innerHTML=`<h4>${r.title}</h4><p>${r.intro}</p><ol>${r.checks.map(c=>`<li>${c}</li>`).join('')}</ol><p>${r.next}</p><div class="inline-actions"><a href="#ordinance/${encodeURIComponent('סעיף_'+r.section)}">Read section ${r.section} →</a><a href="#forms/reporting">Find official disclosure forms →</a><a href="#year-end/procedure">Review assessment procedures →</a></div>`;}
export function bindReportingWorkspace(){const e=document.createElement('details');e.className='explainer';e.id='reportingWorkspace';e.innerHTML=`<summary><div><span class="eyebrow">PARTS XII–XIII / REPORTING & RECORDS</span><strong>Know what needs to be disclosed.</strong></div><span>＋</span></summary><div class="reporting-body"><div class="reporting-hero"><div><span class="eyebrow">דיווח · מידע · פנקסים</span><h3 id="reportingTitle" tabindex="-1">The return is only<br>one part of the picture.</h3><p>Start with the duty. Gather the evidence. Then use the right official route. Special disclosures, requested information and an ordinary annual return follow different rules.</p></div><div class="reporting-map"><span><b>01</b> Identify the actual legal branch</span><span><b>02</b> Verify the facts and source version</span><span><b>03</b> Prepare the required information</span><span><b>04</b> Complete any filing with the official service</span></div></div><section class="reporting-route"><label for="reportingRoute">What are you preparing?</label><select id="reportingRoute">${Object.entries(REPORTING_ROUTES).map(([k,r])=>`<option value="${k}">${r.title}</option>`).join('')}</select><div id="reportingRouteBody"></div><button id="reportingNotes" type="button" class="button secondary">↓ Download this preparation route</button></section><section class="reporting-tool" aria-labelledby="positionTitle"><span class="eyebrow">131ה / SUPPLIED AMOUNTS ONLY</span><h4 id="positionTitle">Compare the numerical thresholds.</h4><p>Identify one actual contrary position before using these numbers. The amounts below do not decide whether a disclosure is due or whether your tax treatment is correct.</p><div class="reporting-grid"><form id="positionForm"><label for="positionYear">Return year</label><select id="positionYear"><option value="2025">2025 · current captured position list</option><option value="2026">2026 · preparation only</option></select><label for="positionIncome">Verified non-section-89 income · ₪</label><input id="positionIncome" type="number" min="0" max="1000000000" step="any" value="3000000" required><label for="positionCapital">Verified section-89 income · ₪</label><input id="positionCapital" type="number" min="0" max="1000000000" step="any" value="1500000" required><p class="field-help">Income is not gross asset-sale proceeds. The public-institution exclusion and all other legal conditions remain separate.</p><label for="positionAnnual">This position’s verified tax advantage in the year · ₪</label><input id="positionAnnual" type="number" min="0" max="1000000000" step="any" value="5000000" required><label for="positionWindow">This position’s verified aggregate in the selected period · ₪</label><input id="positionWindow" type="number" min="0" max="1000000000" step="any" value="10000000" required><label for="positionYears">Number of tax years in that independently established period</label><input id="positionYears" type="number" min="1" max="4" step="1" value="4" required><p class="field-help">The two benefit tests are independent. MAS does not select a rolling window, add unrelated positions or establish that the supplied aggregate belongs to a legally valid period.</p><label class="check"><input id="positionVerified" type="checkbox" required><span>I have independently classified the income, this position’s advantage and its at-most-four-tax-year aggregate. I understand that these numbers alone do not determine filing duty.</span></label><button type="submit" class="button primary">Compare the supplied amounts →</button><button type="reset" class="text-button">Reset amounts</button><p id="positionStatus" role="status" class="field-help">Confirm the classification to compare.</p></form><div><div id="positionPlaceholder" class="reporting-result"><span class="eyebrow">THE WORDS MATTER</span><strong class="reporting-amount">More than ≠ at least</strong><p>Exactly ₪3 million, ₪1.5 million, ₪5 million and ₪10 million do not exceed the respective section-131E thresholds.</p><p>The opinion-fee threshold in section 131D is different: at least ₪100,000.</p></div><div id="positionResult" class="reporting-result" aria-live="polite" hidden></div></div></div></section><section class="reporting-tool" aria-labelledby="netGrossTitle"><span class="eyebrow">141 / A SEPARATE MATHEMATICAL ILLUSTRATION</span><h4 id="netGrossTitle">What gross could support this take-home?</h4><p>Reverse the ordinary 2026 monthly salary model. Take-home here is after income tax, employee National Insurance, health insurance and the employee pension contribution. Section 141’s agreement/notice test is reviewed separately.</p><div class="reporting-grid"><form id="netGrossForm"><label for="netGrossTarget">Target monthly take-home · ₪</label><input id="netGrossTarget" type="number" min="0" max="1000000" step="any" value="13404.087" required><label for="netGrossPoints">Verified credit points</label><input id="netGrossPoints" type="number" min="0" max="50" step="any" value="2.25" required><label for="netGrossPension">Employee pension contribution · % of full cash gross</label><input id="netGrossPension" type="number" min="0" max="7.5" step="any" value="6" required><label class="check"><input id="netGrossCredit" type="checkbox" checked><span>Use the standard insured-employee pension credit, subject to the model’s limits.</span></label><label class="check"><input id="netGrossRecords" type="checkbox" required><span>I have verified the credit points and standard employee pension treatment.</span></label><label class="check"><input id="netGrossScope" type="checkbox" required><span>Ordinary resident employee, 2026, one identical cash-only monthly salary. Income-tax, insurance and pension bases all equal cash gross; no other income, noncash benefits, special insurance status, special relief or payroll deductions.</span></label><button type="submit" class="button primary">Illustrate the gross amount →</button><button type="reset" class="text-button">Reset illustration</button><p id="netGrossStatus" role="status" class="field-help">Verify the assumptions to solve.</p></form><div><div id="netGrossPlaceholder" class="reporting-result"><span class="eyebrow">FOLLOW THE SAME MODEL BACKWARDS</span><strong class="reporting-amount">Net → gross</strong><p>The default constructed example reverses MAS’s ₪18,000 salary case. This is model arithmetic, not an official worked gross-up example.</p><p>No payroll rounding, employment rights, employer pension costs, contract approval or notice submission is calculated.</p></div><div id="netGrossResult" class="reporting-result" aria-live="polite" hidden></div></div></div></section><details class="reporting-sources"><summary>Official sources, version conflicts and remaining review</summary><p><a href="legal/income-tax-ordinance-btl.pdf#page=124" target="_blank" rel="noopener">Official-hosted ordinance · pages 124–138 ↗</a>. All captured Part XII and Part XIII entries now have scoped explanations; complete regulations, effective dates and comprehensive legal review remain pending.</p><p><a href="${FORM}" target="_blank" rel="noopener">Dedicated Form 1346 · annual 2025, revised January 2026 ↗</a> and <a href="${POSITIONS}" target="_blank" rel="noopener">official 2025 position list ↗</a>. The generic annual-return attachment instead prints annual 2021/revisionMarch 2023. A form’s old checkbox does not prove current applicability: 27/2016 is cancelled from 2025/replaced by 116/2025; 90/2020 is replaced from 2025 by 117/2025 and retains its2020–2024 scope.</p><p>The captured 2025 list was reviewed only on recorded pages, not every position. No 2026 annual list was established in this review; 2026 inputs remain preparation. Opinion Form 1345 prints revisionSeptember 2022 despite year labels in its paths. Compensation Form 1347 prints annual 2023/revisionOctober 2023 and a 2016 indexed base, not a verified 2026 ceiling. Form 1213 reports separate prescribed tax-planning actions and is not a substitute for1345/1346.</p><p>The structured section145B(a)(2)(b) cross-reference says141(b); the official PDF page 137 says152(b). Historical135E1/135H wording is not presented as a current universal exemption or customer filing duty. MAS collects no opinion, identity, account number, contract or supporting documents and submits no report.</p></details></div>`;$('panel-year-end').insertBefore(e,$('panel-year-end').querySelector('details'));
 $('reportingRoute').addEventListener('change',()=>{setReportingRoute($('reportingRoute').value);history.replaceState(null,'','#year-end/reporting/'+$('reportingRoute').value);});$('reportingNotes').addEventListener('click',()=>{const r=REPORTING_ROUTES[$('reportingRoute').value];download('MAS-reporting-preparation.csv',[['MAS preparation only','No filing, legal classification or deadline'],['Route',r.title],['Framework',r.intro],...r.checks.map((s,i)=>['Evidence '+(i+1),s]),['Next',r.next],['Section',r.section]]);});
 const clearPosition=()=>{position=null;$('positionResult').hidden=true;$('positionPlaceholder').hidden=false;$('positionStatus').textContent='Amounts changed. Verify classification again.';};
 $('positionForm').addEventListener('input',event=>{clearPosition();if(event.target.id!=='positionVerified')$('positionVerified').checked=false;});$('positionForm').addEventListener('reset',clearPosition);
 $('positionForm').addEventListener('submit',event=>{event.preventDefault();if(!$('positionForm').reportValidity())return;position=positionThresholds({year:num('positionYear'),nonCapitalIncome:num('positionIncome'),capitalIncome:num('positionCapital'),currentBenefit:num('positionAnnual'),windowBenefit:num('positionWindow'),windowYears:num('positionYears'),recordsVerified:$('positionVerified').checked});const r=position;$('positionResult').innerHTML=`<span class="eyebrow">${r.year} / NUMERICAL COMPARISON${r.preparationOnly?' · PREPARATION ONLY':''}</span><h4>Three tests. No filing decision.</h4>${[['Income scope',r.incomeGate,'Non-capital >₪3m OR section-89 >₪1.5m'],['Same-year advantage',r.annualGate,fmt(r.currentBenefit)+' compared with >₪5m'],['Selected-period advantage',r.windowGate,fmt(r.windowBenefit)+' over '+r.windowYears+' tax year(s), compared with >₪10m']].map(([t,v,d])=>`<div class="reporting-gate"><b>${t}: ${v?'numerical condition crossed':'numerical condition not crossed'}</b><span>${d}</span></div>`).join('')}<p>The benefit amount test uses either benefit branch. All other conditions, exclusions, actual contrary treatment and publication applicability remain unresolved by this comparison. Filing duty and legal correctness are not determined.</p><button id="positionDownload" type="button" class="button secondary">↓ Download comparison</button>`;$('positionResult').hidden=false;$('positionPlaceholder').hidden=true;$('positionStatus').textContent='Comparison updated. No disclosure submitted.';$('positionResult').tabIndex=-1;$('positionResult').focus({preventScroll:true});$('positionResult').scrollIntoView({behavior:'instant',block:'start'});});
 e.querySelector('.reporting-route').insertAdjacentHTML('afterend',informationDemandMarkup);
 bindInformationDemandCalendar();
 e.querySelector('[aria-labelledby="netGrossTitle"]').insertAdjacentHTML('beforebegin',netPayNoticeMarkup);
 bindNetPayNotice();
 e.querySelector('.reporting-sources').insertAdjacentHTML('beforebegin',withholdingCreditMarkup);
 bindWithholdingCredit();
 e.querySelector('.reporting-sources').insertAdjacentHTML('beforebegin',annualWithholdingMarkup);
 bindAnnualWithholdingReport();
 bindAnnualWithholdingCorrection();
 const clearNet=()=>{net=null;$('netGrossResult').hidden=true;$('netGrossPlaceholder').hidden=false;$('netGrossStatus').textContent='Inputs changed. Confirm the assumptions again.';};
 $('netGrossForm').addEventListener('input',event=>{clearNet();if(!['netGrossRecords','netGrossScope'].includes(event.target.id))for(const id of ['netGrossRecords','netGrossScope'])$(id).checked=false;});$('netGrossForm').addEventListener('reset',clearNet);
 $('netGrossForm').addEventListener('submit',event=>{event.preventDefault();if(!$('netGrossForm').reportValidity())return;net=netToGross({year:2026,netTarget:num('netGrossTarget'),points:num('netGrossPoints'),pensionRate:num('netGrossPension'),pensionCredit:$('netGrossCredit').checked,recordsVerified:$('netGrossRecords').checked,scopeVerified:$('netGrossScope').checked});const r=net;$('netGrossResult').innerHTML=`<span class="eyebrow">2026 / MODELLED MONTHLY CASH GROSS</span><strong class="reporting-amount">${fmt(r.gross)}</strong><p>Unrounded model solution; actual payroll can differ.</p><dl>${[['Target take-home',r.netTarget],['Modelled take-home',r.net],['Income tax',r.incomeTax],['National Insurance',r.national],['Health insurance',r.health],['Employee pension',r.pension]].map(([t,v])=>`<div><dt>${t}</dt><dd>${fmt(v)}</dd></div>`).join('')}</dl><p>Employer costs, contract validity, notice duty/deadline, other deductions and final payroll are not calculated. Any required section 141 notice remains separate.</p><button id="netGrossDownload" type="button" class="button secondary">↓ Download model calculation</button>`;$('netGrossResult').hidden=false;$('netGrossPlaceholder').hidden=true;$('netGrossStatus').textContent='Illustration updated. No agreement or notice submitted.';$('netGrossResult').tabIndex=-1;$('netGrossResult').focus({preventScroll:true});$('netGrossResult').scrollIntoView({behavior:'instant',block:'start'});});
 e.addEventListener('click',event=>{const k=event.target.closest('#positionDownload')?'position':event.target.closest('#netGrossDownload')?'net':null,r=k==='position'?position:k==='net'?net:null;if(!r)return;download('MAS-'+k+'-illustration.csv',[['MAS illustration only','No filing, final tax/payroll, legal correctness, contract approval or deadline'],...Object.entries(r).map(([k,v])=>[k,v===null?'Not determined':v]),['Statute','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page='+(k==='position'?128:133)],['Scope',k==='position'?'Externally classified one-position income/benefits and at-most-four-tax-year aggregate; no automatic window selection':'Ordinary2026 resident cash-only employee; full-gross insurance/pension bases; standard verified points/pension; no other income/benefits/deductions; no payroll rounding']]);});setReportingRoute();
}
