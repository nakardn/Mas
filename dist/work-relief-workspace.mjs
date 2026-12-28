import {downloadBlob} from './localized-download.mjs';
import {localityCredit,localityCessationCredit,localityMoveCredit,shiftCredit,shiftScheduleCheck,shiftExtensionApplies,SHIFT_EXTENSION_START,specialSalaryCredit,eilatResidentCredit,scoreLocality,compareTekumaCredit,mixedCityCredit,localityRequiresRateReview,localityFullYearRoute,localityMoveReview,searchLocalities,LOCALITY_BANDS_BY_YEAR} from './work-relief.mjs';
import {csv} from './exports.mjs';
import {ADULT_RESIDENCE_ROUTES, adultResidencePayrollReview} from './locality-certificate.mjs';
import {easternLocalityPayrollCorrection,findLocalityHistoryRow,historicLocalityCredit2003,meitarSettlementCredit} from './work-relief.mjs';
import {EVACUATION_GROUPS_2025, EVACUATION_LOCALITIES, EVACUATION_LOCALITIES_2024, EVACUATION_SOURCES, TEMPORARY_HOUSING_LOCALITIES, evacuationPayrollGuidance, evacuationPayrollGuidance2025} from './locality-evacuation.mjs';
const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const BOOKLET='https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2026.pdf';
let mode='locality',data=null,selected=null,secondLocality=null,pickSecond=false,page=0,localResult=null,shiftResult=null;
const pageSize=10;
const localitySubroutes = {
  evacuation: 'localityEvacuationGuide',
  certificate: 'localityCertificateGuide',
  'special-salary': 'specialSalaryCreditPanel',
  eilat: 'eilatCreditPanel',
  score: 'localityScorePanel',
  tekuma: 'tekumaCreditPanel',
  'mixed-city': 'mixedCityCreditPanel',
  meitar: 'meitarCreditPanel',
  '2003-transition': 'historicLocalityCreditPanel',
};
const TEKUMA_LAW = 'https://fs.knesset.gov.il/25/law/25_lsr_12235831.pdf#page=2';
const RESIDENCE_SERVICE = 'https://www.gov.il/he/service/itc1312';
const CERTIFICATE_GUIDANCE = './legal/evidence/followup-historical-locality-adult-payroll-2026.pdf';
const ADULT_MUNICIPAL_GUIDANCE = './legal/evidence/followup-historical-locality-adult-municipal-2026.pdf';
const URBAN_EXTENSION_2023 = 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-030523/he/IncomeTax_employers-info-030523.pdf';
const ANNUAL_LIMITS_2023 = 'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/he/generalInformation_income-tax-yearly-deductions-booklet_yearly-deductions-booklet-2023.pdf#page=13';
function shiftPayrollGuide(year){
 return year<=2023
  ? ANNUAL_LIMITS_2023.replace('2023.pdf#page=13',year+'.pdf#page=3')
  : BOOKLET.replace('2026.pdf',year+'.pdf');
}
const FILING_GUIDE_2023 = 'https://haimasher.com/Media/Uploads/Guides_IncomeTax_da-2023.pdf';
const FILING_NOTE_PAGES_2023 = {1246:123,1346:125,1360:122,1415:122,1416:122,1418:122};
const MEITAR_JUDGMENT = 'https://www.gov.il/BlobFolder/legalinfo/law1140-23/he/LegalInformation_kesher_1140-23.pdf';

function bindHistoricLocalityCredit(){
 const panel=document.createElement('details');
 panel.className='explainer';
 panel.id=localitySubroutes['2003-transition'];
 panel.innerHTML=`<summary>Locality tax credits during the 2003 transition</summary>
  <div class="work-relief-body">
   <h4 tabindex="-1">Which income and ceiling applied in 2003?</h4>
   <p>The former locality rules ended on 1 July 2003. Check one verified full-year residence case. For a locality that lost its credit, half the annual eligible income is treated as earned before the change and the former ceiling is halved.</p>
   <form class="work-relief-form">
    <label>Historical case<select name="route"><option value="lost">Locality lost its credit · one former rate and ceiling</option><option value="dimona">Dimona · credit continued under amended §11</option><option value="netivot">Netivot · full-year exception</option><option value="sderot">Sderot · full-year exception</option></select></label>
    <label>Annual eligible income (₪)<input type="number" name="income" min="0" max="1000000000" step="0.01" required></label>
    <label>Available income tax for this credit (₪)<input type="number" name="tax" min="0" max="1000000000" step="0.01" required></label>
    <fieldset data-old-locality-rate>
     <legend>Former terms applicable to 2003</legend>
     <label>Verified credit rate (%)<input type="number" name="oldRate" min="0.01" max="100" step="0.01" required></label>
     <label>Verified annual income ceiling before halving (₪)<input type="number" name="oldAnnualCeiling" min="0.01" max="1000000000" step="0.01" required></label>
    </fieldset>
    <label class="check"><input type="checkbox" name="confirmed" required> I verified full-year residence, eligibility for the selected case, eligible income and available tax.</label>
    <button type="submit" class="button primary">Compare the credit →</button>
    <button type="reset" class="subtle">Clear the records</button>
    <p class="field-help" role="status"></p>
   </form>
   <div class="work-relief-output" aria-live="polite" data-locality-2003-result hidden></div>
   <p>For other localities with multiple rates or for a move during 2003, check the applicable provision and the examples in the Tax Authority instruction.</p>
   <p><a href="./legal/evidence/followup-historical-locality2003.pdf#page=44" target="_blank" rel="noopener">Read the enacted transition ↗</a> · <a href="https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-15-2004/he/Policy_IncomeTaxInst_hoz15-2004.pdf#page=4" target="_blank" rel="noopener">Tax Authority Instruction 15/2004 ↗</a></p>
  </div>`;
 $('localityForm').before(panel);
 const form=panel.querySelector('form'),fields=form.elements,oldTerms=form.querySelector('[data-old-locality-rate]');
 const result=panel.querySelector('[data-locality-2003-result]'),note=form.querySelector('[role=status]');
 const sync=()=>{oldTerms.hidden=oldTerms.disabled=fields.route.value!=='lost';};
 const clear=()=>{result.hidden=true;note.textContent='';};
 form.addEventListener('input',event=>{if(event.target!==fields.confirmed)fields.confirmed.checked=false;sync();clear();});
 form.addEventListener('reset',()=>{clear();setTimeout(sync,0);});
 form.addEventListener('submit',event=>{
  event.preventDefault();clear();
  try{
   const r=historicLocalityCredit2003({route:fields.route.value,qualifyingIncome:fields.income.valueAsNumber,
    taxAvailable:fields.tax.valueAsNumber,oldRate:fields.oldRate.valueAsNumber,oldAnnualCeiling:fields.oldAnnualCeiling.valueAsNumber,scopeVerified:fields.confirmed.checked});
   result.innerHTML=`<h4>${fmt(r.usable)} credit after the tax limit</h4><ul>${r.components.map(p=>`<li>${p.period} · ${fmt(p.income)} income, ${fmt(p.ceiling)} ceiling, ${p.rate}% credit · ${fmt(p.credit)}</li>`).join('')}</ul><p>Total before the tax limit ${fmt(r.gross)}.</p>`;
   result.hidden=false;
  }catch(error){note.textContent=error.message;}
 });
}

function bindMeitarCredit() {
 const panel = document.createElement('details');
 panel.className = 'explainer';
 panel.id = localitySubroutes.meitar;
 panel.innerHTML = `<summary>Meitar tax credit under the court arrangement · מיתר</summary>
  <div class="work-relief-body">
   <p>The court approved relief for certain residents who moved to Meitar in 2021 or 2022. It covers 2023 for 2021 arrivals and 2023 and 2024 for 2022 arrivals. It requires at least 12 consecutive months of residence and covers only the months you lived there in the claim year.</p>
   <p>Ask the local council to confirm your inclusion on the list it sends to the Tax Authority. Verify the credit amount for the months approved for your claim year. The judgment gives the qualifying periods. It does not specify a rate or ceiling to apply to each claim.</p>
   <form id="meitarCreditForm" class="relief-form">
    <label>Year you moved to Meitar <select name="arrivalYear" required><option value="">Choose a year</option><option>2021</option><option>2022</option></select></label>
    <label>Claim year <select name="year" required><option>2023</option><option>2024</option></select></label>
    <label>Confirmed residence months in the claim year <input name="months" type="number" min="1" max="12" required></label>
    <label>Confirmed credit for those months (₪) <input name="credit" type="number" min="0" max="1000000000" step="any" required></label>
    <p class="field-help">Enter the amount for the approved months, before the available-tax limit. A full-year figure needs to be adjusted through the official process first.</p>
    <label>Tax available for this credit (₪) <input name="tax" type="number" min="0" max="1000000000" step="any" required></label>
    <label><input name="continuity" type="checkbox" required> I confirmed at least 12 consecutive months of residence in Meitar.</label>
    <label><input name="scope" type="checkbox" required> I verified the approval, period and credit amount for this claim year.</label>
    <div class="inline-actions"><button type="submit" class="primary">Check the usable credit →</button><button type="reset" class="secondary">Clear</button></div>
   </form>
   <div id="meitarCreditResult" aria-live="polite"></div>
   <div class="inline-actions"><a href="${MEITAR_JUDGMENT}#page=5" target="_blank" rel="noopener">Read the court arrangement · paragraphs 10 and 22 ↗</a><a href="https://www.gov.il/he/service/itc135" target="_blank" rel="noopener">Tax Authority refund service ↗</a></div>
  </div>`;
 $('localityForm').before(panel);
 const form = $('meitarCreditForm'), result = $('meitarCreditResult');
 form.addEventListener('input', event => {
  if (event.target.name !== 'scope') form.elements.scope.checked = false;
  result.replaceChildren();
 });
 form.addEventListener('reset', () => result.replaceChildren());
 form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  try {
   const r = meitarSettlementCredit({arrivalYear:Number(fields.get('arrivalYear')), year:Number(fields.get('year')),
    residentMonths:Number(fields.get('months')), continuousResidenceVerified:fields.has('continuity'),
    approvedPeriodCredit:Number(fields.get('credit')), availableTax:Number(fields.get('tax')), scopeVerified:fields.has('scope')});
   result.innerHTML = creditResult(r, 'Meitar credit for confirmed residence months',
    `<p>Arrival cohort ${r.arrivalYear} · ${r.residentMonths} confirmed months in ${r.year}. The entered credit already reflects the approved period.</p>`);
  } catch (error) {
   result.textContent = error.message;
  }
 });
}

