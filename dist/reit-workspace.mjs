import {downloadBlob} from './localized-download.mjs';
import {reitWithholding, REIT_EXAMPLE, reitAssociationAttribution, reitAssetTests, reitDistributionTests, reitFounderTransfer, reitIncomeAttribution, reitListedTransfer, reitPurchaseTax, reitRentalHousingDates, reitShareLoss, reitSupervisedResale, REIT_RENTAL_HOUSING_AMENDMENT_DATE} from './reit.mjs';
import {calendarAnniversary} from './service-calendar.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',maximumFractionDigits:2,minimumFractionDigits:2}).format(n);
const CIRC='https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-4-2018/he/Policy_IncomeTaxProfessionalInst_hoz_04_2018_ACC.pdf',LAW='legal/income-tax-ordinance-btl.pdf';
const kinds={ordinary:{label:'Other attributed income',rate:'47%',note:'Highest §121 reference withholding; final ordinary tax can differ.'},rental:{label:'Qualifying rental income',rate:'20%',note:'Verified non-short-held qualifying rental income / specified real gain.'},capital:{label:'Verified 25% capital component',rate:'25%',note:'Only the independently verified ordinary post-2012, non-material-holder component; no historical splits.'},irregular:{label:'Irregular income',rate:'70%',note:'Shareholder route; separate from the fund’s 60% treatment.'}};
const topics={investor:{title:'Start with the issuer’s breakdown.',text:'A fund invests in property. Its payment to you can contain several income sources, each with its own treatment. A REIT payment is not automatically one ordinary dividend.',steps:['Obtain the issuer/bank distribution breakdown, payment date, gross taxable amounts and actual withholding certificate. Keep cash, taxable income and depreciation-equivalent amounts separate.','Verify each income category and the holder’s rate conditions. Keep already-taxed fund dividends, historic gains, written reductions, exempt holders and treaty treatment outside this worksheet.','Reconcile the complete annual return separately: final ordinary tax, personal relief, additional tax under 121B, recognized share losses and actual withholding evidence. Fund losses do not pass to the investor.'],section:'64א5'},fund:{title:'Status is a set of continuing conditions.',text:'The fund’s property, borrowing, ownership and distribution tests all matter. A passing asset ratio alone does not establish REIT status.',steps:['Verify incorporation, management, actual listing history, permitted activity and shareholder rights/grouping. Identify the correct valuation dates and consistent valuation method.','Reconcile the current statutory assets and borrowing tests, including the 2026 property-under-construction category and 20% paid-cost condition. Read the actual amendment and its transition.','Track taxable-income and property-gain distributions, depreciation adjustments, accountant confirmation and any failure/cure/cessation. The 2018 circular is historical guidance for rules later amended.'],section:'64א3'},transfer:{title:'A property transfer is its own tax event.',text:'Founding transfers, post-listing transfers, rental acquisitions and property-association holdings have different conditions and tax records.',steps:['Choose the actual route: founding pre-listing transfer (§64A7), rental-property acquisition (§64A7A), post-listing deferral (§64A7B), or association holding (§64A7C). Verify that route’s operative period and approvals.','Collect property/share valuations, historic basis and dates, share/cash consideration, rights, holder status, trustee records, building permissions and rental certifications. No relief is created by this checklist.','For a purchase before 31 March 2026, check whether the prior construction-completion period was still open on that date. Keep the dates and any written Director approval for an extension. Keep the fund buyer’s purchase-tax benefit separate from a builder’s incentive and its required pre-sale/pre-completion approval.'],section:'64א7'}};
topics['share-loss']={title:'Check a loss from selling REIT shares.',text:'The special offset applies to eligible taxable income the same fund transferred in the year of the share sale.',steps:['Use the loss and transfer records from the broker and fund.','Keep irregular income and dividends from profits already taxed in the fund separate.'],section:'64א8'};
let current=null;
function clear(){current=null;$('reitResult').hidden=true;$('reitPlaceholder').hidden=false;$('reitStatus').textContent='Check the source categories and confirm both statements. Edits clear the result and download.';}
export function setReitTopic(topic='investor'){if(!topics[topic])topic='investor';const t=topics[topic];$('reitTopic').innerHTML=`<span class="eyebrow">${topic==='investor'?'01 / THE INVESTOR':topic==='fund'?'02 / THE FUND':topic==='transfer'?'03 / THE TRANSFER':'SHARE SALE'}</span><h3>${t.title}</h3><p>${t.text}</p><ol>${t.steps.map(s=>`<li>${s}</li>`).join('')}</ol><a href="#ordinance/${encodeURIComponent('סעיף_'+t.section)}">Read the section and explanation →</a>`;document.querySelectorAll('[data-reit-topic]').forEach(a=>{if(a.dataset.reitTopic===topic)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});$('reitCalculator').hidden=topic!=='investor';$('reitIncomeAttribution').hidden=topic!=='investor';$('reitAssessment').hidden=topic!=='investor';$('reitRentalDates').hidden=topic!=='fund';$('reitAssetTests').hidden=topic!=='fund';$('reitDistributions').hidden=topic!=='fund';$('reitFundTools').hidden=!['fund','transfer'].includes(topic);for(const button of $('reitFundTools').querySelectorAll('[data-reit-tool-group]'))button.hidden=button.dataset.reitToolGroup!==topic;$('reitShareLoss').hidden=topic!=='share-loss';$('reitPurchaseTax').hidden=topic!=='transfer';$('reitFounderTransfer').hidden=topic!=='transfer';$('reitListedTransfer').hidden=topic!=='transfer';$('reitSupervisedResale').hidden=topic!=='transfer';$('reitAssociation').hidden=topic!=='transfer';}
function input(){return {year:2026,...Object.fromEntries(Object.keys(kinds).map(k=>[k,Number($('reit-'+k).value)])),classificationVerified:$('reitClassification').checked,holderScopeVerified:$('reitHolder').checked};}
function render(example=false){current=reitWithholding(input());const r=current;
 $('reitResult').innerHTML=`<span class="eyebrow">${example?'CONSTRUCTED EXAMPLE · ':''}2026 / REFERENCE WITHHOLDING</span><h3>One payment. Separate tax sources.</h3><div class="reit-total"><span>Reference cash after withholding</span><strong>${fmt(r.cash)}</strong><small>Gross ${fmt(r.gross)} − reference withholding ${fmt(r.withholding)}</small></div><div class="reit-bars">${r.components.map(c=>`<div><div class="reit-bar-label"><strong>${kinds[c.kind].label}</strong><span>${fmt(c.withholding)} · ${c.rate*100}%</span></div><div class="reit-track" role="img" aria-label="${kinds[c.kind].label}: gross ${fmt(c.gross)}, reference withholding ${fmt(c.withholding)}, remaining cash ${fmt(c.cash)}"><i class="${c.kind}" style="width:${c.gross?c.rate*100:0}%"></i></div></div>`).join('')}</div><p class="field-help">Colored portions show reference withholding within each category’s gross amount. Each row has its own scale; pale portions show remaining cash.</p><p class="notice">This is not final annual tax, a refund or an assessment. No personal relief, loss offset, additional tax under §121B, fund tax or actual bank withholding reconciliation is calculated.</p><div class="inline-actions"><button class="button secondary" type="button" id="reitDownload">↓ Download components</button><a href="#ordinance/${encodeURIComponent('סעיף_64א5')}">Why these rates? →</a><a href="#investments/surcharge">Check additional-tax layers →</a></div>`;
 $('reitPlaceholder').hidden=true;$('reitResult').hidden=false;$('reitStatus').textContent=example?'Constructed example loaded. These are invented teaching amounts, not an official worked example.':'Reference components updated within the confirmed scope.';const h=$('reitResult').querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true});$('reitResult').scrollIntoView({behavior:'instant',block:'start'});
}
function bindReitIncomeAttribution(after) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitIncomeAttribution';
 panel.hidden=true;
 const amount=(name,label)=>`<label>${label} · ₪<input name="${name}" type="number" min="0" max="10000000000" step=".01" value="0" required></label>`;
 panel.innerHTML=`<h3>Who pays tax on this REIT income?</h3>
  <p>For one verified category, compare the part transferred to shareholders under §64א9 with the part taxed in the fund. The individual shareholder’s share is entered separately.</p>
  <form id="reitIncomeAttributionForm">
   <div class="rpt-grid">
    <label>Income category<select name="category"><option value="irregular">Irregular income</option><option value="rental">Qualifying rental-housing income or gain</option><option value="shortHeld">Sale of short-held property</option><option value="other">Other verified taxable income</option></select></label>
    <label>Fund income tax year<select name="earnedYear"><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></label>
    <label>Date of the verified transfer <small>Required when income was transferred</small><input name="transferDate" type="date"></label>
    ${amount('total','Fund taxable income in this category')}
    ${amount('transferred','Amount actually transferred to all shareholders under §64א9')}
    ${amount('shareholderShare','Individual shareholder’s verified share of that transfer')}
   </div>
   <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified the taxable income, transfer treatment and shareholder share. I am comparing an ordinary individual with no special exemption or treaty treatment.</label>
   <button type="submit" class="button primary">Compare fund and shareholder tax</button>
  </form>
  <div class="dp-result" id="reitIncomeAttributionResult" role="status" hidden></div>
  <p class="field-help">Selected rates are before any applicable additional tax. Later dividends from profits already taxed in the fund, foreign-tax deductions and any loss offsets require separate review.</p>
  <div class="inline-actions"><a href="${LAW}#page=61" target="_blank" rel="noopener">Ordinance · §64א4 ↗</a>
   <a href="${CIRC}#page=27" target="_blank" rel="noopener">Tax Authority Circular 04/2018 · income taxed in the fund ↗</a>
   <a href="#investments/reit/fund">Check the distribution requirements →</a></div>`;
 after.after(panel);
 const form=panel.querySelector('form'), f=form.elements, out=panel.querySelector('#reitIncomeAttributionResult');
 form.addEventListener('input',event=>{
  if(event.target!==f.confirmed) f.confirmed.checked=false;
  out.hidden=true;
  out.textContent='';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  out.hidden=false;
  try {
   const r=reitIncomeAttribution({category:f.category.value,earnedYear:Number(f.earnedYear.value),transferDate:f.transferDate.value,
    total:f.total.valueAsNumber,transferred:f.transferred.valueAsNumber,shareholderShare:f.shareholderShare.valueAsNumber,confirmed:f.confirmed.checked});
   const total=r.transferred+r.fund.base;
   const share=total?100*r.transferred/total:0;
   const tax=(side,component)=>component.tax===null?(side==='fund'?'Apply the ordinary fund rules to this category.':'Apply the shareholder’s applicable rate to this category.'):
    `Tax on the entered amount ${fmt(component.tax)}${component.rate===null?'':` at ${component.rate}%`}.`;
   out.innerHTML=`<h4>Transferred ${fmt(r.transferred)} · Taxed in the fund ${fmt(r.fund.base)}</h4>
    <div class="reit-track" role="img" aria-label="${fmt(r.transferred)} transferred; ${fmt(r.fund.base)} retained"><i class="rental" style="width:${share}%"></i></div>
    <p>Fund tax year ${r.fundYear}. ${tax('fund',r.fund)}</p>
    <p>Individual share ${fmt(r.shareholder.base)}${r.shareholderYear?` · Transfer tax year ${r.shareholderYear}`:''}. ${tax('holder',r.shareholder)}</p>`;
  }catch(error){out.textContent=error.message;}
 });
}

