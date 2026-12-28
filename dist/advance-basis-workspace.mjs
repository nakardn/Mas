import {downloadBlob} from './localized-download.mjs';
import {determiningAssessmentYear,determiningAdvanceBasis,advanceRevisionComparison,newTaxpayerAdvanceEstimate,reducedAdvanceExposure,advanceBasisCSV,spouseAdvanceReconciliation} from './advance-basis.mjs';
import {canTransferAdvanceBasis} from './advance-order.mjs';
import {useAssessmentYearForOrder} from './advance-order-workspace.mjs';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),money=n=>n===null?'Not determined':new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2}).format(n);
const titles={determining:'A disputed assessment needs two comparisons.',revision:'A forecast can support a change. It does not issue one.','new-taxpayer':'Start with estimated tax. Keep the declarations.',exposure:'A reduction can leave an interest exposure.'};
let route='determining',current=null,serial=0;
const input=(k,t,v)=>`<label>${t}<input id="ab-${k}" type="number" min="0" max="1000000000000" step="any" value="${v}" required></label>`,select=(k,t,a)=>`<label>${t}<select id="ab-${k}">${a.map(([v,s])=>`<option value="${v}">${s}</option>`).join('')}</select></label>`,bool=(k,t,v=true)=>select(k,t,[['yes','Yes'],['no','No']]).replace('<select id="ab-'+k+'">','<select id="ab-'+k+'">').replace(v?'<option value="yes">':'<option value="no">',v?'<option value="yes" selected>':'<option value="no" selected>');
const check=(k,t)=>`<label class="check"><input type="checkbox" id="ab-${k}" required><span>${t}</span></label>`,fact=(s,n)=>`<article><span>${s}</span><b>${money(n)}</b></article>`;
const spouseAdvances = `<details id="basisSpouseAdvances" class="dp-sources">
 <summary>Reconcile advance payments on a shared spouse file</summary>
 <p>Section 174א treats spouses as one taxpayer for the Ordinance’s advance-payment rules and preserves their rights under §66א.</p>
 <form id="spouseAdvancesForm">
  <label>Gross advance demand for the period, before the entries below (₪)<input type="number" min="0" max="1000000000000" step="0.01" name="demand" required></label>
  <p class="field-help">Give the same payment or posted credit the same short alias wherever it appears. Use labels like “payment A”. Keep real receipt numbers, tax identifiers and documents in your own records.</p>
  <div data-shared-entries></div>
  <button type="button" class="subtle" data-shared-add>Add a payment or credit</button>
  <label class="check"><input type="checkbox" name="sameFileVerified" required><span>I verified that the gross demand and every posted entry apply to the same advance file and period. I reconciled aliases against the actual records.</span></label>
  <div class="form-actions"><button type="submit" class="primary">Reconcile the recorded amounts →</button><button type="reset" class="subtle">Clear this comparison</button></div>
  <p role="status" data-shared-status></p>
 </form>
 <section class="dp-output" data-shared-result aria-live="polite" hidden></section>
 <p><a href="./legal/income-tax-ordinance-btl.pdf#page=144" target="_blank" rel="noopener">Read §§174א–177 ↗</a> · <a href="https://www.gov.il/he/service/itc-payment-online-incometax" target="_blank" rel="noopener">Official advance-payment service ↗</a></p>
</details>`;

