import {companyIncomeDirection} from './company-income-direction.mjs';

const money = new Intl.NumberFormat('en-IL', {style: 'currency', currency: 'ILS'});
const percent = new Intl.NumberFormat('en-IL', {style: 'percent', maximumFractionDigits: 6});

export function bindCompanyIncomeDirection() {
  const panel = document.createElement('details');
  panel.className = 'explainer dp-workspace';
  panel.id = 'companyIncomeDirection';
  panel.innerHTML = `
    <summary><strong id="companyIncomeDirectionTitle" tabindex="-1">Foreign-managed company income · הכנסות חברה בשליטה מחוץ לישראל</strong><span>＋</span></summary>
    <div class="method">
      <span class="eyebrow">§14א · COMPANY-SPECIFIC DECISION</span>
      <h3>Check the income covered by the decision</h3>
      <p>A company whose business and management are controlled outside Israel can request a decision for foreign-source income it received in Israel. The section lets the Minister of Finance set a rate of up to 15% on that income or grant an exemption in special cases.</p>
      <div class="dp-layout">
        <form id="companyDirectionForm">
          <label>What does the decision say?
            <select name="decision">
              <option value="">No decision available · prepare the evidence</option>
              <option value="rate">A rate was set for the covered income</option>
              <option value="exemption">An exemption was granted for the covered income</option>
            </select>
          </label>
          <fieldset id="companyDirectionFields" hidden disabled>
            <legend>Scope of the decision</legend>
            <div class="dp-grid">
              <label>Covered income (₪)<input name="coveredIncome" type="number" min="0" step="any" required></label>
              <label id="companyDirectionRate">Percentage in the decision<input name="approvedPercent" type="number" min="0" max="15" step="any" required></label>
            </div>
            <label class="check"><input name="verified" type="checkbox" required><span>I checked that the decision applies to this company, income, period and amount and that its conditions are met, or I’m using the example.</span></label>
            <button class="button primary" type="submit">Calculate covered tax</button>
          </fieldset>
          <div class="form-actions"><button class="button secondary" id="companyDirectionExample" type="button">Load an example</button></div>
        </form>
        <div class="dp-output">
          <h4>Use the rate written in the decision</h4>
          <p>15% is the statutory ceiling. The amount shown covers only the income you entered under the decision. Other income, credits, withholding and the company’s final tax require separate review.</p>
          <p id="companyDirectionResult" role="status"></p>
        </div>
      </div>
      <details id="companyDirectionEvidence" open>
        <summary>Records to prepare</summary>
        <ul>
          <li><strong>Control and management.</strong> Record who made material business decisions, where they made them and what records show how the decisions were carried out. Keep incorporation details and formal minutes alongside the evidence of actual decision-making.</li>
          <li><strong>Income and receipt.</strong> Identify how and where the income arose, the amount received in Israel and the records that connect the two.</li>
          <li><strong>Company request and actual decision.</strong> Keep the submission and any decision, including the issuer’s authority, the income and periods covered, rate or exemption, and any later changes. A pending request still needs a decision.</li>
        </ul>
        <p><a href="./legal/income-tax-ordinance-btl.pdf#page=33">Read §14א</a> · <a href="./legal/evidence/followup-company-income-direction-gazette905.pdf#page=7">Read the 1978 enactment</a> · <a href="./legal/evidence/followup-company-income-direction-control2016.pdf#page=5">Read the Tax Authority guidance on control and management</a></p>
      </details>
    </div>`;
  document.getElementById('nonresidentWorkspace').insertAdjacentElement('afterend', panel);
  const form = panel.querySelector('form');
  const fields = panel.querySelector('#companyDirectionFields');
  const rateLabel = panel.querySelector('#companyDirectionRate');
  const result = panel.querySelector('#companyDirectionResult');
  const evidence = panel.querySelector('#companyDirectionEvidence');
  const {decision, coveredIncome, approvedPercent, verified} = form.elements;

  function updateDecision() {
    fields.hidden = fields.disabled = decision.value === '';
    rateLabel.hidden = approvedPercent.disabled = decision.value !== 'rate';
    if (fields.hidden) evidence.open = true;
  }

  form.addEventListener('input', event => {
    result.textContent = '';
    if (event.target !== verified) verified.checked = false;
    if (event.target === decision) updateDecision();
  });
  panel.querySelector('#companyDirectionExample').addEventListener('click', () => {
    decision.value = 'rate';
    coveredIncome.value = '120000';
    approvedPercent.value = '12.5';
    verified.checked = true;
    updateDecision();
    result.textContent = 'Example loaded with an assumed decision.';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const calculation = companyIncomeDirection({
      decision: decision.value,
      coveredIncome: coveredIncome.valueAsNumber,
      approvedPercent: approvedPercent.disabled ? null : approvedPercent.valueAsNumber,
      verified: verified.checked,
    });
    if (!calculation) {
      result.textContent = 'For a rate decision, enter the percentage above zero and up to 15%. Use the exemption option when the decision grants one.';
      return;
    }
    result.textContent = decision.value === 'exemption'
      ? `The stated exemption leaves ${money.format(0)} tax on the covered ${money.format(calculation.coveredIncome)}.`
      : `${money.format(calculation.coveredIncome)} × ${percent.format(calculation.rate)} = ${money.format(calculation.taxComponent)} tax on the covered income.`;
  });
  updateDecision();
}