function bindReitAssessment(after) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitAssessment';
 panel.hidden=true;
 panel.innerHTML=`<h3>Who can challenge a REIT assessment?</h3>
  <label for="reitAssessmentIssue">What does the notice concern?</label>
  <select id="reitAssessmentIssue"><option value="">Choose the issue on the notice</option><option value="fund">The assessment issued to the fund</option><option value="shareholder">The effect on my own reported income</option><option value="balance">An additional charge or refund from the fund assessment</option></select>
  <p id="reitAssessmentResult" role="status">Compare the notice with the fund’s statement and your own assessment.</p>
  <div class="inline-actions"><a href="#ordinance/סעיף_64א6">Read §64א6 →</a><a href="${LAW}#page=62" target="_blank" rel="noopener">Read the official Ordinance ↗</a><a href="${CIRC}#page=30" target="_blank" rel="noopener">Read the Tax Authority circular ↗</a></div>`;
 after.after(panel);
 const outcomes={
  fund:'Only the fund can object or appeal the assessment issued to it. Ask the fund for the assessment and any objection or appeal on that assessment.',
  shareholder:'You can object or appeal how the fund’s assessment affects your own income. Compare your notice with the fund’s statement and the amount attributed to you.',
  balance:'The authority collects the additional tax or issues the refund under this provision through the fund. Reconcile any change in your own income with your assessment and the fund’s statement.'
 };
 panel.querySelector('select').addEventListener('change',event=>{
  panel.querySelector('[role=status]').textContent=outcomes[event.target.value]??'Compare the notice with the fund’s statement and your own assessment.';
 });
}

