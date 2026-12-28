import { companyAccumulatedProfitComponents, companyExemptProfitMethods, companyProtectionComponents, EXEMPT_PROFIT_CATEGORIES } from './company-tax.mjs';

const LAW = 'https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=8';
const CIRCULAR = 'https://www.gov.il/BlobFolder/policy/professional-directives-191025/he/IncomeTax_professional-directives-080226.pdf#page=11';
const ASSET_EXAMPLE = 'https://www.gov.il/BlobFolder/policy/professional-directives-191025/he/IncomeTax_professional-directives-080226.pdf#page=23';
const FORM = 'https://www.gov.il/BlobFolder/service/reporting-and-payment-annual-tax-report-2025-companies/he/Service_Pages_Income_tax_annual-report-2026_itc1281.pdf';
const ASSETS = [
 ['assetCost', 'Company assets at tax cost', 'Use the full reconciled tax-cost amount at year end.'],
 ['specialCost', 'Special assets at tax cost', 'Use the verified special-asset classification, including any holding that belongs in this deduction.'],
 ['contributedEquity', 'Statutory share capital and premium', 'Use the enacted definition of equity. The circular also refers to reserves in its explanation. Resolve any difference before entering the amount.'],
 ['relatedLoan', 'Borrowing from related parties', 'Use the verified year-end loan balance under the statutory definition.'],
 ['heldCost', 'Cost of qualifying held entities', 'Use the verified tax-cost add-back.'],
 ['heldCostAlreadyIncluded', 'Qualifying held cost already counted', 'Enter the portion of the qualifying held cost still in company assets after subtracting special assets. Enter zero if it was already removed or was never included.'],
];
const currency = name => `<input name="${name}" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" required>`;

const OPENING_LAW = 'https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=6';
const OPENING_CIRCULAR = 'https://www.gov.il/BlobFolder/policy/professional-directives-191025/he/IncomeTax_professional-directives-080226.pdf#page=3';
const EXEMPT_CIRCULAR = 'https://www.gov.il/BlobFolder/policy/professional-directives-191025/he/IncomeTax_professional-directives-080226.pdf#page=6';
const EXEMPT_LABELS = {
 investment: 'Benefited income under the Capital Investment Encouragement Law',
 preferredFactory: 'Qualifying preferred-factory income', technology: 'Qualifying technology income',
 approvedFactory: 'Approved-factory income', industrialSales: 'Qualifying industrial sales outside the categories above',
 building: 'Qualifying building income under §8A(c)', financialInstitution: 'Qualifying financial-institution activity',
};
const METHOD_LABELS = { 'seven-year': 'Seven-year method · Annex 1281 option B', 'lifetime-net': 'Lifetime net method · Annex 1281 option A' };

export const exemptProfitsMarkup = `<details class="company-example-source company-transition" id="companyExemptProfits">
 <summary>Compare the two exempt-profit methods</summary>
 <p>Section 81A excludes retained profits from specified business activities. The seven-year method counts qualifying profits from the seven preceding tax years. The lifetime net method starts with qualifying profits since incorporation and subtracts the current year-end cost of special assets. Selecting the lifetime net method also removes the asset protection from the next step.</p>
 <form>
  <div class="company-transition-dates">
   <label>Tax year<select name="year"><option>2025</option><option selected>2026</option></select></label>
   <label>Verified opening accumulated profits (₪)${currency('accumulated')}</label>
   <label>Current year-end special asset cost (₪)${currency('specialAssetCost')}<small>Use verified depreciated tax cost where applicable. This deduction belongs to the lifetime method.</small></label>
  </div>
  <p data-exempt-periods class="field-help"></p>
  <p class="field-help">Use reconciled tax-basis amounts after company tax, distributions from those earnings and relevant unused losses. Assign each amount to one eligible activity. Leave zero for an unused category. The lifetime and seven-year columns are alternatives.</p>
  ${EXEMPT_PROFIT_CATEGORIES.map(key => `<fieldset class="company-distribution"><legend>${EXEMPT_LABELS[key]}</legend><div class="company-transition-dates">
   ${[['recent', 'Preceding seven years (₪)'], ['lifetime', 'Since formation through the prior year-end (₪)']].map(([period, label]) => `<label>${label}<input name="${period}-${key}" type="number" min="-1000000000" max="1000000000" step="0.01" inputmode="decimal" value="0" required></label>`).join('')}
  </div></fieldset>`).join('')}
  <label class="check"><input name="verified" type="checkbox" required><span>I verified the opening balance, periods, qualifying profit sources, deductions and special-asset costs.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Compare exemptions →</button><button type="reset" class="subtle">Clear exempt-profit records</button></div>
  <p data-exempt-status class="field-help" role="status"></p>
 </form>
 <div data-transition-result hidden><div data-exempt-output aria-live="polite"></div>
  <button type="button" class="button secondary" data-exempt-export>↓ Download exemption CSV</button><p data-exempt-transfer-status role="status"></p>
 </div>
 <p>Annex 1281 lists the eligible categories for both options. Review any negative amount or an exemption greater than opening profits before using it. The comparison leaves the filing election and final charge open.</p>
 <p><a href="${OPENING_LAW}" target="_blank" rel="noopener">Enacted §81A definitions ↗</a> · <a href="${EXEMPT_CIRCULAR}" target="_blank" rel="noopener">Circular 7/2025 exemption guidance ↗</a> · <a href="${FORM}#page=2" target="_blank" rel="noopener">Annex 1281 · options A and B ↗</a></p>
</details>`;

