const sources = {
  rules: 'legal/evidence/followup-state-loan-gazette6351.pdf#page=7',
  change: 'legal/evidence/followup-state-loan-gazette7006.pdf#page=2',
  currency: 'legal/evidence/followup-state-loan-gazette5328.pdf#page=7',
  currencyChange: 'legal/evidence/followup-state-loan-gazette5885.pdf#page=6',
  bank: 'legal/evidence/followup-state-loan-gazette5108.pdf#page=5',
  bankChange: 'legal/evidence/followup-state-loan-gazette5758.pdf#page=3',
};

const listedChecks = [
  'The State issued or guaranteed the instrument on or after 8 May 2000, and it was listed on an Israeli stock exchange.',
  'I established foreign-resident status on both the acquisition and sale dates under the regulation’s definition.',
  'The instrument was outside the holder’s Israeli permanent establishment. The payment was neither business income under §2(1) nor substitute interest for lending the security.',
];

const paths = {
  listed: {
    title: 'Listed state loan · ordinary rules',
    note: 'For interest, issue discount or indexation differences paid from 7 July 2011. Measure maturity from issue to contractual redemption.',
    checks: [...listedChecks, 'The contractual term was strictly more than 13 full months. A term of exactly 13 months falls outside this route.'],
    source: sources.rules,
  },
  original: {
    title: 'Listed state loan · 2004 to 6 July 2011',
    note: 'The original 2004 regulations did not impose a maturity threshold. For a qualifying short-term holding paid from 7 July 2011, use the transition route.',
    checks: [...listedChecks, 'The interest, issue discount or indexation was paid from 1 January 2004 through 6 July 2011.'],
    source: sources.rules,
  },
  transition: {
    title: 'Listed short-term loan · 2011 transition',
    note: 'Regulation 3 preserves a proportional share for qualifying instruments acquired before the 7 July 2011 commencement and with a term of up to 13 full months.',
    checks: [...listedChecks, 'The instrument was acquired before 7 July 2011, met the transition conditions, had a term of 13 full months or less, and the payment under review was on or after commencement.'],
    source: sources.change,
  },
  currency: {
    title: 'Foreign-currency loan or deposit with the State',
    note: 'The amended 1991 order covers interest and indexation. Its 1998 amendment applies to income produced after commencement, with a saving for a loan received by an Israeli resident before commencement. Check the contract and the original text in historical cases.',
    checks: ['The State received the loan or deposit in foreign currency from a foreign resident.', 'The State paid the interest or indexation differences.', 'The recipient is a foreign resident or was a foreign resident when providing the loan. I verified the applicable version of the order.'],
    source: sources.currencyChange,
  },
  bank: {
    title: 'Named Industrial Development Bank loan',
    note: 'The 1988 order covers interest and indexation paid to the named bank on its defined loan. The 1996 amendment added the higher of CPI or dollar linkage from 1 October 1987.',
    checks: ['The recipient and loan match the definition in §1 of the 1988 order as amended.', 'The receipt is interest or indexation on that specific loan, within the order’s application period.'],
    source: sources.bankChange,
  },
};

export function stateLoanTransitionShare(amount, protectedPeriod, totalPeriod) {
  if (!Number.isFinite(amount) || amount < 0 || amount > 1e12 || !Number.isSafeInteger(protectedPeriod) || !Number.isSafeInteger(totalPeriod) || protectedPeriod < 0 || totalPeriod < 1 || protectedPeriod > totalPeriod) {
    throw new RangeError('Enter a nonnegative payment and valid, consistently measured day counts. The protected period cannot exceed the full period.');
  }
  const ratio = protectedPeriod / totalPeriod;
  const exempt = amount * ratio;
  return { ratio, exempt, remainder: amount - exempt };
}

