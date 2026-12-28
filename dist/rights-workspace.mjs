import {downloadBlob} from './localized-download.mjs';
import {RIGHTS_GROUPS,RIGHTS_ROUTES,EVENT_TYPES,sortRecordedEvents,businessOmissionReference,attendanceDemandReference,ATTENDANCE_ORDER_SOURCES} from './rights-routes.mjs';
import {mountRecreationPay} from './recreation-pay-workspace.mjs';
import {mountRefundRepresentation} from './refund-representation-workspace.mjs';
import {mountBlockedIncome} from './blocked-income-workspace.mjs';
import {mountTaiwanEmployment} from './taiwan-employment-workspace.mjs';
import {mountTaxInformation} from './tax-information-workspace.mjs';
import {mountOffenceResponsibility} from './offence-responsibility-workspace.mjs';
import {BUSINESS_EVENTS} from './filing-duties.mjs';
import {
 ADMINISTRATIVE_FINE_STAGES, ADMINISTRATIVE_FINE_SOURCES, ADMINISTRATIVE_FINE_ROWS, ADMINISTRATIVE_FINE_DELAY_BANDS,
 administrativeFineReference, administrativeFineAmount,
} from './administrative-fine.mjs';
import {csv} from './exports.mjs';
import {incomeFineIndexation, INCOME_FINE_SOURCES} from './income-fine-indexation.mjs';
import {REFUND_CPI_COVERAGE} from './refund-cpi-publications.mjs';
import {COMPOUNDING_SOURCES, THIRD_PARTY_FINE_START, compoundingPaymentReference} from './compounding-reference.mjs';
import {INCOME_EVIDENCE_SOURCES, incomeEvidenceReference} from './income-evidence-reference.mjs';
import {PROSECUTION_TIME_SOURCES, prosecutionTimeReference} from './prosecution-time-reference.mjs';
import {TAX_BAIL_SOURCES, taxBailReference} from './tax-bail-reference.mjs';
import {roundWholeShekel} from './indexation.mjs';
import {BOOKKEEPING_AMOUNTS,BOOKKEEPING_BRANCHES,BOOKKEEPING_SOURCES,bookkeepingRestriction} from './bookkeeping-restrictions.mjs';
const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
let route='records',serial=0;
const evidence={missing:'Not yet located',copy:'Copy located',reconciled:'Reconciled with original'};

