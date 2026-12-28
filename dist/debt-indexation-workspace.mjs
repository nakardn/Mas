import {shareholderIndexationCeiling} from './debt-indexation.mjs';

const evidence = './legal/evidence/followup-debt-indexation-';
const money = new Intl.NumberFormat('en-IL', {style:'currency', currency:'ILS'});
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const routes = [
  ['Planning damage to real estate', '§2(1)', 'Keep the decision and payment breakdown for damage by a plan under §197 of the Planning and Building Law. Verify the indexation accrual period.'],
  ['Sale of a private asset', '§2(2)', 'Check the order’s definition of asset. It excludes business and professional assets and property whose sale profit could be taxed under Part B, Chapter One.'],
  ['Refund of a private overpayment', '§2(3)', 'Keep the bill, proof of overpayment and refund breakdown. The order requires good faith and proof to the assessing officer that there was no special relationship with the payer.'],
  ['Compensation or settlement of a claim', '§2(4)', 'Identify the legal basis and the underlying compensation, claim or waiver amount. The underlying amount must be exempt or outside the recipient’s income.'],
  ['Cancelled asset purchase', '§2(5)', 'Keep the contract, cancellation and refund records. The assessing officer must be satisfied that the sale was cancelled and both the transaction and cancellation were in good faith. A qualifying real-estate tax cancellation decision is evidence of cancellation.'],
  ['Loan between individuals', '§2(6)', 'Check that the loan was outside the lender’s business and books. The order requires written confirmation from the assessing officer about the borrower’s expense and asset-cost treatment. The 2025 guide discusses an affidavit if the borrower has no tax file. Check that filing route for the case.'],
  ['Payment from an institution or court', '§2(7)', 'Check the National Insurance, approved-body or specified court-deposit route. Keep the payment record and evidence that the underlying nonbusiness amount is exempt or outside income.'],
  ['Agricultural cooperative balance', '§2(8)', 'Read the cooperative membership, books and approval conditions. The rule uses the positive monthly difference after relevant deductible-indexation debit balances, including relevant balances outside the cooperative. The 2008 amendment changed the opening eligibility wording.'],
  ['Returned retirement-home deposit', '§2(9)', 'Check the facility and deposit definitions and the return route. The order distinguishes departure after residence, waiver of admission with age and waiting or immediate redeposit conditions, and return to an heir. A qualifying joint deposit can use a spouse age rule.'],
];