function bindSpouseAdvances(){
 const form=$('spouseAdvancesForm'),entries=form.querySelector('[data-shared-entries]'),add=form.querySelector('[data-shared-add]');
 const verification=form.elements.sameFileVerified,status=form.querySelector('[data-shared-status]'),result=form.parentElement.querySelector('[data-shared-result]');
 function clearSpouseResult(){
  result.hidden=true;status.textContent='';
 }
 function addEntry(focus=false){
  const row=document.createElement('fieldset');
  row.className='ab-period';
  row.innerHTML='<label>Entry alias<input name="alias" maxlength="80" required></label><label>Entry type<select name="kind"><option value="cash">Cash payment</option><option value="posted-credit">Credit already posted to advances</option></select></label><label>Amount (₪)<input name="amount" type="number" min="0" max="1000000000000" step="0.01" required></label><button type="button" class="subtle">Remove entry</button>';
  row.querySelector('button').addEventListener('click',()=>{
   row.remove();add.disabled=false;verification.checked=false;clearSpouseResult();add.focus();
  });
  entries.append(row);
  add.disabled=entries.childElementCount>=24;
  if(focus)row.querySelector('input').focus();
 }
 add.addEventListener('click',()=>{addEntry(true);verification.checked=false;clearSpouseResult();});
 form.addEventListener('input',event=>{if(event.target!==verification)verification.checked=false;clearSpouseResult();});
 form.addEventListener('reset',()=>{
  entries.replaceChildren();add.disabled=false;addEntry();clearSpouseResult();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();clearSpouseResult();
  try{
   const records=[...entries.children].map(row=>({
    alias:row.querySelector('[name=alias]').value,kind:row.querySelector('[name=kind]').value,amount:row.querySelector('[name=amount]').valueAsNumber,
   }));
   const r=spouseAdvanceReconciliation({demand:form.elements.demand.valueAsNumber,records,sameFileVerified:verification.checked});
   const heading=r.conflicts.length?'Resolve mismatched records':money(r.remaining)+' left from these records';
   result.innerHTML=`<h4>${heading}</h4>${r.conflicts.length?
    `<p>These aliases have different amounts or entry types: ${r.conflicts.map(esc).join(', ')}. Match each against the posted entries before using a total.</p>`:
    `<p>Gross demand ${money(r.demand)} − cash ${money(r.cashPaid)} − posted credits ${money(r.postedCredits)}.</p>
     <p>Unique entries: ${r.uniqueRecords}. Duplicate copies skipped: ${r.duplicates}.${r.excess?` Recorded payments and credits exceed the demand by ${money(r.excess)}. Compare with the official balance.`:''}</p>`}`;
   result.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
 addEntry();
}
function clear(){current=null;$('basisResult').hidden=true;$('basisPlaceholder').hidden=false;$('basisStatus').textContent='';}
function unconfirm(){for(const x of $('basisChecks').querySelectorAll('input'))x.checked=false;}
function addPeriod(v={}){const row=document.createElement('div');row.className='ab-period';row.dataset.id='P'+(++serial);row.innerHTML=`<label>Period alias<input data-ab-period="label" maxlength="80" value="${esc(v.label??'Notice period '+$('ab-periods').children.length)}" required></label><label>Percentage of estimated tax<input data-ab-period="percentage" type="number" min="0" max="100" step="any" value="${v.percentage??10}" required></label><button class="subtle" type="button" data-ab-remove>Remove</button>`;$('ab-periods').append(row);$('ab-add').disabled=$('ab-periods').children.length>=12;}
function branchFields(){const b=$('ab-branch').value;let fields='',checks=check('branchVerified','The exact section 180 branch, taxpayer, assessment period, original notices and governing year have been independently established (or are explicit scenario assumptions).');
 if(b==='reduction'){fields=input('forecastTax','Supported current-year tax forecast · before advance payments (₪)',60000)+input('determiningTax','Determining-year tax liability (₪)',100000)+bool('booksRequired','Required to keep books?')+bool('booksKept','Required books actually kept?');checks+=check('reductionScope','The forecast is supported by income, expenses and tax calculations. The officer must be satisfied; the request does not change the current demand by itself.');}
 if(b==='filed-return'){fields=input('filedReturnTax','Tax under the section 131 return filed during this year (₪)',140000)+input('upliftFactor','Established authorized uplift factor · 1 means none',1);checks+=check('filedDuringYearVerified','The section 131 return was actually filed within the current advance year. Its tax figure and processing history are reconciled.')+check('upliftVerified','Any uplift is established by the governing instrument. The factor 1 example assumes no uplift. For the captured 2026 fixed-amount order, use the separate order tool and its floor comparison.');}
 if(b==='forecast-increase'){fields=input('forecastTax','Supported expected current-year tax (₪)',120000);checks+=check('reasonableGroundsVerified','Reasonable grounds for the officer’s forecast are established or explicitly assumed. Meeting the 20% / ₪500,000 numerical condition does not issue a decision or decide an objection.');}
 if(b==='books-transition'){fields=input('priorReturnTax','Tax under the preceding-year books-based return (₪)',65000)+bool('individual','Taxpayer is an individual?')+bool('currentBooksKept','Books kept in the current advance year?')+bool('priorBooksKept','Books kept in the preceding year?')+bool('baseBooksKept','Books kept in the old advance-basis year?',false)+bool('baseBooksRequired','Books were required in that old basis year?',false);checks+=check('priorReturnVerified','The immediately preceding-year return is filed and based on books. The old advance-basis year is a different, verified year; both its no-books and no-duty conditions are established.');}
 $('ab-branchFields').innerHTML=fields;$('basisBranchChecks').innerHTML=checks;clear();unconfirm();
}
function updateFinalComparator(){
 const disputed=$('ab-disputedTax');
 if(!disputed)return;
 const hasDispute=disputed.value!==''&&Number(disputed.value)>0;
 const pending=$('ab-finalComparatorPending');
 pending.disabled=!hasDispute;
 pending.closest('label').hidden=!hasDispute;
 if(!hasDispute)pending.checked=false;
 const needsComparator=hasDispute&&!pending.checked;
 for(const id of ['ab-lastFinalTax','ab-finalityVerified']){
  const input=$(id);
  input.disabled=!needsComparator;
  input.closest('label').hidden=!needsComparator;
 }
}
function form(){clear();$('basisAssessmentHistory').hidden=route!=='determining';$('basisHeading').textContent=titles[route];for(const a of document.querySelectorAll('[data-basis-route]'))a.setAttribute('aria-current',a.dataset.basisRoute===route?'page':'false');let fields='',checks='';
 if(route==='determining'){fields=input('assessedTax','Assessed determining-year tax (₪)',100000)+input('disputedTax','Part of that tax actually disputed (₪)',40000)+input('lastFinalTax','Latest tax fixed by a final determination (₪)',75000)+'<label class="check"><input type="checkbox" id="ab-finalComparatorPending"><span>I cannot establish the latest final tax amount yet</span></label>';checks=check('cutoffVerified','The section 174 determining year is established from assessments as of 1 January of the advance year, including the actual filing and processing history. This is tax liability, not turnover, taxable income or unpaid cash.')+check('finalityVerified','The dispute and its exact amount are documented. “Final” here means no longer open to objection or appeal; a recently printed notice is not automatically final. The latest final tax comparator is established.');}
 if(route==='revision'){fields=select('branch','Section 180 route',[['reduction','180(a) · supported reduction request'],['filed-return','180(b)(1) · return filed during the year'],['forecast-increase','180(b)(2) · expected tax increase threshold'],['books-transition','180(c) · individual bookkeeping transition']])+input('currentAdvances','Current annual advances · obligation before cash offsets (₪)',100000)+'<div class="dp-grid" id="ab-branchFields"></div>';checks='<div id="basisBranchChecks"></div>';}
 if(route==='new-taxpayer'){fields=input('estimatedTax','Supported estimated annual tax · before advance payments (₪)',48000)+'<p class="dp-note">This is estimated tax on the relevant taxable income, after substantive tax relief and before prepayments. It is not turnover, taxable profit or the cash left after withholding. Use the annual tools to support the estimate, then reconcile all income and special regimes.</p><div id="ab-periods"></div><button type="button" class="subtle" id="ab-add">＋ Add a notice period</button>';checks=check('entryConditionsVerified','The person has taxable income and was not previously charged tax or assessed, within the actual section 181 conditions. Opening a new business alone is not treated as proving those conditions.')+check('estimateVerified','The estimated tax is supported by a complete relevant income/tax forecast. MAS allocates the entered tax estimate; it does not establish its correctness or a new annual assessment.')+check('scheduleVerified','The percentages and periods are independently established under the applicable demand/instruments. The example uses ten 10% shares only as a constructed allocation, not a calendar or universal schedule.');}
 if(route==='exposure'){fields=input('originalAdvances','Original annual advance obligation (₪)',100000)+input('reducedAdvances','Annual obligation remaining after the reduction (₪)',60000)+input('returnTax','Tax under the filed annual return (₪)',85000)+select('reductionReason','Reason for the reduction',[['other','Other grounds · specified relief tax is added back'],['specified-relief','Because of the specified 20A / 46A relief']])+input('specifiedReliefTax','Established tax saved by the exact section 190(a)(3) relief (₪)',0)+input('paidOnAdvances','Actual payments on these advances · reconciled allocation (₪)',70000);checks=check('reductionVerified','The original and reduced annual obligations, actual reduction request, reason and filed return are established. This is the excessive-reduction branch, not ordinary lateness, an unreported business start or a weekly debt penalty.')+check('reliefVerified','Any section 190(a)(3) tax saving is independently established for the specified financing of another person’s R&D / qualifying 46A donation (or governing equivalent), with no double count. This is actual tax saved, not donation or expense cost; ordinary section 46 is not automatically included. Mixed or uncertain reduction grounds need separate analysis.')+check('paymentsVerified','Actual payments on these advances are established. They are allocated first to the reduced remainder, then to the exposure principal. Payment dates and prior accrual still need reconciliation; a later payment does not erase earlier interest.');}
 $('basisFields').innerHTML=`<div class="dp-grid"><label>Case alias · no tax identifiers<input id="ab-label" maxlength="120" required value="${route==='determining'?'Disputed assessment illustration':route==='revision'?'Advance change illustration':route==='new-taxpayer'?'New taxpayer estimate':'Reduced advance illustration'}"></label>${select('mode','Evidence state',[['scenario','Scenario · assumed figures'],['records','Independently reconciled supplied records']])}${fields}</div>`;
 $('basisChecks').innerHTML='<legend>Establish the scope and figures</legend>'+check('scopeVerified','This selected 2026 component uses the stated law and official guidance. Special assessment periods, applicable orders, actual decisions and exceptions must be separately established.')+check('figuresVerified','All entered amounts refer to this one taxpayer and the correct tax/advance periods. I have reconciled the source records or explicitly assume them for this scenario.')+checks;
 if(route==='revision')branchFields();if(route==='new-taxpayer')for(let i=1;i<=10;i++)addPeriod({label:'Constructed share '+i,percentage:10});
 updateFinalComparator();
}
function read(){const p={year:2026},n=k=>{const s=$('ab-'+k)?.value;return s===''||s===undefined?NaN:Number(s);};for(const x of $('basisForm').querySelectorAll('input[id^="ab-"]:not(:disabled),select[id^="ab-"]:not(:disabled)')){const k=x.id.slice(3);p[k]=x.type==='checkbox'?x.checked:x.type==='number'?n(k):x.value;}
 for(const k of ['booksRequired','booksKept','individual','currentBooksKept','priorBooksKept','baseBooksKept','baseBooksRequired'])if(k in p)p[k]=p[k]==='yes';
 if(route==='new-taxpayer')p.periods=[...$('ab-periods').children].map(e=>({id:e.querySelector('[data-ab-period="label"]').value,percentage:Number(e.querySelector('[data-ab-period="percentage"]').value)}));return p;
}
function comparisonBars(rows){const max=Math.max(1,...rows.map(x=>x[1]));return `<div class="ab-bars">${rows.map(([s,n])=>`<div><span>${s}</span><b>${money(n)}</b><i style="width:${Math.max(0,n)/max*100}%"></i></div>`).join('')}</div>`;}
function readAssessmentYear(){
 const assessments=[...$('basisAssessmentRows').children].map(row=>({
  taxYear:Number(row.querySelector('[type=number]').value),
  assessmentDate:row.querySelector('[type=date]').value
 }));
 return determiningAssessmentYear(assessments);
}
function render(r){
 const {valid,year}=readAssessmentYear();
 const transfer=canTransferAdvanceBasis(r,valid?year:null);
 current=transfer?{...r,determiningYear:year}:r;
 let value,caption,body;
 if(route==='determining'){value=r.selectedBase;caption=r.specialRule?'Selected section 178 comparison base · before governing advance rates/orders':'Ordinary determining-year tax · starting basis before rates and orders';body=comparisonBars([['Undisputed determining-year tax',r.undisputedTax],...(r.lastFinalTax===null?[]:[['Latest final tax',r.lastFinalTax]]),['Selected comparison base',r.selectedBase]])+`<p>${r.specialRule?'The disputed determining-year total exceeds the latest final tax. The greater of the undisputed part and latest final amount is selected.':r.disputedTax===0?'There is no disputed amount in the supplied assessment. Use its assessed tax as the starting basis.':'The assessed tax does not exceed the latest final tax. Use the ordinary determining-year tax for this comparison.'}</p><p>Use the selected base with the applicable advance rate, adjustment order and demand method. Reconcile actual offsets separately.</p>`;}
 if(route==='determining'&&r.selectedBase===null){
  caption='Advance basis pending · latest final tax needed';
  body=comparisonBars([['Assessed determining-year tax',r.assessedTax],['Undisputed determining-year tax',r.undisputedTax]])+
   '<p>Check which tax was most recently fixed by a determination that can no longer be challenged by objection or appeal. If you have no such determination, ask the assessing office to confirm the basis for your actual advance notice.</p>';
 }
 if(route==='revision'){const b=r.branch;value=b==='reduction'?r.requestGap:b==='books-transition'?r.reductionReference:r.increaseReference;caption=b==='reduction'?'Advance obligation less forecast · arithmetic gap, not a granted reduction':b==='books-transition'?'Selected statutory transition reduction reference':'Selected increase reference · no officer decision issued';body=`<div class="dp-facts">${fact('Current annual advance obligation',r.currentAdvances)}${fact(b==='filed-return'?'Return tax after established uplift':b==='books-transition'?'Preceding-year books-based return tax':'Supported current-year tax forecast',r.comparisonTax??r.priorReturnTax??r.forecastTax)}</div>`;
  if(b==='reduction')body+=`<p>Forecast below determining-year tax: <strong>${r.comparisonMet?'yes':'no'}</strong>. Required-books bar: <strong>${r.booksBar?'present':'not present on supplied facts'}</strong>. ${r.reviewCandidate?'The supplied comparisons support review of a request; the assessing officer must be satisfied.':'The supplied facts do not meet this selected reduction-request condition.'}</p><p>The current-demand gap and statutory determining-year comparison are distinct. This worksheet does not prescribe a new rate, cancel an installment or grant a refund.</p>`;
  if(b==='filed-return')body+=`<p>Entered return tax × established uplift factor ${r.upliftFactor} is compared with annual advances. A positive difference supports the stated discretionary increase branch. Verify the actual section 131 filing, order, notice and processing history.</p>`;
  if(b==='forecast-increase')body+=`<div class="dp-facts">${fact('20% of current advances',r.percentageThreshold)}${fact('Stated amount threshold',r.amountThreshold)}${fact('Lower threshold selected',r.threshold)}${fact('Expected tax less advances · signed',r.signedDifference)}</div><p>Numerical increase condition: <strong>${r.comparisonMet?'met':'not met'}</strong>. Equality reaches the threshold; there must also be a positive increase. The assessing officer needs reasonable grounds and retains discretion. Objection and appeal records require the actual decision.</p>`;
  if(b==='books-transition')body+=`<p>All individual/bookkeeping transition facts: <strong>${r.factsMet?'met on supplied facts':'not met'}</strong>. Prior return tax lower than advances: <strong>${r.comparisonMet?'yes':'no'}</strong>. This statutory reduction branch requires both tests; the amount is not an optional forecast request under 180(a). Reconcile the actual updated notice and account before treating it as effective.</p>`;
  body+='<p><a href="#forms/withholding">Prepare the official 2216A request and supporting evidence →</a> · A pending request does not itself replace the demand.</p>';
 }
 if(route==='new-taxpayer'){value=r.allocatedAdvance;caption='Selected gross advance shares of the supplied estimated tax · before eligible offsets';body=`<div class="dp-facts">${fact('Supplied estimated annual tax',r.estimatedTax)}${fact('Estimate not allocated in these shares',r.unallocatedEstimate)}</div><p>Total selected shares: <strong>${r.totalPercentage}%</strong>. These are shares of tax, not a tax rate on business turnover.</p><div class="dp-table"><table><thead><tr><th>Period alias</th><th>Tax share</th><th>Gross advance</th></tr></thead><tbody>${r.rows.map(x=>`<tr><td>${esc(x.id)}</td><td>${x.percentage}%</td><td>${money(x.grossAdvance)}</td></tr>`).join('')}</tbody></table></div><ol class="ab-declarations"><li>${r.firstDeclaration}</li><li>${r.secondDeclaration}</li></ol><p>No declaration, or reasonable grounds to consider declarations incorrect, can lead to an officer’s best-judgment determination with the stated objection/appeal treatment. MAS does not make that determination. The captured law refers to 175 or 176; section 176 is repealed and is not recreated as a current route.</p><p><a href="#year-end/advances">Reconcile separately verified non-salary withholding →</a> · <a href="#year-end/reconcile">Prepare a supporting annual income/tax picture →</a></p>`;}
 if(route==='exposure'){value=r.exposureBase;caption='Selected section 190(a)(2) exposure principal · interest and indexation are not calculated';body=comparisonBars([['Original annual advances',r.originalAdvances],['Reduced annual obligation',r.reducedAdvances],['Return tax after specified adjustment',r.comparisonTax]])+`<div class="dp-facts">${fact('Reduction amount · upper cap',r.reduction)}${fact('Actual specified relief tax added back',r.addback)}${fact('Payments first allocated to reduced remainder',r.paidToRemainder)}${fact('Payments then allocated to exposure principal',r.paidToExposure)}${fact('Unpaid reduced remainder',r.unpaidRemainder)}${fact('Exposure principal left after entered payments',r.unpaidExposurePrincipal)}${fact('Payment amount requiring separate account reconciliation',r.unassignedPayment)}</div><p>The exposure base is the smaller of the reduction and the positive difference between adjusted return tax and the reduced remainder. The law gives a mid-year / special-period starting point and a year-end or earlier payment endpoint. Dates, CPI, interest, other debts and section 195A allocation still require actual records.</p><p>Payments reduce the remainder first. The remaining-principal figure does not retrospectively reduce the original exposure base or erase interest accrued before a payment. No interest charge, sanction, waiver or cash refund is determined here.</p>`;}
 $('basisPlaceholder').hidden=true;$('basisResult').hidden=false;$('basisResult').innerHTML=`<span class="eyebrow">2026 · ${r.mode==='scenario'?'CONSTRUCTED / INCOMPLETE SCENARIO':'SUPPLIED RECONCILED FIGURES'}</span><h4>${esc(r.label)}</h4><h3>${money(value)}</h3><p>${caption}</p>${body}${transfer?`<p>The transfer uses the ${year} determining year from your assessment history. Confirm the tax figures above belong to that year.</p><button id="ab-transfer" type="button" class="secondary">Use ${year} and this basis in the advance-order worksheet</button>`:''}<button id="ab-export" type="button" class="secondary">Download advance-setting trail · CSV</button>`;$('basisStatus').textContent='Selected component updated. No assessment, demand, approval, declaration or payment was issued.';
}
function bindAssessmentHistory(){
 const rows=$('basisAssessmentRows');
 const useYear=$('basisUseAssessmentYear');
 function update(){
  const {valid,year}=readAssessmentYear();
  $('basisAssessmentYear').textContent=!rows.children.length?'Add an assessment to start.':
   !valid?'Complete or remove rows with missing or invalid dates or tax years.':
   year===null?'None of the supplied assessments meet the 1 January 2026 cutoff.':
   'Determining year from the supplied assessments: '+year+'.';
  useYear.disabled=!valid||year===null;
  return valid?year:null;
 }
 useYear.addEventListener('click',()=>{
  const year=update();
  if(year!==null)useAssessmentYearForOrder(year);
 });
 function historyChanged(){
  clear();
  unconfirm();
  update();
 }
 rows.addEventListener('input',historyChanged);
 $('basisAddAssessment').addEventListener('click',()=>{
  const row=document.createElement('fieldset');
  row.className='ab-period';
  row.innerHTML='<label>Assessed tax year<input type="number" min="1900" max="2025" step="1"></label><label>Assessment date<input type="date"></label><button type="button" class="subtle">Remove assessment</button>';
  row.querySelector('button').addEventListener('click',()=>{
   row.remove();
   historyChanged();
   $('basisAddAssessment').focus();
  });
  rows.append(row);
  historyChanged();
  row.querySelector('input').focus();
 });
}
export function bindAdvanceBasisWorkspace(){const e=document.createElement('details');e.id='basisWorkspace';e.className='explainer dp-workspace lp-workspace';e.innerHTML=`<summary><strong id="basisTitle" tabindex="-1">Setting &amp; changing advances · בסיס המקדמות</strong><span>＋</span></summary><div class="method"><span class="eyebrow">178 · 180 · 181 · 190 / SELECTED 2026 COMPONENTS</span><h3 id="basisHeading"></h3><p>An advance is a payment toward a tax year. Its assessment basis, current demand, actual payments and final tax bill are different figures. Start with the document and the correct legal branch.</p><nav aria-label="Advance-setting route"><a href="#year-end/advance-basis/determining" data-basis-route="determining">Disputed determining year</a><a href="#year-end/advance-basis/revision" data-basis-route="revision">Change an advance</a><a href="#year-end/advance-basis/new-taxpayer" data-basis-route="new-taxpayer">First tax estimate</a><a href="#year-end/advance-basis/exposure" data-basis-route="exposure">Reduction exposure</a></nav><details id="basisAssessmentHistory" class="dp-sources">
 <summary>Find the determining tax year from your assessments</summary>
 <p>Enter the tax year and verified assessment date from each relevant assessment for the same taxpayer. Include assessments under objection. For the advance-payment rules, spouses count as one taxpayer subject to §66א. Use the records for the applicable taxpayer file.</p>
 <div id="basisAssessmentRows"></div>
 <button type="button" class="subtle" id="basisAddAssessment">Add an assessment</button>
 <p id="basisAssessmentYear" role="status">Add an assessment to start.</p>
 <button type="button" class="subtle" id="basisUseAssessmentYear" disabled>Use this year in the advance-order worksheet</button>
 <p class="field-help">This copies only the year. The advance-order worksheet asks you to enter the verified tax basis and confirm that the fixed-amount order applies.</p>
 <p>For 2026, use the latest tax year assessed by 1 January 2026, including that date. A return filing date alone does not establish when an assessment existed. Reconcile any subsequent demand changes separately.</p>
 <a href="legal/income-tax-ordinance-btl.pdf#page=144">Read §§174–174א</a>
 </details>${spouseAdvances}<div class="dp-layout"><form id="basisForm"><div id="basisFields"></div><fieldset id="basisChecks"></fieldset><div class="form-actions"><button type="submit" class="primary">Trace the advance basis →</button><button type="reset" class="subtle">Reset advance-setting example</button></div><p id="basisStatus" role="status"></p></form><div><div class="dp-output" id="basisPlaceholder"><span class="eyebrow">ASSESSMENT → BASIS → NOTICE → PAYMENTS</span><h3>Find the starting figure.<br>Then follow the changes.</h3><p>The example figures are constructed. Confirm the exact assumptions to explore them, or use independently reconciled records. Keep personal identifiers and documents outside this tool.</p><p>A lower estimate is useful evidence. A pending request is not an approval.</p></div><section class="dp-output" id="basisResult" aria-label="Advance-setting calculation result" hidden></section></div></div><div class="dp-explain"><h4>Three percentages can mean three different things.</h4><p>A tax rate applies to taxable income. A turnover-advance rate applies to the legally defined turnover. A share such as 10% under an estimated-tax allocation applies to the annual tax estimate itself. Substituting one base for another can produce a plausible but wrong result.</p><p>The Tax Authority’s 2025 annual guide includes instructions for advances in 2026. Its worked example uses ₪12,000 tax on ₪120,000 qualifying turnover: a 10% turnover-advance rate. That example does not mean every new taxpayer owes 10% of turnover.</p></div><details class="dp-sources"><summary>Inspect the law, official guidance and remaining limits</summary><p><a href="legal/income-tax-ordinance-btl.pdf#page=144" target="_blank" rel="noopener">Official Ordinance · PDF 144–145 ↗</a>: 174 defines the determining year, 178 supplies the disputed-tax comparison, 180 distinguishes reduction/increase/bookkeeping-transition branches, and 181 supplies the new-taxpayer estimate/declarations framework. <a href="#year-end/advance-refund-history">Review the separate 2020 advance-refund dates →</a></p><p><a href="legal/income-tax-ordinance-btl.pdf#page=147" target="_blank" rel="noopener">Section 190 · PDF 147–148 ↗</a>: the selected excessive-reduction principal and specified-relief adjustment are separate from ordinary late advances, unreported business commencement and the separate improper-offset rule in 190A.</p><p><a href="legal/evidence/deposit-annual2025.pdf#page=118" target="_blank" rel="noopener">Tax Authority annual guide · PDF 118–120 / printed 116–118 ↗</a>: current demand, 2026 advance methods, documentary offsets, reduction requests, bookkeeping bar, 20% / ₪500,000 discretionary increase threshold and excessive-reduction exposure. Demand schedules depend on the actual notice and governing instruments; this tool does not generate payment dates.</p><p><a href="https://www.gov.il/he/service/itc-2216a" target="_blank" rel="noopener">Official 2216A reduction service ↗</a> calls for a reasoned, supported, signed request to the appropriate assessing office. The service/guide state 31 January of the following year as the ordinary request limit; extensions, special facts and a case-specific legal deadline must be separately verified. MAS neither files nor grants the request. Hebrew 2216 representative-service wording and its English translation differ; use the actual applicable form and office instructions.</p><p><a href="#year-end/advance-order/rates">Inspect the captured 2026 fixed-amount order and floor →</a></p><p>Special periods, other adjustment/uplift orders, exact turnover exclusions, corporate controlling-owner adjustments, new-taxpayer complete forecast correctness, mixed 190(a)(3) relief grounds, actual payment timing/interest/indexation, account allocation, notices, objections and all comprehensive legal/regulatory/effective-date review remain pending. The numbers here do not certify a liability or direct a transaction.</p><p><a href="#year-end/advances">Existing advance/withholding reconciliation →</a> · <a href="#year-end/excess/expense">Separate excess-expense advances →</a> · <a href="#year-end/collection/advances">Prepare an actual late-advance notice →</a></p></details></div>`;$('excessWorkspace').insertAdjacentElement('afterend',e);bindAssessmentHistory();bindSpouseAdvances();const update=()=>{const m=location.hash.match(/^#year-end\/advance-basis\/(determining|revision|new-taxpayer|exposure)$/);if(m){route=m[1];form();}};form();update();window.addEventListener('hashchange',update);e.addEventListener('input',ev=>{if(ev.target.closest('#basisAssessmentHistory, #basisSpouseAdvances'))return;if(['ab-disputedTax','ab-finalComparatorPending'].includes(ev.target.id))updateFinalComparator();clear();if(!ev.target.closest('#basisChecks'))unconfirm();});e.addEventListener('change',ev=>{if(ev.target.id==='ab-branch')branchFields();});e.addEventListener('click',ev=>{if(ev.target.id==='ab-add'){addPeriod();clear();unconfirm();}const b=ev.target.closest('[data-ab-remove]');if(b){b.closest('.ab-period').remove();$('ab-add').disabled=false;clear();unconfirm();}});$('basisForm').addEventListener('reset',()=>setTimeout(form,0));$('basisForm').addEventListener('submit',ev=>{ev.preventDefault();try{const p=read();render(({determining:determiningAdvanceBasis,revision:advanceRevisionComparison,'new-taxpayer':newTaxpayerAdvanceEstimate,exposure:reducedAdvanceExposure})[route](p));}catch(error){clear();$('basisStatus').textContent=error.message;}});$('basisResult').addEventListener('click',ev=>{if(ev.target.id==='ab-transfer'&&current?.determiningYear){
 const {valid,year}=readAssessmentYear();
 if(valid&&year===current.determiningYear)useAssessmentYearForOrder(year,current);
 }if(ev.target.id==='ab-export'&&current){const u=URL.createObjectURL(downloadBlob([advanceBasisCSV(current)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=`MAS-2026-advance-basis-${current.kind}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});}
