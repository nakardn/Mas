import {downloadBlob} from './localized-download.mjs';
import {nonresidentPayment,nonresidentRecipientCredit,nonresidentPreparation,nonresidentRemittanceDates,nonresidentAssessmentPeriod,nonresidentObjectionPeriod,nonresidentCSV,NONRESIDENT_PROCEDURES} from './nonresident-withholding.mjs';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),money=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2}).format(n);
const routes={payment:'Payment & gross-up',credit:'Recipient credit',remittance:'Remittance & report',assessment:'Assessment record',inspection:'Inspection & inquiry'};let route='payment',current=null;
const select=(id,title,options)=>`<label>${title}<select id="nr-${id}">${options.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`,num=(id,title,value)=>`<label>${title}<input id="nr-${id}" type="number" min="0" max="1000000000" step="any" value="${value}" required inputmode="decimal"></label>`,check=(id,text)=>`<label class="check"><input id="nr-${id}" type="checkbox" required><span>${text}</span></label>`,condition=(id,title)=>select(id,title,[['unknown','Not yet established'],['yes','Yes · established or explicitly assumed'],['no','No · use another route']]),fact=(title,value)=>`<article><span>${title}</span><b>${money(value)}</b></article>`;
function clear(){current=null;$('nonresidentResult').hidden=true;$('nonresidentPlaceholder').hidden=false;$('nonresidentStatus').textContent='';}
function unconfirm(){for(const x of $('nonresidentChecks').querySelectorAll('input'))x.checked=false;if($('nr-approvalVerified'))$('nr-approvalVerified').checked=false;}
function sync(){if(route!=='payment')return;const use=$('nr-rateSource').value==='written-approval';$('nr-approvalFields').hidden=!use;for(const x of $('nr-approvalFields').querySelectorAll('input')){x.disabled=!use;x.required=use;}}
function form(){clear();$('nonresidentCalendar').hidden=route!=='remittance';$('nonresidentAssessmentCalendar').hidden=route!=='assessment';const procedural=!!NONRESIDENT_PROCEDURES[route];$('nonresidentHeading').textContent=route==='payment'?'Follow the payment. Keep the tax trail.':route==='credit'?'Tax withheld is a credit to reconcile.':NONRESIDENT_PROCEDURES[route].title;
 for(const a of $('nonresidentWorkspace').querySelectorAll('[data-nonresident-route]')){if(a.dataset.nonresidentRoute===route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 let fields=`<div class="dp-grid"><label>Case alias · keep identifying information outside MAS<input id="nr-label" maxlength="120" value="${procedural?'Nonresident '+route+' record':'Constructed nonresident '+route}" required></label>${select('mode','Evidence state',[['scenario','Scenario · facts are explicit assumptions'],['records','Supplied independently reconciled records']])}</div>`,checks=check('scopeVerified',procedural?'This is a selected 2026 preparation record. Actual authority, documents, facts, governing rules and dates are reviewed outside MAS; statuses below are my record, not a legal conclusion.':'This is a selected 2026 component for one established recipient, covered income and reconciled year. It does not establish residence, source, final tax, a treaty entitlement or a bank/payment instruction.');
 if(route==='payment'){
  fields+=`<h4>First establish which rule applies</h4><p>A foreign transfer can be a taxable fee, a capital investment or something else. Select yes only after the actual classification, treaty and source analysis, or as an explicit scenario assumption.</p><div class="dp-grid">${condition('recipientNonresident','Recipient is nonresident for the covered payment?')}${condition('taxableIncome','Covered income is actually taxable under Israeli law?')}${condition('outside161164','Covered income is outside 161/164 withholding?')}${condition('outside108115','Payer is outside the own-liability exception in 108–115?')}${condition('outsideReit','Outside the special REIT transfer rule in 170(c)?')}${select('recipientKind','Established recipient category',[['individual','Individual · statutory 25%'],['ordinary-body','Ordinary body · current 126 rate 23%']])}${select('rateSource','Applicable rate basis',[['statutory','Selected statutory rate'],['written-approval','Actual applicable written assessing-officer approval']])}</div><fieldset id="nr-approvalFields" hidden><legend>Actual written approval · a request is insufficient</legend>${num('approvedPercent','Percentage in the applicable approval',10)}${check('approvalVerified','The actual written approval covers this recipient, income, base, payment, period and conditions. A submitted 2513, a treaty claim or a 2513/2 declaration is not substituted for it.')}</fieldset><h4>Separate the contract from the cash records</h4><div class="dp-grid">${select('contract','Covered contract amount means',[['gross','Gross · includes tax withheld from this covered amount'],['net','Net · payer bears gross-up on this covered amount']])}${num('coveredAmount','Covered taxable contract amount (₪)',100000)}${num('otherPayment','Other separately classified payment outside this covered base (₪)',0)}${num('payerFees','Separately classified additional payer fees (₪)',0)}${num('recordedWithholding','Actual recorded withholding · separate from model (₪)',25000)}${num('actualRemitted','Actual remittance allocated to that withholding (₪)',20000)}</div><p>The net clause applies only to the covered taxable part. Other amounts and fees require their own classification. A fee is not automatically outside withholding simply because it is labeled a bank fee. Use zero if there are no separately reconciled amounts.</p>`;
  checks+=check('classificationVerified','Nonresidence, Israeli taxability after source/treaty/exemption review, payer role, recipient category and the exclusions above are independently established or explicit scenario assumptions. Special bodies, REITs and already-covered withholding use their separate rules.')+check('baseVerified','The actual contract establishes gross or net tax bearing. Covered amounts, any outside-base payments, fees, currency conversion and VAT treatment are reconciled independently; I have not excluded an amount solely by its label. No same income or tax is counted twice.')+check('recordsVerified','Recorded withholding and remittance are actual matched records or explicit scenario amounts, entered separately from expected withholding. A difference requires reconciliation; it does not establish a debt, credit, refund or payment permission.');
 }else if(route==='credit'){
  fields+=`<p>Section 172 credits tax actually deducted under 170 against tax imposed on the recipient’s income for collection. Use the actual recipient assessment and evidence of deduction. The payer’s expected calculation is not a withholding certificate.</p><div class="dp-grid">${num('deducted','Actual evidenced 170 withholding for this income (₪)',25000)}${num('priorCertificateUse','Earlier use of that same withholding (₪)',5000)}${num('assessedTax','Established tax imposed on this recipient income (₪)',30000)}${num('otherCredits','Other disjoint collection credits already applied (₪)',10000)}${num('actualRemitted','Actual payer remittance · reconciliation context only (₪)',20000)}</div><p>Earlier use of this withholding is excluded from the other-credits field. The actual remittance is shown separately: this worksheet does not replace the statutory deducted-tax credit with a remittance-only cap.</p>`;
  checks+=check('assessmentVerified','The actual recipient, covered income, assessment and year are reconciled. The entered tax has already been established outside this tool; MAS is not calculating final income tax.')+check('deductionVerified','The entered withholding is actually deducted under 170 and evidenced for this same recipient and income, rather than merely expected, requested or reported by assumption. The payer’s remittance is a separate record.')+check('priorUsesVerified','The same withholding’s prior uses are complete, other collection credits are disjoint, and these amounts have not already been used in another income/year reconciliation. Any excess requires separate legal and account review.');
 }else{
  const plan=NONRESIDENT_PROCEDURES[route];fields+=`<p>${plan.intro}</p><div id="nr-evidence">${plan.steps.map(([key,title,detail],i)=>`<fieldset class="nr-step" data-nr-step="${key}"><legend>${i+1}. ${title}</legend><p>${detail}</p><div class="dp-grid"><label>Evidence state<select data-nr-state><option value="missing">Missing · establish next</option><option value="requested">Requested · waiting for evidence</option><option value="held">Held · review pending</option><option value="reviewed">Independently reviewed</option><option value="not-applicable">Not applicable · scope reviewed</option></select></label><label>Document / scope-review alias · no real identifiers<input data-nr-alias maxlength="120" placeholder="e.g. Receipt A / scope note B"></label></div></fieldset>`).join('')}</div>`;
 }
 $('nonresidentFields').innerHTML=fields;$('nonresidentChecks').innerHTML='<legend>Establish this component’s facts and limits</legend>'+checks;$('nonresidentSubmit').textContent=procedural?'Prepare the evidence trail →':'Trace the withholding component →';sync();
}
function mountRemittanceCalendar() {
 const date = (name, label, required=false) =>
  `<label>${label}<input type="date" name="${name}" ${required?'required min="2024-01-01" max="2026-12-31"':''}></label>`;
 const section = document.createElement('section');
 section.id = 'nonresidentCalendar';
 section.className = 'dp-output';
 section.hidden = true;
 section.innerHTML = `<h4>Remittance, reports and recipient certificate</h4>
  <p>Use one verified payment on which tax was actually withheld under §170(a). The payment and the deduction anchor different records.</p>
  <form id="nonresidentCalendarForm">
   <div class="dp-grid">
    <label>Who made the payment?<select name="payerKind"><option value="other">Payer other than a financial institution</option><option value="financial">Financial institution</option></select></label>
    ${date('paymentDate','Actual payment date',true)}
    ${date('deductionDate','Actual deduction date',true)}
    ${date('remittedDate','Recorded remittance date (optional)')}
    ${date('reportDate','Recorded §171 report date (optional)')}
    ${date('certificateDate','Recipient certificate issued (optional)')}
    <div id="nonresidentAnnualReportDate">${date('annualReportDate','Recorded regulation 3(c) annual report date (optional)')}</div>
   </div>
   <label class="check"><input name="confirmed" type="checkbox" required><span>I verified the payer category, the actual payment and the tax actually deducted under §170(a).</span></label>
   <button type="submit" class="primary">Compare the dates</button>
  </form>
  <p id="nonresidentCalendarStatus" role="status"></p>
  <div id="nonresidentCalendarResult" class="dp-facts"></div>
  <p>Calendar references leave room for applicable rest days, extensions and reporting arrangements. The regulation 3(c) annual reference is separate from the Form 856 filing timetable. Financial institutions keep a per-payment record with the payment documents under regulation 3(a).</p>
  <p><a href="legal/income-tax-ordinance-btl.pdf#page=143">Read §171</a> · <a href="https://olaw.org.il/takanot/takanot-5490.pdf">1992 Gazette, issue 5490</a> · <a href="https://currenge.com/wp-content/uploads/2025/12/regulation.pdf">Regulations 3–4, reproduced text</a> · <a href="https://www.gov.il/he/service/report126">Tax Authority Form 856 service</a></p>`;
 $('nonresidentForm').closest('.dp-layout').before(section);
 const form = $('nonresidentCalendarForm');
 const status = $('nonresidentCalendarStatus');
 const result = $('nonresidentCalendarResult');
 const annual = form.elements.namedItem('annualReportDate');
 form.addEventListener('input', event => {
  status.textContent = '';
  result.replaceChildren();
  if (['payerKind','paymentDate','deductionDate'].includes(event.target.name)) {
   form.elements.namedItem('confirmed').checked = false;
  }
  annual.disabled = form.elements.namedItem('payerKind').value === 'financial';
  $('nonresidentAnnualReportDate').hidden = annual.disabled;
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  try {
   const dates = nonresidentRemittanceDates({...Object.fromEntries(fields), confirmed:fields.has('confirmed')});
   const comparisons = {before:'Before reference',on:'On reference',after:'After reference','check-date':'Check the recorded date'};
   const cards = [
    ['§171 tax remittance', dates.remittance],
    ['§171 report with recipient name and address', dates.report],
    ['Regulation 3(c) annual summary', dates.annualReport],
    ['Written recipient certificate', dates.certificate],
   ];
   result.innerHTML = cards.filter(([, item]) => item).map(([label, item]) =>
    `<article><span>${label}</span><b>${item.reference}</b><span>${comparisons[item.comparison] ?? 'No action date entered'}</span></article>`
   ).join('');
   status.textContent = `Certificate references are ${dates.certificate.sixtyDays} (60 days after payment) and ${dates.certificate.march31} (31 March of the following year). The later date applies.` +
    (dates.differentDates ? ' Review why the payment and deduction dates differ.' : '');
  } catch (error) {
   result.replaceChildren();
   status.textContent = error.message;
  }
 });
}
function mountAssessmentCalendar() {
 const section = document.createElement('section');
 section.id = 'nonresidentAssessmentCalendar';
 section.className = 'dp-output';
 section.hidden = true;
 section.innerHTML = `<h4>Two dates to check after a §173 assessment</h4>
  <p>Start with the payer’s own income-tax return for the year the withholding was due. Use the notice and proof of service to check the separate objection period.</p>
  <div class="dp-grid">
   <form id="nonresidentAssessmentPeriod" aria-labelledby="nonresidentOfficerPeriod">
    <h5 id="nonresidentOfficerPeriod">Assessing officer’s period</h5>
    <label>Withholding tax year<input type="number" name="taxYear" min="2013" max="9993" required></label>
    <label>Payer’s income return filing date for that year<input type="date" name="returnDate" required></label>
    <label>Withholding assessment dispatch date (optional)<input type="date" name="dispatchDate"></label>
    <label class="check"><input name="confirmed" type="checkbox" required><span>I verified the §173 assessment, the same payer and tax year, and the ordinary §145(a)(2) filed-return rule.</span></label>
    <button type="submit" class="primary">Check the officer’s period</button>
    <div data-period-result role="status"></div>
   </form>
   <form id="nonresidentObjectionPeriod" aria-labelledby="nonresidentPayerPeriod">
    <h5 id="nonresidentPayerPeriod">Payer’s objection period</h5>
    <label>Date the assessment notice was legally served<input type="date" name="serviceDate" required></label>
    <label>Written objection date (optional)<input type="date" name="filingDate"></label>
    <details>
     <summary>Use a verified adjusted date</summary>
     <label>Adjusted date after an extension or calendar adjustment<input type="date" name="adjustedDate"></label>
     <label class="check"><input name="adjustmentConfirmed" type="checkbox"><span>I verified that this adjustment applies to this objection.</span></label>
    </details>
    <label class="check"><input name="confirmed" type="checkbox" required><span>I verified service and that the ordinary §150(a) written-objection route applies to this notice.</span></label>
    <button type="submit" class="primary">Check the objection period</button>
    <div data-period-result role="status"></div>
   </form>
  </div>
  <p>The officer’s ordinary reference is the end of the fourth year after the payer filed the income return. The ordinary written objection gives the grounds for disputing the assessment and uses a separate 30-day reference from service. Cases without a filed return, special extensions and the legal effect of dispatch or service need individual review.</p>
  <p><a href="legal/income-tax-ordinance-btl.pdf#page=143">Read §173</a> · <a href="legal/income-tax-ordinance-btl.pdf#page=136">Read §145</a> · <a href="legal/income-tax-ordinance-btl.pdf#page=138">Read §150</a> · <a href="https://www.gov.il/BlobFolder/policy/inst-01-2024/he/IncomeTax_%C2%A0inst-01-2024.pdf#page=11">Tax Authority timing examples</a></p>`;
 $('nonresidentForm').closest('.dp-layout').before(section);
 const comparisons = {before:'Before the reference date.',on:'On the reference date.',after:'After the reference date.',
  'check-filing-date':'Check the objection date against the date of service.'};
 const messages = {'review-chronology':'Check the order of the tax year, filing date and dispatch date.',
  'dates-needed':'Enter valid filing and dispatch dates.', 'tax-year-needed':'Enter a supported tax year.'};
 for (const [id, calculate, triggerFields] of [
  ['nonresidentAssessmentPeriod', nonresidentAssessmentPeriod, ['taxYear','returnDate']],
  ['nonresidentObjectionPeriod', nonresidentObjectionPeriod, ['serviceDate']],
 ]) {
  const form = $(id), output = form.querySelector('[data-period-result]');
  form.addEventListener('input', ({target}) => {
   output.replaceChildren();
   if (triggerFields.includes(target.name)) form.elements.namedItem('confirmed').checked = false;
   if (target.name === 'adjustedDate' || target.name === 'serviceDate') {
    form.elements.namedItem('adjustmentConfirmed').checked = false;
   }
  });
  form.addEventListener('submit', event => {
   event.preventDefault();
   const data = new FormData(form);
   const result = calculate({...Object.fromEntries(data), taxYear:Number(data.get('taxYear')),
    confirmed:data.has('confirmed'), adjustmentConfirmed:data.has('adjustmentConfirmed')});
   if (result.status !== 'reference') {
    output.textContent = messages[result.status] ?? 'Verify the applicable procedure and enter a valid date.';
    return;
   }
   const adjustment = result.adjustment === 'confirmed' ? `Ordinary 30-day reference ${result.calendarReference}.`
    : result.adjustment && result.adjustment !== 'none' ? 'Check the supplied adjusted date. The date shown uses the ordinary period.' : '';
   output.innerHTML = `<div class="dp-facts"><article><span>${result.adjustment==='confirmed'?'Verified adjusted date':'Ordinary calendar reference'}</span>
    <b>${result.reference}</b><span>${comparisons[result.comparison] ?? 'No comparison date entered.'}</span></article></div>
    ${adjustment ? `<p>${adjustment}</p>` : ''}`;
  });
 }
}
function read(){const p={year:2026};for(const x of $('nonresidentForm').querySelectorAll('[id^="nr-"]'))if(x.matches('input,select'))p[x.id.slice(3)]=x.type==='checkbox'?x.checked:x.type==='number'?(x.value===''?NaN:Number(x.value)):x.value;
 if(route==='payment')for(const k of ['recipientNonresident','taxableIncome','outside161164','outside108115','outsideReit'])p[k]=p[k]==='yes'?true:p[k]==='no'?false:'unknown';
 if(NONRESIDENT_PROCEDURES[route]){p.route=route;p.items=[...$('nr-evidence').children].map(x=>({key:x.dataset.nrStep,state:x.querySelector('[data-nr-state]').value,alias:x.querySelector('[data-nr-alias]').value}));}return p;
}
function render(r){current=r;let content;
 if(r.kind==='payment'){
  const fraction=r.coveredGross?r.calculatedWithholding/r.coveredGross:0;
  content=`<h3>${money(r.calculatedWithholding)}</h3><p>Modeled withholding on the selected covered taxable amount · ${r.rate}% ${r.rateSource==='statutory'?'statutory basis':'supplied written-approval basis'}</p><div class="nr-flow" aria-label="Covered gross split"><div><span>Covered gross</span><b>${money(r.coveredGross)}</b></div><span aria-hidden="true">↓</span><div class="nr-split"><div><span>Recipient · covered net</span><b>${money(r.coveredNet)}</b></div><div><span>Withheld</span><b>${money(r.calculatedWithholding)}</b></div></div></div><div class="nr-bar" role="img" aria-label="${(100-fraction*100).toFixed(2)} percent covered net and ${(fraction*100).toFixed(2)} percent withheld"><span style="width:${(1-fraction)*100}%"></span><span style="width:${fraction*100}%"></span></div><div class="dp-facts">${fact('Recipient receipt including other classified payment',r.recipientReceipt)}${fact('Payer outlay including other payment and fees',r.payerOutlay)}${fact('Actual recorded withholding entered',r.recordedWithholding)}${fact('Actual allocated remittance entered',r.actualRemitted)}${fact('Modeled less recorded withholding · signed',r.expectedLessRecorded)}${fact('Recorded withholding less remittance · signed',r.recordedLessRemitted)}</div><p>${r.inputs.contract==='net'?'Net contract: covered gross = agreed covered net ÷ (1 − rate). At 25%, a ₪100,000 net agreement requires ₪133,333.33 covered gross and ₪33,333.33 withholding.':'Gross contract: withholding = covered gross × rate; covered net = covered gross − withholding.'} Values retain precision; displayed amounts round independently. Actual payment rounding and exchange rates require the applicable records.</p><p>${r.remittedBeyondRecorded>0?'The remittance exceeds recorded withholding by '+money(r.remittedBeyondRecorded)+'. Reconcile its actual allocation; this is not an approved refund.':'Recorded withholding not matched by remittance here: '+money(r.unremittedRecorded)+'. This is a record difference, not an issued debt or a calculated legal deadline.'}</p><p>The 25%/23% calculation does not determine the recipient’s final tax. The bank can itself be included as payer under 170(a); this result is not authority for the bank or payer to execute a transfer.</p>`;
 }else if(r.kind==='credit'){
  content=`<h3>${money(r.appliedNow)}</h3><p>Selected additional collection credit against the entered assessment</p><div class="nr-credit-equation"><span>Unused evidenced withholding<br><b>${money(r.available)}</b></span><span aria-hidden="true">∩</span><span>Tax still to collect before this use<br><b>${money(r.remainingBefore)}</b></span></div><p>Apply the smaller amount. Earlier uses of the same withholding and disjoint other credits are subtracted once.</p><div class="dp-facts">${fact('Selected tax still to collect after this use',r.remainingTax)}${fact('Unused withholding · requires separate review',r.unusedWithholding)}${fact('Earlier uses of this same withholding',r.priorCertificateUse)}${fact('Other disjoint credits already applied',r.otherCredits)}${fact('Actual payer remittance · context only',r.actualRemitted)}${fact('Actual deduction less remittance · signed',r.payerRecordedDeductionLessRemittance)}</div><p>The credit uses actual evidenced deduction. Payer remittance is not an automatic cap in this model. Unused withholding does not create an automatic refund, carry-forward, treaty benefit or credit in another year.</p>`;
 }else{
  content=`<h3>${r.unresolvedItems} open evidence items</h3><p>Preparation tracker only · reviewing all items does not certify procedural completion.</p><ol class="nr-trail">${r.items.map(x=>`<li><b>${esc(x.title)}</b><span class="nr-state">${esc(x.state.replaceAll('-',' '))}</span><p>${x.alias?esc(x.alias):'No supporting alias recorded.'}</p></li>`).join('')}</ol><p>Carry this trail to the actual documents and independently established procedure. No official report, notice response, inspection record, due date or payment has been submitted or issued.</p>`;
 }
 $('nonresidentResult').innerHTML=`<span class="eyebrow">2026 · ${r.mode==='scenario'?'CONSTRUCTED / INCOMPLETE SCENARIO':'SUPPLIED RECONCILED RECORDS'}</span><h4>${esc(r.label)}</h4>${content}<button id="nr-export" type="button" class="secondary">Download this calculation / evidence trail · CSV</button>`;$('nonresidentResult').hidden=false;$('nonresidentPlaceholder').hidden=true;$('nonresidentStatus').textContent='Selected trail updated. No approval, final assessment, refund, legal deadline, submission or payment was issued.';
}
export function bindNonresidentWorkspace(){const e=document.createElement('details');e.id='nonresidentWorkspace';e.className='explainer dp-workspace lp-workspace';e.innerHTML=`<summary><strong id="nonresidentTitle" tabindex="-1">Nonresident payments & withholding · ניכוי מתושב חוץ</strong><span>＋</span></summary><div class="method"><span class="eyebrow">170–173א / PAYMENT, CREDIT & EVIDENCE</span><h3 id="nonresidentHeading"></h3><p>Withholding collects tax at the payment stage. The recipient’s income-tax assessment and the payer’s reporting duties remain separate. Start with what the payment is, who receives it and the actual applicable authority.</p><nav aria-label="Nonresident withholding route">${Object.entries(routes).map(([k,t])=>`<a href="#year-end/nonresident/${k}" data-nonresident-route="${k}">${t}</a>`).join('')}</nav><div class="dp-layout"><form id="nonresidentForm"><div id="nonresidentFields"></div><fieldset id="nonresidentChecks"></fieldset><div class="form-actions"><button id="nonresidentSubmit" type="submit" class="primary"></button><button type="reset" class="subtle">Reset this illustration</button></div><p id="nonresidentStatus" role="status"></p></form><div><div id="nonresidentPlaceholder" class="dp-output"><span class="eyebrow">INCOME → WITHHOLDING → REMITTANCE → CREDIT</span><h3>One tax trail.<br>Different responsibilities.</h3><p>A constructed ₪100,000 gross taxable payment to an individual at 25% produces ₪25,000 modeled withholding and ₪75,000 covered net. A ₪100,000 net promise has a different gross-up.</p><p>Establish the scope conditions and confirm the inputs to see the selected calculation. For procedural routes, track actual evidence with document aliases.</p><a href="#year-end/cross-border/nonresident">Prepare the separate bank declaration / 2513 route →</a></div><section id="nonresidentResult" class="dp-output" aria-label="Nonresident withholding result" hidden></section></div></div><div class="dp-explain"><h4>Withholding does not settle every tax question.</h4><p>The payer deducts, then reports and remits. The recipient reconciles the actual deduction with tax imposed on their income. A payer’s failure and a recipient’s credit are different questions; the tool keeps actual deduction and remittance separate.</p><p>Preparing Form 2513 requests a reduction; it does not grant one. The separate 2513/2 bank declaration route has limited approved payment categories and cumulative conditions. A foreign transfer, a pending request or an asserted treaty rate does not by itself select zero withholding here.</p></div><details class="dp-sources"><summary>Read the statutory text, official procedures and remaining limits</summary><p><a href="legal/income-tax-ordinance-btl.pdf#page=143" target="_blank" rel="noopener">Official-hosted Ordinance · PDF 143 ↗</a>:170 covers taxable nonresident payments with the 161/164,108–115 and REIT distinctions;171 addresses remittance/reporting;172 deducted-tax credit;173 assessment;173א inspection/inquiry. <a href="legal/income-tax-ordinance-btl.pdf#page=121" target="_blank" rel="noopener">Current 126(a) body rate · PDF 121 ↗</a> is 23% for the selected ordinary body; the retained reference to repealed127 is not revived.</p><p><a href="https://www.gov.il/he/service/itc-declaration-payment-foreign-resident" target="_blank" rel="noopener">Tax Authority Form 2513 service ↗</a> requires evidence of the payment’s nature, submission to the appropriate assessing officer and waiting for approval. Its currently linked attachment is printed2513/1,September2004; its age is disclosed rather than treated as a current-year rate table.</p><p><a href="https://www.gov.il/BlobFolder/reports/pa161225-2/he/public_announcment_pa161225-2.pdf" target="_blank" rel="noopener">Tax Authority bank-route expansion · 15 December 2025 ↗</a> requires a treaty/CRS resident recipient, a treaty/CRS-country bank account, an approved payment type and a complete2513/2 retained by the bank. Actual lists apply on the transfer day. It is a separate limited declaration route; no blanket exemption or bank acceptance is inferred. The form’s treaty-only introductory wording and its treaty/CRS footnotes must be read with the expansion letter.</p><p>Residence/source/treaty findings, all current orders and regulations, other recipient regimes, real approval conditions, REIT rates, payer representative liability, currency/rounding/fees, multi-payment aggregation and contracts, annual recipient assessment, excess-credit/refund treatment, actual reporting arrangements and calendar adjustments, service/remedies and comprehensive legal/regulatory/effective-date review remain unresolved. The seven-day171 text is a statutory baseline, not an automatically issued due date.</p><p><a href="#year-end/cross-border/nonresident">Bank declaration and application preparation →</a> · <a href="#year-end/representative/agency">Separate nonresident representative duties →</a> · <a href="#forms">Find official forms →</a></p></details></div>`;$('deemedWorkspace').insertAdjacentElement('afterend',e);
 mountRemittanceCalendar();
 mountAssessmentCalendar();
 const update=()=>{const m=location.hash.match(/^#year-end\/nonresident\/(payment|credit|remittance|assessment|inspection)$/);if(m){route=m[1];form();}};form();update();window.addEventListener('hashchange',update);
 $('nonresidentForm').addEventListener('input',ev=>{clear();if(!ev.target.closest('#nonresidentChecks')&&ev.target.id!=='nr-approvalVerified')unconfirm();});e.addEventListener('change',ev=>{if(ev.target.id==='nr-rateSource')sync();});$('nonresidentForm').addEventListener('reset',()=>setTimeout(form,0));$('nonresidentForm').addEventListener('submit',ev=>{ev.preventDefault();try{render(route==='payment'?nonresidentPayment(read()):route==='credit'?nonresidentRecipientCredit(read()):nonresidentPreparation(read()));}catch(error){clear();$('nonresidentStatus').textContent=error.message;}});$('nonresidentResult').addEventListener('click',ev=>{if(ev.target.id==='nr-export'&&current){const u=URL.createObjectURL(downloadBlob([nonresidentCSV(current)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='MAS-2026-nonresident-'+current.kind+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});
}
