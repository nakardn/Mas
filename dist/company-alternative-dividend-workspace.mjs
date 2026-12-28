import { companyAlternativeDividend, FIRST_ALTERNATIVE_RECIPIENT, MAX_ALTERNATIVE_PAYMENTS } from './company-tax.mjs';

const CIRCULAR = 'https://www.gov.il/BlobFolder/policy/professional-directives-250126-1/he/IncomeTax_professional-directives-250126-1.pdf';
const evidenceLabels = {
 forward: 'The original company received this company’s required certificates from before and after distribution.',
 intercompany: 'The recipient qualifies under §126(b) and the required regulation 2 withholding was paid.',
 final: 'The recipient is an ultimate shareholder and the payer applied the ordinary dividend withholding rules.',
};

export const alternativeDividendMarkup = `<details class="company-example-source company-transition" id="companyAlternativeDividend">
 <summary>Check the alternative onward-distribution route · 2026</summary>
 <p>Regulation 4 can let the first distributing company count the gross dividend toward its §81B exception without withholding at that first payment. The receiving companies have to pass along the entire amount in the same tax year. A path ends with either an intercompany dividend taxed under regulation 2 or a payment to an ultimate shareholder under the ordinary withholding rules.</p>
 <form>
  <div class="company-transition-dates">
   <label>Original gross dividend (₪)<input name="gross" type="number" min="0.01" max="1000000000" step="0.01" required></label>
   <label>Actual first distribution date<input name="firstDate" type="date" min="2026-01-01" max="2026-12-31" required></label>
  </div>
  <p class="field-help">Enter each onward payment separately. Use gross amounts before withholding. Choose a previous receiving company when a payment continues through another link.</p>
  <div data-alternative-rows></div>
  <button type="button" class="button secondary" data-alternative-add>Add an onward payment</button>
  <label class="check"><input type="checkbox" name="routeVerified"><span>I verified the company’s election, §126(b) treatment of the intercompany steps, shareholder roles and actual payment order.</span></label>
  <label class="check"><input type="checkbox" name="certificates"><span>The original company received the first recipient’s undertaking before the initial payment and its confirmation of actual onward distribution afterwards.</span></label>
  <label class="check"><input type="checkbox" name="attached"><span>The original company supplied the required certificates with its annual return.</span></label>
  <div class="inline-actions"><button type="submit" class="button primary">Check the distribution chain →</button><button type="button" class="button secondary" data-alternative-example="intercompany">Example · 35% withheld downstream</button><button type="button" class="button secondary" data-alternative-example="forward">Example · onward to an ultimate shareholder</button><button type="reset" class="subtle">Clear payments</button></div>
  <p class="field-help" role="status" data-alternative-status></p>
 </form>
 <div data-transition-result hidden>
  <dl class="company-dividend-results"><div><dt>Gross amount supported for the original company’s dividend tests</dt><dd data-alternative-qualified></dd></div><div><dt>Regulation 2 withholding entered downstream</dt><dd data-alternative-withholding></dd></div></dl>
  <ul data-alternative-issues></ul>
  <p class="field-help">The standard online report for 2026 actual distributions is due <strong data-alternative-deadline></strong>. Separately check any extension, Form 856 and the annual-return attachments.</p>
 </div>
 <p>Regulation 5 keeps these onward payments out of the intermediate company’s own qualifying-dividend tests. Under the circular, an actual onward payment can still be relevant to its dividend deduction when calculating the 2% base. This worksheet checks calendar-year actual distributions. Use the circular’s separate instructions when a distribution is reported in the following year and attributed back to December.</p>
 <p><a href="https://olaw.org.il/takanot/takanot-12040.pdf#page=3" target="_blank" rel="noopener">Regulations 4–5 · Gazette 12040 (archive copy) ↗</a> · <a href="${CIRCULAR}#page=23" target="_blank" rel="noopener">Tax Authority Circular 02/2026 §§6–7 ↗</a> · <a href="${CIRCULAR}#page=25" target="_blank" rel="noopener">Both onward-payment paths ↗</a></p>
</details>`;

