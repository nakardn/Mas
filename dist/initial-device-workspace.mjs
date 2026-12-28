import { DEVICE_SOURCES, DEVICE_TYPES, earlyRegisterDeduction, initialDeviceCurrency, initialDeviceSchedule } from './initial-device.mjs';

const money = new Intl.NumberFormat('en-IL', {
  style: 'currency', currency: 'ILS', maximumFractionDigits: 4,
});
const sourceLink = ([title, url]) => `<a href="${url}" target="_blank" rel="noopener">${title}</a>`;
const pounds = new Intl.NumberFormat('en-IL', { maximumFractionDigits: 2 });
const historicalMoney = new Intl.NumberFormat('en-IL', { maximumFractionDigits: 4 });
const historicalUnits = { 'israeli-pound':'Israeli pounds', 'old-shekel':'old shekels' };

function scheduleTimeline(schedule, formatAmount) {
  const max = Math.max(...schedule.years.map(row => row.deduction));
  const rows = schedule.years.map(row => {
    const share = max ? row.deduction / max * 100 : 0;
    return `<li>
      <div class="device-year"><strong>${row.year}</strong><strong>${formatAmount(row.deduction)}</strong></div>
      <div class="device-track" aria-hidden="true"><span style="width:${share}%"></span></div>
      <small>${formatAmount(row.remaining)} remaining after this year</small>
    </li>`;
  });
  return `<ol class="device-timeline" aria-label="Five-year deduction reference">${rows.join('')}</ol>`;
}