function bindResidenceCertificateGuide() {
 const guide = document.createElement('details');
 guide.className = 'explainer';
 guide.id = localitySubroutes.certificate;
 guide.innerHTML = `<summary>Apply for a residence certificate · Forms 1312 and 1312A</summary>
  <div class="work-relief-body">
   <ol>
    <li>Apply to your local authority with Form 1312 and proof that the locality is your center of life.</li>
    <li>Check the dates and details on the approved Form 1312A and sign the resident declaration.</li>
    <li>Give the signed certificate to payroll. For an annual return, keep the certificate for the relevant tax year.</li>
   </ol>
   <section class="finance-box"><span class="eyebrow">ORDINARY CERTIFICATE · 27 APRIL 2026 CLARIFICATION</span><h4>Check what the municipality recorded.</h4><p>Review these fields on the actual signed certificate. Tick a box only to record that you checked it. These notes do not issue a certificate or establish tax eligibility.</p><div id="residenceCertificateChecks">${[
 'The certificate is for the single tax year being claimed.',
 'All required certificate details are complete, including the residence-start date.',
 'The municipality checked the locality entry in the population register.',
 'The municipality recorded municipal tax (arnona) payment in the locality.',
 'The municipality recorded an active water account.',
 'If there are children of the appropriate ages: the local education record shows at least one child attending the described local educational institution. This condition does not apply to residents without children of those ages.',
 'The local authority signed the certificate; the resident signed the Form 1312A declaration and supplies it to payroll.'
 ].map((text,index)=>`<label class="check"><input type="checkbox" data-residence-certificate-check="${index}"><span>${text}</span></label>`).join('')}</div><p id="residenceCertificateProgress" role="status">0 of 7 checks reviewed · preparation only</p><div class="inline-actions"><button id="residenceCertificateDownload" type="button" class="button secondary">↓ Download review notes</button><a href="./legal/evidence/followup-historical-residence-certificate-clarification-2026.pdf" target="_blank" rel="noopener">Read the official clarification · dated 27 April 2026 ↗</a></div><p class="field-help">The letter lists records the municipality must check. It does not say that the resident must own the home or hold every account personally. If accounts are in someone else’s name, check the separate route below. Evacuation and later payroll directions also need separate review.</p></section>
   <section class="finance-box" aria-labelledby="adultResidenceTitle">
    <h4 id="adultResidenceTitle">When water and municipal tax accounts are in someone else’s name</h4>
    <p>Adults with an actual home and registered address in the qualifying locality can ask the municipality to review other evidence. Choose your situation to see what to bring and which Form 1312A entry to check.</p>
    <form id="adultResidenceForm" class="relief-form">
     <label>Living and work situation<select name="route" required>
      <option value="">Choose a situation</option>
      ${Object.entries(ADULT_RESIDENCE_ROUTES).map(([route, data])=>`<option value="${route}">${data.option}</option>`).join('')}
     </select></label>
     <div id="adultResidenceEvidence" hidden></div>
     <fieldset data-locality-residence hidden disabled><legend>Residence records</legend>
      <label class="check"><input name="residenceChecked" type="checkbox"><span>I checked that this is my actual home and registered address and that I have one center of life.</span></label>
     </fieldset>
     <fieldset data-locality-payroll hidden disabled><legend>Employer requirements</legend>
      <label class="check"><input name="marked" type="checkbox"><span>The municipality marked the matching category under “Other” on Form 1312A.</span></label>
      <label class="check"><input name="travelConfirmed" type="checkbox"><span>I verified that the employer pays travel to my address in the qualifying locality.</span></label>
      <label>Does the employer pay for housing in another locality?<select name="housing"><option value="">Still checking</option><option value="no">No</option><option value="yes">Yes</option></select></label>
     </fieldset>
     <button class="primary" type="submit">Review the certificate route →</button>
    </form>
    <p id="adultResidenceResult" class="notice" role="status" hidden></p>
    <p class="field-help">The 14 June employer letter accepts municipal certificates marked 1 or 3 under this route, subject to its payroll checks. The May municipal letter also provides a separate category 2 for self-employed adults.</p>
   </section>
   <h4>If payroll reversed a 2026 locality credit</h4>
   <p>The Tax Authority’s 6 July update moved the deadline for completing incomplete certificates from 30 June to <strong>31 August 2026</strong>. If the required evidence was still missing at that deadline, the notice instructed payroll to reverse the provisionally granted credit back to <strong>1 January 2026</strong>.</p>
   <ol>
    <li>Ask payroll which evidence was missing. The April notice allowed a 2026 active water-account confirmation alongside the existing certificate if that was its only missing item. If more was missing, ask the local authority for a corrected Form 1312A. If the accounts are in someone else’s name, check the June procedure above.</li>
    <li>Keep the corrected certificate and any payslips showing the reversal. Ask payroll or the assessing officer how to submit the evidence for a current-year review. The temporary deadline governed payroll handling.</li>
    <li>After year-end, if tax was overpaid, keep your Form 106 and the 2026 residence certificate for the claim. Use Form 135 if you qualify for the short refund route, or include the credit in your full annual return if one is required.</li>
   </ol>
   <div class="inline-actions">
    <a href="https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-280426-1/he/IncomeTax_employers-info-280426-1.pdf" target="_blank" rel="noopener">27 April payroll notice ↗</a>
    <a href="https://www.malam-payroll.com/wp-content/uploads/2026/08/hatavatmashakala060726.pdf" target="_blank" rel="noopener">6 July extension · Tax Authority notice mirror ↗</a>
    <a href="https://www.gov.il/he/service/tax-coordination-online" target="_blank" rel="noopener">Current-year tax coordination ↗</a>
    <a href="https://www.gov.il/he/service/itc135" target="_blank" rel="noopener">Year-end refund service ↗</a>
   </div>
   <details class="finance-box"><summary>Eastern locality credit · employer Form 102 correction</summary>
    <p>Amendment 292 took effect from 1 January 2026. If payroll refunded previously withheld tax after applying the eastern locality credit, compare the refunds with the withholding available for offset on the current Form 102. Employees should keep the revised payslip, signed Form 1312A and annual Form 106.</p>
    <form id="eastPayrollCorrectionForm" class="relief-form">
     <label>Eastern credit refunds issued to employees · ₪<input name="refunds" type="number" min="0" max="1000000000" step="0.01" required></label>
     <label>Current Form 102 withholding available before this offset · ₪<input name="withholding" type="number" min="0" max="1000000000" step="0.01" required></label>
     <label class="check"><input name="verified" type="checkbox" required><span>I verified the 2026 payroll refunds, the corresponding tax already remitted and the available withholding after accounting for other adjustments.</span></label>
     <button class="primary" type="submit">Compare the amounts</button>
    </form>
    <div id="eastPayrollCorrectionResult" aria-live="polite"></div>
    <div class="inline-actions"><a href="https://www.capitax.co.il/Attachments/09072026.pdf#page=1" target="_blank" rel="noopener">Tax Authority July instruction, §6.2 · reproduced PDF ↗</a><a href="https://www.capitax.co.il/Attachments/02082026-1.pdf" target="_blank" rel="noopener">Corrected eastern locality list · reproduced PDF ↗</a></div>
   </details>
   <div class="inline-actions">
    <a href="${RESIDENCE_SERVICE}" target="_blank" rel="noopener">Apply using Form 1312 ↗</a>
    <a href="${CERTIFICATE_GUIDANCE}" target="_blank" rel="noopener">Tax Authority · 14 June payroll notice ↗</a>
    <a href="${ADULT_MUNICIPAL_GUIDANCE}" target="_blank" rel="noopener">Tax Authority · May municipal instructions ↗</a>
    <a href="#forms/locality">Find related forms →</a>
   </div>
  </div>`;
 $('localityForm').before(guide);
 bindAdultResidenceReview();
 const payrollForm=$('eastPayrollCorrectionForm');
 const payrollResult=$('eastPayrollCorrectionResult');
 payrollForm.addEventListener('input',event=>{
  if(event.target.name!=='verified')payrollForm.elements.verified.checked=false;
  payrollResult.replaceChildren();
 });
 payrollForm.addEventListener('submit',event=>{
  event.preventDefault();
  const fields=payrollForm.elements;
  try{
   const {offsetThisMonth,withholdingAfterOffset,residual}=easternLocalityPayrollCorrection({
    employeeRefunds:fields.refunds.valueAsNumber,withholdingDue:fields.withholding.valueAsNumber,scopeVerified:fields.verified.checked
   });
   payrollResult.innerHTML=`<dl><dt>Offset covered by current withholding</dt><dd>${fmt(offsetThisMonth)}</dd><dt>Withholding left after the offset</dt><dd>${fmt(withholdingAfterOffset)}</dd><dt>Refund amount still to reconcile</dt><dd>${fmt(residual)}</dd></dl>${residual>0?'<p>The July instruction provides two routes for this balance. Ask the assessing office to correct earlier Forms 102 from the implementation month backwards, or offset the balance on subsequent Forms 102 during 2026.</p>':''}`;
  }catch(error){payrollResult.textContent=error.message;}
 });
 const checks=$('residenceCertificateChecks');
 checks.addEventListener('change',()=>{$('residenceCertificateProgress').textContent=checks.querySelectorAll('input:checked').length+' of 7 checks reviewed · preparation only';});
 $('residenceCertificateDownload').addEventListener('click',()=>download('MAS-locality-certificate-review.csv',[
  ['MAS residence-certificate review','Preparation notes only; not a certificate, entitlement determination, payroll approval or tax claim'],
  ...[...checks.querySelectorAll('label')].map(label=>[label.querySelector('input').checked?'Reviewed':'Needs review',label.querySelector('span').textContent]),
  ['Scope','27 April 2026 ordinary certificate clarification; alternative, evacuation and later payroll directions are separate.'],
  ['Official source','https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-280426-2/he/IncomeTax_employers-info-280426-2.pdf'],
  ['Next step','Resolve missing records with the local authority and payroll. Keep documents with the official service; MAS collects no identity records.']
 ]));
}

function bindAdultResidenceReview() {
 const form=$('adultResidenceForm');
 const {route, residenceChecked, marked, travelConfirmed, housing}=form.elements;
 const evidence=$('adultResidenceEvidence');
 const result=$('adultResidenceResult');
 const residence=form.querySelector('[data-locality-residence]');
 const payroll=form.querySelector('[data-locality-payroll]');
 const messages={
  'choose-route':'Choose a situation to see the related records.',
  refer:'Ask the assessing officer about tax coordination or a year-end claim. Bring evidence of where you live.',
  'check-residence':'Check the registered address and actual home first. If you have more than one center of life, the notice says the locality credit is unavailable.',
  'municipal-only':'Ask the municipality to review category 2. Keep the certificate and ask how to present it in the appropriate tax filing. The 14 June employer letter covers only categories 1 and 3.',
  'employer-housing':'The June letter bars this certificate route in payroll when the employer pays for housing in a different locality. Refer the facts to the assessing officer.',
  'check-payroll':'Verify the category on the signed certificate, travel to your address in the locality, and any employer-paid housing before submitting it to payroll.',
  'present-to-payroll':'Give payroll the signed Form 1312A to review with the travel records and the other conditions for the locality credit.',
 };
 function clear() {
  result.hidden=true;
  result.textContent='';
 }
 route.addEventListener('change',()=>{
  residenceChecked.checked=false;
  marked.checked=false;
  travelConfirmed.checked=false;
  housing.value='';
  const selected=ADULT_RESIDENCE_ROUTES[route.value];
  evidence.hidden=!selected;
  evidence.innerHTML=selected?`<ul>${selected.evidence.map(text=>`<li>${text}</li>`).join('')}</ul>
   ${selected.mark?`<p>Check the Form 1312A entry under “Other” for <strong>${selected.mark}</strong>.</p>`:''}`:'';
  residence.hidden=residence.disabled=!selected||route.value==='other';
  payroll.hidden=payroll.disabled=!['employee','rental'].includes(route.value);
  clear();
 });
 form.addEventListener('input',clear);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const outcome=adultResidencePayrollReview({
   route:route.value,residenceChecked:residenceChecked.checked,marked:marked.checked,
   travelConfirmed:travelConfirmed.checked,housing:housing.value,
  });
  result.textContent=messages[outcome];
  result.hidden=false;
 });
}
const displayNoticeDate = date => new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
}).format(new Date(date));

