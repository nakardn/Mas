import {downloadBlob} from './localized-download.mjs';
import {mountAnnualPassive} from './annual-passive-workspace.mjs';
import {mountAnnualRental} from './annual-rental-workspace.mjs';
import {mountAnnualShares} from './annual-share-workspace.mjs';
import {annualLedger,annualPrizeBaseline,monthlyTaxablePay,nationalInsuranceReporting2025,nationalInsuranceBenefitSpread} from './annual-ledger.mjs';
import {getForm134EmploymentDraft} from './employer-contribution-workspace.mjs';
import {getSelectedPensionInputs} from './pension-workspace.mjs';
import {getSelectedCareInputs} from './care-workspace.mjs';
import {getSelectedStudyInputs} from './points-workspace.mjs';
import {studyCredit} from './study-credit.mjs';
import {getSelectedPeriodInputs} from './period-workspace.mjs';
import {csv} from './exports.mjs';
import {getSelectedFamilyInputs,getSelectedMarriageInputs} from './family-workspace.mjs';
import {marriageCalendar} from './family-relief.mjs';
import {getSelectedBusinessInputs,getSelectedTrainingInputs,getSelectedNIInputs} from './deductions-workspace.mjs';
import {businessProfit,niDeduction} from './business-deductions.mjs';
import {getSelectedMicroInputs} from './small-business-workspace.mjs';
import {microBusinessIncome} from './small-business.mjs';
import {getSelectedLocalityInputs,getSelectedShiftInputs} from './work-relief-workspace.mjs';
import {YOUTH_SALARY_SOURCES,youthCreditAge} from './youth-salary.mjs';
const $=id=>document.getElementById(id),money=v=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',maximumFractionDigits:2}).format(v),months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const number=e=>e.value===''?NaN:Number(e.value),fields=['taxable','insured','pension','withheld'];
const titles=['Taxable income','Insured employment income','Own payroll pension payments','Income tax withheld'];
const numeric=(label,value=0,attrs='')=>`<input type="number" min="0" max="1000000000" step="any" value="${value}" aria-label="${label}" ${attrs}>`;
let passiveUI=null,rentalUI=null,shareUI=null;
let sequence=0,current=null,pensionInputs=null,careInputs=null,careInvalidated=false,familyInputs=null,marriageInputs=null,familyInvalidated=false,businessSource=null,microSource=null,trainingInputs=null,niInputs=null;
let prizeBaseline = null;
const deductionInvalid=new Set();
let shiftSource=null,shiftInvalidated=false,localityInputs=null,localityInvalidated=false;
let studyInputs=null,studyInvalidated=false,periodInputs=null,periodInvalidated=false;
function resetDeductionLinks(){businessSource=null;microSource=null;trainingInputs=null;niInputs=null;deductionInvalid.clear();}
export const getAnnualPrizeBaseline = () => prizeBaseline;
function updatePrizeBaseline(result) {
  const next = annualPrizeBaseline(result);
  if (prizeBaseline === null && next === null) return;
  prizeBaseline = next;
  document.dispatchEvent(new CustomEvent('mas:annual-prize-baseline-changed'));
}
function clear(message='Build the ledger after verifying the evidence and selected reliefs.'){
 current=null;$('reconcileResult').hidden=true;$('reconcilePlaceholder').hidden=false;$('reconcileStatus').textContent=message;
 updatePrizeBaseline(null);
}
function unconfirm(){for(const id of ['reconcileScope','reconcilePointsVerified','reconcileNoDuplicate','reconcileGiftsVerified','reconcileNIGainScope','reconcileWorkCreditsCoordinated','reconcileCarryVerified','reconcileSurtaxCreditVerified','reconcileForm134Verified'])$(id).checked=false;}

function renderForm134Fields(){
 return `<details class="finance-box" id="reconcileForm134Details" hidden>
  <summary>Apply a 2025 Form 134 adjustment</summary>
  <p>Use the original employment amounts in your payer records. Apply the signed wage adjustment here once, then enter any separately allowed employee income-protection deduction.</p>
  <label class="check"><input type="checkbox" id="reconcileForm134Enabled"><span>Apply verified 2025 Form 134 amounts</span></label>
  <div id="reconcileForm134Fields" hidden>
   <div class="finance-two">
    <label>Original employment total before the adjustment · ₪<input type="number" id="reconcileForm134Wages" min="0" max="1000000000" step="any" inputmode="decimal"></label>
    <label>Signed wage adjustment for fields 158/172 · ₪<input type="number" id="reconcileForm134Adjustment" min="-1000000000" max="1000000000" step="any" inputmode="decimal"></label>
    <label>Employee income-protection deduction for fields 206/207 · ₪<input type="number" id="reconcileForm134Deduction" min="0" max="1000000000" step="any" inputmode="decimal"></label>
   </div>
   <p class="field-help">Use the signed combined wage adjustment. Type a minus sign for a reduction. Enter zero for an unused amount. Business insurance belongs with the verified business profit. Review whether this adjustment affects any pension or work-credit bases you plan to use.</p>
   <label class="check"><input type="checkbox" id="reconcileForm134Verified"><span>I verified the 2025 worksheet and the same person’s original employment totals. The entered wage adjustment and insurance deduction have not been applied in those totals or elsewhere in this ledger.</span></label>
   <div class="inline-actions"><button type="button" class="subtle" id="reconcileForm134Copy">Copy the latest Form 134 figures</button><a href="#year-end/employer-deposits">Open the Form 134 calculator →</a></div>
   <p class="field-help" id="reconcileForm134CopyStatus" role="status"></p>
  </div>
  <div class="inline-actions"><a href="legal/form134-2025.pdf" target="_blank" rel="noopener">Official 2025 Form 134 ↗</a><a href="legal/evidence/followup-donations-form1301-2025-print.pdf#page=3" target="_blank" rel="noopener">2025 Form 1301 deduction fields ↗</a></div>
 </details>`;
}
function syncForm134Fields({reset=false}={}){
 const year=number($('reconcileYear')),enabled=$('reconcileForm134Enabled');
 if(reset||year!==2025){
  enabled.checked=false;
  $('reconcileForm134Verified').checked=false;
  for(const id of ['Wages','Adjustment','Deduction'])$('reconcileForm134'+id).value='';
  $('reconcileForm134CopyStatus').textContent='';
 }
 $('reconcileForm134Details').hidden=year!==2025;
 $('reconcileForm134Fields').hidden=!enabled.checked;
 $('reconcileForm134Fields').querySelectorAll('input').forEach(field=>field.disabled=!enabled.checked);
}
function readAnnualForm134(){
 if(number($('reconcileYear'))!==2025||!$('reconcileForm134Enabled').checked)return null;
 return {year:2025,verified:$('reconcileForm134Verified').checked,certificateEmployment:number($('reconcileForm134Wages')),
  wageAdjustment:number($('reconcileForm134Adjustment')),employeeDeduction:number($('reconcileForm134Deduction'))};
}
function form134Breakdown(form134){
 if(!form134)return '';
 return `<section class="annual-trace"><h4>2025 Form 134 employment adjustment</h4>
  <div class="annual-waterfall">
   <div><span>Employment income from original records</span><strong>${money(form134.certificateEmployment)}</strong></div>
   <div><span>Signed wage adjustment</span><strong>${money(form134.wageAdjustment)}</strong></div>
   <div><span>Employment income after wage adjustment</span><strong>${money(form134.reportedEmployment)}</strong></div>
   <div><span>Separate employee insurance deduction</span><strong>${money(form134.employeeDeduction)}</strong></div>
   <div><span>Net taxable employment income</span><strong>${money(form134.netEmployment)}</strong></div>
  </div></section>`;
}

function renderSurtaxCreditFields(){
 return `<details class="finance-box" id="reconcileSurtaxDetails"><summary><strong>Record a documented credit allocation against additional tax</strong></summary>
  <p>If the ledger flags unused credits and additional tax, use the allocation in your reconciled assessment or a written clarification that covers these same amounts. Record how much was applied to each layer. Enter zero for a layer only if you verified that no credit was applied to it.</p>
  <label class="check"><input id="reconcileSurtaxCreditEnabled" type="checkbox"><span>Use a documented allocation in this calculation.</span></label>
  <div id="reconcileSurtaxCreditFields" hidden>
   <div class="finance-two">
    <label>Credit applied to the general additional tax · ₪${numeric('Credit against general additional tax',0,'id="reconcileSurtaxGeneral" disabled')}</label>
    <label id="reconcileSurtaxCapitalLabel">Credit applied to the capital-source additional tax · ₪${numeric('Credit against capital-source additional tax',0,'id="reconcileSurtaxCapital" disabled')}</label>
   </div>
   <label class="check"><input id="reconcileSurtaxCreditVerified" type="checkbox" disabled><span>I verified the treatment of both applicable layers for this year and reconciled the credits already used elsewhere.</span></label>
  </div>
  <div class="inline-actions"><a href="#ordinance/${encodeURIComponent('סעיף_121ב')}">Read §121ב →</a><a href="https://www.gov.il/BlobFolder/policy/inst-05-2025/he/IncomeTax_inst-05-2025.pdf" target="_blank" rel="noopener">Tax Authority · Additional-tax calculation and bases ↗</a></div>
 </details>`;
}

