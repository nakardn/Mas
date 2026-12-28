import {PAYMENT_DOCUMENTS, assessmentInterestTimeline, assessmentPaymentReference, chargeNoticePaymentReference, excessExpenseInterestReference, judgmentRefundReference, lateAdvanceCalendar, returnPaymentReference, unreportedBusinessAdvanceReference} from './assessment-payment.mjs';

const ils = new Intl.NumberFormat('en-IL', {style: 'currency', currency: 'ILS', maximumFractionDigits: 2});
const dateFormat = new Intl.DateTimeFormat('en-GB', {dateStyle: 'long', timeZone: 'UTC'});
const formatAmount = amount => ils.format(Math.abs(amount) / 100);
const formatDate = date => dateFormat.format(new Date(date));

const amountField = (name, label) =>
  `<label>${label}<input name="${name}" type="text" inputmode="decimal" pattern="[0-9]{1,9}([.][0-9]{1,2})?" required></label>`;

const paymentRestCalendarField = `
  <label class="check"><input name="restDaysConfirmed" type="checkbox"> Apply the 2025–2026 statutory rest-day calendar to the final day</label>
  <p class="dp-note">Covers Saturdays, the Jewish rest days listed by law, Independence Day and the 2026 Knesset election day. Check any other applicable rest day, extension or stay.</p>`;

function paymentRestCalendarMessage(result) {
  if (result.restCalendarUnavailable) return 'The statutory rest-day calendar covers reference dates in 2025 and 2026.';
  if (!result.lastDayReference) return '';
  if (!result.skippedLastDays.length) return 'The last-day check found no covered rest day on the calendar reference date.';
  const rests = result.skippedLastDays.map(({date, reason}) => `${formatDate(date)} (${reason})`).join(', ');
  return `The last-day check moves the reference to ${formatDate(result.lastDayReference)} after ${rests}.`;
}

