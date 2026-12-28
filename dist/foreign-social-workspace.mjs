const routes = {
  social: {
    title: 'Foreign social insurance',
    description: 'The payment must be social insurance from a foreign state authority and received in Israel. Use the official benefit award or statement to identify the authority and programme.',
    firstDate: '1975-04-01',
    order: '1976 order, §§1–3',
    href: 'legal/evidence/followup-foreign-social-gazette3631.pdf#page=2',
    treaty: 'Check the exact treaty article. The order excludes payments untaxed abroad under a treaty that assigns taxation exclusively to the country of residence.',
  },
  france: {
    title: 'French government compensation',
    description: 'Check the award under French Decree 2000-657 of 13 July 2000 and receipt in Israel. The 2026 French tax code, Article 81(4°)(e), exempts annuities and lump sums under this decree. Use the applicable version for your receipt date.',
    firstDate: '2000-07-13',
    order: '2001 order, §§1–3',
    href: 'legal/evidence/followup-foreign-social-gazette6108.pdf#page=3',
    treaty: 'The order excludes compensation untaxed in France by virtue of the Israel–France double taxation treaty. Verify the basis for the French treatment.',
  },
};

export function reviewForeignSocialPayment({ route, date, recipient, payment, taxBasis }) {
  const rule = routes[route];
  if (!rule) return 'Choose the payment described on the award or statement.';
  if (date && date < rule.firstDate) return `The receipt predates the ${rule.order} start date (${rule.firstDate}).`;
  if (recipient === 'no' || payment === 'no') return 'A stated condition of this order is unmet. Review any other applicable relief separately.';
  if (taxBasis === 'taxable') return 'The order requires that the payment be untaxed under the paying country’s domestic law.';
  if (taxBasis === 'treaty') return rule.treaty;
  if (!date || recipient !== 'yes' || payment !== 'yes' || taxBasis !== 'domestic') {
    return 'Establish the receipt date, residency, payment classification and the legal reason the payment was untaxed abroad.';
  }
  return 'Your entries match the listed conditions. Confirm the applicable treaty exception and the reporting treatment for the receipt before relying on the exemption.';
}

