import {downloadBlob} from './localized-download.mjs';
import {backwardGrantRequest,backwardGrantWindow,grantBackwardCoveredYears,severanceGrant,grantForwardSchedule,grantBackwardSchedule,severanceReturn2025,severanceReferralChecklist,SEVERANCE_SOURCES as S} from './severance.mjs';
import {csv} from './exports.mjs';
import {REFUND_RETURN_SERVICES} from './procedure.mjs';
const $=id=>document.getElementById(id),n=id=>Number($(id).value),money=v=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(v);
let current=null,schedule=null;
const retained={form:'legal/evidence/severance-form161.pdf',spread:'legal/evidence/severance-form116c.pdf',circular:'legal/evidence/severance-circular2-2022.pdf'};
const shortReturnExclusionRefs={
 2020:'legal/evidence/followup-procedure-severance-short-return-2020.pdf#page=3',
 2021:'legal/evidence/followup-procedure-severance-short-return-2021.pdf#page=3',
 2022:'legal/evidence/shift-form135-2022.pdf#page=3',
 2023:'legal/evidence/followup-procedure-severance-short-return-2023.pdf#page=3',
 2024:'legal/evidence/followup-historical-disability-form135-2024.pdf#page=3',
 2025:'legal/evidence/followup-filing-form135-2025.pdf#page=3',
};
const examples={salary:{salary:7000,years:10,employer:30000,funds:70000,other:20000},ceiling:{salary:20000,years:10,employer:60000,funds:140000,other:0},fraction:{salary:8000,years:2.5,employer:15000,funds:20000,other:0},boundary:{salary:10000,years:6,employer:100000,funds:0,other:0}};
function clear(){current=null;schedule=null;$('grantResult').hidden=true;$('grantPlaceholder').hidden=false;$('grantSpreadOutput').hidden=true;$('grantStatus').textContent='Verify the inputs and confirm the scope to calculate.';$('grantSpreadScope').checked=false;}
function sync(){
 const selected=$('grantClaimMode').value==='selected';
 $('grantClaimRow').hidden=!selected;
 $('grantClaim').disabled=!selected;
 const backward=$('grantSpreadDirection').value==='backward';
 $('grantBackwardFields').hidden=!backward;
 $('grantFirstWorkYear').disabled=!backward;
 $('grantFirstWorkYear').max=$('grantYear').value;
 $('grantForwardFields').hidden=backward;
 $('grantStart').disabled=backward;
 $('grantLateRow').hidden=backward||$('grantStart').value!=='late';
}
function render(){
 current=severanceGrant({year:n('grantYear'),lastSalary:n('grantSalary'),serviceYears:n('grantYears'),employer:n('grantEmployer'),funds:n('grantFunds'),other:n('grantOther'),basis:$('grantBasis').value,claim:$('grantClaimMode').value==='selected'?n('grantClaim'):null,scopeVerified:$('grantScope').checked});schedule=null;
 const r=current;
 $('grantResult').innerHTML=`<span class="eyebrow">${r.year} · ONE EMPLOYMENT · SELECTED COMPONENT</span><h4>Separate the grant<br>from the tax bill.</h4><div class="grant-allocation" role="img" aria-label="Grant ${money(r.total)}: illustrative exempt ${money(r.exempt)}, taxable ${money(r.taxable)}"><i class="exempt" style="width:${r.total?r.exempt/r.total*100:0}%"></i><i class="taxable" style="width:${r.total?r.taxable/r.total*100:0}%"></i></div><div class="grant-amounts"><div><small>Illustrative exempt portion</small><strong>${money(r.exempt)}</strong></div><div><small>Taxable grant income</small><strong>${money(r.taxable)}</strong></div></div><p class="field-help">Taxable income is an input to the annual tax calculation. It is not the amount of tax to pay or the withholding instruction. This worksheet makes no exemption election.</p><dl class="invest-breakdown"><div><dt>All selected grant payments</dt><dd>${money(r.total)}</dd></div><div><dt>${r.basis==='authority'?'150% × last salary':'One month’s last salary'}</dt><dd>${money(r.lastSalary*(r.basis==='authority'?1.5:1))}</dd></div><div><dt>Per-year amount after ceiling</dt><dd>${money(r.perYear)}</dd></div><div><dt>× verified actual service years</dt><dd>${r.serviceYears}</dd></div><div><dt>Calculated exemption capacity</dt><dd>${money(r.capacity)}</dd></div><div><dt>Maximum within selected grant</dt><dd>${money(r.maximumExempt)}</dd></div><div><dt>Illustrative exempt amount used</dt><dd>${money(r.exempt)}</dd></div></dl><p class="field-help">Unused calculated capacity: ${money(r.unusedCapacity)}. It is not a refundable balance or a transferable grant exemption. ${r.unclaimedMaximum>0?`${money(r.unclaimedMaximum)} of the selected maximum is deliberately unused in this illustration; the actual treatment must be reflected in the official process.`:''}</p><details class="grant-source-details"><summary>Compare the law’s starting amount with the Authority calculation</summary><div class="grant-compare"><div><small>Law · one month / service year</small><strong>${money(r.statutoryMaximum)}</strong><p>Smaller of the actual grant and ${money(r.statutoryPerYear)} × ${r.serviceYears} years.</p></div><div><small>Authority · ordinary 150% method</small><strong>${money(r.authorityMaximum)}</strong><p>Smaller of the actual grant and ${money(r.authorityPerYear)} × ${r.serviceYears} years.</p></div></div><p>Section 9(7א)(א)(1) starts with one month’s last salary per year and gives the Director power to exempt excess. The ordinary 150% method comes from Tax Authority instructions and Form 161 note 28. The same annual ceiling applies. The 2018 employer authorisation excludes a controlling holder and the specified relative cases; Form 161 Part C has further conditions for employer handling.</p><a href="${retained.form}#page=6" target="_blank" rel="noopener">Read Form 161 note 28 ↗</a> · <a href="#ordinance/סעיף_9">Read section 9 →</a></details><div class="grant-pension-note"><strong>A tax exemption now can affect pension relief later.</strong><p>Relevant exempt grants for pre-eligibility work can reduce the section 9A pension basket. The later calculation selects working years, exceptions and indexed amounts. This unindexed grant result cannot be copied directly into that basket.</p><a href="#year-end/retirement">Explore the separate 2026 pension basket →</a></div><button type="button" id="grantDownload" class="button secondary">↓ Download grant worksheet</button>`;
 $('grantResult').hidden=false;$('grantPlaceholder').hidden=true;$('grantResult').scrollIntoView({behavior:'instant',block:'start'});$('grantSpreadOutput').hidden=true;$('grantSpreadScope').checked=false;$('grantStatus').textContent='Calculated within the confirmed scope. The result does not approve an exemption, withdrawal or tax treatment.';
}
function renderSixYearComparison({boundaryComparison}){
 const {ifApproved,receiptYearOnly}=boundaryComparison;
 const amounts=ifApproved.rows.map(({year,amount})=>`<div><dt>${year}</dt><dd>${money(amount)}</dd></div>`).join('');
 return `<div class="grant-compare" aria-label="Six-year source comparison">
   <div><h5>If the assessing office approves forward spreading</h5><dl class="invest-breakdown">${amounts}</dl><p>Annual returns under this scenario would cover ${ifApproved.reportYears.join(', ')}.</p>
    <a href="${retained.circular}#page=6" target="_blank" rel="noopener">Circular example and start-year rules ↗</a></div>
   <div><h5>If you report the grant without spreading</h5><dl class="invest-breakdown"><div><dt>${receiptYearOnly.year}</dt><dd>${money(receiptYearOnly.amount)}</dd></div></dl>
    <p><a href="${retained.circular}#page=18" target="_blank" rel="noopener">Circular Appendix B ↗</a> · <a href="${retained.spread}#page=2" target="_blank" rel="noopener">Form 116ג, note 3 ↗</a></p></div>
  </div>
  <p>Ask the assessing office which treatment applies. If you already have written approval, use its dates and conditions.</p>
  <div class="inline-actions"><a href="#year-end/spreading-approval">Use your written approval →</a><button type="button" id="grantSpreadDownload" class="button secondary">Download the comparison</button></div>`;
}
function renderSpread(){
 if(!current)throw new RangeError('Calculate and verify the grant worksheet first.');
 const backward=$('grantSpreadDirection').value==='backward';
 const inputs={year:current.year,taxable:current.taxable,scopeVerified:$('grantSpreadScope').checked};
 schedule=backward
  ? grantBackwardSchedule({...inputs,firstWorkYear:$('grantFirstWorkYear').valueAsNumber})
  : grantForwardSchedule({...inputs,serviceYears:current.serviceYears,start:$('grantStart').value,lateRetirementVerified:$('grantLate').checked});
 const r=schedule;
 const filing=r.status!=='illustration' ? '' : backward
  ? `<p>Make the request for the receipt year. ${r.priorEvidenceYears.length ? 'Gather income records such as Form 106 for '+r.priorEvidenceYears.join(', ')+'. ' : ''}A backward request alone does not create a return obligation for every earlier year. Check your existing filing duties and the assessing office’s instructions.</p><a href="https://www.gov.il/he/service/itc-request-spread-income-over-number-years" target="_blank" rel="noopener">Official request and attachment instructions ↗</a>`
  : `<p><strong>Annual-return years in this illustration: ${r.reportYears.join(', ')}.</strong> The receipt year still needs a return when the first allocation is deferred. Verify the actual approval, any advance payment and payer certificates.</p><p><a href="#year-end/spreading-approval">Check payment and returns after forward approval →</a></p>`;
 $('grantSpreadOutput').innerHTML=r.status==='illustration'?`<span class="eyebrow">ALLOCATION ILLUSTRATION · NO TAX PROJECTION</span><h4>${r.years} tax years.<br>One taxable grant.</h4><p>${money(r.taxable)} ÷ ${r.years} = <strong>${money(r.annualAmount)}</strong> per year before each year’s tax calculation.</p><div class="grant-timeline" role="list">${r.rows.map(x=>`<div role="listitem"><strong>${x.year}</strong><span>${money(x.amount)}</span></div>`).join('')}</div><p class="field-help">Equal shares use full precision. Displayed amounts can differ from the total after rounding. Each year uses its own actual income, rates and relief.</p>${filing}<button type="button" id="grantSpreadDownload" class="button secondary">↓ Download allocation illustration</button>`:`<h4>${r.status==='review'?'Forward spreading after exactly six years':r.status==='zero'?'No taxable grant to allocate.':'Forward route outside ordinary conditions.'}</h4><p>${r.reason??'The current grant illustration has no taxable portion to allocate.'}</p>${r.boundaryComparison?renderSixYearComparison(r):''}`;
 $('grantSpreadOutput').hidden=false;$('grantSpreadOutput').scrollIntoView({behavior:'instant',block:'start'});$('grantSpreadStatus').textContent=r.status==='illustration'?'Illustration prepared. Only the official approval establishes the actual allocation and conditions.':r.status==='review'?'The two scenarios are available for comparison. The forward allocation awaits official confirmation.':'No allocation schedule generated.';
}
export function grantExportRows(r,s=null){
 const rows=[['MAS ordinary severance grant worksheet','Illustration only; no election, approval or withholding instruction'],['Tax year',r.year],['Last monthly salary',r.lastSalary],['Verified actual service years',r.serviceYears],['Employer grant',r.employer],['Selected fund grants',r.funds],['Other verified qualifying grants',r.other],['Total selected grants',r.total],['Calculation basis',r.basis],['Annual grant ceiling',r.annualCeiling],['Statutory capacity',r.statutoryCapacity],['Authority150% capacity',r.authorityCapacity],['Maximum within actual grant',r.maximumExempt],['Claim mode',r.claimMode],['Illustrative exempt portion',r.exempt],['Taxable grant income; not tax bill',r.taxable],['Unused capacity; not refundable',r.unusedCapacity],['No approval or election',true],['Scope','Ordinary one-employment grant; independently verified salary/net service; no controlling-holder/relative special case, death grant, prior continuity, prior pension conversion, instalments, changed work periods or already-taxed contributions. No automatic payment classification, grant withholding, future pension offset or full tax calculation.']];
 if(s){const backward=s.direction==='backward';rows.push(['Allocation direction',backward?'Backward':'Forward'],[backward?'Backward allocation status':'Forward allocation status',s.status],['Tax projection',false]);if(backward)rows.push(['First verified work year',s.firstWorkYear],['Receipt year for the request',s.year],['Prior-year income evidence',s.priorEvidenceYears.join(', ')]);else rows.push(['First-year alternative',s.start]);if(s.reason)rows.push(['Unresolved question / route limit',s.reason]);if(s.rows.length){if(!backward)rows.push(['Annual-return years',s.reportYears.join(', ')]);rows.push(['Year','Equal taxable allocation']);s.rows.forEach(x=>rows.push([x.year,x.amount]));rows.push(['Rounding','Underlying shares use full precision; exported cents may have a rounding residual.']);}}
 if(s?.boundaryComparison){
  const {ifApproved,receiptYearOnly}=s.boundaryComparison;
  rows.push(['Six-year comparison','The forward scenario requires written approval'],
   ['Return years if forward spreading is approved',ifApproved.reportYears.join(', ')],
   ['Scenario','Tax year','Taxable allocation']);
  for(const row of ifApproved.rows)rows.push(['If forward spreading is approved',row.year,row.amount]);
  rows.push(['Receipt year only, without spreading',receiptYearOnly.year,receiptYearOnly.amount]);
 }
 rows.push(['Law',S.law],['Tax Authority161',S.form],['Tax Authority116ג',S.spread],['Circular 2/2022',S.circular],['Grant source review date','2026-11-07'],['Spreading source review date','2026-11-26']);return rows;
}
function downloadRows(rows,name){
 const url=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'}));
 const link=document.createElement('a');
 link.href=url;link.download=name;link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function download(includeSchedule){
 if(!current)return;
 downloadRows(grantExportRows(current,includeSchedule?schedule:null),`MAS-${current.year}-severance-${includeSchedule?'allocation':'grant'}.csv`);
}

function mountCoveredGrantYears(parent){
 const panel=document.createElement('details');
 panel.className='grant-source-details';
 panel.id='coveredGrantYears';
 panel.innerHTML=`<summary>Use verified work years from your grant records</summary>
  <p>Use this if you already know the taxable amount, including when a grant is paid after you leave. Select only the work years the payment covers. The form shows the six tax years ending in the year of taxable receipt.</p>
  <form class="finance-box">
   <div class="grant-input-grid">
    <label>Verified tax year of receipt<select name="receiptYear"><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></label>
    <label>Verified taxable grant · ₪<input name="taxable" type="number" min="0" max="1000000000" step="0.01" required></label>
   </div>
   <fieldset class="grant-covered-years"><legend>Work years covered by this grant</legend><div data-work-years></div></fieldset>
   <label class="check grant-confirm"><input name="verified" type="checkbox" required><span>I checked the taxable amount, the tax year of receipt and every covered work year in the displayed window. This is one ordinary grant, with no continuity withdrawal, death or special arrangement. The tax year of receipt may differ from the date the cash reached my account.</span></label>
   <button type="submit" class="button secondary">Calculate the backward allocation</button>
   <p role="status" class="field-help"></p>
  </form>
  <div class="finance-box grant-spread-result" data-covered-result hidden></div>
  <p><a href="legal/income-tax-ordinance-btl.pdf#page=15" target="_blank" rel="noopener">Ordinance §8(ג)(3) ↗</a> · <a href="${retained.circular}#page=5" target="_blank" rel="noopener">Circular 2/2022, §4.2 ↗</a></p>`;
 parent.querySelector('.grant-spread-body > .grant-grid').after(panel);
 const form=panel.querySelector('form'), fields=form.elements;
 const workYearInputs=panel.querySelector('[data-work-years]');
 const output=panel.querySelector('[data-covered-result]'), status=form.querySelector('[role="status"]');
 const showYears=()=>{
  workYearInputs.innerHTML=backwardGrantWindow(Number(fields.receiptYear.value)).map(year=>
   `<label><input type="checkbox" name="workYear" value="${year}"> ${year}</label>`).join('');
 };
 let result=null;
 form.addEventListener('input',event=>{
  if(event.target===fields.receiptYear)showYears();
  if(event.target!==fields.verified)fields.verified.checked=false;
  result=null;
  output.hidden=true;
  status.textContent='';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   result=grantBackwardCoveredYears({
    receiptYear:Number(fields.receiptYear.value),taxable:fields.taxable.valueAsNumber,scopeVerified:fields.verified.checked,
    workYears:[...workYearInputs.querySelectorAll(':checked')].map(input=>Number(input.value)),
   });
   if(result.status!=='illustration'){
    status.textContent=result.reason??'There is no taxable amount to allocate.';
    return;
   }
   const rows=result.rows.map(row=>`<div><dt>${row.year}</dt><dd>${money(row.amount)}</dd></div>`).join('');
   output.innerHTML=`<h5 tabindex="-1">Backward allocation illustration</h5><dl class="invest-breakdown">${rows}</dl>
    <p>File the request for ${result.year}, the receipt year. ${result.priorEvidenceYears.length?'Gather income records for '+result.priorEvidenceYears.join(', ')+'.':''} A backward request alone does not create a filing obligation for every earlier year.</p>
    <p class="field-help">Use the actual assessing office determination. The shares are calculated before rounding.</p>
    <button type="button" data-covered-download class="button secondary">Download allocation</button>`;
   output.hidden=false;
   output.querySelector('h5').focus({preventScroll:true});
  }catch(error){status.textContent=error.message;}
 });
 output.addEventListener('click',event=>{
  if(!event.target.closest('[data-covered-download]')||result?.status!=='illustration')return;
  downloadRows([
   ['Backward grant allocation illustration','Subject to the assessing office determination'],
   ['Receipt tax year',result.year],['Taxable grant',result.taxable],['Six-year window',result.window.join(', ')],
   ['Prior-year income records',result.priorEvidenceYears.join(', ')],['Year','Taxable allocation'],
   ...result.rows.map(row=>[row.year,row.amount]),['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=15'],['Tax Authority',S.circular+'#page=5'],
  ],`MAS-${result.year}-severance-backward.csv`);
 });
 showYears();
}