function bindReitAssociation(after) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitAssociation';
 panel.hidden=true;
 const number=(name,label,min=0,max=1e10,step='.01')=>`<label>${label}<input name="${name}" type="number" min="${min}" max="${max}" step="${step}" required inputmode="decimal"></label>`;
 const pct=(name,label,min=0)=>number(name,label,min,100,'any');
 panel.innerHTML=`<h3>Attribute a property association’s figures to the REIT and another shareholder</h3>
  <p>Use one qualifying acquisition from 2023 through 2026 and a holding that remained unchanged through year end. Use a negative amount for a loss.</p>
  <form id="reitAssociationForm">
   <div class="rpt-grid">
    <label>First date the qualifying acquisition threshold was met<input name="acquired" type="date" min="2023-01-01" max="2026-12-31" required></label>
    ${pct('control','Means of control acquired in qualifying purchases and still held · %',50)}
    ${pct('fundHolding','REIT’s share of the holding used for attribution · %')}
    ${number('annualResult','Association taxable income or loss for the full tax year · ₪',-1e10)}
    ${number('assets','Association assets at the verified snapshot · ₪')}
    ${number('liabilities','Association liabilities at the same snapshot · ₪')}
    ${pct('otherProfitRights','Other shareholder’s rights to association profits · %')}
    ${number('postAcquisitionResult','Verified association taxable income or loss from acquisition for the other shareholder’s comparison · ₪',-1e10)}
   </div>
   <label class="rpt-check"><input name="includeHistorical" type="checkbox"> Include a deemed dividend of pre-acquisition retained profits for the other shareholder.</label>
   <fieldset id="reitAssociationHistorical" hidden disabled><legend>Pre-acquisition profits under §64א7ג(e)(3)</legend><div class="rpt-grid">
    ${number('eligibleProfit','Association retained profits independently verified for this dividend rule · ₪')}
    ${pct('holding','Other shareholder’s holding for the deemed dividend · %')}
    <label>Actual tax payment date <small>Optional</small><input name="paidOn" type="date"></label>
   </div></fieldset>
   <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified the qualifying association, how the holding was acquired, the separate bases and percentages, and any required advance approval.</label>
   <button type="submit" class="button primary">Calculate attribution</button>
  </form>
  <div class="dp-result" id="reitAssociationResult" role="status" hidden></div>
  <p class="field-help">Prior association losses, foreign losses and taxes, and the pre-acquisition losses of individual shareholders follow separate rules. The worksheet shows attributed amounts and a payment reference before any final tax calculation.</p>
  <div class="inline-actions"><a href="${LAW}#page=64" target="_blank" rel="noopener">Ordinance · §64א7ג ↗</a>
   <a href="${CIRC}#page=16" target="_blank" rel="noopener">Tax Authority Circular 04/2018 · attribution ↗</a></div>`;
 after.after(panel);
 const form=panel.querySelector('form'), f=form.elements, out=panel.querySelector('#reitAssociationResult');
 const historical=panel.querySelector('#reitAssociationHistorical');
 form.addEventListener('input',event=>{
  historical.hidden=historical.disabled=!f.includeHistorical.checked;
  if(event.target!==f.confirmed) f.confirmed.checked=false;
  out.hidden=true;
  out.textContent='';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  out.hidden=false;
  try{
   const n=name=>f.namedItem(name).valueAsNumber;
   const r=reitAssociationAttribution({acquired:f.acquired.value,control:n('control'),fundHolding:n('fundHolding'),
    annualResult:n('annualResult'),assets:n('assets'),liabilities:n('liabilities'),otherProfitRights:n('otherProfitRights'),
    postAcquisitionResult:n('postAcquisitionResult'),confirmed:f.confirmed.checked,
    historical:f.includeHistorical.checked?{eligibleProfit:n('eligibleProfit'),holding:n('holding'),paidOn:f.paidOn.value}:null});
   out.innerHTML=`<h4>REIT’s attributed taxable income or loss · ${fmt(r.fundResult)}</h4>
    <p>Income uses ${r.days} of ${r.fullDays} calendar days, counting the acquisition date. The REIT’s share of assets is ${fmt(r.fundAssets)} and its share of liabilities is ${fmt(r.fundLiabilities)} at the entered snapshot.</p>
    <h4>Other shareholder’s attributed taxable income or loss · ${fmt(r.otherResult)}</h4>
    <p>Uses the verified post-acquisition amount and this shareholder’s profit rights.</p>
    ${r.legacy?`<h4>Other shareholder’s deemed dividend · ${fmt(r.legacy.base)}</h4><p>Four-year payment reference ${r.legacy.reference}.${r.legacy.later===null?'':r.legacy.later?' The entered payment follows the reference. Review interest and indexation.':' The entered payment is within the ordinary deferral.'}</p>`:''}`;
  }catch(error){out.textContent=error.message;}
 });
}

function bindReitSupervisedResale(after) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitSupervisedResale';
 panel.hidden=true;
 panel.innerHTML=`<h3>Purchase tax on supervised rental housing sold to a landlord</h3>
  <p>Use one verified sale of all covered units to a single buyer who committed to at least 10 more years of residential rental. The seller’s first 15 years and the special 20-year rule use the seller’s qualifying rental period.</p>
  <form id="reitSupervisedResaleForm">
   <div class="rpt-grid">
    <label>Start of the seller’s qualifying rental period<input name="rentalStart" type="date" required></label>
    <label>Sale date<input name="sale" type="date" required></label>
    <label>Verified sale value of the right sold · ₪<input name="value" type="number" min=".01" max="10000000000" step=".01" required></label>
    <label>Government housing company approval of at least 10 years<select name="certification"><option value="pending">Still to verify</option><option value="approved">Approval verified</option><option value="absent">No approval for this route</option></select></label>
    <label>Annual certificates already due<select name="followup" disabled><option value="pending">Still to verify</option><option value="current">All certificates due are verified, or none are due yet</option><option value="missing">A required certificate is missing</option></select></label>
    <label>Verified tax under the continuing-rental route · ₪ <small>Optional</small><input name="conditionalTax" type="number" min="0" max="10000000000" step=".01" disabled></label>
   </div>
   <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified the paragraph (4) property category, the qualifying rental timeline and the sale and rental commitment records.</label>
   <button type="submit" class="button primary">Compare purchase-tax routes</button>
  </form>
  <div class="dp-result" id="reitSupervisedResaleResult" role="status" hidden></div>
  <p class="field-help">Section 90א governs the initial payment date. The Director must be satisfied with the security for the 15% tax if it becomes payable. Verify the security terms and annual certificates separately.</p>
  <div class="inline-actions"><a href="${LAW}#page=66" target="_blank" rel="noopener">Ordinance · §64א10א ↗</a>
   <a href="legal/evidence/followup-historical-reit-gazette2933.pdf#page=171" target="_blank" rel="noopener">Enacted 2021 rules ↗</a></div>`;
 after.after(panel);
 const form=panel.querySelector('form'), f=form.elements, out=panel.querySelector('#reitSupervisedResaleResult');
 const sync=()=>{
  f.followup.disabled=f.certification.value!=='approved';
  f.conditionalTax.disabled=f.followup.disabled||f.followup.value!=='current';
 };
 form.addEventListener('input',event=>{
  if(event.target===f.certification) f.followup.value='pending';
  if(event.target!==f.confirmed) f.confirmed.checked=false;
  sync();
  out.hidden=true;
  out.textContent='';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  out.hidden=false;
  try{
   const r=reitSupervisedResale({rentalStart:f.rentalStart.value,sale:f.sale.value,value:f.value.valueAsNumber,
    certification:f.certification.value,followup:f.followup.value,confirmed:f.confirmed.checked,
    conditionalTax:!f.conditionalTax.disabled&&f.conditionalTax.value?f.conditionalTax.valueAsNumber:null});
   const messages={
    'before-15':'The verified period ends before the minimum 15 years for a sale to a landlord under this definition.',
    'at-or-after-20':'The sale reaches the 20-year reference. Review the applicable ordinary purchase-tax treatment.',
    special:'The entered evidence does not support the continuing-rental treatment. Review the special 15% amount with the Director.',
    review:'Check the approval and any annual certificates before applying either treatment.',
    conditional:r.initial===null?'Enter the verified initial tax under the continuing-rental treatment when available. Keep the security and annual certificate records.':`Initial tax under the entered continuing-rental treatment ${fmt(r.initial)}. Keep the security and annual certificate records.`
   };
   out.innerHTML=`<h4>${r.special===undefined?'Seller rental-period comparison':`Special purchase-tax reference at 15% · ${fmt(r.special)}`}</h4>
    <p>15-year reference ${r.firstSale} · 20-year reference ${r.fullTerm}.</p><p>${messages[r.status]}</p>`;
  }catch(error){out.textContent=error.message;}
 });
}