export function bindStateLoanWorkspace() {
  const panel = document.createElement('details');
  panel.id = 'invest-state-loans';
  panel.className = 'explainer dp-workspace';
  panel.innerHTML = `
    <summary><strong id="stateLoanTitle" tabindex="-1">State-loan interest and exemptions · מילווה מדינה</strong><span>＋</span></summary>
    <div class="finance-body">
      <div class="finance-hero"><div><span class="eyebrow">SECTION 15</span><h3>Which instrument pays the interest?</h3><p>Start with the bond terms or the loan contract. Then check the recipient, the kind of payment and the dates that matter for that instrument.</p></div><div class="finance-equation"><span><b>Issued or guaranteed by the State</b><small>Listed-loan regulations use an issue-date and maturity test</small></span><span><b>Borrowed directly by the State</b><small>The foreign-currency order has its own conditions</small></span></div></div>
      <section class="finance-box">
        <label for="stateLoanPath">Choose a route</label><select id="stateLoanPath">${Object.entries(paths).map(([key, rule]) => `<option value="${key}">${rule.title}</option>`).join('')}</select>
        <p id="stateLoanNote"></p>
        <form>
          <div id="stateLoanChecks"></div>
          <div id="stateLoanPeriods" hidden>
            <h4>Calculate the share protected by the transition</h4>
            <p>Use the verified period from acquisition to 6 July 2011 and the verified period from acquisition to the actual payment. Enter both day counts on the same basis. Use one payment at a time.</p>
            <div class="finance-two">
              <div><label for="stateLoanAmount">Interest, discount or indexation payment · ₪</label><input id="stateLoanAmount" type="number" min="0" max="1000000000000" step="0.01"></div>
              <div><label for="stateLoanProtected">Days from acquisition to 6 July 2011</label><input id="stateLoanProtected" type="number" min="0" step="1"></div>
              <div><label for="stateLoanTotal">Days from acquisition to payment</label><input id="stateLoanTotal" type="number" min="1" step="1"></div>
            </div>
            <p class="field-help">The worksheet multiplies the payment by the first period divided by the second. The remaining portion may need a separate tax review.</p>
            <button type="submit" class="primary">Calculate protected share</button>
          </div>
          <div class="finance-output"><p role="status"></p><div id="stateLoanResult" hidden></div><a id="stateLoanSource" target="_blank" rel="noopener">Read the selected rule ↗</a></div>
        </form>
      </section>
      <details class="finance-sources"><summary>Gazette sources and withholding</summary><ul>
        <li><a href="#ordinance/${encodeURIComponent('סעיף_15')}">Read Ordinance §15</a></li>
        <li><a href="${sources.rules}" target="_blank" rel="noopener">2004 listed-loan regulations, pp. 183–184 ↗</a> and <a href="${sources.change}" target="_blank" rel="noopener">2011 amendment and transition, p. 1058 ↗</a></li>
        <li><a href="${sources.currency}" target="_blank" rel="noopener">1991 currency order, p. 475 ↗</a> and <a href="${sources.currencyChange}" target="_blank" rel="noopener">1998 amendment, p. 486 ↗</a></li>
        <li><a href="${sources.bank}" target="_blank" rel="noopener">1988 bank loan order, p. 825 ↗</a> and <a href="${sources.bankChange}" target="_blank" rel="noopener">1996 amendment, p. 957 ↗</a></li>
        <li><a href="https://www.btl.gov.il/Laws1/02_0103_100269.pdf" target="_blank" rel="noopener">Interest withholding regulations, regulation 5(c) ↗</a></li>
      </ul><p>Capital gains on a sale, §9(15), treaty treatment and the payer’s withholding decision have separate rules. Check the actual year and any issue-specific instrument.</p></details>
    </div>`;
  document.getElementById('invest-interest').after(panel);
  const get = id => panel.querySelector('#stateLoan' + id);
  const form = panel.querySelector('form');
  const status = panel.querySelector('[role="status"]');
  const amount = new Intl.NumberFormat('en-IL', { style: 'currency', currency: 'ILS' });
  const percent = new Intl.NumberFormat('en-IL', { style: 'percent', maximumFractionDigits: 4 });
  const complete = () => [...get('Checks').querySelectorAll('input')].every(input => input.checked);
  function clearResult() {
    get('Result').hidden = true;
    get('Result').replaceChildren();
    status.textContent = complete() ? 'All listed checks marked. Confirm the applicable instrument and dates for your payment.' : 'Review the listed conditions against your records.';
  }
  function showRoute() {
    const key = get('Path').value;
    const rule = paths[key];
    form.reset();
    get('Note').textContent = rule.note;
    get('Checks').innerHTML = rule.checks.map(text => `<label class="check"><input type="checkbox"><span>${text}</span></label>`).join('');
    get('Periods').hidden = key !== 'transition';
    get('Source').href = rule.source;
    clearResult();
  }
  get('Path').addEventListener('input', showRoute);
  form.addEventListener('input', clearResult);
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearResult();
    if (get('Path').value !== 'transition' || !complete()) return;
    try {
      const output = stateLoanTransitionShare(get('Amount').valueAsNumber, get('Protected').valueAsNumber, get('Total').valueAsNumber);
      get('Result').innerHTML = `<p><strong>${amount.format(output.exempt)}</strong> protected by the transition (${percent.format(output.ratio)})</p><meter min="0" max="1" value="${output.ratio}" aria-label="Protected share of the payment"></meter><p>${amount.format(output.remainder)} outside this transition exemption</p>`;
      get('Result').hidden = false;
      status.textContent = 'Allocation of the supplied payment';
    } catch (error) {
      status.textContent = error.message;
    }
  });
  showRoute();
}