export function bindAlternativeDividend(panel, { fmt }) {
 const form = panel.querySelector('form');
 const { gross, firstDate, routeVerified, certificates, attached } = form.elements;
 const rows = form.querySelector('[data-alternative-rows]');
 const add = form.querySelector('[data-alternative-add]');
 const status = form.querySelector('[data-alternative-status]');
 const result = panel.querySelector('[data-transition-result]');
 let nextId = 0;

 function clear() {
  result.hidden = true;
  status.textContent = '';
 }

 function sync() {
  const choices = [[FIRST_ALTERNATIVE_RECIPIENT, 'First receiving company']];
  for (const [index, row] of [...rows.children].entries()) {
   const { parent, type, paid } = row.inputs;
   const selected = parent.value;
   parent.replaceChildren(new Option('Choose a receiving company', ''), ...choices.map(([id, title]) => new Option(title, id)));
   parent.value = selected;
   const taxed = type.value === 'intercompany';
   paid.disabled = !taxed;
   paid.closest('label').hidden = !taxed;
   row.querySelector('legend').textContent = `Onward payment ${index + 1}`;
   row.querySelector('[data-alternative-evidence-text]').textContent = evidenceLabels[type.value];
   if (type.value === 'forward') choices.push([row.dataset.id, `Company receiving payment ${index + 1}`]);
  }
  const parents = new Set([...rows.children].map(row => row.inputs.parent.value));
  for (const row of rows.children) row.querySelector('button').disabled = parents.has(row.dataset.id) || rows.children.length === 1;
  add.disabled = rows.children.length === MAX_ALTERNATIVE_PAYMENTS;
 }

 function append({ parentId = FIRST_ALTERNATIVE_RECIPIENT, type = 'final', amount = '', date = '', paid = '', evidence = false } = {}) {
  const row = document.createElement('fieldset');
  row.className = 'company-distribution';
  row.dataset.id = `onward-${++nextId}`;
  row.innerHTML = `<legend></legend><div class="company-transition-dates">
   <label>Paying company<select data-field="parent" required></select></label>
   <label>Onward route<select data-field="type"><option value="final">Pay an ultimate shareholder</option><option value="intercompany">Pay another company with regulation 2 withholding</option><option value="forward">Pass to another company under regulation 4(b)</option></select></label>
   <label>Gross payment (₪)<input data-field="gross" type="number" min="0.01" max="1000000000" step="0.01" required></label>
   <label>Actual payment date<input data-field="distributedOn" type="date" required></label>
   <label>Regulation 2 withholding paid (₪)<input data-field="paid" type="number" min="0" max="1000000000" step="0.01" required></label>
   </div><label class="check"><input data-field="evidence" type="checkbox"><span data-alternative-evidence-text></span></label>
   <button type="button" class="subtle">Remove this payment</button>`;
  row.inputs = Object.fromEntries([...row.querySelectorAll('[data-field]')].map(input => [input.dataset.field, input]));
  row.inputs.parent.add(new Option('', parentId));
  row.inputs.type.value = type;
  row.inputs.gross.value = amount;
  row.inputs.distributedOn.value = date;
  row.inputs.paid.value = paid;
  row.inputs.evidence.checked = evidence;
  row.querySelector('button').addEventListener('click', () => {
   row.remove();
   routeVerified.checked = false;
   clear();
   sync();
   add.focus();
  });
  rows.append(row);
  sync();
  return row;
 }

 function render(illustration = false) {
  clear();
  try {
   const links = [...rows.children].map(row => {
    const fields = row.inputs;
    return { id: row.dataset.id, parentId: fields.parent.value, type: fields.type.value, gross: fields.gross.valueAsNumber,
     distributedOn: fields.distributedOn.value, paid: fields.paid.valueAsNumber, evidence: fields.evidence.checked };
   });
   const calculation = companyAlternativeDividend({ gross: gross.valueAsNumber, distributedOn: firstDate.value, links,
    routeVerified: illustration || routeVerified.checked, certificates: illustration || certificates.checked, attached: illustration || attached.checked });
   result.querySelector('[data-alternative-qualified]').textContent = fmt(calculation.qualifyingGross, 2);
   result.querySelector('[data-alternative-withholding]').textContent = fmt(calculation.intercompanyWithholding, 2);
   result.querySelector('[data-alternative-deadline]').textContent = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(calculation.reportingDeadline));
   const issues = result.querySelector('[data-alternative-issues]');
   issues.replaceChildren(...calculation.issues.map(message => {
    const item = document.createElement('li');
    item.textContent = message;
    return item;
   }));
   issues.hidden = calculation.issues.length === 0;
   result.hidden = false;
   status.textContent = illustration ? 'Circular §6.4 illustration with example dates. Required election, withholding treatment and certificates are assumed.'
    : calculation.issues.length ? 'Resolve the items below before counting this dividend.' : 'The entered records support this original gross amount under regulation 4.';
  } catch (error) {
   status.textContent = error.message;
  }
 }

 form.addEventListener('input', event => {
  const input = event.target;
  if (input.type !== 'checkbox') {
   routeVerified.checked = false;
   const row = input.closest('fieldset');
   if (row) row.inputs.evidence.checked = false;
   else {
    certificates.checked = false;
    attached.checked = false;
   }
  }
  if (input.dataset.field === 'type') sync();
  clear();
 });
 form.addEventListener('reset', () => { clear(); rows.replaceChildren(); append(); });
 form.addEventListener('submit', event => { event.preventDefault(); render(); });
 add.addEventListener('click', () => { clear(); routeVerified.checked = false; append().inputs.parent.focus(); });
 for (const button of form.querySelectorAll('[data-alternative-example]')) button.addEventListener('click', () => {
  form.reset();
  rows.replaceChildren();
  gross.value = 1000000;
  firstDate.value = '2026-10-01';
  const figures = { amount: 1000000, date: '2026-10-05', evidence: true };
  if (button.dataset.alternativeExample === 'intercompany') append({ ...figures, type: 'intercompany', paid: 350000 });
  else {
   const receiving = append({ ...figures, type: 'forward' });
   append({ ...figures, parentId: receiving.dataset.id, date: '2026-10-07' });
  }
  render(true);
 });
 append();
}