function bindReitListedTransfer(after) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitListedTransfer';
 panel.hidden=true;
 panel.innerHTML=`<h3>Post-listing property-for-shares deferral</h3>
  <p>Use one tranche of shares from a verified historical transfer under §64א7ב. The seven-year transfer window began on 7 June 2016. The rental-housing acquisition cutoff in 2033 is a separate rule.</p>
  <form id="reitListedTransferForm">
   <div class="rpt-grid">
    <label>Property transfer date<input name="transfer" type="date" required></label>
    <label>Date you are checking the records<input name="reviewDate" type="date" required></label>
    <label>Actual sale date for these shares <small>Leave blank if unsold</small><input name="saleDate" type="date"></label>
    <label>Number of shares in this tranche<input name="units" type="number" min="1" max="1000000000" step="1" required></label>
    <label id="reitListedActual" hidden>Actual proceeds for these shares · ₪<input name="saleProceeds" type="number" min="0" max="1000000000000" step=".01" required disabled></label>
   </div>
   <label id="reitListedPrices" hidden>Closing prices in shekels for the 30 trading days before the deferral ended
    <textarea name="prices" rows="3" placeholder="Separate the 30 prices with spaces or new lines." disabled></textarea></label>
   <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified the covered transfer period, post-listing transfer, trustee-held shares, dates and any proceeds or closing prices entered.</label>
   <button type="submit" class="button primary">Compare sale dates and proceeds</button>
  </form>
  <div class="dp-result" id="reitListedTransferResult" role="status" hidden></div>
  <p class="field-help">The trustee’s notice and remittance duties are in §64א7ב(f). Valuation adjustments, inherited cost and any tax due require the full trustee records.</p>
  <div class="inline-actions"><a href="${LAW}#page=64" target="_blank" rel="noopener">Ordinance · §64א7ב ↗</a>
   <a href="${CIRC}#page=23" target="_blank" rel="noopener">Tax Authority Circular 04/2018 · end of deferral ↗</a></div>`;
 after.after(panel);
 const form=panel.querySelector('form'), f=form.elements, out=panel.querySelector('#reitListedTransferResult');
 const actual=panel.querySelector('#reitListedActual'), prices=panel.querySelector('#reitListedPrices');
 form.addEventListener('input',event=>{
  const end=calendarAnniversary(f.transfer.value,5), sale=f.saleDate.value;
  const before=Boolean(end&&sale&&sale<end);
  actual.hidden=f.saleProceeds.disabled=!before;
  prices.hidden=f.prices.disabled=!end||before||sale===end||f.reviewDate.value<end;
  if(event.target!==f.confirmed) f.confirmed.checked=false;
  out.hidden=true;
  out.textContent='';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  out.hidden=false;
  try {
   const priceText=f.prices.disabled?'':f.prices.value.trim();
   const r=reitListedTransfer({transfer:f.transfer.value,reviewDate:f.reviewDate.value,saleDate:f.saleDate.value,
    saleProceeds:f.saleProceeds.valueAsNumber,units:f.units.valueAsNumber,prices:priceText?priceText.split(/\s+/).map(Number):[],confirmed:f.confirmed.checked});
   const messages={
    'outside-window':`The transfer falls outside the seven-year calendar reference ending ${r.windowEnd}.`,
    open:`The 60-month period remains open at the review date. Ordinary end reference ${r.end}.`,
    boundary:`The actual sale and end of deferral both fall on ${r.end}. Verify the applicable proceeds with the trustee.`,
    'prices-needed':`The deemed-sale reference is ${r.end}. Enter the 30 verified trading-day closing prices to compute proceeds.`
   };
   if(!r.event){out.textContent=messages[r.status];return;}
   out.innerHTML=`<h4>${r.status==='actual-sale'?'Actual sale':'Deemed sale'} · ${r.event}</h4><p>Proceeds ${fmt(r.proceeds)}. End of the 60-month period ${r.end}.</p>
    ${r.average===undefined?'':`<p>Average closing price per share ₪${r.average.toLocaleString('en-IL',{maximumFractionDigits:8})}.</p>`}
    ${r.reacquisitionDate?`<p>For the later actual sale, the shares are treated as reacquired on ${r.reacquisitionDate}. The deemed proceeds are the new cost reference.</p>`:''}`;
  }catch(error){out.textContent=error.message;}
 });
}

function bindReitFounderTransfer(after) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitFounderTransfer';
 panel.hidden=true;
 const money=(name,label,required=false)=>`<label>${label} · ₪<input name="${name}" type="number" min="0" max="10000000000" step=".01" ${required?'required':''}></label>`;
 panel.innerHTML=`<h3>Property-for-shares purchase tax before listing</h3>
  <p>For a verified §64א7 transfer, the buyer’s 0.5% rate applies to the full property value when cash and other non-share consideration are 50% or less of the total. Above 50%, only the property allocated to shares receives the reduced rate.</p>
  <form id="reitFounderTransferForm">
   <div class="rpt-grid">
    <label>Acquisition date<input name="purchase" type="date" required></label>
    ${money('shareConsideration','Consideration in shares',true)}
    ${money('otherConsideration','Cash and other non-share consideration',true)}
    ${money('propertyValue','Verified acquisition value of all property',true)}
    ${money('propertyForShares','Acquisition value allocated to the shares-only portion (leave blank for an all-share transfer)')}
    ${money('ordinaryTaxOnOther','Verified ordinary tax on the non-share property portion (if needed)')}
    <label>Listing under §64א3(a)(2)<select name="listing"><option value="pending">Still to verify</option><option value="timely">Verified timely listing</option><option value="missed">Verified late or missed listing</option></select></label>
    ${money('ordinaryTaxOnAll','Ordinary purchase tax on the whole property at acquisition (if listing was missed)')}
   </div>
   <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified the qualifying pre-listing transfer, advance approval, consideration and acquisition values. Any ordinary tax entered uses the applicable acquisition-date rules.</label>
   <button type="submit" class="button primary">Compare purchase-tax bases</button>
  </form>
  <div class="dp-result" id="reitFounderTransferResult" role="status" hidden></div>
  <p class="field-help">The founder’s gain and tax deferral use their own rules. The buyer’s principal before indexation and interest is shown here.</p>
  <div class="inline-actions"><a href="${LAW}#page=63" target="_blank" rel="noopener">Ordinance · §64א7(e) ↗</a>
   <a href="${CIRC}#page=20" target="_blank" rel="noopener">Tax Authority Circular 04/2018 · mixed consideration ↗</a></div>`;
 after.after(panel);
 const form=panel.querySelector('form'), f=form.elements, out=panel.querySelector('#reitFounderTransferResult');
 form.addEventListener('input',event=>{
  if(event.target!==f.confirmed) f.confirmed.checked=false;
  out.textContent='';
  out.hidden=true;
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  out.hidden=false;
  try {
   const n=name=>f.namedItem(name).valueAsNumber;
   const optional=name=>f.namedItem(name).value?n(name):null;
   const r=reitFounderTransfer({purchase:f.purchase.value,shareConsideration:n('shareConsideration'),otherConsideration:n('otherConsideration'),
    propertyValue:n('propertyValue'),propertyForShares:optional('propertyForShares')??(n('otherConsideration')===0?n('propertyValue'):NaN),
    ordinaryTaxOnOther:optional('ordinaryTaxOnOther'),ordinaryTaxOnAll:optional('ordinaryTaxOnAll'),listing:f.listing.value,confirmed:f.confirmed.checked});
   const share=100*r.shareConsideration/(r.shareConsideration+r.otherConsideration);
   const initial=r.initial===null?'Enter the ordinary tax on the non-share portion to complete the initial comparison.':`Initial purchase tax ${fmt(r.initial)}.`;
   const listing=r.additional===null?'Enter the missing purchase-tax figures to calculate the listing difference.':`Additional principal ${fmt(r.additional)}.`;
   out.innerHTML=`<h4>${r.split?'Non-share consideration exceeds 50%':'Non-share consideration is 50% or less'}</h4>
    <div class="reit-track" role="img" aria-label="Shares ${fmt(r.shareConsideration)}, other consideration ${fmt(r.otherConsideration)}"><i class="rental" style="width:${share}%"></i></div>
    <p>Property taxed at 0.5% ${fmt(r.reducedBase)} · Reduced tax ${fmt(r.reducedTax)} · Property taxed under ordinary rules ${fmt(r.ordinaryBase)}.</p>
    <p>${initial} The founder’s shares-only property allocation is ${fmt(r.propertyForShares)}.</p>
    ${r.indexationStarts?`<p>${listing} Indexation and interest run from acquisition on ${r.indexationStarts} to payment.</p>`:''}`;
  }catch(error){out.textContent=error.message;}
 });
}