function mountAdministrativeFine(root) {
 const section=document.createElement('section');
 section.id='rightsAdministrativeFine';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsAdministrativeFineTitle" tabindex="-1">Response and payment dates for an administrative tax fine</h4>
  <p>Use one fixed administrative income tax fine and its notice. Start with the date of legal service and keep the case-specific dates on the notice or any later decision.</p>
  <form id="administrativeFineForm">
   <div class="dp-grid">
    <label>Which document or stage applies?<select name="stage">${Object.entries(ADMINISTRATIVE_FINE_STAGES).map(([key,label])=>`<option value="${key}">${esc(label)}</option>`).join('')}</select></label>
    <label>Verified date the fine notice was served<input name="noticeService" type="date" required></label>
    <label id="adminFineRefusal" hidden>Verified date the refusal was served<input name="refusalService" type="date" disabled required></label>
    <label id="adminFineResponseKind">Response you’re comparing<select name="responseKind"><option value="cancellation">Request cancellation</option><option value="trial">Request a trial</option></select></label>
    <label><span id="adminFineActionLabel">Recorded cancellation request date (optional)</span><input name="responseDate" type="date"></label>
    <label>Recorded payment date (optional)<input name="paymentDate" type="date"></label>
   </div>
   <details>
    <summary>Use separately verified adjusted dates</summary>
    <div class="dp-grid">
     <fieldset><legend>Response</legend><label>Applicable adjusted response date<input name="responseAdjusted" type="date"></label>
      <label class="check"><input name="responseAdjustmentConfirmed" type="checkbox"><span>I verified the adjusted response date applies to this stage.</span></label></fieldset>
     <fieldset><legend>Payment</legend><label>Applicable adjusted payment date<input name="paymentAdjusted" type="date"></label>
      <label class="check"><input name="paymentAdjustmentConfirmed" type="checkbox"><span>I verified the adjusted payment date applies to this fine.</span></label></fieldset>
    </div>
   </details>
   <label id="adminFineTrialException" class="check" hidden><input name="trialExceptionConfirmed" type="checkbox" disabled><span>I verified the recorded trial request was effective for this fixed fine under §16(a).</span></label>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified that the ordinary fixed-fine procedure and the supplied service dates apply. For a refusal, I verified that the cancellation request qualified for this procedure.</span></label>
   <button class="button primary" type="submit">Compare the dates</button>
  </form>
  <div id="administrativeFineResult" role="status"></div>
  <p>Section 8א keeps the payment period running while cancellation is pending. A qualifying trial request follows its own rule under §16(a). Verify late requests, payment installments, separate stays and other fine regimes from the actual documents.</p>
  <div class="inline-actions">
   <a href="${ADMINISTRATIVE_FINE_SOURCES.original}">Administrative Offences Law §8</a>
   <a href="${ADMINISTRATIVE_FINE_SOURCES.amendment}">Amendment 4 · §§8א and 16</a>
   <a href="${ADMINISTRATIVE_FINE_SOURCES.taxInstruction}">Tax Authority Instruction 6/2012</a>
   <a href="${ADMINISTRATIVE_FINE_SOURCES.taxPayment}">Official tax fine payment service</a>
  </div>
  <details id="administrativeFineAmount">
   <summary>Check the scheduled fine amount</summary>
   <p>Use the rule cited in your notice. The schedule assigns a base amount, then applies a multiplier for confirmed repeat offences.</p>
   <form id="administrativeFineAmountForm">
    <div class="dp-grid">
     <label>Rule cited in the notice<select name="row" required><option value="">Select the applicable rule</option>${Object.entries(ADMINISTRATIVE_FINE_ROWS).map(([key,rule])=>`<option value="${key}">${esc(rule.label)}</option>`).join('')}</select></label>
     <label hidden>Verified filing delay<select name="delayBand" required disabled><option value="">Select the verified band</option>${Object.entries(ADMINISTRATIVE_FINE_DELAY_BANDS).map(([key,band])=>`<option value="${key}">${esc(band.label)}</option>`).join('')}</select></label>
     <label hidden><span id="adminFineBaseLabel"></span><input name="principal" type="number" min="0.01" step="0.01" required disabled></label>
     <label hidden>Verified indexation difference on the base fine in ₪<input name="indexation" type="number" step="0.01" disabled aria-describedby="adminFineIndexNote"></label>
     <label>Verified repeat-offence status<select name="recurrence" required>
      <option value="">Select the verified status</option><option value="first">Base rate · no applicable repeat</option>
      <option value="repeat">Qualifying repeat offence · ×2</option><option value="further">Qualifying further repeat · ×3</option>
     </select></label>
    </div>
    <p id="adminFineIndexNote" hidden>Use the applicable difference from the required deduction or remittance date to the actual deduction or remittance, or to imposition if still outstanding. Leave blank to see the 10% base alone. Enter zero only if verified.</p>
    <label class="check"><input name="confirmed" type="checkbox" required><span>I checked that this schedule applies to the cited rule, circumstances and period.</span></label>
    <button class="button primary" type="submit">Check the amount</button>
   </form>
   <div id="administrativeFineAmountResult" role="status"></div>
   <p>For a late return, use the verified band after any applicable extension. Repeat status depends on the same offence and qualifying prior case under the repeat rules. Use the actual notice and account to confirm the payable balance.</p>
   <div class="inline-actions">
    <a href="${ADMINISTRATIVE_FINE_SOURCES.schedule}">Gazette 5029 · schedule and multipliers</a>
    <a href="${ADMINISTRATIVE_FINE_SOURCES.schedule1992}">Gazette 5417 · offset and withholding</a>
    <a href="${ADMINISTRATIVE_FINE_SOURCES.schedule2001}">Gazette 6099 · updated amounts</a>
    <a href="${ADMINISTRATIVE_FINE_SOURCES.repeatGuidance}">Tax Authority repeat-offence guidance</a>
   </div>
  </details>`;
 root.querySelector('#rightsEventForm').closest('section').before(section);
 const form=$('administrativeFineForm'), output=$('administrativeFineResult');
 const field=name=>form.elements.namedItem(name);
 const sync=()=>{
  const stage=field('stage').value;
  const trial=stage==='refused'||(stage==='initial'&&field('responseKind').value==='trial');
  $('adminFineRefusal').hidden=field('refusalService').disabled=stage!=='refused';
  $('adminFineResponseKind').hidden=field('responseKind').disabled=stage!=='initial';
  $('adminFineTrialException').hidden=field('trialExceptionConfirmed').disabled=!trial;
  $('adminFineActionLabel').textContent=trial?'Recorded trial request date (optional)':'Recorded cancellation request date (optional)';
 };
 form.addEventListener('input',({target})=>{
  const name=target.name;
  if(name==='stage'||name==='responseKind'){
   field('responseDate').value='';
   field('responseAdjusted').value='';
  }
  if(['stage','responseKind','noticeService','refusalService','responseAdjusted'].includes(name))field('responseAdjustmentConfirmed').checked=false;
  if(['noticeService','paymentAdjusted'].includes(name))field('paymentAdjustmentConfirmed').checked=false;
  if(['stage','responseKind','noticeService','refusalService','responseDate','responseAdjusted','responseAdjustmentConfirmed'].includes(name))field('trialExceptionConfirmed').checked=false;
  if(['stage','noticeService','refusalService'].includes(name))field('confirmed').checked=false;
  output.replaceChildren();
  sync();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=administrativeFineReference({...Object.fromEntries(data),
   confirmed:data.has('confirmed'), trialExceptionConfirmed:data.has('trialExceptionConfirmed'),
   responseAdjustmentConfirmed:data.has('responseAdjustmentConfirmed'), paymentAdjustmentConfirmed:data.has('paymentAdjustmentConfirmed')});
  if(result.status!=='reference'){
   output.textContent=result.status==='review-refusal'?'Check the legal service dates for the notice and refusal.':'Verify the applicable notice, service date and response stage.';
   return;
  }
  const comparisons={before:'Recorded action is before this date.',on:'Recorded action is on this date.',after:'Recorded action is after this date.',
   'check-filing-date':'Check the recorded action date against the service date.'};
  const card=(title,row)=>`<article><span>${title}</span><b>${row.reference}</b>
   <span>${comparisons[row.comparison]??'No action date compared.'}</span>
   ${row.adjustment==='confirmed'?`<span>Ordinary reference ${row.calendarReference}</span>`:''}
   ${['review-date','unverified'].includes(row.adjustment)?'<span>Check the adjusted date. The ordinary reference is shown.</span>':''}</article>`;
  const responseTitle=result.stage==='refused'?'Trial request · 30 days from refusal service':
   result.action==='trial'?'Direct trial request · 30 days from notice service':'Cancellation request · 30 days from notice service';
  const payment=result.trialException ? `<article><span>Verified trial request under §16(a)</span><b>${result.payment.calendarReference}</b><span>Ordinary payment reference before the trial exception.</span></article>`
   : card('Payment · 60 days from notice service',result.payment);
  output.innerHTML=`<div class="dp-facts">${card(responseTitle,result.response)}${payment}</div>
   ${result.stage==='pending'?'<p>The cancellation request is pending. The payment period continues, and the trial-request window after refusal uses service of the decision.</p>':''}
   ${result.stage==='refused'?'<p>Service of the refusal starts the trial-request period. The payment reference still uses the original notice.</p>':''}
   ${data.has('trialExceptionConfirmed')&&!result.trialException?'<p>Check the actual trial request date and any confirmed adjustment before applying the trial exception.</p>':''}`;
 });
 bindAdministrativeFineAmount();
}

function bindAdministrativeFineAmount() {
 const form=$('administrativeFineAmountForm'), output=$('administrativeFineAmountResult');
 const field=name=>form.elements.namedItem(name);
 const money=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
 form.addEventListener('input',({target})=>{
  if(target.name==='row'){
   const row=field('row').value;
   const rule=ADMINISTRATIVE_FINE_ROWS[row];
   for(const [name,show] of [['delayBand',row==='annual'],['principal',Boolean(rule?.baseLabel)],['indexation',Boolean(rule?.rate)]]){
    const input=field(name);
    input.value='';
    input.closest('label').hidden=input.disabled=!show;
   }
   $('adminFineBaseLabel').textContent=rule?.baseLabel ?? '';
   $('adminFineIndexNote').hidden=!rule?.rate;
   field('recurrence').value='';
  }
  if(target.name!=='confirmed')field('confirmed').checked=false;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=administrativeFineAmount({...Object.fromEntries(data),confirmed:data.has('confirmed')});
  if(result.status!=='reference'){
   output.textContent=result.status==='verify-indexation'?'Check the verified indexation difference.':'Check the applicable rule, amount and repeat status.';
   return;
  }
  const card=(label,value)=>`<article><span>${label}</span><b>${value}</b></article>`;
  output.innerHTML=`<div class="dp-facts">
   ${card('Scheduled base fine',money.format(result.base))}
   ${ADMINISTRATIVE_FINE_ROWS[data.get('row')].rate ? card('Indexation on the base',result.adjustment===null?'Awaiting input':money.format(result.adjustment)) : ''}
   ${card('Repeat multiplier','×'+result.multiplier)}
   ${card('Scheduled amount',result.total===null?'Awaiting indexation':money.format(result.total))}
  </div>`;
 });
}

function mountBookkeepingRestrictions(root) {
 const section=document.createElement('section');
 section.id='rightsBookkeeping';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsBookkeepingTitle" tabindex="-1">Check deductions and losses affected by the books finding</h4>
  <p>Start with the finding in your assessment or decision for one tax year. Section 33 treats the officer’s allowance for expenses, earlier-year losses and the current-year result differently.</p>
  <form id="bookkeepingRestrictionsForm">
   <div class="dp-grid">
    <label>Finding to check<select name="branch" required><option value="">Select the applicable finding</option>
     ${Object.entries(BOOKKEEPING_BRANCHES).map(([key,{title}])=>`<option value="${key}">${title}</option>`).join('')}
    </select></label>
    ${Object.entries(BOOKKEEPING_AMOUNTS).map(([key,label])=>`<label data-bookkeeping-amount="${key}" hidden>${label} · ₪
     <input type="number" name="${key}" min="0" max="999999999999.99" step="0.01" inputmode="decimal" disabled>
    </label>`).join('')}
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I checked the recorded finding and matched the amounts to the same tax year.</span></label>
   <button type="submit" class="button primary">Show the affected claims</button>
  </form>
  <div id="bookkeepingRestrictionsResult" role="status"></div>
  <p>Enter each claim separately. A loss for the year can include some of the same amounts shown as deductions, so use each row to check its treatment. For an earlier-year loss, enter only the amount claimed against this year’s income. Future use depends on the applicable loss rules.</p>
  <details><summary>How do I find the relevant finding?</summary>
   <p>Check whether the notice says the books were unacceptable, records aggravating circumstances for required books, or says required books were missing or the return did not use them. Ask which finding applies if the wording is unclear. If the officer estimated allowable expenses, use the actual figures in the assessment.</p>
   <p>Section 33(d) refers to the former credit under §121א. For the current reduced rates and any addition to tax, check §§121(b)(2) and 191ב against the actual facts.</p>
  </details>
  <div class="inline-actions">
   <a href="${BOOKKEEPING_SOURCES.ordinance}">Read §33</a>
   <a href="${BOOKKEEPING_SOURCES.guidance}">Tax Authority guidance · proof of expenses</a>
   <a href="${BOOKKEEPING_SOURCES.losses}">Tax Authority guidance · loss offsets</a>
  </div>`;
 root.querySelector('#rightsEventForm').closest('section').before(section);
 const form=$('bookkeepingRestrictionsForm'), output=$('bookkeepingRestrictionsResult');
 const amountFields=[...form.querySelectorAll('[data-bookkeeping-amount]')];
 const money=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
 form.addEventListener('input',({target})=>{
  if(target.name==='branch'){
   const fields=BOOKKEEPING_BRANCHES[target.value]?.fields??[];
   for(const label of amountFields){
    const input=label.querySelector('input');
    label.hidden=input.disabled=!fields.includes(input.name);
    input.value='';
   }
  }
  if(target.name!=='confirmed') form.elements.confirmed.checked=false;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=bookkeepingRestriction({branch:data.get('branch'),confirmed:data.has('confirmed'),amounts:Object.fromEntries(data)});
  if(result.status!=='reference'){
   output.textContent='Enter the relevant amounts from your records. For an expense determination, enter both the claimed and allowed amounts.';
   return;
  }
  const fact=(label,amount)=>`<article><span>${label}</span><b>${money.format(amount)}</b></article>`;
  if(result.branch==='assessed'){
   output.innerHTML=`<div class="dp-facts">${fact('Expenses claimed',result.claimed)}
    ${fact('Expenses in the assessment',result.assessed)}${fact('Change in allowable expenses',result.change)}</div>`;
   return;
  }
  output.innerHTML=`<div class="dp-facts">${result.items.map(({id,claimed,recognized})=>
   `<article><span>${BOOKKEEPING_AMOUNTS[id]}</span><b>${money.format(recognized)}</b><span>Claimed ${money.format(claimed)} · amount under the selected restriction</span></article>`).join('')}</div>`;
 });
}