export function bindExemptProfits(panel, { fmt, download, applyToOrdinary }) {
 const form = panel.querySelector('form');
 const fields = form.elements;
 const status = panel.querySelector('[data-exempt-status]');
 const transferStatus = panel.querySelector('[data-exempt-transfer-status]');
 const output = panel.querySelector('[data-transition-result]');
 let current = null;

 function clear() {
  current = null;
  status.textContent = '';
  transferStatus.textContent = '';
  output.hidden = true;
 }
 function showPeriods() {
  const year = Number(fields.year.value);
  panel.querySelector('[data-exempt-periods]').textContent = `Compare ${year - 7}–${year - 1} with the period since formation through 31 December ${year - 1}. Use special-asset cost at 31 December ${year}.`;
 }
 form.addEventListener('input', event => {
  if (event.target !== fields.verified) fields.verified.checked = false;
  showPeriods();
  clear();
 });
 form.addEventListener('reset', () => {
  clear();
  setTimeout(showPeriods, 0);
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
   const pool = period => Object.fromEntries(EXEMPT_PROFIT_CATEGORIES.map(key => [key, fields[`${period}-${key}`].valueAsNumber]));
   const sevenYears = pool('recent');
   const sinceFormation = pool('lifetime');
   const r = companyExemptProfitMethods({ year: Number(fields.year.value), accumulated: fields.accumulated.valueAsNumber,
    specialAssetCost: fields.specialAssetCost.valueAsNumber, sevenYears, sinceFormation, recordsVerified: fields.verified.checked });
   current = { r, sevenYears, sinceFormation };
   const cards = Object.entries(r.methods).map(([method, data]) => `<article><h5>${METHOD_LABELS[method]}</h5><strong>${fmt(data.exempt)}</strong>
    <span>${fmt(data.taxableAccumulated)} taxable accumulated profits before protections</span><span>${data.assetProtectionAllowed ? 'Asset protection can be considered.' : 'Asset protection is excluded.'}</span>
    ${!data.transferable ? '<p>Review this amount before using it.</p>' : r.year === 2026 ? `<button type="button" class="button secondary" data-use-exempt="${method}">Use this method in the 2026 worksheet</button>` : ''}</article>`);
   panel.querySelector('[data-exempt-output]').innerHTML = `<h4>Exempt amounts under both methods</h4><p>Lifetime qualifying profits before the special-asset deduction · ${fmt(r.beforeSpecialAssets)}. Special-asset deduction · ${fmt(r.specialAssetCost)}.</p><div class="company-source-cases">${cards.join('')}</div>`;
   output.hidden = false;
   status.textContent = 'Compared both methods using the entered profit pools.';
  } catch (error) { status.textContent = error.message; }
 });
 output.addEventListener('click', event => {
  const method = event.target.closest('[data-use-exempt]')?.dataset.useExempt;
  if (current?.r.year === 2026 && current.r.methods[method]?.transferable) {
   transferStatus.textContent = applyToOrdinary({ method, accumulated: current.r.accumulated, exempt: current.r.methods[method].exempt });
  }
 });
 panel.querySelector('[data-exempt-export]').addEventListener('click', () => {
  if (!current) return;
  const { r, sevenYears, sinceFormation } = current;
  download([['MAS · exempt accumulated-profit comparison', r.year], ['Opening accumulated profits', r.accumulated],
   ['Eligible source', 'Seven-year amount', 'Lifetime amount'],
   ...EXEMPT_PROFIT_CATEGORIES.map(key => [EXEMPT_LABELS[key], sevenYears[key], sinceFormation[key]]),
   ['Lifetime special-asset cost deduction', r.specialAssetCost], ...Object.entries(r.methods).flatMap(([method, values]) => [
    [METHOD_LABELS[method], values.exempt], ['Taxable accumulated profits', values.taxableAccumulated], ['Asset protection can apply', values.assetProtectionAllowed],
   ]), ['Annex 1281', FORM], ['Law', OPENING_LAW], ['Tax Authority circular', EXEMPT_CIRCULAR]], 'MAS-exempt-profit-methods.csv');
 });
 showPeriods();
}
const BASES = {
 tax: [
  ['taxableIncome', 'Cumulative taxable income', 'Use the reconciled tax-income figure since incorporation. Include transparent-entity income that belongs in this basis once.'],
  ['otherIncome', 'Other exempt income and qualifying real-estate gains', 'Enter amounts outside the taxable income above.'],
  ['taxPaid', 'Company tax paid on these earnings'], ['dividends', 'Dividends distributed from these earnings'],
  ['unusedLoss', 'Qualifying losses that remain unused', 'Enter only amounts that have not already reduced the taxable income above.'],
  ['includedAttribution', 'Previously attributed profits still in this basis'],
 ],
 accounting: [
  ['retained', 'Accounting retained earnings', 'Use the reconciled retained-earnings balance under the circular. Review the treatment of declared but unpaid dividends.'],
  ['capitalized', 'Capitalized profits outside retained earnings'],
  ['transparent', 'Undistributed after-tax transparent-entity profits outside retained earnings'],
  ['equityMethod', 'Equity-method result included in retained earnings', 'Enter a profit as positive and a loss as negative. This removes a recorded equity-method loss by adding it back.'],
  ['includedAttribution', 'Previously attributed profits still in this basis'],
 ],
};