function mountGrantSpreadingDocuments(parent){
 const panel=document.createElement('details');
 panel.className='grant-source-details';
 panel.id='grantSpreadingDocuments';
 panel.innerHTML=`<summary>Prepare the forms to ask for spreading</summary>
  <ol>
   <li>Mark your intention to spread the taxable grant in Part B.2 of the current Form 161. The request itself goes to the assessing office on Form 116ג.</li>
   <li>If your employer filled Part C.2, submit the complete Form 161 and the last three payslips from that employer. Add a current balance statement from the provident funds if more than three months have passed since retirement.</li>
   <li>Once the assessing office issues instructions, pass them to the employer and funds as applicable.</li>
  </ol>
  <form class="finance-box">
   <div class="grant-input-grid">
    <label>Retirement date on Form 161<input name="retirementDate" type="date" required></label>
    <label>Planned Part C.2 submission date<input name="submissionDate" type="date" required></label>
   </div>
   <button type="submit" class="button secondary">Check the balance statement requirement</button>
   <p role="status" class="field-help"></p>
  </form>
  <p><a href="${retained.form}#page=3" target="_blank" rel="noopener">Form 161 · Part B.2 ↗</a> · <a href="${retained.form}#page=6" target="_blank" rel="noopener">Form 161 · Part C.2 documents ↗</a> · <a href="${retained.spread}" target="_blank" rel="noopener">Form 116ג ↗</a></p>`;
 parent.querySelector('#grantSpreadForm').after(panel);
 const form=panel.querySelector('form'),status=form.querySelector('[role="status"]');
 form.addEventListener('input',()=>{status.textContent='';});
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try {
   const {reference,comparison,currentFundBalanceRequired}=severanceReferralChecklist({
    retirementDate:form.elements.retirementDate.value,submissionDate:form.elements.submissionDate.value,
   });
   const statement=currentFundBalanceRequired?'Include a current balance statement from the provident funds.':
    'The more-than-three-month condition for a current balance statement is not met on the entered date.';
   status.textContent=`Three-month calendar reference ${reference}. The entered submission is ${comparison==='on'?'on that date':comparison+' it'}. ${statement}`;
  } catch(error) {
   status.textContent=error.message;
  }
 });
}

