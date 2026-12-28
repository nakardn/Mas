const evidence = './legal/evidence/followup-ruling-fee-';
const greenLane = 'https://www.gov.il/he/service/pre-ruling-green-lane-tax';
const rulingSummaries = 'https://www.gov.il/he/service/finding-extract-from-preliminary-taxation-decision';
const originalFeePower = './legal/evidence/amendment-147.pdf#page=42';
const comptrollerReport = 'https://library.mevaker.gov.il/sites/DigitalLibrary/Documents/2017-68a-201-Mikdami.pdf';
const mergerRegulation = [evidence + 'merger.pdf#page=2', 'Read the original merger fee regulations'];
const transferRegulation = [evidence + 'transfer.pdf#page=6', 'Read the asset-transfer and share-exchange fee regulations'];
const mergerNotice2003 = evidence + 'merger2003.pdf#page=7';
const mergerSchedule2003 = {threshold: 3516700, reducedFee: 8790, ordinaryFee: 17600};
const formatIls = new Intl.NumberFormat('en-IL', {style: 'currency', currency: 'ILS'});

export function mergerFeeTier({turnover, threshold, reducedFee, ordinaryFee, verified} = {}) {
  if (verified !== true) throw new RangeError('Confirm the schedule and the combined prior-year turnover.');
  for (const value of [turnover, threshold, reducedFee, ordinaryFee]) {
    if (!Number.isFinite(value) || value < 0 || value > 1e12 || value !== Math.round(value * 100) / 100) {
      throw new RangeError('Enter each amount in shekels, with up to two decimal places.');
    }
  }
  if (threshold === 0 || reducedFee === 0 || reducedFee >= ordinaryFee) {
    throw new RangeError('Check the schedule. The threshold and both fees must be positive, and the reduced fee must be lower.');
  }
  const eligibleForReducedTier = turnover <= threshold;
  return {eligibleForReducedTier, fee: eligibleForReducedTier ? reducedFee : ordinaryFee};
}

export const RULING_FEE_ROUTES = [
  {
    id: 'general',
    label: 'General advance tax ruling',
    title: 'Check whether a fee has been prescribed',
    summary: 'Section 158ה authorizes the Finance Minister to set a fee with Finance Committee approval. The State Comptroller in 2017 and the Tax Authority in 2018 both reported that this general power had yet to be used. The amount for a current request still needs verification.',
    check: 'Ask the Tax Authority for the applicable rule and payment instructions for your request. If a fee applies, §158ד(c) calls for proof of payment with the application.',
    links: [[originalFeePower, 'Read §158ה as enacted in Amendment 147'], [evidence + 'circular.pdf#page=13', 'Read Circular 16/2018, section 5.2'], [comptrollerReport, 'Read the 2017 State Comptroller report, printed pp. 118–119'], [greenLane, 'Find official forms for specific Green Lane requests']],
  },
  {
    id: 'merger',
    label: 'Advance merger approval',
    title: 'Check the advance merger fee tier',
    summary: 'Compare combined prior-year turnover with the cutoff from a verified schedule under §103ט(b) and the merger fee regulations. The standard Form 103 service requires a paid voucher. Form 983 also cites the merger regulations for its specific share-swap merger.',
    check: 'Verify the current fee tier using the companies’ combined turnover in the tax year before the request. For Form 103, generate the voucher in the Tax Authority’s rulings system, pay online or at the post office, then upload the paid voucher with the form and required documents.',
    links: [['https://www.gov.il/he/service/itc103', 'Open the official Form 103 service'], [evidence + 'form983.pdf#page=13', 'Read Form 983’s fee declaration'], mergerRegulation],
  },
  {
    id: 'transfer',
    label: 'Advance asset-transfer approval',
    title: 'Use the asset-transfer fee rules',
    summary: 'Section 104ז(d) governs the fee for a request for approval under the asset-transfer chapter. Regulation 1(a) of the 2003 fee regulations gives the ordinary amount for the covered request. Form 982 cites that framework for its particular foreign-company transfer.',
    check: 'Confirm the exact approval route and current indexed amount. For advance approval through the Form 1512 service, submit the request and pay in the Tax Authority’s rulings system. The service lists Form 1513 for approval of a transfer between sister companies.',
    links: [['https://www.gov.il/he/service/itc1512', 'Read the Tax Authority’s advance approval and payment instructions'], [evidence + 'form982.pdf#page=7', 'Read Form 982’s fee declaration'], transferRegulation],
  },
  {
    id: 'share-exchange',
    label: 'Share exchange under §104ח',
    title: 'Check the separate share-exchange amount',
    summary: 'Regulation 1(b) of the 2003 regulations specifies a separate amount for a §104ח share-exchange application. A merger by exchange of shares under §103כ has its own approval route.',
    check: 'The Tax Authority lists Form 914 for the specified §104ח exchange of private-company shares for listed-company shares. Match the form to your transaction and confirm the current indexed amount and voucher for that route.',
    links: [[greenLane, 'Find the official Green Lane forms'], transferRegulation],
  },
  {
    id: 'demerger',
    label: 'Advance demerger approval',
    title: 'Check whether the demerger form asks for a voucher',
    summary: 'The captured Forms 984 and 984א for specified advance approval requests refer to the demerger application rules and the merger fee regulations.',
    check: 'Confirm whether the actual transaction uses advance approval or a reporting route. If the advance form applies, verify the current fee and keep the paid voucher with the application.',
    links: [[evidence + 'form984.pdf#page=9', 'Read Form 984’s fee declaration'], [evidence + 'form984a.pdf#page=9', 'Read Form 984א’s fee declaration'], mergerRegulation],
  },
  {
    id: 'notice',
    label: 'Reporting an asset transfer on Form 1512',
    title: 'File the transfer notice with the assessing officer',
    summary: 'The Tax Authority’s Form 1512 service lists a fee when an advance approval request is made. It directs a notice of the facts supporting the exemption to the assessing officer.',
    check: 'Check which notice and attachments apply, including Form 1512ד where relevant. If the transaction also calls for advance approval, file that application through the rulings system and verify its fee separately.',
    links: [['https://www.gov.il/he/service/itc1512', 'Open the official Form 1512 service'], ['#year-end/restructuring/asset', 'Review the asset-transfer workflow'], ['#year-end/ruling-fee/transfer', 'Check the advance approval and fee steps']],
  },
];

