import {APPEAL_CALENDAR_STAGES, APPEAL_FEE_2026, APPEAL_STAGES, RESPONDENT_APPEAL_RULE, SUPREME_APPEAL_STAGES, appealFilingReference, compareAppealFee} from './appeal-procedure.mjs';
import {assessmentPaymentForm, bindAssessmentPaymentForm} from './assessment-payment-workspace.mjs';

const evidence = './legal/evidence/followup-appeal-procedure-';
const money = new Intl.NumberFormat('en-IL', {style: 'currency', currency: 'ILS', minimumFractionDigits: 0, maximumFractionDigits: 2});
const calendarDate = new Intl.DateTimeFormat('en-GB', {dateStyle: 'long', timeZone: 'UTC'});

function appealCalendarMessage(result, days) {
  if (result.status === 'select-stage') return 'Choose the filing stage.';
  if (result.status === 'verify-supreme-route') return 'Confirm the selected Supreme Court appeal route and the service events that govern it.';
  if (result.status === 'verify-service') return 'Confirm the date that the document for this stage was legally served.';
  if (result.status === 'service-date-needed') return 'Enter a valid service date.';
  if (result.status === 'review-security-dates') return 'Check the service dates entered for the security notices.';
  if (result.status === 'court-calendar-unavailable') return 'The court calendar is unavailable for this service date or browser. Clear the recess and last-day options to compare an independently verified date.';
  const baseline = calendarDate.format(new Date(result.calendarReference));
  const parts = [];
  if (result.latestServiceDate) parts.push(`Latest applicable service date entered is ${calendarDate.format(new Date(result.latestServiceDate))}.`);
  parts.push(`${days}-day calendar reference is ${baseline}.`);
  if (result.countedReference) {
    const countedDate = new Date(result.countedReference);
    const dayLabel = result.daysExcluded === 1 ? 'day' : 'days';
    parts.push(`Excluding ${result.daysExcluded} recess ${dayLabel} gives ${calendarDate.format(countedDate)} before final-day adjustments.`);
    if (!result.lastDayReference && [5, 6].includes(countedDate.getUTCDay())) {
      parts.push('This date falls on Friday or Saturday. Verify the rule for the last day.');
    }
  }
  if (result.lastDayReference) {
    const reasons = [...new Set(result.skippedLastDays.map(day => day.reason))];
    if (reasons.length) parts.push(`The last-day check moves the reference past ${reasons.join(', ')} to ${calendarDate.format(new Date(result.lastDayReference))}.`);
    else parts.push('The last-day check leaves the reference date unchanged.');
    parts.push('Check any other applicable holiday, special closure or court direction.');
  }
  if (result.adjustment === 'confirmed') {
    parts.push(`Verified adjusted date is ${calendarDate.format(new Date(result.reference))}.`);
  }
  if (result.adjustment === 'review-date') parts.push('Check the adjusted date. It must be a valid date on or after the governing service date.');
  if (result.adjustment === 'unverified') parts.push('Confirm that the adjusted date applies to this stage before comparing against it.');
  if (result.comparison === 'check-filing-date') parts.push('Check the recorded filing date against your court records.');
  const comparisons = {before: 'before', on: 'on', after: 'after'};
  if (comparisons[result.comparison]) {
    let baselineLabel = result.countedReference ? 'recess-adjusted reference before final-day checks' : 'unadjusted calendar reference';
    if (result.lastDayReference) baselineLabel = 'reference after the last-day check';
    const basis = result.adjustment === 'confirmed' ? 'verified adjusted date' : baselineLabel;
    parts.push(`The recorded filing date falls ${comparisons[result.comparison]} the ${basis}.`);
  }
  return parts.join(' ');
}

