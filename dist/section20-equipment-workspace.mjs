import {
  compareHirePurchaseTerm, EQUIPMENT_SOURCES, hirePurchaseFeeReference, registryDeduction,
} from './section20-equipment.mjs';

const money = new Intl.NumberFormat('en-IL', { style: 'currency', currency: 'ILS' });
const sourceLink = ([label, url]) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
function sourceNode([title, url], label = title) {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = label;
  link.title = title;
  return link;
}
const amountInput = (id, value = '') => `<input id="eq-${id}" type="number" min="0" max="1000000000" step="0.01" value="${value}">`;
const monthInput = id => `<input id="eq-${id}" type="number" min="1" max="1200" step="1" required>`;
const paymentLabels = { connection: 'Direct connection', software: 'Approved software' };
const unavailable = {
  'year-unverified': 'Year-specific ceiling still to verify',
  'facts-unconfirmed': 'Confirm the payment conditions',
};

function showResult(output, note, rows) {
  const heading = document.createElement('p');
  heading.textContent = note;
  const list = document.createElement('dl');
  list.className = 'rpt-sequence';
  for (const [label, value] of rows) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = label;
    if (typeof value === 'string') detail.textContent = value;
    else detail.append(value);
    row.append(term, detail);
    list.append(row);
  }
  output.replaceChildren(heading, list);
  output.hidden = false;
}