function mountTaxRounding(root) {
 const section=document.createElement('section');
 section.id='rightsTaxRounding';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsTaxRoundingTitle" tabindex="-1">Round a final income-tax balance</h4>
  <p>The Rounding of Amounts Law rounds a covered tax debt or refund due to the nearest whole shekel. An exact half shekel rounds up.</p>
  <form id="taxRoundingForm">
   <div class="dp-grid">
    <label>Final balance before rounding · ₪<input type="number" name="amount" min="0" max="1000000000" step="0.000001" inputmode="decimal" placeholder="1,250.50" required></label>
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span>This is a confirmed final income-tax debt or a refund due, including any applicable interest and indexation.</span></label>
   <button type="submit" class="button primary">Show the whole-shekel amount</button>
  </form>
  <div id="taxRoundingResult" role="status"></div>
  <p>For example, ₪1,250.49 becomes ₪1,250, and ₪1,250.50 becomes ₪1,251. Enter the combined amount for a single balance. Payroll, tax ceilings and the calculation of interest and indexation have separate rules.</p>
  <div class="inline-actions">
   <a href="legal/income-tax-ordinance-btl.pdf#page=161">Ordinance · §240</a>
   <a href="legal/evidence/followup-procedure-tax-rounding-act.pdf#page=1">Rounding of Amounts Law · §§1–2 and 5</a>
   <a href="legal/evidence/followup-procedure-tax-rounding-manirav.pdf#page=9">Manirav decision · final balance and rounding</a>
  </div>`;
 root.querySelector('#rightsEventForm').closest('section').before(section);
 const form=$('taxRoundingForm'), output=$('taxRoundingResult');
 const money=(amount,decimals)=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',
  minimumFractionDigits:decimals,maximumFractionDigits:decimals===0?0:6}).format(amount);
 form.addEventListener('input',({target})=>{
  if(target.name==='amount') form.elements.confirmed.checked=false;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!form.elements.confirmed.checked) return;
  try {
   const result=roundWholeShekel(form.elements.amount.value);
   output.innerHTML=`<div class="dp-facts">
    <article><span>Balance you entered</span><b>${money(result.unrounded,2)}</b></article>
    <article><span>Whole-shekel reference</span><b>${money(result.rounded,0)}</b></article>
   </div>`;
  } catch(error) {
   output.textContent=error.message;
  }
 });
}

function mountTaxBail(root) {
 const section=document.createElement('section');
 section.id='rightsTaxBail';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsTaxBailTitle" tabindex="-1">Compare the release-on-bail dates</h4>
  <p>Section 227(3)(b) gives an ordinary period of 180 days from release on bail in a covered tax investigation. If no indictment is filed within that period, the rule provides for discharge from the bond for the suspect and anyone who guaranteed it. An applicable order can set a different date.</p>
  <form id="taxBailForm">
   <div class="dp-grid">
    <label>Verified date of release on bail<input type="date" name="releaseDate" required></label>
    <label>Indictment record<select name="indictmentState">
     <option value="unknown">Unknown or still checking</option><option value="filed">Filed · date verified</option>
     <option value="not-filed">Confirmed unfiled through a date</option>
    </select></label>
    <label id="taxBailRecord" hidden><span id="taxBailRecordLabel">Recorded filing date</span><input type="date" name="recordDate" required disabled></label>
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified that this is a covered pre-indictment release and that the entered records cover the same case.</span></label>
   <details>
    <summary>Use a date from a verified order</summary>
    <p>Under §58(a) the court can extend the bond and its conditions during the bond period by up to 180 days on a prosecutor-approved request. Under §58(b) a further extension of up to 90 days requires a request approved by the Attorney General. A court order can set a shorter period. Under §52 the court can consider renewal after conditions have ended when there are grounds to review the order.</p>
    <div class="dp-grid">
     <label>Date fixed in the applicable order<input type="date" name="orderDate"></label>
    </div>
    <label class="check"><input name="orderConfirmed" type="checkbox" disabled><span>I verified that this order fixes the date for the condition or bond I am checking.</span></label>
   </details>
   <button type="submit" class="button primary">Compare the dates</button>
  </form>
  <div id="taxBailResult" role="status"></div>
  <p>Use the actual release document, the latest applicable court order and any case-specific counting rule to check the status of each condition or bond.</p>
  <div class="inline-actions">
   <a href="${TAX_BAIL_SOURCES.ordinance}">Ordinance · §227(3)</a>
   <a href="${TAX_BAIL_SOURCES.amendment85}">Amendment 85 · original release rule</a>
   <a href="${TAX_BAIL_SOURCES.procedure}">Arrests Law · §58</a>
   <a href="${TAX_BAIL_SOURCES.azriel}">Azriel decision · shorter terms and renewal</a>
  </div>`;
 root.querySelector('#rightsEventForm').closest('section').before(section);
 const form=$('taxBailForm'), output=$('taxBailResult'), fields=form.elements;
 form.addEventListener('input',({target})=>{
  if(target.name==='indictmentState') fields.recordDate.value='';
  const state=fields.indictmentState.value;
  $('taxBailRecord').hidden=fields.recordDate.disabled=state==='unknown';
  $('taxBailRecordLabel').textContent=state==='not-filed'?'Date through which no filing is verified':'Verified indictment filing date';
  if(['releaseDate','indictmentState','recordDate'].includes(target.name)) fields.confirmed.checked=false;
  if(['releaseDate','orderDate'].includes(target.name)) fields.orderConfirmed.checked=false;
  fields.orderConfirmed.disabled=!fields.orderDate.value;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=taxBailReference({...Object.fromEntries(data),confirmed:data.has('confirmed'),orderConfirmed:data.has('orderConfirmed')});
  if(result.status!=='reference'){
   output.textContent='Check the release date and the records. The filing, checked-through date and court date must be on or after release.';
   return;
  }
  const relations={before:'before',on:'on',after:'after'};
  const observation=result.state==='filed'?'The indictment was filed': 'The confirmed no-filing record ends';
  const card=(label,date,relation)=>`<article><span>${label}</span><b>${date}</b>
   <span>${relation?`${observation} ${relations[relation]} this date.`:'Filing status is unresolved.'}</span></article>`;
  output.innerHTML=`<div class="dp-facts">
   ${card('Ordinary 180-day calendar reference',result.ordinary,result.ordinaryComparison)}
   ${result.ordered?card('Date in the applicable order',result.ordered,result.orderComparison):''}
  </div>${result.orderPending?'<p>Confirm the date in the order before comparing it.</p>':''}`;
 });
}