export function bindForeignSocialWorkspace() {
  const panel = document.createElement('details');
  panel.id = 'foreignSocialWorkspace';
  panel.className = 'explainer dp-workspace';
  panel.innerHTML = `
    <summary><strong id="foreignSocialTitle" tabindex="-1">Foreign social insurance and compensation · תקבולים סוציאליים מחו״ל</strong><span>＋</span></summary>
    <div class="finance-body">
      <div class="finance-hero">
        <div><span class="eyebrow">SECTION 14ב</span><h3>What kind of payment did you receive?</h3><p>Use the payer’s statement and the foreign tax rule to check one receipt at a time. Two orders cover specific foreign social insurance and French government compensation.</p></div>
        <div class="finance-equation"><span><b>1 / Identify the payment</b><small>Use the official award or benefit statement</small></span><span><b>2 / Find the tax rule</b><small>Check foreign domestic law and any treaty</small></span></div>
      </div>
      <section class="finance-box">
        <form>
          <div class="finance-two">
            <div><label for="foreignSocialRoute">Payment type</label><select name="route" id="foreignSocialRoute"><option value="">Choose a payment type</option>${Object.entries(routes).map(([key, rule]) => `<option value="${key}">${rule.title}</option>`).join('')}</select></div>
            <div><label for="foreignSocialDate">Date the payment was received</label><input type="date" name="date" id="foreignSocialDate" min="1900-01-01" max="2100-12-31"></div>
          </div>
          <p id="foreignSocialDescription" class="field-help"></p>
          <div class="finance-two">
            <div><label for="foreignSocialRecipient">Was the recipient an Israeli resident individual?</label><select name="recipient" id="foreignSocialRecipient"><option value="">To verify</option><option value="yes">Yes</option><option value="no">No</option></select></div>
            <div><label for="foreignSocialPayment">Does the award match the selected order, with receipt in Israel?</label><select name="payment" id="foreignSocialPayment" aria-describedby="foreignSocialDescription"><option value="">To verify</option><option value="yes">Yes</option><option value="no">No</option></select></div>
          </div>
          <label for="foreignSocialTaxBasis">How does the paying country tax this payment?</label>
          <select name="taxBasis" id="foreignSocialTaxBasis" aria-describedby="foreignSocialTaxHelp"><option value="">Unknown or only withholding is known</option><option value="domestic">Untaxed under its domestic law</option><option value="treaty">Untaxed by virtue of a treaty</option><option value="taxable">Taxable there</option></select>
          <p id="foreignSocialTaxHelp" class="field-help">A bank or payment statement with zero withholding does not establish why the payment is untaxed. Keep the legal basis with the award.</p>
          <div class="finance-output"><p role="status"></p><a id="foreignSocialOrder" target="_blank" rel="noopener" hidden>Read the selected order ↗</a><button type="reset" class="text-button">Clear worksheet</button></div>
        </form>
      </section>
      <section class="finance-box" aria-labelledby="foreignSocialReporting">
        <h4 id="foreignSocialReporting">Reporting foreign social insurance for 2025</h4>
        <p>If you file Form 1301 and have confirmed that the 1976 order exempts the payment, the Tax Authority guide puts foreign social insurance under Part J, item 45, “Other exempt income.” Item 46, field 209, totals exempt and non-taxable income for that part of the form.</p>
        <p>The guide’s summary table still cites section 14. The 2002 amendment preserved the order under section 14ב. Use the form and instructions for the year you are filing.</p>
        <p><a href="legal/evidence/deposit-annual2025.pdf#page=55">2025 Tax Authority guide, item 45</a> ·
           <a href="legal/evidence/followup-donations-form1301-2025-print.pdf#page=3">2025 Form 1301, Part J</a></p>
      </section>
      <details class="finance-sources"><summary>Legal sources</summary><ul>
        <li><a href="#ordinance/${encodeURIComponent('סעיף_14ב')}">Read Ordinance §14ב</a></li>
        <li><a href="${routes.social.href}" target="_blank" rel="noopener">1976 social insurance order ↗</a></li>
        <li><a href="${routes.france.href}" target="_blank" rel="noopener">2001 French compensation order ↗</a></li>
        <li><a href="https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000000582825" target="_blank" rel="noopener">Original French Decree 2000-657 ↗</a></li>
        <li><a href="https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053542733/2026-01-28" target="_blank" rel="noopener">French tax code, Article 81(4°)(e) · 2026 text ↗</a></li>
        <li><a href="legal/evidence/followup-foreign-social-gazette1881.pdf#page=22" target="_blank" rel="noopener">2002 reform amendment, §45(a), preserving the two orders ↗</a></li>
      </ul><a href="#year-end/retired-income/foreign">Review the separate foreign-pension tax ceiling →</a></details>
    </div>`;
  document.getElementById('retiredIncomeWorkspace').after(panel);
  const form = panel.querySelector('form');
  const status = panel.querySelector('[role="status"]');
  const description = panel.querySelector('#foreignSocialDescription');
  const order = panel.querySelector('#foreignSocialOrder');
  function refresh() {
    const inputs = Object.fromEntries(new FormData(form));
    const rule = routes[inputs.route];
    description.textContent = rule?.description ?? '';
    order.hidden = !rule;
    order.href = rule?.href ?? '#';
    status.textContent = form.elements.date.validity.valid ? reviewForeignSocialPayment(inputs) : 'Enter a valid receipt date.';
  }
  form.addEventListener('input', event => {
    if (event.target === form.elements.route) {
      for (const name of ['date', 'recipient', 'payment', 'taxBasis']) form.elements[name].value = '';
    }
    refresh();
  });
  form.addEventListener('reset', () => requestAnimationFrame(refresh));
  form.addEventListener('submit', event => event.preventDefault());
  refresh();
}
