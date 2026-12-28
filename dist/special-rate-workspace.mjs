import {downloadBlob} from './localized-download.mjs';
import {specialRateIncome,specialRateCSV,survivorWageWithholding,keyMoneyFilingReference,approvedIncomeSpread,KEY_MONEY_RETURN_2025} from './special-rate-income.mjs';
const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2}).format(n),pct=n=>`${(n*100).toFixed(0)}%`;
const routes={key:['124','Key money: a conditional ceiling','The 35% ceiling depends on the specified tax payment and its timing. Lower ordinary rates still apply to slices below the ceiling.'],creator:['125','A creation outside your usual occupation','A qualifying disposal by the inventor or creator can have a 40% maximum rate. A royalty, business receipt or purchased right does not automatically qualify.'],death:['125א','Income received after a death','Establish whose income it is, the source and the assessment year before applying the 40% ceiling. Employment and cash-basis business receipts follow different trails.']};
let route='creator',result=null;
const input=(key,label,value,type='number',required=true)=>`<label>${label}<input id="sr-${key}" type="${type}" value="${value}" ${type==='number'?'min="0" max="1000000000000" step="any" inputmode="decimal"':''} ${required?'required':''}></label>`;
const select=(key,label,values)=>`<label>${label}<select id="sr-${key}">${values.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
const check=(key,label,required=true)=>`<label class="check"><input id="sr-${key}" type="checkbox" ${required?'required':''}><span>${label}</span></label>`;
const value=key=>$('sr-'+key).value,number=key=>value(key)===''?NaN:Number(value(key)),checked=key=>$('sr-'+key)?.checked===true;
function clear(){result=null;$('specialRateResult').hidden=true;$('specialRatePlaceholder').hidden=false;$('specialRateStatus').textContent='';}
function sync(){
 const annual=checked('annualEnabled'), capitalLayer=Number(value('year'))>=2025;
 $('sr-annualFields').hidden=!annual;
 $('sr-annualCapitalFields').hidden=!capitalLayer;
 for(const field of $('sr-annualFields').querySelectorAll('input,select'))
  field.disabled=!annual||(!capitalLayer&&Boolean(field.closest('#sr-annualCapitalFields')));
 if(route==='key'){$('sr-filingField').hidden=value('accounting')!=='accrual';$('sr-section132Date').disabled=value('accounting')!=='accrual';}if(route==='death'){$('sr-cashBusinessVerified').required=value('deathRoute')==='cash-business';$('sr-cashCheck').hidden=value('deathRoute')!=='cash-business';}}
function paymentRow(date='2025-06-20',amount=35000){const div=document.createElement('div');div.className='sr-payment';div.innerHTML=`<label>Payment date<input data-sr-payment="date" type="date" value="${date}" required></label><label>Tax allocated to this income (₪)<input data-sr-payment="amount" type="number" min="0" max="1000000000000" step="any" value="${amount}" required></label><button type="button" class="subtle" data-sr-remove>Remove payment</button>`;$('sr-payments').append(div);$('sr-addPayment').disabled=$('sr-payments').children.length>=8;}
function survivorWagePanel() {
 const panel=document.createElement('details');
 panel.id='survivorWageWithholding';
 panel.className='finance-sources';
 panel.innerHTML=`<summary>Check withholding on wages paid to survivors</summary>
 <p>When an employer pays covered wages to a deceased employee’s survivors, it uses the lower of 40% and the rate it would have withheld on those same wages had it paid the employee. Enter the employer’s calculation for this payment.</p>
 <form id="survivorWageForm">
  <div class="sr-grid">
   ${input('survivorTaxable','Taxable wages in this payment (₪)','')}
   ${input('survivorEmployeeTax','Withholding if paid to the employee (₪)','')}
   ${input('survivorActualTax','Actual ordinary withholding (₪, optional)','','number',false)}
  </div>
  ${check('survivorConfirmed','I verified that regulation 6(a) applies to this payment and that the figures use the same taxable wages.')}
  <div class="inline-actions"><button class="primary" type="submit">Compare withholding →</button><button class="subtle" type="reset">Clear</button></div>
  <p role="status" id="survivorWageStatus"></p>
  <div class="finance-output" id="survivorWageResult" aria-live="polite" hidden></div>
 </form>
 <p>This comparison uses ordinary income-tax withholding. Regulation 6(יא) treats any applicable §121ב additional tax separately. For the annual assessment, use the worksheet below.</p>
 <p><a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=2" target="_blank" rel="noopener">Payroll regulations · 6(a) ↗</a> · <a href="./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=3" target="_blank" rel="noopener">Additional tax · 6(יא) ↗</a> · <a href="https://www.gov.il/he/service/itc-161b" target="_blank" rel="noopener">Tax Authority · death-grant reporting (Form 161ב) ↗</a></p>`;
 $('specialRateForm').before(panel);
 const output=$('survivorWageResult'),status=$('survivorWageStatus');
 const clearComparison=()=>{output.hidden=true;output.replaceChildren();status.textContent='';};
 panel.addEventListener('input',event=>{
  event.stopPropagation();
  if(event.target.id!=='sr-survivorConfirmed')$('sr-survivorConfirmed').checked=false;
  clearComparison();
 });
 const form=$('survivorWageForm');
 form.addEventListener('reset',clearComparison);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clearComparison();
  try {
   const r=survivorWageWithholding({
    taxable:number('survivorTaxable'),
    employeeTax:number('survivorEmployeeTax'),
    actualTax:value('survivorActualTax')===''?null:number('survivorActualTax'),
    confirmed:checked('survivorConfirmed'),
   });
   const difference=r.difference===null?'':r.difference===0?'<p>The reported withholding matches the reference.</p>':`<p>The reported withholding is ${money(Math.abs(r.difference))} ${r.difference>0?'above':'below'} the reference.</p>`;
   output.innerHTML=`<h4>Ordinary withholding reference: ${money(r.reference)}</h4><dl><dt>40% of taxable wages</dt><dd>${money(r.atForty)}</dd><dt>Withholding if paid to the employee</dt><dd>${money(r.employeeTax)}</dd></dl>${difference}`;
   output.hidden=false;
  } catch(err) {
   status.textContent=err.message;
  }
 });
 return panel;
}