export const assessmentPaymentForm = `
  <details id="returnPaymentDetails">
    <summary><strong id="returnPaymentTitle" tabindex="-1">Tax payment with an annual return under §182</strong></summary>
    <form id="returnPaymentForm">
      <p>Use the tax calculated on the annual return or estimated return and verified payments for the same taxpayer and tax year. The individual exception applies when at least 75% of income is taxable under §2(2) or §2(5).</p>
      <div class="dp-layout">
        <div>
          <label>Taxpayer type<select name="taxpayer" required>
            <option value="">Choose the taxpayer</option>
            <option value="individual">Individual</option>
            <option value="entity">Body of persons (חבר בני אדם)</option>
          </select></label>
          <fieldset id="returnPaymentIncome" hidden disabled>
            <legend>Income for the 75% test</legend>
            ${amountField('totalIncome', 'Total income for the statutory test (₪)')}
            ${amountField('employmentPensionIncome', 'Taxable income under §2(2) or §2(5), such as wages and pensions (₪)')}
          </fieldset>
          <label class="check"><input name="recordsConfirmed" type="checkbox" required> I checked the taxpayer, the amounts and any filing dates I entered</label>
        </div>
        <div>
          ${amountField('returnTax', 'Tax shown on the return before subtracting payments (₪)')}
          ${amountField('priorPayments', 'Advances, withholding and other payments for this tax year through filing, counted once (₪)')}
          <label>Date return was filed (optional)<input name="filingDate" type="date"></label>
          <label>Verified statutory filing deadline (optional)<input name="filingDeadline" type="date"></label>
        </div>
      </div>
      <button class="button primary" type="submit">Check the balance and payment timing</button>
      <div id="returnPaymentResult" role="status"></div>
      <p class="dp-note">Section 182 and the order describe payment at filing. The 2025 Tax Authority guide also names the statutory filing deadline if it comes first. Check any actual extension, payment arrangement or interest separately.</p>
      <p><a href="./legal/income-tax-ordinance-btl.pdf#page=146">Ordinance §182</a> ·
         <a href="./legal/evidence/followup-appeal-procedure-order1953.pdf#page=2">1953 payment order §1</a> ·
         <a href="./legal/evidence/deposit-annual2025.pdf#page=120">Tax Authority guide, Chapter H §10</a> ·
         <a href="https://www.gov.il/he/service/income-tax-payment">Tax Authority payment service</a></p>
    </form>
  </details>
  <form id="assessmentPaymentForm">
    <h4 id="assessmentPaymentTitle" tabindex="-1">Payment after an assessment or judgment</h4>
    <p>Sections 183–185 set a separate payment period. Use the principal tax amounts from records for the same case, taxpayer and years. Enter payments and credits in the balance only once.</p>
    <div class="dp-layout">
      <div>
        <label>Document served<select name="documentType" required>
          <option value="">Choose the document</option>
          ${Object.entries(PAYMENT_DOCUMENTS).map(([key, document]) => `<option value="${key}">${document.label}</option>`).join('')}
        </select></label>
        <label>Date legally served<input name="serviceDate" type="date" required></label>
        <fieldset id="assessmentPaymentChallenge" hidden disabled>
          <legend id="assessmentPaymentChallengeLabel">Challenge</legend>
          <label>Verified filing status<select name="challengeStatus" required>
            <option value="">Choose the recorded status</option><option value="filed">Filed and verified</option>
            <option value="not-filed">No filed challenge is recorded</option>
          </select></label>
        </fieldset>
        <label class="check"><input name="recordsConfirmed" type="checkbox" required> I verified the document, service, selected filing status and matching principal amounts</label>
      </div>
      <div>
        <fieldset id="assessmentPaymentBalance" hidden disabled>
          <legend>Assessment amounts</legend>
          ${amountField('balance', 'Outstanding tax principal from the assessment (₪)')}
          <div id="assessmentPaymentUndisputed" hidden>${amountField('undisputed', 'Outstanding tax principal outside the filed challenge (₪)')}</div>
        </fieldset>
        <fieldset id="assessmentPaymentJudgment" hidden disabled>
          <legend>Judgment amounts</legend>
          ${amountField('assessedPrincipal', 'Principal tax after the judgment (₪)')}
          ${amountField('paidPrincipal', 'Principal already paid or credited for the same liability (₪)')}
        </fieldset>
        ${paymentRestCalendarField}
        <label>Separately verified payment date after adjustments (optional)<input name="adjustedDate" type="date"></label>
        <label class="check"><input name="adjustmentConfirmed" type="checkbox"> I verified that this date applies</label>
      </div>
    </div>
    <button class="button primary" type="submit">Check principal and payment timing</button>
    <p id="assessmentPaymentResult" role="status"></p>
    <p class="dp-note">Count from the day after service. Rest days inside the 15-day period count. Verify the current ledger and any separate collection direction. After a judgment, check interest, indexation and any court directions. A planned objection or appeal and an actual filed challenge are separate events.</p>
    <p><a href="#year-end/appeal-procedure/interest">Check which periods can carry interest and indexation</a> ·
       <a href="#year-end/appeal-procedure/charge-notice">Check the deadline for a separate charge notice</a> ·
       <a href="#year-end/appeal-procedure/judgment-refund">Check a refund awarded in the judgment</a></p>
    <p><a href="./legal/income-tax-ordinance-btl.pdf#page=146">Ordinance §§183–185</a> ·
       <a href="https://www.btl.gov.il/Laws1/00_0086_000000.pdf#page=2">Interpretation Law §10</a> ·
       <a href="https://www.btl.gov.il/Laws1/00_0032_000000.pdf#page=4">Statutory rest days</a> ·
       <a href="https://www.gov.il/BlobFolder/policy/130219/he/NewInsrtuctions.pdf#page=8">Tax Authority assessment notice codes</a> ·
       <a href="https://www.gov.il/BlobFolder/dynamiccollectorresultitem/taxes_b_spring_2023/he/roei_heshbon_test_exmes_taxes_b_spring_2023.pdf">Council of Certified Public Accountants worked example, question 7</a></p>
  </form>
  <details id="judgmentRefundDetails">
    <summary>Check a refund awarded in a tax judgment</summary>
    <form id="judgmentRefundForm">
      <h4 id="judgmentRefundTitle" tabindex="-1">When did each refund-interest period run?</h4>
      <p>Use a qualifying income-tax judgment, one payment and one refund for the same liability. The Tax Authority describes different rules before and after the refund became due.</p>
      <div class="dp-layout">
        <div>
          ${amountField('assessedPrincipal', 'Tax principal after the judgment (₪)')}
          ${amountField('paidPrincipal', 'Tax principal from the one payment being reconciled (₪)')}
          <label>Date the tax was paid<input name="paymentDate" type="date" required></label>
        </div>
        <div>
          <label>Date the judgment was issued<input name="judgmentDate" type="date" required></label>
          <label>Payment date set in the judgment, if specified<input name="judgmentDueDate" type="date"></label>
          <label>Date the refund was received<input name="refundDate" type="date" required></label>
        </div>
      </div>
      <label class="check"><input name="recordsConfirmed" type="checkbox" required> I verified that one payment and one refund cover this principal, these dates and the same liability under a judgment awarding repayment of income tax.</label>
      <button class="button primary" type="submit">Show the refund periods</button>
      <div id="judgmentRefundResult" class="dp-note" aria-live="polite" hidden></div>
      <p>Check each period against the assessment and any court directions. Verify rates and additions for the dates in the actual case.</p>
      <p><a href="./legal/income-tax-ordinance-btl.pdf#page=146">Ordinance §185(1)</a> ·
        <a href="https://www.gov.il/BlobFolder/policy/3-2020-income-tax-inst-/he/Policy_IncomeTaxInst_hor-03-2020.pdf">Tax Authority Instruction 3/2020, §2.17</a> ·
        <a href="https://fs.knesset.gov.il/25/law/25_lsr_3568695.pdf">Interest and Linkage Law Amendment 9</a></p>
    </form>
  </details>
  <details id="assessmentInterestDetails">
    <summary><strong id="assessmentInterestTitle" tabindex="-1">Interest and indexation periods</strong></summary>
    <form id="assessmentInterestForm">
      <p>Use one unpaid tax balance. Enter a special period only if you verified that it applies to the same balance. An ordinary §187(a) period excludes days already subject to §185(2) or §186.</p>
      <div class="dp-layout">
        <div>
          <label>End of tax year or applicable assessment period<input name="taxPeriodEnd" type="date" required></label>
          <label>Payment date<input name="paymentDate" type="date" required></label>
          <label class="check"><input name="periodsConfirmed" type="checkbox" required> I verified the dates and the applicable periods for this balance</label>
        </div>
        <div>
          <fieldset>
            <legend>§185(2) appeal period, if applicable</legend>
            <p class="dp-note">Usually from filing the appeal to judgment. Use the dates that apply under any actual court direction.</p>
            <label>Charge period starts<input name="appealStart" type="date"></label>
            <label>Charge period ends<input name="appealEnd" type="date"></label>
          </fieldset>
          <fieldset>
            <legend>§186 payment deferral, if granted</legend>
            <label>Deferral starts<input name="extensionStart" type="date"></label>
            <label>Deferral ends<input name="extensionEnd" type="date"></label>
          </fieldset>
        </div>
      </div>
      <button class="button primary" type="submit">Show the periods</button>
      <p id="assessmentInterestResult" role="status"></p>
      <div id="assessmentInterestTimeline"></div>
      <p class="dp-note">Days are elapsed days between each pair of dates. Check the applicable rate, CPI, any change in principal and the ledger separately.</p>
    <p><a href="https://fs.knesset.gov.il/10/law/10_lsr_210226.PDF">Amendment 64, §187(b) exclusion</a> · <a href="./legal/income-tax-ordinance-btl.pdf#page=146">Ordinance §§185–187</a></p>
    </form>
    <form id="excessExpenseInterestForm">
      <h4 id="excessExpenseInterestTitle" tabindex="-1">Interest on a late advance for excess expenses</h4>
      <p>Section 187(d) covers a required §181B advance paid late that could not have been offset against advances or tax for the same year if it had been paid on time. Enter just the principal that meets those conditions.</p>
      <div class="dp-layout">
        <div>
          <label>Calendar tax year (1999 onward)<input name="taxYear" inputmode="numeric" pattern="[0-9]{4}" required></label>
          <label>Date the late principal was paid<input name="paymentDate" type="date" required></label>
          ${amountField('principal', 'Qualifying principal (₪)')}
        </div>
        <div>
          <label>CPI published before year-end<input name="startIndex" inputmode="decimal"></label>
          <label>CPI published before payment (same index series)<input name="endIndex" inputmode="decimal"></label>
          <label class="check"><input name="scopeConfirmed" type="checkbox" required> I verified that this amount qualifies under §187(d), the CPI values apply, and the ordinary 4% annual rate applies</label>
        </div>
      </div>
      <button class="button primary" type="submit">Illustrate CPI and interest</button>
      <p id="excessExpenseInterestResult" role="status"></p>
      <p class="dp-note">The illustration uses simple interest on the indexed principal and divides elapsed days by 365. Check the actual ledger and any relief separately. The Gazette prints §159A(a) in §187(d). Some retained versions read §59A(a).</p>
      <p><a href="./legal/evidence/followup-appeal-procedure-amendment118.pdf#page=1">Enacted Amendment 118 §5, printed page 10</a> · <a href="./legal/evidence/followup-appeal-procedure-amendment118.pdf#page=2">Application from tax year 1999</a></p>
    </form>
  </details>
  <details id="lateAdvanceDetails">
    <summary><strong id="lateAdvanceTitle" tabindex="-1">Late advance payment calendar under §190</strong></summary>
    <form id="lateAdvanceForm">
      <p>Check the more-than-seven-day rule. If the assessing officer set one amount for the whole period because the due date was omitted, §190(a)(1)(d) uses that period’s midpoint for the penalty.</p>
      <div class="dp-layout">
        <div>
          <label>Basis for the due date<select name="mode"><option value="dated">Verified due date</option><option value="holiday">Statutory holiday adjustment under §175(f)</option><option value="aggregate">One aggregate assessment with an omitted due date</option></select></label>
          <fieldset id="lateAdvanceDated"><legend>Original statutory due date</legend><label>Original payment date under §175(a) or (b)<input name="dueDate" type="date" required></label></fieldset>
          <fieldset id="lateAdvanceHoliday" hidden disabled><legend>Verified §175(f) adjustment</legend>
            <label>Adjusted payment deadline under §175(f)<input name="holidayDueDate" type="date" required></label>
            <p class="dp-note">Use a date verified under §175(f). A general extension notice or payment arrangement can have different rules.</p>
            <p><a href="#year-end/holiday-reporting/statutory">Check the statutory holiday calendar</a></p>
          </fieldset>
          <fieldset id="lateAdvanceAggregate" hidden disabled><legend>Assessed period</legend>
            <label>First date<input name="periodStart" type="date" required></label>
            <label>Last date<input name="periodEnd" type="date" required></label>
          </fieldset>
        </div>
        <div>
          <label>End of the tax year for the advance<input name="taxYearEnd" type="date" required></label>
          <label>Date the late advance was paid<input name="paymentDate" type="date" required></label>
          <label>Date a separately charged penalty was paid (optional)<input name="penaltyPaymentDate" type="date"></label>
          <label class="check"><input name="scopeConfirmed" type="checkbox" required> I verified that the selected rule and dates apply to this advance, including any other applicable directions</label>
        </div>
      </div>
      <button class="button primary" type="submit">Check the penalty periods</button>
      <div id="lateAdvanceResult" role="status"></div>
      <p class="dp-note">For a midpoint between two dates, the worksheet shows both sides of the boundary. Confirm the actual date used by the tax office. The dates illustrate elapsed days. Check the money amounts and relief against the actual account.</p>
      <p><a href="https://fs.knesset.gov.il/13/law/13_lsr_211061.PDF#page=1">Amendment 99, the seven-day threshold and penalty periods</a> · <a href="https://fs.knesset.gov.il/14/law/14_lsr_211474.PDF">1998 Act, the statutory holiday rule</a> · <a href="https://www.gov.il/files/taxes/KnowYourRights2018/files/basic-html/page182.html">Tax Authority guide, holiday-adjusted advances</a> · <a href="./legal/evidence/followup-appeal-procedure-amendment118.pdf#page=1">Amendment 118, the midpoint rule</a></p>
    </form>
  </details>
  <details id="unreportedBusinessAdvanceDetails">
    <summary><strong id="unreportedBusinessAdvanceTitle" tabindex="-1">Advances affected by a missing business notice under §190(a)(4)</strong></summary>
    <form id="unreportedBusinessAdvanceForm">
      <p>Use this worksheet when the missing notice under §134 caused the Tax Authority to omit or understate an advance demand. The period begins halfway between the business event and the end of the applicable tax year or special assessment period.</p>
      <div class="dp-layout">
        <div>
          <label>What would the notice have changed?<select name="event">
            <option value="start">New activity · advances under §181 were never demanded</option>
            <option value="change">Business change · advances were not increased under §180</option>
          </select></label>
          <label>Actual business start or change date<input name="eventDate" type="date" required></label>
          <label>Type of period<select name="periodKind"><option value="calendar">Ordinary calendar tax year</option><option value="special">Approved special assessment period</option></select></label>
          <label id="unreportedBusinessAdvanceStart" hidden>Start of approved special period<input name="periodStart" type="date" disabled required></label>
          <label>End of the applicable period (2025 or 2026)<input name="periodEnd" type="date" min="2025-01-01" max="2026-12-31" required></label>
        </div>
        <div>
          ${amountField('principal','<span id="unreportedBusinessAdvancePrincipalLabel">Full amount of advances that would have been due (₪)</span>')}
          <label class="check"><input name="scopeConfirmed" type="checkbox" required><span>I verified the missing notice, that it caused the missed demand or increase, and that the dates and amount apply.</span></label>
          <details id="unreportedBusinessAdvanceIndices">
            <summary>Illustrate indexation and interest</summary>
            <label>Verified midpoint date if two dates are shown<input name="midpoint" type="date"></label>
            <label>CPI applicable at the midpoint<input name="startIndex" inputmode="decimal"></label>
            <label>CPI applicable at the end of the period<input name="endIndex" inputmode="decimal"></label>
            <label class="check"><input name="indicesConfirmed" type="checkbox"><span>I verified the two indices use the same series and refer to these dates, and the ordinary 4% annual rate applies.</span></label>
          </details>
        </div>
      </div>
      <button type="submit" class="button primary">Check the period and amount</button>
      <div id="unreportedBusinessAdvanceResult" role="status"></div>
      <p class="dp-note">The estimate uses elapsed days divided by 365 and simple annual interest on the indexed advances. The charge is separate from the advances themselves. Reconcile actual postings, any relief and later charges against the tax account.</p>
      <p><a href="./legal/income-tax-ordinance-btl.pdf#page=147">Read §190(a)(4)–(5)</a> · <a href="./legal/income-tax-ordinance-btl.pdf#page=140">Read the §159א(a) indexation and interest definition</a> · <a href="#year-end/filing-duties/business">Prepare the §134 written notice</a> · <a href="https://www.gov.il/he/pages/income-tax-guide-open-business">Tax Authority business opening guide</a></p>
    </form>
  </details>
  <details id="chargeNoticeDetails">
    <summary><strong id="chargeNoticeTitle" tabindex="-1">Payment after a charge notice under §192A</strong></summary>
    <form id="chargeNoticeForm">
      <p>For interest, indexation with interest, or a fine charged under the Income Tax Ordinance, §192A counts 30 days from the date the charge notice was sent. Use the dispatch record if the printed date or the day you received it differs.</p>
      <div class="dp-layout">
        <div>
          <label>Date the notice was sent<input name="dispatchDate" type="date" required></label>
          <label class="check"><input name="dispatchConfirmed" type="checkbox" required> I verified the dispatch date and that this charge is covered by §192A</label>
          <label>Date payment was recorded (optional)<input name="paymentDate" type="date"></label>
        </div>
        <div>
          ${paymentRestCalendarField}
          <label>Separately verified deadline after adjustments (optional)<input name="adjustedDate" type="date"></label>
          <label class="check"><input name="adjustmentConfirmed" type="checkbox"> I verified that the adjusted deadline applies to this notice</label>
        </div>
      </div>
      <button class="button primary" type="submit">Check the 30-day reference</button>
      <p id="chargeNoticeResult" role="status"></p>
      <p class="dp-note">The count starts the day after dispatch. Rest days inside the 30-day period still count. Compare payment against the tax office’s ledger.</p>
      <p><a href="./legal/income-tax-ordinance-btl.pdf#page=149">Ordinance §192A</a> ·
         <a href="./legal/evidence/followup-appeal-procedure-amendment52.pdf#page=1">Enacted Amendment 52 §5</a> ·
         <a href="https://www.btl.gov.il/Laws1/00_0086_000000.pdf#page=2">Interpretation Law §10</a> ·
         <a href="https://www.btl.gov.il/Laws1/00_0032_000000.pdf#page=4">Statutory rest days</a> ·
         <a href="https://main.knesset.gov.il/About/Occasion/Pages/Independence.aspx">Independence Day</a> ·
         <a href="https://main.knesset.gov.il/Activity/Legislation/Documents/yesod4.pdf">Basic Law: The Knesset §10</a> ·
         <a href="https://www.gov.il/he/departments/dynamiccollectors/election-timeline26">2026 election date</a></p>
    </form>
  </details>`;

