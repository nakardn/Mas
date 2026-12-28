import {downloadBlob} from './localized-download.mjs';
import {csv} from './exports.mjs';
import {
 allocatePensionLumpSum,
 allocatePensionLumpSumForward,
 PENSION_SPREAD_FIRST_RECEIPT_YEAR,
 SPREADING_LAST_RECEIPT_YEAR,
} from './income-timing.mjs';

const guides = {
 ordinary: {
  label:'Employer or pension fund',
  year:'First year of the verified contribution and accumulation period',
  help:'Use the pension payer’s record of actual contributions and the period the funds accumulated. The start of employment or the first monthly pension payment can be a different date.',
 },
 incapacity: {
  label:'Loss-of-earning-capacity pension',
  year:'Year of the qualifying event',
  help:'Use the year the event giving rise to the insured pension occurred. Check the insurer’s records for the entitlement date and any split between past and future periods.',
 },
 survivor: {
  label:'Survivor pension',
  year:'Year survivor entitlement began',
  help:'Use the pension payer’s confirmation of when the survivor became entitled. The examples in the circular use the date of death. Check the taxable lump sum separately from any exemption for a periodic survivor pension.',
 },
};
const circular = './legal/evidence/severance-circular2-2022.pdf';
const formService = 'https://www.gov.il/he/service/itc-request-spread-income-over-number-years';
const ils = new Intl.NumberFormat('en-IL', {style:'currency', currency:'ILS'});
const money = agorot => ils.format(agorot / 100);

