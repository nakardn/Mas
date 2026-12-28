import {downloadBlob} from './localized-download.mjs';
import {rentalComparison,residentialRentalDepreciation,workRelocationRent,developmentAreaLodging} from './rental-comparison.mjs';
import {RENT_MONTHS} from './rentals.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),num=id=>Number($(id).value),money=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',maximumFractionDigits:2}).format(n);
const labels={ordinary:'Ordinary on every property',ten:'10% on every property',mixed:'Exemption on one + selected route on others'};
let selected=null,records=1,loadingExample=false;
const rentalDepreciationAssignments=new Map();

function syncRentalDepreciationAssignments(){
 const picker=$('rdProperty');
 if(!picker)return;
 const previous=picker.value;
 picker.innerHTML=Array.from({length:records},(_,i)=>`<option value="${i+1}">Property ${i+1}</option>`).join('');
 if(+previous>=1&&+previous<=records)picker.value=previous;
 for(let n=1;n<=records;n++){
  const row=$('rcDepreciation'+n),assigned=rentalDepreciationAssignments.get(n);
  row.hidden=!assigned;
  if(assigned)row.querySelector('span').textContent=`${money(assigned.allowance)} depreciation included in the all-ordinary plan.`;
 }
}
const input=(id,label,value=0)=>`<label for="${id}">${label}</label><input id="${id}" type="number" min="0" max="1000000000" step="any" value="${value}" required inputmode="decimal">`;
function property(n){return `<fieldset class="rc-property" data-rental-property="${n}"><legend>Property ${n} · attributed to this taxpayer</legend><p class="field-help">Use rent recognized in this tax year under §8B. Prepaid rent is not automatically spread over the contract period. No address or tenant details are needed.</p><div class="rc-fill">${input('rcFill'+n,'Constant monthly rent',n===1?6000:0)}<button type="button" class="subtle" data-rc-fill="${n}">Fill twelve months</button></div><details><summary>Review / change all twelve months</summary><div class="rc-month-grid">${RENT_MONTHS.map((m,i)=>`<div>${input(`rcRent${n}-${i}`,m,n===1?6000:0)}</div>`).join('')}</div></details><details class="rc-costs"><summary>Verified expenses for the compared routes</summary><p class="field-help">Enter independently established deductible amounts, including eligible depreciation, for each plan. These are tax bases, not every payment. Exemption-law §5 excludes the 1989 residential-depreciation regime for a person receiving its benefit; a mixed plan cannot silently reuse an incompatible deduction on another property.</p>${input('rcExpenses'+n,'Other costs in the all-ordinary plan · annual ₪')}<p class="field-help">Enter costs outside any depreciation already applied from the worksheet above.</p><div id="rcDepreciation${n}" hidden><span></span> <button type="button" class="subtle" data-remove-rental-depreciation="${n}">Remove allowance</button></div>${input('rcExemptionExpenses'+n,'This property’s eligible proportional cost pool · annual ₪')}<p class="field-help">Only if this is the selected exemption property: the pool is multiplied by its nonexempt gross / total gross. Use costs eligible for this proportional allocation; direct allocation, excluded depreciation and loss cases require separate review.</p>${input('rcMixedExpenses'+n,'Costs if this is an ordinary-tax property in the mixed plan · annual ₪')}</details></fieldset>`;}
function syncOptions(){const old=$('rcExemptionKey').value;$('rcExemptionKey').innerHTML=Array.from({length:records},(_,i)=>`<option value="rental-${i+1}">Property ${i+1}</option>`).join('');if([...$('rcExemptionKey').options].some(o=>o.value===old))$('rcExemptionKey').value=old;$('rcRemoveProperty').disabled=records===1;$('rcAddProperty').disabled=records===4;syncTenant();syncRentalDepreciationAssignments();}
function syncTenant(){const enabled=$('rcTenant').checked;for(const id of ['rcQualifyingPaid','rcTenantVerified']){$(id).disabled=!enabled;$(id).required=enabled;}$('rcTenantFields').hidden=!enabled;}
function clear(){selected=null;$('rcResult').innerHTML='<span class="eyebrow">SAME RENT · DIFFERENT RULES</span><h3>Compare the income bases first.</h3><p>The ordinary route deducts eligible costs. The 10% route usually taxes gross rent. The exemption route tests the whole family’s rent in each month and sends the remainder to ordinary bands.</p><div class="rc-mini-steps"><span>01 · Monthly family ceiling</span><span>02 · Ordinary bands & separate 10%</span><span>03 · Verified credits & additional tax</span></div>';$('rcStatus').textContent='Confirm the actual scope and calculate to create a fresh comparison.';}
function values(){return {year:num('rentalYear'),earned:num('rcEarned'),age60:$('rcAge').value==='60',properties:Array.from({length:records},(_,i)=>{const n=i+1;return {key:'rental-'+n,months:RENT_MONTHS.map((_,m)=>num(`rcRent${n}-${m}`)),expenses:num('rcExpenses'+n),ordinaryDepreciation:rentalDepreciationAssignments.get(n)?.inputs,exemptionExpenses:num('rcExemptionExpenses'+n),mixedExpenses:num('rcMixedExpenses'+n)};}),otherHousehold:RENT_MONTHS.map((_,i)=>num('rcHousehold'+i)),exemptionKey:$('rcExemptionKey').value,otherRoute:$('rcOtherRoute').value,tenantRelief:$('rcTenant').checked,qualifyingPaid:$('rcTenant').checked?num('rcQualifyingPaid'):0,tenantVerified:$('rcTenantVerified').checked,credits:Object.fromEntries(['baseline','ordinary','ten','mixed'].map(k=>[k,num('rcCredit-'+k)])),scopeVerified:$('rcScope').checked,attributionVerified:$('rcAttribution').checked,expensesVerified:$('rcExpensesVerified').checked,creditsVerified:$('rcCreditsVerified').checked,exemptionVerified:$('rcExemptionVerified').checked};}
const dl=rows=>'<dl class="rc-trace">'+rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${typeof b==='number'?money(b):b}</dd></div>`).join('')+'</dl>';
function render(){selected=rentalComparison(values());const r=selected,valid=r.scenarios.filter(s=>s.total!==null),scale=Math.max(1,...valid.map(s=>s.total));
 $('rcResult').innerHTML=`<span class="eyebrow">${r.year} · EXPLICIT SCENARIO COMPARISON</span><h3>See where each shekel is taxed.</h3><p>${money(r.gross)} annual attributed rent · ${money(r.earned)} ordinary earned taxable income. ${r.age60?'Age 60 reached during the year: lower starting bands apply to ordinary rent.':'Ordinary passive rent starts at 31%; higher slices can reach 35% and 47%.'}</p><p class="field-help">Totals include the modeled earned-income tax as well as rental tax. “Added with rent” compares each plan with the separately verified no-rent baseline.</p>${r.scenarios.map(s=>`<article class="rc-scenario"><h4>${labels[s.id]}</h4><strong class="rc-total">${s.total===null?'Review needed':money(s.total)}</strong><p class="rc-delta">${s.increment===null?'No complete comparison while a credit/additional-tax interaction needs review.':money(s.increment)+' added with rent'}</p>${s.total===null?'':`<div class="rc-taxbar" role="img" aria-label="${labels[s.id]}: ${money(s.total)} modeled income tax"><i style="width:${s.ordinaryAfterCredits/scale*100}%"></i><b style="width:${s.specialTax/scale*100}%"></b><em style="width:${s.additional.total/scale*100}%"></em></div>`}<details><summary>Trace this plan’s bases and tax</summary>${dl([['Ordinary rental base',s.ordinaryBase],['Separate 10% rental base',s.specialBase],['Ordinary tax before credits',s.ordinary.beforeCredits],['Eligible ordinary credits supplied',s.credits],['Credits used against ordinary tax',s.usedCredits],['Unused ordinary credits',s.unusedCredits],['Ordinary tax after credits',s.ordinaryAfterCredits],['Separate 10% tax',s.specialTax],['3% additional layer',s.additional.generalTax],...(r.year>=2025?[['2% capital-source layer',s.additional.capitalTax]]:[])])}${s.id==='ten'?dl([['Verified 122(f) deduction',s.tenantDeduction]]):''}${s.id==='mixed'?dl([['Selected-property gross',s.exemption.selected],['Selected-property exempt',s.exemption.exempt],['Selected-property remainder',s.exemption.taxableBeforeExpenses],['Proportionate expenses',s.exemption.allowedExpenses]]):''}<div class="rc-band-wrap"><table><caption>Earned income fills ordinary bands first; rent fills the following slices.</caption><thead><tr><th>Annual band starts</th><th>Earned base</th><th>Rental base</th><th>Rental rate</th></tr></thead><tbody>${s.ordinary.bands.filter(b=>b.earnedBase+b.rentalBase>0).map(b=>`<tr><td>${money(b.from)}</td><td>${money(b.earnedBase)}</td><td>${money(b.rentalBase)}</td><td>${Math.round(b.rentalRate*100)}%</td></tr>`).join('')}</tbody></table></div>${s.reviewPending?'<p class="notice">Unused credits and additional tax coexist. Their legal coordination is not established by this comparison; total withheld for review.</p>':''}</details></article>`).join('')}<div class="rc-legend"><span><i></i>Ordinary tax after credits</span><span><i></i>Separate 10% tax</span><span><i></i>Additional tax</span></div><details><summary>The no-rent baseline & monthly exemption</summary>${dl([['Earned taxable income',r.earned],['Baseline eligible credits',r.baseline.credits],['Baseline modeled tax',r.baseline.total===null?'Review needed':r.baseline.total]])}<p class="field-help">The baseline uses its own verified eligible credits. A difference can include a real change in credit entitlement; MAS does not derive income-dependent entitlements.</p><div class="rc-band-wrap"><table><caption>One shared ceiling; only the selected property uses exemption here.</caption><thead><tr><th>Month</th><th>Family rent</th><th>Adjusted ceiling</th><th>Selected exempt</th></tr></thead><tbody>${r.scenarios[2].exemption.months.map(m=>`<tr><td>${m.month.slice(0,3)}</td><td>${money(m.household)}</td><td>${money(m.adjustedCeiling)}</td><td>${money(m.exempt)}</td></tr>`).join('')}</tbody></table></div></details><p class="rental-notice">These three plans are not every possible property-by-property allocation. No route is elected. Independently verify family attribution, expenses, credits, other income, NI/health, later-sale depreciation consequences and filing/payment obligations. This is income tax within the confirmed scope, not a complete assessment or an amount payable.</p><button type="button" id="rcDownload" class="button secondary">↓ Download comparison & exact trace</button>`;
 $('rcStatus').textContent=r.scenarios.some(s=>s.reviewPending)||r.baseline.reviewPending?'Some totals need review; inspect each plan.':'Comparison calculated. No universal preferred route or official assessment is determined.';$('rcResult').querySelector('h3').tabIndex=-1;$('rcResult').querySelector('h3').focus({preventScroll:true});$('rcResult').scrollIntoView({behavior:'instant',block:'start'});
}
function loadExample(kind){loadingExample=true;$('rcForm').reset();loadingExample=false;records=kind==='two'?2:1;$('rcProperties').innerHTML=Array.from({length:records},(_,i)=>property(i+1)).join('');$('rcEarned').value=kind==='young'?200000:0;$('rcAge').value=kind==='older'?'60':'under';for(let n=1;n<=records;n++)for(let m=0;m<12;m++)$(`rcRent${n}-${m}`).value=kind==='two'?(n===1?4000:3000):6000;syncOptions();if(kind==='two')$('rcExemptionKey').value='rental-2';clear();$('rcStatus').textContent='Constructed example loaded. Confirm its assumptions before calculating. The two-property figures reconstruct the guide’s explicitly equal-month example; this is not its full published tax assessment.';}
function download(){if(!selected)return;const r=selected,rows=[['MAS rental comparison',r.year],['Complete assessment',false],['Exhaustive optimization',false],['Earned taxable income',String(r.earned)],['Age 60 reached during year',r.age60],['Exemption property',r.exemptionKey],['Other properties mixed route',r.scenarios[2].otherRoute],[],['Property','Month','Attributed rent','Other household rent']];for(const p of r.properties)for(let i=0;i<12;i++)rows.push([p.key,RENT_MONTHS[i],String(p.months[i]),p===r.properties[0]?String(r.otherHousehold[i]):'already recorded']);for(const p of r.properties)rows.push([p.key,'ordinary cost',String(p.expenses),'other ordinary expense',String(p.otherOrdinaryExpenses),'ordinary depreciation',String(p.ordinaryDepreciation),'exemption pool',String(p.exemptionExpenses),'mixed ordinary cost',String(p.mixedExpenses)]);for(const s of [r.baseline,...r.scenarios]){rows.push([],['Scenario',s.id]);for(const k of ['ordinaryBase','specialBase','specialTax','credits','usedCredits','unusedCredits','ordinaryAfterCredits','total','increment'])if(k in s)rows.push([k,s[k]===null?'Not determined':String(s[k])]);for(const [k,v]of Object.entries(s.additional))rows.push(['additional.'+k,String(v)]);for(const b of s.ordinary.bands)rows.push(['band',...Object.entries(b).flatMap(([k,v])=>[k,String(v)])]);}rows.push([],['Scope','Verified resident ordinary earned income plus attributed nonbusiness domestic residential rent only. No NI/health, foreign income, other passive source, loss, special rent classification, election or final assessment. All statutory bases/credits externally established.'],['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf'],['Exemption law','https://www.btl.gov.il/Laws1/02_0103_100002.pdf'],['Official guide','https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf']);const url=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=`MAS-${r.year}-rental-comparison.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function bindRentalDepreciation(invalidate){
 $('rcForm').closest('.rc-layout').insertAdjacentHTML('beforebegin',`<details class="dp-sources" id="rentalDepreciationGuide">
  <summary>Calculate ordinary residential rental depreciation · §21(d)</summary>
  <p>The 1989 regulations use 2% of the adjusted value, prorated for complete rental months. Use the statutory valuation and its prescribed starting date. The inputs use the same CPI series and base.</p>
  <form id="rentalDepreciationForm">
   <div class="dp-grid">
    <div>${input('rdValue','Statutory dwelling value (₪)','')}</div>
    <div>${input('rdValuationIndex','CPI at the statutory valuation date','')}</div>
    <div>${input('rdOpeningIndex','CPI known at the start of the tax year','')}</div>
    <div>${input('rdClosingIndex','CPI known at the end of the tax year','')}</div>
    <label>Complete months rented for residential use<input id="rdMonths" type="number" min="0" max="12" step="1" value="12" required></label>
   </div>
   <label class="check"><input id="rdConfirmed" type="checkbox" required><span>I verified the ordinary taxable residential rental route, statutory value, index figures and complete months. I checked that the dwelling does not use the exemption or 10% route, the investment-incentive benefits, or another depreciation method for this claim.</span></label>
   <button type="submit" class="primary">Calculate the allowance</button>
  </form>
  <p id="rdResult" role="status"></p>
  <div id="rdAssignment" class="inline-actions" hidden>
   <label>Apply this allowance to<select id="rdProperty"></select></label>
   <button type="button" class="secondary" id="rdApply">Apply to the ordinary plan</button>
  </div>
  <div class="inline-actions"><a href="legal/evidence/followup-procedure-residential-rental-regulations.pdf#page=1">1989 regulations ↗</a><a href="legal/evidence/deposit-annual2025.pdf#page=83">Tax Authority formula and examples ↗</a></div>
 </details>`);
 const form=$('rentalDepreciationForm'),output=$('rdResult'),assignment=$('rdAssignment');
 let calculation=null;
 function clearResult(){output.textContent='';$('rdConfirmed').checked=false;calculation=null;assignment.hidden=true;}
 form.addEventListener('input',event=>{if(event.target.id!=='rdConfirmed'||!event.target.checked)clearResult();});
 $('rentalYear').addEventListener('change',clearResult);
 $('rdApply').addEventListener('click',()=>{
  if(!calculation)return;
  const property=num('rdProperty');
  rentalDepreciationAssignments.set(property,calculation);
  syncRentalDepreciationAssignments();
  invalidate();
  output.textContent=`Applied ${money(calculation.allowance)} to Property ${property} in the all-ordinary plan. Reconfirm the comparison expenses before calculating.`;
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const inputs={year:num('rentalYear'),value:num('rdValue'),valuationIndex:num('rdValuationIndex'),openingIndex:num('rdOpeningIndex'),closingIndex:num('rdClosingIndex'),months:num('rdMonths'),confirmed:$('rdConfirmed').checked};
   const r=residentialRentalDepreciation(inputs);
   calculation={inputs,allowance:r.allowance};
   output.textContent=`${r.year} allowance ${money(r.allowance)} for ${r.months} complete months. Adjusted dwelling value ${money(r.adjustedValue)}. Full-year reference ${money(r.fullYear)}. Applying it replaces any earlier worksheet allowance for that property.`;
   assignment.hidden=false;
  }catch(error){clearResult();output.textContent=error.message;}
 });
 syncRentalDepreciationAssignments();
}