function bindReitPurchaseTax(after) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitPurchaseTax';
 panel.hidden=true;
 const condition=(name,label,met,failed)=>`<label>${label}<select name="${name}"><option value="pending">Still to verify</option><option value="met">${met}</option><option value="failed">${failed}</option></select></label>`;
 panel.innerHTML=`<h3>Check a REIT’s reduced purchase tax</h3>
  <p>Use this for one qualifying rental-housing acquisition under §64א7א. The result compares the 0.5% purchase tax with the ordinary acquisition-date tax when a verified condition triggers the difference.</p>
  <form id="reitPurchaseTaxForm">
   <div class="rpt-grid">
    <label>Acquisition date<input name="purchase" type="date" required></label>
    <label>Date you are checking the conditions<input name="reviewDate" type="date" required></label>
    <label>Verified acquisition value · ₪<input name="value" type="number" min=".01" max="10000000000" step=".01" required></label>
    <label>Ordinary purchase tax at acquisition · ₪ <small>Optional if still to verify</small><input name="ordinary" type="number" min="0" max="10000000000" step=".01"></label>
    ${condition('listing','Listing under §64א3(a)(2)','Verified timely listing','Verified failure to list on time')}
    ${condition('shortHolding','Short-held property test','Verified no short-holding trigger','Verified short-holding trigger')}
   </div>
   <label class="rpt-check"><input type="checkbox" name="alreadyProductive"> The property was already income-producing on acquisition.</label>
   <fieldset id="reitPurchaseConversion"><legend>Conversion to income-producing property</legend><div class="rpt-grid">
    <label>Verified conversion deadline, including any approved extension<input name="conversionReference" type="date"></label>
    <label>Actual date it became income-producing, if any<input name="productive" type="date"></label>
   </div><p class="field-help">Use the deadline for your acquisition under the applicable rules. Leaving it blank keeps the conversion check open.</p></fieldset>
   <label class="rpt-check"><input type="checkbox" name="confirmed"> I verified the qualifying acquisition, the statutory valuation and the amounts and conditions I entered. For mixed-use land I used the Director’s acquisition value.</label>
   <button type="submit" class="button primary">Compare purchase tax</button>
  </form>
  <div class="dp-result" id="reitPurchaseTaxResult" role="status" hidden></div>
  <div class="inline-actions"><a href="${LAW}#page=63" target="_blank" rel="noopener">Ordinance · §64א7א ↗</a>
   <a href="legal/evidence/gazette-amendment-285.pdf#page=2" target="_blank" rel="noopener">Amendment 285 · extensions ↗</a>
   <a href="#investments/reit/fund">Compare construction dates →</a>
   <a href="https://www.gov.il/he/service/real_eatate_taxsimulator" target="_blank" rel="noopener">Tax Authority purchase-tax calculator ↗</a></div>`;
 after.after(panel);
 const form=panel.querySelector('form'), f=form.elements, out=panel.querySelector('#reitPurchaseTaxResult');
 const conversionFields=panel.querySelector('#reitPurchaseConversion');
 form.addEventListener('input',event=>{
  conversionFields.hidden=conversionFields.disabled=f.alreadyProductive.checked;
  if(event.target!==f.confirmed) f.confirmed.checked=false;
  out.hidden=true;
  out.textContent='';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  out.hidden=false;
  try {
   const r=reitPurchaseTax({purchase:f.purchase.value,reviewDate:f.reviewDate.value,value:f.value.valueAsNumber,
    ordinaryTax:f.ordinary.value?f.ordinary.valueAsNumber:null,listing:f.listing.value,shortHolding:f.shortHolding.value,
    alreadyProductive:f.alreadyProductive.checked,conversionReference:f.conversionReference.value,
    productive:f.productive.value,confirmed:f.confirmed.checked});
   const labels={met:'No trigger shown',failed:'Triggers the difference',pending:'Needs verification'};
   const messages={
    difference:r.principal===null?'Enter the verified ordinary acquisition-date tax to calculate the difference.':`Principal difference ${fmt(r.principal)}.`,
    pending:'The result stays open until the pending conditions are verified.',
    'no-trigger':'The three entered conditions show no trigger at the review date.'
   };
   out.innerHTML=`<h4>Reduced purchase-tax reference · ${fmt(r.reduced)}</h4><ul>
    <li>Listing · ${labels[r.conditions.listing]}</li><li>Conversion · ${labels[r.conditions.conversion]}</li>
    <li>Short-held property · ${labels[r.conditions.shortHolding]}</li></ul><p>${messages[r.status]}</p>
    ${r.indexationStarts?`<p>Indexation and interest run from acquisition on ${r.indexationStarts} to payment. The principal above excludes both adjustments.</p>`:''}`;
  }catch(error){out.textContent=error.message;}
 });
}

function bindReitShareLoss(after) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitShareLoss';
 panel.hidden=true;
 const fields={loss:'Verified loss on sale of these shares',usedElsewhere:'Part of this loss already applied elsewhere',
  attributed:'Eligible taxable income from the fund, excluding depreciation below',depreciation:'Taxable depreciation-equivalent income',
  irregular:'Irregular income',alreadyTaxed:'Dividends from profits already taxed in the fund'};
 const years=[2026,2025,2024,2023].map(year=>`<option>${year}</option>`).join('');
 panel.innerHTML=`<h3>Compare one loss and one fund’s distribution breakdown</h3>
  <form id="reitShareLossForm">
   <div class="rpt-grid">
    <label>Share-sale tax year<select name="saleYear">${years}</select></label>
    <label>Distribution tax year<select name="transferYear">${years}</select></label>
    ${Object.entries(fields).map(([name,label])=>`<label>${label} · ₪<input type="number" name="${name}" min="0" max="10000000000" step=".01" value="0" required></label>`).join('')}
   </div>
   <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified the actual share sale, allowable loss, income categories and that the distribution came from the same REIT.</label>
   <button type="submit" class="button primary">Compare the offset</button>
  </form>
  <div class="dp-result" id="reitShareLossResult" role="status" hidden></div>
  <p class="field-help">Review other §92 offsets before carrying a loss forward. The Tax Authority requires taxpayers to exhaust applicable current-year offsets. Loss recognition, allocation between income categories and any remaining tax require separate review.</p>
  <div class="inline-actions"><a href="${LAW}#page=65" target="_blank" rel="noopener">Ordinance · §64א8 ↗</a>
   <a href="legal/evidence/followup-historical-capital-loss-circular.pdf#page=5" target="_blank" rel="noopener">Tax Authority Circular 10/2025 · REIT losses ↗</a>
   <a href="#investments/losses">Review other §92 offsets →</a></div>`;
 after.after(panel);
 const form=panel.querySelector('form'), f=form.elements, out=panel.querySelector('#reitShareLossResult');
 form.addEventListener('input',event=>{
  if(event.target!==f.confirmed) f.confirmed.checked=false;
  out.textContent='';
  out.hidden=true;
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  out.hidden=false;
  try {
   const amounts=Object.fromEntries(Object.keys(fields).map(name=>[name,f.namedItem(name).valueAsNumber]));
   const r=reitShareLoss({saleYear:Number(f.saleYear.value),transferYear:Number(f.transferYear.value),confirmed:f.confirmed.checked,...amounts});
   const share=r.available?100*r.applied/r.available:0;
   out.innerHTML=`<h4>Offset within the entered §64א8 scope · ${fmt(r.applied)}</h4>
    ${r.sameYear?'':'<p>The income and the sale loss are from different tax years. The special same-year offset does not apply.</p>'}
    <div class="reit-track" role="img" aria-label="${fmt(r.applied)} applied out of ${fmt(r.available)} available loss"><i class="rental" style="width:${share}%"></i></div>
    <p>Eligible same-year income ${fmt(r.eligible)}. Unused loss after this comparison ${fmt(r.remainingLoss)}.</p>
    <p>Attributed income left ${fmt(r.remainingAttributed)}. Irregular income ${fmt(r.irregular)} and dividends from profits already taxed in the fund ${fmt(r.alreadyTaxed)} stay outside this comparison.</p>`;
  }catch(error){out.textContent=error.message;}
 });
}

