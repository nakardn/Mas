import {downloadBlob} from './localized-download.mjs';
import {ASSESSMENT_RECORD_TYPES,PROCEDURE_STAGES,PROCEDURE_MAP,procedurePlan,procedureNotes,RECEIPT_REPEAT_EXAMPLES,RECEIPT_RULE_SOURCE,RECEIPT_THRESHOLD_SOURCE,receiptForfeitureReview,rulingTimingReview,rulingCalendarReview,RULING_RESPONSES} from './procedure.mjs';
import {RULING_FEE_ROUTES} from './ruling-fee-workspace.mjs';
import {REFUND_FORM_SERVICE,REFUND_FORM_GUIDE,REFUND_RETURN_SERVICES,REFUND_SHORT_FORMS,refundClaimCalendar,refundFormRoute,SALARY_FILING_REGULATIONS,salaryFilingReview,investmentFilingReview,FILING_OVERRIDE_QUESTIONS,filingOverrideReview,otherIncomeFilingReview,renewableIncomeFilingReview} from './procedure.mjs';
import {RETURN_DEADLINE_PUBLICATIONS,COMPANY_RETURN_DEADLINES,SPECIAL_PERIOD_DEADLINE_SOURCES,ESTIMATED_RETURN_GUIDE,REPRESENTATIVE_EXTENSIONS_2025,representativeQuota2025,representativeQuotaAtCheckpoint,linkedCompanyExtension,PORTFOLIO_EXTENSION_CHECKS,portfolioExtensionFileReview,annualReturnDeadline,annualReturnDeadlineNotes,capitalStatementDeadline,CAPITAL_STATEMENT_CHANNELS,capitalStatementFilingChannel,CAPITAL_STATEMENT_PART_D,capitalStatementPartDReview} from './procedure.mjs';
import {FAMILY_RETURN_EVENTS,familyReturnPlan} from './family-return.mjs';
import {DISABILITY_REFUND_CIRCULAR,DISABILITY_REFUND_GUIDE,disabilityRefundWindow} from './disability-refund-window.mjs';
import {REOPENING_ROUTES,INTERPRETATION_LAW,ASSESSMENT_PERIOD_AMENDMENT,WITHHOLDING_PERIOD_AMENDMENT,WITHHOLDING_RESPONSE_EVENTS,OBJECTION_PERIOD_DECISION,reopeningReference,assessmentPeriodReference,withholdingAssessmentReference,withholdingResponseReference} from './assessment-reopening.mjs';
import {OBJECTION_FILING_INSTRUCTION,NO_RETURN_OBJECTION_DECISION,objectionFilingReference} from './assessment-reopening.mjs';
import {illustrateRefundInterest,refundCpiChange,refundAccrualPeriod,capitalAdvanceRefundPrincipal,erroneousRefundDebt,postedRefundOffset} from './refund-interest.mjs';
import {refundPaymentReference,refundOffsetNotice} from './refund-timing.mjs';
import {REFUND_CPI_COVERAGE,REFUND_CPI_FEED,refundCpiPublications} from './refund-cpi-publications.mjs';
import {REFUND_HOLD_STAGES,REFUND_HOLD_EXAMPLES,REFUND_HOLD_GAZETTE,REFUND_HOLD_INSTRUCTION,refundHold,refundHoldLabels,refundHoldMoney} from './refund-hold.mjs';
import {HOLIDAY_SOURCES} from './holiday-reporting.mjs';
import {CAPITAL_COST_SOURCES,CAPITAL_COST_UNITS,CAPITAL_STATEMENT_CREDITORS,CAPITAL_STATEMENT_PROPERTY_FIELDS,capitalStatementPropertyCost} from './capital-statement-cost.mjs';
import {CAPITAL_STATEMENT_PRIVATE_RECORD_FIELDS,PART_B_ANNEX_FIELD,PART_B_GROUPS,PART_C_ANNEX_FIELD,PART_C_GROUPS,PRIVATE_LIABILITY_FIELDS,PRIVATE_PROPERTY_FIELDS,capitalStatementPrivateRecords,capitalStatementPartB,capitalStatementPartBAnnexes,capitalStatementPartC,capitalStatementPartCAnnexes,capitalStatementTotals} from './capital-statement-totals.mjs';
const $=id=>document.getElementById(id),escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let current=null,checks=new Set();
const shortLabels={'receipt-register':'Required cash-register tape · §145ב(b)','receipt-institution':'Institution’s unrecorded receipts · §145ב(c)','receipt-forfeiture':'Seizure or forfeiture · §145ב(d)','receipt-review':'Unrecorded receipt · initial decision or review','receipt-repeat':'Unrecorded receipts · repeat decision',assessment:'Review an assessment notice','assessment-periods':'Check the officer’s assessment or objection period',reopening:'Review reopening under §147',withholding:'Withholding assessment · §167',collection:'Third-party collection · §119A',unknown:'Not sure',prepare:'Preparing a return','family-return':'Filing after a change in marital status',submitted:'Return submitted / receipt',request:'Information / capital statement',self:'Self-assessment notice',adjusted:'Assessment changing a return',missing:'Assessment without a return',objection:'Objection pending',order:'Objection order · §152(b)',books:'Books rejected · §130(c)',refund:'Refund decision / delay',ruling:'Statutory ruling request'};
function sync(){const has=!!$('procedureDate').value;$('procedureDateConfirm').hidden=!has;$('procedureDateVerified').required=has;$('procedureSelection').textContent=PROCEDURE_STAGES.find(([id])=>id===$('procedureStage').value)?.[1]??'';}
function clear(){current=null;checks.clear();$('procedureResult').innerHTML='<span class="eyebrow">ROUTE CHANGED</span><h4>Review the document and show its steps.</h4><p>The earlier route, preparation checks and download have been cleared.</p>';$('procedureChecklist').innerHTML='';$('procedureProgress').textContent='';$('downloadProcedure').hidden=true;$('procedureStatus').textContent='Choose the actual route, then show its preparation steps.';}
function progress(){if(current)$('procedureProgress').textContent=`${checks.size} / ${current.steps.length} preparation items checked. Nothing has been filed by MAS.`;}
function readRefundHold(){
 const stage = $('refundHoldStage')?.value;
 if(!stage)return null;
 const example = REFUND_HOLD_EXAMPLES[$('refundHoldExample').value];
 return {stage,refund:$('refundHoldRefund').value,amount:$('refundHoldAmount').value,held:$('refundHoldHeld').value,
  confirmed:$('refundHoldConfirm').checked,example:example?.label};
}
function renderRefundInterest(){
 return `<details class="procedure-timing refund-hold">
 <summary><strong>Calculate CPI and interest on an overpayment · §§159א and 91</strong></summary>
 <p>Try an example using a ₪10,000 overpayment, a 3% rise in the Consumer Price Index over the period and one full year at 4% annual interest.</p>
 <label for="refundInterestPrincipal">Overpayment before CPI and interest (₪)</label>
 <input id="refundInterestPrincipal" type="text" inputmode="decimal" value="10000">
 <label for="refundInterestMethod">How do you have the CPI figures?</label>
 <select id="refundInterestMethod"><option value="percent">I have the percentage change</option><option value="index">I have both index values</option></select>
 <div id="refundInterestPercent">
  <label for="refundInterestCpi">Cumulative CPI change over the period (%)</label>
  <input id="refundInterestCpi" type="text" inputmode="decimal" value="3">
 </div>
 <div id="refundInterestIndices" hidden>
  <p>Use the same CPI series and base for both values. Section 1 uses the last values published before the start and end of the applicable period.</p>
  <label for="refundInterestStartIndex">CPI published before the start</label>
  <input id="refundInterestStartIndex" type="text" inputmode="decimal" placeholder="e.g. 100">
  <label for="refundInterestEndIndex">CPI published before the end</label>
  <input id="refundInterestEndIndex" type="text" inputmode="decimal" placeholder="e.g. 103">
  <p><a href="https://www.cbs.gov.il/he/cbsNewBrand/Pages/Calculator.aspx" target="_blank" rel="noopener">Look up CPI at the Central Bureau of Statistics</a> · <a href="#ordinance/${encodeURIComponent('סעיף_1')}">Read §1</a></p>
 </div>
 <label for="refundInterestYears">Full years in the illustration</label>
 <input id="refundInterestYears" type="text" inputmode="numeric" value="1">
 <div id="refundInterestResult" class="refund-hold-result" role="status" aria-atomic="true"></div>
 <p class="field-help">Enter a negative percentage to illustrate a fall in CPI. This follows the Jerusalem District Court’s reasoning in the Teva refund case. Actual refunds depend on the applicable dates, index values, assessment and rounding.</p>
 <p><a href="./legal/evidence/followup-procedure-rate-5547.pdf#page=2" target="_blank" rel="noopener">Gazette rate order</a> ·
 <a href="./legal/evidence/followup-procedure-rate-guide-2025.pdf#page=121" target="_blank" rel="noopener">Tax Authority guide</a> ·
 <a href="./legal/evidence/followup-procedure-rate-teva.pdf#page=12" target="_blank" rel="noopener">Teva judgment, paragraph 22</a></p>
 <details class="refund-accrual">
 <summary><strong>Compare dates for the CPI and interest period</strong></summary>
 <label for="refundAccrualRoute">What was the overpayment?</label>
 <select id="refundAccrualRoute"><option value="ordinary">Ordinary return or assessment refund</option><option value="capital-advance">Qualifying capital-gain advance or land-appreciation tax · §91(d)(5)</option></select>
 <div id="refundAccrualOrdinary"><p>Use the later of the end of the tax year or special assessment period and the date the excess tax was paid.</p>
  <label for="refundAccrualPeriodEnd">Tax year or applicable period end</label>
  <input id="refundAccrualPeriodEnd" type="date">
 </div>
 <div id="refundAccrualCapital" hidden>
  <p>Section 91(d)(5) uses the payment date for a qualifying advance under §91(d)(1) or (2), or for qualifying land-appreciation tax, paid in excess of the tax due under the actual §131 return.</p>
  <label class="check"><input id="refundAccrualCapitalVerified" type="checkbox"><span>I checked the payment, applicable route and filed §131 return for this comparison.</span></label>
  <label for="refundAccrualCapitalPaid">One qualifying payment (₪)</label><input id="refundAccrualCapitalPaid" type="text" inputmode="decimal">
  <label for="refundAccrualCapitalLiability">Verified tax due for the same comparison (₪)</label><input id="refundAccrualCapitalLiability" type="text" inputmode="decimal">
  <p id="refundAccrualCapitalPrincipal" role="status"></p>
  <button type="button" class="button secondary" id="applyCapitalAdvancePrincipal" hidden>Use the overpayment in the illustration</button>
  <p class="field-help">Use one reconciled payment and refund. The rule refers to §159א(b) for the refund and §159א(a) for CPI and interest. Section 91(d)(5)(b) expressly excludes §§159א(c), 159א(d) and 160 for this refund.</p>
 </div>
 <label for="refundAccrualPayment">Date the excess tax was paid</label>
 <input id="refundAccrualPayment" type="date">
 <label for="refundAccrualRefund">Date the refund was paid</label>
 <input id="refundAccrualRefund" type="date">
 <p id="refundAccrualResult" role="status" aria-atomic="true">Enter the three dates to compare them.</p>
 <div id="refundCpiLookup" hidden>
  <p id="refundCpiLookupResult"></p>
  <div id="refundCpiLookupSources"></div>
  <button type="button" class="button secondary" id="applyRefundCpi" hidden>Use these CPI values in the illustration</button>
 </div>
 <p class="field-help">Use the displayed dates to check the CPI publications. The illustration above uses a separate whole-year input. The actual refund deadline and any late-payment or special rule require their own review.</p>
 <p><a href="./legal/income-tax-ordinance-btl.pdf#page=140" target="_blank" rel="noopener">Read §159א(c)</a> ·
 <a href="./legal/evidence/followup-procedure-amendment114.pdf#page=2" target="_blank" rel="noopener">Read the enacted §160(a) interest rule</a> ·
 <a href="https://www.btl.gov.il/Laws1/02_0103_000000.pdf#page=89" target="_blank" rel="noopener">Read §91(d)(5)</a></p>
 </details>
 </details>`;
}
const refundDate = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const refundOffsetMoney = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
function renderRefundRecovery() {
 return `<details class="procedure-timing refund-hold">
  <summary><strong>Check a request to repay a refund · §159א(d)</strong></summary>
  <p>A refund based on a filed return can be provisional. If a later determination finds that part of it was unwarranted, compare the refund statement and the determination for the same tax year.</p>
  <label for="refundRecoveryBasis">Basis of the refund that was paid</label>
  <select id="refundRecoveryBasis"><option value="">Check the refund statement</option><option value="return">Ordinary return-based refund under §159א</option><option value="assessment">Assessment-based refund under §160</option><option value="capital">Qualifying capital advance or land-appreciation tax refund under §91(d)(5)</option></select>
  <fieldset id="refundRecoveryFields" hidden disabled>
   <legend>Amounts in the original refund</legend>
   <label for="refundRecoveryYear">Calendar tax year covered by the return</label><input id="refundRecoveryYear" type="number" min="1983" max="9999" step="1">
   <label for="refundRecoveryPaid">Refund principal paid, before its interest and indexation (₪)</label><input id="refundRecoveryPaid" type="text" inputmode="decimal">
   <label for="refundRecoveryAllowed">Principal of that refund confirmed to have been due (₪)</label><input id="refundRecoveryAllowed" type="text" inputmode="decimal">
   <label class="check"><input id="refundRecoveryVerified" type="checkbox"><span>I matched the return, refund and later determination for this year and separated principal from the refund’s interest and indexation.</span></label>
  </fieldset>
  <div id="refundRecoveryResult" class="refund-hold-result" role="status" aria-atomic="true">Choose the basis shown on the refund statement.</div>
  <p class="field-help">Have the actual notice checked for collection, current interest and indexation, and any deadline to respond.</p>
  <div class="inline-actions"><a href="./legal/income-tax-ordinance-btl.pdf#page=140">Read §159א(d)</a><a href="./legal/evidence/followup-procedure-amendment59.pdf#page=4">Read the enacted renumbering</a><a href="#year-end/collection/notice">Review a collection notice</a></div>
 </details>`;
}
function refreshRefundRecovery() {
 const basis = $('refundRecoveryBasis').value;
 const fields = $('refundRecoveryFields');
 fields.hidden = fields.disabled = basis !== 'return';
 const output = $('refundRecoveryResult');
 if (basis === 'assessment') {
  output.textContent = 'Check the legal basis on the notice. The BTL copy repeats the words under §160(d), and a separate enactment for that paragraph remains unverified.';
  return;
 }
 if (basis === 'capital') {
  output.textContent = 'Section 91(d)(5)(b) expressly excludes §159א(d) for a refund under its special rule. Check the actual repayment basis on the notice.';
  return;
 }
 if (!basis) {
  output.textContent = 'Choose the basis shown on the refund statement.';
  return;
 }
 const verified = $('refundRecoveryVerified').checked;
 const result = erroneousRefundDebt({basis,verified,taxYear:Number($('refundRecoveryYear').value),
  paidPrincipal:$('refundRecoveryPaid').value,allowedPrincipal:$('refundRecoveryAllowed').value});
 if (!result) {
  output.textContent = verified ? 'Enter the tax year and principal amounts from the records. The amount confirmed to have been due cannot exceed the refund principal paid.'
    : 'Enter the year and amounts, then confirm that they match the records.';
  return;
 }
 output.textContent = result.debtDate
  ? `Section 159א(d) treats ${refundHoldMoney.format(result.principal)} of the refund principal as a tax debt from ${refundDate.format(new Date(result.debtDate+'T00:00:00Z'))}.`
  : 'The supplied amounts show no unwarranted refund principal.';
}

function renderRefundOffset() {
 return `<details class="procedure-timing refund-hold">
  <summary><strong>Check a refund applied to a tax debt · קיזוז מסים</strong></summary>
  <p>If the Tax Authority applies part of your refund to an existing tax debt, the amount that reaches your bank can be smaller than the amount on your refund statement.</p>
  <label for="refundOffsetRoute">Who initiated the offset?</label>
  <select id="refundOffsetRoute">
   <option value="">Check the records</option><option value="authority">The Tax Authority, with no attachment involved</option>
   <option value="taxpayer">I asked the Tax Authority to apply my refund</option><option value="attachment">An attachment or seizure is involved</option>
  </select>
  <fieldset id="refundOffsetAuthority" hidden disabled>
   <legend>Ordinary Tax Authority notice</legend>
   <label for="refundOffsetFinality">Can the debt amount still be challenged?</label>
   <select id="refundOffsetFinality"><option value="">Still to check</option><option value="open">A challenge is still available or pending</option><option value="final">I verified that no objection, review or appeal remains available or pending</option></select>
   <div id="refundOffsetDates" hidden>
    <p class="field-help">The written notice should show the refund amount, the debts it will be applied to and the planned offset date. Use the date the notice was sent.</p>
    <label for="refundOffsetSent">Date the notice was sent</label><input id="refundOffsetSent" type="date">
    <label for="refundOffsetDate">Offset date shown on the notice or record</label><input id="refundOffsetDate" type="date">
   </div>
  </fieldset>
  <p id="refundOffsetNotice" class="refund-hold-result" role="status" aria-atomic="true">Choose the route shown in your records.</p>
  <details>
   <summary><strong>Reconcile one posted offset</strong></summary>
   <label for="refundOffsetRefund">Refund available before this entry (₪)</label><input id="refundOffsetRefund" type="text" inputmode="decimal">
   <label for="refundOffsetDebt">Matching debt balance just before this entry (₪)</label><input id="refundOffsetDebt" type="text" inputmode="decimal">
   <label for="refundOffsetApplied">Amount actually credited to that debt (₪)</label><input id="refundOffsetApplied" type="text" inputmode="decimal">
   <label class="check"><input id="refundOffsetVerified" type="checkbox"><span>I matched the posted offset to the same taxpayer and both balances. The records show one refund applied to one debt.</span></label>
   <div id="refundOffsetBalance" class="refund-hold-result" role="status" aria-atomic="true">Enter and confirm the three amounts from the records.</div>
   <p class="field-help">Check any multiple-debt allocation under §195א separately. If you already paid the debt, compare the receipt date with the offset date and keep both records.</p>
  </details>
  <div class="inline-actions"><a href="./legal/evidence/refund-offset-act.pdf#page=1">Set-Off of Taxes Act</a><a href="./legal/evidence/refund-offset-amendment.pdf#page=57">Attachment priority amendment</a><a href="./legal/evidence/refund-offset-regulations.pdf#page=1">Notice regulations</a><a href="./legal/evidence/refund-offset-foreign-power.pdf#page=4">District Court example</a><a href="./legal/evidence/deposit-annual2025.pdf#page=122">Tax Authority guide</a><a href="#ordinance/${encodeURIComponent('סעיף_195א')}">Payment allocation under §195א</a></div>
 </details>`;
}

function refreshRefundOffset() {
 const value = key => $('refundOffset'+key).value;
 const route = value('Route'), finality = value('Finality');
 const authority = $('refundOffsetAuthority');
 authority.hidden = authority.disabled = route !== 'authority';
 $('refundOffsetDates').hidden = finality !== 'final';
 let message = 'Choose the route shown in your records.';
 if (route === 'taxpayer') message = 'Check that no objection, review or appeal right remains over the debt amount. Present written confirmation of the refund amount from the refunding authority, or a final court judgment on the amount, to the office collecting the debt.';
 if (route === 'attachment') message = 'Check when the refund became payable and the debt became final, whether funds had already been seized under the attachment at that point, and when notice was given. Section 2(c) applies its own priority and notice rule.';
 if (route === 'authority') {
  message = 'Check whether the debt amount is still open to objection, review or appeal.';
  if (finality === 'open') message = 'Section 2(a) requires finality. In Foreign Power, the District Court said the assessing officer could not apply the refund on their own initiative against the disputed tax in pending appeals.';
  if (finality === 'final') {
   const timing = refundOffsetNotice({sent:value('Sent'),offset:value('Date')});
   message = 'Enter the dispatch and offset dates to compare the 25-day calendar interval.';
   if (timing.status === 'historical-review') message = 'Check the notice against the rule in force at the time. This comparison covers dispatches from 2019 onward.';
   if (timing.status === 'date-order') message = 'The offset date precedes the dispatch date. Check both dates in the records.';
   if (timing.status === 'reference') {
    const date = refundDate.format(new Date(timing.reference+'T00:00:00Z'));
    message = `Calendar day 25 is ${date}. Your offset date is ${timing.comparison === 'on' ? 'on that day' : timing.comparison === 'before' ? 'earlier than that day' : 'later than that day'}. Check the actual notice, finality and any special timing rule separately.`;
   }
  }
 }
 $('refundOffsetNotice').textContent = message;
 const verified = $('refundOffsetVerified').checked;
 const balance = postedRefundOffset({refund:value('Refund'),debt:value('Debt'),applied:value('Applied'),verified});
 const output = $('refundOffsetBalance');
 if (!balance) {
  output.textContent = verified ? 'Enter a positive posted offset no larger than either verified balance.' : 'Enter and confirm the three amounts from the records.';
  return;
 }
 const money = amount => refundOffsetMoney.format(amount);
 output.innerHTML = `<p><strong>${money(balance.applied)} applied to the debt</strong></p>
  <div class="refund-hold-bar" aria-hidden="true"><span style="width:${balance.refundShare*100}%"></span></div>
  <p>Refund still available <strong>${money(balance.refundRemaining)}</strong><br>Debt still outstanding <strong>${money(balance.debtRemaining)}</strong></p>`;
}

const assessmentRefundReviewRoutes={
 'prepare':{
  label:'I have yet to file the return claiming the refund',
  text:'Use the return for the tax year that the refund concerns. Keep the confirmation of filing and the records showing the excess tax paid. The ordinary §160(a) six-year filing condition applies alongside any mandatory filing obligations.',
  action:['Find refund forms and services','#forms/refund'],
 },
 'pending':{
  label:'The return is filed and the refund decision is pending',
  text:'Keep the submitted return, filing confirmation and documents that show how the excess tax arose. Check the basis for any hold or outstanding-return request with the assessing office. A filed return and a decision on the claim are the ordinary steps before a court challenge over the refund.',
 },
 'return-issue':{
  label:'The return was missing or neglected, or I received notice of a higher assessment',
  text:'Under §160(b), check the return, the assessment and the notice for that year. The restriction can apply unless the taxpayer shows to the assessing officer’s satisfaction that the failure to deliver a true and accurate return was unrelated to fraud or a deliberate act or omission. Gather records explaining what happened.',
  action:['Check the assessment and notice route','#year-end/procedure/assessment'],
 },
 'disputed-amount':{
  label:'The officer’s decision gives less than I claim, or refuses the refund',
  text:'Section 160(c) gives the same right to appeal the refund amount as for an assessment. Keep the written decision, when it was served, the filed return and the records supporting the amount you claim. Verify the procedure and deadline for the actual decision before acting.',
  action:['Review assessment objection and appeal steps','#year-end/appeal-procedure'],
 },
 'after-challenge':{
  label:'The amount is payable following an objection or appeal',
  text:'Section 160(b) expressly excepts an amount to be returned following an objection or appeal. Compare the decision or judgment with the assessment and refund statement to identify the amount still payable.',
 },
};

function renderAssessmentRefundReview(){
 return `<details id="assessmentRefundReview" class="procedure-timing refund-hold">
  <summary id="assessmentRefundReviewTitle"><strong>Review a restricted or disputed assessment refund</strong></summary>
  <p>Use the refund claim and the decision for the same tax year.</p>
  <label for="assessmentRefundStage">What has happened so far?</label>
  <select id="assessmentRefundStage"><option value="">Choose the stage in your records</option>
   ${Object.entries(assessmentRefundReviewRoutes).map(([key,{label}])=>`<option value="${key}">${label}</option>`).join('')}
  </select>
  <div id="assessmentRefundReviewOutput" class="refund-hold-result" role="status" hidden></div>
  <div class="inline-actions">
   <a href="./legal/income-tax-ordinance-btl.pdf#page=141" target="_blank" rel="noopener">Read §160(b)–(c) ↗</a>
   <a href="./legal/evidence/followup-procedure-assessment-refund-hostpac.pdf#page=10" target="_blank" rel="noopener">Court decision on the filed return and refund decision ↗</a>
  </div>
 </details>`;
}

function refreshAssessmentRefundReview(){
 const route=assessmentRefundReviewRoutes[$('assessmentRefundStage').value];
 const output=$('assessmentRefundReviewOutput');
 output.hidden=!route;
 output.innerHTML=route?`<p>${route.text}</p>${route.action?`<p><a href="${route.action[1]}">${route.action[0]} →</a></p>`:''}`:'';
}

