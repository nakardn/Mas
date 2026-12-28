import { attributeCompanyDividend, FIRST_RECIPIENT, MAX_OWNERSHIP_ROWS } from './company-dividend-attribution.mjs';

const GAZETTE = 'https://olaw.org.il/takanot/takanot-12040.pdf#page=3';
const CIRCULAR = 'https://www.gov.il/BlobFolder/policy/professional-directives-250126-1/he/IncomeTax_professional-directives-250126-1.pdf';

export const dividendAttributionMarkup = `<details class="company-example-source company-transition" id="companyDividendAttribution">
 <summary>Trace a deemed dividend to the ultimate shareholders</summary>
 <p>Under regulation 3, a company-to-company dividend taxed under regulation 2 is treated as passing to the ultimate shareholders on the same date. Each ultimate shareholder’s share of the original tax withheld follows their share of the deemed dividend.</p>
 <form>
  <div class="company-transition-dates">
   <label>Gross dividend received by the first company (₪)<input name="gross" type="number" min="0.01" max="1000000000" step="0.01" required></label>
   <label>Tax withheld on that receipt (₪)<input name="withheld" type="number" min="0.01" max="1000000000" step="0.01" required></label>
  </div>
  <p class="field-help">Start with the owners of the first receiving company. For each intermediary, add its owners below it. Use rights to profits at that step. You can enter an exact fraction such as 1/3.</p>
  <div data-ownership-rows></div>
  <button type="button" class="button secondary" data-ownership-add>Add an ownership link</button>
  <label class="check"><input name="verified" type="checkbox" required><span>I verified the regulation 2 receipt, withholding, profit rights and recipients’ roles from the relevant records.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Trace the dividend →</button><button type="button" class="button secondary" data-ownership-example>Load the Tax Authority example</button><button type="reset" class="subtle">Clear the ownership chain</button></div>
  <p class="field-help" role="status" data-ownership-status></p>
 </form>
 <div data-transition-result hidden>
  <h4>Ultimate shareholders</h4>
  <div class="company-attribution-cards" data-ownership-final></div>
  <details><summary>Show the whole ownership chain</summary><ol data-ownership-trace></ol></details>
  <p class="field-help">Amounts are shown per path. Reconcile multiple paths to the same shareholder against their certificates. Displayed amounts are rounded separately, so they can differ from the original totals by a few agorot.</p>
 </div>
 <p>Regulation 3(b)–(c) requires the relevant certificates to pass through the chain. The ultimate shareholder reports the attributed dividend and withholding on their annual return. The credit is the allocated withholding. To track later distributions and share sales, use the balance worksheet below.</p>
 <p><a href="${GAZETTE}" target="_blank" rel="noopener">Regulation 3 · Gazette 12040 (archive copy) ↗</a> · <a href="${CIRCULAR}#page=12" target="_blank" rel="noopener">Tax Authority Circular 02/2026 §5 ↗</a> · <a href="${CIRCULAR}#page=14" target="_blank" rel="noopener">Published ownership and withholding example ↗</a></p>
</details>`;

const example = [
 [FIRST_RECIPIENT, 'Tomer', '1/3', true],
 [FIRST_RECIPIENT, 'Company A', '1/3', false],
 [FIRST_RECIPIENT, 'Company C · house company', '1/3', false],
 [1, 'Ronit', '100%', true],
 [2, 'Merav', '100%', true],
];