function bindReitDistributions(after) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitDistributions';
 panel.hidden=true;
 const money=(name,label,signed=false)=>`<label>${label} · ₪<input type="number" name="${name}" ${signed?'min="-10000000000"':'min="0"'} max="10000000000" step=".01" value="0" required></label>`;
 panel.innerHTML=`<h3>Compare REIT distributions with §64א9</h3>
  <p>Use the fund’s tax figures. Keep the annual income, property-sale gain and any optional depreciation distribution in separate records.</p>
  <form id="reitDistributionForm">
   <div class="rpt-grid">
    <label>Income tax year<select name="year"><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></label>
    ${money('taxableIncome','Taxable income excluding covered property-sale gains',true)}
    ${money('exemptIncome','Exempt income to add')}
    ${money('nondeductibleExpenses','Disallowed expenses to subtract')}
    ${money('annualTransferred','Annual income actually transferred by the 30 April reference')}
   </div>
   <label class="rpt-check"><input name="includeSale" type="checkbox"> Include one sale of income-producing property.</label>
   <fieldset id="reitDistributionSale" hidden disabled><legend>Property sale</legend><div class="rpt-grid">
    <label>Sale date<input type="date" name="saleDate" required></label>
    <label>Gain type<select name="gainType"><option value="capital">Capital gain</option><option value="appreciation">Real-estate appreciation (שבח)</option></select></label>
    ${money('gain','Verified gain')}
    ${money('saleTransferred','Sale gain actually transferred within 12 months')}
    ${money('exception','Appreciation independently verified under the exchange exception')}
   </div></fieldset>
   <label class="rpt-check"><input name="includeDepreciation" type="checkbox"> Include an optional depreciation-equivalent distribution.</label>
   <fieldset id="reitDistributionDepreciation" hidden disabled><legend>Optional depreciation-equivalent distribution</legend><div class="rpt-grid">
    ${money('depreciation','Amount actually distributed')}
    <label>Distribution date<input type="date" name="depreciationDate" required></label>
   </div></fieldset>
   <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified the statutory bases and actual transfers without counting a payment twice. I separately verified any exchange exception.</label>
   <button type="submit" class="button primary">Compare transfers</button>
  </form>
  <div class="dp-result" id="reitDistributionResult" role="status" hidden></div>
  <p class="field-help">These are the ordinary dates in the Ordinance. The exchange exception concerns the obligation to distribute. Confirm any real-estate tax and replacement-property treatment separately.</p>
  <div class="inline-actions"><a href="${LAW}#page=66" target="_blank" rel="noopener">Ordinance · §64א9 ↗</a>
   <a href="${CIRC}#page=9" target="_blank" rel="noopener">Tax Authority Circular 04/2018 · distributions ↗</a></div>`;
 after.after(panel);
 const form=panel.querySelector('form'), f=form.elements;
 const saleFields=panel.querySelector('#reitDistributionSale');
 const depreciationFields=panel.querySelector('#reitDistributionDepreciation');
 const out=panel.querySelector('#reitDistributionResult');
 form.addEventListener('input',event=>{
  saleFields.hidden=saleFields.disabled=!f.includeSale.checked;
  depreciationFields.hidden=depreciationFields.disabled=!f.includeDepreciation.checked;
  if(event.target!==f.confirmed) f.confirmed.checked=false;
  out.textContent='';
  out.hidden=true;
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  out.hidden=false;
  try{
   const n=name=>f.namedItem(name).valueAsNumber;
   const {annual,property,optional}=reitDistributionTests({year:Number(f.year.value),confirmed:f.confirmed.checked,
    taxableIncome:n('taxableIncome'),exemptIncome:n('exemptIncome'),nondeductibleExpenses:n('nondeductibleExpenses'),annualTransferred:n('annualTransferred'),
    sale:f.includeSale.checked?{date:f.saleDate.value,kind:f.gainType.value,gain:n('gain'),transferred:n('saleTransferred'),exception:n('exception')}:null,
    depreciation:f.includeDepreciation.checked?{amount:n('depreciation'),date:f.depreciationDate.value}:null});
   const line=r=>`Minimum ${fmt(r.minimum)} · Transferred by ${r.date} ${fmt(r.transferred)} · Shortfall ${fmt(r.difference)}.`;
   out.innerHTML=`<h4>Annual income · adjusted base ${fmt(annual.base)}</h4><p>${line(annual)}</p>
    ${property?`<h4>Property gain · ${fmt(property.gain)}</h4><p>Verified exchange portion ${fmt(property.exception)}. ${line(property)}</p>`:''}
    ${optional?`<h4>Optional depreciation distribution · ${fmt(optional.amount)}</h4><p>${optional.within?'Within':'After'} the ${optional.date} reference. ${optional.within?'Track the amount separately for the distributable-profit and same-property gain adjustments.':'Review the treatment of the later distribution.'}</p>`:''}`;
  }catch(error){out.textContent=error.message;}
 });
}

const assetFields={
 ordinaryProperty:'Income-producing property excluding income-producing rental housing',
 rentalHousing:'Qualifying rental-housing property, including income-producing rental housing',
 israeliProperty:'Israeli property already included in the first two amounts',
 constructionValue:'Value of the separate property-under-construction category',
 paidConstructionCost:'Actually paid acquisition cost for that construction property',
 financialAssets:'Other permitted assets, including qualifying issuance and sale proceeds',
 issueProceeds:'Qualifying issuance and sale proceeds already included above',
 otherAssets:'All other assets',
 loans:'Loans including bonds and capital notes',
};
const assetTests={construction:'Paid acquisition cost of construction assets',permitted:'Permitted asset mix',
 israel:'Israeli share of income-producing and rental property','listed-share':'Property and qualifying proceeds share',
 'listed-floor':'Property and qualifying proceeds value',borrowing:'Borrowing limit'};

