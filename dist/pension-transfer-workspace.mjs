import {downloadBlob} from './localized-download.mjs';
import {pensionTransfer,pensionTransferCSV,pensionSeveranceElection,TRANSFER_RULES,SEVERANCE_ELECTION_SOURCES} from './pension-transfer.mjs';
const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2}).format(n),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));let result=null,serial=0;
const input=(key,label,v,type='number',required=true)=>`<label>${label}<input id="pt-${key}" type="${type}" value="${v}" ${type==='number'?'min="0" max="1000000000000" step="any" inputmode="decimal"':''} ${required?'required':''}></label>`;
const select=(key,label,options)=>`<label>${label}<select id="pt-${key}">${options.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;

const annualFields=`<section class="finance-box">
 <label class="check"><input id="pt-annualEnabled" type="checkbox"> Compare the member’s annual additional tax under §121ב</label>
 <div id="pt-annualFields" hidden>
   <div class="pt-grid">
     ${input('annualTotal','Member’s other taxable income for the year (₪)',0)}
     <div id="pt-annualCapitalFields">
       ${input('annualCapital','Of that other income, taxable income from capital sources (₪)',0)}
       ${select('annualClassification','Capital-source classification of this taxable transfer',[['unreviewed','Still under review · show the possible range'],['verified','Verified · enter the capital-source amount']])}
       <div id="pt-annualCapitalAmount">${input('annualTransferCapital','Verified capital-source part of this transfer (₪)',0)}</div>
     </div>
   </div>
   <label class="check"><input id="pt-annualVerified" type="checkbox" required> I verified the transferring member’s annual income for this year. These amounts exclude this transfer.</label>
 </div>
