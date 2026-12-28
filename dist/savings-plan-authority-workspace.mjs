import { SAVINGS_AUTHORITY_SOURCES, savingsPlanRateCheck } from './savings-plan-authority.mjs';

const rateInput = id => `<input id="spa-${id}" type="number" min="0" max="100" step="0.0001">`;
const rate = new Intl.NumberFormat('en-IL', { maximumFractionDigits: 4 });

export function bindSavingsPlanAuthority() {
  const panel = document.createElement('details');
  panel.id = 'savingsPlanAuthorityWorkspace';
  panel.className = 'explainer dp-workspace';
  panel.innerHTML = `
    <summary><strong id="savingsPlanAuthorityTitle" tabindex="-1">Savings-plan tax authority · סמכות למיסוי תכניות חיסכון</strong><span>＋</span></summary>
    <div class="method">
      <h3>Which kind of tax appears on the statement?</h3>
      <p>Section 129ה authorizes a rate for tax paid by a bank or insurer on specified plan income attributed to a saver. The individual nonbusiness tax rate on the same income, less 15 percentage points, sets the ceiling. A bank’s name on the statement alone leaves the tax treatment open.</p>
      <form id="spa-form">
        <button type="button" id="spa-example" class="secondary">Try a hypothetical 25% individual rate</button>
        <div class="rpt-grid">
          <label>Tax treatment shown by the records
            <select id="spa-route">
              <option value="unknown">Still to identify</option>
              <option value="withholding">Ordinary tax withheld from the saver’s interest</option>
              <option value="institutional">Applicable section 129ה instrument independently identified</option>
            </select>
          </label>
          <label id="spa-individual-label">Individual nonbusiness rate on the same income · % ${rateInput('individual')}</label>
          <label id="spa-instrument-label" hidden>Rate prescribed by the identified instrument · % ${rateInput('instrument')}</label>
        </div>
        <button type="submit" class="primary">Check the legal route and rate ceiling</button>
        <p id="spa-status" role="status"></p>
      </form>
      <section id="spa-result" class="eq-result" aria-label="Savings-plan rate check" aria-live="polite" hidden></section>
      <details class="rpt-sources">
        <summary>Read the legal sources</summary>
        <p>Under section 129ה(b), the institutional tax is taken from income attributed to the saver. The bank or insurer receives no deduction, credit or offset for that payment. Under subsection (c), the saver has no refund or credit for that institutional tax. Ordinary withholding has its own rules.</p>
        <p>Check the payment record, the plan and income description, the tax year, the cited implementing instrument and the applicable rate on the same income. The retained 2005 withholding regulations were made under sections 164 and 243. The original December 2002 Act and those regulations leave the actual section 129ה rate instrument to be verified.</p>
        <ul>${SAVINGS_AUTHORITY_SOURCES.map(([label, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${label}</a></li>`).join('')}</ul>
      </details>
    </div>`;
  document.getElementById('initialDeviceWorkspace').insertAdjacentElement('afterend', panel);

  const get = id => panel.querySelector('#spa-' + id);
  function syncFields() {
    get('individual-label').hidden = get('route').value === 'withholding';
    get('individual').disabled = get('individual-label').hidden;
    get('instrument-label').hidden = get('route').value !== 'institutional';
    get('instrument').disabled = get('instrument-label').hidden;
  }
  function clear() {
    get('result').hidden = true;
    get('status').textContent = '';
  }
  syncFields();
  get('form').addEventListener('input', () => {
    clear();
    syncFields();
  });
  get('example').addEventListener('click', () => {
    get('route').value = 'unknown';
    get('individual').value = 25;
    get('instrument').value = '';
    syncFields();
    get('form').requestSubmit();
  });
  get('form').addEventListener('submit', event => {
    event.preventDefault();
    clear();
    try {
      const readRate = id => get(id).value === '' ? null : get(id).valueAsNumber;
      const result = savingsPlanRateCheck({
        route: get('route').value, individualRate: readRate('individual'), instrumentRate: readRate('instrument'),
      });
      if (result.status === 'comparator-needed') {
        get('status').textContent = 'Enter the individual nonbusiness rate that would apply to the same income.';
        return;
      }
      if (result.status === 'ordinary-withholding') {
        get('result').innerHTML = '<strong>Ordinary interest withholding</strong><p>Use the saver’s own interest and withholding records. The separate institutional ceiling does not apply to this route.</p><p><a href="#investments/interest">Open the interest and tax withheld worksheet →</a></p>';
      } else {
        const message = {
          'instrument-needed': 'An operative instrument and rate are still needed for this plan and year.',
          'above-ceiling': 'The supplied rate exceeds the arithmetic ceiling. Recheck the instrument and comparator.',
          'within-ceiling': 'The supplied rate is within the arithmetic ceiling. Confirm the instrument’s other terms separately.',
        }[result.status];
        const ceiling = result.positiveRatePossible
          ? rate.format(result.difference) + '% ceiling'
          : 'No positive rate fits the ceiling';
        get('result').innerHTML = `<strong>${ceiling}</strong><p>Individual rate minus 15 percentage points gives ${rate.format(result.difference)} percentage points.</p><p>${message}</p>`;
      }
      get('result').hidden = false;
    } catch (error) {
      get('status').textContent = error.message;
    }
  });
}
