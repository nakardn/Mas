import {downloadBlob} from './localized-download.mjs';
import {annualDepreciation,replacementDeduction,depreciationContinuity,depreciationControlReference,accessibilityDepreciationReference,citrusDepreciationCap,depreciationCSV,DEPRECIATION_RATES,DEPRECIATION_YEARS,CONTROL_RIGHTS} from './depreciation.mjs';
const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2}).format(n),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));let route='annual',result=null;
const input=(k,t,v,signed=false)=>`<label>${t}<input id="dp-${k}" type="number" min="${signed?-1e12:0}" max="1000000000000" step="any" value="${v}" required></label>`;
const check=(k,t)=>`<label class="check"><input type="checkbox" id="dp-${k}" required><span>${t}</span></label>`;
const fact=(t,n)=>`<article><span>${t}</span><b>${money(n)}</b></article>`;
function clear(){result=null;$('depResult').hidden=true;$('depPlaceholder').hidden=false;$('depStatus').textContent='';}
const controlDateLabels={
 transfer:'Standalone transfer',
 connected:'Part of or linked to one transaction',
 series:'Part of or linked to a series'
};
function updateControlDates(){
 const connection=$('depControlDate').value;
 const needsConnectedDate=connection==='connected'||connection==='series';
 $('depConnectedDateField').hidden=!needsConnectedDate;
 $('depConnectedDate').disabled=!needsConnectedDate;
 $('depConnectedDateLabel').textContent=connection==='series'?'Date of the first transaction in the series':'Date of the connected transaction';
 $('depControlDateNote').textContent=connection==='transfer'
  ?'Section 26א uses the actual transfer date for a standalone transfer.'
  :needsConnectedDate
   ?'Keep the agreements that establish the link to the transfer.'
   :'Choose a relationship to record the determining date under §26א.';
}
function resetControlDates(){
 for(const id of ['depControlDate','depActualTransferDate','depConnectedDate','depRestorationDate'])$(id).value='';
 updateControlDates();
}
function readControlDates(){
 for(const field of $('depControlRecord').querySelectorAll('input[type=date]')){
  if(!field.disabled&&field.validity.badInput)throw new RangeError('Complete or clear each date in the control and transaction records.');
 }
 const connection=$('depControlDate').value;
 const transferDate=$('depActualTransferDate').value;
 const connectedDate=$('depConnectedDate').disabled?'':$('depConnectedDate').value;
 const restorationDate=$('depRestorationDate').value;
 if(!connection&&!transferDate&&!connectedDate&&!restorationDate)return undefined;
 return {connection,transferDate,connectedDate,restorationDate};
}
function clearControlComparison(){
 $('depControlConfirmed').checked=false;
 $('depControlOutput').hidden=true;
 $('depControlOutput').replaceChildren();
}
function compareControl(event){
 event.preventDefault();
 const output=$('depControlOutput');
 try{
  const reference=depreciationControlReference({
   right:$('depControlRight').value,before:$('depControlBefore').value,after:$('depControlAfter').value,
   dates:readControlDates(),confirmed:$('depControlConfirmed').checked,
  });
  const relations={majority:'More than half',half:'Exactly half',below:'Below half'};
  const dateNotes={
   'same-day':'The records show both events on the same calendar date. Check their sequence.',
   before:'The recorded return of control is before the third anniversary.',
   on:'The recorded return of control is on the third anniversary. Confirm the applicable counting and any date-specific rule.',
   after:'The recorded return of control is after the ordinary three-year reference.',
  };
  const {record,anniversary,dateRelation}=reference;
  const format=new Intl.NumberFormat('en',{maximumFractionDigits:6});
  output.innerHTML=`${reference.percentages.length?`<h5>${CONTROL_RIGHTS[reference.right]}</h5><dl class="dp-recorded-dates">
    ${reference.percentages.map(({when,percent,relation})=>`<div><dt>${when==='before'?'Before the determining date':'After the transfer'}</dt><dd>${format.format(percent)}% · ${relations[relation]}</dd></div>`).join('')}
   </dl>`:''}
   ${record?`<dl class="dp-recorded-dates">
    <div><dt>Determining date under §26א</dt><dd>${record.determiningDate}</dd></div>
    <div><dt>Three years from actual transfer under §26(b)</dt><dd>${anniversary}</dd></div>
    ${record.controlRestored?`<div><dt>Recorded return of control</dt><dd>${record.controlRestored}</dd></div>`:''}
   </dl>`:''}${dateRelation?`<p>${dateNotes[dateRelation]}</p>`:''}
   <p>Use the rights, dates and Director’s decision together when checking whether depreciation continues under §24.</p>`;
 }catch(error){
  output.textContent=error.message;
 }
 output.hidden=false;
}
function form(example='default'){
 const selectedYear=Number($('dp-year')?.value)||DEPRECIATION_YEARS.at(-1);
 $('depAccessibilityGuide').hidden=route!=='annual';
 $('depCitrusGuide').hidden=route!=='annual';
 $('depControlGuide').hidden=route!=='continuity';
 resetControlDates();
 $('depControlComparison').reset();
 clearControlComparison();
 $('depHeading').textContent=route==='annual'?'Spread the cost. Keep the loss separate.':route==='replacement'?'Replace equipment without claiming the loss twice.':'A new owner does not always get a new depreciation basis.';
 document.querySelectorAll('[data-dp-route]').forEach(a=>{if(a.dataset.dpRoute===route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 let fields=`<div class="dp-grid"><label>Asset / source alias<input id="dp-label" maxlength="120" value="${route==='annual'?'Side-business computer':route==='replacement'?'Replacement machine':'Continuing asset'}" required></label><label>Tax year<select id="dp-year">${DEPRECIATION_YEARS.map(year=>`<option value="${year}"${year===selectedYear?' selected':''}>${year}</option>`).join('')}</select></label><label>Evidence state<select id="dp-mode"><option value="scenario">Scenario · incomplete</option><option value="records">Reconciled records</option></select></label></div><p class="field-help">Ordinary rates and selected statutory components. This allowance reduces income. Its effect on tax depends on the full return.</p>`;
 const checks=[['eligibilityVerified','The asset, taxpayer, domestic source, tax year and actual statutory conditions are established. This is not an automatic employee deduction or an eligibility decision.'],['historyVerified','Original-cost and allowance records are reconciled, including prior wear and allowances that generated losses. Amounts have not been claimed twice.']];
 if(route==='annual'){
  fields+=`<div class="dp-grid"><label>Reviewed ordinary asset category<select id="dp-category">${Object.entries(DEPRECIATION_RATES).map(([k,v])=>`<option value="${k}">${v.label} · ${v.rate}%</option>`).join('')}</select></label><label>Income source<select id="dp-source"><option value="business">Domestic business / profession</option><option value="other">Other domestic source · same-source loss route</option></select></label><label>Cost representation<select id="dp-basisMode"><option value="gross">Gross original cost · reconcile exclusions</option><option value="net">Already reconciled net depreciable basis</option></select></label>${input('cost','Gross original cost / already-net basis (₪)',12000)}${input('land','Disjoint land cost excluded (₪)',0)}${input('grant','Disjoint asset grant excluded (₪)',2000)}${input('forgivenDebt','Qualifying acquisition-loan debt forgiven (₪)',0)}${input('inputVAT','Input VAT actually deducted (₪)',0)}${input('priorAllowance','Cumulative prior allowances / relevant wear (₪)',0)}${input('sourceIncome','Same-source income before this allowance (₪)',example==='low'?1000:20000,true)}</div><p class="field-help">Exclusions must be disjoint portions of the entered cost. Debt reduction is only for the qualifying loan and five-year rule; section 3(b)(2)-taxed amounts are excepted. In already-net mode, all exclusion fields must be zero. This selected ordinary worksheet excludes land-only assets, mixed/private use, part-year use, disposals, accelerated regimes and building-specific rules.</p>`;
  checks.push(['basisVerified','I established original cost, land, grants, deducted input VAT and qualifying forgiven acquisition debt, the five-year condition and section 3(b)(2) exception. Already-net amounts are not reduced again.'],['fullYearVerified','The asset was owned and used exclusively for producing this source’s income throughout the whole reviewed tax year, with no disposal, ownership change or private/mixed use.'],['sourceVerified','The source classification and income before this asset’s allowance are established after all other expenses/allowances, without duplicating this allowance or consuming the same income twice. Prior loss offsets and foreign losses require separate ledgers.'],['rateVerified','This exact ordinary asset category and rate govern the year. I reviewed its regulatory definition and excluded any special industry, inflation, accelerated or conflicting regime.']);
 }else if(route==='replacement'){
  fields+=`<div class="dp-grid">${input('oldCost','Established section 27 old acquisition cost (₪)',100000)}${input('oldDepreciation','Total depreciation deducted on old asset (₪)',70000)}${input('saleProceeds','Amount received for old machinery / equipment (₪)',10000)}${input('newCost','Qualifying new replacement expenditure (₪)',15000)}${input('capitalLoss','Independently reconciled same-disposal capital loss before section 27 (₪)',20000)}</div><p class="field-help">Old residual = old acquisition cost − depreciation deducted − sale proceeds. The deduction is the smaller positive residual and qualifying new expenditure. Reduce the same-disposal capital loss by this deduction, down to zero. The new asset’s tax basis and depreciation require their own reconciliation.</p>`;
  checks.push(['replacementVerified','This is qualifying machinery/equipment used or formerly used in the same business/profession, actually replaced by qualifying expenditure in the selected tax year. It is not a private motor car under the statutory definition.'],['lossVerified','Old cost, depreciation, sale receipt, actual replacement expenditure and the independently calculated same-disposal capital-loss amount are established. No duplicate ordinary/capital loss is claimed.']);
 }else{
  fields+=`<div class="dp-grid"><label>Established statutory route<select id="dp-route"><option value="retained-control">24(a)/(b) · retained control and actual director decision</option><option value="reacquisition">24(a1) · seller sells and reacquires</option><option value="taxed-transfer">24(c) · taxable transfer / capital gain offset</option></select></label>${input('continuingBasis','Continuing original depreciable basis (₪)',100000)}${input('continuingPrior','Continuing cumulative prior allowances (₪)',60000)}${input('counterfactualAnnual','Established annual allowance if no sale/transfer (₪)',10000)}${input('newPrice','Actual transfer / repurchase price · context only (₪)',180000)}${input('recipientCost','24(c): recipient’s reconciled original cost (₪)',180000)}${input('taxedInflation','24(c): inflationary amount actually taxed at 10% (₪)',5000)}</div><p class="field-help" id="dp-routeHelp"></p>`;
  checks.push(['continuityVerified','The actual transaction, connected steps/determining date, control/relative attribution and governing section 24 route are independently established. This worksheet does not issue a control finding, ruling or appeal deadline.'],['routeEvidence','For retained control, the actual director decision is established. For retained-control/reacquisition arithmetic, the section 24(c) exception does not apply and the counterfactual allowance/history is established. For 24(c), actual capital-gain taxation or capital-gain offset and the inflationary reduction are established.']);
 }
 $('depFields').innerHTML=fields;$('depChecks').innerHTML='<legend>Confirm the actual facts and scope</legend>'+checks.map(([k,t])=>check(k,t)).join('');if(route==='continuity')updateContinuity();clear();
}
function bindAccessibilityReference(){
 $('depForm').closest('.dp-layout').insertAdjacentHTML('beforebegin',`<details class="dp-sources" id="depAccessibilityGuide">
  <summary>Check historical public-building accessibility depreciation · §21(c)</summary>
  <p>The rule uses a 16.5% annual rate for expenses incurred to comply with an instruction under §158ג of the Planning and Building Law. It excludes buildings completed after 31 March 1981. Check the instruction and actual completion date in the building records.</p>
  <form id="depAccessibilityForm">
   <div class="dp-grid"><label>Building completion date<input type="date" id="depAccessDate" required></label>
   ${input('accessExpense','Qualifying accessibility expense (₪)','')}${input('accessPrior','Prior depreciation on that expense (₪)','')}</div>
   <label class="check"><input type="checkbox" required id="depAccessConfirmed"><span>I verified the §158ג instruction, qualifying expenses and prior depreciation for this building.</span></label>
   <button type="submit" class="primary">Check the annual reference</button>
  </form>
  <p id="depAccessResult" role="status"></p>
  <div class="inline-actions"><a href="legal/evidence/followup-procedure-accessibility-depreciation-1981.pdf#page=1">Original Gazette ↗</a><a href="https://www.gov.il/he/pages/accessibility_process_existing_buildings?chapterindex=4">Current accessibility guidance ↗</a></div>
 </details>`);
 const output=$('depAccessResult');
 $('depAccessibilityForm').addEventListener('input',event=>{
  output.textContent='';
  if(event.target.id!=='depAccessConfirmed')$('depAccessConfirmed').checked=false;
 });
 $('depAccessibilityForm').addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const r=accessibilityDepreciationReference({completionDate:$('depAccessDate').value,expense:Number($('dp-accessExpense').value),priorAllowance:Number($('dp-accessPrior').value),confirmed:$('depAccessConfirmed').checked});
   output.textContent=`16.5% full-year amount ${money(r.fullYear)}. Remaining eligible expense ${money(r.remaining)}. Capped annual reference ${money(r.reference)}. Check the actual tax-year conditions before claiming the expense.`;
  }catch(error){output.textContent=error.message;}
 });
}
function bindCitrusCap(){
 $('depAccessibilityGuide').insertAdjacentHTML('afterend',`<details class="dp-sources" id="depCitrusGuide">
  <summary>Check the historical citrus-plantation cap · §23</summary>
  <p>For a citrus plantation, depreciation deductions and wear before 1950 are left out of the lifetime cost cap. Enter the eligible original cost excluding land, the verified history and the current allowance before applying the cap.</p>
  <form id="depCitrusForm">
   <div class="dp-grid">${input('citrusBasis','Eligible original cost excluding land (₪)','')}${input('citrusEarlier','Depreciation and wear before 1950 (₪)','')}${input('citrusFrom','Depreciation and wear from 1950 onward (₪)','')}${input('citrusAnnual','Established allowance before applying the cap (₪)','')}</div>
   <label class="check"><input type="checkbox" required id="depCitrusConfirmed"><span>I verified the plantation’s eligibility, cost, complete depreciation history and allowance before the cap.</span></label>
   <button type="submit" class="primary">Check the remaining cost</button>
  </form>
  <p id="depCitrusResult" role="status"></p>
  <div class="inline-actions"><a href="legal/evidence/followup-procedure-citrus-amendment25.pdf#page=5">Original Gazette ↗</a></div>
 </details>`);
 const output=$('depCitrusResult');
 $('depCitrusForm').addEventListener('input',event=>{
  output.textContent='';
  if(event.target.id!=='depCitrusConfirmed')$('depCitrusConfirmed').checked=false;
 });
 $('depCitrusForm').addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const r=citrusDepreciationCap({basis:Number($('dp-citrusBasis').value),earlier:Number($('dp-citrusEarlier').value),from1950:Number($('dp-citrusFrom').value),annual:Number($('dp-citrusAnnual').value),confirmed:$('depCitrusConfirmed').checked});
   output.textContent=`Before 1950, ${money(r.excludedEarlier)} is excluded from the cap. Remaining eligible cost ${money(r.remaining)}. Allowance after the cap ${money(r.allowance)}.`;
  }catch(error){output.textContent=error.message;}
 });
}
function updateContinuity(){
 const retainedControl=$('dp-route').value==='retained-control';
 $('depControlRecord').hidden=!retainedControl;
 $('depControlRecord').disabled=!retainedControl;
 $('depControlComparison').hidden=!retainedControl;
 if(!retainedControl)resetControlDates();
 clearControlComparison();
 const exception=$('dp-route').value==='taxed-transfer';for(const k of ['continuingBasis','continuingPrior','counterfactualAnnual','newPrice']){$('dp-'+k).closest('label').hidden=exception;$('dp-'+k).disabled=exception;}for(const k of ['recipientCost','taxedInflation']){$('dp-'+k).closest('label').hidden=!exception;$('dp-'+k).disabled=!exception;}$('dp-routeHelp').textContent=exception?'The 24(c) exception means the continuity rule does not apply. This branch subtracts the established inflationary amount actually taxed at 10% from recipient original cost; it does not determine a rate, a current annual allowance or eligibility.':'Continue the established depreciation position as if no transfer or sale had occurred. The transaction price does not create a depreciation uplift. The section 23 remaining-cost cap still applies. Historical pre-April 1946 and other special transition rules require separate review.';}