function syncSurtaxCreditFields(){
 const enabled=$('reconcileSurtaxCreditEnabled').checked;
 const capital=number($('reconcileYear'))>=2025;
 $('reconcileSurtaxCreditFields').hidden=!enabled;
 $('reconcileSurtaxCapitalLabel').hidden=!capital;
 for(const [id,active] of [['reconcileSurtaxGeneral',enabled],['reconcileSurtaxCapital',enabled&&capital],['reconcileSurtaxCreditVerified',enabled]]){
  $(id).disabled=!active;
  $(id).required=active;
 }
}
export function syncAnnualDonationBalances(){
 const enabled=$('reconcileCarryEnabled').checked,year=number($('reconcileYear'));
 $('reconcileCarryFields').hidden=!enabled;
 for(const field of $('reconcileCarryFields').querySelectorAll('input')){field.disabled=!enabled;field.required=enabled;}
 for(const row of document.querySelectorAll('[data-annual-donation-balance]')){const yearField=row.querySelector('[data-annual-donation-year]'),used=number(row.querySelector('[data-annual-donation-amount]'))!==0;yearField.required=enabled&&used;yearField.max=used?String(year-1):'';}
}
function syncPayers(){
 const all=[...document.querySelectorAll('[data-annual-payer]')];
 for(const row of all){
  const mode=row.querySelector('[data-evidence-mode]').value;
  row.querySelector('[data-monthly-detail]').hidden=mode!=='monthly';
  row.querySelector('[data-monthly-detail]').querySelectorAll('input').forEach(e=>e.disabled=mode!=='monthly');
  row.querySelector('[data-covered-label]').hidden=mode!=='included';
  const covered=row.querySelector('[data-covered-by]'),old=covered.value;
  covered.innerHTML='<option value="">Choose the included payer</option>'+all.filter(r=>r!==row&&r.querySelector('[data-evidence-mode]').value!=='included').map(r=>`<option value="payer-${r.dataset.annualPayer}">Payer ${r.dataset.annualPayer}</option>`).join('');covered.value=old;covered.disabled=mode!=='included';covered.required=mode==='included';
  row.querySelector('[data-payer-confirm]').hidden=mode==='included';const check=row.querySelector('[data-payer-verified]');check.required=mode!=='included';check.disabled=mode==='included';
  row.querySelector('[data-classification]').disabled=mode==='included';
  const classification=row.querySelector('[data-classification]').value;
  const reportedDues=row.querySelector('[data-reported-dues]');
  reportedDues.disabled=mode==='included'||classification!=='employment';
  reportedDues.closest('details').hidden=reportedDues.disabled;
  row.querySelector('[data-payer-help]').textContent=classification==='business'?'Enter actual ordinary tax-basis business profit before personal pension/training/NI deductions, not raw turnover or net bank receipts. Own contributions are separate; insured employment/payroll-pension columns are zero. Customer withholding is not a business expense.':classification==='micro-business'?'Enter the verified business component after the actual micro 30% route, before retained personal relief. Ordinary actual expenses and a 47A NI deduction are not added. Direct taxable NI benefits remain separate. Payroll-pension columns are zero.':classification==='other-earned'?'Use the actual ordinary personal-exertion classification and year, with no employee payroll-pension amounts. NI benefits already included in an employer certificate must not be added again.': 'Form 106 salary already includes taxable bonuses, car/noncash value and listed employment benefits. Enter the reported taxable total once. Union dues already deducted from it are not subtracted again. 2026 totals may be forecasts, not final certificates.';
  const sums=Object.fromEntries(fields.map(k=>[k,0]));
  let invalidDues=false;
  for(const tr of row.querySelectorAll('[data-pay-month]')){
   const dues=tr.querySelector('[data-duesDeduction]');
   dues.disabled=mode!=='monthly'||classification!=='employment';
   if(mode!=='monthly')continue;
   try{sums.taxable+=monthlyTaxablePay(number(tr.querySelector('[data-cash]')),number(tr.querySelector('[data-noncash]')),dues.disabled?0:number(dues));}
   catch{invalidDues=true;}
   for(const k of fields.slice(1))sums[k]+=number(tr.querySelector(`[data-${k}]`));
  }
  row.querySelector('[data-reconciliation]').textContent=invalidDues?'Check the monthly union-dues deduction against the taxable cash entered.':mode==='monthly'?fields.map((k,i)=>`${titles[i]}: detail ${money(sums[k])} / annual ${money(number(row.querySelector(`[data-cert-${k}]`)))}`).join(' · '):mode==='included'?'Reference only: all four amounts are excluded from the annual calculation.':'Annual totals used once. They are not assigned to a calendar month.';
 }
 for(const [id,test]of [['reconcileBusinessTarget',row=>['business','micro-business'].includes(row.querySelector('[data-classification]').value)],['reconcileBenefitTarget',row=>row.querySelector('[data-classification]').value==='other-earned'],['reconcileShiftPayer',row=>row.querySelector('[data-classification]').value==='employment']]){const select=$(id),old=select.value;select.innerHTML=(id==='reconcileBusinessTarget'?'<option value="new">Create a new business record</option>':id==='reconcileShiftPayer'?'<option value="">Choose the shift employer</option>':'<option value="">No separate benefit record selected</option>')+all.filter(row=>row.querySelector('[data-evidence-mode]').value!=='included'&&test(row)).map(row=>`<option value="payer-${row.dataset.annualPayer}">Payer ${row.dataset.annualPayer}</option>`).join('');if([...select.options].some(o=>o.value===old))select.value=old;}
 $('reconcileAddPayer').disabled=all.length>=20;
}
function addPayer(values={}){
 const id=++sequence,row=document.createElement('section');row.className='annual-payer finance-box';row.dataset.annualPayer=id;
 row.innerHTML=`<div class="annual-payer-heading"><h4>Payer ${id}</h4><button type="button" class="subtle" data-remove-payer>Remove payer ${id}</button></div><p class="field-help">Local reference only. No names, ID numbers or document uploads.</p><div class="finance-two"><div><label for="payerMode${id}">Evidence used</label><select id="payerMode${id}" data-evidence-mode><option value="annual">Annual evidence / certificate / workpaper totals</option><option value="monthly">Monthly detail reconciled to annual totals</option><option value="included">Reference already included in another payer</option></select></div><div><label for="payerClass${id}">Actual tax classification</label><select id="payerClass${id}" data-classification><option value="employment">Ordinary taxable employment</option><option value="other-earned">Other ordinary personal-exertion income · no payroll pension</option><option value="business">Ordinary business profit · before personal deductions</option><option value="micro-business">Verified micro 30% business component</option></select></div></div><label data-covered-label hidden>Already included in <select data-covered-by></select></label><div class="annual-certificate">${fields.map((k,i)=>`<label>${titles[i]} · annual ₪${numeric(`Payer ${id} annual ${titles[i]}`,values[k]||0,`data-cert-${k} required`)}</label>`).join('')}</div><details><summary>Does insured pay exceed taxable pay because of union dues?</summary><p class="field-help">Keep the certified taxable pay (158/172) and insured pay (244/245) as shown. If payroll confirms the difference comes from the union-dues deduction, enter the annual deduction already reflected in taxable pay. This amount is only used to reconcile the two figures.</p><label>Verified annual union-dues deduction · ₪ <input type="number" min="0" max="1000000000" step="any" value="0" data-reported-dues required></label></details><p class="field-help" data-payer-help>Form 106 salary already includes taxable bonuses, car/noncash value and listed employment benefits. Enter the reported taxable total once. Eligible union dues already deducted from that field must not be deducted again. For 2026 planning these may be forecast totals, not a final certificate.</p><details data-monthly-detail hidden open><summary>Month-by-month evidence · ₪</summary><p class="field-help">Use taxable cash plus taxable noncash, less any verified union-dues deduction entered separately. If the monthly taxable cash is already after that deduction, enter zero in the dues column. Reconcile the resulting taxable total to Form 106 (158/172), which already reflects eligible dues. Reconcile the other columns separately and keep zero-pay months. <a href="https://www.gov.il/he/service/itc-106">Official Form 106</a></p><div class="annual-table-scroll" tabindex="0" role="region" aria-label="Payer ${id} monthly evidence"><table><thead><tr><th scope="col">Month</th><th scope="col">Taxable cash</th><th scope="col">Taxable noncash</th><th scope="col">Verified dues deduction</th><th scope="col">Insured income</th><th scope="col">Own pension</th><th scope="col">Income tax withheld</th></tr></thead><tbody>${months.map((m,j)=>`<tr data-pay-month="${j}"><th scope="row">${m}</th>${['cash','noncash','duesDeduction','insured','pension','withheld'].map(k=>`<td>${numeric(`Payer ${id} ${m} ${k==='duesDeduction'?'verified union-dues deduction':k}`,values.months?.[j]?.[k]||0,`data-${k} required`)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details><p class="annual-reconciliation field-help" data-reconciliation></p><label class="check" data-payer-confirm><input type="checkbox" data-payer-verified required><span>I verified the year and ordinary-income classification, reconciled this payer’s records, and resolved combined employer pension/training contribution excess where applicable (Form 134).</span></label>`;
 $('reconcilePayers').append(row);row.querySelector('[data-evidence-mode]').value=values.mode||'annual';row.querySelector('[data-classification]').value=values.classification||'employment';syncPayers();return row;
}
function params(){return {year:number($('reconcileYear')),form134:readAnnualForm134(),additionalTaxCredit:$('reconcileSurtaxCreditEnabled').checked?{verified:$('reconcileSurtaxCreditVerified').checked,general:number($('reconcileSurtaxGeneral')),capital:number($('reconcileYear'))>=2025?number($('reconcileSurtaxCapital')):0}:null,payers:[...document.querySelectorAll('[data-annual-payer]')].map(row=>({key:'payer-'+row.dataset.annualPayer,mode:row.querySelector('[data-evidence-mode]').value,classification:row.querySelector('[data-classification]').value,coveredBy:row.querySelector('[data-covered-by]').value,recordsVerified:row.querySelector('[data-payer-verified]').checked,reportedDuesDeduction:row.querySelector('[data-reported-dues]').disabled?0:number(row.querySelector('[data-reported-dues]')),certificate:Object.fromEntries(fields.map(k=>[k,number(row.querySelector(`[data-cert-${k}]`))])),months:[...row.querySelectorAll('[data-pay-month]')].map(tr=>Object.fromEntries(['cash','noncash','duesDeduction','insured','pension','withheld'].map(k=>{const field=tr.querySelector(`[data-${k}]`);return [k,k==='duesDeduction'&&field.disabled?0:number(field)];})))})),monthlyPoints:[...document.querySelectorAll('[data-annual-point]')].map(number),youthBirthYear:$('reconcileYouthBirthYear').value===''?null:$('reconcileYouthBirthYear').valueAsNumber,studyInputs,periodInputs,scopeVerified:$('reconcileScope').checked,pointsVerified:$('reconcilePointsVerified').checked,noDuplicateReliefVerified:$('reconcileNoDuplicate').checked,pensionMode:$('reconcilePensionMode').value,pensionInputs,careInputs,familyInputs,marriageInputs,shiftSource,localityInputs,workCreditsCoordinated:$('reconcileWorkCreditsCoordinated').checked,businessSource,microSource,trainingInputs,niInputs,niGainScopeVerified:$('reconcileNIGainScope').checked,donations:number($('reconcileGifts')),donationsVerified:$('reconcileGiftsVerified').checked,donationCarryEnabled:$('reconcileCarryEnabled').checked,donationBalancesVerified:$('reconcileCarryVerified').checked,...(passiveUI?.read()??{}),rentalInputs:rentalUI?.read()??null,ordinaryRentalInputs:rentalUI?.readOrdinary()??null,foreignRentalInputs:rentalUI?.readForeign()??null,shareSaleInputs:shareUI?.read()??null,donationBalances:$('reconcileCarryEnabled').checked?[...document.querySelectorAll('[data-annual-donation-balance]')].map(row=>({originYear:number(row.querySelector('[data-annual-donation-year]')),balance:number(row.querySelector('[data-annual-donation-amount]'))})).filter(row=>row.balance!==0):[]};}
function deductionLabels(){
 $('reconcileBusinessSourceLabel').textContent=deductionInvalid.has('business')||deductionInvalid.has('micro')?'Business source changed. Rebuild/replace the linked record, or remove its linkage.':businessSource?`Ordinary workpaper linked to ${businessSource.payerKey}; its profit and withholding must match exactly.`:microSource?`Micro component linked to ${microSource.payerKey}; ordinary actual expenses are not added.`:'No business workpaper linked. Manual verified business-income records are also supported.';
 $('reconcileTrainingSourceLabel').textContent=deductionInvalid.has('training')?'Training source changed. Rebuild/reload or remove it.':trainingInputs?`${trainingInputs.year} training inputs loaded · verified business base ${money(trainingInputs.businessBase)}, own payments ${money(trainingInputs.paid)}.`:'No training deduction loaded.';
 $('reconcileNISourceLabel').textContent=deductionInvalid.has('ni')?'NI source changed. Rebuild/reload or remove it.':niInputs?`${niInputs.year} ${niInputs.route} NI treatment loaded. Actual cap and principal/refund treatment remain verified inputs.`:'No NI deduction/refund source loaded.';
 let gain=false;if(niInputs){try{gain=niDeduction(niInputs).incomeAddition>0;}catch{}}$('reconcileNIGainRow').hidden=!gain;$('reconcileNIGainScope').required=gain;
}
function studyYearMatches(){return !studyInputs||studyInputs.year===number($('reconcileYear'));}
function syncYouthCreditLabel(year=number($('reconcileYear'))){
 const birthYear=$('reconcileYouthBirthYear').value;
 const label=$('reconcileYouthAgeStatus');
 if(birthYear===''){
  label.textContent='';
  return;
 }
 const age=youthCreditAge(year,Number(birthYear));
 if(age===null){
  label.textContent='Enter a valid birth year for the selected tax year.';
  return;
 }
 label.textContent=age===16||age===17
  ? `Turns ${age} in ${year}. This meets the age rule for one youth point.`
  : `Turns ${age} in ${year}. The youth point applies in the year you turn 16 or 17. Clear this field to continue without it.`;
}
function reliefLabels(){
 const year=number($('reconcileYear'));
 syncYouthCreditLabel(year);
 $('reconcileLocalityLabel').textContent=localityInvalidated?'The locality worksheet changed. Rebuild and reload it, or remove the link.':localityInputs?`${localityInputs.year} locality worksheet linked for ${localityInputs.periods?.map(period=>period.localityName).join(" / ")??localityInputs.localityName}. Review eligible income after annual deductions.`:'No locality worksheet linked.';
 $('reconcileWorkCreditsRow').hidden=!(localityInputs&&shiftSource);
 $('reconcileWorkCreditsCoordinated').required=Boolean(localityInputs&&shiftSource);
 $('reconcileShiftLabel').textContent=shiftInvalidated?'The shift worksheet changed. Rebuild and reload it, or remove the link.':shiftSource?`Shift worksheet linked to ${shiftSource.payerKey}. Its annual employment income and tax year must match.`:'No shift worksheet linked.';
 $('reconcilePeriodLabel').textContent=periodInvalidated?'The linked arrival or discharge calendar changed. Rebuild and reload it, or remove the linked credit.':periodInputs&&periodInputs.year!==year?`The loaded calendar is for ${periodInputs.year}. Choose that year, load a matching calendar, or remove it.`:periodInputs?`${year} calendar loaded. Keep its points out of the monthly point entries.`:'No arrival or discharge credit loaded.';
 $('reconcileStudyLabel').textContent=studyInvalidated?'The linked study worksheet changed. Rebuild and reload it, or remove the study credit.':!studyYearMatches()?`The loaded study credit is for ${studyInputs.year}. Choose that year, load a credit for this year, or remove it.`:studyInputs?`${studyInputs.year} study credit loaded. Keep these study points out of the monthly calendar.`:'No study credit loaded.';
 deductionLabels();
 $('reconcileFamilyLabel').textContent=familyInvalidated?'Family source changed. Rebuild and load it, or explicitly remove the linkage.':familyInputs?`${familyInputs.year} selected ${familyInputs.assessment} family components loaded. Their nominal credit joins the annual pool; exclude these points from the calendar.`:marriageInputs?`${marriageInputs.year} selected section 41 calendar loaded and copied into the annual calendar. It is already in the point total, not another credit. Review all other entitlements separately.`:'No family source loaded. Use one supported family mode for this individual and year.';
 $('reconcilePensionLabel').textContent=pensionInputs?`${pensionInputs.year} selected pension ledger loaded. Employment ${money(pensionInputs.wage)}; other ${money(pensionInputs.other)}; insured ${money(pensionInputs.insured)}; own payroll ${money(pensionInputs.payroll)}. Exact totals must match.`:'No selected pension ledger loaded.';
 $('reconcileCareLabel').textContent=careInvalidated?'Care source changed. Rebuild and load it again, or explicitly remove it.':careInputs?`${careInputs.year} selected care ledger loaded. Claimant taxable base ${money(careInputs.taxableIncome)} must match income after deduction. Its nominal credits join the shared annual pool.`:'No care ledger loaded. Calendar points must include all relief being claimed unless a verified care ledger is loaded separately.';
}
function loadBusinessSource(micro){try{
 const inputs=micro?getSelectedMicroInputs():getSelectedBusinessInputs();if(!inputs)throw new Error('Build a valid source workpaper first.');
 const r=micro?microBusinessIncome(inputs):businessProfit(inputs);if(r.year!==number($('reconcileYear')))throw new Error('Choose the matching annual year before loading this source.');
 if((micro&&r.boundaryReview)||(!micro&&!r.annualImportEligible))throw new Error('Resolve the source boundary, expense review or loss treatment first.');
 const existing=businessSource||microSource,target=$('reconcileBusinessTarget').value;if(existing&&target!==existing.payerKey)throw new Error('Replace the existing linked business record, or remove its linkage before selecting another one.');
 let benefitPayerKey=null;if(micro&&r.directBenefits>0){benefitPayerKey=$('reconcileBenefitTarget').value;const benefit=[...document.querySelectorAll('[data-annual-payer]')].find(row=>'payer-'+row.dataset.annualPayer===benefitPayerKey);if(!benefit||Math.abs(number(benefit.querySelector('[data-cert-taxable]'))-r.directBenefits)>1e-7)throw new Error('Enter/reconcile direct NI benefits in their separate other-earned record and select it before loading this micro source.');}
 let row=target==='new'?null:[...document.querySelectorAll('[data-annual-payer]')].find(row=>'payer-'+row.dataset.annualPayer===target);
 if(!row){if(document.querySelectorAll('[data-annual-payer]').length>=20)throw new Error('Use an existing business record; the ledger already contains twenty records.');row=addPayer();}
 row.querySelector('[data-evidence-mode]').value='annual';row.querySelector('[data-classification]').value=micro?'micro-business':'business';
 for(const [key,value]of Object.entries({taxable:micro?r.businessComponent:r.taxProfit,insured:0,pension:0,withheld:micro?number(row.querySelector('[data-cert-withheld]')):r.withheld}))row.querySelector('[data-cert-'+key+']').value=String(value);
 row.querySelector('[data-payer-verified]').checked=false;const source={payerKey:'payer-'+row.dataset.annualPayer,inputs};businessSource=micro?null:source;microSource=micro?{...source,benefitPayerKey}:null;
 deductionInvalid.delete('business');deductionInvalid.delete('micro');syncPayers();$('reconcileBusinessTarget').value=source.payerKey;reliefLabels();unconfirm();clear('Business record explicitly replaced from the selected source. Review actual withholding, classification and the whole annual scope.');
 }catch(error){clear(error.message);}
}
function bindDeductionSources(){
 $('reconcileLoadBusiness').addEventListener('click',()=>loadBusinessSource(false));$('reconcileLoadMicro').addEventListener('click',()=>loadBusinessSource(true));
 $('reconcileLoadTraining').addEventListener('click',()=>{
  const inputs=getSelectedTrainingInputs();
  if(!inputs){clear('Build a valid training deduction first.');return;}
  if(inputs.year!==number($('reconcileYear'))){clear(`Select ${inputs.year} here to load the training worksheet.`);return;}
  trainingInputs=inputs;deductionInvalid.delete('training');reliefLabels();unconfirm();clear('Selected training inputs loaded. Verify the actual base and no-duplicate use.');
 });
 $('reconcileLoadNI').addEventListener('click',()=>{
  const inputs=getSelectedNIInputs();
  if(!inputs){clear('Build a National Insurance worksheet with a supported deduction or refund treatment first.');return;}
  if(inputs.year!==number($('reconcileYear'))){clear(`Select ${inputs.year} here to load the National Insurance worksheet.`);return;}
  niInputs=inputs;deductionInvalid.delete('ni');reliefLabels();unconfirm();clear('Selected National Insurance inputs loaded. Review the actual cap and any excess-refund income.');
 });
 $('reconcileRemoveBusinessSource').addEventListener('click',()=>{businessSource=null;microSource=null;deductionInvalid.delete('business');deductionInvalid.delete('micro');reliefLabels();unconfirm();clear('Business linkage removed. Copied income records remain and must be independently verified or removed.');});
 $('reconcileRemoveTraining').addEventListener('click',()=>{trainingInputs=null;deductionInvalid.delete('training');reliefLabels();unconfirm();clear('Training removed; review downstream pension and NI bases.');});
 $('reconcileRemoveNI').addEventListener('click',()=>{niInputs=null;deductionInvalid.delete('ni');reliefLabels();unconfirm();clear('NI treatment removed; review any gain already in income and downstream bases.');});
 document.addEventListener('mas:deduction-source-changed',event=>{const kind=event.detail;if((kind==='business'&&businessSource)||(kind==='training'&&trainingInputs)||(kind==='ni'&&niInputs)){deductionInvalid.add(kind);unconfirm();reliefLabels();clear('A linked deduction source changed. Rebuild/reload or remove its linkage and review income/bases.');}});
 document.addEventListener('mas:micro-ledger-cleared',()=>{if(microSource){deductionInvalid.add('micro');unconfirm();reliefLabels();clear('The linked micro source changed. Rebuild/reload or remove its linkage.');}});
}
function render(r){
 current=r;$('reconcilePlaceholder').hidden=true;$('reconcileResult').hidden=false;
 updatePrizeBaseline(r);
 const balance=r.estimatedBalance===null?'Review needed':money(Math.abs(r.estimatedBalance));
 const max=Math.max(1,...r.payers.monthly.map(m=>m.taxable));
 const adjustedPayers=r.payers.rows.filter(row=>row.included&&row.totals.insured>row.totals.taxable+1e-7);
 const insuredPayExplanation=adjustedPayers.length?`<div class="annual-review">
  <h4>Insured pay and taxable pay on Form 106</h4>
  <ul>${adjustedPayers.map(row=>`<li>${row.key}: ${money(row.totals.taxable)} taxable pay (158/172) · ${money(row.totals.insured)} insured pay (244/245). The verified dues deduction accounts for the difference.</li>`).join('')}</ul>
  ${r.pensionMode==='standard'?`<p>The standard pension-credit estimate uses the lower figure for each payer. Its combined salary base is <strong>${money(r.pension.qualifyingInsured)}</strong>. The certified insured pay stays in the evidence trail.</p>`:'<p>This estimate does not include a pension credit.</p>'}
  <a href="https://www.gov.il/he/service/itc-106">Official Form 106 guidance ↗</a>
 </div>`:'';
 const bankInterest = r.bankInterestRate;
 const sharedInvestment = r.sharedCappedInvestment;
 const indexed = bankInterest?.indexed;
 const placement = bankInterest?.indexedPlacement;
 const unindexed = bankInterest?.unindexed;
 const indexedBreakdown = indexed ? (
  placement.orderingPending
   ? `<p>Indexed interest tax before credits ranges from <strong>${money(placement.minimum)} to ${money(placement.maximum)}</strong> in this comparison. The first figure places interest after income taxed in the ordinary bands. The second places it after all other entered income. ${sharedInvestment?' See the combined 25% calculation below.':' Placement changes the tax, so the annual balance needs review.'}</p>`
   : `<p>Indexed interest tax before credits is <strong>${money(indexed.taxBeforeCredits)}</strong>. Each band is capped at 25%.${placement.incomeBeforeIndexed?' The amount is the same at either end of the placement comparison.':''}</p><ul>${indexed.bands.filter(band=>band.base>0).map(band=>`<li>${money(band.base)} at ${Math.round(band.appliedRate*100)}% · ${money(band.tax)} tax</li>`).join('')}</ul>`
 ) : '';
 const unindexedBreakdown = unindexed ? (
  unindexed.rateReview
   ? `<p>At the stated 15% rate, unindexed interest tax would be <strong>${money(unindexed.ceilingTax)}</strong> before credits. A lower-band illustration starting just after earned income gives ${money(unindexed.lowerBandIllustration)}. The annual balance needs review because the lower rate for this interest category remains unverified.</p>`
   : `<p>Unindexed interest tax before credits is <strong>${money(unindexed.ceilingTax)}</strong>. The age-60 comparison gives the same amount as the stated 15% rate.</p>`
 ) : '';
 const rentalBreakdown = r.rental ? `<section class="annual-review"><h4>Residential rent · 10% route</h4><p>${money(r.rental.gross)} rent less ${money(r.rental.deduction)} eligible housing payments gives ${money(r.rental.base)} taxable rent. Rental tax is <strong>${money(r.rental.routeTax)}</strong>, with ${money(r.rental.taxPaid)} already applied to the year.</p><p>The rental tax is separate from the ordinary income bands and personal credits. The taxable rent counts toward the general additional tax and, from 2025, the separate capital-income threshold.</p></section>` : '';
 const ordinaryRentalBreakdown = r.ordinaryRental ? `<section class="annual-review"><h4>Residential rent · ordinary bands</h4><p>${money(r.ordinaryRental.base)} of taxable rent gives <strong>${money(r.ordinaryRental.rentalTax)}</strong> in tax before credits. ${money(r.ordinaryRental.taxPaid)} in payments already applied to the year is included in the balance.</p><ul>${r.ordinaryRental.bands.filter(band=>band.rentalBase>0).map(band=>`<li>${money(band.rentalBase)} at ${Math.round(band.rentalRate*100)}% · ${money(band.rentalTax)} tax</li>`).join('')}</ul>${r.ordinaryRentalBasicCredit.points?`<p>Of the ${money(r.ordinaryRentalBasicCredit.nominal)} confirmed basic credit already in the calendar, <strong>${money(r.ordinaryRentalBasicCredit.usedAgainstRent)}</strong> reduces ordinary rental tax.</p>`:''}${r.ordinaryRentalCreditPending?'<p>The final balance needs review because there are more unused credits whose eligibility against ordinary rent has not been established.</p>':''}</section>` : '';
 const foreignRentalBreakdown = r.foreignRent ? `<section class="annual-review"><h4>Foreign property rent · 15% route</h4><p>${money(r.foreignRent.gross)} rent less ${money(r.foreignRent.depreciation)} allowable depreciation gives ${money(r.foreignRent.base)} taxable rent. Israeli tax on this route is <strong>${money(r.foreignRent.routeTax)}</strong>, with ${money(r.foreignRent.taxPaid)} already applied to the year.</p><p>This route gives no foreign tax credit. The net amount counts toward the general additional tax and, from 2025, the capital-income threshold.</p></section>` : '';
 const shares = r.shareSales;
 const shareLosses = shares?.losses;
 const shareLossBreakdown = shareLosses ? `<div><p><strong>${money(shareLosses.used-r.dividendLossOffset-r.securityInterestLossOffset)}</strong> of losses offset real gain. The taxable gain after these losses is ${money(shares.taxableRealGain)}.</p>${r.dividendLossOffset>0?`<p>Another ${money(r.dividendLossOffset)} of current-year securities loss offsets the selected dividends as one group. The dividend withholding stays in the annual payment total.</p>`:''}${r.securityInterestLossOffset>0?`<p>Another ${money(r.securityInterestLossOffset)} of current-year securities loss offsets selected bond interest. Actual withholding remains in the annual payment total.</p>`:''}<ul>${shareLosses.losses.map(loss=>`<li>${loss.label} · ${loss.originYear} · ${money(loss.used)} used · ${money(loss.remaining)} left</li>`).join('')}</ul><p>Unused losses shown here still need to be reconciled before being carried forward.</p>${r.shareLossCoordinationPending?'<p>Current-year securities losses remain and may be eligible against other dividends or bond interest. The annual balance needs review before those amounts can be treated as unused losses.</p>':''}</div>` : '';
 const shareBreakdown = shares ? `<section class="annual-review"><h4>Listed Israeli share sales · 25% ceiling</h4><p>Taxable real gain ${money(shares.taxableRealGain)}. Available share-sale withholding ${money(shares.withheld)}.</p>${shareLossBreakdown}${shares.orderingPending?`<p>Tax before credits falls between <strong>${money(shares.minimum)} and ${money(shares.maximum)}</strong> in the placement comparison. ${sharedInvestment?'See the combined 25% calculation below.':'The annual balance needs review because the tax changes with placement.'}</p>`:`<p>Share-sale tax before credits is <strong>${money(shares.taxBeforeCredits)}</strong>.</p>${shares.bands.length?`<ul>${shares.bands.map(band=>`<li>${money(band.base)} at ${Math.round(band.rate*100)}% · ${money(band.tax)} tax</li>`).join('')}</ul>`:''}`}${r.shareCreditCoordinationPending?'<p>The annual balance needs review because some unused credits may affect share-sale tax.</p>':''}</section>` : '';
 const sharedBreakdown = sharedInvestment ? `<section class="annual-review"><h4>Indexed interest and share gains · shared 25% ceiling</h4><p>${money(sharedInvestment.indexedInterest)} in indexed interest plus ${money(sharedInvestment.taxableShareGain)} in share gains use the same capped bands.</p>${sharedInvestment.orderingPending?`<p>Other taxable investments can move this combined amount into higher bands. The paired tax before credits ranges from <strong>${money(sharedInvestment.minimum)} to ${money(sharedInvestment.maximum)}</strong>, so the annual balance needs review.</p>`:`<p>Combined tax before credits is <strong>${money(sharedInvestment.taxBeforeCredits)}</strong>. Switching the order of the interest and gains leaves this total the same.</p><ul>${sharedInvestment.bands.map(band=>`<li>${money(band.base)} at ${Math.round(band.rate*100)}% · ${money(band.tax)} tax</li>`).join('')}</ul>`}</section>` : '';
 $('reconcileResult').innerHTML=`<span class="eyebrow">${r.year} / ${r.planning?'PLANNING SCENARIO':'LIMITED ANNUAL ESTIMATE'}</span><h3>${r.modeledTax===null?'Some components need review.':'One year. One income-tax calculation.'}</h3><strong class="finance-amount ${r.modeledTax!==null&&money(r.modeledTax).length>13?'annual-long-amount':''}">${r.modeledTax===null?'—':money(r.modeledTax)}</strong><p>Modeled annual income tax · ${r.planning?'2026 is still in progress. This is not a final return.':'An estimate under the confirmed scope, subject to assessment.'}</p><div class="annual-balance"><span>${r.estimatedBalance===null?'Balance withheld pending review':r.estimatedBalance>=0?(r.rentalTaxPaid>0?'Estimated excess paid':'Estimated excess withheld'):'Estimated shortfall'}</span><strong class="${balance.length>13?'annual-long-amount':''}">${balance}</strong><small>Documented withholding ${money(r.withheld)}${r.rentalTaxPaid>0?` plus rental tax paid ${money(r.rentalTaxPaid)}, for total payments of ${money(r.taxPayments)}`:''}. A positive difference is not an approved refund.</small></div><div class="annual-waterfall" aria-label="Annual tax calculation">${[['Entered income before selected personal deductions',r.payers.taxable],...(r.form134?[['Form 134 signed wage adjustment',r.form134.wageAdjustment],['Form 134 employee insurance deduction',-r.form134.employeeDeduction]]:[]),['NI excess-refund income added once',r.niIncomeAddition],['Selected training-fund deduction',r.trainingDeduction?-r.trainingDeduction:0],['Selected section 47 deduction',r.deduction?-r.deduction:0],['Selected section 47A NI deduction',r.niDeduction?-r.niDeduction:0],['Earned taxable income after selected deductions',r.earnedTaxableIncome],...(r.passive.rows.length?[['Selected interest and dividend income before ledger offsets',r.passive.income],...(r.dividendLossOffset>0?[['Current-year loss offset against selected dividends',-r.dividendLossOffset]]:[]),...(r.securityInterestLossOffset>0?[['Current-year loss offset against selected bond interest',-r.securityInterestLossOffset]]:[]),...(r.dividendLossOffset+r.securityInterestLossOffset>0?[['Selected interest and dividend income after offsets',r.passiveTaxable]]:[]),...(sharedInvestment?[]:[['Selected interest and dividend tax before credits',r.passiveTaxBeforeCredits]])]:[]),...(r.rental?[['Residential rental income after eligible housing payments',r.rental.base],['Residential rent tax at 10%',r.rental.routeTax]]:[]),...(r.foreignRent?[['Foreign rental income after depreciation',r.foreignRent.base],['Foreign rent tax at 15%',r.foreignRent.routeTax]]:[]),...(r.ordinaryRental?[['Ordinary taxable residential rental income',r.ordinaryRental.base],['Tax on ordinary residential rent before credits',r.ordinaryRental.rentalTax]]:[]),...(shares?[['Taxable real gain from listed shares',shares.taxableRealGain],...(sharedInvestment?[]:[['Share-sale tax before credits',shares.taxBeforeCredits]])]:[]),...(sharedInvestment?[['Combined investment tax before credits',r.investmentTaxBeforeCredits]]:[]),...(r.rental||r.ordinaryRental||r.foreignRent||r.passive.rows.length||shares?[['Combined taxable income after selected deductions',r.taxableIncome]]:[]),['Tax on earned income · before credits',r.beforeCredits],['Additional tax · 3% on combined taxable income',r.additionalTax],...(r.additionalTaxCredit?[['Documented credit applied to the 3% layer',r.additionalTaxCredit.general],...(r.year>=2025?[['Documented credit applied to the 2% layer',r.additionalTaxCredit.capital]]:[]),['Additional tax after documented credits',r.surchargeAfterCredits],['Credit remaining after both layers',r.unallocatedCreditAfterSurtax]]:[]),...(r.passive.rows.length||r.rental||r.ordinaryRental||r.foreignRent||shares?[['Additional tax · 2% on selected capital-source income (2025 onward)',r.capitalAdditionalTax]]:[]),['Calendar point credit · nominal',r.pointsNominal],...(r.youth?[['Youth credit (§40ב) · nominal',r.youth.nominalCredit],['Ordinary tax reduction from the youth point',r.youth.ordinaryTaxReduction]]:[]),...(r.study?[['Study credit · nominal',r.studyNominal]]:[]),...(r.periods?.immigrant?[['Arrival credit (§35) · nominal',r.periods.immigrant.nominalCredit]]:[]),...(r.periods?.discharged?[['Discharged-service credit (§39א) · nominal',r.periods.discharged.nominalCredit]]:[]),['Single selected pension credit · nominal',r.pensionNominal],['Care / child credit · nominal',r.careNominal],['Selected family credit · nominal',r.familyNominal],...(r.shift?[['Shift credit within verified tax capacity',r.shift.used]]:[]),...(r.locality?[['Locality credit within verified tax capacity',r.locality.used]]:[]),['Donation credit · nominal, current and selected prior principal',r.donations.creditPotential],['Combined credits used against earned-income tax',r.creditsUsedAgainstBands],['Unused nominal credit after earned-income tax',r.unusedAgainstBands],...(r.ordinaryRentalBasicCredit?.points?[['Basic credit used against ordinary rent',r.ordinaryRentalBasicCredit.usedAgainstRent],['Credit still unallocated',r.remainingUnallocatedCredit]]:[])].map(([label,v])=>`<div><span>${label}</span><strong>${v===null?'Review required':money(v)}</strong></div>`).join('')}</div><p class="field-help">Credits are pooled without assigning a legally mandated priority to each relief. Unused nominal credit is not automatically carried forward. This is income tax only; National Insurance and health contributions require separate treatment.</p>${r.additionalTaxCoordinationPending?'<p class="annual-review">Credits exceed ordinary earned-income tax while additional tax applies. The ledger needs the documented credit allocation to the additional-tax layers. Use the allocation panel if you have verified amounts for this year.</p>':''}${r.passiveCreditCoordinationPending?'<p class="annual-review">Credits exceed ordinary earned-income tax. The complete allocation against interest/dividend tax and any additional tax needs review. Component tax and withholding remain visible; final tax and balance are withheld.</p>':''}${r.donations.boundaryReview?'<p class="annual-review">Exactly ₪207 of donations needs review: official guidance differs at the boundary. MAS follows “exceeding” in the statute and does not certify the combined balance here.</p>':''}${insuredPayExplanation}${r.passive.rows.length?`<section class="annual-review"><h4>Investment records · separate rates, one annual total</h4> ${indexedBreakdown}${unindexedBreakdown}<ul>${r.passive.rows.map(row=>`<li>${row.key}: ${row.label} · taxable ${money(row.income)}, ${bankInterest&&!row.kind.startsWith('dividend-')?'reference tax at the listed rate':row.lossEligible?'tax before any pooled loss offset':'tax before credits'} ${money(row.baseTax)}; original withholding ${money(row.withheld)}, returned ${money(row.returned)}, previously credited ${money(row.previouslyUsed)}, available ${row.availableWithholding===null?'in the combined bank total below':money(row.availableWithholding)}.</li>`).join('')}</ul>${r.passive.bankRefund?`<h5>Combined bank-refund reconciliation</h5><dl class="invest-breakdown"><div><dt>Original withholding on these bank records</dt><dd>${money(r.passive.bankRefund.withheld)}</dd></div><div><dt>Refund principal already received</dt><dd>−${money(r.passive.bankRefund.principal)}</dd></div><div><dt>Bank withholding still counted in this estimate</dt><dd>${money(r.passive.bankRefund.availableWithholding)}</dd></div></dl>`:''}<p>These taxable components enter the donation/care base and additional-tax totals. They do not increase the modeled insured-payroll pension base or the locality earned-income base. No source classification or special exemption is determined.</p></section>`:''}${form134Breakdown(r.form134)}${shareBreakdown}${sharedBreakdown}${rentalBreakdown}${ordinaryRentalBreakdown}${foreignRentalBreakdown}${r.donations.carry?`<section class="annual-review"><h4>One donation ceiling, across original years</h4><p>Shared ceiling: ${money(r.donations.ceiling)}. Earlier principal within it: ${money(r.donations.carry.priorBase)}. Current-year gifts within the remaining ceiling: ${money(r.donations.carry.currentBase)}.</p><p>Current-year gifts above the remaining ceiling: ${money(r.donations.excess)}. Already-expired earlier principal excluded: ${money(r.donations.carry.remainingPrior.alreadyExpired)}.</p><ul>${r.donations.carry.byYear.map(row=>`<li>Original ${row.originYear} · final claim year ${row.expiryYear}: ${money(row.minUsed)}–${money(row.maxUsed)} within this year’s ceiling; ${money(row.minLeft)}–${money(row.maxLeft)} outside it.</li>`).join('')}</ul><p class="field-help">These are principal-allocation ranges, not separate credits or approved carry balances. They share one ceiling and cannot all be chosen independently. Tax-capacity loss does not create a new principal carry-forward. Reconcile actual use with the assessment.</p></section>`:''}<details class="annual-trace"><summary>Open the evidence trail and calendar</summary><h4>Included payers</h4><ul>${r.payers.rows.filter(v=>v.included).map(v=>`<li>${v.key}: ${money(v.totals.taxable)} taxable; ${money(v.totals.withheld)} withheld · ${v.mode==='annual'?'annual total, unallocated by month':'12-month detail reconciled'}.</li>`).join('')}</ul>${r.payers.excluded.length?`<h4>Excluded references · already included elsewhere</h4><ul>${r.payers.excluded.map(v=>`<li>${v.key} → ${v.coveredBy}. Reference income ${money(v.taxable)} and withholding ${money(v.withheld)} are excluded from both sums.</li>`).join('')}</ul>`:''}<h4>Income evidenced by month</h4><div class="annual-month-chart">${r.payers.monthly.map((v,i)=>`<div><span>${months[i]}</span><i style="--annual-height:${v.taxable/max*100}%"><b></b></i><small>${money(v.taxable)}</small></div>`).join('')}</div><p class="field-help">Annual totals not assigned to a month: ${money(r.payers.unallocated)}. Chart totals contain only entered monthly detail; this is not monthly tax or net pay.</p><h4>Point entitlement calendar</h4><p>${r.monthlyPoints.map((v,i)=>`${months[i]} ${v}`).join(' · ')}. Sum ${r.pointMonths} point-month equivalents × ₪242 = ${money(r.pointsNominal)}. Annual equivalent ${r.annualEquivalentPoints} points.</p>${r.periods?`<p>Linked arrival and discharge calendar · ${r.periods.months.map((m,i)=>`${months[i]} ${m.total}`).join(' · ')}. ${r.periods.pointMonths} point-month equivalents × ₪242 = ${money(r.periodNominal)}.</p>`:''}${r.study?`<p><strong>Study credits (§40ג–40ה)</strong> · ${r.study.phases.filter(phase=>phase.points>0).map(phase=>phase.title).join(' + ')} · ${r.study.points} annual points · ${money(r.studyNominal)} before the shared tax limit.</p>`:''}${r.family?`<p>Family: ${r.family.points} selected point components contribute ${money(r.familyNominal)} nominal to this shared annual pool. The source worksheet’s separate capacity is not used again.</p>`:''}${r.marriage?`<p>Section 41: selected source calendar ${r.marriage.pointMonths} point-month equivalents is included within the annual calendar above, not added a second time. Any extra points are independently established.</p>`:''}${r.businessSource?`<p>Business workpaper: ${money(r.businessSource.bookProfit)} recorded result + ${money(r.businessSource.knownAddbacks)} included disallowances − ${money(r.businessSource.additionalDepreciation)} additional depreciation = ${money(r.businessSource.taxProfit)} before personal deductions.</p>`:''}${r.microSource?`<p>Micro source: ${money(r.microSource.turnover)} turnover − ${money(r.microSource.deduction)} normative deduction = ${money(r.microSource.businessComponent)} business component. Direct benefits remain separate; training is a retained exception.</p>`:''}${r.training||r.ni?`<p>Selected personal deductions total ${money(r.totalDeductions)}, including pension. Training and NI are not also expense rows. Actual statutory bases were independently supplied; no general mixed-income optimizer is inferred. Pension qualifying other income under this scope: ${money(r.pensionQualifyingOther)}.</p>`:''}<h4>Donation principal, kept separate from unused credit</h4><p>Qualifying current-year cash gifts ${money(r.donations.donations)}; income-based/statutory ceiling ${money(r.donations.ceiling)}; eligible principal ${money(r.donations.eligible)}; excess principal ${money(r.donations.excess)}. Only eligible excess principal may potentially enter ${r.donations.firstCarryYear}–${r.donations.lastCarryYear}, subject to each year’s conditions. ${r.donations.carry?'Selected earlier balances share this ceiling and keep their original expiry years, as shown above.':'Prior-year balances are excluded unless selected and verified separately.'}</p>${r.pensionMode==='selected'?`<p>Section 47 deduction and section 45A credit were recalculated from the loaded pension ledger. The standard payroll component was replaced, not added. Independent pension payments are not another reduction of salary cash in this income-tax ledger.</p>`:''}${r.care?`<p>Care: one shared ${money(r.care.expenseFloor)} floor, selected eligible payments ${money(r.care.carePayments)}, nominal care ${money(r.care.careNominal)} and child-point ${money(r.care.pointsNominal)} components. The care worksheet’s prior capacity allocation was not added as a second credit.</p>`:''}</details><div class="inline-actions"><button type="button" class="button secondary" id="reconcileDownload">↓ Download full ledger</button>${prizeBaseline?'<a href="#year-end/prizes">Compare additional tax on a prize →</a>':''}<a href="#year-end">Prepare the return →</a></div>`;
 $('reconcileResult').tabIndex=-1;$('reconcileResult').focus({preventScroll:true});$('reconcileResult').scrollIntoView({behavior:'instant',block:'start'});
 $('reconcileStatus').textContent=r.reviewPending?'Components calculated. Final balance requires the stated review.':'Annual ledger built. All selected amounts and evidence are available in the download.';
}
function example(type){
 $('reconcileYouthBirthYear').value='';
 studyInputs=null;studyInvalidated=false;periodInputs=null;periodInvalidated=false;
 pensionInputs=null;careInputs=null;careInvalidated=false;familyInputs=null;marriageInputs=null;familyInvalidated=false;shiftSource=null;shiftInvalidated=false;localityInputs=null;localityInvalidated=false;resetDeductionLinks();sequence=0;$('reconcilePayers').innerHTML='';passiveUI?.clear();rentalUI?.clear();shareUI?.clear();$('reconcileYear').value='2026';syncForm134Fields({reset:true});$('reconcilePensionMode').value='standard';$('reconcileGifts').value='0';$('reconcileCarryEnabled').checked=false;$('reconcileSurtaxCreditEnabled').checked=false;$('reconcileSurtaxGeneral').value='0';$('reconcileSurtaxCapital').value='0';syncSurtaxCreditFields();document.querySelectorAll('[data-annual-donation-amount]').forEach(input=>input.value='0');syncAnnualDonationBalances();document.querySelectorAll('[data-annual-point]').forEach(e=>e.value='2.25');
 const payer=(cash,pension,withheld,start=0,end=12)=>{const m=months.map((_,i)=>({cash:i>=start&&i<end?cash:0,noncash:0,insured:i>=start&&i<end?cash:0,pension:i>=start&&i<end?pension:0,withheld:i>=start&&i<end?withheld:0}));return {mode:'monthly',taxable:cash*(end-start),insured:cash*(end-start),pension:pension*(end-start),withheld:withheld*(end-start),months:m};};
 if(type==='concurrent'){addPayer(payer(10000,600,1100));addPayer(payer(8000,480,1000));}
 else if(type==='youth'){
  $('reconcileYouthBirthYear').value='2010';
  $('reconcilePensionMode').value='none';
  addPayer({taxable:50000,insured:50000,pension:0,withheld:600});
  addPayer({taxable:30000,insured:30000,pension:0,withheld:300});
 }
 else if(type==='mixed'){
  addPayer({taxable:216000,insured:216000,pension:12960,withheld:23206.2});
  passiveUI.add({kind:'bank-interest-15',income:1000,withheld:150});
  passiveUI.add({kind:'dividend-25',income:2000,withheld:500});
 }
 else if(type==='changing'){addPayer(payer(18000,1080,2000,0,6));addPayer(payer(20000,1200,2000,6,12));document.querySelectorAll('[data-annual-point]').forEach((e,i)=>e.value=i<6?'2.25':'3.25');}
 else {const included=addPayer({taxable:180000,insured:180000,pension:10800,withheld:20000});const ref=addPayer({mode:'included',taxable:30000,insured:0,pension:0,withheld:3000});ref.querySelector('[data-covered-by]').value='payer-'+included.dataset.annualPayer;}
 unconfirm();reliefLabels();syncPayers();clear('Constructed example loaded. Its inputs and entitlement are assumptions, not an actual taxpayer assessment. Review and confirm them to calculate.');
}
function mountNationalInsuranceSpread(){
 const panel=document.createElement('details');
 panel.className='finance-box';
 panel.id='annualNationalInsuranceSpread';
 panel.innerHTML=`<summary><strong id="nationalInsuranceSpreadTitle" tabindex="-1">Compare maternity or reserve pay across two tax years</strong></summary>
  <p>Start with the amount actually paid by National Insurance. If you ask to assign part of the payment to an adjacent year, the income and tax withheld move together. Prepare the relevant annual return or refund request for both years.</p>
  <form>
   <div class="finance-two">
    <label>Payment<select name="kind"><option value="maternity">Maternity allowance</option><option value="reserve">Reserve-service pay</option></select></label>
    <label>Year paid<select name="receiptYear"><option>2024</option><option selected>2025</option><option>2026</option></select></label>
    <label>Other year covered<select name="direction"><option value="previous">Previous year</option><option value="next">Next year</option></select></label>
    <label>Gross payment on the certificate (₪)<input name="gross" type="number" min="0.01" max="1000000000" step="0.01" required></label>
    <label>Income tax withheld on this payment (₪)<input name="withheld" type="number" min="0" max="1000000000" step="0.01" required></label>
    <label>Paid days in the receipt year<input name="receiptDays" type="number" min="0" max="366" step="1" required></label>
    <label>Paid days in the other year<input name="otherDays" type="number" min="1" max="366" step="1" required></label>
   </div>
   <p class="field-help">Use paid days on the certificate. If reserve-service pay uses unequal rates across the covered periods, get the amounts for each period from the payer before using a day-based split.</p>
   <label class="check"><input name="verified" type="checkbox" required><span>I checked the certificate and that the amounts can be allocated using the entered paid days.</span></label>
   <div class="inline-actions"><button class="primary" type="submit">Compare reporting by year →</button><button type="reset" class="subtle">Clear</button></div>
   <p role="status"></p>
  </form>
  <div class="annual-review" data-benefit-spread-result aria-live="polite" hidden></div>
  <p><a href="./legal/evidence/severance-circular2-2022.pdf#page=13" target="_blank" rel="noopener">Tax Authority Circular 2/2022 · sections 7 and 7א ↗</a> · <a href="./legal/evidence/severance-form116c.pdf#page=2" target="_blank" rel="noopener">Form 116ג · note 9 ↗</a> · <a href="./legal/evidence/deposit-annual2025.pdf#page=30" target="_blank" rel="noopener">2025 example ↗</a></p>`;
 $('reconcileForm').before(panel);
 const form=panel.querySelector('form'),fields=form.elements;
 const status=form.querySelector('[role="status"]'),output=panel.querySelector('[data-benefit-spread-result]');
 const clear=()=>{status.textContent='';output.hidden=true;output.replaceChildren();};
 form.addEventListener('input',event=>{if(event.target!==fields.verified)fields.verified.checked=false;clear();});
 form.addEventListener('reset',clear);
 form.addEventListener('submit',event=>{
  event.preventDefault();clear();
  try {
   const r=nationalInsuranceBenefitSpread({kind:fields.kind.value,receiptYear:number(fields.receiptYear),direction:fields.direction.value,
    gross:number(fields.gross),withheld:number(fields.withheld),receiptDays:number(fields.receiptDays),otherDays:number(fields.otherDays),verified:fields.verified.checked});
   const rows=r.rows.map(row=>`<tr><th scope="row">${row.year}</th><td>${row.days}</td><td>${money(row.gross)}</td><td>${money(row.withheld)}</td></tr>`).join('');
   const split=r.status==='review'?'<p>The circular and Form 116ג describe a prior-year route for reserve pay. The annual guide groups it with maternity pay in broader wording. Confirm a next-year claim with the assessing office.</p>':
    `<div class="lp-table"><table><caption>If the allocation is accepted</caption><thead><tr><th scope="col">Tax year</th><th scope="col">Paid days</th><th scope="col">Gross payment</th><th scope="col">Tax withheld</th></tr></thead><tbody>${rows}</tbody></table></div>`;
   output.innerHTML=`<h4>Without spreading</h4><p>${r.cash.year} · ${money(r.cash.gross)} gross · ${money(r.cash.withheld)} tax withheld</p>${split}<p>Use Form 116ג for the request and verify the applicable return fields for each year. Keep the National Insurance certificate with your filing records.</p>`;
   output.hidden=false;
  } catch(error){status.textContent=error.message;}
 });
}

function mountNationalInsuranceReporting(){
 const panel=document.createElement('details');
 panel.className='finance-box';
 panel.id='annualNationalInsuranceReporting';
 panel.innerHTML=`<summary><strong id="nationalInsuranceReportingTitle" tabindex="-1">Report National Insurance benefits on the 2025 return</strong></summary>
  <p>Work-injury allowance can be taxable. A qualifying work-disability pension is exempt under §9(6ג), which also lists specified old-age, survivors and dependants’ pensions. Check the benefit name on the National Insurance certificate.</p>
  <form>
   <div class="finance-two">
    <label>Benefit category<select name="kind"><option value="employee">Taxable employee benefit</option><option value="self-employed">Taxable benefit from self-employment</option><option value="exempt-pension">Verified exempt pension under §9(6ג)</option></select></label>
    <label>Taxpayer<select name="person"><option value="registered">Registered taxpayer or single filer</option><option value="other">Other spouse</option></select></label>
    <label>Certified benefit amount for 2025 (₪)<input name="certifiedAmount" type="number" min="0.01" max="1000000000" step="0.01" required></label>
    <label data-benefit-overlap>Amount already included in Form 106 (₪)<input name="includedIn106" type="number" min="0" max="1000000000" step="0.01" value="0" required></label>
   </div>
   <label class="check"><input name="verified" type="checkbox" required><span>I checked the benefit category and matched the amounts for the same person and tax year.</span></label>
   <div class="inline-actions"><button class="primary" type="submit">Show the amount and return field →</button><button type="reset" class="subtle">Clear</button></div>
   <p role="status"></p>
  </form>
  <div class="annual-review" data-benefit-filing-result aria-live="polite" hidden></div>`;
 $('reconcileForm').before(panel);
 const form=panel.querySelector('form'),fields=form.elements;
 const status=form.querySelector('[role="status"]'),output=panel.querySelector('[data-benefit-filing-result]');
 const overlap=form.querySelector('[data-benefit-overlap]');
 const clear=()=>{status.textContent='';output.hidden=true;output.replaceChildren();};
 const sync=()=>{overlap.hidden=fields.kind.value!=='employee';fields.includedIn106.disabled=overlap.hidden;};
 form.addEventListener('input',event=>{if(event.target!==fields.verified)fields.verified.checked=false;clear();sync();});
 form.addEventListener('reset',()=>{clear();queueMicrotask(sync);});
 form.addEventListener('submit',event=>{
  event.preventDefault();clear();
  try {
   const result=nationalInsuranceReporting2025({kind:fields.kind.value,person:fields.person.value,certifiedAmount:number(fields.certifiedAmount),
    includedIn106:overlap.hidden?0:number(fields.includedIn106),verified:fields.verified.checked});
   const exempt=result.route==='exempt-pension';
   const instruction={
    employee:'Use the employee-benefit line for the amount omitted from Form 106. Check any tax withheld on the certificate and count it once.',
    'included-in-106':'The full benefit is already included in the Form 106 amount you entered. Keep it in the employment total.',
    'self-employed':'Use Form 1301 item 2(a) for this taxable self-employment benefit. Confirm that the same amount is outside the other income lines.',
    'exempt-pension':'On Form 1301, list the pension as exempt in item 44 and include it in the total in field 209. If you are eligible for Form 135, include it in field 209 and identify the benefit and amount.',
   }[result.route];
   const form135=result.route==='self-employed'?'':` · <a href="./legal/evidence/followup-filing-form135-2025.pdf#page=${exempt?4:3}" target="_blank" rel="noopener">2025 Form 135 instructions ↗</a>`;
   output.innerHTML=`<h4>${result.field?`Field ${result.field} · ${money(result.reportingAmount)}`:'No separate benefit entry'}</h4><p>${instruction}</p>
    <p><a href="./legal/evidence/filing-form1301-2025.pdf#page=${exempt?9:6}" target="_blank" rel="noopener">2025 Form 1301 ↗</a>${form135} · <a href="./legal/income-tax-ordinance-btl.pdf#page=19" target="_blank" rel="noopener">Exempt pensions · §9(6ג) ↗</a></p>`;
   output.hidden=false;
  } catch(error){status.textContent=error.message;}
 });
 sync();
}

export function bindAnnualWorkspace(){
 const e=document.createElement('details');e.id='reconcileWorkspace';e.className='explainer';
 e.innerHTML=`<summary><div><span class="eyebrow">6 · 33A · 40B–40E · 44–47 · 121 · 165 / ANNUAL LEDGER</span><strong>Different payers. Uneven pay. One tax year.</strong></div><span>＋</span></summary><div class="finance-body annual-body"><div class="finance-hero"><div><span class="eyebrow">שנת מס אחת · הכנסה שנתית · מס שנוכה</span><h3 id="reconcileTitle" tabindex="-1">Put the whole<br>year in the picture.</h3><p>Your monthly payslip is a withholding calculation. The annual picture brings the year’s taxable income together, applies one set of bands and verified reliefs, then compares the bill with tax already withheld.</p></div><div class="finance-equation"><span><b>01 / Bring income together</b><small>One record per payer, one use of each payment</small></span><span><b>02 / Apply relief once</b><small>Deductions change the base. Credits reduce tax.</small></span><span><b>03 / Compare withholding</b><small>An estimated balance, subject to assessment</small></span></div></div><section class="finance-box"><h4>Explore a constructed year.</h4><div class="inline-actions"><button type="button" class="button secondary" data-annual-example="concurrent">Two jobs at once</button><button type="button" class="text-button" data-annual-example="youth">A teen with two jobs</button><button type="button" class="text-button" data-annual-example="changing">New job + changing points</button><button type="button" class="text-button" data-annual-example="included">Reserve payment already in 106</button><button type="button" class="text-button" data-annual-example="mixed">Salary, savings interest and dividends</button></div><p class="field-help">These examples use fictional records. The reserve-payment example shows how to exclude a payment and its withholding when Form 106 already includes them.</p></section><form id="reconcileForm"><section class="finance-box"><span class="eyebrow">1 / BUILD THE EVIDENCE</span><label for="reconcileYear">Tax year</label><select id="reconcileYear"><option value="2024">2024 · completed year</option><option value="2025" selected>2025 · completed year</option><option value="2026">2026 · planning only</option></select><p class="field-help">The 2024 calculation supports standard insured-payroll credit or a linked pension calculation, eligible cash donations, institutional-care and disability-related child credits, selected family credits, ordinary business workpapers, eligible training-fund and National Insurance deductions, and same-year study, arrival, discharged-service and part-year marriage calendars. Linked specialist worksheets require support for the selected year.</p><p>Use annual evidence (salary certificates or verified business workpapers), or monthly detail that reconciles to it. Never add the certificate to its underlying payslips. A corrected certificate replaces the original.</p><p class="field-help">Taxable National Insurance benefits missing from 106 require their own verified record. If already included in 106, retain a reference without adding income or withholding. This tool does not decide exempt-benefit status, cross-year spreading, special-rate income or disputed source classification.</p><div id="reconcilePayers"></div><button type="button" id="reconcileAddPayer" class="button secondary">+ Add a payer</button></section>${renderForm134Fields()}<div id="reconcilePassiveMount"></div><div id="reconcileShareMount"></div><div id="reconcileRentalMount"></div><section class="finance-box"><span class="eyebrow">BUSINESS / OPTIONAL EVIDENCE & PERSONAL DEDUCTIONS</span><h4>Connect business profit and contribution records.</h4><p class="field-help">Business profit is before personal deductions. Salary and business use one annual scale; self-employed contributions are not employee payroll-pension columns. Ordinary expenses and the micro 30% route are alternatives.</p><div class="inline-actions"><a href="#year-end/deductions">Build profit, training and NI ledgers →</a><a href="#year-end/small-business">Build the micro component →</a></div><label>Business record to replace<select id="reconcileBusinessTarget"><option value="new">Create a new business record</option></select></label><label>For a micro source with direct NI benefits: existing separate other-earned record<select id="reconcileBenefitTarget"><option value="">No separate benefit record selected</option></select></label><div class="inline-actions"><button type="button" id="reconcileLoadBusiness" class="subtle">Load ordinary business workpaper</button><button type="button" id="reconcileLoadMicro" class="subtle">Load micro business component</button><button type="button" id="reconcileRemoveBusinessSource" class="subtle">Remove business-source linkage</button></div><p id="reconcileBusinessSourceLabel" class="field-help"></p><div class="inline-actions"><button type="button" id="reconcileLoadTraining" class="subtle">Load training deduction</button><button type="button" id="reconcileRemoveTraining" class="subtle">Remove training deduction</button></div><p id="reconcileTrainingSourceLabel" class="field-help"></p><div class="inline-actions"><button type="button" id="reconcileLoadNI" class="subtle">Load NI deduction / refund treatment</button><button type="button" id="reconcileRemoveNI" class="subtle">Remove NI treatment</button></div><p id="reconcileNISourceLabel" class="field-help"></p><label class="check" id="reconcileNIGainRow" hidden><input id="reconcileNIGainScope" type="checkbox"><span>The NI excess-refund gain’s ordinary personal-exertion treatment and any selected training/pension statutory-base treatment are independently established; the gain is not already in any payer income. It is added once; if already included, do not load it again.</span></label><p class="field-help">Training uses an independently established business base and salary coordination. NI uses actual principal and a verified remaining cap. Pension qualifying income is reconciled after training but before 47/47A; privileged credit uses the actual post-deduction base. Do not alter evidence merely to fit a model; unresolved allocation needs the evidence route.</p></section><section class="finance-box"><span class="eyebrow">2 / ONE ENTITLEMENT CALENDAR</span><h4>Credit points belong to you, not to each job.</h4><p>Enter independently established point-equivalent amounts for all twelve calendar months. A month with no work can still carry entitlement. Do not divide basic annual points by months worked.</p><div class="annual-points">${months.map((m,i)=>`<label for="reconcilePoint${i}">${m}${numeric(`${m} verified point equivalents`,2.25,`id="reconcilePoint${i}" data-annual-point required`)}</label>`).join('')}</div><p class="field-help">If you load a study credit below, leave those study points out of this calendar. This calendar represents verified entitlement; it does not determine it. Annual child/study credits and monthly immigration/discharge credits have different rules. Section 41 concerns part-year marriage, not a general residency or work-month proration. Partial residence and unresolved spouse assessment are excluded.</p><div class="annual-review"><h4>Study credit from the points worksheet</h4><p>Build a study calendar for the same tax year, then load its credit here. <a href="#salary/points">Open the points worksheet ↗</a></p><div class="inline-actions"><button type="button" id="reconcileLoadStudy" class="subtle">Load study credit</button><button type="button" id="reconcileRemoveStudy" class="subtle">Remove study credit</button></div><p id="reconcileStudyLabel" class="field-help" aria-live="polite"></p></div><div class="annual-review"><h4>Arrival and discharged-service credits</h4><p>Build the same-year calendar for sections 35 and 39א. <a href="#salary/periods">Open the arrival and discharge worksheet ↗</a></p><div class="inline-actions"><button type="button" id="reconcileLoadPeriod" class="subtle">Load arrival or discharge credits</button><button type="button" id="reconcileRemovePeriod" class="subtle">Remove linked credits</button></div><p id="reconcilePeriodLabel" class="field-help" aria-live="polite"></p></div><div class="annual-review"><h4>Youth credit for your own earnings</h4><p>If you turned 16 or 17 in the selected tax year, enter your birth year to add one annual point. Keep this point out of the calendar above. Enter the actual income tax withheld, including any effect this point already had on your payslips.</p><label>Birth year for the youth credit (optional)<input id="reconcileYouthBirthYear" type="number" min="1900" max="2026" step="1" aria-describedby="reconcileYouthAgeStatus"></label><p class="field-help" id="reconcileYouthAgeStatus" role="status"></p><p class="field-help">Use this entry for your own individual assessment. For a linked family claim or a part-year marriage calendar, check the youth point in that worksheet. On Form 1301 check the date of birth on the first page. <a href="#salary/youth">See the working teens worksheet</a> · <a href="https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf" target="_blank" rel="noopener">Tax Authority annual guide</a></p></div><label class="check"><input id="reconcilePointsVerified" type="checkbox" required><span>I established the actual annual/monthly legal entitlements separately. Any section 45 child points or separate family-credit components loaded below are excluded from this calendar. A section 41 calendar is already included here. Any youth point added separately below the calendar is excluded from the calendar entries.</span></label></section><section class="finance-box"><span class="eyebrow">3 / CONNECT RELIEF TO THE SAME YEAR</span><h4>One pension method. One use of each credit.</h4><label for="reconcilePensionMode">Pension treatment</label><select id="reconcilePensionMode"><option value="standard">Limited standard insured-payroll credit only</option><option value="none">No pension relief modeled</option><option value="selected">Replace with my selected 45A / 47 pension ledger</option></select><p class="field-help">The standard component is 35% × the lowest of actual own payroll payments, 7% of actual insured income and ₪8,148 for the year across all payers. It is not the complete pension entitlement. Use the detailed worksheet for uninsured/independent payments, membership, deductions and insurance allocation.</p><div class="inline-actions"><a href="#year-end/pension">Build pension ledger →</a><button type="button" id="reconcileLoadPension" class="subtle">Load selected pension ledger</button></div><p id="reconcilePensionLabel" class="field-help"></p><div class="inline-actions"><a href="#year-end/care">Build care / child ledger →</a><button type="button" id="reconcileLoadCare" class="subtle">Load selected care ledger</button><button type="button" id="reconcileRemoveCare" class="subtle">Remove loaded care</button></div><p id="reconcileCareLabel" class="field-help"></p><div class="inline-actions"><a href="#year-end/family">Build family credits / section 41 calendar →</a><button type="button" id="reconcileLoadFamily" class="subtle">Load selected family credits</button><button type="button" id="reconcileLoadMarriage" class="subtle">Replace calendar from section 41</button><button type="button" id="reconcileRemoveFamily" class="subtle">Remove family linkage</button></div><p id="reconcileFamilyLabel" class="field-help"></p><h4>Work and residence credits</h4><div class="inline-actions"><a href="#year-end/work-relief/locality">Open locality worksheet →</a><button type="button" class="subtle" id="reconcileLoadLocality">Load locality credit</button><button type="button" class="subtle" id="reconcileRemoveLocality">Remove locality credit</button></div><p id="reconcileLocalityLabel" class="field-help"></p><label for="reconcileShiftPayer">Annual record for the shift employer</label><select id="reconcileShiftPayer"></select><div class="inline-actions"><a href="#year-end/work-relief/shift">Open shift worksheet →</a><button type="button" class="subtle" id="reconcileLoadShift">Load shift credit</button><button type="button" class="subtle" id="reconcileRemoveShift">Remove shift credit</button></div><p id="reconcileShiftLabel" class="field-help"></p><p class="field-help">The ledger uses the shift credit up to the verified tax capacity entered in the shift worksheet. Enter actual withholding as shown on Form 106.</p><label class="check" id="reconcileWorkCreditsRow" hidden><input id="reconcileWorkCreditsCoordinated" type="checkbox"><span>I checked the tax available for both credits together, including any overlapping income and other relief. The same tax capacity is used only once.</span></label><p class="field-help">Family credits use independently resolved individual/separate stable-status scope; combined-family tax is not determined here. Section 41 replaces the calendar explicitly and remains inside its point total. These two family modes are not stacked.</p><p class="field-help">Loaded relief must match this year and income bases exactly. Section 47 deductions reduce the donation ceiling and care floor. A source edit invalidates its loaded ledger. Care formulas contribute nominal credits to the annual pool; their separately entered capacity is not a second claim.</p><label for="reconcileGifts">Current-year qualifying section 46 cash gifts · ₪</label>${numeric('Current-year qualifying donations',0,'id="reconcileGifts" required')}<label class="check"><input id="reconcileGiftsVerified" type="checkbox"><span>For gifts entered: I verified approval, receipts/cancellations and this year’s cash amounts; no spouse transfer, overseas/noncash or business deduction. Prior excess-donation principal, if selected, is entered separately below. Payroll relief is already reflected in actual withholding and is not added again.</span></label><label class="check"><input id="reconcileCarryEnabled" type="checkbox"><span>Include verified prior-year excess-donation principal</span></label><div id="reconcileCarryFields" hidden><p class="field-help">Use the remaining donation amount above an earlier year’s statutory ceiling, not a tax-credit amount or all unused receipts. Reconcile prior claims and the assessment. Active earlier balances use the shared ceiling before new gifts; MAS does not assume an order among competing original years. Leave an unused row at zero. Original years are kept unchanged when you switch the claim year.</p>${[1,2,3].map((slot,i)=>`<fieldset data-annual-donation-balance><legend>Prior balance ${slot}</legend><div class="finance-two"><label>Original donation year<input data-annual-donation-year type="number" min="2000" max="2025" step="1" value="${2025-i}" disabled></label><label>Remaining principal · ₪<input data-annual-donation-amount type="number" min="0" max="1000000000" step="any" value="0" disabled></label></div></fieldset>`).join('')}<label class="check"><input id="reconcileCarryVerified" type="checkbox" disabled><span>I verified original years, actual excess-donation principal and prior use against receipts, returns and the assessment. This is not unused credit caused only by insufficient tax.</span></label><p class="field-help"><a href="./legal/evidence/followup-donations-administration-2001.pdf#page=2" target="_blank" rel="noopener">Tax Authority instruction · earlier balances first ↗</a>. Each original year has its own three-year window; the actual assessed allocation still matters.</p></div></section>${renderSurtaxCreditFields()}<section class="finance-box"><span class="eyebrow">4 / VERIFY THE BOUNDARY</span><label class="check"><input id="reconcileScope" type="checkbox" required><span>All this year’s ordinary personal-exertion income and any selected ordinary Israeli interest, dividend, listed-share and rental records on the listed routes are included; full-year Israeli resident, separately established entitlement, no unresolved spouse assessment or NI-refund income treatment, foreign income outside the selected 15% rental route, other capital gains, retirement or special-rate income outside the selected investment and rental routes, unresolved losses or exemptions, personal deductions outside the selected pension, training, NI and Form 134 checks, or cross-year allocations. I included employer contribution adjustments in the payer totals or entered them separately in the 2025 Form 134 fields.</span></label><label class="check"><input id="reconcileNoDuplicate" type="checkbox" required><span>Each payment, pension contribution, point and withholding amount appears once. Loaded pension relief replaces the standard component; loaded section 45 and separate family points are not also in the calendar; section 41 calendar values are included once. Locality and shift credits are entered once, separately from monthly points. Loaded study, arrival and discharged-service credits are excluded from the monthly point entries.</span></label><div class="inline-actions"><button type="submit" class="button primary">Build my annual ledger →</button><button type="reset" class="subtle">Clear ledger</button></div><p id="reconcileStatus" role="status"></p></section></form><section id="reconcilePlaceholder" class="finance-placeholder">Your annual picture will appear here.<br>Income → deduction → bands → credits → withholding.</section><section id="reconcileResult" class="finance-result annual-result" hidden aria-live="polite"></section><details class="finance-box"><summary>Law, official evidence and remaining limits</summary><p>Section 6 establishes annual taxation; 2(2) includes employment benefits; 33A values the annual point; 45A/47 govern selected pension relief; 44/45 coordinate the selected care/child routes; 46 limits donation principal; 121/121B set annual bands/additional tax; 164–166 distinguish withholding and assessment.</p><p>The <a href="./legal/evidence/followup-costs-registryguide2024.pdf#page=70" target="_blank" rel="noopener">2024 Tax Authority annual guide ↗</a> covers donations for that year. The 2025 Tax Authority annual guide (PDF pages 30–31, 66, 71–73), accessible Form 106 revised January 2026, and April 2026 payroll tables support the bounded calculation. They are not a certification of every regulation or amendment. Current-source coverage remains separately marked in the Ordinance library.</p><p>The tool does not assign a mandatory legal ordering to personal credits. If credits exceed ordinary earned-income band tax while investment income or additional tax applies, it withholds final tax/balance until coordination is established. The selected Israeli interest and dividend components use §§125B–125C and both §121B layers (the additional capital-source 2% begins in 2025). Other capital income, interest exemptions and lower-rate profiles beyond the selected indexed-deposit calculation, foreign tax credits and complete contribution-base interactions are outside this component. NI/health refunds and net cash pay are not calculated. No claim is filed or tax election made.</p><div class="inline-actions"><a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_6">Read section 6 →</a><a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_165">Read withholding credit 165 →</a><a href="https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=30" target="_blank" rel="noopener">Official annual guide ↗</a><a href="./legal/income-tax-ordinance-btl.pdf" target="_blank" rel="noopener">Official-hosted Ordinance PDF ↗</a></div></details></div>`;
 $('annualEstimator').before(e);mountNationalInsuranceReporting();mountNationalInsuranceSpread();passiveUI=mountAnnualPassive({container:$('reconcilePassiveMount'),claimYear:()=>number($('reconcileYear')),onEdit:()=>{unconfirm();clear('Investment records changed. Reconcile their year and amounts and reconfirm the annual scope.');}});shareUI=mountAnnualShares({container:$('reconcileShareMount'),claimYear:()=>number($('reconcileYear')),onEdit:()=>{unconfirm();clear('Share-sale records changed. Verify the figures and reconfirm the annual scope.');}});rentalUI=mountAnnualRental({container:$('reconcileRentalMount'),claimYear:()=>number($('reconcileYear')),onEdit:()=>{unconfirm();clear('Rental records changed. Verify the figures and reconfirm the annual scope.');}});for(const id of ['pensionWorkspace','careWorkspace']){const back=document.createElement('p');back.className='field-help';back.innerHTML='<a href="#year-end/reconcile">Return to the annual ledger and load these selected inputs →</a>';$(id).querySelector('.finance-body').prepend(back);}
 const link=document.createElement('p');link.className='field-help';link.innerHTML='For multiple payers, changing point entitlements or connected pension/care relief, <a href="#year-end/reconcile">open the annual evidence ledger →</a>.';$('annualEstimator').querySelector('.annual-intro').append(link);
 $('reconcileAddPayer').addEventListener('click',()=>{addPayer();unconfirm();clear();});
 const invalidateAnnualInput=event=>{if(!event.target.closest('#reconcileForm'))return;if(event.target.id!=='reconcileSurtaxCreditVerified')$('reconcileSurtaxCreditVerified').checked=false;const confirmation=event.target.id.startsWith('reconcileSurtax')||(event.target.type==='checkbox'&&event.target.id!=='reconcileCarryEnabled');if(!confirmation){unconfirm();const row=event.target.closest('[data-annual-payer]');if(row)row.querySelector('[data-payer-verified]').checked=false;}syncPayers();syncAnnualDonationBalances();syncSurtaxCreditFields();
  if(event.target.id==='reconcileYear'){
   syncForm134Fields({reset:true});
   passiveUI.invalidateYear();rentalUI.invalidateYear();shareUI.invalidateYear();reliefLabels();
   const year=number($('reconcileYear'));
   if(!studyYearMatches()||[periodInputs,familyInputs,marriageInputs,localityInputs,shiftSource?.inputs].some(inputs=>inputs&&inputs.year!==year)){
    clear('A linked credit belongs to a different tax year.');
    return;
   }
  }
  if(event.target.id==='reconcileYouthBirthYear')syncYouthCreditLabel();
  if(event.target.id==='reconcileForm134Enabled'){
   unconfirm();
   syncForm134Fields();
  }
  if(['reconcileForm134Wages','reconcileForm134Adjustment','reconcileForm134Deduction'].includes(event.target.id)){
   $('reconcileForm134CopyStatus').textContent='';
  }
  clear();
 };
 for(const name of ['input','change'])e.addEventListener(name,invalidateAnnualInput);
 $('reconcileForm').addEventListener('invalid',event=>{
  if(event.target.id.startsWith('reconcileSurtax'))$('reconcileSurtaxDetails').open=true;
 },true);

 e.addEventListener('click',event=>{
  if(event.target.closest('#reconcileForm134Copy')){
   const draft=getForm134EmploymentDraft();
   const status=$('reconcileForm134CopyStatus');
   if(!draft){
    status.textContent='Calculate a resolved Form 134 result first, then return here. You can also enter verified amounts from your records.';
    return;
   }
   $('reconcileForm134Adjustment').value=String(draft.wageAdjustment);
   $('reconcileForm134Deduction').value=String(draft.employeeDeduction);
   unconfirm();
   clear();
   status.textContent='Amounts copied for review. Enter the original employment total and verify these figures before applying them.';
   return;
  }
  const ex=event.target.closest('[data-annual-example]');if(ex)example(ex.dataset.annualExample);
  const remove=event.target.closest('[data-remove-payer]');if(remove){remove.closest('[data-annual-payer]').remove();unconfirm();syncPayers();clear();}
  if(event.target.closest('#reconcileLoadPeriod')){
   const inputs=getSelectedPeriodInputs();
   if(!inputs){clear('Build an active arrival or discharge calendar, then load it here.');return;}
   if(inputs.year!==number($('reconcileYear'))){clear(`Your arrival or discharge calendar is for ${inputs.year}. Select ${inputs.year} in the annual ledger, then load the credit again.`);return;}
   periodInputs=inputs;periodInvalidated=false;reliefLabels();unconfirm();
   clear('Calendar loaded. Review ordinary earned income and exclude these credits from the monthly point entries.');
  }
  if(event.target.closest('#reconcileRemovePeriod')){
   periodInputs=null;periodInvalidated=false;reliefLabels();unconfirm();clear('The linked calendar was removed. Review the monthly point entries.');
  }
  if(event.target.closest('#reconcileLoadStudy')){
   const inputs=getSelectedStudyInputs();
   if(!inputs||inputs.year!==number($('reconcileYear'))){clear('Build a points worksheet with an active study credit for this tax year, then load it here.');return;}
   studyInputs=inputs;
   studyInvalidated=false;
   reliefLabels();unconfirm();
   clear(`${money(studyCredit(inputs).annualNominal)} in nominal study credits loaded. Review the monthly calendar for duplicates.`);
  }
  if(event.target.closest('#reconcileRemoveStudy')){
   studyInputs=null;studyInvalidated=false;reliefLabels();unconfirm();clear('Study credit removed. Review any study points entered manually.');
  }
  if(event.target.closest('#reconcileLoadPension')){const inputs=getSelectedPensionInputs();if(!inputs){clear('Build a valid pension ledger first, then return and load it.');return;}if(inputs.year!==number($('reconcileYear'))){clear(`Your pension worksheet is for ${inputs.year}. Select that year here, or build a matching worksheet.`);return;}pensionInputs=inputs;$('reconcilePensionMode').value='selected';reliefLabels();unconfirm();clear('Selected pension inputs loaded. Reconfirm the annual evidence and duplication checks.');}
  if(event.target.closest('#reconcileLoadCare')){
   const inputs=getSelectedCareInputs();
   if(!inputs){clear('Build a valid care ledger first, then return and load it.');return;}
   if(inputs.year!==number($('reconcileYear'))){clear(`Your care worksheet is for ${inputs.year}. Select ${inputs.year} here, or build a care worksheet for the year shown.`);return;}
   careInputs=inputs;careInvalidated=false;reliefLabels();unconfirm();
   clear('Care credits loaded. Reconfirm annual entitlement and keep any imported child points out of the calendar.');
  }
  if(event.target.closest('#reconcileLoadLocality')){
   const inputs=getSelectedLocalityInputs();
   if(!inputs||inputs.year!==number($('reconcileYear'))){clear('Build a locality worksheet for the selected tax year first.');return;}
   localityInputs=inputs;localityInvalidated=false;reliefLabels();unconfirm();clear('Locality credit loaded. Review eligible income after deductions and reconfirm tax capacity.');
  }
  if(event.target.closest('#reconcileRemoveLocality')){
   localityInputs=null;localityInvalidated=false;reliefLabels();unconfirm();clear('Locality credit removed from the annual calculation.');
  }
  if(event.target.closest('#reconcileLoadShift')){
   const inputs=getSelectedShiftInputs();
   if(!inputs||inputs.year!==number($('reconcileYear'))){clear('Build a shift worksheet for the selected tax year first.');return;}
   const payerKey=$('reconcileShiftPayer').value;
   const payer=[...document.querySelectorAll('[data-annual-payer]')].find(row=>'payer-'+row.dataset.annualPayer===payerKey);
   if(!payer||Math.abs(number(payer.querySelector('[data-cert-taxable]'))-inputs.totalEmployerIncome)>1e-7||!Number.isFinite(number(payer.querySelector('[data-cert-taxable]')))){clear('Choose the employment record with the same annual income as the shift worksheet.');return;}
   shiftSource={payerKey,inputs};shiftInvalidated=false;reliefLabels();unconfirm();clear('Shift credit loaded. Reconfirm the amounts and the annual scope.');
  }
  if(event.target.closest('#reconcileRemoveShift')){
   shiftSource=null;shiftInvalidated=false;reliefLabels();unconfirm();clear('Shift credit removed from the annual calculation.');
  }
  if(event.target.closest('#reconcileLoadFamily')){
   if(marriageInputs){clear('Remove the section 41 linkage and review its copied calendar before selecting stable-status family credits.');return;}
   const inputs=getSelectedFamilyInputs();
   if(!inputs){clear('Build a valid individual or separate family-credit worksheet first.');return;}
   if(inputs.year!==number($('reconcileYear'))){clear(`Your family-credit worksheet is for ${inputs.year}. Select that tax year here, or build a matching worksheet.`);return;}
   familyInputs=inputs;
   familyInvalidated=false;reliefLabels();unconfirm();
   clear('Selected family inputs loaded. Exclude these components from the calendar and reconfirm the annual scope.');
  }
  if(event.target.closest('#reconcileLoadMarriage')){
   if(familyInputs){clear('Remove the stable-status family-credit linkage before selecting a part-year marriage calendar.');return;}
   const inputs=getSelectedMarriageInputs();
   if(!inputs){clear('Build a valid section 41 calendar first.');return;}
   if(inputs.year!==number($('reconcileYear'))){clear(`Your section 41 calendar is for ${inputs.year}. Select that tax year here, or build a matching calendar.`);return;}
   try{
    const result=marriageCalendar(inputs);
    marriageInputs=inputs;
    familyInvalidated=false;
    document.querySelectorAll('[data-annual-point]').forEach((input,i)=>input.value=String(result.monthlyPoints[i]));
    reliefLabels();unconfirm();
    clear('Annual calendar explicitly replaced with the selected section 41 values. Review other entitlements and reconfirm every annual assumption.');
   }catch(error){clear(error.message);}
  }
  if(event.target.closest('#reconcileRemoveFamily')){familyInputs=null;marriageInputs=null;familyInvalidated=false;reliefLabels();unconfirm();clear('Family linkage removed. Copied calendar values remain: review and verify them before using the annual calculation.');}
  if(event.target.closest('#reconcileRemoveCare')){careInputs=null;careInvalidated=false;reliefLabels();unconfirm();clear('Care removed. Review the calendar and reconfirm which credits are modeled.');}
  if(event.target.closest('#reconcileDownload')&&current){const rows=[['MAS annual evidence ledger','Limited estimate; not an assessed refund or filed return']],flatten=(obj,path='')=>{for(const[k,v]of Object.entries(obj)){const key=path?path+'.'+k:k;if(v&&typeof v==='object')flatten(v,key);else rows.push([key,v===null?'Not determined':String(v)]);}};flatten(current);if(current.youth)rows.push(['Tax Authority · youth credit',YOUTH_SALARY_SOURCES.guide]);if(current.foreignRent)rows.push(['Foreign rental tax · section 122A as enacted','https://fs.knesset.gov.il/15/law/15_lsr_300605.pdf'],['2025 Form 1324','https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_1324-2025.pdf']);if(current.passive.rows.length||current.foreignRent)rows.push(['Ordinary dividend and interest rules','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=120'],['Additional-tax instruction 5/2025','https://www.gov.il/BlobFolder/policy/inst-05-2025/he/IncomeTax_inst-05-2025.pdf']);rows.push(['Official guide',`https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-${current.year===2024?'2024':'2025'}.pdf`]);const u=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=`MAS-${current.year}-annual-ledger.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 });
 document.addEventListener('mas:locality-source-changed',()=>{if(localityInputs){localityInputs=null;localityInvalidated=true;reliefLabels();unconfirm();clear('The linked locality worksheet changed. Rebuild and reload it, or remove the link.');}});
 document.addEventListener('mas:shift-source-changed',()=>{if(shiftSource){shiftSource=null;shiftInvalidated=true;reliefLabels();unconfirm();clear('The linked shift worksheet changed. Rebuild and reload it, or remove the link.');}});
 $('reconcileForm').addEventListener('submit',event=>{event.preventDefault();try{if(deductionInvalid.size)throw new Error('A linked business/deduction source changed. Rebuild/reload it or remove its linkage and review the copied records.');if(periodInvalidated)throw new Error('Rebuild and reload the changed arrival or discharge calendar, or remove its linkage.');if(studyInvalidated)throw new Error('Rebuild and reload the changed study worksheet, or remove its linkage.');if(careInvalidated)throw new Error('Care source changed. Rebuild and load it, or explicitly remove the prior claim.');if(localityInvalidated)throw new Error('Rebuild and reload the changed locality worksheet, or remove its link.');if(shiftInvalidated)throw new Error('Rebuild and reload the changed shift worksheet, or remove its link.');if(familyInvalidated)throw new Error('Family source changed. Rebuild and load it, or explicitly remove the linkage and review the calendar.');render(annualLedger(params()));}catch(error){clear(error.message);}});
 $('reconcileForm').addEventListener('reset',()=>{studyInputs=null;studyInvalidated=false;periodInputs=null;periodInvalidated=false;pensionInputs=null;careInputs=null;careInvalidated=false;familyInputs=null;marriageInputs=null;familyInvalidated=false;shiftSource=null;shiftInvalidated=false;localityInputs=null;localityInvalidated=false;resetDeductionLinks();clear();setTimeout(()=>{$('reconcilePayers').innerHTML='';passiveUI?.clear();rentalUI?.clear();shareUI?.clear();sequence=0;addPayer();unconfirm();reliefLabels();syncPayers();syncAnnualDonationBalances();syncSurtaxCreditFields();syncForm134Fields({reset:true});},0);});
 for(const [form,key]of [['pensionForm','pension'],['careForm','care']])for(const name of ['input','reset'])$(form).addEventListener(name,()=>{if(key==='pension'&&pensionInputs){pensionInputs=null;unconfirm();clear('Pension source changed. Build and load a fresh pension ledger.');}if(key==='care'&&careInputs){careInputs=null;careInvalidated=true;unconfirm();clear('Care source changed. Build and load a fresh care ledger.');}reliefLabels();});
 $('careWorkspace').addEventListener('click',event=>{if(careInputs&&event.target.closest('[data-remove-care],#addCareRelative')){careInputs=null;careInvalidated=true;unconfirm();reliefLabels();clear('Care source changed. Build and load a fresh care ledger.');}});
 for(const [id,mode]of [['familyCreditForm','credit'],['familyCalendarForm','calendar']])for(const name of ['input','reset'])$(id).addEventListener(name,()=>{if((mode==='credit'&&familyInputs)||(mode==='calendar'&&marriageInputs)){familyInputs=null;marriageInputs=null;familyInvalidated=true;unconfirm();reliefLabels();clear('Family source changed. Rebuild and reload, or explicitly remove its linkage and review the point calendar.');}});
 for(const event of ['input','reset'])$('pointsForm').addEventListener(event,()=>{
  if(!studyInputs||studyInvalidated)return;
  studyInvalidated=true;reliefLabels();unconfirm();clear('The linked study worksheet changed. Build and load it again.');
 });
 document.addEventListener('mas:period-source-changed',()=>{
  if(!periodInputs||periodInvalidated)return;
  periodInvalidated=true;reliefLabels();unconfirm();clear('The linked arrival or discharge calendar changed. Build and load it again.');
 });
 bindDeductionSources();document.querySelectorAll('[data-annual-point]').forEach(input=>input.max='50');addPayer();reliefLabels();syncAnnualDonationBalances();syncSurtaxCreditFields();syncForm134Fields();clear();
}