function bindReturnPaymentForm(panel) {
  const form = panel.querySelector('#returnPaymentForm');
  const output = panel.querySelector('#returnPaymentResult');
  const income = panel.querySelector('#returnPaymentIncome');
  const {taxpayer, recordsConfirmed} = form.elements;
  const showIncome = () => { income.disabled = income.hidden = taxpayer.value !== 'individual'; };
  showIncome();
  form.addEventListener('input', event => {
    if (event.target === taxpayer) showIncome();
    if (event.target !== recordsConfirmed) recordsConfirmed.checked = false;
    output.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = returnPaymentReference({
      ...Object.fromEntries(new FormData(form)), recordsConfirmed: recordsConfirmed.checked,
    });
    const errors = {
      'verify-records': 'Check the taxpayer and the records.',
      'review-balance': 'Enter valid tax and payment amounts.',
      'review-income': 'Check the total and qualifying income for the 75% test.',
      'review-dates': 'Check the filing date and deadline.',
    };
    if (result.status !== 'reference') {
      output.textContent = errors[result.status];
      return;
    }
    const messages = result.balance > 0
      ? [`The return shows an unpaid principal balance of ${formatAmount(result.balance)}.`]
      : ['The supplied figures show no positive balance.'];
    if (result.branch === 'individual-exception') {
      messages.push('The income figures meet the individual exception to payment at filing. Check the assessment and payment instructions for the balance.');
    } else if (result.balance > 0) {
      const law = result.branch === 'entity' ? 'Section 182(a)' : 'Section 182(b) and the payment order';
      messages.push(result.filingDate
        ? `${law} ties payment to filing on ${formatDate(result.filingDate)}.`
        : `${law} ties payment to filing.`);
      if (result.guideDate) messages.push(result.filingDate
        ? `The guide’s earlier-of-two-dates reference is ${formatDate(result.guideDate)}.`
        : `The guide uses ${formatDate(result.guideDate)} unless filing takes place earlier.`);
    }
    output.textContent = messages.join(' ');
  });
}