function mountProsecutionTime(root) {
 const section=document.createElement('section');
 section.id='rightsProsecutionTime';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsProsecutionTimeTitle" tabindex="-1">Compare the filing date under §225</h4>
  <p>Start with the tax year in which the alleged offence occurred. The date on the return may refer to a different year. Use the verified year-end and select the charge recorded in the case.</p>
  <form id="prosecutionTimeForm">
   <div class="dp-grid">
    <label>Recorded offence<select name="branch">
     <option value="">Select a verified branch</option><option value="ordinary">Other offence under the Ordinance · 6 years</option>
     <option value="220">Offence under §220 · 10 years</option>
    </select></label>
    <label>End of the verified offence tax year<input name="taxYearEnd" type="date" required></label>
    <label>Actual date the indictment was filed (optional)<input name="filed" type="date"></label>
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified the offence branch and the tax year in which it occurred, including whether it continued.</span></label>
   <details>
    <summary>Compare a separately established case date</summary>
    <p>An investigation, court step, excluded period, extension or a transitional rule can affect the case date. Enter a date only after those factors have been checked for this offence.</p>
    <div class="dp-grid">
     <label>Independently established case date<input name="verifiedDate" type="date"></label>
    </div>
    <label class="check"><input name="adjustmentConfirmed" type="checkbox" disabled><span>I checked that this date applies to the same offence under its governing procedure.</span></label>
   </details>
   <button class="button primary" type="submit">Compare the dates</button>
  </form>
  <div id="prosecutionTimeResult" role="status"></div>
  <p>Amendment 87 changed how investigations affect time limits, set rules for excluded periods and retained distinct rules for indictments and court proceedings. Its transitional rules matter for older cases.</p>
  <div class="inline-actions">
   <a href="${PROSECUTION_TIME_SOURCES.ordinance}">Income Tax Ordinance · §225</a>
   <a href="${PROSECUTION_TIME_SOURCES.caprice}">Caprice decision · offence tax-year end</a>
   <a href="${PROSECUTION_TIME_SOURCES.procedure}">Criminal Procedure Amendment 87</a>
   <a href="${PROSECUTION_TIME_SOURCES.guidance}">Attorney General · timing guidance</a>
  </div>`;
 root.querySelector('#rightsEventForm').closest('section').before(section);
 const form=$('prosecutionTimeForm'), output=$('prosecutionTimeResult'), fields=form.elements;
 form.addEventListener('input',({target})=>{
  if(['branch','taxYearEnd'].includes(target.name)) fields.confirmed.checked=false;
  if(['branch','taxYearEnd','verifiedDate'].includes(target.name)) fields.adjustmentConfirmed.checked=false;
  fields.adjustmentConfirmed.disabled=!fields.verifiedDate.value;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=prosecutionTimeReference({...Object.fromEntries(data),confirmed:data.has('confirmed'),
   adjustmentConfirmed:data.has('adjustmentConfirmed')});
  if(result.status!=='reference'){
   output.textContent='Check the offence branch, the end of its tax year and the recorded dates.';
   return;
  }
  const comparisons={before:'Filing was before this date.',on:'Filing was on this date.',after:'Filing was after this date.'};
  const card=(label,date,comparison)=>`<article><span>${label}</span><b>${date}</b><span>${comparisons[comparison]??'No filing date entered.'}</span></article>`;
  output.innerHTML=`<div class="dp-facts">
   ${card('Ordinary §225 reference · '+result.years+' years',result.ordinary,result.ordinaryComparison)}
   ${result.adjusted?card('Independently established case date',result.adjusted,result.adjustedComparison):''}
  </div><p>${result.adjustmentPending?'Confirm the independently established date to compare it.':
   'The date comparison is one part of reviewing whether proceedings are time-barred.'}</p>`;
 });
}

function mountIncomeEvidence(root) {
 const section=document.createElement('section');
 section.id='rightsIncomeEvidence';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsIncomeEvidenceTitle" tabindex="-1">Compare spending or wealth with reported income</h4>
  <p>Section 223 applies to a charge under §217 for omitted or understated income. The court can treat either comparison as initial evidence if the relevant facts are proved. It considers the complete evidence and any rebuttal.</p>
  <form id="incomeEvidenceForm">
   <div class="dp-grid">
    <label>Which comparison applies?<select name="branch">
     <option value="spending">§223(1) · Household or private spending</option><option value="wealth">§223(2) · Increase in wealth</option>
    </select></label>
    <label><span id="incomeEvidenceReportedLabel">Income reported for that tax year in ₪</span><input type="number" name="reported" min="0" step="0.01" required></label>
    <label id="incomeEvidenceExpenses">Relevant household or private expenses for the same tax year in ₪<input type="number" name="expenses" min="0" step="0.01" required></label>
   </div>
   <fieldset id="incomeEvidenceWealth" hidden disabled>
    <legend>Wealth and reported income over the same period</legend>
    <p>Use the verified change in wealth of the person, spouse or their children under 20. For the current rule, use the applicable returns filed by the spouses or either of them. The separate Form 1219 reporting instructions refer to children under 18.</p>
    <div class="dp-grid">
     <label>Start of verified comparison period<input name="startDate" type="date" required></label>
     <label>End of verified comparison period<input name="endDate" type="date" required></label>
     <label>Verified wealth change in ₪<input name="growth" type="number" step="0.01" required></label>
     <label>Actual tax paid to deduct in ₪<input name="taxPaid" type="number" min="0" step="0.01" required></label>
     <label>Applicable period rule<select name="edition"><option value="ordinary">Ordinary · up to 5 years</option><option value="temporary">1980 temporary rule · up to 7 years</option></select></label>
    </div>
    <label class="check" id="incomeEvidenceTemporary" hidden><input name="temporaryConfirmed" type="checkbox" required disabled><span>I verified that the relevant capital statements were filed within one year of the 31 January 1980 publication and qualify under Amendment 37 §24.</span></label>
   </fieldset>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified the applicable rule, the people, the comparable period and these amounts for the §217 charge.</span></label>
   <button class="button primary" type="submit">Compare the recorded amounts</button>
  </form>
  <div id="incomeEvidenceResult" role="status"></div>
  <div class="inline-actions">
   <a href="${INCOME_EVIDENCE_SOURCES.ordinance}">Ordinance · §223</a>
   <a href="${INCOME_EVIDENCE_SOURCES.temporaryRule}">Amendment 37 · temporary rule</a>
   <a href="${INCOME_EVIDENCE_SOURCES.spouseRule}">Amendment 89 · spouses and reports</a>
   <a href="${INCOME_EVIDENCE_SOURCES.wealthForm}">Tax Authority · capital statement</a>
  </div>`;
 root.querySelector('#rightsEventForm').closest('section').before(section);
 const form=$('incomeEvidenceForm'), output=$('incomeEvidenceResult'), fields=form.elements;
 const money=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
 form.addEventListener('input',({target})=>{
  if(target.name==='branch'){
   const wealth=fields.branch.value==='wealth';
   $('incomeEvidenceWealth').hidden=$('incomeEvidenceWealth').disabled=!wealth;
   $('incomeEvidenceExpenses').hidden=fields.expenses.disabled=wealth;
   $('incomeEvidenceReportedLabel').textContent=wealth?'Income reported for the same period in ₪':'Income reported for that tax year in ₪';
   fields.reported.value='';
   fields.temporaryConfirmed.checked=false;
  }
  const temporary=fields.branch.value==='wealth'&&fields.edition.value==='temporary';
  $('incomeEvidenceTemporary').hidden=fields.temporaryConfirmed.disabled=!temporary;
  if(['edition','startDate','endDate'].includes(target.name)) fields.temporaryConfirmed.checked=false;
  if(target.name!=='confirmed') fields.confirmed.checked=false;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=incomeEvidenceReference({...Object.fromEntries(data),confirmed:data.has('confirmed'),temporaryConfirmed:data.has('temporaryConfirmed')});
  if(result.status==='over-period'){
   output.textContent=`The period is longer than ${result.years} years. The ordinary calendar reference for this rule is ${result.lastReference}.`;
   return;
  }
  if(result.status!=='reference'){
   output.textContent=result.status==='verify-period'?'Enter the dates of the comparison period in chronological order.':'Verify the applicable rule and check the entered amounts.';
   return;
  }
  const wealth=result.branch==='wealth';
  const message=wealth&&result.observed<=0?'The supplied figures show no increase in wealth.':
   result.exceeds?'The observed amount exceeds the reported-income benchmark.':
   result.gap===0?'The amounts are equal. This branch requires a strict excess.':'The observed amount is below the reported-income benchmark.';
  const card=(label,value)=>`<article><span>${label}</span><b>${value}</b></article>`;
  output.innerHTML=`<div class="dp-facts">
   ${card(wealth?'Verified wealth change':'Verified expenses',money.format(result.observed))}
   ${card('Reported income',money.format(result.reported))}
   ${wealth?card('Actual tax paid',money.format(result.taxPaid))+card('Reported income after tax paid',money.format(result.benchmark)):''}
   ${card('Observed amount minus benchmark',money.format(result.gap))}
  </div><p><strong>${message}</strong></p>
  ${wealth?`<p>The supplied period is within the ${result.years}-year calendar reference ending ${result.lastReference}.</p>`:''}`;
 });
}