function approvedSpreadPanel(kind) {
 const creator=kind==='creator';
 const id=creator?'creatorIncomeSpread':'keyMoneySpread';
 const panel=document.createElement('details');
 panel.id=id;
 panel.className='finance-sources sr-approved-spread';
 panel.innerHTML=`<summary>${creator?'Check an approved creator-income spread under §8(b)':'Check an approved key-money spread under §8(a)'}</summary>
 <p>${creator?'The Director can approve a period for income from a patent, model or design sold by its inventor, or copyright sold by its creator. Section 2(9) income is excluded from this spreading route. That category covers qualifying sales of work created outside the seller’s usual occupation and has a separate §125 maximum rate.':'The Director can approve spreading key money over the lease term or another period the Director sets. The 2025 guide says to obtain approval first. To prepare an inquiry, gather the lease, receipt, and expense records and confirm with your assessing office how to submit them.'}</p>
 <form>
  ${creator?`<div class="sr-grid">${select(id+'Classification','Verified income classification', [['unknown','Still to verify'],['covered','Qualifying creator sale outside §2(9)'],['excluded','Income classified under §2(9)']])}</div>`:''}
  <div class="sr-grid">${input(id+'Taxable','Taxable amount covered by the approval (₪)','')}</div>
  <label for="${id}Years">Approved amounts by tax year</label>
  <textarea id="${id}Years" rows="4" placeholder="2025 14000.50&#10;2026 6000.25" aria-describedby="${id}Help" required></textarea>
  <p class="field-help" id="${id}Help">Enter one line per year. Separate the year and amount with a space. Leave out commas and currency symbols.</p>
  ${check(id+'Confirmed','I checked the approval and copied the complete schedule for this receipt.')}
  <div class="inline-actions"><button class="primary" type="submit">Check the amounts →</button><button class="subtle" type="reset">Clear</button></div>
  <p role="status"></p>
  <div class="finance-output" data-spread-result aria-live="polite" hidden></div>
 </form>
 <p>Use the approval to confirm how each year is reported. This check compares income amounts. ${creator?'For a qualifying §125 receipt in 2025, check Form 1301 section 12 and the correct taxpayer column.':'Review each year’s tax and any §124 ceiling or payment effect separately.'}</p>
 <p><a href="./legal/income-tax-ordinance-btl.pdf#page=15" target="_blank" rel="noopener">Income Tax Ordinance · §8(${creator?'b':'a'}) ↗</a> · ${creator?'<a href="./legal/income-tax-ordinance-btl.pdf#page=8" target="_blank" rel="noopener">Income classification · §2(9) ↗</a> · <a href="./legal/evidence/filing-form1301-2025.pdf#page=7" target="_blank" rel="noopener">2025 Form 1301 · section 12 ↗</a>':'<a href="./legal/evidence/deposit-annual2025.pdf#page=84" target="_blank" rel="noopener">Tax Authority guide · Form 1321 instructions ↗</a>'}</p>`;
 $('specialRateForm').before(panel);
 const output=panel.querySelector('[data-spread-result]'),status=panel.querySelector('[role="status"]');
 const clearComparison=()=>{output.hidden=true;output.replaceChildren();status.textContent='';};
 const confirmation=$('sr-'+id+'Confirmed');
 const classification=creator?$('sr-'+id+'Classification'):null;
 const spreadForm=panel.querySelector('form');
 const fields=[$('sr-'+id+'Taxable'),$(id+'Years'),confirmation,spreadForm.querySelector('[type="submit"]')];
 const syncFields=()=>{
  for(const field of fields)field.disabled=creator&&classification.value!=='covered';
  if(classification?.value==='excluded')status.textContent='Use the §125 ceiling worksheet below if its conditions are met. Section 2(9) is excluded from §8(b).';
 };
 syncFields();
 panel.addEventListener('input',event=>{
  event.stopPropagation();
  if(event.target!==confirmation)confirmation.checked=false;
  clearComparison();
  syncFields();
 });
 spreadForm.addEventListener('reset',()=>{clearComparison();queueMicrotask(syncFields);});
 spreadForm.addEventListener('submit',event=>{
  event.preventDefault();
  clearComparison();
  try {
   if(creator&&classification.value!=='covered'){syncFields();return;}
   const {rows,allocated,difference}=approvedIncomeSpread({
    approved:confirmation.checked,taxable:value(id+'Taxable'),schedule:$(id+'Years').value,
   });
   const explanation=difference===0?'The yearly amounts match the taxable amount in the approval.':
    `The yearly amounts are ${money(Math.abs(difference))} ${difference>0?'below':'above'} the entered taxable amount. Check the approval for a missing or incorrect entry.`;
   output.innerHTML=`<h4>Yearly amounts total ${money(allocated)}</h4><p>${explanation}</p><dl>${rows.map(row=>`<dt>${row.year}</dt><dd>${money(row.amount)}</dd>`).join('')}</dl>`;
   output.hidden=false;
  } catch(err) {
   status.textContent=err.message;
  }
 });
 return panel;
}