function bindEvacuationGuide() {
  const guide = document.createElement('details');
  guide.className = 'explainer relief-evacuation-guide';
  guide.id = 'localityEvacuationGuide';
  guide.innerHTML = `<summary>Locality credit after evacuation · 2024–2026</summary>
    <div class="relief-evacuation-body">
      <p>Check the special payroll instructions if you temporarily moved out of a qualifying locality under a government evacuation decision.</p>
      <label for="evacuationTaxYear"><strong>Tax year</strong></label>
      <select id="evacuationTaxYear"><option>2026</option><option>2025</option><option>2024</option></select>
      <div id="evacuation2024" hidden>
        <label for="evacuationLocality2024"><strong>Locality you left</strong></label>
        <select id="evacuationLocality2024">
          <option value="">Choose a locality</option>
          ${EVACUATION_LOCALITIES_2024.map(name => `<option lang="he">${esc(name)}</option>`).join('')}
          <option value="other">Another locality</option>
        </select>
        <div id="evacuationGuidance2024" aria-live="polite"></div>
        <div class="inline-actions">
          <a href="${EVACUATION_SOURCES.employers2024}#page=1" target="_blank" rel="noopener">2024 payroll notice and declaration ↗</a>
          <a href="${EVACUATION_SOURCES.employers2024}#page=3" target="_blank" rel="noopener">Official locality list ↗</a>
          <a href="${EVACUATION_SOURCES.councils2024}" target="_blank" rel="noopener">2024 instructions for local authorities ↗</a>
        </div>
      </div>
      <div id="evacuation2025" hidden>
        <label for="evacuationLocality2025"><strong>Locality you left</strong></label>
        <select id="evacuationLocality2025">
          <option value="">Choose a locality</option>
          ${['north', 'south'].map(region => {
            const names = EVACUATION_GROUPS_2025.filter(group => group.region === region).flatMap(group => group.localities);
            return `<optgroup label="${region === 'north' ? 'Northern localities' : 'Southern localities'}">${names.sort((a, b) => a.localeCompare(b, 'he')).map(name => `<option lang="he">${esc(name)}</option>`).join('')}</optgroup>`;
          }).join('')}
          <option value="other">Another locality</option>
        </select>
        <div id="evacuationGuidance2025" aria-live="polite"></div>
        <div class="inline-actions">
          <a href="${EVACUATION_SOURCES.july2025}#page=3" target="_blank" rel="noopener">21 July update and locality dates ↗</a>
          <a href="${EVACUATION_SOURCES.march2025}" target="_blank" rel="noopener">20 March update ↗</a>
          <a href="${EVACUATION_SOURCES.january2025}" target="_blank" rel="noopener">6 January payroll notice ↗</a>
        </div>
      </div>
      <div id="evacuation2026">
      <label for="evacuationLocality"><strong>Locality you left</strong></label>
      <select id="evacuationLocality">
        <option value="">Choose a locality</option>
        <optgroup label="June update">${Object.keys(EVACUATION_LOCALITIES).map(name => `<option lang="he">${name}</option>`).join('')}</optgroup>
        <optgroup label="January temporary housing arrangement">${TEMPORARY_HOUSING_LOCALITIES.map(name => `<option lang="he">${name}</option>`).join('')}</optgroup>
        <option value="other">Another locality</option>
      </select>
      <div id="evacuationGuidance" aria-live="polite"></div>
      <p class="field-help">For a 2027 claim, check the instructions for that tax year. Ask the assessing officer if the documents or dates in your case differ.</p>
      <div class="inline-actions">
        <a href="${EVACUATION_SOURCES.june}" target="_blank" rel="noopener">30 June payroll update ↗</a>
        <a href="${EVACUATION_SOURCES.january}" target="_blank" rel="noopener">6 January payroll notice ↗</a>
        <a href="${EVACUATION_SOURCES.certification}" target="_blank" rel="noopener">Instructions for local authorities ↗</a>
      </div>
      </div>
    </div>`;
  $('localityForm').before(guide);
  $('evacuationTaxYear').addEventListener('change', ({target}) => {
    for (const year of ['2024', '2025', '2026']) {
      $(`evacuation${year}`).hidden = target.value !== year;
    }
  });
  $('evacuationLocality2024').addEventListener('change', ({target}) => {
    const output = $('evacuationGuidance2024');
    if (!target.value || target.value === 'other') {
      output.textContent = target.value
        ? 'If you left a qualifying locality outside the annex after 7 October 2023 and your center of life stayed there, ask the assessing officer for a decision.'
        : '';
      return;
    }
    output.innerHTML = `<h4>2024 paperwork for <bdi lang="he">${esc(target.value)}</bdi></h4>
      <ol>
        <li>Verify that you qualified for the credit there in 2023 and left temporarily under a government evacuation decision.</li>
        <li>Check your 2024 Form 1312A. The council could use your 2023 residence certificate and your address in the population register on 7 October 2023. It marked the certificate <bdi lang="he">אחר</bdi> and identified the 9 January instructions.</li>
        <li>Keep the separate evacuation declaration given to payroll with the certificate. It confirmed your temporary move and that you had no other permanent center of life. Under this procedure it replaced the applicant declaration on Form 1312A.</li>
      </ol>
      <p>For a past-year claim, confirm which instructions applied to your residence period before using the 2024 rate and income ceiling in the locality calculator.</p>`;
  });
  $('evacuationLocality2025').addEventListener('change', ({target}) => {
    const guidance = evacuationPayrollGuidance2025(target.value);
    const output = $('evacuationGuidance2025');
    if (!guidance) {
      output.textContent = target.value
        ? 'The January notice had a temporary route for households with a certificate marked מבקש זכאי and qualifying Tkuma housing support. The July update confirms that route ended on 30 June 2025. Ask the assessing officer which notice or individual decision applies to your claim period.'
        : '';
      return;
    }

    const {region, evacuationEnd, continuesPastYear, temporaryHousingEnd} = guidance;
    let dateDetails;
    if (region === 'north') {
      dateDetails = '<p>The July update kept <strong>31 July 2025</strong> as the return deadline for the northern localities it lists. It required a declaration of actual return by then. Without it, the notice ends the benefit on 1 August 2025, or earlier if you had already changed your permanent center of life.</p>';
    } else if (continuesPastYear) {
      dateDetails = '<p>The July annex lists the evacuation period as continuing <strong>past 31 December 2025</strong>. For a 2026 claim, switch the year to review that year’s instructions and dates.</p>';
    } else {
      dateDetails = `<p>The July annex lists <strong>${displayNoticeDate(evacuationEnd)}</strong> for this locality. The notice says to declare your actual return to payroll. If you stayed away past your locality’s date, check whether a temporary-housing exception or a later notice applied.</p>`;
    }

    output.innerHTML = `<h4>2025 paperwork for <bdi lang="he">${esc(target.value)}</bdi></h4>
      <p>Check your eligibility for the credit there in 2023 and 2024, your 2025 Form 1312A and your separate payroll declaration. The January notice asked you to declare that you had no other permanent center of life.</p>
      ${dateDetails}
      ${temporaryHousingEnd ? `<p>If you continued to receive Tkuma support for temporary housing, the July update describes a route through <strong>${displayNoticeDate(temporaryHousingEnd)}</strong> while you held <bdi lang="he">משפחה משתנה - 2025</bdi> status. It required a certificate marked with that status and a declaration to payroll.</p>` : ''}`;
  });
  $('evacuationLocality').addEventListener('change', ({target}) => {
    const guidance = evacuationPayrollGuidance(target.value);
    const output = $('evacuationGuidance');
    if (!guidance) {
      output.textContent = target.value
        ? 'For another locality, ask the assessing officer which notice and residence evidence apply.'
        : '';
      return;
    }
    if (guidance.changingFamilyEnd) {
      output.innerHTML = `<h4>Temporary housing under the January notice</h4>
        <p>The January notice gives <strong>${displayNoticeDate(guidance.changingFamilyEnd)}</strong> as the end of this arrangement for the nine localities it names. It covers residents who relocated after 7 October 2023, were due back before 1 January 2026 and continued to receive Tkuma support for temporary housing.</p>
        <p>Ask the local authority for a residence certificate marked <bdi lang="he" dir="rtl">משפחה משתנה - 2026</bdi>. Submit it to your employer along with the declaration that you have no other permanent center of life.</p>`;
      return;
    }
    output.innerHTML = `<h4>Evacuation period under the June update</h4>
      <p>The published date is <strong>${displayNoticeDate(guidance.evacuationEnd)}</strong>. The June update applies that date to 2026 residence certificates already issued for this locality.</p>
      <p>Check that you qualified as a resident of the locality in 2023, 2024 and 2025. Give payroll your local authority’s 2026 Form 1312A and the separate evacuation declaration confirming you have no other permanent center of life.</p>
      ${guidance.delayedReturnSupportEnd ? `<h4>If you stayed away after that date</h4><p>If you did not return by the published date and continued to receive Tkuma support or other temporary housing assistance, ask for a residence certificate marked <bdi lang="he" dir="rtl">משפחה משתהה - 2026</bdi>. The June notice cites <strong>${displayNoticeDate(guidance.delayedReturnSupportEnd)}</strong> as the Tkuma arrangement’s end date.</p>` : ''}`;
  });
}

function bindLocalityScore() {
 const panel = document.createElement('details');
 panel.className = 'explainer';
 panel.id = localitySubroutes.score;
 const options = Array.from({length:10}, (_, i) => `<option>${i + 1}</option>`).join('');
 panel.innerHTML = `<summary>How a locality’s base rate is set · §11(a)–(b)</summary>
  <div class="work-relief-body">
   <p>The law assigns up to 100 points using three factors. Try the official clusters and border status, or change the inputs to see what moves a locality into a different base band.</p>
   <form id="localityScoreForm" class="relief-form">
    <label><strong>Socioeconomic cluster</strong><select name="socioeconomic" required><option value="">Choose a cluster</option>${options}</select></label>
    <label><strong>Peripherality cluster</strong><select name="peripherality" required><option value="">Choose a cluster</option>${options}</select></label>
    <label><strong>Near a border under §11(a)</strong><select name="border" required><option value="">Choose border status</option><option value="yes">Yes</option><option value="no">No</option></select></label>
    <p class="field-help">For a real locality, use Central Bureau of Statistics data known by 31 December before the tax year. In a regional council, use the lower of the locality’s and council’s cluster numbers for each measure.</p>
    <button type="submit" class="primary">Show the score →</button>
   </form>
   <div id="localityScoreResult" aria-live="polite"></div>
   <h4>What else the ordinary route requires in 2026</h4>
   <p>The locality must satisfy all five conditions as of 31 December 2025. The score above addresses the last one.</p>
   <ul>
    <li>Meet the statutory border or map-coordinate condition. Localities covered by the separate Eilat credit are excluded.</li>
    <li>Have fewer than 100,000 residents based on official statistics. Exactly 100,000 falls outside this condition.</li>
    <li>Be in socioeconomic cluster 8 or lower, unless it qualifies as near a border under §11(a).</li>
    <li>Have been lawfully established.</li>
    <li>Reach at least 25 points after rounding.</li>
   </ul>
   <p class="field-help">Use the published locality list to check the actual rate and ceiling. The Tax Authority identifies Ashkelon’s addition in 2026 under the separate Tekuma provision.</p>
   <h4>Why a published rate can be higher</h4>
   <p>Section 11(b)(3A) adds six percentage points for a qualifying urban Negev locality. It also increases the income ceiling, with a larger increase for socioeconomic cluster 3 or below. For certain northern border localities, the law adds two percentage points. A qualifying urban locality directly adjacent to the northern border can also receive a six-point supplement. The ceiling increases are indexed.</p>
   <p>For example, the 2026 payroll booklet lists Dimona at <strong>18% up to ₪245,400</strong> and Kiryat Shmona at <strong>20% up to ₪259,920</strong>. Use the published row for the relevant year and check which statutory route applies.</p>
   <div class="inline-actions"><a href="https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=28" target="_blank" rel="noopener">Read §11 and its scoring tables ↗</a><a href="${TEKUMA_LAW}" target="_blank" rel="noopener">Read the enacted population change ↗</a><a href="${BOOKLET}" target="_blank" rel="noopener">2026 Tax Authority payroll booklet ↗</a></div>
  </div>`;
 $('localityForm').before(panel);
 const form = $('localityScoreForm'), result = $('localityScoreResult');
 form.addEventListener('input', () => result.replaceChildren());
 form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  const r = scoreLocality({socioeconomicCluster:Number(fields.get('socioeconomic')),
   peripheralityCluster:Number(fields.get('peripherality')), nearBorder:fields.get('border') === 'yes'});
  const components = [['Socioeconomic', r.socioeconomic, 35], ['Peripherality', r.peripherality, 40], ['Border proximity', r.border, 25]];
  result.innerHTML = `<h4>${r.unrounded} points rounds to ${r.score}</h4>
   ${components.map(([label, earned, max]) => `<p><strong>${label}</strong> · ${earned} / ${max} <meter aria-label="${label} points" min="0" max="${max}" value="${earned}"></meter></p>`).join('')}
   <p>${r.rate === null ? 'The score is below the ordinary threshold of 25 points.' : `Ordinary base band for 2024–2026: <strong>${r.rate}%</strong> on eligible annual income up to <strong>${fmt(r.ceiling)}</strong>.`}</p>`;
 });
}

function bindTekumaCredit() {
 const panel = document.createElement('details');
 panel.className = 'explainer';
 panel.id = localitySubroutes.tekuma;
 panel.innerHTML = `<summary>Compare 2026 Tekuma and ordinary locality credits</summary>
  <div class="work-relief-body">
   <p>For a verified full-year resident of a locality covered by §11(b2). This comparison covers the Tekuma route alone or alongside an ordinary score-based credit. If a special locality supplement applies, verify that route separately.</p>
   <form id="tekumaCreditForm" class="relief-form">
    <label><strong>Verified ordinary credit status</strong><select name="ordinary" required><option value="">Choose a status</option><option value="none">No ordinary §11(b) credit</option><option value="25">25–49 points · 7%</option><option value="50">50–59 points · 10%</option><option value="60">60–100 points · 12%</option></select></label>
    <label><strong>Eligible annual taxable income (₪)</strong><input name="income" type="number" min="0" max="1000000000" step="any" required></label>
    <label><strong>Tax available on that income (₪)</strong><input name="tax" type="number" min="0" max="1000000000" step="any" required></label>
    <label><input type="checkbox" name="scope" required> I verified my full-year residence, the locality’s Tekuma status, and the ordinary credit status or band.</label>
    <button type="submit" class="primary">Compare the credits →</button>
   </form>
   <div id="tekumaCreditResult" aria-live="polite"></div>
   <p class="field-help">You can use one applicable credit. If the payroll table and law give different figures, verify which amount applies before using it for payroll or filing.</p>
   <div class="inline-actions"><a href="${TEKUMA_LAW}" target="_blank" rel="noopener">Enacted law · Official Gazette ↗</a><a href="${BOOKLET}" target="_blank" rel="noopener">2026 payroll booklet ↗</a></div>
  </div>`;
 $('localityForm').before(panel);
 const form = $('tekumaCreditForm'), result = $('tekumaCreditResult');
 form.addEventListener('input', event => {
  if (event.target.name !== 'scope') form.elements.scope.checked = false;
  result.replaceChildren();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  const ordinary = fields.get('ordinary');
  try {
   const r = compareTekumaCredit({
    ordinaryScore: ordinary === 'none' ? null : Number(ordinary),
    eligibleIncome: Number(fields.get('income')),
    availableTax: Number(fields.get('tax')),
    scopeVerified: fields.has('scope'),
   });
   const card = (title, row) => `<div><span>${title}</span><strong>${fmt(row.used)} usable</strong><small>${row.rate}% on up to ${fmt(row.ceiling)} · ${fmt(row.potential)} before the tax limit</small></div>`;
   result.innerHTML = `<div class="relief-result-pair">${card('Tekuma · §11(b2)',r.tekuma)}${r.ordinary ? card('Ordinary · §11(b)',r.ordinary) : ''}</div>`;
  } catch (error) {
   result.textContent = error.message;
  }
 });
}