function bindChargeNoticeForm(panel) {
  const form = panel.querySelector('#chargeNoticeForm');
  const output = panel.querySelector('#chargeNoticeResult');
  const {dispatchConfirmed, adjustmentConfirmed, restDaysConfirmed} = form.elements;
  form.addEventListener('input', event => {
    const {name} = event.target;
    if (name === 'dispatchDate') dispatchConfirmed.checked = false;
    if (name === 'dispatchDate' || name === 'adjustedDate') adjustmentConfirmed.checked = false;
    output.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = chargeNoticePaymentReference({
      ...Object.fromEntries(new FormData(form)),
      dispatchConfirmed: dispatchConfirmed.checked, adjustmentConfirmed: adjustmentConfirmed.checked,
      restDaysConfirmed: restDaysConfirmed.checked,
    });
    if (result.status !== 'reference') {
      output.textContent = result.status === 'verify-service'
        ? 'Verify the dispatch record and that §192A applies to this charge.'
        : 'Enter a valid dispatch date.';
      return;
    }
    const messages = [`The 30th calendar day after dispatch is ${formatDate(result.calendarReference)}.`];
    const restMessage = paymentRestCalendarMessage(result);
    if (restMessage) messages.push(restMessage);
    if (result.adjustment === 'confirmed') messages.push(`The verified adjusted deadline is ${formatDate(result.reference)}.`);
    if (result.adjustment === 'unverified') messages.push('Confirm the adjusted date to use it.');
    if (result.adjustment === 'review-date') messages.push('Check the adjusted date against the dispatch date.');
    const comparisonDate = result.adjustment === 'confirmed' ? 'the verified deadline' : 'the calendar reference';
    const comparisons = {
      before: `The recorded payment date precedes ${comparisonDate}.`,
      on: `The recorded payment date is on ${comparisonDate}.`,
      after: `The recorded payment date follows ${comparisonDate}.`,
      'check-filing-date': 'Check the payment date.',
    };
    if (result.comparison) messages.push(comparisons[result.comparison]);
    output.textContent = messages.join(' ');
  });
}

