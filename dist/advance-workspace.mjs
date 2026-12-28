import {downloadBlob} from './localized-download.mjs';
import {advanceOffsetPlan,advanceCertificateReview,ownerPaymentAdvanceReduction,ADVANCE_EXAMPLES} from './advances.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const GUIDE='https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=119';
let current=null,example=null,serial=0;
const certificateWorksheet=`<details class="advance-rate-helper">
 <summary>Check withholding certificates for one advance notice</summary>
 <p>For a 2026 notice, the Tax Authority guide uses withholding through the end of the month before payment. Amendment 118 deleted that cutoff from §177(a) after the Finance Committee discussed aligning the wording with the related rule for excess-expense advances. The worksheet shows the result under the guide and flags payment-month entries for review.</p>
 <p>Use the same alias wherever the same withholding entry appears. An annual certificate can cover several entries. Use the actual withholding date for each entry, and keep certificate numbers and tax identifiers in your own records.</p>
 <form>
  <label>Payment month on the notice<input type="month" name="paymentMonth" min="2026-01" max="2026-12" required></label>
  <label>Advance remaining before these entries (₪, optional)<input type="number" name="remainingAdvance" min="0" max="1000000000" step="0.01" inputmode="decimal"></label>
  <p class="field-help">To preview the cap, enter the current advance after other verified offsets, before the entries below. Leave the amount blank to review the entries only.</p>
  <div data-certificate-entries></div>
  <div class="inline-actions"><button type="button" class="subtle" data-certificate-add>Add a withholding entry</button><button type="submit" class="button secondary">Check the available amounts →</button></div>
  <p data-certificate-status role="status"></p>
 </form>
 <section data-certificate-result class="card advance-result" aria-live="polite" hidden></section>
 <p><a href="${GUIDE}" target="_blank" rel="noopener">Tax Authority offset guidance ↗</a> · <a href="./legal/evidence/followup-historical-a118.pdf#page=1" target="_blank" rel="noopener">Read Amendment 118 ↗</a> · <a href="https://oknesset.org/meetings/2/0/2056956.html" target="_blank" rel="noopener">Finance Committee transcript ↗</a> · <a href="https://www.gov.il/he/service/itc806" target="_blank" rel="noopener">Official certificate service ↗</a></p>
</details>`;

