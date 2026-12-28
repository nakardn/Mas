import { companyRetainedProfitInterest, companyRetainedProfitTiming } from './company-tax.mjs';

const LAW = 'https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=11';
const CIRCULAR = 'https://www.gov.il/BlobFolder/policy/professional-directives-191025/he/IncomeTax_professional-directives-080226.pdf#page=13';
const OWNER_ADVANCES = 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info-231225-1/he/spokesman_announcment_pa231225-1.pdf#page=1';
const COMPANY_RETURN = 'https://www.gov.il/he/service/reporting-and-payment-annual-tax-report-2025-companies';
const FORM = 'https://www.gov.il/BlobFolder/service/reporting-and-payment-annual-tax-report-2025-companies/he/Service_Pages_Income_tax_annual-report-2026_itc1281.pdf';
const INTEREST_LAW = 'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=140';
const CPI = 'https://www.cbs.gov.il/en/Pages/Main%20Price%20Indices.aspx';

export const companyPaymentMarkup = `<details class="company-example-source company-transition" id="companyPaymentTiming">
 <summary>Check payment and reporting dates</summary>
 <p>The 2% addition and the December-attributed dividend option have different deadlines. Choose the route and use the company’s verified dates.</p>
 <p class="field-help">The law excludes ordinary Part X advances from the 2% addition. The circular states the same exclusion with a Part V reference. The <a href="${OWNER_ADVANCES}" target="_blank" rel="noopener">December 2025 advance-payment letter ↗</a> deals with company advances on income attributed to shareholders under §62A. Check any separate §81F advance against the company’s actual payment account.</p>
 <form>
  <div class="company-transition-dates">
   <label>Calendar tax year<select name="year"><option>2025</option><option selected>2026</option></select></label>
   <label>Which timing rule applies?<select name="route"><option value="addition">Pay the retained-profits addition · §81F</option><option value="december-dividend">Report a December-attributed dividend · circular §5.5</option></select></label>
   <label><span data-company-filing-label>Applicable company filing deadline under §132</span><input name="filingDate" type="date" required><small data-company-filing-help>Use the actual deadline for this company, including an applicable extension.</small></label>
   <label data-company-election-row hidden>Date the December-attributed election was reported · optional<input name="electionReportedOn" type="date" disabled></label>
   <label>Full payment date · optional<input name="paidOn" type="date"><small>Leave blank for due dates only.</small></label>
  </div>
  <label class="check" data-company-interest-choice><input name="includeInterest" type="checkbox"><span>Also estimate interest and indexation on one outstanding amount</span></label>
  <fieldset class="company-distribution" data-company-interest-inputs hidden disabled>
   <legend>Outstanding amount · §159A(a)</legend>
   <p class="field-help">Enter principal that stayed outstanding from the deadline to full payment, and the applicable consumer price index at each date on the same series base. This estimate uses 4% annual simple interest and divides calendar days by 365.</p>
   <div class="company-transition-dates">
    <label>Outstanding principal (₪)<input name="principal" type="number" min="0.01" max="1000000000" step="0.01" inputmode="decimal" required></label>
    <label>CPI applicable at the payment deadline<input name="startIndex" type="number" min="0.000001" step="0.000001" inputmode="decimal" required></label>
    <label>CPI applicable at the actual payment date<input name="endIndex" type="number" min="0.000001" step="0.000001" inputmode="decimal" required></label>
   </div>
   <label class="check"><input name="interestVerified" type="checkbox" required><span>I verified that the 4% rate applies, the amount remained outstanding for the entered period, and the CPI values are comparable.</span></label>
  </fieldset>
  <button type="button" class="button secondary" data-company-filing-example hidden>Use the published general 2025 company deadline</button>
  <label class="check"><input name="verified" type="checkbox" required><span>I verified the route, the applicable company deadline or filing date, and any recorded dates entered here.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Check the dates →</button><button type="reset" class="subtle">Clear timing figures</button></div>
  <p class="field-help" role="status" data-company-payment-status></p>
 </form>
 <div data-transition-result hidden><div data-company-payment-output aria-live="polite"></div><button type="button" class="button secondary" data-company-payment-export>↓ Download timing CSV</button></div>
 <p>Report the addition and its calculation through the company return under §81E. Confirm Annex 1281 requirements and the company’s actual payment record. Partial payments, declining CPI, penalties and the official balance require separate reconciliation.</p>
 <p><a href="${LAW}" target="_blank" rel="noopener">Enacted §§81E–81F ↗</a> · <a href="${CIRCULAR}" target="_blank" rel="noopener">Circular 7/2025 §§5.1–5.5 ↗</a> · <a href="${COMPANY_RETURN}" target="_blank" rel="noopener">2025 company return service and deadlines ↗</a> · <a href="${FORM}" target="_blank" rel="noopener">Annex 1281 ↗</a> · <a href="${INTEREST_LAW}" target="_blank" rel="noopener">§159A interest definition ↗</a> · <a href="${CPI}" target="_blank" rel="noopener">Official consumer price indices ↗</a></p>
</details>`;