export function selectRulingFeeRoute(id) {
  const route = RULING_FEE_ROUTES.find(entry => entry.id === id);
  if (!route) return;
  const select = document.getElementById('rulingFeeRoute');
  select.value = route.id;
  select.dispatchEvent(new Event('change'));
}

export function bindRulingFeeWorkspace() {
  const panel = document.createElement('details');
  panel.id = 'rulingFeeWorkspace';
  panel.className = 'explainer dp-workspace lp-workspace';
  panel.innerHTML = `
    <summary><strong id="rulingFeeTitle" tabindex="-1">Advance tax ruling fees · אגרת בקשה להחלטת מיסוי</strong><span>＋</span></summary>
    <div class="method">
      <span class="eyebrow">§158ה · REQUESTING A TAX RULING</span>
      <h3>Find the fee rule for your request</h3>
      <p>A tax ruling is the Tax Authority’s decision about the tax treatment of a particular transaction or situation. The fee rules depend on the type of request. Start with the section and form on your application.</p>
      <p>Looking for a past decision? The Tax Authority offers a free search of selected summaries. Each summary may omit conditions or facts that mattered in the original case. <a href="${rulingSummaries}">Search published tax rulings</a>.</p>
      <div class="dp-layout">
        <div>
          <label>Application type<select id="rulingFeeRoute">
            <option value="">Choose the route on your form</option>
            ${RULING_FEE_ROUTES.map(({id, label}) => `<option value="${id}">${label}</option>`).join('')}
          </select></label>
          <p class="dp-note">The rules and forms are linked below each route. Confirm current indexed amounts with the Tax Authority before paying.</p>
        </div>
        <div class="dp-output" id="rulingFeeResult" aria-live="polite"></div>
      </div>
      <form id="mergerFeeCheck" hidden>
        <h4>Check the merger fee tier</h4>
        <p>Compare the companies’ combined turnover in the tax year before the request with the turnover threshold from the applicable fee schedule.</p>
        <label for="mergerFeeSchedule">Schedule to use</label>
        <select id="mergerFeeSchedule" name="schedule">
          <option value="verified">Enter a verified schedule</option>
          <option value="historical">Explore the January 2003 Gazette example</option>
        </select>
        <div class="dp-layout">
          <label>Combined prior-year turnover (₪)<input type="number" name="turnover" min="0" max="1000000000000" step="0.01" required></label>
          <fieldset>
            <legend>Amounts from the applicable schedule</legend>
            <label>Turnover threshold (₪)<input type="number" name="threshold" min="0.01" max="1000000000000" step="0.01" required></label>
            <label>Reduced fee (₪)<input type="number" name="reducedFee" min="0.01" max="1000000000000" step="0.01" required></label>
            <label>Ordinary fee (₪)<input type="number" name="ordinaryFee" min="0.01" max="1000000000000" step="0.01" required></label>
          </fieldset>
        </div>
        <p data-merger-historical hidden><a href="${mergerNotice2003}">Read the January 2003 Gazette notice</a>. This schedule is for the historical example.</p>
        <label class="check"><input type="checkbox" name="verified" required><span data-merger-confirm></span></label>
        <button type="submit" class="button secondary">Compare turnover with the threshold</button>
        <p data-merger-result role="status"></p>
      </form>
      <p><a href="#year-end/procedure/ruling">Return to tax-ruling preparation</a></p>
      <details>
        <summary>How the published fees change over time</summary>
        <p>The merger regulations refer to the November CPI comparison. The asset-transfer and share-exchange regulations use March. Both provide for an increase from January when the specified index rises, rounding to the nearest ₪10 and publication in the Gazette.</p>
        <p>The 2003 merger notice lists ₪17,600 for the ordinary fee and ₪8,790 when the companies’ combined prior-year turnover was at most ₪3,516,700. <a href="${evidence}merger2003.pdf#page=7">Read the 2003 Gazette notice</a>.</p>
        <table>
          <caption>Selected historical asset-transfer and share-exchange fees</caption>
          <thead><tr><th scope="col">Effective from</th><th scope="col">Asset-transfer approval</th><th scope="col">§104ח share exchange</th></tr></thead>
          <tbody>
            <tr><th scope="row"><a href="https://olaw.org.il/takanot/takanot-6544.pdf#page=14">1 January 2007</a></th><td>₪9,110</td><td>₪18,240</td></tr>
            <tr><th scope="row"><a href="${evidence}transfer2010.pdf#page=4">1 January 2010</a></th><td>₪9,690</td><td>₪19,420</td></tr>
          </tbody>
        </table>
        <p>For a new application, confirm the current indexed amount for the exact route with the Tax Authority.</p>
      </details>
    </div>`;
  document.getElementById('appealProcedureWorkspace').insertAdjacentElement('afterend', panel);
  const select = panel.querySelector('#rulingFeeRoute');
  const result = panel.querySelector('#rulingFeeResult');
  const mergerCheck = panel.querySelector('#mergerFeeCheck');
  const fields = mergerCheck.elements;
  const tier = mergerCheck.querySelector('[data-merger-result]');
  const confirm = mergerCheck.querySelector('[data-merger-confirm]');
  const historical = mergerCheck.querySelector('[data-merger-historical]');
  function syncMergerSchedule() {
    const example = fields.schedule.value === 'historical';
    historical.hidden = !example;
    for (const [name, value] of Object.entries(mergerSchedule2003)) {
      fields[name].readOnly = example;
      fields[name].value = example ? String(value) : '';
    }
    confirm.textContent = example
      ? 'I’m comparing turnover under the historical January 2003 schedule.'
      : 'I verified the applicable schedule for the request and the companies’ combined prior-year turnover.';
  }
  function render() {
    const route = RULING_FEE_ROUTES.find(entry => entry.id === select.value);
    mergerCheck.hidden = route?.id !== 'merger';
    result.innerHTML = route
      ? `<h4>${route.title}</h4><p>${route.summary}</p><p>${route.check}</p><ul>${route.links.map(([url, label]) => `<li><a href="${url}">${label}</a></li>`).join('')}</ul>`
      : '<p>Choose an application type to see the rule, supporting form and payment checks.</p>';
  }
  mergerCheck.addEventListener('input', event => {
    if (event.target === fields.schedule) syncMergerSchedule();
    if (event.target !== fields.verified) fields.verified.checked = false;
    tier.textContent = '';
  });
  mergerCheck.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const {fee, eligibleForReducedTier} = mergerFeeTier({
        turnover: fields.turnover.valueAsNumber,
        threshold: fields.threshold.valueAsNumber,
        reducedFee: fields.reducedFee.valueAsNumber,
        ordinaryFee: fields.ordinaryFee.valueAsNumber,
        verified: fields.verified.checked,
      });
      const schedule = fields.schedule.value === 'historical' ? 'January 2003 example' : 'Entered schedule';
      const feeTier = eligibleForReducedTier ? 'The turnover is at or below the threshold.' : 'The turnover exceeds the threshold.';
      tier.textContent = `${schedule} · ${formatIls.format(fee)}. ${feeTier}`;
    } catch (error) {
      tier.textContent = error.message;
    }
  });
  select.addEventListener('change', render);
  syncMergerSchedule();
  render();
}
