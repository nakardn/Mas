const coverage = {
  full: 'The whole amount is linked at or above the full CPI increase for the full period',
  amount: 'Only part of the principal or debt is linked',
  rate: 'Only part of the CPI increase is applied',
  time: 'Linkage covers only part of the period',
};

export function depositIndexationComponents({ interest, linkage, reference, type, verified, exemptConditions }) {
  if (verified !== true) throw new RangeError('Confirm the product and amounts against the contract and bank statement.');
  if (!Object.hasOwn(coverage, type)) throw new RangeError('Choose a verified linkage structure.');
  const validAmount = value => Number.isFinite(value) && value >= 0 && value <= 1e12;
  if (!validAmount(interest) || !validAmount(linkage) || (type === 'full' && !validAmount(reference))) {
    throw new RangeError('Enter nonnegative amounts for every displayed field.');
  }
  if (type === 'full' && linkage < reference) throw new RangeError('The paid linkage is below the supplied full-CPI amount. Reconcile the records or select the applicable partial structure.');
  const fullLinkage = type === 'full' ? reference : 0;
  const partialLinkage = linkage - fullLinkage;
  const exempt = exemptConditions === true ? fullLinkage : 0;
  return { fullLinkage, partialLinkage, interestComponent: interest + partialLinkage, exempt, unresolvedLinkage: fullLinkage - exempt };
}

export function bindDepositIndexation(container) {
  const panel = document.createElement('details');
  panel.id = 'depositIndexation';
  panel.className = 'finance-box deposit-body deposit-next deposit-history';
  panel.innerHTML = `
    <summary>Interest and CPI linkage · ריבית והפרשי הצמדה</summary>
    <h4 id="depositIndexationTitle" tabindex="-1">Split a deposit payment into its tax components</h4>
    <p>Use one payment from a personal, shekel-denominated bank deposit linked to the CPI. Start with the bank’s breakdown of interest and linkage. Leave principal out.</p>
    <div class="deposit-grid">
      <form>
        <label for="depositIndexationType">How did the contract link the deposit?</label>
        <select id="depositIndexationType" name="type"><option value="">Choose the linkage structure</option>${Object.entries(coverage).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select>
        <div class="deposit-fields">
          <label>Interest before adding linkage · ₪ <input name="interest" type="number" min="0" max="1000000000000" step="0.01" required></label>
          <label>Linkage actually paid · ₪ <input name="linkage" type="number" min="0" max="1000000000000" step="0.01" required></label>
          <label data-index-reference hidden>Bank’s verified full-CPI linkage for this payment · ₪ <input name="reference" type="number" min="0" max="1000000000000" step="0.01" required disabled></label>
        </div>
        <label class="check"><input name="verified" type="checkbox"><span>I verified the linkage structure and the separate amounts against the contract and bank records. The payment has no earlier tax-rate transition, foreign-currency index, negative linkage or mixed asset.</span></label>
        <label class="check"><input name="exemptConditions" type="checkbox" disabled><span>I verified the §9(13) conditions for the full-linkage portion. I am an individual, claimed no related interest or linkage deduction, and the amount is outside business income and is neither booked nor required to be booked.</span></label>
        <button class="primary" type="submit">Split the payment</button>
      </form>
      <aside class="finance-output"><h5>Payment breakdown</h5><p role="status">Enter the bank’s amounts to compare the components.</p><dl class="invest-breakdown" data-index-result></dl><div data-index-meter hidden><label for="depositInterestShare">Share treated as interest</label><meter id="depositInterestShare" min="0" max="1" value="0"></meter></div></aside>
    </div>
    <details class="finance-sources"><summary>What the law says and which amounts to use</summary>
      <p>Regulation 1 treats linkage as partial if it uses part of the principal, part of the index rise or part of the accrual period. Where linkage otherwise covers the full amount, rate and period, only the excess above the index rise is partial under regulation 1(a)(3). §3(ה6) treats partial linkage as interest.</p>
      <p>§15ב authorizes the Minister to prescribe a method for calculating interest above an index rise. The partial-linkage regulations were made under §§9(13) and 243. This worksheet uses bank-supplied components and the CPI branch. It gives no standalone §15ב method, index-level calculation, tax rate, withholding or final tax.</p>
      <p>Check §125ג separately for the applicable interest rate. The Act uses distinct asset-linkage and business or relationship tests. Continue in the deposit estimator if the verified interest fits its scope.</p>
      <a href="#investments/interest">Open the deposit interest estimator →</a>
      <ul>
        <li><a href="#ordinance/${encodeURIComponent('סעיף_15ב')}">Read Ordinance §15ב</a></li>
        <li><a href="legal/evidence/followup-real-interest-gazette6227.pdf#page=9" target="_blank" rel="noopener">2003 partial-linkage regulations · Gazette 6227 ↗</a></li>
        <li><a href="legal/evidence/followup-real-interest-gazette6377.pdf#page=8" target="_blank" rel="noopener">2005 regulation amendment · Gazette 6377 ↗</a></li>
        <li><a href="legal/evidence/amendment-132.pdf#page=8" target="_blank" rel="noopener">Original §15ב · Amendment 132 ↗</a></li>
        <li><a href="legal/evidence/followup-deposit-history-amendment147.pdf#page=3" target="_blank" rel="noopener">Amendment 147 · §3(ה6), §9(13) and §15ב ↗</a></li>
        <li><a href="https://www.gov.il/he/pages/guide-to-taxes-on-income-from-deposits-and-savings-and-tax-relief-programs?chapterIndex=2" target="_blank" rel="noopener">Tax Authority guide to deposit taxation ↗</a></li>
      </ul>
    </details>`;
  container.append(panel);
  const form = panel.querySelector('form');
  const fields = form.elements;
  const status = panel.querySelector('[role="status"]');
  const result = panel.querySelector('[data-index-result]');
  const meter = panel.querySelector('[data-index-meter]');
  const money = new Intl.NumberFormat('en-IL', { style: 'currency', currency: 'ILS' });
  function clear() {
    result.replaceChildren();
    meter.hidden = true;
    status.textContent = 'Enter the bank’s amounts to compare the components.';
  }
  form.addEventListener('input', event => {
    const full = fields.type.value === 'full';
    panel.querySelector('[data-index-reference]').hidden = !full;
    fields.reference.disabled = !full;
    fields.exemptConditions.disabled = !full;
    if (event.target !== fields.verified && event.target !== fields.exemptConditions) {
      fields.verified.checked = false;
      fields.exemptConditions.checked = false;
    }
    if (event.target === fields.type) fields.reference.value = '';
    clear();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    clear();
    try {
      const output = depositIndexationComponents({ interest: fields.interest.valueAsNumber, linkage: fields.linkage.valueAsNumber, reference: fields.reference.valueAsNumber, type: fields.type.value, verified: fields.verified.checked, exemptConditions: fields.exemptConditions.checked });
      const rows = [['Linkage treated as interest', output.partialLinkage], ['Total interest component', output.interestComponent], ['Verified §9(13) exemption', output.exempt], ['Full linkage still to review', output.unresolvedLinkage]];
      result.innerHTML = rows.map(([label, amount]) => `<div><dt>${label}</dt><dd>${money.format(amount)}</dd></div>`).join('');
      const total = output.fullLinkage + output.interestComponent;
      meter.hidden = total === 0;
      meter.querySelector('meter').value = total === 0 ? 0 : output.interestComponent / total;
      status.textContent = 'Components for this payment. Apply the appropriate tax-rate rules separately.';
    } catch (error) {
      status.textContent = error.message;
    }
  });
}