export function bindDividendAttribution(panel, { fmt }) {
 const form = panel.querySelector('form');
 const { gross, withheld, verified } = form.elements;
 const rows = panel.querySelector('[data-ownership-rows]');
 const add = panel.querySelector('[data-ownership-add]');
 const result = panel.querySelector('[data-transition-result]');
 const status = panel.querySelector('[data-ownership-status]');
 const terminal = panel.querySelector('[data-ownership-final]');
 const trace = panel.querySelector('[data-ownership-trace]');
 let nextId = 0;

 function invalidate() {
  result.hidden = true;
  status.textContent = '';
 }

 function sync() {
  const choices = [[FIRST_RECIPIENT, 'First receiving company']];
  const items = [...rows.children];
  for (const [index, row] of items.entries()) {
   const { parent, recipient, role } = row.linkInputs;
   row.querySelector('legend').textContent = `Ownership link ${index + 1}`;
   const current = parent.value;
   parent.replaceChildren(new Option('Choose the previous recipient', ''), ...choices.map(([id, label]) => new Option(label, id)));
   parent.value = current || '';
   if (role.value === 'intermediary') choices.push([row.dataset.id, `${index + 1}. ${recipient.value.trim() || 'Intermediary'}`]);
  }
  const parents = new Set(items.map(row => row.linkInputs.parent.value));
  for (const row of items) row.querySelector('button').disabled = items.length === 1 || parents.has(row.dataset.id);
  add.disabled = items.length === MAX_OWNERSHIP_ROWS;
 }

 function appendRow(parentId = FIRST_RECIPIENT, label = '', share = '', final = true) {
  const row = document.createElement('fieldset');
  row.className = 'company-distribution';
  row.dataset.id = `ownership-${++nextId}`;
  row.innerHTML = `<legend></legend><div class="company-transition-dates">
   <label>Who is treated as paying this share?<select data-link-parent required></select></label>
   <label>Recipient name or reference<input data-link-recipient maxlength="60" required></label>
   <label>Recipient’s profit share at this step<input data-link-share maxlength="24" placeholder="e.g. 25% or 1/3" required></label>
   <label>Recipient’s role<select data-link-role><option value="final">Ultimate shareholder</option><option value="intermediary">Intermediary · continue to its owners</option></select></label>
   </div><button type="button" class="subtle">Remove this link</button>`;
  const parent = row.querySelector('[data-link-parent]');
  const recipient = row.querySelector('[data-link-recipient]');
  const shareInput = row.querySelector('[data-link-share]');
  const role = row.querySelector('[data-link-role]');
  row.linkInputs = { parent, recipient, share: shareInput, role };
  parent.add(new Option('', parentId));
  recipient.value = label;
  shareInput.value = share;
  role.value = final ? 'final' : 'intermediary';
  row.querySelector('button').addEventListener('click', () => {
   row.remove();
   verified.checked = false;
   sync();
   invalidate();
   add.focus();
  });
  rows.append(row);
  sync();
  return row;
 }

 function render(values, illustration = false) {
  invalidate();
  try {
   const { allocations } = attributeCompanyDividend(values);
   terminal.replaceChildren();
   trace.replaceChildren();
   for (const entry of allocations) {
    const line = document.createElement('li');
    line.textContent = `${entry.parent} → ${entry.label} · ${fmt(entry.deemedDividend, 2)} deemed dividend`;
    trace.append(line);
    if (!entry.final) continue;
    const card = document.createElement('article');
    card.innerHTML = '<h5></h5><p></p><dl class="company-dividend-results"><div><dt>Deemed dividend</dt><dd></dd></div><div><dt>Withholding share</dt><dd></dd></div></dl>';
    card.querySelector('h5').textContent = entry.label;
    card.querySelector('p').textContent = `Via ${entry.parent}`;
    const [dividend, credit] = card.querySelectorAll('dd');
    dividend.textContent = fmt(entry.deemedDividend, 2);
    credit.textContent = fmt(entry.withholdingShare, 2);
    terminal.append(card);
   }
   result.hidden = false;
   status.textContent = illustration ? 'Published illustration. The three equal monetary allocations are represented as exact thirds.' : 'Allocation calculated from the ownership links entered.';
  } catch (error) {
   status.textContent = error.message;
  }
 }

 function linksFromForm() {
  return [...rows.children].map(row => {
   const { parent, recipient, share, role } = row.linkInputs;
   return { id: row.dataset.id, parentId: parent.value, label: recipient.value, share: share.value, final: role.value === 'final' };
  });
 }

 form.addEventListener('input', event => {
  if (event.target !== verified) verified.checked = false;
  if (event.target.matches('[data-link-role], [data-link-parent], [data-link-recipient]')) sync();
  invalidate();
 });
 form.addEventListener('reset', () => {
  invalidate();
  rows.replaceChildren();
  appendRow();
 });
 add.addEventListener('click', () => {
  verified.checked = false;
  invalidate();
  appendRow().linkInputs.parent.focus();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  render({ gross: gross.valueAsNumber, withheld: withheld.valueAsNumber, links: linksFromForm(), verified: verified.checked });
 });
 form.querySelector('[data-ownership-example]').addEventListener('click', () => {
  rows.replaceChildren();
  gross.value = 900000;
  withheld.value = 315000;
  verified.checked = false;
  const identifiers = [];
  for (const [parent, label, share, final] of example) {
   identifiers.push(appendRow(identifiers[parent] ?? parent, label, share, final).dataset.id);
  }
  render({ gross: 900000, withheld: 315000, links: linksFromForm(), verified: true }, true);
 });
 appendRow();
}