export function bindDebtIndexationWorkspace() {
  const panel = document.createElement('details');
  panel.id = 'debtIndexationWorkspace';
  panel.className = 'explainer dp-workspace lp-workspace';
  panel.innerHTML = `
    <summary><strong id="debtIndexationTitle" tabindex="-1">Indexation on debts and claims · פטור להפרשי הצמדה</strong><span>＋</span></summary>
    <div class="method">
      <span class="eyebrow">§16ב · DEBTS, CLAIMS AND CREDIT BALANCES</span>
      <h3>Check why you received the adjustment</h3>
      <p>Section 16ב lets the Finance Minister exempt indexation on specified debts or claims. Its definition can include interest within the CPI limit. The 1984 order applies to individuals whose indexation is outside business or professional income. Start with the payment breakdown and the rule for the underlying amount.</p>
      <div class="dp-layout">
        <div><label>Payment type under the 1984 order<select id="debtIndexationRoute"><option value="">Choose a payment type</option>${routes.map(([label],i) => `<option value="${i}">${label}</option>`).join('')}</select></label></div>
        <div class="dp-output" id="debtIndexationRouteResult" aria-live="polite"></div>
      </div>
      <p><a href="${evidence}gazette4620.pdf#page=4">Original 1984 order</a> · <a href="${evidence}gazette5055.pdf#page=2">Retirement-home deposit amendment</a> · <a href="${evidence}gazette6676.pdf#page=6">Cooperative amendment</a> · <a href="${evidence}guide2025.pdf#page=55">Tax Authority 2025 filing guide</a></p>
      <section class="dp-output" aria-labelledby="shareholderIndexationTitle">
        <h4 id="shareholderIndexationTitle">Calculate the shareholder ceiling</h4>
        <p>Under the 1998 regulations, multiply the first month’s balance and each later signed change by the CPI increase from the start of that month to year-end, then add the results. Enter independently verified lowest daily credit balances for a calendar year. Use zero when the lowest balance was zero or in debit. Exclude qualifying ordinary customer or supplier balances when establishing the inputs.</p>
        <p>Enter each verified CPI increase as a percentage, such as 3 for 3%. This worksheet covers nonnegative CPI changes. Before claiming an exemption, check the debit-month interest tax, early payment or posting restriction and the accountant’s certification.</p>
        <form id="shareholderIndexationForm">
          <button class="button secondary" type="button" id="shareholderIndexationExample">Load an example</button>
          ${months.map((month,i) => `<fieldset><legend>${month}</legend><div class="dp-grid">
            <label>Lowest credit balance (₪)<input aria-label="${month} lowest credit balance" name="balance${i}" type="text" inputmode="decimal" pattern="[0-9]{1,9}([.][0-9]{1,2})?" required></label>
            <label>CPI rise to year-end (%)<input aria-label="${month} CPI rise to year-end" name="cpi${i}" type="text" inputmode="decimal" pattern="[0-9]{1,3}([.][0-9]{1,4})?" required></label>
          </div></fieldset>`).join('')}
          <button class="button primary" type="submit">Calculate ceiling</button>
          <p id="shareholderIndexationResult" role="status"></p>
          <ul id="shareholderIndexationBreakdown" aria-label="Monthly contributions to the ceiling" hidden></ul>
        </form>
        <p><a href="${evidence}gazette5917.pdf#page=3">Read the 1998 regulations and transition</a></p>
      </section>
    </div>`;
  document.getElementById('indexationWorkspace').insertAdjacentElement('afterend', panel);
  const routeSelect = panel.querySelector('#debtIndexationRoute');
  const routeResult = panel.querySelector('#debtIndexationRouteResult');
  function renderRoute() {
    const route = routes[routeSelect.value];
    routeResult.textContent = route ? `${route[1]} · ${route[2]}` : 'Choose a payment type to see the conditions and records to check.';
  }
  routeSelect.addEventListener('change', renderRoute);
  renderRoute();
  const form = panel.querySelector('#shareholderIndexationForm');
  const result = panel.querySelector('#shareholderIndexationResult');
  const breakdown = panel.querySelector('#shareholderIndexationBreakdown');
  form.addEventListener('input', () => {
    result.textContent = '';
    breakdown.hidden = true;
  });
  form.querySelector('#shareholderIndexationExample').addEventListener('click', () => {
    months.forEach((_, i) => {
      form.elements.namedItem('balance'+i).value = ['100000','120000'][i] ?? '90000';
      form.elements.namedItem('cpi'+i).value = ['3','2','1'][i] ?? '0';
    });
    breakdown.hidden = true;
    result.textContent = 'Example loaded. Calculate to see how the increase and decrease affect the ceiling.';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const value = shareholderIndexationCeiling(months.map((_,i) => ({balance:data.get('balance'+i), cpiRise:data.get('cpi'+i)})));
    result.textContent = !value ? 'Check each balance and CPI entry.' : value.total > 0
      ? `The calculated ceiling is ${money.format(value.total)}. Check the other conditions before claiming any amount.`
      : `The formula gives ${money.format(value.total)}. There is no positive ceiling in this calculation.`;
    const items = (value?.rows ?? []).flatMap((row,i) => {
      if (row.contribution === 0) return [];
      const item = document.createElement('li');
      item.textContent = `${months[i]} · ${money.format(row.change)} × ${data.get('cpi'+i)}% = ${money.format(row.contribution)}`;
      return [item];
    });
    breakdown.replaceChildren(...items);
    breakdown.hidden = items.length === 0;
  });
}