export function bindSection20Equipment() {
  const panel = document.createElement('details');
  panel.id = 'section20EquipmentWorkspace';
  panel.className = 'explainer dp-workspace';
  panel.innerHTML = `
    <summary><strong id="section20EquipmentTitle" tabindex="-1">Tax registry connections &amp; equipment hire-purchase · חיבור למרשמי מחשב ושכר מכר</strong><span>＋</span></summary>
    <div class="method">
      <form id="eq-registry" class="eq-form">
        <h3>Direct tax registry connection</h3>
        <p>A qualifying deduction reduces taxable income. Enter payments made in one tax year. The two expenses have separate limits.</p>
        <button type="button" class="secondary" id="eq-registry-example">Try the 2025 example</button>
        <div class="rpt-grid">
          <label>Payment tax year <input id="eq-year" type="number" min="1988" max="9999" value="2025" required></label>
          <label>Paid directly to the state for the registry connection · ₪ ${amountInput('connection', 0)}</label>
          <label>Paid for approved security software · ₪ ${amountInput('software', 0)}</label>
        </div>
        <label class="rpt-confirm"><input id="eq-connection-confirm" type="checkbox"><span>I verified the payment was to the state for a direct connection to the Income Tax and Customs/VAT computer registers in this tax year.</span></label>
        <label class="rpt-confirm"><input id="eq-software-confirm" type="checkbox"><span>I verified the published approval for this software and its use to secure data lawfully received from those registers. The software was paid for in this tax year.</span></label>
        <button type="submit" class="primary">Check deduction limits</button>
        <p id="eq-registry-status" role="status"></p>
        <section id="eq-registry-result" class="eq-result" aria-label="Registry deduction results" aria-live="polite" hidden></section>
      </form>
      <form id="eq-hire" class="eq-form">
        <h3>Equipment hire-purchase</h3>
        <p>Compare the contract’s use period with the time the owner could take to depreciate the full original cost. This comparison covers two bookkeeping categories for periods of use beginning on or after 1 January 2008. The two sources give different minimum terms.</p>
        <button type="button" class="secondary" id="eq-hire-example">Try the 36-month contract</button>
        <div class="rpt-grid">
          <label>Bookkeeping category
            <select id="eq-category">
              <option value="single-entry">Individual or partnership without double-entry books</option>
              <option value="double-entry">Individual or partnership with double-entry books</option>
            </select>
          </label>
          <label>Contract use period · whole months ${monthInput('contract')}</label>
          <label>Owner’s verified full depreciation period · whole months ${monthInput('depreciation')}</label>
        </div>
        <details class="rpt-sources">
          <summary>What to check in the agreement and records</summary>
          <ul>
            <li>Find the approved use agreement and the end-of-term purchase option. Verify the actual category, applicable rules, income-producing equipment and acceptable books. Vehicles have separate expense rules.</li>
            <li>Check that payment dates were fixed in advance, intervals are at most three months and the last payment falls in the final three months. Verify the fixed share of equipment cost and the prescribed interest and indexation terms.</li>
            <li>Keep the transferor’s annual certificate and proof of the election filed by the applicable annual-return deadline for the year the equipment was transferred. The election is irrevocable for that equipment.</li>
            <li>Check the bar on depreciation and other original-cost-based deductions after election. Rule 4 treats the proceeds as real capital gain when the user sells the equipment.</li>
          </ul>
        </details>
        <h4>Trace the fees for one tax year</h4>
        <p>Enter eligible fees paid for income-producing use in the selected year separately from the total eligible fees paid before that use began. The worksheet splits pre-use fees into equal annual shares only when first income-producing use and contract end bound full tax years.</p>
        <div class="rpt-grid">
          <label>Qualifying current-year use fees · ₪ ${amountInput('current', 0)}</label>
          <label>Qualifying pre-use fees · ₪ ${amountInput('pre-use', 0)}</label>
          <label>Full tax years from first income-producing use through contract end <input id="eq-years" type="number" min="1" max="100" step="1"></label>
        </div>
        <label class="rpt-confirm"><input id="eq-hire-confirm" type="checkbox"><span>I verified the applicable rules, the approved agreement, election, payment terms, fees and timing, and the selected year falls wholly within qualifying use.</span></label>
        <button type="submit" class="primary">Compare terms and trace fees</button>
        <p id="eq-hire-status" role="status"></p>
        <section id="eq-hire-result" class="eq-result" aria-label="Hire-purchase results" aria-live="polite" hidden></section>
      </form>
      <details class="rpt-sources">
        <summary>Read the regulations and Tax Authority guidance</summary>
        <p>The historical Gazette pages name separate annual limits for 1991–2001 and 2003–2011. The 2002 amounts remain open. Use the tax year stated in the published rule when its publication date falls in a different year.</p>
        <p>From 2012 through 2025, the worksheet uses figures stated for the payment year in the Tax Authority’s annual guides. The 2015 guide labels the software ceiling 2014, and the 2025 guide labels it 2024. Those two software deductions remain open.</p>
        <p>The 2008 amendment, rule 1(5) and the National Insurance Institute’s consolidated copy give the 100% term to an individual or partnership without double-entry books. The 2025 guide assigns 100% to double-entry bookkeeping. Both readings are shown. The fee reference appears only if both term comparisons pass and the case facts are confirmed.</p>
        <ul>${Object.values(EQUIPMENT_SOURCES).map(source => `<li>${sourceLink(source)}</li>`).join('')}</ul>
      </details>
      <p><a href="#year-end/initial-device">See the separate initial deduction for registers, terminals and ticket machines</a></p>
    </div>`;
  document.getElementById('replantingWorkspace').insertAdjacentElement('afterend', panel);

  const get = id => panel.querySelector('#eq-' + id);
  const amount = id => get(id).value === '' ? 0 : get(id).valueAsNumber;
  const clear = id => {
    get(id + '-status').textContent = '';
    get(id + '-result').hidden = true;
  };

  get('registry').addEventListener('input', event => {
    clear('registry');
    if (event.target === get('year') || event.target === get('connection')) get('connection-confirm').checked = false;
    if (event.target === get('year') || event.target === get('software')) get('software-confirm').checked = false;
  });
  get('registry-example').addEventListener('click', () => {
    get('year').value = 2025;
    get('connection').value = 3100;
    get('software').value = 6500;
    get('connection-confirm').checked = true;
    get('software-confirm').checked = true;
    get('registry').requestSubmit();
  });
  get('registry').addEventListener('submit', event => {
    event.preventDefault();
    try {
      const result = registryDeduction({
        year: get('year').valueAsNumber,
        connection: amount('connection'),
        software: amount('software'),
        connectionConfirmed: get('connection-confirm').checked,
        softwareConfirmed: get('software-confirm').checked,
      });
      const rows = [];
      const printedYear = {2015: 2014, 2025: 2024}[get('year').valueAsNumber];
      for (const component of result.components) {
        const label = paymentLabels[component.type];
        if (component.source !== null && (component.ceiling !== null || component.status === 'year-unverified')) {
          const link = sourceNode(EQUIPMENT_SOURCES[component.source], component.ceiling === null ? 'Read the guide' : money.format(component.ceiling));
          rows.push([component.ceiling === null ? label + ' guide wording' : label + ' ceiling · see source', link]);
        }
        const value = component.deduction !== null ? money.format(component.deduction)
          : component.type === 'software' && printedYear && component.status === 'year-unverified'
          ? 'The guide labels this software ceiling ' + printedYear + '.'
          : unavailable[component.status];
        rows.push([label + ' deduction reference', value]);
      }
      rows.push(result.total === null
        ? ['Subtotal of verified components', money.format(result.knownSubtotal)]
        : ['Combined deduction reference', money.format(result.total)]);
      const note = result.total === null
        ? get('year').valueAsNumber === 2002
          ? 'The retained Gazette rules name 2001 and 2003. The limits for 2002 still need verification.'
          : 'At least one paid expense remains open. The subtotal excludes it.'
        : 'The reference uses the payment year and the conditions you supplied.';
      if (result.total === null && get('year').valueAsNumber === 2002) {
        const links = document.createDocumentFragment();
        links.append(sourceNode(EQUIPMENT_SOURCES.limits2001), document.createElement('br'), sourceNode(EQUIPMENT_SOURCES.limits2003));
        rows.push(['Adjacent published rules', links]);
      }
      showResult(get('registry-result'), note, rows);
    } catch (error) {
      clear('registry');
      get('registry-status').textContent = error.message;
    }
  });

  get('hire').addEventListener('input', event => {
    clear('hire');
    if (event.target !== get('hire-confirm')) get('hire-confirm').checked = false;
  });
  get('hire-example').addEventListener('click', () => {
    get('category').value = 'double-entry';
    get('contract').value = 36;
    get('depreciation').value = 48;
    get('current').value = 0;
    get('pre-use').value = 0;
    get('years').value = '';
    get('hire-confirm').checked = false;
    get('hire').requestSubmit();
  });
  get('hire').addEventListener('submit', event => {
    event.preventDefault();
    try {
      const term = compareHirePurchaseTerm({
        category: get('category').value,
        contractMonths: get('contract').valueAsNumber,
        depreciationMonths: get('depreciation').valueAsNumber,
      });
      const rows = [['Gazette rules', term.published], ['2025 Tax Authority guide', term.guide]].map(
        ([label, value]) => [label, `${value.percent}% · ${value.minimumMonths} months · ${value.meets ? 'meets term' : 'below term'}`],
      );
      let note = 'The contract is below the minimum in both readings.';
      if (!term.agrees) note = 'The readings give different results for this contract. Resolve the applicable term before using the fees.';
      if (term.published.meets && term.guide.meets) {
        note = 'The contract meets both readings. Confirm the case facts to see the fee reference.';
        const fees = hirePurchaseFeeReference({
          term,
          confirmed: get('hire-confirm').checked,
          currentFees: amount('current'),
          preUseFees: amount('pre-use'),
          fullTaxYears: get('years').valueAsNumber,
        });
        if (fees) {
          rows.push(
            ['Qualifying current-year fees', money.format(fees.currentFees)],
            ['Annual share of pre-use fees', money.format(fees.preUseShare)],
            ['Annual fee deduction reference', money.format(fees.annualReference)],
          );
          note = 'The fee reference uses the facts you confirmed. Amounts are displayed to the nearest agora.';
        }
      }
      showResult(get('hire-result'), note, rows);
    } catch (error) {
      clear('hire');
      get('hire-status').textContent = error.message;
    }
  });
}