function bindOwnerPaymentCheck(){
 const panel=document.createElement('details');
 panel.className='advance-rate-helper';
 panel.innerHTML=`<summary>Company advances after withholding on a controlling shareholder payment</summary>
  <p>Section 175(d) reduces the company’s advance by qualifying tax the company withheld under §164. Check the §32(9) controlling-shareholder definition and the type of payment under §18(b). Ordinary monthly salary and expense reimbursements are outside this adjustment.</p>
  <form>
   <label>Actual payment date<input type="date" name="paidOn" min="2026-01-01" max="2026-12-31" required></label>
   <label>Company advance remaining before this reduction (₪)<input type="number" name="advance" min="0" max="1000000000" step="0.01" required></label>
   <label>Qualifying tax withheld and still unused (₪)<input type="number" name="unusedWithholding" min="0" max="1000000000" step="0.01" required></label>
   <label class="check"><input type="checkbox" name="paymentVerified"><span>I verified the payment, controlling-shareholder status, §164 withholding and the company’s notice for this advance.</span></label>
   <label class="check"><input type="checkbox" name="reportingVerified"><span>The company remitted the tax and filed the required withholding report with accurate recipient details under §32א(a).</span></label>
   <button type="submit" class="button secondary">Check this advance reduction</button>
   <div data-owner-advance-result role="status" aria-live="polite"></div>
  </form>
  <p>If the company relies on a §32א(b) exception, check the assessing officer’s decision and the amount actually available under §175(d). Use the notice to confirm how any amount above the current advance is handled.</p>
  <p><a href="./legal/income-tax-ordinance-btl.pdf#page=144">Read §175(c)–(d)</a> · <a href="./legal/income-tax-ordinance-btl.pdf#page=42">Read §32א</a> · <a href="https://www.gov.il/BlobFolder/policy/professional-directives-090226-1/he/IncomeTax_professional-directives-090226-1.pdf#page=3">Tax Authority Circular 03/2026</a></p>`;
 $('advanceForm').before(panel);
 const form=panel.querySelector('form'),result=panel.querySelector('[data-owner-advance-result]');
 form.addEventListener('input',event=>{
  if(event.target.type!=='checkbox'){
   form.elements.paymentVerified.checked=false;
   form.elements.reportingVerified.checked=false;
  }
  result.textContent='';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const {paidOn,advance,unusedWithholding,paymentVerified,reportingVerified}=form.elements;
  try{
   const check=ownerPaymentAdvanceReduction({paidOn:paidOn.value,advance:advance.valueAsNumber,
    unusedWithholding:unusedWithholding.valueAsNumber,paymentVerified:paymentVerified.checked,reportingVerified:reportingVerified.checked});
   result.textContent=check
    ? `Reduction for this advance ${fmt(check.applied)}. Advance after this reduction ${fmt(check.remainingAdvance)}.`+
      (check.excessForReview ? ` Verify the treatment of the remaining ${fmt(check.excessForReview)} separately.` : '')
    : 'Enter the payment date in 2026 and confirm the payment and reporting records.';
  }catch(error){result.textContent=error.message;}
 });
}
function bindCertificateWorksheet(){
 const holder=document.createElement('div');
 holder.innerHTML=certificateWorksheet;
 $('advanceForm').before(holder);
 const form=holder.querySelector('form'),entries=form.querySelector('[data-certificate-entries]'),add=form.querySelector('[data-certificate-add]');
 const result=holder.querySelector('[data-certificate-result]'),status=form.querySelector('[data-certificate-status]');
 function clearResult(){result.hidden=true;status.textContent='';}
 function addEntry(){
  const row=document.createElement('fieldset');
  row.className='advance-period-inputs';
  row.innerHTML=`<legend>Withholding entry</legend>
   <label>Short alias<input name="alias" maxlength="80" required></label>
   <label>Source<select name="kind"><option value="business">Domestic business withholding</option><option value="salary">Salary withholding</option><option value="foreign">Foreign tax</option><option value="other">Other or unresolved</option></select></label>
   <label>Date the tax was withheld<input name="withheldOn" type="date" required></label>
   <label>Tax withheld on this entry (₪)<input name="tax" type="number" min="0" max="1000000000" step="0.01" required></label>
   <label>Already used or included elsewhere in this advance reconciliation (₪)<input name="used" type="number" min="0" max="1000000000" step="0.01" value="0" required></label>
   <label>Written certificate for this withholding?<select name="evidence"><option value="no">Missing or unverified</option><option value="yes">Yes, verified</option></select></label>
   <label>Same taxpayer and income covered by this advance?<select name="coveredIncome"><option value="unknown">Still to verify</option><option value="yes">Yes, verified</option><option value="no">No</option></select></label>
   <button type="button" class="subtle">Remove withholding entry</button>`;
  row.querySelector('button').addEventListener('click',()=>{row.remove();add.disabled=false;clearResult();add.focus();});
  entries.append(row);
  add.disabled=entries.childElementCount>=24;
  return row;
 }
 add.addEventListener('click',()=>{clearResult();addEntry().querySelector('input').focus();});
 form.addEventListener('input',clearResult);
 form.addEventListener('submit',event=>{
  event.preventDefault();clearResult();
  try{
   const records=[...entries.children].map(row=>{
    const get=name=>row.querySelector('[name='+name+']');
    return {alias:get('alias').value,kind:get('kind').value,withheldOn:get('withheldOn').value,tax:get('tax').valueAsNumber,
     used:get('used').valueAsNumber,evidence:get('evidence').value,coveredIncome:get('coveredIncome').value};
   });
   const {paymentMonth,remainingAdvance}=form.elements;
   const r=advanceCertificateReview({paymentMonth:paymentMonth.value,records,remainingAdvance:remainingAdvance.value===''?null:remainingAdvance.valueAsNumber});
   const labels={eligible:'Available under the guide before applying the demand', 'outside-scope':'Use the rules for this source',
    'wrong-year':'Withholding belongs to another tax year','cutoff-review':'Payment-month withholding · verify the applicable cutoff','later-month':'Withholding falls in a later month',
    'missing-evidence':'Written evidence missing','income-unconfirmed':'Same taxpayer and income have not been verified','already-used':'Entire amount already included'};
   result.replaceChildren();
   const heading=document.createElement('h4'),description=document.createElement('p'),list=document.createElement('ul');
   heading.textContent=r.available===null?'Resolve conflicting copies':fmt(r.available)+' available under the guide’s cutoff';
   description.textContent=r.available===null?'Check these repeated aliases against the underlying records: '+r.conflicts.join(', ')+'.':
    'Duplicate copies skipped: '+r.duplicateCopies+'. Enter the resulting eligible amount in the appropriate advance period once. Leave any amount already in the opening balance out of the new period.';
   for(const row of r.rows){
    const item=document.createElement('li');
    item.textContent=row.alias+' · '+labels[row.status]+(['eligible','cutoff-review'].includes(row.status)?' · '+fmt(row.unused):'');
    list.append(item);
   }
   result.append(heading,description);
   if(r.offset){
    const totals=document.createElement('dl');
    totals.className='advance-totals';
    for(const [label,amount] of [['Offset against this advance',r.offset.applied],['Unused for later eligible advances',r.offset.unused],['Advance after these entries',r.offset.remainingAdvance]]){
     const item=document.createElement('div'),term=document.createElement('dt'),value=document.createElement('dd');
     term.textContent=label;value.textContent=fmt(amount);item.append(term,value);totals.append(item);
    }
    result.append(totals);
   }
   if(r.currentMonthForReview){
    const pending=document.createElement('p');
    pending.textContent=fmt(r.currentMonthForReview)+' withheld during the payment month needs cutoff review before use.';
    result.append(pending);
   }
   if(r.available!==null)result.append(list);
   result.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
 addEntry();
}
function addPeriod(values={}){const n=++serial,row=document.createElement('div');row.className='advance-period';row.innerHTML=`<div class="advance-period-title"><strong>Period <span data-advance-number></span></strong><span>Verified notice order</span></div><div class="advance-period-inputs"><div data-advance-percent class="advance-percent-fields"><div><label for="advanceBase${n}">Verified turnover base (₪)</label><input id="advanceBase${n}" data-advance-base type="number" min="0" max="1000000000" step="any" inputmode="decimal"></div><div><label for="advanceRate${n}">Demand rate (%)</label><input id="advanceRate${n}" data-advance-rate type="number" min="0" max="100" step="any" inputmode="decimal"></div></div><div data-advance-fixed hidden><label for="advanceFixed${n}">Verified fixed advance (₪)</label><input id="advanceFixed${n}" data-advance-amount type="number" min="0" max="1000000000" step="any" inputmode="decimal"></div><div><label for="advanceWithheld${n}">New eligible non-salary withholding (₪)</label><input id="advanceWithheld${n}" data-advance-withheld type="number" min="0" max="1000000000" step="any" required inputmode="decimal"></div></div>`;
 for(const [field,key] of [['base','base'],['rate','rate'],['amount','advance'],['withheld','newWithholding']])row.querySelector(`[data-advance-${field}]`).value=values[key]??0;$('advancePeriods').append(row);sync();}
function sync(){const fixed=$('advanceMode').value==='fixed',rows=[...document.querySelectorAll('.advance-period')];rows.forEach((row,i)=>{row.querySelector('[data-advance-number]').textContent=String(i+1);row.querySelector('[data-advance-percent]').hidden=fixed;row.querySelector('[data-advance-fixed]').hidden=!fixed;for(const key of ['base','rate']){const e=row.querySelector(`[data-advance-${key}]`);e.required=!fixed;e.disabled=fixed;}const a=row.querySelector('[data-advance-amount]');a.required=fixed;a.disabled=!fixed;});$('advanceRateHelper').hidden=fixed;$('advanceFillRate').disabled=fixed;$('addAdvancePeriod').disabled=rows.length>=12;$('removeAdvancePeriod').disabled=rows.length<=1;$('advancePeriodCount').textContent=`${rows.length} / 12 periods`;}
function clear(){current=null;$('advanceResult').hidden=true;$('advancePlaceholder').hidden=false;$('advanceStatus').textContent='Review the records and confirm the scope. Earlier figures and download are cleared.';}
function mark(){document.querySelectorAll('[data-advance-example]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.advanceExample===example)));}
function params(){return {mode:$('advanceMode').value,openingWithholding:Number($('advanceOpening').value),scopeVerified:$('advanceScope').checked,periods:[...document.querySelectorAll('.advance-period')].map(row=>{const n=key=>{const v=row.querySelector(`[data-advance-${key}]`).value;return v===''?NaN:Number(v);};return {base:n('base'),rate:n('rate'),advance:n('amount'),newWithholding:n('withheld')};})};}
function render(){const r=advanceOffsetPlan(params());current=r;
 $('advanceResult').innerHTML=`<div class="advance-result-heading"><div><span class="eyebrow">${example?'CONSTRUCTED ILLUSTRATION · NOT A PUBLISHED CASE':'VERIFIED-INPUT ILLUSTRATION · 2026'}</span><h4 tabindex="-1">Trace each advance and unused balance.</h4></div><span class="chip">${r.rows.length} ordered periods</span></div><div class="advance-totals"><div><span>Entered advances before offsets</span><strong>${fmt(r.grossTotal)}</strong></div><div><span>Eligible withholding used</span><strong>${fmt(r.offsetTotal)}</strong></div><div><span>Modeled advance cash component</span><strong>${fmt(r.cashTotal)}</strong></div></div><p class="advance-result-caption">This calculates each entered advance before reconciling cash already paid, interest or other adjustments. It does not establish an outstanding debt or tell you to make another payment.</p><div class="advance-carry-summary"><div><span>Unused eligible withholding after these periods</span><strong>${fmt(r.closingWithholding)}</strong></div><p>This may reduce later eligible advances in the same year. Its treatment in an annual assessment or another tax year requires separate verification; MAS calculates no refund.</p></div><div class="advance-flow-legend"><span><i></i>Withholding used</span><span><b></b>Advance cash component</span></div><div class="advance-flow">${r.rows.map(p=>`<article><div class="advance-flow-heading"><h5>Period ${p.period}</h5><span>Before offsets ${fmt(p.gross)}</span></div><div class="advance-flow-track" role="img" aria-label="Period ${p.period}: withholding used ${fmt(p.offset)}, cash component ${fmt(p.cash)}"><i style="width:${p.gross?p.offset/p.gross*100:0}%"></i><b style="width:${p.gross?p.cash/p.gross*100:0}%"></b></div><dl><div><dt>Unused balance coming in</dt><dd>${fmt(p.openingWithholding)}</dd></div><div><dt>New eligible withholding entered once</dt><dd>+ ${fmt(p.newWithholding)}</dd></div><div><dt>Offset used against this advance</dt><dd>− ${fmt(p.offset)}</dd></div><div><dt>Cash component of this advance</dt><dd>${fmt(p.cash)}</dd></div></dl><div class="advance-period-carry"><span>Unused balance going forward</span><strong>${fmt(p.closingWithholding)}</strong></div></article>`).join('')}</div><p class="field-help">Rows display cents independently; the export includes unrounded arithmetic and exact entered rates. The opening balance and each new withholding input must already meet the permitted-year, income, certificate and timing conditions. A later deduction is not applied backward to an earlier advance.</p><div class="inline-actions"><button type="button" class="button secondary" id="downloadAdvances">↓ Download this worksheet</button><a href="${GUIDE}" target="_blank" rel="noopener">Inspect the official offset guidance ↗</a></div>`;
 $('advancePlaceholder').hidden=true;$('advanceResult').hidden=false;$('advanceStatus').textContent='Component calculated within the confirmed scope. No demand, filing, payment or final-tax position has been approved.';$('advanceResult').querySelector('h4').focus({preventScroll:true});$('advanceResult').scrollIntoView({behavior:'instant',block:'start'});
}
function download(){if(!current)return;const r=current,rows=[['MAS advance-offset worksheet',2026],['Mode',r.mode],['Constructed example',example??'none'],['Opening unused eligible same-year withholding',String(r.openingWithholding)],['Gross advances · unrounded',String(r.grossTotal)],['Withholding used · unrounded',String(r.offsetTotal)],['Advance cash component · unrounded',String(r.cashTotal)],['Closing unused withholding · unrounded',String(r.closingWithholding)],['Scope','One verified 2026 individual advance file; verified demand/base/rate; written eligible non-salary domestic withholding in permitted order and periods, entered only once. No salary withholding, foreign taxes, prior-year or previously used amounts, corporate excess-expense advances or estate-specific calculation.'],['Payment distinction','Cash component is not outstanding debt: cash already paid, interest, other adjustments and official postings are not reconciled here.'],[],['Period','Base · unrounded input','Rate (%) · full input precision','Gross advance · unrounded','Opening withholding','New eligible withholding','Offset used','Advance cash component','Closing withholding'],...r.rows.map(p=>[p.period,p.base===null?'not used':String(p.base),p.rate===null?'not used':String(p.rate),String(p.gross),String(p.openingWithholding),String(p.newWithholding),String(p.offset),String(p.cash),String(p.closingWithholding)]),[],['Rounding','Unrounded numeric arithmetic is retained as text; displayed rows round independently to cents.'],['Timing','Input eligibility/cutoffs are verified outside MAS. Period order does not calculate due dates.'],['Final tax / refund','Neither is calculated or approved.'],['Official guide',GUIDE],['Official advances service','https://www.gov.il/he/service/itc-payment-online-incometax'],['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=144'],['No submission','MAS submits no filing, payment, approval or variation request.']];const url=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='MAS-2026-advance-offsets.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export function bindAdvanceWorkspace(){bindCertificateWorksheet();bindOwnerPaymentCheck();for(let i=0;i<3;i++)addPeriod();
 $('advanceForm').addEventListener('input',event=>{if(event.target.id!=='advanceScope'){$('advanceScope').checked=false;example=null;mark();}sync();clear();});
 $('advanceForm').addEventListener('submit',event=>{event.preventDefault();try{if($('advanceForm').reportValidity())render();}catch(error){clear();$('advanceStatus').textContent=error.message;}});
 $('advanceForm').addEventListener('reset',()=>{clear();example=null;mark();$('advanceFillRate').value=5;setTimeout(()=>{$('advancePeriods').innerHTML='';for(let i=0;i<3;i++)addPeriod();sync();},0);});
 for(const [id,add] of [['addAdvancePeriod',true],['removeAdvancePeriod',false]])$(id).addEventListener('click',()=>{const rows=document.querySelectorAll('.advance-period');if(add&&rows.length<12)addPeriod();else if(!add&&rows.length>1)rows[rows.length-1].remove();$('advanceScope').checked=false;example=null;mark();sync();clear();});
 $('applyAdvanceRate').addEventListener('click',()=>{if(!$('advanceFillRate').reportValidity()||$('advanceFillRate').value==='')return;document.querySelectorAll('[data-advance-rate]').forEach(e=>e.value=$('advanceFillRate').value);$('advanceScope').checked=false;example=null;mark();clear();});
 document.querySelectorAll('[data-advance-example]').forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.advanceExample,e=ADVANCE_EXAMPLES[key];$('advanceMode').value=e.mode;$('advanceOpening').value=e.openingWithholding;$('advancePeriods').innerHTML='';e.periods.forEach(addPeriod);$('advanceScope').checked=false;sync();clear();example=key;mark();$('advanceStatus').textContent='Constructed inputs loaded. Verify the stated scope before calculating.';$('advanceForm').scrollIntoView({behavior:'instant',block:'start'});}));
 $('advanceResult').addEventListener('click',event=>{if(event.target.closest('#downloadAdvances'))download();});sync();
}