function mountBackwardRequest(parent){
 const panel=document.createElement('details');
 panel.className='grant-source-details';
 panel.id='backwardGrantRequest';
 panel.innerHTML=`<summary>Prepare a backward-spreading request</summary>
  <p>For an ordinary taxable grant, use the confirmed tax year of receipt. The years used to calculate the tax are shown above.</p>
  <form class="finance-box">
   <div class="grant-input-grid">
    <label>Tax year of receipt<select name="receiptYear">${[2026,2025,2024,2023,2022,2021,2020].map(year=>`<option>${year}</option>`).join('')}</select></label>
    <label>Actual or planned submission date<input name="submissionDate" type="date" required></label>
    <label>Confirmed duty to file for the receipt year<select name="filingDuty"><option value="unknown">Still to verify</option><option value="required">Annual return required</option><option value="voluntary">No annual return required</option></select></label>
   </div>
   <button type="submit" class="button secondary">Show the request route</button>
   <p role="status" class="field-help"></p>
  </form>
  <div class="finance-box grant-spread-result" data-request-result hidden></div>
  <p><a href="${retained.spread}" target="_blank" rel="noopener">Form 116ג ↗</a> · <a href="${retained.circular}#page=5" target="_blank" rel="noopener">Circular 2/2022, §4.2 ↗</a> · <a href="${retained.circular}#page=3" target="_blank" rel="noopener">Filing timing, §§2.7–2.8 ↗</a></p>`;
 parent.querySelector('#coveredGrantYears').after(panel);
 const form=panel.querySelector('form'), fields=form.elements;
 const status=form.querySelector('[role="status"]'), output=panel.querySelector('[data-request-result]');
 form.addEventListener('input',()=>{
  output.hidden=true;
  status.textContent='';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const {receiptYear,channel,refundWindow,returnForm}=backwardGrantRequest({
    receiptYear:Number(fields.receiptYear.value),submissionDate:fields.submissionDate.value,filingDuty:fields.filingDuty.value,
   });
   const instructions={
    coordination:`Ask the assessing office about submitting Form 116ג through tax coordination for ${receiptYear}, during the receipt year and close to retirement.`,
    'annual-return':`Submit Form 116ג with Form 1301 for ${receiptYear}. Check the §132 deadline and any confirmed extension for that return.`,
    'refund-claim':returnForm==='1301'
     ?`Use Form 1301 for the ${receiptYear} refund claim and attach Form 116ג. That year’s abbreviated Form 135 directs people requesting §8(c) severance spreading to Form 1301, even if they otherwise have no filing duty.`
     :`Attach Form 116ג to the applicable return for ${receiptYear}. Confirm the year’s filing instructions with the Tax Authority before using an abbreviated return.`,
    'review-duty':`Confirm whether you had to file a return for ${receiptYear}. That determines whether the annual-return deadline or the ordinary refund window applies.`,
   };
   const fullReturn=returnForm==='1301'?REFUND_RETURN_SERVICES[receiptYear]:null;
   const shortReturn=returnForm==='1301'?shortReturnExclusionRefs[receiptYear]:null;
   const comparison=refundWindow? `<p>Ordinary §160 deadline <strong><time datetime="${refundWindow.deadline}">${refundWindow.deadline}</time></strong>. ${refundWindow.status==='open'?'The entered date is within that window.':'The entered date is after that deadline.'}</p>`:'';
   output.innerHTML=`<h5 tabindex="-1">Request for the ${receiptYear} receipt year</h5>
    <p>${instructions[channel]}</p>${comparison}
    ${fullReturn||shortReturn?`<div class="inline-actions">
     ${fullReturn?`<a href="${fullReturn}" target="_blank" rel="noopener">Open the ${receiptYear} Form 1301 service ↗</a>`:''}
     ${shortReturn?`<a href="${shortReturn}" target="_blank" rel="noopener">Read the ${receiptYear} Form 135 exclusion ↗</a>`:''}
    </div>`:''}
    <ul><li>Keep the employer’s Form 161, proof of payment or withdrawal, and any payer record of tax withheld.</li>
    <li>Attach records for the earlier years used in the request, such as Form 106, to verify income in those years.</li>
    <li>If a return or request is already on file, check how the assessing office wants you to follow up.</li></ul>
    <p>Earlier-year amounts help calculate the tax. Report the grant and the related withholding for the receipt year under the assessing office’s instructions. The backward-spreading request alone creates no duty to file separate returns for the earlier years.</p>
    <p><a href="https://www.gov.il/he/service/itc-request-spread-income-over-number-years" target="_blank" rel="noopener">Tax Authority request and attachments ↗</a> · <a href="#year-end/procedure/prepare">Check annual return dates →</a></p>`;
   output.hidden=false;
   output.querySelector('h5').focus({preventScroll:true});
  }catch(error){
   output.hidden=true;
   status.textContent=error.message;
  }
 });
}