function bindMixedCityCredit() {
 const panel = document.createElement('details');
 panel.className = 'explainer';
 panel.id = localitySubroutes['mixed-city'];
 panel.innerHTML = `<summary>2026 mixed-city locality credit · §11(b3)</summary>
  <div class="work-relief-body">
   <p>The temporary law covers full-year residents of a city or local council that meets both tests. Its peripherality cluster must be 5 or lower. Its Jewish or non-Jewish share must fall within the statutory 35%–55% range in the applicable Central Bureau of Statistics publications.</p>
   <p>The April 2026 Tax Authority booklet identifies Nof HaGalil as added under this provision. Check the official row and applicable law for your city and year. If you moved during the year, verify the applicable route before using a residence fraction.</p>
   <form id="mixedCityCreditForm" class="relief-form">
    <label><strong>Eligible annual taxable income from personal exertion (₪)</strong><input name="income" type="number" min="0" max="1000000000" step="any" required></label>
    <label><strong>Tax available on that income (₪)</strong><input name="tax" type="number" min="0" max="1000000000" step="any" required></label>
    <label><strong>Usable amount of another verified §11 credit (₪) · optional</strong><input name="alternative" type="number" min="0" max="1000000000" step="any"></label>
    <label><input type="checkbox" name="scope" required> I verified full-year residence in a qualifying mixed city for 2026 and checked the income and credit amounts I entered.</label>
    <div class="inline-actions"><button type="submit" class="primary">Calculate the mixed-city credit →</button><button type="reset" class="secondary">Clear</button></div>
   </form>
   <div id="mixedCityCreditResult" aria-live="polite"></div>
   <div class="inline-actions"><a href="https://fs.knesset.gov.il/25/law/25_lsr_12224234.pdf#page=2" target="_blank" rel="noopener">Enacted law · Official Gazette ↗</a><a href="${BOOKLET}" target="_blank" rel="noopener">2026 Tax Authority payroll booklet ↗</a></div>
  </div>`;
 $('localityForm').before(panel);
 const form = $('mixedCityCreditForm'), result = $('mixedCityCreditResult');
 form.addEventListener('input', event => {
  if (event.target.name !== 'scope') form.elements.scope.checked = false;
  result.replaceChildren();
 });
 form.addEventListener('reset', () => result.replaceChildren());
 form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  try {
   const alternative = fields.get('alternative');
   const r = mixedCityCredit({
    eligibleIncome:Number(fields.get('income')), availableTax:Number(fields.get('tax')),
    alternativeCredit:alternative === '' ? null : Number(alternative), fullYearVerified:fields.has('scope'),
   });
   result.innerHTML = creditResult(r, 'Mixed-city locality credit', `
    <p>12% × ${fmt(r.eligibleBase)} of eligible annual income, using the ${fmt(r.ceiling)} ceiling.</p>
    ${r.alternativeCredit === null ? '' : `<p>The other verified credit you entered is <strong>${fmt(r.alternativeCredit)}</strong>. Choose one applicable §11 credit for the year.</p>`}`);
  } catch (error) {
   result.textContent = error.message;
  }
 });
}

function bindEilatCredit() {
 const panel = document.createElement('details');
 panel.className = 'explainer';
 panel.id = localitySubroutes.eilat;
 panel.innerHTML = `<summary>Eilat resident income-tax credit · אילת</summary>
  <div class="work-relief-body">
   <p>Eilat has its own credit under §11 of the Eilat Free Trade Zone Law. To qualify, you must be a resident of Eilat and have taxable income from personal exertion produced in Eilat or the Hevel Eilot area.</p>
   <form id="eilatCreditForm" class="relief-form">
    <label><strong>Tax year</strong><select name="year"><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></label>
    <label><strong>Qualifying months in that tax year</strong><input name="months" type="number" min="1" max="12" value="12" required></label>
    <p class="field-help">For a move into or out of Eilat, confirm at least 12 consecutive months of residence, even if they span two tax years. Use the qualifying months for the claim year only.</p>
    <label><strong>Verified qualifying annual taxable income (₪)</strong><input name="income" type="number" min="0" max="1000000000" step="any" required></label>
    <label><strong>Verified tax available on that income for the claim period (₪)</strong><input name="tax" type="number" min="0" max="1000000000" step="any" required></label>
    <p class="field-help">Use the verified tax on the qualifying income at the top of your income-tax bands. For work inside and outside the area, verify the income allocation before entering it.</p>
    <label><input name="scope" type="checkbox" required> I verified the residence period, qualifying income and available tax. I am treating the Eilat credit as the alternative to a credit under §11 of the Income Tax Ordinance.</label>
    <div class="inline-actions"><button type="submit" class="primary">Calculate Eilat credit →</button><button type="reset" class="secondary">Clear</button></div>
   </form>
   <div id="eilatCreditResult" aria-live="polite"></div>
   <div class="inline-actions"><a href="https://www.gov.il/he/pages/tax-return-application-guide?chapterIndex=6" target="_blank" rel="noopener">Tax Authority guidance and move-year example ↗</a><a href="${BOOKLET}" target="_blank" rel="noopener">2026 payroll booklet ↗</a><a href="./legal/evidence/followup-historical-worksource-eilat.pdf#page=6" target="_blank" rel="noopener">Read the law as quoted by the court ↗</a></div>
  </div>`;
 $('localityForm').before(panel);
 const form = $('eilatCreditForm'), result = $('eilatCreditResult');
 form.addEventListener('input', event => {
  if (event.target.name !== 'scope') form.elements.scope.checked = false;
  result.replaceChildren();
 });
 form.addEventListener('reset', () => result.replaceChildren());
 form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  try {
   const r = eilatResidentCredit({
    year: Number(fields.get('year')),
    residentMonths: Number(fields.get('months')),
    eligibleIncome: Number(fields.get('income')),
    availableTax: Number(fields.get('tax')),
    scopeVerified: fields.has('scope'),
   });
   result.innerHTML = creditResult(r, 'Eilat resident credit', `
    <p>${r.rate}% × ${fmt(r.eligibleBase)} of qualifying annual income (capped at ${fmt(r.ceiling)}) × ${r.residentMonths}/12.</p>
    ${r.year === 2023 ? `<a href="${ANNUAL_LIMITS_2023}" target="_blank" rel="noopener">2023 Tax Authority ceiling ↗</a>` : ''}`);
  } catch (error) {
   result.textContent = error.message;
  }
 });
}

function bindSpecialSalaryCredit() {
 const panel = document.createElement('details');
 panel.className = 'explainer';
 panel.id = localitySubroutes['special-salary'];
 panel.innerHTML = `<summary>Special salary credit for security personnel · §11(c)</summary>
  <div class="work-relief-body">
   <p>Qualifying special salary includes a Level A activity supplement paid for at least three consecutive months. Confirm the qualifying salary with payroll.</p>
   <form id="specialSalaryForm" class="relief-form">
    <label for="specialSalaryYear"><strong>Tax year</strong><select id="specialSalaryYear"><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></label>
    <label for="specialSalaryIncome"><strong>Verified qualifying special salary (₪)</strong><input id="specialSalaryIncome" type="number" min="0" max="1000000000" step="any" required></label>
    <label for="specialSalaryTax"><strong>Verified income tax available for this credit (₪)</strong><input id="specialSalaryTax" type="number" min="0" max="1000000000" step="any" required></label>
    <label for="specialSalaryLocality"><strong>Usable locality credit for the same full-year situation (₪) · optional</strong><input id="specialSalaryLocality" type="number" min="0" max="1000000000" step="any"></label>
    <p class="field-help">Enter an independently verified locality amount to compare the two choices for an overlapping full-year claim. For a move during the year, the Tax Authority describes how the credits can apply to separate periods.</p>
    <label><input id="specialSalaryScope" type="checkbox" required> I verified my qualifying status, salary and available tax, and checked the locality amount if I entered one.</label>
    <div class="inline-actions"><button type="submit" class="primary">Calculate special salary credit →</button><button type="reset" class="secondary">Clear</button></div>
   </form>
   <div id="specialSalaryResult" aria-live="polite"></div>
   <div class="inline-actions"><a href="#ordinance/${encodeURIComponent('סעיף_11')}">Read §11 →</a><a href="${BOOKLET}" target="_blank" rel="noopener">2026 payroll booklet ↗</a><a href="https://www.gov.il/BlobFolder/policy/inst-07-2025/he/IncomeTax_inst-07-2025.pdf#page=58" target="_blank" rel="noopener">Tax Authority · §10.12 ↗</a></div>
  </div>`;
 $('localityForm').before(panel);
 const form = $('specialSalaryForm'), result = $('specialSalaryResult');
 form.addEventListener('input', event => {
  if (event.target.id !== 'specialSalaryScope') $('specialSalaryScope').checked = false;
  result.replaceChildren();
 });
 form.addEventListener('reset', () => result.replaceChildren());
 form.addEventListener('submit', event => {
  event.preventDefault();
  try {
   const r = specialSalaryCredit({
    year: num('specialSalaryYear'),
    specialSalary: num('specialSalaryIncome'),
    availableTax: num('specialSalaryTax'),
    scopeVerified: $('specialSalaryScope').checked,
    fullYearLocalityCredit: $('specialSalaryLocality').value === '' ? null : num('specialSalaryLocality'),
   });
   const comparison = {
    locality: 'The locality credit is higher.',
    'special-salary': 'The special salary credit is higher.',
    equal: 'Both credits give the same usable amount.',
   }[r.betterOption];
   result.innerHTML = creditResult(r, 'Special salary credit', `
    <p>${r.rate}% × ${fmt(r.eligibleBase)} in special salary after the ${fmt(r.ceiling)} annual ceiling.</p>
    ${comparison ? `<p>Usable locality credit entered: <strong>${fmt(r.fullYearLocalityCredit)}</strong>. ${comparison} Choose one credit for overlapping periods.</p>` : ''}
    ${r.year === 2023 ? `<a href="${ANNUAL_LIMITS_2023}" target="_blank" rel="noopener">2023 Tax Authority ceiling ↗</a>` : ''}`);
  } catch (error) {
   result.textContent = error.message;
  }
 });
}

export function setWorkReliefMode(next='locality'){mode=next==='shift'?'shift':'locality';if(!$('workReliefWorkspace'))return;for(const key of ['locality','shift']){$(key+'ReliefPanel').hidden=mode!==key;document.querySelector(`[data-work-relief-mode="${key}"]`).setAttribute('aria-pressed',String(mode===key));}if(mode==='locality'&&$('workReliefWorkspace').open)loadLocalities();}

export function openWorkReliefRoute(route) {
 setWorkReliefMode(route);
 const workspace = $('workReliefWorkspace');
 workspace.open = true;
 const subroute = Object.hasOwn(localitySubroutes, route) ? $(localitySubroutes[route]) : null;
 if (subroute) subroute.open = true;
 return {container: subroute ?? workspace, focusTarget: subroute?.querySelector('summary') ?? $('workReliefTitle')};
}
const localityLoads=new Map();
const localityCounts={2023:481,2024:482,2025:485,2026:554};
const has2023Estimate = row => Boolean(row?.transition || (row?.annualPage && !row.sourceNote));
function fetchLocalityTable(year) {
 if (!localityLoads.has(year)) {
  localityLoads.set(year, fetch('./legal/localities-' + year + '.json').then(async response => {
   if (!response.ok) throw Error('Locality source data could not load.');
   const table = await response.json(), count = localityCounts[year];
   if (table.year !== year || table.rows?.length !== count || new Set(table.rows.map(row => row.id)).size !== count ||
    table.rows.some(row => !table.sources[row.source] || !Number.isInteger(row.rate) || !Number.isInteger(row.ceiling) ||
    !LOCALITY_BANDS_BY_YEAR[year].some(([rate, cap]) => rate === row.rate && cap === row.ceiling) ||
    (year === 2023 && (!table.sources.annual2023 || !Number.isInteger(row.annualPage))))) {
    throw Error('Locality source inventory validation failed.');
   }
   return table;
  }).catch(error => {
   localityLoads.delete(year);
   throw error;
  }));
 }
 return localityLoads.get(year);
}

