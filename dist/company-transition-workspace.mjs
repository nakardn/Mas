import { CARRY_BANDS, companyDividendCarryYears, companyDividendTransition, companyTransitionAdjustments } from './company-tax.mjs';

const LAW = 'https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=12';
const CIRCULAR = 'https://www.gov.il/BlobFolder/policy/professional-directives-191025/he/IncomeTax_professional-directives-080226.pdf#page=15';
const SECTION_SIX = 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info-111125-2/he/IncomeTax_represent-info-111125-2.pdf';
const TREATMENTS = {
 statutory: 'Counts under the statutory deadline',
 'january-guidance': 'Counts under the January guidance',
 'outside-distribution-window': 'Outside the distribution window',
 'tax-paid-after-january': 'Tax paid after January 2026',
 'tax-payment-unrecorded': 'Tax payment unrecorded',
};

const adjustmentInputs = [
 ['commencementRemaining', 'Verified remainder of commencement profits', 'Use the section 5(f) amount based on 2025 excess profits, after qualifying distributions from that pool.'],
 ['prior2024Remaining', 'Verified remainder of year-end 2024 excess profits', 'Use the separate section 5(a)(2) amount after qualifying distributions from that pool.'],
 ['currentExcess', 'Selected year excess profits before transition', 'Enter the excess after the normal section 81C calculation.'],
 ['priorExcess', 'Previous year excess profits before transition', 'Enter the prior-year amount used by the section 81B(b)(2) dividend test.'],
 ['qualifyingThisYear', 'Qualifying dividends paid in the selected year', 'Use the amount that meets the applicable tax, timing and classification rules.'],
];

const currencyInput = (name, minimum = '0') => `<input name="${name}" type="number" min="${minimum}" max="1000000000" step="0.01" inputmode="decimal" required>`;

export const companyCarryMarkup = `<details class="company-example-source company-transition" id="companyDividendCarry">
 <summary>Check which years a 2025 dividend can affect</summary>
 <p>Shareholder dividends drawn from accumulated profits at the start of 2025 can change the retained-profit calculation in later years. The percentage depends on dividends paid by the company and received by shareholders between 1 January and 30 November 2025.</p>
 <form>
  <div class="company-transition-dates">
   <label>Statutory accumulated profits at the start of 2025 (₪)${currencyInput('openingProfits', '0.01')}</label>
   <label>Qualifying dividends from those profits in the 2025 window (₪)${currencyInput('windowDividends')}</label>
  </div>
  <label class="check"><input type="checkbox" name="includeAdjustment"><span>Also check one year’s 20% test and profit adjustments</span></label>
  <fieldset class="company-distribution" data-adjustment-inputs hidden disabled>
   <legend>Selected year · verified statutory figures</legend>
   <div class="company-transition-dates">
    <label>Tax year<select name="year">${[2025, 2026, 2027, 2028, 2029, 2030].map(year => `<option ${year === 2026 ? 'selected' : ''}>${year}</option>`).join('')}</select></label>
    ${adjustmentInputs.map(([name, label, help]) => `<label>${label} (₪)${currencyInput(name)}<small>${help}</small></label>`).join('')}
   </div>
  </fieldset>
  <label class="check"><input type="checkbox" name="verified" required><span>I verified the company’s scope, both dates for the 2025 distributions, their source and tax treatment, and any year-specific figures entered above.</span></label>
  <div class="inline-actions"><button class="button primary" type="submit">Check transition years →</button><button class="subtle" type="reset">Clear transition figures</button></div>
  <p class="field-help" role="status" data-carry-status></p>
 </form>
 <div data-transition-result hidden>
  <div aria-live="polite" data-carry-body></div>
  <button type="button" class="button secondary" data-carry-export>↓ Download transition CSV</button>
 </div>
 <p>The bands start at ${CARRY_BANDS.map(percent => `${percent}%`).join(', ')}. The enacted law describes the first three as ranges. MAS uses the lower endpoint of each band, consistent with the thresholds stated in the bill, and flags exact boundary results for filing review.</p>
 <p>These rules can reduce the profit base and change the separate more-than-50% dividend test. The worksheet leaves the full 2% addition and filing treatment open.</p>
 <p><a href="${LAW}" target="_blank" rel="noopener">Enacted sections 5(a)–(b) ↗</a> · <a href="https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=13" target="_blank" rel="noopener">Section 5(f) definitions ↗</a> · <a href="${CIRCULAR}" target="_blank" rel="noopener">Tax Authority circular §§6.9–6.10 ↗</a></p>
</details>`;

