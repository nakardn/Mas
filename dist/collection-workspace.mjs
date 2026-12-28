import {downloadBlob} from './localized-download.mjs';
import {allocateTaxpayerDebt} from './debt-allocation.mjs';
import {reportingPenaltyRefundReference} from './assessment-payment.mjs';
import {renderWithholdingDebtWorkspace} from './withholding-debt-workspace.mjs';
import {renderInstitutionPenaltyAppeal} from './institution-penalty-appeal-workspace.mjs';
import {renderFatcaReduction} from './fatca-reduction-workspace.mjs';
import {renderInstitutionLatePayment} from './institution-late-payment-workspace.mjs';
import {renderInstitutionOverlap} from './institution-overlap-workspace.mjs';
import {renderReportPenaltyCollection} from './report-penalty-collection-workspace.mjs';
import {providerIndexationTrail,providerIndexationRows} from './provider-indexation.mjs';
import {COLLECTION_ROUTES,DEFICIENCY_BRANCHES,INSTITUTION_PENALTY_2026,LATE_FINE_BRANCHES,REPORT_PENALTY_2026,REPORT_PENALTY_RATE_SOURCES,booksTaxAddition,compareDeficiencyThresholds,deficiencyPenalty,deficiencyPenaltyBar,institutionPenaltyAmount,institutionPenaltyRateSource,lateFineAmount,lateFinePeriodTotal,missedWithholdingPenalty,reportingPenaltyAmount} from './collection-routes.mjs';
import {csv} from './exports.mjs';
import {ENFORCEMENT_NOTICES,GUARANTEE_EVIDENCE,SPECIAL_COLLECTION_DOCUMENTS,WAIVER_FINE_TYPES,WAIVER_INTEREST_TYPES,guaranteeEnforcementRecord,institutionPenaltyProcedure,institutionRepeatReference,registrarAppealPreparation,registrarReinstatementTiming,registrarRestrictionTiming,reportingPenaltyNoticeTiming,specialCollectionDocument,vehicleAttachmentRecord,waiverFineRoles,waiverInterestRoles} from './collection-routes.mjs';
import {INSTALMENT_DEBTS,INSTALMENT_PROCEDURE,REPRESENTATIVE_INSTALMENT_NOTICE,officeInstalmentLimits} from './collection-routes.mjs';
const $=id=>document.getElementById(id),num=id=>$(id).value===''?NaN:Number($(id).value),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const GUIDE='https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf',WAIVER='https://www.gov.il/BlobFolder/policy/procedures030225-1/he/realestate_procedures030225-1.pdf',PAYROLL='https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2026.pdf',PROVIDER='https://www.gov.il/he/pages/pa071026-1';
let result=null,serial=0;
const deficiencyPrompt='Choose the paragraph, enter the tax amounts and confirm the facts to check the calculation.';
const deficiencyStatusOptions='<option value="">Check the records</option><option value="yes">Yes</option><option value="no">No</option>';
const penaltyMoneyInput=(id,label)=>`<div><label for="${id}">${label} · ₪</label><input id="${id}" type="number" min="0" max="1000000000000" step="1" inputmode="numeric"></div>`;
const otherPenaltyPrompt='Enter the whole-shekel amounts and confirm the facts to check the calculation.';

function renderOtherPenalties(){
 return `<details class="finance-sources"><summary>Missed withholding or missing accounting records</summary>
  <fieldset class="finance-debt-row" id="missedWithholdingCheck">
   <legend>Missed withholding · §191א</legend>
   <p>Use one verified withholding obligation under §161, §164 or §170. Enter the required tax and what the payer actually withheld.</p>
   <div class="finance-two">${penaltyMoneyInput('missedRequired','Tax required to be withheld')}${penaltyMoneyInput('missedWithheld','Tax actually withheld')}</div>
   <label class="check"><input id="missedVerified" type="checkbox"><span>I verified the withholding duty and the absence of reasonable justification for the shortfall.</span></label>
   <p id="missedResult" role="status">${otherPenaltyPrompt}</p>
  </fieldset>
  <fieldset class="finance-debt-row" id="booksAdditionCheck">
   <legend>Missing required accounting records · §191ב</legend>
   <p>Use taxable income covered by the bookkeeping requirement. If you started keeping books late in your first year of obligation, use only the income from the period when books were required and missing.</p>
   <div class="finance-two">${penaltyMoneyInput('booksIncome','Relevant taxable income')}
    <div><label for="booksRate">Tax addition under §191ב(a)</label><select id="booksRate"><option value="">Choose the verified rate</option><option value="10">10% · first year of the failure</option><option value="20">20% · subsequent year of the failure</option></select></div>
    <div><label for="booksAdvanceStatus">Advance payment adjustment</label><select id="booksAdvanceStatus"><option value="">Applicability unverified</option><option value="applies">Adjustment applies</option><option value="exception">Tax officer accepted proof of records or no duty in assessment year</option></select></div>
    <div><label for="booksBaseRate">Tax addition in the year used to set advances</label><select id="booksBaseRate"><option value="">Unverified</option><option value="0">No addition</option><option value="10">10% addition</option><option value="20">20% addition</option></select></div>
   </div>
   <label class="check"><input id="booksVerified" type="checkbox"><span>I verified the relevant taxable income, period and tax-addition rate.</span></label>
   <p id="booksResult" role="status">${otherPenaltyPrompt}</p>
  </fieldset>
  <a href="legal/income-tax-ordinance-btl.pdf#page=148" target="_blank" rel="noopener">Read §§191א and 191ב in the Ordinance ↗</a>
 </details>`;
}

function updateOtherPenalties(event){
 if(event.target.closest('#missedWithholdingCheck')){
  if(event.target.id!=='missedVerified')$('missedVerified').checked=false;
  const check=missedWithholdingPenalty({required:num('missedRequired'),withheld:num('missedWithheld'),scopeVerified:$('missedVerified').checked});
  $('missedResult').textContent=check?`15% × ${fmt(check.shortfall)} of missed withholding = ${fmt(check.penalty)}.`:otherPenaltyPrompt;
 }
 if(event.target.closest('#booksAdditionCheck')){
  if(['booksIncome','booksRate'].includes(event.target.id))$('booksVerified').checked=false;
  const rate=num('booksRate');
  const advanceStatus=$('booksAdvanceStatus').value;
  const check=booksTaxAddition({taxableIncome:num('booksIncome'),rate,advanceStatus,baseYearRate:num('booksBaseRate'),scopeVerified:$('booksVerified').checked});
  if(!check){$('booksResult').textContent=otherPenaltyPrompt;return;}
  let advances='Confirm the assessment-year adjustment and any base-year addition to check the increase in advances.';
  if(advanceStatus==='exception')advances='The confirmed assessment-year exception removes this increase in advances.';
  else if(check.advanceIncrease!==null)advances=`Advance increase: ${check.grossAdvanceIncrease}% minus ${check.reduction} percentage points = ${check.advanceIncrease}%.`;
  else if(advanceStatus==='applies'&&check.reduction!==null)advances='The base-year reduction exceeds the starting increase. Check how the tax office treated that difference.';
  $('booksResult').textContent=`Tax addition: ${rate}% × ${fmt(num('booksIncome'))} = ${fmt(check.addition)}. ${advances}`;
 }
}

function renderDeficiency(){
 return `<fieldset class="finance-debt-row" id="deficiencyCheck">
  <legend>Check a §191 deficiency penalty</legend>
  <p>Use the tax amounts and statutory sections on your assessment and penalty notice. Enter amounts in whole shekels.</p>
  <div class="finance-two">
   <div><label for="deficiencyYear">Tax year assessed</label><select id="deficiencyYear"><option value="2025">2025</option><option value="2026">2026</option><option value="2027">2027</option><option value="2028">2028</option><option value="2029">2029 or later</option></select></div>
   <div><label for="deficiencyFilingStatus">Return or assessment basis</label><select id="deficiencyFilingStatus"><option value="filed">§131 return filed</option><option value="no-return-145b">No return filed · assessment under §145(b)</option></select></div>
   <div><label for="deficiencyBranch">Paragraph cited on the notice</label><select id="deficiencyBranch"><option value="">Choose a paragraph</option>${Object.entries(DEFICIENCY_BRANCHES).map(([id,{label}])=>`<option value="${id}">${label}</option>`).join('')}</select></div>
   <div><label for="deficiencyAssessed">Tax due under the assessment · ₪</label><input id="deficiencyAssessed" type="number" min="0" max="1000000000000" step="1" inputmode="numeric"></div>
   <div id="deficiencyReportedField"><label for="deficiencyReported">Tax due on the filed return · ₪</label><input id="deficiencyReported" type="number" min="0" max="1000000000000" step="1" inputmode="numeric"></div>
  </div>
  <p id="deficiencyThresholdComparison" class="field-help" role="status"></p>
  <p id="deficiencyGrounds" class="field-help" role="status"></p>
  <div class="finance-two">
   <div><label for="deficiencyIndictment">Has an indictment been filed against you for the same act and on a ground listed in §191(b)–(c1)?</label><select id="deficiencyIndictment">${deficiencyStatusOptions}</select></div>
   <div id="deficiencyPriorField" hidden><label for="deficiencyPrior">Has a §191(c1) penalty already been imposed for this deficiency?</label><select id="deficiencyPrior" disabled>${deficiencyStatusOptions}</select></div>
  </div>
  <label class="check"><input id="deficiencyVerified" type="checkbox"><span>I verified the amounts, the paragraph and its conditions from the records, including the treatment of any separate §81ב addition.</span></label>
  <div id="deficiencyResult" class="finance-output" role="status">${deficiencyPrompt}</div>
 </fieldset>
 <details class="finance-sources"><summary>How to check the grounds and the amount</summary>
 <p>When no §131 return was filed and the officer assessed tax under §145(b), §191(a) treats the full assessed tax as the deficiency. For an ordinary §191(b) penalty, the taxpayer can still provide evidence of why they did not file. <a href="#year-end/procedure/missing">Review the assessment and filing steps →</a></p>
 <p>Section 191(b) requires a shortfall greater than 50% of tax due under the assessment. The 2025 annual guide describes assessed tax at least 50% higher than tax reported. For example, a ₪50,000 shortfall on ₪150,000 assessed and ₪100,000 reported is one third of assessed tax and exactly half of reported tax. Only the guide’s comparison reaches its threshold.</p>
 <p>The State Comptroller’s worked example uses ₪500,000 of assessed tax and a ₪300,000 shortfall. The shortfall is 60% of assessed tax and the 15% penalty comes to ₪45,000 if the other conditions are met.</p>
 <p>Amendment 277 adds a separate definition for the §81ב addition for returns covering tax year 2029 onward.</p>
 <p>For the ordinary penalty, the Supreme Court examined the reporting as a whole, including what the taxpayer knew, what they checked and what explained the errors. A genuine legal position held in good faith can support an explanation. Advice based on incorrect facts may carry little weight. <a href="https://www.capitax.co.il/Attachments/3454-21.pdf#page=14" target="_blank" rel="noopener">Read the Supreme Court’s Yeynot Bitan decision ↗</a></p>
 <p>The five grounds in §191(c1) cover a failure to disclose a reportable transaction, a qualifying departure from a tax ruling without the required disclosure, specified artificial or fictitious tax planning under §86, an undisclosed reportable opinion, and an undisclosed reportable position. For a ruling departure, check the express, reasoned <a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_158%D7%91">§158B ruling</a> for the same matter issued within three years before filing and the prescribed disclosure form.</p>
 <p>Section 191(d) applies the assessment procedures in §§149–152 to the penalty. Keep the notice, its reasons and the records that support your response. <a href="#year-end/procedure">Review the objection steps →</a> · <a href="legal/income-tax-ordinance-btl.pdf#page=148" target="_blank" rel="noopener">Read §191 ↗</a></p>
 <div class="inline-actions"><a href="legal/evidence/amendment-277.pdf#page=11" target="_blank" rel="noopener">Read Amendment 277 ↗</a><a href="${GUIDE}#page=12" target="_blank" rel="noopener">Read the Tax Authority guide ↗</a><a href="legal/evidence/followup-historical-deficiency-state-audit.pdf#page=75" target="_blank" rel="noopener">See the State Comptroller example ↗</a></div></details>${renderOtherPenalties()}`;
}