export const openingProfitsMarkup = `<details class="company-example-source company-transition" id="companyOpeningProfits">
 <summary>Work out the opening accumulated profits</summary>
 <p>The retained-profits calculation starts from the prior year-end. Compare the tax and accounting balances after removing profits already attributed to shareholders where they still appear.</p>
 <form>
  <label>Tax year of the retained-profits calculation<select name="year"><option>2025</option><option selected>2026</option></select></label>
  ${Object.entries(BASES).map(([basis, items]) => `<fieldset class="company-distribution"><legend>${basis === 'tax' ? 'Tax records' : 'Accounting records'}</legend>
   <div class="company-transition-dates">${items.map(([name, label, help]) => `<label>${label} (₪)<input name="${basis}-${name}" type="number" min="${['retained', 'equityMethod'].includes(name) ? -1000000000 : 0}" max="1000000000" step="0.01" inputmode="decimal" required>${help ? `<small>${help}</small>` : ''}</label>`).join('')}</div>
  </fieldset>`).join('')}
  <label class="check"><input name="verified" type="checkbox" required><span>I reconciled both sets of balances at the prior year-end and checked that every add-back and subtraction appears only once in each basis.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Compare opening balances →</button><button type="reset" class="subtle">Clear opening records</button></div>
  <p data-opening-status class="field-help" role="status"></p>
 </form>
 <div data-transition-result hidden><div data-opening-output aria-live="polite"></div>
  <div class="inline-actions"><button type="button" class="button secondary" data-opening-transfer>Use this opening balance in the 2026 worksheet ↓</button><button type="button" class="button secondary" data-opening-export>↓ Download opening-balance CSV</button></div>
  <p data-opening-transfer-status role="status"></p>
 </div>
 <p>The accounting comparison follows the Tax Authority’s retained-earnings approach in Circular 7/2025. The circular uses retained earnings for this calculation, while Companies Law §302(b) also refers to profits accumulated in the last two years. Verify the correct records and applicable treatment before filing. The comparison comes before deducting exempt profits or applying any protection.</p>
 <p><a href="${OPENING_LAW}" target="_blank" rel="noopener">Enacted §§77 and 81A ↗</a> · <a href="${OPENING_CIRCULAR}" target="_blank" rel="noopener">Circular 7/2025 §§2.2–2.8 ↗</a> · <a href="${FORM}" target="_blank" rel="noopener">Annex 1281 ↗</a></p>
</details>`;

