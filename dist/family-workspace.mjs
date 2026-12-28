import {downloadBlob} from './localized-download.mjs';
import {familyCredits,marriageCalendar,registeredSpouseTrace,registeredSpouseNoticeDates,spouseProceedingDates,familyIncomeAllocation,childIncomeAttribution,childIncomeOriginSplit,CHILD_INCOME_ORIGINS,CHILD_INCOME_SPLIT_CATEGORIES,sharedIncomeSourceReview,familyPreparation} from './family-relief.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),n=id=>$(id).value===''?NaN:Number($(id).value),check=id=>$(id).checked,fmt=v=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',maximumFractionDigits:2}).format(v),months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const input=(id,label,value=0,max=1e9)=>`<label for="${id}">${label}<input id="${id}" type="number" min="0" max="${max}" step="any" value="${value}" required></label>`;
const verify=(id,text)=>`<label class="check"><input id="${id}" type="checkbox" required><span>${text}</span></label>`;
const lowSpouseIncomeInputs = `<details class="finance-box">
 <summary>Optionally compare how the two sources treat your income</summary>
 <p>Enter each spouse’s taxable contribution to the combined assessment before applying the disputed exclusion. Use your own verified taxable amounts. The other spouse’s taxable contribution can differ from the income used for the threshold. Complete both amounts to show the illustration when the threshold is met.</p>
 <div class="finance-two">
  <label for="familyRegisteredBase">Registered spouse’s taxable amount · ₪<input id="familyRegisteredBase" type="number" min="0" max="1000000000" step="0.01"></label>
  <label for="familyNonregisteredBase">Other spouse’s taxable amount · ₪<input id="familyNonregisteredBase" type="number" min="0" max="1000000000" step="0.01"></label>
 </div>
</details>`;

function renderSpouseIncomeComparison(base) {
 if (!base) return '';
 return `<h5>Illustrative combined income before and after the disputed exclusion</h5>
  <p>Both entered amounts before the exclusion <strong>${fmt(base.beforeExclusion)}</strong></p>
  <div class="grant-timeline" role="list" aria-label="Two source readings">
   <div role="listitem"><strong>${fmt(base.gazetteRemaining)}</strong><span>Literal Gazette wording leaves the other spouse’s amount.</span></div>
   <div role="listitem"><strong>${fmt(base.guideRemaining)}</strong><span>The Tax Authority guide leaves the registered spouse’s amount.</span></div>
  </div>
  <p>Both readings omit the §38 points. Confirm the applicable filing amount with the assessing office.</p>`;
}
const sharedSourceQuestions = {
 necessary: 'Is each spouse’s work necessary to produce this income?',
 proportionate: 'Does each spouse’s income reflect their contribution in direct proportion?',
 'regular-home': 'Does the source regularly operate from the home?',
 'most-at-home': 'Does most of the activity take place at home?',
 'home-location': 'Confirm whether the income is produced at home.',
};
const evidenceAnswer=(name,label)=>`<label>${label}<select name="${name}"><option value="unknown">Still to verify</option><option value="yes">Yes, verified</option><option value="no">No, verified</option></select></label>`;
const sharedSourceWorksheet = `<details class="finance-box">
 <summary><strong>Check separate calculation for a shared business</strong></summary>
 <p>Apply §66(d) when one spouse’s income source depends on the other’s. Section 67 also refers to these conditions for personal work on a qualifying farm.</p>
 <p class="field-help">These shared-source conditions apply to income produced from 1 January 2014. <a href="#ordinance/סעיף_66">See the change in §66</a> or <a href="#ordinance/סעיף_67">read the farm rule in §67</a>.</p>
 <form id="familySharedSourceForm">
  ${evidenceAnswer('dependent','Does either spouse’s income source depend on the other spouse’s source?')}
  <fieldset data-shared-records hidden disabled>
   <legend>Work and compensation</legend>
   ${evidenceAnswer('necessary',sharedSourceQuestions.necessary)}
   ${evidenceAnswer('proportionate',sharedSourceQuestions.proportionate)}
   ${evidenceAnswer('home','Is the income produced at the spouses’ home?')}
  </fieldset>
  <fieldset data-shared-home hidden disabled>
   <legend>Business use of the home</legend>
   ${evidenceAnswer('regularHome',sharedSourceQuestions['regular-home'])}
   ${evidenceAnswer('mostAtHome',sharedSourceQuestions['most-at-home'])}
  </fieldset>
  <p class="field-help">Use evidence of each spouse’s actual work, compensation and work location. Equal ownership by itself does not establish equal contributions.</p>
  <div class="inline-actions"><button type="submit" class="button secondary">Review the conditions →</button><button type="reset" class="subtle">Clear answers</button></div>
  <p role="status" class="field-help" data-shared-source-status></p>
 </form>
 <div class="finance-result" data-shared-source-result aria-live="polite" hidden></div>
 <p><a href="./legal/evidence/followup-historical-indexation2426.pdf#page=14" target="_blank" rel="noopener">Amendment 199 ↗</a> · <a href="./legal/evidence/filing-form1301-2025.pdf#page=1" target="_blank" rel="noopener">2025 Form 1301 ↗</a></p>
</details>`;