function bindLateAdvanceForm(panel) {
  const form = panel.querySelector('#lateAdvanceForm');
  const output = panel.querySelector('#lateAdvanceResult');
  const dated = panel.querySelector('#lateAdvanceDated');
  const aggregate = panel.querySelector('#lateAdvanceAggregate');
  const holiday = panel.querySelector('#lateAdvanceHoliday');
  const {mode, scopeConfirmed} = form.elements;
  form.addEventListener('input', event => {
    dated.disabled = dated.hidden = mode.value === 'aggregate';
    aggregate.disabled = aggregate.hidden = mode.value !== 'aggregate';
    holiday.disabled = holiday.hidden = mode.value !== 'holiday';
    if (event.target !== scopeConfirmed) scopeConfirmed.checked = false;
    output.replaceChildren();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = lateAdvanceCalendar({...Object.fromEntries(new FormData(form)), scopeConfirmed: scopeConfirmed.checked});
    const messages = {
      'verify-scope': 'Verify the applicable timing and the assessment records.',
      'review-dates': 'Check the due date, year-end and advance payment date.',
      'review-period': 'Enter the full assessed period ending within the tax year.',
      'review-holiday-date': 'Enter a verified §175(f) date later than the original due date.',
      'review-penalty-payment': 'Check the penalty payment date against the end of the initial period.',
    };
    if (result.status !== 'calendar') {
      output.textContent = messages[result.status];
      return;
    }
    const list = document.createElement('ul');
    for (const row of result.comparisons) {
      const line = document.createElement('li');
      let text = `${formatDate(row.dueDate)} due-date reference. ${row.lateDays} elapsed days after that date.`;
      if (result.holidayDueDate) text += ` The verified §175(f) date is ${formatDate(result.holidayDueDate)}.`;
      if (row.initial) text += ` Initial period ends ${formatDate(row.initial.to)} after ${row.initial.days} elapsed days.`;
      else if (result.paidWithinHolidayDeferral) text += ' Payment was made by the adjusted deadline.';
      else text += ' The more-than-seven-day threshold was not met.';
      if (row.continuation) text += ` The separately charged penalty remained unpaid for ${row.continuation.days} more elapsed days.`;
      line.textContent = text;
      list.append(line);
    }
    output.replaceChildren(list);
  });
}