export function bindInitialDevice() {
  const panel = document.createElement('details');
  panel.id = 'initialDeviceWorkspace';
  panel.className = 'explainer dp-workspace';
  panel.innerHTML = `
    <summary><strong id="initialDeviceTitle" tabindex="-1">Cash registers, terminals &amp; ticket machines · ניכוי התחלתי בעד קופות רושמות</strong><span>＋</span></summary>
    <div class="method">
      <h3>How much of the cost goes in each year?</h3>
      <p>For qualifying equipment, the initial deduction brings part or all of the original cost into the first year. Any excess is spread over the next four tax years. Use one device per calculation and keep the year of first qualifying use or lease as the starting year.</p>
      <form id="device-form" class="device-form">
        <button type="button" class="secondary" id="device-example">Try a ₪17,100 cash register</button>
        <div class="rpt-grid">
          <label>New device
            <select id="device-type">${Object.entries(DEVICE_TYPES).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select>
          </label>
          <label>First qualifying use or lease · tax year
            <input id="device-year" type="number" min="1973" max="9995" step="1" value="2025" required>
          </label>
          <label id="device-route-label" hidden>How the ticket machine was used
            <select id="device-route">
              <option value="owned-use">Purchased new and first used by the purchaser</option>
              <option value="ticket-lease">First leased by its Israeli resident owner</option>
            </select>
          </label>
          <label id="device-first-use-label" hidden>First use of a purchased ticket machine in tax year 1976
            <input id="device-first-use" type="date">
          </label>
          <label id="device-cost-label"><span id="device-cost-caption">Verified original cost of one device · ₪</span>
            <input id="device-cost" type="number" min="0" max="1000000000" step="0.01" required>
          </label>
          <label id="device-ordinary-label"><span id="device-ordinary-caption">First-year ordinary depreciation already accounted for · ₪</span>
            <input id="device-ordinary" type="number" min="0" max="1000000000" step="0.01" placeholder="Optional">
          </label>
        </div>
        <p id="device-facts"></p>
        <label class="rpt-confirm"><input id="device-confirm" type="checkbox"><span>I verified the device facts and amounts entered, or I am using the example assumptions.</span></label>
        <button type="submit" class="primary">Show the five-year schedule</button>
        <p id="device-status" role="status"></p>
      </form>
      <section class="eq-result" id="device-result" aria-label="Initial deduction schedule" aria-live="polite" hidden></section>
      <details class="rpt-sources" id="device-early">
        <summary>Historical calculation for 1973 and 1974 cash registers</summary>
        <p>For a qualifying new cash register first used in one of these years, rule 1(a) adds six times the ordinary section 21 depreciation in each of the first two years, up to 3,000 Israeli pounds per year. Enter the ordinary amounts from the historical records.</p>
        <form id="device-early-form" class="device-form">
          <div class="rpt-grid">
            <label>Tax year of first use<select id="device-early-year"><option value="1973">1973</option><option value="1974">1974</option></select></label>
            <label>First-year ordinary depreciation · Israeli pounds<input id="device-early-first" type="number" min="0" max="1000000000" step="0.01" required></label>
            <label>Second-year ordinary depreciation · Israeli pounds<input id="device-early-second" type="number" min="0" max="1000000000" step="0.01" required></label>
          </div>
          <label class="rpt-confirm"><input id="device-early-confirm" type="checkbox" required><span>I verified the new purchase and first use fell within the covered years and checked both ordinary depreciation amounts.</span></label>
          <button type="submit" class="primary">Calculate the extra deduction</button>
          <div class="eq-result" id="device-early-result" role="status" hidden></div>
        </form>
        <p>${sourceLink(DEVICE_SOURCES.original)} · ${sourceLink([DEVICE_SOURCES.consolidated[0], DEVICE_SOURCES.consolidated[1] + '#page=1'])}</p>
      </details>
      <details class="rpt-sources">
        <summary>Read the legal sources and limits</summary>
        <p>The 1975 regulations use sections 17 and 243. The later Gazette preambles identify section 17(14). Under rule 2 the deduction counts as depreciation for sections 21, 23, 27 and 88. Coordinate it with the asset’s existing depreciation records and avoid adding ordinary depreciation again to the displayed amounts.</p>
        <p>The statutory schedule gives new-shekel rows for 1985–2021 and 2023. Gazette 10987 was published on 18 December 2023 and took effect on 1 January 2024. Its row expressly names tax year 2023. The 2022, 2024 and 2025 figures come from their respective annual guides.</p>
        <p>The 1987 amendment adds the terminal definition and its schedule column. The retained rule 1(b) still names registers and travel-ticket machines in the operative wording. The annual guides expressly include terminals. The terminal timeline is an illustration pending reconciliation of that wording.</p>
        <p>Before tax year 1987, the ordinary tax year began on 1 April. The 1986 tax year ended on 31 December. Use the tax year on the assessment. For 1975–1979 the worksheet uses Israeli pounds. For 1980 it uses the legal equivalent of the 28,000-pound ceiling in old shekels, at ten pounds to one old shekel. The 1985 law equates 1,000 old shekels to one new shekel.</p>
        <p>The Gazette added purchased ticket machines in November 1976 and first leases in the 1981 amendment. The 1976 illustration uses a first use on or after publication. The 1975 register amendment covers an approved model and specifies a separate definition for other registers bought between 1 April and 22 May 1975.</p>
        <ul>${Object.values(DEVICE_SOURCES).map(source => `<li>${sourceLink(source)}</li>`).join('')}</ul>
      </details>
    </div>`;
  document.getElementById('section20EquipmentWorkspace').insertAdjacentElement('afterend', panel);

  const get = id => panel.querySelector('#device-' + id);
  const historicalResult = get('early-result');
  get('early-form').addEventListener('input', event => {
    historicalResult.hidden = true;
    if (event.target !== get('early-confirm')) get('early-confirm').checked = false;
  });
  get('early-form').addEventListener('submit', event => {
    event.preventDefault();
    try {
      const rows = earlyRegisterDeduction({
        year: Number(get('early-year').value),
        firstDepreciation: get('early-first').valueAsNumber,
        secondDepreciation: get('early-second').valueAsNumber,
      });
      historicalResult.innerHTML = `<ul>${rows.map(row =>
        `<li><strong>${row.year} · ${pounds.format(row.additional)} Israeli pounds extra</strong> (${pounds.format(row.ordinary)} ordinary depreciation)</li>`,
      ).join('')}</ul>`;
    } catch (error) {
      historicalResult.textContent = error.message;
    }
    historicalResult.hidden = false;
  });
  let costCurrency = 'new-shekel';
  function syncRoute() {
    const ticket = get('type').value === 'ticket';
    const year = get('year').valueAsNumber;
    const hasCost = Number.isNaN(year) || year >= 1975;
    const currency = initialDeviceCurrency(year);
    if (hasCost && currency !== costCurrency) get('cost').value = '';
    if (!hasCost || currency !== costCurrency) get('ordinary').value = '';
    if (hasCost) costCurrency = currency;
    get('cost-label').hidden = !hasCost;
    get('cost').required = hasCost;
    get('cost').disabled = !hasCost;
    get('cost-caption').textContent = 'Verified original cost of one device · '+(historicalUnits[currency] ?? '₪');
    get('ordinary-label').hidden = get('ordinary').disabled = !hasCost;
    get('ordinary-caption').textContent = 'First-year ordinary depreciation already accounted for · '+(historicalUnits[currency] ?? '₪');
    get('route-label').hidden = !ticket;
    if (!ticket) get('route').value = 'owned-use';
    const historicalTicketDate = ticket && year === 1976 && get('route').value === 'owned-use';
    get('first-use-label').hidden = get('first-use').disabled = !historicalTicketDate;
    if (!historicalTicketDate) get('first-use').value = '';
    get('facts').textContent = get('route').value === 'ticket-lease'
      ? 'Verify the owner’s Israeli residency, ownership of the new machine and the year of its first lease. The lessee must use it in a vehicle used to earn income.'
      : 'Check the applicable bookkeeping definition and keep evidence of the new purchase and first income-producing use. This worksheet uses the same tax year for purchase and first use.';
  }
  function clear() {
    get('result').hidden = true;
    get('status').textContent = '';
  }
  syncRoute();
  get('form').addEventListener('input', event => {
    clear();
    if (event.target !== get('confirm')) get('confirm').checked = false;
    syncRoute();
  });
  get('example').addEventListener('click', () => {
    get('type').value = 'register';
    get('year').value = 2025;
    syncRoute();
    get('cost').value = 17100;
    get('ordinary').value = 2000;
    get('confirm').checked = true;
    get('form').requestSubmit();
  });
  get('form').addEventListener('submit', event => {
    event.preventDefault();
    clear();
    try {
      const schedule = initialDeviceSchedule({
        device: get('type').value,
        year: get('year').valueAsNumber,
        route: get('route').value,
        originalCost: get('cost').valueAsNumber,
        confirmed: get('confirm').checked,
        firstUseDate: get('first-use').value,
        firstYearOrdinaryDepreciation: get('ordinary').value === '' ? null : get('ordinary').valueAsNumber,
      });
      if (schedule.status === 'historical-currency') {
        const earlyRegister = get('type').value === 'register' && get('year').valueAsNumber <= 1974;
        if (earlyRegister) {
          if (get('early-year').value !== get('year').value) {
            get('early-year').value = get('year').value;
            get('early-confirm').checked = false;
            historicalResult.hidden = true;
          }
          get('early').open = true;
        }
        get('status').textContent = earlyRegister
          ? 'Use the historical cash-register calculation below in Israeli pounds.'
          : 'See the legal sources for this historical cohort and currency.';
        return;
      }
      if (schedule.status === 'ticket-commencement-review' || schedule.status === 'lease-period-review') {
        const message = schedule.status === 'ticket-commencement-review'
          ? 'Enter a verified first-use date from 18 November 1976 through 31 March 1977. Check an earlier use under the rules applicable on that date.'
          : 'The retained first-lease rule appears in the 1981 amendment. Check the legal basis for any earlier lease separately.';
        get('result').innerHTML = `<p>${message}</p><p>${sourceLink(schedule.source)}</p>`;
        get('result').hidden = false;
        return;
      }
      if (schedule.status === 'year-unverified') {
        get('status').textContent = 'A year-specific ceiling for this device is still to be verified.';
        return;
      }
      const notes = [];
      const unit = historicalUnits[schedule.currency];
      const formatAmount = unit ? amount => historicalMoney.format(amount) + ' '+unit : money.format;
      if (unit) notes.push('All five years are shown in '+unit+' for comparison. Check the currency and conversion on the actual depreciation records.');
      if (schedule.currencySource) notes.push('The Gazette ceiling of 28,000 Israeli pounds is equivalent to 2,800 old shekels under the currency law.');
      if (schedule.guideOnly) notes.push('Annual-guide illustration. A matching statutory row for this tax year is still to be verified.');
      if (schedule.terminalWording) notes.push('Terminal illustration. The schedule includes terminals, while the operative wording needs reconciliation.');
      if (schedule.guideDiscrepancy) {
        notes.push(`The annual guide lists ${money.format(schedule.guideDiscrepancy.cap)} for this device. The worksheet uses the amount in the regulations.`);
      }
      if (!notes.length) notes.push('Schedule reference under the retained regulations.');
      const sources = [schedule.source,schedule.deviceSource,schedule.currencySource,schedule.guideDiscrepancy?.source].filter(Boolean);
      const summary = `<strong>First-year ceiling · ${formatAmount(schedule.cap)}</strong>
        <p>${notes.join(' ')}</p><p>${sources.map(sourceLink).join(' · ')}</p>`;
      if (schedule.status === 'facts-unconfirmed') {
        get('result').innerHTML = summary + '<p>Confirm the case facts to trace the cost through all five tax years.</p>';
      } else {
        const reconciliation = schedule.firstYearReconciliation;
        get('result').innerHTML = summary + scheduleTimeline(schedule, formatAmount)
          + `<p>Total cost traced · <strong>${formatAmount(schedule.originalCost)}</strong></p>`;
        if (reconciliation) {
          const result = reconciliation.additionalWithinSchedule === null
            ? `<p>Ordinary depreciation already exceeds the combined first-year amount by <strong>${formatAmount(reconciliation.excessForReview)}</strong>. Review the depreciation record before making an adjustment.</p>`
            : `<p>Additional amount within the combined first-year calculation · <strong>${formatAmount(reconciliation.additionalWithinSchedule)}</strong></p>`;
          get('result').insertAdjacentHTML('beforeend', `
            <h4>First-year depreciation reconciliation</h4>
            <p>Combined first-year amount · <strong>${formatAmount(schedule.firstYear)}</strong></p>
            <p>Ordinary depreciation already accounted for · <strong>${formatAmount(reconciliation.ordinary)}</strong></p>
            ${result}
          `);
        }
      }
      get('result').hidden = false;
    } catch (error) {
      get('status').textContent = error.message;
    }
  });
}