function updateDeficiency(event){
 if(event.target.id!=='deficiencyVerified')$('deficiencyVerified').checked=false;
 const taxYear=num('deficiencyYear');
 const branch=$('deficiencyBranch').value;
 const priorApplies=branch==='ordinary'||branch==='deliberate';
 $('deficiencyPriorField').hidden=!priorApplies;
 $('deficiencyPrior').disabled=!priorApplies;
 if(event.target.id==='deficiencyBranch'||event.target.id==='deficiencyYear'||event.target.id==='deficiencyFilingStatus'){
  $('deficiencyIndictment').value='';
  $('deficiencyPrior').value='';
 }
 $('deficiencyGrounds').textContent=DEFICIENCY_BRANCHES[branch]?.grounds??'';
 const filingStatus=$('deficiencyFilingStatus').value;
 const noReturn=filingStatus==='no-return-145b';
 $('deficiencyReportedField').hidden=noReturn;
 $('deficiencyReported').disabled=noReturn;
 const facts={taxYear,assessedTax:num('deficiencyAssessed'),reportedTax:num('deficiencyReported'),filingStatus};
 const comparison=compareDeficiencyThresholds(facts);
 const comparisonOutput=$('deficiencyThresholdComparison');
 comparisonOutput.textContent='';
 if(noReturn)comparisonOutput.textContent='For a §145(b) assessment without a return, §191(a) uses the full tax assessed. This worksheet covers the ordinary §191(b) branch for that case.';
 if(branch==='ordinary'&&comparison?.guideShare!=null){
  const statuteShare=comparison.share===null?'assessed tax is zero':`${(comparison.share*100).toFixed(2)}% of assessed tax`;
  const guidePercent=(comparison.guideShare*100).toFixed(2);
  const statuteResult=comparison.exceedsHalf?'threshold met':'threshold unmet';
  const guideResult=comparison.meets2025Guide?'threshold met':'threshold unmet';
  const conflict=comparison.exceedsHalf===comparison.meets2025Guide?'':' The two tests give different results for these amounts.';
  comparisonOutput.textContent=`§191(b): ${statuteShare} (${statuteResult}). 2025 guide: ${guidePercent}% of reported tax (${guideResult}).${conflict}`;
 }
 const output=$('deficiencyResult');
 if(taxYear>=2029){output.textContent='For 2029 onward, check the amended definition and any separate §81ב addition.';return;}
 const bar=deficiencyPenaltyBar({branch,indictment:$('deficiencyIndictment').value,priorDisclosurePenalty:$('deficiencyPrior').value});
 if(bar==='same-act-indictment'){
  output.textContent='§191(c3) bars a deficiency penalty for that same act. If you already paid the penalty, the section provides for a refund with §159א(a) indexation and interest from payment to refund.';
  return;
 }
 if(bar==='prior-disclosure-penalty'){
  output.textContent='§191(c2) bars a further §191(b) or §191(c) penalty for a deficiency already penalized under §191(c1).';
  return;
 }
 if(!branch){output.textContent=deficiencyPrompt;return;}
 if(noReturn&&branch!=='ordinary'){output.textContent='For this penalty paragraph, check the assessment and the specific grounds stated on the notice.';return;}
 if(bar==='check-records'){
  output.textContent='Check the indictment and any existing penalty in the records before calculating an amount.';
  return;
 }
 const check=deficiencyPenalty({...facts,branch,scopeVerified:$('deficiencyVerified').checked});
 if(!check){output.textContent=deficiencyPrompt;return;}
 const ratio=check.share===null?'Share unavailable when assessed tax is zero.':`${(check.share*100).toFixed(2)}% of assessed tax.`;
 const half=check.exceedsHalf?'The deficiency exceeds half of assessed tax.':'The deficiency does not exceed half of assessed tax.';
 const additional=branch==='disclosure'?(check.exceedsDisclosureMinimum?' It exceeds ₪500,000.':' It does not exceed ₪500,000.') :'';
 const amount=check.amount===null?'This check shows no amount for the selected branch.':`${check.percent}% × ${fmt(check.deficiency)} = ${fmt(check.amount)} before interest and indexation.`;
 if(branch==='deliberate'&&!check.exceedsHalf){
  output.textContent=`Deficiency ${fmt(check.deficiency)}. ${ratio} The worksheet covers §191(c) amounts above half of assessed tax. Verify how §191(c) applies to the case before drawing a conclusion.`;
  return;
 }
 output.textContent=`Deficiency ${fmt(check.deficiency)}. ${ratio} ${half}${additional} ${amount}`;
}

const lateFinePrompt='Choose the branch and enter the confirmed rate and count.';

const lateFineCasePrompt='Check whether a criminal case was filed for the same failure to file.';
const lateFineCaseMessages={
 unpaid:'Section 189(b) bars the §188 fine for that same offence. Check that the unpaid charge is closed on your tax account.',
 paid:'Section 189(b) calls for return of the fine paid for that same offence. Match the payment to the refund or credit on your account.',
 acquitted:'If you were acquitted, §189(b) also calls for indexation and interest under §159א(a) from the fine payment date to the refund date. Reconcile the fine principal and the added amounts separately.',
 different:'Verify whether the prosecution covers the exact failure to file cited on the §188 notice. A fine payment or a bookkeeping tax increase does not remove criminal liability under §189(a).'
};
function renderLateFine(){


 return `<fieldset class="finance-debt-row" id="lateFineCheck">
  <legend>Check the arithmetic on a §188 notice</legend>
  <label for="lateFineBranch">What was filed late or missing?</label><select id="lateFineBranch"><option value="">Choose a branch</option>${Object.entries(LATE_FINE_BRANCHES).map(([id,{label}])=>`<option value="${id}">${label}</option>`).join('')}</select>
  <div class="finance-two">
   <div><label for="lateFineRate">Confirmed indexed rate · ₪</label><input id="lateFineRate" type="text" inputmode="decimal" aria-describedby="lateFineRateHelp"><p class="field-help" id="lateFineRateHelp">Enter the confirmed amount per full month or per recipient.</p></div>
   <div><label id="lateFineUnitsLabel" for="lateFineUnits">Full months or recipients</label><input id="lateFineUnits" type="number" min="0" step="1" inputmode="numeric"></div>
  </div>
  <div id="lateFinePeriodControls" hidden>
   <div id="lateFinePeriods"></div>
   <button type="button" class="button secondary" id="lateFineAddPeriod">＋ Add a rate period</button>
   <p class="field-help">If the confirmed rate changed, enter each full month once. If the notice gives only a total, ask the tax office for the rate and month count for each period.</p>
  </div>
  <p id="lateFineResult" role="status">${lateFinePrompt}</p>
  <ol id="lateFineBreakdown" hidden></ol>
 </fieldset>
 <details class="finance-sources">
  <summary>Check what a criminal filing means for a §188 fine</summary>
  <p>Use the filed case document and the §188 notice. Compare the return, period and failure to file described in both.</p>
  <label for="lateFineCase">What do the case and payment records show?</label>
  <select id="lateFineCase"><option value="">Choose the verified outcome</option><option value="unpaid">Case filed for the same failure to file · fine unpaid</option><option value="paid">Case filed for the same failure to file · fine paid</option><option value="acquitted">Acquitted of the same failure to file · fine paid</option><option value="different">Different breach or matching facts unverified</option></select>
  <p id="lateFineCaseResult" role="status">${lateFineCasePrompt}</p>
  <a href="legal/income-tax-ordinance-btl.pdf#page=147" target="_blank" rel="noopener">Read §189 in the Ordinance ↗</a>
 </details>
 <details class="finance-sources">
  <summary>How rate changes and extensions affect the fine</summary>
  <p>Section 188(h) adjusts the amounts each 1 January. If income ceilings are adjusted during the year under §120ב(b), the Director may also adjust these amounts that month. <a href="legal/income-tax-ordinance-btl.pdf#page=147" target="_blank" rel="noopener">Read §188(e) and (h) ↗</a></p>
  <p>Amendment 99 set an express higher rate after an extension for both annual returns and capital statements. From 1 January 2016, Amendment 210 replaced the annual-return formula, including that clause, with one monthly base. Instruction 11/2023 describes doubling for additional months after an approved extension. The Tax Authority’s April 2026 notice for representatives filing 2025 returns refers back to that instruction for the extension arrangements. Ask the tax office for the statutory basis and rate periods of any doubled annual-return charge. Under §188(g), a capital statement filed after a later date approved at your request has a separate rate from that later date.</p>
  <p><a href="legal/evidence/followup-historical-amendment99-fines.pdf#page=1">Read Amendment 99 ↗</a> · <a href="legal/evidence/followup-historical-extensions2025-notice.pdf#page=2" target="_blank" rel="noopener">April 2026 Tax Authority notice ↗</a></p>
  <div class="inline-actions"><a href="legal/evidence/gazette-2511.pdf#page=24" target="_blank" rel="noopener">Read the enacted amendment ↗</a><a href="legal/evidence/extensions-2022-instruction.pdf#page=5" target="_blank" rel="noopener">Read the 2022 filing instruction ↗</a></div>
 </details>`;
}

let lateFinePeriodId=0;
function addLateFinePeriod(){
 const id=++lateFinePeriodId;
 const row=document.createElement('fieldset');
 row.className='finance-debt-row';
 row.dataset.lateFinePeriod='';
 row.innerHTML=`<legend>Additional rate period</legend><div class="finance-two">
  <div><label for="lateFineRate-${id}">Confirmed monthly rate · ₪</label><input id="lateFineRate-${id}" data-period-rate type="text" inputmode="decimal"></div>
  <div><label for="lateFineUnits-${id}">Full months at this rate</label><input id="lateFineUnits-${id}" data-period-units type="number" min="1" step="1" inputmode="numeric"></div>
 </div><button type="button" class="text-button" data-remove-late-fine-period>Remove this period</button>`;
 $('lateFinePeriods').append(row);
 row.querySelector('[data-period-rate]').focus();
}

function updateLateFine(branchChanged=false){
 const branch=$('lateFineBranch').value;
 const unit=LATE_FINE_BRANCHES[branch]?.unit;
 const units=$('lateFineUnits');
 const rate=$('lateFineRate');
 const extra=$('lateFinePeriods');
 const output=$('lateFineResult');
 const breakdown=$('lateFineBreakdown');
 if(branchChanged){
  rate.value='';
  units.value='';
  extra.replaceChildren();
 }
 const monthly=unit==='full month';
 $('lateFinePeriodControls').hidden=!monthly;
 $('lateFineAddPeriod').disabled=!monthly;
 breakdown.replaceChildren();
 breakdown.hidden=true;
 const multiple=extra.children.length>0;
 $('lateFineUnitsLabel').textContent=unit==='recipient'?'Recipients missing a certificate':monthly?(multiple?'Full months at the first rate':'Full months of delay'):'Full months or recipients';
 const periods=[{rate:rate.value.trim(),units:units.validity.valid?num(units.id):NaN}];
 for(const row of extra.children){
  const count=row.querySelector('[data-period-units]');
  periods.push({rate:row.querySelector('[data-period-rate]').value.trim(),units:count.validity.valid?num(count.id):NaN});
 }
 const items=periods.map(period=>lateFineAmount(branch,period.rate,period.units));
 if(items.some(item=>item===null)){
  output.textContent=multiple?'Enter the confirmed rate and full-month count for each period.':lateFinePrompt;
  return;
 }
 const line=(item,count)=>`${fmt(item.rate)} × ${count} ${item.unit}${count===1?'':'s'} = ${fmt(item.amount)}`;
 if(!multiple){
  output.textContent=`${line(items[0],periods[0].units)} before any adjustment or payment.`;
  return;
 }
 const total=lateFinePeriodTotal(branch,periods);
 if(total===null){
  output.textContent='The combined amount is too large for this worksheet.';
  return;
 }
 output.textContent=`Total across ${periods.length} periods · ${fmt(total)} before adjustments or payments.`;
 for(const [index,item] of items.entries()){
  const entry=document.createElement('li');
  entry.textContent=line(item,periods[index].units);
  breakdown.append(entry);
 }
 breakdown.hidden=false;
}

