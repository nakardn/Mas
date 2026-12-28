import {legacyIndexedDeposit} from './legacy-deposit-exemption.mjs';

const evidence = './legal/evidence/followup-deposit-history-';
const money = new Intl.NumberFormat('en-IL', {style:'currency', currency:'ILS'});

export function bindLegacyDepositExemption() {
  const panel = document.createElement('details');
  panel.id = 'legacyDepositExemption';
  panel.className = 'explainer dp-workspace lp-workspace';
  panel.innerHTML = `
    <summary><strong id="legacyDepositTitle" tabindex="-1">Historical deposit exemptions · פטור לפיקדונות ישנים</strong><span>＋</span></summary>
    <div class="method">
      <span class="eyebrow">§§15א AND 16ב · HISTORICAL DEPOSITS</span>
      <h3>Calculate the indexed addition under the 1995 rules</h3>
      <p>The regulations covered an Israeli-currency bank deposit linked to CPI for at least 31 days under a plan approved by the Governor of the Bank of Israel. The exemption covered the defined addition for an individual or mutual fund. An individual’s deposit that had to be recorded in business books, or addition that was business income, fell outside that exemption.</p>
      <div class="dp-layout">
        <form id="legacyDepositForm">
          <div class="dp-grid">
            <label>Deposit opened<input name="opened" type="date" required></label>
            <label>Payment date<input name="paid" type="date" required></label>
            <label>Verified deposit term in days<input name="termDays" type="number" min="31" step="1" required></label>
            <label>Principal (₪)<input name="principal" type="number" min="0.01" step="0.01" required></label>
            <label>Index on deposit date<input name="openingIndex" type="number" min="0.0001" step="any" required></label>
            <label>Index preceding the one at term end<input name="finalReferenceIndex" type="number" min="0.0001" step="any" required></label>
          </div>
          <label class="check"><input type="checkbox" name="verified"><span>I’m using verified historical inputs or assuming the qualifying conditions for an example.</span></label>
          <div class="form-actions">
            <button class="button primary" type="submit">Calculate indexed addition</button>
            <button class="button secondary" id="legacyDepositExample" type="button">Load an example</button>
          </div>
        </form>
        <div class="dp-output">
          <h4>Use the two indices named in the regulations</h4>
          <p>Multiply principal by the ratio of the preceding index at term end to the opening index, then subtract principal. Use indices on the same scale.</p>
          <p id="legacyDepositResult" role="status"></p>
          <p class="dp-note">This illustration covers deposits opened on or after 1 March 1995 and paid before 1 January 2003. The 35% historical ceiling for interest was a separate rule. Later payments require the contract and accrual history.</p>
          <p><a href="#investments/interest/history">Review old deposits that paid after the reform</a></p>
        </div>
      </div>
      <details>
        <summary>Compare the historical instruments</summary>
        <ul>
          <li>The 1985 rule covered interest on a named special foreign-currency deposit held for at least one year. <a href="${evidence}gazette4864.pdf#page=2">Read the 1985 rule</a>.</li>
          <li>The 1995 rules separately defined the CPI-linked addition and a ceiling for interest. Gazette 6214 repealed both named deposit instruments from 1 January 2003. <a href="${evidence}gazette5674.pdf#page=3">Read the 1995 rules</a> · <a href="${evidence}gazette6214.pdf#page=12">Read the repeal</a>.</li>
          <li>The 1988 order mentioned in the §15א annotation cites §16(4) in its preamble. It concerns interest on specified approved foreign-currency loans from nonresidents. <a href="${evidence}gazette5131.pdf#page=2">Read the foreign-loan order</a>.</li>
        </ul>
      </details>
    </div>`;
  document.getElementById('depositHistory').insertAdjacentElement('afterend', panel);
  const form = panel.querySelector('#legacyDepositForm');
  const result = panel.querySelector('#legacyDepositResult');
  form.addEventListener('input', () => { result.textContent = ''; });
  form.querySelector('#legacyDepositExample').addEventListener('click', () => {
    const example = {opened:'2000-03-01',paid:'2000-09-01',termDays:'184',principal:'10000',openingIndex:'100',finalReferenceIndex:'104'};
    for (const [name, value] of Object.entries(example)) form.elements.namedItem(name).value = value;
    form.elements.namedItem('verified').checked = true;
    result.textContent = 'Example loaded with assumed historical conditions.';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const value = legacyIndexedDeposit({
      opened:fields.get('opened'), paid:fields.get('paid'), termDays:Number(fields.get('termDays')),
      principal:Number(fields.get('principal')), openingIndex:Number(fields.get('openingIndex')),
      finalReferenceIndex:Number(fields.get('finalReferenceIndex')), verified:fields.has('verified'),
    });
    if (!value) {
      result.textContent = 'Check the date range, deposit term, index values and qualifying conditions.';
      return;
    }
    result.textContent = value.addition > 0
      ? `The historical indexed addition is ${money.format(value.addition)}.`
      : `The formula gives ${money.format(value.addition)}. The illustration shows no positive addition.`;
  });
}
