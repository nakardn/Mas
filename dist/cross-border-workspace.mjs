import {downloadBlob} from './localized-download.mjs';
import {CROSS_BORDER_ROUTES,PAYMENT_TYPES,holdingShareCredit,publicEmployerSource,establishmentSource,reconcileWorkPay,RESIDENCY_YEARS,residencyDayTests,residencyTravelDays,foreignResidenceReview,RESIDENCY_CIRCULAR,RESIDENCY_AMENDMENT,RESIDENCY_REGULATIONS,RESIDENCY_REGULATION_CASES,RESIDENCY_TREATIES,MUTUAL_AGREEMENT_GUIDE,TREATY_DIRECTORY,MUTUAL_AGREEMENT_CHECKLIST,MUTUAL_AGREEMENT_FOLLOWUP,MUTUAL_AGREEMENT_MLI_SOURCES,MUTUAL_AGREEMENT_MLI_CHECKS,COMPANY_RESIDENCE_FACTS,COMPANY_RESIDENCE_OUTCOMES,companyResidenceReview,COMPANY_RESIDENCE_TREATIES} from './cross-border.mjs';
import {csv} from './exports.mjs';
import {mutualAgreementTiming,overseasAssignmentReference,shippingReassessmentReference} from './cross-border.mjs';
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const GUIDE='https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf',LETTER='https://www.gov.il/BlobFolder/reports/pa161225-2/he/public_announcment_pa161225-2.pdf',FORM='https://www.gov.il/BlobFolder/reports/pa161225-2/he/public_announcment_pa161225-2-2.pdf';
const ASSIGNMENT_DATE_NOTES={
 before:'Your recorded end date falls before the reference. If your employer sent you abroad, check whether the Director issued a shorter-period approval under the security exception.',
 on:'Your recorded end date matches the reference. The 2018 payroll guide describes the amended rule as “more than eight months”. The 2025 return guide says “at least eight”. Confirm how the rule counts your actual period before relying on special treatment.',
 after:'Your recorded end date falls after the reference. Check that your employment qualifies, including your residence, employer category and whether the work period was continuous.'
};
let current=null;
let travelTotalsApplied=false;
function download(name,rows){const u=URL.createObjectURL(downloadBlob([csv(rows.map(row=>row.map(v=>typeof v==='number'?String(v):v)))],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function clear(){current=null;$('holdingCreditResult').hidden=true;$('holdingCreditPlaceholder').hidden=false;$('holdingCreditStatus').textContent='Edits clear the result, confirmations and download. Verify the scope and records before calculating.';}
function payment(){const p=PAYMENT_TYPES.find(p=>p.code===$('foreignPaymentType').value);$('foreignPaymentEvidence').textContent=p.evidence;$('foreignPaymentChecks').querySelectorAll('input').forEach(x=>x.checked=false);$('foreignPaymentProgress').textContent='0 of 3 declaration conditions reviewed';}
function showPublicEmployerSource(){
 const result=publicEmployerSource($('publicEmployerListed').value,$('publicEmployerResidentAtStart').value);
 $('publicEmployerResult').textContent={
  israel:'Section 4א(b)(1) treats the covered employment income or pension as sourced in Israel on these facts.',
  ordinary:'This exception does not apply on these facts. Check the ordinary source rule for the income category and any other applicable exception.',
  pending:'Confirm the employer category and tax residence at the start of this employment relationship.'
 }[result];
 showEstablishmentSource(result);
}
function showEstablishmentSource(employerSource){
 const result=establishmentSource($('establishmentCategory').value,$('establishmentPayer').value,$('establishmentExpense').value,employerSource);
 $('establishmentResult').textContent={
  israel:'Israeli-source under the selected domestic rules.',
  foreign:'Foreign-source under the selected domestic rules.',
  pending:'Establish the payer’s tax residence and which permanent establishment, if any, bears the expense.',
  'outside-scope':'Choose a covered payment category. Wages, rent on tangible property and dividends use other source rules.',
  'pension-review':'Check the listed-employer conditions above before relying on this pension source result.',
  overlap:'The listed-employer and permanent-establishment provisions point to different locations. Review their interaction for this payment.'
 }[result];
}
function readResidencyDays(){
 return residencyDayTests(RESIDENCY_YEARS.map(([year])=>$('residencyDays'+year).value));
}
function showResidencyDays(){
 const {days,total,single,combined}=readResidencyDays();
 const outcome=value=>value===null?'Awaiting valid day counts':value?'Threshold met':'Threshold not met';
 $('residencySingle').textContent=outcome(single);
 $('residencyCombined').textContent=outcome(combined);
 $('residencyTotal').textContent=total===null?'Three-year total pending':total+' days across all three years';
 const summary=single||combined?'At least one day-count presumption applies on these entries.':
  single===false&&combined===false?'Neither day-count test is met on these entries. Review your center of life.':
  'Add valid day counts to finish checking both tests.';
 $('residencyConclusion').textContent=summary;
 for(const [i,[year,max]] of RESIDENCY_YEARS.entries()){
  const input=$('residencyDays'+year);
  input.setAttribute('aria-invalid',String((input.value!==''||input.validity.badInput)&&days[i]===null));
  $('residencyHelp'+year).textContent=(days[i]===null&&input.getAttribute('aria-invalid')==='true'?'Enter a whole number from 0 to ':'0–')+max+' days';
 }
}
function updateTravelDays(){
 const rows=[...$('residencyStayRows').children];
 const result=residencyTravelDays(rows.map(row=>[...row.querySelectorAll('input')].map(input=>input.value)));
 for(const [i,row] of rows.entries()){
  row.querySelector('legend').textContent='Stay '+(i+1);
  row.querySelector('.residency-row-error').textContent=result.issues.find(issue=>issue.index===i)?.message??'';
 }
 const ready=rows.length>0&&result.issues.length===0;
 $('residencyTravelStatus').textContent=!rows.length?'Add a stay to count dates from your records.':
  !ready?'Complete or remove the flagged stays to see totals.':
  RESIDENCY_YEARS.map(([year],i)=>year+' · '+result.counts[i]+' days').join('   |   ');
 $('residencyUseTravel').disabled=!ready;
 return ready?result.counts:null;
}
function travelRecordsChanged(){
 if(travelTotalsApplied){
  travelTotalsApplied=false;
  for(const [year] of RESIDENCY_YEARS)$('residencyDays'+year).value='';
  showResidencyDays();
  $('residencyImportedNote').textContent='Travel records changed. Copy the updated totals when ready.';
 }
 updateTravelDays();
}
function addResidencyStay(){
 const row=document.createElement('fieldset');
 row.className='border-stay';
 row.innerHTML='<legend>Stay</legend><div class="dp-grid"><label>First date in Israel<input type="date"></label><label>Last date in Israel<input type="date"></label></div><p class="residency-row-error field-help"></p><button type="button" class="text-button">Remove stay</button>';
 $('residencyStayRows').append(row);
 row.addEventListener('input',travelRecordsChanged);
 row.querySelector('button').addEventListener('click',()=>{
  row.remove();
  travelRecordsChanged();
  $('residencyAddStay').focus();
 });
 travelRecordsChanged();
 row.querySelector('input').focus();
}
function readForeignResidence(){
 return foreignResidenceReview(Number($('foreignResidenceYear').value),
  [0,1].map(i=>$('foreignResidenceIsrael'+i).value),
  [0,1].map(i=>$('foreignResidenceCenter'+i).value));
}
const foreignResidenceMessages={
 pending:'Review the day counts and center-of-life evidence for all four years.',
 'not-met':'At least one condition of this four-year route is not met. Review the ordinary center-of-life rule separately.',
 met:'The supplied facts meet all four conditions. Verify the evidence, applicable rules and any actual change-of-residence date.'
};
function showForeignResidence(){
 const review=readForeignResidence();
 $('foreignResidenceFields').hidden=!review;
 $('foreignResidenceStatus').textContent=review?foreignResidenceMessages[review.result]:'Enter a starting tax year from 2007 through 2025.';
 if(!review)return;
 review.years.forEach((year,i)=>{$('foreignResidenceLabel'+i).textContent=String(year);});
 review.abroad.forEach((days,i)=>{
  $('foreignResidenceIsrael'+i).max=review.calendarDays[i];
  $('foreignResidenceOutside'+i).textContent=days===null?'Enter 0–'+review.calendarDays[i]+' days in Israel.':days+' full days outside Israel · '+(review.checks[i]?'183-day condition met':'183-day condition not met');
 });
}
function foreignResidenceExport(){
 const review=readForeignResidence();
 if(!review)return [];
 const centerLabels={abroad:'Outside Israel',israel:'Israel','':'Unresolved'};
 return [
  ['Four-year foreign-residence route · starting tax year',review.years[0]],
  ...review.years.slice(0,2).map((year,i)=>[year,'Full days outside Israel',review.abroad[i]??'Pending']),
  ...review.years.slice(2).map((year,i)=>[year,'Center of life supplied',centerLabels[$('foreignResidenceCenter'+i).value]]),
  ['Four-year route',foreignResidenceMessages[review.result]],
  ['Tax Authority Circular 1/2011',RESIDENCY_CIRCULAR],
  ['Amendment 168',RESIDENCY_AMENDMENT]
 ];
}
function residencyRegulationCase(){
 return RESIDENCY_REGULATION_CASES.find(item=>item.rule===$('residencyRegulationCase').value);
}
function showResidencyRegulation(){
 const item=residencyRegulationCase();
 $('residencyRegulationEvidence').textContent=item?.evidence??'Choose a situation to see what to verify.';
 $('residencyRegulationPublic').hidden=!item?.rule.startsWith('2');
 $('residencyRegulationTemporary').hidden=!item?.rule.startsWith('3');
}
function selectedResidencyTreaty(){
 return RESIDENCY_TREATIES[$('residencyTreaty').value];
}
function showResidencyTreaty(){
 const treaty=selectedResidencyTreaty();
 $('residencyTreatyDetails').hidden=!treaty;
 if(!treaty)return;
 for(const key of ['threshold','home','later','note'])$('residencyTreaty-'+key).textContent=treaty[key];
 $('residencyTreatyArticle').textContent=treaty.article+' · Read the agreement';
 $('residencyTreatyArticle').href=treaty.url;
}
function selectedMutualAgreementFollowup(){
 return MUTUAL_AGREEMENT_FOLLOWUP[$('mutualAgreementFollowup').value];
}
function readMutualAgreementTiming(){
 return mutualAgreementTiming({
  rule:$('mapTimingRule').value,noticeDate:$('mapNoticeDate').value,
  periodMonths:$('mapPeriodMonths').value,filingDate:$('mapFilingDate').value,
  confirmed:$('mapTimingConfirmed').checked,
 });
}
function showMutualAgreementTiming(){
 const treaty=$('mapTimingRule').value==='treaty';
 $('mapPeriodField').hidden=!treaty;
 $('mapPeriodMonths').disabled=!treaty;
 const result=readMutualAgreementTiming();
 const messages={verify:'Confirm the operative treaty wording and the date the relevant action first came to your attention.',period:'Enter the verified period as a positive whole number of months.',notice:'Enter a valid first-notification date.'};
 const comparisons={before:'The entered filing date is before that reference.',on:'The entered filing date falls on that reference. Check the applicable last-day rule.',after:'The entered filing date is after that reference.',invalid:'Check the entered filing date.'};
 const label=result.rule==='treaty'?'Treaty-period calendar reference':'Three-year reasonable-time reference under the Israeli circular';
 $('mapTimingResult').textContent=result.status==='reference'?[label+' · '+result.reference,comparisons[result.comparison]].filter(Boolean).join('. '):messages[result.status];
}
function mutualAgreementExportRows(){
 const step=selectedMutualAgreementFollowup();
 const timing=readMutualAgreementTiming();
 return [
  ...MUTUAL_AGREEMENT_CHECKLIST.map(([label,reference,detail],i)=>[label,$('mutualAgreementChecklist').querySelectorAll('input')[i].checked?'Reviewed':'Not reviewed',reference,detail]),
  ...MUTUAL_AGREEMENT_MLI_CHECKS.map(([label,detail],i)=>['MLI · '+label,$('mutualAgreementMliChecks').querySelectorAll('input')[i].checked?'Reviewed':'Not reviewed',detail]),
  ...MUTUAL_AGREEMENT_MLI_SOURCES,
  ...(timing.status==='reference'?[[timing.rule==='treaty'?'Treaty-period calendar reference':'Israeli circular · reasonable-time reference',timing.reference,timing.comparison??'',MUTUAL_AGREEMENT_GUIDE+'#page=5']]:[]),
  ...(step?[[step.title,step.reference,step.action,MUTUAL_AGREEMENT_GUIDE+'#page='+step.page]]:[])
 ];
}
function showMutualAgreementFollowup(){
 const step=selectedMutualAgreementFollowup();
 $('mutualAgreementFollowupAction').textContent=step?.action??'Choose the latest notice or decision to review the next step.';
 const link=$('mutualAgreementFollowupSource');
 link.hidden=!step;
 if(!step)return;
 link.textContent='Read Circular 1/2023 · '+step.reference;
 link.href=MUTUAL_AGREEMENT_GUIDE+'#page='+step.page;
}
function readCompanyResidence(){
 return Object.fromEntries(COMPANY_RESIDENCE_FACTS.map(([key])=>[key,$('companyResidence-'+key).value]));
}
function showCompanyResidence(){
 const facts=readCompanyResidence();
 $('companyResidence-management').closest('label').hidden=facts.incorporation!=='no';
 $('companyResidenceException').hidden=facts.incorporation!=='no'||facts.management!=='yes';
 $('companyResidenceResult').textContent=COMPANY_RESIDENCE_OUTCOMES[companyResidenceReview(facts)];
}
function showCompanyResidenceTreaty(){
 const treaty=COMPANY_RESIDENCE_TREATIES[$('companyResidenceTreaty').value];
 $('companyResidenceTreatyDetails').hidden=!treaty;
 if(!treaty)return;
 $('companyResidenceTreatyProcess').textContent=treaty.process;
 $('companyResidenceTreatyPending').textContent=treaty.pending;
 $('companyResidenceTreatySource').href=treaty.url;
 $('companyResidenceTreatySource').textContent=treaty.article+' · Read the treaty';
}
function companyResidenceExportRows(){
 const treaty=COMPANY_RESIDENCE_TREATIES[$('companyResidenceTreaty').value];
 const facts=readCompanyResidence();
 const visibleFacts=COMPANY_RESIDENCE_FACTS.filter(([key])=>!$('companyResidence-'+key).closest('[hidden]'));
 const labels={yes:'Yes',no:'No','':'Unverified'};
 return [...visibleFacts.map(([key,label])=>[label,labels[facts[key]]]),['Domestic residence review',COMPANY_RESIDENCE_OUTCOMES[companyResidenceReview(facts)]],
  ...(treaty?[[treaty.name,treaty.article,treaty.url],['Treaty process',treaty.process],['Before agreement',treaty.pending]]:[])];
}
function residencyExportRows(){
 const treaty=selectedResidencyTreaty();
 const regulation=residencyRegulationCase();
 const {days,total,single,combined}=readResidencyDays();
 const display=value=>value===null?'Pending valid count':value?'Met':'Below threshold';
 return [
  ...RESIDENCY_YEARS.map(([year],i)=>['Days in Israel in '+year,days[i]??'Pending valid count']),
  ['2023–2025 total',total??'Pending valid count'],
  ['2025 ≥ 183 days',display(single)],
  ['2025 ≥ 30 days and 2023–2025 total ≥ 425 days',display(combined)],
  ['Scope','Rebuttable day tests. Tax residency depends on the applicable rules and facts.'],
  ...foreignResidenceExport(),
  ...(treaty?[['Treaty residence evidence guide',treaty.name,treaty.article,treaty.url],...[treaty.threshold,treaty.home,treaty.later,treaty.note].map(step=>['Treaty review',step])]:[]),
  ...(regulation?[['Special residency review',regulation.rule,regulation.label,regulation.evidence],['2006 Regulations',RESIDENCY_REGULATIONS]]:[])
 ];
}
function readWorkPay(){
 return reconcileWorkPay(...['workPayTotal','workPayIsrael','workPayAbroad'].map(id=>$(id).value));
}
function showWorkPay(){
 const amounts=readWorkPay();
 const result=$('workPayResult');
 if(!amounts){
  result.textContent='Enter all three amounts in shekels, using up to two decimal places.';
  return;
 }
 const remaining=amounts.remainingCents;
 result.textContent=remaining>0?'Still to reconcile: '+fmt(remaining/100):
  remaining<0?'Entered allocations exceed total pay by '+fmt(-remaining/100)+'. Check for duplicate entries.':
  'The entered amounts add up to '+fmt(amounts.totalCents/100)+'.';
}
export function setCrossBorderRoute(id='overseas'){if(!Object.hasOwn(CROSS_BORDER_ROUTES,id))id='overseas';$('crossBorderRoute').value=id;const t=CROSS_BORDER_ROUTES[id];$('crossBorderTag').textContent=t.tag;$('crossBorderRouteTitle').textContent=t.title;$('crossBorderSummary').textContent=t.summary;$('crossBorderChecks').innerHTML=t.checks.map((s,i)=>`<label class="check"><input type="checkbox" data-border-check="${i}"><span>${s}</span></label>`).join('');$('crossBorderNext').textContent=t.next;$('crossBorderSources').replaceChildren(...(t.sources??[]).map(([label,url])=>{const link=document.createElement('a');link.textContent=label;link.href=url;return link;}));$('crossBorderLaw').href='#ordinance/'+encodeURIComponent('סעיף_'+t.section);$('crossBorderProgress').textContent='0 of 3 evidence checkpoints reviewed';$('holdingCreditArea').hidden=id!=='holding';$('foreignPaymentArea').hidden=id!=='nonresident';$('publicEmployerSource').hidden=id!=='source';$('residencyDayArea').hidden=id!=='residence';$('mutualAgreementArea').hidden=id!=='mutual-agreement';$('companyResidenceArea').hidden=id!=='company-residence';$('overseasAssignmentArea').hidden=id!=='overseas';$('shippingReassessmentArea').hidden=id!=='shipping';}
function calculate(){const r=holdingShareCredit({year:2026,priorTax:Number($('holdingPriorTax').value),indexMultiplier:Number($('holdingIndex').value),saleTax:Number($('holdingSaleTax').value),recordsVerified:$('holdingRecords').checked,singleCohortVerified:$('holdingCohort').checked});current=r;const scale=Math.max(r.adjustedPriorTax,r.saleTax,1);$('holdingCreditResult').innerHTML=`<span class="eyebrow">2026 / ONE VERIFIED COHORT</span><h4>The credit stops at the supplied sale tax.</h4><strong class="border-amount">${fmt(r.credit)}</strong><p>Modeled credit component under §67I</p><div class="border-credit-bar" role="img" aria-label="Adjusted eligible prior tax ${fmt(r.adjustedPriorTax)}, credit ${fmt(r.credit)}, unapplied amount ${fmt(r.unapplied)}, remaining supplied sale-tax component ${fmt(r.componentBalance)}"><i style="width:${r.credit/scale*100}%"></i><b style="width:${r.unapplied/scale*100}%"></b></div><p class="field-help">Green = credit; gold = eligible adjusted prior tax above the cap; pale = remaining supplied sale-tax component. The scale is the larger of adjusted prior tax and supplied sale tax.</p><dl class="border-values"><div><dt>Eligible prior tax × verified multiplier</dt><dd>${fmt(r.priorTax)} × ${r.indexMultiplier}</dd></div><div><dt>Adjusted prior tax</dt><dd>${fmt(r.adjustedPriorTax)}</dd></div><div><dt>Supplied tax on the sold share</dt><dd>${fmt(r.saleTax)}</dd></div><div><dt>Unapplied above this component’s cap</dt><dd>${fmt(r.unapplied)}</dd></div><div><dt>Remaining supplied sale-tax component</dt><dd>${fmt(r.componentBalance)}</dd></div></dl><p class="notice">The unapplied amount is not a computed refund or approved carry-forward. The remaining component is not final annual tax or an amount due. No capital gain, eligibility, index/date selection, additional tax, other credit or treaty is calculated.</p><div class="inline-actions"><button type="button" class="button secondary" id="holdingCreditDownload">↓ Download this component</button><a href="#ordinance/${encodeURIComponent('סעיף_67ט')}">Read the credit provision →</a></div>`;$('holdingCreditResult').hidden=false;$('holdingCreditPlaceholder').hidden=true;$('holdingCreditStatus').textContent='Component updated within the verified scope. A zero balance is not a completed return.';const h=$('holdingCreditResult').querySelector('h4');h.tabIndex=-1;h.focus({preventScroll:true});$('holdingCreditResult').scrollIntoView({behavior:'instant',block:'start'});}
export function bindCrossBorderWorkspace(){const e=document.createElement('details');e.id='crossBorderWorkspace';e.className='cross-border-workspace';e.innerHTML=`<summary><span><span class="eyebrow">ACROSS BORDERS / הכנסות מעבר לגבול</span><strong>Follow the person, the source and the payment.</strong><small>Overseas work, holding companies, nonresidents and special activities</small></span><span aria-hidden="true">＋</span></summary><div class="border-body"><h3 id="crossBorderTitle" tabindex="-1">One border. Several tax questions.</h3><p class="lead">Where you are, where income arises and who receives the payment are different questions. Choose a path and collect the evidence in the right order.</p><label for="crossBorderRoute">What are you preparing?</label><select id="crossBorderRoute">${Object.entries(CROSS_BORDER_ROUTES).map(([id,t])=>`<option value="${id}">${t.title}</option>`).join('')}</select><div class="border-flow" aria-label="Three separate questions"><div><small>01 / THE PERSON</small><strong>Residence & rights</strong></div><b aria-hidden="true">→</b><div><small>02 / THE INCOME</small><strong>Source & category</strong></div><b aria-hidden="true">→</b><div><small>03 / THE PROCEDURE</small><strong>Evidence & reporting</strong></div></div><article class="border-route"><span id="crossBorderTag" class="eyebrow"></span><h4 id="crossBorderRouteTitle"></h4><p id="crossBorderSummary"></p><div id="crossBorderChecks"></div><p id="crossBorderProgress" role="status" class="field-help"></p><p id="crossBorderNext" class="notice"></p><div id="crossBorderSources" class="inline-actions"></div><div class="inline-actions"><button id="crossBorderExport" type="button" class="button secondary">↓ Download preparation notes</button><a id="crossBorderLaw">Read the relevant provision →</a><a href="#forms/cross-border">Find official services →</a></div></article><section id="overseasAssignmentArea" hidden aria-labelledby="overseasAssignmentTitle">
 <h4 id="overseasAssignmentTitle">Compare an overseas assignment with eight months</h4>
 <p>Use the first and last work dates from your records for a single continuous assignment. If the work stopped and restarted, have the qualifying period checked before comparing dates.</p>
 <form id="overseasAssignmentForm">
  <label for="overseasStartedOn">First day of the assignment</label>
  <input id="overseasStartedOn" name="startedOn" type="date" required>
  <label for="overseasEndedOn">Last day of the assignment</label>
  <input id="overseasEndedOn" name="endedOn" type="date" required>
  <div class="inline-actions"><button class="button primary" type="submit">Compare dates →</button><button class="text-button" type="reset">Reset dates</button></div>
 </form>
 <p id="overseasAssignmentResult" class="notice" role="status" hidden></p>
 <p class="field-help">The comparison adds eight calendar months to the start date. If the target month has fewer days, it uses that month’s last day. Check how the applicable rule counts the actual period.</p>
</section><section id="shippingReassessmentArea" hidden aria-labelledby="shippingReassessmentTitle">
 <h4 id="shippingReassessmentTitle">Check the period for requesting a recalculation</h4>
 <p>If the officer assessed the year using a fair percentage under §73, you can request a recalculation on the §72 certificate basis. The six-year period starts at the end of the assessed tax year.</p>
 <form id="shippingReassessmentForm">
  <div class="dp-grid">
   <label>End of the assessed tax year<input name="periodEnd" type="date" required></label>
   <label>Date the request was filed · optional<input name="filedOn" type="date"></label>
  </div>
  <label class="check"><input name="assessedUnder73" type="checkbox" required><span>I checked that the assessment used a fair percentage of receipts under §73.</span></label>
  <button type="submit" class="button primary">Compare the dates</button>
 </form>
 <p id="shippingReassessmentResult" class="notice" role="status" hidden></p>
 <p class="field-help">Use the assessment and proof of filing. Check any applicable rules on counting the final day. A recalculation requires a certificate that satisfies §72.</p>
 <div class="inline-actions"><a href="#ordinance/סעיף_73">Read §73 →</a><a href="legal/income-tax-ordinance-btl.pdf#page=71">Read §§72–73 in the Ordinance ↗</a></div>
 </section><section id="residencyDayArea" hidden aria-labelledby="residencyDayTitle">
 <span class="eyebrow">2025 / DAYS IN ISRAEL</span>
 <h4 id="residencyDayTitle">Check both residency day tests</h4>
 <p>Count each calendar date you were in Israel, even for part of the day. If you arrived and left on the same date, count it once. Enter zero for a year with no days in Israel.</p>
 <div class="dp-grid">
 ${RESIDENCY_YEARS.map(([year,max])=>`<label for="residencyDays${year}">Days in Israel in ${year}<input id="residencyDays${year}" type="number" inputmode="numeric" min="0" max="${max}" step="1" aria-describedby="residencyHelp${year}"><span id="residencyHelp${year}" class="field-help">0–${max} days</span></label>`).join('')}
 </div>
 <p class="field-help" id="residencyImportedNote" role="status"></p>
 <details class="border-document" id="residencyTravel">
  <summary>Count days from entry and exit records</summary>
  <p>Add each uninterrupted stay in Israel using local calendar dates. Include both endpoints. For a stay that spans New Year, use the actual dates and MAS will allocate the days to the right year. Duplicate and overlapping dates count once.</p>
  <p><a href="https://www.gov.il/he/service/inquiry_of_exit_and_entery_from_israel" target="_blank" rel="noopener">Request your official entry and exit record</a></p>
  <div id="residencyStayRows"></div>
  <div class="inline-actions"><button type="button" class="button secondary" id="residencyAddStay">Add a stay</button><button type="button" class="button secondary" id="residencyUseTravel" disabled>Use these totals</button></div>
  <p id="residencyTravelStatus" class="field-help" role="status">Add a stay to count dates from your records.</p>
  <p class="field-help">Add every stay that overlaps 2023–2025 before using the totals. Check the result against your records. The preparation download includes year totals only.</p>
 </details>
 <div class="border-flow">
  <div><small>2025 ONLY</small><strong>183 days or more</strong><span id="residencySingle"></span></div>
  <b aria-hidden="true">or</b>
  <div><small>2025 + TWO PRECEDING YEARS</small><strong>30 days or more in 2025 and 425 or more across all three years</strong><span id="residencyCombined"></span></div>
 </div>
 <p id="residencyTotal" class="field-help"></p>
 <p id="residencyConclusion" class="notice" role="status"></p>
 <details class="border-document">
  <summary>Prepare a foreign-residency claim for the 2025 return</summary>
  <p>If you meet either day test and claim that your center of life was abroad, §131(a)(5ה) calls for a report of the facts supporting your claim and supporting documents if available. The Tax Authority lists Form 1348 with the 2025 individual return.</p>
  <p>The provision lists exceptions for the individual’s spouse and children, people covered by the final clause of §1(a)(4) of the resident definition, and foreign workers as defined in §48א. Check any separate reporting obligation for Israeli taxable income under §131(a)(4).</p>
  <p>Keep your travel records, addresses and housing documents, employment records, and evidence of family, financial and social ties. Form 1348 also asks about foreign tax residence and supporting certification.</p>
  <div class="inline-actions"><a href="#ordinance/${encodeURIComponent('סעיף_131')}">Read §131 in the ordinance</a><a href="#forms/cross-border">Find Form 1348 and the annual return</a></div>
 </details>
 <details class="border-document">
  <summary>Check the four-year route for foreign residence</summary>
  <p>Section 1 also provides a four-year route. Spend at least 183 days outside Israel in each of the first two calendar tax years. In each of the next two years, your center of life must be outside Israel. The ordinary center-of-life rule is also available on its own.</p>
  <p>The Tax Authority calculates days abroad as the days in the calendar year minus the dates spent wholly or partly in Israel. Arrival and departure dates count toward days in Israel. Use complete records for each year and assess where your life was actually centered.</p>
  <label for="foreignResidenceYear">First tax year to review (2007–2025)</label>
  <input id="foreignResidenceYear" type="number" min="2007" max="2025" step="1" inputmode="numeric" placeholder="2007–2025">
  <div id="foreignResidenceFields" hidden>
   <div class="dp-grid">
    ${[0,1].map(i=>`<label>Days in Israel · <span id="foreignResidenceLabel${i}"></span><input type="number" min="0" step="1" inputmode="numeric" id="foreignResidenceIsrael${i}" aria-describedby="foreignResidenceOutside${i}"><span class="field-help" id="foreignResidenceOutside${i}"></span></label>`).join('')}
    ${[0,1].map(i=>`<label>Verified center of life · <span id="foreignResidenceLabel${i+2}"></span><select id="foreignResidenceCenter${i}"><option value="">Unknown or year incomplete</option><option value="abroad">Outside Israel</option><option value="israel">Israel</option></select></label>`).join('')}
   </div>
  </div>
  <p class="notice" role="status" id="foreignResidenceStatus"></p>
  <p class="field-help">This worksheet models the four-year wording for starting years 2007–2025. For years still in progress, leave the relevant inputs blank. The statute uses at least 183 days. The circular’s discussion of the effective departure date also uses more-than-183 wording. Verify the actual change date separately, especially at exactly 183 days. Check special residency regulations, treaty residence and filing rules separately.</p>
  <div class="inline-actions"><a href="${RESIDENCY_CIRCULAR}#page=11">Tax Authority Circular 1/2011, §3.7</a><a href="${RESIDENCY_AMENDMENT}#page=1">Gazette · Amendment 168</a></div>
 </details>
 <details class="border-document">
  <summary>Check special residency rules for assignments, study or service</summary>
  <p>Regulations made under §1(a)(4) can change how the ordinary individual residency rules apply.</p>
  <label for="residencyRegulationCase">Which situation applies to you?</label>
  <select id="residencyRegulationCase"><option value="">Choose a situation</option>${RESIDENCY_REGULATION_CASES.map(({rule,label})=>`<option value="${rule}">${label}</option>`).join('')}</select>
  <p id="residencyRegulationPublic" hidden>Regulation 2 applies to someone who would otherwise be a nonresident. It treats the worker as an Israeli resident in the listed cases, subject to proving otherwise to the assessing officer’s satisfaction.</p>
  <p id="residencyRegulationTemporary" hidden>Regulation 3 requires all three starting facts. You would otherwise be an Israeli resident under §1(a)(1) or (2), you are outside the §35(d) new-immigrant definition, and you were a nonresident in each of the five preceding tax years. Then check your category below.</p>
  <p id="residencyRegulationEvidence" class="notice" role="status">Choose a situation to see what to verify.</p>
  <div class="inline-actions"><a href="${RESIDENCY_REGULATIONS}">2006 Regulations · Gazette issue 6475, pp. 708–709 (scan)</a><a href="${RESIDENCY_CIRCULAR}#page=13">Tax Authority circular · IDF service example</a><a href="#ordinance/${encodeURIComponent('סעיף_75א')}">Read §75א for journalists and athletes</a></div>
 </details>
<details class="border-document">
  <summary>Prepare for a tax-residency conflict between two countries</summary>
  <p>If both countries treat you as a resident, read the applicable treaty’s residence article for that period. Keep each country’s domestic position, tax year and supporting records. Treaty residence affects how the agreement applies.</p>
  <label for="residencyTreaty">Which treaty would you like to review?</label>
  <select id="residencyTreaty"><option value="">Choose a treaty example</option>${Object.entries(RESIDENCY_TREATIES).map(([id,treaty])=>`<option value="${id}">${treaty.name}</option>`).join('')}</select>
  <div id="residencyTreatyDetails" hidden>
   <ol>
    <li id="residencyTreaty-threshold"></li>
    <li id="residencyTreaty-home"></li>
    <li id="residencyTreaty-later"></li>
   </ol>
   <p id="residencyTreaty-note"></p>
   <a id="residencyTreatyArticle"></a>
  </div>
  <p>Keep records of available homes, family and economic ties, actual patterns of stay and citizenship or nationality as relevant. If there is a dispute, keep both countries’ notices and notification dates. Check the treaty’s mutual agreement process and applicable time limits, and track domestic objections and collection separately.</p>
  <div class="inline-actions"><a href="${TREATY_DIRECTORY}">Find the applicable treaty and amendments</a><a href="${MUTUAL_AGREEMENT_GUIDE}">Tax Authority Circular 1/2023 · mutual agreement procedure</a><a href="#year-end/cross-border/mutual-agreement">Prepare a mutual agreement request</a><a href="#ordinance/${encodeURIComponent('סעיף_196')}">Read §196 on double-tax arrangements</a></div>
 </details>
 </section><section id="mutualAgreementArea" class="border-document" hidden aria-labelledby="mutualAgreementTitle">
 <h4 id="mutualAgreementTitle">Gather what you need for a mutual agreement request</h4>
 <p>The checklist follows Tax Authority Circular 1/2023 for requests made to Israel. Check the actual treaty and any changes that apply to your period. The circular describes a reasonable-time approach if the treaty sets no limit, with a request within three years of the first notice treated as reasonable in that case.</p>
 <div id="mutualAgreementChecklist">${MUTUAL_AGREEMENT_CHECKLIST.map(([label,reference,detail])=>`<label class="check"><input type="checkbox"><span><strong>${label}</strong> ${detail} <small>${reference}</small></span></label>`).join('')}</div>
 <p class="field-help" role="status" id="mutualAgreementProgress">0 of 6 topics reviewed</p>
 <p>Check the full circular for filing channels, translations, requests involving more than two countries and follow-up. Tax collection may continue while a request is pending.</p>
 <div class="inline-actions"><a href="${MUTUAL_AGREEMENT_GUIDE}#page=6">Read the request instructions</a></div>
 <details>
  <summary>Compare filing with the treaty period</summary>
  <p>The first notification can be an initial assessment or a bank statement showing withheld tax. In some cases where both countries’ actions together produce the treaty issue, it is the first notification of the later action. Verify the triggering event for your own case.</p>
  <div id="mapTimingFields" class="dp-grid">
   <label>Verified timing rule<select id="mapTimingRule"><option value="">Choose the applicable rule</option><option value="treaty">Treaty sets a period in years or months</option><option value="reasonable-time">Operative treaty sets no period · request to Israel</option></select></label>
   <label id="mapPeriodField" hidden>Treaty period in months<input id="mapPeriodMonths" type="number" min="1" step="1" disabled></label>
   <label>Verified first-notification date<input id="mapNoticeDate" type="date"></label>
   <label>Actual or planned filing date (optional)<input id="mapFilingDate" type="date"></label>
   <label class="check"><input id="mapTimingConfirmed" type="checkbox"><span>I checked the operative treaty, applicable amendments and the actual triggering notice.</span></label>
  </div>
  <p class="notice" role="status" id="mapTimingResult">Confirm the operative treaty wording and the date the relevant action first came to your attention.</p>
  <p>Check the treaty’s counting rules and any last-day adjustment. For an Israeli request under a treaty with no operative period, the circular treats filing within three years as reasonable. Domestic objection and appeal periods run separately.</p>
  <div class="inline-actions"><a href="${MUTUAL_AGREEMENT_GUIDE}#page=5">Read the first-notification rule · §3.5</a><a href="#year-end/foreign-credit">Check Israel’s ordinary foreign-tax credit</a></div>
 </details>
 <details>
  <summary>Check whether the Multilateral Instrument changes your treaty</summary>
  <p>The Multilateral Instrument (MLI) modifies some bilateral tax treaties. Check the treaty pair and the specific provision before relying on a change.</p>
  <div id="mutualAgreementMliChecks">${MUTUAL_AGREEMENT_MLI_CHECKS.map(([label,detail])=>`<label class="check"><input type="checkbox"><span><strong>${label}</strong> ${detail}</span></label>`).join('')}</div>
  <div class="inline-actions">${MUTUAL_AGREEMENT_MLI_SOURCES.map(([label,url])=>`<a href="${url}">${label}</a>`).join('')}<a href="#ordinance/${encodeURIComponent('סעיף_198')}">Read §198 on implementing regulations</a></div>
 </details>
 <details id="mutualAgreementInformation">
  <summary>How the authorities may share information</summary>
  <p>Once a treaty has effect under §196, §197 allows information that must be disclosed under that treaty to go to an authorized official of the other country despite the secrecy duty in §234. Chapter Four’s rules still apply. Check the treaty and Circular §§5.3.19–5.3.23 for the declarations and information-sharing terms relevant to your request.</p>
  <a href="#ordinance/${encodeURIComponent('סעיף_197')}">Read §197 on treaty information exchange</a>
 </details>
 <details>
  <summary>What happens after filing</summary>
  <p>Israel’s competent authority can reject the request, address taxation in Israel, or seek agreement with the other authority. It gives a written outcome even if talks end without agreement. Keep the notice and independently track Israeli return, objection and appeal deadlines.</p>
  <label for="mutualAgreementFollowup">What did you receive?</label>
  <select id="mutualAgreementFollowup"><option value="">Choose a notice or decision</option>${Object.entries(MUTUAL_AGREEMENT_FOLLOWUP).map(([id,step])=>`<option value="${id}">${step.title}</option>`).join('')}</select>
  <p class="notice" role="status" id="mutualAgreementFollowupAction">Choose the latest notice or decision to review the next step.</p>
  <a id="mutualAgreementFollowupSource" hidden></a>
 </details>
 </section><section id="companyResidenceArea" class="border-document" hidden aria-labelledby="companyResidenceTitle">
 <h4 id="companyResidenceTitle">Check the domestic rules for a company</h4>
 <p>Look at who actually made decisions and where. Board minutes can show who deliberated and decided. Compare them with the underlying records, especially when another person had the authority or made the decisions in practice.</p>
 <div class="dp-grid">
  ${COMPANY_RESIDENCE_FACTS.slice(0,2).map(([key,label])=>`<label>${label}<select id="companyResidence-${key}"><option value="">Unverified</option><option value="yes">Yes</option><option value="no">No</option></select></label>`).join('')}
 </div>
 <fieldset id="companyResidenceException" class="border-stay" hidden>
  <legend>Newcomer exception under §1(b)(2)</legend>
  ${COMPANY_RESIDENCE_FACTS.slice(2).map(([key,label])=>`<label>${label}<select id="companyResidence-${key}"><option value="">Unverified</option><option value="yes">Yes</option><option value="no">No</option></select></label>`).join('')}
 </fieldset>
 <p class="notice" id="companyResidenceResult" role="status"></p>
 <a href="#ordinance/${encodeURIComponent('סעיף_14')}">Read §14 on qualifying individual status</a>
 <details class="border-document company-residence-treaty">
  <summary>Check what happens if both countries treat the company as a resident</summary>
  <p>Confirm the entity meets each country’s residence definition in the applicable treaty for the period. Keep the entity’s incorporation papers, records of where decisions were made, tax-residence evidence from both countries, and any competent authority decision.</p>
  <label for="companyResidenceTreaty">Treaty example</label>
  <select id="companyResidenceTreaty"><option value="">Choose a country</option>${Object.entries(COMPANY_RESIDENCE_TREATIES).map(([key,{name}])=>`<option value="${key}">${name}</option>`).join('')}</select>
  <div id="companyResidenceTreatyDetails" aria-live="polite" hidden>
   <p id="companyResidenceTreatyProcess"></p><p id="companyResidenceTreatyPending"></p>
   <a id="companyResidenceTreatySource"></a>
  </div>
  <div class="inline-actions"><a href="${TREATY_DIRECTORY}">Find the treaty and protocols for the relevant period</a><a href="#year-end/cross-border/mutual-agreement">Prepare a mutual agreement request</a></div>
 </details>
 </section><section id="publicEmployerSource" hidden>
 <h4>Check the listed-employer exception</h4>
 <p>Section 4א(b)(1) covers wages and the payments listed in §4א(a)(8), including pensions. It refers to the State of Israel, Israeli local authorities, the Jewish Agency, Keren Kayemeth LeIsrael (JNF), Keren Hayesod, government companies, and state authorities or corporations established by law.</p>
 <div class="dp-grid">
 <label>Is the actual employer a listed body?<select id="publicEmployerListed"><option value="unknown">Unverified</option><option value="yes">Yes</option><option value="no">No</option></select></label>
 <label>Were you an Israeli tax resident when employment with that body began?<select id="publicEmployerResidentAtStart"><option value="unknown">Unverified</option><option value="yes">Yes</option><option value="no">No</option></select></label>
 </div>
 <p id="publicEmployerResult" class="notice" role="status"></p>
 <p>Use the start of the employment relationship with that body. Check current residence and any treaty separately when determining tax.</p>
 <div class="inline-actions"><a href="./legal/income-tax-ordinance-btl.pdf#page=6">Read the listed bodies in §1</a><a href="./legal/income-tax-ordinance-btl.pdf#page=14">Read §4א(b)(1)</a></div>
 <details class="border-document"><summary>Check which permanent establishment bears a payment</summary>
 <p>A permanent establishment is a business presence that must be established under the applicable rules. For the payments below, the location of that establishment can override the payer’s residence if the payment is its expense.</p>
 <div class="dp-grid">
 <label>Payment category<select id="establishmentCategory"><option value="">Choose a category</option><option value="interest">Interest, discount or indexation</option><option value="intangibles">Royalties or other income from intangible assets</option><option value="pension">Pension or annuity under §4א(a)(8)</option></select></label>
 <label>Payer’s verified tax residence<select id="establishmentPayer"><option value="">Unverified</option><option value="israel">Israel</option><option value="abroad">Outside Israel</option></select></label>
 <label>Where is the permanent establishment that bears the expense?<select id="establishmentExpense"><option value="">Unverified</option><option value="israel">Israel</option><option value="abroad">Outside Israel</option><option value="none">Confirmed no permanent establishment bears it</option></select></label>
 </div>
 <p id="establishmentResult" class="notice" role="status"></p>
 <p>Use the actual expense records. Check treaty treatment and withholding separately.</p>
 <a href="./legal/income-tax-ordinance-btl.pdf#page=14">Read §4א(b)(2)</a>
 </details>
 <details class="border-document"><summary>Reconcile pay for work in more than one country</summary>
 <p>Use amounts you can support with payroll, contracts and dated work records. Add together the amounts attributed outside Israel for this check, and keep a country breakdown for reporting. Section 4א(c) authorizes allocation rules. A district court discussing the provision in an Eilat case recorded that no such rules had been made at the time.</p>
 <div class="dp-grid">
 <label>Total pay for the period (₪)<input id="workPayTotal" type="number" min="0" step="0.01" inputmode="decimal"></label>
 <label>Pay attributed to work in Israel (₪)<input id="workPayIsrael" type="number" min="0" step="0.01" inputmode="decimal"></label>
 <label>Pay attributed to work outside Israel (₪)<input id="workPayAbroad" type="number" min="0" step="0.01" inputmode="decimal"></label>
 </div>
 <p id="workPayResult" class="notice" role="status">Enter all three amounts to check the total.</p>
 <p>Reconcile any bonus, equity or other shared payment against the records for that payment. Review the allocation method and any treaty before using these amounts in a return.</p>
 <a href="./legal/evidence/followup-historical-worksource-eilat.pdf#page=10">Read the district court’s discussion</a>
 </details></section><section id="foreignPaymentArea" hidden><span class="eyebrow">2513/2 / BANK DECLARATION PREPARATION</span><h4>A listed payment still needs all the conditions.</h4><p>The letter dated 15 December 2025 expands the bank declaration route. It is not a general exemption for every payment abroad, and an ordinary fee or royalty is not inserted into the investment list.</p><label for="foreignPaymentType">Listed payment category</label><select id="foreignPaymentType">${PAYMENT_TYPES.map(p=>`<option value="${p.code}">${p.code} · ${p.label}</option>`).join('')}</select><p class="border-document"><strong>Keep the supporting record</strong><span id="foreignPaymentEvidence"></span></p><div id="foreignPaymentChecks"><label class="check"><input type="checkbox"><span>Recipient residence and destination bank account meet the actual treaty/CRS country requirements on the transfer date; verify the current official lists.</span></label><label class="check"><input type="checkbox"><span>The actual payment is within a listed category, is not Israeli taxable income requiring withholding, and all form conditions including the stated no-Israeli-permanent-establishment condition are reviewed.</span></label><label class="check"><input type="checkbox"><span>The full current form and supporting records are prepared for the bank’s checks and retention. A tick here is a review note, not a signed declaration or approval.</span></label></div><p id="foreignPaymentProgress" role="status" class="field-help">0 of 3 declaration conditions reviewed</p><div class="inline-actions"><button type="button" id="foreignPaymentExport" class="button secondary">↓ Download category and evidence</button><a href="${FORM}" target="_blank" rel="noopener">Current captured 2513/2 · December 2025 ↗</a><a href="https://www.gov.il/he/departments/dynamiccollectors/international_agreements" target="_blank" rel="noopener">Official treaty list ↗</a><a href="https://www.gov.il/he/pages/crs-list-participating-countries" target="_blank" rel="noopener">Official CRS lists ↗</a></div><p class="field-help">The updated form’s first page and footer include CRS, while its second-page general introduction still says treaty country. Read the complete updated form and letter with the bank. If the payment is outside the list or a condition is unmet, check the <a href="https://www.gov.il/he/service/itc-declaration-payment-foreign-resident" target="_blank" rel="noopener">ordinary Form 2513 request ↗</a>.</p><p class="field-help">The payer keeps the supporting documents for seven years from the end of that tax year or six years from filing that year’s return, whichever ends later. The bank keeps the completed declaration. <a href="#year-end/deductions/records">Compare the two record retention dates →</a></p></section><section id="holdingCreditArea" hidden><span class="eyebrow">§67I / LIMITED SHARE-SALE CREDIT COMPONENT</span><h4>Keep prior tax from being counted twice.</h4><p>Use independently verified records for one sold-share profit cohort. Eligibility and the supplied sale tax must already have been established outside this worksheet.</p><button type="button" id="holdingCreditExample" class="button secondary">Load a constructed example →</button><div class="border-credit-grid"><form id="holdingCreditForm"><label for="holdingPriorTax">Eligible prior §67G tax for this sold-share cohort (₪)</label><input id="holdingPriorTax" type="number" min="0" max="1000000000" step="any" value="30000" required><label for="holdingIndex">Verified nondecreasing CPI multiplier</label><input id="holdingIndex" type="number" min="1" max="100" step="any" value="1.1" required><p class="field-help">1.10 means a verified 10% index increase. Use comparable official index levels for the statutory dates; MAS selects neither. Declining index and multiple cohorts are outside this component.</p><label for="holdingSaleTax">Verified tax on this share sale · cap (₪)</label><input id="holdingSaleTax" type="number" min="0" max="1000000000" step="any" value="20000" required><label class="check"><input id="holdingRecords" type="checkbox" required><span>I verified company/shareholder status, actual qualifying prior tax paid for the sold share, the permitted ownership chain, no earlier dividend receipt and the independently calculated sale-tax cap. This is not a foreign-tax credit, an automatically imported 67G(c) loss-offset fiction or duplicate 94B relief.</span></label><label class="check"><input id="holdingCohort" type="checkbox" required><span>One eligible cohort, sale in 2026 and a verified nondecreasing index adjustment for the statutory dates; no multiple years, declining index or special/treaty route.</span></label><div class="inline-actions"><button type="submit" class="button primary">Trace the credit →</button><button type="reset" class="text-button">Reset component</button></div><p id="holdingCreditStatus" class="field-help" role="status">Confirm the records and limited scope before calculating.</p></form><div class="border-credit-output"><div id="holdingCreditPlaceholder"><span aria-hidden="true">↔</span><h4>Previously taxed.<br>Carefully matched.</h4><p>Prior tax must belong to the sold share and the qualifying profits. A general tax-paid balance is not enough.</p></div><div id="holdingCreditResult" hidden aria-live="polite"></div></div></div></section><details class="border-evidence"><summary>Read the sources and unresolved differences</summary><p><a href="legal/income-tax-ordinance-btl.pdf#page=68" target="_blank" rel="noopener">Official-hosted ordinance · pp.68–72 ↗</a> contains the holding/nonresident chapter. The registered-spouse guide cites p.66.</p><p><a href="${GUIDE}#page=80" target="_blank" rel="noopener">2025 Tax Authority guide · PDF p.80 ↗</a> retains a four-month heading and says at least eight consecutive months in the text. The <a href="legal/evidence/overseas-work2018-payroll-guide.pdf#page=3" target="_blank" rel="noopener">2018 Tax Authority payroll guide · PDF pp.3–4 ↗</a> describes the amended rule as more than eight consecutive months. Its old education/housing narrative also needs reconciliation with amended schedules; no current allowance is computed. The <a href="https://www.hmercaz.global/Media/Uploads/PDF/Income%20tax%20authorities%20with%20income%20abroad.pdf" target="_blank" rel="noopener">original 2018 Gazette amendment on an identified mirror ↗</a> includes commencement and the limited 2018 choice, not a new 2026 election.</p><p><a href="${LETTER}" target="_blank" rel="noopener">Payment instruction dated 15 December 2025 ↗</a> accompanies the December 2025 form. Its URL uses 161225; the actual letter date is preserved. The ordinary <a href="https://www.gov.il/he/service/itc-declaration-payment-foreign-resident" target="_blank" rel="noopener">2513 service ↗</a> currently links an older attachment marked 2513/1 and September 2004; obtain the applicable current channel/instructions rather than treating that template as new.</p><p>2026 remains preparation only until year end. MAS submits no appointment, election, declaration or return. Full regulations, treaties, foreign-tax calculations, eligibility and final assessments remain outside this workspace.</p></details></div>`;$('annualEstimator').before(e);
 for(const id of ['publicEmployerListed','publicEmployerResidentAtStart','establishmentCategory','establishmentPayer','establishmentExpense'])$(id).addEventListener('change',showPublicEmployerSource);
 showPublicEmployerSource();
 for(const [year] of RESIDENCY_YEARS)$('residencyDays'+year).addEventListener('input',()=>{
  travelTotalsApplied=false;
  $('residencyImportedNote').textContent='';
  showResidencyDays();
 });
 showResidencyDays();
 for(const id of ['workPayTotal','workPayIsrael','workPayAbroad'])$(id).addEventListener('input',showWorkPay);
 $('companyResidenceTreaty').addEventListener('change',showCompanyResidenceTreaty);
 $('companyResidenceArea').addEventListener('change',event=>{
  const index=COMPANY_RESIDENCE_FACTS.findIndex(([key])=>event.target.id==='companyResidence-'+key);
  if(index===0||index===1){
   for(const [key] of COMPANY_RESIDENCE_FACTS.slice(index+1))$('companyResidence-'+key).value='';
  }
  showCompanyResidence();
 });
 showCompanyResidence();
 $('mutualAgreementFollowup').addEventListener('change',showMutualAgreementFollowup);
 $('mapTimingFields').addEventListener('input',ev=>{
  if(ev.target.id!=='mapTimingConfirmed'&&ev.target.id!=='mapFilingDate')$('mapTimingConfirmed').checked=false;
  showMutualAgreementTiming();
 });
 $('mutualAgreementChecklist').addEventListener('change',()=>{
  $('mutualAgreementProgress').textContent=$('mutualAgreementChecklist').querySelectorAll('input:checked').length+' of '+MUTUAL_AGREEMENT_CHECKLIST.length+' topics reviewed';
 });
 $('residencyTreaty').addEventListener('change',showResidencyTreaty);
 $('residencyRegulationCase').addEventListener('change',showResidencyRegulation);
 $('foreignResidenceYear').addEventListener('input',()=>{
  for(const i of [0,1]){
   $('foreignResidenceIsrael'+i).value='';
   $('foreignResidenceCenter'+i).value='';
  }
  showForeignResidence();
 });
 $('foreignResidenceFields').addEventListener('input',showForeignResidence);
 showForeignResidence();
 $('residencyAddStay').addEventListener('click',addResidencyStay);
 $('residencyUseTravel').addEventListener('click',()=>{
  const counts=updateTravelDays();
  if(!counts)return;
  RESIDENCY_YEARS.forEach(([year],i)=>{$('residencyDays'+year).value=counts[i];});
  travelTotalsApplied=true;
  showResidencyDays();
  $('residencyTravelStatus').textContent+=' · Totals copied to both day tests.';
  $('residencyImportedNote').textContent='The tests are using the totals copied from your stays.';
 });
 const assignmentForm=$('overseasAssignmentForm'),assignmentResult=$('overseasAssignmentResult');
 function clearAssignmentReference(){assignmentResult.hidden=true;assignmentResult.textContent='';}
 assignmentForm.addEventListener('input',clearAssignmentReference);
 assignmentForm.addEventListener('reset',clearAssignmentReference);
 assignmentForm.addEventListener('submit',event=>{
  event.preventDefault();
  const r=overseasAssignmentReference(Object.fromEntries(new FormData(assignmentForm)));
  assignmentResult.textContent=r.status==='reference'
   ? `Eight-month calendar reference ${r.reference}. ${ASSIGNMENT_DATE_NOTES[r.comparison]}`
   : r.status==='historical'
    ? 'Check the rules for the actual year, including the limited choice for the 2018 tax year.'
    : 'Enter valid dates in order. The last day can be the same as the first day.';
  assignmentResult.hidden=false;
 });
 const shippingForm=$('shippingReassessmentForm'),shippingResult=$('shippingReassessmentResult');
 shippingForm.addEventListener('input',event=>{
  if(event.target.name!=='assessedUnder73')shippingForm.elements.assessedUnder73.checked=false;
  shippingResult.hidden=true;
  shippingResult.textContent='';
 });
 shippingForm.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(shippingForm);
  const r=shippingReassessmentReference({...Object.fromEntries(data),assessedUnder73:data.has('assessedUnder73')});
  shippingResult.textContent=r.status==='reference'
   ? 'Six-year calendar reference: '+r.reference+'.'+(r.comparison?' The recorded request was filed '+r.comparison+' that date.':'')
   : 'Check the assessment and dates. A filed request date must follow the end of the assessed tax year.';
  shippingResult.hidden=false;
 });
 $('crossBorderRoute').addEventListener('change',()=>{setCrossBorderRoute($('crossBorderRoute').value);history.replaceState(null,'','#year-end/cross-border/'+$('crossBorderRoute').value);});$('crossBorderChecks').addEventListener('change',()=>{$('crossBorderProgress').textContent=$('crossBorderChecks').querySelectorAll('input:checked').length+' of 3 evidence checkpoints reviewed';});
 $('crossBorderExport').addEventListener('click',()=>{const route=$('crossBorderRoute').value,t=CROSS_BORDER_ROUTES[route],workPay=route==='source'?readWorkPay():null;download('MAS-cross-border-preparation.csv',[['MAS preparation notes','Not a status decision, election, filing, tax bill or deadline'],['Route',t.title],['Framework',t.summary],...t.checks.map((s,i)=>['Evidence '+(i+1),$('crossBorderChecks').querySelectorAll('input')[i].checked?'Reviewed':'Not reviewed',s]),['Next',t.next],['Section',t.section],...(route==='residence'?residencyExportRows():[]),...(route==='mutual-agreement'?mutualAgreementExportRows():[]),...(route==='company-residence'?companyResidenceExportRows():[]),...(workPay?[['Total pay in shekels',workPay.totalCents/100],['Entered Israel allocation in shekels',workPay.israelCents/100],['Entered foreign allocation in shekels',workPay.abroadCents/100],['Unreconciled difference in shekels',workPay.remainingCents/100]]:[]),...(t.sources??[['Ordinance','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=68']]).map(([label,url])=>[label,new URL(url,document.baseURI).href])]);});
 $('foreignPaymentType').addEventListener('change',payment);$('foreignPaymentChecks').addEventListener('change',()=>{$('foreignPaymentProgress').textContent=$('foreignPaymentChecks').querySelectorAll('input:checked').length+' of 3 declaration conditions reviewed';});$('foreignPaymentExport').addEventListener('click',()=>{const p=PAYMENT_TYPES.find(p=>p.code===$('foreignPaymentType').value);download('MAS-2513-2-preparation.csv',[['MAS bank declaration preparation','Not signed, submitted, approved or a determination of exemption'],['Captured form version','December 2025'],['Payment code',p.code],['Category',p.label],['Supporting evidence',p.evidence],...[...$('foreignPaymentChecks').querySelectorAll('label')].map(l=>['Condition',l.querySelector('input').checked?'Reviewed':'Not reviewed',l.textContent.trim()]),['Payer record retention','Later of seven years from tax year end and six years from filing the return for that year'],['Official form',FORM],['Ordinary Form 2513 request','https://www.gov.il/he/service/itc-declaration-payment-foreign-resident'],['Instruction dated 15 December 2025',LETTER],['Country lists','Verify current membership on actual transfer date; no country eligibility determined by MAS']]);});
 $('holdingCreditForm').addEventListener('input',event=>{if(!['holdingRecords','holdingCohort'].includes(event.target.id)){$('holdingRecords').checked=false;$('holdingCohort').checked=false;}clear();});$('holdingCreditForm').addEventListener('reset',clear);$('holdingCreditForm').addEventListener('submit',event=>{event.preventDefault();if($('holdingCreditForm').reportValidity())calculate();});$('holdingCreditExample').addEventListener('click',()=>{$('holdingPriorTax').value=30000;$('holdingIndex').value=1.1;$('holdingSaleTax').value=20000;$('holdingRecords').checked=false;$('holdingCohort').checked=false;clear();$('holdingCreditStatus').textContent='Constructed example: 30,000 prior tax × 1.10 gives 33,000, capped at 20,000. Verify both confirmations to calculate; this is not an official worked case.';});e.addEventListener('click',event=>{if(event.target.closest('#holdingCreditDownload')&&current)download('MAS-2026-holding-share-credit.csv',[['MAS section 67I component','Not a final tax assessment, refund, carry-forward or eligibility decision'],...Object.entries(current).map(([k,v])=>[k,v===null?'Not calculated':v]),['Scope','One verified 2026 sold-share cohort, actual qualifying prior 67G tax paid and not already distributed; no automatically imported 67G(c) loss-offset fiction, permitted predecessor chain, verified nondecreasing CPI multiplier and supplied sale tax; no duplicate 94B relief'],['Source','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=70']]);});payment();setCrossBorderRoute();}