function renderReportingPenalty(){
 return `<fieldset class="finance-debt-row">
  <legend>Check the amount on a §195ב notice</legend>
  <p>Use the verified date the charge notice was sent. If the court stayed payment during a petition, use the date of the decision on the petition. The published amounts here cover 2023–2026.</p>
  <div class="finance-two">
   <div><label for="reportPenaltyBranch">Branch shown on the notice</label><select id="reportPenaltyBranch"><option value="">Choose a branch</option>${Object.entries(REPORT_PENALTY_2026).map(([id,{label}])=>`<option value="${id}">${label}</option>`).join('')}</select></div>
   <div><label for="reportPenaltyDate">Verified date for the amount</label><input id="reportPenaltyDate" type="date" min="2023-01-01" max="2026-12-31"></div>
   <div><label for="reportPenaltyMonths">Full months shown on the notice</label><input id="reportPenaltyMonths" type="number" min="0" step="1" inputmode="numeric"></div>
  </div>
  <div id="reportActivityScope" hidden><label class="check"><input id="reportActivityConfirmed" type="checkbox" disabled><span>I verified the notice concerns a required no-activity report for the third quarter of 2026 or later.</span></label></div>
  <p id="reportPenaltyResult" role="status">Choose the branch, enter the amount date and enter the verified number of full months.</p>
  <a id="reportPenaltySource" target="_blank" rel="noopener" hidden>Open the published amount table ↗</a>
 </fieldset>${renderReportingPenaltyNotice()}${renderReportingPenaltyRefund()}`;
}

function updateReportingPenalty(){
 const months=$('reportPenaltyMonths'), date=$('reportPenaltyDate'), branch=$('reportPenaltyBranch').value;
 const noActivity=branch==='noActivity', confirmed=$('reportActivityConfirmed');
 $('reportActivityScope').hidden=!noActivity;
 confirmed.disabled=!noActivity;
 if(!noActivity)confirmed.checked=false;
 const check=months.validity.valid&&date.validity.valid?reportingPenaltyAmount({date:date.value,branch,fullMonths:num(months.id),qualifyingNoActivity:confirmed.checked}):null;
 $('reportPenaltyResult').textContent=check
  ?`${fmt(check.monthly)} × ${check.fullMonths} full month${check.fullMonths===1?'':'s'} = ${fmt(check.amount)} before any adjustment or payment.`
  :noActivity&&date.value&&date.value<'2026-07-01'?'Check the notice. This no-activity branch begins with the third quarter of 2026.'
  :!date.validity.valid?'The published tables here cover amount dates from 2023 through 2026.'
  :noActivity&&date.value&&!confirmed.checked?'Verify the no-activity reporting period before comparing the amount.'
  :'Choose the branch, enter the amount date and enter the verified number of full months.';
 const link=$('reportPenaltySource');
 link.hidden=!check;
 if(check){const source=REPORT_PENALTY_RATE_SOURCES[check.year];link.href=source.href;link.textContent=`Open ${source.label} ↗`;}
 else link.removeAttribute('href');
}

function renderReportingPenaltyNotice(){
 return `<details class="finance-sources" id="reportNoticePanel" open><summary>Compare payment and response dates on a §195ב notice</summary>
  <p>Sections 195ג and 195ד count 30 days from dispatch of the written charge notice. Written arguments go to the Director with an affidavit verifying the facts. Sending arguments leaves the payment period in place.</p>
  <form id="reportNoticeForm">
   <div class="finance-two">
    <label>Verified date the charge notice was sent<input name="sentDate" type="date" required></label>
    <label>Date paid, if known<input name="paymentDate" type="date"></label>
    <label>Date written arguments were submitted, if known<input name="argumentsDate" type="date"></label>
    <label>Petition and payment stay<select name="petition"><option value="none">No court petition</option><option value="no-stay">Petition without a stay</option><option value="director-consent">Director consented to a stay during the petition</option><option value="court-stay">Court ordered a stay during the petition</option></select></label>
    <label id="reportNoticeDecision" hidden>Date of the decision on the petition, if issued<input name="decisionDate" type="date" disabled></label>
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified the dispatch date of the actual §195ב charge notice and the status of any petition or stay shown above.</span></label>
   <button type="submit" class="button primary">Compare the dates →</button>
  </form>
  <div id="reportNoticeResult" aria-live="polite"></div>
  <p class="field-help">Day 30 is a calendar reference. A statutory rest day on the last day or an applicable special rule can change the deadline. Follow the terms of any stay.</p>
  <div class="inline-actions"><a href="legal/income-tax-ordinance-btl.pdf#page=150" target="_blank" rel="noopener">Read §§195ג–195ט in the Ordinance ↗</a><a href="legal/evidence/followup-historical-provider-instruction-13-2025.pdf#page=3" target="_blank" rel="noopener">Tax Authority procedure for financial-service providers ↗</a></div>
 </details>`;
}

function updateReportingPenaltyNotice(event){
 const form=event.target, out=$('reportNoticeResult');
 const r=reportingPenaltyNoticeTiming({...Object.fromEntries(new FormData(form)),confirmed:form.elements.confirmed.checked});
 if(r.status!=='reference'){
  out.textContent=r.status==='check-decision'?'Check the date of the decision on the petition.':'Check the notice date, any payment or response dates, and the petition status.';
  return;
 }
 const compare={before:'before day 30',on:'on day 30',after:'after day 30'};
 const stay={
  'no-stay':'The petition itself leaves the payment period in place.',
  'director-consent':'Use the scope and dates of the Director’s consent. The amount reference remains the dispatch date under §195ה.',
  'court-stay':'Use the scope and dates of the court stay. Under §195ה the applicable amount comes from the date the court decides the petition.',
 }[r.petition];
 const transfer=r.amountDate&&REPORT_PENALTY_RATE_SOURCES[Number(r.amountDate.slice(0,4))]?`<button type="button" class="button secondary" data-report-amount-date="${r.amountDate}">Use this date in the amount check ↑</button>`:'';
 out.innerHTML=`<div class="finance-output"><h5>Day 30 · ${r.day30}</h5><p>Calendar reference for both payment and written arguments.</p>${r.payment?`<p>Payment recorded ${compare[r.payment]}.</p>`:''}${r.writtenArguments?`<p>Written arguments recorded ${compare[r.writtenArguments]}.</p>`:''}${stay?`<p>${stay}</p>`:''}<p>${r.amountDate?`Date for choosing the published penalty amount · ${r.amountDate}`:'Amount date pending the decision on the petition.'}</p>${transfer}</div>`;
}

function renderReportingPenaltyRefund(){
 return `<details class="finance-sources" id="reportRefundPanel"><summary>Check a penalty cancellation or refund</summary>
  <p>Use the written decision or the filed indictment for the same breach. If you paid the penalty, the covered refund starts with what you paid, plus indexation and interest under §159א(a) from payment to refund.</p>
  <form id="reportRefundForm">
   <div class="finance-two">
    <label>What does the record show?<select name="outcome"><option value="">Choose the verified outcome</option><option value="director-cancelled">The Director cancelled the notice after written arguments</option><option value="petition-accepted">The court accepted the petition against this charge</option><option value="indictment-annual">Indictment filed under §216(4) for the same breach</option><option value="indictment-withholding">Indictment filed under §216(4א) for the same breach</option><option value="unclear">None of these or still to verify</option></select></label>
    <label>Was this penalty paid?<select name="paid"><option value="">Check the payment record</option><option value="yes">Yes</option><option value="no">No</option></select></label>
   </div>
   <fieldset class="finance-debt-row" id="reportRefundRecords" hidden disabled><legend>Payment and refund records</legend>
    <div class="finance-two">
     <label>Penalty actually paid · ₪<input name="paymentAmount" type="number" min="0.01" max="999999999.99" step="0.01" inputmode="decimal" required></label>
     <label>Actual payment date<input name="paymentDate" type="date" required></label>
     <label>Actual refund date, if posted<input name="refundDate" type="date"></label>
     <label>Refund credited for this penalty · ₪<input name="creditedAmount" type="number" min="0" max="999999999.99" step="0.01" inputmode="decimal"></label>
    </div>
    <p class="field-help">Use one verified payment matched to its refund. Leave the refund date and amount blank if it is still pending.</p>
   </fieldset>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I checked the actual §195ב notice, the case documents and any payment or refund for that same breach.</span></label>
   <button type="submit" class="button primary">Review the outcome →</button>
  </form>
  <div id="reportRefundResult" aria-live="polite"></div>
  <div class="inline-actions"><a href="legal/income-tax-ordinance-btl.pdf#page=151" target="_blank" rel="noopener">Read the penalty refund provisions ↗</a><a href="legal/income-tax-ordinance-btl.pdf#page=157" target="_blank" rel="noopener">Read §216(4) and (4א) ↗</a></div>
 </details>`;
}

function updateReportingPenaltyRefund(event){
 const form=event.target,out=$('reportRefundResult');
 const result=reportingPenaltyRefundReference({...Object.fromEntries(new FormData(form)),confirmed:form.elements.confirmed.checked});
 if(result.status==='unpaid'){
  out.textContent=result.section==='§195ח(b)'?'Section 195ח(b) bars the administrative charge for the breach covered by the qualifying indictment. There is no payment to refund.':`${result.section} covers refund of amounts already paid. Keep the decision and check that the unpaid notice is closed in the account.`;
  return;
 }
 if(result.status!=='reference'){
  const message={
   'check-outcome':'Verify the actual cancellation, accepted petition or filed indictment for the same breach before applying a refund rule.',
   'check-payment':'Check whether this penalty was paid.',
   'review-amounts':'Enter the positive payment and any verified amount credited for this same penalty.',
   'review-dates':'Check the payment and refund dates. A credited amount needs its refund date.',
  };
  out.textContent=message[result.status]??'Verify the notice, outcome and payment records.';
  return;
 }
 const span=result.to?`${result.from} to ${result.to} · ${result.days} elapsed days`:`From ${result.from} to the actual refund date`;
 const comparison=result.credit===null?'':`<p>Recorded credit ${fmt(result.credit)}. ${result.difference===0?'It equals the principal.':`${fmt(Math.abs(result.difference))} ${result.difference>0?'above':'below'} recorded principal.`} Check the office’s breakdown of indexation and interest.</p>`;
 out.innerHTML=`<div class="finance-output"><h5>${result.section} · ${fmt(result.principal)} paid principal</h5><p>Indexation and interest period under §159א(a) · ${span}.</p>${comparison}</div>`;
}
const institutionPrompt='Choose the branch, enter the applicable amount date and confirm the repeat status.';
function renderInstitutionPenalty(){
 return `<fieldset class="finance-debt-row">
  <legend>Check one financial institution penalty</legend>
  <p>Under §195טז, use the date the payment demand was delivered. If the institution made no arguments, use the date the intention notice was delivered. If the Director or court stayed payment during an appeal, use the date of the appeal decision.</p>
  <div class="finance-two">
   <div><label for="institutionPenaltyBranch">Failure described in the notice</label><select id="institutionPenaltyBranch"><option value="">Choose a branch</option>${Object.entries(INSTITUTION_PENALTY_2026).map(([id,{label}])=>`<option value="${id}">${label}</option>`).join('')}</select></div>
   <div><label for="institutionPenaltyDate">Applicable amount date, 2023–2026</label><input id="institutionPenaltyDate" type="date" min="2023-01-01" max="2026-12-31"></div>
  </div>
  <label for="institutionPenaltyRepeat">Repeat status under §195יד</label><select id="institutionPenaltyRepeat"><option value="">Choose the verified status</option><option value="ordinary">Verified as an ordinary breach</option><option value="repeat">Verified as a repeat breach</option></select>
  <p class="field-help">A repeat requires a breach of the same provision within two years of a previous breach for which a penalty was imposed.</p>
  <p id="institutionPenaltyResult" role="status">${institutionPrompt}</p>
  <p class="field-help">Compare this statutory amount with the notice. Review any reduction, interest, indexation and payments separately.</p>
  <a id="institutionPenaltySource" target="_blank" rel="noopener" hidden>Open the published amount table ↗</a>
 </fieldset>
 ${renderInstitutionRepeat()}
 ${renderInstitutionPenaltySequence()}
 <details class="finance-sources">
  <summary>Historical warning before an intention notice</summary>
  <p>For a historical intention notice, check whether the warning period applied when the notice was delivered. The original two-year window began on 4 February 2017. Keep the written warning, proof of delivery and any evidence of correction within 60 days.</p>
  <div class="inline-actions"><a href="#ordinance/${encodeURIComponent('סעיף_195כד')}">Read the warning timeline →</a></div>
 </details>`;
}