function bindSharedSourceWorksheet(){
 const form=$('familySharedSourceForm'),fields=form.elements;
 const status=form.querySelector('[data-shared-source-status]'),result=form.parentElement.querySelector('[data-shared-source-result]');
 function syncShared(){
  const dependent=fields.dependent.value==='yes',home=dependent&&fields.home.value==='yes';
  const records=form.querySelector('[data-shared-records]'),homeRecords=form.querySelector('[data-shared-home]');
  records.hidden=records.disabled=!dependent;
  homeRecords.hidden=homeRecords.disabled=!home;
  result.hidden=true;status.textContent='';
 }
 form.addEventListener('input',syncShared);
 form.addEventListener('reset',()=>setTimeout(syncShared,0));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  syncShared();
  try{
   const r=sharedIncomeSourceReview(Object.fromEntries(new FormData(form)));
   const labels={
    'no-shared-source':'Your records show no shared income source',
    'review':'Some facts still need verification',
    'condition-missing':'At least one §66(d) condition falls short',
    'conditions-recorded':'All listed §66(d) conditions are recorded as met',
   };
   const filing={
    'no-shared-source':'The 2025 return has a “No” answer for a shared income source. Check the other requirements for separate calculation.',
    'review':'Verify the remaining facts before selecting a shared-source answer on the return.',
    'condition-missing':'The 2025 return has a separate answer for a shared income source that fails the conditions.',
    'conditions-recorded':'The 2025 return has a separate answer for a shared income source that meets the conditions. Use the actual records to confirm the filing.',
   };
   const answerLabel={yes:'Verified yes',no:'Verified no',unknown:'Still to verify'};
   result.innerHTML=`<h4>${labels[r.status]}</h4>${r.checks.length?`<dl>${r.checks.map(check=>`<div><dt>${sharedSourceQuestions[check.id]}</dt><dd>${answerLabel[check.answer]}</dd></div>`).join('')}</dl>`:''}<p>${filing[r.status]}</p>`;
   result.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
}

const childIncomeWorksheet = `<details class="finance-box" id="familyChildIncomeWorkspace">
 <summary id="familyChildIncomeTitle"><strong>Check a child’s investment or assigned income</strong></summary>
 <p>Sections 65 and 66(a)(3) address specified investment income of children under 18. Section 83 has a separate age rule for lifetime assignments. Check one income source at a time.</p>
 <p class="field-help">Reviewing an older year? The investment income covered by these rules changed in 2003 and 2006. See the timelines for <a href="#ordinance/סעיף_65">combined calculation (§65)</a> and <a href="#ordinance/סעיף_66">separate calculation (§66)</a>.</p>
 <form id="familyChildIncomeForm">
  <div class="finance-two">
   <label>Tax year<select name="year"><option>2026</option><option>2025</option><option>2024</option></select></label>
   ${input('familyChildBirthYear','Child’s birth year',2009,2026)}
   <label data-child-assessment>Established assessment<select name="assessment"><option value="combined">Joint calculation under §65</option><option value="separate">Separate calculation under §66</option></select></label>
   <label data-child-household>Child’s household status<select name="householdStatus"><option value="within">Part of the registered spouse’s household</option><option value="outside">No parents or removed from parental custody</option><option value="unresolved">Household or custody status needs review</option></select></label>
   <label>Income category<select name="category">
    <option value="interest">Interest, discount or indexation differences</option>
    <option value="capital-gain">Capital gain</option>
    <option value="reit">Income from a statutory real estate investment fund</option>
    <option value="transparent-company">Statutory transparent-company income, where applicable</option>
    <option value="other">Wages or another category outside this list</option>
   </select></label>
   <label>Origin of the asset<select name="origin">
    <option value="ordinary">Ordinary · no stated exception</option><option value="inheritance">Received by inheritance</option>
    <option value="injury">Funded by bodily-injury compensation or insurance proceeds</option><option value="split">Income from assets with different origins</option><option value="lifetime-assignment">Income under an assignment made during the giver’s lifetime</option><option value="unresolved">Origin still under review</option>
   </select></label>
   ${input('familyChildTaxableIncome','Taxable income from this source (₪)')}
  </div>
  <fieldset data-child-origin-split hidden disabled>
   <legend>Break down the taxable income by asset origin</legend>
   <p>Use the income amounts traced to each origin in your records. Enter 0 for an unused category and put any income with an uncertain origin in the review field. The four amounts must add up to the source total.</p>
   <div class="finance-two">${Object.entries(CHILD_INCOME_ORIGINS).map(([key,label])=>input('familyChildSplit-'+key,label+' · ₪')).join('')}</div>
  </fieldset>
  <fieldset data-child-assignment hidden disabled>
   <legend>Lifetime assignment under §83</legend>
   <p>Verify that the recipient received the income or benefited from it under or following the assignment. A gift, agreement or asset transfer can be an assignment.</p>
   <div class="finance-two">
    ${evidenceAnswer('assignorAlive','Was the person who made the assignment still alive at the relevant time?')}
    ${evidenceAnswer('unmarriedAtStart','Was the recipient unmarried on 1 January of the tax year?')}
    <div data-assignment-age hidden>${evidenceAnswer('under20AtStart','Was the recipient still under 20 on 1 January?')}</div>
   </div>
  </fieldset>
  <fieldset data-child-transparent hidden disabled>
   <legend>Transparent-company rules</legend>
   <label class="check"><input id="familyChildCommencement" type="checkbox"><span>I checked that the applicable §64א1 commencement regulations were published and in force for this case and year.</span></label>
  </fieldset>
  <div data-child-family>${verify('familyChildFamilyVerified','I checked the child’s household or custody records and the applicable assessment.')}</div>
  ${verify('familyChildSourceVerified','I verified the income category, taxable amount and the facts entered about the asset or assignment.')}
  <div class="inline-actions"><button type="submit" class="button secondary">Check the attribution →</button><button type="reset" class="subtle">Clear the source</button></div>
  <p role="status" class="field-help" data-child-income-status></p>
 </form>
 <div class="finance-result" data-child-income-result aria-live="polite" hidden></div>
 <p><a href="./legal/income-tax-ordinance-btl.pdf#page=66" target="_blank" rel="noopener">Read §65 ↗</a> · <a href="./legal/income-tax-ordinance-btl.pdf#page=67" target="_blank" rel="noopener">Read §66(a)(3) ↗</a> · <a href="#ordinance/סעיף_64א1">Check the statutory transparent-company framework →</a> · <a href="#salary/youth/filing">Check the minor’s annual filing threshold →</a></p>
 <details class="rpt-sources"><summary>Inheritance and bodily-injury exceptions</summary>
  <p>Section 65 excludes qualifying interest, capital gains and real estate investment fund income from the registered spouse’s calculation when the underlying assets came from inheritance or the specified bodily-injury proceeds. Section 66(a)(3) refers to §65 for the definition of interest. The separate-calculation treatment of those origins still needs review.</p>
  <p>The Tax Authority’s 2025 annual guide tells filers to include interest of children under 18 and repeats this in its income-tested deduction instructions. Check the asset’s origin before carrying an amount to the bank-interest worksheet.</p>
  <p><a href="./legal/evidence/amendment-147.pdf#page=12">Read the enacted amendments to §§65–66</a> · <a href="./legal/evidence/deposit-annual2025.pdf#page=42">2025 annual guide · child interest</a> · <a href="./legal/evidence/deposit-annual2025.pdf#page=43">2025 annual guide · interest deduction</a> · <a href="#investments/interest">Check bank interest relief →</a></p>
 </details>
 <details class="rpt-sources"><summary>Legal ownership, custody and disability exemptions</summary>
  <p>Start with the legal owner of the income. Tax Authority Circular 16/2003 gives an inheritance order, judgment or binding agreement as examples of proof for a child’s account. It says to treat a child without parents, or removed from parental custody, as a taxpayer in their own right. Confirm the treatment for the year and the child’s actual circumstances.</p>
  <p>For income that is attributed to the registered spouse, the circular says taxable or exempt status follows the legal owner. Establish any §9(5) exemption for that owner before entering taxable income here. The circular’s example amounts date from 2003.</p>
  <p><a href="./legal/evidence/followup-family-disability-circular16-2003.pdf#page=2" target="_blank" rel="noopener">Tax Authority Circular 16/2003 ↗</a> · <a href="#year-end/disability">Review the disability exemption →</a></p>
 </details>
</details>`;

function bindChildIncomeWorksheet(){
 const form=$('familyChildIncomeForm'),fields=form.elements;
 const result=form.parentElement.querySelector('[data-child-income-result]'),status=form.querySelector('[data-child-income-status]');
 const assignment=form.querySelector('[data-child-assignment]'),assignmentAge=form.querySelector('[data-assignment-age]');
 const assessment=form.querySelector('[data-child-assessment]'),family=form.querySelector('[data-child-family]');
 const household=form.querySelector('[data-child-household]');
 const transparent=form.querySelector('[data-child-transparent]');
 const originSplit=form.querySelector('[data-child-origin-split]');
 const splitOption=fields.origin.querySelector('option[value="split"]');
 function syncChildIncomeFields(){
  splitOption.disabled=!CHILD_INCOME_SPLIT_CATEGORIES.includes(fields.category.value);
  if(splitOption.disabled&&fields.origin.value==='split')fields.origin.value='unresolved';
  originSplit.hidden=originSplit.disabled=fields.origin.value!=='split';
  const showAssignment=fields.origin.value==='lifetime-assignment';
  assignment.hidden=assignment.disabled=!showAssignment;
  assessment.hidden=family.hidden=fields.assessment.disabled=$('familyChildFamilyVerified').disabled=showAssignment;
  household.hidden=fields.householdStatus.disabled=showAssignment;
  const ageReached=Number(fields.year.value)-n('familyChildBirthYear');
  const checkAge=showAssignment&&(ageReached===20||ageReached===0);
  assignmentAge.hidden=!checkAge;
  fields.under20AtStart.disabled=!checkAge;
  if(!checkAge)fields.under20AtStart.value='unknown';
  const showTransparent=!showAssignment&&fields.category.value==='transparent-company';
  transparent.hidden=transparent.disabled=!showTransparent;
  if(!showTransparent)$('familyChildCommencement').checked=false;
 }
 function clearChildIncome(){
  result.hidden=true;status.textContent='';
 }
 form.addEventListener('input',event=>{
  if(event.target.type!=='checkbox'){
   unconfirm(form.id);
   $('familyChildCommencement').checked=false;
  }
  if(event.target===fields.year||event.target===$('familyChildBirthYear')||event.target===fields.origin){
   fields.assignorAlive.value='unknown';
   fields.unmarriedAtStart.value='unknown';
   fields.under20AtStart.value='unknown';
  }
  syncChildIncomeFields();
  clearChildIncome();
 });
 form.addEventListener('reset',()=>{clearChildIncome();setTimeout(syncChildIncomeFields,0);});
 syncChildIncomeFields();
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clearChildIncome();
  try{
   const facts={year:Number(fields.year.value),birthYear:n('familyChildBirthYear'),assessment:fields.assessment.value,householdStatus:fields.householdStatus.value,category:fields.category.value,origin:fields.origin.value,
    taxableIncome:n('familyChildTaxableIncome'),familyVerified:check('familyChildFamilyVerified'),sourceVerified:check('familyChildSourceVerified'),
    transparentCommencementVerified:check('familyChildCommencement'),
    assignmentFacts:{assignorAlive:fields.assignorAlive.value,unmarriedAtStart:fields.unmarriedAtStart.value,under20AtStart:fields.under20AtStart.value}};
   if(facts.origin==='split'){
    const parts=Object.fromEntries(Object.keys(CHILD_INCOME_ORIGINS).map(origin=>[origin,n('familyChildSplit-'+origin)]));
    const r=childIncomeOriginSplit({...facts,parts});
    const bucketLabels={attributed:'Attributed to the registered spouse',excluded:'Outside the registered spouse’s attribution under these provisions',review:'Attribution needs review'};
    const amounts=Object.entries(bucketLabels).map(([bucket,label])=>`<div><dt>${label}</dt><dd>${fmt(r[bucket])}</dd></div>`).join('');
    const rows=r.rows.map(row=>`<li>${CHILD_INCOME_ORIGINS[row.origin]} · ${fmt(row.amount)} · ${bucketLabels[row.bucket]}</li>`).join('');
    result.innerHTML=`<h4>Where the ${fmt(r.taxableIncome)} goes</h4><dl>${amounts}</dl>${rows?`<ul>${rows}</ul>`:''}
     ${r.rows.some(row=>row.treatment==='separate-exception-review')?'<p>Section 65 expressly lists the asset-origin exceptions. Confirm how they apply under §66(a)(3) before assigning the amount still under review.</p>':''}
     ${r.rows.some(row=>row.treatment==='household-review')?'<p>Confirm the custody and household records and whether the child is assessed independently before allocating these amounts.</p>':''}
     <p>Check filing and tax treatment separately for each amount.</p>`;
    result.hidden=false;
    return;
   }
   const r=childIncomeAttribution(facts);
   const reason={
    'registered-spouse':'This category falls within the attribution rule for the registered spouse.',
    'outside-rule':r.ageReached>=18?'The child reaches 18 by or before the end of this tax year. The minor-child attribution provision does not apply.':'This source falls outside the listed income categories.',
    'section65-exception':'Section 65 excludes this income from the registered spouse’s calculation because of the verified origin of the asset.',
    'separate-exception-review':'Section 66(a)(3) lists the income category. Section 65 expressly sets out the asset-origin exception. Verify how the two provisions apply to this separate calculation.',
    'origin-review':'Verify how the child acquired or funded the underlying asset before assigning the amount.',
    'household-review':'The household status needs review. Confirm the custody records and whether the child is assessed independently before assigning this amount.',
    'transparent-company-review':'Check the published commencement regulations and the company’s actual status before applying §64א1.',
    'assignment-review':{
     'facts-needed':'Verify the age and marital status at the start of the year and whether the person who made the assignment was still alive.',
     'condition-missing':'A condition under §83 is absent. Check the remaining assignment rules, including a possible revocable assignment under §84.',
     'conditions-met':`${fmt(r.assignment83?.assignorAmount??0)} is treated as the income of the person who made the assignment under the entered §83 facts. Check how any other attribution rules apply before reporting.`,
    }[r.assignment83?.status],
   }[r.treatment];
   const transparentNote=r.treatment==='registered-spouse'&&r.category==='transparent-company'?'Section 65’s stated asset-origin exception names interest, capital gains and real estate investment fund income. Confirm that the transparent-company regime applies to this source.':'';
   result.innerHTML=`<span class="eyebrow">${r.year} / CHILD’S INCOME</span>
    <h4>${r.assignment83?.status==='conditions-met'?'Income under the §83 assignment rule':r.registeredSpouseAmount===null?'Attribution needs review':fmt(r.registeredSpouseAmount)+' attributed under these provisions'}</h4>
    <p>${reason} ${transparentNote}</p><p>The entered amount is ${fmt(r.taxableIncome)}. Check the filing and tax treatment of this income separately.</p>
    ${r.assignment83?'<p><a href="#ordinance/סעיף_83">Read §83</a> · <a href="#ordinance/סעיף_84">Check §84 for revocable assignments</a></p>':''}`;
   result.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
}

const familyIncomeWorksheet = `<details class="finance-box">
 <summary><strong>Assign property and investment income between spouses</strong></summary>
 <p>For a verified separate calculation, section 66 generally assigns ordinary nonpersonal income to the spouse with more taxable income from work, business or other personal exertion. A qualifying separate-property claim stays with its owner.</p>
 <form id="familyIncomeForm">
  <label>Tax year<select name="year"><option>2026</option><option>2025</option><option>2024</option></select></label>
  <div class="finance-two">
   ${input('familyIncomeRegistered','Registered spouse · taxable personal-exertion income (₪)')}
   ${input('familyIncomeOther','Other spouse · taxable personal-exertion income (₪)')}
   ${input('familyPropertyRegistered','Registered spouse · qualifying §66(b) property income (₪)')}
   ${input('familyPropertyOther','Other spouse · qualifying §66(b) property income (₪)')}
  </div>
  ${input('familyIncomePool','Other taxable nonpersonal income for both spouses (₪)')}
  <p class="field-help">Enter each amount once. For the property fields, use the original property owned one year before marriage or inherited during marriage, with the separate treatment verified. Keep children’s income and any unresolved allocation out of these amounts.</p>
  ${verify('familyIncomeScope','I verified both spouses’ roles and the applicable separate-calculation route.')}
  ${verify('familyIncomeRecords','I verified the taxable income amounts and their classification, including any pension or shared-business income.')}
  ${verify('familyPropertyRecords','I verified any §66(b) ownership, dates and separate claim. The other nonpersonal income excludes those amounts.')}
  <div class="inline-actions"><button type="submit" class="button secondary">Show the income allocation →</button><button type="reset" class="subtle">Clear income amounts</button></div>
  <p role="status" class="field-help" data-family-income-status></p>
 </form>
 <div class="finance-result" data-family-income-result aria-live="polite" hidden></div>
 <p><a href="./legal/income-tax-ordinance-btl.pdf#page=67" target="_blank" rel="noopener">Read §§65–66 ↗</a> · <a href="./legal/evidence/deposit-annual2025.pdf#page=37" target="_blank" rel="noopener">Tax Authority filing guidance ↗</a></p>
</details>`;

function bindFamilyIncomeWorksheet(){
 const form=$('familyIncomeForm'),result=form.parentElement.querySelector('[data-family-income-result]'),status=form.querySelector('[data-family-income-status]');
 function clearIncome(){
  result.hidden=true;status.textContent='';
 }
 form.addEventListener('input',event=>{
  if(event.target.type!=='checkbox')unconfirm(form.id);
  clearIncome();
 });
 form.addEventListener('reset',clearIncome);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clearIncome();
  try{
   const r=familyIncomeAllocation({year:Number(form.elements.year.value),registeredEarned:n('familyIncomeRegistered'),otherEarned:n('familyIncomeOther'),
    registeredProperty:n('familyPropertyRegistered'),otherProperty:n('familyPropertyOther'),generalNonpersonal:n('familyIncomePool'),
    scopeVerified:check('familyIncomeScope'),incomeVerified:check('familyIncomeRecords'),propertyVerified:check('familyPropertyRecords')});
   const card=(label,spouse)=>`<div><h4>${label}</h4><dl>
    <div><dt>Personal-exertion income</dt><dd>${fmt(spouse.earned)}</dd></div>
    <div><dt>Separate property income</dt><dd>${fmt(spouse.property)}</dd></div>
    <div><dt>Allocated ordinary nonpersonal income</dt><dd>${fmt(spouse.pooled)}</dd></div>
    <div><dt>Allocated subtotal</dt><dd><strong>${fmt(spouse.subtotal)}</strong></dd></div>
    </dl></div>`;
   result.innerHTML=`<span class="eyebrow">${r.year} / INCOME ALLOCATION</span><div class="finance-two">${card('Registered spouse',r.registered)}${card('Other spouse',r.other)}</div>
    ${r.unallocated?`<p class="annual-review"><strong>${fmt(r.unallocated)} awaits allocation.</strong> Both spouses have the same positive taxable personal-exertion income. Verify the treatment of the tie before using either subtotal.</p>`:r.poolRecipient==='registered'&&r.registered.earned===0?`<p>Neither spouse has taxable personal-exertion income. The ordinary pool goes to the registered spouse.</p>`:''}
    <p>Apply each income source’s own rates, credits and filing rules after this allocation.</p>`;
   result.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
}

const dateLabel=date=>new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
const spouseProceedingWorksheet = `<details class="finance-box">
 <summary><strong>Check notices when one spouse objects or appeals</strong></summary>
 <p>Section 66A gives the nonregistered spouse the right to object or appeal concerning their share of income. Use the actual notice records for the same tax year.</p>
 <form id="familyProceedingForm">
  <label>What happened?<select name="route">
   <option value="second-objection">One spouse objected and the other is considering an objection</option>
   <option value="second-appeal">One spouse appealed and the other is considering an appeal</option>
   <option value="nonregistered-notice">The nonregistered spouse received another notice affecting their tax</option>
  </select></label>
  <div class="finance-two">
   <label data-both-notification>Date the officer notified both spouses of the first filing<input name="notifiedBothOn" type="date"></label>
   <label>Date the nonregistered spouse received the notice<input name="receivedOn" type="date"></label>
  </div>
  <p class="field-help">Enter only dates you can establish. The letter’s printed date may differ from notification or receipt.</p>
  <div class="inline-actions"><button type="submit" class="button secondary">Review the notice dates →</button><button type="reset" class="subtle">Clear notice dates</button></div>
  <p role="status" class="field-help" data-proceeding-status></p>
 </form>
 <div class="finance-result" data-proceeding-result aria-live="polite" hidden></div>
 <div class="inline-actions"><a href="./legal/income-tax-ordinance-btl.pdf#page=68" target="_blank" rel="noopener">Read §66א ↗</a><a href="#year-end/procedure">Review the assessment, objection and appeal route →</a></div>
</details>`;

function bindSpouseProceedingWorksheet(){
 const form=$('familyProceedingForm'),fields=form.elements;
 const status=form.querySelector('[data-proceeding-status]'),result=form.parentElement.querySelector('[data-proceeding-result]');
 function clearProceeding(){
  const receiptOnly=fields.route.value==='nonregistered-notice';
  fields.notifiedBothOn.disabled=receiptOnly;
  form.querySelector('[data-both-notification]').hidden=receiptOnly;
  result.hidden=true;
  status.textContent='';
 }
 form.addEventListener('input',clearProceeding);
 form.addEventListener('reset',()=>setTimeout(clearProceeding,0));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clearProceeding();
  try{
   const trace=spouseProceedingDates({route:fields.route.value,notifiedBothOn:fields.notifiedBothOn.disabled?'':fields.notifiedBothOn.value,receivedOn:fields.receivedOn.value});
   const action=trace.route==='second-appeal'?'appeal':'objection';
   result.innerHTML=`<h4>Notice dates to verify</h4>
    ${trace.noticePlus30? `<p>Notice to both spouses on ${dateLabel(trace.notifiedBothOn)} + 30 calendar days = <strong>${dateLabel(trace.noticePlus30)}</strong>. This is the §66A(a)(2) calendar reference for the other spouse’s ${action} for the same tax year.</p>`:''}
    ${trace.receivedOn? `<p><strong>${dateLabel(trace.receivedOn)}</strong> · receipt by the nonregistered spouse. Under §66A(c), receipt matters for the procedural period that applies to the notice.</p>`:''}
    <p>Use the notice and case records to confirm the applicable deadline, including the effect of receipt, nonworking days and any extension.</p>`;
   result.hidden=false;
  }catch(error){status.textContent=error.message;}
 });
}

const noticeDateWorksheet = `<details class="finance-box">
 <summary><strong>Compare the dates in an officer’s designation letter</strong></summary>
 <p>Use the actual letter for a change initiated by the assessing officer outside file opening. The Tax Authority’s February 2023 instructions count from the date printed on the letter.</p>
 <form id="familyNoticeDatesForm">
  <div class="finance-two">
   <label>Year the officer made the decision<input name="decisionYear" type="number" min="2023" max="9998" step="1" required></label>
   <label>Tax year the change concerns<input name="targetYear" type="number" min="2023" max="9999" step="1" required></label>
   <label>Date printed on the designation letter<input type="date" name="letterDate" required></label>
  </div>
  <div class="inline-actions"><button type="submit" class="button secondary">Compare the letter dates →</button><button type="reset" class="subtle">Clear dates</button></div>
  <p role="status" class="field-help" id="familyNoticeDatesStatus"></p>
 </form>
 <div id="familyNoticeDatesResult" class="finance-result" aria-live="polite" hidden></div>
 <p><a href="./legal/evidence/followup-worker-family-officer2023.pdf#page=3" target="_blank" rel="noopener">Read the two model notices ↗</a></p>
</details>`;

function bindNoticeDateWorksheet(){
 const form=$('familyNoticeDatesForm'),fields=form.elements,result=$('familyNoticeDatesResult'),status=$('familyNoticeDatesStatus');
 function clearDates(){
  result.hidden=true;
  status.textContent='';
 }
 form.addEventListener('input',clearDates);
 form.addEventListener('reset',clearDates);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clearDates();
  try{
   const comparison=registeredSpouseNoticeDates({
    decisionYear:fields.decisionYear.valueAsNumber,targetYear:fields.targetYear.valueAsNumber,letterDate:fields.letterDate.value,
   });
   result.innerHTML=`<h4>${dateLabel(comparison.referenceDate)} · calendar reference</h4>
    <dl><div><dt>Printed date plus 45 calendar days</dt><dd>${dateLabel(comparison.letterPlus45)}</dd></div>
    ${comparison.septemberReference? `<div><dt>30 September · next-year notice</dt><dd>${dateLabel(comparison.septemberReference)}</dd></div>`:''}</dl>
    <p>${comparison.septemberReference?'The model notice for next year uses the later of the two dates.':'The model notice for the current year uses the 45-day reference.'} Confirm the operative deadline from the actual notice, including any nonworking-day rule or extension.</p>`;
   result.hidden=false;
  }catch(error){
   status.textContent=error.message;
  }
 });
}
let credit=null,calendar=null,registration=null,preparation=null;
function clear(which){if(which==='credit'){credit=null;$('familyCreditResult').hidden=true;$('familyCreditStatus').textContent='Verify the selected assessment and evidence, then calculate fresh.';}if(which==='calendar'){calendar=null;$('familyCalendarResult').hidden=true;$('familyCalendarStatus').textContent='Verify the actual section 41 month classifications and point baskets first.';}if(which==='registration'){registration=null;$('familyRegistrationResult').hidden=true;}if(which==='preparation'){preparation=null;$('familyPreparationResult').innerHTML='';}}
function sync(){
 const joint=$('familyRegistrationRoute').value==='joint-choice';
 $('familyNoticeYearField').hidden=!joint;$('familyNoticeYear').disabled=!joint;
 const elected=$('familyRegistrationRoute').value==='elected-spouse-review';
 $('familyRegistrationIncomeText').textContent=joint?'Both amounts use the year before the couple’s notice. Exclude shared-source income that fails section 66(d).':elected?'Both amounts use the tax year being reviewed. Exclude shared-source income that fails section 66(d).':'Both amounts are taxable income from two years before the first tax year at issue.';
 const route=$('familySpouseRoute').value,assessment=$('familyAssessment').value;
 for(const [id,show]of [['familyQualifiedFields',route==='maintained'||(['working','helping'].includes(route)&&check('familyAdd37'))],['familyWorkingFields',route==='working'],['familyHelpingFields',route==='helping'],['familyAllowanceFields',['working','helping'].includes(route)],['familyRemarriedFields',check('familyRemarried')],['familyYouthFields',check('familyYouth')]]){$(id).hidden=!show;$(id).querySelectorAll('input,select').forEach(e=>e.disabled=!show);}
 $('familyAdd37Row').hidden=!['working','helping'].includes(route);$('familyAdd37').disabled=!['working','helping'].includes(route);
 $('familyAssessmentNote').textContent=assessment==='combined'?'Combined context: this is a selected credit component, not the combined family tax bill. It cannot be loaded into the single-person annual ledger.':assessment==='separate'?'Separate context: verified section 37 relief is half a point; sections 38 and 39 do not apply.':'Own unmarried youth component only; no automatic transfer from a spouse or parent.';
}
function focusResult(id){$(id).tabIndex=-1;$(id).focus({preventScroll:true});$(id).scrollIntoView({behavior:'instant',block:'start'});}
function unconfirm(form){$(form).querySelectorAll('input[type=checkbox][required]').forEach(e=>e.checked=false);}
function creditParams(){return {year:n('familyYear'),assessment:$('familyAssessment').value,spouseRoute:$('familySpouseRoute').value,add37:!$('familyAdd37').disabled&&check('familyAdd37'),qualifiedReason:$('familyQualifiedReason').value,qualifiedVerified:check('familyQualifiedVerified'),maintainedVerified:check('familyMaintainedVerified'),registeredVerified:check('familyRegisteredVerified'),earnedVerified:check('familyEarnedVerified'),noImmigrantInteractionVerified:check('familyNoImmigrant'),otherSpouseEarned:n('familyOtherIncome'),registeredBaseAmount:$('familyRegisteredBase').value===''?null:n('familyRegisteredBase'),nonregisteredBaseAmount:$('familyNonregisteredBase').value===''?null:n('familyNonregisteredBase'),childAllowance:check('familyAllowance'),childAllowanceVerified:check('familyAllowanceVerified'),helperHours:n('familyHelperHours'),helperMonths:n('familyHelperMonths'),helperVerified:check('familyHelperVerified'),remarried:check('familyRemarried'),remarriageVerified:check('familyRemarriageVerified'),formerSpouseSupportVerified:check('familySupportVerified'),courtDecisionVerified:check('familyJudgmentVerified'),youth:check('familyYouth'),birthYear:n('familyBirthYear'),youthVerified:check('familyYouthVerified'),taxAvailable:n('familyTaxAvailable'),scopeVerified:check('familyScope'),recordsVerified:check('familyRecords'),allocationVerified:check('familyAllocation')};}
function calendarParams(){return {year:n('familyCalendarYear'),unmarried:{resident:n('familyUnmarriedResident'),travel:n('familyUnmarriedTravel'),children:n('familyUnmarriedChildren'),youth:n('familyUnmarriedYouth')},marriedPoints:n('familyMarriedPoints'),monthStates:[...document.querySelectorAll('[data-family-month]')].map(e=>e.value),scopeVerified:check('familyCalendarScope'),nonRegisteredVerified:check('familyCalendarPerson'),componentsVerified:check('familyCalendarComponents'),monthClassificationVerified:check('familyCalendarMonths')};}
function renderCredit(r){const working=r.rows.find(row=>row.section==='38');credit=r;$('familyCreditResult').hidden=false;$('familyCreditResult').innerHTML=`<span class="eyebrow">${r.year} / SELECTED FAMILY COMPONENTS</span><h4>${r.points} ${r.points===1?'point':'points'} · ${fmt(r.nominal)} nominal</h4><dl>${r.rows.map(v=>`<div><dt>${v.section} · ${v.label}</dt><dd>${v.points} ${v.points===1?'point':'points'} · ${fmt(v.nominal)}</dd></div>`).join('')}</dl>${r.baseReviewNeeded?'<p class="annual-review">Low-spouse-income branch: final credit use and remaining tax are not determined. Resolve the source wording and taxable-base treatment first.</p>':`<p>Against the separately established available tax of ${fmt(r.taxAvailable)}: <b>${fmt(r.creditUsed)} usable</b>, ${fmt(r.unusedCredit)} unused nominal credit. This is not an assessed refund.</p>`}${working?`<p><strong>${fmt(working.otherIncome)} ${working.inclusiveLowIncomeBranch?'&le;':'&gt;'} ${fmt(working.threshold)}</strong>. The threshold is five times the value of ${working.ordinaryPoints} working-spouse points. <a href="./legal/evidence/followup-worker-immigrant-amendment89.pdf#page=2" target="_blank" rel="noopener">Enacted section 38(b) &#8599;</a> For an eligible nonregistered immigrant spouse, use the separate <a href="#salary/periods">section 35(b) income test</a>.</p>`:''}${renderSpouseIncomeComparison(r.baseIllustrations)}<ul>${r.notes.map(t=>`<li>${t}</li>`).join('')}</ul>${r.baseReviewNeeded?'<p><a href="./legal/evidence/followup-worker-immigrant-amendment89-plenum.pdf#page=72" target="_blank" rel="noopener">1992 text presented for final readings ↗</a> · <a href="./legal/evidence/deposit-annual2025.pdf#page=66" target="_blank" rel="noopener">2025 Tax Authority guide ↗</a></p>':''}<p>${r.annualImportEligible?'For the same verified individual and year, load these nominal components into the annual ledger. Exclude them from its point calendar.':'Combined-assessment components stay here; the single-person annual tool cannot determine the family taxable base or choose an assessment.'}</p><div class="inline-actions"><button type="button" class="button secondary" data-family-download="credit">↓ Download family components</button>${r.annualImportEligible?'<a href="#year-end/reconcile">Open annual ledger →</a>':'<a href="#forms/family">Find family services →</a>'}</div>`;$('familyCreditStatus').textContent='Selected components calculated. Eligibility and assessment remain the verified assumptions.';focusResult('familyCreditResult');}
function renderCalendar(r){calendar=r;$('familyCalendarResult').hidden=false;$('familyCalendarResult').innerHTML=`<span class="eyebrow">${r.year} / SECTION 41 ONLY</span><h4>${r.points} annual-equivalent points · ${fmt(r.nominal)} nominal</h4><div class="family-calendar-visual" aria-label="Verified marital-status calendar">${r.monthStates.map((s,i)=>`<div class="${s}"><span>${months[i]}</span><b>${r.monthlyPoints[i]}</b><small>${s}</small></div>`).join('')}</div><p>Unmarried: ${r.unmarried.months}/12 × ${r.unmarried.total} = ${r.unmarried.annualPoints} annual points. Married: ${r.married.months}/12 × ${r.married.total} = ${r.married.annualPoints}. Together: ${r.pointMonths} point-month equivalents × ₪242.</p><p class="field-help">${r.scope} These are the selected 41 baskets, not a certificate of every personal credit. No statutory transition month was inferred from a date.</p><div class="inline-actions"><button type="button" class="button secondary" data-family-download="calendar">↓ Download calendar</button><a href="#year-end/reconcile">Replace the annual calendar explicitly →</a></div>`;$('familyCalendarStatus').textContent='Selected section 41 calendar calculated. The annual ledger can explicitly replace its calendar with this trace; review any independently established other entitlements.';focusResult('familyCalendarResult');}
function example(type){
 if(type==='calendar'){$('familyCalendarForm').reset();$('familyCalendarYear').value='2026';document.querySelectorAll('[data-family-month]').forEach((e,i)=>e.value=i<6?'unmarried':'married');$('familyMarriedPoints').value='3.25';unconfirm('familyCalendarForm');clear('calendar');$('familyCalendarStatus').textContent='Constructed calendar: six months at 2.25 selected points and six at 3.25. These are assumed legal baskets, not an eligibility finding.';return;}
 $('familyCreditForm').reset();$('familyYear').value='2026';$('familySpouseRoute').value=type==='working'?'working':type==='youth'?'none':'maintained';$('familyAssessment').value=type==='working'?'combined':type==='youth'?'individual':'separate';$('familyQualifiedReason').value='retirement';$('familyAllowance').checked=type==='working';$('familyOtherIncome').value='60000';$('familyTaxAvailable').value=type==='working'?'6000':'1000';$('familyYouth').checked=type==='youth';$('familyBirthYear').value='2010';sync();unconfirm('familyCreditForm');clear('credit');$('familyCreditStatus').textContent=type==='working'?'The official guide’s combined-assessment working-spouse example gives two additional points. The entered income/capacity are constructed extensions.':type==='youth'?'Constructed self-youth case: turns 16 in 2026. Review the actual full-year scope and evidence.':'The official guide illustrates half a point in a qualifying separate assessment. Tax capacity entered here is constructed.';
}
export function bindFamilyWorkspace(){
 const e=document.createElement('details');e.id='familyWorkspace';e.className='explainer';e.innerHTML=`<summary><div><span class="eyebrow">37–41 · 64B–67 / FAMILY & ASSESSMENT</span><strong>Two people. Three different tax questions.</strong></div><span>＋</span></summary><div class="finance-body family-body"><div class="finance-hero"><div><span class="eyebrow">בן זוג רשום · חישוב נפרד · דוח משותף</span><h3 id="familyTitle" tabindex="-1">Your family’s tax.<br>One question at a time.</h3><p>Who is the registered spouse? Which income can be calculated separately? How is the return filed? These are different questions, and each can change what happens next.</p><a href="#year-end/procedure/family-return">Filing after a change in marital status →</a></div><div class="finance-equation"><span><b>01 / Registration</b><small>The actual tax-file role, not simply today’s higher earner</small></span><span><b>02 / Tax calculation</b><small>Income-specific rules and personal credit allocation</small></span><span><b>03 / Filing</b><small>Two submitted reports do not automatically mean two tax calculations</small></span></div></div><div class="family-intro-grid"><article><h4>Income can stay distinct.</h4><p>Separate calculation can apply to verified personal-exertion income. A shared business requires all applicable 66(d) conditions; it is not an automatic equal split.</p></article><article><h4>Credits do not simply transfer.</h4><p>A qualifying maintained-spouse point becomes half a point in separate calculation. Working/helping-spouse credits belong to their combined-assessment rules.</p></article><article><h4>Records decide the route.</h4><p>Keep both partners’ evidence, property history, actual status decisions and previous choices. This worksheet does not designate a spouse or submit an election.</p></article></div><section class="finance-box"><h4>Inspect a component or an explicit calendar.</h4><div class="inline-actions"><button type="button" class="button secondary" data-family-example="maintained">Official half-point illustration</button><button type="button" class="text-button" data-family-example="working">Official working-spouse illustration</button><button type="button" class="text-button" data-family-example="youth">Own youth point</button><button type="button" class="text-button" data-family-example="calendar">Part-year marriage calendar</button></div><p class="field-help">The official guide publishes the half/two-point components, not a full personal tax bill. Income, capacity and transition-calendar examples here are expressly constructed.</p></section><details class="finance-box" open><summary><strong>1 / Trace selected annual family credits</strong></summary><form id="familyCreditForm"><div class="finance-two"><label>Tax year<select id="familyYear"><option value="2026">2026 · planning</option><option value="2025">2025</option><option value="2024">2024</option></select></label><label>Actually established context<select id="familyAssessment"><option value="separate">Separate calculation · חישוב נפרד</option><option value="combined">Combined calculation · חישוב מאוחד</option><option value="individual">Own unmarried youth case</option></select></label></div><p id="familyAssessmentNote" class="field-help"></p><label for="familySpouseRoute">One spouse-credit route</label><select id="familySpouseRoute"><option value="none">No spouse component</option><option value="maintained">37 · maintained spouse</option><option value="working">38 · working spouse in combined calculation</option><option value="helping">39 · helping spouse in combined calculation</option></select><label class="check" id="familyAdd37Row" hidden><input id="familyAdd37" type="checkbox"><span>Also trace a separately verified section 37 component, once.</span></label><div id="familyQualifiedFields" class="family-condition" hidden><label>Verified qualifying basis for 37<select id="familyQualifiedReason"><option value="none">Not established</option><option value="retirement">Either spouse reached the legally applicable retirement age</option><option value="qualifying-disability">Either spouse has qualifying 9(5) blindness/disability</option></select></label>${verify('familyQualifiedVerified','I verified the applicable retirement-age or precise 9(5) condition and proof; MAS makes no medical or age-law decision.')}${verify('familyMaintainedVerified','The claimant’s actual maintenance of the spouse and annual entitlement have been established. Marriage or unemployment alone is insufficient.')}<p class="field-help">For payroll Form 101, current instructions additionally require married/cohabiting status, a spouse without income and the relevant proof. That payroll process is distinct from the complete annual statutory maintenance inquiry.</p></div><div id="familyWorkingFields" class="family-condition" hidden>${input('familyOtherIncome','Nonregistered spouse’s actual relevant personal-exertion income · ₪',60000)}${verify('familyRegisteredVerified','The claimant is actually the registered spouse in the combined assessment.')}${verify('familyEarnedVerified','The spouse’s included income satisfies the actual personal-exertion category and annual treatment.')}${verify('familyNoImmigrant','No immigrant/newcomer-credit interaction changes the clean section 38 income threshold in this illustration.')}<p class="field-help">38 includes a quarter travel point plus 1.5 or 1.75 additional points: total 1.75 or 2. At/below the clean ₪25,410 / ₪29,040 thresholds, the source wording/base treatment requires review before filing.</p>${lowSpouseIncomeInputs}</div><div id="familyHelpingFields" class="family-condition" hidden><div class="finance-two">${input('familyHelperHours','Minimum actual hours in every qualifying week',24,168)}${input('familyHelperMonths','Whole verified qualifying months',9,12)}</div>${verify('familyHelperVerified','Actual help in business/professional income and every-week/month conditions are evidenced. These are not averaged hours or a salary-only spouse assumption.')}<p class="field-help">38 and 39 are alternatives. This selects one component; it is not a universal optimum or a submitted election.</p></div><div id="familyAllowanceFields" class="family-condition" hidden><label class="check"><input id="familyAllowance" type="checkbox"><span>Verified entitlement to the section 40(a) child-allowance condition.</span></label>${verify('familyAllowanceVerified','I established this statutory allowance condition, rather than deriving it from a casual child-age label or the guide’s age typo.')}</div><label class="check"><input id="familyRemarried" type="checkbox"><span>Trace the documented former-spouse maintenance / remarriage component under 40A.</span></label><div id="familyRemarriedFields" class="family-condition" hidden>${verify('familyRemarriageVerified','Actual divorce and marriage to another spouse, with the full-year stable status required by this illustration, are verified.')}${verify('familySupportVerified','The actual qualifying payment is former-spouse maintenance, not merely child support; the claimant/allocation is verified.')}${verify('familyJudgmentVerified','For this documented case I hold the relevant judgment and changes. Current payroll 101 instructions request that record; unresolved annual evidence uses the workflow.')}<p class="field-help">One selected point, not one per paying partner. Child maintenance under 40(b) follows a different rule.</p></div><label class="check"><input id="familyYouth" type="checkbox"><span>Trace my own unmarried youth component under 40B.</span></label><div id="familyYouthFields" class="family-condition" hidden>${input('familyBirthYear','Actual birth year',2010,2026)}${verify('familyYouthVerified','The own unmarried youth scope, birth year and actual annual entitlement are verified; no spouse/minor allocation is assumed.')}<p class="field-help">Turns 16 or 17 in the selected tax year: one annual point. Turns 18: no youth point in this category, even for employment before the birthday. Months worked do not prorate this component.</p></div>${input('familyTaxAvailable','Separately established tax available for these components · ₪',0)}${verify('familyScope','This is a full-year resident, stable-status selected component case. Actual assessment and all credit conditions were established; no unresolved partial-year marriage or other allocation is included.')}${verify('familyRecords','I checked the actual records and this year’s entitlement. No eligibility is inferred merely from a profile label.')}${verify('familyAllocation','Each selected component is claimed once. Section 37 is not repeated through 38/39, and these points are excluded from any annual point calendar that receives them separately.')}<div class="inline-actions"><button type="submit" class="button primary">Trace family components →</button><button type="reset" class="subtle">Reset family components</button></div><p id="familyCreditStatus" role="status"></p></form><section id="familyCreditResult" class="finance-result" hidden aria-live="polite"></section></details><details class="finance-box" id="familyCalendarDetails"><summary><strong>2 / Section 41: the actual part-year marriage calendar</strong></summary><p>For a nonregistered spouse married for part of the year, this rule specifies different point baskets before and during marriage. It does not tell you to multiply annual points by months worked.</p><form id="familyCalendarForm"><label>Tax year<select id="familyCalendarYear"><option value="2026">2026</option><option value="2025">2025</option><option value="2024">2024</option></select></label><div class="finance-two"><label>Unmarried-period section 34 points<select id="familyUnmarriedResident"><option value="2">2 · verified resident component</option><option value="0">0 · not selected</option></select></label><label>Unmarried-period section 36 points<select id="familyUnmarriedTravel"><option value="0.25">0.25 · verified travel component</option><option value="0">0 · not selected</option></select></label>${input('familyUnmarriedChildren','Verified unmarried-period 40(b) point total',0,50)}<label>Unmarried-period 40B youth component<select id="familyUnmarriedYouth"><option value="0">0 · not selected</option><option value="1">1 · separately established entitlement</option></select></label></div>${input('familyMarriedPoints','Verified section 66 point basket for married months',2.25,50)}<div class="family-month-inputs">${months.map((m,i)=>`<label>${m}<select data-family-month="${i}"><option value="unmarried">Unmarried</option><option value="married">Married</option></select></label>`).join('')}</div>${verify('familyCalendarPerson','The claimant is actually the nonregistered spouse and this is a resolved part-year marriage case under 41.')}${verify('familyCalendarComponents','I established each legal point basket, including the actual 66 rules and any relevant child/youth conditions. This is not both spouses’ combined point total.')}${verify('familyCalendarMonths','Each month’s actual legal treatment, including any wedding/divorce/reunion month, was established externally. MAS applies no invented day or partial-month rule.')}${verify('familyCalendarScope','Full-year resident; only the specified 41 groups are traced. Other credits, female 36A treatment and mixed family entitlements require separate reconciliation before final annual use.')}<div class="inline-actions"><button type="submit" class="button primary">Build the section 41 calendar →</button><button type="reset" class="subtle">Reset marriage calendar</button></div><p id="familyCalendarStatus" role="status"></p></form><section id="familyCalendarResult" class="finance-result" hidden aria-live="polite"></section></details><details class="finance-box"><summary><strong>3 / Registered-spouse income tests</strong></summary><p>Choose the route shown by your records. Each route uses a different comparison and reference year.</p><form id="familyRegistrationForm"><label>Which route applies?<select id="familyRegistrationRoute"><option value="joint-choice">Couple’s joint choice · §64B(b)</option><option value="officer-designation">Officer designation · §64B(a) and (c)</option><option value="elected-spouse-review">Review of an elected spouse · §64B(d)(2)</option></select></label><div class="finance-two">${input('familyTargetYear','Target tax year',2027,2035)}<div id="familyNoticeYearField">${input('familyNoticeYear','Year of the couple’s written notice',2026,2034)}</div>${input('familyChosenIncome','Candidate or elected spouse’s relevant income (₪)',25000)}${input('familyPartnerIncome','Other spouse’s relevant income (₪)',100000)}</div><p class="field-help" id="familyRegistrationIncomeText"></p>${verify('familyRegistrationIncome','I verified both income amounts and the income year required for this route.')}${verify('familyRegistrationRecords','I verified the route in the couple’s records and any existing election or officer notice.')}<button type="submit" class="button secondary">Compare the income figures →</button><p id="familyRegistrationStatus" role="status"></p></form><p class="field-help">An officer-initiated change outside file opening can have its own response process. The Tax Authority’s February 2023 guidance describes a 45-day period from the date on the letter for a current-year change, and a later-of rule for a next-year change. Check the actual letter and instructions.</p><p><a href="./legal/evidence/followup-worker-family-officer2023.pdf#page=1" target="_blank" rel="noopener">Tax Authority instructions on officer-initiated changes &#8599;</a> · <a href="https://www.gov.il/he/service/itc4435" target="_blank" rel="noopener">Joint-choice form 4435 &#8599;</a></p><section id="familyRegistrationResult" class="finance-result" hidden aria-live="polite"></section>${noticeDateWorksheet}</details><details class="finance-box" open><summary><strong>4 / Prepare the actual family-assessment route</strong></summary><form id="familyPreparationForm"><label for="familyPreparationRoute">What needs to be resolved?</label><select id="familyPreparationRoute"><option value="registered">Registered-spouse choice / continuity</option><option value="independent">Separate personal-exertion calculation</option><option value="shared">Shared business or agricultural source</option><option value="property">Premarriage or inherited property</option><option value="marriage">Marriage / reunion-year filing</option><option value="separation">Married but living apart</option><option value="rights">Both spouses’ reporting, notices and rights</option></select>${verify('familyPreparationRecords','I will use the actual family, source, ownership and decision records. This checklist determines no status, election or deadline.')}<button type="submit" class="button secondary">Build my evidence route →</button><p id="familyPreparationStatus" role="status"></p></form><div id="familyPreparationResult"></div><div class="inline-actions"><a href="#forms/family">Find 4435 / 4430 / 4440 →</a><a href="#year-end/reconcile">Return to annual ledger →</a><a href="#year-end/procedure">Notice / objection route →</a></div></details>${sharedSourceWorksheet}${familyIncomeWorksheet}${childIncomeWorksheet}${spouseProceedingWorksheet}<details class="finance-box"><summary>Inspect primary sources and known wording differences</summary><p>Direct 37–41 and 64B–67 were compared with official-hosted Ordinance PDF pages 43–45 and 66–68. The Tax Authority’s 2024 and 2025 annual guides explain the assessment and credit components; the January 2026 electronic 101 instructions verify payroll documents and youth birth-year treatment. These bounded checks do not complete every regulation, amendment, court interpretation or personal assessment.</p><p>38(b) in the enacted 1992 Gazette and both captured law copies literally refers to excluding the registered spouse’s income; the detailed official guide instead excludes the low-income nonregistered spouse. The text presented for final readings in 1992 also excluded the nonregistered spouse. Both readings are available for comparison at or below the income threshold. Its short summary says “does not reach” the threshold, while the operative law/detailed guide include equality. The guide also prints an age-9/19 inconsistency; this worksheet requires actual 40(a) entitlement rather than inferring it from that text.</p><p>Separate reports are not automatically separate calculations. The complete favorable-family comparison requires actual source and credit allocation; adding two standalone salary results is insufficient. No family optimum, registered spouse, medical condition, marriage status or final liability is certified.</p><div class="inline-actions"><a href="https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=66" target="_blank" rel="noopener">2025 Tax Authority guide ↗</a><a href="./legal/evidence/deposit-annual2025.pdf#page=95" target="_blank" rel="noopener">2025 part-year marriage table &#8599;</a><a href="./legal/evidence/followup-costs-registryguide2024.pdf#page=63" target="_blank" rel="noopener">2024 credit values and Form 1301 ↗</a><a href="./legal/evidence/followup-costs-registryguide2024.pdf#page=92" target="_blank" rel="noopener">2024 part-year marriage rule ↗</a><a href="https://www.gov.il/BlobFolder/service/itc-application-for-electronic-101/ar/IncomeTax_employers-info-120126-1.pdf#page=16" target="_blank" rel="noopener">Official 2026 Form 101 instructions ↗</a><a href="./legal/income-tax-ordinance-btl.pdf#page=43" target="_blank" rel="noopener">Official-hosted law ↗</a><a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_66">Read 66 →</a></div></details></div>`;
 $('annualEstimator').before(e);
 for(const [id,which]of [['familyCreditForm','credit'],['familyCalendarForm','calendar'],['familyRegistrationForm','registration'],['familyPreparationForm','preparation']]){
  $(id).addEventListener('input',event=>{if(event.target.type!=='checkbox'||['familyAdd37','familyAllowance','familyRemarried','familyYouth'].includes(event.target.id))unconfirm(id);sync();clear(which);});
  $(id).addEventListener('reset',()=>{clear(which);setTimeout(()=>{sync();unconfirm(id);},0);});
 }
 $('familyCreditForm').addEventListener('submit',event=>{event.preventDefault();try{renderCredit(familyCredits(creditParams()));}catch(error){clear('credit');$('familyCreditStatus').textContent=error.message;}});
 $('familyCalendarForm').addEventListener('submit',event=>{event.preventDefault();try{renderCalendar(marriageCalendar(calendarParams()));}catch(error){clear('calendar');$('familyCalendarStatus').textContent=error.message;}});
 $('familyRegistrationForm').addEventListener('submit',event=>{
  event.preventDefault();
  try{
   registration=registeredSpouseTrace({route:$('familyRegistrationRoute').value,year:n('familyTargetYear'),
    noticeYear:n('familyNoticeYear'),selectedIncome:n('familyChosenIncome'),otherIncome:n('familyPartnerIncome'),
    recordsVerified:check('familyRegistrationRecords'),incomeDefinitionVerified:check('familyRegistrationIncome')});
   const r=registration;
   const heading=r.neitherHasIncome?'Neither spouse has taxable income in the reference year.':r.meetsArithmeticTest?'The income meets the comparison.':'The income falls outside the comparison.';
   const officer=r.route==='officer-designation',review=r.route==='elected-spouse-review';
   const test=officer?'more than half of combined taxable income':review?'less than 25% of the other spouse’s income':'at least 25% of the other spouse’s income';
   const threshold=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',maximumFractionDigits:4}).format(r.threshold);
   $('familyRegistrationResult').hidden=false;
   $('familyRegistrationResult').innerHTML=`<h4>${heading}</h4><p>Target year ${r.year}. Use income from ${r.incomeEvidenceYear}.</p>
    <p>${r.neitherHasIncome?'Section 64B(c) allows the assessing officer to designate either spouse.':'Compare '+fmt(r.selectedIncome)+' with '+threshold+'. This route requires '+test+'.'}</p>
    <p>The worksheet reports the income test. The actual notice, continuity and the assessing officer’s decision still govern the registration.</p><button type="button" class="subtle" data-family-download="registration">↓ Download comparison</button>`;
   $('familyRegistrationStatus').textContent='Income comparison complete.';focusResult('familyRegistrationResult');
  }catch(error){clear('registration');$('familyRegistrationStatus').textContent=error.message;}
 });
 $('familyPreparationForm').addEventListener('submit',event=>{event.preventDefault();try{preparation=familyPreparation({route:$('familyPreparationRoute').value,recordsVerified:check('familyPreparationRecords')});$('familyPreparationResult').innerHTML=`<ol class="care-evidence">${preparation.steps.map((t,i)=>`<li><label class="check"><input type="checkbox" data-family-ready="${i}"><span>${t}</span></label></li>`).join('')}</ol><button type="button" class="subtle" data-family-download="preparation">↓ Download evidence route</button>`;$('familyPreparationStatus').textContent='Evidence route built. Nothing is submitted or elected.';}catch(error){clear('preparation');$('familyPreparationStatus').textContent=error.message;}});
 e.addEventListener('click',event=>{const ex=event.target.closest('[data-family-example]');if(ex){if(ex.dataset.familyExample==='calendar')$('familyCalendarDetails').open=true;example(ex.dataset.familyExample);}const button=event.target.closest('[data-family-download]');if(button){const kind=button.dataset.familyDownload,r={credit,calendar,registration,preparation}[kind];if(!r)return;const rows=[['MAS family worksheet','Selected components and evidence only; no status, assessment, election or refund certification']],flatten=(o,path='')=>{for(const[k,v]of Object.entries(o)){const key=path?path+'.'+k:k;if(v&&typeof v==='object')flatten(v,key);else rows.push([key,v===null?'Not determined':String(v)]);}};flatten(r);if(kind==='calendar'||kind==='credit')rows.push(['Tax Authority annual guide',`https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-${r.year===2024?2024:2025}.pdf${r.year===2024?(kind==='calendar'?'#page=92':'#page=63'):''}`]);if(kind==='preparation')for(const input of document.querySelectorAll('[data-family-ready]'))rows.push(['Evidence item '+(Number(input.dataset.familyReady)+1),input.checked?'Prepared':'To verify']);const url=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=`MAS-family-${kind}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}});
 bindNoticeDateWorksheet();
 bindSharedSourceWorksheet();
 bindFamilyIncomeWorksheet();
 bindChildIncomeWorksheet();
 bindSpouseProceedingWorksheet();
 sync();clear('credit');clear('calendar');
}
export function getSelectedFamilyInputs(){return credit?.annualImportEligible?structuredClone(credit.sourceInputs):null;}
export function getSelectedMarriageInputs(){return calendar?structuredClone(calendar.sourceInputs):null;}