function mountGrantReturn(parent){
 const panel=document.createElement('details');
 panel.className='grant-source-details';
 panel.id='severanceReturn2025';
 const formSource='legal/evidence/followup-donations-form1301-2025-print.pdf';
 const guideSource='legal/evidence/deposit-annual2025.pdf#page=34';
 panel.innerHTML=`<summary>Report severance on the 2025 annual return</summary>
  <p>Use the taxable grant shown in your records. If forward spreading was approved, use only the share assigned to 2025 and the corresponding tax withheld for that year.</p>
  <form class="finance-box">
   <div class="grant-input-grid">
    <label>Verified treatment<select name="route"><option value="unspread">Grant received in 2025 without spreading</option><option value="forward-approved">2025 share of approved forward spreading</option></select></label>
    <label>Person reporting the grant<select name="spouse"><option value="registered">Registered spouse or single filer</option><option value="other">Other spouse</option></select></label>
    <label>Taxable amount for 2025 · ₪<input name="taxable" type="number" min="0" max="1000000000" step="0.01" required></label>
    <label>Certified withholding attributable to 2025 · ₪ <small>Optional</small><input name="withheld" type="number" min="0" max="1000000000" step="0.01"></label>
    <label data-certificate>Withholding field confirmed from filing records<select name="certificateField"><option value="">Still to verify</option><option value="042">042 · salary and pension withholding</option><option value="040">040 · other income withholding</option></select></label>
   </div>
   <label class="check grant-confirm"><input name="verified" type="checkbox" required><span>I verified the amount for 2025, the correct person and any relevant approval. Any withholding I entered has been confirmed for 2025 and will be counted once.</span></label>
   <button type="submit" class="button secondary">Show the Form 1301 fields</button>
   <p role="status" class="field-help"></p>
  </form>
  <div class="finance-box grant-spread-result" data-return-result hidden></div>
  <p><a href="${formSource}#page=2" target="_blank" rel="noopener">2025 Form 1301 income fields ↗</a> · <a href="${formSource}#page=4" target="_blank" rel="noopener">Withholding fields ↗</a> · <a href="${guideSource}" target="_blank" rel="noopener">Tax Authority severance instructions ↗</a></p>`;
 parent.querySelector('#backwardGrantRequest').after(panel);
 const form=panel.querySelector('form'), fields=form.elements;
 const status=form.querySelector('[role="status"]'), output=panel.querySelector('[data-return-result]');
 const certificate=panel.querySelector('[data-certificate]');
 const syncFields=()=>{
  certificate.hidden=fields.certificateField.disabled=fields.route.value==='forward-approved';
 };
 let result;
 form.addEventListener('input',event=>{
  if(event.target===fields.route){
   fields.taxable.value=fields.withheld.value=fields.certificateField.value='';
   syncFields();
  }
  if(event.target!==fields.verified)fields.verified.checked=false;
  output.hidden=true;status.textContent='';result=null;
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   result=severanceReturn2025({
    route:fields.route.value,spouse:fields.spouse.value,taxable:fields.taxable.valueAsNumber,
    withheld:fields.withheld.value===''?null:fields.withheld.valueAsNumber,
    certificateField:fields.certificateField.value,verified:fields.verified.checked,
   });
   const {income,withholding,route}=result;
   const taxLine=withholding?.field
    ? `<div><dt>Withholding to reconcile · item ${withholding.item} · field ${withholding.field}</dt><dd>${money(withholding.amount)}</dd></div>`
    : '';
   const extra=withholding?.field===null
    ? `<p>Reconcile ${money(withholding.amount)} with your filing records and verify which withholding field applies.</p>`
    : '';
   output.innerHTML=`<h5 tabindex="-1">2025 Form 1301 reference</h5><dl class="invest-breakdown">
    <div><dt>Taxable grant · item ${income.item} · field ${income.field}</dt><dd>${money(income.amount)}</dd></div>${taxLine}</dl>${extra}
    <p>${route==='forward-approved'?'Keep the spreading approval, the payer’s annual certificate, and the receipt or withdrawal confirmation when the grant was received in 2025.':'Keep the assessing officer’s exemption calculation and the receipt or withdrawal confirmation.'}</p>
    <button type="button" data-return-download class="button secondary">Download the field reference</button>`;
   output.hidden=false;
   output.querySelector('h5').focus({preventScroll:true});
  }catch(error){status.textContent=error.message;}
 });
 output.addEventListener('click',event=>{
  if(!event.target.closest('[data-return-download]')||!result)return;
  const {income,withholding,route,spouse}=result;
  const rows=[['2025 Form 1301 · severance field reference'],['Treatment',route==='forward-approved'?'Approved forward spreading':'Unspread 2025 grant'],
   ['Person',spouse==='registered'?'Registered spouse or single filer':'Other spouse'],['Item','Field','Amount in shekels'],[income.item,income.field,income.amount]];
  if(withholding)rows.push([withholding.item??'Withholding field needs verification',withholding.field??'',withholding.amount]);
  rows.push(['Official Form 1301','https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals']);
  downloadRows(rows,'MAS-2025-severance-1301.csv');
 });
 syncFields();
}
export function bindSeveranceWorkspace(){
 const e=$('severanceWorkspace');
 e.innerHTML=`<summary><div><span class="eyebrow">9(7א) · 8(ג) / LEAVING A JOB</span><strong>A grant today. A pension decision for later.</strong></div><span>＋</span></summary><div class="finance-body grant-body"><div class="finance-hero"><div><span class="eyebrow">מענק פרישה · פיצויים · פריסה</span><h3 id="severanceTitle" tabindex="-1">What part of<br>the grant is exempt?</h3><p>A departure payment can contain salary, vacation pay, grants and fund money. First identify the actual payment. Then calculate the grant exemption, examine the taxable balance and review any pension consequences.</p></div><div class="finance-equation"><span><b>01 / Identify the receipt</b><small>A payment label alone does not decide its tax rule</small></span><span><b>02 / Calculate the grant portion</b><small>One employment, one period, one shared ceiling</small></span><span><b>03 / Review the choices</b><small>Withdrawal, continuity, spreading and pension relief differ</small></span></div></div><section class="finance-box"><h4>Try a constructed example.</h4><div class="inline-actions"><button type="button" class="button secondary" data-grant-example="salary">₪7,000 salary · 10 years</button><button type="button" class="text-button" data-grant-example="ceiling">The annual ceiling binds</button><button type="button" class="text-button" data-grant-example="fraction">A fractional service year</button><button type="button" class="text-button" data-grant-example="boundary">Six-year source conflict</button></div><p class="field-help">Constructed arithmetic examples. They do not represent published taxpayer assessments or recommended elections.</p></section><div class="grant-grid"><form id="grantForm" class="finance-box"><span class="eyebrow">THE ORDINARY GRANT COMPONENT</span><div class="grant-input-grid"><label>Tax year<select id="grantYear"><option value="2026">2026</option><option value="2025">2025</option></select></label><label>Verified last monthly salary · ₪<input id="grantSalary" type="number" min="0.01" max="1000000000" step="any" value="7000" required></label><label>Verified actual service years<input id="grantYears" type="number" min="0.000001" max="80" step="any" value="10" required></label><label>Calculation basis<select id="grantBasis"><option value="authority">Tax Authority · 150%</option><option value="statutory">Law’s starting amount · 100%</option></select></label></div><details class="grant-source-details"><summary>Which salary and service period?</summary><p>Use the independently verified Form 161 values. Note7 defines actual service as actual work days, excluding unpaid leave, divided by365. Note9 excludes expense reimbursements and car-use value from the last-salary definition. Nonmonthly pay, reduced employment fractions, changed pay or unusual last-minute increases need the form’s adjustments. This component accepts an already reconciled single period; it does not derive it from calendar dates.</p><a href="${retained.form}#page=5" target="_blank" rel="noopener">Inspect Form 161 notes 7–12 ↗</a></details><h4>Bring the same grant together once.</h4><p class="field-help">Enter only qualifying grant amounts being considered for current receipt in this one employment event. Reconcile all payers to Form 161. Exclude amounts left in continuity and previously taxed contributions; prior continuity, death and instalment cases need separate treatment.</p><label>Direct employer grant · ₪<input id="grantEmployer" type="number" min="0" max="1000000000" step="any" value="30000" required></label><label>Fund-paid grant amounts · ₪<input id="grantFunds" type="number" min="0" max="1000000000" step="any" value="70000" required></label><label>Other verified qualifying grant · ₪<input id="grantOther" type="number" min="0" max="1000000000" step="any" value="20000" required></label><p class="field-help">Sick-leave redemption, adjustment and specified departure payments can belong to the grant. Vacation redemption and noncompetition payments are excluded from Form 161’s grant definition; they require separate classification and treatment. A displayed bank balance is not necessarily a qualifying grant.</p><label>Illustrative exemption amount<select id="grantClaimMode"><option value="maximum">Use maximum within selected grant</option><option value="selected">Enter a smaller amount to compare</option></select></label><label id="grantClaimRow" hidden>Illustrative exempt amount · ₪<input id="grantClaim" type="number" min="0" max="1000000000" step="any" value="0" disabled required></label><label class="check grant-confirm"><input id="grantScope" type="checkbox" required><span>I have verified the ordinary one-employment scope, actual salary/net service, all qualifying grant payers and no duplicated exemption. No prior continuity, prior pension conversion, instalments, death, changed-period or already-taxed-contribution case applies. I am outside the controlling-holder and specified relative exceptions. The official process still determines handling and approval.</span></label><div class="inline-actions"><button class="button primary" type="submit">Calculate the grant portion →</button><button class="text-button" type="reset">Reset</button></div><p id="grantStatus" class="field-help" role="status">Verify the inputs and confirm the scope to calculate.</p></form><div class="finance-box grant-result-column"><div id="grantPlaceholder"><span class="eyebrow">EXEMPT INCOME ≠ TAX SAVED</span><div class="grant-emblem"><span>₪</span><small>one grant<br>two portions</small></div><h4>The ceiling is per service year.</h4><p>The selected method takes the smaller of the salary-based amount and ₪13,750, then multiplies it by the verified period. The exempt portion also cannot exceed the actual grant.</p><p>Claiming more exemption can affect later pension relief. A comparison here does not make that choice for you.</p></div><div id="grantResult" hidden></div></div></div><details class="grant-spreading"><summary><span>8(ג)(3) / THE TAXABLE BALANCE</span><strong>Allocate the taxable grant across tax years</strong></summary><div class="grant-spread-body"><p>Spreading changes which tax years receive the taxable grant income. It does not change when the cash is paid or turn taxable income into an exemption. Actual income and reliefs in each year determine tax; an advance withholding amount is not the final liability.</p><div class="grant-grid"><form id="grantSpreadForm" class="finance-box"><label>Allocation direction<select id="grantSpreadDirection"><option value="forward">Forward · retirement year and later</option><option value="backward">Backward · receipt year and earlier</option></select></label><div id="grantBackwardFields" hidden><label>First verified work tax year covered by the grant<input id="grantFirstWorkYear" type="number" min="1900" max="2026" step="1" required disabled></label><p class="field-help">Use the first year in the verified continuous work period the grant pays for. Check that this period includes the receipt year. The schedule uses at most six tax years.</p></div><div id="grantForwardFields"><label>First allocation year<select id="grantStart"><option value="retirement">Retirement year · ordinary start</option><option value="late">Following year · qualifying late retirement</option><option value="defer">Following year · give up one allocation year</option></select></label></div><label class="check" id="grantLateRow" hidden><input id="grantLate" type="checkbox"><span>The actual late-retirement condition is independently established. Circular 2/2022 §4.3.5 describes the last quarter and expressly includes 30 September onward.</span></label><label class="check grant-confirm"><input id="grantSpreadScope" type="checkbox" required><span>I verified an ordinary grant received in the same selected tax year as retirement, the work period covered by the grant and the selected request. For backward allocation, I verified the continuous work-year range through the receipt year. No earlier continuity, later receipt, death or special arrangement applies. This is an allocation illustration, subject to actual official approval and its conditions.</span></label><button class="button secondary" type="submit">Illustrate the allocation →</button><p id="grantSpreadStatus" class="field-help" role="status">Calculate the grant above before preparing a schedule.</p></form><div id="grantSpreadOutput" class="finance-box grant-spread-result" hidden></div></div><details class="grant-source-details"><summary>Read the spreading rules and six-year discrepancy</summary><p>Section 8(ג)(3) divides the taxable grant into equal shares across the work years it covers, within six tax years ending in the receipt year. The assessing office determines the applicable allocation.</p><p>For forward spreading, Circular 2/2022 uses one year for each four work years, rounding half upward and limiting the result to six. The main text gives two allocation years for exactly six work years. <a href="${retained.circular}#page=18" target="_blank" rel="noopener">Appendix B</a> and Form 116ג note 3 exclude six years or less. The exact-six forward schedule needs official clarification.</p><p>The retained Form 116ג is marked12.2023 yet mentions reserve-benefit spreading introduced in the April 2024 circular update. It also still refers to161א in the grant attachment instruction; the current departure form combines employer and employee parts in161. Verify the current attachment/process with the official service.</p><a href="${retained.spread}" target="_blank" rel="noopener">Form 116ג · current linked copy ↗</a> · <a href="${retained.circular}#page=5" target="_blank" rel="noopener">Circular 2/2022 · §§4.1.7–4.3 ↗</a></details></div></details><details class="grant-source-details"><summary>Sources, versions and what was checked</summary><p>The law reference and Authority publications have different roles. Selected provisions, tables and instructions were checked on 7 November 2026; this is not a complete enactment or later-instruction audit.</p><ul><li><a href="legal/income-tax-ordinance-btl.pdf#page=19" target="_blank" rel="noopener">Retained ordinance · section 9(7א), PDF19–20</a>; <a href="legal/income-tax-ordinance-btl.pdf#page=15" target="_blank" rel="noopener">section 8(ג)(3), PDF15</a>. Consolidated reference, not a full legal-chain certificate.</li><li><a href="${retained.form}#page=5" target="_blank" rel="noopener">Retained Form 161 · notes, PDF5–6</a> and employer instructions PDF4; printed revision January2024. <a href="${S.form}" target="_blank" rel="noopener">Original Authority host ↗</a>.</li><li><a href="legal/evidence/severance-enlargement2018.pdf" target="_blank" rel="noopener">Retained 30 December2018 enlargement instruction</a>; ordinary employer calculation and controlling-holder/relative exclusions.</li><li><a href="${retained.spread}#page=2" target="_blank" rel="noopener">Retained Form 116ג · both pages checked</a>, printed12.2023; <a href="${S.spread}" target="_blank" rel="noopener">original host ↗</a>.</li><li><a href="${retained.circular}#page=5" target="_blank" rel="noopener">Retained Circular 2/2022 · PDF4–6</a>, cover includes7April2024 update; <a href="${S.circular}" target="_blank" rel="noopener">original host ↗</a>.</li><li>The 2025 annual guide PDF34 and April2026 payroll booklet PDF13 independently give the ordinary ₪13,750 annual ceiling. The death-grant ceiling is different and outside this component.</li></ul><a href="legal/severance-sources.json" download>Download source URLs, read scopes and SHA-256 fingerprints ↓</a></details><section class="grant-choices"><article><span class="eyebrow">DEPARTURE / טופס161</span><h4>Start with the departure record.</h4><p>Employer Part A identifies the employment and payments. Employee Part B records requests and declarations. Part C determines the employer’s instructions or referral to the assessing office. The 150% formula alone does not establish that the employer may handle the case.</p><a href="#forms/leave">Find official departure guidance →</a></article><article><span class="eyebrow">CONTINUITY / רצף</span><h4>Leaving money is a separate route.</h4><p>Pension continuity and severance continuity have different conditions. A return from an earlier continuity can join prior events and change the calculation. This worksheet excludes those cases; do not enter the old fund balance as a new isolated grant.</p><a href="#year-end/continuity-spreading">Check the continuity withdrawal years →</a></article><article><span class="eyebrow">PENSION / סעיף9א</span><h4>Keep the later picture in view.</h4><p>Withdrawal can reduce the capital left for retirement. Separately, relevant exempt grants can reduce the later monthly pension exemption. These are different effects; tax exemption does not replenish withdrawn savings.</p><a href="#year-end/retirement">Review the pension exemption basket →</a></article></section><p class="field-help grant-limits">Selected 2025/2026 ordinary component, researched 7 November 2026 against the retained law, Form 161, 2018 enlargement instruction, annual 2025 guide, 2026 payroll table and spreading sources. Complete historical, regulations, later-instruction and individual treatment review remains pending. No grant eligibility, official election, withdrawal permission, payable withholding, filing deadline, pension-offset indexing or complete income tax is determined. Inputs stay in this browser session; downloads are local.</p></div>`;
 mountCoveredGrantYears(e);
 mountGrantSpreadingDocuments(e);
 mountBackwardRequest(e);
 mountGrantReturn(e);
 e.addEventListener('click',event=>{const b=event.target.closest('[data-grant-example]');if(b){const x=examples[b.dataset.grantExample];$('grantSalary').value=x.salary;$('grantYears').value=x.years;$('grantEmployer').value=x.employer;$('grantFunds').value=x.funds;$('grantOther').value=x.other;$('grantYear').value='2026';$('grantBasis').value='authority';$('grantClaimMode').value='maximum';$('grantScope').checked=false;clear();sync();$('grantStatus').textContent='Constructed example loaded. Verify and confirm its scope before calculating.';}if(event.target.closest('#grantDownload'))download(false);if(event.target.closest('#grantSpreadDownload'))download(true);});
 $('grantForm').addEventListener('input',event=>{if(event.target.id!=='grantScope')$('grantScope').checked=false;clear();sync();});
 $('grantForm').addEventListener('reset',()=>{queueMicrotask(()=>{clear();sync();});});
 $('grantForm').addEventListener('submit',event=>{event.preventDefault();try{if($('grantForm').reportValidity())render();}catch(error){clear();$('grantStatus').textContent=error.message;}});
 $('grantSpreadForm').addEventListener('input',event=>{schedule=null;$('grantSpreadOutput').hidden=true;if(event.target.id!=='grantSpreadScope')$('grantSpreadScope').checked=false;if(['grantStart','grantSpreadDirection'].includes(event.target.id))$('grantLate').checked=false;$('grantSpreadStatus').textContent='Confirm the selected allocation scope again after a change.';sync();});
 $('grantSpreadForm').addEventListener('submit',event=>{event.preventDefault();try{if($('grantSpreadForm').reportValidity())renderSpread();}catch(error){schedule=null;$('grantSpreadOutput').hidden=true;$('grantSpreadStatus').textContent=error.message;}});sync();
}