function renderInstitutionRepeat(){
 const options='<option value="unknown">Still to verify</option><option value="yes">Yes</option><option value="no">No</option>';
 return `<details class="finance-sources" id="institutionRepeatPanel"><summary>Compare the earlier and current breach under §195יד</summary>
  <p>A repeat breach under §195יד adds an amount equal to the base penalty. Check that the same provision was breached and that a penalty was imposed for the earlier breach. The two-year comparison starts from the date of that breach.</p>
  <form id="institutionRepeatForm">
   <div class="finance-two">
    <label>Verified date of the earlier breach<input name="earlier" type="date" required></label>
    <label>Verified date of the current breach<input name="current" type="date" required></label>
    <label>Do the two records cite the same legal provision?<select name="sameProvision">${options}</select></label>
    <label>Was a penalty imposed for this earlier breach?<select name="priorPenalty">${options}</select></label>
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I used the dates of the breaches themselves and checked that the earlier record concerns the same institution.</span></label>
   <button type="submit" class="button primary">Compare the breaches →</button>
  </form>
  <div id="institutionRepeatResult" aria-live="polite"></div>
  <div class="inline-actions"><a href="legal/evidence/amendment-227.pdf#page=10" target="_blank" rel="noopener">Read the enacted repeat-breach rule ↗</a><a href="legal/evidence/followup-procedure-interpretation-law-1981.pdf#page=3" target="_blank" rel="noopener">Read the calendar rules in §10 ↗</a></div>
 </details>`;
}

function updateInstitutionRepeat(event){
 const out=$('institutionRepeatResult'),form=event.target;
 const result=institutionRepeatReference({...Object.fromEntries(new FormData(form)),confirmed:form.elements.confirmed.checked});
 if(result.status!=='reference'){out.textContent='Check both verified breach dates and their order.';return;}
 const comparison={
  before:'The current breach date is before the two-year anniversary.',
  on:'The current breach is dated on the anniversary. Verify how the boundary applies before using a repeat amount.',
  after:'The current breach date is after the two-year anniversary.',
  'same-date':'The dates are the same. Check that there were two distinct breaches and which came first.',
 }[result.when];
 const evidence={
  matches:'Your entries show the same provision and a penalty imposed for the earlier breach.',
  'does-not-match':'The earlier breach in these records fails one or both of the same-provision and prior-penalty conditions.',
  'check-records':'Check the provision shown in each record and obtain the earlier penalty decision.',
 }[result.evidence];
 out.innerHTML=`<div class="finance-output"><h5>Two-year calendar reference · ${result.anniversary}</h5><p>${comparison}</p><p>${evidence}</p><p class="field-help">Check any other earlier breaches and the actual repeat finding before choosing a status in the amount check.</p></div>`;
}

function renderInstitutionPenaltySequence(){
 return `<details class="finance-sources" id="institutionNoticePanel" open><summary>From notice of intention to payment demand</summary>
  <p>Check that the initial notice identifies the breach, amount, payment period, right to respond, and possible increase for a repeat breach. Section 195יב gives 30 days from delivery to make written arguments. To ask to speak, include the request in the written arguments. The Director can allow up to 30 extra days.</p>
  <form id="institutionNoticeForm">
   <div class="finance-two">
    <label>Verified date the intention notice was delivered<input name="noticeDate" type="date" required></label>
    <label>What happened next?<select name="outcome"><option value="pending">Arguments period open or outcome unclear</option><option value="submitted">Arguments submitted</option><option value="no-arguments">Verified period ended without arguments</option><option value="closed">Written decision imposing no penalty</option></select></label>
    <label>Verified final day for arguments, if known<input name="verifiedEnd" type="date" aria-describedby="institutionNoticeEndHelp"></label>
    <label id="institutionDemandDate" hidden>Verified delivery of the written payment demand, if issued<input name="demandDate" type="date" disabled></label>
   </div>
   <p id="institutionNoticeEndHelp" class="field-help">Enter the case-specific final day after checking any approved extension or applicable rest-day rule. This date is needed to show when an unanswered notice becomes a payment demand.</p>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I checked the actual §195יא notice, its delivery and any extension, response or written decision entered above.</span></label>
   <button type="submit" class="button primary">Review the sequence →</button>
  </form>
  <div id="institutionNoticeResult" aria-live="polite"></div>
  <p class="field-help">Day 30 is a calendar reference. Check the actual last day or any appeal and stay separately.</p>
  <div class="inline-actions"><a href="legal/evidence/amendment-227.pdf#page=9" target="_blank" rel="noopener">Read the enacted notice and payment rules ↗</a><a href="legal/income-tax-ordinance-btl.pdf#page=152" target="_blank" rel="noopener">Read the current Ordinance text ↗</a></div>
 </details>`;
}

function updateInstitutionPenaltySequence(event){
 const form=event.target,out=$('institutionNoticeResult');
 const r=institutionPenaltyProcedure({...Object.fromEntries(new FormData(form)),confirmed:form.elements.confirmed.checked});
 if(r.status!=='reference'){
  out.textContent=r.status==='check-demand-date'?'Check the verified delivery date of the payment demand.':'Check the date the intention notice was delivered and the verified final day for arguments.';
  return;
 }
 const guidance={
  pending:'Use the intention notice for the written response. Check for any approved extension and later decision.',
  submitted:'The Director gives a reasoned written decision. If a penalty is imposed, use the delivered written payment demand.',
  'no-arguments':'At the end of the verified arguments period, the unanswered intention notice is treated as a delivered payment demand. The amount date stays at the earlier delivery of the intention notice.',
  closed:'Keep the reasoned written decision that imposes no penalty and verify the account.',
 }[r.outcome];
 const amount=r.amountDate?`<p>Applicable amount date under §195טז · ${r.amountDate}</p>`:'';
 const payment=r.demandDelivery?`<p>${r.outcome==='no-arguments'?'Deemed':'Actual'} delivery of payment demand · ${r.demandDelivery}</p><p>Payment day 30 · ${r.paymentDay30??'check the date'}</p>`:r.outcome==='no-arguments'?'<p>Enter the verified final day to show the deemed delivery and payment reference.</p>':'';
 const transfer=institutionPenaltyRateSource(r.amountDate)?`<button type="button" class="button secondary" data-institution-amount-date="${r.amountDate}">Use this date in the amount check ↑</button>`:'';
 out.innerHTML=`<div class="finance-output"><h5>Arguments day 30 · ${r.argumentsDay30}</h5>${r.verifiedEnd?`<p>Verified final day for arguments · ${r.verifiedEnd}</p>`:''}<p>${guidance}</p>${payment}${amount}${transfer}</div>`;
}