function bindReitAssetTests(after) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitAssetTests';
 panel.hidden=true;
 panel.innerHTML=`<h3>Check the fund’s assets and borrowing</h3>
  <p>Use one 30 June or 31 December snapshot from June 2026 onward. Use the fund’s statutory valuation method for that tax year. Enter each asset’s value once and identify the two required subtotals.</p>
  <form id="reitAssetTestsForm">
   <div class="rpt-grid">
    <label>Snapshot date<input name="date" type="date" min="2026-06-30" required></label>
    <label>Stock exchange listing date <small>Leave blank if unlisted</small><input name="listedOn" type="date"></label>
    ${Object.entries(assetFields).map(([key,label])=>`<label>${label} · ₪<input name="${key}" type="number" min="0" max="1000000000000" step="1" value="0" required inputmode="numeric"></label>`).join('')}
   </div>
   <label class="rpt-check"><input name="confirmed" type="checkbox"> I verified the figures, statutory asset categories, snapshot and valuation method. Asset values are separate from paid acquisition costs.</label>
   <button type="submit" class="button primary">Compare asset tests</button>
  </form>
  <div class="dp-result" id="reitAssetTestsResult" role="status" hidden></div>
  <p class="field-help">These are the numerical tests in §64א3(a)(5) and (5א). Fund status also depends on other conditions, including formation, ownership, distributions and any applicable cure period.</p>
  <div class="inline-actions"><a href="${LAW}#page=60" target="_blank" rel="noopener">Ordinance · asset and borrowing tests ↗</a>
   <a href="legal/evidence/gazette-amendment-285.pdf#page=2" target="_blank" rel="noopener">Amendment 285 · paid construction cost ↗</a></div>`;
 after.after(panel);
 const form=panel.querySelector('form'), fields=form.elements;
 const out=panel.querySelector('#reitAssetTestsResult');
 const sync=()=>{
  const post=Boolean(fields.date.value&&fields.listedOn.value&&fields.listedOn.value<=fields.date.value);
  fields.loans.disabled=!post;
  fields.loans.closest('label').hidden=!post;
 };
 sync();
 form.addEventListener('input',event=>{
  if(event.target!==fields.confirmed) fields.confirmed.checked=false;
  out.hidden=true;
  out.textContent='';
  sync();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  out.hidden=false;
  try {
   const amounts=Object.fromEntries(Object.keys(assetFields).map(key=>[key,fields.namedItem(key).valueAsNumber]));
   const result=reitAssetTests({date:fields.date.value,listedOn:fields.listedOn.value,confirmed:fields.confirmed.checked,...amounts});
   const rows=result.rows.map(({id,amount,base,rate,limit,pass})=>{
    const value=amount===null||base===0?'Review required':base===undefined?fmt(amount):
     `${(100*amount/base).toLocaleString('en-IL',{maximumFractionDigits:4})}% · ${fmt(amount)}`;
    const threshold=rate===undefined?`${id==='borrowing'?'At most':'At least'} ${fmt(limit)}`:
     `${id==='construction'?'At most':'At least'} ${rate}%`;
    const status=pass===null?'Review required':pass?'Meets threshold':'Outside threshold';
    return `<tr><th scope="row">${assetTests[id]}</th><td>${value}</td><td>${threshold}</td><td>${status}</td></tr>`;
   }).join('');
   out.innerHTML=`<h4>${result.listed?'Listed fund':'Before listing'} · total assets ${fmt(result.total)}</h4>
    <div class="reit-asset-table"><table><thead><tr><th scope="col">Test</th><th scope="col">Entered figures</th><th scope="col">Statutory reference</th><th scope="col">Result</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${result.constructionWithinCap?'':'<p>The paid cost exceeds 20%. Review which construction assets can count before applying the 95% test.</p>'}`;
  } catch(error) {out.textContent=error.message;}
 });
}

function bindReitRentalDates(topic) {
 const panel=document.createElement('section');
 panel.className='reit-topic';
 panel.id='reitRentalDates';
 panel.hidden=true;
 panel.innerHTML=`<h3>When must a rental project become income-producing?</h3>
  <p>Compare the dates for one property under §64א2 and Amendment 285. The 2033 cutoff is for acquisition. Construction can run beyond it.</p>
  <form id="reitRentalDatesForm">
   <div class="rpt-grid">
    <label>Acquisition date<input name="purchase" type="date" required></label>
    <label>Date property became income-producing <small>Optional</small><input name="productive" type="date"></label>
    <label>Verified filing for additional building rights <small>Optional</small><input name="rightsFiled" type="date"></label>
    <label>End date of a documented Director-approved extension <small>Optional</small><input name="approvedUntil" type="date"></label>
    <label id="reitRentalPrior" hidden>Was the previous construction period still open on 31 March 2026?
     <select name="prior" disabled><option value="">I need to check</option><option value="open">Yes, I verified it was open</option><option value="closed">No, I verified it had expired</option></select>
    </label>
   </div>
   <label class="rpt-check"><input type="checkbox" name="area"> I verified that the property is in the Negev or Galilee area defined in the law.</label>
   <label class="rpt-check"><input type="checkbox" name="large"> The documented plan calls for more than 250 residential units.</label>
   <label class="rpt-check"><input type="checkbox" name="confirmed"> I verified the dates and conditions I entered, including any Director approval and its stated reasons.</label>
   <button type="submit" class="button primary">Compare dates</button>
  </form>
  <div class="dp-result" id="reitRentalDatesResult" role="status" hidden></div>
  <p class="field-help">The result checks calendar references. Property qualification and any purchase-tax adjustment under §64א7א require their own review.</p>
  <div class="inline-actions"><a href="legal/evidence/gazette-amendment-285.pdf#page=2" target="_blank" rel="noopener">Amendment 285 · dates and approvals ↗</a>
  <a href="legal/evidence/gazette-amendment-285.pdf#page=3" target="_blank" rel="noopener">Rule for earlier purchases ↗</a></div>`;
 topic.after(panel);
 const form=panel.querySelector('form'), fields=form.elements;
 const out=panel.querySelector('#reitRentalDatesResult'), prior=panel.querySelector('#reitRentalPrior');
 form.addEventListener('input', event=>{
  if (event.target===fields.purchase) fields.prior.value='';
  prior.hidden=!fields.purchase.value||fields.purchase.value>=REIT_RENTAL_HOUSING_AMENDMENT_DATE;
  fields.prior.disabled=prior.hidden;
  if (event.target!==fields.confirmed) fields.confirmed.checked=false;
  out.hidden=true;
  out.textContent='';
 });
 form.addEventListener('submit', event=>{
  event.preventDefault();
  out.hidden=false;
  try {
   const r=reitRentalHousingDates({purchase:fields.purchase.value, productive:fields.productive.value,
    rightsFiled:fields.rightsFiled.value, approvedUntil:fields.approvedUntil.value,
    areaVerified:fields.area.checked, above250Verified:fields.large.checked, confirmed:fields.confirmed.checked,
    priorPeriodOpen:({open:true, closed:false})[fields.prior.value]});
   const messages={
    'outside-window':'The acquisition falls outside 7 June 2016 to 31 December 2033.',
    'verify-transition':'Check whether the earlier construction period was still open on 31 March 2026 before using the amended periods.',
    'prior-rules':'The earlier construction period had expired. Review the previous rules for this property.'
   };
   if(r.status!=='compared'){out.textContent=messages[r.status];return;}
   const outcome=r.withinReference===null?'Enter the actual income-producing date to compare it.':
    r.withinReference?'The property became income-producing within the entered reference period.':'The income-producing date is later than the entered reference.';
   out.innerHTML=`<h4>${r.baseYears}-year ordinary reference · <time datetime="${r.baseReference}">${r.baseReference}</time></h4>
    <p>Two-year planning reference ${r.planningReference}${r.timelyFiling?' · verified filing within the period':''}.</p>
    <p>Latest date with the statutory maximum of ${r.maximumExtensionYears} additional years · ${r.outerReference}. Extensions require the Director’s approval.</p>
    <p>${fields.approvedUntil.value?'Approved':'Applicable calendar'} reference · ${r.reference}. ${outcome}</p>
    <p>End of the period shown · ${r.ends}.</p>`;
  } catch(error) { out.textContent=error.message; }
 });
}

