import {downloadBlob} from './localized-download.mjs';
import {bindStudyFields,readStudyFields,syncStudyFields,resetStudyFields} from './study-fields.mjs';
import {selectedPoints,pointNotes,reservePointsBySchedule,compareChildCreditSchedules,CHILD_AGES,CHILD_TABLE} from './credit-points.mjs';
import {salaryPointsComparison} from './tax.mjs';
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
let current=null,sequence=0,readSalary,applyPoints,renderedSalarySignature='';
let selectedStudyInputs=null;
export function getSelectedStudyInputs(){return selectedStudyInputs?structuredClone(selectedStudyInputs):null;}
function salarySignature(){const p=readSalary?.();return JSON.stringify(p&&[p.salary,p.pensionRate,p.pensionBase,p.pensionCredit,p.taxableBenefits,p.insuranceBenefits]);}
export function refreshPointsSalary(){if(!current)return;if(salarySignature()!==renderedSalarySignature){clear();return;}if(current.year===2026)$('pointsReplaceText').textContent=`Current salary total: ${readSalary()?.points??'invalid settings'}. Applying ${current.total} replaces that total; it does not add to it.`;}
function clear(){current=null;selectedStudyInputs=null;$('pointsResult').innerHTML='<span class="eyebrow">SELECTIONS CHANGED</span><h3>Build again to update the comparison.</h3><p>The earlier total, salary comparison and download have been cleared.</p>';$('pointsActions').hidden=true;$('pointsReplace').checked=false;$('useSelectedPoints').disabled=true;$('pointsStatus').textContent='Verify the components, then build the worksheet.';}
function sync(){syncStudyFields();const is2026=$('pointsYear').value==='2026';$('pointsReserve').disabled=!is2026;$('pointsReserveUnavailable').hidden=is2026;if(!is2026){$('pointsReserve').checked=false;$('pointsCertificate').checked=false;}$('pointsReserveFields').hidden=!$('pointsReserve').checked;$('pointsDays').disabled=!$('pointsReserve').checked;$('pointsDays').required=$('pointsReserve').checked;$('pointsCertificate').disabled=!$('pointsReserve').checked;$('pointsCertificate').required=$('pointsReserve').checked;
 for(const row of document.querySelectorAll('[data-point-child]')){const election=row.querySelector('[data-election]').value,confirm=row.querySelector('[data-mother]');confirm.required=election!=='none';confirm.disabled=election==='none';confirm.closest('label').hidden=election==='none';}
 $('addPointChild').disabled=document.querySelectorAll('[data-point-child]').length>=20;
}
function addChild(){const id=++sequence,year=Number($('pointsYear').value),row=document.createElement('div');row.className='point-child';row.dataset.pointChild=id;row.innerHTML=`<div class="point-child-heading"><strong>Child row ${id}</strong><button type="button" class="subtle" data-remove-child="${id}" aria-label="Remove child row ${id}">Remove</button></div><div class="points-pair"><div><label for="pointBirth${id}">Birth year</label><input id="pointBirth${id}" data-birth type="number" min="1900" max="${year}" step="1" value="${year-2}" required inputmode="numeric"></div><div><label for="pointAllocation${id}">Verified allocation</label><select id="pointAllocation${id}" data-allocation required><option value="">Verify a column…</option><option value="column1">Column 1</option><option value="column2">Column 2</option><option value="both">Both · one-parent definition</option></select></div></div><label for="pointElection${id}">Maternal birth-year election</label><select id="pointElection${id}" data-election><option value="none">No adjustment</option><option value="defer">Defer one point from this birth year</option><option value="receive">Receive one actually deferred last year</option></select><label class="check" hidden><input data-mother type="checkbox" disabled> I am the child’s mother and verified this election, including any prior-year deferral record.</label><p class="field-help">Both-column allocation excludes the separate family point. A deferral adjusts only one point, not one from each column.</p>`;$('pointChildren').append(row);$('pointsScope').checked=false;sync();clear();}
function render(){const children=[...document.querySelectorAll('[data-point-child]')].map(row=>({birthYear:Number(row.querySelector('[data-birth]').value),allocation:row.querySelector('[data-allocation]').value,election:row.querySelector('[data-election]').value,motherElectionVerified:row.querySelector('[data-mother]').checked}));
 const study=readStudyFields();
 const p=selectedPoints({year:Number($('pointsYear').value),base:Number($('pointsBase').value),children,reserve:$('pointsReserve').checked?{days:Number($('pointsDays').value),certificateVerified:$('pointsCertificate').checked}:null,study,scopeVerified:$('pointsScope').checked});current=p;selectedStudyInputs=p.study?.points>0?{...study,year:p.year}:null;renderedSalarySignature=salarySignature();
 let preview='<p class="field-help">The salary preview supports 2026. Earlier years show the selected points and their nominal value.</p>';
 if(p.year===2026){const salary=readSalary();if(salary){const {baseline,next,saving}=salaryPointsComparison({...salary,basePoints:p.base,totalPoints:p.total});preview=`<div class="points-preview"><span class="eyebrow">AT YOUR CURRENT CASH SALARY · ${fmt(salary.salary)} / MONTH</span><div><span>Income tax · basic profile</span><strong>${fmt(baseline.income)}</strong></div><div><span>Income tax · selected total</span><strong>${fmt(next.income)}</strong></div><div class="points-saving"><span>Additional monthly saving</span><strong>${fmt(saving)}</strong></div><p>Comparison uses the same cash salary, verified noncash values and pension settings, replacing only the selected basic profile with the selected total. Credits stop at zero; this is not a refund estimate.</p></div>`;}else preview='<p class="field-help">Enter valid salary settings to preview actual use. The nominal values below are not a take-home estimate.</p>';}
 $('pointsResult').innerHTML=`<span class="eyebrow">SELECTED COMPONENTS · ${p.year}</span><h3>${p.total} points, with a visible trail.</h3><div class="points-components"><div><span>Basic resident profile</span><strong>${p.base}</strong></div>${p.children.map((c,i)=>`<div><span>Child ${i+1} · turns ${c.age}<small>${c.allocation==='both'?'Both columns':c.allocation==='column1'?'Column 1':'Column 2'}${c.adjustment?` · ${c.adjustment>0?'+':''}${c.adjustment} election`:''}</small></span><strong>${c.points}</strong></div>`).join('')}${p.study?`<div><span>Verified study components<small>${p.study.phases.map(c=>c.title).join(' + ')}</small></span><strong>${p.studyPoints}</strong></div>`:''}${p.reserve?`<div><span>Combatant reserve<small>${p.reserve.days} qualifying days in ${p.reserve.serviceYear}</small></span><strong>${p.reservePoints}</strong></div>`:''}</div><div class="points-nominal"><div><span>Nominal monthly maximum</span><strong>${fmt(p.monthlyMaximum)}</strong></div><div><span>Nominal annual maximum</span><strong>${fmt(p.annualMaximum)}</strong></div></div>${p.study?`<div class="study-calendar"><h4>Each completion keeps its own calendar.</h4>${p.study.phases.map(c=>`<p><strong>${c.title}</strong> · completed ${c.completionYear}, credit starts ${c.startYear}${c.startRule==='internship'?' · after verified internship':''}${p.year===2025&&c.filingCode2025&&c.points?` · 2025 return code ${c.filingCode2025}`:''}</p><div>${c.calendar.map(v=>`<span class="${v.year===p.year?'current':''}"><b>${v.year}</b>${v.points} ${v.points===1?'point':'points'}</span>`).join('')}</div>`).join('')}<p class="field-help">The highlighted year is ${p.year}. Calendars follow the present verified component rules; future law and actual entitlement still govern. Outside these windows the component is zero. No unused points are moved or refunded.</p></div>`:''}${preview}${selectedStudyInputs?'<p class="field-help"><a href="#year-end/reconcile">Open the annual ledger to load this study credit ↗</a></p>':''}<p class="points-notice"><strong>Selected components only.</strong> Extra family/maintenance and other personal relief are excluded. Actual eligibility and available tax still govern.</p>`;
 $('pointsActions').hidden=false;$('pointsReplace').checked=false;$('pointsReplace').disabled=p.year!==2026;$('useSelectedPoints').disabled=true;$('pointsReplaceText').textContent=p.year===2026?`Current salary total: ${readSalary()?.points??'invalid settings'}. Applying ${p.total} replaces that total; it does not add to it.`:'The salary calculator accepts 2026 totals. You can download these prior-year results.';$('pointsStatus').textContent='Components built. No entitlement has been certified and nothing has been filed.';
 const title=$('pointsResult').querySelector('h3');title.tabIndex=-1;title.focus({preventScroll:true});$('pointsResult').scrollIntoView({behavior:'instant',block:'start'});
}
function bindChildCreditComparison(){
 const comparison=document.createElement('details');
 comparison.className='explainer';
 comparison.id='childCreditComparison';
 comparison.innerHTML=`<summary><strong>Compare child points before and after the 2024 changes</strong></summary>
 <div class="method">
  <p>Compare the same age in different tax years. Use the age the child reaches during each tax year.</p>
  <label for="childCreditAge">Age reached during the year</label>
  <select id="childCreditAge">
   <option value="0">Born during the year</option>
   ${Array.from({length:18},(_,i)=>`<option value="${i+1}"${i===12?' selected':''}>Turns ${i+1}</option>`).join('')}
   <option value="19">Age 19 or older</option>
  </select>
  <div class="points-table-wrap">
   <table>
    <caption>Points per child, by parent’s verified column</caption>
    <thead><tr><th scope="col">Tax years</th><th scope="col">Column 1</th><th scope="col">Column 2</th></tr></thead>
    <tbody id="childCreditComparisonRows"></tbody>
   </table>
  </div>
  <p id="childCreditChange" role="status"></p>
  <p class="field-help">These are the ordinary child points before any birth-year transfer. A point reduces income tax only if enough tax is due.</p>
  <p><a href="./legal/evidence/followup-historical-parent-credit-2022-payroll.pdf#page=1">2022 Tax Authority table</a> ·
   <a href="./legal/evidence/followup-historical-parent-credit-2023-guide.pdf#page=15">2023 extension in the return guide</a> ·
   <a href="./legal/evidence/followup-historical-parent-credit-271-payroll.pdf#page=1">2024 Tax Authority guidance</a></p>
  <p><a href="#ordinance/סעיף_40">See the dates in §40</a> · <a href="#ordinance/סעיף_66">See the dates in §66</a></p>
 </div>`;
 $('pointsAgeTable').closest('.points-reference').after(comparison);
 const age=$('childCreditAge');
 function showComparison(){
  const {historical,current,difference}=compareChildCreditSchedules(Number(age.value));
  $('childCreditComparisonRows').innerHTML=[['2022–2023',historical],['2024–2026',current]]
   .map(([period,points])=>`<tr><th scope="row">${period}</th>${points.map((value,column)=>`<td><span class="points-mini${column?' second':''}" style="--point-fill:${value/4.5*100}%">${value}</span></td>`).join('')}</tr>`).join('');
  const changes=difference.map((points,column)=>`Column ${column+1} gains ${points} ${points===1?'point':'points'}`);
  $('childCreditChange').textContent=difference.some(Boolean)?`${changes.join('. ')}.`:'The points for this age stay the same in both columns.';
 }
 age.addEventListener('change',showComparison);
 showComparison();
}
export function bindPointsWorkspace({getSalary,setPoints}){readSalary=getSalary;applyPoints=setPoints;bindStudyFields();
 bindChildCreditComparison();
 const schedules=document.createElement('details');
 schedules.className='explainer';
 schedules.innerHTML=`<summary>Compare the two reserve-service schedules in the enacted law</summary>
 <div class="method">
  <p>Use qualifying combatant reserve days from the year before the tax year. Amendment 283 sets a temporary schedule for tax years 2026 and 2027. It also sets out the ordinary schedule that follows under the enacted text. Verify the law for the year you claim.</p>
  <form id="reserveScheduleForm">
   <label for="reserveScheduleDays">Qualifying days in the preceding year</label>
   <input id="reserveScheduleDays" type="number" min="0" max="366" step="1" required inputmode="numeric" value="75">
   <button type="submit" class="button secondary">Compare credit points</button>
  </form>
  <p role="status" id="reserveScheduleResult"></p>
  <p><a href="./legal/evidence/followup-reserve-credit-gazette3461.pdf#page=2">Read Amendment 283 in the Gazette</a> · <a href="https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info161225-1/he/IncomeTax_employers-info161225-1.pdf">Read the Tax Authority instructions</a></p>
 </div>`;
 $('pointsForm').insertAdjacentElement('afterend',schedules);
 const result=$('reserveScheduleResult');
 $('reserveScheduleForm').addEventListener('input',()=>{result.textContent='';});
 $('reserveScheduleForm').addEventListener('submit',event=>{
  event.preventDefault();
  const days=$('reserveScheduleDays').valueAsNumber;
  if(!Number.isInteger(days)||days<0||days>366)return;
  result.textContent=`2026–2027 temporary schedule: ${reservePointsBySchedule(days,'temporary')} points. Ordinary schedule as enacted: ${reservePointsBySchedule(days,'ordinary')} points.`;
 });
 $('pointsAgeTable').querySelector('tbody').innerHTML=CHILD_TABLE.map(([a,b],i)=>`<tr><th scope="row">${CHILD_AGES[i]}</th><td><span class="points-mini" style="--point-fill:${a/4.5*100}%">${a}</span></td><td><span class="points-mini second" style="--point-fill:${b/4.5*100}%">${b}</span></td></tr>`).join('');
 $('addPointChild').addEventListener('click',addChild);
 $('pointChildren').addEventListener('click',event=>{const button=event.target.closest('[data-remove-child]');if(!button)return;button.closest('[data-point-child]').remove();$('pointsScope').checked=false;sync();clear();});
 $('pointsForm').addEventListener('input',event=>{if(event.target!==$('pointsScope'))$('pointsScope').checked=false;if(event.target===$('pointsYear')){resetStudyFields();for(const row of document.querySelectorAll('[data-point-child]')){row.querySelector('[data-birth]').max=$('pointsYear').value;row.querySelector('[data-allocation]').value='';row.querySelector('[data-election]').value='none';row.querySelector('[data-mother]').checked=false;}$('pointsCertificate').checked=false;}
 if(event.target.matches('[data-birth],[data-allocation],[data-election]'))event.target.closest('[data-point-child]').querySelector('[data-mother]').checked=false;
 if(event.target===$('pointsDays'))$('pointsCertificate').checked=false;sync();clear();});
 $('pointsForm').addEventListener('submit',event=>{event.preventDefault();try{if($('pointsForm').reportValidity())render();}catch(error){clear();$('pointsStatus').textContent=error.message;}});
 $('pointsForm').addEventListener('reset',()=>{$('pointChildren').innerHTML='';sequence=0;clear();setTimeout(()=>{resetStudyFields();sync();},0);});
 $('pointsReplace').addEventListener('change',()=>{$('useSelectedPoints').disabled=!current||current.year!==2026||!$('pointsReplace').checked;});
 $('useSelectedPoints').addEventListener('click',()=>{if(!current||current.year!==2026||!$('pointsReplace').checked)return;const total=current.total;applyPoints(total);$('pointsReplaceText').textContent=`Salary now uses ${total} selected points. This replaced the earlier total.`;$('pointsReplace').checked=false;$('useSelectedPoints').disabled=true;$('pointsStatus').textContent=`Salary total replaced with ${total} selected points. Review omitted credits before relying on the estimate.`;});
 $('downloadPoints').addEventListener('click',()=>{if(!current)return;const url=URL.createObjectURL(downloadBlob([pointNotes(current)],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=`MAS-${current.year}-selected-points.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 $('salaryForm').addEventListener('input',clear);$('resetSalary').addEventListener('click',clear);document.querySelectorAll('[data-salary]').forEach(button=>button.addEventListener('click',clear));sync();
}