function mountCompoundingPayment(root) {
 const section=document.createElement('section');
 section.id='rightsCompoundingPayment';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsCompoundingTitle" tabindex="-1">Check a compounding payment or third-party fine</h4>
  <p>A כופר is an agreed payment the Tax Authority may accept in place of criminal proceedings for a covered offence. The Authority decides each request with the person's consent.</p>
  <form id="compoundingPaymentForm">
   <div class="dp-grid">
    <label>What are you checking?<select name="kind">
     <option value="ceiling">§221 · Compounding payment ceiling</option>
     <option value="third-party">§220ב · Entity paid someone else's fine or כופר</option>
    </select></label>
    <label><span id="compoundingBaseLabel">Highest lawful fine for the covered offence in ₪</span><input type="number" name="base" min="0.01" step="0.01" required></label>
    <label id="compoundingComparison">Amount proposed or recorded in the decision in ₪ (optional)<input type="number" name="comparison" min="0.01" step="0.01"></label>
    <label id="compoundingPaymentDate" hidden>Date of the covered payment<input type="date" name="paymentDate" required disabled></label>
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span id="compoundingScope">I verified that §221 applies to the offence and that the entered base is its highest legally permitted fine.</span></label>
   <button class="button primary" type="submit">Check the statutory amount</button>
  </form>
  <div id="compoundingPaymentResult" role="status"></div>
  <p>Compare each offence with its own maximum. A recorded proposal and an implemented decision are separate. Section 226 keeps the underlying tax payable, and the Tax Authority describes כופר as additional to civil tax paid.</p>
  <div class="inline-actions">
   <a href="${COMPOUNDING_SOURCES.ordinance}">Ordinance · §§220ב and 221</a>
   <a href="${COMPOUNDING_SOURCES.amendment32}">Amendment 32 · compounding ceiling</a>
   <a href="${COMPOUNDING_SOURCES.amendment88}">Amendment 88 · third-party payment and start date</a>
   <a href="${COMPOUNDING_SOURCES.civilTax}">Ordinance · §226</a>
   <a href="${COMPOUNDING_SOURCES.decisions}">Tax Authority · published decisions</a>
  </div>`;
 root.querySelector('#rightsEventForm').closest('section').before(section);
 const form=$('compoundingPaymentForm'), output=$('compoundingPaymentResult'), fields=form.elements;
 const money=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
 form.addEventListener('input',({target})=>{
  if(target.name==='kind'){
   const thirdParty=fields.kind.value==='third-party';
   $('compoundingComparison').hidden=fields.comparison.disabled=thirdParty;
   $('compoundingPaymentDate').hidden=fields.paymentDate.disabled=!thirdParty;
   $('compoundingBaseLabel').textContent=thirdParty?'Actual amount the entity paid in ₪':'Highest lawful fine for the covered offence in ₪';
   $('compoundingScope').textContent=thirdParty?
    'I verified that this is a covered direct or indirect payment for another person under §220ב, that the entity is outside the statutory exception, and that the date and amount are correct.':
    'I verified that §221 applies to the offence and that the entered base is its highest legally permitted fine.';
   fields.base.value=fields.comparison.value=fields.paymentDate.value='';
  }
  if(target.name!=='confirmed')fields.confirmed.checked=false;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=compoundingPaymentReference({...Object.fromEntries(data),confirmed:data.has('confirmed')});
  if(result.status!=='reference'){
   output.textContent=result.status==='before-commencement'?
    'This payment predates the commencement of §220ב on '+THIRD_PARTY_FINE_START+'.':
    'Check the relevant provision, the entered amounts and any required payment date.';
   return;
  }
  const ceiling=result.kind==='ceiling';
  const difference={above:'Above the statutory ceiling',below:'Below the statutory ceiling',equal:'Equals the statutory ceiling'};
  const card=(label,value,detail='')=>`<article><span>${label}</span><b>${value}</b>${detail}</article>`;
  output.innerHTML=`<div class="dp-facts">
   ${card(ceiling?'Highest lawful fine entered':'Amount paid entered',money.format(result.base))}
   ${card('Statutory multiplier','×'+result.multiplier)}
   ${card(ceiling?'Statutory ceiling for כופר':'Fine amount specified by §220ב',money.format(result.amount))}
   ${result.compared?card('Amount compared',money.format(result.compared.entered),`<span>${difference[result.compared.relation]}</span>`):''}
  </div><p>${ceiling?'Within the ceiling, the Tax Authority still decides whether to accept a request and on what terms.':
   'Use the actual decision and payment records for this case.'}</p>`;
 });
}

function mountIncomeFineIndexation(root) {
 const section=document.createElement('section');
 section.id='rightsIncomeFineIndexation';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsIncomeFineTitle" tabindex="-1">Adjust the income base for inflation</h4>
  <p>Enter the income amount used to calculate the fine. Use the last Consumer Price Index published before the end of the relevant tax year and the last one published before the fine was imposed.</p>
  <form id="incomeFineForm">
   <div class="dp-grid">
    <label>Original income base in ₪<input type="number" name="amount" min="0.01" step="0.01" required></label>
    <label>End of the tax year the income relates to<input type="date" name="yearEnd" required></label>
    <label>Date the fine was imposed<input type="date" name="imposed" required></label>
    <label>CPI source<select name="mode"><option value="cbs">Look up published CBS figures</option><option value="manual">Enter verified figures</option></select></label>
   </div>
   <p id="incomeFineCpiCoverage">Built-in release lookups cover dates from ${REFUND_CPI_COVERAGE.from} through ${REFUND_CPI_COVERAGE.to}.</p>
   <fieldset id="incomeFineManual" hidden disabled>
    <legend>Verified general CPI figures on the same index base</legend>
    <div class="dp-grid">
     <label>CPI before tax-year end<input type="number" name="openingValue" min="0.000001" step="0.000001" required></label>
     <label>Opening index publication date<input type="date" name="openingPublication" required></label>
     <label>CPI before imposition<input type="number" name="closingValue" min="0.000001" step="0.000001" required></label>
     <label>Closing index publication date<input type="date" name="closingPublication" required></label>
    </div>
    <label class="check" id="incomeFineSameDay" hidden><input type="checkbox" name="sameDayConfirmed" disabled><span>I verified that the same-day publication preceded the relevant event and applies.</span></label>
   </fieldset>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified that §220א applies to this income base and that the dates and any figures I entered are correct.</span></label>
   <button class="button primary" type="submit">Calculate the adjusted income base</button>
  </form>
  <div id="incomeFineResult" role="status"></div>
  <div class="inline-actions">
   <a href="${INCOME_FINE_SOURCES.ordinance}">Income Tax Ordinance · §220א</a>
   <a href="${INCOME_FINE_SOURCES.enactment}">Amendment 37 · Gazette 958</a>
   <a href="${INCOME_FINE_SOURCES.cbs}">Central Bureau of Statistics · CPI series</a>
  </div>`;
 root.querySelector('#rightsEventForm').closest('section').before(section);
 const form=$('incomeFineForm'), output=$('incomeFineResult'), fields=form.elements;
 const money=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});
 const percent=new Intl.NumberFormat('en-IL',{style:'percent',maximumFractionDigits:4});
 form.addEventListener('input',({target})=>{
  const manual=fields.mode.value==='manual';
  $('incomeFineManual').hidden=$('incomeFineManual').disabled=!manual;
  $('incomeFineCpiCoverage').hidden=manual;
  const sameDay=manual&&(fields.yearEnd.value&&fields.yearEnd.value===fields.openingPublication.value||
   fields.imposed.value&&fields.imposed.value===fields.closingPublication.value);
  $('incomeFineSameDay').hidden=fields.sameDayConfirmed.disabled=!sameDay;
  if(target.name!=='confirmed')fields.confirmed.checked=false;
  if(target.name!=='confirmed'&&target.name!=='sameDayConfirmed')fields.sameDayConfirmed.checked=false;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=incomeFineIndexation({...Object.fromEntries(data),confirmed:data.has('confirmed'),sameDayConfirmed:data.has('sameDayConfirmed')});
  const messages={
   'outside-coverage':'Use verified figures for these dates. The built-in lookup is outside its checked period.',
   'same-day-review':'Check which CPI publication preceded the event. Use verified figures and confirm the ordering if that publication was on the same day.',
   'verify-publications':'Check that the publication dates are ordered and precede the relevant events.',
   'verify-indices':'Enter positive CPI figures on a common base. The same publication date must use the same figure.',
   'verify-dates':'Check the tax-year end and imposition dates. This worksheet compares an imposition on or after that year-end date.',
  };
  if(!['reference','negative-change'].includes(result.status)){
   output.textContent=messages[result.status] ?? 'Check the income amount and confirm that the rule applies.';
   return;
  }
  const card=(label,value,detail='')=>`<article><span>${label}</span><b>${value}</b>${detail}</article>`;
  const publication=row=>row.url?`<a href="${row.url}">Published ${row.published} · ${row.month}</a>`:`<span>Published ${row.published}</span>`;
  output.innerHTML=`<div class="dp-facts">
   ${card('Index before tax-year end',result.first.value,publication(result.first))}
   ${card('Index before imposition',result.last.value,publication(result.last))}
   ${card('CPI change',percent.format(result.change))}
   ${card('Original income base',money.format(result.base))}
   ${card('Indexed income base',result.adjusted===null?'Review needed':money.format(result.adjusted))}
  </div><p>${result.adjusted===null?
    'The CPI fell. Section 220א provides for an increase. Check the applicable treatment of a fall in this case.':
    'The worksheet multiplies the original income base by the closing index divided by the opening index.'}</p>`;
 });
}