export function bindReitWorkspace(){
 const parent=document.createElement('div');parent.id='invest-reit';parent.hidden=true;parent.innerHTML=`<div class="reit-intro"><div><span class="eyebrow">REAL-ESTATE INVESTMENT FUNDS / קרנות ריט</span><h3>Property income,<br><em>through a different lens.</em></h3><p>Trace the journey from the property to the fund to you. Keep the income source visible at every step.</p></div><div class="reit-journey" aria-label="Property income flows through the fund to the investor"><span>01<br><strong>Property</strong><small>What earned the income?</small></span><b aria-hidden="true">→</b><span>02<br><strong>Fund</strong><small>Was it attributed or already taxed?</small></span><b aria-hidden="true">→</b><span>03<br><strong>You</strong><small>Which source and withholding?</small></span></div></div><nav class="reit-nav" aria-label="REIT topic">${Object.entries(topics).map(([id,t],i)=>`<a href="#investments/reit/${id}" data-reit-topic="${id}"><small>0${i+1}</small> ${['Investor distributions','Fund requirements','Property transfers','Share-sale loss'][i]}</a>`).join('')}</nav><article class="reit-topic" id="reitTopic"></article><section id="reitCalculator"><div class="reit-heading"><span class="eyebrow">LIMITED INDIVIDUAL WORKSHEET / 2026</span><h3>Follow the withholding, category by category.</h3><p>Enter separately verified gross taxable amounts from the issuer/bank breakdown. Zero is allowed. Cash credited to your account is not automatically the taxable base.</p><button type="button" id="reitExample" class="button secondary">Try a constructed ₪10,000 example →</button></div><div class="reit-grid"><form id="reitForm" class="reit-form"><h4>Four sources. Four reference rates.</h4>${Object.entries(kinds).map(([k,v])=>`<label for="reit-${k}"><span>${v.label}<b>${v.rate}</b></span><input id="reit-${k}" type="number" min="0" max="1000000000" step="any" value="0" required inputmode="decimal"><small>${v.note}</small></label>`).join('')}<label class="reit-check"><input id="reitClassification" type="checkbox" required><span>I have verified the category and gross taxable amount of each component; these are not already-taxed fund dividends.</span></label><label class="reit-check"><input id="reitHolder" type="checkbox" required><span>Ordinary resident individual, no material holding, special exemption, treaty or written reduced-rate approval. Any capital entry independently qualifies for the ordinary post-2012 25% rate; no historic split or special route.</span></label><div class="inline-actions"><button type="submit" class="button primary">Trace the components →</button><button type="reset" class="text-button">Reset</button></div><p id="reitStatus" role="status" class="field-help">Check the source categories and confirm both statements.</p></form><div class="reit-output"><div id="reitPlaceholder" class="reit-placeholder"><span aria-hidden="true">₪</span><h3>First, identify the source.</h3><p>The same cash payment can contain ordinary, qualifying rental, capital and irregular income. Your breakdown makes the difference.</p></div><div id="reitResult" hidden aria-live="polite"></div></div></div></section><aside class="reit-sources"><span class="eyebrow">READ THE EVIDENCE / CHECKED 6 NOVEMBER 2026</span><h3>Current law beside dated guidance.</h3><p>The 2018 circular explains the attribution framework. Amendment 285 changed property and development rules in March 2026. The complete chapter and all 14 scoped explanations are available in the ordinance library. Comprehensive regulation and effective-date review remains pending.</p><div class="inline-actions"><a href="${LAW}#page=58" target="_blank" rel="noopener">Official-hosted ordinance · pp.58–66 ↗</a><a href="${CIRC}#page=24" target="_blank" rel="noopener">Tax Authority circular 04/2018 · pp.24–31 ↗</a><a href="#ordinance/${encodeURIComponent('סעיף_64א2')}">2026 definitions and amendment notes →</a><a href="legal/evidence/gazette-amendment-285.pdf#page=2" target="_blank" rel="noopener">Amendment 285 · enacted text ↗</a><a href="legal/evidence/followup-historical-reit-gazette2933.pdf#page=171" target="_blank" rel="noopener">2021 Act · 2033 cutoff ↗</a><a href="https://www.capitax.co.il/Attachments/09042026.pdf" target="_blank" rel="noopener">Position 05/2026 · original on a mirror ↗</a></div><p class="field-help">The linked amendment is the retained Knesset Gazette copy. Position 05/2026 is linked to a third-party mirror of the Tax Authority document.</p></aside>`;
 $('panel-investments').insertBefore(parent,document.querySelector('#panel-investments .invest-next'));
 bindReitIncomeAttribution($('reitCalculator'));
 bindReitAssessment($('reitIncomeAttribution'));
 bindReitRentalDates($('reitTopic'));
 bindReitAssetTests($('reitRentalDates'));
 bindReitDistributions($('reitAssetTests'));
 bindReitShareLoss($('reitDistributions'));
 bindReitPurchaseTax($('reitShareLoss'));
 bindReitFounderTransfer($('reitPurchaseTax'));
 bindReitListedTransfer($('reitFounderTransfer'));
 bindReitSupervisedResale($('reitListedTransfer'));
 bindReitAssociation($('reitSupervisedResale'));
 const jump=document.createElement('nav');
 jump.id='reitFundTools';
 jump.className='inline-actions';
 jump.setAttribute('aria-label','REIT worksheets');
 const jumpLinks={fund:[['reitRentalDates','Construction dates'],['reitAssetTests','Assets and borrowing'],['reitDistributions','Required distributions']],
  transfer:[['reitPurchaseTax','Rental-housing acquisition'],['reitFounderTransfer','Pre-listing transfers'],['reitListedTransfer','Post-listing deferral'],['reitSupervisedResale','Sale to a landlord'],['reitAssociation','Property association']]};
 jump.innerHTML=Object.entries(jumpLinks).map(([group,links])=>links.map(([target,label])=>
  `<button type="button" class="button secondary" data-reit-tool-group="${group}" data-reit-jump="${target}">${label}</button>`).join('')).join('');
 $('reitTopic').after(jump);
 jump.addEventListener('click',event=>{
  const target=event.target.closest('[data-reit-jump]');
  if(!target)return;
  const section=$(target.dataset.reitJump), heading=section.querySelector('h3');
  heading.tabIndex=-1;
  section.scrollIntoView({block:'start'});
  heading.focus({preventScroll:true});
 });
 $('reitForm').addEventListener('input',e=>{if(!['reitClassification','reitHolder'].includes(e.target.id)){$('reitClassification').checked=false;$('reitHolder').checked=false;}clear();});$('reitForm').addEventListener('reset',clear);$('reitForm').addEventListener('submit',e=>{e.preventDefault();if($('reitForm').reportValidity())render();});$('reitExample').addEventListener('click',()=>{for(const [k,v] of Object.entries(REIT_EXAMPLE))$('reit-'+k).value=v;$('reitClassification').checked=true;$('reitHolder').checked=true;render(true);});
 parent.addEventListener('click',e=>{if(e.target.closest('#reitDownload')&&current){const r=current,rows=[['MAS REIT reference withholding','Reference arithmetic; not final annual tax, refund, eligibility or fund tax'],['Year',r.year],['Category','Gross','Reference rate','Reference withholding','Reference cash'],...r.components.map(c=>[c.kind,c.gross,c.rate,c.withholding,c.cash]),['Total',r.gross,'',r.withholding,r.cash],['Scope','Ordinary resident individual; verified categories and 25% capital scope; no fund-taxed dividends, special exemptions/approvals, historic gain splits, loss offsets, relief or 121B additional tax'],['Final annual tax','Not calculated'],['Source','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=62'],['Tax Authority guidance',CIRC+'#page=24']];const u=URL.createObjectURL(downloadBlob([csv(rows.map(row=>row.map(v=>typeof v==='number'?String(v):v)))],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='MAS-2026-REIT-reference-withholding.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});setReitTopic();
}