export function bindPensionSpreadingWorkspace() {
 const panel = document.createElement('details');
 panel.id = 'pensionSpreadingWorkspace';
 panel.className = 'explainer';
 panel.innerHTML = `
 <summary><div><span class="eyebrow">§8(ג)(3) · היוון קצבה</span><strong>Spread a lump-sum pension payment across tax years</strong></div><span aria-hidden="true">＋</span></summary>
 <div class="finance-body">
  <h3 id="pensionSpreadingTitle" tabindex="-1">Which tax years share the payment?</h3>
  <p>If part of your pension was paid as one lump sum, the taxable amount can be divided into equal shares for the qualifying years. The pension source determines which years you can request.</p>
  <form>
   <fieldset class="tm-row"><legend>Payment and entitlement</legend>
    <label>Pension source<select name="kind">${Object.entries(guides).map(([kind,guide])=>`<option value="${kind}">${guide.label}</option>`).join('')}</select></label>
    <div class="finance-two">
     <label>Allocation direction<select name="direction"><option value="backward">Backward · receipt year and earlier</option><option value="forward">Forward · receipt year and later</option></select></label>
     <label>Year you received the lump sum<input name="receiptYear" type="number" min="${PENSION_SPREAD_FIRST_RECEIPT_YEAR}" max="${SPREADING_LAST_RECEIPT_YEAR}" value="${SPREADING_LAST_RECEIPT_YEAR}" required></label>
    </div>
    <fieldset data-backward><legend>Earlier-year entitlement</legend>
     <label><span data-year-label></span><input name="firstEntitlementYear" type="number" min="1900" max="${SPREADING_LAST_RECEIPT_YEAR}" value="2018" aria-describedby="pensionSpreadingYearHelp" required></label>
     <p class="field-help" id="pensionSpreadingYearHelp"></p>
    </fieldset>
    <fieldset data-ordinary-forward hidden disabled><legend>Employer or fund forward request</legend>
     <label>Years of pension converted to the lump sum<input name="commutedYears" type="number" min="0.000001" max="120" step="any" required></label>
     <p class="field-help">Use the period certified by the payer. The ordinary rule gives one allocation year for each four commuted years, subject to rounding and the six-year limit. The schedule starts in the receipt year.</p>
     <label>Does the special age rule apply?<select name="ageRule" required><option value="">Choose the verified treatment</option><option value="ordinary">No · ordinary forward rule</option><option value="section75">Yes · Circular 2/2013 §7.5 applies</option></select></label>
     <fieldset data-age-rule hidden disabled><legend>Age at conversion</legend>
      <label>Completed years of age<input name="ageAtCommutation" type="number" min="0" max="130" step="1" required></label>
      <label>Years confirmed by the assessing office, if needed<input name="confirmedAgeYears" type="number" min="1" max="6" step="1"></label>
      <p class="field-help">The circular addresses a lawful conversion of a qualifying pension without a §9א exemption request. It gives age limits of five years at 74 and four at 78. Use the assessing office’s confirmed count when the ratio and age rules yield different results.</p>
     </fieldset>
    </fieldset>
    <fieldset data-other-forward hidden disabled><legend>Incapacity or survivor forward request</legend>
     <label>Allocation years confirmed before any delay<input name="confirmedOtherYears" type="number" min="1" max="6" step="1" required></label>
     <p class="field-help" data-other-forward-help></p>
     <label>First allocation year<select name="firstYearChoice"><option value="receipt">Receipt year</option><option value="late">Following year · late-receipt condition confirmed</option><option value="defer">Following year · give up one allocation year</option></select></label>
    </fieldset>
    <label>Taxable lump sum in shekels<input name="amount" type="number" min="0.01" max="999999999.99" step="0.01" inputmode="decimal" value="82000" required></label>
    <label class="check"><input name="scopeVerified" type="checkbox" required><span data-spreading-confirmation></span></label>
   </fieldset>
   <div class="inline-actions"><button class="primary" type="submit">Show the calculation years →</button><button class="subtle" type="reset">Reset example</button></div>
   <p data-pension-spread-status role="status"></p>
  </form>
  <section data-pension-spread-output class="finance-output arrears-output" aria-labelledby="pensionSpreadingResult" aria-live="polite" hidden></section>
  <details class="finance-sources"><summary>Prepare Form 116ג and see the sources</summary>
   <p>For an employer or fund pension, ask the payer for the amount and conversion period. For a loss-of-earning-capacity pension, bring the insurer’s entitlement and payment record. For a survivor pension, ask for confirmation of entitlement, the coverage period and the pension amount. Gather income records such as Forms 106 for earlier allocation years.</p>
   <p>Submit the request with tax coordination or the return for the receipt year. A backward request alone does not create a return requirement for every prior year. The assessing office applies the tax rates and relief for each year and determines whether to approve the request.</p>
   <p>For earlier years, verify that entitlement continued through receipt. For later years, each pension type has its own conditions. A forward request can carry an advance payment requirement and annual returns for the allocation years.</p>
   <div class="inline-actions">
    <a href="#ordinance/סעיף_8">Read Ordinance §8(ג)(3) →</a>
    <a href="${circular}#page=8" target="_blank" rel="noopener">Circular 2/2022 · entitlement periods ↗</a>
    <a href="${circular}#page=9" target="_blank" rel="noopener">Circular · survivor pensions and tax calculation ↗</a>
    <a href="${circular}#page=20" target="_blank" rel="noopener">Circular · forward rules ↗</a>
    <a href="./legal/evidence/followup-procedure-pension-spreading-circular2013.pdf#page=24" target="_blank" rel="noopener">Age rule · Circular 2/2013 §7.5 ↗</a>
    <a href="${formService}" target="_blank" rel="noopener">Official Form 116ג service ↗</a>
    <a href="#year-end/spreading-approval">Check payment and returns after forward approval →</a>
    <a href="#year-end/retirement">Review the separate pension exemption →</a>
   </div>
  </details>
 </div>`;
 document.getElementById('arrearsWorkspace').after(panel);
 const form = panel.querySelector('form');
 const fields = form.elements;
 const status = panel.querySelector('[data-pension-spread-status]');
 const output = panel.querySelector('[data-pension-spread-output]');
 const yearLabel = panel.querySelector('[data-year-label]');
 const yearHelp = panel.querySelector('#pensionSpreadingYearHelp');
 const confirmation = panel.querySelector('[data-spreading-confirmation]');
 const backwardFields = panel.querySelector('[data-backward]');
 const ordinaryForwardFields = panel.querySelector('[data-ordinary-forward]');
 const ageFields = panel.querySelector('[data-age-rule]');
 const otherForwardFields = panel.querySelector('[data-other-forward]');
 const otherForwardHelp = panel.querySelector('[data-other-forward-help]');

 function refresh() {
  const guide = guides[fields.kind.value];
  const forward = fields.direction.value === 'forward';
  const ordinary = fields.kind.value === 'ordinary';
  backwardFields.hidden = backwardFields.disabled = forward;
  ordinaryForwardFields.hidden = ordinaryForwardFields.disabled = !forward || !ordinary;
  ageFields.hidden = ageFields.disabled = fields.ageRule.value !== 'section75';
  otherForwardFields.hidden = otherForwardFields.disabled = !forward || ordinary;
  otherForwardHelp.textContent = fields.kind.value === 'survivor'
   ? 'Use the count accepted by the assessing office based on the payer’s survivor entitlement certificate.'
   : 'Use the count accepted by the assessing office from the judgment, settlement or other verified evidence for the future benefit.';
  confirmation.textContent = forward
   ? 'I verified the payment type, taxable amount and stated forward conditions, including the confirmed year count or start condition where applicable.'
   : 'I verified the payment type, taxable amount, and continuous entitlement period through the receipt year.';
  yearLabel.textContent = guide.year;
  yearHelp.textContent = guide.help;
  fields.firstEntitlementYear.max = fields.receiptYear.valueAsNumber || SPREADING_LAST_RECEIPT_YEAR;
  status.textContent = '';
  output.hidden = true;
  output.replaceChildren();
 }

 form.addEventListener('input', event => {
  if (event.target !== fields.scopeVerified) fields.scopeVerified.checked = false;
  if (event.target === fields.kind) {
   fields.firstEntitlementYear.value = '';
   fields.confirmedOtherYears.value = '';
   fields.firstYearChoice.value = 'receipt';
  }
  if (event.target === fields.ageRule || event.target === fields.commutedYears || event.target === fields.ageAtCommutation) fields.confirmedAgeYears.value = '';
  refresh();
 });
 form.addEventListener('reset', () => queueMicrotask(refresh));
 form.addEventListener('submit', event => {
  event.preventDefault();
  try {
   const forward = fields.direction.value === 'forward';
   const shared = {
    receiptYear:fields.receiptYear.valueAsNumber,
    kind:fields.kind.value,
    amount:fields.amount.value,
    scopeVerified:fields.scopeVerified.checked,
   };
   const ordinary = shared.kind === 'ordinary';
   const result = forward ? allocatePensionLumpSumForward({
    ...shared,
    commutedYears:fields.commutedYears.valueAsNumber,
    ageRule:fields.ageRule.value,
    ageAtCommutation:fields.ageAtCommutation.valueAsNumber,
    confirmedYears:ordinary
     ? (fields.confirmedAgeYears.value ? fields.confirmedAgeYears.valueAsNumber : null)
     : fields.confirmedOtherYears.valueAsNumber,
    firstYearChoice:ordinary ? 'receipt' : fields.firstYearChoice.value,
   }) : allocatePensionLumpSum({...shared,firstEntitlementYear:fields.firstEntitlementYear.valueAsNumber});
   if (result.reason) {
    output.innerHTML = `<h4 id="pensionSpreadingResult">${result.status==='review' ? 'Confirm the number of years' : 'Forward schedule unavailable'}</h4><p>${result.reason}</p><a href="${circular}#page=9" target="_blank" rel="noopener">Read the forward rules ↗</a>`;
    output.hidden = false;
    status.textContent = result.reason;
    return;
   }
   const {firstYear,receiptYear,total,rows} = result;
   const lastYear = rows.at(-1).year;
   const period = firstYear === lastYear ? String(firstYear) : `${firstYear}–${lastYear}`;
   const reportYears = firstYear === receiptYear ? rows.map(row=>row.year) : [receiptYear,...rows.map(row=>row.year)];
   output.innerHTML = `
    <h4 id="pensionSpreadingResult">${period} calculation window</h4>
    <p>${money(total)} divided into ${rows.length} ${rows.length === 1 ? 'share' : 'equal annual shares'}.</p>
    <ol class="arrears-chart" aria-label="Taxable lump sum by calculation year">${rows.map(row=>`
     <li><strong>${row.year}</strong><span aria-hidden="true"><i style="width:${100 / rows.length}%"></i></span><b>${money(row.agorot)}</b></li>`).join('')}</ol>
    ${result.roundedShares ? '<p class="field-help">Displayed amounts are rounded to the nearest agora. Use the exact payment total when preparing the request.</p>' : ''}
    ${forward ? `<p>Annual-return years in this schedule are ${reportYears.join(', ')}. Check the official approval for any advance payment and payer documents.</p>` : ''}
    <button type="button" class="secondary">Download allocation CSV ↓</button>`;
   output.querySelector('button').addEventListener('click', () => {
    const contents = csv([
     ['Pension lump-sum allocation',guides[result.kind].label],
     ['Allocation direction',fields.direction.value],
     ['Receipt year',receiptYear],['Taxable lump sum',total / 100],
     ...(forward ? [['First allocation year',firstYear],['Annual-return years',reportYears.join(', ')]]
      : [['First verified entitlement year',result.firstEntitlementYear]]),
     ['Tax calculated','No'],['Source',formService],
     ['Tax calculation year','Equal taxable share (ILS)'],
     ...rows.map(row=>[row.year,row.agorot / 100]),
    ]);
    const url = URL.createObjectURL(downloadBlob([contents], {type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = `MAS-${receiptYear}-pension-lump-sum.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
   });
   output.hidden = false;
   status.textContent = `Calculation years shown for ${period}.`;
  } catch (error) {
   refresh();
   status.textContent = error.message;
  }
 });
 refresh();
}
