import {downloadBlob} from './localized-download.mjs';
import {EQUITY_ROUTES,EQUITY_SPREAD_ROUTES,EQUITY_SPREAD_POSITION,EQUITY_EMPLOYER_ROUTES,equityPreparation,employeeEquity,equitySpreadingReference,earlyEmploymentWithholding,nontrusteeEquitySale,employeeEquityEmployerDeduction} from './employee-equity.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),n=id=>$(id).value===''?NaN:Number($(id).value),fmt=v=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(v);
let result=null,preparation=null,exampleLabel='';
const confirmations=['equityPrepScope','equityRecords','equityScope','equityOrdinaryScope','equityAdditionalScope'];
const field=(id,label,value,min=0)=>`<div><label for="${id}">${label}</label><input id="${id}" type="number" min="${min}" max="1000000000" step="any" value="${value}" required></div>`;
function employerDeductionPanel() {
 return `<details class="finance-box">
  <summary>Check the employer’s deduction for the award</summary>
  <p>Under §102(d), the direct employer may be able to deduct the taxable wage or business-income portion of a covered award. If a separate company issued the award, compare that income with the charge to the employer. Only use the ordinary-income portion of a qualifying listed-share split.</p>
  <form id="equityEmployerDeduction">
   <label>Verified award component<select name="route">${Object.entries(EQUITY_EMPLOYER_ROUTES).map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select></label>
   <label>Company claiming the expense<select name="employer"><option value="direct">Direct employer</option><option value="other">Another company</option></select></label>
   <fieldset data-employer-inputs>
    <legend>Income, issuer and tax records</legend>
    <label>Company that issued the award<select name="issuer"><option value="same">The direct employer</option><option value="separate">A separate company</option></select></label>
    <div class="finance-two">
     <label>Covered employee income under §2(1) or (2) (₪)<input name="employeeIncome" type="number" min="0" max="1000000000" step="0.01" required></label>
     <label data-employer-charge hidden>Documented charge from the issuer (₪)<input name="participationCharge" type="number" min="0" max="1000000000" step="0.01" required disabled></label>
     <label>Tax year the employee’s tax was withheld<input name="withholdingYear" type="number" min="2003" max="9999" step="1"></label>
     <label>Tax year that withholding was remitted<input name="remittanceYear" type="number" min="2003" max="9999" step="1"></label>
    </div>
    <p class="field-help">Leave a year blank if the record is missing. For an employer-issued award, the covered employee income is the ceiling before any separate expense review.</p>
   </fieldset>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I checked the award route, employer and any amounts and years I entered.</span></label>
   <button type="submit" class="button secondary">Check the deduction ceiling</button>
   <div role="status"></div>
  </form>
  <p><a href="./legal/income-tax-ordinance-btl.pdf#page=101">Read §102(d)</a> · <a href="./legal/evidence/followup-equity-circular3-2003.pdf#page=6">Read Tax Authority Circular 3/2003 §3</a></p>
 </details>`;
}
function bindEmployerDeductionPanel() {
 const form=$('equityEmployerDeduction'),fields=form.elements,output=form.querySelector('[role="status"]');
 const amounts=form.querySelector('[data-employer-inputs]'),charge=form.querySelector('[data-employer-charge]');
 function sync() {
  amounts.hidden=amounts.disabled=fields.employer.value!=='direct'||!['trustee-wage','capital-listed','nontrustee-share'].includes(fields.route.value);
  charge.hidden=fields.participationCharge.disabled=fields.issuer.value!=='separate';
 }
 form.addEventListener('input', event=>{
  if(event.target !== fields.confirmed) fields.confirmed.checked=false;
  sync();
  output.replaceChildren();
 });
 form.addEventListener('submit', event=>{
  event.preventDefault();
  try {
   const result=employeeEquityEmployerDeduction({route:fields.route.value,directEmployer:fields.employer.value==='direct',
    issuer:fields.issuer.value,employeeIncome:fields.employeeIncome.valueAsNumber,participationCharge:fields.participationCharge.valueAsNumber,
    withholdingYear:fields.withholdingYear.value===''?null:fields.withholdingYear.valueAsNumber,
    remittanceYear:fields.remittanceYear.value===''?null:fields.remittanceYear.valueAsNumber,confirmed:fields.confirmed.checked});
   if(result.status==='outside'){
    output.textContent='This claimant or award component is outside the §102(d) deduction.';
    return;
   }
   const timing=result.deductionYear===null?'The deduction year needs review. The entered records do not show withholding and remittance in the same tax year.'
    :'Both records point to tax year '+result.deductionYear+'. Confirm the allowable expense for that year.';
   output.textContent=fmt(result.ceiling)+' deduction ceiling. '+timing;
  } catch (error) {
   output.textContent=error.message;
  }
 });
 sync();
}
const nontrusteeRoutes = ['nontrustee-option', 'nontrustee-share'];
function nontrusteeSalePanel() {
 return `<section class="finance-box" id="equityNontrusteeSale" hidden>
  <h4>Check the sale of shares granted without a trustee</h4>
  <p id="equityNontrusteeRule"></p>
  <form id="equityNontrusteeForm">
   <div class="finance-two">
    ${field('equityNontrusteeProceeds','Gross proceeds from these shares (₪)','')}
    ${field('equityNontrusteeCost','<span id="equityNontrusteeCostLabel"></span>','')}
    ${field('equityNontrusteeExpenses','Sale expenses to deduct once (₪)',0)}
   </div>
   <label class="check"><input type="checkbox" id="equityNontrusteeConfirmed" required><span>I verified the statutory route, sale and amounts for the same shares. The cost or basis excludes the sale expenses I entered separately.</span></label>
   <button type="submit" class="button secondary">Calculate the sale amount</button>
   <div id="equityNontrusteeResult" role="status"></div>
  </form>
  <p id="equityNontrusteeExample"><button type="button" class="text-button">Load the Council of Accountants example</button> · <a href="./legal/evidence/followup-equity-nontrustee-cpa2024.pdf#page=6">Read the example</a></p>
  <p><a href="./legal/income-tax-ordinance-btl.pdf#page=101">Read §102(a) and (c)</a> · <a href="#investments/capital">Explore the capital gains rules</a></p>
 </section>`;
}
function syncNontrusteeSale(route) {
 const panel=$('equityNontrusteeSale');
 if (panel.dataset.route === route) return;
 panel.dataset.route=route;
 $('equityNontrusteeForm').reset();
 $('equityNontrusteeResult').replaceChildren();
 panel.hidden=!nontrusteeRoutes.includes(route);
 const option=route==='nontrustee-option';
 $('equityNontrusteeRule').textContent=option
  ? 'For a covered unlisted purchase right under §102(c)(2), the sale of the share is the tax event. The taxable benefit is ordinary income. Use acquisition and exercise costs adjusted through the sale date.'
  : 'Under §102(c)(1), the original allocation is taxed as ordinary income. For a later sale, use the verified nominal basis of the shares from the allocation records.';
 $('equityNontrusteeCostLabel').textContent=option?'Adjusted total acquisition and exercise cost (₪)':'Verified nominal tax basis at sale (₪)';
 $('equityNontrusteeExample').hidden=!option;
}
function bindNontrusteeSalePanel() {
 const form=$('equityNontrusteeForm'),output=$('equityNontrusteeResult'),confirmed=$('equityNontrusteeConfirmed');
 form.addEventListener('input', event=>{
  if (event.target !== confirmed) confirmed.checked=false;
  output.replaceChildren();
 });
 $('equityNontrusteeExample').querySelector('button').addEventListener('click', ()=>{
  $('equityNontrusteeProceeds').value=82500;
  $('equityNontrusteeCost').value=22500;
  $('equityNontrusteeExpenses').value=1650;
  confirmed.checked=false;
  output.textContent='The 2024 exam solution uses a historical sale in 2021 and a stipulated marginal rate.';
 });
 form.addEventListener('submit', event=>{
  event.preventDefault();
  try {
   const r=nontrusteeEquitySale({route:$('equityRoute').value,proceeds:n('equityNontrusteeProceeds'),
    acquisitionCost:n('equityNontrusteeCost'),sellingExpenses:n('equityNontrusteeExpenses'),confirmed:confirmed.checked});
   const text={
    ordinary:'ordinary income from the sale under §102(c)(2). Withholding and final tax depend on the applicable rules for the sale year.',
    'nominal-capital':'nominal difference on the later sale. Check the applicable capital-gains basis adjustments and any inflation split or loss treatment.',
    review:'net difference. Verify the tax treatment of a sale below cost before reporting it.',
   }[r.status];
   output.textContent=fmt(r.netAmount)+' '+text;
  } catch (error) {
   output.textContent=error.message;
  }
 });
}
function earlyWithholdingPanel() {
 const amount = (name, label, required = true) => `<label>${label}<input name="${name}" type="number" min="0" max="1000000000" step="0.01" ${required ? 'required' : ''}></label>`;
 return `<section class="finance-box" id="equityEarlyWithholding" hidden>
  <h4>Check withholding for an early sale or release</h4>
  <p>Use Rule 7(b)(2) for a verified employment-route sale before the end of the holding period or a transfer to the employee contrary to the plan. Compare tax amounts for the same award from the trustee or employer records.</p>
  <form id="equityEarlyWithholdingForm">
   <div class="finance-two">
    ${amount('allocationTax','Tax that would have applied at allocation (₪)')}
    ${amount('adjustment','Indexation and interest from allocation to payment (₪)')}
    ${amount('realizationTax','Tax at the time of realization (₪)')}
    ${amount('certificateTax','Tax withheld per the certificate (₪, optional)',false)}
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified this rule applies and checked the figures for the same award.</span></label>
   <button type="submit" class="button secondary">Compare the withholding amounts</button>
   <div role="status"></div>
  </form>
  <p><a href="./legal/evidence/followup-equity-gazette-6222.pdf#page=11">Read Rule 7(b)(2) in the Gazette</a></p>
 </section>`;
}
function bindEarlyWithholdingPanel() {
 const form = $('equityEarlyWithholdingForm'), output = form.querySelector('[role="status"]');
 form.addEventListener('input', event => {
  if (event.target !== form.elements.confirmed) form.elements.confirmed.checked = false;
  output.replaceChildren();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  if ($('equityRoute').value !== 'wage-early') return;
  const {allocationTax, adjustment, realizationTax, certificateTax, confirmed} = form.elements;
  try {
   const r = earlyEmploymentWithholding({allocationTax: allocationTax.valueAsNumber, adjustment: adjustment.valueAsNumber,
    realizationTax: realizationTax.valueAsNumber, certificateTax: certificateTax.value === '' ? null : certificateTax.valueAsNumber, confirmed: confirmed.checked});
   const higher = {
    allocation: 'The adjusted allocation-date tax is higher.',
    realization: 'The realization-date tax is higher.',
    equal: 'Both amounts are equal.',
   }[r.higher];
   const difference = r.certificateDifference === null ? '' : r.certificateDifference === 0
    ? 'The recorded withholding matches the comparison.'
    : 'The recorded withholding is '+fmt(Math.abs(r.certificateDifference))+(r.certificateDifference > 0 ? ' above' : ' below')+' the comparison.';
   output.innerHTML = `<h5>${fmt(r.comparisonAmount)} withholding reference</h5>
    <dl><dt>Allocation-date tax plus indexation and interest</dt><dd>${fmt(r.adjustedAllocationTax)}</dd>
    <dt>Realization-date tax</dt><dd>${fmt(r.realizationTax)}</dd></dl>
    <p>${higher} ${difference}</p><p>Final income tax is calculated separately on the return.</p>`;
  } catch (error) {
   output.textContent = error.message;
  }
 });
}
function spreadingPanel() {
 const year = (id, label, value) => `<div><label for="${id}">${label}</label><input id="${id}" type="number" min="1900" max="9999" step="1" value="${value}" required></div>`;
 return `<details class="finance-box" id="equitySpreading">
  <summary>Can I spread the tax calculation across years?</summary>
  <p>Choose one component from your records. This worksheet shows equal annual shares for review. The rules depend on how the benefit is taxed.</p>
  <form id="equitySpreadForm">
   <label for="equitySpreadRoute">Verified income category</label>
   <select id="equitySpreadRoute">${Object.entries(EQUITY_SPREAD_ROUTES).map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select>
   <div class="finance-two">${year('equitySpreadRealization','Tax year of realization',2026)}${field('equitySpreadAmount','Verified taxable component (₪)',120000)}</div>
   <div class="finance-two" id="equitySpreadCapital">${year('equitySpreadGrant','Tax year the award was granted',2024)}${year('equitySpreadAcquisition','Tax year the asset came into your hands for §91(e)',2024)}</div>
   <div id="equitySpreadOption" hidden>${year('equitySpreadFirst','Independently verified first §3(ט)(2) spreading year',2023)}</div>
   <label class="check"><input type="checkbox" id="equitySpreadConfirmed" required><span>I checked the income category, amount and relevant years against the award and realization records. The years shown are for review.</span></label>
   <button type="submit" class="button secondary">Compare the tax years</button>
   <div id="equitySpreadResult" role="status"></div>
  </form>
  <p class="field-help"><a href="#ordinance/סעיף_91">§91(e) · capital gains</a> · <a href="#ordinance/סעיף_3">§3(ט)(2) · option benefit</a> · <a href="#ordinance/סעיף_121ב">§121ב · additional tax</a> · <a href="${EQUITY_SPREAD_POSITION}" target="_blank" rel="noopener">Tax Authority position 08/2026 (mirrored PDF) ↗</a></p>
 </details>`;
}
function bindSpreadingPanel() {
 const form=$('equitySpreadForm'), result=$('equitySpreadResult');
 function syncFields() {
  for (const [route,id] of [['capital','equitySpreadCapital'],['option','equitySpreadOption']]) {
   const group=$(id);
   group.hidden=$('equitySpreadRoute').value!==route;
   for (const input of group.querySelectorAll('input')) input.disabled=group.hidden;
  }
 }
 form.addEventListener('input', event=>{
  if(event.target.id!=='equitySpreadConfirmed') $('equitySpreadConfirmed').checked=false;
  syncFields();
  result.replaceChildren();
 });
 form.addEventListener('submit', event=>{
  event.preventDefault();
  try {
   const spread=equitySpreadingReference({
    route:$('equitySpreadRoute').value, realizationYear:n('equitySpreadRealization'),
    amount:n('equitySpreadAmount'), grantYear:n('equitySpreadGrant'), acquisitionYear:n('equitySpreadAcquisition'),
    verifiedFirstYear:n('equitySpreadFirst'), confirmed:$('equitySpreadConfirmed').checked,
   });
   const rows=(title,entries)=>`<div><h5>${title}</h5><dl>${entries.map(row=>`<div><dt>${row.year}</dt><dd>${fmt(row.amount)}</dd></div>`).join('')}</dl></div>`;
   if (spread.authorityRows) {
    result.innerHTML=`<p>${spread.status==='review'?'The two references give different years for these records. Confirm the years before using an allocation.':'The two references give the same years for these records.'}</p><div class="finance-two">${rows('§91(e) · ownership starts the year after acquisition',spread.rows)}${rows('Tax Authority example · grant year may be included',spread.authorityRows)}</div><p>Spreading under §91(e) uses tax rates and unused credit points for the relevant years. Position 08/2026 keeps the full capital gain in the realization-year base for additional tax.</p>`;
   } else if (spread.status==='verified-window') {
    result.innerHTML=`${rows('Equal parts in the verified §3(ט)(2) window',spread.rows)}<p>The Tax Authority’s position allows eligible exemptions and offsets in the relevant years and applies additional tax year by year. It cites §121ב(d), whose text expressly names §8(c). Verify the additional-tax treatment separately. The amounts above are before those adjustments.</p>`;
   } else {
    result.innerHTML=`${rows('Realization year',spread.rows)}<p>Position 08/2026 says that §8(c) gives no spreading route for this employment or business-income component.</p>`;
   }
  } catch (error) {
   result.textContent=error.message;
  }
 });
 syncFields();
}
function clear(){result=null;preparation=null;$('equityResult').hidden=true;$('equityPlaceholder').hidden=false;$('equityPrepResult').innerHTML='';$('equityPrepDownload').hidden=true;$('equityStatus').textContent='Check the actual route, event and records, then build a fresh component ledger.';}
function unconfirm(){confirmations.forEach(id=>$(id).checked=false);}
function sync(){const route=EQUITY_ROUTES[$('equityRoute').value];syncNontrusteeSale($('equityRoute').value);const early=$('equityEarlyWithholding');early.hidden=$('equityRoute').value!=='wage-early';if(early.hidden){const form=$('equityEarlyWithholdingForm');form.reset();form.querySelector('[role=status]').replaceChildren();}$('equityConditions').textContent=route.conditions;$('equityEventRule').textContent=route.event;$('equityNumeric').hidden=!route.numeric;$('equityForm').querySelectorAll('input,select,button').forEach(e=>e.disabled=!route.numeric);const listed=route.numeric&&$('equityRoute').value==='capital-listed';$('equityListedFields').hidden=!listed;$('equityListedFields').querySelectorAll('input,select').forEach(e=>e.disabled=!listed);for(const [toggle,box]of [['equityOrdinary','equityOrdinaryFields'],['equityAdditional','equityAdditionalFields']]){const on=route.numeric&&$(toggle).checked;$(box).hidden=!on;$(box).querySelectorAll('input').forEach(e=>e.disabled=!on);}}
function params(){return {year:n('equityYear'),route:$('equityRoute').value,grossValue:n('equityValue'),sellingExpenses:n('equityFees'),realizationIndex:n('equityRealizationIndex'),payments:[1,2].map(i=>({amount:n('equityPayment'+i),indexAtPayment:n('equityPaymentIndex'+i)})),quantity:n('equityQuantity'),averagePrice:n('equityAverage'),referenceIndex:n('equityReferenceIndex'),capitalLossUsed:n('equityLoss'),recordsVerified:$('equityRecords').checked,scopeVerified:$('equityScope').checked,ordinaryComparison:$('equityOrdinary').checked,otherOrdinaryIncome:n('equityOtherOrdinary'),ordinaryScopeVerified:$('equityOrdinaryScope').checked,additionalComparison:$('equityAdditional').checked,totalBefore:n('equityTotalBefore'),capitalBefore:n('equityCapitalBefore'),additionalScopeVerified:$('equityAdditionalScope').checked};}
function sourceExample(id){$('equityForm').reset();$('equityRoute').value='capital-listed';const c=id==='cpa',values={equityValue:c?38500:4000,equityFees:c?0:200,equityRealizationIndex:150,equityPayment1:c?700:200,equityPaymentIndex1:100,equityPayment2:c?2100:300,equityPaymentIndex2:120,equityQuantity:c?350:1,equityAverage:c?35:id==='b'?3900:1500,equityReferenceIndex:c?100:103,equityLoss:0};for(const[k,v]of Object.entries(values))$(k).value=String(v);unconfirm();sync();clear();exampleLabel=c?'Historical 2020 scenario in the official 2022 CPA exam · split arithmetic only':'Historical Circular 3/2003 example '+id.toUpperCase()+' · split arithmetic only';$('equityStatus').textContent=exampleLabel+'. The selected 2025/2026 year is only for a separately constructed comparison. No historical event is relabelled or period qualification certified.';}
function render(r){result=r;const segments=[r.employment,r.taxableCapital,r.capitalLossUsed],trace=[['Realization consideration/value',r.grossValue],...r.payments.map((v,i)=>['Payment '+(i+1)+' adjusted to realization',v.indexedAtRealization]),['Total adjusted acquisition cost',r.indexedCost],['Sale expenses · deducted once',r.sellingExpenses],...(r.listed?[['Same-quantity 30-trading-day average',r.listed.averageTotal],['Payments adjusted to grant/listing reference',r.listed.referenceCost],['Net listed reference',r.listed.referenceNet],['Listed benchmark adjusted to realization',r.listed.indexedBenchmark]]:[])];$('equityResult').innerHTML=`<span class="eyebrow">102 / SELECTED REALIZATION COMPONENTS</span><strong class="finance-amount">${fmt(r.benefit)}</strong><p>Benefit after actual adjusted acquisition payments and sale expenses.</p>${exampleLabel?`<p class="equity-example">${exampleLabel}. Published inputs check the benefit/split formula. Any optional ${r.year} rate comparison is a separate constructed scenario.</p>`:''}<div class="equity-split" role="img" aria-label="Benefit ${fmt(r.benefit)}: employment ${fmt(r.employment)}, taxable capital ${fmt(r.taxableCapital)}, independently used capital loss ${fmt(r.capitalLossUsed)}">${segments.map((v,i)=>`<i style="width:${r.benefit?v/r.benefit*100:0}%;background:${['#b39972','#175448','#a7c3cb'][i]}"></i>`).join('')}</div><dl>${[['Employment component',r.employment],['Capital component before loss',r.capital],['Independently eligible capital loss used',r.capitalLossUsed],['Remaining taxable capital',r.taxableCapital],['25% capital-tax component · before additional tax',r.capitalTax]].map(([t,v])=>`<div><dt>${t}</dt><dd>${fmt(v)}</dd></div>`).join('')}</dl><p class="field-help">Gold = employment, green = remaining taxable capital, blue = capital reduced by the supplied eligible loss. The bar shows benefit components, not cash take-home. ${r.listed?.employmentCapped?'The listed employment benchmark exceeds the actual benefit, so the employment component is capped at that benefit.':''}</p><details><summary>Follow the adjusted cost and listed reference</summary><dl>${trace.map(([t,v])=>`<div><dt>${t}</dt><dd>${fmt(v)}</dd></div>`).join('')}</dl><p class="field-help">All amounts and indices refer to this same lot and quantity. A payment made after the reference date still uses its actual payment index. Sale expenses reduce the realized benefit once; they are not subtracted again from the listed reference. Displayed money is rounded; the download preserves unrounded arithmetic.</p></details>${r.ordinary?`<section class="equity-tax"><h4>${r.year} / Ordinary-band comparison</h4><dl><div><dt>Other verified ordinary earned taxable income</dt><dd>${fmt(r.ordinary.otherOrdinaryIncome)}</dd></div><div><dt>Ordinary band tax before this employment component</dt><dd>${fmt(r.ordinary.before)}</dd></div><div><dt>Ordinary band tax including this employment component</dt><dd>${fmt(r.ordinary.after)}</dd></div><div><dt>Incremental ordinary-band component</dt><dd>${fmt(r.ordinary.component)}</dd></div></dl><p class="field-help">Before credits, National Insurance and additional tax. This constructed before/after scenario is not a section 102 instruction putting every award above every other income type in a complete return.</p></section>`:''}${r.surcharge?`<section class="equity-tax"><h4>${r.year} / Separate additional-tax increment</h4><dl>${[['3% test · total before award',r.surcharge.before.totalTaxable],['3% test · total after award and supplied loss',r.surcharge.after.totalTaxable],['Increment under 3% total-income test',r.surcharge.generalIncrement],['2% test · capital-source base before award',r.surcharge.before.capitalTaxable],['2% test · capital-source base after award/loss',r.surcharge.after.capitalTaxable],['Increment under 2% capital-source test',r.surcharge.capitalIncrement]].map(([t,v])=>`<div><dt>${t}</dt><dd>${fmt(v)}</dd></div>`).join('')}</dl><p class="field-help">Two overlapping annual bases, each using the verified ₪721,560 threshold. The section 102 capital component enters the capital-source test; employment does not. The general increment is not also included in the ordinary-band amount above.</p></section>`:''}${r.selectedTaxComponents!==null?`<p class="equity-tax-total"><span>Selected tax components${r.surcharge?' including the modeled additional-tax increment':' · additional tax not included'}</span><strong>${fmt(r.selectedTaxComponents)}</strong></p>`:''}<p class="points-notice">This is not a complete equity tax bill, withholding instruction, net cash, refund or final annual assessment. No credits, foreign allocation, special exemption, later share sale or employer tax are silently calculated.</p><button type="button" id="equityDownload" class="button secondary">↓ Download the exact equity ledger</button>`;$('equityResult').hidden=false;$('equityPlaceholder').hidden=true;$('equityStatus').textContent='Components updated. No plan/award qualification, election, holding-period decision or tax filing certified.';$('equityResult').focus({preventScroll:true});$('equityResult').scrollIntoView({behavior:'instant',block:'start'});}
function download(name,rows){const u=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
export function bindEquityWorkspace(){const e=document.createElement('div');e.id='invest-equity';e.hidden=true;e.innerHTML=`<div class="finance-body equity-body"><div class="finance-hero"><div><span class="eyebrow">102 / מניות ואופציות לעובדים</span><h3 id="equityTitle" tabindex="-1">One award.<br>Different tax stories.</h3><p>A vesting schedule is not a tax route. Follow the company’s actual plan, the trustee, the legal realization event and the two possible income components.</p></div><div class="finance-equation"><span><b>Plan & route</b><small>The employer’s election and actual qualifying records come first</small></span><span><b>Sale or trustee release</b><small>A transfer can be a tax event even when no cash is sold</small></span><span><b>Employment + capital</b><small>A completed capital route does not guarantee that every shekel is taxed at 25%</small></span></div></div><form id="equityPrepForm" class="finance-box"><span class="eyebrow">1 / UNDERSTAND THE ACTUAL ROUTE</span><div class="finance-two"><div><label for="equityRoute">Independently established section 102 route</label><select id="equityRoute">${Object.entries(EQUITY_ROUTES).map(([k,v])=>`<option value="${k}" ${k==='review'?'selected':''}>${v.title}</option>`).join('')}</select></div><div><label for="equityActor">Whose records are you preparing?</label><select id="equityActor"><option value="employee">Employee / award recipient</option><option value="company">Company / authorised representative</option><option value="trustee">Trustee / reporting records</option></select></div></div><label for="equityEvent">Actual event being reviewed</label><select id="equityEvent"><option value="grant">Grant / plan records</option><option value="exercise">Exercise / option-to-share conversion</option><option value="realization" selected>Trustee sale or release / realization review</option><option value="later-sale">Later sale after an earlier taxed event</option><option value="special">Special event, residence change or condition failure</option></select><p id="equityConditions" class="equity-condition"></p><p id="equityEventRule" class="field-help"></p><label class="check"><input id="equityPrepScope" type="checkbox" required><span>This is an evidence map from the selected route and role, not approval of a plan, employee status, individual award, tax event or legal deadline. Actual documents and any rulings still govern.</span></label><div class="inline-actions"><button class="button secondary" type="submit">Build the evidence map →</button><a href="#forms/employee-equity">Find the distinct official services →</a></div><div id="equityPrepResult" role="status"></div><button id="equityPrepDownload" type="button" class="text-button" hidden>↓ Download preparation checklist</button></form>${earlyWithholdingPanel()}${nontrusteeSalePanel()}${employerDeductionPanel()}${spreadingPanel()}<section class="finance-box"><h4>Inspect a published split.</h4><div class="inline-actions"><button type="button" class="button secondary" data-equity-example="a">Circular 3/2003 · A</button><button type="button" class="text-button" data-equity-example="b">Circular 3/2003 · capped B</button><button type="button" class="text-button" data-equity-example="cpa">Official CPA exam · split</button></div><p class="field-help">Historical inputs verify the still-corroborated benefit/split arithmetic only. They do not certify a current grant or relabel a historical event as 2025/2026. Published whole-shekel/intermediate rounding differs from exact arithmetic; modern clocks and any optional current-year rate comparisons are checked separately.</p></section><div id="equityNumeric" hidden><div class="finance-grid"><form id="equityForm" class="finance-box"><span class="eyebrow">2 / ONE VERIFIED TRUSTEE LOT</span><label for="equityYear">Year for any optional rate comparison</label><select id="equityYear"><option value="2026">2026</option><option value="2025">2025</option></select>${field('equityValue','Gross realization consideration or independently verified transfer value · whole lot · ₪',4000)}${field('equityFees','Eligible sale expenses · whole lot · ₪',200)}${field('equityRealizationIndex','Verified adjustment index at realization · same basis for every index',150,0.000001)}<fieldset><legend>Actual acquisition payments · whole-lot totals</legend><p class="field-help">Use the option/grant payment and exercise payment if present; a genuinely free award uses zero payments. Reconcile any further payments into independently established equivalent rows, or use the records workflow. No currency conversion or index election is inferred.</p><div class="finance-two">${field('equityPayment1','First acquisition payment · ₪',200)}${field('equityPaymentIndex1','Its actual payment-date index',100,0.000001)}${field('equityPayment2','Second / exercise payment · ₪',300)}${field('equityPaymentIndex2','Its actual payment-date index',120,0.000001)}</div></fieldset><fieldset id="equityListedFields" hidden><legend>Listed-at-grant / within-90-days split</legend>${field('equityQuantity','Share quantity in this same lot',1,0.000001)}${field('equityAverage','Independently verified 30-trading-day average per share · ₪',1500)}${field('equityReferenceIndex','Applicable grant/listing reference-date index',103,0.000001)}<p class="field-help">Already listed: relevant average over 30 trading days before grant. Listed within 90 days after grant: relevant average over 30 trading days after listing. Exact branch, dates, market data and currency/index basis must already be established. The average is per share; payments and realization value above are whole-lot totals.</p></fieldset>${field('equityLoss','Separately eligible capital loss allocated to this capital component · ₪',0)}<p class="field-help">Circular 10/2025 allows an eligible section 92 loss against the capital component, not the employment component. This input does not classify, create or optimize losses, and must not reuse a loss already allocated elsewhere.</p><details class="pension-annual"><summary>3 / Optional ordinary-band component</summary><label class="check"><input type="checkbox" id="equityOrdinary"><span>Compare ordinary earned-income bands before and after the employment component</span></label><div id="equityOrdinaryFields" hidden>${field('equityOtherOrdinary','Other verified ordinary earned taxable income · excludes this award and special-rate income · ₪',220000)}<label class="check"><input type="checkbox" id="equityOrdinaryScope" required><span>I established this ordinary earned-income base and salary classification. This is a constructed before/after band component, before credits and additional tax; no special rates, spreading, treaty/workday allocation or complete mixed-income ordering is implied.</span></label></div></details><details class="pension-annual"><summary>4 / Optional separate annual additional-tax increment</summary><label class="check"><input type="checkbox" id="equityAdditional"><span>Compare both annual additional-tax bases before and after this award</span></label><div id="equityAdditionalFields" hidden>${field('equityTotalBefore','Correct annual taxable total before this award and its supplied loss · ₪',700000)}${field('equityCapitalBefore','Within that total: correct capital-source taxable base before this award · ₪',300000)}<label class="check"><input type="checkbox" id="equityAdditionalScope" required><span>I verified both complete net annual bases and applicable offset/source treatment, excluding this award and avoiding duplicate loss use. Capital-source income is a subset of total income. No unresolved exemption, spreading, foreign-credit or other annual coordination remains in this component scenario.</span></label></div></details><label class="check"><input id="equityRecords" type="checkbox" required><span>I verified the actual employee/employer eligibility (not a controller), qualifying plan/election/trustee, applicable 12/24-month holding-period outcome and relevant 102 realization, or am using the explicitly labelled historical split inputs only. The selected early capital-route branch is specifically before period end and assumes no special exception. Other early employment-route, failed-condition and special-event cases are excluded.</span></label><label class="check"><input id="equityScope" type="checkbox" required><span>Ordinary salary classification and all same-lot value, employee-payment, sale-cost, index and listed-reference facts are independently established. Any capital loss is eligible and unused elsewhere. No cross-border/exit, special instrument, index election, prior taxed release/basis or other unresolved adjustment is included. This is component arithmetic, not a full tax bill or withholding instruction.</span></label><div class="inline-actions"><button type="submit" class="button primary">Trace the award components →</button><button type="reset" class="text-button">Reset equity numbers</button></div><p id="equityStatus" class="field-help" role="status"></p></form><div><div id="equityPlaceholder" class="finance-box"><span class="eyebrow">A BENEFIT IS NOT A TAKE-HOME AMOUNT</span><h4>First the value.<br>Then the split.</h4><p>Subtract actual indexed acquisition payments and sale expenses. For a verified listed-share capital route, compare the indexed reference with the actual benefit before assigning employment and capital components.</p><p class="field-help">A transfer from trustee to employee may create tax without cash proceeds. Early capital-route realization has an ordinary-income component; non-trustee grants and other special events have distinct evidence maps above.</p></div><div id="equityResult" class="finance-output" tabindex="-1" hidden></div></div></div></div><details class="finance-sources"><summary>Current law, source examples and reporting boundaries</summary><p><a href="#ordinance/סעיף_102">Read section 102 →</a>. Current text uses 12/24 months from grant and deposit, not the 2003 circular’s obsolete end-of-tax-year clock. The actual legal start/end, valid deposit and any involuntary-sale or other special instrument must be established independently. This calculator does not count an approval or holding period from dates.</p><p>The <a href="https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-3-2003/he/Policy_IncomeTaxInst_hoz3-2003.pdf#page=6" target="_blank" rel="noopener">historical circular A/B inputs ↗</a> yield benefit 3,125. Exact A employment is 1,509.466019… and capital 1,615.533981…, while the source prints whole figures 1,509/1,616 and drops an intermediate half shekel. B’s benchmark exceeds the benefit and is capped at 3,125. The <a href="https://www.gov.il/BlobFolder/dynamiccollectorresultitem/taxes_b_fall_2022/he/roei_heshbon_test_exmes_fall2022_taxes_b_fall_2022.pdf#page=22" target="_blank" rel="noopener">official CPA exam’s historical scenario ↗</a> yields employment 14,700 and capital 20,125; its given 47% and rounded total are not substituted for current tax bands.</p><p><a href="https://www.gov.il/BlobFolder/policy/professional-directives-271125-1/he/IncomeTax_professional-directives-271125-1.pdf#page=8" target="_blank" rel="noopener">Circular 10/2025, section 6.6 ↗</a> limits capital-loss use to the independently eligible capital component. Section 102 capital also enters the separate 2% capital-source additional-tax test; the employment slice does not. Negative benefit or a negative listed reference is referred for classification rather than automatically treated as a deductible loss.</p><p>Company plan submission, trustee/employer Forms 146/156 and the employee’s return are different tasks. The <a href="https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info-280425-1/he/IncomeTax_represent-info-280425-1.pdf" target="_blank" rel="noopener">28 April 2025 instruction ↗</a> gives ordinary 120-day reporting intervals subject to actual year/extensions. Its 1 October 2025 extension and field concessions apply to the 2024 annual report, not a recurring 2026 deadline. Actual current templates still govern. A saved draft is not a filing acknowledgement.</p><p>The <a href="https://www.gov.il/he/service/mm-options" target="_blank" rel="noopener">plan service ↗</a> is for the company/authorised representative. The <a href="https://www.gov.il/en/service/mm-employee-stock-option-plan" target="_blank" rel="noopener">146/156 reporting service ↗</a> is for the responsible trustee/employer, despite its broad plan-approval heading. Employees reconcile trustee certificates and Form 106 before the correct year’s filing route, with no duplicate income or withholding. MAS collects no grant documents and submits no plan, election, report or transaction.</p><p>Original 2003/2024 Gazette pages were captured from an identified third-party legal archive, with original file hashes and hosting recorded in the research. They are not represented as government-host downloads. The examined 2024 amendment does not change rule 7; a complete intervening-amendment audit remains pending. Full special-rule history, defective plans, early employment-route withholding, controller status, every award instrument, foreign allocation, exit, later-sale basis, employer deduction, actual withholding and complete annual coordination remain under review. A linked source or preparation map is not a certification of those branches.</p></details></div>`;$('panel-investments').append(e);
 bindSpreadingPanel();
 bindEarlyWithholdingPanel();
 bindNontrusteeSalePanel();
 bindEmployerDeductionPanel();
 e.addEventListener('input',event=>{if(event.target.closest('#equitySpreadForm, #equityEarlyWithholdingForm, #equityNontrusteeForm, #equityEmployerDeduction')||event.target.matches('[data-equity-ready]'))return;if(!confirmations.includes(event.target.id)){unconfirm();exampleLabel='';}sync();clear();});
 $('equityPrepForm').addEventListener('submit',event=>{event.preventDefault();try{preparation=equityPreparation({route:$('equityRoute').value,actor:$('equityActor').value,event:$('equityEvent').value,recordsVerified:$('equityPrepScope').checked});$('equityPrepResult').innerHTML=`<h4>${preparation.title}</h4><ol class="equity-checklist">${preparation.steps.map((text,i)=>`<li><label class="check"><input type="checkbox" data-equity-ready="${i}"><span>${text}</span></label></li>`).join('')}</ol><p class="field-help">${preparation.note} No approval, legal deadline, entitlement or submission is determined.</p>`;$('equityPrepDownload').hidden=false;}catch(error){$('equityPrepResult').textContent=error.message;}});
 $('equityForm').addEventListener('submit',event=>{event.preventDefault();try{render(employeeEquity(params()));}catch(error){result=null;$('equityResult').hidden=true;$('equityPlaceholder').hidden=false;$('equityStatus').textContent=error.message;}});$('equityForm').addEventListener('reset',()=>{exampleLabel='';clear();setTimeout(()=>{unconfirm();sync();},0);});
 e.addEventListener('click',event=>{const ex=event.target.closest('[data-equity-example]');if(ex)sourceExample(ex.dataset.equityExample);if(event.target.closest('#equityDownload')&&result){const rows=[['MAS section 102 component ledger','No approval, election, tax event, withholding instruction or full assessment certified'],['Source example',exampleLabel||'Constructed verified-input scenario']];function flatten(o,p=''){for(const[k,v]of Object.entries(o)){const key=p?p+'.'+k:k;if(v&&typeof v==='object')flatten(v,key);else rows.push([key,v===null?'Not determined':String(v)]);}}flatten(result);rows.push(['Source','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=100']);download('MAS-equity-components.csv',rows);}if(event.target.closest('#equityPrepDownload')&&preparation){const checked=new Set([...document.querySelectorAll('[data-equity-ready]:checked')].map(e=>Number(e.dataset.equityReady)));download('MAS-equity-preparation.csv',[['MAS equity preparation','Not an official filing, approval or deadline'],['Route',preparation.route],['Role',preparation.actor],['Event',preparation.event],...preparation.steps.map((text,i)=>[checked.has(i)?'Prepared':'To verify',text]),['Boundary',preparation.note],['Official reporting instruction','https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info-280425-1/he/IncomeTax_represent-info-280425-1.pdf']]);}});sync();clear();
}