export function bindOpeningProfits(panel, { fmt, download, applyToOrdinary }) {
 const form = panel.querySelector('form');
 const status = panel.querySelector('[data-opening-status]');
 const output = panel.querySelector('[data-transition-result]');
 const transfer = panel.querySelector('[data-opening-transfer]');
 const transferStatus = panel.querySelector('[data-opening-transfer-status]');
 let current = null;
 function clear() {
  current = null;
  output.hidden = true;
  status.textContent = '';
  transferStatus.textContent = '';
 }
 form.addEventListener('input', event => {
  if (event.target !== form.elements.verified) form.elements.verified.checked = false;
  clear();
 });
 form.addEventListener('reset', clear);
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
   const basis = key => Object.fromEntries(BASES[key].map(([name]) => [name, form.elements[`${key}-${name}`].valueAsNumber]));
   const tax = basis('tax');
   const accounting = basis('accounting');
   const r = companyAccumulatedProfitComponents({ year: Number(form.elements.year.value), tax, accounting, recordsVerified: form.elements.verified.checked });
   const figures = [['Tax balance before owner-attribution adjustment', r.taxBasis], ['Tax balance after removing prior attribution', r.taxAdjusted],
    ['Accounting balance before owner-attribution adjustment', r.accountingBasis], ['Accounting balance after removing prior attribution', r.accountingAdjusted]];
   const basisText = r.controllingBasis === 'tie' ? 'Both bases give the same amount.' : `The ${r.controllingBasis} basis gives the lower amount.`;
   panel.querySelector('[data-opening-output]').innerHTML = `<h4>${r.openingAmount === null ? 'Review the negative comparison before carrying forward' : `${fmt(r.openingAmount)} · opening accumulated profits`}</h4>
    <p>Reference date · 31 December ${r.openingYear}. ${basisText}</p><div class="company-equation">${figures.map(([label, value]) => `<div><span>${label}</span><b>${fmt(value)}</b></div>`).join('')}</div>`;
   current = { r, tax, accounting, figures };
   transfer.hidden = r.year !== 2026 || r.openingAmount === null;
   output.hidden = false;
   status.textContent = 'Compared the entered opening records.';
  } catch (error) { status.textContent = error.message; }
 });
 transfer.addEventListener('click', () => {
  if (current?.r.year === 2026 && current.r.openingAmount !== null) transferStatus.textContent = applyToOrdinary(current.r.openingAmount);
 });
 panel.querySelector('[data-opening-export]').addEventListener('click', () => {
  if (!current) return;
  const { r, tax, accounting, figures } = current;
  const rows = Object.entries({ tax, accounting }).flatMap(([name, values]) => BASES[name].map(([key, label]) => [`${name} · ${label}`, values[key]]));
  download([['MAS · opening accumulated profits', r.year], ['Opening year-end', r.openingYear], ...rows, ...figures,
   ['Lower adjusted amount', r.lowerAdjustedBasis], ['Opening amount', r.openingAmount ?? 'Needs review'], ['Law', OPENING_LAW], ['Tax Authority circular', OPENING_CIRCULAR]], 'MAS-opening-accumulated-profits.csv');
 });
}