function bindUnreportedBusinessAdvance(panel) {
  const form = panel.querySelector('#unreportedBusinessAdvanceForm');
  const output = panel.querySelector('#unreportedBusinessAdvanceResult');
  const specialStart = panel.querySelector('#unreportedBusinessAdvanceStart');
  const principalLabel = panel.querySelector('#unreportedBusinessAdvancePrincipalLabel');
  const {scopeConfirmed, indicesConfirmed, periodKind, periodStart, event} = form.elements;
  const moneyCard = (label, value) => `<article><span>${label}</span><b>${ils.format(value)}</b></article>`;
  form.addEventListener('input', ({target}) => {
    specialStart.hidden = periodStart.disabled = periodKind.value !== 'special';
    principalLabel.textContent = event.value === 'start' ? 'Full amount of advances that would have been due (₪)'
      : 'Amount by which the officer could have increased the advances (₪)';
    if (['event','periodKind','periodStart','eventDate','periodEnd','principal'].includes(target.name)) scopeConfirmed.checked = false;
    if (['periodKind','periodStart','eventDate','periodEnd','midpoint','startIndex','endIndex'].includes(target.name)) indicesConfirmed.checked = false;
    output.replaceChildren();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = unreportedBusinessAdvanceReference({...Object.fromEntries(new FormData(form)),
      scopeConfirmed:scopeConfirmed.checked, indicesConfirmed:indicesConfirmed.checked});
    if (result.status !== 'reference') {
      output.textContent = {
        'verify-scope':'Confirm the legal basis, period and amount first.',
        'review-period':'Check that the start or change took place inside the selected tax year or approved special period.',
        'review-principal':'Enter the positive amount of affected advances in shekels and agorot.',
      }[result.status];
      return;
    }
    const messages = {
      'choose-midpoint':'The midpoint falls between two dates. Check which date the Tax Authority used and enter it under “Illustrate indexation and interest.”',
      'review-midpoint':'Check the entered midpoint against the dates shown.',
      'verify-indices':'Confirm the applicable CPI figures and annual rate to see a monetary illustration.',
      'review-indices':'Enter two positive index values from the same series.',
      'review-deflation':'The ending index is lower. Check the treatment of falling CPI in the actual assessment.',
      'zero-period':'The event and period end share the same date. There are zero elapsed days in the illustrated period.',
    };
    const {midpointCandidates, midpoint, days, debtTreatmentDate, amountStatus} = result;
    const chargeCards = amountStatus==='illustration' ? moneyCard('CPI adjustment',result.indexation)
      + moneyCard('Interest',result.interest) + moneyCard('Illustrated charge',result.charge) : '';
    output.innerHTML = `<div class="dp-facts">
      ${moneyCard('Affected advances',result.principal)}
      <article><span>${midpoint?'Start of the period':'Midpoint dates to check'}</span><b>${midpoint?formatDate(midpoint):midpointCandidates.map(formatDate).join(' or ')}</b></article>
      <article><span>End of period · tax debt treatment of the charge</span><b>${formatDate(debtTreatmentDate)}</b></article>
      ${chargeCards}</div>
      ${midpoint?`<p>${days} elapsed days in the selected period.</p>`:''}
      ${messages[amountStatus]?`<p>${messages[amountStatus]}</p>`:''}`;
  });
}

