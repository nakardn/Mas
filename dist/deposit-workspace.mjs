import {downloadBlob} from './localized-download.mjs';
import {bindDepositIndexation} from './deposit-indexation-workspace.mjs';
import {bindDepositResidency} from './deposit-residency-workspace.mjs';
import {depositRelief,depositRateComponent,depositRetirementAgeCheck,depositReturn2025,depositHouseholdInputs} from './deposit-interest.mjs';
import {bindDepositHistory} from './deposit-history-workspace.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),num=id=>Number($(id).value),money=v=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(v);
const onlineDepositGuide='https://www.gov.il/he/pages/guide-to-taxes-on-income-from-deposits-and-savings-and-tax-relief-programs?chapterIndex=3';
const listedGainGazette='legal/evidence/followup-deposit-history-amendment147.pdf#page=38';
function bindDepositReturn2025(root){
 const panel=document.createElement('details');
 panel.className='deposit-source-details';
 panel.id='depositReturn2025';
 const formSource='legal/evidence/followup-donations-form1301-2025-print.pdf';
 panel.innerHTML=`<summary>Prepare bank interest for the 2025 annual return</summary>
  <p>Use Form 867 from each bank. Enter the taxable deposit or savings-plan interest before the deductions and exemptions under §§125ד–125ה. Use the rate group already shown in the records and confirm the return column for each entry.</p>
  <form class="finance-box">
   <div data-certificates></div>
   <button type="button" class="text-button" data-add-certificate>Add a certificate entry ＋</button>
   <label>Previously refunded principal for these certificates · ₪ <small>Optional</small><input name="refund" type="number" min="0" max="1000000000" step="0.01"></label>
   <p class="field-help">Enter 0 if you confirmed that there was no refund. Use only principal for the same 2025 deposit withholding. The return still uses the full certified withholding.</p>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified the amounts and reporting columns for 2025. Each amount appears once, and the withholding covers only the deposit interest reported here.</span></label>
   <button type="submit" class="button secondary">Show the Form 1301 fields</button>
   <p role="status" class="field-help"></p>
  </form>
  <div class="finance-box" data-filing-output hidden></div>
  <p><a href="${formSource}#page=2" target="_blank" rel="noopener">Form 1301 interest fields ↗</a> · <a href="${formSource}#page=4" target="_blank" rel="noopener">Form 1301 withholding field ↗</a> · <a href="legal/evidence/deposit-annual2025.pdf#page=43" target="_blank" rel="noopener">Tax Authority reporting guidance ↗</a></p>`;
 root.querySelector('.deposit-grid').after(panel);
 const form=panel.querySelector('form'), certificates=panel.querySelector('[data-certificates]');
 const status=form.querySelector('[role="status"]'), output=panel.querySelector('[data-filing-output]');
 const amountField=(label,name,required=false)=>`<label>${label}<input name="${name}" type="number" min="0" max="1000000000" step="0.01"${required?' required':''}></label>`;
 let result=null;
 const clear=()=>{
  result=null;output.hidden=true;status.textContent='';form.elements.confirmed.checked=false;
 };
 const add=()=>{
  const entry=document.createElement('fieldset');
  entry.className='deposit-group';
  entry.innerHTML=`<legend>Form 867 entry</legend>
   <label>Confirmed return column<select name="column" required>
    <option value="">Choose a column</option><option value="shared">Single filer or shared column</option>
    <option value="registered">Registered spouse · separate column</option><option value="other">Other spouse · separate column</option>
   </select></label>
   <div class="deposit-fields">
    ${amountField('15% group · ₪','rate15')}${amountField('20% group · ₪','rate20')}${amountField('25% group · ₪','rate25')}
    ${amountField('Certified withholding · ₪','withheld',true)}
   </div>
   <p class="field-help">Leave unused rate groups blank. Enter withholding once, including a confirmed zero if applicable. Use separate spouse columns only when confirmed for the interest, such as the form’s pre-marriage or inheritance cases.</p>
   <button type="button" class="text-button" data-remove-certificate>Remove entry</button>`;
  certificates.append(entry);
  clear();
  return entry;
 };
 add();
 form.addEventListener('input',event=>{
  if(event.target!==form.elements.confirmed)clear();
 });
 form.addEventListener('click',event=>{
  if(event.target.closest('[data-add-certificate]'))add().querySelector('select').focus();
  if(event.target.closest('[data-remove-certificate]')){
   event.target.closest('fieldset').remove();
   clear();
   form.querySelector('[data-add-certificate]').focus();
  }
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const rows=[...certificates.querySelectorAll('fieldset')].map(entry=>{
    const read=name=>entry.querySelector(`[name="${name}"]`);
    return {column:read('column').value,rate15:Number(read('rate15').value),rate20:Number(read('rate20').value),
     rate25:Number(read('rate25').value),withheld:read('withheld').valueAsNumber};
   });
   const refund=form.elements.refund;
   result=depositReturn2025({rows,refundPrincipal:refund.value===''?null:refund.valueAsNumber,verified:form.elements.confirmed.checked});
   const entries=[...result.income,result.withholding];
   const net=result.netWithholding===null?'Enter the verified refund principal to compare with the withholding still held.'
    : `Refund principal already returned ${money(result.refundPrincipal)}. Net withholding after that refund ${money(result.netWithholding)}.`;
   output.innerHTML=`<h4 tabindex="-1">2025 Form 1301 figures</h4>
    <dl class="invest-breakdown">${entries.map(({item,field,amount})=>`<div><dt>Item ${item} · field ${field}</dt><dd>${money(amount)}</dd></div>`).join('')}</dl>
    <h5>Check the cash separately</h5><p>${net} The Tax Authority takes recorded refunds into account in the assessment. <a href="#year-end/reconcile">Open annual reconciliation →</a></p>
    <button type="button" class="button secondary" data-download-filing>Download these figures</button>`;
   status.textContent='';output.hidden=false;output.querySelector('h4').focus({preventScroll:true});
  }catch(error){output.hidden=true;result=null;status.textContent=error.message;}
 });
 output.addEventListener('click',event=>{
  if(!event.target.closest('[data-download-filing]')||!result)return;
  const entries=[...result.income,result.withholding];
  const rows=[['MAS · 2025 Form 1301 bank interest'],['Item','Field','Amount in shekels'],...entries.map(entry=>[entry.item,entry.field,entry.amount]),
   ['Prior refund principal, cash only','',result.refundPrincipal??'Unconfirmed'],['Net withholding, cash only','',result.netWithholding??'Unconfirmed'],
   ['Official Form 1301','https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals']];
  const url=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='MAS-2025-deposit-interest-1301.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
}
function bindDepositRetirementAge(){
 const older=$('depositOlder');
 const details=document.createElement('details');
 details.className='deposit-source-details';
 details.innerHTML=`<summary>Check the §125ד(c) age requirements</summary>
  <p>For the selected tax year, check who has reached age 67 and who was already 55 on 1 January 2003. That second test means a birth date on or before 1 January 1948.</p>
  <label>Whose dates apply?<select data-household><option value="single">Taxpayer only</option><option value="couple">Taxpayer and spouse</option></select></label>
  <label>Taxpayer’s birth date<input type="date" data-birth></label>
  <label data-spouse-row hidden>Spouse’s birth date<input type="date" data-spouse disabled></label>
  <button type="button" class="button secondary" data-check-age>Check the age category</button>
  <p role="status" class="field-help"></p>
  <button type="button" class="text-button" data-use-age hidden>Use this category in the calculator →</button>
  <p><a href="legal/income-tax-ordinance-btl.pdf#page=121" target="_blank" rel="noopener">Ordinance §125ד(c) ↗</a> · <a href="legal/evidence/followup-deposit-retirement-age-act.pdf#page=1" target="_blank" rel="noopener">Retirement Age Law §4 ↗</a> · <a href="legal/evidence/deposit-annual2025.pdf#page=43" target="_blank" rel="noopener">Tax Authority age deduction guidance ↗</a></p>`;
 older.closest('label').after(details);
 const household=details.querySelector('[data-household]');
 const birth=details.querySelector('[data-birth]'), spouse=details.querySelector('[data-spouse]');
 const result=details.querySelector('[role="status"]'), use=details.querySelector('[data-use-age]');
 let category=null;
 const clearCheck=()=>{
  spouse.disabled=details.querySelector('[data-spouse-row]').hidden=household.value==='single';
  category=null;result.textContent='';use.hidden=true;
 };
 details.addEventListener('input',clearCheck);
 $('depositYear').addEventListener('input',clearCheck);
 $('depositForm').addEventListener('reset',()=>queueMicrotask(clearCheck));
 $('depositWorkspace').addEventListener('click',event=>{
  if(event.target.closest('[data-deposit-example]'))clearCheck();
 });
 details.querySelector('[data-check-age]').addEventListener('click',()=>{
  clearCheck();
  try{
   const checked=depositRetirementAgeCheck({year:num('depositYear'),birthDate:birth.value,spouseBirthDate:spouse.disabled?null:spouse.value});
   const summarise=person=>`age 67 by year-end ${person.mandatoryAge?'yes':'no'}, age 55 on 1 January 2003 ${person.age55In2003?'yes':'no'}`;
   result.textContent=`${checked.year} age check. Taxpayer: ${summarise(checked.claimant)}. ${checked.spouse?`Spouse: ${summarise(checked.spouse)}. `:''}Age-based deduction ceiling ${money(checked.ceiling)}, limited to eligible interest.`;
   category=checked.category;use.hidden=false;
  }catch(error){result.textContent=error.message;}
 });
 use.addEventListener('click',()=>{
  if(category===null)return;
  older.value=category;
  older.dispatchEvent(new Event('input',{bubbles:true}));
  older.focus({preventScroll:true});
 });
}
let current=null;
const inputs=()=>{
 const compare=$('depositE').checked&&($('depositListedA').value!==''||$('depositListedB').value!=='');
 const year=num('depositYear'),interest=num('depositInterest'),lowIncome=$('depositLow').checked;
 const household=lowIncome&&$('depositIncomeMode').value==='breakdown'?{
  otherTaxable:num('depositOtherTaxable'),broadOnly:num('depositBroadOnly'),
  childAllowances:year===2026?num('depositChildAllowances'):0,
  oldAgeBenefits:year===2026?num('depositOldAgeBenefits'):0,
 }:null;
 const bases=household?depositHouseholdInputs({year,interest,...household}):{
  broadIncome:num('depositBroad'),taxableIncome:num('depositTaxable'),
  disputedBenefits:$('depositDisputedBenefits').disabled?0:num('depositDisputedBenefits'),
 };
 return {year,interest,lowIncome,...bases,older:$('depositOlder').value,qualifyingExemption:$('depositE').checked,incomeA:num('depositIncomeA'),incomeB:num('depositIncomeB'),
  ...(household&&{household}),...(compare&&{listedGains:{claimant:num('depositListedA'),spouse:num('depositListedB')}}),scopeVerified:$('depositScope').checked};
};
function sync(){
 const low=$('depositLow').checked, breakdown=$('depositIncomeMode').value==='breakdown';
 const showBenefits=num('depositYear')===2026;
 for(const [group,on,ids] of [
  ['depositLowFields',low,['depositIncomeMode']],
  ['depositDirectIncome',low&&!breakdown,['depositBroad','depositTaxable']],
  ['depositBenefitComparison',low&&!breakdown&&showBenefits,['depositDisputedBenefits']],
  ['depositIncomeBreakdown',low&&breakdown,['depositOtherTaxable','depositBroadOnly']],
  ['depositBenefitBreakdown',low&&breakdown&&showBenefits,['depositChildAllowances','depositOldAgeBenefits']],
  ['depositEFields',$('depositE').checked,['depositIncomeA','depositIncomeB','depositListedA','depositListedB']],
 ]){
  $(group).hidden=!on;
  for(const id of ids)$(id).disabled=!on;
 }
}
function clear(){current=null;$('depositOutput').hidden=true;$('depositPlaceholder').hidden=false;$('depositStatus').textContent='Confirm the definitions and scope after checking or changing the inputs.';}
function rate(r,base){return depositRateComponent({year:r.year,interest:base,otherEarned:num('depositEarned'),age60:$('depositAge').value==='lower',kind:$('depositKind').value,scopeVerified:true});}
function comparisonCards(r,literal,guide,online) {
 const options=[[r.literal,literal,'Ordinance · taxable-income reduction'],[r.guide,guide,'2025 annual guide · total-income reduction']];
 if(r.onlineGuide)options.push([r.onlineGuide,online,'2026 online guide · benefits included']);
 return `${r.listedGainComparison?'<p>The §125ד comparisons below use the §125ה reading that excludes the entered listed-share gains.</p>':''}<div class="deposit-branches">${options.map(([base,tax,title])=>`<article><small>${title}</small>
  <strong>${money(base.remaining)}</strong><p>Interest left for tax</p>
  <dl class="invest-breakdown"><div><dt>Income used for the test</dt><dd>${money(base.gateIncome)}</dd></div><div><dt>Income used to reduce the deduction</dt><dd>${money(base.phaseIncome)}</dd></div>
  <div><dt>Income-tested deduction available</dt><dd>${money(base.lowPotential)}</dd></div><div><dt>Total interest relief applied</dt><dd>${money(base.relief)}</dd></div></dl>
  <p>Tax component before credits and additional tax · ${tax.rateReview?'requires rate review':money(tax.taxBeforeCredits)}.</p></article>`).join('')}</div>`;
}
function householdBreakdown(p){
 if(!p.household)return '';
 const rows=[
  ['Entered bank interest',p.interest],
  ['Other taxable income',p.household.otherTaxable],
  ['Taxable income used for the deduction reduction',p.taxableIncome],
  ['Other income included only in the broad test',p.household.broadOnly],
  ['Income used for the broad test',p.broadIncome],
 ];
 if(p.year===2026)rows.push(['Child allowances in the online-guide comparison',p.household.childAllowances],
  ['Old-age benefits in the online-guide comparison',p.household.oldAgeBenefits]);
 return `<details class="deposit-source-details" open><summary>How the household totals were built</summary><dl class="invest-breakdown">
  ${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${money(value)}</dd></div>`).join('')}</dl></details>`;
}
const comparisonPaths=[
 ['Income-tax ordinance reduction', 'literal'],
 ['2025 annual-guide reduction','guide'],
 ['2026 online-guide reduction including benefits','onlineGuide'],
];
function listedGainTable(r){
 const included=r.listedGainComparison;
 if(!included)return '';
 const options=r.baseConflict||r.onlineGuide?comparisonPaths:comparisonPaths.slice(0,1);
 const endingRows=options.filter(([,key])=>r[key]).map(([label,key],index)=>[
  options.length===1?'Interest left after the selected reliefs':`Interest left · ${label}`,r[key].remaining,included.included[index].remaining,
 ]);
 const rows=[
  ['Higher of the two spouse incomes',r.higherIncome,included.higherIncome],
  ['Interest eligible for the 35% exemption',r.qualifyingBase,included.qualifyingBase],
  ['Potential exemption',r.exemptionPotential,included.exemptionPotential],
  ...endingRows,
 ];
 return `<section class="deposit-rate"><h4>How listed-share gains affect the 35% exemption</h4>
  <p>${included.changesRemaining?'The readings leave different amounts of taxable interest. Confirm the treatment before using a tax figure.':'The readings leave the same amount of taxable interest for these inputs.'}</p>
  <table><thead><tr><th scope="col">Amount</th><th scope="col">Ordinance reading</th><th scope="col">Tax Authority guide reading</th></tr></thead>
  <tbody>${rows.map(([label,withoutGains,withGains])=>`<tr><th scope="row">${label}</th><td>${money(withoutGains)}</td><td>${money(withGains)}</td></tr>`).join('')}</tbody></table>
  <p>The Ordinance reading excludes the entered gains as capital gains. The guide reading adds them to the income of the spouse who received them. The §125ד inputs stay the same in each pair.</p></section>`;
}
function render(){
 const p=inputs(),r=depositRelief(p),literal=rate(r,r.literal.remaining),guide=rate(r,r.guide.remaining);
 const online=r.onlineGuide?rate(r,r.onlineGuide.remaining):null;
 current={inputs:p,relief:r,literal,guide,online};
 const b=r.literal;
 const layers=[['Income-tested deduction',b.lowUsed,'low'],['Older-saver deduction',b.olderUsed,'older'],['35% exemption actually used',b.exemptionUsed,'exemption'],['Interest left for tax',b.remaining,'taxable']];
 $('depositOutput').innerHTML=`<span class="eyebrow">${r.year} · DEFINED BANK INTEREST · ONE SHARED RELIEF</span><h4>${r.requiresReview?'The income definitions<br>change the result.':'From interest received<br>to taxable interest.'}</h4>${householdBreakdown(p)}${r.baseConflict||r.onlineGuide?`${r.baseConflict?'<p class="deposit-alert">The source readings give different deduction amounts. Check the applicable income definition before using a result.</p>':'<p>The three comparisons give the same amount for this scenario.</p>'}${comparisonCards(r,literal,guide,online)}`:r.listedGainComparison?.changesRemaining?'':`<div class="deposit-stack" role="img" aria-label="${layers.map(([n,v])=>n+': '+money(v)).join('; ')}">${layers.map(([n,v,k])=>`<i class="${k}" style="width:${r.interest?v/r.interest*100:0}%" title="${n}: ${money(v)}"></i>`).join('')}</div><div class="deposit-legend">${layers.map(([n,v,k])=>`<div><span><i class="${k}"></i>${n}</span><strong>${money(v)}</strong></div>`).join('')}</div><div class="deposit-total"><small>Interest left for tax</small><strong>${money(b.remaining)}</strong><p>Income remaining after these components; this amount is not the tax bill.</p></div>`}${listedGainTable(r)}<dl class="invest-breakdown"><div><dt>125D low-income potential · literal phase</dt><dd>${money(b.lowPotential)}</dd></div><div><dt>125D age-based potential</dt><dd>${money(b.olderPotential)}</dd></div><div><dt>125E qualifying-interest base${r.listedGainComparison?' · Ordinance reading':''}</dt><dd>${money(r.qualifyingBase)}</dd></div><div><dt>×35% · exemption potential${r.listedGainComparison?' · Ordinance reading':''}</dt><dd>${money(r.exemptionPotential)}</dd></div></dl><p class="field-help">The qualifying-interest base uses the gross defined interest and the gap below ${money(r.limits.pensionAnnual)}, using the higher separately defined spouse income. Deductions and exemption are capped to the available interest; this single-rate worksheet shows deductions first and then the usable exemption. It is a constructed coordination, not an official combined assessment or a mixed-rate allocation rule.</p>${r.requiresReview?'':`<section class="deposit-rate"><span class="eyebrow">125ג · ONE VERIFIED RATE BUCKET</span><h4>${literal.rateReview?'The lower-rate interaction needs review.':money(literal.taxBeforeCredits)}</h4><p>${literal.rateReview?`The statutory 15% reference gives ${money(literal.ceilingTax)}. A lower-band illustration gives ${money(literal.lowerBandIllustration)}, but the modern primary-source reconciliation of 125C(c)’s fixed15% wording with those lower bands remains unresolved. No single rate conclusion is supplied.`:'Rate component before personal credits and section 121B additional tax. It is not a withholding instruction, complete tax liability or refund.'}</p><details class="deposit-source-details"><summary>See the rates behind the component</summary><p>Reference ${Math.round(literal.ceilingRate*100)}% amount: ${money(literal.ceilingTax)}. Ordinary earned income occupying the lower bands: ${money(literal.otherEarned)}. The 25% case is an explicit ceiling; lower 121 bands require independently established entitlement.</p><table><thead><tr><th>Interest slice</th><th>Compared rate</th><th>Component</th></tr></thead><tbody>${literal.bands.filter(x=>x.base>0).map(x=>`<tr><td>${money(x.base)}</td><td>${Math.round(x.appliedRate*100)}%</td><td>${money(x.tax)}</td></tr>`).join('')}</tbody></table><p>The table is an illustration when the 15% lower-band interaction is unresolved. Other interest buckets, special rates, business/relationship cases, funding-expense claims and previously accrued historical interest require separate treatment.</p></details></section>`}<p class="field-help">Unused relief potential is not a cash payment. Bank withholding and an automatic bank refund must be reconciled separately to the full annual return. Section125F permits the specified D/E relief to one spouse; multiple accounts do not multiply it.</p><button type="button" id="depositDownload" class="button secondary">↓ Download the complete worksheet</button>`;
 $('depositPlaceholder').hidden=true;$('depositOutput').hidden=false;$('depositOutput').scrollIntoView({behavior:'instant',block:'start'});$('depositStatus').textContent=r.requiresReview?'The source readings differ. Review the income definitions before using a result.':literal.rateReview?'Relief base calculated; the 15% lower-band interaction still requires review.':'Selected components calculated. Eligibility, attribution, withholding and complete annual tax remain separate.';
}
export function depositRows(v){const r=v.relief,rows=[['MAS deposit-interest components','No assessment, election or refund approval'],...Object.entries(v.inputs).filter(([k])=>!['scopeVerified','listedGains','household'].includes(k)).map(([k,x])=>['Input.'+k,x]),...Object.entries(v.inputs.household??{}).map(([key,value])=>['Household breakdown · '+key,value]),['Income-base source conflict',r.baseConflict],['Qualifying125E base',r.qualifyingBase],['Potential125E exemption',r.exemptionPotential],['Single combined remaining interest',r.remaining===null?'Not established':r.remaining]];for(const [id,b,t]of [['literal',r.literal,v.literal],['guide',r.guide,v.guide],...(r.onlineGuide?[['onlineGuide',r.onlineGuide,v.online]]:[])]){for(const[k,x]of Object.entries(b))rows.push([id+'.'+k,x]);for(const k of ['kind','otherEarned','age60','ceilingRate','ceilingTax','lowerBandIllustration','rateReview','taxBeforeCredits'])rows.push([id+'.rate.'+k,t[k]===null?'Not established':t[k]]);}if(r.listedGainComparison){const g=r.listedGainComparison;rows.push(['Listed gain, taxpayer',v.inputs.listedGains.claimant],['Listed gain, spouse',v.inputs.listedGains.spouse],['Listed gains change taxable interest',g.changesRemaining],['Higher spouse income excluding gains',r.higherIncome],['Higher spouse income including gains',g.higherIncome],['125E exemption potential including gains',g.exemptionPotential],...g.included.map(branch=>[branch.id+'.remainingWithListedGains',branch.remaining]),['Amendment 147, §44','https://fs.knesset.gov.il/16/law/16_lsr_299994.pdf#page=38']);}rows.push(['Scope','Defined resident household bank/savings interest; verifiedsingleclaimant; one 15/25ratebucket only; actual exemptions/indexation, income definitions and eligibility established separately. No mixed-rate allocation, actual legal qualification, full annual tax/credits/additional tax or refund.'],['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=120'],['Annual2025guide','https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=43'],...(r.onlineGuide?[['2026 online guide',onlineDepositGuide]]:[]),['Checked','2026-11-25']);return rows;}
function example(id){$('depositIncomeMode').value='totals';for(const id of ['depositOtherTaxable','depositBroadOnly','depositChildAllowances','depositOldAgeBenefits'])$(id).value='';$('depositListedA').value=$('depositListedB').value='';$('depositYear').value=['low','qualifying'].includes(id)?'2025':'2026';const a={low:{interest:12000,low:true,broad:75000,taxable:75000,older:'none',e:false,a:0,b:0,earned:63000,kind:'unindexed',age:'ordinary'},qualifying:{interest:8000,low:false,broad:0,taxable:0,older:'none',e:true,a:60000,b:80000,earned:80000,kind:'indexed',age:'lower'},combined:{interest:50000,low:false,broad:0,taxable:0,older:'one',e:true,a:60000,b:0,earned:60000,kind:'indexed',age:'lower'},conflict:{interest:12000,low:true,broad:80000,taxable:60000,older:'none',e:false,a:0,b:0,earned:48000,kind:'unindexed',age:'ordinary'}}[id];for(const[k,value]of Object.entries({depositInterest:a.interest,depositDisputedBenefits:0,depositBroad:a.broad,depositTaxable:a.taxable,depositOlder:a.older,depositIncomeA:a.a,depositIncomeB:a.b,depositEarned:a.earned,depositKind:a.kind,depositAge:a.age}))$(k).value=value;$('depositLow').checked=a.low;$('depositE').checked=a.e;$('depositScope').checked=false;clear();sync();$('depositStatus').textContent=['low','qualifying'].includes(id)?'Published 2025 guide component loaded. Rate/combined calculations are separate illustrations; verify scope first.':'Constructed example loaded. Verify definitions and scope first.';}
export function bindDepositWorkspace(){
 $('depositWorkspace').innerHTML=`<div class="finance-body deposit-body"><div class="finance-hero"><div><span class="eyebrow">125ג–125ו · ריבית על פיקדון וחיסכון</span><h3 id="depositTitle" tabindex="-1">A bank deduction<br>isn’t the whole story.</h3><p>Interest income, income deductions, exemptions and tax withheld are different amounts. Work through the selected reliefs once for the household, then inspect a single-rate tax component.</p></div><div class="finance-equation"><span><b>01 / Reconcile the interest</b><small>All relevant accounts and one actual tax year</small></span><span><b>02 / Check each relief’s definition</b><small>The income tests and age conditions differ</small></span><span><b>03 / Compare with the records</b><small>A component is not an approved refund</small></span></div></div><section class="finance-box"><h4>Start with a source example.</h4><div class="inline-actions"><button type="button" class="button secondary" data-deposit-example="low">Guide · income-tested deduction</button><button type="button" class="text-button" data-deposit-example="qualifying">Guide · 35% qualifying interest</button><button type="button" class="text-button" data-deposit-example="combined">Constructed · combined relief</button><button type="button" class="text-button" data-deposit-example="conflict">Constructed · different income bases</button></div><p class="field-help">The first two reproduce relief-component figures in the 2025 Tax Authority guide PDF43. No official combined/current-rate taxpayer assessment is claimed.</p></section><div class="deposit-grid"><form id="depositForm" class="finance-box"><div class="deposit-fields"><label>Tax year<select id="depositYear"><option value="2025">2025 · completed year</option><option value="2026">2026 · planning</option></select></label><label>Defined annual bank interest · ₪<input id="depositInterest" type="number" min="0" max="1000000000" step="any" value="12000" required></label></div><p class="field-help">Use all relevant bank-deposit/savings interest for the household, before 125D/E relief but after separately verified unrelated exemptions/indexation. This component requires the whole entered interest to belong to one verified 15% or 25% rate bucket and the supported single-claimant attribution. No securities-interest, foreign-credit, business, legacy pre2012 accrual or mixed-rate allocation is calculated.</p><section class="deposit-group"><label class="check"><input id="depositLow" type="checkbox" checked><span>Include the 125D(b) income-tested deduction</span></label><div id="depositLowFields"><label>How are you entering the household income?<select id="depositIncomeMode"><option value="totals">I have the reconciled totals</option><option value="breakdown">Build totals from verified amounts</option></select></label><div id="depositDirectIncome"><label>Reconciled total household test income · ₪<input id="depositBroad" type="number" min="0" max="1000000000" step="any" value="75000" required></label><label>Separately defined taxable household phase-down income · ₪<input id="depositTaxable" type="number" min="0" max="1000000000" step="any" value="75000" required></label><p class="field-help">These are distinct legal bases. Do not derive this input by first subtracting the relief being requested here. The total test includes interest and relevant family income. Do not copy one figure into both fields merely to get a result. Include any child interest already attributed to the household once. Check <a href="#year-end/family/child-income">who reports a child’s interest</a> before entering the household totals.</p></div><div id="depositIncomeBreakdown" hidden><p>The bank interest above is added once to both totals. Use this option if all of that interest belongs in both figures before the selected relief. Check adult and child attribution before grouping income.</p><div class="deposit-fields"><label>Taxable income for the household, excluding the bank interest above · ₪<input id="depositOtherTaxable" type="number" min="0" max="1000000000" step="0.01" required disabled></label><label>Other income included only in the broad test · ₪<input id="depositBroadOnly" type="number" min="0" max="1000000000" step="0.01" required disabled></label></div><div id="depositBenefitBreakdown" hidden><p>For the 2026 online-guide comparison, enter these benefits separately and leave them out of the amounts above.</p><div class="deposit-fields"><label>National Insurance child allowances · ₪<input id="depositChildAllowances" type="number" min="0" max="1000000000" step="0.01" disabled></label><label>National Insurance old-age benefits · ₪<input id="depositOldAgeBenefits" type="number" min="0" max="1000000000" step="0.01" disabled></label></div></div></div><details class="deposit-source-details"><summary>Why two income figures?</summary><p>125D(b) uses total income for the entry test and taxable income in its adjusted-deduction definition. The2025 guide’s worked example uses one total-income figure. If that difference changes the calculation, MAS shows both readings and does not choose one. The 2025 annual guide lists child allowances and old-age benefits among its exclusions. The 2026 online chapter describes a gross family total including taxable and exempt National Insurance benefits. Check both sources for an actual claim.</p><p><a href="./legal/evidence/deposit-annual2025.pdf#page=43">2025 annual guide · deduction example</a> · <a href="${onlineDepositGuide}" target="_blank" rel="noopener">2026 Tax Authority online guide</a></p></details><details id="depositBenefitComparison" class="deposit-source-details" hidden><summary>Compare 2026 National Insurance benefit treatment</summary><p>Enter only child allowances or old-age benefits left out of your total household test income above. MAS then illustrates the 2026 online guide’s broader description without changing the taxable-income figure.</p><label>Benefits left out of the household total · ₪<input id="depositDisputedBenefits" type="number" min="0" max="1000000000" step="0.01" value="0" disabled></label></details></div></section><section class="deposit-group"><label>Independently established 125D(c) older-saver category<select id="depositOlder"><option value="none">Not included</option><option value="one">One qualifying spouse · ₪15,000 potential</option><option value="both">Both qualifying spouses · ₪18,360 shared potential</option></select></label><p class="field-help">Verify statutory mandatory-retirement age in the tax year and age 55 on 1 January 2003. The two-spouse amount replaces the one-spouse amount; it is not a second allowance. The 2026 payroll table’s age 65 label is not substituted for the law’s mandatory-retirement-age test.</p></section><section class="deposit-group"><label class="check"><input id="depositE" type="checkbox"><span>Include the 125E 35% qualifying-interest exemption</span></label><div id="depositEFields" hidden><label>Claimant’s separately defined 125E income · ₪<input id="depositIncomeA" type="number" min="0" max="1000000000" step="any" value="60000" required></label><label>Spouse’s separately defined 125E income · ₪<input id="depositIncomeB" type="number" min="0" max="1000000000" step="any" value="80000" required></label><p class="field-help">Use the higher of these independently reconciled incomes. This definition includes exempt 9A/9B pension but excludes the stated interest, exempt residential rent and capital/property gains. Do not automatically exclude every broker gain: capital-market classifications require separate review. Verify retirement age and the55-at1January2003 cohort condition; the detailed2025 paragraph omits the cohort, while the law and its summary retain it. Enter zero for an absent spouse.</p></div></section><section class="deposit-group"><h4>One interest-rate component</h4><label>Verified interest bucket<select id="depositKind"><option value="unindexed">Unindexed / statutory 15% case</option><option value="indexed">Indexed /25% ceiling case</option></select></label><label>Actual tax-year lower-band entitlement<select id="depositAge"><option value="ordinary">Ordinary passive starting bands</option><option value="lower">Verified60+ lower-band entitlement</option></select></label><label>Other ordinary earned taxable income · ₪<input id="depositEarned" type="number" min="0" max="1000000000" step="any" value="63000" required></label><p class="field-help">One taxpayer’s ordinary earned income occupies the lower bands first. The rate component excludes personal credits, additional tax and the complete annual assessment. In the 15% case, a lower age60 result remains a source-review question; the worksheet shows both references and withholds a single conclusion. Verify no 125C(d)/(e) business, expenses, substantial-holding, special-relationship or fund exception. For deposits opened before 2012, check the interest accrual periods before choosing one rate. Form 867 and the deposit agreement help identify those periods. <a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_125%D7%92">Read the deposit transition rules →</a> · <a href="#investments/interest/history">Split an older payment →</a></p></section><label class="check deposit-confirm"><input id="depositScope" type="checkbox" required><span>I verified the actual interest/year, household and single-claimant attribution, separate income definitions, selected age/cohort entitlement and one supported rate bucket. No relief is duplicated across spouses, banks or other claims. Special exceptions and separately exempt components have been reconciled. This calculation makes no tax election or refund request.</span></label><div class="inline-actions"><button type="submit" class="button primary">Calculate the selected components →</button><button type="reset" class="text-button">Reset</button></div><p id="depositStatus" role="status" class="field-help">Confirm the definitions and scope after checking the inputs.</p></form><section class="finance-box deposit-results"><div id="depositPlaceholder"><span class="eyebrow">ONE INCOME · DIFFERENT TAX QUESTIONS</span><h4>Start with the bank record.<br>Then check the relief.</h4><p>Bank withholding does not itself settle the annual tax calculation. A deduction reduces income; an exemption removes defined income; a credit reduces tax. None is automatically a cash refund.</p><div class="deposit-visual" aria-hidden="true"><span>ריבית</span><b>→</b><span>הקלה</span><b>→</b><span>מס</span></div><p>Thresholds are annual and shared where the law says so. Two bank accounts do not create two household exemptions.</p></div><div id="depositOutput" hidden></div></section></div><details class="deposit-source-details"><summary>Sources, versions and limitations</summary><p>Research checked 7 November 2026: retained ordinance PDF120–121; 2025 annual guide PDF42–43 and92; 2026 payroll table PDF14; selected historical 2004 instruction for cumulative relief only. Current mixed-rate priority, full regulations and the complete later legal chain remain under review. The 35% base uses gross defined interest; actual combined use here is capped to remaining income.</p><p><a href="legal/income-tax-ordinance-btl.pdf#page=120" target="_blank" rel="noopener">Read125C/D in the retained law ↗</a> · <a href="legal/income-tax-ordinance-btl.pdf#page=121" target="_blank" rel="noopener">Read125D/E/F ↗</a> · <a href="legal/evidence/deposit-annual2025.pdf#page=43" target="_blank" rel="noopener">Official2025 worked examples ↗</a></p><p>The linked 116ב is printed12.2016 with2017 amounts and an old institution list. It helps identify the evidence/process; its old ceilings, omitted cohort wording and participant list are not current rules.</p><a href="legal/evidence/deposit-form116b.pdf" target="_blank" rel="noopener">Inspect retained 116ב ↗</a> · <a href="legal/deposit-sources.json" download>Download original URLs, read scopes and fingerprints ↓</a></details><div class="deposit-next finance-box"><h4>Reconcile the bank’s tax record.</h4><p>Gather annual 867 certificates for every relevant bank/payer. Keep gross interest, tax withheld and any automatic refund distinct. A tax figure already refunded during the year must not be claimed again. Current-year reduced withholding and a completed-year return/refund are different processes.</p><div class="inline-actions"><a href="#forms/deposit-interest">Find the interest evidence and request guidance →</a><a href="#investments/surcharge">Check additional-tax layers separately →</a></div><p class="field-help">MAS collects no certificates, identifiers or bank details and submits no request. Actual eligibility, attribution, filing route, deadlines, refunds and final tax require the official process.</p></div></div>`;
 $('depositEFields').insertAdjacentHTML('beforeend',`<details class="deposit-source-details">
  <summary>Compare listed-share gains under the law and filing guide</summary>
  <p>To compare, leave listed-share gains out of each income total above. Enter the gain for each person here. The income totals above should still include pension exempt under §§9א–9ב. Use gains from sales confirmed as capital gains under Part E. Find the gain in your records after checking any applicable loss offsets.</p>
  <div class="deposit-fields">
   <label>Taxpayer’s listed-share gains · ₪<input id="depositListedA" type="number" min="0" max="1000000000" step="0.01" disabled></label>
   <label>Spouse’s listed-share gains · ₪<input id="depositListedB" type="number" min="0" max="1000000000" step="0.01" disabled></label>
  </div>
  <p>Amendment 147 removed a condition from the capital-gain exclusion. The annual guide still includes stock-exchange profits in the income comparison.</p>
  <p><a href="legal/income-tax-ordinance-btl.pdf#page=121" target="_blank" rel="noopener">Ordinance §125ה ↗</a> · <a href="${listedGainGazette}" target="_blank" rel="noopener">Amendment 147 §44 ↗</a> · <a href="legal/evidence/deposit-annual2025.pdf#page=43" target="_blank" rel="noopener">Tax Authority annual guide ↗</a></p>
 </details>`);
 bindDepositRetirementAge();
 bindDepositReturn2025($('depositWorkspace'));
 bindDepositHistory($('depositWorkspace'));
 bindDepositResidency($('depositWorkspace'));
 bindDepositIndexation($('depositWorkspace'));
 $('depositWorkspace').addEventListener('click',event=>{const b=event.target.closest('[data-deposit-example]');if(b)example(b.dataset.depositExample);if(event.target.closest('#depositDownload')&&current){const u=URL.createObjectURL(downloadBlob([csv(depositRows(current))],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=`MAS-${current.relief.year}-deposit-interest.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});
 $('depositForm').addEventListener('input',event=>{if(event.target.id!=='depositScope')$('depositScope').checked=false;if(event.target.id==='depositYear'){for(const id of ['depositDisputedBenefits','depositOtherTaxable','depositBroadOnly','depositChildAllowances','depositOldAgeBenefits'])$(id).value=$(id).defaultValue;}clear();sync();});$('depositForm').addEventListener('reset',()=>queueMicrotask(()=>{clear();sync();}));$('depositForm').addEventListener('submit',event=>{event.preventDefault();try{if($('depositForm').reportValidity())render();}catch(error){clear();$('depositStatus').textContent=error.message;}});sync();
}