export const companyTransitionMarkup = `<details class="company-example-source company-transition" id="companyTransition">
 <summary>Check the one-time 2025 dividend relief · 5% rule</summary>
 <p>A closely held company could avoid the 2025 retained-profit addition by distributing enough qualifying dividends. Count dividends paid by the company and received by shareholders from 1 January to 30 November 2025, inclusive. Enter the actual company tax-payment dates to compare the law with the Tax Authority’s January guidance.</p>
 <form id="companyTransitionForm" class="company-form">
  <label for="companyTransitionAccumulated">Statutory accumulated profits at 31 December 2024 (₪)</label>
  <input id="companyTransitionAccumulated" name="accumulated" type="number" min="0.01" max="1000000000" step="0.01" inputmode="decimal" required>
  <div data-distributions></div>
  <button type="button" class="button secondary" data-add-distribution>＋ Add distribution</button>
  <label class="check"><input name="verified" type="checkbox" required><span>I verified that the company is within scope, the opening profits are the statutory amount, and these are qualifying shareholder distributions with the dates and full company tax payments shown. This worksheet covers ordinary distributions.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Check 2025 relief →</button><button type="reset" class="subtle">Clear dates and amounts</button></div>
  <p data-transition-status class="field-help" role="status"></p>
 </form>
 <div data-transition-result hidden>
  <div data-transition-body aria-live="polite"></div>
  <button type="button" class="button secondary" data-transition-export>↓ Download 2025 check CSV</button>
 </div>
 <p>Use the company’s annual filing and Annex 1281 to document the selected route. January payments may incur interest and indexation. Liquidations and asset transfers under section 6 have separate conditions.</p>
 <p><a href="${LAW}" target="_blank" rel="noopener">Enacted section 5(c) ↗</a> · <a href="${CIRCULAR}" target="_blank" rel="noopener">Updated Circular 7/2025 §6.11 ↗</a> · <a href="${SECTION_SIX}" target="_blank" rel="noopener">Tax Authority section 6 notice ↗</a></p>
</details>`;

const rowMarkup = `<fieldset class="company-distribution">
 <legend></legend>
 <div class="company-transition-dates">
  <label>Qualifying dividend (₪)<input name="amount" type="number" min="0.01" max="1000000000" step="0.01" inputmode="decimal" required></label>
  <label>Company paid dividend<input name="distributedOn" type="date" required></label>
  <label>Shareholder received dividend<input name="receivedOn" type="date" required></label>
  <label>Company paid full dividend tax<input name="taxPaidOn" type="date"><small>Leave blank if unpaid or unrecorded.</small></label>
 </div>
 <button type="button" class="subtle" data-remove-distribution>Remove distribution</button>
</fieldset>`;

