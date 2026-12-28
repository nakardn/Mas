import {downloadBlob} from './localized-download.mjs';
import {microBusinessIncome,MICRO_CEILINGS,microReportTiming,MICRO_REPORT_DEADLINES,MICRO_REPORT_REGULATIONS,MICRO_REPORT_SERVICE,MICRO_REPRESENTATIVE_NOTICE,MICRO_EXIT_FILING_GUIDE,microWithholdingCertificate,MICRO_CERTIFICATE_INSTRUCTION,microPensionReport,MICRO_PENSION_REPORT_INSTRUCTION} from './small-business.mjs';
import {csv} from './exports.mjs';
import {bindMicroAssetSale} from './micro-asset-workspace.mjs';
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const FAQ='https://www.gov.il/he/pages/faq-small-business-owner',REPORT=MICRO_REPORT_SERVICE;
let current=null;
const MODES={ordinary:{title:'Ordinary registered route',description:'Combined statutory turnover stays within the ceiling for the selected year. The 30% deduction covers qualifying turnover, including the specified compensation.',conditions:['Verify resident-individual status, actual income-tax registration and entitlement to the deduction, across all your businesses.','Check all section 87E restrictions: employees, acceptable books, personal-exertion income, business receipts from a current employer, transparent-entity attribution and company control.','Check the more-than-25% relative / former-employer condition, including the previous three tax years, and the separate deduction-history restriction.','Verify reporting/coordination requirements and any other reason for a full annual return. A salary job does not itself disqualify an unrelated freelance activity.']},'compensation-overflow':{title:'Compensation overflow',description:'Business turnover is within the ceiling, but qualifying war compensation pushes the combined amount over it. The Tax Authority directs a full annual return and 30% on VAT-law turnover only, with compensation reported separately.',conditions:['Verify that the file for the selected year and all applicable small-business deduction conditions support this specific FAQ treatment. Use the actual full-return and deduction conditions for that year.','Business turnover must be within the ceiling; qualifying compensation must cause the combined excess. Direct benefits are a separate category.','Use the full annual-return route and the relevant declaration/fields directed by the authority. The shortened-report route is not used for this illustration.','Confirm the applicable overflow treatment if VAT-law turnover exactly equals the annual ceiling.']},'exit-transition':{title:'Qualified exit year · §87D(c)',description:'A person registered at the start of the year who ceases to qualify may have the separately conditioned exit-year deduction, capped at 30% of the annual ceiling.',conditions:['Verify actual registration at the beginning of the tax year, cessation of small-business status during that year, and application of section 87D(c) to this file.','The paragraph excludes the cases in 87E(a)(2), (4), (6) and (b): unacceptable books, business receipts from a current employer, the specified over-25% payer relationship and the deduction-history restriction.','This is a different set of cross-references from the ordinary route. Do not assume that passing or failing the ordinary checklist settles the exit-year question.','Verify the complete annual-return treatment, deductions and later-year consequences outside MAS. No re-entry year or legal filing date is calculated.']}};
export function setSmallBusinessMode(mode){if(!$('smallBusinessMode')||mode===undefined||mode==='')return;const next=Object.hasOwn(MODES,mode)?mode:'ordinary';if($('smallBusinessMode').value===next)return;$('smallBusinessMode').value=next;sync();clear();}
function syncPriorRequest(){const required=number('smallBusinessYear')<2026&&number('smallBusinessCompensation')>0&&$('smallBusinessMode').value!=='compensation-overflow';const check=$('smallBusinessPriorRequest');check.required=required;check.disabled=!required;$('smallBusinessPriorRequestRow').hidden=!required;}
function syncSmallBusinessYear(){
 const year=number('smallBusinessYear');
 const ceiling=fmt(MICRO_CEILINGS[year]);
 const dateNote=year===2026
  ?'The VAT-linked ceiling was first adjusted on 1 January 2026. The turnover regulations apply to qualifying transactions in 2026.'
  :`The chapter applies to income produced from 1 January 2024. Applying the later turnover regulations to ${year} requires a request.`;
 $('smallBusinessYearBasis').textContent=`${year} turnover ceiling ${ceiling}. ${dateNote}`;
}
function sync(){const m=MODES[$('smallBusinessMode').value];$('smallBusinessRouteText').textContent=m.description;$('smallBusinessPriorRequest').checked=false;syncSmallBusinessYear();syncPriorRequest();$('smallBusinessConditions').innerHTML=m.conditions.map(t=>`<li>${t}</li>`).join('');$('smallBusinessRouteVerified').checked=false;$('smallBusinessRecordsVerified').checked=false;}
function clear(){current=null;document.dispatchEvent(new CustomEvent('mas:micro-ledger-cleared'));$('smallBusinessResult').hidden=true;$('smallBusinessPlaceholder').hidden=false;$('smallBusinessStatus').textContent='Review the receipts and the selected route. Edits clear earlier results and downloads; confirm both checks before calculating.';}
const number=id=>$(id).value===''?NaN:Number($(id).value);
const exitFilingNeedsReview=r=>r.year===2025&&r.mode==='exit-transition'&&r.ceilingExcess>0;
const exitFilingNote='The 2025 online return guide reports a block above ₪120,000 in turnover fields 238/239 when the ordinary microbusiness claim is selected. Confirm the filing route for the capped §87ד(c) deduction with the assessing office and keep the actual turnover, registration and deduction calculation.';
function render(){try{const r=microBusinessIncome({year:number('smallBusinessYear'),priorYearCompensationRequestVerified:$('smallBusinessPriorRequest').checked,mode:$('smallBusinessMode').value,tradeTurnover:number('smallBusinessTrade'),warCompensation:number('smallBusinessCompensation'),directBenefits:number('smallBusinessBenefits'),recordsVerified:$('smallBusinessRecordsVerified').checked,routeVerified:$('smallBusinessRouteVerified').checked});current=r;const total=r.totalReceipts;$('smallBusinessResultBody').innerHTML=`<span class="eyebrow">${r.year} · ${MODES[r.mode].title.toUpperCase()}</span><h4>Income component before other relief</h4><div class="micro-total"><strong>${fmt(r.incomeComponent)}</strong><span>Income used as a starting component for the annual tax calculation</span></div><div class="micro-result-pair"><div><span>Normative deduction</span><strong>${fmt(r.deduction)}</strong></div><div><span>Combined ceiling turnover</span><strong>${fmt(r.turnover)}</strong></div></div>${total>0?`<div class="micro-bar" role="img" aria-label="Modeled receipts split: deduction ${fmt(r.deduction)}, remaining business component ${fmt(r.businessComponent)}, separate direct benefits ${fmt(r.directBenefits)}"><span style="width:${100*r.deduction/total}%"></span><i style="width:${100*r.businessComponent/total}%"></i><b style="width:${100*r.directBenefits/total}%"></b></div>`:''}<p class="field-help">Gold: normative deduction · Green: remaining business component · Blue: separate direct benefits. This is a tax-model split, not actual spending or take-home cash.</p><div class="micro-equation"><div><span>Deduction base</span><strong>${fmt(r.deductionBase)}</strong></div><p>× 30% = ${fmt(r.beforeCap)}${r.deductionCap===null?'':` · exit-year cap ${fmt(r.deductionCap)}`}</p><div><span>Deduction used in this route</span><strong>${fmt(r.deduction)}</strong></div><p>${fmt(r.turnover)} business / compensation receipts − ${fmt(r.deduction)} deduction</p><div><span>Business component</span><strong>${fmt(r.businessComponent)}</strong></div><p>+ ${fmt(r.directBenefits)} separately taxable direct maternity/reserve benefits</p><div><span>Combined modeled income component</span><strong>${fmt(r.incomeComponent)}</strong></div></div>${r.ceilingExcess>0?`<p class="notice amber">Combined turnover exceeds ${fmt(r.ceiling)} by ${fmt(r.ceilingExcess)}. This calculation uses only the separately confirmed ${r.mode==='compensation-overflow'?'compensation-overflow':'statutory exit-year'} route; the ordinary route is not inferred.</p>`:''}${r.boundaryReview?'<p class="notice amber"><strong>Exact-boundary review.</strong> VAT-law turnover equals the ceiling. The general statutory ceiling includes equality. Confirm how the authority applies the compensation-overflow treatment at that boundary.</p>':''}<p class="micro-next"><strong>${r.filingRoute==='verify-short-report-or-full-return'?'Confirm the correct reporting route.':'Full annual-return review.'}</strong> ${r.filingRoute==='verify-short-report-or-full-return'?'Shortened reporting also requires the actual coordination and reporting conditions, with no other full-return obligation.':'Use the relevant full-return instructions and declarations. The displayed component does not establish the right to use this route.'}</p>${exitFilingNeedsReview(r)?`<p class="notice amber"><strong>Check the 2025 online filing route.</strong> ${exitFilingNote} <a href="${MICRO_EXIT_FILING_GUIDE}">Read the Tax Authority guide</a></p>`:''}<p class="notice">Personal credits, separately applicable study-fund/pension relief, other income, insurance, tax already paid and asset-disposal adjustments are outside this component. Tax liability, refund and eligibility are not determined. Do not deduct ordinary actual expenses again after the normative deduction.</p>`;$('smallBusinessResult').hidden=false;$('smallBusinessPlaceholder').hidden=true;$('smallBusinessStatus').textContent=`Calculated from your confirmed ${r.year} route and receipt inputs.`;}catch(e){clear();$('smallBusinessStatus').textContent=e.message;}}
function exportResult(){if(!current)return;const r=current;const rows=[['MAS small-business income component',r.year],['Selected route',MODES[r.mode].title],...Object.entries(r).filter(([,v])=>typeof v==='number'||typeof v==='boolean').map(([k,v])=>[k,String(v)]),['Filing route guidance',r.filingRoute],...(exitFilingNeedsReview(r)?[['2025 filing note',exitFilingNote]]:[]),['Final tax','not determined'],['Refund','not determined'],['Scope','Verified route and taxable receipt classification; no actual registration, eligibility determination, return submission, current filing date or complete tax/insurance calculation; separately applicable study-fund/pension and asset-disposal rules remain outside'],['Receipt guidance',r.year===2026?FAQ:'https://www.gov.il/BlobFolder/policy/represent-info-07122025-1/he/IncomeTax_represent-info-071225-1.pdf#page=2'],['Official reporting service',REPORT],['Law','Income Tax Ordinance 87B–87G; 2025 turnover regulations apply from 2026 and by request for 2024–2025']];const u=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=`MAS-${r.year}-small-business-component.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
const field=(id,title,help)=>`<label for="${id}">${title}</label><input id="${id}" type="number" min="0" max="1000000000" step="any" value="0" required inputmode="decimal"><p class="field-help">${help}</p>`;
function microReportPanel(){
 return `<details class="micro-sources" id="microReportTiming">
  <summary>Check the short-report and payment dates</summary>
  <div>
   <p>Use this check for a registered micro-business that completed tax coordination for the same year. Check other reasons for filing a full return separately.</p>
   <label for="microReportYear">Tax year</label>
   <select id="microReportYear"><option value="2024">2024</option><option value="2025" selected>2025</option><option value="2026">2026</option></select>
   <div id="microReportReceiptsField" hidden><label class="check"><input id="microReportReceiptsConfirmed" type="checkbox"><span>I verified that the December 2025 rule for qualifying 2024 reserve duty, maternity or indirect-damage receipts applies to my file.</span></label><p class="field-help">Check that you met the applicable registration and tax coordination requirements and that your income can be reported through the short-report route.</p></div>
   <div id="microReportRepresentativeField"><label class="check"><input id="microReportRepresentativeConfirmed" type="checkbox"><span>I verified that my 2025 short report was covered by my representative’s extension arrangement.</span></label><p class="field-help">The representative notice gives 23 September 2026 for filing the short report. The public service gives 31 August 2026 for reporting and payment. Use a later payment date only if you have separate confirmation.</p></div>
   <label for="microReportFiling">Short report submission date</label><input id="microReportFiling" type="date">
   <label class="check"><input id="microReportUnfiled" type="checkbox"><span>The short report is still unfiled.</span></label>
   <label for="microReportTaxDue">Do you have a balance to pay for this short report?</label>
   <select id="microReportTaxDue"><option value="">Unsure</option><option value="yes">Yes</option><option value="no">No</option></select>
   <div id="microReportPaymentField" hidden><label for="microReportPayment">Date you paid the balance in full</label><input id="microReportPayment" type="date"><label class="check"><input id="microReportUnpaid" type="checkbox"><span>Some or all of the balance is still unpaid.</span></label></div>
   <div id="microReportAsOfField" hidden><label for="microReportAsOf">Date you checked the outstanding items</label><input id="microReportAsOf" type="date"></div>
   <details><summary>Use a separately confirmed extension</summary>
    <label for="microReportAdjustmentScope">What does the extension cover?</label><select id="microReportAdjustmentScope"><option value="">Select the scope</option><option value="filing">Short-report filing only</option><option value="payment">Payment only</option><option value="both">Filing and payment</option></select>
    <label for="microReportAdjusted">Confirmed date</label><input id="microReportAdjusted" type="date">
    <label class="check"><input id="microReportConfirmed" type="checkbox"><span>I verified the date and scope against the extension for this file.</span></label>
   </details>
   <div id="microReportResult" role="status"></div>
   <details id="microPensionReport">
    <summary>Check pension contributions on the short report</summary>
    <p>Use the annual pension-fund tax certificates for the selected tax year. Total the amounts certified as contributions by an independent member and attach the supporting records. Use only the amount that belongs in this optional field.</p>
    <label for="microPensionCertified">Certified independent-member contributions (₪)</label>
    <input id="microPensionCertified" type="number" inputmode="decimal" min="0" max="1000000000" step="0.01">
    <label for="microPensionReported">Amount entered on the short report (₪)</label>
    <input id="microPensionReported" type="number" inputmode="decimal" min="0" max="1000000000" step="0.01">
    <label class="check"><input id="microPensionConfirmed" type="checkbox"><span>I checked the year and matched the independent-member certificate amounts to this person’s report. I excluded payroll and employer deposits.</span></label>
    <p id="microPensionReportResult" role="status"></p>
    <p>The service describes a 35% credit and a 5% taxable-income limit for someone whose only income is the micro-business. The credit itself depends on the applicable §45א rules and the Tax Authority’s calculation. This check compares the reported contributions against the certificates.</p>
    <div class="inline-actions"><a href="${MICRO_PENSION_REPORT_INSTRUCTION}" target="_blank" rel="noopener">Read Tax Authority Instruction 07/2025 ↗</a><a href="#ordinance/סעיף_45א">Read §45א →</a><a href="#year-end/pension">Open the annual pension worksheet →</a></div>
   </details>
   <details id="microReportRetention"><summary>If you missed 2025 tax coordination</summary>
    <p>The 31 August 2026 notice allowed eligible type 44 businesses that missed 2025 tax coordination to retain that classification by filing a full 2025 Form 1301 by 23 September 2026 and marking it as a micro-business return. Check the filed copy, submission receipt and current file classification. If you missed the date, ask the assessing office how to complete your 2025 filing.</p>
    <div class="inline-actions"><a href="${MICRO_REPRESENTATIVE_NOTICE.source}" target="_blank" rel="noopener">Tax Authority type 44 notice · reproduced PDF ↗</a><a href="${MICRO_REPORT_DEADLINES[2025].fullReturn}" target="_blank" rel="noopener">2025 Form 1301 service ↗</a></div>
   </details>
   <p><a href="${REPORT}" target="_blank" rel="noopener">Open the official short-report service</a></p>
   <details><summary>Find your filing and payment records</summary>
    <p>After filing, open your Tax Authority personal area and save the short-report confirmation. It shows your declared turnover, taxable income, coordinated tax rate and the resulting tax amount. It reflects the information you declared about the business. A full assessment would also account for other income such as salary, rent and investment gains.</p>
    <p>If the report shows a balance, check the payment system and keep the separate payment record. If the system calculated a refund, check that your bank details are current in the Tax Authority’s records.</p>
    <p><a href="https://www.gov.il/he/service/personal_area_taxes" target="_blank" rel="noopener">Tax Authority personal area</a> · <a href="https://www.gov.il/he/service/income-tax-payment" target="_blank" rel="noopener">Income tax payments</a> · <a href="https://www.gov.il/he/pages/pa310526-1" target="_blank" rel="noopener">Notice about the filing confirmation</a></p>
   </details>
   <details><summary>Read the rules behind the filing exemption</summary>
    <p>The filing-exemption regulations set four conditions for qualifying micro-business income. Apply online by the end of the tax year, declare expected turnover during that year, declare actual turnover after the year ends, and make the required payment. Ordinarily the last two steps are due by 31 March of the following year.</p>
    <p>The December 2025 amendment includes qualifying National Insurance maternity, pregnancy-preservation and reserve-service benefits. It applies from tax year 2025 and also covers 2024 under its transition conditions. For qualifying 2024 cases, the temporary rule sets 31 December 2025 for the short report and required payment. The Tax Authority’s December guidance also identifies qualifying indirect-damage compensation for the 2024 short report.</p>
    <p><a href="#ordinance/סעיף_134א">See the dates in the Ordinance reader</a> · <a href="${MICRO_REPORT_REGULATIONS.original}" target="_blank" rel="noopener">Original amendment · Gazette 11554, pp. 254–255 (mirror)</a> · <a href="${MICRO_REPORT_REGULATIONS.amendment}" target="_blank" rel="noopener">December amendment · Gazette 12133, p. 404 (mirror)</a> · <a href="${MICRO_REPORT_REGULATIONS.guidance}" target="_blank" rel="noopener">Tax Authority’s December guidance</a></p>
   </details>
  </div>
 </details>`;
}
function refreshMicroReport(){
 const year=number('microReportYear'),taxDue=$('microReportTaxDue').value;
 const result=microReportTiming({year,taxDue,filing:$('microReportFiling').value,payment:$('microReportPayment').value,
  unfiled:$('microReportUnfiled').checked,unpaid:$('microReportUnpaid').checked,asOf:$('microReportAsOf').value,
  qualifyingReceiptsConfirmed:$('microReportReceiptsConfirmed').checked,
  representativeExtensionConfirmed:$('microReportRepresentativeConfirmed').checked,
  adjustedDate:$('microReportAdjusted').value,adjustmentConfirmed:$('microReportConfirmed').checked,
  adjustmentScope:$('microReportAdjustmentScope').value});
 const {source,fullReturn}=MICRO_REPORT_DEADLINES[year];
 $('microReportPaymentField').hidden=taxDue!=='yes';
 $('microReportReceiptsField').hidden=year!==2024;
 $('microReportRepresentativeField').hidden=year!==2025;
 $('microReportRetention').hidden=year!==2025;
 $('microReportFiling').disabled=result.filingPending;
 $('microReportPayment').disabled=result.paymentPending;
 $('microReportAsOfField').hidden=!result.filingPending&&!result.paymentPending;
 const status={before:'Before the comparison date',on:'On the comparison date',after:'After the comparison date'};
 const pendingStatus={before:'Outstanding before the comparison date',on:'Outstanding on the comparison date',after:'Still outstanding after the comparison date'};
 const late=result.filing==='after'||result.payment==='after';
 $('microReportResult').innerHTML=`<ul>
  <li><strong>Ordinary date</strong> · <time>${result.ordinaryDate}</time></li>
  ${result.published!==result.ordinaryDate?`<li><strong>Published extension</strong> · <time>${result.published}</time>${result.qualifyingReceiptsExtension?' · qualifying 2024 receipts':''}</li>`:''}
  <li><strong>${result.paymentDeadline?'Filing comparison date':'Date used for comparison'}</strong> · <time>${result.deadline}</time></li>
  ${result.paymentDeadline?`<li><strong>Payment comparison date</strong> · <time>${result.paymentDeadline}</time></li>`:''}
  <li><strong>Short report</strong> · ${result.filingPending?pendingStatus[result.filing]??'Enter the date you checked':status[result.filing]??'Submission date needed'}</li>
  <li><strong>Payment</strong> · ${result.taxDue==='no'?'No balance due as entered':result.paymentPending?pendingStatus[result.payment]??'Enter the date you checked':status[result.payment]??'Check the balance and payment date'}</li>
 </ul>
 ${result.adjustment==='used'?'<p>Applied the confirmed extension to the selected obligation.</p>':result.adjustment==='review'?'<p>Check the extension date, select what it covers, and confirm both against the file record.</p>':''}
 ${result.representativeExtension?`<p><a href="${MICRO_REPRESENTATIVE_NOTICE.source}" target="_blank" rel="noopener">Read the representative filing extension · reproduced notice</a>.</p>`:''}
 ${late?`<p>Check your file status and whether a full return is now required. If you still qualify for the 30% business deduction, check how to claim it on the full return. <a href="${fullReturn}" target="_blank" rel="noopener">Open the full-return guidance</a> or <a href="${FAQ}" target="_blank" rel="noopener">read the Tax Authority’s filing FAQ</a>.</p>`:''}
 ${result.qualifyingReceiptsExtension?`<p><a href="${MICRO_REPORT_REGULATIONS.guidance}" target="_blank" rel="noopener">Read the December 2025 extension guidance</a>.</p>`:source!==REPORT?`<p><a href="${source}" target="_blank" rel="noopener">Read the published general extension notice</a>.</p>`:''}`;
}
function refreshMicroPensionReport(){
 const output=$('microPensionReportResult');
 try{
  const result=microPensionReport({certified:$('microPensionCertified').value,reported:$('microPensionReported').value,confirmed:$('microPensionConfirmed').checked});
  if(result.status==='confirm-records')output.textContent='Check the certificates and short report before comparing.';
  else if(result.status==='amounts-needed')output.textContent='Enter both amounts. Use zero if there is no amount in a field.';
  else if(result.difference===0)output.textContent='The amounts match.';
  else output.textContent=`The reported amount is ${fmt(Math.abs(result.difference))} ${result.difference>0?'higher':'lower'} than the certified total. Review the report against the certificates.`;
 }catch(error){output.textContent=error.message;}
}
function bindMicroReport(){
 $('microReportTiming').addEventListener('input',event=>{
  if(['microPensionCertified','microPensionReported','microPensionConfirmed'].includes(event.target.id)){
   if(event.target.id!=='microPensionConfirmed')$('microPensionConfirmed').checked=false;
   refreshMicroPensionReport();
   return;
  }
  if(event.target.id==='microReportYear'){
   for(const id of ['Filing','TaxDue','Payment','Adjusted','AdjustmentScope','AsOf'])$('microReport'+id).value='';
   $('microReportReceiptsConfirmed').checked=false;
   $('microReportRepresentativeConfirmed').checked=false;
   $('microReportUnfiled').checked=false;
   $('microPensionCertified').value='';
   $('microPensionReported').value='';
   $('microPensionConfirmed').checked=false;
   refreshMicroPensionReport();
  }
  if(['microReportYear','microReportTaxDue'].includes(event.target.id)){
   $('microReportPayment').value='';
   $('microReportUnpaid').checked=false;
  }
  if(event.target.id==='microReportUnfiled'&&event.target.checked)$('microReportFiling').value='';
  if(event.target.id==='microReportUnpaid'&&event.target.checked)$('microReportPayment').value='';
  if(!$('microReportUnfiled').checked&&!$('microReportUnpaid').checked)$('microReportAsOf').value='';
  if(['microReportYear','microReportAdjusted','microReportAdjustmentScope','microReportRepresentativeConfirmed','microReportReceiptsConfirmed'].includes(event.target.id))$('microReportConfirmed').checked=false;
  refreshMicroReport();
 });
 refreshMicroReport();
 refreshMicroPensionReport();
}
export function bindSmallBusinessWorkspace(){if($('smallBusinessWorkspace'))return;const e=document.createElement('details');e.className='explainer small-business-workspace';e.id='smallBusinessWorkspace';e.innerHTML=`<summary><div><span class="eyebrow">בעל עסק זעיר / 2024–2026</span><strong>What does the 30% deduction actually change?</strong></div><span>＋</span></summary><div class="micro-body"><div class="micro-intro"><span class="eyebrow">SECTIONS 87B–87G · RECEIPTS FIRST</span><h3 id="smallBusinessTitle" tabindex="-1">Same bank account. Different tax treatment.</h3><p>Business turnover, qualifying war compensation and direct maternity/reserve benefits follow different rules. Separate the receipts, verify the route, then see the income component.</p></div><div class="micro-concepts"><article><span>01 / STATUS</span><strong>VAT and income-tax status are separate.</strong><p>“עוסק פטור” concerns VAT. “בעל עסק זעיר” is an income-tax route with registration and deduction conditions. Either exempt or VAT-registered dealers can potentially qualify.</p></article><article><span>02 / CEILING</span><strong>₪120,000 in 2024–2025 · ${fmt(MICRO_CEILINGS[2026])} in 2026</strong><p>The ordinary turnover ceiling covers all the person’s relevant businesses together, including specified compensation. Separate direct benefits do not get the 30% deduction.</p></article><article><span>03 / EFFECT</span><strong>The deduction reduces modeled income.</strong><p>For ₪100,000 of qualifying ordinary turnover, ₪30,000 is deducted and ₪70,000 remains before other relief. The tax saving depends on the complete year.</p></article></div><div class="micro-examples"><span>Constructed 2026 examples · review and confirm</span><button type="button" class="subtle" data-micro-example="ordinary">Ordinary receipts + direct benefits</button><button type="button" class="subtle" data-micro-example="overflow">Compensation pushes over ceiling</button><button type="button" class="subtle" data-micro-example="exit">Exit-year cap</button></div><div class="micro-layout"><form id="smallBusinessForm" class="card micro-input"><label for="smallBusinessYear">Tax year</label><select id="smallBusinessYear"><option value="2026">2026</option><option value="2025">2025</option><option value="2024">2024</option></select><p id="smallBusinessYearBasis" class="field-help" role="status"></p><p class="field-help"><a href="#ordinance/סעיף_87ב">See the turnover ceiling’s legal dates</a> · <a href="#ordinance/סעיף_87ז">See when the compensation rules apply</a></p><label for="smallBusinessMode">Which independently verified route?</label><select id="smallBusinessMode"><option value="ordinary">Ordinary registered route</option><option value="compensation-overflow">Compensation overflow</option><option value="exit-transition">Qualified exit year · §87D(c)</option></select><p id="smallBusinessRouteText" class="field-help"></p><details class="micro-conditions" open><summary>Conditions to verify for this route</summary><ul id="smallBusinessConditions"></ul><p>These checkpoints guide your review; MAS has not verified your legal status or records.</p></details>${field('smallBusinessTrade','All-business turnover under VAT law (₪)','Use the actual statutory turnover, with the correct VAT/timing treatment. Do not enter salary or just one of several businesses.')}${field('smallBusinessCompensation','Qualifying indirect-damage compensation / grants (₪)','Only amounts within the turnover regulations: the specified indirect-damage compensation and Tax Authority grants. Other compensation needs its own classification.')}${field('smallBusinessBenefits','Separate taxable maternity / reserve benefits paid directly by National Insurance (₪)','Keep these outside the turnover/deduction base. Exclude exempt amounts and anything already included through an employer, so it is not counted twice.')}<label class="check" id="smallBusinessPriorRequestRow" hidden><input id="smallBusinessPriorRequest" type="checkbox" disabled> I verified the request to apply the 2025 turnover regulations to this earlier year’s compensation.</label><label class="check"><input id="smallBusinessRecordsVerified" type="checkbox" required> I verified the receipt categories, tax year and amounts, including any amounts already reported through an employer.</label><label class="check"><input id="smallBusinessRouteVerified" type="checkbox" required> I independently verified that this selected route applies, including actual registration, the listed conditions and relevant deduction history.</label><div class="inline-actions"><button type="submit" class="button primary">Calculate income component →</button><button type="reset" class="subtle">Clear business records</button></div><p id="smallBusinessStatus" class="field-help" role="status">Choose the actual route and verify the records before calculating.</p></form><div class="card micro-output"><div id="smallBusinessPlaceholder"><span class="eyebrow">FROM RECEIPTS TO AN INCOME COMPONENT</span><h4>Follow the base, not the label.</h4><div class="micro-receipt-key"><span>Business turnover</span><b>+</b><span>Specified compensation</span><b>↓</b><strong>Ordinary ceiling / deduction turnover</strong><b>+</b><span>Direct taxable benefits separately, without 30%</span></div><p>The two special routes have their own deduction bases and conditions. This worksheet does not decide which route you are legally entitled to use.</p></div><div id="smallBusinessResult" hidden><div id="smallBusinessResultBody" aria-live="polite"></div><button type="button" class="button secondary" id="exportSmallBusiness">↓ Download income-component CSV</button></div></div></div><div class="micro-reading"><article><h4>A deduction can survive a full-return obligation.</h4><p>Registration, deduction entitlement, tax coordination and exemption from a full annual return are different questions. Other income or a special route can still require a full return. Check the current service and actual file.</p><a href="#forms/small-business">Find registration, reporting and VAT services →</a></article><article><h4>Keep business-asset records.</h4><p>The flat deduction replaces specified actual-expense deductions. It does not erase future business-asset disposal adjustments, permitted separate relief or recordkeeping requirements.</p><a href="#year-end/small-business/asset-sale">Check the sale-value adjustment →</a></article></div>${microReportPanel()}${microCertificatePanel()}<details class="micro-sources"><summary>Sources, year rules and limits</summary><div><p><a href="${FAQ}" target="_blank" rel="noopener">Tax Authority FAQ · updated 24 February 2026 ↗</a>: directly read in the browser, including the 2026 compensation-overflow full-return instruction. This administrative route is displayed separately from the ordinary formula and statutory exit-year cap. Its complete underlying concession/amendment chain remains under review.</p><p><a href="https://www.gov.il/BlobFolder/policy/represent-info-07122025-1/he/IncomeTax_represent-info-071225-1.pdf" target="_blank" rel="noopener">Tax Authority December 2025 circular ↗</a>: compensation versus direct benefits, duplicate employer reporting, coordination and reporting. Its earlier 2024/2025 deadlines and exceptions are not silently copied into 2026.</p><p><a href="https://olaw.org.il/takanot/takanot-12133.pdf#page=3" target="_blank" rel="noopener">Gazette 12133, p.405 · third-party mirror ↗</a>: turnover regulations include specified indirect-damage compensation and grants from 2026, with the stated request mechanism for 2024–2025. The original Gazette page, rather than an unofficial paraphrase, was captured for verification.</p><p><a href="https://www.gov.il/he/service/request-transfer-to-micro-business-owner" target="_blank" rel="noopener">Official file-change service and 2026 ceiling ↗</a> · <a href="${REPORT}" target="_blank" rel="noopener">Official shortened-report service ↗</a> · <a href="https://www.gov.il/he/service/tax-coordination-online" target="_blank" rel="noopener">Official tax-coordination service ↗</a>.</p><p>Current instructions, extensions and the actual year’s forms govern filing. MAS files no application and does not approve registration, payer relationships, books, grant classification, re-entry, personal relief, asset disposal, National Insurance or final annual tax.</p></div></details></div>`;$('annualEstimator').before(e);bindMicroReport();bindMicroCertificate();bindMicroAssetSale(e);$('smallBusinessForm').addEventListener('submit',event=>{event.preventDefault();render();});$('smallBusinessForm').addEventListener('input',event=>{if(!['smallBusinessRecordsVerified','smallBusinessRouteVerified','smallBusinessPriorRequest'].includes(event.target.id)){$('smallBusinessRecordsVerified').checked=false;$('smallBusinessRouteVerified').checked=false;$('smallBusinessPriorRequest').checked=false;syncPriorRequest();}if(event.target.id==='smallBusinessYear')syncSmallBusinessYear();clear();});$('smallBusinessMode').addEventListener('change',()=>{sync();clear();history.replaceState(null,'','#year-end/small-business/'+$('smallBusinessMode').value);});$('smallBusinessForm').addEventListener('reset',()=>{setTimeout(()=>{sync();clear();history.replaceState(null,'','#year-end/small-business/ordinary');},0);});$('exportSmallBusiness').addEventListener('click',exportResult);e.addEventListener('click',event=>{const b=event.target.closest('[data-micro-example]');if(!b)return;const x={ordinary:['ordinary',100000,10000,6000],overflow:['compensation-overflow',115000,20000,5000],exit:['exit-transition',150000,0,0]}[b.dataset.microExample];$('smallBusinessYear').value='2026';$('smallBusinessMode').value=x[0];['smallBusinessTrade','smallBusinessCompensation','smallBusinessBenefits'].forEach((id,i)=>$(id).value=x[i+1]);sync();clear();history.replaceState(null,'','#year-end/small-business/'+x[0]);$('smallBusinessStatus').textContent='Constructed example loaded. The personal amounts are fictional; confirm the records and route before calculating.';});sync();}

function microCertificatePanel(){
 return `<details class="micro-sources" id="microWithholdingCertificate">
 <summary>Check a microbusiness withholding certificate</summary>
 <p>Withholding is money a customer may deduct when paying you. The 2026 instruction distinguishes a new type 44 income-tax file from a change to an existing file.</p>
 <div class="finance-two">
  <label>How was the income-tax file recorded?
   <select id="microCertificateFile"><option value="">Choose the recorded change</option><option value="new">New file opened as type 44</option><option value="reclassified">Existing active file changed to type 44</option><option value="other">Existing file or reopening to verify</option></select>
  </label>
 </div>
 <p id="microCertificateFileNote" role="status"></p>
 <fieldset id="microCertificateTerms" hidden disabled>
  <legend>Check one payment against the official certificate</legend>
  <p>The payer checks the online result close to payment and confirms the supplier, payer and payment category. If using the individual lookup under §6.3, the payer produces and signs their own copy and keeps it for audit.</p>
  <label>Does the official certificate cover this payment?
   <select id="microCertificateCovered"><option value="">Check the current certificate</option><option value="yes">Yes, I checked the parties and payment category</option><option value="no">No, or the lookup shows no applicable certificate</option></select>
  </label>
  <fieldset id="microCertificateDates" class="finance-two" hidden disabled><legend>Dates on the record</legend>
   <label>Valid from<input id="microCertificateFrom" type="date"></label>
   <label>Valid through<input id="microCertificateTo" type="date"></label>
   <label>Payment date<input id="microCertificatePayment" type="date"></label>
  </fieldset>
  <p id="microCertificateResult" role="status"></p>
 </fieldset>
 <div class="inline-actions">
  <a href="https://www.gov.il/he/service/itc-gmishurim" target="_blank" rel="noopener">Look up the official certificate ↗</a>
  <a href="https://www.gov.il/he/service/itc2542" target="_blank" rel="noopener">Apply for an exemption or reduced rate · Form 2542 ↗</a>
  <a href="${MICRO_CERTIFICATE_INSTRUCTION}#page=24" target="_blank" rel="noopener">2026 instruction · §13.11 ↗</a>
  <a href="${MICRO_CERTIFICATE_INSTRUCTION}#page=12" target="_blank" rel="noopener">What the payer keeps · §§6.3–6.4 ↗</a>
 </div></details>`;
}
function bindMicroCertificate(){
 const panel=$('microWithholdingCertificate');
 const file=$('microCertificateFile'),covered=$('microCertificateCovered');
 const formTerms=$('microCertificateTerms'),dates=$('microCertificateDates');
 const note=$('microCertificateFileNote'),result=$('microCertificateResult');
 const fileNotes={
  new:'The instruction provides for automatic issuance of an exemption when a new type 44 file is opened. Look up the actual certificate and check any later change.',
  reclassified:'Changing an existing active file to type 44 leaves the existing certificate as recorded at the change. Later checks and issuance follow the general procedures.',
  other:'Use the current online certificate. The instruction separately treats specified reopened files and changes from employment to self-employment as new-business cases. Confirm how the office recorded your case.'
 };
 function sync(){
  formTerms.hidden=formTerms.disabled=!file.value;
  dates.hidden=dates.disabled=covered.value!=='yes';
  note.textContent=fileNotes[file.value]??'Choose the recorded file change to see the applicable guidance.';
  const r=microWithholdingCertificate({fileChange:file.value,paymentCovered:covered.value,
   validFrom:$('microCertificateFrom').value,validTo:$('microCertificateTo').value,paymentDate:$('microCertificatePayment').value});
  const messages={
   'other-payment':'Check the withholding rule for this payment or ask the assessing office about an applicable certificate.',
   'check-certificate':'Look up the certificate before relying on a withholding rate.',
   'check-dates':'Enter the validity dates and the payment date.',
   'reversed-range':'The end date must be on or after the start date.'
  };
  result.textContent=r.status==='compared'?`The payment date is ${r.comparison} the entered certificate period. Use the current official result to establish the withholding rate.`:messages[r.status]??'';
 }
 panel.addEventListener('input',({target})=>{
  if(target===file){
   covered.value='';
   for(const input of dates.querySelectorAll('input'))input.value='';
  }
  sync();
 });
 sync();
}

export function getSelectedMicroInputs(){return current?{year:current.year,mode:current.mode,tradeTurnover:current.tradeTurnover,warCompensation:current.warCompensation,directBenefits:current.directBenefits,priorYearCompensationRequestVerified:current.priorYearCompensationRequestVerified,recordsVerified:true,routeVerified:true}:null;}