function bindExcessExpenseInterest(panel) {
  const form = panel.querySelector('#excessExpenseInterestForm');
  const output = panel.querySelector('#excessExpenseInterestResult');
  const {scopeConfirmed} = form.elements;
  form.addEventListener('input', event => {
    output.textContent = '';
    if (event.target !== scopeConfirmed) scopeConfirmed.checked = false;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = excessExpenseInterestReference({
      ...Object.fromEntries(new FormData(form)), scopeConfirmed: scopeConfirmed.checked,
    });
    const messages = {
      'verify-excess-expense': 'Verify that the principal qualifies and the ordinary rate applies.',
      'review-excess-dates': 'Check the tax year and payment date.',
      'review-excess-principal': 'Enter the positive qualifying principal in shekels and agorot.',
      'review-excess-cpi': 'Enter both applicable positive CPI figures from the same series.',
      'review-excess-deflation': 'The CPI fell. Verify the applicable treatment before estimating the charge.',
      'no-excess-accrual': 'The payment date leaves zero elapsed days after the end of the tax year.',
    };
    if (result.status !== 'illustration') {
      output.textContent = messages[result.status];
      return;
    }
    const {indexation, interest, total} = result.amounts;
    output.textContent = `${result.days} elapsed days from ${formatDate(result.yearEnd)} to ${formatDate(result.paymentDate)}. CPI adjustment ${ils.format(indexation)}. Interest ${ils.format(interest)}. Illustrated total ${ils.format(total)}.`;
  });
}

function bindInterestTimeline(panel) {
  const form = panel.querySelector('#assessmentInterestForm');
  const output = panel.querySelector('#assessmentInterestResult');
  const timeline = panel.querySelector('#assessmentInterestTimeline');
  form.addEventListener('input', event => {
    if (event.target.name !== 'periodsConfirmed') form.elements.periodsConfirmed.checked = false;
    output.textContent = '';
    timeline.replaceChildren();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = assessmentInterestTimeline({
      ...Object.fromEntries(new FormData(form)), periodsConfirmed: form.elements.periodsConfirmed.checked,
    });
    timeline.replaceChildren();
    const messages = {
      'verify-periods': 'Verify the dates and which periods apply to this balance.',
      'review-tax-period': 'Check the tax period end and payment date.',
      'review-special-period': `Check both dates for §${result.section ?? ''}. The period must be inside the tax-period-to-payment interval.`,
      'overlapping-special-periods': 'The appeal and payment deferral periods overlap. Verify how the overlapping dates were treated before using an interest calculation.',
    };
    if (result.status !== 'timeline') {
      output.textContent = messages[result.status];
      return;
    }
    output.textContent = result.totalDays === 0 ? 'The dates show zero elapsed days.' : `${result.totalDays} elapsed days across ${result.periods.length} date ranges.`;
    if (!result.totalDays) return;
    const list = document.createElement('ol');
    for (const period of result.periods) {
      const item = document.createElement('li');
      const label = `§${period.section} · ${formatDate(period.from)} to ${formatDate(period.to)} · ${period.days} days`;
      item.textContent = label + ' ';
      const bar = document.createElement('progress');
      bar.max = result.totalDays;
      bar.value = period.days;
      bar.setAttribute('aria-label', label);
      item.append(bar);
      list.append(item);
    }
    timeline.append(list);
  });
}