function form(){const [section,title,intro]=routes[route];($('survivorWageWithholding')??survivorWagePanel()).hidden=route!=='death';($('keyMoneySpread')??approvedSpreadPanel('key')).hidden=route!=='key';($('creatorIncomeSpread')??approvedSpreadPanel('creator')).hidden=route!=='creator';$('specialRateHeading').textContent=title;$('specialRateIntro').textContent=intro;document.querySelectorAll('[data-sr-route]').forEach(a=>{if(a.dataset.srRoute===route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 $('specialRateFields').innerHTML=`<div class="sr-grid">${select('year','Assessment year',[[2025,'2025'],[2026,'2026'],[2024,'2024'],[2023,'2023']])}${select('mode','Evidence state',[['scenario','Scenario · constructed or incomplete figures'],['records','Reconciled records · not an assessment']])}${input('gross','Gross income in this selected component (₪)',100000)}${input('reductions','Independently established exemptions / reductions (₪)',0)}${input('ordinaryBelow','Other ordinary taxable income placed below this component (₪)',500000)}${select('bandBasis','Verified ordinary-band entitlement',route==='death'?[['personal','Personal-exertion income'],['age60','Age 60+ route'],['nonpersonal','Other income · 31% starting rate · qualified business route only']]:[['nonpersonal','Other income · 31% starting rate'],['age60','Age 60+ · lower bands available'],['personal','Independently qualified personal-exertion income']])}</div>`;
 if(route==='creator')$('specialRateFields').innerHTML+=`<div class="sr-grid">${select('asset','Disposed right',[['patent','Patent · by its inventor'],['model','Model · by its inventor'],['design','Design · by its inventor'],['copyright','Copyright · by its creator']])}</div>`;
 if(route==='key')$('specialRateFields').innerHTML+=`<h4>The allocated payment trail</h4><p class="field-help">Day 1 is the day after receipt. If you report on an accrual basis, enter the applicable §132 return deadline and the worksheet will compare it with the 30-day receipt window. The automatic rest-day calendar covers 2025–2026. Enter a separately verified payment date where an earlier-year rest day, extension or other adjustment applies.</p><div class="sr-grid">${select('accounting','Established reporting basis',[['cash','Cash'],['accrual','Accrual']])}${input('receiptDate','Receipt date','2025-06-01','date')}<div id="sr-filingField">${input('section132Date','Applicable §132 return deadline','2025-06-15','date')}</div>${input('governingDueDate','Separately verified payment date (optional)','','date',false)}</div>${check('usePaymentRestCalendar','Apply the 2025–2026 statutory payment calendar to the end of the receipt window.',false)}<div id="sr-payments"></div><button type="button" class="subtle" id="sr-addPayment">＋ Add allocated payment</button><p class="field-help">Payments are evidence for the 35% condition. They are not subtracted from the calculated tax component and do not establish a refund.</p>`;
 if(route==='death')$('specialRateFields').innerHTML+=`<div class="sr-grid">${select('deathRoute','Verified source and recipient route',[['employment','Late employment · deceased’s assessment'],['death-grant','Taxable death grant · reviewed assessment'],['cash-business','Qualified 3(ו) cash-business income · entitled recipient']])}${input('deathDate','Date of death','2025-06-01','date')}${input('receiptDate','Actual receipt date','2026-02-01','date')}</div><div class="inline-actions sr-examples"><button type="button" class="subtle" data-sr-example="400000">Example 1</button><button type="button" class="subtle" data-sr-example="1000000">Example 2</button><button type="button" class="subtle" data-sr-example="500000">Example 3</button></div><p class="field-help">Examples use Tax Authority figures for the selected 2023–2025 year. If 2026 is selected, they load the 2025 figures and switch the year.</p><p class="field-help">For this unspread component, late employment uses the established death-year assessment. Qualified 3(ו) business receipts use the entitled recipient’s receipt year. A death grant needs its own exemption, claimant and assessment-year review; the model does not assign it automatically to the deceased. Enter the independently established component after any exemption.</p><div id="sr-cashCheck">${check('cashBusinessVerified','The 3(ו) cash-basis cessation conditions and entitled recipient are established. These amounts escaped earlier tax because of cash reporting; this is not simply every receipt paid to an heir.')}</div>`;
 $('specialRateFields').innerHTML+=`<label class="check sr-annual-toggle"><input type="checkbox" id="sr-annualEnabled"><span>Add a separate annual 121ב comparison</span></label><div id="sr-annualFields"><p class="field-help">The ceiling below does not absorb additional tax. Supply annual bases that exclude this component, for the same taxpayer and assessment year.</p><div class="sr-grid">${input('annualTotal','Baseline total taxable income (₪)',700000)}</div>${check('basesVerified','The annual base belongs to the same taxpayer and year, includes all relevant income, excludes this component and contains no duplicated reductions.')}<div id="sr-annualCapitalFields"><div class="sr-grid">${input('annualCapital','Baseline capital-source taxable subset (₪)',0)}${select('componentClass','Verified 121ב component class',[['personal','Personal exertion · outside capital-source subset'],['nonpersonal','Non-personal · within capital-source subset']])}</div>${check('capitalClassVerified','The 121ב classification is independently established. A special rate alone does not decide personal exertion or the capital-source subset.')}</div></div>`;
 const checks=[['classificationVerified','The recipient, income source, residence/special-regime status and selected statutory ceiling are established. This is a resident-individual component; no treaty, company or foreign-credit regime is inferred.'],['baseVerified','Exemptions, deductible expenses and losses have already been independently established and allocated once to this gross component. No relief is inferred from its label.'],['placementVerified','This one component is placed above the supplied ordinary taxable income. Other capped/fixed-rate components, spreading, ordering and spouse allocation have been separately reconciled.'],['scopeVerified','The output is before personal credits, withholding credits and final assessment. No payment, election, entitlement, refund or filing has been approved.']];
 if(route==='creator')checks.push(['ownCreationVerified','The seller is the actual inventor/creator of the qualifying right, with the disposal classification independently reviewed.'],['outsideOccupationVerified','The invention or creation was outside the ordinary occupation. This is not an automatic 40% route for recurring royalties or professional business income.']);
 if(route==='key')checks.push(['paymentBaseVerified','The payment base and all allocated payments are independently reconciled to the qualifying income. The full 35% condition is tested even if ordinary tax is lower.'],['deadlineVerified','I checked the applicable calendar and extensions, and verified the §132 return deadline if I report on an accrual basis.'],['calendarAdjustmentVerified','I verified the separately entered payment date, including the reason it differs from the worksheet reference.']);
 if(route==='death')checks.push(['afterDeathVerified','Receipt was actually after death; same-day event ordering, source and entitlement are established.'],['recipientYearVerified','The taxpayer, assessment year, grant exemption and any disability exemption are independently established. This is the unspread component; section 8 allocation is a separate review.']);
 $('specialRateChecks').innerHTML='<legend>Establish the selected scope</legend>'+checks.map(([key,label])=>check(key,label,key!=='calendarAdjustmentVerified')).join('');$('specialRatePlaceholder').innerHTML=`<span class="eyebrow">SECTION ${section} · A MAXIMUM, NOT A FLAT RATE</span><h4>Start with the bands.<br>Apply the ceiling to each slice.</h4><p>Income below the maximum keeps its lower rate. Only higher-rate slices benefit from the ceiling. Credits and the annual additional-tax layers stay separate.</p>`;
 if(route==='key')paymentRow();sync();clear();}
function read(){const p={year:number('year'),kind:route,gross:number('gross'),reductions:number('reductions'),ordinaryBelow:number('ordinaryBelow'),bandBasis:value('bandBasis'),mode:value('mode')};for(const c of $('specialRateChecks').querySelectorAll('input'))p[c.id.slice(3)]=c.checked;
 if(route==='creator')p.asset=value('asset');if(route==='key')Object.assign(p,{accounting:value('accounting'),receiptDate:value('receiptDate'),section132Date:value('section132Date'),governingDueDate:value('governingDueDate'),usePaymentRestCalendar:checked('usePaymentRestCalendar'),payments:[...$('sr-payments').children].map(e=>({date:e.querySelector('[data-sr-payment="date"]').value,amount:Number(e.querySelector('[data-sr-payment="amount"]').value)}))});if(route==='death')Object.assign(p,{deathRoute:value('deathRoute'),deathDate:value('deathDate'),receiptDate:value('receiptDate'),cashBusinessVerified:checked('cashBusinessVerified')});if(checked('annualEnabled'))p.annual={enabled:true,total:number('annualTotal'),capital:number('annualCapital'),componentClass:value('componentClass'),basesVerified:checked('basesVerified'),capitalClassVerified:checked('capitalClassVerified')};return p;}
function renderKeyMoneyFiling(result){
 const route=keyMoneyFilingReference(result);
 if(!route)return '';
 const instructions={
  'ordinary-section-8':'The recorded payments leave the 35% condition unmet. For this ordinary property-income route, the 2025 guide points to section 8 of Form 1301. Check the correct taxpayer column before transferring the amount.',
  'office-review-065':'The payment check meets the modeled condition. For an accepted capped case, the 2025 guide points to Form 1301 field 065. The field appears in the office section of the printed return. The guide says additional fields can be opened in the last section of the online return.',
  'no-taxable-component':'The supplied deductions leave zero taxable income in this component. Check the reporting of the gross receipt and expenses against the annex instructions.',
 };
 const returnPage=route==='office-review-065'?18:6;
 return `<section class="sr-note"><h4>2025 return preparation</h4><p>${instructions[route]}</p>
  <p>Use section 2 of Form 1321 to list the receipt, allowable expenses and net amount. Keep the receipt date and any advance payment date and amount with the records. Spreading the receipt under §8(a) requires prior Tax Authority approval.</p>
  <div class="inline-actions"><a href="${KEY_MONEY_RETURN_2025.annex}" target="_blank" rel="noopener">Form 1321 · section 2 ↗</a><a href="${KEY_MONEY_RETURN_2025.return}#page=${returnPage}" target="_blank" rel="noopener">Form 1301 ↗</a><a href="${KEY_MONEY_RETURN_2025.guide}" target="_blank" rel="noopener">Tax Authority instructions ↗</a></div>
 </section>`;
}
function render(r){result=r;$('specialRatePlaceholder').hidden=true;$('specialRateResult').hidden=false;const bars=r.bands.map(b=>`<li><div class="sr-band-label"><b>${money(b.base)}</b><span>${pct(b.ordinaryRate)} → ${pct(b.appliedRate)}</span></div><div class="sr-track" aria-hidden="true"><i style="width:${b.ordinaryRate/.47*100}%"></i><b style="width:${b.appliedRate/.47*100}%"></b></div><p>${money(b.from)}–${money(b.to)} in the ordinary income stack · selected tax ${money(b.tax)}</p></li>`).join('');
 $('specialRateResult').innerHTML=`<span class="eyebrow">${routes[r.kind][0]} · ${r.mode==='scenario'?'CONSTRUCTED / INCOMPLETE SCENARIO':'SUPPLIED RECONCILED RECORDS'}</span><h3>${money(r.cappedComponent)}</h3><p>Selected ordinary tax component before credits${r.cap===null?' · the supplied payment trail does not meet the 35% condition.':` · ${pct(r.cap)} ceiling.`} ${r.annual?'Annual additional tax is shown separately below.':'Annual additional tax has not been calculated.'}</p><div class="sr-summary"><div><span>Taxable component</span><strong>${money(r.taxable)}</strong></div><div><span>Without this ceiling</span><strong>${money(r.ordinaryComponent)}</strong></div><div><span>Ceiling reduction</span><strong>${money(r.capReduction)}</strong></div></div><ol class="sr-bands">${bars||'<li>No taxable income remains after the supplied reductions.</li>'}</ol>${r.payment?`<div class="sr-note"><h4>35% payment-condition evidence</h4><p>Day 30 after receipt · <b>${r.payment.receiptPlus30}</b>${r.payment.skippedReceiptDays.length?`<br>After statutory rest days · <b>${r.payment.receiptCalendarReference}</b> (${r.payment.skippedReceiptDays.map(day=>day.reason).join(', ')})`:''}${r.payment.section132Date?`<br>Applicable §132 return deadline · <b>${r.payment.section132Date}</b>`:''}<br>Date used for the comparison · <b>${r.payment.governingDueDate}</b>${r.payment.independentlyAdjusted?' (independently verified)':''}</p><p>Required at 35%: ${money(r.payment.requiredAt35)}<br>Allocated by the date used: ${money(r.payment.paidByDate)}<br>Shortfall: ${money(r.payment.shortfall)}<br>All recorded payments: ${money(r.payment.allRecorded)}</p><p>${r.payment.paymentConditionMet?'The supplied trail meets the numerical/date payment condition. Other legal conditions remain independently established.':'The supplied trail does not establish the ceiling. Ordinary rates remain in this comparison.'} Payment amounts are not credited against this component here.</p></div>`:''}${r.death?`<div class="sr-note"><h4>Recipient and year trail</h4><p>${r.death.taxpayer} · assessment ${r.year}<br>Death ${r.death.deathDate} · receipt ${r.death.receiptDate}</p>${r.death.fields?`<p><b>${r.year} employment/death-grant field preparation</b><br>${r.death.fields.ordinaryFields}: ${money(r.death.fields.ordinary)}<br>${r.death.fields.specialFields}: ${money(r.death.fields.special)}</p><p>${r.death.fields.review} The two entries together equal the verified taxable receipt. Confirm the actual form and claimant. <a href="${r.death.fields.source}" target="_blank" rel="noopener">Tax Authority reporting example ↗</a></p>`:'<p>No employment-field split is inferred for business-heir income or an unreviewed year’s form.</p>'}</div>`:''}${r.annual?`<div class="sr-note"><h4>Separate annual 121ב increment</h4><p>General 3% layer: ${money(r.annual.generalIncrement)}<br>${r.year>=2025?`Capital-source 2% layer: ${money(r.annual.capitalIncrement)}<br>`:''}Selected component plus annual increment: <b>${money(r.selectedComponent)}</b></p><p>The annual comparison uses a separate taxable-income threshold of ${money(r.annual.before.threshold)}. This subtotal is before credits and is not the taxpayer’s final annual tax.</p></div>`:''}<p>Eligibility, ordinary-band entitlement, reductions and placement are supplied independently. Credits, actual withholding, foreign credits, spreading, final assessment and refunds are not calculated.</p>${renderKeyMoneyFiling(r)}<button type="button" id="sr-export" class="subtle">Export the calculation trail ↓</button>`;$('specialRateResult').focus({preventScroll:true});$('specialRateResult').scrollIntoView({behavior:'instant',block:'start'});$('specialRateStatus').textContent='Selected component calculated. No assessment, payment or refund was made.';}
export function bindSpecialRateWorkspace(){const e=document.createElement('details');e.id='specialRateWorkspace';e.className='explainer';e.innerHTML=`<summary><div><span class="eyebrow">SPECIAL CEILINGS /124 ·125 ·125א</span><strong>A maximum rate leaves room below.</strong></div><span>＋</span></summary><div class="finance-body"><div class="finance-hero"><div><span class="eyebrow">שיעור מס מרבי · תקרה, לא שיעור אחיד</span><h3 id="specialRateTitle" tabindex="-1">A ceiling.<br>Not the whole bill.</h3><p>Some receipts have a maximum ordinary tax rate. See which slices keep their lower rate, which meet the ceiling, and what still needs a separate review.</p></div><div class="finance-equation"><span><b>35% · qualifying key money</b><small>Specified payment and timing conditions matter.</small></span><span><b>40% · selected creator / post-death income</b><small>Lower ordinary bands and separate annual tax still matter.</small></span></div></div><nav class="sr-tabs" aria-label="Special-rate income route">${Object.entries(routes).map(([key,[s,t]])=>`<a href="#year-end/special-rates/${key}" data-sr-route="${key}">${s} · ${key==='key'?'Key money':key==='creator'?'Inventor / creator':'After death'}</a>`).join('')}</nav><h4 id="specialRateHeading"></h4><p id="specialRateIntro"></p><form id="specialRateForm"><div id="specialRateFields"></div><fieldset id="specialRateChecks"></fieldset><div class="inline-actions"><button class="primary" type="submit">Trace the ceiling →</button><button class="subtle" type="reset">Reset special-rate inputs</button></div><p role="status" id="specialRateStatus"></p></form><div id="specialRatePlaceholder" class="finance-output"></div><div id="specialRateResult" class="finance-output" tabindex="-1" hidden></div><details class="finance-sources"><summary>Read the law, source differences and reporting limits</summary><p><a href="#ordinance/סעיף_124">124 · Key-money ceiling →</a> · <a href="#ordinance/סעיף_125">125 · Inventor/creator ceiling →</a> · <a href="#ordinance/סעיף_125א">125א · Income after death →</a> · <a href="./legal/income-tax-ordinance-btl.pdf#page=119" target="_blank" rel="noopener">Official-hosted law PDF119–120 ↗</a></p><p><a href="./legal/evidence/deposit-annual2025.pdf#page=38" target="_blank" rel="noopener">Authority 2025 guide PDF38 / printed36 ↗</a> explains the full key-money payment condition and earlier accrual date, with field065 and separate approval for spreading. The optional calendar uses the <a href="https://fs.knesset.gov.il/9/law/9_lsr_209361.PDF#page=3" target="_blank" rel="noopener">Interpretation Law §10</a> and the <a href="https://www.btl.gov.il/Laws1/00_0032_000000.pdf#page=4" target="_blank" rel="noopener">statutory rest-day provision</a>. Confirm other applicable adjustments separately. Eviction expenses and depreciation require their own review.</p><p><a href="./legal/evidence/deposit-annual2025.pdf#page=40" target="_blank" rel="noopener">Authority 2025 guide PDF40 / printed38 ↗</a> distinguishes a maximum from a fixed rate and gives three post-death employment examples. Its heading’s258/272 wording conflicts with the body/examples: this tool preserves the body/example allocation and flags that difference. The retained official law PDF also prints a124 cross-reference as161 where the structured reading has121; no Hebrew source has been silently rewritten.</p><p>Late employment and qualified cash-business receipts are different source/recipient/year routes. Death-grant and disability exemptions must be established separately. <a href="#year-end/severance">Severance and allocation →</a> · <a href="#year-end/disability">Approved disability period →</a> · <a href="#year-end/timing/rent">Receipt-year timing →</a> · <a href="#year-end/estate">Estate preparation →</a></p><p>Ordinary bands cover 2023–2026. The Tax Authority reporting examples also cover <a href="https://www.gov.il/BlobFolder/policy/inst-05-2024/he/IncomeTax_inst-05-2024.pdf#page=48" target="_blank" rel="noopener">2023 (§9.16)</a> and <a href="https://www.gov.il/BlobFolder/policy/inst-07-2025/he/IncomeTax_inst-07-2025.pdf#page=49" target="_blank" rel="noopener">2024 (§9.17)</a>. The worksheet shows field allocations for 2023–2025. 8(a)/(b)/(c) approval/spreading, multiple special-rate ordering, credits, treaty/company regimes, tax-payment acceptance and comprehensive historical/regulatory/effective-date reviews remain unfinished.</p></details></div>`;$('incomeTimingWorkspace').insertAdjacentElement('afterend',e);const update=()=>{const m=location.hash.match(/^#year-end\/special-rates\/(key|creator|death)$/);if(m){route=m[1];form();}};form();update();window.addEventListener('hashchange',update);
 e.addEventListener('input',event=>{clear();if(!event.target.closest('#specialRateChecks')&&event.target.id!=='sr-cashBusinessVerified'&&event.target.id!=='sr-basesVerified'&&event.target.id!=='sr-capitalClassVerified')for(const c of $('specialRateForm').querySelectorAll('input[type="checkbox"]:not(#sr-annualEnabled):not(#sr-usePaymentRestCalendar)'))c.checked=false;sync();});e.addEventListener('click',event=>{const example=event.target.closest('[data-sr-example]');if(example){
 const year=Math.min(Number(value('year')),2025);
 form();
 $('sr-year').value=String(year);
 $('sr-ordinaryBelow').value=example.dataset.srExample;
 $('sr-deathRoute').value='death-grant';
 $('sr-deathDate').value=year+'-06-01';
 $('sr-receiptDate').value=year+'-07-01';
 sync();
 $('specialRateStatus').textContent='Loaded the '+year+' Tax Authority example with a taxable grant of '+money(100000)+' and other ordinary income of '+money(Number(example.dataset.srExample))+'. Verify the claimant, year and exemptions for your own records.';
 }if(event.target.id==='sr-addPayment'){paymentRow();clear();for(const c of $('specialRateChecks').querySelectorAll('input'))c.checked=false;}const r=event.target.closest('[data-sr-remove]');if(r){r.closest('.sr-payment').remove();clear();$('sr-addPayment').disabled=false;for(const c of $('specialRateChecks').querySelectorAll('input'))c.checked=false;}});
 $('specialRateForm').addEventListener('reset',()=>setTimeout(form,0));$('specialRateForm').addEventListener('submit',event=>{event.preventDefault();try{render(specialRateIncome(read()));}catch(error){clear();$('specialRateStatus').textContent=error.message;}});$('specialRateResult').addEventListener('click',event=>{if(event.target.id==='sr-export'&&result){const u=URL.createObjectURL(downloadBlob([specialRateCSV(result)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=`MAS-${result.year}-special-${result.kind}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});
}