function bindWorkRelocationRent(){
 $('rentalDepreciationGuide').insertAdjacentHTML('afterend',`<details class="dp-sources" id="workRelocationGuide">
  <summary>Check rent paid after moving for work · §17(12)</summary>
  <p>If you moved into a rented home in Israel for work or your occupation and rented out your permanent home, the deduction applies against rent from that permanent home in the same eligible period. Enter only amounts matched to the selected tax year and the five-year period.</p>
  <form id="workRelocationForm">
   <div class="dp-grid">
    <label>Move-in date at the rented home<input id="workRelocationDate" type="date" required></label>
    <div>${input('workRelocationPaid','Qualifying rent paid at the new home (₪)','')}</div>
    <div>${input('workRelocationReceived','Matched rent received from the permanent home (₪)','')}</div>
   </div>
   <label class="check"><input id="workRelocationConfirmed" type="checkbox" required><span>I verified the work-related move, the rental of my permanent home and the amounts in the same eligible period. I checked the tax-year treatment and any payment on the five-year boundary.</span></label>
   <button type="submit" class="primary">Compare the matched rent</button>
  </form>
  <p id="workRelocationResult" role="status"></p>
  <div class="inline-actions"><a href="legal/evidence/followup-procedure-work-relocation-rent-1981.pdf#page=2">Original Gazette ↗</a><a href="legal/evidence/deposit-annual2025.pdf#page=38">Tax Authority guidance ↗</a></div>
 </details>`);
 const form=$('workRelocationForm'),output=$('workRelocationResult');
 function clearResult(){output.textContent='';$('workRelocationConfirmed').checked=false;}
 form.addEventListener('input',event=>{if(event.target.id==='workRelocationConfirmed')output.textContent='';else clearResult();});
 $('rentalYear').addEventListener('change',clearResult);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const result=workRelocationRent({year:num('rentalYear'),moveDate:$('workRelocationDate').value,paid:num('workRelocationPaid'),received:num('workRelocationReceived'),confirmed:$('workRelocationConfirmed').checked});
   output.textContent=`Five-year reference ${result.fiveYearReference}. ${result.overlaps?`Deduction against the matched rent ${money(result.deduction)}. Matched rent remaining ${money(result.matchedRentAfterDeduction)}. Rent paid above the matching rent ${money(result.unusedRentPaid)}.`:'The selected tax year falls outside the reference period.'}`;
  }catch(error){output.textContent=error.message;}
 });
}