function renderRefundPaymentTiming() {
 return `<details class="procedure-timing refund-hold">
  <summary><strong>When should the refund be paid?</strong></summary>
  <p>Compare the ordinary calendar dates for a filed return or for an assessment that established the overpayment.</p>
  <label for="refundPaymentRoute">Basis for the refund</label><select id="refundPaymentRoute"><option value="return">§159א(b) · filed §131 return</option><option value="assessment">§160(a) · assessment fixing the overpayment</option></select>
  <label for="refundPaymentYear">Tax year covered by the return</label><input id="refundPaymentYear" type="number" min="1900" max="9993" step="1">
  <label for="refundPaymentFiling">Actual filing date</label><input id="refundPaymentFiling" type="date">
  <div id="refundPaymentAssessmentFields" hidden>
   <label for="refundPaymentAssessment">Date the assessment fixed the overpayment</label><input id="refundPaymentAssessment" type="date">
   <label for="refundPaymentPaid">Date the excess tax was paid</label><input id="refundPaymentPaid" type="date">
  </div>
  <label class="check"><input id="refundPaymentConfirmed" type="checkbox"><span id="refundPaymentConfirmation"></span></label>
  <label for="refundPaymentHold">Is an exception or refund hold recorded?</label>
  <select id="refundPaymentHold"><option value="unknown">Still to check</option><option value="clear">I checked the notice and records. No hold or adjustment applies.</option><option value="other-returns">The Director invoked §159א(b1) for outstanding returns</option><option value="other">A §160א hold, calendar adjustment or another exception applies</option></select>
  <div id="refundPaymentOtherFields" hidden>
   <label for="refundPaymentOtherFiled">Date the last outstanding return was filed, if available</label><input id="refundPaymentOtherFiled" type="date">
  </div>
  <label for="refundPaymentReceived">Date the refund arrived (optional)</label><input id="refundPaymentReceived" type="date">
  <div class="refund-hold-result" id="refundPaymentResult" role="status" aria-atomic="true"></div>
  <p class="field-help">These are unadjusted calendar dates. Check statutory rest days, any notice, and whether the officer directed an examination. The separate §160א worksheet below explains the amount that may be held.</p>
  <div class="inline-actions"><a href="./legal/income-tax-ordinance-btl.pdf#page=140" target="_blank" rel="noopener">Read §§159א and 160 ↗</a><a href="https://fs.knesset.gov.il/9/law/9_lsr_209361.PDF#page=3" target="_blank" rel="noopener">Interpretation Law calendar rules ↗</a></div>
 </details>`;
}
function refreshRefundPaymentTiming() {
 const value = key => $('refundPayment'+key).value;
 const route = value('Route');
 $('refundPaymentAssessmentFields').hidden = route !== 'assessment';
 $('refundPaymentHold').querySelector('[value="other-returns"]').disabled = route !== 'return';
 $('refundPaymentOtherFields').hidden = value('Hold') !== 'other-returns';
 $('refundPaymentConfirmation').textContent = route === 'return'
  ? 'I verified the §131 filing and the records condition in §159א(b), including any decision about the books.'
  : 'I verified that the assessment established a qualifying §160(a) overpayment and checked the actual payment and filing records.';
 const result = refundPaymentReference({
  route,taxYear:Number(value('Year')),filing:value('Filing'),assessment:value('Assessment'),payment:value('Paid'),
  actualRefund:value('Received'),confirmed:$('refundPaymentConfirmed').checked,hold:value('Hold'),otherReturnFiling:value('OtherFiled'),
 });
 const output=$('refundPaymentResult');
 if (result.status !== 'reference') {
  const messages = {
   'choose-route':'Enter the tax year covered by the return.',
   'verify-route':'Confirm the basis and records for this refund.',
   'filing-needed':'Enter a valid filing date after the end of the tax year covered by the return.',
   'assessment-dates-needed':'Enter the verified assessment and payment dates. Those payments and the filing must precede or coincide with the specified assessment.',
   'filing-window-exceeded':`The filing is after the ordinary six-year window ending ${result.claimEnd}. Check the actual route before using an assessment date.`,
   'other-return-date-needed':'For this rule, the last outstanding return must have been filed after the ordinary refund date.',
   'refund-date-needed':'Check the refund date. It must be on or after the event supporting this refund.',
  };
  output.textContent=messages[result.status];
  return;
 }
 const format = date => refundDate.format(new Date(date+'T00:00:00Z'));
 const rows = route==='return' ? [['Filing date plus 90 days',result.first],['31 July following the return’s tax year',result.second]]
  : [['One year after the assessment',result.first],['Two years after the end of the payment year',result.second]];
 rows.push(['Later regular date',result.date]);
 if(result.otherReturnCeiling) rows.push(['90 days from the last outstanding return’s filing',result.otherReturnCeiling]);
 const status = result.otherReturnCeiling ? 'The 90-day date is the ceiling for the reported §159א(b1) hold. Check when the Director actually released the refund.'
  : result.hold==='other-returns' ? 'The end of the §159א(b1) hold depends on when the outstanding returns are filed.'
  : result.hold!=='clear' ? 'Compare the ordinary date with the actual hold or adjustment before deciding when payment was due.'
  : result.comparison ? `The entered refund date is ${result.comparison} the ordinary calendar date.` : '';
 output.innerHTML = '<dl>'+rows.map(([label,date])=>`<div><dt>${label}</dt><dd>${format(date)}</dd></div>`).join('')+'</dl>'+ (status ? '<p>'+status+'</p>' : '');
}
function readRefundAccrual(){
 const route = $('refundAccrualRoute').value;
 if (route === 'capital-advance' && !$('refundAccrualCapitalVerified').checked) return null;
 return refundAccrualPeriod({
  route,periodEnd:$('refundAccrualPeriodEnd').value,payment:$('refundAccrualPayment').value,refund:$('refundAccrualRefund').value,
 });
}
function readCapitalAdvancePrincipal() {
 if ($('refundAccrualRoute').value !== 'capital-advance') return null;
 return capitalAdvanceRefundPrincipal({
  paid:$('refundAccrualCapitalPaid').value,returnTax:$('refundAccrualCapitalLiability').value,
  verified:$('refundAccrualCapitalVerified').checked,
 });
}
function refreshRefundAccrual(){
 const periodEnd = $('refundAccrualPeriodEnd').value;
 const payment = $('refundAccrualPayment').value;
 const refund = $('refundAccrualRefund').value;
 const output = $('refundAccrualResult');
 const capital = $('refundAccrualRoute').value === 'capital-advance';
 $('refundAccrualCapital').hidden = !capital;
 $('refundAccrualOrdinary').hidden = capital;
 const principal = readCapitalAdvancePrincipal();
 $('refundAccrualCapitalPrincipal').textContent = principal === null ? 'Enter the two verified amounts to compare them.' :
  `Overpayment on the supplied figures: ${refundHoldMoney.format(principal)}.`;
 $('applyCapitalAdvancePrincipal').hidden = !(principal > 0);
 const illustrationPrincipal=$('refundInterestPrincipal');
 if (illustrationPrincipal.dataset.fromCapitalAdvance && String(principal) !== illustrationPrincipal.value) {
  delete illustrationPrincipal.dataset.fromCapitalAdvance;
  illustrationPrincipal.value='';
  refreshRefundInterest();
 }
 const lookup = $('refundCpiLookup');
 const sources = $('refundCpiLookupSources');
 lookup.hidden = true;
 $('applyRefundCpi').hidden = true;
 sources.replaceChildren();
 const startIndex = $('refundInterestStartIndex');
 if (startIndex.dataset.fromPublications) {
  delete startIndex.dataset.fromPublications;
  startIndex.value = '';
  $('refundInterestEndIndex').value = '';
  refreshRefundInterest();
 }
 if (capital && !$('refundAccrualCapitalVerified').checked) {
  output.textContent = 'Confirm the applicable payment and filed return to use the capital-gain refund rule.';
  return;
 }
 if ((!capital && !periodEnd) || !payment || !refund) {
  output.textContent = capital ? 'Enter the payment and refund dates.' : 'Enter the three dates to compare them.';
  return;
 }
 const period = readRefundAccrual();
 if (!period) {
  output.textContent = capital ? 'Check the dates. The refund date must be on or after payment.' :
   'Check the dates. The refund date must be on or after the later of the period end and the payment date.';
  return;
 }
 const basis = {payment:'The tax payment came later.', 'period-end':'The tax period ended later.', both:'The payment and period end fall on the same date.', 'capital-payment':'Section 91(d)(5) starts the period on the payment date.'};
 const format = date => refundDate.format(new Date(date+'T00:00:00Z'));
 output.textContent = `${format(period.start)} to ${format(period.end)}. ${basis[period.basis]}`;
 lookup.hidden = false;
 const matched = refundCpiPublications(period);
 if (!matched) {
  $('refundCpiLookupResult').textContent = `The verified lookup covers ${format(REFUND_CPI_COVERAGE.from)} through ${format(REFUND_CPI_COVERAGE.to)}. For other dates, look up the applicable CPI publications and enter their values above.`;
  return;
 }
 const {first,last} = matched;
 $('refundCpiLookupResult').textContent = `On the 2022 average base: ${first.month} was ${first.value} (published ${format(first.published)}). ${last.month} was ${last.value} (published ${format(last.published)}). The lookup uses publications dated strictly before each entered date.`;
 for (const [label,url] of [['Start publication',first.url],['End publication',last.url],['CBS values on a common base',REFUND_CPI_FEED]]) {
  const link = document.createElement('a');
  link.href = url;
  link.textContent = label;
  link.target = '_blank';
  link.rel = 'noopener';
  sources.append(link);
 }
 $('applyRefundCpi').hidden = false;
}
function refreshRefundInterest(){
 const output = $('refundInterestResult');
 const useIndices = $('refundInterestMethod').value === 'index';
 $('refundInterestIndices').hidden = !useIndices;
 $('refundInterestPercent').hidden = useIndices;
 const indices = {startIndex:$('refundInterestStartIndex').value,endIndex:$('refundInterestEndIndex').value};
 const cpi = useIndices ? indices : $('refundInterestCpi').value;
 const result = illustrateRefundInterest($('refundInterestPrincipal').value,cpi,$('refundInterestYears').value);
 if (!result) {
  if ($('refundInterestYears').value === '' && $('refundInterestStartIndex').dataset.fromPublications) {
   output.textContent = 'The CPI values are filled in. Enter the independently verified whole-year duration for this illustration.';
   return;
  }
  output.textContent = useIndices
   ? 'Enter two positive CPI values on the same base, a positive overpayment, and a whole number of years from 0 to 30. The CPI change can be up to 1,000%.'
   : 'Enter a positive overpayment, a CPI change above −100% and up to 1,000%, and a whole number of years from 0 to 30.';
  return;
 }
 const money = value => refundHoldMoney.format(value);
 const rows = [['Original overpayment',result.original],['CPI adjustment',result.indexation],
  ['Amount after CPI adjustment',result.indexed],['Interest on the adjusted amount',result.interest],['Illustrated total',result.total]];
 const cpiRow = useIndices
  ? '<p>Calculated CPI change: '+new Intl.NumberFormat('en-IL',{style:'percent',maximumSignificantDigits:6}).format(refundCpiChange(indices.startIndex,indices.endIndex))+'</p>'
  : '';
 output.innerHTML = cpiRow+'<dl>'+rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${money(value)}</dd></div>`).join('')+'</dl>';
}
const objectionReviewerPrompt='Compare the officer who made the assessment with the person assigned to hear the objection.';
const objectionReviewerMessages={
 same:'Section 150א says the person who made the assessment cannot hear the objection. Keep both notices and raise the assignment with the tax office while tracking the filing date separately.',
 different:'The records show different people. Keep the assignment and assessment notices with the objection documents.',
 unknown:'Use the actual assessment and objection correspondence, or ask the tax office who is assigned. An office name alone does not identify the person.'
};
function renderObjectionFiling(stage) {
 return `<section class="procedure-timing" aria-labelledby="objectionFilingTitle">
  <h5 id="objectionFilingTitle">When can I file an objection?</h5>
  <label for="objectionFilingRoute">How was the assessment made?</label>
  <select id="objectionFilingRoute">
   <option value="review"${stage==='adjusted'?' selected':''}>The officer assessed a return I filed</option>
   <option value="no-return"${stage==='missing'?' selected':''}>The officer made a §145(b) assessment without a return</option>
  </select>
  <p id="objectionFilingMethod"></p>
  <label for="objectionFilingService">Verified date the notice was served</label><input type="date" id="objectionFilingService">
  <label class="check"><input type="checkbox" id="objectionFilingVerified"><span>I verified the notice is covered by §150 and checked the date it was served.</span></label>
  <details>
   <summary>Compare a filing date or an adjusted deadline</summary>
   <label for="objectionFilingDate">Actual or planned filing date</label><input type="date" id="objectionFilingDate">
   <label for="objectionFilingAdjusted">Confirmed date after an extension or calendar adjustment</label><input type="date" id="objectionFilingAdjusted">
   <label class="check"><input type="checkbox" id="objectionFilingConfirmed"><span>I verified that this adjusted date applies to this objection.</span></label>
  </details>
  <div id="objectionFilingOutput" role="status"></div>
  <details id="objectionReviewer">
   <summary>Check who is assigned to hear the objection</summary>
   <label for="objectionReviewerComparison">What do the assessment and objection records show?</label>
   <select id="objectionReviewerComparison"><option value="">Choose what the records show</option><option value="same">The same person</option><option value="different">Different people</option><option value="unknown">I cannot establish who is assigned</option></select>
   <p id="objectionReviewerResult" role="status">${objectionReviewerPrompt}</p>
   <a href="legal/income-tax-ordinance-btl.pdf#page=138">Read §150א in the Ordinance ↗</a>
  </details>
  <p class="field-help">Day one is the day after service. Check the applicable rule if the final day falls on a statutory rest day, recess or holiday. Under §150(a), an extension depends on the assessing officer’s decision or an applicable statutory rule.</p>
  <div class="inline-actions"><a href="#ordinance/סעיף_150">Read §150 →</a><a href="${OBJECTION_FILING_INSTRUCTION}" target="_blank" rel="noopener">Read the Tax Authority’s timing example ↗</a><a href="#year-end/procedure/assessment-periods">Check the officer’s separate decision period →</a></div>
 </section>`;
}
function readObjectionFiling() {
 return objectionFilingReference({
  serviceDate:$('objectionFilingService').value,filingDate:$('objectionFilingDate').value,adjustedDate:$('objectionFilingAdjusted').value,
  serviceConfirmed:$('objectionFilingVerified').checked,adjustmentConfirmed:$('objectionFilingConfirmed').checked
 });
}
function refreshObjectionFiling() {
 const noReturn=$('objectionFilingRoute').value==='no-return';
 $('objectionFilingMethod').innerHTML=noReturn
  ? `For an assessment issued without a return, the return for that year generally serves as the objection under §150(b). Check any exception with the assessing officer. <a href="${NO_RETURN_OBJECTION_DECISION}" target="_blank" rel="noopener">Read the Weissman decision ↗</a>`
  : 'Prepare a written objection that states precisely what you dispute and why. Keep the assessment and evidence of filing.';
 const result=readObjectionFiling();
 const output=$('objectionFilingOutput');
 if(result.status!=='reference'){
  output.textContent=result.status==='verify-service'?'Verify the notice type and service date to compare the period.':'Enter a valid service date.';
  return;
 }
 const {calendarReference,reference,adjustment,comparison}=result;
 const adjusted={
  none:'',confirmed:`<p>Confirmed adjusted date · <time>${reference}</time></p>`,
  'review-date':'<p>Check the entered adjusted date. It must be the same as or later than the 30-day calendar reference.</p>',
  unverified:'<p>The comparison still uses the 30-day calendar reference. Confirm the adjusted date to use it.</p>'
 };
 const filing=comparison==='check-filing-date'?'Check the entered filing date against the service date.'
  : comparison?`The entered filing date is ${comparison} ${reference}.`:'';
 output.innerHTML=`<p><strong>30-day calendar reference</strong> · <time>${calendarReference}</time></p>${adjusted[adjustment]}${filing?`<p>${filing}</p>`:''}`;
}
function bindWithholdingResponse(){
 $('procedureResult').insertAdjacentHTML('beforeend',`<section class="procedure-timing" aria-labelledby="withholdingResponseTitle">
  <h5 id="withholdingResponseTitle">When should the payer object or pay?</h5>
  <p>Section 168 gives two weeks for a written objection to a §167 assessment. Its payment rule uses seven days from the applicable event, subject to another date set by regulation. Use the event that applies to the actual liability.</p>
  <form id="withholdingResponseForm">
   <label for="withholdingResponseEvent">Action and event that starts the period</label>
   <select id="withholdingResponseEvent" name="event" required><option value="">Choose the event</option>${Object.entries(WITHHOLDING_RESPONSE_EVENTS).map(([key,text])=>`<option value="${key}">${text}</option>`).join('')}</select>
   <label for="withholdingResponseTrigger">Date of the selected event</label><input id="withholdingResponseTrigger" name="triggerDate" type="date" required>
   <label for="withholdingResponseAction">Recorded objection or payment date (optional)</label><input id="withholdingResponseAction" name="actionDate" type="date">
   <label class="check"><input name="restCalendar" type="checkbox"><span>Apply the verified Jewish statutory rest days and national days off (2025–2027).</span></label>
   <label for="withholdingResponseAdjusted">Separately established date under an extension or other applicable rule (optional)</label><input id="withholdingResponseAdjusted" name="adjustedDate" type="date">
   <label class="check"><input name="adjustment" type="checkbox"><span>I verified that the adjusted date applies to this action and file.</span></label>
   <label class="check"><input name="verified" type="checkbox" required><span>I verified the event and date in this §167 assessment file. For payment, I checked what is payable and any actual stay or collection direction.</span></label>
   <button class="button secondary" type="submit">Compare the time period →</button> <button class="subtle" type="reset">Clear dates</button>
  </form>
  <div id="withholdingResponseOutput" role="status"></div>
  <p class="field-help">An objection or District Court appeal may defer the disputed part. After judgment, verify any actual stay before treating a further appeal as a basis to defer payment.</p>
  <div class="inline-actions"><a href="#ordinance/סעיף_168">Read §168 →</a><a href="https://www.btl.gov.il/Laws1/00_0086_000000.pdf#page=2" target="_blank" rel="noopener">Calendar rule ↗</a><a href="https://www.capitax.co.il/Attachments/34239-12-20-1.pdf" target="_blank" rel="noopener">District Court stay decision · reproduced ↗</a></div>
 </section>`);
 const form=$('withholdingResponseForm'),fields=form.elements,output=$('withholdingResponseOutput');
 form.addEventListener('input',event=>{
  if([fields.event,fields.triggerDate].includes(event.target))fields.verified.checked=false;
  if([fields.event,fields.triggerDate,fields.adjustedDate].includes(event.target))fields.adjustment.checked=false;
  output.textContent='';
 });
 form.addEventListener('reset',()=>{output.textContent='';});
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const r=withholdingResponseReference({...Object.fromEntries(new FormData(form)),confirmed:fields.verified.checked,
   restCalendarConfirmed:fields.restCalendar.checked,adjustmentConfirmed:fields.adjustment.checked});
  if(r.status!=='reference'){
   output.textContent={'event-needed':'Choose the event.','verify-service':'Verify the event and trigger date.','service-date-needed':'Enter a valid trigger date.'}[r.status];
   return;
  }
  const comparison={before:'The entered action was before the reference.',on:'The entered action was on the reference.',after:'The entered action was after the reference.','check-filing-date':'Check the recorded action date against the trigger.'}[r.comparison];
  const adjustment={'confirmed':`Verified separate date ${r.reference}.`,'unverified':'The entered adjustment still needs confirmation.','review-date':'Check whether the entered separate date can apply to this event.'}[r.adjustment];
  const restNote=r.calendarUnavailable?'Check the rest-day calendar for this year.':r.skippedLastDays?.length?`The selected calendar moves the ordinary reference to ${r.lastDayReference}.`:'';
  output.innerHTML=`<p><strong>${r.calendarReference}</strong> is the ${r.days}-day calendar reference. ${restNote}</p>${adjustment?`<p>${adjustment}</p>`:''}${comparison?`<p>${comparison}</p>`:''}`;
 });
}

function bindWithholdingAssessmentPeriod(){
 $('procedureResult').insertAdjacentHTML('beforeend',`<section class="procedure-timing" aria-labelledby="withholdingPeriodTitle">
  <h5 id="withholdingPeriodTitle">What is the officer’s ordinary time limit?</h5>
  <p>Section 167(a) takes the later of the officer’s ordinary income assessment period and four years from the end of the year in which the last annual withholding report was filed.</p>
  <form id="withholdingPeriodForm">
   <label for="withholdingPeriodYear">Tax year covered by the withholding assessment</label><input id="withholdingPeriodYear" name="taxYear" type="number" min="2013" max="9993" step="1" required>
   <label for="withholdingPeriodIncomeDate">Date the payer’s annual income-tax return was filed</label><input id="withholdingPeriodIncomeDate" name="returnDate" type="date" required>
   <label for="withholdingPeriodForm126">Completed Form 126 filing date, if applicable</label><input id="withholdingPeriodForm126" name="report126" type="date">
   <label for="withholdingPeriodForm856">Completed Form 856 filing date, if applicable</label><input id="withholdingPeriodForm856" name="report856" type="date">
   <label for="withholdingPeriodDispatch">Documented assessment dispatch date (optional)</label><input id="withholdingPeriodDispatch" name="dispatchDate" type="date">
   <label class="check"><input name="verified" type="checkbox" required><span>I verified that the ordinary §145(a)(2) period applies and entered all applicable completed reports for the same payer and tax year.</span></label>
   <button class="button secondary" type="submit">Compare both time limits →</button> <button class="subtle" type="reset">Clear dates</button>
  </form>
  <div id="withholdingPeriodOutput" role="status"></div>
  <p class="field-help">Use the actual filing records, including final approval where required. If the assessment predates a report, the return is missing, or a special extension or suspension applies, check the case separately. This is the officer’s ordinary period. Section 168 governs the payer’s response.</p>
  <div class="inline-actions"><a href="#ordinance/סעיף_167">Read §167 →</a><a href="#ordinance/סעיף_168">Read §168 →</a><a href="#year-end/reporting/annual-withholding">Check annual withholding filings →</a><a href="${WITHHOLDING_PERIOD_AMENDMENT}" target="_blank" rel="noopener">Read enacted Amendment 211 ↗</a></div>
 </section>`);
 const form=$('withholdingPeriodForm'),output=$('withholdingPeriodOutput'),verified=form.elements.verified;
 form.addEventListener('input',event=>{if(event.target!==verified)verified.checked=false;output.textContent='';});
 form.addEventListener('reset',()=>{output.textContent='';});
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const dates=Object.fromEntries(new FormData(form));
  const r=withholdingAssessmentReference({...dates,taxYear:Number(dates.taxYear),confirmed:verified.checked});
  if(r.status!=='reference'){
   const messages={'verify-scope':'Confirm the ordinary assessment and completed reports.','tax-year-needed':'Choose a tax year from 2013 onward.',
    'dates-needed':'Enter the return date and at least one completed withholding report date.','review-chronology':'Check the order of the filing and dispatch dates for this tax year.'};
   output.textContent=messages[r.status];
   return;
  }
  const comparison={before:'before',on:'on',after:'after'}[r.comparison];
  output.innerHTML=`<dl><div><dt>Income assessment period · §167(a)(1)</dt><dd>${r.incomeEnd}</dd></div><div><dt>Annual withholding report period · §167(a)(2)</dt><dd>${r.withholdingEnd}</dd></div></dl><p><strong>${r.reference}</strong> is the ordinary reference date. The last completed withholding report was filed on ${r.lastReport}.</p>${comparison?`<p>The recorded dispatch date is ${comparison} that reference.</p>`:''}`;
 });
}

function renderAssessmentPeriods() {
 return `<section class="procedure-timing" aria-labelledby="assessmentPeriodsTitle">
  <h5 id="assessmentPeriodsTitle">When does the officer’s review period end?</h5>
  <p>Use the date the return or objection was actually filed. The four-year rule runs from the end of the year you filed the return.</p>
  <label for="assessmentPeriodRoute">What is the officer reviewing?</label>
  <select id="assessmentPeriodRoute">
   <option value="">Choose the stage</option>
   <option value="review">A filed annual return</option>
   <option value="ordinary-objection">An objection after an annual return</option>
   <option value="no-return-objection">An objection to an assessment made without a return under §145(b)</option>
  </select>
  <div id="assessmentPeriodInputs" hidden>
   <label for="assessmentPeriodYear">Tax year covered by the assessment</label>
   <input type="number" id="assessmentPeriodYear" min="2013" max="9993" step="1" inputmode="numeric">
   <div id="assessmentPeriodReturnRow"><label for="assessmentPeriodReturn">Actual annual return filing date</label><input type="date" id="assessmentPeriodReturn"></div>
   <div id="assessmentPeriodObjectionRow"><label for="assessmentPeriodObjection">Actual date the objection was filed</label><input type="date" id="assessmentPeriodObjection"></div>
   <label class="check"><input type="checkbox" id="assessmentPeriodVerified"><span>I verified the filing dates and the type of assessment. I’m comparing the ordinary calendar periods before any extensions or holiday adjustments.</span></label>
  </div>
  <div id="assessmentPeriodOutput" role="status"></div>
  <p class="field-help">When §152(c) applies, check whether an agreement was reached or an order issued within the applicable period. Verify the case record and any extensions before treating an objection as accepted. The deadline for you to submit an objection is separate.</p>
  <div class="inline-actions"><a href="#ordinance/סעיף_145">Read §145 →</a><a href="#ordinance/סעיף_152">Read §152 →</a><a href="#year-end/procedure/adjusted">Check your deadline to file an objection →</a><a href="${ASSESSMENT_PERIOD_AMENDMENT}" target="_blank" rel="noopener">Read enacted Amendment 211 ↗</a><a href="#year-end/procedure/reopening">Check the separate §147 reopening period →</a></div>
 </section>`;
}
function refreshAssessmentPeriods() {
 const route=$('assessmentPeriodRoute').value;
 $('assessmentPeriodInputs').hidden=!route;
 $('assessmentPeriodReturnRow').hidden=route==='no-return-objection';
 $('assessmentPeriodObjectionRow').hidden=route==='review';
 const result=assessmentPeriodReference({route,taxYear:$('assessmentPeriodYear').valueAsNumber,
  returnDate:$('assessmentPeriodReturn').value,objectionDate:$('assessmentPeriodObjection').value,
  confirmed:$('assessmentPeriodVerified').checked});
 const guidance={
  'choose-route':'Choose the stage to see which dates are needed.',
  'verify-scope':'Verify the assessment type and the dates before comparing the periods.',
  'tax-year-needed':'Enter the tax year covered by the assessment. This worksheet applies the version for 2013 and later.',
  'dates-needed':'Enter all applicable valid filing dates.',
  'review-chronology':'Check the tax year and chronology of the entered filing dates.'
 };
 const output=$('assessmentPeriodOutput');
 if(result.status!=='reference'){
  output.textContent=guidance[result.status];
  return;
 }
 const {reviewEnd,objectionEnd,objectionAnniversary}=result;
 output.innerHTML=`<ul>
  ${reviewEnd?`<li><strong>§145(a)(2) · ordinary review period ends</strong> · <time>${reviewEnd}</time></li>`:''}
  ${objectionAnniversary?`<li><strong>One-year reference from the objection</strong> · <time>${objectionAnniversary}</time> using the general anniversary rule</li>`:''}
  ${objectionEnd?`<li><strong>§152(c) · ordinary decision-period reference</strong> · <time>${objectionEnd}</time>${reviewEnd?'':' · five years from the end of the objection filing year'}</li>`:''}
 </ul>${objectionAnniversary?`<p>The Supreme Court applied the anniversary in Mizrahi. Check any rest-day rule, statutory extension and evidence of when the decision was sent before relying on the reference for your file.</p><div class="inline-actions"><a href="${OBJECTION_PERIOD_DECISION}" target="_blank" rel="noopener">Read the Mizrahi decision · reproduced judgment ↗</a><a href="${INTERPRETATION_LAW}" target="_blank" rel="noopener">Read the general calendar rule ↗</a></div>`:''}`;
}
function renderReopeningReference() {
 return `<section class="procedure-timing" aria-labelledby="reopeningTitle">
  <h5 id="reopeningTitle">Which time rule applies to reopening?</h5>
  <label for="reopeningRoute">Type of assessment on record</label>
  <select id="reopeningRoute"><option value="">Choose an assessment type</option>${Object.entries(REOPENING_ROUTES).map(([id,title])=>`<option value="${id}">${escape(title)}</option>`).join('')}</select>
  <div id="reopeningReviewed" hidden>
   <label for="reopeningReviewEnd">Verified end of the applicable §145(a) period</label><input type="date" id="reopeningReviewEnd">
   <label for="reopeningObjectionEnd">Verified end of the §152(c) period · if applicable</label><input type="date" id="reopeningObjectionEnd">
   <p class="field-help">Use the end of each applicable period. The date of your objection or the officer’s decision is a different date.</p>
  </div>
  <div id="reopeningMissingReturn" hidden>
   <label for="reopeningAssessmentDate">Date the §145(b) assessment was made</label><input type="date" id="reopeningAssessmentDate">
  </div>
  <label class="check" id="reopeningScope" hidden><input type="checkbox" id="reopeningVerified"><span>I verified the assessment type and dates, including the objection period if applicable. I’m checking the ordinary rule before any holiday, statutory extension, conviction or composition-payment rule.</span></label>
  <div id="reopeningOutput" role="status"></div>
  <p class="field-help">A §147 request asks the Director to exercise a discretionary power. Check any objection or appeal period separately.</p>
  <div class="inline-actions"><a href="#ordinance/סעיף_147">Read §147 →</a><a href="#year-end/procedure/assessment-periods">Check the periods used as inputs →</a><a href="${INTERPRETATION_LAW}" target="_blank" rel="noopener">Calendar rules in the Interpretation Law ↗</a><a href="#year-end/procedure/refund">Check refund timing →</a></div>
 </section>`;
}
function readReopeningReference() {
 return reopeningReference({
  route:$('reopeningRoute').value,assessmentDate:$('reopeningAssessmentDate').value,
  reviewEnd:$('reopeningReviewEnd').value,objectionEnd:$('reopeningObjectionEnd').value,
  ordinaryConfirmed:$('reopeningVerified').checked
 });
}
function refreshReopeningReference() {
 const route=$('reopeningRoute').value;
 $('reopeningReviewed').hidden=route!=='adjusted';
 $('reopeningMissingReturn').hidden=route!=='no-return';
 $('reopeningScope').hidden=!['adjusted','no-return'].includes(route);
 const result=readReopeningReference();
 const output=$('reopeningOutput');
 const guidance={
  'restricted-self-assessment':'Section 147(a)(3) restricts reopening an untouched self-assessment to the listed conviction or composition-payment cases. For a newly approved disability exemption, review the correction route and the status of the assessment with the assessing office.',
  'identify-assessment':'Check the notice or the case record to identify the assessment type.',
  'verify-ordinary-branch':'Confirm the applicable dates and scope to see the reference date.',
  'dates-needed':'Enter all relevant verified dates.'
 };
 output.innerHTML=result.status==='reference'
  ? `<p><strong>Ordinary calendar reference · <time>${result.date}</time></strong></p><p>${result.years===6?'Six years from the assessment date':'One year from the later applicable period end'} · <time>${result.basis}</time>.</p>`
  : `<p>${guidance[result.status]}</p>`;
}
function renderFamilyReturn() {
 return `<section class="procedure-timing" aria-labelledby="familyReturnTitle">
  <h5 id="familyReturnTitle">Filing after a change in marital status</h5>
  <label for="familyReturnEvent">What happened?</label>
  <select id="familyReturnEvent"><option value="">Choose an event</option>${Object.entries(FAMILY_RETURN_EVENTS).map(([id,title])=>`<option value="${id}">${escape(title)}</option>`).join('')}</select>
  <div id="familyReturnOptions" hidden>
   <label for="familyReturnChoice">How will you file for the year of the change?</label>
   <select id="familyReturnChoice"><option value="">Undecided</option><option value="joint">One return together</option><option value="separate">Separate returns</option></select>
   <label for="familyReturnChannel">How are you preparing the return?</label>
   <select id="familyReturnChannel"><option value="">Unsure</option><option value="online">Online annual return</option><option value="non-online">Non-online return</option><option value="refund-online">Online refund claim</option></select>
  </div>
  <div id="familyReturnOutput" role="status"></div>
  <p class="field-help">The number of returns you file and how the tax is calculated are separate questions. This guide covers the filing steps.</p>
 </section>`;
}
function readFamilyReturn() {
 return familyReturnPlan({event:$('familyReturnEvent').value,choice:$('familyReturnChoice').value,channel:$('familyReturnChannel').value});
}
function refreshFamilyReturn() {
 $('familyReturnOptions').hidden=!['marriage','reunited'].includes($('familyReturnEvent').value);
 const result=readFamilyReturn();
 const output=$('familyReturnOutput');
 if(!result){
  output.textContent='Choose the event to see which declaration and records to prepare.';
  return;
 }
 output.innerHTML=`<p><strong>${escape(result.title)}</strong></p><ol>${result.steps.map(step=>`<li>${escape(step)}</li>`).join('')}</ol><div class="inline-actions">${result.links.map(([label,url])=>`<a href="${escape(url)}" target="_blank" rel="noopener">${escape(label)} ↗</a>`).join('')}</div>`;
}
let capitalCostRowSequence=1;
const capitalCostMoney=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});

function capitalCostRow(id) {
 return `<fieldset class="finance-debt-row" id="capitalStatementCostRow${id}" data-capital-cost-row>
  <legend>Payment ${id}</legend>
  <div class="finance-two">
   <label>Payment date<input id="capitalStatementCostDate${id}" type="date"></label>
   <label>Amount paid<input id="capitalStatementCostAmount${id}" type="text" inputmode="decimal"></label>
   <label>Currency code (e.g. USD, JPY, ILS)<input id="capitalStatementCostCurrency${id}" type="text" maxlength="3" autocapitalize="characters"></label>
   <label>Representative rate in shekels<input id="capitalStatementCostRate${id}" type="text" inputmode="decimal"></label>
   <label>Currency units quoted by the rate (e.g. 100 JPY)<select id="capitalStatementCostUnits${id}">${CAPITAL_COST_UNITS.map(units=>`<option>${units}</option>`).join('')}</select></label>
   <label data-capital-installment-kind hidden>Type of payment<select id="capitalStatementCostKind${id}"><option value="purchase">Purchase payment included in the full price</option><option value="additional">Expense or improvement outside the full price</option></select></label>
  </div>
  ${id!==1?`<button type="button" class="subtle" id="capitalStatementCostRemove${id}">Remove payment</button>`:''}
 </fieldset>`;
}

function renderCapitalStatementCosts() {
 capitalCostRowSequence=1;
 return `<details class="procedure-timing">
  <summary><strong>Prepare a private property row · Form 1219</strong></summary>
  <p>Enter the date the statement covers above and choose the property location and how you acquired it.</p>
  <div class="finance-two">
   <label>Property location<select id="capitalStatementCostLocation">${Object.entries(CAPITAL_STATEMENT_PROPERTY_FIELDS).map(([id,property])=>`<option value="${id}"${id==='foreign'?' selected':''}>${property.label}</option>`).join('')}</select></label>
   <label>How you acquired the property<select id="capitalStatementCostMode"><option value="paid">Purchase price fully paid</option><option value="installments">Some purchase installments still unpaid</option><option value="gift">Gift or inheritance</option></select></label>
  </div>
  <p class="field-help">Use the property address and the identifiers Form 1219 asks for. The Israeli property section asks for block and parcel details. The foreign property section asks for the country and original currency.</p>
  <div id="capitalStatementGift" hidden>
   <p>Keep records of the gift or inheritance and of the interest you held on the statement date.</p>
   <label class="check"><input type="checkbox" id="capitalStatementGiftOwned"><span>I owned the interest on the statement date.</span></label>
   <label class="check"><input type="checkbox" id="capitalStatementGiftInterest"><span>I received the full interest reported in this row as a gift or inheritance.</span></label>
   <label>Do purchase costs, fees or improvements also need to be included in this row?<select id="capitalStatementGiftCosts"><option value="">Choose the applicable answer</option><option value="no">No, this is a gift or inheritance entry only</option><option value="yes">Yes, or I still need to check</option></select></label>
  </div>
  <div id="capitalStatementInstallment" hidden>
   <p>Use the full documented purchase price including agreed interest and indexation. Enter the verified shekel cost of your outstanding obligation separately. Check the contract and creditor statement for both amounts and the applicable exchange rates.</p>
   <div class="finance-two">
    <label>Full documented purchase price for all owners · ₪<input id="capitalStatementInstallmentPrice" type="text" inputmode="decimal"></label>
    <label>Your verified unpaid obligation · ₪<input id="capitalStatementInstallmentDebt" type="text" inputmode="decimal"></label>
    <label>Who is owed this amount?<select id="capitalStatementInstallmentCreditor"><option value="">Choose creditor type</option>${Object.entries(CAPITAL_STATEMENT_CREDITORS).map(([id,creditor])=>`<option value="${id}">${creditor.label}</option>`).join('')}</select></label>
   </div>
   <p class="field-help">Add only expenses and improvements outside the full price to the property cost. You can also record payments already included in that price for your records.</p>
  </div>
  <div id="capitalStatementPurchasedCosts">
  <p>Add one row for each purchase payment, documented fee or improvement paid by the statement date. Use the applicable representative rate for each payment date. For a payment in shekels, enter ILS and leave the rate blank.</p>
  <div id="capitalStatementCostRows">${capitalCostRow(1)}</div>
  <button type="button" class="button secondary" id="capitalStatementAddCost">＋ Add a payment</button>
  <div class="finance-two">
   <label>Your ownership share · numerator<input id="capitalStatementCostShare" type="number" min="1" step="1" value="1"></label>
   <label>Your ownership share · denominator<input id="capitalStatementCostWhole" type="number" min="1" step="1" value="1"></label>
  </div>
  <p class="field-help">Enter the full property costs before taking your documented share. Report any separate financing for a price already paid in full under the form’s liability instructions.</p>
  </div>
  <p id="capitalStatementCostResult" role="status"></p>
  <ol id="capitalStatementCostBreakdown" hidden></ol>
  <div class="inline-actions"><a href="${CAPITAL_COST_SOURCES.form}" target="_blank" rel="noopener">Tax Authority · Form 1219 valuation instructions ↗</a><a href="${CAPITAL_COST_SOURCES.property}" target="_blank" rel="noopener">Form 1219 · Private property fields ↗</a><a href="${CAPITAL_COST_SOURCES.liabilities}" target="_blank" rel="noopener">Form 1219 · Private liabilities ↗</a><a href="${CAPITAL_COST_SOURCES.rates}" target="_blank" rel="noopener">Bank of Israel · representative exchange rates ↗</a></div>
 </details>`;
}

function readCapitalStatementCosts() {
 const mode=$('capitalStatementCostMode').value;
 const location=$('capitalStatementCostLocation').value;
 const statementDate=$('capitalStatementAsOf').value;
 if(mode==='gift'){
  const costs=$('capitalStatementGiftCosts').value;
  return capitalStatementPropertyCost({statementDate,location,gift:{ownedOnStatementDate:$('capitalStatementGiftOwned').checked,
   entireInterestReceived:$('capitalStatementGiftInterest').checked,separateCosts:costs==='no'?false:costs==='yes'?true:null}});
 }
 const installments=mode==='installments';
 const installment=installments?{purchasePrice:$('capitalStatementInstallmentPrice').value,
  personalDebt:$('capitalStatementInstallmentDebt').value,creditor:$('capitalStatementInstallmentCreditor').value}:null;
 const rows=[...$('capitalStatementCostRows').querySelectorAll('[data-capital-cost-row]')].map(row=>{
  const id=row.id.replace('capitalStatementCostRow','');
  return {id,date:$('capitalStatementCostDate'+id).value,amount:$('capitalStatementCostAmount'+id).value,
   currency:$('capitalStatementCostCurrency'+id).value.trim().toUpperCase(),rate:$('capitalStatementCostRate'+id).value,
   units:Number($('capitalStatementCostUnits'+id).value),kind:$('capitalStatementCostKind'+id).value};
 }).filter(({date,amount,currency,rate})=>date||amount||currency||rate);
 const result=capitalStatementPropertyCost({statementDate,location,rows,installment,
  shareNumerator:Number($('capitalStatementCostShare').value),shareDenominator:Number($('capitalStatementCostWhole').value)});
 return result.status==='review-payment'?{...result,row:rows[result.row-1].id}:result;
}

function capitalStatementCostMessage(result) {
 if(result.status==='reference'){
  const destination=`Include this amount in the section ${result.property.section} total in field ${result.property.field}.`;
  if(result.gift)return `Use the Form 1219 reporting amount of ₪1 in the cost column for this gift or inheritance. ${destination} Establish any tax basis for a sale separately.`;
  const asset=`Full documented cost ${capitalCostMoney.format(result.total)}. Your share for the property row, rounded to whole shekels, is ₪${result.reportable.toLocaleString('en-IL')}. ${destination}`;
  const debt=result.liability?` Your separate unpaid obligation is ₪${result.liability.reportable.toLocaleString('en-IL')} for the applicable liability total in field ${result.liability.field}.`:'';
  return asset+debt;
 }
 return ({'statement-date-needed':'Enter the date the statement covers above.',
  'property-location-needed':'Choose where the property is located.',
  'gift-confirmation-needed':'Confirm your ownership and how you received the interest reported in this row.',
  'gift-costs-needed':'Choose whether other costs need to be included in the entry.',
  'gift-costs-review':'Check how to record additional costs or a purchase component on the same property with the tax office before entering a value.',
  'share-needed':'Enter a valid ownership fraction, such as 1/2.',
  'costs-needed':'Enter at least one documented payment.',
  'installment-records-needed':'Enter the full purchase price, your own outstanding obligation and the creditor type.',
  'amount-too-large':'The total exceeds the amount this worksheet supports.',
  'review-payment':`Check payment ${result.row}. Enter a positive amount and a payment date on or before the date the statement covers. For a foreign-currency payment, also enter the representative rate and the number of currency units it covers.`})[result.status];
}

function refreshCapitalStatementCosts() {
 const mode=$('capitalStatementCostMode').value;
 const installments=mode==='installments';
 $('capitalStatementGift').hidden=mode!=='gift';
 $('capitalStatementPurchasedCosts').hidden=mode==='gift';
 $('capitalStatementInstallment').hidden=!installments;
 for(const label of $('capitalStatementCostRows').querySelectorAll('[data-capital-installment-kind]'))label.hidden=!installments;
 const result=readCapitalStatementCosts();
 $('capitalStatementCostResult').textContent=capitalStatementCostMessage(result);
 const breakdown=$('capitalStatementCostBreakdown');
 breakdown.hidden=!result.payments?.length;
 breakdown.innerHTML=result.payments?.map(({date,currency,amount,rate,units,shekels,includedInFullPrice})=>
  `<li>${escape(date)} · ${escape(currency)} ${escape(amount)}${currency==='ILS'?'':` × ${escape(rate)} / ${units}`} = ${capitalCostMoney.format(shekels)}${includedInFullPrice?' · Included in the full price':''}</li>`).join('')??'';
}

const capitalSummaryMoney=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',maximumFractionDigits:0});

function capitalSummaryInput({code,label,help}) {
 const id='capitalStatementSummary'+code;
 const fieldLabel=typeof code==='number'?`Field ${code} · ${label}`:label;
 return `<div><label for="${id}">${fieldLabel}</label><input id="${id}" type="text" inputmode="decimal"${help?` aria-describedby="${id}Help"`:''}>${help?`<p id="${id}Help" class="field-help">${help}</p>`:''}</div>`;
}

function capitalBusinessGroups(groups) {
 return groups.map(({label,fields})=>`<h6>${label}</h6><div class="finance-two">${fields.map(capitalSummaryInput).join('')}</div>`).join('');
}

let capitalPrivateRowSequence=0;

function capitalPrivateRow(id) {
 return `<div class="finance-debt-row" data-capital-private-row>
  <label for="capitalStatementPrivateField${id}">Form 1219 field</label>
  <select id="capitalStatementPrivateField${id}" data-private-field aria-describedby="capitalStatementPrivateHelp${id}">
   <option value="">Choose a field</option>
   ${[['Assets',CAPITAL_STATEMENT_PRIVATE_RECORD_FIELDS.filter(({code})=>code<130)],['Liabilities',PRIVATE_LIABILITY_FIELDS]]
    .map(([group,fields])=>`<optgroup label="${group}">${fields.map(({code,label})=>`<option value="${code}">${code} · ${label}</option>`).join('')}</optgroup>`).join('')}
  </select>
  <p id="capitalStatementPrivateHelp${id}" class="field-help" data-private-help></p>
  <label for="capitalStatementPrivateAmount${id}">Reportable amount in whole shekels</label>
  <input id="capitalStatementPrivateAmount${id}" type="text" inputmode="text" data-private-amount>
  <button type="button" class="button secondary" id="capitalStatementPrivateRemove${id}">Remove row</button>
 </div>`;
}

function renderCapitalStatementPrivateRecords() {
 capitalPrivateRowSequence=1;
 return `<details class="procedure-timing" id="capitalStatementPrivateRecords">
  <summary><strong>Build the private asset and debt totals · Fields 30–140</strong></summary>
  <p>Enter one row per asset, account or debt using its reportable amount for the statement date. Record loans you made and debts you owe on separate rows, even when they involve the same person. For real estate, use the property worksheet above.</p>
  <p class="field-help">Use whole shekels after applying the form’s ownership, rounding and currency instructions. Keep identifying details and documents on the official form.</p>
  <div id="capitalStatementPrivateRows">${capitalPrivateRow(1)}</div>
  <div class="inline-actions"><button type="button" class="button secondary" id="capitalStatementPrivateAdd">Add row</button></div>
  <label class="check"><input type="checkbox" id="capitalStatementPrivateVerified"><span>I checked that these rows use the right amounts for the statement date and cover each total I plan to copy.</span></label>
  <p role="status" id="capitalStatementPrivateResult"></p>
  <button type="button" class="button secondary" id="capitalStatementPrivateCopy" disabled>Replace the matching Part A fields with these totals</button>
  <p class="field-help">Changing the records or statement date clears figures copied by this tool.</p>
  <div class="inline-actions"><a href="legal/evidence/followup-procedure-capital-statement-form-1219.pdf#page=9" target="_blank" rel="noopener">Financial records and loans made ↗</a><a href="legal/evidence/followup-procedure-capital-statement-form-1219.pdf#page=10" target="_blank" rel="noopener">Other assets and debts ↗</a></div>
 </details>`;
}

function readCapitalStatementPrivateRecords() {
 const rows=[...$('capitalStatementPrivateRows').querySelectorAll('[data-capital-private-row]')].map(row=>({
  field:row.querySelector('[data-private-field]').value,
  amount:row.querySelector('[data-private-amount]').value,
 }));
 return capitalStatementPrivateRecords({statementDate:$('capitalStatementAsOf').value,rows,verified:$('capitalStatementPrivateVerified').checked});
}

function capitalPrivateTotalsMessage(totals) {
 return Object.entries(totals).map(([field,amount])=>`Field ${field} · ${capitalCostMoney.format(amount)}`).join(' | ');
}

function refreshCapitalStatementPrivateRecords() {
 for(const row of $('capitalStatementPrivateRows').querySelectorAll('[data-capital-private-row]')){
  const selected=row.querySelector('[data-private-field]').value;
  const field=CAPITAL_STATEMENT_PRIVATE_RECORD_FIELDS.find(({code})=>String(code)===selected);
  row.querySelector('[data-private-help]').textContent=field?.help??'';
 }
 const result=readCapitalStatementPrivateRecords();
 $('capitalStatementPrivateCopy').disabled=result.status!=='reference';
 const messages={
  'date-needed':'Enter the date the statement covers above.',
  'records-needed':'Add a row for each amount you want to include.',
  'review-row':`Choose a field and enter a valid whole-shekel amount for row ${result.row}. Only field 30 accepts a negative amount.`,
  'review-total':`The subtotal for field ${result.field} exceeds the amount this worksheet can use. Check that field separately.`,
  'confirmation-needed':'Check the rows against your records and confirm to see the totals.',
 };
 $('capitalStatementPrivateResult').textContent=result.status==='reference'
  ? capitalPrivateTotalsMessage(result.totals) : messages[result.status];
}

function clearCopiedCapitalPrivateRecords() {
 for(const {code} of CAPITAL_STATEMENT_PRIVATE_RECORD_FIELDS){
  const input=$('capitalStatementSummary'+code);
  if(!input.dataset.privateCopy)continue;
  input.value='';
  delete input.dataset.privateCopy;
  $('capitalStatementSummaryZero').checked=false;
 }
}

const capitalAnnexes={
 B:{
  prefix:'capitalStatementBAnnex',field:PART_B_ANNEX_FIELD,page:11,calculate:capitalStatementPartBAnnexes,
  intro:'Prepare a separate annex for each additional business, partnership, company or other entity with a balance sheet. Enter your own account and loan balances in whole shekels. For a company or other entity, include payments for shares awaiting allotment in the loans-made field.',
  confirmation:'I checked that each annex uses my account and loan balances for the statement date.',
  inputs:[
   ['Capital','Your capital account'],
   ['Current','Your current account. Use a negative balance if you owe the entity.'],
   ['Lent','Loans you made and applicable payments for shares awaiting allotment'],
   ['Borrowed','Loans you took'],
  ],
 },
 C:{
  prefix:'capitalStatementAnnex',field:PART_C_ANNEX_FIELD,page:8,calculate:capitalStatementPartCAnnexes,
  intro:'Prepare a separate annex for each additional business or partnership without a balance sheet. Enter the totals from each annex in whole shekels and give your share.',
  confirmation:'I checked the figures and ownership for each annex as of the statement date.',
  inputs:[['Assets','Total assets · field 670'],['Liabilities','Total liabilities · field 730'],['Ownership','Your ownership percentage']],
 },
};
const capitalAnnexSequence={B:1,C:1};

function capitalAnnexRow(part,id) {
 const {prefix,inputs}=capitalAnnexes[part];
 return `<div class="finance-debt-row" data-capital-annex-row>
  <div class="finance-two">
   ${inputs.map(([key,label])=>`<label>${label}<input id="${prefix}${key}${id}" data-annex-value="${key.toLowerCase()}" type="text" inputmode="decimal"></label>`).join('')}
  </div>
  <button type="button" class="button secondary" id="${prefix}Remove${id}" data-annex-action="remove">Remove annex</button>
 </div>`;
}

function renderCapitalAnnexes(part) {
 const {prefix,field,page,intro,confirmation}=capitalAnnexes[part];
 capitalAnnexSequence[part]=1;
 return `<div data-capital-annex-part="${part}">
  <h6>Additional Part ${part} annexes</h6>
  <label class="check"><input type="checkbox" id="${prefix}Use"><span>Calculate field ${field.code} from individual annexes.</span></label>
  <div id="${prefix}Manual">${capitalSummaryInput(field)}</div>
  <div id="${prefix}Entries" hidden>
   <p>${intro} Enter zero for a verified zero total.</p>
   <div id="${prefix}Rows">${capitalAnnexRow(part,1)}</div>
   <button type="button" class="button secondary" id="${prefix}Add" data-annex-action="add">Add annex</button>
   <label class="check"><input type="checkbox" id="${prefix}Verified"><span>${confirmation}</span></label>
   <p id="${prefix}Result" role="status"></p>
   <a href="legal/evidence/followup-procedure-capital-statement-form-1219.pdf#page=${page}" target="_blank" rel="noopener">Form 1219 · Part ${part} annex instructions ↗</a>
  </div>
 </div>`;
}

function readCapitalAnnexes(part) {
 const {prefix,calculate}=capitalAnnexes[part];
 if(!$(prefix+'Use').checked)return null;
 const rows=[...$(prefix+'Rows').querySelectorAll('[data-capital-annex-row]')].map(row=>
  Object.fromEntries([...row.querySelectorAll('[data-annex-value]')].map(input=>[input.dataset.annexValue,input.value]))
 );
 return calculate({rows,statementDate:$('capitalStatementAsOf').value,verified:$(prefix+'Verified').checked});
}

function capitalAnnexMessage(part,annexes) {
 if(!annexes)return '';
 const code=capitalAnnexes[part].field.code;
 if(annexes.status==='reference'){
  const shares=annexes.shares.map((share,index)=>`Annex ${index+1} · ${capitalSummaryMoney.format(share)}`);
  return `${shares.join('. ')}. Field ${code} · ${capitalSummaryMoney.format(annexes.total)}.`;
 }
 return {
  'date-needed':'Enter the date the statement covers above.',
  'annexes-needed':`Add an annex or switch to the manual field ${code} entry.`,
  'review-annex':`Check the amounts${part==='C'?' and ownership percentage':''} on annex ${annexes.row}.`,
  'review-annex-total':'The combined annex total exceeds the amount this worksheet can use.',
  'confirmation-needed':`Check the annex records and confirm to calculate field ${code}.`,
 }[annexes.status];
}

function renderCapitalStatementSummary() {
 return `<details class="procedure-timing capital-statement-summary">
  <summary><strong>Reconcile assets, liabilities and net capital · Form 1219</strong></summary>
  <p>Enter each category’s total in whole shekels after preparing the individual entries. Use the amounts for the same statement date.</p>
  ${renderCapitalStatementPrivateRecords()}
  <h6>Private assets</h6>
  <div class="finance-two">${PRIVATE_PROPERTY_FIELDS.map(capitalSummaryInput).join('')}</div>
  <h6>Private liabilities</h6>
  <div class="finance-two">${PRIVATE_LIABILITY_FIELDS.map(capitalSummaryInput).join('')}</div>
  <label class="check"><input id="capitalStatementSummaryZero" type="checkbox"><span>I checked the blank categories and they are zero.</span></label>
  <label class="check"><input id="capitalStatementSummaryCombined" type="checkbox"><span>Include the overall net figure from private and business property.</span></label>
  <div id="capitalStatementSummaryBusiness" hidden>
   <p>Enter the completed business totals or calculate them from the form’s fields. Enter zero for a part that does not apply.</p>
   <fieldset class="finance-debt-row">
    <legend>Part B · Businesses with balance sheets</legend>
    <label class="check"><input id="capitalStatementPartBUse" type="checkbox"><span>Calculate field 460 from the Part B entries.</span></label>
    <div id="capitalStatementPartBManual">${capitalSummaryInput({code:460,label:'Net investment in businesses with balance sheets'})}</div>
    <div id="capitalStatementPartBFields" hidden>
     <p>Enter your account and loan balances for the main entries. Use field 450 for additional businesses and entities. The amounts already belong to you, so this calculation uses them directly.</p>
     ${capitalBusinessGroups(PART_B_GROUPS)}
     ${renderCapitalAnnexes('B')}
     <label class="check"><input id="capitalStatementPartBZero" type="checkbox"><span>I checked the blank Part B amounts and they are zero.</span></label>
     <p id="capitalStatementPartBResult" role="status"></p>
     <a href="https://www.gov.il/BlobFolder/service/itc1219/he/Service_Pages_Income_tax_itc1219.pdf#page=11" target="_blank" rel="noopener">Form 1219 · Part B instructions ↗</a>
    </div>
   </fieldset>
   <fieldset class="finance-debt-row">
    <legend>Part C · Businesses without balance sheets</legend>
    <label class="check"><input id="capitalStatementPartCUse" type="checkbox"><span>Calculate field 770 from the Part C entries.</span></label>
    <div id="capitalStatementPartCManual">${capitalSummaryInput({code:770,label:'Your net equity in businesses without balance sheets'})}</div>
    <div id="capitalStatementPartCFields" hidden>
     <p>Enter the full amounts for the main business or partnership, then give your ownership percentage.</p>
     ${capitalBusinessGroups(PART_C_GROUPS)}
     <label>Your ownership percentage<input id="capitalStatementPartCOwnership" type="text" inputmode="decimal" placeholder="100 for full ownership"></label>
     <p class="field-help">The worksheet rounds your share to the nearest shekel. An exact half shekel rounds away from zero.</p>
     ${renderCapitalAnnexes('C')}
     <label class="check"><input id="capitalStatementPartCZero" type="checkbox"><span>I checked the blank Part C amounts and they are zero.</span></label>
     <p id="capitalStatementPartCResult" role="status"></p>
     <a href="https://www.gov.il/BlobFolder/service/itc1219/he/Service_Pages_Income_tax_itc1219.pdf#page=14" target="_blank" rel="noopener">Form 1219 · Part C net equity instructions ↗</a>
    </div>
   </fieldset>
   <div class="finance-two">
    <label>Earlier statement date (optional)<input id="capitalStatementSummaryPriorDate" type="date"></label>
    ${capitalSummaryInput({code:'Prior',label:'Earlier statement’s combined net capital',help:'Use the combined figure reported in the earlier statement, with the same scope.'})}
   </div>
  </div>
  <p id="capitalStatementSummaryResult" role="status"></p>
  <div class="inline-actions"><a href="${CAPITAL_COST_SOURCES.liabilities}" target="_blank" rel="noopener">Form 1219 · Fields 200, 210 and 220 ↗</a><a href="https://www.gov.il/BlobFolder/service/itc1219/he/Service_Pages_Income_tax_itc1219.pdf#page=6" target="_blank" rel="noopener">Form 1219 · Overall net capital ↗</a></div>
 </details>`;
}

function readCapitalFields(definitions) {
 return Object.fromEntries(definitions.map(({code})=>[code,$('capitalStatementSummary'+code).value]));
}

function readCapitalBusinessFigures() {
 if(!$('capitalStatementSummaryCombined').checked)return null;
 const calculatePartB=$('capitalStatementPartBUse').checked;
 const calculatePartC=$('capitalStatementPartCUse').checked;
 const annexB=calculatePartB?readCapitalAnnexes('B'):null;
 const annexC=calculatePartC?readCapitalAnnexes('C'):null;
 let partB=null,partC=null;
 if(annexB&&annexB.status!=='reference')partB={status:'annex-review',field:450,totalField:460};
 else if(calculatePartB)partB=capitalStatementPartB({
  fields:{...readCapitalFields(PART_B_GROUPS.flatMap(group=>group.fields)),450:annexB?String(annexB.total):$('capitalStatementSummary450').value},
  blanksAreZero:$('capitalStatementPartBZero').checked,
 });
 if(annexC&&annexC.status!=='reference')partC={status:'annex-review',field:760,totalField:770};
 else if(calculatePartC)partC=capitalStatementPartC({
  fields:{...readCapitalFields(PART_C_GROUPS.flatMap(group=>group.fields)),760:annexC?String(annexC.total):$('capitalStatementSummary760').value},
  blanksAreZero:$('capitalStatementPartCZero').checked,ownership:$('capitalStatementPartCOwnership').value,
 });
 return {partB,partC,annexB,annexC,balanced:partB?partB.net:$('capitalStatementSummary460').value,
  unbalanced:partC?partC.net:$('capitalStatementSummary770').value};
}

function capitalBusinessResultMessage(result) {
 if(!result)return '';
 if(result.status==='annex-review')return `Complete field ${result.field} from the annexes before calculating field ${result.totalField}.`;
 if(result.status==='review-ownership')return 'Enter a valid ownership percentage from 0 to 100.';
 if(result.status==='review-fields'){
  const invalid=result.invalid.length?`Check the whole-shekel values for fields ${result.invalid.join(', ')}.`:'';
  const missing=result.missing.length?'Complete the remaining amounts or confirm that the blanks are zero.':'';
  return [invalid,missing].filter(Boolean).join(' ');
 }
 const field=(number,value)=>`Field ${number} · ${capitalSummaryMoney.format(value)}`;
 const steps=result.totals?[[340,result.totals[340]],[390,result.totals[390]],[440,result.totals[440]],[450,result.annexes],[460,result.net]]:
  [[540,result.currentAssets],[670,result.assets],[700,result.currentLiabilities],[730,result.liabilities],[740,result.equity],[750,result.ownedEquity],[760,result.annexes],[770,result.net]];
 return steps.map(([number,value])=>field(number,value)).join('. ')+'.';
}

function readCapitalStatementSummary(business=readCapitalBusinessFigures()) {
 const previous=business?{date:$('capitalStatementSummaryPriorDate').value,amount:$('capitalStatementSummaryPrior').value}:null;
 const fields=readCapitalFields([...PRIVATE_PROPERTY_FIELDS,...PRIVATE_LIABILITY_FIELDS]);
 const result=capitalStatementTotals({fields,blanksAreZero:$('capitalStatementSummaryZero').checked,business,previous,statementDate:$('capitalStatementAsOf').value});
 return {...result,businessRequested:!!business,priorComparisonRequested:!!(previous?.date||previous?.amount)};
}

function capitalStatementSummaryMessage(result) {
 if(result.status==='review-fields'){
  const amountNote=result.invalid.length?`Check the whole-shekel amounts for fields ${result.invalid.join(', ')}. Field 30 accepts a negative bank balance.`:'';
  const blankNote=result.missing.length?'Complete the remaining categories or confirm that the blanks are zero.':'';
  return [amountNote,blankNote].filter(Boolean).join(' ');
 }
 const money=value=>capitalSummaryMoney.format(value);
 const lines=[`Field 200 · Private assets ${money(result.assetTotal)}. Field 210 · Private liabilities ${money(result.liabilityTotal)}. Field 220 · Private net property ${money(result.privateNet)}.`];
 if(result.businessRequested){
  lines.push(result.combinedNet===null?'Complete both business totals, 460 and 770, to calculate field 800.':`Field 800 · Combined net capital ${money(result.combinedNet)}.`);
  if(result.change)lines.push(`Change from the ${result.change.date} statement (${money(result.change.priorTotal)}) · ${money(result.change.difference)}. Reconcile the difference against your records.`);
  else if(result.priorComparisonRequested)lines.push('For the comparison, enter the current statement date above, an earlier date, and the earlier statement’s combined net capital.');
 }
 return lines.join(' ');
}

const capitalPartDField=key=>'capitalStatementPartD'+key;
const capitalPartDInstructions='https://www.gov.il/BlobFolder/service/itc1219/he/Service_Pages_Income_tax_itc1219.pdf#page=15';

function renderCapitalStatementPartD() {
 return `<details class="procedure-timing" id="capitalStatementPartD">
  <summary><strong>Review additional disclosures · Form 1219 Part D</strong></summary>
  <p>Review the details for the date your statement covers. Use the official form to enter names, ID numbers and amounts. MAS only asks which items apply.</p>
  <p>Use Part D for the disclosures below. Field 800 combines the private and business net capital reported in Parts A–C.</p>
  ${CAPITAL_STATEMENT_PART_D.map(({key,section,label})=>`
   <div id="${capitalPartDField(key)}Row" ${key==='SafeProperty'?'hidden':''}>
    <label for="${capitalPartDField(key)}">Item ${section} · ${label}</label>
    <select id="${capitalPartDField(key)}">
     <option value="">Choose an answer</option><option value="yes">Applies</option><option value="no">Does not apply</option><option value="review">Still checking</option>
    </select>
    <p id="${capitalPartDField(key)}Guidance" class="field-help" role="status"></p>
   </div>`).join('')}
  <div class="inline-actions"><a href="legal/evidence/followup-procedure-capital-statement-form-1219.pdf#page=7" target="_blank" rel="noopener">Form 1219 · Part D fields ↗</a><a href="legal/evidence/followup-procedure-capital-statement-form-1219.pdf#page=15" target="_blank" rel="noopener">Read the Part D instructions ↗</a></div>
 </details>`;
}

function readCapitalStatementPartD() {
 return Object.fromEntries(CAPITAL_STATEMENT_PART_D.map(({key})=>[key,$(capitalPartDField(key)).value]));
}

function refreshCapitalStatementPartD() {
 const answers=readCapitalStatementPartD();
 $(capitalPartDField('SafeProperty')+'Row').hidden=answers.Safes!=='yes';
 for(const {key,guidance} of capitalStatementPartDReview(answers)){
  $(capitalPartDField(key)+'Guidance').textContent=answers[key]?guidance:'';
 }
}

function renderCapitalStatementDeadline() {
 return `<section class="procedure-timing" aria-labelledby="capitalStatementDeadlineTitle">
  <h5 id="capitalStatementDeadlineTitle">Check a capital-statement deadline · §135(1)(a)</h5>
  <p>Use this for a written demand to report your assets and liabilities. Enter the date of the demand and the date the statement must describe. The later date starts the 120-day count.</p>
  <div class="finance-two">
   <div><label for="capitalStatementDemand">Date of the written demand</label><input id="capitalStatementDemand" type="date"></div>
   <div><label for="capitalStatementAsOf">Date the statement covers</label><input id="capitalStatementAsOf" type="date"></div>
   <div><label for="capitalStatementDue">Deadline on the notice or confirmed extension</label><input id="capitalStatementDue" type="date"></div>
   <div><label for="capitalStatementReceipt">Date on the official filing confirmation (optional)</label><input id="capitalStatementReceipt" type="date"></div>
  </div>
  <p id="capitalStatementDeadlineResult" role="status"></p>
  <p class="field-help">The rest-day check covers the Jewish statutory calendar and national statutory days off in 2025–2027. Check any other calendar, specific extension or special order that applies to your file.</p>
  <div class="inline-actions"><a href="https://www.gov.il/he/service/itc1219" target="_blank" rel="noopener">Tax Authority capital-statement service ↗</a><a href="${SPECIAL_PERIOD_DEADLINE_SOURCES[0]}" target="_blank" rel="noopener">Interpretation Law · §10 ↗</a><a href="https://www.btl.gov.il/Laws1/00_0032_000000.pdf" target="_blank" rel="noopener">Statutory rest days · §18א ↗</a><a href="${HOLIDAY_SOURCES.restCalendar2027}" target="_blank" rel="noopener">Bank of Israel · 2027 holiday dates ↗</a></div>
  <details class="procedure-timing">
   <summary><strong>Check the filing channel and confirmation</strong></summary>
   <p>From 1 January 2027, individuals must submit through the dedicated digital capital-statement system.</p>
   <div class="finance-two">
    <div><label for="capitalStatementChannel">Filing channel</label><select id="capitalStatementChannel"><option value="">Choose the channel</option>${Object.entries(CAPITAL_STATEMENT_CHANNELS).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></div>
    <div><label for="capitalStatementAttempt">Actual or planned submission date</label><input id="capitalStatementAttempt" type="date"></div>
   </div>
   <p id="capitalStatementChannelResult" role="status"></p>
   <h6>Complete the submission in the capital-statement system</h6>
   <ol>
    <li><strong>Review the data and documents.</strong> After transferring data from software, open the statement in the Tax Authority’s system and attach the supporting documents. If the system rejects an unsafe file, replace it and check that the replacement was received.</li>
    <li><strong>Confirm the statement.</strong> If you file yourself, sign in and confirm that the statement is correct. A registered representative signs in with an approved electronic certificate and attaches a copy of the form or system printout bearing the taxpayer’s handwritten or secure electronic signature.</li>
    <li><strong>Save the confirmation.</strong> Filing is complete once the system displays that it received the statement and gives the date. Use that date in the deadline comparison above.</li>
   </ol>
   <div class="inline-actions"><a href="https://www.gov.il/he/service/itc1219" target="_blank" rel="noopener">Open the official filing service ↗</a><a href="legal/evidence/capital-statement-order-2026.pdf" target="_blank" rel="noopener">Commencement order ↗</a><a href="legal/evidence/capital-statement-rules-2026.pdf" target="_blank" rel="noopener">Online filing rules · Rules 2–6 ↗</a><a href="legal/evidence/followup-procedure-capital-statement-digital-launch-2025.pdf#page=3" target="_blank" rel="noopener">Tax Authority instructions for software transfers ↗</a><a href="https://www.capitax.co.il/Attachments/07092026.pdf" target="_blank" rel="noopener">7 September Tax Authority notice (mirror) ↗</a></div>
  </details>
  ${renderCapitalStatementCosts()}
  ${renderCapitalStatementSummary()}
  ${renderCapitalStatementPartD()}
 </section>`;
}

function readCapitalStatementChannel() {
 return capitalStatementFilingChannel({channel:$('capitalStatementChannel').value,
  attemptDate:$('capitalStatementAttempt').value,receiptDate:$('capitalStatementReceipt').value});
}

const capitalChannelHeldStatuses=['wrong-channel','transition-review','review-dates','software-transfer-only'];

function capitalStatementChannelMessage(result) {
 const messages={
  'choose-channel':'Choose the channel to check its filing requirements.',
  'date-needed':'Enter the planned or actual submission date, or the date on the official confirmation above.',
  'review-dates':'Check the submission and confirmation dates. The confirmation date must be on or after the submission date.',
  'historical-date':'This date predates the 5 May 2025 launch of the capital-statement system. Check the instructions and confirmation from the time you filed.',
  'wrong-channel':'From 1 January 2027 the Tax Authority requires full digital filing. A scanned inquiry or paper delivery does not count as filing under the published transition.',
  'transition-review':'The submission and confirmation dates straddle 1 January 2027. Confirm with the tax office whether the earlier paper or scanned submission counted as filed.',
  'software-transfer-only':'A software transfer fills in the statement. Complete the submission in the Tax Authority’s system. Once it shows the dated filing confirmation, select full filing and enter that confirmation date.',
 };
 if(Object.hasOwn(messages,result.status))return messages[result.status];
 const route=result.mandatoryDigital?'Full digital filing is the required channel.':'This channel was available from the May 2025 launch through December 2026.';
 const receipt=result.status==='confirmation-recorded'?'Check that the confirmation names this statement and save a copy.':'Keep the official filing confirmation and enter its date above when available.';
 const transition=result.crossesStart?' The digital submission spans the changeover. Keep the record of when it started and when the system confirmed receipt.':'';
 return `${route} ${receipt}${transition}`;
}

function capitalStatementDeadlineMessage() {
 const channel=readCapitalStatementChannel();
 const holdReceipt=capitalChannelHeldStatuses.includes(channel.status);
 const result=capitalStatementDeadline({demandDate:$('capitalStatementDemand').value,statementDate:$('capitalStatementAsOf').value,
  noticeDue:$('capitalStatementDue').value,receiptDate:holdReceipt?'':$('capitalStatementReceipt').value});
 if(result.status!=='reference')return 'Enter both dates to count the 120 days.';
 const basis={demand:'date of demand',statement:'statement date',both:'date shared by the demand and statement'}[result.anchorKind];
 const skipped=result.skippedLastDays.map(({date,reason})=>`${date} (${reason})`).join(', ');
 const rest=result.adjustedMinimum===null?'Check last-day rest rules for this year separately.':
  skipped?`With the §10(c) last-day rule, the reference moves to ${result.adjustedMinimum}, past ${skipped}.`:'';
 const notice={missing:'Enter the deadline shown on the notice or an approved extension.',invalid:'Check the entered notice date.',
  earlier:`The entered date ${result.noticeDue} comes before the 120-day reference. Check the dates and confirm the deadline with the tax office.`,
  'rest-day-review':`The entered date ${result.noticeDue} comes before the adjusted reference. Confirm the applicable deadline with the tax office.`,
  compatible:`The entered deadline ${result.noticeDue} is on or after this reference.`}[result.noticeStatus];
 const receipt={before:'The receipt date is before the entered deadline.',on:'The receipt date matches the entered deadline.',
  after:'The receipt date is after the entered deadline. Check any applicable adjustment or extension.',
  'review-date':'Check the receipt date against the demand, the date the statement covers, and the confirmation.'}[result.receiptStatus]??'';
 const noticeRest=result.noticeRestDay?`The entered deadline falls on ${result.noticeRestDay}. Confirm how that affects the date on your notice.`:'';
 const held=holdReceipt&&$('capitalStatementReceipt').value?'Review the filing channel and dates before using that confirmation in the deadline comparison.':'';
 return [`120-day calendar reference ${result.minimum}, counted from the ${basis} (${result.anchor}).`,rest,notice,noticeRest,receipt,held].filter(Boolean).join(' ');
}

function refreshCapitalStatementDeadline() {
 $('capitalStatementDeadlineResult').textContent=capitalStatementDeadlineMessage();
 $('capitalStatementChannelResult').textContent=capitalStatementChannelMessage(readCapitalStatementChannel());
 refreshCapitalStatementCosts();
 const business=readCapitalBusinessFigures();
 for(const part of ['B','C']){
  const {prefix}=capitalAnnexes[part];
  const annexes=business?.['annex'+part];
  $(prefix+'Entries').hidden=!annexes;
  $(prefix+'Manual').hidden=!!annexes;
  $(prefix+'Result').textContent=capitalAnnexMessage(part,annexes);
 }
 $('capitalStatementSummaryBusiness').hidden=!business;
 for(const [part,result] of [['B',business?.partB],['C',business?.partC]]){
  $('capitalStatementPart'+part+'Fields').hidden=!result;
  $('capitalStatementPart'+part+'Manual').hidden=!!result;
  $('capitalStatementPart'+part+'Result').textContent=capitalBusinessResultMessage(result);
 }
 $('capitalStatementSummaryResult').textContent=capitalStatementSummaryMessage(readCapitalStatementSummary(business));
 refreshCapitalStatementPrivateRecords();
 refreshCapitalStatementPartD();
}

function capitalStatementNotes() {
 const dates=$('capitalStatementAsOf').value&&$('capitalStatementDemand').value?capitalStatementDeadlineMessage():'';
 const channel=$('capitalStatementChannel').value;
 const filing=channel?[CAPITAL_STATEMENT_CHANNELS[channel],$('capitalStatementAttempt').value,$('capitalStatementReceipt').value]
  .filter(Boolean).join(' · ')+'. '+capitalStatementChannelMessage(readCapitalStatementChannel()):'';
 const cost=readCapitalStatementCosts();
 const business=readCapitalBusinessFigures();
 const summary=readCapitalStatementSummary(business);
 const businessNotes=[business?.partB,business?.partC].filter(part=>part?.status==='reference').map(capitalBusinessResultMessage);
 const financial=readCapitalStatementPrivateRecords();
 const financialNotes=financial.status==='reference'?'Form 1219 Part A record totals for '+$('capitalStatementAsOf').value+' · '+capitalPrivateTotalsMessage(financial.totals):'';
 const partD=readCapitalStatementPartD();
 const partDNotes=Object.values(partD).some(Boolean)
  ? ['Form 1219 Part D · additional disclosures',...capitalStatementPartDReview(partD).map(({section,label,guidance})=>`Item ${section} · ${label}. ${guidance}`),capitalPartDInstructions].join('\r\n')
  : '';
 const annexNotes=['B','C'].flatMap(part=>{
  const annexes=business?.['annex'+part];
  return annexes?.status==='reference'?['Part '+part+' · '+capitalAnnexMessage(part,annexes)]:[];
 });
 return [dates,filing,cost.status==='reference'?capitalStatementCostMessage(cost):'',financialNotes,...businessNotes,...annexNotes,summary.status==='reference'?capitalStatementSummaryMessage(summary):'',partDNotes].filter(Boolean).join('\r\n');
}

function renderAnnualReturnDeadline() {
 return `<section class="procedure-timing" aria-labelledby="annualReturnDeadlineTitle">
  <h5 id="annualReturnDeadlineTitle">When is the annual return due?</h5>
  <p>Compare the date in §132 with the Tax Authority’s published date for the required individual or company return. Use the filing category that applies to you.</p>
  <div id="annualReturnDeadlineYearFields">
   <label for="annualReturnDeadlineYear">Tax year</label>
   <select id="annualReturnDeadlineYear">${Object.keys(RETURN_DEADLINE_PUBLICATIONS).reverse().map(year=>`<option value="${year}">${year}</option>`).join('')}</select>
  </div>
  <label for="annualReturnDeadlineCategory">Verified filing category</label>
  <select id="annualReturnDeadlineCategory">
   <option value="">Choose a category</option>
   <option value="ordinary">Non-online, ordinary §132(a) date</option>
   <option value="double-entry">Non-online, full double-entry accounts</option>
   <option value="online">Required online individual return</option>
   <option value="controlling-shareholder">Controlling shareholder · required online Form 1301</option>
   <option value="company-online">Company · required online Form 1214</option>
   <option value="special">Approved special assessment period</option>
  </select>
  <div id="annualReturnDeadlineSpecial" hidden>
   <label for="annualReturnDeadlinePeriodEnd">Approved period end date</label>
   <input id="annualReturnDeadlinePeriodEnd" type="date">
   <label class="check"><input id="annualReturnDeadlinePeriodConfirmed" type="checkbox"><span>I checked that §132(b)(2) applies and this is the end date in the approval.</span></label>
  </div>
  <details>
   <summary>Compare a filing date or a confirmed extension</summary>
   <label for="annualReturnDeadlineFiling">Date the return was filed or is planned</label>
   <input id="annualReturnDeadlineFiling" type="date">
   <label for="annualReturnDeadlineExtension">Extension date for this return</label>
   <input id="annualReturnDeadlineExtension" type="date">
   <label class="check"><input id="annualReturnDeadlineConfirmed" type="checkbox"><span>I checked the extension and confirmed that it covers this return.</span></label>
   <p class="field-help">For an extension through a representative, verify that the arrangement covers your return.</p>
   <div id="annualReturnDeadlineEstimateCheck" hidden>
    <label class="check"><input id="annualReturnDeadlineIndividualExtension" type="checkbox"><span>This return has a case-specific extension granted under §133.</span></label>
    <div id="annualReturnDeadlineEstimateFields" hidden>
     <details>
      <summary>Use a separately confirmed date for the estimate</summary>
      <p class="field-help">Use this if a verified rule or written instruction sets a different date for the estimated return and payment. Keep the final return’s extension date above.</p>
      <label for="annualReturnDeadlineEstimateDate">Date that applies to the estimated return and payment</label>
      <input id="annualReturnDeadlineEstimateDate" type="date">
      <label class="check"><input id="annualReturnDeadlineEstimateDateConfirmed" type="checkbox"><span>I checked that this date applies to the estimate and its payment.</span></label>
     </details>
     <label for="annualReturnDeadlineEstimateFiling">Date the estimated return was filed</label>
     <input id="annualReturnDeadlineEstimateFiling" type="date">
     <label for="annualReturnDeadlineEstimateTaxDue">Was there tax to pay on the estimate?</label>
     <select id="annualReturnDeadlineEstimateTaxDue"><option value="">Unsure</option><option value="yes">Yes</option><option value="no">No</option></select>
     <div id="annualReturnDeadlineEstimatePaymentField" hidden>
      <label for="annualReturnDeadlineEstimatePayment">Date the tax due on the estimate was paid in full</label>
      <input id="annualReturnDeadlineEstimatePayment" type="date">
      <details>
       <summary>Check the amount covered by the estimate date</summary>
       <p class="field-help">Enter the tax due on the estimate and the total credited against that amount through the estimate date. Use payments credited against this same amount. Exclude any withholding or advance payments already reflected in the amount due.</p>
       <div class="finance-two">
        <label>Tax due on the estimate · ₪<input id="annualReturnDeadlineEstimateDueAmount" type="number" min="0.01" step="0.01" inputmode="decimal"></label>
        <label>Credited against it by the estimate date · ₪<input id="annualReturnDeadlineEstimateCreditedAmount" type="number" min="0" step="0.01" inputmode="decimal"></label>
       </div>
       <label class="check"><input id="annualReturnDeadlineEstimateAmountsConfirmed" type="checkbox"><span>I checked the amount due on the estimate, the date that applies and the credits posted by then.</span></label>
      </details>
     </div>
    </div>
   </div>
  </details>
  <div id="annualReturnDeadlineOutput" role="status"></div>
  <details id="annualReturnDeadlineLinked" hidden>
   <summary>Compare a controlling shareholder’s date with the linked company</summary>
   <p>For the 2025 arrangement, the Tax Authority points representatives to Instruction 11/2023 for the procedure. It describes a matching extension for an eligible type 30 file. For a director or controlling shareholder linked to several companies, the procedure uses the latest recorded company deadline.</p>
   <div class="finance-two">
    <label>How is the individual file recorded?<select id="annualReturnDeadlineLinkedType"><option value="">Check the tax file first</option><option value="30">Type 30 and linked to the company</option><option value="other">Different file type or link missing</option></select></label>
    <label id="annualReturnDeadlineLinkedCompanyField" hidden>Latest confirmed extension among linked companies<input id="annualReturnDeadlineLinkedCompany" type="date"></label>
   </div>
   <p id="annualReturnDeadlineLinkedOutput" role="status"></p>
   <p>Check for a separate notice or a restriction on automatic extension. For an individually granted company extension, the instructions list missing earlier returns, an administrative fine debt, an investigation, a block on the file, inclusion in a work programme, and debts in enforcement.</p>
   <div class="inline-actions"><a href="legal/evidence/extensions-2022-instruction.pdf#page=9" target="_blank" rel="noopener">Instruction 11/2023 · §§12.1.1–12.1.3 ↗</a><a href="legal/evidence/followup-historical-extensions2025-notice.pdf#page=2" target="_blank" rel="noopener">2025 arrangement · reference to the procedure ↗</a></div>
  </details>
  <details id="annualReturnDeadlineRepresentative" hidden>
   <summary>2025 schedule for represented taxpayers</summary>
   <p>The Tax Authority publishes portfolio checkpoints for registered primary representatives. Ask your representative to check the extension date recorded for your tax file. Enter that date above once confirmed.</p>
   <p>The Tax Authority listed a postponement for individual-return quotas on 22 November 2026. Use the checkpoint date and percentage from the latest notice or from the representative portal. <a href="${REPRESENTATIVE_EXTENSIONS_2025.novemberUpdate}" target="_blank" rel="noopener">November Tax Authority notice ↗</a></p>
   <details>
   <summary>View the schedule as published through September 2026</summary>
   <table>
    <caption>Cumulative filing quotas before the November notice</caption>
    <thead><tr><th scope="col">Stage</th><th scope="col">Individual files</th><th scope="col">Entity files</th></tr></thead>
    <tbody>${REPRESENTATIVE_EXTENSIONS_2025.stages.map(({individualDate,individualShare,entityDate,entityShare},index)=>`<tr><th scope="row">${index+1}</th><td><time datetime="${individualDate}">${individualDate}</time> · ${individualShare}%</td><td><time datetime="${entityDate}">${entityDate}</time> · ${entityShare}%</td></tr>`).join('')}</tbody>
   </table>
   </details>
   <p>The percentages apply to the representative’s portfolio. Completed online filings and approved paper filings with the signed return and required attachments count toward the quotas. Controlling-shareholder files can follow a linked company extension if the conditions are met. The notice also covers small-business summary reports.</p>
   <h4>Compare a representative’s filing counts</h4>
   <p>Use the measured totals from the Tax Authority’s representative portal for one group and stage. Check the separate 2025 inclusion rules for type 44 reports. Confirm each client’s extension in the file record. <a href="#year-end/small-business/report-timing">Check the type 44 filing rules →</a></p>
   <div class="finance-two">
    <label>Filing group<select id="annualReturnDeadlineQuotaPortfolio"><option value="individual">Individuals</option><option value="entity">Entities, including nonprofits and trusts</option></select></label>
    <label id="annualReturnDeadlineQuotaStageField" hidden>Entity measurement stage<select id="annualReturnDeadlineQuotaStage"><option value="1">Stage 1</option><option value="2" selected>Stage 2</option><option value="3">Stage 3</option></select></label>
    <label id="annualReturnDeadlineQuotaDateField">Confirmed individual checkpoint date<input id="annualReturnDeadlineQuotaDate" type="date"></label>
    <label id="annualReturnDeadlineQuotaShareField">Confirmed individual quota (%)<input id="annualReturnDeadlineQuotaShare" type="number" min="0" max="100" step="1"></label>
    <label>Returns in the measured group<input id="annualReturnDeadlineQuotaTotal" type="number" min="1" max="1000000000" step="1"></label>
    <label>Counted filings by the checkpoint<input id="annualReturnDeadlineQuotaSubmitted" type="number" min="0" max="1000000000" step="1"></label>
   </div>
   <p id="annualReturnDeadlineQuotaOutput" role="status"></p>
   <details id="annualPortfolioExtensionFile">
    <summary>Check why a client file may need its own extension</summary>
    <p>Check the file as it stood on the measurement date. The procedure counts these files in the portfolio total even when they are ineligible for the portfolio extension.</p>
    <div class="finance-two">
     ${PORTFOLIO_EXTENSION_CHECKS.map(([key,label])=>`<label>${label}
      <select id="annualPortfolioExtensionFile-${key}" data-portfolio-extension-file="${key}">
       <option value="">Check the file record</option>
       <option value="clear">Absent at measurement</option>
       <option value="present">Present at measurement</option>
       <option value="cleared-later">Present then, cleared later</option>
      </select>
     </label>`).join('')}
    </div>
    <div id="annualPortfolioExtensionFileOutput" class="finance-output" role="status"></div>
    <div class="inline-actions">
     <a href="legal/evidence/extensions-2022-instruction.pdf#page=12" target="_blank" rel="noopener">Instruction 11/2023 · file conditions ↗</a>
     <a href="legal/evidence/extensions-2022-instruction.pdf#page=15" target="_blank" rel="noopener">Instruction 11/2023 · individual requests ↗</a>
    </div>
   </details>
   <div class="inline-actions"><a href="${REPRESENTATIVE_EXTENSIONS_2025.notice}" target="_blank" rel="noopener">Original April schedule</a><a href="${REPRESENTATIVE_EXTENSIONS_2025.augustUpdate}" target="_blank" rel="noopener">August update · copy of Tax Authority notice</a><a href="${REPRESENTATIVE_EXTENSIONS_2025.septemberUpdate}" target="_blank" rel="noopener">September company update · copy of Tax Authority notice</a><a href="${REPRESENTATIVE_EXTENSIONS_2025.procedure}" target="_blank" rel="noopener">Read the extension procedure</a></div>
  </details>
  <div class="inline-actions"><a id="annualReturnDeadlineSource" target="_blank" rel="noopener">Read the published general dates ↗</a><a id="annualReturnDeadlineInterpretation" href="${SPECIAL_PERIOD_DEADLINE_SOURCES[0]}" target="_blank" rel="noopener" hidden>Read the rule for counting months ↗</a><a href="#ordinance/סעיף_132">Read §132 →</a><a href="#ordinance/סעיף_133">Read §133 →</a><a href="#year-end/procedure/refund">Check the ordinary refund window →</a><a href="#year-end/procedure/family-return">Filing after a change in marital status →</a></div>
 </section>`;
}
function readAnnualReturnDeadline() {
 return annualReturnDeadline({
  year:Number($('annualReturnDeadlineYear').value),category:$('annualReturnDeadlineCategory').value,
  periodEnd:$('annualReturnDeadlinePeriodEnd').value,periodConfirmed:$('annualReturnDeadlinePeriodConfirmed').checked,
  extensionDate:$('annualReturnDeadlineExtension').value,extensionConfirmed:$('annualReturnDeadlineConfirmed').checked,
  filingDate:$('annualReturnDeadlineFiling').value,
  individualExtension:$('annualReturnDeadlineIndividualExtension').checked,
  estimateFiling:$('annualReturnDeadlineEstimateFiling').value,
  estimateTaxDue:$('annualReturnDeadlineEstimateTaxDue').value,
  estimatePayment:$('annualReturnDeadlineEstimatePayment').value,
  estimateDate:$('annualReturnDeadlineEstimateDate').value,
  estimateDateConfirmed:$('annualReturnDeadlineEstimateDateConfirmed').checked,
  estimateDueAmount:$('annualReturnDeadlineEstimateDueAmount').value,
  estimateCreditedAmount:$('annualReturnDeadlineEstimateCreditedAmount').value,
  estimateAmountsConfirmed:$('annualReturnDeadlineEstimateAmountsConfirmed').checked,
 });
}
function refreshRepresentativeQuota(){
 const output=$('annualReturnDeadlineQuotaOutput');
 const portfolio=$('annualReturnDeadlineQuotaPortfolio').value;
 const individual=portfolio==='individual';
 $('annualReturnDeadlineQuotaStageField').hidden=individual;
 $('annualReturnDeadlineQuotaDateField').hidden=!individual;
 $('annualReturnDeadlineQuotaShareField').hidden=!individual;
 const date=$('annualReturnDeadlineQuotaDate').value;
 const share=$('annualReturnDeadlineQuotaShare').value;
 if(individual&&(date===''||share==='')){
  output.textContent='Enter the confirmed individual checkpoint date and percentage.';
  return;
 }
 const total=$('annualReturnDeadlineQuotaTotal').value;
 const submitted=$('annualReturnDeadlineQuotaSubmitted').value;
 if(total===''||submitted===''){
  output.textContent='Enter both measured counts to compare with the published percentage.';
  return;
 }
 try{
  const counts={total:Number(total),submitted:Number(submitted)};
  const quota=individual ? representativeQuotaAtCheckpoint({...counts,date,share:Number(share)})
   : representativeQuota2025({...counts,portfolio,stage:Number($('annualReturnDeadlineQuotaStage').value)});
  const count=value=>value.toLocaleString('en');
  output.textContent=`${quota.date} · ${quota.share}% target · ${count(quota.minimum)} filings to reach that share. ${count(quota.additional)} more needed from the entered counts.`;
 }catch(error){output.textContent=error.message;}
}
function refreshPortfolioExtensionFile(){
 const fields=$('annualPortfolioExtensionFile').querySelectorAll('[data-portfolio-extension-file]');
 const records=Object.fromEntries(Array.from(fields,field=>[field.dataset.portfolioExtensionFile,field.value]));
 const result=portfolioExtensionFileReview(records);
 const output=$('annualPortfolioExtensionFileOutput');
 if(result.status==='blocked-at-measurement'){
  output.innerHTML=`<p>These conditions block the portfolio extension for this file even if the representative met the quota.</p>
   <ul>${result.blockers.map(label=>`<li>${label}</li>`).join('')}</ul>
   <p>Clearing a condition later does not restore the portfolio extension for that measurement. Request an individual extension from the assessing office in writing with supporting records before the applicable filing date. If the date has passed, the instruction says to file promptly and then seek penalty or sanction relief where applicable.</p>`;
 }else{
  output.textContent=result.status==='verify-measurement-record'
   ?'Check all four items against the file at the relevant measurement.'
   :'None of these four blockers is recorded in the entered facts. Confirm the extension and filing date on the client’s record.';
 }
}
function refreshLinkedCompanyExtension(result,year,category){
 const panel=$('annualReturnDeadlineLinked');
 panel.hidden=year!=='2025'||category!=='controlling-shareholder';
 if(panel.hidden)return;
 const fileType=$('annualReturnDeadlineLinkedType').value;
 $('annualReturnDeadlineLinkedCompanyField').hidden=fileType!=='30';
 const link=linkedCompanyExtension({fileType,companyDate:$('annualReturnDeadlineLinkedCompany').value,
  shareholderDate:result?.extensionStatus==='confirmed'?result.referenceDate:''});
 const messages={
  'verify-file':'Check the individual’s file type and the company link in the Tax Authority’s records.',
  'contact-office':'Ask the assessing office to check the file classification or company link and confirm the individual’s date.',
  'company-date-needed':'Enter the latest confirmed company extension date. Use the companies linked to the individual’s file.',
  'personal-date-needed':`Latest company date: ${link.companyDate}. Confirm the extension recorded on the individual’s file in the date field above.`
 };
 const comparison=link.comparison==='on'
  ?'The dates match.'
  :`The individual date is ${link.comparison==='before'?'earlier':'later'}. Check with the assessing office which deadline applies.`;
 $('annualReturnDeadlineLinkedOutput').textContent=link.status==='compared'
  ?`Company: ${link.companyDate}. Individual: ${link.shareholderDate}. ${comparison}`
  : messages[link.status];
}
function refreshAnnualReturnDeadline() {
 refreshRepresentativeQuota();
 refreshPortfolioExtensionFile();
 const result=readAnnualReturnDeadline();
 const year=$('annualReturnDeadlineYear').value;
 const category=$('annualReturnDeadlineCategory').value;
 refreshLinkedCompanyExtension(result,year,category);
 const special=category==='special';
 const companyDates=category==='company-online'||category==='controlling-shareholder';
 $('annualReturnDeadlineYearFields').hidden=special;
 $('annualReturnDeadlineSpecial').hidden=!special;
 $('annualReturnDeadlineInterpretation').hidden=!special;
 $('annualReturnDeadlineRepresentative').hidden=special || year!=='2025';
 const source=$('annualReturnDeadlineSource');
 source.href=special ? SPECIAL_PERIOD_DEADLINE_SOURCES[1]
  : companyDates && (year!=='2020'||category==='company-online') ? COMPANY_RETURN_DEADLINES[year].source : RETURN_DEADLINE_PUBLICATIONS[year];
 source.textContent=special ? 'Read the Tax Authority’s special-period instructions ↗'
  : year==='2020' ? `Open the 2020 Form ${category==='company-online'?'1214':'1301'} service ↗` : 'Read the published general dates ↗';
 const output=$('annualReturnDeadlineOutput');
 $('annualReturnDeadlineEstimateCheck').hidden=result?.extensionStatus!=='confirmed';
 $('annualReturnDeadlineEstimateFields').hidden=!result?.estimate;
 $('annualReturnDeadlineEstimatePaymentField').hidden=result?.estimate?.taxDue!=='yes';
 if(!result){
  output.textContent=special
   ? 'Enter and confirm the approved end date to calculate the five-month reference.'
   : 'Select the verified filing category to compare the dates.';
  return;
 }
 const {statutoryDate,generalDate,earlierPublicDate,referenceDate,extensionStatus,comparison,estimate}=result;
 const extension={
  none:'',confirmed:`<p>Confirmed extension date used · <time>${referenceDate}</time></p>`,
  'review-date':'<p>Check the entered extension date against the dates shown above.</p>',
  unverified:'<p>Confirm the extension and its conditions to use the entered date.</p>'
 };
 const dates = special
  ? `<li><strong>Approved period ends</strong> · <time>${result.periodEnd}</time></li><li><strong>Five-month calendar reference</strong> · <time>${statutoryDate}</time></li>`
  : `<li><strong>Statutory starting date</strong> · <time>${statutoryDate}</time></li><li><strong>Published general date</strong> · ${generalDate?`<time>${generalDate}</time>`:'Still to verify'}</li>`;
 const estimateLabel=estimate?.dateStatus==='confirmed'?'confirmed estimate date':'statutory starting date';
 const estimateDateNote=estimate?.dateStatus==='unverified'?'Confirm the separate date to use it for the comparison.':estimate?.dateStatus==='review'?'Check that the estimate date falls after the period ended and on or before the confirmed final deadline.':'';
 output.innerHTML=`<ul>${dates}</ul>
  ${special?'<p>Check whether a statutory rest day or another adjustment changes the last day. Use a confirmed extension if one applies.</p>'
   : !generalDate?'<p>Check the applicable extensions for 2020. The statutory date alone cannot establish whether your return was late.</p>':''}
  ${earlierPublicDate?'<p>The published non-online date is earlier than the statutory starting date for full double-entry accounts. Confirm the date that applies to this return.</p>':''}
  ${extension[extensionStatus]}${comparison?`<p>The entered filing date falls <strong>${comparison}</strong> ${referenceDate}, the date used for this comparison.</p>`:''}
  ${estimate?`<h6>Estimated return and payment under §133</h6><p>The ${estimateLabel} is <time>${estimate.referenceDate}</time>. ${estimateDateNote}</p>
   <ul><li><strong>Estimated return</strong> · ${estimate.filingComparison ? estimate.filingComparison+' the '+estimateLabel : 'Filing date needed'}</li>
   <li><strong>Tax due on the estimate</strong> · ${estimate.taxDue==='no'?'No tax due as entered':estimate.paymentComparison?estimate.paymentComparison+' the '+estimateLabel:'Check tax due and the payment date'}</li></ul>
   ${estimate.balance?`<div class="dp-facts">
    <article><span>Tax due on the estimate</span><b>${capitalCostMoney.format(estimate.balance.due)}</b></article>
    <article><span>Credited by ${estimate.referenceDate}</span><b>${capitalCostMoney.format(estimate.balance.credited)}</b></article>
    <article><span>Estimate balance at that date</span><b>${capitalCostMoney.format(estimate.balance.remaining)}</b></article>
   </div>`:''}
   <p>Check both conditions against the actual extension. <a href="${ESTIMATED_RETURN_GUIDE}" target="_blank" rel="noopener">Read the Tax Authority guide</a>.</p>`:''}`;
}
function renderRefundClaim() {
 const dateParts = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Jerusalem',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const parts = Object.fromEntries(dateParts.map(({type,value}) => [type,value]));
 const today = `${parts.year}-${parts.month}-${parts.day}`;
 return `<section class="procedure-timing" aria-labelledby="refundClaimTitle">
  <h5 id="refundClaimTitle">Which tax years can I claim for?</h5>
  <p>Under §160(a), you ordinarily have until the end of the sixth year after the year you overpaid. For example, the Tax Authority gives 31 December 2026 as the last day for a 2020 claim.</p>
  <label for="refundClaimDate">Actual or planned filing date</label>
  <input type="date" id="refundClaimDate" min="1906-01-01" max="9994-12-31" value="${today}">
  <label for="refundClaimYear">Tax year to check · optional</label>
  <input type="number" id="refundClaimYear" min="1900" max="9993" step="1" inputmode="numeric" placeholder="${Number(parts.year)-6}">
  <p id="refundClaimStatus" role="status"></p>
  <ul id="refundClaimYears" aria-label="Completed tax years within the ordinary filing window"></ul>
  <p class="field-help">Use Form 135 if you qualify for the shortened return. An annual filing obligation, an already-filed return, amendments or special rules such as a suspension during a disability determination can require a different process. Timing alone does not establish a refund.</p>
  <div class="inline-actions"><a href="${REFUND_FORM_SERVICE}" target="_blank" rel="noopener">Open the official application and year-specific forms ↗</a><a href="#ordinance/סעיף_160">Read §160 →</a><a href="#year-end/procedure/prepare">Check mandatory return dates →</a><a href="#year-end/procedure/family-return">Filing after a change in marital status →</a></div>
  ${renderDisabilityRefundWindow()}
  ${renderSalaryFilingReview()}
  ${renderRefundFormChoice()}
 </section>`;
}
function renderDisabilityRefundWindow() {
 return `<details class="annual-trace">
  <summary>Check the disability-related refund window</summary>
  <p>Tax Authority Circular 7/2010 can preserve earlier years when a medical committee determines that you qualify for the §9(5) exemption retroactively. This worksheet uses the refund filing date above.</p>
  <label for="disabilityRefundApplication">Date your committee application and required payment were both complete</label>
  <input type="date" id="disabilityRefundApplication">
  <label for="disabilityRefundDecision">Decision date that controls the circular’s calculation</label>
  <input type="date" id="disabilityRefundDecision">
  <label class="check"><input type="checkbox" id="disabilityRefundVerified"><span>I verified the tax-purpose referral, the completed application and payment, and the retroactive qualifying decision. The same decision date applies to the filing cutoff and the end of the suspended years.</span></label>
  <p class="field-help">If an appeal is pending or different decision dates apply, verify the dates and how to count them with the assessing office. An already-filed return may need a correction or reopening.</p>
  <div id="disabilityRefundOutput" role="status"></div>
  <div class="inline-actions"><a href="${DISABILITY_REFUND_CIRCULAR}#page=3" target="_blank" rel="noopener">Read Circular 7/2010 and its examples ↗</a><a href="${DISABILITY_REFUND_GUIDE}" target="_blank" rel="noopener">Read the Tax Authority’s disability guide ↗</a><a href="#year-end/disability">Check an approved exemption period →</a><a href="#year-end/procedure/reopening">Review an assessment already made →</a></div>
 </details>`;
}
function refreshDisabilityRefundWindow() {
 const result=disabilityRefundWindow({
  applicationDate:$('disabilityRefundApplication').value,decisionDate:$('disabilityRefundDecision').value,
  filingDate:$('refundClaimDate').value,scopeConfirmed:$('disabilityRefundVerified').checked
 });
 const output=$('disabilityRefundOutput');
 const pending={
  'verify-scope':'Confirm the conditions above when you have the relevant decision and records.',
  'dates-needed':'Enter the application, decision and refund filing dates.',
  'review-chronology':'Check the dates. A completed application must come before or on the decision date, and the refund filing must follow or occur on the decision date.'
 };
 if(Object.hasOwn(pending,result.status)){
  output.textContent=pending[result.status];
  return;
 }
 const range=(first,last)=>first===last?String(first):`${first}–${last}`;
 const method=result.status==='application-basis'
  ?'The filing date is within the circular’s cutoff for using the completed application date.'
  :'The filing date is after the cutoff. Count back from the refund filing year and skip the suspended years when they fall within that count.';
 const claimYear=$('refundClaimYear').valueAsNumber;
 const selectedYear=Number.isInteger(claimYear)&&claimYear>=1900&&claimYear<=result.lastCompletedYear
  ? `<p>The selected year, <strong>${claimYear}</strong>, is ${claimYear>=result.oldestYear?'within':'before'} this timing window.</p>` : '';
 output.innerHTML=`<p>${method}</p><ul>
  <li><strong>Cutoff for using application date</strong> · <time>${result.applicationBasisThrough}</time></li>
  <li><strong>Completed years to review</strong> · ${range(result.oldestYear,result.lastCompletedYear)}</li>
  ${result.frozenYears?`<li><strong>Suspended years within that range</strong> · ${range(...result.frozenYears)}</li>`:''}
 </ul>${selectedYear}<p>Check which of these years the approved exemption covers and what tax was paid. The filing year itself needs a separate current-year review.</p>`;
}
const otherIncomePrefix='salaryFilingOther';
const otherFilingCategories=[
 ['rent','Domestic residential rent · Schedule B',[
  ['section122-paid','Qualifying §122 rent with tax paid'],
  ['zero-tax','§122 calculation resulted in zero tax'],
 ]],
 ['additional','Additional income · Schedule B',[
  ['maximum-withholding','Full tax withheld at the applicable maximum rate'],
  ['approved-withholding','Full tax withheld at the assessing officer’s approved rate'],
  ['eligible-exempt','Qualifying exempt income under the regulation'],
  ['verified-mix','Multiple qualifying amounts already verified and combined'],
 ]],
 ['foreign','Foreign income · Schedule D',[
  ['advance-paid','Qualifying foreign-income advance paid and report filed'],
  ['other-foreign-exempt','Qualifying exempt foreign income outside the named securities sales'],
  ['withholding-only','Known foreign income with full withholding only'],
  ['security-exempt','Named foreign or overseas-listed securities sale with exemption only'],
 ]],
 ['pension','Foreign pension · Schedule D',[
  ['no-additional-israeli-tax','Qualifying §9ג pension with no additional Israeli tax due'],
 ]],
];
function renderOtherIncomeFiling(){
 return `<details id="${otherIncomePrefix}Panel" class="annual-trace" hidden>
  <summary>Check rent, additional income and foreign income</summary>
  <p>Each category has its own conditions. Enter verified annual amounts in shekels and count each income amount once.</p>
  ${otherFilingCategories.map(([key,title,options])=>`<fieldset>
   <legend>${title}</legend>
   <label for="${otherIncomePrefix}${key}Route">Verified treatment</label>
   <select id="${otherIncomePrefix}${key}Route">
    <option value="">Skip this category</option><option value="unknown">I have income to classify</option>
    ${options.map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}
    <option value="outside">Income is outside this category</option>
   </select>
   <div id="${otherIncomePrefix}${key}Amounts" hidden>
    <label for="${otherIncomePrefix}${key}Amount">Verified amount under the regulation · ₪</label>
    <input type="number" id="${otherIncomePrefix}${key}Amount" min="0" max="1000000000" step="0.01" inputmode="decimal">
    ${key==='additional'?`<div id="${otherIncomePrefix}ApprovedRow" hidden>
     <label for="${otherIncomePrefix}ApprovedRate">Assessing officer’s approved withholding rate (%)</label>
     <input type="number" id="${otherIncomePrefix}ApprovedRate" min="0" max="100" step="0.01" inputmode="decimal">
    </div>`:''}
   </div>
   ${key==='rent'?'<p class="field-help">Confirm the applicable rent amount and payment. A domestic rental tax estimate alone does not establish the filing exemption.</p><a href="#investments/rent/domestic">Check the §122 calculation →</a>':''}
   ${key==='additional'?'<p class="field-help">Check the regulation’s exclusions. The exempt branch excludes business or employment income under §2(1) or (2) and exemption under §14. Rent, salary, foreign income, foreign pensions, interest and securities have their own defined categories.</p>':''}
   ${key==='foreign'?'<p class="field-help">The qualifying advance is the special foreign-income advance with its required report. Check residency exceptions and the separate Form 135 restrictions even if the filing exemption may apply.</p>':''}
   ${key==='pension'?'<p class="field-help">Confirm that the pension falls under §9ג and that no further tax is payable in Israel under §9ג or the applicable double-tax relief rules.</p>':''}
  </fieldset>`).join('')}
  <div id="${otherIncomePrefix}Result" role="status"></div>
  <div class="inline-actions">
   <a href="legal/evidence/followup-foreign-income-advance-regulations.pdf#page=1" target="_blank" rel="noopener">Foreign-income advance regulations ↗</a>
   <a href="#year-end/small-business/report-timing">Check the small-business reporting route →</a>
  </div>
 </details>`;
}
function readOtherIncomeFiling(){
 const facts=Object.fromEntries(otherFilingCategories.map(([key])=>{
  const route=$(otherIncomePrefix+key+'Route').value;
  const amount=['','unknown','outside'].includes(route)?NaN:$(otherIncomePrefix+key+'Amount').valueAsNumber;
  return [key,{route,amount,approvedRate:$(otherIncomePrefix+'ApprovedRate').valueAsNumber}];
 }));
 return otherIncomeFilingReview({year:Number($('refundClaimYear').value),...facts});
}
function refreshOtherIncomeFiling(){
 const result=readOtherIncomeFiling(), panel=$(otherIncomePrefix+'Panel'), output=$(otherIncomePrefix+'Result');
 panel.hidden=!result;
 if(!result){output.textContent='';return;}
 $(otherIncomePrefix+'ApprovedRow').hidden=$(otherIncomePrefix+'additionalRoute').value!=='approved-withholding';
 const notes={
  unselected:'Choose a treatment to check this category.',
  within:'The entered amount and treatment meet the category’s checked conditions.',
  outside:{ceiling:'The entered amount exceeds the ceiling.',route:'Check the applicable filing requirements for this income.', 'approved-rate':'The approved rate is below the 30% minimum.'},
  open:{amount:'Enter the verified annual amount.',route:'Confirm the legal treatment.', 'approved-rate':'Enter the verified approved rate.',
   'zero-tax':'Confirm how the paid-tax condition applies when the §122 calculation is zero.',
   'withholding-only':'The annual guide mentions full withholding. The regulation names a qualifying advance or exemption. Verify the applicable route.',
   'security-exempt':'Check the separate listed-securities route. The regulation’s foreign-income branch names an advance for these sales.'},
 };
 output.innerHTML=`<p>Each of these category checks uses a ceiling of ₪${result.ceiling.toLocaleString('en-IL')}.</p><ul>${otherFilingCategories.map(([key,title])=>{
  const route=$(otherIncomePrefix+key+'Route').value;
  $(otherIncomePrefix+key+'Amounts').hidden=['','unknown','outside'].includes(route);
  const row=result.categories[key], message=notes[row.status];
  return `<li><strong>${title}</strong> · ${typeof message==='string'?message:message[row.basis]}</li>`;
 }).join('')}</ul>${result.shortFormExcluded?'<p>The checked foreign income requires review of the full form if you file a return, even where an ordinary filing exemption applies.</p>':''}<p><a href="${result.source}" target="_blank" rel="noopener">Tax Authority figures for ${result.year} ↗</a></p>`;
}
const renewablePrefix='salaryFilingRenewable';
const renewableCategories=[
 ['sales','Selling electricity from home solar panels or a wind turbine','Tax exemption','Confirm the household tariff, licensed buyer, and legal grid connection at a home used only for living. Check any depreciation claimed and use income accrued during the year.'],
 ['lease','Leasing land or a roof for a household installation','Exemption that shrinks above the annual limit','Confirm that the tenant signed a statement that the household installation uses the property to generate renewable electricity.'],
];
function renderRenewableRecordkeeping(){
 const id=renewablePrefix;
 return `<details id="${id}Records" class="annual-trace">
  <summary>Check accounting books and VAT</summary>
  <p>The law has different tests for income-tax books and VAT. First check the income-tax routes above. Use your withholding records and VAT turnover for the same year.</p>
  ${renewableCategories.map(([key])=>`<div id="${id}${key}WithholdingRow" hidden>
   <label for="${id}${key}Withholding">${key==='sales'?'Electricity sales':'Property lease'} · what do the tax records show?</label>
   <select id="${id}${key}Withholding">
    <option value="">Choose the verified treatment</option>
    <option value="full">All tax due was lawfully withheld</option>
    <option value="incomplete">Tax was due and withholding was missing or incomplete</option>
    <option value="paid-directly">I paid the tax directly</option>
    <option value="none-due">No tax was due</option>
   </select>
  </div>`).join('')}
  <fieldset>
   <legend>VAT relief under §7 of the Renewable Energy Act</legend>
   <label for="${id}VatTransactions">Were all your VAT transactions qualifying sales of electricity or qualifying property leases?</label>
   <select id="${id}VatTransactions">
    <option value="">Choose an answer</option><option value="qualifying-only">Yes, all transactions qualify</option>
    <option value="mixed">No, I also had other transactions</option><option value="unknown">I need to check</option>
   </select>
   <div id="${id}VatDetails" hidden>
    <label for="${id}VatTurnover">Total verified qualifying VAT turnover · ₪</label>
    <input type="number" id="${id}VatTurnover" min="0.01" max="1000000000" step="0.01" inputmode="decimal">
    <label for="${id}VatDuty">Would you have had to file periodic VAT returns without these transactions?</label>
    <select id="${id}VatDuty"><option value="">Choose an answer</option><option value="no">No</option><option value="yes">Yes</option></select>
    <p class="field-help">Use the verified VAT turnover for these transactions. The income-tax amounts above can follow different rules.</p>
   </div>
  </fieldset>
  <div id="${id}RecordsResult" role="status"></div>
  <div class="inline-actions">
   <a href="legal/evidence/followup-renewable-act.pdf#page=5" target="_blank" rel="noopener">Bookkeeping and VAT rules ↗</a>
   <a href="legal/evidence/followup-renewable-instruction-7-2019.pdf#page=10" target="_blank" rel="noopener">Tax Authority VAT guidance ↗</a>
  </div>
 </details>`;
}
function renderRenewableIncomeFiling(){
 return `<details id="${renewablePrefix}Panel" class="annual-trace" hidden>
  <summary>Check income from solar panels or other household renewable energy</summary>
  <p>Use the annual amounts before VAT and expenses. Include all relevant installations and any relatives’ income the law requires you to count. For each income type, confirm that it is outside a business or profession, that the Form 1400 election applies this year, and that you are within the 25-year benefit period.</p>
  ${renewableCategories.map(([key,title,exempt,help])=>{
   const id=renewablePrefix+key;
   return `<fieldset><legend>${title}</legend>
    <p class="field-help">${help}</p>
    <label for="${id}Route">Verified tax route</label>
    <select id="${id}Route">
     <option value="">Skip this category</option><option value="unknown">I need to check my eligibility or election</option>
     <option value="exempt">${exempt}</option><option value="ten-percent">10% tax route</option>
     <option value="outside">Income is outside this category</option>
    </select>
    <div id="${id}AmountRow" hidden>
     <label for="${id}Amount">Annual income before VAT · ₪</label>
     <input type="number" id="${id}Amount" min="0.01" max="1000000000" step="0.01" inputmode="decimal">
     <div id="${id}ExpenseRow" hidden>
      <label for="${id}Expenses">Eligible annual expenses you plan to claim · ₪</label>
      <input type="number" id="${id}Expenses" min="0" max="1000000000" step="0.01" inputmode="decimal" aria-describedby="${id}ExpenseHelp">
      <p id="${id}ExpenseHelp" class="field-help">Enter verified costs for the same income, including any allowable depreciation. Use the total before prorating. Leave blank to see the amount before expenses.</p>
     </div>
    </div></fieldset>`;
  }).join('')}
  <div id="${renewablePrefix}Result" role="status"></div>
  ${renderRenewableRecordkeeping()}
  <p class="field-help">Send Form 1400 to the licensed electricity buyer for a first electricity election. Send a land-lease election or a later election change to the assessing officer. Changes take effect the following tax year. Use Form 1401 for multiple installations. Form 1400 prints 2021 amounts, so use the figures for your selected year. Keep the annual supplier certificate and check any tax withheld separately.</p>
  <div class="inline-actions">
   <a href="legal/evidence/followup-renewable-act.pdf#page=3" target="_blank" rel="noopener">Renewable-energy tax law ↗</a>
   <a href="legal/evidence/followup-renewable-instruction-7-2019.pdf#page=4" target="_blank" rel="noopener">Tax Authority expense guidance ↗</a>
   <a href="legal/evidence/followup-renewable-form.pdf#page=2" target="_blank" rel="noopener">Form 1400 and notice instructions ↗</a>
   <a href="https://www.gov.il/he/service/itc1401" target="_blank" rel="noopener">Form 1401 for multiple installations ↗</a>
  </div>
 </details>`;
}
function readRenewableIncomeFiling(){
 const profiles=Object.fromEntries(renewableCategories.map(([key])=>{
  const id=renewablePrefix+key;
  const field=$(id+'Expenses');
  const expenses=field.value||field.validity?.badInput?field.valueAsNumber:undefined;
  return [key,{route:$(id+'Route').value,amount:$(id+'Amount').valueAsNumber,expenses,withholding:$(id+'Withholding').value}];
 }));
 const vat={transactions:$(renewablePrefix+'VatTransactions').value,
  periodicDuty:$(renewablePrefix+'VatDuty').value,turnover:$(renewablePrefix+'VatTurnover').valueAsNumber};
 return renewableIncomeFilingReview({year:Number($('refundClaimYear').value),...profiles,vat});
}
function refreshRenewableRecordkeeping({recordkeeping,electricity,land,limits}){
 const id=renewablePrefix;
 $(id+'salesWithholdingRow').hidden=electricity.status!=='within'||recordkeeping.electricity==='over-limit';
 $(id+'leaseWithholdingRow').hidden=land.status!=='within';
 $(id+'VatDetails').hidden=$(id+'VatTransactions').value!=='qualifying-only';
 const maximum=`₪${limits.maximum.toLocaleString('en-IL')}`;
 const bookMessage={
  eligible:'The checked conditions for relief from keeping income-tax books are met for this income.',
  'over-limit':`Electricity sales above ${maximum} fall outside this bookkeeping relief.`,
  'withholding-incomplete':'This relief requires full lawful withholding.',
  'payment-review':'Confirm how §6 applies to your direct payment. The law refers to withholding.',
  'zero-review':'Confirm how §6 applies where no tax is due.',
  outside:'Check the record-keeping rules for this income.',
  open:'Verify the income route and withholding records.',
 };
 const vatMessage={
  eligible:'The checked §7 conditions are met for VAT registration, books and periodic-return relief on these transactions.',
  mixed:'Other transactions put you outside this relief. Check the ordinary VAT rules for your activities.',
  'existing-duty':'An independent periodic VAT filing duty puts you outside this relief.',
  'over-limit':`The verified VAT turnover exceeds ${maximum} and falls outside this relief.`,
  'turnover-needed':'Enter the verified VAT turnover for the year.',
  open:'Confirm the qualifying transactions and any independent VAT filing duty.',
  unselected:'Choose whether all your transactions qualify.',
 };
 const rows=[['Income-tax books on electricity sales',recordkeeping.electricity],['Income-tax books on property leases',recordkeeping.lease]]
  .filter(([,status])=>status!=='unselected')
  .map(([label,status])=>`<li><strong>${label}</strong> · ${bookMessage[status]}</li>`);
 $(id+'RecordsResult').innerHTML=`<ul>${rows.join('')}<li><strong>VAT</strong> · ${vatMessage[recordkeeping.vat]}</li></ul>`;
}
function refreshRenewableIncomeFiling(){
 const result=readRenewableIncomeFiling(), output=$(renewablePrefix+'Result');
 $(renewablePrefix+'Panel').hidden=!result;
 if(!result){output.textContent='';return;}
 refreshRenewableRecordkeeping(result);
 const {limits,electricity,land,status,total,aboveMaximum,expenseReview}=result;
 const money=value=>`₪${value.toLocaleString('en-IL',{maximumFractionDigits:2})}`;
 const percent=new Intl.NumberFormat('en-IL',{style:'percent',maximumFractionDigits:4});
 const incomeNote={
  unselected:'Choose a category to check its tax and filing treatment.',
  within:'This total meets the checked renewable-energy filing condition. Check all other filing requirements too.',
  outside:aboveMaximum?'The entered total exceeds the annual filing ceiling. Review your full-return obligations.':'Review your filing obligations for income outside this category.',
  open:'Resolve the remaining income or election details to finish this part of the filing check.',
 };
 function showRow(row,title){
  if(row.status==='unselected')return '';
  let message='Verify eligibility and the election for this year.';
  if(row.basis==='amount')message='Enter the verified annual income.';
  if(row.basis==='sales-election')message='The amount exceeds the full electricity tax-exemption limit. Verify which election applies this year. A change generally takes effect next year.';
  if(row.status==='outside')message='Review the tax treatment for income outside this category.';
  if(row.status==='within'){
   const parts=[];
   if(row.exempt)parts.push(`${money(row.exempt)} exempt`);
   if(row.taxable)parts.push(`${money(row.taxable)} at ${row.rate}% · ${money(row.tax)} before applicable adjustments`);
   if(row.ordinary)parts.push(`${money(row.ordinary)} for the ordinary income-tax calculation`);
   if(row.expense?.status==='invalid')parts.push('Enter a valid nonnegative amount for eligible expenses');
   if(row.expense?.status==='claimed'){
    const {share,allocated,balance}=row.expense;
    parts.push(`The taxable share is ${percent.format(share)}, so it receives ${money(allocated)} of the entered expenses`);
    if(balance<0)parts.push(`Expenses exceed this taxable amount by ${money(-balance)}. Check how this balance can be treated`);
    else if(row.ordinary)parts.push(`${money(balance)} remains for the ordinary income-tax calculation before other adjustments`);
    else parts.push(`${money(balance)} at 31% after expenses · ${money(row.leaseTaxAfterExpenses)} before any applicable credits`);
   }
   message=parts.join('. ')+'.';
  }
  return `<li><strong>${title}</strong> · ${message}</li>`;
 }
 for(const [key] of renewableCategories){
  const id=renewablePrefix+key;
  $(id+'AmountRow').hidden=!['exempt','ten-percent'].includes($(id+'Route').value);
  $(id+'ExpenseRow').hidden=!(key==='sales'?electricity:land).expenseEligible;
 }
 const rows=showRow(electricity,'Electricity sales')+showRow(land,'Land or roof lease');
 output.innerHTML=`<p>${result.year} income-tax exemption limits are <strong>${money(limits.electricity)}</strong> for electricity sales and <strong>${money(limits.lease)}</strong> before the lease exemption shrinks. The separate annual filing ceiling for renewable income is <strong>${money(limits.maximum)}</strong>.</p>
  ${rows?`<ul>${rows}</ul>`:''}
  <p>${total?`Entered total ${money(total)}. `:''}${incomeNote[status]}</p>
  ${expenseReview==='claimed'?'<p>Expense deductions affect the tax calculation. The annual filing check still uses gross income. If you file a return to claim these expenses, review Form 1301.</p>':''}
  ${land.status==='within'&&land.tax>0?'<p><a href="https://www.gov.il/he/service/income-tax-payment" target="_blank" rel="noopener">Open the Tax Authority’s renewable-energy land-lease payment service ↗</a></p>':''}
  ${result.year<=2025&&status==='within'&&!expenseReview?'<p>If Form 135 fits your situation, use field 222 for income taxed at 10% and field 335 for the taxable part of a lease under the shrinking exemption. Check the full-return instructions if you claim expenses or must keep accounting books.</p>':''}
  <p><a href="${limits.source}" target="_blank" rel="noopener">Tax-year figures ↗</a>${result.year===2026?' · <a href="legal/evidence/deposit-payroll2026.pdf#page=15" target="_blank" rel="noopener">Tax Authority announcement of the 2026 maximum ↗</a>':''}</p>`;
}
const overridePrefix='salaryFilingOverride';
function renderFilingOverrides(answers){
 const question=(key,label,options=answers)=>`<label for="${overridePrefix}${key}">${label}</label><select id="${overridePrefix}${key}">${options}</select>`;
 const amount=(key,label)=>`<label for="${overridePrefix}${key}">${label}</label><input id="${overridePrefix}${key}" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal">`;
 const ordinary=FILING_OVERRIDE_QUESTIONS.slice(0,5);
 const official=FILING_OVERRIDE_QUESTIONS.slice(5);
 return `<details id="${overridePrefix}Panel" class="annual-trace" hidden>
  <summary>Check what can override the filing exemption</summary>
  <p>Use 2024–2026 records. Include both spouses when checking controlling ownership, forward spreading, authors’ fees and additional tax. Use “Unsure” if a special rule may apply.</p>
  <fieldset><legend>Income and last year’s filing duty</legend>
   ${ordinary.map(([key,label])=>question(key,label)).join('')}
   ${question('prior','Were you required to file last year for an independent reason?',`${answers}<option value="rent-only">Only because residential rent was outside the §122 payment route</option>`)}
   <div id="${overridePrefix}CurrentRentRow" hidden>${question('currentRent','Does this year’s rent meet the regulations’ §122 rent category?')}</div>
   <p class="field-help">The limited rent exception applies if last year’s sole filing reason was residential rent without §122 tax payment and this year you have rent that meets the defined §122 category.</p>
  </fieldset>
  <fieldset><legend>Foreign interests, property and accounts</legend>
   <p>Consider the taxpayer, spouse and children under 18. Use verified shekel values for the applicable scope on the same day. For bank balances, combine balances on a single day across covered accounts, then use the highest such total during the year.</p>
   ${question('foreignTreatment','Does an immigration or returnee exception need review?', '<option value="">Unsure</option><option value="ordinary">No, ordinary rules apply</option><option value="special">Yes or possibly</option>')}
   ${question('foreignRights','Interest in a foreign-resident entity, excluding an entity with exchange-listed securities')}
   ${amount('foreignAssets','Highest verified value of other foreign assets during the year · ₪')}
   ${amount('foreignBanks','Highest combined foreign bank balance on one day · ₪')}
   <p class="field-help">Enter 0 after confirming there are no assets or balances in a category. For first-time or returning residents, review the separate reporting rules and the treatment of the family.</p>
   <a href="#year-end/newcomer-reporting/cohort">Review newcomer and returnee reporting →</a>
  </fieldset>
  <fieldset><legend>Trusts and other filing requirements</legend>
   ${official.map(([key,label])=>question(key,label)).join('')}
   ${amount('trustReceived','Money or value received directly or indirectly from a trust · ₪')}
   <p class="field-help">Use 0 if you confirmed you received nothing. Creation of a trust has its own check even without a distribution. Other trust reporting duties may apply.</p>
  </fieldset>
  <div id="${overridePrefix}Result" role="status"></div>
  <a href="legal/evidence/followup-procedure-forward-spread-filing-regulations.pdf#page=2" target="_blank" rel="noopener">Read regulations 3, 5א, 5ב and 6 ↗</a>
 </details>`;
}
function readFilingOverrides(){
 const value=key=>$(overridePrefix+key).value;
 const money=key=>$(overridePrefix+key).valueAsNumber;
 const facts=Object.fromEntries(FILING_OVERRIDE_QUESTIONS.map(([key])=>[key,value(key)]));
 return filingOverrideReview({year:Number($('refundClaimYear').value),facts:{
  ...facts,prior:value('prior'),currentRent:value('prior')==='rent-only'?value('currentRent'):'',
  foreignTreatment:value('foreignTreatment'),foreignRights:value('foreignRights'),
  foreignAssets:money('foreignAssets'),foreignBanks:money('foreignBanks'),trustReceived:money('trustReceived'),
 }});
}
function refreshFilingOverrides(){
 const result=readFilingOverrides(), panel=$(overridePrefix+'Panel'), output=$(overridePrefix+'Result');
 panel.hidden=!result;
 if(!result){output.textContent='';return;}
 $(overridePrefix+'CurrentRentRow').hidden=$(overridePrefix+'prior').value!=='rent-only';
 const messages={triggered:'Filing trigger found',open:'Still to verify',clear:'No trigger shown on the entered facts'};
 const notice={
  'not-started':'Enter facts to check individual filing triggers.',
  triggered:'At least one checked condition overrides the ordinary filing exemption.',
  open:'Complete the open checks before relying on the ordinary filing exemption.',
  clear:'The entered facts show no override among these checks. Confirm the income categories and any other filing duties.',
 };
 const money=value=>`₪${value.toLocaleString('en-IL')}`;
 output.innerHTML=`<p><strong>${notice[result.status]}</strong></p>
  <p>Foreign assets and accounts are tested separately at ${money(result.foreignCeiling)} or more. The trust-receipt trigger is strictly above ${money(result.trustCeiling)}.</p>
  ${result.foreignAtBoundary?'<p>The annual guide uses “above” for foreign holdings. Regulation 3 uses “or more,” so the exact threshold is included in this check.</p>':''}
  <ul>${result.checks.map(({label,rule,status})=>`<li>${label} · regulation ${rule} · ${messages[status]}</li>`).join('')}</ul>
  <a href="${result.source}" target="_blank" rel="noopener">Tax Authority figures for ${result.year} ↗</a>`;
}
let salaryPayerSequence=0;
function salaryPayerRow(id){
 const prefix='salaryFilingPayer'+id;
 return `<fieldset data-salary-payer-row>
  <legend>Salary payment record</legend>
  <label for="${prefix}Person">Whose income is this?</label>
  <select id="${prefix}Person" data-payer-person><option value="">Choose owner</option><option value="taxpayer">Your income</option><option value="spouse">Spouse’s income</option></select>
  <label for="${prefix}Amount">Verified amount that counts as Schedule A salary · ₪</label>
  <input id="${prefix}Amount" data-payer-amount type="number" min="0.01" max="1000000000" step="0.01" inputmode="decimal">
  <label for="${prefix}Treatment">Verified withholding for this amount</label>
  <select id="${prefix}Treatment" data-payer-treatment>
   <option value="">Choose treatment</option>
   <option value="section164">Ordinary §164 withholding applied</option>
   <option value="maximum">All payments in this amount used at least the 47% maximum rate</option>
   <option value="coordination">The payer followed the assessing officer’s instructions</option>
   <option value="shortfall">Required tax was missing or underwithheld</option>
   <option value="unclear">The treatment needs review</option>
  </select>
  <button id="${prefix}Remove" type="button" class="subtle">Remove this payment record</button>
 </fieldset>`;
}
function renderSalaryPayerCheck(){
 return `<details id="salaryFilingPayers" class="annual-trace" hidden>
  <summary>Check withholding from each employer or payer</summary>
  <p>Use the Schedule A amount from each relevant income record. Start with Form 106 from each employer or pension payer, and check pay statements and tax coordination notices for the rates actually applied. Where a payer used different rules for different payments, enter the applicable amounts separately. Count each amount once.</p>
  <p class="field-help">If a person has several amounts, verify one under ordinary §164 withholding. For the others, verify withholding of at least 47% or confirm the payer followed the assessing officer’s instructions. If two employers applied ordinary withholding after a job change, check how the rule applies to those dates and records.</p>
  <div id="salaryFilingPayerRows"></div>
  <button id="salaryFilingPayerAdd" type="button" class="subtle">Add a payment record</button>
  <div id="salaryFilingPayerResult" role="status"></div>
  <div class="inline-actions">
   <a href="legal/evidence/followup-procedure-forward-spread-filing-regulations.pdf#page=2" target="_blank" rel="noopener">Salary withholding condition in the regulations ↗</a>
   <a href="https://www.gov.il/he/service/itc-106" target="_blank" rel="noopener">Form 106 and delivery deadline ↗</a>
   <a href="https://www.gov.il/he/service/tax-coordination-online" target="_blank" rel="noopener">Tax coordination and instructions ↗</a>
  </div>
 </details>`;
}
function renderSalaryFilingReview() {
 const answers='<option value="">Unsure</option><option value="yes">Yes</option><option value="no">No</option>';
 const investments=[
  ['Interest','Domestic interest · Schedule E','Total interest subject to §125ג(b) or (c) · ₪'],
  ['Securities','Listed security sales · Schedule F','Total sale proceeds for the relevant sales · ₪'],
 ];
 return `<details class="annual-trace">
  <summary>Check filing exemptions for salary and other income</summary>
  <p>Use full-year figures, or full-year projections for an unfinished year. The salary check covers 2020–2026. The additional checks cover 2024–2026.</p>
  <div id="salaryFilingInputs" hidden>
   <p class="field-help">The salary ceiling uses Schedule A salary. The additional-tax threshold uses taxable income under §121B.</p>
   <label for="salaryFilingAmount">Your annual salary under Schedule A · ₪</label>
   <input type="number" id="salaryFilingAmount" min="0" max="1000000000" step="0.01" inputmode="decimal" aria-describedby="salaryFilingBasis">
   <label for="salaryFilingSpouseAmount">Spouse’s annual salary under Schedule A · ₪</label>
   <input type="number" id="salaryFilingSpouseAmount" min="0" max="1000000000" step="0.01" inputmode="decimal" aria-describedby="salaryFilingBasis">
   <p id="salaryFilingBasis" class="field-help">Schedule A can include taxable pensions, retirement or death grants, pension lump sums and certain employee share gains. Check the definition in regulation 1. Use 0 for a spouse who had no such income or if there is no spouse. For couples, these salary comparisons assume you can request separate calculations under §66.</p>
   <label for="salaryFilingTaxable">Your verified §121B annual taxable income · ₪</label>
   <input type="number" id="salaryFilingTaxable" min="0" max="1000000000" step="0.01" inputmode="decimal">
   <label for="salaryFilingSpouse">Spouse’s verified §121B annual taxable income · ₪</label>
   <input type="number" id="salaryFilingSpouse" min="0" max="1000000000" step="0.01" inputmode="decimal" aria-describedby="salaryFilingSpouseHelp">
   <p id="salaryFilingSpouseHelp" class="field-help">Use 0 if there is no spouse to consider. Check the income attributed to each person under the applicable assessment rules.</p>
   <label for="salaryFilingWithholding">Do the records show the required withholding on the salary?</label>
   <select id="salaryFilingWithholding" aria-describedby="salaryFilingWithholdingHelp">${answers}</select>
   <p id="salaryFilingWithholdingHelp" class="field-help">Check the withholding for both spouses where applicable. For multiple payers, check ordinary §164 withholding on one amount and withholding at the applicable maximum rate or the assessor’s approved rate on the others.</p>
   ${renderSalaryPayerCheck()}
   <details id="salaryFilingInvestmentInputs" class="annual-trace" hidden>
    <summary>Check interest and listed security sales</summary>
    <p>Check combined records for the applicable return. Use the category and amount you verified under regulation 1. Schedule E covers eligible Israeli-origin interest such as bank deposits, savings plans and interest on listed bonds. For Schedule F, use total sale proceeds from the listed securities or Treasury bills in this category.</p>
    ${investments.map(([key,title,amountLabel])=>`<fieldset>
     <legend>${title}</legend>
     <label for="salaryFiling${key}Route">Verified treatment</label>
     <select id="salaryFiling${key}Route"><option value="">Skip this category</option><option value="unknown">I have income to classify</option><option value="exempt">All relevant income is exempt within the covered category</option><option value="taxable">The covered category includes taxable amounts</option><option value="outside">Income is outside the covered category</option></select>
     <div id="salaryFiling${key}Amounts" hidden>
      <label for="salaryFiling${key}Amount">${amountLabel}</label>
      <input type="number" id="salaryFiling${key}Amount" min="0" max="1000000000" step="0.01" inputmode="decimal">
      <label for="salaryFiling${key}Withholding">Was the full tax due withheld at source?</label>
      <select id="salaryFiling${key}Withholding">${answers}</select>
     </div>
    </fieldset>`).join('')}
    <p class="field-help">Check any advance-only payment or mixed classification separately. A filing exemption depends on all income and any override, including additional tax under §121ב or an assessing officer’s request.</p>
    <div id="salaryFilingInvestmentResult" role="status"></div>
   </details>
   ${renderOtherIncomeFiling()}
   ${renderRenewableIncomeFiling()}
   ${renderFilingOverrides(answers)}
   <label for="salaryFilingConditions">Have you ruled out other filing requirements?</label>
   <select id="salaryFilingConditions" aria-describedby="salaryFilingOtherHelp">${answers}</select>
   <p id="salaryFilingOtherHelp" class="field-help">Check other income, the additional tax on capital income, spouse and reporting circumstances, assets abroad, a duty in the prior year and any direct request to file. Use the official guide for the full list.</p>
  </div>
  <div id="salaryFilingResult" role="status"></div>
  <div class="inline-actions"><a href="#ordinance/סעיף_134א">Read §134א →</a><a href="${SALARY_FILING_REGULATIONS}" target="_blank" rel="noopener">Read the exemption regulations ↗</a><a href="${REFUND_FORM_GUIDE}" target="_blank" rel="noopener">Read the Tax Authority’s filing guide ↗</a></div>
 </details>`;
}
function readInvestmentFilingReview(){
 const category=key=>({route:$('salaryFiling'+key+'Route').value,amount:$('salaryFiling'+key+'Amount').valueAsNumber,
  withholding:$('salaryFiling'+key+'Withholding').value});
 return investmentFilingReview({year:Number($('refundClaimYear').value),interest:category('Interest'),securities:category('Securities')});
}
function refreshInvestmentFilingReview(){
 const result=readInvestmentFilingReview();
 $('salaryFilingInvestmentInputs').hidden=!result;
 const output=$('salaryFilingInvestmentResult');
 if(!result){output.textContent='';return;}
 const labels={interest:['Interest','Interest'],securities:['Securities','Listed security sales']};
 const notes={
  within:{exempt:'The separate tax-exempt branch applies on the facts entered.',taxable:'The entered amount is within the ceiling and full withholding is confirmed.'},
  outside:{category:'Review the applicable filing requirements for this income.',ceiling:'The entered amount exceeds the ceiling.',withholding:'The full withholding condition is unmet.'},
  open:{category:'Confirm which income category applies.',amount:'Enter the verified annual amount.',withholding:'Confirm whether the full tax due was withheld.'},
 };
 const money=value=>`₪${value.toLocaleString('en-IL')}`;
 output.innerHTML=`<ul>${Object.entries(labels).map(([key,[id,label]])=>{
  const route=$('salaryFiling'+id+'Route').value;
  $('salaryFiling'+id+'Amounts').hidden=route!=='taxable';
  const row=result[key];
  const message=row.status==='unselected'?'Choose a treatment to check this category.':notes[row.status][row.basis];
  return `<li><strong>${label}</strong> · ${message} Taxable branch ceiling ${money(row.ceiling)}.</li>`;
 }).join('')}</ul><p><a href="${result.source}" target="_blank" rel="noopener">Tax Authority figures for ${result.year} ↗</a></p>`;
}
function readSalaryFilingReview() {
 const year=Number($('refundClaimYear').value);
 const amount=id=>$(id).valueAsNumber;
 const payers=[...$('salaryFilingPayerRows').querySelectorAll('[data-salary-payer-row]')].map(row=>({
  person:row.querySelector('[data-payer-person]').value,
  amount:row.querySelector('[data-payer-amount]').valueAsNumber,
  treatment:row.querySelector('[data-payer-treatment]').value,
 }));
 return salaryFilingReview({year,salary:amount('salaryFilingAmount'),spouseSalary:amount('salaryFilingSpouseAmount'),taxable:amount('salaryFilingTaxable'),
  spouseTaxable:amount('salaryFilingSpouse'),withholding:$('salaryFilingWithholding').value,
  otherConditions:$('salaryFilingConditions').value,payers});
}
function refreshSalaryFilingReview({reset=false}={}) {
 const inputs=$('salaryFilingInputs');
 if(reset){
  $('salaryFilingPayerRows').replaceChildren();
  inputs.querySelectorAll('input,select').forEach(field=>field.value='');
 }
 refreshInvestmentFilingReview();
 refreshOtherIncomeFiling();
 refreshRenewableIncomeFiling();
 refreshFilingOverrides();
 const result=readSalaryFilingReview();
 inputs.hidden=!result;
 $('salaryFilingPayers').hidden=!result||result.year<2024;
 const output=$('salaryFilingResult');
 if(!result){
  output.textContent='Enter a tax year from 2020 through 2026 to compare the salary thresholds.';
  return;
 }
 const money=value=>`₪${value.toLocaleString('en-IL')}`;
 const threshold={open:'Amount needed',within:'At or below the limit',exceeds:'Above the limit'};
 const verification={open:'Still to verify',yes:'Confirmed from your records',no:'Further review needed'};
 const rows=[
  ['Your Schedule A salary ceiling · '+money(result.salaryCeiling),threshold[result.salaryLimit]],
  ['Spouse’s Schedule A salary ceiling · '+money(result.salaryCeiling),threshold[result.spouseSalaryLimit]],
  ['§121B general threshold for you or your spouse · '+money(result.additionalTaxThreshold),threshold[result.additionalTax]],
  ['Required salary withholding',verification[result.withholding]],
  ['Other filing requirements ruled out',verification[result.otherConditions]]
 ];
 const {year}=result;
 const evidence=result.payerEvidence;
 const messages={
  amounts:'Enter the annual Schedule A total and the amount from each record.',
  reconcile:'Reconcile this sum to the Schedule A amount entered above.',
  primary:'Check which amount was subject to ordinary §164 withholding.',
  treatment:'Verify the withholding treatment on all amounts.',
  shortfall:'A record shows a withholding shortfall.',
 };
 $('salaryFilingPayerResult').innerHTML=evidence?`<ul>${[['Your records',evidence.taxpayer],['Spouse’s records',evidence.spouse]].map(([label,row])=>
  `<li><strong>${label} · ${money(row.total)}</strong> · ${messages[row.basis]??'Amounts and withholding treatment reconcile.'}</li>`).join('')}</ul>${evidence.unknownOwner?'<p>Identify whose income each record covers.</p>':''}`:'';
 output.innerHTML=`<ul>${rows.map(([label,status])=>`<li><strong>${label}</strong> · ${status}</li>`).join('')}</ul><p>Use the checks together with your year’s filing instructions before choosing a form.</p><p><a href="${result.source}" target="_blank" rel="noopener">Tax Authority figures for ${year} ↗</a></p>`;
}
function renderRefundFormChoice() {
 const answers = '<option value="">Unsure</option><option value="yes">Yes</option><option value="no">No</option>';
 return `<details class="annual-trace">
  <summary>Choose a refund filing route</summary>
  <p>Enter a tax year from 2020 through 2025 above to see the applicable Form 135 and check the filing route. For a shared return, review both spouses’ income and filing obligations.</p>
  <div id="refundFormQuestions" hidden>
   <label for="refundFormPrior">Has a return already been filed for that year?</label>
   <select id="refundFormPrior">${answers}</select>
   <label for="refundFormDuty">Do the rules for that year require you or your spouse to file a return?</label>
   <select id="refundFormDuty">${answers}</select>
   <label for="refundFormExclusions">Does the year include a case the shortened form excludes?</label>
   <p id="refundFormExamples" class="field-help">Examples include business income, foreign income, a controlling interest in a company, §8(c) severance spreading, kibbutz membership, trust income, taxable real-estate gains and gains on unlisted securities. Check the selected edition for other exclusions and any income it does not cover.</p>
   <p id="refundFormSmallBusiness" class="field-help" hidden>The selected edition also names the small-business regime as an exclusion.</p>
   <select id="refundFormExclusions" aria-describedby="refundFormExamples">${answers}</select>
  </div>
  <p id="refundFormStatus" role="status"></p>
  <div id="refundFormDocuments" hidden>
   <h5>What to gather for Form 135</h5>
   <ul>
    <li>Form 106 from each employer or pension payer. Include your spouse’s income if you file together.</li>
    <li>If more than one employer contributed to your pension or study fund, or you claim an employee income-protection deduction, check the Form 134 instructions for your year. <a href="#year-end/employer-deposits">Open the 2025 Form 134 calculator →</a></li>
    <li>Relevant National Insurance payment records, retirement Form 161, and pension or life-insurance contribution records.</li>
    <li>Documents for the credits you claim, such as a locality certificate or proof of discharge from service.</li>
    <li>Bank-account proof for the official submission, plus the acknowledgement after filing.</li>
   </ul>
  </div>
  <div class="inline-actions"><a id="refundFormShortReturn" target="_blank" rel="noopener" hidden></a><a href="${REFUND_FORM_GUIDE}" target="_blank" rel="noopener">Check the official eligibility guide ↗</a><a id="refundFormFullReturn" target="_blank" rel="noopener" hidden>Open the year’s Form 1301 service ↗</a></div>
 </details>`;
}
const refundFormMessages = {
 'year-specific':'Choose a tax year from 2020 through 2025 for this check. Other editions are listed on the Tax Authority’s filing service.',
 amendment:'Review the return already filed, the assessment and the correction or objection procedure before starting a new refund application.',
 'check-prior-return':'First check if a return for this year has already been submitted.',
 'review-full-return':'Review the full-return route for this year. Check the applicable Form 1301 instructions and any special reporting route for your income.',
 'review-salary-thresholds':'An amount in your salary filing check is above the selected year’s limit. Verify the figures and check the full-return instructions before choosing a form.',
 'review-salary-withholding':'The entered facts show a withholding shortfall or another gap in the salary withholding conditions. Review the full-return instructions for this year.',
 'check-salary-filing-evidence':'Complete the remaining salary or filing checks before choosing a refund form.',
 'review-investment-exemption':'The entered investment income does not meet the checked exemption conditions. Review the full-return instructions before choosing a form.',
 'check-investment-exemption':'Confirm the investment category, amount and withholding before choosing a refund form.',
 'review-filing-override':'A checked condition overrides the ordinary filing exemption. Review the full-return instructions for that tax year.',
 'check-filing-overrides':'Complete the remaining filing-exemption checks before choosing a refund form.',
 'review-foreign-income-form':'The year’s Form 135 excludes foreign income, including exempt foreign income. If you file a return, review the Form 1301 instructions.',
 'review-other-income-exemption':'An entered amount or condition falls outside the checked filing exemption. Review the full-return instructions.',
 'check-other-income-exemption':'Confirm the remaining income conditions before choosing a refund form.',
 'review-renewable-income-exemption':'The checked renewable income falls outside the annual filing exemption. Review the full-return instructions.',
 'check-renewable-income-exemption':'Confirm renewable-income amounts and the election in effect before choosing a refund form.',
 'check-renewable-expenses':'Confirm the amount of renewable-energy expenses you intend to claim before choosing a refund form.',
 'review-renewable-expense-form':'You entered renewable-energy expenses to claim. If you file a return, review Form 1301 and its instructions for reporting the deduction.',
 'short-form-candidate':'Form 135 may fit the facts you verified. Confirm all conditions in the year-specific instructions before filing.',
 'check-eligibility':'Check the annual filing obligation and the exclusions for the shortened form before choosing a route.'
};
function refreshRefundForm({reset=false}={}) {
 const year = Number($('refundClaimYear').value);
 const fields = [$('refundFormPrior'), $('refundFormDuty'), $('refundFormExclusions')];
 if (reset) fields.forEach(field => field.value='');
 const [previousReturn,filingDuty,excludedIncome] = fields.map(field => field.value);
 const route = refundFormRoute({year,previousReturn,filingDuty,excludedIncome,salaryReview:readSalaryFilingReview(),investmentReview:readInvestmentFilingReview(),overrideReview:readFilingOverrides(),otherIncomeReview:readOtherIncomeFiling(),renewableReview:readRenewableIncomeFiling()});
 const candidate = route==='short-form-candidate';
 const claimStatus = candidate ? readRefundClaim().calendar?.claim?.status : null;
 $('refundFormQuestions').hidden = route==='year-specific';
 $('refundFormSmallBusiness').hidden = year!==2024 && year!==2025;
 let message = refundFormMessages[route];
 if (candidate && claimStatus==='closed') message = 'The ordinary refund window has closed for the filing date entered. Review whether special timing rules apply before preparing a claim.';
 if (candidate && claimStatus==='not-ended') message = 'The selected tax year has not ended on the filing date entered.';
 if (candidate && !claimStatus) message = 'Enter a filing date to check the ordinary refund window for this tax year.';
 $('refundFormStatus').textContent = message;
 $('refundFormDocuments').hidden = !candidate || claimStatus!=='open';
 const shortForm = $('refundFormShortReturn');
 shortForm.hidden = route==='year-specific';
 shortForm.textContent = shortForm.hidden ? '' : `Read the ${year} Form 135 and instructions ↗`;
 if (shortForm.hidden) shortForm.removeAttribute('href');
 else shortForm.href = REFUND_SHORT_FORMS[year];
 const link = $('refundFormFullReturn');
 link.hidden = !['review-full-return','review-salary-thresholds','review-salary-withholding','review-investment-exemption','review-filing-override','review-foreign-income-form','review-other-income-exemption','review-renewable-income-exemption','review-renewable-expense-form'].includes(route);
 if (link.hidden) link.removeAttribute('href');
 else link.href = REFUND_RETURN_SERVICES[year];
}
function readRefundClaim() {
 const proposedYear = $('refundClaimYear')?.value;
 const calendar = refundClaimCalendar($('refundClaimDate')?.value, Number(proposedYear));
 if (!calendar) return {message:'Enter a complete filing date.'};
 const {claim, filingDate, years} = calendar;
 if (proposedYear && !claim) return {calendar,message:'Enter a whole tax year from 1900 through 9993.'};
 if (!claim) return {calendar,message:`Ordinary window on ${filingDate}. ${years[0].year}–${years.at(-1).year}.`};
 const prefix = `Filing date ${filingDate}. Tax year ${claim.year}.`;
 if (claim.status==='not-ended') return {calendar,message:`${prefix} This tax year has not ended on the filing date.`};
 const status = claim.status==='closed' ? 'The ordinary window has closed.' : 'The filing date is within the ordinary window.';
 return {calendar,message:`${prefix} ${status} Ordinary last day ${claim.deadline}.`};
}
function refreshRefundClaim() {
 const {calendar,message} = readRefundClaim();
 $('refundClaimStatus').textContent = message;
 $('refundClaimYears').innerHTML = (calendar?.years ?? []).map(({year,deadline})=>`<li><strong>${year}</strong> · file by <time datetime="${deadline}">31 December ${deadline.slice(0,4)}</time></li>`).join('');
}
function renderRefundHold(){
 return `<section class="procedure-timing refund-hold" aria-labelledby="refundHoldTitle">
 <h5 id="refundHoldTitle">How much of the refund could be held?</h5>
 <label for="refundHoldExample">Try a published example</label>
 <select id="refundHoldExample"><option value="">Use my figures</option>${REFUND_HOLD_EXAMPLES.map((example,i)=>`<option value="${i}">${example.label}</option>`).join('')}</select>
 <label for="refundHoldStage">Stage shown on the notice</label>
 <select id="refundHoldStage">${Object.entries(REFUND_HOLD_STAGES).map(([id,stage])=>`<option value="${id}">${stage.label}</option>`).join('')}</select>
 <p id="refundHoldTiming">${REFUND_HOLD_STAGES.review.timing}</p>
 <label for="refundHoldRefund">Original refund before any hold (₪)</label>
 <input id="refundHoldRefund" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00">
 <label id="refundHoldAmountLabel" for="refundHoldAmount">${REFUND_HOLD_STAGES.review.amount}</label>
 <input id="refundHoldAmount" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00">
 <div id="refundHoldPrevious" hidden><label for="refundHoldHeld">Amount held immediately before the decision (₪)</label><input id="refundHoldHeld" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00"></div>
 <label class="check"><input id="refundHoldConfirm" type="checkbox"><span id="refundHoldCondition">${REFUND_HOLD_STAGES.review.confirmation}</span></label>
 <div id="refundHoldResult" class="refund-hold-result" role="status" aria-atomic="true"></div>
 <p class="field-help">These amounts illustrate the cap at the selected stage. Payment, collection and legal dates depend on the actual notice and any applicable order.</p>
 <details><summary>Read the sources and the difference in wording</summary>
 <p>The Gazette and instruction §2 use the full disputed amount in the initial comparison. The summary in instruction §3.5 says half the disputed amount. The initial worksheet follows the Gazette.</p>
 <p>The assessment and decision stages use additional tax above the tax on the return, as in the instruction’s worked examples.</p>
 <p><a href="${REFUND_HOLD_GAZETTE}" target="_blank" rel="noopener">Gazette · §160א</a> · <a href="${REFUND_HOLD_INSTRUCTION}#page=2" target="_blank" rel="noopener">Instruction 13/2004</a> · <a href="${REFUND_HOLD_INSTRUCTION}#page=3" target="_blank" rel="noopener">Worked examples</a></p>
 </details></section>`;
}
function refreshRefundHold(){
 const stage = $('refundHoldStage').value;
 const rule = REFUND_HOLD_STAGES[stage];
 const decision = stage === 'decision';
 $('refundHoldPrevious').hidden = !decision;
 $('refundHoldAmountLabel').textContent = rule.amount;
 $('refundHoldCondition').textContent = rule.confirmation;
 $('refundHoldTiming').textContent = rule.timing;
 const result = refundHold(readRefundHold());
 const output = $('refundHoldResult');
 if(!result){
  output.textContent = $('refundHoldConfirm').checked
   ? 'Enter the relevant amounts in shekels, with up to two decimal places. Any previous hold must be within the original refund.'
   : 'Confirm the stage described above to see the calculation.';
  return;
 }
 const share = result.comparedAmount ? result.cap / result.comparedAmount * 100 : 0;
 const [capLabel,remainingLabel] = refundHoldLabels(stage);
 output.innerHTML = `<div class="refund-hold-bar" aria-hidden="true"><span style="width:${share}%"></span></div>
 <dl><div><dt>${capLabel}</dt><dd>${refundHoldMoney.format(result.cap)}</dd></div>
 <div><dt>${remainingLabel}</dt><dd>${refundHoldMoney.format(result.outsideHold)}</dd></div></dl>`;
}
function renderAssessmentRecords(){
 return `<div class="procedure-timing">
 <label for="assessmentRecordType">Which record do you have?</label>
 <select id="assessmentRecordType"><option value="">Choose the record you have</option>${Object.entries(ASSESSMENT_RECORD_TYPES).map(([key,{label}])=>`<option value="${key}">${escape(label)}</option>`).join('')}</select>
 <p id="assessmentRecordNote" role="status">Compare the title and contents with the choices above.</p>
 </div>`;
}
function selectedAssessmentRecord(){
 const key=$('assessmentRecordType')?.value;
 return Object.hasOwn(ASSESSMENT_RECORD_TYPES,key)?ASSESSMENT_RECORD_TYPES[key]:null;
}
function renderReceiptExamples(){
 const {facts,result}=RECEIPT_REPEAT_EXAMPLES.sameYear;
 return `<div class="procedure-timing">
 <label for="receiptRepeatExample">Which earlier years can the rule reach?</label>
 <select id="receiptRepeatExample">${Object.entries(RECEIPT_REPEAT_EXAMPLES).map(([key,{label}])=>`<option value="${key}">${escape(label)}</option>`).join('')}</select>
 <div role="status" aria-atomic="true"><p id="receiptRepeatFacts">${escape(facts)}</p><p id="receiptRepeatResult">${escape(result)}</p></div>
 <p class="field-help">These examples use calendar tax years and assume the officer accepted no sufficient reason for the failures.</p>
 <a href="${RECEIPT_RULE_SOURCE}" target="_blank" rel="noopener">Read §145ב(a)(2)(a) in Hebrew ↗</a>
 </div>`;
}
const forfeiturePrompt='Enter both positive amounts in shekels, with up to two decimal places.';
function renderReceiptForfeiture(){
 return `<div class="procedure-timing">
 <strong>Check the receipt amount</strong>
 <label for="forfeitureReceipt">Unrecorded receipt (₪)</label>
 <input id="forfeitureReceipt" type="number" inputmode="decimal" min="0.01" step="0.01">
 <label for="forfeitureThreshold">Threshold you verified for the relevant date (₪)</label>
 <input id="forfeitureThreshold" type="number" inputmode="decimal" min="0.01" step="0.01" aria-describedby="forfeitureThresholdHelp">
 <p class="field-help" id="forfeitureThresholdHelp">The Finance Ministry’s 2004 report lists a ₪20,000 base subject to adjustment under §120ב. Use the applicable adjusted amount from your source.</p>
 <p id="forfeitureResult" role="status">${forfeiturePrompt}</p>
 <a href="${RECEIPT_THRESHOLD_SOURCE}" target="_blank" rel="noopener">Finance Ministry report, p. 351 ↗</a>
 </div>`;
}
function readReceiptForfeiture(){
 return receiptForfeitureReview($('forfeitureReceipt')?.value,$('forfeitureThreshold')?.value);
}
function renderRulingTiming(tax){
 return `<div class="procedure-timing">
 <strong>Check your transaction timing</strong>
 <label for="rulingTransaction">Has the transaction occurred?</label>
 <select id="rulingTransaction"><option value="">Unverified</option><option value="planned">No, it is planned</option><option value="completed">Yes</option></select>
 ${tax==='income'?`<label for="rulingReturnTiming">When will you submit relative to the verified return deadline?</label>
 <select id="rulingReturnTiming"><option value="">Deadline or submission timing unverified</option><option value="before">Before the deadline</option><option value="at-or-after">On or after the deadline</option></select>`:''}
 <details>
  <summary>Compare two calendar dates</summary>
  <p class="field-help">With dates entered, the check below uses those dates. ${tax==='income'?'Use the deadline of the return covering this item, including any confirmed extension under §133.':'Use the date of the action covered by the request.'} Keep evidence of when the request was submitted.</p>
  <label for="rulingRequestDate">Actual or planned request date</label>
  <input type="date" id="rulingRequestDate">
  <label for="rulingReferenceDate">${tax==='income'?'Applicable return deadline':'Actual or planned transaction date'}</label>
  <input type="date" id="rulingReferenceDate">
 </details>
 <p id="rulingTimingResult" role="status">${escape(rulingTimingReview(tax,'',''))}</p>
 <a href="./legal/evidence/followup-ruling-fee-circular.pdf#page=9" target="_blank" rel="noopener">Read the Tax Authority’s timing guidance ↗</a>
 </div>`;
}
function renderRulingResponse(){
 return `<div class="procedure-timing">
 <label for="rulingResponse">What is the status of your request?</label>
 <select id="rulingResponse"><option value="">Choose a status</option>${Object.entries(RULING_RESPONSES).map(([key,[label]])=>`<option value="${key}">${escape(label)}</option>`).join('')}</select>
 <p id="rulingResponseResult" role="status">Choose a status to see which statutory rule applies.</p>
 </div>`;
}
function renderRulingFeeChoice(){
 return `<div class="procedure-timing">
 <label for="procedureRulingFee">Which request are you preparing?</label>
 <select id="procedureRulingFee"><option value="">Choose the application type</option>${RULING_FEE_ROUTES.map(({id,label})=>`<option value="${id}">${escape(label)}</option>`).join('')}</select>
 <p id="procedureRulingFeeCheck" role="status">Check the application type before paying. If a fee applies, include proof of payment with the request.</p>
 <a id="procedureRulingFeeLink" href="#year-end/ruling-fee">Open the fee guide</a>
 </div>`;
}
function readRulingFeeChoice(){
 return RULING_FEE_ROUTES.find(route=>route.id===$('procedureRulingFee')?.value);
}
function readRulingTiming(){
 const requestDate=$('rulingRequestDate')?.value;
 const referenceDate=$('rulingReferenceDate')?.value;
 if(requestDate||referenceDate)return rulingCalendarReview(current.tax,requestDate,referenceDate);
 const transaction=$('rulingTransaction')?.value;
 const deadline=$('rulingReturnTiming')?.value;
 if(!transaction&&!deadline)return '';
 return rulingTimingReview(current.tax,transaction,deadline);
}
function render(focusResult=true){const p=procedurePlan({tax:$('procedureTax').value,stage:$('procedureStage').value,recordedDate:$('procedureDate').value,dateVerified:$('procedureDateVerified').checked});current=p;checks.clear();
 $('procedureResult').innerHTML=`<span class="eyebrow">${p.tax==='income'?'INCOME-TAX ROUTE GUIDE':'CHECK THE APPLICABLE TAX LAW'}</span><h4>${escape(p.title)}</h4><p>${escape(p.summary)}</p>${p.tax==='income'&&p.stage!=='ruling'&&p.showAssessmentMap!==false?`<div class="procedure-map" aria-label="Reference map; earlier steps are not marked complete">${PROCEDURE_MAP.map(([name,section],i)=>`<a href="#ordinance/${encodeURIComponent('סעיף_'+section)}" ${p.position===i?'aria-current="step"':''}><span>${String(i+1).padStart(2,'0')}</span>${name}</a>`).join('')}</div><p class="field-help">Reference map only. A highlighted stage does not mean earlier steps are complete.</p>`:''}<div class="procedure-timing"><strong>Timing to verify</strong><p>${escape(p.timing)}</p></div>${p.recordedDate?`<p class="procedure-recorded"><strong>You recorded: ${escape(p.recordedDate)}.</strong> This is your verified-date record; MAS did not calculate or legally validate it.</p>`:'<p class="field-help">No independently verified date has been recorded.</p>'}<div class="law-related">${p.sections.map(n=>`<a href="#ordinance/${encodeURIComponent('סעיף_'+n)}">§ ${escape(n)}</a>`).join('')}</div>${p.link?`<a class="procedure-official" href="${p.link}" target="_blank" rel="noopener">${escape(p.linkLabel)} ↗</a>`:''}${p.tax==='income'&&['adjusted','missing'].includes(p.stage)?renderObjectionFiling(p.stage):''}${p.tax==='income'&&p.stage==='assessment-periods'?renderAssessmentPeriods():''}${p.tax==='income'&&(p.stage==='assessment'||p.stage==='objection')?'<p><a href="#year-end/procedure/assessment-periods">Check the officer’s assessment or objection period →</a></p>':''}${p.tax==='income'&&p.stage==='reopening'?renderReopeningReference():''}${p.tax==='income'&&p.stage==='family-return'?renderFamilyReturn():''}${p.tax==='income'&&p.stage==='prepare'?renderAnnualReturnDeadline():''}${p.tax==='income'&&p.stage==='request'?renderCapitalStatementDeadline():''}${p.tax==='income'&&p.stage==='assessment'?renderAssessmentRecords():''}${p.tax==='income'&&p.stage==='receipt-repeat'?renderReceiptExamples():''}${p.tax==='income'&&p.stage==='receipt-forfeiture'?renderReceiptForfeiture():''}${p.tax==='income'&&p.stage==='refund'?renderRefundClaim()+renderRefundPaymentTiming()+renderAssessmentRefundReview()+renderRefundOffset()+renderRefundRecovery()+renderRefundInterest()+renderRefundHold():''}${p.greenLane?renderRulingTiming(p.tax)+renderRulingFeeChoice()+renderRulingResponse():''}${p.greenLane?`<div class="procedure-timing"><strong>Check the Green Lane</strong><p>${escape(p.greenLane.guidance)}</p><a href="${p.greenLane.url}" target="_blank" rel="noopener">Find the official Green Lane forms ↗</a></div>`:''}${p.internal?`<p><a href="#${p.internal[1]}">${escape(p.internal[0])} →</a></p>`:''}`;
 if($('objectionFilingRoute'))refreshObjectionFiling();
 if($('assessmentPeriodRoute'))refreshAssessmentPeriods();
 if(p.tax==='income'&&p.stage==='withholding'){
  bindWithholdingResponse();
  bindWithholdingAssessmentPeriod();
 }
 if($('reopeningRoute'))refreshReopeningReference();
 if($('annualReturnDeadlineYear'))refreshAnnualReturnDeadline();
 if($('capitalStatementDemand'))refreshCapitalStatementDeadline();
 if($('familyReturnEvent'))refreshFamilyReturn();
 if($('refundHoldStage')){
  refreshRefundClaim();
  refreshRefundPaymentTiming();
  refreshDisabilityRefundWindow();
  refreshSalaryFilingReview();
  refreshRefundForm();
  refreshRefundHold();
  refreshRefundInterest();
 }
 $('procedureChecklist').innerHTML='<h4>What to prepare</h4>'+p.steps.map((step,i)=>`<label class="check"><input type="checkbox" data-procedure-item="${i}"> ${escape(step)}</label>`).join('');$('downloadProcedure').hidden=false;progress();$('procedureStatus').textContent='Preparation route shown. No legal deadline or outcome has been determined.';if(focusResult){const title=$('procedureResult').querySelector('h4');title.tabIndex=-1;title.focus({preventScroll:true});$('procedureResult').scrollIntoView({behavior:'instant',block:'start'});}
}
export function setProcedureStage(stage){if(!PROCEDURE_STAGES.some(([id])=>id===stage))return;$('procedureTax').value='income';$('procedureStage').value=stage;$('procedureDate').value='';$('procedureDateVerified').checked=false;sync();if(['prepare','refund','family-return','reopening','assessment-periods','adjusted','missing','request','withholding'].includes(stage))render(false);else clear();}
export function openRenewableRecordkeeping(){
 const panel=$(renewablePrefix+'Panel'), records=$(renewablePrefix+'Records');
 for(let element=records;element;element=element.parentElement){
  if(element.tagName==='DETAILS')element.open=true;
 }
 return panel.hidden?$('refundClaimYear'):records.querySelector('summary');
}
export function bindProcedureWorkspace(){
 $('procedureStage').innerHTML=PROCEDURE_STAGES.map(([id,label])=>`<option value="${id}">${shortLabels[id]}</option>`).join('');sync();
 $('procedureForm').addEventListener('input',event=>{if(['procedureTax','procedureStage'].includes(event.target.id)){$('procedureDate').value='';$('procedureDateVerified').checked=false;}if(event.target.id==='procedureDate')$('procedureDateVerified').checked=false;sync();clear();});
 $('procedureForm').addEventListener('submit',event=>{event.preventDefault();if($('procedureForm').reportValidity())render();});
 $('procedureForm').addEventListener('reset',()=>{clear();$('procedureDateVerified').required=false;$('procedureDateConfirm').hidden=true;setTimeout(sync,0);});
 $('procedureResult').addEventListener('input',event=>{
  if(event.target.id.startsWith('capitalStatement')){
   const annexPart=event.target.closest('[data-capital-annex-part]')?.dataset.capitalAnnexPart;
   if(annexPart){
    const {prefix}=capitalAnnexes[annexPart];
    if(event.target.id!==prefix+'Verified')$(prefix+'Verified').checked=false;
   }
   if(event.target.dataset.privateCopy)delete event.target.dataset.privateCopy;
   if(event.target.id==='capitalStatementAsOf'||event.target.id.startsWith('capitalStatementPrivate')){
    if(event.target.id!=='capitalStatementPrivateVerified')$('capitalStatementPrivateVerified').checked=false;
    clearCopiedCapitalPrivateRecords();
   }
   if(['capitalStatementAsOf','capitalStatementCostLocation'].includes(event.target.id))$('capitalStatementGiftOwned').checked=false;
   if(event.target.id==='capitalStatementAsOf'){
    for(const {prefix} of Object.values(capitalAnnexes))$(prefix+'Verified').checked=false;
    for(const id of ['SummaryZero','PartBZero','PartCZero'])$('capitalStatement'+id).checked=false;
    for(const {key} of CAPITAL_STATEMENT_PART_D)$(capitalPartDField(key)).value='';
   }
   if(event.target.id===capitalPartDField('Safes')) $(capitalPartDField('SafeProperty')).value='';
   refreshCapitalStatementDeadline();
  }
  if(event.target.id==='objectionReviewerComparison')$('objectionReviewerResult').textContent=objectionReviewerMessages[event.target.value]??objectionReviewerPrompt;
  if(event.target.id.startsWith('objectionFiling')){
   if(['objectionFilingRoute','objectionFilingService'].includes(event.target.id))$('objectionFilingVerified').checked=false;
   if(['objectionFilingRoute','objectionFilingService','objectionFilingAdjusted'].includes(event.target.id))$('objectionFilingConfirmed').checked=false;
   refreshObjectionFiling();
  }
  if(event.target.id.startsWith('assessmentPeriod')){
   if(event.target.id!=='assessmentPeriodVerified')$('assessmentPeriodVerified').checked=false;
   refreshAssessmentPeriods();
  }
  if(event.target.id.startsWith('reopening')){
   if(event.target.id!=='reopeningVerified')$('reopeningVerified').checked=false;
   refreshReopeningReference();
  }
  if(event.target.id.startsWith('annualReturnDeadline')){
   if(['annualReturnDeadlineYear','annualReturnDeadlineCategory','annualReturnDeadlineLinkedType'].includes(event.target.id))$('annualReturnDeadlineLinkedCompany').value='';
   if(['annualReturnDeadlineYear','annualReturnDeadlineCategory'].includes(event.target.id))$('annualReturnDeadlineLinkedType').value='';
   if(['annualReturnDeadlineYear','annualReturnDeadlineCategory','annualReturnDeadlineExtension','annualReturnDeadlinePeriodEnd','annualReturnDeadlinePeriodConfirmed'].includes(event.target.id)){
    $('annualReturnDeadlineConfirmed').checked=false;
    $('annualReturnDeadlineIndividualExtension').checked=false;
    $('annualReturnDeadlineEstimateDateConfirmed').checked=false;
    for(const field of ['EstimateFiling','EstimateTaxDue','EstimatePayment','EstimateDate','EstimateDueAmount','EstimateCreditedAmount'])$('annualReturnDeadline'+field).value='';
   }
   if(event.target.id==='annualReturnDeadlineEstimateDate')$('annualReturnDeadlineEstimateDateConfirmed').checked=false;
   if(['Year','Category','Extension','Confirmed','PeriodEnd','PeriodConfirmed','IndividualExtension',
    'EstimateDate','EstimateDateConfirmed','EstimateTaxDue','EstimateDueAmount','EstimateCreditedAmount'
   ].some(field=>event.target.id==='annualReturnDeadline'+field))$('annualReturnDeadlineEstimateAmountsConfirmed').checked=false;
   if(['annualReturnDeadlineCategory','annualReturnDeadlinePeriodEnd'].includes(event.target.id))$('annualReturnDeadlinePeriodConfirmed').checked=false;
   if(event.target.id==='annualReturnDeadlineYear'){
    for(const field of ['Category','Filing','Extension'])$('annualReturnDeadline'+field).value='';
   }
   if(['annualReturnDeadlineYear','annualReturnDeadlineQuotaPortfolio','annualReturnDeadlineQuotaStage'].includes(event.target.id)){
    for(const field of ['QuotaTotal','QuotaSubmitted','QuotaDate','QuotaShare'])$('annualReturnDeadline'+field).value='';
   }
   if(['annualReturnDeadlineQuotaDate','annualReturnDeadlineQuotaShare'].includes(event.target.id)){
    for(const field of ['QuotaTotal','QuotaSubmitted'])$('annualReturnDeadline'+field).value='';
   }
   if(['Year','Category','QuotaPortfolio','QuotaStage','QuotaDate','QuotaShare'].some(field=>event.target.id==='annualReturnDeadline'+field)){
    for(const select of $('annualPortfolioExtensionFile').querySelectorAll('[data-portfolio-extension-file]'))select.value='';
   }
   refreshAnnualReturnDeadline();
  }
  if(event.target.id.startsWith('annualPortfolioExtensionFile-'))refreshPortfolioExtensionFile();
  if(['refundClaimDate','refundClaimYear'].includes(event.target.id))refreshRefundClaim();
  if(['disabilityRefundApplication','disabilityRefundDecision'].includes(event.target.id))$('disabilityRefundVerified').checked=false;
  if(['refundClaimDate','refundClaimYear'].includes(event.target.id)||event.target.id.startsWith('disabilityRefund'))refreshDisabilityRefundWindow();
  if(event.target.id==='refundClaimYear'){
   refreshSalaryFilingReview({reset:true});
   refreshRefundForm({reset:true});
  }
  const salaryChanged=event.target.id.startsWith('salaryFiling');
  const renewableChanged=event.target.id.match(/^salaryFilingRenewable(sales|lease)(Route|Amount|Expenses)$/);
  if(renewableChanged)$(renewablePrefix+renewableChanged[1]+'Withholding').value='';
  if(salaryChanged)refreshSalaryFilingReview();
  if(event.target.id==='refundClaimDate'||salaryChanged)refreshRefundForm();
  if(['rulingRequestDate','rulingReferenceDate'].includes(event.target.id)){
   $('rulingTimingResult').textContent=readRulingTiming()||rulingTimingReview(current.tax,'','');
  }
  if (['refundInterestStartIndex','refundInterestEndIndex'].includes(event.target.id)) {
   delete $('refundInterestStartIndex').dataset.fromPublications;
  }
  if(event.target.id==='refundInterestPrincipal')delete event.target.dataset.fromCapitalAdvance;
  if(event.target.id.startsWith('refundInterest'))refreshRefundInterest();
  if(['refundAccrualRoute','refundAccrualPayment','refundAccrualCapitalPaid','refundAccrualCapitalLiability'].includes(event.target.id)){
   $('refundAccrualCapitalVerified').checked=false;
  }
  if(event.target.id.startsWith('refundAccrual'))refreshRefundAccrual();
  if(event.target.id==='assessmentRefundStage')refreshAssessmentRefundReview();
  if(event.target.id.startsWith('refundPayment')){
   if(['refundPaymentRoute','refundPaymentYear','refundPaymentFiling','refundPaymentAssessment','refundPaymentPaid'].includes(event.target.id)){
    $('refundPaymentConfirmed').checked=false;
    $('refundPaymentHold').value='unknown';
    $('refundPaymentOtherFiled').value='';
    $('refundPaymentReceived').value='';
   }
   if(event.target.id==='refundPaymentHold'&&event.target.value!=='other-returns')$('refundPaymentOtherFiled').value='';
   refreshRefundPaymentTiming();
  }
  if(event.target.id.startsWith('refundRecovery')&&event.target.id!=='refundRecoveryBasis'){
   if(event.target.id!=='refundRecoveryVerified')$('refundRecoveryVerified').checked=false;
   refreshRefundRecovery();
  }
  if (['refundOffsetSent','refundOffsetDate','refundOffsetRefund','refundOffsetDebt','refundOffsetApplied','refundOffsetVerified'].includes(event.target.id)) {
   if (['refundOffsetRefund','refundOffsetDebt','refundOffsetApplied'].includes(event.target.id)) $('refundOffsetVerified').checked=false;
   refreshRefundOffset();
  }
  if(['refundHoldRefund','refundHoldAmount','refundHoldHeld'].includes(event.target.id)){
   if($('refundHoldExample').value!=='')$('refundHoldConfirm').checked=false;
   $('refundHoldExample').value='';
   refreshRefundHold();
  }
  if(['forfeitureReceipt','forfeitureThreshold'].includes(event.target.id)){
   $('forfeitureResult').textContent=readReceiptForfeiture()||forfeiturePrompt;
  }
 });
 $('procedureResult').addEventListener('click',event=>{
  if(event.target.id==='salaryFilingPayerAdd'||/^salaryFilingPayer\d+Remove$/.test(event.target.id)){
   if(event.target.id==='salaryFilingPayerAdd'){
    const id=++salaryPayerSequence;
    $('salaryFilingPayerRows').insertAdjacentHTML('beforeend',salaryPayerRow(id));
    $('salaryFilingPayer'+id+'Person').focus();
   }else{
    event.target.closest('[data-salary-payer-row]').remove();
    $('salaryFilingPayerAdd').focus();
   }
   refreshSalaryFilingReview();
   refreshRefundForm();
   return;
  }
  const annexAction=event.target.dataset.annexAction;
  if(annexAction){
   const part=event.target.closest('[data-capital-annex-part]').dataset.capitalAnnexPart;
   const {prefix,inputs}=capitalAnnexes[part];
   if(annexAction==='add'){
    const id=++capitalAnnexSequence[part];
    $(prefix+'Rows').insertAdjacentHTML('beforeend',capitalAnnexRow(part,id));
    $(prefix+inputs[0][0]+id).focus();
   }else{
    event.target.closest('[data-capital-annex-row]').remove();
    $(prefix+'Add').focus();
   }
   $(prefix+'Verified').checked=false;
   refreshCapitalStatementDeadline();
   return;
  }
  if(event.target.id==='capitalStatementPrivateCopy'){
   const result=readCapitalStatementPrivateRecords();
   if(result.status!=='reference')return;
   for(const [field,amount] of Object.entries(result.totals)){
    const input=$('capitalStatementSummary'+field);
    input.value=String(amount);
    input.dataset.privateCopy='true';
   }
   refreshCapitalStatementDeadline();
   $('capitalStatementPrivateResult').textContent+=' · Copied to Part A.';
   return;
  }
  if(event.target.id==='capitalStatementPrivateAdd'||event.target.id.startsWith('capitalStatementPrivateRemove')){
   if(event.target.id==='capitalStatementPrivateAdd'){
    const id=++capitalPrivateRowSequence;
    $('capitalStatementPrivateRows').insertAdjacentHTML('beforeend',capitalPrivateRow(id));
    $('capitalStatementPrivateField'+id).focus();
   }else{
    event.target.closest('[data-capital-private-row]').remove();
    $('capitalStatementPrivateAdd').focus();
   }
   $('capitalStatementPrivateVerified').checked=false;
   clearCopiedCapitalPrivateRecords();
   refreshCapitalStatementDeadline();
   return;
  }
  if(event.target.id==='capitalStatementAddCost'){
   const id=++capitalCostRowSequence;
   $('capitalStatementCostRows').insertAdjacentHTML('beforeend',capitalCostRow(id));
   refreshCapitalStatementCosts();
   $('capitalStatementCostDate'+id).focus();
  }
  if(/^capitalStatementCostRemove\d+$/.test(event.target.id)){
   const id=event.target.id.replace('capitalStatementCostRemove','');
   $('capitalStatementCostRow'+id).remove();
   $('capitalStatementAddCost').focus();
   refreshCapitalStatementCosts();
  }
  if(event.target.id==='applyCapitalAdvancePrincipal'){
   const principal=readCapitalAdvancePrincipal();
   if (!(principal > 0)) return;
   const input=$('refundInterestPrincipal');
   input.value=String(principal);
   input.dataset.fromCapitalAdvance='true';
   refreshRefundInterest();
   input.focus();
   return;
  }
  if(event.target.id!=='applyRefundCpi')return;
  const period = readRefundAccrual();
  const matched = period && refundCpiPublications(period);
  if (!matched) return;
  $('refundInterestMethod').value = 'index';
  $('refundInterestStartIndex').value = matched.first.value;
  $('refundInterestEndIndex').value = matched.last.value;
  $('refundInterestStartIndex').dataset.fromPublications = 'true';
  $('refundInterestYears').value = '';
  refreshRefundInterest();
  $('refundInterestYears').focus();
 });
 $('procedureResult').addEventListener('change',event=>{
  if (['refundOffsetRoute','refundOffsetFinality'].includes(event.target.id)) {
   if (event.target.id==='refundOffsetRoute') $('refundOffsetFinality').value='';
   $('refundOffsetSent').value='';
   $('refundOffsetDate').value='';
   refreshRefundOffset();
  }
  if(event.target.id==='refundRecoveryBasis'){
   $('refundRecoveryVerified').checked=false;
   for(const field of ['Year','Paid','Allowed'])$('refundRecovery'+field).value='';
   refreshRefundRecovery();
  }
  if(['familyReturnEvent','familyReturnChoice','familyReturnChannel'].includes(event.target.id)){
   if(event.target.id==='familyReturnEvent'){
    $('familyReturnChoice').value='';
    $('familyReturnChannel').value='';
   }
   refreshFamilyReturn();
  }
  if(['refundFormPrior','refundFormDuty','refundFormExclusions'].includes(event.target.id))refreshRefundForm();
  if(event.target.id==='refundHoldStage'){
   $('refundHoldExample').value='';
   $('refundHoldAmount').value='';
   $('refundHoldHeld').value='';
   $('refundHoldConfirm').checked=false;
   refreshRefundHold();
  }
  if(event.target.id==='refundHoldConfirm')refreshRefundHold();
  if(event.target.id==='refundHoldExample'){
   const example=event.target.value===''?null:REFUND_HOLD_EXAMPLES[Number(event.target.value)];
   if(example)$('refundHoldStage').value=example.stage;
   $('refundHoldRefund').value=example?.refund??'';
   $('refundHoldAmount').value=example?.amount??'';
   $('refundHoldHeld').value=example?.held??'';
   $('refundHoldConfirm').checked=!!example;
   refreshRefundHold();
  }
  if(event.target.id==='assessmentRecordType'){
   $('assessmentRecordNote').textContent=selectedAssessmentRecord()?.note??'Compare the title and contents with the choices above.';
  }
  if(event.target.id==='receiptRepeatExample'){
   const {facts,result}=RECEIPT_REPEAT_EXAMPLES[event.target.value];
   $('receiptRepeatFacts').textContent=facts;
   $('receiptRepeatResult').textContent=result;
  }
  if(['rulingTransaction','rulingReturnTiming'].includes(event.target.id)){
   $('rulingTimingResult').textContent=readRulingTiming()||rulingTimingReview(current.tax,'','');
  }
  if(event.target.id==='procedureRulingFee'){
   const route=readRulingFeeChoice();
   $('procedureRulingFeeCheck').textContent=route?.check??'Check the application type before paying. If a fee applies, include proof of payment with the request.';
   $('procedureRulingFeeLink').href='#year-end/ruling-fee'+(route?'/'+route.id:'');
  }
  if(event.target.id==='rulingResponse')$('rulingResponseResult').textContent=RULING_RESPONSES[event.target.value]?.[1]??'Choose a status to see which statutory rule applies.';
 });
 $('procedureChecklist').addEventListener('change',event=>{const value=event.target.dataset.procedureItem;if(value===undefined)return;const i=Number(value);if(event.target.checked)checks.add(i);else checks.delete(i);progress();});
 $('downloadProcedure').addEventListener('click',()=>{if(!current)return;const dates=$('annualReturnDeadlineYear')?annualReturnDeadlineNotes(readAnnualReturnDeadline()):$('capitalStatementDemand')?capitalStatementNotes():'';const objection=$('objectionFilingRoute')?readObjectionFiling():null;const objectionNotes=objection?.status==='reference'?'Ordinary §150 calendar reference: '+objection.calendarReference+(objection.adjustment==='confirmed'?'. Confirmed adjusted date: '+objection.reference:'')+'. Verify any additional applicable rules separately.':'';const reopening=$('reopeningRoute')?readReopeningReference():null;const reopeningNotes=reopening?.status==='reference'?'Ordinary §147 reference: '+reopening.date+' based on '+reopening.basis+'. Verify any special rules separately.':'';const family=$('familyReturnEvent')?readFamilyReturn():null;const familyNotes=family?[family.title,...family.steps,...family.links.map(([label,url])=>label+': '+url)].join('\r\n'):'';const url=URL.createObjectURL(downloadBlob([procedureNotes(current,checks,readRulingTiming(),RULING_RESPONSES[$('rulingResponse')?.value],readRulingFeeChoice(),selectedAssessmentRecord(),RECEIPT_REPEAT_EXAMPLES[$('receiptRepeatExample')?.value],readReceiptForfeiture(),readRefundHold(),$('refundClaimDate')?readRefundClaim().message:'',$('refundFormQuestions')?.hidden===false?$('refundFormStatus').textContent:''),dates?'\r\n\r\n'+dates:'',familyNotes?'\r\n\r\n'+familyNotes:'',reopeningNotes?'\r\n\r\n'+reopeningNotes:'',objectionNotes?'\r\n\r\n'+objectionNotes:''],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='MAS-procedural-preparation.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