export function bindAppealProcedureWorkspace() {
  const panel = document.createElement('details');
  panel.id = 'appealProcedureWorkspace';
  panel.className = 'explainer dp-workspace lp-workspace';
  panel.innerHTML = `
    <summary><strong id="appealProcedureTitle" tabindex="-1">Tax appeal dates and District Court fee · סדרי דין בערעור מס</strong><span>＋</span></summary>
    <div class="method">
      <span class="eyebrow">§§153, 157–158 · COURT APPEALS</span>
      <h3>From an assessment to a court appeal</h3>
      <p>When the Ordinance allows you to appeal an assessment, the written notice starts the court case. The assessing officer or Tax Authority Director responds with reasons for the assessment. You then file your grounds of appeal.</p>
      <ol class="fd-map" aria-label="Three filing stages">
        ${APPEAL_STAGES.map(stage => `<li><article><b>${stage.days} days</b><span>${stage.action}</span><small>${stage.actor} · Regulation ${stage.rule}<br>From ${stage.from.toLowerCase()}.</small></article></li>`).join('')}
      </ol>
      <form id="appealCalendarForm">
        <h4>Check an appeal date</h4>
        <p><a href="#year-end/appeal-procedure/payment">Check the separate tax payment period</a></p>
        <p id="appealCalendarScope" class="dp-note">Day one is the day after service. Review any effect of rest days, holidays, recess, emergency measures and court directions before relying on an actual filing deadline.</p>
        <div class="dp-layout">
          <div>
            <label>Filing stage<select name="rule" required aria-describedby="appealServiceEvent">
              <option value="">Choose a stage</option>
              <optgroup label="District Court · 30 days">${APPEAL_STAGES.map(stage => `<option value="${stage.rule}">${stage.action}</option>`).join('')}</optgroup>
              <optgroup label="Supreme Court · 60-day calendar reference">${SUPREME_APPEAL_STAGES.map(stage => `<option value="${stage.rule}">${stage.action}</option>`).join('')}</optgroup>
            </select></label>
            <p id="appealServiceEvent" aria-live="polite">Each stage starts with service of a different document.</p>
            <label><span id="appealServiceLabel">Date legally served</span><input name="serviceDate" type="date" required aria-describedby="appealServiceEvent"></label>
            <fieldset id="respondentAppealService" hidden disabled>
              <legend>Other applicable service dates</legend>
              <p class="dp-note">Enter the date each document was served on the respondent. Leave a field blank only if that event does not apply to this calculation.</p>
              <label>Notice of security deposit<input name="securityNoticeDate" type="date"></label>
              <label>Decision waiving security<input name="securityWaiverDate" type="date"></label>
            </fieldset>
            <label class="check"><input name="serviceConfirmed" type="checkbox" required> I verified all applicable service dates for this stage</label>
            <div id="supremeAppealScope" hidden>
              <p class="dp-note">Review any hearing-date trigger, requirement to obtain leave, court recess under Civil Procedure Regulation 179 and any order affecting the count.</p>
              <label class="check"><input name="supremeRouteConfirmed" type="checkbox" disabled> I verified that this rule and its service events apply to the selected Supreme Court appeal</label>
              <label class="check"><input name="recessConfirmed" type="checkbox" disabled> Exclude the regular court recesses. I verified that Regulation 179(b) applies and that no court direction changes the recess count.</label>
            </div>
          </div>
          <div>
            <label>Recorded court filing date (optional)<input name="filingDate" type="date"></label>
            <label class="check"><input name="finalDaysConfirmed" type="checkbox"> Check the last day for Friday, Saturday, regular court recess, Jewish statutory holidays and Independence Day. I verified that these rules apply.</label>
            <label>Adjusted date for this stage (optional)<input name="adjustedDate" type="date"></label>
            <label class="check"><input name="adjustmentConfirmed" type="checkbox"> I verified that this adjusted date applies</label>
          </div>
        </div>
        <button class="button primary" type="submit" aria-describedby="appealCalendarScope">Check dates</button>
        <p id="appealCalendarResult" role="status"></p>
      </form>
      <details>
        <summary>Prepare an appeal to the Supreme Court under §157</summary>
        <ul>
          <li>Keep the final District Court judgment, proof of service, any record of a hearing where it was given and any later directions affecting timing.</li>
          <li>If you are filing a separate appeal as the respondent, compare the service dates of the appeal and any applicable security papers under regulation 137(b). If you applied under regulation 131 to cancel a decision made in your absence, keep proof of service of the decision on that request for regulation 137(c).</li>
          <li>Under Civil Procedure Regulation 134, include the appealed judgment and the documents you rely on that were properly submitted and admitted below. The body of a Supreme Court appeal is limited to 12 pages under the ordinary rule.</li>
          <li>Check the Supreme Court filing fee and the separate security for the respondent’s costs under Civil Procedure Regulation 135. Keep any order changing the security amount, waiving it or staying enforcement.</li>
        </ul>
      </details>
      <div class="dp-layout">
        <div>
          <h4>Prepare your notice</h4>
          <ul>
            <li>Keep the assessment or order and its proof of service. Record each tax year, the decision date and the date it was served.</li>
            <li>Gather the court name, the parties’ details and any lawyer’s licence and contact information. Record the taxable-income and tax figures, the amounts claimed by each side and the amount in dispute.</li>
            <li>List what you are asking the court to order. Review the required signature, attach the appealed assessment or decision and confirm the filing channel and format with the registry.</li>
            <li>Keep the receipt and check that the registry accepted the notice. Record service of the notice and of the assessment reasons separately.</li>
          </ul>
          <p><a href="#year-end/court/file">Prepare the court file and record its directions</a></p>
        </div>
        <form id="appealFeeForm">
          <h4>Compare the court’s fee with the schedule</h4>
          <p><strong>${money.format(APPEAL_FEE_2026)}</strong> is the published District Court opening fee for item 17 in 2026, <span lang="he" dir="rtl">ערעור אחר או ערר</span>.</p>
          <label>Court filing year<select name="filingYear" required><option value="">Choose a year</option><option value="2026">2026</option><option value="other">Another year</option></select></label>
          <label>Court fee category<select name="category" required><option value="">Choose a category</option><option value="confirmed-item-17">Registry confirmed standard item 17 for this notice</option><option value="other">Unconfirmed, another category or a fee exception</option></select></label>
          <label>Fee on the court’s record (₪)<input name="registryAmount" type="text" inputmode="decimal" pattern="[0-9]{1,9}([.][0-9]{1,2})?" title="Enter shekels with up to two decimal places, such as 1067 or 1067.50." required></label>
          <button class="button primary" type="submit">Compare fee</button>
          <p id="appealFeeResult" role="status" aria-live="polite"></p>
          <p class="dp-note">Use the court filing year. For a notice covering several tax years, ask the registry to confirm how it registered the notice and what it charged. Check any exemption, waiver, deposit or security separately.</p>
        </form>
      </div>
      ${assessmentPaymentForm}
      <details>
        <summary>Read the regulations and fee schedule</summary>
        <ul>
          <li><a href="${evidence}rules.pdf#page=1">Income tax appeal regulations, retained earlier text</a></li>
          <li><a href="${evidence}update.pdf#page=1">2021 Gazette amendment, including the change to the old four-copy rule</a></li>
          <li><a href="${evidence}update.pdf#page=2">2021 Gazette amendment, regulation 12 and the Supreme Court appeal route</a></li>
          <li><a href="https://olaw.org.il/takanot/takanot-8669.pdf#page=8">Civil Procedure amendment, Gazette 8669 §45, the 60-day period</a></li>
          <li><a href="https://olaw.org.il/takanot/takanot-8085.pdf#page=31">Original Civil Procedure Regulation 137, including the distinct service events</a></li>
          <li><a href="https://www.gov.il/BlobFolder/news/16122020/he/16.12-explanatory.pdf">Ministry of Justice explanation of Civil Procedure Regulations 137 and 179</a></li>
          <li><a href="https://olaw.org.il/takanot/takanot-8085.pdf#page=41">Civil Procedure Regulation 179, counting days and court recess</a></li>
          <li><a href="https://www.gov.il/BlobFolder/policy/manager_of_courts_directives_courts_recess_duty/he/mva625.pdf#page=1">Courts Administration directions for the three recesses</a></li>
          <li><a href="https://www.btl.gov.il/Laws1/00_0086_000000.pdf#page=2">Interpretation Law §10, counting days and checking the last day</a></li>
          <li><a href="https://olaw.org.il/takanot/takanot-6936.pdf#page=3">Court Recess Regulations amendment, final-Friday rule</a></li>
          <li><a href="https://psikan.com/rulings/%D7%A8%D7%A2%D7%90-6297-02">Supreme Court decision 6297/02, the text of the final-Friday rule</a></li>
          <li><a href="https://www.btl.gov.il/Laws1/00_0032_000000.pdf">Law and Administration Ordinance §18A, statutory rest days</a></li>
          <li><a href="https://fs.knesset.gov.il/16/law/16_lsr_299641.pdf">Independence Day Law amendment, the Monday date shift</a></li>
          <li><a href="https://www.gov.il/BlobFolder/legalinfo/law46275-04-22/he/LegalInformation_kesher_46275-04-22.pdf">District Court decision 46275-04-22 on the opening notice and extension request</a></li>
          <li><a href="${evidence}fees.pdf#page=2">Judiciary fee schedule effective 1 January 2026, item 17</a></li>
          <li><a href="${evidence}judgment.pdf#page=3">Supreme Court judgment 6687/11, history of fees for one notice covering several assessments</a></li>
          <li><a href="https://www.gov.il/he/pages/taxes-glossary">Israel Tax Authority guide to objections and appeals</a></li>
        </ul>
      </details>
    </div>`;
  document.getElementById('courtRulingWorkspace').insertAdjacentElement('afterend', panel);
  bindAssessmentPaymentForm(panel);
  const calendarForm = panel.querySelector('#appealCalendarForm');
  const calendarOutput = panel.querySelector('#appealCalendarResult');
  const serviceEvent = panel.querySelector('#appealServiceEvent');
  const serviceLabel = panel.querySelector('#appealServiceLabel');
  const respondentService = panel.querySelector('#respondentAppealService');
  const supremeScope = panel.querySelector('#supremeAppealScope');
  const {rule, serviceConfirmed, adjustmentConfirmed, supremeRouteConfirmed, recessConfirmed, finalDaysConfirmed} = calendarForm.elements;
  const serviceFields = ['serviceDate', 'securityNoticeDate', 'securityWaiverDate'];
  calendarForm.addEventListener('input', event => {
    calendarOutput.textContent = '';
    if (event.target.name === 'rule') {
      const stage = APPEAL_CALENDAR_STAGES.find(stage => stage.rule === rule.value);
      serviceEvent.textContent = stage ? `${stage.from}. ${stage.days} calendar days before adjustments.` : 'Each stage starts with service of a different document.';
      const supremeSelected = SUPREME_APPEAL_STAGES.includes(stage);
      const respondentSelected = rule.value === RESPONDENT_APPEAL_RULE;
      supremeScope.hidden = !supremeSelected;
      supremeRouteConfirmed.disabled = !supremeSelected;
      supremeRouteConfirmed.required = supremeSelected;
      recessConfirmed.disabled = !supremeSelected;
      respondentService.hidden = !respondentSelected;
      respondentService.disabled = !respondentSelected;
      serviceLabel.textContent = respondentSelected ? 'Date the appeal was served on the respondent' : 'Date legally served';
      for (const name of [...serviceFields, 'filingDate', 'adjustedDate']) calendarForm.elements[name].value = '';
    }
    if (['rule', ...serviceFields].includes(event.target.name)) {
      serviceConfirmed.checked = false;
      supremeRouteConfirmed.checked = false;
      recessConfirmed.checked = false;
      finalDaysConfirmed.checked = false;
    }
    if (['rule', ...serviceFields, 'adjustedDate', 'recessConfirmed', 'finalDaysConfirmed'].includes(event.target.name)) adjustmentConfirmed.checked = false;
  });
  calendarForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(calendarForm));
    const stage = APPEAL_CALENDAR_STAGES.find(stage => stage.rule === rule.value);
    calendarOutput.textContent = appealCalendarMessage(appealFilingReference({
      ...data, serviceConfirmed: serviceConfirmed.checked, adjustmentConfirmed: adjustmentConfirmed.checked,
      supremeRouteConfirmed: supremeRouteConfirmed.checked,
      recessConfirmed: recessConfirmed.checked,
      finalDaysConfirmed: finalDaysConfirmed.checked,
    }), stage?.days);
  });

  const form = panel.querySelector('#appealFeeForm');
  const output = panel.querySelector('#appealFeeResult');
  form.addEventListener('input', () => { output.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const result = compareAppealFee(data);
    if (!result) {
      output.textContent = 'This comparison applies to a 2026 notice the registry classified as standard item 17. Use the registry’s instructions for your case.';
      return;
    }
    if (result.difference === 0) {
      output.textContent = 'The entered fee matches the published 2026 item 17 amount.';
      return;
    }
    const direction = result.difference > 0 ? 'above' : 'below';
    output.textContent = `The entered fee is ${money.format(Math.abs(result.difference))} ${direction} the published amount. Check the difference with the registry.`;
  });
}
