import { companyDividendBalance, MAX_DIVIDEND_BALANCE_EVENTS } from './company-tax.mjs';

const GAZETTE = 'https://olaw.org.il/takanot/takanot-12040.pdf#page=3';
const CIRCULAR = 'https://www.gov.il/BlobFolder/policy/professional-directives-250126-1/he/IncomeTax_professional-directives-250126-1.pdf';
const LABELS = { attribution: 'Deemed dividend', distribution: 'Cash dividend', sale: 'Share sale' };
const AMOUNTS = { attribution: 'Gross deemed dividend (₪)', distribution: 'Cash dividend paid (₪)', sale: 'Sale consideration before this adjustment (₪)' };

const example = [
 { type: 'attribution', year: 2025, amount: 1000000 },
 { type: 'attribution', year: 2026, amount: 2000000 },
 { type: 'distribution', year: 2026, amount: 800000 },
 { type: 'sale', year: 2027, amount: 5000000, percent: 40 },
 { type: 'sale', year: 2028, amount: 7000000, percent: 100 },
];

export const dividendBalanceMarkup = `<details class="company-example-source company-transition" id="companyDividendBalance">
 <summary>Track later cash dividends and share sales</summary>
 <p>Regulation 3(e)–(f) starts with 65% of the deemed dividend. A later cash dividend can use this balance. Selling shares can also use part of it to reduce the proceeds used in the capital-gain calculation. Every use reduces the balance available for the next transaction.</p>
 <form>
  <label>Opening unused balance for this company and holding (₪)<input name="opening" type="number" min="0" max="1000000000" step="0.01" value="0" required><small>Start at zero to enter the history from the first attribution. Otherwise use the verified balance after earlier transactions.</small></label>
  <p class="field-help">Use one ultimate shareholder and one intermediate company per calculation. Add events in actual transaction order, including events within the same year. The sale shortcut applies where the balance follows the shares proportionally. Enter the percentage of the shareholder’s then-remaining holding, so selling all the shares left is 100%.</p>
  <div data-dividend-events></div>
  <button type="button" class="button secondary" data-balance-add>Add an event</button>
  <label class="check"><input name="verified" type="checkbox" required><span>I verified the source, order and amounts for this shareholder and company, and confirmed that any sale uses the proportionate share of the remaining balance.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Calculate remaining balance →</button><button type="button" class="button secondary" data-balance-example>Load the Tax Authority example</button><button type="reset" class="subtle">Clear events</button></div>
  <p class="field-help" role="status" data-balance-status></p>
 </form>
 <div data-transition-result hidden>
  <h4 data-dividend-closing></h4>
  <div class="company-attribution-cards" data-dividend-timeline></div>
  <button type="button" class="button secondary" data-balance-export>↓ Download balance CSV</button>
 </div>
 <p>Result amounts are rounded down to the nearest agora when adding or allocating a new balance. Use the adjusted proceeds in the separate §88 capital-gain calculation. Under regulation 5, the cash amount treated as already accounted for stays out of the intermediate company’s qualifying dividend total under §81B(b).</p>
 <p>Regulation 3(g) generally requires an online distribution report by 30 April of the following year. Under regulation 3(h), the shareholder reports the deemed dividend, the cash amount treated as if it had not been distributed, and the reduction in sale consideration on their annual return.</p>
 <p><a href="${GAZETTE}" target="_blank" rel="noopener">Regulation 3(e)–(h) · Gazette 12040 (archive copy) ↗</a> · <a href="${CIRCULAR}#page=18" target="_blank" rel="noopener">Tax Authority Circular 02/2026 · cash and partial sales ↗</a></p>
</details>`;

