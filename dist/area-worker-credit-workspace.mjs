import { AREA_WORKER_CREDIT_SOURCES, areaWorkerCredit, areaWorkerRecordedCredit, areaWorkerWageEstimate } from './area-worker-credit.mjs';

const money = new Intl.NumberFormat('en-IL', { style: 'currency', currency: 'ILS' });
const pointsSelect = id => `<select id="awc-${id}" required>
  <option value="">Choose the verified position</option>
  <option value="no">Does not apply</option><option value="yes">Applies</option>
</select>`;

export function bindAreaWorkerCredit() {
  const panel = document.createElement('details');
  panel.id = 'areaWorkerCreditWorkspace';
  panel.className = 'explainer dp-workspace';
  panel.innerHTML = `
    <summary><strong id="areaWorkerCreditTitle" tabindex="-1">Area-resident payroll credit · זיכויים לתושבי האזור</strong><span>＋</span></summary>
    <div class="method">
      <h3>Credit points for a 2024 wage month</h3>
      <p>Use the published construction payroll procedure for a Palestinian worker employed lawfully in Israel in 2024. The original order extends two base points and a quarter travel point, plus the supported-spouse provision where it applies. The 2024 payroll procedure separately lists the half-point for a woman.</p>
      <p>The first check covers a 2024 wage month under the cited procedure. The payslip check below uses points already recorded for a 2025 or 2026 wage month. Cases involving family reunification or work outside the construction procedure need their own review.</p>
      <form id="awc-form">
        <button type="button" class="secondary" id="awc-example">Try a ₪600 tax example</button>
        <div class="rpt-grid">
          <label>Half-point for a woman under section 36א ${pointsSelect('half')}</label>
          <label>Supported-spouse point under section 37 ${pointsSelect('spouse')}</label>
          <label>Monthly income tax still available to offset · ₪
            <input id="awc-tax" type="number" min="0" max="1000000000" step="0.01" required>
          </label>
        </div>
        <p>The spouse point requires proof of support and the statutory retirement-age, blindness or disability condition for either spouse. Use tax remaining after other benefits, before taking any of the points in this worksheet.</p>
        <label class="rpt-confirm"><input id="awc-confirm" type="checkbox"><span>I checked the 2024 payroll scope, area-resident and non-citizen status under section 3א, credit positions and remaining tax, or I am using the example assumptions.</span></label>
        <button type="submit" class="primary">Trace the monthly credit</button>
        <p id="awc-status" role="status"></p>
      </form>
      <section id="awc-result" class="eq-result" aria-label="Area-resident credit result" aria-live="polite" hidden></section>
      <details id="awc-recorded-panel" class="rpt-sources">
        <summary>Check points already recorded on a 2025 or 2026 payslip</summary>
        <p>Use one wage month. If the payslip omits the point count or tax before those points, ask the employer’s payroll office for the calculation.</p>
        <form id="awc-recorded-form">
          <div class="rpt-grid">
            <label for="awc-recorded-year">Year of the wage month</label>
            <select id="awc-recorded-year">
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
            <label for="awc-recorded-mode">Start from</label>
            <select id="awc-recorded-mode">
              <option value="tax">Tax before the recorded points</option>
              <option value="wages">Monthly taxable wages</option>
            </select>
            <label for="awc-recorded-points">Points recorded by payroll</label>
            <input id="awc-recorded-points" type="number" min="0" step="any" required>
            <label id="awc-recorded-base-label" for="awc-recorded-tax">Income tax left before these points · ₪</label>
            <input id="awc-recorded-tax" type="number" min="0" max="1000000000" step="0.01" required aria-describedby="awc-recorded-help">
          </div>
          <p id="awc-recorded-help">Use tax after any other credits that payroll already applied, before subtracting these points.</p>
          <fieldset id="awc-dues-fields" hidden disabled>
            <legend>Union dues adjustment · optional</legend>
            <label for="awc-dues-basis">Verified treatment fee or equivalent · ₪</label>
            <input id="awc-dues-basis" type="number" min="0" step="0.01" value="0">
            <p>Leave this at zero if payroll already applied the deduction to the wages you entered. For a nonmember, enter the qualifying treatment fee paid. For a union member, enter the treatment fee payroll confirms would have applied without membership. The deduction is 50% of that amount.</p>
            <p>Read the authority for expense regulations in <a href="#ordinance/סעיף_31">Section 31</a> and the employer’s withholding duty in <a href="#ordinance/סעיף_164">Section 164</a>.</p>
          </fieldset>
          <div class="inline-actions"><button type="submit" class="primary">Check the payslip arithmetic</button><button type="reset" class="subtle">Clear</button></div>
        </form>
        <div id="awc-recorded-result" class="eq-result" aria-live="polite" hidden></div>
      </details>
      <details class="rpt-sources">
        <summary>Order, payroll procedure and later proposal</summary>
        <p>The 1995 order names sections 34, 36 and 37. The 2024 payroll procedure separately lists section 36א. The Finance Committee’s January 2017 meeting ended without a vote on an earlier proposal to replace the order. The October 2024 programme proposed repeal again. A published repeal following that proposal remains unverified.</p>
        <p>From January 2025 the construction procedure puts payroll calculation and payslip issuance with the employer. Ask the employer for the payslip, the points breakdown and the annual withholding certificate. The <a href="https://www.gov.il/he/service/issuance-of-personal-card">official payroll records service</a> gives instructions for requesting payroll records for earlier periods.</p>
        <ul>
          ${Object.values(AREA_WORKER_CREDIT_SOURCES).map(([title, url]) => `<li><a href="${url}" ${url.startsWith('.') ? 'target="_blank" rel="noopener"' : ''}>${title}</a></li>`).join('')}
        </ul>
      </details>
    </div>`;
  document.getElementById('foreignWorkerCreditWorkspace').insertAdjacentElement('afterend', panel);

  const get = id => panel.querySelector('#awc-' + id);
  const recordedForm = get('recorded-form');
  const recordedResult = get('recorded-result');
  const clearRecorded = () => {
    recordedResult.textContent = '';
    recordedResult.hidden = true;
  };
  recordedForm.addEventListener('input', clearRecorded);
  const syncRecordedMode = wages => {
    const uses2025Dues = wages && get('recorded-year').value === '2025';
    get('dues-fields').hidden = !uses2025Dues;
    get('dues-fields').disabled = !uses2025Dues;
    get('recorded-base-label').textContent = wages ? 'Monthly taxable wages · ₪' : 'Income tax left before these points · ₪';
    get('recorded-help').textContent = wages
      ? (uses2025Dues
        ? 'Use taxable pay from the payslip. If you use the union dues adjustment below, enter the wage before that specific deduction.'
        : 'Use your final taxable wage from payroll after applicable deductions. The amended 2026 brackets apply from 1 January.') +
        ' Additional tax, other credits and cumulative payroll adjustments need separate checks.'
      : 'Use tax after any other credits that payroll already applied, before subtracting these points.';
  };
  get('recorded-year').addEventListener('change', () => {
    get('recorded-mode').value = 'tax';
    get('recorded-tax').value = '';
    get('recorded-points').value = '';
    get('dues-basis').value = '0';
    clearRecorded();
    syncRecordedMode(false);
  });
  get('recorded-mode').addEventListener('change', event => {
    get('recorded-tax').value = '';
    clearRecorded();
    syncRecordedMode(event.target.value === 'wages');
  });
  recordedForm.addEventListener('reset', () => {
    clearRecorded();
    queueMicrotask(() => syncRecordedMode(false));
  });
  recordedForm.addEventListener('submit', event => {
    event.preventDefault();
    clearRecorded();
    try {
      const points = get('recorded-points').valueAsNumber;
      const amount = get('recorded-tax').valueAsNumber;
      const year = Number(get('recorded-year').value);
      const wages = get('recorded-mode').value === 'wages';
      const treatmentFeeBasis = year === 2025 ? get('dues-basis').valueAsNumber : 0;
      const result = wages ? areaWorkerWageEstimate({ year, taxableWages: amount, points, treatmentFeeBasis })
        : areaWorkerRecordedCredit({ year, points, remainingTax: amount });
      const breakdown = wages ? `${result.duesDeduction>0?`<p>Union dues deduction: ${money.format(result.duesDeduction)}. Taxable wage after deduction: <strong>${money.format(result.taxableAfterDues)}</strong>.</p>`:''}<p>Ordinary tax before credits under the ${year} brackets: <strong>${money.format(result.ordinaryTax)}</strong></p>
        <dl class="rpt-sequence">${result.bands.map(band => `<div><dt>${money.format(band.base)} at ${Math.round(band.rate * 100)}%</dt><dd>${money.format(band.tax)}</dd></div>`).join('')}</dl>` : '';
      recordedResult.innerHTML = `
        ${breakdown}
        <p><strong>${result.points} × ${money.format(result.monthlyPointValue)} = ${money.format(result.nominalCredit)}</strong> before the tax limit.</p>
        <p>${money.format(result.usableCredit)} can offset the ${wages ? 'estimated' : 'supplied'} tax. The result leaves ${money.format(result.taxPoolAfterCredit)} of income tax.</p>
        <p>Any question about why those points appear on the payslip requires checking the worker’s eligibility and the applicable payroll instructions.</p>`;
    } catch (error) {
      recordedResult.textContent = error.message;
    }
    recordedResult.hidden = false;
  });
  const clear = () => {
    get('result').hidden = true;
    get('status').textContent = '';
  };
  get('form').addEventListener('input', event => {
    clear();
    if (event.target !== get('confirm')) get('confirm').checked = false;
  });
  get('example').addEventListener('click', () => {
    get('half').value = 'yes';
    get('spouse').value = 'no';
    get('tax').value = 600;
    get('confirm').checked = true;
    get('form').requestSubmit();
  });
  get('form').addEventListener('submit', event => {
    event.preventDefault();
    clear();
    try {
      const result = areaWorkerCredit({
        year: 2024,
        confirmed: get('confirm').checked,
        halfPoint: get('half').value === 'yes',
        spousePoint: get('spouse').value === 'yes',
        remainingTax: get('tax').valueAsNumber,
      });
      if (!result) {
        get('status').textContent = 'Confirm the scope and facts to see the credit calculation.';
        return;
      }
      const rows = [
        ...result.components.map(item => [item.label + ' · §' + item.section, String(item.points)]),
        ['Total points', String(result.points)],
        ['Monthly value before the tax limit', money.format(result.nominalCredit)],
        ['Credit usable against the supplied tax', money.format(result.usableCredit)],
        ['Credit beyond the supplied tax', money.format(result.unusedCredit)],
        ['Supplied tax left after this credit', money.format(result.taxPoolAfterCredit)],
      ];
      get('result').innerHTML = `<p>Each point in the 2024 procedure is worth <strong>${money.format(result.monthlyPointValue)}</strong> for the wage month.</p>
        <dl class="rpt-sequence">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
        <p>A credit can offset the supplied income tax up to zero. Any excess shown here is an arithmetic balance.</p>`;
      get('result').hidden = false;
    } catch (error) {
      get('status').textContent = error.message;
    }
  });
}
