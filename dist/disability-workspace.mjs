import {downloadBlob} from './localized-download.mjs';
import {disabilityEarnedLedger,disabilityMonthlyBenefitCeiling,disabilityCombinedIncome,disabilityMixedIncomeRecord,DISABILITY_YEARS,disabilityYearDays} from './disability-exemption.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),number=id=>Number($(id).value),money=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
let current=null;
const selectedDisabilityYears=()=>DISABILITY_YEARS.filter(year=>$('disabilityYear'+year).checked);
function crossShort(){return $('disabilityPeriod').value==='exact'&&number('disabilityDuration')>=185&&selectedDisabilityYears().length===2;}
function sync(){const short=$('disabilityPeriod').value==='exact';$('disabilityDurationRow').hidden=!short;$('disabilityDuration').disabled=!short;$('disabilityCategory').disabled=short;for(const year of DISABILITY_YEARS){const on=$('disabilityYear'+year).checked;for(const k of ['Days','Income'])$('disability'+k+year).disabled=!on;$('disabilityFields'+year).hidden=!on;}$('disabilityPriorFields').hidden=!crossShort();$('disabilityPrior').disabled=!crossShort();$('disabilityPriorVerified').required=crossShort();$('disabilityPriorVerified').disabled=!crossShort();}
function clear(){current=null;$('disabilityResult').hidden=true;$('disabilityPlaceholder').hidden=false;$('disabilityStatus').textContent='Check the actual determination, annual inputs and period before calculating.';}
const input=()=>({periodType:$('disabilityPeriod').value,approvedDays:number('disabilityDuration'),category:$('disabilityCategory').value,years:selectedDisabilityYears().map(year=>({year,coveredDays:number('disabilityDays'+year),annualIncome:number('disabilityIncome'+year)})),priorExempt:crossShort()?number('disabilityPrior'):0,priorUseVerified:$('disabilityPriorVerified').checked,scopeVerified:$('disabilityScope').checked});
function render(){const p=input(),r=disabilityEarnedLedger(p);current={inputs:p,result:r};
 $('disabilityResult').innerHTML=`<span class="eyebrow">9(5) · PERSONAL-EXERTION COMPONENT ONLY</span><h4>${r.status==='under185'?'This period is below<br>the185-day minimum.':r.status==='long'?'The full approved period<br>sets the branch.':'One short period.<br>One shared ceiling.'}</h4><p>${r.status==='under185'?'No exemption is calculated under this period branch. A medical finding alone does not override the statutory minimum.':r.status==='long'?'A tax year with fewer than 365 covered days can still belong to a total approved period of 365 days or more. Both annual income and the applicable annual ceiling are apportioned by that year’s covered days/365.':'The complete shorter approval is allocated across the entered year or years. Annual income is apportioned; the ₪81,960 ceiling is not prorated by those days. Across two tax years, actual combined use is limited to ₪81,960.'}</p>${r.sharedCeiling===null?'':`<div class="disability-shared"><small>Shared short-period ceiling</small><strong>${money(r.sharedCeiling)}</strong><p>Exemption accounted for in this ledger: ${money(r.totalExempt)}. Remaining ceiling: ${money(r.sharedUnused)}. A remaining amount is not an extra exemption for an unrelated period or a cash payment.</p></div>`}${r.rows.map(x=>`<article class="disability-year-result"><div class="disability-year-head"><strong>${x.year}</strong><span>${x.coveredDays} of ${x.daysInYear} days covered</span></div><div class="disability-days" role="img" aria-label="${x.coveredDays} of ${x.daysInYear} days covered"><i style="width:${x.coveredDays/x.daysInYear*100}%"></i></div><dl class="invest-breakdown"><div><dt>Annual qualifying income before 9(5)</dt><dd>${money(x.annualIncome)}</dd></div><div><dt>${x.fullYear?'Full-year qualifying income':'Income × '+x.coveredDays+'/365'}</dt><dd>${money(x.eligibleIncome)}</dd></div><div><dt>${r.status==='long'?'Annual ceiling after applying the period':r.status==='under185'?'No eligible period ceiling':'Short-period ceiling · no day proration'}</dt><dd>${money(x.adjustedCeiling)}</dd></div>${x.sharedAvailable===null?'':`<div><dt>Shared ceiling available before this row</dt><dd>${money(x.sharedAvailable)}</dd></div>`}</dl><div class="disability-amount"><small>${x.priorRecord?'Earlier-year use entered from the actual record':'Exemption within this component'}</small><strong>${money(x.exempt)}</strong></div><p class="field-help">Annual income remaining after this component: <strong>${money(x.annualIncomeRemaining)}</strong>. This is an income base, not tax payable or a refund.${x.priorRecord?' This row reproduces the supplied earlier use; it does not amend that claim.':''}</p><details class="disability-source-details"><summary>Reconcile the income fraction</summary><p>Annual income outside the statutory fraction: ${money(x.incomeOutsideFraction)}. Income inside the fraction remaining after this component: ${money(x.coveredIncomeRemaining)}. Together they give ${money(x.annualIncomeRemaining)}. These are statutory annual-income proportions, not a finding of when the money was actually earned or paid.</p><p>Before the shared-period constraint or earlier-use record, the smaller of apportioned income and the relevant ceiling is ${money(x.candidate)}. ${r.status==='under185'?'That comparison does not make a sub185-day period eligible.':''}</p></details></article>`).join('')}<p class="field-help">No medical status, income classification, benefit-category entitlement, other-income exemption, complete tax or legal deadline is determined. See the selected years’ ceiling table and the 2024 source discrepancy below.</p><button id="disabilityDownload" type="button" class="button secondary">↓ Download period and income ledger</button>`;
 $('disabilityPlaceholder').hidden=true;$('disabilityResult').hidden=false;$('disabilityResult').scrollIntoView({behavior:'instant',block:'start'});$('disabilityStatus').textContent=r.status==='under185'?'No period exemption supplied: the certified total is below 185 days.':'Selected personal-exertion components calculated. Actual entitlement and annual assessment remain separate.';
}
export function disabilityRows(v){const p=v.inputs,r=v.result,rows=[['MAS approved-period personal-exertion component','No medical qualification, election or assessment'],['Period type',r.periodType],['Exact shorter approved days',r.approvedDays??'At least 365; exact total not inferred'],['Category',r.category],['Earlier exemption entered',r.priorExempt],['Earlier record verified',p.priorUseVerified],['Status',r.status],['Shared short-period ceiling',r.sharedCeiling??'Not applicable'],['Shared unused ceiling',r.sharedUnused??'Not applicable'],['Total exemption accounted for',r.totalExempt],['Total annual income remaining',r.totalRemaining]];for(const x of r.rows)for(const[k,n]of Object.entries(x))rows.push([`${x.year}.${k}`,n===null?'Not applicable':n]);rows.push(['Scope','Verified qualifying personal-exertion annual income before 9(5); one approved period; constant actual annual ceiling category in the selected 2022–2026 tax years. No other-income/injury-interest exemption, monthly benefit-category change, duplicate relief, medical decision, tax/NI/refund or filing deadline. A two-year short-period row requires independently verified earlier actual use.'],['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=18'],['Tax Authority ceilings by year','https://www.gov.il/he/pages/guide-to-tax-rights-for-people-with-disabilities?chapterindex=1'],['Checked','2026-11-07']);return rows;}
function example(kind){const cases={full:{period:'long',category:'ordinary',duration:300,rows:[{year:2026,days:365,income:500000}],prior:0},long:{period:'long',category:'ordinary',duration:300,rows:[{year:2025,days:184,income:600000},{year:2026,days:181,income:300000}],prior:0},short:{period:'exact',category:'ordinary',duration:212,rows:[{year:2025,days:122,income:100000},{year:2026,days:90,income:300000}],prior:33424.65753424657},small:{period:'exact',category:'ordinary',duration:184,rows:[{year:2026,days:184,income:300000}],prior:0}};const e=cases[kind];$('disabilityPeriod').value=e.period;$('disabilityCategory').value=e.category;$('disabilityDuration').value=e.duration;$('disabilityPrior').value=e.prior;for(const year of DISABILITY_YEARS){const row=e.rows.find(x=>x.year===year);$('disabilityYear'+year).checked=!!row;if(row){$('disabilityDays'+year).value=row.days;$('disabilityIncome'+year).value=row.income;}}$('disabilityScope').checked=false;$('disabilityPriorVerified').checked=false;clear();sync();$('disabilityStatus').textContent='Constructed example loaded. Its illustrative earlier-year use is not your approved claim. Verify the period, categories and records first.';}
function bindMonthlyBenefitCeiling(){
 const panel=document.createElement('details');
 panel.className='finance-box';
 panel.id='disabilityBenefitCeiling';
 panel.innerHTML=`<summary><strong>Compare ceilings when the monthly benefit ends during the year</strong></summary>
 <p>Use this for a qualifying disability that covers the full tax year and an approved monthly benefit under the Disabled Veterans Law or the Victims of Hostile Actions Law. Use the number of months shown in your benefit records. Check a partial disability year with the assessing officer.</p>
 <div class="finance-two">
  <label>Tax year<select id="disabilityBenefitYear">${DISABILITY_YEARS.toReversed().map(year=>`<option>${year}</option>`).join('')}</select></label>
  <label>Months entitled to the specified benefit<select id="disabilityBenefitMonths">${Array.from({length:13},(_,i)=>`<option${i===6?' selected':''}>${i}</option>`).join('')}</select></label>
 </div>
 <div class="finance-result" id="disabilityBenefitResult" aria-live="polite"></div>
 <p class="field-help">This is the income ceiling for the selected months. Your actual exemption also depends on qualifying personal-exertion income and the approved period.</p>
 <p><a href="./legal/evidence/disability-instruction-2022-02-07.pdf#page=2">Tax Authority instructions on weighting by month</a> · <a href="https://www.gov.il/he/pages/guide-to-tax-rights-for-people-with-disabilities?chapterindex=1">Official ceilings by tax year</a></p>
 <p>For older medical applications, the transition can preserve prior medical rules while the updated ceiling applies. <a href="#ordinance/סעיף_9">See the dates and conditions in §9</a>.</p>`;
 $('disabilityForm').closest('.disability-grid').after(panel);
 const sourceNote=document.createElement('details');
 sourceNote.className='disability-source-details';
 sourceNote.id='disability2024Sources';
 sourceNote.innerHTML=`<summary>Why do some 2024 documents show ₪79,320?</summary>
 <p>The Tax Authority’s 2024 return-processing instruction gives ₪81,960 for a single-year approved period of 185–364 days and for the ordinary combined-income ceiling. The 2024 payroll table confirms the combined-income amount.</p>
 <p>The printed Form 135 and one table in the 2024 annual guide give ₪79,320 for ordinary non-earned income. That was the published 2023 amount. Another passage in the 2024 guide gives ₪79,320 for a short period spanning two years. Confirm the shared ceiling with the assessing officer when the published ceilings for the two years differ.</p>
 <p><a href="./legal/evidence/followup-historical-family-company-guidance.pdf#page=47">2024 return-processing instruction</a> ·
 <a href="./legal/evidence/followup-procedure-report-payroll2024.pdf#page=13">2024 payroll table</a> ·
 <a href="./legal/evidence/followup-costs-registryguide2024.pdf#page=50">2024 annual guide</a> ·
 <a href="./legal/evidence/followup-historical-disability-form135-2024.pdf#page=4">Printed 2024 Form 135</a></p>`;
 panel.after(sourceNote);
 document.querySelector('[data-disability-benefit-link]').addEventListener('click',event=>{
  event.preventDefault();
  panel.open=true;
  panel.querySelector('summary').focus({preventScroll:true});
  panel.scrollIntoView({block:'start'});
 });
 const year=$('disabilityBenefitYear'),months=$('disabilityBenefitMonths'),result=$('disabilityBenefitResult');
 function update(){
  const r=disabilityMonthlyBenefitCeiling(Number(year.value),Number(months.value));
  result.innerHTML=`<h4>${money(r.ceiling)} income ceiling</h4>
   <div class="disability-days" role="img" aria-label="${r.benefitMonths} of 12 months at the specified-benefit ceiling"><i style="width:${r.benefitMonths/12*100}%"></i></div>
   <dl class="invest-breakdown">
    <div><dt>${r.ordinaryMonths}/12 × ${money(r.ordinary)} ordinary ceiling</dt><dd>${money(r.ordinaryShare)}</dd></div>
    <div><dt>${r.benefitMonths}/12 × ${money(r.benefit)} specified-benefit ceiling</dt><dd>${money(r.benefitShare)}</dd></div>
   </dl>`;
 }
 panel.addEventListener('change',update);
 update();
}
function bindCombinedIncome(){
 const sources={earned:'Personal-exertion income',other:'Ordinary other income',injuryInterest:'Interest on qualifying injury proceeds'};
 const allocationField={earned:'confirmedEarned',other:'confirmedOther',injuryInterest:'confirmedInterest'};
 const panel=document.createElement('details');
 panel.id='disabilityCombinedIncome';
 panel.className='finance-box';
 panel.innerHTML=`<summary><strong>Check the exemption for income outside work</strong></summary>
 <p>For a full tax year covered by an approved determination, the ordinary rule applies one ceiling to qualifying income from work and other sources together. Interest on qualifying injury proceeds has a higher combined ceiling.</p>
 <form id="disabilityCombinedForm">
  <div class="finance-two">
   <label>Tax year<select name="year">${DISABILITY_YEARS.toReversed().map(year=>`<option>${year}</option>`).join('')}</select></label>
   <label>Verified personal-exertion category<select name="category"><option value="ordinary">Ordinary</option><option value="benefit">Specified monthly benefit for the full year</option></select></label>
   <label>Qualifying personal-exertion income (₪)<input type="number" name="earned" min="0" max="1000000000" step="0.01" value="0" required></label>
   <label>Other qualifying income (₪)<input type="number" name="other" min="0" max="1000000000" step="0.01" value="0" required></label>
   <label>Interest on qualifying injury proceeds (₪)<input type="number" name="injuryInterest" min="0" max="1000000000" step="0.01" value="0" required></label>
  </div>
  <p class="field-help">Personal exertion can include qualifying pensions as well as work income. For the higher ceiling, trace the interest to compensation or insurance proceeds received for a bodily injury and held in a deposit, savings plan or provident fund. Enter the interest itself.</p>
  <label class="check"><input type="checkbox" name="scope" required><span>I verified coverage for the entire tax year, the applicable category throughout that year, and the source of each amount. Each amount is entered once, before applying this exemption.</span></label>
  <details id="disabilityMixedAllocation" hidden>
   <summary>Use a confirmed exemption allocation for mixed income</summary>
   <p>Use the amounts allowed for each source in an assessment or written allocation for this tax year. Enter zero if the record allows nothing for a source.</p>
   <div class="finance-two">
    ${Object.entries(allocationField).map(([source,name])=>`<label>${sources[source]} exempt (₪)<input type="number" name="${name}" min="0" max="1000000000" step="0.01" disabled></label>`).join('')}
   </div>
   <label class="check"><input type="checkbox" name="allocationVerified" disabled><span>I checked all three amounts against the written allocation or assessment.</span></label>
  </details>
  <div class="inline-actions"><button type="submit" class="button secondary">Calculate the combined exemption</button><button type="reset" class="subtle">Clear amounts</button></div>
  <p role="status" data-combined-status></p>
 </form>
 <section class="finance-result" data-combined-result aria-live="polite" hidden></section>
 <p class="field-help">Use the allocation option for full-year cases with both ordinary other income and qualifying injury-funded interest. Partial-year and short-period cases need their own review.</p>
 <p><a href="./legal/income-tax-ordinance-btl.pdf#page=18">Read §9(5)(b)</a> · <a href="./legal/evidence/deposit-annual2025.pdf#page=43">Tax Authority guide on injury-funded interest</a> · <a href="https://www.gov.il/he/pages/guide-to-tax-rights-for-people-with-disabilities?chapterindex=1">Published ceilings by year</a></p>`;
 $('disabilityBenefitCeiling').after(panel);
 const form=$('disabilityCombinedForm'),fields=form.elements;
 const result=panel.querySelector('[data-combined-result]'),status=panel.querySelector('[data-combined-status]');
 const allocation=$('disabilityMixedAllocation');
 const entryFields=Object.values(allocationField).map(name=>fields[name]);
 function syncAllocation(){
  const mixed=fields.other.valueAsNumber>0&&fields.injuryInterest.valueAsNumber>0;
  allocation.hidden=!mixed;
  for(const input of [...entryFields,fields.allocationVerified])input.disabled=!mixed;
  if(!mixed)allocation.open=false;
 }
 function clearResult(){
  result.hidden=true;
  status.textContent='';
 }
 form.addEventListener('input',event=>{
  clearResult();
  if(!allocation.contains(event.target)&&event.target!==fields.scope)fields.scope.checked=false;
  if(event.target!==fields.allocationVerified)fields.allocationVerified.checked=false;
  if(!allocation.contains(event.target)&&event.target!==fields.scope)for(const input of entryFields)input.value='';
  syncAllocation();
 });
 form.addEventListener('reset',()=>{clearResult();setTimeout(syncAllocation,0);});
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clearResult();
  try{
   const input={
    year:Number(fields.year.value),category:fields.category.value,
    earned:fields.earned.valueAsNumber,other:fields.other.valueAsNumber,
    injuryInterest:fields.injuryInterest.valueAsNumber,scopeVerified:fields.scope.checked,
   };
   const r=disabilityCombinedIncome(input);
   if(r.status==='mixed'){
    if(!fields.allocationVerified.checked){
     allocation.open=true;
     status.textContent=`Ask the assessing office how the two other sources share the ceiling. The personal-exertion component by itself is ${money(r.earnedExempt)}. Enter a confirmed allocation when you have it.`;
     return;
    }
    const amounts=Object.fromEntries(Object.entries(allocationField).map(([source,name])=>[source,fields[name].valueAsNumber]));
    const record=disabilityMixedIncomeRecord(input,{...amounts,verified:true});
    result.innerHTML=`<h4>${money(record.totalExempt)} exempt in the confirmed allocation</h4>
     <dl class="invest-breakdown">${record.rows.map(row=>`<div><dt>${sources[row.source]} remaining</dt><dd>${money(row.remaining)}</dd></div>`).join('')}<div><dt>Total income remaining</dt><dd>${money(record.totalRemaining)}</dd></div></dl>
     ${input.year===2025?'<p>For the 2025 return, the Tax Authority guide directs you to report only the taxable interest under items 21–23. Use the matching fields for provident-fund interest. <a href="./legal/evidence/deposit-annual2025.pdf#page=43">Read the 2025 instructions</a></p>':''}`;
    result.hidden=false;
    return;
   }
   const label=r.status==='injury'?'Interest on qualifying injury proceeds':'Other qualifying income';
   const used=Math.min(r.totalExempt,r.combinedCeiling);
   result.innerHTML=`<h4>${money(r.totalExempt)} of entered income exempt</h4>
    <div class="disability-days" role="img" aria-label="${money(used)} of the ${money(r.combinedCeiling)} combined ceiling used"><i style="width:${used/r.combinedCeiling*100}%"></i></div>
    <dl class="invest-breakdown">
     <div><dt>Personal-exertion income exempt</dt><dd>${money(r.earnedExempt)}</dd></div>
     <div><dt>Combined ceiling for this route</dt><dd>${money(r.combinedCeiling)}</dd></div>
     <div><dt>Space under the combined ceiling after personal-exertion income</dt><dd>${money(r.available)}</dd></div>
     <div><dt>${label} exempt</dt><dd>${money(r.otherExempt)}</dd></div>
     <div><dt>${label} remaining</dt><dd>${money(r.otherRemaining)}</dd></div>
     <div><dt>Personal-exertion income remaining</dt><dd>${money(r.earnedRemaining)}</dd></div>
    </dl>`;
   result.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
}
export function bindDisabilityWorkspace(){
 $('disabilityWorkspace').innerHTML=`<summary><div><span class="eyebrow">9(5) / APPROVED PERIODS & PERSONAL INCOME</span><strong>The approval. The period. The income fraction.</strong></div><span>＋</span></summary><div class="finance-body disability-body"><div class="finance-hero"><div><span class="eyebrow">פטור לפי9(5) · תקופה מאושרת · הכנסה מיגיעה אישית</span><h3 id="disabilityTitle" tabindex="-1">A ceiling needs<br>the right period.</h3><p>Start with the actual income-tax determination. This ledger explains the selected personal-exertion exemption using the approved period, each year’s covered days and annual qualifying income.</p><a href="#year-end/procedure/refund">Refund timing after a disability determination →</a></div><div class="finance-equation"><span><b>01 / Verify the determination</b><small>A diagnosis or inability-to-work rating is not the tax approval</small></span><span><b>02 / Identify the complete period</b><small>Total approved duration differs from days in one year</small></span><span><b>03 / Apply the annual fraction</b><small>Exempt income is different from tax saved or refunded</small></span></div></div><section class="finance-box"><h4>Explore a constructed period.</h4><div class="inline-actions"><button class="button secondary" type="button" data-disability-example="full">Full-year ordinary ceiling</button><button class="text-button" type="button" data-disability-example="long">365-day approval across two years</button><button class="text-button" type="button" data-disability-example="short">212-day period and earlier use</button><button class="text-button" type="button" data-disability-example="small">A total below 185 days</button></div><p class="field-help">These are independently calculated illustrations of the published formulas. No official Tax Authority monetary worked assessment was found in the selected current sources.</p></section><div class="disability-grid"><form id="disabilityForm" class="finance-box"><label>Actual approved total-period category<select id="disabilityPeriod"><option value="long">At least 365 days · including permanent entitlement</option><option value="exact">Exact shorter period ·1–364days</option></select></label><label id="disabilityDurationRow" hidden>Complete certified shorter-period days<input id="disabilityDuration" type="number" min="1" max="364" step="1" value="212" required disabled></label><p class="field-help">A 365-day approval split 184/181 across two years still belongs to the long branch. Enter the verified counts from the actual period; MAS asks for no medical documents or dates. Separate/overlapping approvals, gaps or other years are not reconciled here.</p><label>Long-period category across the selected years<select id="disabilityCategory"><option value="ordinary">Ordinary category</option><option value="benefit">Specified monthly-benefit category</option></select></label><p class="field-help">Use the actual established category. The Authority’s 7 February 2022 instruction distinguishes blindness/disability with and without the specified monthly benefit. Blindness alone does not make this worksheet choose the higher category. For a temporary benefit ending during a fully covered tax year, use the <a href="#disabilityBenefitCeiling" data-disability-benefit-link>monthly-benefit comparison</a>.</p><section class="disability-input-years">${DISABILITY_YEARS.map(year=>`<article><label class="check"><input id="disabilityYear${year}" type="checkbox" ${year===2026?'checked':''}><span>Include ${year}${year===2026?' · planning':' · completed year'}</span></label><div id="disabilityFields${year}" ${year!==2026?'hidden':''}><label>Covered days in ${year}<input id="disabilityDays${year}" type="number" min="1" max="${disabilityYearDays(year)}" step="1" value="${disabilityYearDays(year)}" required ${year!==2026?'disabled':''}></label><label>Annual qualifying personal-exertion income before 9(5) · ₪<input id="disabilityIncome${year}" type="number" min="0" max="1000000000" step="any" value="500000" required ${year!==2026?'disabled':''}></label></div></article>`).join('')}</section><p class="field-help">Use the complete year’s independently reconciled qualifying taxable income before this exemption, not only receipts during the covered dates. Do not reuse income already exempt under another rule. The personal-exertion definition includes particular receipts beyond ordinary wages; classification and adjustment ordering remain external.</p><div id="disabilityPriorFields" hidden><label>Actual earlier-year exemption already used · ₪<input id="disabilityPrior" type="number" min="0" max="81960" step="any" value="0" required disabled></label><label class="check"><input id="disabilityPriorVerified" type="checkbox" disabled><span>I verified the actual earlier-year exemption used for this same short period, including a verified zero. This is not an allocation I am asking MAS to choose or amend.</span></label><p class="field-help">The later year uses the shared ceiling left by the earlier exemption. If the published ceilings differ between the two years, verify the applicable shared limit with the assessing officer.</p></div><label class="check disability-confirm"><input id="disabilityScope" type="checkbox" required><span>I verified the income-tax determination, complete approved period, each annual day count and qualifying annual income before 9(5). The selected annual category is constant throughout each modeled tax year; no monthly benefit-category change or duplicate exemption applies. No other-income or injury-interest exemption uses this period’s shared ceiling. This ledger covers only the personal-exertion component and establishes no medical status, other-income exemption, final tax or refund.</span></label><div class="inline-actions"><button class="button primary" type="submit">Calculate the period component →</button><button class="text-button" type="reset">Reset</button></div><p class="field-help" role="status" id="disabilityStatus">Check the actual determination, annual inputs and period before calculating.</p></form><section class="finance-box disability-output"><div id="disabilityPlaceholder"><span class="eyebrow">ANNUAL INCOME · COVERED DAYS · CEILING</span><h4>Two branches.<br>Different arithmetic.</h4><div class="disability-rule"><b>365 days or more</b><span>Income × days/365<br>Ceiling × days/365</span></div><div class="disability-rule"><b>185–364 total days</b><span>Income × days/365<br>One short-period ceiling</span></div><p>Below185 total days, this rule supplies no exemption. A part-year day count alone cannot determine which branch applies.</p><p>A full tax year uses the full annual income and ceiling, including all 366 days in 2024. A partial year uses the statutory denominator of 365.</p></div><div id="disabilityResult" hidden></div></section></div><details class="disability-source-details"><summary>Source publications and exact scope</summary><p>Selected law PDF18–19, Tax Authority annual 2025guide PDF51,2026 payroll figures and actual 2022 implementation instructions were researched. Form 1516 is printed 6.2022; its abbreviated conditions are not a complete qualification test. Medical weighting, relevant impairment, specified-law and transition conditions remain for the official determination.</p><div class="inline-actions"><a href="legal/income-tax-ordinance-btl.pdf#page=18" target="_blank" rel="noopener">Read the retained law ↗</a><a href="legal/evidence/deposit-annual2025.pdf#page=51" target="_blank" rel="noopener">Inspect the annual guide ↗</a><a href="legal/evidence/disability-instruction-2022-02-07.pdf" target="_blank" rel="noopener">2022 category and benefit-change instructions ↗</a><a href="legal/evidence/disability-form1516.pdf" target="_blank" rel="noopener">Inspect retained 1516 ↗</a><a href="legal/disability-sources.json" download>Download source URLs, scopes and fingerprints ↓</a></div><p>These retained sources have separate roles. Current indexed-page excerpts and any failed full-body captures are identified in the research record. Comprehensive legal, effective-date and regulations review remains pending.</p></details><div class="disability-next finance-box"><h4>Use the right official route.</h4><p>With a qualifying determination, 1516 separates current-year employee coordination, an actual self-employed advance-change request and prior-year refund/return correction. Without the relevant determination, the medical-committee route may require 169. A medical committee, a payer implementation and an annual assessment are separate steps.</p><div class="inline-actions"><a href="#forms/disability">Find disability determination and implementation guidance →</a><a href="#year-end/reconcile">Review the separate annual-income ledger →</a></div><p class="field-help">The annual ledger does not automatically import this exemption. Do not reduce a payer’s 106 evidence to make it match this component; preserve original records and use the actual approved annual treatment. Inputs stay in this browser session, and downloads are local.</p></div></div>`;
 bindMonthlyBenefitCeiling();
 bindCombinedIncome();
 $('disabilityForm').addEventListener('input',event=>{if(event.target.id!=='disabilityScope')$('disabilityScope').checked=false;if(!['disabilityScope','disabilityPriorVerified'].includes(event.target.id))$('disabilityPriorVerified').checked=false;clear();sync();});$('disabilityForm').addEventListener('reset',()=>queueMicrotask(()=>{clear();sync();}));$('disabilityForm').addEventListener('submit',event=>{event.preventDefault();try{if($('disabilityForm').reportValidity())render();}catch(error){clear();$('disabilityStatus').textContent=error.message;}});$('disabilityWorkspace').addEventListener('click',event=>{const b=event.target.closest('[data-disability-example]');if(b)example(b.dataset.disabilityExample);if(event.target.closest('#disabilityDownload')&&current){const u=URL.createObjectURL(downloadBlob([csv(disabilityRows(current))],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='MAS-disability-period-ledger.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});sync();
}