export const protectionMarkup = `<details class="company-example-source company-transition" id="companyProtectionComponents">
 <summary>Calculate cash, expense and asset protections</summary>
 <p>Section 81C uses the largest available protection to reduce taxable accumulated profits. Enter verified company and tax records to work out those protections.</p>
 <form>
  <div class="company-transition-dates">
   <label>Tax year<select name="year"><option>2025</option><option selected>2026</option></select></label>
   <label>Company formation year<input name="formationYear" type="number" min="1800" max="2026" step="1" inputmode="numeric" required></label>
  </div>
  <fieldset class="company-distribution">
   <legend>Cash protection · split the ₪750,000 amount</legend>
   <div class="company-transition-dates">
    <label>Companies under the verified common control, including this company<input name="companyCount" type="number" min="1" step="1" inputmode="numeric" required></label>
    <label>Companies with a filed waiver, including this company if applicable<input name="waiverCount" type="number" min="0" step="1" inputmode="numeric" required></label>
   </div>
   <label class="check"><input name="selectedWaived" type="checkbox"><span>This company filed a waiver of its cash protection.</span></label>
   <p class="field-help">Enter 1 and 0 for a standalone company. Where several controllers or groups overlap, reconcile the allocation first.</p>
  </fieldset>
  <fieldset class="company-distribution">
   <legend>Expense protection · compare current expenses with the average</legend>
   <div class="company-transition-dates">
    ${[0, 1, 2].map(offset => `<label data-expense-year="${offset}"><span></span>${currency(`expense${offset}`)}</label>`).join('')}
   </div>
   <p class="field-help">Start with expenses deductible for tax purposes. Exclude costs of acquiring special assets. The Tax Authority also excludes costs still capitalized on the balance sheet and cites depreciation and financing costs tied to a special asset’s acquisition. The incorporation year determines the years included.</p>
  </fieldset>
  <label>Asset protection<select name="assetMode"><option value="include">Calculate the asset protection</option><option value="excluded">Lifetime net method · asset protection excluded</option></select></label>
  <fieldset class="company-distribution" data-asset-group><legend>Year-end figures under section 81C(a)(3)</legend>
   <div class="company-transition-dates">${ASSETS.map(([name, label, help]) => `<label>${label} (₪)${currency(name)}<small>${help}</small></label>`).join('')}</div>
  </fieldset>
 <details class="company-example-source">
  <summary>See how the Tax Authority gets ₪9 million</summary>
  <p>Its example starts with ₪34.54m of assets, including a ₪15m investment in a qualifying held company. It subtracts ₪16.54m of special assets (cash and listed securities), ₪7m of related-party borrowing and ₪2m of share capital and premium. The ₪3m of land inventory stays in the base because the example assumes qualifying building activity.</p>
  <p>If you enter the full ₪34.54m here, enter ₪15m both as qualifying held cost and as held cost already counted. The two entries cancel, leaving the published ₪9m. <a href="${ASSET_EXAMPLE}" target="_blank" rel="noopener">Read the worked example ↗</a></p>
 </details>
  <label class="check"><input name="verified" type="checkbox" required><span>I verified the control group, waiver notices, expense eligibility, exempt-profit method and applicable asset figures.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Calculate the protections →</button><button type="reset" class="subtle">Clear protection records</button></div>
  <p data-protection-status class="field-help" role="status"></p>
 </form>
 <div data-transition-result hidden><div data-protection-output aria-live="polite"></div>
  <div class="inline-actions"><button type="button" class="button secondary" data-protection-transfer>Use these figures in the ordinary 2026 worksheet ↓</button><button type="button" class="button secondary" data-protection-export>↓ Download protection CSV</button></div>
  <p data-transfer-status role="status"></p>
 </div>
 <p>For filing, reconcile these figures with the official asset classifications, group records and Annex 1281. Unresolved basis and year-end values can change the protection against the additional charge.</p>
 <p><a href="${LAW}" target="_blank" rel="noopener">Enacted §81C ↗</a> · <a href="${CIRCULAR}" target="_blank" rel="noopener">Tax Authority Circular 7/2025 §§4.1–4.4 ↗</a> · <a href="${FORM}" target="_blank" rel="noopener">Annex 1281 ↗</a></p>
</details>`;

