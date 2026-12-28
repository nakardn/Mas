import {NEWCOMER_EARNED_CAPS, NEWCOMER_RETENTION_YEARS, PRESENCE_YEARS_2026, newcomerEarnedIncome, newcomerForeignCompanyIncome, newcomerPresence2026} from './newcomer-earned-income.mjs';

const money = new Intl.NumberFormat('en-IL', {style: 'currency', currency: 'ILS', maximumFractionDigits: 2});
const shekels = value => money.format(value);
const companyAnswer = (name, label) => `<label>${label}<select name="${name}">
  <option value="unknown">Unknown</option><option value="yes">Yes</option><option value="no">No</option>
</select></label>`;
const companyMoney = (name, label, defaultValue = '') => `<label>${label}<input name="${name}" type="number" value="${defaultValue}" min="0" max="1000000000000" step="0.01" required></label>`;

export function bindNewcomerEarnedWorkspace(after) {
  const panel = document.createElement('details');
  panel.id = 'newcomerEarnedWorkspace';
  panel.className = 'explainer dp-workspace lp-workspace';
  panel.innerHTML = `<summary><strong id="newcomerEarnedTitle">Temporary exemption for income earned in Israel</strong><span>＋</span></summary>
    <div class="method">
      <p>If you became an Israeli tax resident as an eligible new immigrant or veteran returning resident, some of your salary or business income earned in Israel can be exempt from income tax in 2026–2030. The Tax Authority’s current service lists a residence window of 5 November 2025 through 10 February 2027.</p>
      <div class="dp-layout">
        <form class="relief-form">
          <label>Tax year <select name="year">${Object.keys(NEWCOMER_EARNED_CAPS).map(year => `<option>${year}</option>`).join('')}</select></label>
          <label>Date you became an Israeli tax resident <input name="residenceDate" type="date" min="2025-11-05" max="2027-02-10" required></label>
          <label>Confirmed days of Israeli tax residence in 2026 <input name="residentDays" type="number" min="1" max="365" required></label>
          <p class="field-help" id="newcomerEarnedDaysHelp">Use the residence period confirmed for this exemption. Enter 365 for a full year.</p>
          <label>Qualifying income from unrelated payers · ₪ <input name="ordinary" type="number" min="0" step="0.01" value="0" required></label>
          <label>Qualifying income from related payers · ₪ <input name="related" type="number" min="0" step="0.01" value="0" required></label>
          <p class="field-help">Use taxable income from qualifying salary or business activity in Israel while resident. Include amounts for which you are claiming this exemption. Use the statutory definition of a related payer. Leave out investment income and any separately classified foreign-source amounts.</p>
          <label>Annual-return registration at the time of application
            <select name="filingRegistration">
              <option value="">Skip the preliminary estimate</option>
              <option value="registered-required">Registered as required to file an annual return</option>
              <option value="not-registered-required">No registration for a required annual return</option>
            </select>
          </label>
          <details>
            <summary>Check whether a later departure affects the exemption</summary>
            <p>The law can cancel this exemption from the outset if you cease to be an Israeli tax resident during 2028 or 2029 and spend fewer than 75 days in Israel in either of those years. Enter established facts or explore an explicit scenario. Leave future facts unknown for a conditional estimate.</p>
            <div class="dp-grid">${NEWCOMER_RETENTION_YEARS.map(year => `
              <fieldset>
                <legend>${year}</legend>
                <label>Ceased to be an Israeli tax resident?
                  <select name="cessation-${year}"><option value="unknown">Unknown</option><option value="no">No</option><option value="yes">Yes</option></select>
                </label>
                <label>Days physically in Israel <input name="retentionDays-${year}" type="number" min="0" max="${year === 2028 ? 366 : 365}" step="1"></label>
              </fieldset>`).join('')}</div>
            <p><a href="./legal/evidence/gazette-3511.pdf#page=6">Read the enacted rule (§4)</a> · <a href="./legal/evidence/followup-newcomer-circular7-2026.pdf#page=10">Read Tax Authority Circular 7/2026 (§14)</a></p>
          </details>
          <label class="check"><input name="verified" type="checkbox" required><span>I verified my status, the income classification and any election affecting these amounts. Any future residence or presence entries are scenario assumptions.</span></label>
          <button class="primary" type="submit">Estimate exempt income</button>
        </form>
        <div class="dp-output">
          <div role="status" aria-live="polite"></div>
          <details><summary>How to claim the relief</summary>
            <p>The Tax Authority’s current service lists online coordination up to ₪300,000 for people without a filing duty and up to ₪500,000 for those with a filing duty. If you make advance payments, the service also describes a ₪500,000 route through a representative. Circular 7/2026 uses filing registration and prorates its thresholds for part-year residence in 2026.</p>
            <p>The circular directs related-payer claims to the annual return. It requires Form 116ע and the Authority’s own simulator output for the preliminary route it describes. Check current instructions for your year.</p>
            <p>The exemption can be lost from the outset under section 4 if you cease Israeli residence during 2028 or 2029 and spend fewer than 75 days in Israel as specified in that provision. Keep the separate foreign-income and reporting rules in view.</p>
          </details>
          <div class="inline-actions">
            <a href="./legal/evidence/gazette-3511.pdf#page=4" target="_blank" rel="noopener">Enacted law ↗</a>
            <a href="https://www.gov.il/he/service/tax-relief-new-immigrants" target="_blank" rel="noopener">Tax Authority application ↗</a>
            <a href="https://www.capitax.co.il/Attachments/7-2026.pdf" target="_blank" rel="noopener">Tax Authority circular (mirror) ↗</a>
          </div>
        </div>
      </div>
      <details class="explainer">
        <summary>Check travel history for the 2026 preliminary application</summary>
        <p>Use annual days in Israel from the entry and exit records. Count both arrival and departure days, counting each calendar day once. The Tax Authority requires its own simulator file with Form 116ע.</p>
        <p><a href="https://www.capitax.co.il/Attachments/7-2026.pdf#page=7" target="_blank" rel="noopener">Presence rules in Circular 7/2026 (mirror) ↗</a></p>
        <form id="newcomerPresenceForm" class="relief-form">
          <label>Partner’s review starts
            <select name="partnerFrom">
              <option value="">No partner history to check</option>
              <option value="2016">2016 or earlier</option>
              ${PRESENCE_YEARS_2026.slice(1).map(year => `<option>${year}</option>`).join('')}
              <option value="2026">2026 or later</option>
            </select>
          </label>
          <fieldset class="dp-grid"><legend>Your days in Israel</legend>
            ${PRESENCE_YEARS_2026.map(year => `<label>${year} <input name="applicant-${year}" type="number" min="0" max="${year % 4 === 0 ? 366 : 365}" required></label>`).join('')}
          </fieldset>
          <fieldset class="dp-grid" disabled hidden><legend>Partner’s days in Israel</legend>
            ${PRESENCE_YEARS_2026.map(year => `<label>${year} <input name="partner-${year}" type="number" min="0" max="${year % 4 === 0 ? 366 : 365}" required></label>`).join('')}
          </fieldset>
          <button class="primary" type="submit">Check the travel totals</button>
          <div role="status"></div>
        </form>
      </details>
      <details class="explainer">
        <summary>Check business profit earned by a foreign company</summary>
        <p>Section 3 of the temporary law covers certain company profits generated by an eligible newcomer’s personal work in Israel. Use the personal calculator above for the worker’s own salary. A permanent establishment created by that work can still qualify under Circular 7/2026.</p>
        <form id="newcomerCompanyIncome" class="relief-form">
          <div class="dp-grid">
            <label>Tax year <select name="year">${Object.keys(NEWCOMER_EARNED_CAPS).map(year => `<option>${year}</option>`).join('')}</select></label>
            ${companyAnswer('foreignResident', 'Is the company a foreign tax resident?')}
            ${companyAnswer('qualifyingWork', 'Was the profit generated by a qualifying newcomer’s personal work in Israel during the covered period?')}
            ${companyAnswer('otherIsraeliBusiness', 'Would the company have had Israeli business income without that work?')}
            ${companyAnswer('substantialOwner', 'Is the newcomer a substantial shareholder under the tax definition?')}
          </div>
          <div class="dp-grid">
            ${companyMoney('profit', 'Company profit from that work in Israel · ₪')}
            ${companyMoney('residentOwnerShare', 'Of that profit, amount attributed to Israeli-resident owners of a transparent entity · ₪', '0')}
            ${companyMoney('optedOut', 'Of the remaining profit, amount for which the company opted out · ₪', '0')}
          </div>
          <p class="field-help">Use the verified profit allocation. Enter zero for the resident-owner share when the company is confirmed to be non-transparent, or when no share is attributed to an Israeli resident.</p>
          <label class="check"><input name="verified" type="checkbox" required><span>I checked the company and worker classifications and the two non-overlapping amounts.</span></label>
          <button class="primary" type="submit">Check the company’s profit</button>
          <div role="status"></div>
        </form>
        <p><a href="./legal/evidence/gazette-3511.pdf#page=6">Read the enacted rule (§3)</a> · <a href="./legal/evidence/followup-newcomer-circular7-2026.pdf#page=10">Read Tax Authority Circular 7/2026 (§13)</a></p>
      </details>
    </div>`;
  after.after(panel);
  const form = panel.querySelector('form');
  const output = panel.querySelector('[role="status"]');
  const days = form.elements.residentDays;
  const registration = form.elements.filingRegistration;
  form.addEventListener('input', event => {
    days.disabled = form.elements.year.value !== '2026';
    days.closest('label').hidden = days.disabled;
    panel.querySelector('#newcomerEarnedDaysHelp').hidden = days.disabled;
    registration.disabled = days.disabled;
    registration.closest('label').hidden = days.disabled;
    if (registration.disabled) registration.value = '';
    if (event.target !== form.elements.verified) form.elements.verified.checked = false;
    output.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {year, residenceDate, ordinary, related, verified} = form.elements;
    const retention = {
      cessation: Object.fromEntries(NEWCOMER_RETENTION_YEARS.map(year => [year, form.elements[`cessation-${year}`].value])),
      daysInIsrael: Object.fromEntries(NEWCOMER_RETENTION_YEARS.map(year => {
        const input = form.elements[`retentionDays-${year}`];
        return [year, input.value === '' ? null : input.valueAsNumber];
      })),
    };
    try {
      const result = newcomerEarnedIncome({
        year: Number(year.value),
        residenceDate: residenceDate.value,
        residentDays: days.valueAsNumber,
        ordinary: ordinary.valueAsNumber,
        related: related.valueAsNumber,
        verified: verified.checked,
        filingRegistration: registration.value,
        retention,
      });
      if (result.retentionStatus === 'excluded') {
        output.innerHTML = `<h4>Section 4 removes this exemption on the entered facts</h4>
          <p>${shekels(result.remaining)} of the entered income falls outside this temporary exemption. Earlier years in which it was used may need to be recalculated.</p>`;
        return;
      }
      output.innerHTML = `<h4>${shekels(result.exempt)} potentially exempt</h4>
        <p>${shekels(result.remaining)} of the entered income remains outside this exemption.</p>
        <progress aria-label="Exempt share of entered qualifying income" value="${result.exempt}" max="${result.exempt + result.remaining || 1}"></progress>
        <dl><dt>Combined exemption ceiling</dt><dd>${shekels(result.combinedCap)}</dd>
        <dt>Maximum from related payers within that ceiling</dt><dd>${shekels(result.relatedCap)}</dd></dl>
        <p class="field-help">This is an income exemption estimate. Final tax depends on the rest of your return.</p>
        <p class="field-help">${result.retentionStatus === 'pending'
          ? 'This estimate remains conditional on the section 4 residence and presence tests.'
          : 'The section 4 exclusion is not triggered on the entered facts.'}</p>
        ${result.preliminary ? `<h4>2026 payroll or advance-payment estimate</h4>
          <dl><dt>Preliminary income ceiling</dt><dd>${shekels(result.preliminary.cap)}</dd>
          <dt>Unrelated-payer income within that ceiling</dt><dd>${shekels(result.preliminary.incomeWithinCap)}</dd>
          <dt>Additional potentially exempt income to claim through the annual return</dt><dd>${shekels(result.preliminary.remainingAnnuallyExempt)}</dd></dl>
          <p class="field-help">This uses Circular 7/2026. Check the current service for the limit on your application channel. The Authority reviews your presence record, supporting documents and filing status.</p>` : ''}`;
    } catch (error) {
      output.textContent = error.message;
    }
  });
  const presenceForm = panel.querySelector('#newcomerPresenceForm');
  const partnerFields = presenceForm.querySelectorAll('fieldset')[1];
  const presenceOutput = presenceForm.querySelector('[role="status"]');
  presenceForm.addEventListener('input', () => {
    const from = Number(presenceForm.elements.partnerFrom.value);
    partnerFields.hidden = !from || from > 2025;
    partnerFields.disabled = partnerFields.hidden;
    for (const year of PRESENCE_YEARS_2026) {
      const input = presenceForm.elements[`partner-${year}`];
      input.disabled = year < from;
      input.closest('label').hidden = input.disabled;
    }
    presenceOutput.replaceChildren();
  });
  presenceForm.addEventListener('submit', event => {
    event.preventDefault();
    const from = Number(presenceForm.elements.partnerFrom.value);
    const readDays = (person, start) => Object.fromEntries(PRESENCE_YEARS_2026.filter(year => year >= start)
      .map(year => [year, presenceForm.elements[`${person}-${year}`].valueAsNumber]));
    try {
      const {status, issues} = newcomerPresence2026({
        applicant: readDays('applicant', 2016),
        partner: from ? readDays('partner', from) : undefined,
        partnerFrom: from || 2016,
      });
      const result = document.createElement('p');
      result.textContent = {
        within: 'The supplied totals are within the thresholds checked here. Use the official simulator to support your preliminary application.',
        outside: 'The supplied totals exceed a preliminary threshold. The Tax Authority can still consider an annual-return claim based on your actual circumstances.',
        review: 'Compare your household totals in the official simulator before applying.',
      }[status];
      presenceOutput.replaceChildren(result);
      if (issues.length) {
        const list = document.createElement('ul');
        for (const issue of issues) {
          const item = document.createElement('li');
          item.textContent = issue;
          list.append(item);
        }
        presenceOutput.append(list);
      }
    } catch (error) {
      presenceOutput.textContent = error.message;
    }
  });
  const companyForm = panel.querySelector('#newcomerCompanyIncome');
  const companyOutput = companyForm.querySelector('[role="status"]');
  companyForm.addEventListener('input', event => {
    if (event.target !== companyForm.elements.verified) companyForm.elements.verified.checked = false;
    companyOutput.replaceChildren();
  });
  companyForm.addEventListener('submit', event => {
    event.preventDefault();
    const {year, foreignResident, qualifyingWork, otherIsraeliBusiness, substantialOwner, profit,
      residentOwnerShare, optedOut, verified} = companyForm.elements;
    try {
      const result = newcomerForeignCompanyIncome({
        year: Number(year.value), foreignResident: foreignResident.value, qualifyingWork: qualifyingWork.value,
        otherIsraeliBusiness: otherIsraeliBusiness.value, substantialOwner: substantialOwner.value,
        profit: profit.valueAsNumber, residentOwnerShare: residentOwnerShare.valueAsNumber,
        optedOut: optedOut.valueAsNumber, verified: verified.checked,
      });
      if (result.status === 'review') {
        companyOutput.textContent = 'Resolve the unknown company conditions before estimating the exemption.';
        return;
      }
      companyOutput.textContent = result.status === 'outside'
        ? `The entered profit falls outside this exemption. ${result.reasons.join(' ')}`
        : `${shekels(result.potentialExempt)} potentially exempt. ${shekels(result.outsideAmount)} remains outside this exemption. Confirm reporting and any treaty treatment separately.`;
    } catch (error) {
      companyOutput.textContent = error.message;
    }
  });
}