export function bindDividendBalance(panel, { fmt, download }) {
 const form = panel.querySelector('form');
 const { opening, verified } = form.elements;
 const events = panel.querySelector('[data-dividend-events]');
 const add = panel.querySelector('[data-balance-add]');
 const status = panel.querySelector('[data-balance-status]');
 const result = panel.querySelector('[data-transition-result]');
 const timeline = panel.querySelector('[data-dividend-timeline]');
 let current = null;

 function clear() {
  current = null;
  result.hidden = true;
  status.textContent = '';
 }

 function sync() {
  for (const [index, row] of [...events.children].entries()) {
   row.querySelector('legend').textContent = `Event ${index + 1}`;
   const type = row.querySelector('[data-event-type]').value;
   const sale = type === 'sale';
   row.querySelector('[data-event-percent]').disabled = !sale;
   row.querySelector('[data-event-sale]').hidden = !sale;
   row.querySelector('[data-event-label]').textContent = AMOUNTS[type];
   row.querySelector('button').disabled = events.children.length === 1;
  }
  add.disabled = events.children.length === MAX_DIVIDEND_BALANCE_EVENTS;
 }

 function append({ type = 'attribution', year = 2026, amount = '', percent = '' } = {}) {
  const row = document.createElement('fieldset');
  row.className = 'company-distribution';
  row.innerHTML = `<legend></legend><div class="company-transition-dates">
   <label>What happened?<select data-event-type><option value="attribution">Deemed dividend attributed</option><option value="distribution">Cash dividend paid</option><option value="sale">Shares sold</option></select></label>
   <label>Tax year<input data-event-year type="number" min="2025" max="2100" step="1" required></label>
   <label><span data-event-label></span><input data-event-amount type="number" min="0" max="1000000000" step="0.01" required></label>
   <label data-event-sale>Percentage of then-remaining holding sold<input data-event-percent type="number" min="0.0001" max="100" step="0.0001" required></label>
   </div><button type="button" class="subtle">Remove event</button>`;
  const kind = row.querySelector('select');
  kind.value = type;
  row.querySelector('[data-event-year]').value = year;
  row.querySelector('[data-event-amount]').value = amount;
  row.querySelector('[data-event-percent]').value = percent;
  row.querySelector('button').addEventListener('click', () => {
   row.remove();
   verified.checked = false;
   clear();
   sync();
   add.focus();
  });
  events.append(row);
  sync();
  return kind;
 }

 function render(input, illustration = false) {
  clear();
  try {
   const calculation = companyDividendBalance(input);
   current = { calculation, illustration };
   panel.querySelector('[data-dividend-closing]').textContent = `Unused balance ${fmt(calculation.closing, 2)}`;
   timeline.innerHTML = calculation.rows.map(({ type, year, amount, change, balance, remainder }) => {
    const details = [['Entered amount', amount], [type === 'attribution' ? 'Balance added' : 'Balance used', Math.abs(change)]];
    if (type === 'distribution') details.push(['Cash outside this adjustment', remainder]);
    if (type === 'sale') details.push(['Adjusted sale consideration', remainder]);
    details.push(['Balance after event', balance]);
    return `<article><h5>${year} · ${LABELS[type]}</h5><dl class="company-dividend-results">${details.map(([label, number]) => `<div><dt>${label}</dt><dd>${fmt(number, 2)}</dd></div>`).join('')}</dl></article>`;
   }).join('');
   result.hidden = false;
   status.textContent = illustration ? 'Tax Authority illustration. The 2028 sale covers 100% of the shares still held after the 2027 sale.' : 'The events below show the balance after each transaction.';
  } catch (error) {
   status.textContent = error.message;
  }
 }

 form.addEventListener('input', event => {
  if (event.target !== verified) verified.checked = false;
  if (event.target.matches('[data-event-type]')) sync();
  clear();
 });
 form.addEventListener('reset', () => {
  clear();
  events.replaceChildren();
  append();
 });
 add.addEventListener('click', () => {
  clear();
  verified.checked = false;
  const year = events.lastElementChild.querySelector('[data-event-year]').value;
  append({ year }).focus();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  render({ opening: opening.valueAsNumber, verified: verified.checked, events: [...events.children].map(row => ({
   type: row.querySelector('[data-event-type]').value,
   year: row.querySelector('[data-event-year]').valueAsNumber,
   amount: row.querySelector('[data-event-amount]').valueAsNumber,
   percent: row.querySelector('[data-event-percent]').valueAsNumber,
  })) });
 });
 form.querySelector('[data-balance-example]').addEventListener('click', () => {
  form.reset();
  events.replaceChildren();
  for (const row of example) append(row);
  render({ events: example, verified: true }, true);
 });
 result.querySelector('[data-balance-export]').addEventListener('click', () => {
  if (!current) return;
  const { calculation, illustration } = current;
  download([['MAS · Regulation 3(e)–(f)', illustration ? 'Tax Authority illustration' : 'Entered records'],
   ['Opening balance', calculation.opening],
   ['Year', 'Event', 'Amount', 'Balance change', 'Balance after event', 'Cash outside adjustment or adjusted sale proceeds'],
   ...calculation.rows.map(row => [row.year, LABELS[row.type], row.amount, row.change, row.balance, row.remainder ?? '']),
   ['Closing balance', calculation.closing]], 'mas-company-dividend-balance.csv');
 });
 append();
}