function paymentMessage(result) {
  if (result.status === 'verify-records') return 'Verify the document and matching amounts.';
  if (result.status === 'verify-challenge') return 'Confirm whether the relevant objection or appeal was filed.';
  if (result.status === 'review-amounts') return 'Check the principal amounts. An undisputed balance cannot exceed the outstanding balance.';
  if (result.status !== 'reference') return 'Enter a valid service date.';
  if (result.principal <= 0) {
    const balance = result.principal < 0 ? `Judgment overpayment of ${formatAmount(result.principal)} before interest and indexation.` : 'The supplied figures show no principal due under the selected rule.';
    return result.disputed ? `${balance} Disputed principal is ${formatAmount(result.disputed)}.` : balance;
  }
  const resultText = [`§${result.section} principal under the selected rule is ${formatAmount(result.principal)}.`];
  if (result.disputed) resultText.push(`Disputed principal is ${formatAmount(result.disputed)}.`);
  resultText.push(`The 15-day calendar reference from verified service is ${formatDate(result.timing.calendarReference)}.`);
  const restMessage = paymentRestCalendarMessage(result.timing);
  if (restMessage) resultText.push(restMessage);
  if (result.timing.adjustment === 'confirmed') resultText.push(`The separately verified payment date is ${formatDate(result.timing.reference)}.`);
  if (result.timing.adjustment === 'unverified') resultText.push('Verify the adjusted date to use it.');
  if (result.timing.adjustment === 'review-date') resultText.push('Check the adjusted date against the service date.');
  return resultText.join(' ');
}

export function bindAssessmentPaymentForm(panel) {
  bindReturnPaymentForm(panel);
  bindChargeNoticeForm(panel);
  bindLateAdvanceForm(panel);
  bindUnreportedBusinessAdvance(panel);
  bindInterestTimeline(panel);
  bindExcessExpenseInterest(panel);
  bindJudgmentRefundForm(panel);
  const form = panel.querySelector('#assessmentPaymentForm');
  const output = panel.querySelector('#assessmentPaymentResult');
  const challenge = panel.querySelector('#assessmentPaymentChallenge');
  const balance = panel.querySelector('#assessmentPaymentBalance');
  const judgment = panel.querySelector('#assessmentPaymentJudgment');
  const undisputedField = panel.querySelector('#assessmentPaymentUndisputed');
  const {documentType, challengeStatus, undisputed, recordsConfirmed, adjustmentConfirmed, restDaysConfirmed} = form.elements;
  const showFields = () => {
    const document = PAYMENT_DOCUMENTS[documentType.value];
    const isJudgment = document?.section === '185';
    challenge.disabled = challenge.hidden = !document?.challenge;
    balance.disabled = balance.hidden = !document || isJudgment;
    judgment.disabled = judgment.hidden = !isJudgment;
    undisputed.disabled = undisputedField.hidden = challenge.disabled || challengeStatus.value !== 'filed';
    panel.querySelector('#assessmentPaymentChallengeLabel').textContent = document?.challenge ?? 'Challenge';
  };
  showFields();
  form.addEventListener('input', event => {
    const name = event.target.name;
    if (name === 'documentType') challengeStatus.value = '';
    if (name === 'documentType' || name === 'challengeStatus') showFields();
    if (!['recordsConfirmed', 'adjustmentConfirmed', 'adjustedDate', 'restDaysConfirmed'].includes(name)) recordsConfirmed.checked = false;
    if (['documentType', 'serviceDate', 'adjustedDate'].includes(name)) adjustmentConfirmed.checked = false;
    output.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    output.textContent = paymentMessage(assessmentPaymentReference({
      ...data, recordsConfirmed: recordsConfirmed.checked, adjustmentConfirmed: adjustmentConfirmed.checked,
      restDaysConfirmed: restDaysConfirmed.checked,
    }));
  });
}

function bindJudgmentRefundForm(panel) {
  const form = panel.querySelector('#judgmentRefundForm');
  const output = panel.querySelector('#judgmentRefundResult');
  const confirmation = form.elements.recordsConfirmed;
  form.addEventListener('input', event => {
    if (event.target !== confirmation) confirmation.checked = false;
    output.hidden = true;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = judgmentRefundReference({...Object.fromEntries(new FormData(form)), recordsConfirmed: confirmation.checked});
    const messages = {
      'verify-records': 'Verify that the judgment and records establish the same payment and refund.',
      'review-amounts': 'Enter both principal amounts in shekels and agorot.',
      'no-overpayment': 'The recorded payment shows no overpaid principal after the judgment.',
      'review-dates': 'Check the dates. The tax payment must be on or before the judgment, and the refund on or after it.',
      'review-earlier-guidance': 'Check the rules in force before the Tax Authority’s described 1 January 2018 arrangement.',
    };
    if (result.status !== 'reference') output.textContent = messages[result.status];
    else {
      const describe = ({from, to, days}) => `${formatDate(from)} to ${formatDate(to)} · ${days} elapsed days`;
      output.innerHTML = `<p><strong>${formatAmount(result.principal)} overpaid principal.</strong> The refund came due on ${formatDate(result.dueDate)} under the entered judgment dates.</p>
        <ul><li>Income Tax Ordinance period: ${describe(result.ordinancePeriod)}</li>
        ${result.judgmentInterestPeriod ? `<li>Interest and Linkage Law period: ${describe(result.judgmentInterestPeriod)}</li>` : '<li>The refund was received by the due date.</li>'}</ul>
        ${result.includes2025Regime ? '<p>The second period includes time after Amendment 9 commenced on 1 January 2025. Check the rate, any late fees and the transition in the actual calculation.</p>' : ''}`;
    }
    output.hidden = false;
  });
}