function addLocalityHistory(row, selectedYear) {
 const guide = document.createElement('details');
 guide.innerHTML = `<summary>Compare published figures for 2023–2026</summary>
  <div aria-live="polite"></div>
  <p class="field-help">A missing match can reflect a spelling change or a different list. Check the actual tax year and any later instructions.</p>`;
 const output = guide.querySelector('div');
 let loading = false, complete = false;
 guide.addEventListener('toggle', async () => {
  if (!guide.open || loading || complete || !guide.isConnected) return;
  loading = true;
  output.textContent = 'Loading the published figures…';
  const years = [2023, 2024, 2025, 2026];
  const records = await Promise.allSettled(years.map(fetchLocalityTable));
  loading = false;
  complete = records.every(record => record.status === 'fulfilled');
  const entries = records.map((record, index) => {
   const year = years[index];
   if (record.status === 'rejected') return `<li><strong>${year}</strong> · Table unavailable</li>`;
   const table = record.value;
   const match = findLocalityHistoryRow(table.rows, row);
   if (!match) return `<li><strong>${year}</strong> · No matching row in the captured list</li>`;
   const source = table.sources[match.source];
   const review = localityRequiresRateReview(year, match.name) ? ' · verify rate and ceiling before use' : '';
   const band = `${match.rate}% up to ${fmt(match.ceiling)}`;
   const figures = match.transition
    ? `<strong>Full-year urban-locality route after the extension:</strong> ${band}. The original booklet’s second-period figure was ${match.transition.laterRate}% up to ${fmt(match.transition.laterCeiling)}. The May Tax Authority instruction confirms the extension took effect on 16 February, so the urban-locality rule applies throughout 2023. <a href="${URBAN_EXTENSION_2023}" target="_blank" rel="noopener">May instruction ↗</a>`
    : band;
   const notePage = year === 2023 ? FILING_NOTE_PAGES_2023[match.code] : null;
   const sourceNote = notePage
    ? ` · The payroll and filing guides mark this row with an asterisk. Ask the Tax Authority how it applies to your claim. <a href="${FILING_GUIDE_2023}#page=${notePage}" target="_blank" rel="noopener">Tax Authority filing guide · mirrored copy · p. ${notePage} ↗</a>`
    : '';
   const annualSource = year === 2023
    ? ` · <a href="${esc(table.sources.annual2023.url)}#page=${match.annualPage}" target="_blank" rel="noopener">Annual booklet · p. ${match.annualPage} ↗</a>` : '';
   return `<li><strong>${year}</strong>${year === selectedYear ? ' (selected year)' : ''} · ${figures}${review}${sourceNote}
    · <a href="${esc(source.url)}#page=${match.page}" target="_blank" rel="noopener">${esc(source.title)} · p. ${match.page} ↗</a>${annualSource}</li>`;
  });
  output.innerHTML = `<ul>${entries.join('')}</ul>${complete ? '' : '<p>Close and reopen this comparison to retry unavailable tables.</p>'}`;
 });
 $('localitySelection').append(guide);
 if (selectedYear === 2023) guide.open = true;
}

async function loadLocalities(){
 const year=num('localityYear');
 if(data?.year===year)return;
 data=null;
 $('localitySearch').disabled=true;
 $('localityLoadStatus').textContent='Loading the published table…';
 $('localityRetry').hidden=true;
 try{
  const table=await fetchLocalityTable(year);
  if(year!==num('localityYear'))return;
  data=table;$('localitySearch').disabled=false;
  $('localityLoadStatus').textContent = year === 2026
   ? 'April 2026 booklet and the corrected eastern list dated 2 August 2026.'
   : year === 2023
    ? 'Search the 2023 Tax Authority lists by name or code. Full-year estimates are available for 475 localities.'
    : 'Chapter H of the ' + year + ' Tax Authority payroll booklet. Check any later corrections that apply to your case.';
  renderLocalities();
 }catch{
  if(year!==num('localityYear'))return;
  $('localityLoadStatus').textContent='The captured list could not be loaded. Try again or use the official sources below.';
  $('localityRetry').hidden=false;
 }
}
function renderLocalities(){if(data?.year!==num('localityYear'))return;const q=$('localitySearch').value,rows=searchLocalities(data.rows,q),start=page*pageSize,shown=rows.slice(start,start+pageSize);$('localityRowCount').textContent=rows.length?`${rows.length} published ${rows.length===1?'row':'rows'} · showing ${start+1}–${start+shown.length}`:'No matching published row in these captures.';$('localityPrevious').disabled=page===0;$('localityNext').disabled=start+pageSize>=rows.length;$('localityRows').innerHTML=shown.length?shown.map(r=>`<button type="button" class="relief-locality-row" data-locality-id="${r.id}" aria-pressed="${selected?.id===r.id}"><span><strong lang="he" dir="rtl">${esc(r.name)}</strong><small>${r.source.startsWith('payroll')?data.year+' booklet · p.'+r.page:'Eastern list · 2 Aug · mirrored official document'}${r.code?' · code '+r.code:''}</small></span><span>${r.transition ? '<b>Urban extension</b>' : `<b>${r.rate}%</b><small>up to ${fmt(r.ceiling)}</small>`}</span></button>`).join(''):'<p class="field-help">Not finding a name does not prove ineligibility. Check the current official list, spelling, later instructions. <a href="#year-end/work-relief/eilat">Use the Eilat worksheet →</a></p>';$('localityBarkan').hidden=!searchLocalities(data.excluded,q).length||!q.trim();}
function selectLocality(row,{focus=true}={}){
 const rateReview = localityRequiresRateReview(data.year, row.name);
 if(pickSecond){
  if(row.id===selected?.id){$('localityStatus').textContent='Choose a different locality for the second period.';return;}
  $('localityUrbanElection').checked=false;
  secondLocality=row;pickSecond=false;$('localityLookup').open=false;
  $('localityLookupLabel').textContent='Change published row · '+selected.name;
  $('localitySecondName').textContent=row.name;$('localitySecondContinuity').checked=false;$('localityScope').checked=false;clearLocal();
  if (rateReview) showLocalityRateReview(row);
  else $('localitySecondMonths').focus();
  return;
 }
 if(row.id===secondLocality?.id){secondLocality=null;$('localitySecondName').textContent='No second locality selected';}
 selected=row;$('localityUrbanElection').checked=false;$('localityLookup').open=false;$('localityLookupLabel').textContent='Change published row · '+row.name;$('localitySelection').innerHTML=`<span class="eyebrow">SELECTED PUBLISHED ROW · ${data.year}</span><strong lang="he" dir="rtl">${esc(row.name)}</strong><span>${row.transition ? 'The May instruction applies the urban-locality route for the whole of 2023.' : `${row.rate}% · annual income ceiling ${fmt(row.ceiling)}`}</span><a href="${data.sources[row.source].url}#page=${row.page}" target="_blank" rel="noopener">${row.source.startsWith('payroll')?'Official booklet':'Official circular · third-party mirror'} · p.${row.page} ↗</a>`;$('calculateLocality').disabled=false;$('localityScope').checked=false;$('localityContinuity').checked=false;syncLocalityMonths();clearLocal();renderLocalities();
 addLocalityHistory(row, data.year);
 syncHistoricalLocalityView();
 if (data.year === 2023 && !has2023Estimate(row)) {
  $('localitySelection').querySelector('summary').focus();
  return;
 }
 if(focus && !rateReview)$('localityIncome').focus();
}
function showLocalityRateReview(row) {
 $('localityStatus').innerHTML = `<strong>Rate review for <bdi lang="he">${esc(row.name)}</bdi>.</strong> The April payroll booklet lists 14% up to ₪213,240. Section 11(b2) sets a 14% maximum and a ₪180,000 ceiling for the Tekuma route. The provision requires choosing one credit if another §11 route also applies. Verify the applicable figures with the assessing officer before using this row in an estimate. <a href="${BOOKLET}#page=${row.page}" target="_blank" rel="noopener">Payroll row ↗</a> · <a href="https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=31" target="_blank" rel="noopener">Section 11(b2) ↗</a> · <a href="#year-end/work-relief/tekuma">Compare the statutory routes →</a>`;
 $('calculateLocality').disabled = true;
}
function clearLocal(){
 localResult=null;document.dispatchEvent(new CustomEvent('mas:locality-source-changed'));
 $('localityResult').hidden=true;$('localityPlaceholder').hidden=num('localityYear')===2023;
 const urbanElection = $('localityUrbanElection');
 const cessation = $('localityCessation').checked;
 const moving = !cessation && $('localityTwoTowns').checked;
 const needsElection = num('localityYear') === 2023 && !cessation &&
  ((selected?.transition && (moving || num('localityMonths') < 12)) || (moving && secondLocality?.transition));
 urbanElection.disabled = !needsElection;
 urbanElection.required = Boolean(needsElection);
 $('localityUrbanElectionRow').hidden = !needsElection;
 if (!needsElection) urbanElection.checked = false;
 if (num('localityYear') === 2023) {
  $('calculateLocality').disabled = !cessation && !has2023Estimate(selected);
  $('localityStatus').textContent = cessation
   ? 'Verify the actual year the locality lost eligibility, the prior-year score and full-year residence.'
   : 'Confirm qualifying residence, taxable income and available tax. If you moved, verify that a §11(b) credit covered by the move-year rule applies to each period.';
  return;
 }
 const row = !$('localityCessation').checked && [selected, $('localityTwoTowns').checked && secondLocality]
   .find(item => item && localityRequiresRateReview(data?.year, item.name));
 $('calculateLocality').disabled = !$('localityCessation').checked && !selected;
 if (row) {
  showLocalityRateReview(row);
  return;
 }
 const fullYearRoute = !$('localityCessation').checked && localityFullYearRoute(data?.year, selected);
 if (fullYearRoute) {
  $('localityStatus').textContent = `This row uses the ${fullYearRoute}. Verify full-year residence and choose one credit if another §11 credit also applies. For a move-year claim, confirm the applicable route.`;
  if (selected.source === 'eastAugust2026') {
   $('localityStatus').insertAdjacentHTML('beforeend', ' Submit Form 1312 and proof of residence to the local authority, then give payroll the signed 1312A. <a href="https://www.gov.il/he/service/itc1312" target="_blank" rel="noopener">Residence-certificate service ↗</a>');
  } else if (selected.rate === 20 && selected.ceiling === 267840) {
   $('localityStatus').insertAdjacentHTML('beforeend', ` The southern provision runs through 2029. Use the published ceiling for the year of the claim. <a href="${TEKUMA_LAW}" target="_blank" rel="noopener">Read the enacted extension · Official Gazette ↗</a> · <a href="#year-end/work-relief/evacuation">Check the 2026 evacuation instructions →</a>`);
  }
  return;
 }
 $('localityStatus').textContent='Select the applicable published row, verify the scope and records, then calculate. Edits clear earlier results and downloads.';
}
function clearShift(){shiftResult=null;document.dispatchEvent(new CustomEvent('mas:shift-source-changed'));$('shiftResult').hidden=true;$('shiftPlaceholder').hidden=false;$('shiftStatus').textContent='Review annual records for one qualifying employer and confirm the scope. Edits clear earlier results and downloads.';}
const num=id=>$(id).value===''?NaN:Number($(id).value);
function creditResult(r,heading,details){return `<span class="eyebrow">${r.year} · INDEPENDENT CREDIT COMPONENT</span><h4>${heading}</h4><div class="relief-used"><strong>${fmt(r.used)}</strong><span>credit usable within the entered tax capacity</span></div><div class="relief-result-pair"><div><span>Nominal credit</span><strong>${fmt(r.potential)}</strong></div><div><span>Unused for lack of entered tax</span><strong>${fmt(r.unused)}</strong></div></div>${r.potential>0?`<div class="relief-credit-bar" role="img" aria-label="Usable credit ${esc(fmt(r.used))}; unused credit ${esc(fmt(r.unused))}"><span style="width:${100*r.used/r.potential}%"></span><i style="width:${100*r.unused/r.potential}%"></i></div>`:''}<p class="field-help">Green: usable component. Gold: unused nominal credit. Unused credit is not a refund or a carry-forward created by this tool.</p>${details}<p class="relief-tax-remainder">Entered tax capacity ${fmt(r.availableTax)} − used credit ${fmt(r.used)} = <strong>${fmt(r.remainingTaxComponent)}</strong> remaining within that entered component.</p><p class="notice">This is not final annual tax, an approved payroll change or a refund. Tax withheld, other income, exemptions, credit ordering and the full assessment are not reconciled here. Do not add separate tool outputs without coordinating their income and tax limits.</p>`;}
function syncLocalityMonths(){
 const cessation=$('localityCessation').checked;
 const moving=!cessation&&$('localityTwoTowns').checked;const partial=!cessation&&(moving||num('localityMonths')<12),confirmation=$('localityContinuity');
 $('localityContinuityRow').hidden=!partial;
 confirmation.disabled=!partial;
 confirmation.required=partial;
 if(!partial)confirmation.checked=false;
 $('localitySecondFields').hidden=!moving;
 $('localityResidenceFields').hidden=cessation;
 $('localityMonths').disabled=cessation;
 $('localityCessationFields').hidden=!cessation;
 for(const id of ['localityCessationYear','localityPriorScore','localityCessationEvidence'])$(id).disabled=!cessation;
 const following=cessation&&num('localityYear')===num('localityCessationYear')+1;
 $('localityRestorationRow').hidden=!following;
 $('localityNotRestored').disabled=!following;
 $('localityNotRestored').required=following;
 $('calculateLocality').disabled=!cessation&&!selected;
 const second=$('localitySecondContinuity');second.required=moving;second.disabled=!moving;
 $('localitySecondMonths').disabled=!moving;
 if(!moving){
  if(pickSecond&&selected)$('localityLookupLabel').textContent='Change published row · '+selected.name;
  pickSecond=false;second.checked=false;
 }
}
function syncHistoricalLocalityView(){
 const historical = num('localityYear') === 2023;
 const referenceOnly = historical && !$('localityCessation').checked && !has2023Estimate(selected);
 $('localityHistoricalNote').hidden = !historical;
 $('localityEstimateFields').hidden = referenceOnly;
 $('localityEstimateFields').disabled = referenceOnly;
 $('localityCessationYear').min = historical ? '2022' : '2023';
 $('localityPlaceholder').hidden = historical;
}
const locality2023Source = row => row.transition ? URBAN_EXTENSION_2023 : data.sources.annual2023.url + '#page=' + row.annualPage;
const localityResultLink = () => data.year === 2023
 ? `<a href="${FILING_GUIDE_2023}#page=70" target="_blank" rel="noopener">2023 filing guide · mirrored copy ↗</a>`
 : '<a href="#year-end/reconcile">Open annual ledger →</a>';