export function bindCompanyTransition(root, { fmt, download }) {
 const form = root.querySelector('form');
 const list = root.querySelector('[data-distributions]');
 const add = root.querySelector('[data-add-distribution]');
 const status = root.querySelector('[data-transition-status]');
 const result = root.querySelector('[data-transition-result]');
 let current = null;

 function clear() {
  current = null;
  result.hidden = true;
  status.textContent = '';
 }

 function labelRows() {
  Array.from(list.children).forEach((row, index) => {
   row.querySelector('legend').textContent = `Distribution ${index + 1}`;
  });
  add.disabled = list.children.length >= 100;
 }

 function appendRow(focus = false) {
  if (add.disabled) return;
  list.insertAdjacentHTML('beforeend', rowMarkup);
  labelRows();
  if (focus) list.lastElementChild.querySelector('input').focus();
 }

 function edited() {
  form.elements.verified.checked = false;
  clear();
 }

 add.addEventListener('click', () => {
  edited();
  appendRow(true);
 });
 list.addEventListener('click', event => {
  const button = event.target.closest('[data-remove-distribution]');
  if (!button) return;
  button.closest('fieldset').remove();
  labelRows();
  edited();
  (add.disabled ? list.lastElementChild.querySelector('input') : add).focus();
 });
 form.addEventListener('input', event => {
  if (event.target === form.elements.verified) clear();
  else edited();
 });
 form.addEventListener('reset', () => {
  list.replaceChildren();
  labelRows();
  appendRow();
  clear();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
   const distributions = Array.from(list.children, row => {
    const value = name => row.querySelector(`[name="${name}"]`).value;
    return {
     amount: Number(value('amount')), distributedOn: value('distributedOn'),
     receivedOn: value('receivedOn'), taxPaidOn: value('taxPaidOn'),
    };
   });
   current = companyDividendTransition({
    accumulated: form.elements.accumulated.valueAsNumber,
    recordsVerified: form.elements.verified.checked,
    distributions,
   });
   const r = current;
   const outcome = r.statutoryMet ? 'The statutory test is met.'
    : r.circularMet ? 'The test is met under the Tax Authority’s January guidance.'
    : 'The entered distributions fall short under both tests.';
   root.querySelector('[data-transition-body]').innerHTML = `
    <h4>${outcome}</h4><p>${r.circularMet ? 'The 2025 retained-profit addition is zero under the qualifying route, based on these records.' : 'Other provisions may affect the 2025 addition. The amount remains undetermined.'}</p>
    <div class="company-equation">
     <div><span>Minimum qualifying dividend · 5%</span><b>${fmt(r.minimumDistribution)}</b></div>
     <div><span>Tax paid by 31 December 2025</span><b>${fmt(r.statutoryAmount)}</b></div>
     <div><span>Including tax paid in January 2026</span><b>${fmt(r.circularAmount)}</b></div>
    </div>
    ${r.records.length ? `<ol>${r.records.map(row => `<li>${fmt(row.amount)} · ${TREATMENTS[row.treatment]}</li>`).join('')}</ol>` : ''}`;
   status.textContent = '2025 check calculated from the entered records.';
   result.hidden = false;
  } catch (error) {
   status.textContent = error.message;
  }
 });
 root.querySelector('[data-transition-export]').addEventListener('click', () => {
  if (!current) return;
  const r = current;
  download([
   ['MAS · 2025 retained-profit dividend relief', 'Section 5(c)'],
   ['Accumulated profits at 31 December 2024', r.accumulated],
   ['Minimum qualifying dividend', r.minimumDistribution],
   ['Qualifying by statutory tax deadline', r.statutoryAmount, r.statutoryMet ? 'Met' : 'Below threshold'],
   ['Qualifying with January guidance', r.circularAmount, r.circularMet ? 'Met' : 'Below threshold'],
   ['2025 addition under statutory test', r.surchargeUnderStatute ?? 'Undetermined'],
   ['2025 addition under January guidance', r.surchargeUnderCircular ?? 'Undetermined'],
   ['Law', LAW], ['Tax Authority guidance', CIRCULAR],
   ['Dividend amount', 'Paid by company', 'Received by shareholder', 'Tax paid by company', 'Treatment'],
   ...r.records.map(row => [row.amount, row.distributedOn, row.receivedOn, row.taxPaidOn, TREATMENTS[row.treatment]]),
  ], 'MAS-2025-retained-profit-dividend-check.csv');
 });
 appendRow();
}