</section>`;

function renderAnnualAdditionalTax(result) {
 const annual=result.additionalTax;
 if (!annual) return '';
 const capital=annual.capitalReviewPending
   ? `${money(annual.minCapitalIncrement)} to ${money(annual.maxCapitalIncrement)} pending classification`
   : money(annual.maxCapitalIncrement);
 return `<section class="finance-box">
   <h4>Additional tax for the transferring member</h4>
   <dl>
     <div><dt>Taxable income before this transfer</dt><dd>${money(annual.baselineTotal)}</dd></div>
     <div><dt>Taxable income including this transfer</dt><dd>${money(annual.afterTotal)}</dd></div>
     <div><dt>Annual threshold</dt><dd>${money(annual.threshold)}</dd></div>
     <div><dt>Increase in the 3% charge</dt><dd><strong>${money(annual.generalIncrement)}</strong></dd></div>
     ${result.year>=2025?`<div><dt>Increase in the 2% capital-source charge</dt><dd><strong>${capital}</strong></dd></div>`:''}
   </dl>
   ${annual.capitalReviewPending?'<p>The range shows the change if none or all of the taxable transfer belongs to the capital-source portion.</p>':''}
   <p>The equal account deductions above cover the 20% transfer tax. This is a separate annual comparison for the transferring member.</p>
   <a href="https://www.gov.il/BlobFolder/policy/inst-05-2025/he/IncomeTax_inst-05-2025.pdf" target="_blank" rel="noopener">Tax Authority additional-tax guidance ↗</a>
 </section>`;
}

function mountSeveranceElection(section) {
 const {law,ordinance,electionForm,rule11}=SEVERANCE_ELECTION_SOURCES;
 section.querySelector('.finance-sources').insertAdjacentHTML('beforebegin',`<details class="finance-box" id="pensionSeveranceElection">
   <summary id="pensionSeveranceTitle" tabindex="-1">Divide the severance portion · Form 5</summary>
   <p>The former spouse gives Form 5 to the pension payer. It allows a single destination or a split. Once the funds have moved, §6(e)(2) makes that choice irrevocable.</p>
   <form id="pensionSeveranceForm">
     <div class="pt-grid">
       ${input('electionGross','Total severance available to allocate (₪)','')}
       ${input('electionPension','Into the existing pension account under §6(e)(1)(a) (₪)',0)}
       ${input('electionSeparate','Into a qualifying separate account under §6(e)(1)(b) (₪)',0)}
       ${input('electionDirect','Direct payment under §6(e)(1)(c) (₪)',0)}
       ${input('electionSeparateWithheld','Recorded withholding on the separate-account amount (₪)','','number',false)}
       ${input('electionDirectWithheld','Recorded withholding on the direct payment (₪)','','number',false)}
     </div>
     <p class="field-help">Use the fund’s certified figures for the amount moving into the separate account or paid in cash. Leave withholding blank if you are still waiting for the statement.</p>
     <div class="pt-grid">
       ${input('electionEligibilityDate','Date the fund learned the member could withdraw','','date')}
       ${input('electionTransferDate','Statutory pension transfer date confirmed by the fund','','date')}
       ${input('electionChoiceDate','Former spouse’s election date','','date')}
       ${input('electionReleaseDate','Actual or proposed release date (optional)','','date',false)}
     </div>
     <label class="check"><input id="pt-electionVerified" type="checkbox" required> I verified the registered judgment, the fund’s dates and balances, and the allocations on Form 5.</label>
     <button type="submit" class="primary">Check the election →</button>
   </form>
   <p id="pensionSeveranceStatus" role="status"></p>
   <div id="pensionSeveranceResult" class="finance-output" hidden></div>
   <p>Amounts transferred to the separate account or paid directly are deemed income of the member under §3(ה7)(2), with withholding under §164. See §9(7א)(ח) before treating a split amount as a retirement grant. The consent and notice provision refers to the election under §6(e)(1)(a).</p>
   <div class="inline-actions"><a href="${law}" target="_blank" rel="noopener">Pension Savings Division Law §6 ↗</a> <a href="${ordinance}" target="_blank" rel="noopener">Ordinance §3(ה7) ↗</a> <a href="${rule11}" target="_blank" rel="noopener">Regulation 11 ↗</a> <a href="${electionForm}" target="_blank" rel="noopener">Form 5 ↗</a></div>
 </details>`);
 const form=$('pensionSeveranceForm'),output=$('pensionSeveranceResult'),status=$('pensionSeveranceStatus');
 const value=key=>$('pt-'+key).value;
 const number=key=>value(key)===''?null:Number(value(key));
 form.addEventListener('input',event=>{
   output.hidden=true;
   status.textContent='';
   if (event.target.id!=='pt-electionVerified') $('pt-electionVerified').checked=false;
 });
 form.addEventListener('submit',event=>{
   event.preventDefault();
   try {
     const result=pensionSeveranceElection({
       gross:number('electionGross'),pensionAccount:number('electionPension'),separateAccount:number('electionSeparate'),
       directPayment:number('electionDirect'),separateWithheld:number('electionSeparateWithheld'),
       directWithheld:number('electionDirectWithheld'),eligibilityNoticeDate:value('electionEligibilityDate'),
       transferReferenceDate:value('electionTransferDate'),electionDate:value('electionChoiceDate'),
       releaseDate:value('electionReleaseDate'),recordsVerified:$('pt-electionVerified').checked,
     });
     const timing={
       'awaiting-date':'Compare the release date with this date when available.',
       before:'The release date is earlier than at least one of the required events.',
       'check-event-order':'The release falls on the same date. Verify that it followed all three events.',
       after:'The release date follows all three supplied dates.',
     };
     const row=(title,record)=>`<div><dt>${title}</dt><dd>${record.net===null?'Awaiting withholding record':money(record.net)}</dd></div>`;
     output.innerHTML=`<p>Latest of the three required dates · <strong>${result.latestDate}</strong>. ${timing[result.timing]}</p>
       <dl><div><dt>Gross allocation reconciled</dt><dd>${money(result.gross)}</dd></div>
       <div><dt>Existing pension account · gross allocation</dt><dd>${money(result.pensionAccount)}</dd></div>
       ${row('Separate qualifying account · net',result.separateAccount)}
       ${row('Cash to the former spouse · net',result.directPayment)}</dl>
       ${result.pensionAccount?'<p>Use the §124ג worksheet above for the existing-account portion as part of the full eligible balance pool.</p>':''}`;
     output.hidden=false;
     status.textContent='Election amounts and dates checked. Review these figures with the fund.';
   } catch (error) {
     output.hidden=true;
     status.textContent=error.message;
   }
 });
}
const checks=[['routeVerified','This is a qualified 3(ה7)(1) transfer into a new pension account under 6(a) or 6(e)(1)(a). The judgment, registration, recipient and product conditions are established. Use the separate Form 5 worksheet for §6(e)(1)(b) and (c) if they apply.'],['allBalancesVerified','All relevant funds and statutory balances have been reconciled together. No fund is omitted and no fresh ceiling is assigned to each row. Prior transfers, other judgments and remaining entitlement have been separately reviewed.'],['uniformEventVerified','One complete uniform event is covered: the supplied judgment rate applies to every listed component. No different per-fund periods, allocations or partially transferred outside balance are hidden in this pool.'],['classificationVerified','Exempt contributions/new 9A account components and their returns are classified independently. Investment provident funds and other excluded products require separate analysis; no automatic exemption is inferred from a label.'],['valuationVerified','The entered principal and signed returns reconcile to the actual section6(b)statutory balances and transfer basis. Separation-to-transfer growth, fees, later deposits and actual component records are already reconciled.'],['scopeVerified','This is a selected 20% component and preparation trail. No personal credit, expense, loss or refund is applied. Additional annual tax, actual withholding acceptance, pension rights and a transfer instruction require separate review.']];
function clear(){result=null;$('pensionTransferResult').hidden=true;$('pensionTransferPlaceholder').hidden=false;$('pensionTransferStatus').textContent='';}
function unconfirm(){for(const x of $('pensionTransferChecks').querySelectorAll('input'))x.checked=false;$('pt-reportReconciled').checked=false;$('pt-annualVerified').checked=false;}
function sync() {
 const showReport=$('pt-reportState').value==='complete';
 $('pt-reportFields').hidden=!showReport;
 for (const field of $('pt-reportFields').querySelectorAll('input')) field.disabled=!showReport;
 const annual=$('pt-annualEnabled').checked;
 const capital=annual && Number($('pt-year').value)>=2025;
 const classified=capital && $('pt-annualClassification').value==='verified';
 $('pt-annualFields').hidden=!annual;
 $('pt-annualCapitalFields').hidden=!capital;
 $('pt-annualCapitalAmount').hidden=!classified;
 for (const [key,enabled] of [
   ['annualTotal',annual],['annualVerified',annual],['annualCapital',capital],
   ['annualClassification',capital],['annualTransferCapital',classified],
 ]) $('pt-'+key).disabled=!enabled;
 $('pt-add').disabled=$('pt-rows').children.length>=12;
}
function add(v={}){const e=document.createElement('fieldset');e.className='pt-row';e.dataset.id='PT'+(++serial);e.innerHTML=`<legend>Fund / component</legend><div class="pt-grid"><label>Short alias · no account or identity number<input data-pt="label" type="text" value="${esc(v.label??'Pension component')}" maxlength="120" required></label><label>Independently established component<select data-pt="kind"><option value="ordinary">Ordinary pension component</option><option value="exempt-contributions">9A exempt contributions and their returns</option><option value="new-account">9A new-account component and its returns</option></select></label><label>Reconciled principal (₪)<input data-pt="principal" type="number" min="0" max="1000000000000" step="any" value="${v.principal??2000000}" required></label><label>Reconciled signed return (₪)<input data-pt="returnAmount" type="number" min="-1000000000000" max="1000000000000" step="any" value="${v.returnAmount??0}" required></label></div><button type="button" class="subtle" data-pt-remove>Remove component</button>`;e.querySelector('[data-pt="kind"]').value=v.kind??'ordinary';$('pt-rows').append(e);sync();}
function reset(example='default'){$('pensionTransferFields').innerHTML=`<div class="pt-grid">${select('year','Reviewed tax year',Object.keys(TRANSFER_RULES).reverse().map(year=>[year,year]))}${input('transferDate','Actual or planned transfer date (optional)','','date',false)}${select('mode','Evidence state',[['scenario','Scenario · constructed or incomplete figures'],['records','Reconciled records · not an assessment']])}${input('totalMonths','Established total accrual period · whole months',360)}${input('sharedMonths','Established shared period · whole months',288)}${input('transferPercent','Judgment transfer percentage of the total balance',40)}</div><p class="field-help">Form 159B’s period example is 30 years total and 24 years shared: 80% shared, so the transfer percentage may not exceed 40%. Enter the actual established periods and judgment rate; MAS does not choose an allocation.</p><h4>One complete balance pool</h4><p class="field-help">Add each qualified pension fund/component once. The selected event uses one uniform rate across the whole reconciled pool. Do not restart the ceiling for another fund. Principal and returns are recorded before tax deductions.</p><div id="pt-rows"></div><button type="button" class="subtle" id="pt-add">＋ Add fund / component</button><h4>The report and instruction trail</h4><div class="pt-grid">${select('reportState','Actual clearing-report evidence',[['missing','Report not supplied to the fund'],['incomplete','Incomplete / outdated / unreconciled report'],['complete','Complete, current report supplied to the fund']])}${select('instructionState','Actual assessing-officer instructions',[['none','No instructions supplied'],['supplied','Instructions supplied · reconcile their exact terms']])}</div><div id="pt-reportFields">${input('reportAmount','Qualifying savings amount on that report (₪)',2000000)}<label class="check"><input id="pt-reportReconciled" type="checkbox" required><span>The report, its relevant date, amounts and statutory balance definitions are independently reconciled. This tick does not establish fund acceptance.</span></label></div>${annualFields}`;
 $('pensionTransferChecks').innerHTML='<legend>Establish the event and its limits</legend>'+checks.map(([k,t])=>`<label class="check"><input type="checkbox" id="pt-${k}" required><span>${t}</span></label>`).join('');if(example==='below')add({principal:1600000});else if(example==='protected'){add({principal:1600000});add({label:'Protected contributions',kind:'exempt-contributions',principal:300000,returnAmount:100000});}else if(example==='full')add({principal:4000000});else add();sync();clear();}
function read(){const p={year:Number($('pt-year').value),transferDate:$('pt-transferDate').value,mode:$('pt-mode').value,totalMonths:Number($('pt-totalMonths').value),sharedMonths:Number($('pt-sharedMonths').value),transferPercent:Number($('pt-transferPercent').value),rows:[...$('pt-rows').children].map(e=>{const r={id:e.dataset.id};for(const x of e.querySelectorAll('[data-pt]'))r[x.dataset.pt]=x.type==='number'?(x.value===''?NaN:Number(x.value)):x.value;return r;}),reportState:$('pt-reportState').value,instructionState:$('pt-instructionState').value,reportAmount:Number($('pt-reportAmount').value),reportReconciled:$('pt-reportReconciled').checked};for(const[k]of checks)p[k]=$('pt-'+k).checked;
 if ($('pt-annualEnabled').checked) p.annual={
   enabled:true,baselinesVerified:$('pt-annualVerified').checked,total:Number($('pt-annualTotal').value),
   capital:Number($('pt-annualCapital').value),capitalClassification:$('pt-annualClassification').value,
   transferCapital:Number($('pt-annualTransferCapital').value),
 };
 return p;}
const preparation={
  'historical-instructions-review':['Review the historical withholding documents','Use the fund’s statement and any assessing-officer instruction for the transfer date. The linked fund procedure is dated 3 July 2024.'],
  'transfer-date-review':['Check the transfer date','Enter the date to see whether the worksheet can use the procedure described in the Tax Authority’s 3 July 2024 instructions.'],
  'fund-evidence-review':['Fund evidence review','The supplied current report amount matches the modeled accumulated balance and does not exceed the ceiling. The July 2024 instructions describe a fund-level no-withholding route subject to the actual conditions and fund checks. This is not an exemption certificate.'],'assessing-officer-review':['Prepare the assessing-officer route','A missing/incomplete report or an amount above the ceiling needs the actual instruction process. Gather the judgment, complete clearing report, any appointed actuary’s opinion and fund certificates; above-ceiling cases also need the full-products report and separation-date certificates.'],'reconcile-report-bases':['Reconcile the report and tax bases','The supplied complete report amount differs from the modeled accumulated balance. Resolve the dates, definitions and excluded components before relying on the numerical or procedural comparison.'],'reconcile-officer-instruction':['Read the actual officer instructions','The model does not parse, validate or override an instruction. Compare its exact funds, components, dates, exemption and withholding terms with these inputs and retain the original.']};
function render(r){result=r;$('pensionTransferPlaceholder').hidden=true;$('pensionTransferResult').hidden=false;const [title,text]=preparation[r.preparation];$('pensionTransferResult').innerHTML=`<span class="eyebrow">3(ה7) ·9(17א) ·124ג / ${r.mode==='scenario'?'CONSTRUCTED / INCOMPLETE SCENARIO':'SUPPLIED RECONCILED RECORDS'}</span><h3>${money(r.baseTax)}</h3><p>Selected 20% tax component on the taxable transfer. The income is attributed to the transferring member; this modeled base charge is deducted equally from both sides.</p><div class="pt-summary"><div><span>Gross transfer</span><strong>${money(r.grossTransfer)}</strong></div><div><span>Modeled exempt transfer</span><strong>${money(r.exempt)}</strong></div><div><span>Modeled taxable transfer</span><strong>${money(r.taxable)}</strong></div></div><ol class="pt-steps"><li><b>Build the accumulated balance</b><p>${money(r.totalBalance)} total − ${money(r.excludedBalance)} independently classified exclusions = <strong>${money(r.accumulatedBalance)}</strong>.</p></li><li><b>Use one shared ceiling</b><p>${money(r.pensionCeiling)} × ${r.multiplier} = ${money(r.ceiling)}.<br>Accumulated balance above that ceiling: <strong>${money(r.excess)}</strong>.</p></li><li><b>Apply the transfer exemption</b><p>Gross transfer less that excess, floored at zero: <strong>${money(r.exempt)}</strong> exempt.<br>The remaining ${money(r.taxable)} × 20% = ${money(r.baseTax)}.</p></li></ol><div class="pt-accounts"><article><span class="eyebrow">TRANSFERRING MEMBER</span><h4>${money(r.memberAfterBaseTax)}</h4><p>Balance remaining after this transfer and this half of the 20% component.</p><p>Half of base tax: <b>${money(r.memberHalf)}</b></p></article><article><span class="eyebrow">FORMER SPOUSE</span><h4>${money(r.recipientAfterBaseTax)}</h4><p>Transfer remaining after this half of the 20% component.</p><p>Half of base tax: <b>${money(r.recipientHalf)}</b></p></article></div><p>These balances are before any separate annual additional tax, other charges or actual institution adjustments. A 20% tax on the taxable portion is not a 20% deduction from each side.</p><details><summary>Inspect proportional component allocation and continuity records</summary><p>Section 9(17א)(c) allocates the exemption by each component’s share of the total balance. The selected uniform event keeps transfer proportions aligned. Recorded principal/return figures below are before withholding, not certified post-tax basis or a newly recognized loss.</p>${r.components.map(x=>`<article class="pt-component"><b>${esc(x.label)}</b><p>Balance ${money(x.balance)} · transfer ${money(x.grossTransfer)}<br>Allocated exemption ${money(x.exempt)} · taxable ${money(x.taxable)}<br>Transferred principal ${money(x.transferredPrincipal)} · signed return ${money(x.transferredReturn)}<br>Selected tax ${money(x.baseTax)} · half per side ${money(x.memberHalf)}</p></article>`).join('')}</details><section class="pt-evidence"><span class="eyebrow">PREPARATION, NOT AN APPROVAL</span><h4>${title}</h4><p>${text}</p><p>Report: ${r.reportState}${r.reportAmount===null?'':' · qualifying amount '+money(r.reportAmount)}. Officer instructions: ${r.instructionState}.</p><details><summary>Compare the fallback withholding illustration</summary><p>The 3 July 2024 instructions describe withholding at the §124ג rate when the required report or instructions are missing. Applying that rate to the full transfer gives an illustration of <b>${money(r.fallback.tax)}</b>, or ${money(r.fallback.memberHalf)} from each side. This illustration does not determine actual withholding where an instruction applies.</p><p>Difference from the modeled exemption-based component: ${money(r.fallback.differenceFromModeledBaseTax)}. That difference is <b>not an approved refund</b>, and missing evidence does not erase an independently established statutory exemption.</p></details>${r.reporting?`<p><strong>${r.year} Form 1301 · Item ${r.reporting.item} · Fields ${r.reporting.fields}</strong><br>Taxable transfer to review: ${money(r.reporting.taxableForReview)}. Use the column that applies to the transferring member’s return.</p><p><a href="${r.reporting.formUrl}" target="_blank" rel="noopener">Open the matching Form 1301 ↗</a></p>`:'<p>Choose the return form for your filing year when it is available.</p>'}<a href="#forms/pension-transfer">Find Form 159B and preparation records →</a></section>${renderAnnualAdditionalTax(r)}<p>Future pension taxation, recognized-contribution basis, investment provident products, rights accrual, different fund periods, repeated/partial transfers, comprehensive legal and regulatory history remain separate.</p><button type="button" class="subtle" id="pt-export">Export the transfer trail ↓</button>`;$('pensionTransferResult').focus({preventScroll:true});$('pensionTransferResult').scrollIntoView({behavior:'instant',block:'start'});$('pensionTransferStatus').textContent='Selected component and evidence route calculated. No transfer, withholding instruction or refund was made.';}
export function bindPensionTransferWorkspace(){const e=document.createElement('details');e.id='pensionTransferWorkspace';e.className='explainer';e.innerHTML=`<summary><div><span class="eyebrow">PENSION AFTER SEPARATION /3(ה7) ·9(17א) ·124ג</span><strong>One transfer. Two account balances.</strong></div><span>＋</span></summary><div class="finance-body"><div class="finance-hero"><div><span class="eyebrow">חלוקת חיסכון פנסיוני · בני זוג שנפרדו</span><h3 id="pensionTransferTitle" tabindex="-1">Shared savings.<br>A tax trail for both sides.</h3><p>Keep the accumulated balance, the transferred amount and the tax split separate. The same ceiling supports one complete calculation across the relevant funds.</p><p><a href="#year-end/pension-transfer/severance">Check the severance election on Form 5 →</a></p></div><div class="finance-equation"><span><b>₪1,697,400</b><small>Shared ceiling for a 2024–2026 transfer. For 2023, the ceiling is ₪1,641,600.</small></span><span><b>20% · fixed base rate</b><small>Only the taxable transfer enters this component. The modeled charge is split equally.</small></span></div></div><div class="inline-actions pt-examples"><button type="button" class="subtle" data-pt-example="default">Above-ceiling scenario</button><button type="button" class="subtle" data-pt-example="below">Below-ceiling scenario</button><button type="button" class="subtle" data-pt-example="protected">Protected-component scenario</button></div><form id="pensionTransferForm"><div id="pensionTransferFields"></div><fieldset id="pensionTransferChecks"></fieldset><div class="inline-actions"><button type="submit" class="primary">Trace the pension transfer →</button><button type="reset" class="subtle">Reset transfer inputs</button></div><p id="pensionTransferStatus" role="status"></p></form><div class="finance-output" id="pensionTransferPlaceholder"><span class="eyebrow">A CONSTRUCTED 2024–2026 EXAMPLE</span><h4>₪2 million accumulated.<br>₪800,000 transferred.</h4><p>At a 40% transfer fraction, the accumulated balance exceeds the shared ceiling by ₪302,600. That excess leaves ₪497,400 exempt and ₪302,600 taxable—not a new ₪1,697,400 exemption for every row. The selected tax is ₪60,520, divided ₪30,260 to each side.</p></div><div class="finance-output" id="pensionTransferResult" tabindex="-1" hidden></div><details class="finance-sources"><summary>Read the law, instructions and actual Form 159B</summary><p><a href="#ordinance/סעיף_3">3(ה7): income belongs to the transferring member →</a> · <a href="#ordinance/סעיף_9">9(17א): exemption, definitions and proportional components →</a> · <a href="#ordinance/סעיף_124ג">124ג: fixed rate and restricted relief →</a></p><p><a href="./legal/pension-transfer-instructions2024.pdf#page=1" target="_blank" rel="noopener">Authority instructions, 3 July 2024 · PDF1–3/5 ↗</a> explain the tax, equal deductions, report/assessing-officer routes and required records. <a href="./legal/pension-transfer-form159b.pdf#page=2" target="_blank" rel="noopener">Form 159B, June 2024 · PDF2 ↗</a> explains the periods and the30/24year example. These are preparation sources, not a submitted request or fund acceptance.</p><p><a href="./legal/evidence/deposit-annual2025.pdf#page=45" target="_blank" rel="noopener">Authority 2025 guide · PDF45 / printed43 ↗</a> states 20% on the taxable amount after 9(17א) and refers to 338/288. The older 2024 instructions’ abbreviated accumulated-balance description is not a substitute for the fuller retained statutory exclusions, including investment savings/new-account amounts and their returns. Those product-specific transfers remain outside this selected pension event.</p><p>The model uses independently established section 6(b) values; it does not calculate separation-date returns, decide the judgment, validate a clearing report, transfer funds or choose a severance election. Exempt-contribution/new-account principal and return continuity are recorded before withholding. Actual allocations, future pension taxation and historical or regulatory questions require separate review.</p><p><a href="#year-end/retirement">Pension exemption basket →</a> · <a href="#year-end/severance">Separate severance and allocation →</a> · <a href="#forms/pension-transfer">Form and service finder →</a></p></details></div>`;$('specialRateWorkspace').insertAdjacentElement('afterend',e);reset();mountSeveranceElection(e);
 e.addEventListener('input',event=>{if(!event.target.closest('#pensionTransferForm'))return;clear();if(!event.target.closest('#pensionTransferChecks')&&!['pt-reportReconciled','pt-annualVerified'].includes(event.target.id))unconfirm();sync();});e.addEventListener('click',event=>{const ex=event.target.closest('[data-pt-example]');if(ex)reset(ex.dataset.ptExample);if(event.target.id==='pt-add'){add({principal:0});clear();unconfirm();}const remove=event.target.closest('[data-pt-remove]');if(remove){remove.closest('.pt-row').remove();clear();unconfirm();sync();}});$('pensionTransferForm').addEventListener('reset',()=>setTimeout(()=>reset(),0));$('pensionTransferForm').addEventListener('submit',event=>{event.preventDefault();try{render(pensionTransfer(read()));}catch(error){clear();$('pensionTransferStatus').textContent=error.message;}});$('pensionTransferResult').addEventListener('click',event=>{if(event.target.id==='pt-export'&&result){const u=URL.createObjectURL(downloadBlob([pensionTransferCSV(result)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=`MAS-${result.year}-pension-transfer.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});
}