export function bindProtectionWorkspace(panel, { fmt, download, applyToOrdinary }) {
 const form = panel.querySelector('form');
 const fields = form.elements;
 const expenses = Array.from(form.querySelectorAll('[data-expense-year]'));
 const assetFields = form.querySelector('[data-asset-group]');
 const status = panel.querySelector('[data-protection-status]');
 const transferStatus = panel.querySelector('[data-transfer-status]');
 const result = panel.querySelector('[data-transition-result]');
 const transfer = panel.querySelector('[data-protection-transfer]');
 let current = null;

 function syncFields() {
  const year = Number(fields.year.value);
  fields.formationYear.max = year;
  const formed = fields.formationYear.valueAsNumber;
  expenses.forEach((row, offset) => {
   row.hidden = Number.isFinite(formed) && formed > year - offset;
   row.querySelector('input').disabled = row.hidden;
   row.querySelector('span').textContent = `Eligible ${year - offset} expenses (₪)`;
  });
  assetFields.hidden = fields.assetMode.value === 'excluded';
  assetFields.disabled = assetFields.hidden;
 }

 function clear() {
  current = null;
  result.hidden = true;
  status.textContent = '';
  transferStatus.textContent = '';
 }

 form.addEventListener('input', event => {
  if (event.target !== fields.verified) fields.verified.checked = false;
  syncFields();
  clear();
 });
 form.addEventListener('reset', () => {
  clear();
  setTimeout(syncFields, 0);
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
   const year = Number(fields.year.value);
   const annualExpenses = Object.fromEntries(expenses.map((row, offset) => [year - offset, row.querySelector('input').valueAsNumber]));
   const assets = assetFields.disabled ? null : Object.fromEntries(ASSETS.map(([name]) => [name, fields[name].valueAsNumber]));
   const r = companyProtectionComponents({ year, formationYear: fields.formationYear.valueAsNumber,
    companyCount: fields.companyCount.valueAsNumber, waiverCount: fields.waiverCount.valueAsNumber,
    selectedWaived: fields.selectedWaived.checked, expenses: annualExpenses, assets, recordsVerified: fields.verified.checked });
   current = { r, annualExpenses, assets };
   const description = r.selectedWaived ? 'This company filed a waiver.' : `₪750,000 split among ${r.nonWaivingCompanies} non-waiving ${r.nonWaivingCompanies === 1 ? 'company' : 'companies'}.`;
   const average = r.averageExpense === null ? 'Only the current year’s expense amount enters this comparison.' : `The ${r.expenseYears.length}-year average is ${fmt(r.averageExpense)}. The current year is ${fmt(r.annualExpense)}.`;
   const cards = [
    ['Cash protection', fmt(r.cashProtection), description], ['Expense protection', fmt(r.expenseProtection), average],
    ['Asset protection', r.assetProtection === null ? 'Excluded' : fmt(r.assetProtection), r.assetProtection === null ? 'The lifetime net method excludes the asset protection.' : `Verified assets at tax cost, less special assets, equity and related loans. Qualifying held cost added after removing overlap: ${fmt(assets.heldCost - assets.heldCostAlreadyIncluded)}.`],
   ];
   panel.querySelector('[data-protection-output]').innerHTML = `<h4>${fmt(r.largestProtection)} · largest applicable protection</h4>
    <div class="company-source-cases company-protection-cards">${cards.map(([label, figure, help]) => `<article><h5>${label}</h5><strong>${figure}</strong><span>${help}</span></article>`).join('')}</div>`;
   transfer.hidden = r.year !== 2026;
   result.hidden = false;
   status.textContent = 'Calculated from the entered protection records.';
  } catch (error) {
   status.textContent = error.message;
  }
 });

 transfer.addEventListener('click', () => {
  if (current?.r.year === 2026) transferStatus.textContent = applyToOrdinary(current.r);
 });
 panel.querySelector('[data-protection-export]').addEventListener('click', () => {
  if (!current) return;
  const { r, annualExpenses, assets } = current;
  download([
   ['MAS · retained-profit protections', r.year], ['Formation year', r.formationYear], ['Companies', r.companyCount], ['Filed waivers', r.waiverCount],
   ['This company waived', r.selectedWaived], ['Cash protection', r.cashProtection],
   ...r.expenseYears.map(year => [`Eligible ${year} expenses`, annualExpenses[year]]), ['Average expenses', r.averageExpense ?? 'Current year only'],
   ['Expense protection', r.expenseProtection], ...(assets ? ASSETS.map(([key, label]) => [label, assets[key]]) : []),
   ['Asset protection', r.assetProtection ?? 'Excluded'], ['Largest protection', r.largestProtection], ['Law', LAW], ['Tax Authority circular', CIRCULAR], ['Annex 1281', FORM],
  ], 'MAS-retained-profit-protections.csv');
 });
 syncFields();
}