function bindDevelopmentAreaLodging(){
 $('workRelocationGuide').insertAdjacentHTML('afterend',`<details class="dp-sources" id="developmentLodgingGuide">
  <summary>Check rent or lodging near a development-area workplace · §17(13)</summary>
  <p>This deduction requires regular work in a designated development area while the family you would otherwise live with lives elsewhere. Check one eligible month of rent or one night of lodging. Use restart dates only if the break from regular work in a development area lasted at least a year.</p>
  <form id="developmentLodgingForm">
   <div class="dp-grid">
    <label>Expense type<select id="developmentKind"><option value="rent">Apartment rent for one month</option><option value="night">One night of lodging</option></select></label>
    <label>Start of regular work<input id="developmentStart" type="date" required></label>
    <label>Eligible expense date<input id="developmentExpenseDate" type="date" required></label>
    <div>${input('developmentPaid','Eligible expense for the selected month or night (₪)','')}</div>
    <div id="developmentNightlyField" hidden>${input('developmentNightly','Verified three-star nightly cap including taxes (₪)','')}</div>
    <label>First day of a qualifying break, if any<input id="developmentBreak" type="date"></label>
    <label>Return to regular work, if applicable<input id="developmentResume" type="date"></label>
   </div>
   <label class="check"><input id="developmentConfirmed" type="checkbox" required><span>I verified the development-area designation, regular workplace, family residence, amounts and any boundary date. For a night I verified the applicable Ministry of Tourism cap including taxes.</span></label>
   <button type="submit" class="primary">Check the capped expense</button>
  </form>
  <p id="developmentResult" role="status"></p>
  <div class="inline-actions"><a href="legal/evidence/followup-procedure-development-area-lodging-regulations.pdf#page=1">1977 regulations ↗</a><a href="https://www.gov.il/he/pages/pa110123-1">Tax Authority annual figures ↗</a></div>
 </details>`);
 const form=$('developmentLodgingForm'),output=$('developmentResult');
 function clearResult(){output.textContent='';$('developmentConfirmed').checked=false;}
 function syncLimit(){
  const night=$('developmentKind').value==='night';
  $('developmentNightlyField').hidden=!night;
  $('developmentNightly').disabled=!night;
 }
 syncLimit();
 form.addEventListener('input',event=>{
  if(event.target.id==='developmentConfirmed')output.textContent='';else clearResult();
  if(event.target.id==='developmentKind')syncLimit();
 });
 $('rentalYear').addEventListener('change',clearResult);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const r=developmentAreaLodging({year:num('rentalYear'),kind:$('developmentKind').value,startDate:$('developmentStart').value,expenseDate:$('developmentExpenseDate').value,paid:num('developmentPaid'),nightlyLimit:num('developmentNightly'),breakStart:$('developmentBreak').value,resumed:$('developmentResume').value,confirmed:$('developmentConfirmed').checked});
   output.textContent=`Three-year reference ${r.threeYearReference}, measured from ${r.periodStart}. ${r.kind==='rent'?'Monthly':'Nightly'} cap ${money(r.cap)}. Deduction ${money(r.deduction)}. Expense above the cap ${money(r.aboveCap)}.`;
  }catch(error){output.textContent=error.message;}
 });
}