const dateLabel = value => Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(value));
const calendarDays = count => `${count} calendar ${count === 1 ? 'day' : 'days'}`;

export function bindCompanyPaymentTiming(panel, { download, fmt }) {
 const form = panel.querySelector('form');
 const fields = form.elements;
 const election = form.querySelector('[data-company-election-row]');
 const example = form.querySelector('[data-company-filing-example]');
 const status = panel.querySelector('[data-company-payment-status]');
 const output = panel.querySelector('[data-transition-result]');
 const interestFields = form.querySelector('[data-company-interest-inputs]');
 const interestChoice = form.querySelector('[data-company-interest-choice]');
 let current = null;

 function clear() {
  current = null;
  output.hidden = true;
  status.textContent = '';
 }

 function sync() {
  const addition = fields.route.value === 'addition';
  election.hidden = addition;
  fields.electionReportedOn.disabled = addition;
  interestChoice.hidden = !addition;
  fields.includeInterest.disabled = !addition;
  interestFields.hidden = !addition || !fields.includeInterest.checked;
  interestFields.disabled = interestFields.hidden;
  fields.paidOn.required = !interestFields.disabled;
  example.hidden = !addition || fields.year.value !== '2025';
  form.querySelector('[data-company-filing-label]').textContent = addition ? 'Applicable company filing deadline under §132' : 'Date the company filed its annual return';
  form.querySelector('[data-company-filing-help]').textContent = addition ? 'Use the actual deadline for this company, including an applicable extension.'
   : 'Use the actual filing date for the return for the year selected above.';
 }

 form.addEventListener('input', event => {
  if (event.target !== fields.verified && event.target !== fields.interestVerified) {
   fields.verified.checked = false;
   fields.interestVerified.checked = false;
  }
  if (event.target === fields.route || event.target === fields.year) {
   fields.filingDate.value = '';
   fields.paidOn.value = '';
   fields.electionReportedOn.value = '';
   fields.includeInterest.checked = false;
   fields.principal.value = '';
   fields.startIndex.value = '';
   fields.endIndex.value = '';
  }
  sync();
  clear();
 });
 form.addEventListener('reset', () => {
  clear();
  setTimeout(sync, 0);
 });
 example.addEventListener('click', () => {
  fields.filingDate.value = '2026-07-31';
  fields.filingDate.dispatchEvent(new Event('input', { bubbles: true }));
  status.textContent = 'The Tax Authority lists 31 July 2026 as the general 2025 company deadline. Confirm the date applicable to your company.';
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
   const r = companyRetainedProfitTiming({ year: Number(fields.year.value), route: fields.route.value,
    filingDate: fields.filingDate.value, electionReportedOn: fields.electionReportedOn.value, paidOn: fields.paidOn.value,
    recordsVerified: fields.verified.checked });
   const title = r.route === 'addition' ? 'Retained-profits addition' : 'December-attributed dividend';
   const dates = r.route === 'addition' ? [['Company filing deadline entered', r.filingDate], ['End of following tax year', r.yearEndLimit], ['Payment deadline', r.paymentDeadline]]
    : [['Deemed distribution date', r.deemedDistributionDate], ['Election reporting cutoff', r.reportDeadline], ['Dividend withholding deadline', r.paymentDeadline]];
   const note = r.route === 'addition' ? 'The earlier of the company filing deadline and the end of the following tax year sets this payment deadline.'
    : 'The election reporting cutoff uses the earlier of actual annual filing and the end of the following tax year. A later reporting date does not extend the January withholding deadline.';
   const late = r.paymentDaysLate === null ? '' : `<p>Entered payment date · ${dateLabel(r.paidOn)}. ${r.paymentDaysLate ? `${calendarDays(r.paymentDaysLate)} after the deadline.` : 'On or before the deadline.'}</p>`;
   const reported = r.reportDaysLate === null ? '' : `<p>Entered election report date · ${dateLabel(r.electionReportedOn)}. ${r.reportDaysLate ? `${calendarDays(r.reportDaysLate)} after the reporting cutoff.` : 'On or before the cutoff.'}</p>`;
   const interest = interestFields.disabled ? null : companyRetainedProfitInterest({ timing: r, principal: fields.principal.valueAsNumber,
    startIndex: fields.startIndex.value, endIndex: fields.endIndex.value, recordsVerified: fields.interestVerified.checked });
   output.querySelector('[data-company-payment-output]').innerHTML = `<h4>${title}</h4><div class="company-source-cases company-protection-cards">${dates.map(([label, date]) => `<article><h5>${label}</h5><strong>${dateLabel(date)}</strong></article>`).join('')}</div><p>${note}</p>${late}${reported}${interest ? renderInterest(interest, fmt) : ''}`;
   current = { r, title, dates, interest };
   output.hidden = false;
   status.textContent = 'Calculated from the verified dates entered.';
  } catch (error) { status.textContent = error.message; }
 });
 panel.querySelector('[data-company-payment-export]').addEventListener('click', () => {
  if (!current) return;
  const { r, title, dates, interest } = current;
  const amounts = interest?.amounts;
  const interestRows = interest ? [['Original principal', interest.principal], ['Start CPI', interest.startIndex], ['End CPI', interest.endIndex],
   ['Annual rate', '4%'], ['Day convention', 'Actual calendar days / 365'], ['Indexation', amounts?.indexation ?? 'Needs review'],
   ['Interest', amounts?.interest ?? 'Needs review'], ['Illustrated total', amounts?.total ?? 'Needs review'], ['Interest definition', INTEREST_LAW]] : [];
  download([['MAS · company payment timing', title], ['Tax year', r.year], ...dates,
   ['Company date entered', r.filingDate], ['Following year-end', r.yearEndLimit], ['Actual payment', r.paidOn ?? 'Not entered'],
   ['Payment days after deadline', r.paymentDaysLate ?? 'Not entered'], ['Election reported', r.electionReportedOn ?? 'Not entered'],
   ['Reporting days after cutoff', r.reportDaysLate ?? 'Not entered'], ...interestRows, ['Law', LAW], ['Tax Authority circular', CIRCULAR]], 'MAS-retained-profit-timing.csv');
 });
 sync();
}

function renderInterest(interest, fmt) {
 const a = interest.amounts;
 if (!a) return '<h4>Interest and indexation need review</h4><p>The ending CPI is lower. Confirm how the tax office treats that decrease before calculating a balance.</p>';
 const rows = [['Principal', a.original], ['CPI indexation', a.indexation], ['Principal after indexation', a.indexed], ['Simple interest on indexed principal', a.interest], ['Illustrated total', a.total]];
 return `<h4>Illustrated interest and indexation</h4><div class="company-equation">${rows.map(([label, amount]) => `<div><span>${label}</span><b>${fmt(amount)}</b></div>`).join('')}</div><p>${calendarDays(interest.days)} at a 4% annual rate, using days divided by 365. Reconcile the estimate with the tax office balance.</p>`;
}