function mountAttendanceOrder(root) {
 const section=document.createElement('section');
 section.id='rightsAttendanceOrder';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsAttendanceOrderTitle" tabindex="-1">Check the gap between two demands</h4>
  <p>Use the dates on which the demands legally took effect. Check those dates against the service records and any later directions.</p>
  <form id="attendanceDemandForm">
   <div class="dp-grid">
    <label>Earlier demand date<input type="date" name="firstDemand" min="1980-01-31" required></label>
    <label>Later demand date<input type="date" name="secondDemand" min="1980-01-31" required></label>
    <label>Attendance record<select name="attendance">
     <option value="">Still checking the records</option><option value="both-missed">Both appointments were missed</option>
     <option value="attended">At least one appointment was attended</option>
    </select></label>
    <label>Reason communicated to the assessing officer<select name="reason">
     <option value="">Unknown or under review</option><option value="sent">A reason was sent</option>
     <option value="none">The records confirm that no reason was sent</option>
    </select></label>
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified two lawful demands and the dates that govern the ordinary interval comparison.</span></label>
   <button class="button primary" type="submit">Compare the demand dates</button>
  </form>
  <div id="attendanceDemandResult" role="status"></div>
  <p>The court considers the actual record, including whether any reason communicated was reasonable. The date comparison uses ordinary calendar dates. Check a case-specific rule for any different last-day treatment.</p>
  <div class="inline-actions">
   <a href="${ATTENDANCE_ORDER_SOURCES.enactment}">Amendment 37 · §230א</a>
   <a href="${ATTENDANCE_ORDER_SOURCES.interpretation}">Interpretation Law · §10</a>
   <a href="${ATTENDANCE_ORDER_SOURCES.personalDemand}">Meir judgment · authority for a personal demand</a>
  </div>`;
 root.querySelector('#rightsEventForm').closest('section').before(section);
 const form=$('attendanceDemandForm'), output=$('attendanceDemandResult');
 form.addEventListener('input',({target})=>{
  if (target.type==='date') form.elements.confirmed.checked=false;
  output.replaceChildren();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const result=attendanceDemandReference({...Object.fromEntries(data),confirmed:data.has('confirmed')});
  if(result.status!=='reference'){
   output.textContent=result.status==='review-dates'?'Enter the two verified dates in chronological order.':'Verify the demands and the operative dates.';
   return;
  }
  const interval={short:'Less than 30 days',within:'Within the calendar interval',long:'More than one calendar year'};
  const attendance={'both-missed':'Both appointments missed','attended':'At least one appointment attended','unverified':'Attendance record still needed'};
  const reason={sent:'Reason sent. Verify what was sent, when and how.',none:'No reason sent according to the verified record.',unverified:'Check whether a reason was communicated.'};
  output.innerHTML=`<div class="dp-facts">
   <article><span>Gap between demands</span><b>${result.daysApart} days</b><span>${interval[result.interval]}</span></article>
   <article><span>30-day reference</span><b>${result.earliest}</b></article>
   <article><span>One-year reference</span><b>${result.latest}</b></article>
  </div><p><strong>${attendance[result.attendance]}</strong> · ${reason[result.reason]}</p>`;
 });
}

function mountBusinessOmission(root) {
 const section = document.createElement('section');
 section.id = 'rightsBusinessOmission';
 section.className = 'finance-box';
 section.hidden = true;
 const documentFields = (prefix, title) => `<fieldset>
  <legend>${title}</legend>
  <label>Verified date due<input type="date" name="${prefix}DueDate"></label>
  <label>Filing record<select name="${prefix}State">
   <option value="unknown">Unknown or incomplete records</option>
   <option value="filed">Filed · actual date verified</option>
   <option value="missing">Confirmed still unfiled</option>
  </select></label>
  <label hidden>Verified date filed<input type="date" name="${prefix}FiledDate" disabled></label>
 </fieldset>`;
 section.innerHTML = `<h4 id="rightsBusinessOmissionTitle" tabindex="-1">Compare the two filing records under §215א</h4>
  <p>Use the actual written-notice date and the first annual return you were required to file after the event. Check the correct due dates and include any applicable extension.</p>
  <form id="businessOmissionForm">
   <label>Business event<select name="event">${Object.entries(BUSINESS_EVENTS).map(([key,label])=>`<option value="${key}">${esc(label)}</option>`).join('')}</select></label>
   <div class="dp-grid">${documentFields('notice','Written business notice under §134')}${documentFields('firstReturn','First required annual return')}</div>
   <label>Records checked through (required if confirmed unfiled)<input type="date" name="asOfDate"></label>
   <label class="check"><input name="confirmed" type="checkbox"><span>I verified the business event, filing duties, dates and record status for the same taxpayer.</span></label>
   <button class="button primary" type="submit">Compare the filing dates</button>
  </form>
  <div id="businessOmissionResult" role="status"></div>
  <div class="inline-actions">
   <a href="#year-end/filing-duties/business">Check the §134 notice date</a>
   <a href="#year-end/procedure/prepare">Check the individual annual return dates</a>
   <a href="#year-end/appeal-procedure/business-start-charge">Check separate charges on advances</a>
  </div>
  <p>The Tax Authority’s 2012 instruction distinguishes a notice-only omission under §215 in connection with §134 from the combined opening case under §215א(a). The Authority’s May 2026 procedure describes the handling of investigations and refers back to that instruction for requests to be tried after an administrative fine.</p>
  <p><a href="legal/income-tax-ordinance-btl.pdf#page=157">Read §215א</a> · <a href="https://www.gov.il/BlobFolder/policy/real-estate-tax-inst-06-2012/he/Policy_realEstateTaxationInst_horm0612.pdf">Tax Authority Instruction 6/2012</a> · <a href="https://www.gov.il/BlobFolder/generalpage/upload-hidden-files/he/IncomeTax_Basic-Investigation-Procedure.pdf">Tax Authority procedure of 24 May 2026</a></p>`;
 root.querySelector('#rightsEventForm').closest('section').before(section);
 const form = $('businessOmissionForm');
 const output = $('businessOmissionResult');
 const sync = () => {
  for(const prefix of ['notice','firstReturn']) {
   const field = form.elements.namedItem(prefix+'FiledDate');
   field.disabled = form.elements.namedItem(prefix+'State').value !== 'filed';
   field.closest('label').hidden = field.disabled;
  }
 };
 form.addEventListener('input', ({target}) => {
  if(target.name!=='confirmed')form.elements.namedItem('confirmed').checked=false;
  output.replaceChildren();
  sync();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const record = prefix => ({
   state:data.get(prefix+'State'), dueDate:data.get(prefix+'DueDate'), filedDate:data.get(prefix+'FiledDate'),
  });
  const result = businessOmissionReference({event:data.get('event'), asOfDate:data.get('asOfDate'),
   confirmed:data.has('confirmed'), notice:record('notice'), firstReturn:record('firstReturn')});
  if(result.status!=='reference') {
   output.textContent = {
    'event-needed':'Choose the verified business event.',
    'event-outside-215a':'Changing the activity type has its own §134 notice requirement. The paired filing wording of §215א covers openings, profession starts, additional locations and moves.',
    'verify-scope':'Verify the duties, dates and record status before comparing them.',
    'review-dates':'Check both due dates, the actual filing dates and the record-check date if a filing is missing.',
   }[result.status];
   return;
  }
  const card = (title, record) => {
   const delay = `${record.days} ${record.days===1?'day':'days'}`;
   const description = {
    'filed-by-date':'Recorded filing was by the entered due date.',
    'filed-after-date':`Recorded filing was ${delay} after the due date.`,
    'missing-after-date':`Still unfiled ${delay} after the due date.`,
    'period-open':'The checked date is on or before the entered due date.',
    unknown:'Filing status is unresolved.',
   }[record.status];
   return `<article><span>${title}</span><b>${record.dueDate ?? 'Date not established'}</b>${record.filedDate?`<span>Filed ${record.filedDate}</span>`:''}<span>${description}</span></article>`;
  };
  const summary = {
   'paired-dates':'The supplied records show both dates were missed. Review the applicable documents and the §215א case conditions.',
   'not-paired':'At least one filing was recorded by its entered due date. The paired timing condition is absent in these records.',
   unresolved:'The two timing records do not yet establish a paired result.',
  }[result.paired];
  output.innerHTML = `<div class="dp-facts">${card('Notice due date', result.notice)}${card('First return due date', result.firstReturn)}</div>
   <p><strong>§215א(${result.subsection})</strong> · ${summary}</p>`;
 });
}
function exportRows(rows){const url=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='MAS-rights-and-records-map.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function eventRows(){return [...$('rightsEvents').querySelectorAll('[data-record-event]')];}
function events(){return eventRows().map(row=>({type:row.querySelector('[data-event-type]').value,date:row.querySelector('[data-event-date]').value,evidence:row.querySelector('[data-event-evidence]').value}));}
function renderMap(){const rs=eventRows();$('rightsAdd').disabled=rs.length>=8;rs.forEach(r=>r.querySelector('[data-event-remove]').disabled=false);$('rightsEventCount').textContent=`${rs.length} / 8 event records · entered dates only, no inferred deadline`;let es;try{es=sortRecordedEvents(events());}catch(error){$('rightsTimeline').innerHTML='<li><strong>Check the entered dates</strong><small>The previous timeline is cleared until all dates are valid.</small></li>';$('rightsStatus').textContent=error.message;return false;}$('rightsTimeline').innerHTML=es.map(e=>`<li><span>${e.date||'Date not established'}</span><strong>${EVENT_TYPES[e.type]}</strong><small>${evidence[e.evidence]}</small></li>`).join('')||'<li><strong>No recorded events yet</strong><small>Add actual records when useful; dates are optional.</small></li>';return true;}
function addEvent(){const id=++serial,row=document.createElement('fieldset');row.className='finance-debt-row';row.dataset.recordEvent=String(id);row.innerHTML=`<legend>Actual event record</legend><label for="recordType${id}">Event type</label><select id="recordType${id}" data-event-type>${Object.entries(EVENT_TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><label for="recordDate${id}">Actual date · optional</label><input id="recordDate${id}" data-event-date type="date" min="1900-01-01" max="2100-12-31"><label for="recordEvidence${id}">Evidence status · not legal validity</label><select id="recordEvidence${id}" data-event-evidence>${Object.entries(evidence).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><button type="button" class="text-button" data-event-remove>Remove event</button>`;$('rightsEvents').append(row);renderMap();}
function progress(){const cs=[...$('rightsChecks').querySelectorAll('input')],done=cs.filter(c=>c.checked).length;$('rightsProgress').textContent=`${done} / ${cs.length} preparation items reviewed`;$('rightsMeter').value=done;$('rightsMeter').max=cs.length;}
export function setRightsRoute(key='records'){if(!$('rightsTopic'))return;route=RIGHTS_ROUTES[key]?key:'records';const r=RIGHTS_ROUTES[route];$('rightsGroup').value=r.group;$('rightsTopic').innerHTML=Object.entries(RIGHTS_ROUTES).filter(([,v])=>v.group===r.group).map(([k,v])=>`<option value="${k}">${v.title}</option>`).join('');$('rightsTopic').value=route;$('rightsRouteTitle').textContent=r.title;$('rightsIntro').textContent=r.intro;$('rightsChecks').innerHTML=r.checks.map((c,i)=>`<label class="check"><input type="checkbox" id="rightsCheck${i}"><span>${esc(c)}</span></label>`).join('');$('rightsNext').textContent=r.next;const anchor=r.section.startsWith('תוספת_')?r.section:'סעיף_'+r.section;$('rightsLaw').href='#ordinance/'+encodeURIComponent(anchor);$('rightsLaw').textContent=r.section.startsWith('תוספת_')?'Read the schedule →':'Read section '+r.section+' →';$('rightsEvents').replaceChildren();renderMap();progress();$('rightsStatus').textContent='Route changed. Preparation ticks and event records cleared.';$('rightsLocality').hidden=route!=='locality';$('rightsTaiwan').hidden=route!=='territory';$('rightsBusinessOmission').hidden=route!=='business-omission';$('rightsAdministrativeFine').hidden=route!=='administrative-fine';$('rightsAttendanceOrder').hidden=route!=='attendance-order';$('rightsIncomeFineIndexation').hidden=route!=='income-fine-indexation';$('rightsCompoundingPayment').hidden=route!=='compounding-amount';$('rightsIncomeEvidence').hidden=route!=='income-evidence';$('rightsProsecutionTime').hidden=route!=='prosecution-time';$('rightsTaxBail').hidden=route!=='tax-bail';$('rightsTaxRounding').hidden=route!=='tax-rounding';$('rightsBookkeeping').hidden=route!=='bookkeeping-restrictions';$('rightsOffenceResponsibility').hidden=route!=='responsibility';$('rightsTaxInformation').hidden=route!=='privacy';$('rightsRecreationPay').hidden=route!=='recreation';$('rightsRefundRepresentation').hidden=route!=='representation';$('rightsTaiwanEmployment').hidden=route!=='territory';$('rightsBlockedIncome').hidden=route!=='blocked';$('rightsForms').href='#forms/'+(r.group==='offences'?'offences':r.group==='administration'?'administration':route==='trustform'?'trusts':route==='locality'?'locality':'foreign-credit');}
export function bindRightsWorkspace(){const e=document.createElement('details');e.id='rightsWorkspace';e.className='explainer';e.innerHTML=`<summary><div><span class="eyebrow">OFFENCES · GENERAL PROVISIONS · SCHEDULES</span><strong>The power. The record. The actual decision.</strong></div><span>＋</span></summary><div class="finance-body"><div class="finance-hero"><div><span class="eyebrow">עונשין · סודיות · סמכויות · תוספות</span><h3 id="rightsTitle" tabindex="-1">Know which question<br>the record can answer.</h3><p>A tax difference, an allegation and an actual decision are different things. Follow the precise provision, preserve the evidence and keep each procedural event visible.</p></div><div class="finance-equation"><span><b>1 / Find the legal basis</b><small>Actual duty, power, year and instrument</small></span><span><b>2 / Locate the evidence</b><small>Original records, notices and real events</small></span><span><b>3 / Verify the outcome</b><small>Authorised decision and actual implementation</small></span></div></div><section class="finance-box"><div class="finance-two"><div><label for="rightsGroup">Choose an area</label><select id="rightsGroup">${Object.entries(RIGHTS_GROUPS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div><div><label for="rightsTopic">Choose the question</label><select id="rightsTopic"></select></div></div><h4 id="rightsRouteTitle"></h4><p id="rightsIntro"></p><div class="finance-grid"><div><div id="rightsChecks"></div><progress id="rightsMeter" value="0" max="3" aria-label="Preparation items reviewed"></progress><p id="rightsProgress" role="status"></p><p id="rightsNext"></p><div class="inline-actions"><a id="rightsLaw" href="#ordinance">Read the provision →</a><span id="rightsTaiwan" hidden><a href="legal/evidence/followup-historical-taiwan-agreement.pdf#page=13" target="_blank" rel="noopener">Read the employment article ↗</a> · <a href="legal/evidence/followup-historical-taiwan-gazette6861.pdf#page=38" target="_blank" rel="noopener">See the Gazette citation ↗</a></span><a id="rightsLocality" href="#year-end/work-relief/locality" hidden>Open the 2026 locality lookup →</a><a id="rightsForms" href="#forms">Find related official guidance →</a><a href="#year-end/procedure">Assessment and notice preparation →</a></div></div><aside class="finance-output"><span class="eyebrow">A MAP OF RECORDS · NOT A LEGAL OUTCOME</span><h4>Your actual-event timeline</h4><p>Optional dates and evidence categories stay in this tab. Use actual events; no deadline, guilt, immunity, privilege, filing duty or legal entitlement is inferred. Enter no names, admissions or document contents.</p><ol id="rightsTimeline" class="rights-timeline" aria-live="polite"></ol><p class="field-help">Chronological order reflects entered dates only. Undated events follow them. A copy status does not prove legal service or validity.</p></aside></div></section><section class="finance-box"><h4>Locate the event, then its evidence.</h4><p>Keep sensitive documents for the authorised official or professional destination. This optional map records only an event type, date and evidence status.</p><form id="rightsEventForm"><div id="rightsEvents"></div><button type="button" id="rightsAdd" class="button secondary">＋ Add an actual event record</button><p id="rightsEventCount" class="field-help"></p><button type="submit" class="button secondary">↓ Download my preparation and event map</button><button type="reset" class="text-button">Clear this route’s records</button></form><p id="rightsStatus" role="status" class="field-help"></p></section><details class="finance-sources"><summary>Official sources, versions and unresolved differences</summary><p><a href="legal/income-tax-ordinance-btl.pdf#page=156" target="_blank" rel="noopener">Official-hosted Ordinance · PDF 156–164 ↗</a>. All captured numbered provisions and four schedules now have scoped reading guides. That does not establish complete current legal review, all external regulations or every applicable calculation.</p><p><a href="https://www.gov.il/BlobFolder/reports/enforcment-koffer/he/Publications_koffer-committee_ransom-committees-2024.pdf#page=2" target="_blank" rel="noopener">Tax Authority · 2024 compounding introduction ↗</a> describes discretion and civil tax separately. Published cases are accepted requests only, not approval odds or a tariff. The <a href="https://www.gov.il/BlobFolder/policy/procedures-250825/he/IncomeTax_procedures-250825.pdf#page=5" target="_blank" rel="noopener">captured disclosure procedure ↗</a> closed 31 August 2026; no replacement/extension was verified. Its printed date is 2 September 2025 despite the filename. This is not a new application offer.</p><p><a href="https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_6111-2025-clarification.pdf#page=3" target="_blank" rel="noopener">6111 explanation · 2025 and onward ↗</a> and the annual service differ at exactly ₪300,000; print/barcode instructions also differ. The conditional 240B commencement order is unverified. <a href="https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-9-2004-2/he/Policy_IncomeTaxInst_hoz9-2004.pdf" target="_blank" rel="noopener">Circular 9/2004 ↗</a> explains technical currency conversion, not universal current eligibility or one spot rate.</p><p><a href="https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-140525-1/he/IncomeTax_employers-info-140525-1.pdf" target="_blank" rel="noopener">14 May 2025 recreation-pay guidance ↗</a> separates employee reduction and employer participation. It retains a 2024/126-file wording; no recurring 2026 deduction is derived. Historical lira wording in 234/240, temporary sharing dates, the PDF’s footnote correction in 235A, historical locality lists and the second-schedule Minister-set cutoff remain explicit review points.</p><p>Current criminal fines/procedure, privilege/privacy rules, treaty/order details, legal-form extension orders, current schedules applicability and comprehensive amendment/regulation/commencement reconciliation remain pending. MAS sends no data, request, consent, appointment, disclosure or payment.</p></details></div>`;$('panel-year-end').insertBefore(e,$('panel-year-end').querySelector('details'));mountBusinessOmission(e);mountAdministrativeFine(e);mountAttendanceOrder(e);mountIncomeFineIndexation(e);mountCompoundingPayment(e);mountIncomeEvidence(e);mountProsecutionTime(e);mountTaxBail(e);mountTaxRounding(e);mountBookkeepingRestrictions(e);mountOffenceResponsibility(e);mountTaxInformation(e);mountRecreationPay(e);mountRefundRepresentation(e);mountTaiwanEmployment(e);mountBlockedIncome(e);
 $('rightsGroup').addEventListener('change',()=>{setRightsRoute(Object.keys(RIGHTS_ROUTES).find(k=>RIGHTS_ROUTES[k].group===$('rightsGroup').value));history.replaceState(null,'','#year-end/rights/'+route);});$('rightsTopic').addEventListener('change',()=>{setRightsRoute($('rightsTopic').value);history.replaceState(null,'','#year-end/rights/'+route);});$('rightsChecks').addEventListener('change',progress);$('rightsAdd').addEventListener('click',addEvent);$('rightsEvents').addEventListener('change',()=>{if(renderMap())$('rightsStatus').textContent='Event map updated from entered records only.';});$('rightsEvents').addEventListener('click',event=>{const b=event.target.closest('[data-event-remove]');if(b){b.closest('[data-record-event]').remove();renderMap();}});$('rightsEventForm').addEventListener('reset',()=>{setTimeout(()=>setRightsRoute(route),0);});$('rightsEventForm').addEventListener('submit',event=>{event.preventDefault();if(!$('rightsEventForm').reportValidity())return;try{const es=sortRecordedEvents(events()),r=RIGHTS_ROUTES[route];exportRows([['MAS preparation and actual-event map','No guilt, sentence, immunity, privilege, service, filing duty, legal deadline or outcome determined'],['Route',r.title],['Framework',r.intro],...r.checks.map((s,i)=>['Preparation item',s,$('rightsCheck'+i).checked?'Reviewed':'Not reviewed']),['Next',r.next],['Entered actual date','Event category','Evidence status'],...es.map(v=>[v.date||'Not established',EVENT_TYPES[v.type],evidence[v.evidence]]),['Timing','Dates are entered records only; no actual deadline or validity is inferred'],['Section or schedule',r.section],['Source','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=156']]);$('rightsStatus').textContent='Local map downloaded. No official request, report, consent or payment submitted.';}catch(error){$('rightsStatus').textContent=error.message;}});setRightsRoute();
}