export function bindRentalComparison(){
 document.querySelector('.rental-modes').insertAdjacentHTML('afterbegin','<a href="#investments/rent/compare" data-rental-mode="compare">Compare domestic routes</a>');
 document.querySelector('.rental-controls').insertAdjacentHTML('afterend',`<div id="rental-compare" hidden><div class="rc-hero"><div><span class="eyebrow">RENTAL INCOME / הכנסה משכירות</span><h3>One rent.<br><em>Three ways to see the tax.</em></h3><p>Follow the income from monthly receipts to annual tax. Compare ordinary taxation, 10%, and one exemption property alongside the other properties’ selected route.</p></div><div class="rc-mini-steps"><span>Under 60? Passive rent starts at 31%.</span><span>Reached 60? Lower bands can apply.</span><span>Other family rent uses the same ceiling.</span></div></div><div class="inline-actions rc-examples"><button type="button" class="subtle" data-rc-example="young">Salary + one property</button><button type="button" class="subtle" data-rc-example="older">Age 60 + one property</button><button type="button" class="subtle" data-rc-example="two">Two properties · shared ceiling</button></div><div class="rental-layout rc-layout"><form id="rcForm" class="card rental-input"><span class="eyebrow">01 / ONE TAXPAYER’S VERIFIED BASES</span><h3>Start with income, then the route.</h3>${input('rcEarned','Ordinary earned taxable income after applicable deductions · annual ₪',200000)}<p class="field-help">Ordinary earned income occupies the lower tax bands first. Include every such source attributed to this taxpayer, not cash take-home. Other passive income, foreign income, business rental, losses and special personal-exertion rental classifications need a wider assessment.</p><label for="rcAge">Age category for this tax year</label><select id="rcAge"><option value="under">Did not reach 60 during this year</option><option value="60">Reached 60 during or before this year</option></select><p class="field-help">The actual year category controls; reaching 60 is not prorated by birth month. It does not make passive rent personal-exertion income for the additional 2% layer.</p><div id="rcProperties">${property(1)}</div><div class="inline-actions"><button id="rcAddProperty" type="button" class="subtle">＋ Add property</button><button id="rcRemoveProperty" type="button" class="subtle" disabled>Remove last property</button></div><details class="rc-household"><summary>Other family rent in the shared ceiling</summary><p class="field-help">Only rent not already in the property records above. Include the spouse/minor-child amounts required by the exemption law. This household-only figure affects the ceiling; it is not added as this taxpayer’s income. Actual family attribution and separate/combined assessment must already be established.</p><div class="rc-month-grid">${RENT_MONTHS.map((m,i)=>`<div>${input('rcHousehold'+i,m,0)}</div>`).join('')}</div></details><fieldset><legend>02 / The mixed plan</legend><label for="rcExemptionKey">One eligible property uses the exemption</label><select id="rcExemptionKey"><option value="rental-1">Property 1</option></select><label for="rcOtherRoute">Other attributed properties use</label><select id="rcOtherRoute"><option value="ten">10% of their gross rent</option><option value="ordinary">Ordinary tax after their mixed-plan eligible costs</option></select><label class="check"><input id="rcExemptionVerified" type="checkbox" required> I verified residential-use evidence, selected-property exemption eligibility, all required family rent, and that no other property or taxpayer claim reuses this ceiling.</label></fieldset><fieldset><legend>03 / Separate 122(f) exception</legend><label class="check"><input id="rcTenant" type="checkbox"> The all-10% plan qualifies for the sole-dwelling rent/care deduction</label><div id="rcTenantFields" hidden>${input('rcQualifyingPaid','Verified qualifying payment · annual ₪')}<label class="check"><input id="rcTenantVerified" type="checkbox"> I verified the statutory sole dwelling including family holdings, qualifying payment/overlapping periods, no relative and no duplicate deduction. No other household rent conflicts with eligibility.</label></div><p class="field-help">Only the all-10% plan uses this separately confirmed exception, capped by payment, rent and ₪90,000. It does not deduct ordinary expenses or create a loss.</p></fieldset><details class="rc-credits" open><summary>04 / Eligible credits in each scenario</summary><p class="field-help">Enter independently verified annual credits usable against ordinary tax, separately for each plan and the no-rent baseline. The default ₪6,534 is 2.25 × ₪242 × 12 for an assumed full-year eligible resident. Verify your own entitlement. Income-dependent relief and earned-income-only caps must be resolved before entering a figure. No credits reduce the separate 10% tax; unused amounts are not refunds.</p>${['baseline','ordinary','ten','mixed'].map(k=>input('rcCredit-'+k,k==='baseline'?'No-rent baseline · eligible annual credits':labels[k]+' · eligible annual credits',6534)).join('')}</details><label class="check"><input id="rcScope" type="checkbox" required> I verified the supported full-year resident ordinary-earned-income and nonbusiness domestic residential-rental scope, recognition year, acceptable-books conditions for any lower rates, and actual age category. No other income or special regime is omitted.</label><label class="check"><input id="rcAttribution" type="checkbox" required> The rental records contain all amounts actually attributed to this taxpayer. Family aggregation, ownership and assessment allocation were checked independently.</label><label class="check"><input id="rcExpensesVerified" type="checkbox" required> I verified the separate eligible cost bases, proportional allocation, depreciation regime and absence of unmodeled losses in each compared plan. My other costs exclude any worksheet allowance applied above.</label><label class="check"><input id="rcCreditsVerified" type="checkbox" required> Each plan’s credit input is independently eligible against its ordinary tax, without double claims or unverified earned-only/income-dependent relief.</label><div class="inline-actions"><button type="submit" class="button primary">Compare the three plans →</button><button type="reset" class="subtle">Reset comparison</button></div><p id="rcStatus" class="field-help" role="status"></p></form><div class="card rental-output rc-output" id="rcResult" aria-live="polite"></div></div><div class="card rental-reading"><h3>What the route changes.</h3><div><p><strong>An exemption reduces income.</strong> A family’s relevant rent across all dwellings reduces the monthly ceiling, even where another property uses 10%. The selected remainder goes to ordinary tax, with only proportionate eligible expenses.</p><p><strong>A credit reduces ordinary tax.</strong> It cannot simply be moved onto the separate 10% charge. A route can also change an income-dependent credit’s eligibility or amount; enter the correct amount separately.</p><p><strong>Additional tax uses annual bases.</strong> The 3% test includes taxable income; from 2025 the extra 2% tests capital-source taxable income separately. Nonbusiness rent stays capital-source income even after age 60. Exempt rent is excluded.</p></div><div class="inline-actions"><a href="#ordinance/סעיף_121">Read §121 →</a><a href="#ordinance/סעיף_122">Read §122 →</a><a href="#ordinance/סעיף_121ב">Read §121B →</a><a href="./legal/rental-exemption-law.pdf" target="_blank" rel="noopener">Separate exemption law ↗</a><a href="https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=52" target="_blank" rel="noopener">Official rental examples ↗</a><a href="#forms/rental">Prepare official reporting →</a></div></div></div>`);
 $('rcAddProperty').addEventListener('click',()=>{if(records<4){records++;$('rcProperties').insertAdjacentHTML('beforeend',property(records));syncOptions();invalidate();}});$('rcRemoveProperty').addEventListener('click',()=>{if(records>1){document.querySelector(`[data-rental-property="${records}"]`).remove();rentalDepreciationAssignments.delete(records);records--;syncOptions();invalidate();}});
 function invalidate(){for(const id of ['rcScope','rcAttribution','rcExpensesVerified','rcCreditsVerified','rcExemptionVerified','rcTenantVerified'])$(id).checked=false;clear();}
 $('rcForm').addEventListener('input',e=>{if(e.target.type!=='checkbox')invalidate();else clear();if(e.target.id==='rcTenant')syncTenant();});$('rcForm').addEventListener('change',e=>{if(e.target.tagName==='SELECT')invalidate();});
 $('rcForm').addEventListener('click',e=>{const remove=e.target.closest('[data-remove-rental-depreciation]');if(remove){rentalDepreciationAssignments.delete(Number(remove.dataset.removeRentalDepreciation));syncRentalDepreciationAssignments();invalidate();return;}const b=e.target.closest('[data-rc-fill]');if(!b)return;const n=b.dataset.rcFill;if(!$('rcFill'+n).reportValidity())return;for(let i=0;i<12;i++)$(`rcRent${n}-${i}`).value=$('rcFill'+n).value;invalidate();});
 $('rcForm').addEventListener('submit',e=>{e.preventDefault();try{if($('rcForm').reportValidity())render();}catch(err){clear();$('rcStatus').textContent=err.message;}});$('rcForm').addEventListener('reset',()=>{clear();rentalDepreciationAssignments.clear();if(loadingExample)return;setTimeout(()=>{records=1;$('rcProperties').innerHTML=property(1);syncOptions();},0);});
 $('rentalYear').addEventListener('change',()=>{rentalDepreciationAssignments.clear();syncRentalDepreciationAssignments();invalidate();});document.querySelectorAll('[data-rc-example]').forEach(b=>b.addEventListener('click',()=>loadExample(b.dataset.rcExample)));$('rcResult').addEventListener('click',e=>{if(e.target.closest('#rcDownload'))download();});syncOptions();clear();
 bindRentalDepreciation(invalidate);
 bindWorkRelocationRent();
 bindDevelopmentAreaLodging();
}