function updateInstitutionPenalty(){
 const date=$('institutionPenaltyDate').value;
 const source=institutionPenaltyRateSource(date);
 const check=institutionPenaltyAmount($('institutionPenaltyBranch').value,date,$('institutionPenaltyRepeat').value);
 $('institutionPenaltyResult').textContent=check
  ?`Base ${fmt(check.base)} + repeat addition ${fmt(check.repeatAddition)} = ${fmt(check.total)}.`
  :date&&!source?'The published tables here cover amount dates from 2023 through 2026.':institutionPrompt;
 const link=$('institutionPenaltySource');
 link.hidden=!source;
 if(source){link.href=source.href;link.textContent=`Open ${source.label} ↗`;}
 else link.removeAttribute('href');
}
function download(name,rows){const u=URL.createObjectURL(downloadBlob([csv(rows.map(r=>r.map(v=>typeof v==='number'?String(v):v)))],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function renderAdvanceOffsetGuidance(){
 return `<div class="finance-output">
  <h5>Was withholding credited against the wrong advance?</h5>
  <p>Section 190א sets a penalty of three times the withholding amount established as improperly offset for lack of written evidence or for being outside the permitted period. Keep the certificate, the dates and the advance statement.</p>
  <p>The 2025 Tax Authority guide still gives a prior-month cutoff. Amendment 118 deleted that wording from §177(a). Verify any separate basis for the cutoff before using it to classify an offset.</p>
  <div class="inline-actions"><a href="#year-end/excess/penalty">Check the §190א amount →</a><a href="#ordinance/${encodeURIComponent('סעיף_177')}">Compare the §177 sources →</a></div>
 </div>`;
}

function renderWaiverPreparation(){
 return `<section class="finance-output" id="waiverPreparation">
  <h5>Prepare a written request</h5>
  <ol><li>List the charge, tax period and reduction requested. Explain what happened, when it happened and how it caused the delay.</li><li>Gather supporting records and contact the assessing office. Check any administrative fines, debts in related files and arrangements for payment.</li><li>Keep the written decision and check when any approved reduction is posted. Follow collection separately while the request is being considered.</li></ol>
  <p>A criminal investigation or indictment concerning the debt generally defers review. The procedure also gives separate handling for pending civil litigation and final judgments.</p>
  <details class="finance-sources"><summary>Check who can consider three common fines</summary>
   <p>These are the delegation limits in the 3 February 2025 procedure for ordinary cases. The assessing office reviews the grounds and decides who handles the request.</p>
   <div class="finance-two"><div><label for="waiverFineType">Fine on the notice</label><select id="waiverFineType"><option value="">Choose a fine</option>${Object.entries(WAIVER_FINE_TYPES).map(([key,{label}])=>`<option value="${key}">${label}</option>`).join('')}</select></div>${penaltyMoneyInput('waiverFineAmount','Requested reduction in whole shekels')}</div>
   <label class="check"><input id="waiverAllDebts" type="checkbox"><span>The office is handling all debts in this file together.</span></label>
   <p id="waiverFineResult" role="status">Choose the fine and enter the amount you are asking to reduce.</p>
   <a id="waiverFineSource" href="${WAIVER}#page=7" target="_blank" rel="noopener">Check the delegation table ↗</a>
  </details>
  <details class="finance-sources"><summary>Check limits for interest and indexation</summary>
   <p>Choose a row that the tax office confirmed applies. Enter the combined balance of interest and indexation, and the reduction you plan to request. Use whole shekels. For a balance with agorot, use the source table to check the exact limit.</p>
   <div class="finance-two">
    <div><label for="waiverInterestType">Debt category</label><select id="waiverInterestType"><option value="">Choose the confirmed category</option>${Object.entries(WAIVER_INTEREST_TYPES).map(([key,{label}])=>`<option value="${key}">${label}</option>`).join('')}</select></div>
    ${penaltyMoneyInput('waiverInterestBalance','Interest and indexation balance')}
    ${penaltyMoneyInput('waiverInterestRequest','Requested interest and indexation reduction')}
   </div>
   <div id="waiverInterestResult" role="status"><p>Enter the category, balance and requested reduction.</p></div>
   <p>The procedure lists separate treatment for the historical 1993 account category and excludes certain capital gains, dividends and other unlisted charges from these delegated powers.</p>
   <a id="waiverInterestSource" href="${WAIVER}#page=5" target="_blank" rel="noopener">Read the interest and indexation table ↗</a>
  </details>
  <a href="${WAIVER}#page=2" target="_blank" rel="noopener">Read the request and decision procedure ↗</a>
 </section>`;
}

function updateWaiverPreparation(){
 const type=$('waiverFineType').value;
 const roles=waiverFineRoles(type,num('waiverFineAmount'),$('waiverAllDebts').checked);
 $('waiverFineSource').href=WAIVER+'#page='+(WAIVER_FINE_TYPES[type]?.page??7);
 $('waiverFineResult').textContent=roles
  ?roles.map(({name,limit})=>`${name} (${limit===Infinity?'any amount':`up to ${fmt(limit)}`})`).join(' · ')
  :'Choose the fine and enter the amount you are asking to reduce.';
}

function updateWaiverInterest(){
 const type=$('waiverInterestType').value;
 const balance=num('waiverInterestBalance');
 const request=num('waiverInterestRequest');
 const roles=waiverInterestRoles(type,balance,request);
 $('waiverInterestSource').href=WAIVER+'#page='+(WAIVER_INTEREST_TYPES[type]?.page??5);
 const result=$('waiverInterestResult');
 if(!roles){
  result.textContent=request>balance?'The requested reduction exceeds the balance.':'Enter the category, balance and requested reduction.';
  return;
 }
 result.innerHTML=`<dl>${roles.map(({name,ceiling,withinLimit})=>`<dt>${name}</dt><dd>${fmt(ceiling)} · ${withinLimit?'Request within limit':'Request above limit'}</dd>`).join('')}</dl>`;
}

function renderEnforcementPreparation(){
 return `<section class="finance-output">
  <h5>Identify the document you received</h5>
  <label for="enforcementNotice">What does the document say?</label>
  <select id="enforcementNotice"><option value="">Choose a document</option>${Object.entries(ENFORCEMENT_NOTICES).map(([key,{label}])=>`<option value="${key}">${label}</option>`).join('')}</select>
  <p id="enforcementStatus" role="status">Choose a document to see the office, records and statutory provision.</p>
  <div id="enforcementRecords"></div>
 </section>`;
}

function selectedEnforcementNotice(){
 const key=$('enforcementNotice')?.value;
 return Object.hasOwn(ENFORCEMENT_NOTICES,key)?ENFORCEMENT_NOTICES[key]:null;
}

const specialCollectionRights='Under §194(d), a taxpayer who pays or gives security retains the objection and appeal routes in §§150–158. The amount paid is adjusted to reflect the outcome.';

function enforcementPreparationRows(){
 const notice=selectedEnforcementNotice();
 if(!notice)return [];
 const document=specialCollectionDocument($('specialCollectionDocument')?.value);
 return [['Selected document',notice.label],['Applicable section',notice.section],['Where to check',notice.office],...notice.records.map(record=>['Record to prepare',record]),['Official service',notice.url??'See the issuing office or court named on the document'],
  ...(document?[['Selected §194 document',document.label],['§194 provision',document.section],['How it works',document.meaning],...document.records.map(record=>['Record to prepare',record]),['Objection and appeal',specialCollectionRights]]:[])];
}

function renderRegistrarTiming(){
 return `<details class="finance-sources" id="registrarTimingPanel"><summary>Compare the dates in a §194א restriction application</summary>
  <p>For one covered tax debt, check when the payment demand was fully served and when the collection warrant (כתב הרשאה) was issued. The law uses two separate periods.</p>
  <form id="registrarTimingForm">
   <div class="finance-two">
    <label>Payment demand fully served<input name="service" type="date" required></label>
    <label>Collection warrant issued under §4<input name="warrant" type="date" required></label>
    <label>Date of the Director’s application <small>Optional</small><input name="application" type="date"></label>
   </div>
   <label class="check"><input type="checkbox" name="confirmed" required><span>I checked the documents for this debt, confirmed full service and checked for any separate timing rule.</span></label>
   <button type="submit" class="button secondary">Compare the dates</button>
  </form>
  <div id="registrarTimingResult" aria-live="polite"></div>
  <p class="field-help">An application date and a registrar’s decision serve different purposes. Check the notice, any pending payment arrangement, the amount of covered debt, any calendar adjustment and the actual decision separately.</p>
  <div class="inline-actions"><a href="./legal/evidence/followup-procedure-collection-205.pdf#page=2" target="_blank" rel="noopener">Ordinance · §194א(b) ↗</a><a href="./legal/evidence/amendment-266.pdf#page=3" target="_blank" rel="noopener">2023 change to the payment-demand wording ↗</a><a href="https://fs.knesset.gov.il/9/law/9_lsr_209361.PDF#page=3" target="_blank" rel="noopener">Interpretation Law · calendar counting ↗</a><a href="https://www.gov.il/he/service/restriction_information_appeal" target="_blank" rel="noopener">Collection Centre · restriction enquiries ↗</a></div>
 </details>`;
}

function updateRegistrarTiming(event){
 const out=$('registrarTimingResult'),f=event.target.elements;
 const r=registrarRestrictionTiming({service:f.service.value,warrant:f.warrant.value,application:f.application.value,confirmed:f.confirmed.checked});
 if(r.status!=='reference'){out.textContent='Check the date and scope of each document.';return;}
 const comparison={before:'The application date is before this reference.',on:'The application date is on this reference. Check when the period expired.',after:'The application date is after this reference.'};
 out.innerHTML=`<dl class="bonus-pay-steps">
  <div><dt>One calendar month from full service</dt><dd>${r.serviceReference} ${comparison[r.serviceComparison]??''}</dd></div>
  <div><dt>One year from the collection warrant</dt><dd>${r.warrantReference} ${comparison[r.warrantComparison]??''}</dd></div>
 </dl><p><strong>Later of the two calendar references · ${r.later}</strong></p>`;
}

function renderRegistrarReinstatement(){
 return `<details class="finance-sources" id="registrarReinstatementPanel"><summary>Check the notice for a reinstated restriction</summary>
  <p>Use this when a restriction was cancelled because you were keeping up with an approved payment schedule, and a registrar later reinstated it after payments stopped. The dates of both decisions matter.</p>
  <form id="registrarReinstatementForm">
   <div class="finance-two">
    <label>Date the restriction was cancelled<input name="cancelled" type="date" required></label>
    <label>Date the registrar reinstated it<input name="reinstated" type="date" required></label>
    <label>Which date does the notice document show?<select name="noticeType">
     <option value="">Still checking the notice</option><option value="registered-sent">Date the registered renewal notice was sent</option><option value="warning-served">Date the reinstatement warning was served</option>
    </select></label>
    <label>Date of sending or service from the selected document<input name="noticeDate" type="date"></label>
   </div>
   <label class="check"><input type="checkbox" name="confirmed" required><span>I checked the payment arrangement, the cancellation and reinstatement decisions, and any order or timing rule that applies to this notice.</span></label>
   <button type="submit" class="button secondary">Check the waiting period</button>
  </form>
  <div id="registrarReinstatementResult" aria-live="polite"></div>
  <p>Check the actual order, any payment or relief decision, and any calendar adjustment before relying on a date. You can contact the Collection Centre about cancellation or another hearing.</p>
  <div class="inline-actions"><a href="./legal/evidence/followup-procedure-collection-centre-2321.pdf#page=6" target="_blank" rel="noopener">Collection Centre Law · §7ג(c) ↗</a><a href="./legal/evidence/followup-procedure-collection-205.pdf#page=2" target="_blank" rel="noopener">Ordinance · §194א(b) ↗</a><a href="https://www.gov.il/he/service/restriction_information_appeal" target="_blank" rel="noopener">Contact the Collection Centre about restrictions ↗</a></div>
 </details>`;
}

function updateRegistrarReinstatement(event){
 const out=$('registrarReinstatementResult'),f=event.target.elements;
 const r=registrarReinstatementTiming({cancelled:f.cancelled.value,reinstated:f.reinstated.value,
  noticeType:f.noticeType.value,noticeDate:f.noticeDate.value,confirmed:f.confirmed.checked});
 if(r.status==='check-anniversary'){
  out.textContent=`The reinstatement is dated on the one-year anniversary, ${r.anniversary}. Check when the year elapsed and which notice the registrar required.`;
  return;
 }
 if(r.status==='confirm'||r.status==='check-dates'){
  out.textContent='Check the decision dates and enter the date shown on the applicable notice.';
  return;
 }
 const notice=r.requiredNotice==='registered-sent'?'the registered renewal notice was sent':'the reinstatement warning was served';
 const outcome=r.status==='reference'?'<p><strong>Calendar reference · '+r.reference+'</strong></p>':
  '<p>Choose the matching notice and enter that date to see the calendar reference.</p>';
 out.innerHTML=`<p>One-year anniversary · ${r.anniversary}</p><p>${r.days} calendar days from the date ${notice}.</p>${outcome}`;
}

function renderRegistrarAppeal(){
 return `<details class="finance-sources" id="registrarAppealPanel"><summary>Respond to a restriction application or appeal a decision</summary>
  <p>Use the section printed on the registrar’s decision. This guide is for the Collection Centre procedure imported by §194א.</p>
  <form id="registrarAppealForm">
   <div class="finance-two">
    <label>What has been issued?<select name="decision" required>
     <option value="">Check the document</option><option value="application">Application or hearing invitation only</option>
     <option value="passport">Passport or travel-document restriction under §7א(c)(1)</option>
     <option value="exit">Exit restriction under §7א(c)(2)</option>
     <option value="other-restriction">Another restriction under §7א(c)</option>
    </select></label>
    <label>Permission to appeal already granted?<select name="leave">
     <option value="unclear">Still checking</option><option value="absent">No permission recorded</option><option value="granted">Yes, the written decision grants it</option>
    </select></label>
    <label>Is there a separate order to pause proceedings?<select name="stay">
     <option value="unclear">Still checking</option><option value="absent">No pause order recorded</option>
     <option value="conditional">An order has conditions still to verify</option><option value="effective">An effective order covers this action</option>
    </select></label>
   </div>
   <button type="submit" class="button secondary">Show the response route</button>
  </form>
  <div id="registrarAppealResult" aria-live="polite"></div>
  <p>Keep the complete decision, proof of service, the collection file and any separate order. Check the filing period that applies to the specific decision, including any court directions.</p>
  <div class="inline-actions"><a href="./legal/evidence/followup-procedure-collection-centre-2321.pdf#page=7" target="_blank" rel="noopener">Collection Centre Law · §7ו ↗</a><a href="https://www.gov.il/he/service/appeal-or-requesting-leave-to-appeal-in-civil-proceedings" target="_blank" rel="noopener">Judiciary · appeals and requests for permission ↗</a><a href="https://www.gov.il/he/service/restriction_information_appeal" target="_blank" rel="noopener">Collection Centre · restriction enquiries ↗</a></div>
 </details>`;
}

function updateRegistrarAppeal(event){
 const out=$('registrarAppealResult'),f=event.target.elements;
 const r=registrarAppealPreparation({decision:f.decision.value,leave:f.leave.value,stay:f.stay.value});
 if(r.route==='respond-to-application'){
  out.textContent='Use the hearing invitation or directions to respond to the application and present your evidence. Check for a later signed decision.';
  return;
 }
 if(r.route==='check-decision'){out.textContent='Check which statutory provision is printed on the document.';return;}
 const route={
  'as-of-right':'Appeal as of right. These two restrictions are listed in §7ו(a).',
  'leave-granted':'Permission route. Keep the written grant and check the next filing step.',
  'permission-route':'Permission route. Section 7ו(a) allows permission from the registrar or a Magistrates’ Court judge.',
 }[r.route];
 const stay={
  effective:'Follow the scope and dates of the effective pause order you verified.',
  conditional:'Check the conditions and any security requirement in the pause order before relying on it.',
  absent:'Filing the appeal or permission request does not by itself pause proceedings. Check whether the registrar or court has issued a separate order.',
  unclear:'Filing the appeal or permission request does not by itself pause proceedings. Verify whether a separate order applies.',
 }[r.stay];
 out.innerHTML=`<p><strong>${r.forum}</strong> · ${route}</p><p>${stay}</p>`;
}

function renderVehicleAttachment(){
 const dateFields=[['physicalDate','Date the vehicle was physically attached'],['registrationDate','Date the attachment was registered at the Licensing Office'],['serviceDate','Verified date the registration notice was served']];
 const recordFields=[['noticeEffort','Do the records show a real effort to give advance warning shortly before attachment?'],['disabledRegistration','Did the Licensing Office list it as a disabled person’s vehicle at the time?']];
 return `<details class="finance-sources" id="vehicleAttachmentPanel" open><summary>Check the vehicle attachment records</summary>
  <p>Use this checklist for a debtor’s vehicle parked in a public place. Section 193(b) uses separate rules for vehicles near and away from the debtor’s premises.</p>
  <form id="vehicleAttachmentForm">
   <label for="vehicleLocation">Where was the vehicle parked?</label>
   <select id="vehicleLocation" name="location"><option value="">Choose the location on the record</option><option value="near">In a public place near the debtor’s premises</option><option value="away">In a public place away from the debtor’s premises</option><option value="outside">Outside a public place</option><option value="unknown">Location or classification unclear</option></select>
   <fieldset class="finance-debt-row" id="vehicleAwayRecords" hidden disabled><legend>Records to check for a vehicle parked away</legend>
    <p class="field-help">Enter the date of formal service under §12ב if you have verified it. The sending date alone does not establish service. Leave unknown dates blank.</p>
    <div class="finance-two">${dateFields.map(([key,label])=>`<div><label for="vehicle-${key}">${label}</label><input type="date" id="vehicle-${key}" name="${key}"></div>`).join('')}
    ${recordFields.map(([key,label])=>`<div><label for="vehicle-${key}">${label}</label><select id="vehicle-${key}" name="${key}"><option value="unknown">Still to check</option><option value="yes">Yes</option><option value="no">No</option></select></div>`).join('')}</div>
    <p class="field-help">For an individual, check the officer’s attempt to reach the debtor. For a company, check the attempt to reach the regular driver, the debtor’s legal representative or the company’s registered office.</p>
   </fieldset>
   <button type="submit" class="button primary">Review the records →</button>
  </form>
  <div id="vehicleAttachmentResult" aria-live="polite"></div>
  <p><a href="legal/evidence/followup-procedure-collection-200.pdf#page=1" target="_blank" rel="noopener">Read the Gazette text of §193(b) ↗</a></p>
 </details>`;
}

function updateVehicleAttachment(event){
 const form=event.target, out=$('vehicleAttachmentResult');
 const result=vehicleAttachmentRecord(Object.fromEntries(new FormData(form)));
 const prompts={
  near:'Section 193(b)(1) is the near-premises branch. Keep the location evidence and check the underlying collection authority and any applicable protections.',
  outside:'Section 193(b) addresses parking in a public place. Ask the office for the authority cited on the attachment report.',
  'check-location':'Check the attachment report and location evidence to establish whether it was a public place and whether it was near the debtor’s premises.',
  'check-dates':'Check that the dates are valid calendar dates.',
 };
 if(result.status!=='away'){out.textContent=prompts[result.status];return;}
 const order={before:'The entered date is before physical attachment.',after:'The entered date is after physical attachment. Ask the office to reconcile the sequence.',
  'same-day':'Both events have the same date. Ask for the times or another record establishing their order.',
  missing:'Obtain the missing date from the relevant record.','no-physical-date':'Obtain the date of physical attachment to compare the dates.'};
 const effort={yes:'Keep the record of the time, person contacted and method.',no:'The records you entered show no real advance-warning effort. Ask the office to review this condition.',unknown:'Ask for the officer’s log of the effort made shortly before attachment.'};
 const disability={yes:'Your entry shows a registered disability vehicle. Raise this with the office because §193(b)(2)(c) requires the vehicle to be unregistered in that category.',no:'Keep the Licensing Office record showing the status on that date.',unknown:'Verify the Licensing Office registration as of the attachment date.'};
 const checks=[['Prior registered attachment',order[result.registration]],['Formal service of the registration notice',result.servicePrecedesRegistration?'The entered service date is earlier than registration. Check that the notice and registration refer to the same attachment.':order[result.service]],['Effort to give advance warning',effort[result.noticeEffort]],['Disabled person’s vehicle registration',disability[result.disabledRegistration]]];
 out.innerHTML=`<ul>${checks.map(([label,detail])=>`<li><strong>${label}.</strong> ${detail}</li>`).join('')}</ul><p>Take the records and any gaps to the office named on the report for review of the attachment.</p>`;
}

function renderGuaranteeEnforcement(){
 return `<details class="finance-sources" id="guaranteeEnforcementPanel" open><summary>Review a demand under a payment-extension guarantee</summary>
  <p>A guarantor promises to pay someone else’s debt if called on under the guarantee. Use the document to identify how the Tax Authority is seeking payment.</p>
  <p class="field-help">For an arrangement made at the withholding payment deadline, Tax Authority Procedure 1/2024 calls for a personal guarantee from the company owner, manager or a third party. Keep the arrangement that identifies the debt covered.</p>
  <form id="guaranteeEnforcementForm">
   <label for="guaranteeEnforcementRoute">Which route is shown on the document?</label>
   <select id="guaranteeEnforcementRoute" name="route"><option value="">Check the document</option><option value="administrative">Enforcement under the Taxes (Collection) Ordinance</option><option value="court">Claim in court</option><option value="unknown">The route is unclear</option></select>
   <fieldset class="finance-debt-row" id="guaranteeEvidence" hidden disabled><legend>Records for administrative enforcement</legend>
    <p class="field-help">You can mark a record as missing or flag a condition that the records contradict.</p>
    <div class="finance-two">${GUARANTEE_EVIDENCE.map(({key,label})=>`<div><label for="guarantee-${key}">${label}</label><select id="guarantee-${key}" name="${key}"><option value="unknown">Still to check</option><option value="yes">Supported by records</option><option value="no">Records show a problem</option></select></div>`).join('')}</div>
   </fieldset>
   <button type="submit" class="button primary">Review the records →</button>
  </form>
  <div id="guaranteeEnforcementResult" aria-live="polite"></div>
  <div class="inline-actions"><a href="legal/evidence/followup-procedure-collection-200.pdf#page=1" target="_blank" rel="noopener">Read §193א in the Gazette ↗</a><a href="https://main.knesset.gov.il/activity/legislation/laws/pages/LawPrimary.aspx?lawitemid=2000489&amp;st=lawlawsvalidity" target="_blank" rel="noopener">Guarantee Law and amendments ↗</a><a href="${INSTALMENT_PROCEDURE}#page=2" target="_blank" rel="noopener">Tax Authority instalment procedure ↗</a></div>
 </details>`;
}

function updateGuaranteeEnforcement(event){
 const out=$('guaranteeEnforcementResult');
 const result=guaranteeEnforcementRecord(Object.fromEntries(new FormData(event.target)));
 if(result.status==='court'){
  out.textContent='For a court claim, keep the claim papers, service record, signed guarantee and extension. Check the response instructions and any order from the court named on the papers.';
  return;
 }
 if(result.status==='check-route'){
  out.textContent='Ask the issuer which law and enforcement route are stated on the document, and check any response instructions it gives.';
  return;
 }
 const labels={recorded:'Record identified',missing:'Record to check',issue:'Issue to raise'};
 out.innerHTML=`<ul>${result.checks.map(({label,record,status})=>`<li><strong>${labels[status]} · ${label}.</strong> ${record}</li>`).join('')}</ul><p>Use these records to review the demand with the issuing office. Get a case-specific review of any disputed condition or response date.</p>`;
}

function renderSpecialCollection(){
 return `<details class="finance-sources" id="specialCollectionPanel" open><summary>Identify the action taken under §194</summary>
  <p>Section 194 applies when the assessing officer has reason to fear that tax on particular income will go uncollected, because someone plans to leave Israel or for another reason.</p>
  <label for="specialCollectionDocument">What does the document ask for or show?</label>
  <select id="specialCollectionDocument"><option value="">Choose from the actual document</option>${Object.entries(SPECIAL_COLLECTION_DOCUMENTS).map(([key,{label}])=>`<option value="${key}">${label}</option>`).join('')}</select>
  <div id="specialCollectionResult" aria-live="polite"></div>
  <p>${specialCollectionRights} <a href="#year-end/procedure">Find the assessment objection route →</a></p>
  <div class="inline-actions"><a href="legal/income-tax-ordinance-btl.pdf#page=149" target="_blank" rel="noopener">Read §194 in the Ordinance ↗</a><a href="legal/evidence/followup-procedure-collection-200.pdf#page=1" target="_blank" rel="noopener">Read the changes to the court powers ↗</a></div>
 </details>`;
}

function updateSpecialCollection(){
 const document=specialCollectionDocument($('specialCollectionDocument').value);
 $('specialCollectionResult').innerHTML=document?`<p><strong>${document.section}</strong> · ${document.meaning}</p><ul>${document.records.map(record=>`<li>${record}</li>`).join('')}</ul>`:'';
}

const civilRecoveryStages={
 unclear:'If you have a tax-office letter, check whether it gives a court and case number. Use the court file to confirm whether a claim or order exists. Keep any separate §193 notices with the tax account.',
 claim:'Keep the filed claim, its attachments and its proof of service. Check the response process, applicable period and any directions in the case record. Match the tax and claimed costs to the assessment and payment records.',
 decision:'Read the signed decision and any later orders for the amounts, costs and directions they actually set. Check how payments and any §193 collections are recorded against the balance.',
};

function renderCivilRecovery(){
 return `<details class="finance-sources" id="civilRecoveryPanel" open><summary>Check the stage of a civil tax-debt claim</summary>
  <p>Under §195, the assessing officer can sue in their official capacity for tax and costs in the competent court. The section also preserves the collection methods under §193.</p>
  <label for="civilRecoveryStage">Which court papers do you have?</label>
  <select id="civilRecoveryStage"><option value="">Choose the document</option><option value="unclear">Tax-office notice or court status unclear</option><option value="claim">Filed claim</option><option value="decision">Court decision or judgment</option></select>
  <div id="civilRecoveryResult" aria-live="polite"></div>
  <div class="inline-actions"><a href="legal/income-tax-ordinance-btl.pdf#page=150" target="_blank" rel="noopener">Read §195 in the Ordinance ↗</a><a href="https://www.gov.il/he/service/filing-letter-of-defense" target="_blank" rel="noopener">Judiciary guidance on filing a defence ↗</a></div>
 </details>`;
}

function updateEnforcementPreparation(){
 const notice=selectedEnforcementNotice();
 $('enforcementStatus').textContent=notice?`Where to check: ${notice.office}.`:'Choose a document to see the office, records and statutory provision.';
 const panels={'193':renderVehicleAttachment,'193א':renderGuaranteeEnforcement,'194':renderSpecialCollection,'194א':()=>renderRegistrarTiming()+renderRegistrarReinstatement()+renderRegistrarAppeal(),'195':renderCivilRecovery};
 const preparation=panels[notice?.section]?.()??'';
 $('enforcementRecords').innerHTML=notice?`<ul>${notice.records.map(record=>`<li>${record}</li>`).join('')}</ul><div class="inline-actions"><a href="#ordinance/${encodeURIComponent('סעיף_'+notice.section)}">Read §${notice.section} →</a>${notice.url?`<a href="${notice.url}" target="_blank" rel="noopener">Open official service information ↗</a>`:''}</div>${preparation}`:'';
}

const instalmentPrompt='Choose the debt category, enter the balance and confirm the records to see the published limits.';
const instalmentReason={
 'dividend-report':'The office table excludes instalment arrangements for dividends in periodic withholding reports.',
 'report-limit':'The office table covers up to four periodic withholding reports in a year. Ask the tax office about this request.'
};

function renderInstalmentLimits(){
 return `<fieldset class="finance-debt-row" id="officeInstalmentCheck">
  <legend>Who can review an instalment request?</legend>
  <p>Procedure 1/2024 sets office limits by debt type and full file balance. The office decides whether to approve the request and can approve fewer instalments.</p>
  <div class="finance-two">
   <div><label for="instalmentDebt">Debt category</label><select id="instalmentDebt"><option value="">Choose the category on your account</option>${Object.entries(INSTALMENT_DEBTS).map(([key,{label}])=>`<option value="${key}">${label}</option>`).join('')}</select></div>
   <div><label for="instalmentBalance">Full verified balance in the file · ₪</label><input id="instalmentBalance" type="number" min="0.01" step="0.01" inputmode="decimal"></div>
   <div id="instalmentReportCount" hidden><label for="instalmentReports">Periodic withholding reports covered in the year</label><input id="instalmentReports" type="number" min="1" step="1" inputmode="numeric" disabled></div>
  </div>
  <label class="check"><input id="instalmentConfirmed" type="checkbox"><span>I verified that the full balance in this file belongs to the selected category and checked the report count where applicable.</span></label>
  <div class="finance-output" id="instalmentResult" role="status">${instalmentPrompt}</div>
 </fieldset>
 <details class="finance-sources"><summary>What happens after approval?</summary>
  <p>The office procedure normally uses equal consecutive payments and gives the approval 30 days of validity. Future interest and indexation are added to the debt, and the final balance is calculated at the end. Tax refunds can be offset against the last payments.</p>
  <p>Section 186 allows deferral of all or part of a qualifying payment. The office procedure requires an arrangement for the full debt in the file. For a mixed file, ask the office how it classifies the balance.</p>
  <p>Representatives have a separate direct-debit option. The December 2024 update lists up to eight equal payments for qualifying assessment debts between ₪1,000 and ₪200,000, with other conditions and separate terms for coronavirus-grant debts.</p>
  <div class="inline-actions"><a href="${INSTALMENT_PROCEDURE}" target="_blank" rel="noopener">Read office Procedure 1/2024 ↗</a><a href="${REPRESENTATIVE_INSTALMENT_NOTICE}" target="_blank" rel="noopener">Read the representative direct-debit update ↗</a></div>
 </details>`;
}

function selectedInstalmentLimits(){
 if(!$('instalmentDebt'))return null;
 return officeInstalmentLimits({type:$('instalmentDebt').value,balanceText:$('instalmentBalance').value,annualReports:num('instalmentReports'),confirmed:$('instalmentConfirmed').checked});
}

function updateInstalmentLimits(event){
 if(event.target.id!=='instalmentConfirmed')$('instalmentConfirmed').checked=false;
 const periodic=$('instalmentDebt').value==='withholdingReports';
 $('instalmentReportCount').hidden=!periodic;
 $('instalmentReports').disabled=!periodic;
 if(!periodic)$('instalmentReports').value='';
 const limits=selectedInstalmentLimits();
 if(!limits){$('instalmentResult').textContent=instalmentPrompt;return;}
 const rows=limits.roles.map(({name,max})=>`<dt>${name}</dt><dd>Up to ${max} instalments</dd>`).join('');
 $('instalmentResult').innerHTML=`<h5>Published limits for ${fmt(limits.balance)}</h5>${limits.reason?`<p>${instalmentReason[limits.reason]}</p>`:`<dl>${rows}</dl>`}<a href="${INSTALMENT_PROCEDURE}#page=${limits.page}" target="_blank" rel="noopener">Read the relevant office table ↗</a>`;
}

function instalmentPreparationRows(){
 if(!$('instalmentDebt'))return [];
 const sources=[['Office procedure',INSTALMENT_PROCEDURE],['Separate representative route',REPRESENTATIVE_INSTALMENT_NOTICE]];
 const limits=selectedInstalmentLimits();
 if(!limits)return sources;
 return [['Debt category',INSTALMENT_DEBTS[$('instalmentDebt').value].label],['Full verified file balance',limits.balance],...limits.roles.map(({name,max})=>[name,`Up to ${max} instalments`]),...(limits.reason?[[ 'Office table',instalmentReason[limits.reason]]]:[]),...sources];
}

function renderProviderIndexation(){
 const amounts=values=>values.map(value=>'₪'+value.toLocaleString('en-IL')).join(' / ');
 const rows=providerIndexationTrail().map(row=>`<tr><th scope="row">${row.year}</th><td>${row.cpi}</td><td>${amounts(row.roundedCarry)}</td><td>${amounts(row.exactCarry)}</td></tr>`).join('');
 return `<details class="finance-sources"><summary>See how the transaction thresholds change with CPI</summary>
 <p>Regulation 3 updates the grouping thresholds on 1 January using the CPI published in November. The first update compares with the CPI known on 28 November 2019. Both use the October 2019 reading, so the first update leaves the base amounts unchanged.</p>
 <p>Each pair below shows the 30-day and inbound-transfer thresholds first, and the general quarterly threshold second. The columns show the effect of carrying forward either the prior rounded amount or the prior unrounded amount. Confirm the method and operative figures with the Tax Authority before filing.</p>
 <div style="overflow-x:auto"><table><caption>Reconstructed regulation 3 thresholds, rounded to ₪100</caption><thead><tr><th scope="col">January update</th><th scope="col">CPI published the prior November</th><th scope="col">Carry forward rounded</th><th scope="col">Carry forward unrounded</th></tr></thead><tbody>${rows}</tbody></table></div>
 <p><a href="./legal/evidence/followup-historical-provider-regulations-8116.pdf#page=3">Regulation 3(b) ↗</a> · <a href="./legal/evidence/followup-historical-provider-commencement-8318.pdf#page=2">Commencement notice ↗</a> · <a href="https://api.cbs.gov.il/index/data/price?id=120010&amp;startPeriod=10-2019&amp;endPeriod=10-2025&amp;format=json&amp;download=false&amp;lang=en&amp;coef=true" target="_blank" rel="noopener">CBS index series ↗</a></p></details>`;
}
const collectionCalculators={extension:renderInstalmentLimits,late:renderLateFine,advances:renderAdvanceOffsetGuidance,deficiency:renderDeficiency,waiver:renderWaiverPreparation,enforcement:renderEnforcementPreparation,electronic:renderReportingPenalty,institution:renderInstitutionPenalty,provider:renderProviderIndexation};
export function setCollectionRoute(key='notice'){if(!$('collectionTopic'))return;key=Object.hasOwn(COLLECTION_ROUTES,key)?key:'notice';$('collectionTopic').value=key;const r=COLLECTION_ROUTES[key];const calculator=collectionCalculators[key]?.()??'';$('collectionRoute').innerHTML=`<h4>${r.title}</h4><p>${r.intro}</p><ol>${r.checks.map(c=>`<li>${c}</li>`).join('')}</ol><p>${r.next}</p><div class="inline-actions"><a href="#ordinance/${encodeURIComponent('סעיף_'+r.section)}">Read section ${r.section} →</a><a href="#year-end/procedure">Review the actual assessment/objection route →</a><a href="#forms/${key==='provider'?'financial-services':'collection'}">Find relevant official guidance →</a></div>${calculator}`;
 if(key==='allocation')$('collectionRoute').append(renderWithholdingDebtWorkspace(fmt));
 if(key==='electronic')$('collectionRoute').append(renderReportPenaltyCollection());
 if(key==='institution')$('collectionRoute').append(renderFatcaReduction(fmt),renderInstitutionPenaltyAppeal(fmt),renderInstitutionLatePayment(fmt),renderInstitutionOverlap(fmt));
}
function clear(){result=null;$('debtAllocationResult').hidden=true;$('debtAllocationPlaceholder').hidden=false;$('debtAllocationStatus').textContent='Verify the complete taxpayer-year snapshot and scope to illustrate allocation.';}
function unconfirm(){for(const id of ['debtRecords','debtScope'])$(id).checked=false;clear();}
function rows(){return [...$('debtRows').querySelectorAll('[data-debt-row]')];}
function readRows(){return rows().map(row=>Object.fromEntries(['year','principal','interest','indexation'].map(k=>[k,row.querySelector('[data-field="'+k+'"]').value===''?NaN:Number(row.querySelector('[data-field="'+k+'"]').value)])));}
function designatedDebtYear(){return $('debtDesignatedYear').value===''?null:num('debtDesignatedYear');}
function validate(){const rs=rows(),ds=readRows();rs.forEach((row,i)=>row.querySelector('[data-field="year"]').setCustomValidity(ds.filter(d=>d.year===ds[i].year).length>1?'Each taxpayer debt year must be unique.':''));const year=designatedDebtYear(), designated=ds.find(d=>d.year===year);$('debtDesignatedYear').setCustomValidity(year!==null&&!designated?'Enter the debt snapshot for the designated year.':'');const covered=year===null?ds:designated?[designated]:[];const total=covered.reduce((s,d)=>s+d.principal+d.interest+d.indexation,0);$('debtPayment').setCustomValidity(covered.length&&Number.isFinite(total)&&num('debtPayment')>total?(designated?'The amount exceeds the designated year’s debt.':'The amount exceeds the complete listed snapshot.'):'');$('debtAdd').disabled=rs.length>=6;rs.forEach(r=>r.querySelector('[data-remove-debt]').disabled=rs.length===1);}
function addRow(d){const id=++serial,row=document.createElement('fieldset');row.className='finance-debt-row';row.dataset.debtRow=String(id);row.innerHTML=`<legend>Taxpayer-year snapshot</legend><div class="finance-two">${[['year','Tax year',d.year],['principal','Tax principal · ₪',d.principal],['interest','Interest · ₪',d.interest],['indexation','Indexation · ₪',d.indexation]].map(([k,label,v])=>`<div><label for="debt-${id}-${k}">${label}</label><input id="debt-${id}-${k}" data-field="${k}" type="number" min="${k==='year'?2000:0}" max="${k==='year'?2026:1000000000}" step="${k==='year'?1:'any'}" value="${v}" required></div>`).join('')}</div><button type="button" class="text-button" data-remove-debt="${id}">Remove this year</button>`;$('debtRows').append(row);validate();}
function resetRows(){$('debtRows').replaceChildren();for(const d of [{year:2023,principal:2000,interest:250,indexation:250},{year:2024,principal:10000,interest:750,indexation:750}])addRow(d);}
export function bindCollectionWorkspace(){const e=document.createElement('details');e.className='explainer';e.id='collectionWorkspace';e.innerHTML=`<summary><div><span class="eyebrow">185–195כד / PAYMENT, NOTICES & COLLECTION</span><strong>Read the charge. Trace the balance.</strong></div><span>＋</span></summary><div class="finance-body"><div class="finance-hero"><div><span class="eyebrow">תשלום · ריבית · קנסות · גבייה</span><h3 id="collectionTitle" tabindex="-1">One balance.<br>Different legal charges.</h3><p>A tax estimate and the authority’s account balance can differ. Identify the principal, interest, indexation and each separate charge before preparing a response or considering a payment.</p></div><div class="finance-equation"><span><b>The notice matters</b><small>Charge type, dispatch/delivery and actual decision</small></span><span><b>A request is not a stay</b><small>Keep any actual waiver, extension or court order</small></span><span><b>A ledger is not a payment</b><small>Verify the eventual official posting separately</small></span></div></div><section class="finance-box"><label for="collectionTopic">What are you reviewing?</label><select id="collectionTopic">${Object.entries(COLLECTION_ROUTES).map(([k,r])=>`<option value="${k}">${r.title}</option>`).join('')}</select><div id="collectionRoute"></div><button id="collectionNotes" type="button" class="button secondary">↓ Download this preparation route</button></section><section class="finance-box"><span class="eyebrow">195א / ONE VERIFIED TAXPAYER CAPACITY</span><h4>Where could a partial payment go?</h4><p>The illustration splits payments among principal, interest and indexation. Enter a verified designated tax year or use the oldest-first rule if the payment specifies no year. It accrues no new charges and makes no payment.</p><div class="finance-grid"><form id="debtAllocationForm"><label for="debtPayment">Hypothetical amount to allocate · ₪</label><input id="debtPayment" type="number" min="0" max="1000000000" step="any" value="10000" required><label for="debtDesignatedYear">Designated tax year, if verified</label><input id="debtDesignatedYear" type="number" min="2000" max="2026" step="1" inputmode="numeric" aria-describedby="debtYearHelp"><p id="debtYearHelp" class="field-help">Leave this blank if the payment specifies no year. With a designated year, enter its debt below and keep the payment within that year’s balance.</p><p class="field-help">The annual guide combines interest/indexation. The default example splits its combined additions equally for illustration; that split is constructed, not an official fact. Use complete verified separate amounts for an actual review.</p><div id="debtRows"></div><button id="debtAdd" type="button" class="button secondary">＋ Add another taxpayer year</button><p class="field-help">Enter one to six years from your verified account. For a designated payment, any other listed year is shown for comparison.</p><label class="check"><input id="debtRecords" type="checkbox" required><span>I have verified the complete separate principal/interest/indexation amounts for each listed taxpayer-year snapshot and the hypothetical amount, or the stated constructed example assumptions.</span></label><label class="check"><input id="debtScope" type="checkbox" required><span>I verified this is my own taxpayer debt and whether the payment designates a year. I checked for other applicable charges, collection costs, later accrual and special allocation rules.</span></label><button type="submit" class="button primary">Illustrate the allocation →</button><button type="reset" class="text-button">Reset allocation example</button><p id="debtAllocationStatus" role="status" class="field-help"></p></form><div><div id="debtAllocationPlaceholder" class="finance-output"><span class="eyebrow">TWO SEPARATE STEPS</span><strong class="finance-amount">Oldest debt first.<br>Then proportions.</strong><p>The constructed split of the guide’s example starts with 14,000 in listed debt and a 10,000 allocation. It clears 2,500 of the older debt, then shares 7,500 within the next 11,500 debt.</p><p>The guide rounds the second principal proportion to 87%. MAS uses the exact fraction, keeping principal and additions reconciled.</p></div><div id="debtAllocationResult" class="finance-output" aria-live="polite" hidden></div></div></div></section><details class="finance-sources"><summary>Official amounts, procedures and source discrepancies</summary><p><a href="legal/income-tax-ordinance-btl.pdf#page=146" target="_blank" rel="noopener">Official-hosted ordinance · pp. 146–153 ↗</a>. The captured 188 amounts marked 2016 are not a verified 2026 table. The separate 2029 deficiency definition in 191 must not be silently applied to current returns. In 187(d), the structured source says 59A(a), while the reference PDF prints 159A(a); that cross-reference difference is flagged.</p><p><a href="legal/evidence/gazette-12173.pdf#page=2" target="_blank" rel="noopener">Gazette 12173, p. 672 ↗</a> sets the updated §§195ב and 195י amounts from 1 January 2026. For §195ב, use the amount in force when the charge notice was sent. If the court heard a petition and ordered a payment stay, use the amount in force on the date of the decision on the petition.</p><p><a href="${PAYROLL}#page=15" target="_blank" rel="noopener">Official April 2026 booklet · PDF 15 ↗</a> gives 195B 600/6,000 and 195J 5,950/59,500/29,750. The applicable notice or demand date determines which amounts apply. The calculators show statutory amounts from the facts you enter. <a href="${PROVIDER}" target="_blank" rel="noopener">7 October 2026 provider notice ↗</a> separately confirms the 600 no-activity branch and its provider reporting context.</p><p><a href="${WAIVER}" target="_blank" rel="noopener">Current waiver/reduction procedure · 3 February 2025 ↗</a> replaces the 2011 instructions. Written reasons/evidence, authorized review, actual decision/implementation and collection status remain distinct. The waiver route checks published delegation limits for three selected fines and the ordinary interest and indexation rows for income tax and withholding. Other rows require separate review. MAS sends no request or supporting documents.</p><p><a href="${GUIDE}#page=121" target="_blank" rel="noopener">Official 2025 guide · PDF 121–122 ↗</a> illustrates allocation with an 87% rounded principal share. Exact 7,500×10,000/11,500=6,521.739130…, not its rounded 6,525. The model preserves exact proportions. The guide’s separate 0.2% weekly charge cites the Tax Law (Late Payment Penalty), 1980; it is not relabelled as the 190 advance formula. No current interest/index calculation, payoff quote, official posting or settlement is produced.</p><p>The §195כד warning period began on 4 February 2017. Its original two-year window and statutory five-year ceiling run from that date. Individual extensions remain unverified. Full collection law, regulations, indexed 188 amounts, legal remedies and comprehensive review remain pending. MAS imposes no charge and makes no payment, guarantee, filing or appeal.</p></details></div>`;$('panel-year-end').insertBefore(e,$('panel-year-end').querySelector('details'));
 $('collectionRoute').addEventListener('input',event=>{
  const institutionRepeat=event.target.closest('#institutionRepeatForm');
  if(institutionRepeat){
   if(event.target!==institutionRepeat.elements.confirmed)institutionRepeat.elements.confirmed.checked=false;
   $('institutionRepeatResult').replaceChildren();
   return;
  }
  const institutionNotice=event.target.closest('#institutionNoticeForm');
  if(institutionNotice){
   const submitted=institutionNotice.elements.outcome.value==='submitted';
   $('institutionDemandDate').hidden=!submitted;
   institutionNotice.elements.demandDate.disabled=!submitted;
   if(event.target!==institutionNotice.elements.confirmed)institutionNotice.elements.confirmed.checked=false;
   $('institutionNoticeResult').replaceChildren();
   return;
  }
  const reportRefund=event.target.closest('#reportRefundForm');
  if(reportRefund){
   const hasPayment=reportRefund.elements.paid.value==='yes';
   $('reportRefundRecords').hidden=!hasPayment;
   $('reportRefundRecords').disabled=!hasPayment;
   if(event.target!==reportRefund.elements.confirmed)reportRefund.elements.confirmed.checked=false;
   $('reportRefundResult').replaceChildren();
   return;
  }
  const reportNotice=event.target.closest('#reportNoticeForm');
  if(reportNotice){
   const needsDecision=reportNotice.elements.petition.value==='court-stay';
   $('reportNoticeDecision').hidden=!needsDecision;
   reportNotice.elements.decisionDate.disabled=!needsDecision;
   if(event.target!==reportNotice.elements.confirmed)reportNotice.elements.confirmed.checked=false;
   $('reportNoticeResult').replaceChildren();
   return;
  }
  if(event.target.closest('#guaranteeEnforcementForm')){
   const administrative=$('guaranteeEnforcementRoute').value==='administrative';
   $('guaranteeEvidence').hidden=!administrative;
   $('guaranteeEvidence').disabled=!administrative;
   $('guaranteeEnforcementResult').replaceChildren();
   return;
  }
  if(event.target.closest('#vehicleAttachmentForm')){
   const away=$('vehicleLocation').value==='away';
   $('vehicleAwayRecords').hidden=!away;
   $('vehicleAwayRecords').disabled=!away;
   $('vehicleAttachmentResult').replaceChildren();
   return;
  }
  const registrarForm=event.target.closest('#registrarTimingForm, #registrarReinstatementForm, #registrarAppealForm');
  if(registrarForm){
   $(registrarForm.id.replace('Form','Result')).replaceChildren();
   const confirmed=registrarForm.elements.confirmed;
   if(confirmed&&event.target!==confirmed)confirmed.checked=false;
   return;
  }
  if(event.target.closest('#officeInstalmentCheck'))updateInstalmentLimits(event);
  if(event.target.id==='enforcementNotice')updateEnforcementPreparation();
  if(event.target.id==='specialCollectionDocument')updateSpecialCollection();
  if(event.target.id==='civilRecoveryStage')$('civilRecoveryResult').textContent=civilRecoveryStages[event.target.value]??'';
  if(['waiverFineType','waiverFineAmount','waiverAllDebts'].includes(event.target.id))updateWaiverPreparation();
  if(['waiverInterestType','waiverInterestBalance','waiverInterestRequest'].includes(event.target.id))updateWaiverInterest();
  updateOtherPenalties(event);
  if(event.target.closest('#deficiencyCheck'))updateDeficiency(event);
  if(event.target.id==='lateFineCase')$('lateFineCaseResult').textContent=lateFineCaseMessages[event.target.value]??lateFineCasePrompt;
  if(event.target.closest('#lateFineCheck'))updateLateFine(event.target.id==='lateFineBranch');
  if(['reportPenaltyBranch','reportPenaltyDate','reportPenaltyMonths','reportActivityConfirmed'].includes(event.target.id))updateReportingPenalty();
  if(['institutionPenaltyBranch','institutionPenaltyDate','institutionPenaltyRepeat'].includes(event.target.id))updateInstitutionPenalty();
 });
 $('collectionRoute').addEventListener('submit',event=>{
  const handlers={registrarTimingForm:updateRegistrarTiming,registrarReinstatementForm:updateRegistrarReinstatement,registrarAppealForm:updateRegistrarAppeal,vehicleAttachmentForm:updateVehicleAttachment,guaranteeEnforcementForm:updateGuaranteeEnforcement,reportNoticeForm:updateReportingPenaltyNotice,reportRefundForm:updateReportingPenaltyRefund,institutionNoticeForm:updateInstitutionPenaltySequence,institutionRepeatForm:updateInstitutionRepeat};
  if(!Object.hasOwn(handlers,event.target.id))return;
  event.preventDefault();
  handlers[event.target.id](event);
 });
 $('collectionRoute').addEventListener('click',event=>{
  const institutionAmountDate=event.target.closest('[data-institution-amount-date]');
  if(institutionAmountDate){
   $('institutionPenaltyDate').value=institutionAmountDate.dataset.institutionAmountDate;
   updateInstitutionPenalty();
   $('institutionPenaltyDate').focus();
   return;
  }
  const amountDate=event.target.closest('[data-report-amount-date]');
  if(amountDate){
   $('reportPenaltyDate').value=amountDate.dataset.reportAmountDate;
   updateReportingPenalty();
   $('reportPenaltyDate').focus();
   return;
  }
  if(event.target.closest('#lateFineAddPeriod')){
   addLateFinePeriod();
   updateLateFine();
  }
  const remove=event.target.closest('[data-remove-late-fine-period]');
  if(remove){
   remove.closest('[data-late-fine-period]').remove();
   updateLateFine();
   $('lateFineAddPeriod').focus();
  }
 });
 $('collectionTopic').addEventListener('change',()=>{setCollectionRoute($('collectionTopic').value);history.replaceState(null,'','#year-end/collection/'+$('collectionTopic').value);});$('collectionNotes').addEventListener('click',()=>{const key=$('collectionTopic').value,r=COLLECTION_ROUTES[key];if(key==='provider'){download('MAS-provider-reporting.csv',[['MAS provider reporting preparation',r.title],['Framework',r.intro],...r.checks.map((item,index)=>['Evidence '+(index+1),item]),['Next',r.next],['Section',r.section],[],...providerIndexationRows()]);return;}download('MAS-collection-preparation.csv',[['MAS collection preparation','No breach, payable charge, waiver/stay, appeal, deadline or payment determined'],['Route',r.title],['Framework',r.intro],...r.checks.map((s,i)=>['Evidence '+(i+1),s]),['Next',r.next],['Section',r.section],...enforcementPreparationRows(),...instalmentPreparationRows(),['Waiver procedure',WAIVER]]);});
 $('debtAdd').addEventListener('click',()=>{const used=readRows().map(d=>d.year),candidate=Math.max(...used)+1<=2026?Math.max(...used)+1:Math.min(...used)-1>=2000?Math.min(...used)-1:Array.from({length:27},(_,i)=>2000+i).find(y=>!used.includes(y));addRow({year:candidate,principal:0,interest:0,indexation:0});unconfirm();});$('debtRows').addEventListener('click',event=>{const b=event.target.closest('[data-remove-debt]');if(!b||rows().length===1)return;b.closest('[data-debt-row]').remove();unconfirm();validate();});$('debtAllocationForm').addEventListener('input',event=>{clear();if(!['debtRecords','debtScope'].includes(event.target.id))for(const id of ['debtRecords','debtScope'])$(id).checked=false;validate();});$('debtAllocationForm').addEventListener('reset',()=>{clear();$('debtPayment').setCustomValidity('');setTimeout(resetRows,0);});
 $('debtAllocationForm').addEventListener('submit',event=>{event.preventDefault();validate();if(!$('debtAllocationForm').reportValidity())return;result=allocateTaxpayerDebt({debts:readRows(),payment:num('debtPayment'),recordsVerified:$('debtRecords').checked,scopeVerified:$('debtScope').checked,designatedYear:designatedDebtYear()});const r=result;$('debtAllocationPlaceholder').hidden=true;$('debtAllocationResult').innerHTML=`<span class="eyebrow">HYPOTHETICAL ALLOCATION / NO PAYMENT MADE</span><strong class="finance-amount">${fmt(r.payment)}</strong><p>Illustrated against ${fmt(r.total)} of complete listed debt. The arithmetic balance is ${fmt(r.remaining)}; this is not an official current balance or payoff quote.</p><div class="finance-cohorts">${r.years.map(y=>`<article class="finance-cohort"><h5>${y.year} · ${r.designatedYear===null?'oldest first':y.year===r.designatedYear?'designated year':'outside this payment'}</h5><dl>${[['Opening snapshot',y.opening],['Amount applied',y.applied],['To principal',y.allocation.principal],['To interest',y.allocation.interest],['To indexation',y.allocation.indexation],['Closing arithmetic balance',y.remaining]].map(([t,v])=>`<div><dt>${t}</dt><dd>${fmt(v)}</dd></div>`).join('')}</dl><div class="finance-stack" role="img" aria-label="Applied ${fmt(y.applied)}: principal ${fmt(y.allocation.principal)}, interest ${fmt(y.allocation.interest)}, indexation ${fmt(y.allocation.indexation)}"><i style="width:${y.applied?y.allocation.principal/y.applied*100:0}%"></i><b style="width:${y.applied?y.allocation.interest/y.applied*100:0}%"></b></div><p class="field-help">Green = principal. Blue = interest. Gold = indexation. No new accrual or other charge is included.</p></article>`).join('')}</div><p>Official posting, enforceability, payment priority outside this scope, settlement, current accrual and deadlines remain uncalculated. No funds or instructions were sent.</p><button id="debtAllocationDownload" type="button" class="button secondary">↓ Download exact allocation ledger</button>`;$('debtAllocationResult').hidden=false;$('debtAllocationResult').tabIndex=-1;$('debtAllocationResult').focus({preventScroll:true});$('debtAllocationResult').scrollIntoView({behavior:'instant',block:'start'});$('debtAllocationStatus').textContent='Illustration updated. No payment, arrangement or posting made.';});
 e.addEventListener('click',event=>{if(!event.target.closest('#debtAllocationDownload')||!result)return;const r=result;download('MAS-taxpayer-debt-allocation.csv',[['MAS hypothetical taxpayer-year allocation','No payment, current accrual, enforceability, actual posting, payoff quote, settlement or deadline'],['Hypothetical amount',r.payment],['Year rule',r.designatedYear===null?'No year specified · oldest first':r.designatedYear],['Opening listed snapshot',r.total],['Closing arithmetic balance',r.remaining],['Year','Opening principal','Opening interest','Opening indexation','Opening total','Applied','To principal','To interest','To indexation','Closing principal','Closing interest','Closing indexation','Closing total'],...r.years.map(y=>[y.year,y.principal,y.interest,y.indexation,y.opening,y.applied,y.allocation.principal,y.allocation.interest,y.allocation.indexation,y.closing.principal,y.closing.interest,y.closing.indexation,y.remaining]),['Scope','Single verified taxpayer capacity with complete principal, interest and indexation snapshots. Other charges, withholding-agent debts, special priority, settlement and accrual are outside this illustration.'],['Source rounding','Guide combines additions and rounds principal share to 87%; model uses exact fractions; default equal split of additions is constructed'],['Official guide',GUIDE+'#page=121'],['Statute','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=150']]);});resetRows();clear();setCollectionRoute();
}