function renderLocalResult(){try{
 if($('localityCessation').checked){
  const inputs={year:num('localityYear'),cessationYear:num('localityCessationYear'),priorScore:num('localityPriorScore'),eligibleIncome:num('localityIncome'),availableTax:num('localityTax'),scopeVerified:$('localityScope').checked,cessationVerified:$('localityCessationEvidence').checked,fullYearsVerified:$('localityCessationEvidence').checked,restoredInFollowingYear:$('localityNotRestored').checked?false:undefined};
  const result=localityCessationCredit(inputs);
  localResult={...result,inputs:{...inputs,localityName:'Cessation credit'}};
  const source = result.year === 2023
   ? `<a href="${ANNUAL_LIMITS_2023}" target="_blank" rel="noopener">2023 Tax Authority credit bands ↗</a>`
   : '<a href="#year-end/reconcile">Open annual ledger →</a>';
  $('localityResultBody').innerHTML=creditResult(result,'Credit after a locality loses eligibility',`<p>Official total score from ${result.scoreYear} · <b>${result.priorScore}</b>. The ${result.year} calculation applies ${result.rate}% to eligible annual income up to ${fmt(result.ceiling)}.</p>${source}`);
  $('localityResult').hidden=false;$('localityPlaceholder').hidden=true;$('localityStatus').textContent='The cessation credit uses full-year residence and the prior-year score.';return;
 }
 if (num('localityYear') === 2023 && !has2023Estimate(selected)) return;

 const reviewRow = [selected, $('localityTwoTowns').checked && secondLocality]
   .find(row => row && localityRequiresRateReview(data?.year, row.name));
 if (reviewRow) {
  showLocalityRateReview(reviewRow);
  return;
 }

 const movingBetweenLocalities = $('localityTwoTowns').checked;
 if (data.year === 2023 && movingBetweenLocalities && secondLocality && !has2023Estimate(secondLocality)) {
  throw Error('The second locality has an unresolved source note. Confirm the applicable rule with the Tax Authority.');
 }
 const fullYearRoute = localityMoveReview(data.year, selected, num('localityMonths'), movingBetweenLocalities ? secondLocality : null);
 if (fullYearRoute) {
  $('localityStatus').textContent = `This worksheet uses the ${fullYearRoute} for full-year residence. Verify the legal route for your move-year claim before using those published figures for part of the year.`;
  return;
 }

 if($('localityTwoTowns').checked){
  if(!secondLocality)throw Error('Choose the second eligible locality from the published table.');
  const periods=[[selected,'localityMonths','localityContinuity'],[secondLocality,'localitySecondMonths','localitySecondContinuity']].map(([row,months,continuity])=>({localityId:row.id,localityName:row.name,rate:row.rate,ceiling:row.ceiling,residentMonths:num(months),continuousResidenceVerified:$(continuity).checked,urbanElectionVerified:$('localityUrbanElection').checked}));
  const inputs={year:data.year,eligibleIncome:num('localityIncome'),availableTax:num('localityTax'),scopeVerified:$('localityScope').checked,allocationVerified:true,periods};
  const result=localityMoveCredit(inputs);localResult={...result,inputs};
  const lines=result.periods.map(row=>`<div><span lang="he" dir="rtl">${esc(row.localityName)}</span><strong>${fmt(row.potential)}</strong><small>${fmt(row.eligibleBase)} × ${row.rate}% × ${row.residentMonths}/12</small></div>`).join('');
  $('localityResultBody').innerHTML=creditResult(result,'Credit for two residence periods',`<div class="relief-result-pair">${lines}</div>${localityResultLink()}`);
  $('localityResult').hidden=false;$('localityPlaceholder').hidden=true;$('localityStatus').textContent='Both residence periods now share one limit on the available tax.';return;
 }
 const r=localityCredit({year:data.year,rate:selected.rate,ceiling:selected.ceiling,eligibleIncome:num('localityIncome'),availableTax:num('localityTax'),residentMonths:num('localityMonths'),continuousResidenceVerified:$('localityContinuity').checked,urbanElectionVerified:$('localityUrbanElection').checked,scopeVerified:$('localityScope').checked});localResult={...r,locality:{...selected}};$('localityResultBody').innerHTML=creditResult(r,`Published row: <span lang="he" dir="rtl">${esc(selected.name)}</span>`,`<div class="relief-equation"><span>Eligible taxable income<br><b>${fmt(r.eligibleIncome)}</b></span><i>↓ capped at ${fmt(r.ceiling)}</i><span>Credit base<br><b>${fmt(r.eligibleBase)}</b></span><i>× ${r.rate}%${r.residentMonths<12?` × ${r.residentMonths}/12`:``}</i><span>Nominal credit<br><b>${fmt(r.potential)}</b></span></div><p class="field-help">Income above the selected ceiling: ${fmt(r.incomeAboveCeiling)}. ${r.residentMonths<12?`Full-year nominal credit ${fmt(r.fullYearPotential)} × ${r.residentMonths}/12 for the verified months.`:`Full-year residence uses the entire annual credit.`}</p>${data.year === 2023 ? `<a href="${esc(locality2023Source(selected))}" target="_blank" rel="noopener">2023 published rate and ceiling ↗</a> · ${localityResultLink()}` : localityResultLink()}`);$('localityResult').hidden=false;$('localityPlaceholder').hidden=true;$('localityStatus').textContent='Calculated from your confirmed inputs. Recheck the actual approval and later instructions before using any amount.';}catch(e){clearLocal();$('localityStatus').textContent=e.message;}}