export function bindCompanyCarry(root, { fmt, download }) {
 const form = root.querySelector('form');
 const fields = form.elements;
 const optional = root.querySelector('[data-adjustment-inputs]');
 const output = root.querySelector('[data-transition-result]');
 const status = root.querySelector('[data-carry-status]');
 const body = root.querySelector('[data-carry-body]');
 let current = null;

 function clear() {
  current = null;
  output.hidden = true;
  status.textContent = '';
 }

 function syncOptional() {
  optional.hidden = !fields.includeAdjustment.checked;
  optional.disabled = optional.hidden;
 }

 form.addEventListener('input', event => {
  if (event.target !== fields.verified) fields.verified.checked = false;
  syncOptional();
  clear();
 });
 form.addEventListener('reset', () => {
  fields.includeAdjustment.checked = fields.includeAdjustment.defaultChecked;
  syncOptional();
  clear();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
   const recordsVerified = fields.verified.checked;
   const carry = { accumulated: fields.openingProfits.valueAsNumber, qualifying: fields.windowDividends.valueAsNumber };
   const result = companyDividendCarryYears({ ...carry, recordsVerified });
   const adjustment = fields.includeAdjustment.checked ? companyTransitionAdjustments({
    ...Object.fromEntries(adjustmentInputs.map(([name]) => [name, fields[name].valueAsNumber])),
    year: Number(fields.year.value), carry, recordsVerified,
   }) : null;
   current = { result, adjustment };
   const { years, bands, distributionPercent } = result;
   const formattedRatio = Intl.NumberFormat('en-IL', { maximumFractionDigits: 6 }).format(distributionPercent);
   body.innerHTML = `<h4>${years.length ? `Potential transition years · ${years.join(', ')}` : 'The 2025 dividend is below the 35% starting band.'}</h4>
    <p>Share distributed from opening profits · ${formattedRatio}% before applying the statutory bands. Band comparisons use the entered amounts at full precision.</p>
    <div class="company-source-cases company-carry-years">${bands.map(({ minimumPercent, throughYear, met, exact }) => `
      <article><h5>From ${minimumPercent}%</h5><strong>${throughYear}</strong><span>${met ? 'Band reached' : 'Below band'}${exact ? ' · exact boundary' : ''}</span></article>`).join('')}</div>
    ${bands.some(band => band.exact && band.minimumPercent < 90) ? '<p>Confirm this exact endpoint when filing. The enacted ranges share endpoint wording and the bill used distinct lower and upper limits.</p>' : ''}
    ${adjustment ? adjustmentMarkup(adjustment, fmt) : ''}`;
   output.hidden = false;
   status.textContent = 'Transition check calculated from the verified figures entered.';
  } catch (error) {
   status.textContent = error.message;
  }
 });

 root.querySelector('[data-carry-export]').addEventListener('click', () => {
  if (!current) return;
  const { result, adjustment } = current;
  download([
   ['MAS · retained-profit transition', 'Amendment 277 section 5(a)–(b)'],
   ['Opening accumulated profits', result.accumulated], ['Verified 2025 dividends', result.qualifying],
   ['Share distributed (%)', String(result.distributionPercent)], ['Potential years', result.years.join(', ')],
   ['Band minimum (%)', 'Last year', 'Reached', 'Exact boundary'],
   ...result.bands.map(band => [band.minimumPercent, band.throughYear, band.met, band.exact]),
   ...(adjustment ? [
    ['Selected year', adjustment.year],
    ...adjustmentInputs.map(([key, label]) => [label, adjustment[key]]),
    ['20% minimum amount', adjustment.annualMinimum ?? 'No positive pool entered'],
    ['20% test met', adjustment.annualMet], ['Within 2025 dividend band years', adjustment.carryMet],
    ['Selected year excess after reduction', adjustment.currentAfterReduction ?? 'Undetermined'],
    ['Adjusted previous year excess', adjustment.priorAdjustedForHalfTest ?? 'Undetermined'],
    ['Exceeds half of adjusted previous year excess', adjustment.exceedsAdjustedHalf ?? 'Undetermined'],
   ] : []),
   ['Scope', 'Component check only. Full additional charge and filing treatment remain undetermined.'],
   ['Enacted law', LAW], ['Tax Authority guidance', CIRCULAR],
  ], 'MAS-retained-profit-transition-years.csv');
 });
}

function adjustmentMarkup(r, fmt) {
 const annual = r.annualMinimum === null ? 'The 20% calculation requires a positive remainder of commencement profits.'
  : `The 20% minimum is ${fmt(r.annualMinimum)}. The year’s entered dividends ${r.annualMet ? 'meet it' : 'fall below it'}.`;
 const half = r.exceedsAdjustedHalf === null ? 'Review how the negative adjusted comparison base should be treated.'
  : `The year’s qualifying dividends ${r.exceedsAdjustedHalf ? 'exceed' : 'do not exceed'} half of the adjusted previous-year excess.`;
 return `<h4>${r.year} · selected year adjustments</h4><p>${annual} ${r.carryMet ? 'The selected year falls within the later years shown above.' : ''}</p>
  ${r.applies ? `<div class="company-equation">
   <div><span>Selected year excess after subtracting the remainder of commencement profits</span><b>${fmt(r.currentAfterReduction)}</b></div>
   <div><span>Previous year excess after subtracting the separate remainder of 2024 excess profits</span><b>${fmt(r.priorAdjustedForHalfTest)}</b></div>
  </div><p>${half}${r.currentAfterReduction < 0 ? ' Review the negative reduction result before using it in a full charge calculation.' : ''}</p>`
  : '<p>The inputs establish neither transition route for this year. Other retained-profit rules may still apply.</p>'}`;
}