function read(){const p={label:$('dp-label').value,mode:$('dp-mode').value};for(const e of $('depFields').querySelectorAll('input[type=number],select'))if(!e.disabled)p[e.id.slice(3)]=e.id==='dp-year'?Number(e.value):e.type==='number'?(e.value===''?NaN:Number(e.value)):e.value;for(const e of $('depChecks').querySelectorAll('input'))p[e.id.slice(3)]=e.checked;if(route==='replacement')p.privateCar=false;if(route==='continuity'){
 Object.assign(p,{directorDecisionVerified:p.routeEvidence,noTaxExceptionVerified:p.routeEvidence,taxExceptionVerified:p.routeEvidence});
 const dates=p.route==='retained-control'?readControlDates():undefined;
 if(dates)p.controlDates=dates;
 }return p;}
function render(r){result=r;$('depPlaceholder').hidden=true;$('depResult').hidden=false;let body='';
 if(r.kind==='annual'){
  const percent=n=>r.basis.basis?100*n/r.basis.basis:0;
  body=`<h3>${money(r.allowance)}</h3><p>Current-year depreciation allowance before loss use and actual tax.</p><div class="dp-bar" role="img" aria-label="Original depreciable basis: ${money(r.priorAllowance)} prior allowances, ${money(r.allowance)} current allowance, ${money(r.closingRemaining)} remaining"><span style="width:${percent(r.priorAllowance)}%"></span><span style="width:${percent(r.allowance)}%"></span></div><div class="dp-legend"><span><i></i>Prior allowances</span><span><i class="amber"></i>This year</span><span>Unfilled: remaining basis</span></div><div class="dp-facts">${fact('Reconciled depreciable basis',r.basis.basis)}${fact('Remaining asset allowance capacity',r.closingRemaining)}${fact('Absorbed by supplied source income',r.absorbed)}${fact('Current allowance unabsorbed',r.unabsorbed)}</div><p><b>${esc(r.lossRoute)}</b>. The unabsorbed amount requires the actual loss rules and records. It is not an approved offset or refund. It is not added back to asset cost for a second depreciation claim.</p><details><summary>See the cost reconciliation and full-use schedule</summary><p>Entered cost ${money(r.basis.entered)} − disjoint exclusions ${money(r.basis.excluded)} = ${money(r.basis.basis)}. Annual ordinary amount: basis × ${r.rate}%; capped by opening remaining cost ${money(r.openingRemaining)}. Source income after this allowance: ${money(r.sourceAfterCurrent)}.</p><table><caption>Conditional schedule · future eligibility and law unverified</caption><thead><tr><th>Year</th><th>Allowance</th><th>Remaining basis</th></tr></thead><tbody>${r.schedule.map(y=>`<tr><td>${y.year}</td><td>${money(y.allowance)}</td><td>${money(y.remaining)}</td></tr>`).join('')}</tbody></table><p>${esc(r.scheduleAssumption)}</p><p><a href="legal/evidence/depreciation-regulations.pdf#page=${r.ratePage}" target="_blank" rel="noopener">Depreciation Regulations · ${esc(r.rateProvision)} ↗</a></p></details>`;
 }else if(r.kind==='replacement')body=`<h3>${money(r.deduction)}</h3><p>Selected section 27 deduction from business/professional income. This is an expense amount, not tax saved.</p><div class="dp-facts">${fact('Old cost less depreciation and proceeds',r.oldResidual)}${fact('Qualifying replacement expenditure',r.newCost)}${fact('Same-disposal capital loss reduction',r.capitalLossReduction)}${fact('Capital loss after this adjustment',r.capitalLossAfter)}</div><p>The original capital-loss figure was supplied independently. A remaining loss is subject to its actual use rules. No new-asset tax basis or approved loss use is determined here.</p>`;
 else body=r.route==='taxed-transfer'?`<h3>${money(r.adjustedOriginalCost)}</h3><p>Recipient original cost after the selected section 24(c) inflationary reduction. This is a basis component, not an annual deduction.</p><div class="dp-facts">${fact('Recipient original cost',r.recipientCost)}${fact('Inflationary component taxed at 10%',r.taxedInflation)}</div><p>No annual rate, prior-history reset or current depreciation allowance is inferred.</p>`:`<h3>${money(r.annualAllowance)}</h3><p>Continuing annual allowance, capped by remaining original cost. The actual transaction price supplies no uplift in this selected continuity calculation.</p><div class="dp-facts">${fact('Continuing depreciable basis',r.continuingBasis)}${fact('Prior allowances carried into the history',r.continuingPrior)}${fact('Actual transaction price · context',r.newPrice)}${fact('Remaining basis after current allowance',r.closingRemaining)}</div><p>Route: ${r.route==='retained-control'?'retained control with an established director decision':'seller’s reacquisition'}. The supplied counterfactual annual allowance is ${money(r.counterfactualAnnual)}; no current-source loss use or tax saving is calculated.</p>`;
 if(r.controlDates){
  const {connection,actualTransfer,determiningDate,controlRestored}=r.controlDates;
  body+=`<h4>Recorded transfer dates</h4><p>${controlDateLabels[connection]}</p><dl class="dp-recorded-dates"><div><dt>Actual transfer</dt><dd>${esc(actualTransfer)}</dd></div><div><dt>Determining date under §26א</dt><dd>${esc(determiningDate)}</dd></div>${controlRestored?`<div><dt>Return of control under §26(b)</dt><dd>${esc(controlRestored)}</dd></div>`:''}</dl><p>The three-year rule in §26(b) runs from the actual transfer. Use your records and the Director’s decision to establish how it applies.</p>`;
 }
 $('depResult').innerHTML=`<span class="eyebrow">${r.year} · ${r.mode==='scenario'?'CONSTRUCTED / INCOMPLETE SCENARIO':'SUPPLIED RECONCILED RECORDS'}</span><h4>${esc(r.label)}</h4>${body}<button id="dp-export" type="button" class="secondary">Download calculation trail · CSV</button>`;$('depStatus').textContent='Calculation updated. This selected component is not an official form, approved loss or assessment.';
}
export function bindDepreciationWorkspace(){const e=document.createElement('details');e.id='depWorkspace';e.className='explainer dp-workspace';e.innerHTML=`<summary><strong id="depTitle" tabindex="-1">Asset costs over time · פחת</strong><span>＋</span></summary><div class="method"><span class="eyebrow">§§21–24 AND 27 · 2025–2026</span><h3 id="depHeading"></h3><p>A computer used in a side business can serve for years. Depreciation spreads its eligible cost across years. A ₪3,300 allowance reduces taxable income by ₪3,300; the tax saving depends on the rest of your return. Buying something for your salaried job does not by itself establish a deduction.</p><nav aria-label="Depreciation components"><a href="#year-end/depreciation/annual" data-dp-route="annual">Annual asset &amp; unused allowance</a><a href="#year-end/depreciation/replacement" data-dp-route="replacement">Replacement equipment</a><a href="#year-end/depreciation/continuity" data-dp-route="continuity">Ownership continuity</a></nav><details id="depControlGuide" class="dp-sources" hidden>
 <summary>Check majority rights and return-of-control dates · §§25–26א</summary>
 <ol>
  <li><strong>Trace who could exercise control under §25.</strong> Keep evidence of direct and indirect control, voting, profit and appointment rights, and rights to acquire control. These are examples of the broader statutory test.</li>
  <li><strong>Check related holders and any return of control under §26.</strong> The §76(d)(1) relatives include a spouse, sibling, parent, grandparent, descendant or spouse’s descendant, and the spouse of any of those relatives. A qualifying relative is treated as the same person. Section 26(b) treats control that returned to the transferor within three years after the transfer as having stayed with them.</li>
  <li><strong>Identify the comparison date under §26א.</strong> Keep the agreements and records for the transfer and any connected transactions.</li>
 </ol>
 <fieldset id="depControlRecord">
  <legend>Record verified dates · optional</legend>
  <div class="dp-grid">
   <label>How was the transfer carried out?<select id="depControlDate" aria-describedby="depControlDateNote"><option value="">Choose the verified relationship</option>${Object.entries(controlDateLabels).map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select></label>
   <label>Actual transfer date<input id="depActualTransferDate" type="date"></label>
   <label id="depConnectedDateField" hidden><span id="depConnectedDateLabel"></span><input id="depConnectedDate" type="date" disabled></label>
   <label>Return of control, if recorded<input id="depRestorationDate" type="date"></label>
  </div>
  <p id="depControlDateNote" class="field-help" role="status"></p>
  <p class="field-help">The dates you enter appear in the result and CSV. Use dates you’ve checked against the transaction records.</p>
 </fieldset>
 <form id="depControlComparison">
  <div class="dp-grid">
   <label>One verified right to compare<select id="depControlRight"><option value="">Choose a right, or check dates only</option>${Object.entries(CONTROL_RIGHTS).map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select></label>
   <label>Percentage before the determining date<input id="depControlBefore" type="number" min="0" max="100" step="0.000001" inputmode="decimal"></label>
   <label>Percentage after the transfer<input id="depControlAfter" type="number" min="0" max="100" step="0.000001" inputmode="decimal"></label>
  </div>
  <p class="field-help">Use the verified percentage for that right, including any applicable relative attribution. Compare different rights one at a time. The rule also considers power to control and rights to acquire control.</p>
  <label class="check"><input type="checkbox" id="depControlConfirmed" required><span>I checked the right, any relative attribution and the entered dates against the actual records.</span></label>
  <button type="submit" class="secondary">Compare the rights and dates</button>
 </form>
 <div id="depControlOutput" role="status" hidden></div>
 <p>For a retained-control transfer, keep the Director’s actual decision under §24(a) or (b). Check the §24(c) exception for taxed or offset capital gains separately.</p>
 <div class="inline-actions">${['24','25','26','26א','76'].map(n=>`<a href="#ordinance/${encodeURIComponent('סעיף_'+n)}">Read §${n}</a>`).join('')} <a href="legal/evidence/followup-procedure-depreciation-control-amendment6.pdf#page=3">Original Gazette amendment</a></div>
 </details><div class="dp-layout"><form id="depForm"><div id="depFields"></div><fieldset id="depChecks"></fieldset><div class="form-actions"><button type="submit" class="primary">Trace the depreciation →</button><button type="reset" class="subtle">Reset scenario</button><button type="button" id="dp-low" class="subtle">Example: low source income</button></div><p id="depStatus" role="status"></p></form><div><div class="dp-output" id="depPlaceholder"><span class="eyebrow">COST → ALLOWANCE → LOSS REVIEW</span><h3>One cost.<br>Several tax questions.</h3><p>Reconcile the cost first, apply the right rate, respect the lifetime limit, then review what unused allowances can do.</p><p>Confirm the scope and facts to reveal the calculation.</p></div><section class="dp-output" id="depResult" aria-label="Depreciation calculation result" hidden></section></div></div><div class="dp-explain"><h4>Three amounts to keep apart</h4><p><b>Asset basis</b> is the cost available for depreciation after statutory adjustments. <b>Annual allowance</b> is the part attributed to this year. <b>Unused allowance</b> arises when the relevant source lacks sufficient income: section 22 directs business/professional losses to section 28, and other-source losses to following years against that same source. A loss can remain after the asset has exhausted its depreciable cost.</p><p>Replacement relief under section 27 coordinates the old machinery’s residual amount with actual new expenditure and reduces any same-disposal capital loss. Section 24 can preserve an existing depreciation position through a retained-control transfer or a sale followed by reacquisition. These rules are separate from the usual annual rate.</p></div><details class="dp-sources"><summary>Read the primary sources and remaining limits</summary><p><a target="_blank" rel="noopener" href="https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=37">Official consolidated Ordinance · PDF37–38 ↗</a> · <a href="#ordinance/סעיף_21">Read section 21 in the law explorer →</a></p><p><a target="_blank" rel="noopener" href="https://www.btl.gov.il/Laws1/02_0103_100026.pdf">Official 1941 depreciation regulations ↗</a> · <a target="_blank" rel="noopener" href="legal/evidence/depreciation-regulations.pdf">Retained regulation copy ↗</a> · <a target="_blank" rel="noopener" href="https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=81">Tax Authority 2025 guide · printed79 / PDF81 ↗</a></p><p>The ordinary presets use the regulations for 2025 and 2026. The 2025 Tax Authority guide provides the same rate examples. The guide’s simplified vehicle rates differ from detailed vehicle entries in the regulations; vehicle calculations are excluded. The law says a land lease of <b>49 years or more</b> can count as ownership; the guide paraphrases this as over49. The statutory wording governs, but lease/building qualification is outside these selected ordinary-asset calculations.</p><p>Partial-year/private use, buildings/land valuation, leased assets, accessibility work, accelerated depreciation, inflation regimes, agriculture, asset alterations, section27A real-estate replacement, historical transitions and comprehensive amendment/effective-date review remain unfinished. No rate or approval is inferred for an unlisted asset. Source-level income and supplied histories must be independently reconciled. <a href="#forms/business">Find Form1342, Form1343 and business records →</a> · <a href="#learn/losses">Separate business-loss worksheet →</a></p></details></div>`;$('researchWorkspace').insertAdjacentElement('afterend',e);
 bindAccessibilityReference();
 bindCitrusCap();
 const update=()=>{const m=location.hash.match(/^#year-end\/depreciation\/(annual|replacement|continuity)$/);if(m){route=m[1];form();}};form();update();window.addEventListener('hashchange',update);
 $('depControlComparison').addEventListener('submit',compareControl);
 $('depControlComparison').addEventListener('input',event=>{if(event.target.id!=='depControlConfirmed')clearControlComparison();});
 $('depControlRight').addEventListener('change',()=>{
  $('depControlBefore').value='';
  $('depControlAfter').value='';
 });
 $('depControlRecord').addEventListener('input',clearControlComparison);
 e.addEventListener('input',ev=>{if(ev.target.closest('#depAccessibilityGuide, #depCitrusGuide')||(ev.target.closest('#depControlGuide')&&!ev.target.closest('#depControlRecord')))return;clear();if(!ev.target.closest('#depChecks'))for(const c of $('depChecks').querySelectorAll('input'))c.checked=false;});e.addEventListener('change',ev=>{
  if(ev.target.id==='dp-route')updateContinuity();
  if(ev.target.id==='depControlDate'){
   $('depConnectedDate').value='';
   updateControlDates();
  }
 });$('depForm').addEventListener('reset',()=>setTimeout(()=>form(),0));$('dp-low').addEventListener('click',()=>{if(route!=='annual'){location.hash='#year-end/depreciation/annual';route='annual';}form('low');});$('depForm').addEventListener('submit',ev=>{ev.preventDefault();try{const p=read();render(route==='annual'?annualDepreciation(p):route==='replacement'?replacementDeduction(p):depreciationContinuity(p));}catch(error){clear();$('depStatus').textContent=error.message;}});
 $('depResult').addEventListener('click',ev=>{if(ev.target.id==='dp-export'&&result){const u=URL.createObjectURL(downloadBlob([depreciationCSV(result)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=`MAS-${result.year}-depreciation-${result.kind}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});
}