function renderShiftResult(){try{const r=shiftCredit({year:num('shiftYear'),totalEmployerIncome:num('shiftTotal'),qualifyingShiftIncome:num('shiftIncome'),availableTax:num('shiftTax'),scopeVerified:$('shiftScope').checked});shiftResult=r;$('shiftResultBody').innerHTML=creditResult(r,'Qualifying shift-work component',`<div class="relief-equation"><span>Qualifying shift portion<br><b>${fmt(r.qualifyingShiftIncome)}</b></span><i>− employer income above ${fmt(r.incomeCeiling)}: ${fmt(r.excessEmployerIncome)}</i><span>Eligible shift base, at least zero<br><b>${fmt(r.eligibleBase)}</b></span><i>× 15% · then credit ceiling ${fmt(r.creditCeiling)}</i><span>Nominal credit<br><b>${fmt(r.potential)}</b></span></div><div class="relief-result-pair"><div><span>Shift income excluded by income ceiling</span><strong>${fmt(r.excludedShiftIncome)}</strong></div><div><span>Credit removed by annual credit ceiling</span><strong>${fmt(r.creditCeilingReduction)}</strong></div></div><p class="field-help">Total relevant income from this employer: ${fmt(r.totalEmployerIncome)}. The qualifying shift slice is treated as the highest slice, as section 10(c) requires.</p>${r.year === 2023 ? `<p class="field-help">The Tax Authority published ₪138,480 for 2023. The statutory rounding cross-check rules out the ₪138,840 annotation in the captured reading copy. <a href="#ordinance/סעיף_10">See the source comparison</a>.</p><a href="${shiftPayrollGuide(2023)}" target="_blank" rel="noopener">2023 Tax Authority limits ↗</a>` : r.year===2022 ? `<a href="${shiftPayrollGuide(2022)}" target="_blank" rel="noopener">2022 Tax Authority limits ↗</a>` : `<a href="#year-end/reconcile">Open annual ledger →</a>`}`);$('shiftResult').hidden=false;$('shiftPlaceholder').hidden=true;$('shiftStatus').textContent='Calculated from your confirmed annual inputs for one employer. Eligibility and payroll implementation require the actual records and approval process.';}catch(e){clearShift();$('shiftStatus').textContent=e.message;}}
function download(name,rows){const url=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function localExport(){if(!localResult)return;const r=localResult;
 if(r.year===2023 && r.locality){
  const source = locality2023Source(r.locality);
  download('MAS-2023-locality-credit.csv',[
   ['Locality',r.locality.name],['Official code',r.locality.code],['Tax year',r.year],
   ['Eligible annual income',r.eligibleIncome],['Rate percent',r.rate],['Annual ceiling',r.ceiling],['Verified residence months',r.residentMonths],
   ['Nominal credit',r.potential],['Available tax',r.availableTax],['Usable credit',r.used],
   ['Tax Authority source',source],
   ...(r.locality.transition && r.residentMonths < 12 ? [['Urban credit election','Verified by user']] : []),
  ]);
  return;
 }
 if(r.cessationYear!==undefined){
  download('MAS-'+r.year+'-locality-cessation.csv',Object.entries(r).filter(([,value])=>typeof value==='number'));return;
 }
 if(r.inputs){download('MAS-'+r.year+'-locality-move.csv',[['Tax year',r.year],['Eligible annual income',r.eligibleIncome],['Shared tax capacity',r.availableTax],['Combined nominal credit',r.potential],['Usable credit',r.used],['Tax Authority instructions',r.year === 2023 ? FILING_GUIDE_2023 + '#page=70' : 'https://www.gov.il/BlobFolder/policy/inst-07-2025/he/IncomeTax_inst-07-2025.pdf#page=58'], ...(r.year === 2023 && r.periods.some(p=>p.rate===12&&p.ceiling===180000) ? [['Urban credit election','Verified by user'],['May extension instruction',URBAN_EXTENSION_2023]] : []),['Locality','Source row','Months','Rate percent','Annual ceiling','Nominal credit'],...r.periods.map(p=>[p.localityName,p.localityId,p.residentMonths,p.rate,p.ceiling,p.potential])]);return;}
 const s=data.sources[r.locality.source];download('MAS-'+r.year+'-locality-component.csv',[['MAS locality credit component',r.year],['Published locality',r.locality.name],['Source row',r.locality.id],['Published code',r.locality.code??'not supplied by this source'],['Rate percent',String(r.rate)],['Annual income ceiling',String(r.ceiling)],['Eligible taxable personal-exertion income',String(r.eligibleIncome)],['Credit base unrounded',String(r.eligibleBase)],['Verified residence months',String(r.residentMonths)],['Full-year nominal credit unrounded',String(r.fullYearPotential)],['Prorated nominal credit unrounded',String(r.potential)],['Verified entered tax capacity',String(r.availableTax)],['Usable credit unrounded',String(r.used)],['Unused nominal credit unrounded',String(r.unused)],['Remaining entered tax component unrounded',String(r.remainingTaxComponent)],['Final tax','not determined'],['Refund','not determined'],['Scope','One independently verified locality; uses the verified month count and annual eligible income. Allocation between two qualifying localities, evacuation, Eilat and special-service treatment require separate review.'],['Source title',s.title],['Hosting',s.hosting],['Source',s.url+'#page='+r.locality.page]]);}
function shiftExport(){if(!shiftResult)return;const r=shiftResult;download(`MAS-${r.year}-shift-component.csv`,[['MAS shift credit component',r.year],...Object.entries(r).filter(([,v])=>typeof v==='number').map(([k,v])=>[k,String(v)]),['Final tax','not determined'],['Refund','not determined'],['Scope','Verified qualifying annual records for one employer; no work/factory/payment classification, multiple-employer coordination, payroll adjustment or final assessment'],['Official amounts',shiftPayrollGuide(r.year)],['Law','Section 10, especially income-ceiling allocation in 10(c)']]);}
const field=(id,label,help)=>`<label for="${id}">${label}</label><input id="${id}" type="number" min="0" max="1000000000" step="any" required inputmode="decimal" value="0"><p class="field-help">${help}</p>`;
export function bindWorkReliefWorkspace(){if($('workReliefWorkspace'))return;const host=document.createElement('details');host.className='explainer work-relief-workspace';host.id='workReliefWorkspace';host.innerHTML=`<summary><div><span class="eyebrow">LOCALITY & SHIFT WORK</span><strong>Find the rule behind an extra credit.</strong></div><span>＋</span></summary><div class="work-relief-body"><div class="work-relief-intro"><span class="eyebrow">סעיפים 10–11 · FROM A RULE TO A COMPONENT</span><h3 id="workReliefTitle" tabindex="-1">A credit can reduce tax. Its conditions come first.</h3><p>Look up a published locality row or trace the qualifying shift-income slice. These annual components use separately verified records and tax capacity; they do not change your salary estimate.</p></div><div class="relief-switch" aria-label="Choose a work-relief component"><button type="button" data-work-relief-mode="locality" aria-pressed="true">01 / Locality credit</button><button type="button" data-work-relief-mode="shift" aria-pressed="false">02 / Shift-work credit</button></div><section id="localityReliefPanel" aria-labelledby="localityReliefTitle"><h4 id="localityReliefTitle">Find the locality, then verify your entitlement.</h4><p class="field-help">תושבות · Your center of life, qualifying residence period and actual 1312A certificate matter. A published row does not establish personal eligibility.</p><details class="card relief-lookup" id="localityLookup" open><summary id="localityLookupLabel">Browse the published locality rows</summary><div><label for="localitySearch">Search a Hebrew name, published code or common English alias</label><input id="localitySearch" type="search" placeholder="Try אשקלון, Nof HaGalil or 3793" disabled autocomplete="off"><p id="localityLoadStatus" class="field-help" role="status">Open this workspace to load the captured tables.</p><button type="button" class="subtle" id="localityRetry" hidden>Try loading the list again</button><p class="notice amber" id="localityBarkan" hidden>Barkan / ברקן: removed from the eastern-locality route by the 21 July correction. Do not use the superseded 9 July row. <a href="https://www.capitax.co.il/Attachments/21072026.pdf" target="_blank" rel="noopener">Official circular · mirrored copy ↗</a></p><div class="relief-list-heading"><span id="localityRowCount" role="status" aria-live="polite"></span><div><button type="button" class="subtle" id="localityPrevious" disabled>← Previous</button><button type="button" class="subtle" id="localityNext" disabled>Next →</button></div></div><div id="localityRows" class="relief-localities" aria-label="Published locality rows"></div></div></details><div class="relief-examples"><span>Constructed 2026 examples · confirm before calculating</span><button type="button" class="subtle" data-locality-example="ashkelon">Ashkelon · tax limit</button><button type="button" class="subtle" data-locality-example="nof">Nof HaGalil · income limit</button></div><div class="work-relief-layout"><form id="localityForm" class="card work-relief-input"><h4>Locality credit</h4><label for="localityYear">Tax year</label><select id="localityYear"><option value="2026">2026</option><option value="2025">2025</option><option value="2024">2024</option><option value="2023">2023</option></select><p id="localityHistoricalNote" class="field-help" hidden>For 2023, full-year estimates are available for 475 localities. If you moved, estimates are available for 420 localities, including qualifying §11(b) supplements and verified urban elections. Confirm the 12-consecutive-month requirement for each locality you claim. Six asterisked rows are available for reference.</p><div id="localitySelection" class="relief-selection"><p>Select the applicable row above. Its published rate and ceiling will appear here.</p></div><label class="check" id="localityCessationRow"><input id="localityCessation" type="checkbox"> The locality lost its eligible status</label><fieldset id="localityEstimateFields" style="border:0;padding:0;margin:0;min-inline-size:0">${field('localityIncome','Verified eligible taxable personal-exertion income (₪)','Annual income after the relevant verified deductions/exemptions. This is not automatically gross salary or all household receipts.')}${field('localityTax','Verified tax available on that income for this credit (₪)','Use tax attributable to the eligible income after the other adjustments you have independently verified. This tool does not determine credit priority or attribution.')}<fieldset id="localityPeriodFields" style="border:0;padding:0;margin:0;min-inline-size:0"><div id="localityCessationFields" hidden><p class="field-help">For an officially confirmed cessation under section 11(b)(4A), use the locality’s official score from the year before eligibility ended. Check the official notice or assessment record for the actual loss year. For Meitar, the court identified 2021 as the loss year and approved a separate arrangement for some residents who arrived in 2021 or 2022. <a href="https://www.gov.il/BlobFolder/legalinfo/law1140-23/he/LegalInformation_kesher_1140-23.pdf#page=5" target="_blank" rel="noopener">Meitar judgment ↗</a> · <a href="#year-end/work-relief/meitar">Open the Meitar worksheet →</a></p><label for="localityCessationYear">Year eligibility ended</label><input id="localityCessationYear" type="number" min="2023" max="2026" value="2026" required disabled><label for="localityPriorScore">Official score in the year before cessation</label><input id="localityPriorScore" type="number" min="25" max="100" step="1" required disabled><label class="check"><input id="localityCessationEvidence" type="checkbox" required disabled> I verified that the locality lost eligibility and that I was a resident for the entire year before cessation and each year claimed.</label><label class="check" id="localityRestorationRow" hidden><input id="localityNotRestored" type="checkbox" disabled> I verified the locality stayed ineligible in the year after cessation.</label><p><a href="https://fs.knesset.gov.il/20/law/20_lsr_318394.pdf" target="_blank" rel="noopener">Read the enacted rule ↗</a></p></div><div id="localityResidenceFields"><label for="localityMonths">Verified qualifying months in the selected year</label><input id="localityMonths" type="number" min="1" max="12" step="1" value="12" required inputmode="numeric"><p class="field-help">For a move into or out of this locality, enter the month count established for your return. Use the eligible income for the entire tax year.</p><label class="check" id="localityContinuityRow" hidden><input id="localityContinuity" type="checkbox" disabled> I verified at least 12 continuous months in this locality, even if they span two tax years.</label><label class="check"><input id="localityTwoTowns" type="checkbox"> Include a second eligible locality</label><div id="localitySecondFields" hidden><p id="localitySecondName">No second locality selected</p><button id="localityPickSecond" type="button" class="subtle">Choose the second locality</button><label for="localitySecondMonths">Verified months in the second locality</label><input id="localitySecondMonths" type="number" min="1" max="11" step="1" value="1" required disabled><label class="check"><input id="localitySecondContinuity" type="checkbox" disabled> I verified 12 continuous months in the second locality and assigned each qualifying month only once. Confirm the official allocation if both addresses fall in the same month.</label></div></div></fieldset><label class="check" id="localityUrbanElectionRow" hidden><input id="localityUrbanElection" type="checkbox" disabled> I verified that the 2023 urban credit applies to the periods claimed and that I elected it wherever another §11 credit also applies.</label><label class="check"><input id="localityScope" type="checkbox" required> I verified the residence certificate, qualifying period, annual eligible income and available tax for the selected residence periods.</label><div class="inline-actions"><button type="submit" class="button primary" id="calculateLocality" disabled>Calculate locality component →</button><button type="reset" class="subtle">Clear locality records</button></div><p id="localityStatus" class="field-help" role="status">Choose a row and review the records before confirming.</p></fieldset></form><div class="card work-relief-output"><div id="localityPlaceholder"><span class="eyebrow">RATE ≠ MONEY IN YOUR POCKET</span><h4>Three limits, one credit.</h4><ol><li>Use eligible taxable personal-exertion income.</li><li>Apply the selected annual income ceiling and rate.</li><li>Limit use to the verified tax available on that income.</li></ol><p>No residence proof or personal identifiers are collected here.</p></div><div id="localityResult" hidden><div id="localityResultBody" aria-live="polite"></div><button type="button" class="button secondary" id="exportLocality">↓ Download locality component CSV</button></div></div></div><p class="work-relief-limit">The 2024 and 2025 lists come from their respective payroll booklets. The 2026 list combines the April booklet and the corrected August eastern list. It is a captured reference, not a live register or an exhaustive reconciliation of later decisions. Not listed ≠ ineligible. Other section 11 alternatives are not added together. Verify current certificates, instructions and any special-period treatment through the official process.</p></section><section id="shiftReliefPanel" aria-labelledby="shiftReliefTitle" hidden><h4 id="shiftReliefTitle">Your shift income is the highest slice.</h4><p class="field-help">The official annual guide describes production workers, and administration/service workers where the factory establishes that the shift is essential to the production line. The industrial activity, worker, shift and payment must meet section 10 and the regulations. A night/overtime label alone does not prove eligibility. The 2025 Gazette set the original expiry at the end of 2026. The election-period extension also covers qualifying shift work through 10 February 2027.</p><div class="relief-examples"><span>Constructed annual examples · confirm before calculating</span><button type="button" class="subtle" data-shift-example="slice">Income ceiling removes part</button><button type="button" class="subtle" data-shift-example="cap">Credit ceiling applies</button><button type="button" class="subtle" data-shift-example="zero">No eligible slice remains</button></div><div class="work-relief-layout"><form id="shiftForm" class="card work-relief-input"><h4>One employer’s annual records</h4><label for="shiftYear">Tax year</label><select id="shiftYear"><option value="2026">2026</option><option value="2025">2025</option><option value="2024">2024</option><option value="2023">2023</option><option value="2022">2022</option></select>${field('shiftTotal','Total relevant income from this employer (₪)','Include the qualifying shift portion and all other relevant income from the same paying employer under section 10(c).')}${field('shiftIncome','Otherwise qualifying shift-income portion (₪)','A subset of that employer total, independently classified under the regulations. This field does not mean only the premium above ordinary hourly pay.')}${field('shiftTax','Verified tax available for this shift credit (₪)','Independently establish the amount after applicable other adjustments. The worksheet does not coordinate claims among employers or other credit tools.')}<label class="check"><input id="shiftScope" type="checkbox" required> I verified that this employer, worker, shifts and payments qualify under the regulations, and checked the selected year’s amounts and available tax.</label><div class="inline-actions"><button type="submit" class="button primary">Calculate shift component →</button><button type="reset" class="subtle">Clear shift records</button></div><p id="shiftStatus" class="field-help" role="status">Review the records and confirm before calculating.</p></form><div class="card work-relief-output"><div id="shiftPlaceholder"><span class="eyebrow">SECTION 10(c) · KEEP THE SLICES IN ORDER</span><h4>Two ceilings do different jobs.</h4><div class="relief-rule"><strong>Employer income</strong><span>The annual ceiling is ₪131,520 for 2022, ₪138,480 for 2023 and ₪143,040 for 2024–2026. Income above that ceiling reduces eligible shift pay first.</span></div><div class="relief-rule"><strong>15% credit</strong><span>The annual maximum is ₪11,520 for 2022, ₪12,120 for 2023 and ₪12,540 for 2024–2026. The credit you can use is also limited by your available tax.</span></div><p>An annual component is different from a monthly payroll withholding calculation.</p></div><div id="shiftResult" hidden><div id="shiftResultBody" aria-live="polite"></div><button type="button" class="button secondary" id="exportShift">↓ Download shift component CSV</button></div></div></div><details class="relief-sources">
 <summary>Report the shift pay from Form 106</summary>
 <p>Use the full reported industrial shift pay from Form 106, before the credit limits. On the return, field 068 is for the registered spouse and field 069 is for the other spouse. Keep that pay out of the separate regular salary fields so it only enters the return once.</p>
 <div class="inline-actions"><a href="legal/evidence/shift-form135-2022.pdf#page=3" target="_blank" rel="noopener">2022 Form 135 instructions ↗</a><a href="legal/evidence/followup-donations-form1301-2025-print.pdf#page=2" target="_blank" rel="noopener">2025 Form 1301 · item 4 ↗</a><a href="https://www.gov.il/he/pages/tax-return-application-guide?chapterIndex=6" target="_blank" rel="noopener">Tax Authority refund guide ↗</a></div>
</details><p class="work-relief-limit">No factory, occupation, shift or payment is classified here. Productivity-award routes, multiple-employer coordination, all regulations and final annual tax remain separate. No future year is inferred from the 2026 extension.</p></section><details class="relief-sources"><summary>Sources, later corrections & reading limits</summary><div><p>Amounts: <a href="${BOOKLET}#page=13" target="_blank" rel="noopener">official Tax Authority April 2026 booklet · p.13 ↗</a>. Locality bands: p.18; rows: pp.20–32. <a href="${BOOKLET.replace('2026.pdf','2024.pdf')}#page=19" target="_blank" rel="noopener">2024 locality table ↗</a> · <a href="${BOOKLET.replace('2026.pdf','2025.pdf')}#page=18" target="_blank" rel="noopener">2025 locality table ↗</a>. The original booklet was captured directly from gov.il.</p><p>Eastern additions: <a href="https://www.capitax.co.il/Attachments/02082026-1.pdf" target="_blank" rel="noopener">Tax Authority 2 August circular · third-party mirror ↗</a>. This corrected list follows the <a href="https://www.capitax.co.il/Attachments/21072026.pdf" target="_blank" rel="noopener">21 July Barkan removal · mirror ↗</a>. Official index: <a href="https://www.gov.il/he/pages/pa090124-2" target="_blank" rel="noopener">employer publications ↗</a>. A mirrored official-authored document is labelled as such; its host is not the Tax Authority.</p><p>Employee/activity orientation: <a href="https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=32" target="_blank" rel="noopener">official 2025 annual guide · p.32 ↗</a>, read with the 2026 extension and current records. <a href="https://www.btl.gov.il/Laws1/02_0103_100006.pdf" target="_blank" rel="noopener">Shift-work regulations ↗</a> · <a href="https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2024.pdf" target="_blank" rel="noopener">2024 annual guide ↗</a>.</p><p>Shift extension: <a href="https://www.capitax.co.il/Attachments/23032025.pdf" target="_blank" rel="noopener">Gazette 11801, p.1420 · mirror ↗</a> and <a href="https://www.capitax.co.il/Attachments/24032025.pdf" target="_blank" rel="noopener">Tax Authority 24 March 2025 circular · mirror ↗</a>. The amendment extends the regulations through 2026; it does not waive their eligibility conditions.</p><p><strong>Captured sources can disagree.</strong> The official-hosted ordinance PDF retains ₪259,920 for the southern route while the structured source and 2026 payroll table show ₪267,840 for the relevant listed rows. The consolidations also differ on some extension notes. This tool uses each selected published row rather than deriving a locality rate or duration from those conflicting annotations. Full amendment, regulation and effective-date reconciliation remains pending.</p><p>Verify residence certification and any later Tax Authority instructions. Use the matching worksheet for part-year residence, special salary or Eilat’s separate credit.</p><div class="inline-actions"><a href="#ordinance/${encodeURIComponent('סעיף_10')}">Read §10 →</a><a href="#ordinance/${encodeURIComponent('סעיף_11')}">Read §11 →</a><a href="#forms/locality">Find residence-certificate services →</a></div></div></details></div>`;$('annualEstimator').before(host);
 host.addEventListener('toggle',()=>{if(host.open&&mode==='locality')loadLocalities();});host.querySelector('.relief-switch').addEventListener('click',e=>{const b=e.target.closest('[data-work-relief-mode]');if(b){setWorkReliefMode(b.dataset.workReliefMode);history.replaceState(null,'','#year-end/work-relief/'+mode);}});$('localityRetry').addEventListener('click',loadLocalities);$('localitySearch').addEventListener('input',()=>{page=0;renderLocalities();});$('localityPrevious').addEventListener('click',()=>{page--;renderLocalities();});$('localityNext').addEventListener('click',()=>{page++;renderLocalities();});$('localityRows').addEventListener('click',e=>{const b=e.target.closest('[data-locality-id]');if(b&&data?.year===num('localityYear')){const row=data.rows.find(r=>r.id===b.dataset.localityId);if(row)selectLocality(row);}});
 bindShiftExtensionCheck();
 bindShiftScheduleCheck();
 bindEvacuationGuide();
 bindResidenceCertificateGuide();
 bindSpecialSalaryCredit();
 bindEilatCredit();
 bindLocalityScore();
 bindTekumaCredit();
 bindMixedCityCredit();
 bindMeitarCredit();
 bindHistoricLocalityCredit();
 for(const [form,scopeId,clear]of [[$('localityForm'),'localityScope',clearLocal],[$('shiftForm'),'shiftScope',clearShift]]){form.addEventListener('input',e=>{if(e.target.id!==scopeId)$(scopeId).checked=false;if(form.id==='localityForm'&&![scopeId,'localityUrbanElection'].includes(e.target.id))$('localityUrbanElection').checked=false;if(['localityCessation','localityCessationYear'].includes(e.target.id)){syncHistoricalLocalityView();$('localityCessationEvidence').checked=false;$('localityNotRestored').checked=false;syncLocalityMonths();}if(['localityMonths','localityTwoTowns'].includes(e.target.id)){$('localityContinuity').checked=false;syncLocalityMonths();}if(e.target.id==='localitySecondMonths')$('localitySecondContinuity').checked=false;clear();});}
 $('localityYear').addEventListener('input',()=>{
 data=null;selected=null;secondLocality=null;pickSecond=false;page=0;
 syncHistoricalLocalityView();
 $('localityRows').replaceChildren();$('localityRowCount').textContent='';$('localityBarkan').hidden=true;
 $('localityPrevious').disabled=true;$('localityNext').disabled=true;
 $('localitySearch').value='';$('localityLookup').open=true;$('localityLookupLabel').textContent='Browse the published locality rows';
 $('localitySelection').textContent='Select a locality from the table for this year.';
 $('localitySecondName').textContent='No second locality selected';
 $('localityMonths').value='12';$('localitySecondMonths').value='1';$('localityTwoTowns').checked=false;
 $('localityScope').checked=false;$('localityContinuity').checked=false;$('localityCessation').checked=false;$('localityCessationYear').value=$('localityYear').value;$('localityCessationEvidence').checked=false;$('localityNotRestored').checked=false;$('localityPriorScore').value='';$('calculateLocality').disabled=true;
 syncLocalityMonths();clearLocal();loadLocalities();
 });
 $('localityPickSecond').addEventListener('click',()=>{
 if(!selected){$('localityStatus').textContent='Choose the first locality before adding the second.';return;}
 pickSecond=true;$('localityLookupLabel').textContent='Choose the second locality';$('localityLookup').open=true;$('localitySearch').value='';page=0;renderLocalities();$('localitySearch').focus();
 });
 $('localityForm').addEventListener('submit',e=>{e.preventDefault();if(selected||$('localityCessation').checked)renderLocalResult();});$('shiftForm').addEventListener('submit',e=>{e.preventDefault();renderShiftResult();});$('localityForm').addEventListener('reset',()=>{selected=null;secondLocality=null;pickSecond=false;$('localitySecondName').textContent='No second locality selected';$('localityLookup').open=true;$('localityLookupLabel').textContent='Browse the published locality rows';$('localitySelection').innerHTML='<p>Select the applicable row above. Its published rate and ceiling will appear here.</p>';$('calculateLocality').disabled=true;$('localitySearch').value='';page=0;clearLocal();renderLocalities();setTimeout(()=>{page=0;syncHistoricalLocalityView();syncLocalityMonths();renderLocalities();loadLocalities();},0);});$('shiftForm').addEventListener('reset',clearShift);
 host.addEventListener('click',async e=>{const local=e.target.closest('[data-locality-example]');if(local){await loadLocalities();if(data?.year!==num('localityYear'))return;const row=data.rows.find(r=>r.name===(local.dataset.localityExample==='ashkelon'?'אשקלון':'נוף הגליל'));if(!row){$('localityStatus').textContent='This example uses a locality introduced in the 2026 table. Select 2026 to try it.';return;}$('localitySearch').value=row.name;page=0;pickSecond=false;$('localityTwoTowns').checked=false;$('localityCessation').checked=false;selectLocality(row,{focus:false});$('localityMonths').value='12';syncLocalityMonths();$('localityIncome').value=local.dataset.localityExample==='ashkelon'?100000:300000;$('localityTax').value=local.dataset.localityExample==='ashkelon'?5000:40000;$('localityStatus').textContent='Constructed example loaded. The locality name/rate/ceiling are published; the personal income/tax amounts are fictional. Review and confirm before calculating.';}
 const shift=e.target.closest('[data-shift-example]');if(shift){const values={slice:[150000,30000,8000],cap:[120000,100000,20000],zero:[170000,20000,7000]}[shift.dataset.shiftExample];['shiftTotal','shiftIncome','shiftTax'].forEach((id,i)=>$(id).value=values[i]);$('shiftScope').checked=false;clearShift();$('shiftStatus').textContent='Constructed example loaded. These are fictional records, not a published official worked assessment. Review and confirm before calculating.';}});$('exportLocality').addEventListener('click',localExport);$('exportShift').addEventListener('click',shiftExport);setWorkReliefMode(mode);
}

export function getSelectedShiftInputs(){
 if(!shiftResult || shiftResult.year<2024)return null;
 const {year,totalEmployerIncome,qualifyingShiftIncome,availableTax}=shiftResult;
 return {year,totalEmployerIncome,qualifyingShiftIncome,availableTax,scopeVerified:true};
}

export function getSelectedLocalityInputs(){
 if(!localResult || localResult.year === 2023)return null;
 if(localResult.inputs)return structuredClone(localResult.inputs);
 const {year,rate,ceiling,eligibleIncome,availableTax,residentMonths,locality}=localResult;
 return {year,rate,ceiling,eligibleIncome,availableTax,residentMonths,continuousResidenceVerified:residentMonths<12,localityName:locality.name,scopeVerified:true};
}
function bindShiftExtensionCheck() {
 const panel = document.createElement('details');
 panel.className = 'relief-sources';
 panel.id = 'shiftExtensionCheck';
 panel.open = true;
 panel.innerHTML = `
  <summary>Check a 2027 shift date</summary>
  <div>
   <p>The election-period extension carries the shift-work regulations through 10 February 2027, including that day.</p>
   <form class="work-relief-input" aria-label="2027 shift date check">
    <label for="shiftExtensionDate">Date of work
     <input type="date" id="shiftExtensionDate" name="workDate" min="${SHIFT_EXTENSION_START}" max="2027-12-31" required>
    </label>
    <button type="submit" class="button secondary">Check the date</button>
    <p data-shift-extension-result role="status"></p>
   </form>
   <p class="field-help">This compares the work date with the extension window. Eligibility also depends on the employer, the roster and the pay. Ask payroll how to record a shift that crosses the cutoff or is paid later. The annual amount worksheet covers 2022–2026.</p>
   <p><a href="./legal/evidence/followup-procedure-worker-shift-basic-law-extension.pdf#page=23" target="_blank" rel="noopener">Basic Law §38 and Knesset cutoff table ↗</a> ·
   <a href="./legal/evidence/followup-procedure-worker-shift-extension.pdf#page=1" target="_blank" rel="noopener">2025 shift regulations amendment ↗</a></p>
  </div>`;
 $('shiftReliefPanel').querySelector('.relief-examples').before(panel);
 const form = panel.querySelector('form');
 const result = panel.querySelector('[data-shift-extension-result]');
 form.addEventListener('input', () => { result.textContent = ''; });
 form.addEventListener('submit', event => {
  event.preventDefault();
  result.textContent = shiftExtensionApplies(form.elements.workDate.value)
   ? 'This date falls within the extension window.'
   : 'This date falls after the 10 February 2027 cutoff for this extension.';
 });
}

function bindShiftScheduleCheck() {
 const panel = document.createElement('details');
 panel.className = 'relief-sources';
 panel.id = 'shiftScheduleCheck';
 panel.innerHTML = `
  <summary>Check the hours on a shift roster</summary>
  <div>
   <p>Use the regular roster and time records. Check the timing of one full shift before working out the qualifying annual pay.</p>
   <form class="work-relief-input" aria-label="Shift roster comparison">
    <label>Shift<select name="shift"><option value="second">Second shift</option><option value="third">Third shift</option></select></label>
    <label data-shift-clock>Roster start time<input type="time" name="startTime" value="14:00" required></label>
    <label>Consecutive work minutes<input type="number" name="duration" min="1" max="1440" value="420" required></label>
    <p class="field-help">Seven hours = 420 minutes. Six hours = 360 minutes.</p>
    <label class="check"><input type="checkbox" name="regular"> This is the full daily quota in the regular roster.</label>
    <label class="check"><input type="checkbox" name="prior"> <span data-shift-prior></span></label>
    <button type="submit" class="button secondary">Compare with the roster rules</button>
   </form>
   <div data-shift-schedule-result role="status"></div>
   <p class="field-help">The employer must also confirm the plant’s production activity, covered duties and the supplement under a collective agreement or extension order. For administration and service staff, the plant must establish that the shift is essential to production lines to the assessing officer’s satisfaction.</p>
   <p><a href="./legal/evidence/followup-procedure-worker-shift-regulations.pdf#page=1" target="_blank" rel="noopener">Read Regulations 1–2 ↗</a></p>
  </div>`;
 $('shiftReliefPanel').querySelector('.relief-examples').before(panel);
 const form = panel.querySelector('form');
 const {shift, startTime, duration, regular, prior} = form.elements;
 const output = panel.querySelector('[data-shift-schedule-result]');
 function showSelectedShift() {
  const second = shift.value === 'second';
  panel.querySelector('[data-shift-clock]').hidden = !second;
  startTime.disabled = !second;
  panel.querySelector('[data-shift-prior]').textContent = second
   ? 'The shift starts after the first shift ends.'
   : 'The shift starts as the second shift ends.';
 }
 showSelectedShift();
 form.addEventListener('input', () => output.replaceChildren());
 shift.addEventListener('change', () => {
  prior.checked = false;
  showSelectedShift();
  output.replaceChildren();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  const result = shiftScheduleCheck({
   shift:shift.value,
   startTime:startTime.value,
   consecutiveMinutes:duration.valueAsNumber,
   regularFullShift:regular.checked,
   followsPriorShift:prior.checked,
  });
  output.innerHTML = `<p><strong>${result.matchesSchedule ? 'Entered schedule matches the timing rules.' : 'Some timing conditions are unmet or unconfirmed.'}</strong></p>
   <ul>${result.checks.map(check => `<li>${check.label} · ${check.met ? 'Met' : 'Unmet or unconfirmed'}</li>`).join('')}</ul>`;
 });
}
