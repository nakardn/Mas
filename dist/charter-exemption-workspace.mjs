const evidence = './legal/evidence/followup-charter-exemption-';
const paymentRoutes = [
  {
    id:'rent',
    label:'Charter rent',
    title:'Read the charter and the operating records',
    rule:'Order §2(3) covers rent for chartering an aircraft or vessel within the order’s definitions.',
    checks:['Identify the asset and its use on international routes. Keep the charter, equipment schedule, invoices and operating records.', 'Separate charter rent from other services or charges before applying the order to any payment.'],
  },
  {
    id:'supplier',
    label:'Interest paid to a manufacturer, builder or seller',
    title:'Link the credit to the purchase',
    rule:'Order §2(1), as amended, covers interest paid to a manufacturer, builder or seller on a loan or credit for the purchase.',
    checks:['Keep the purchase and credit agreements, and establish the payee’s role in the transaction.', 'Separate interest from principal, indexation and other charges. Confirm how each component is treated.'],
  },
  {
    id:'institution',
    label:'Interest paid to a bank or financial institution',
    title:'Check the lender and the timing of the finance',
    rule:'Order §2(2) uses a specific definition of bank or financial institution. The 1978 amendment refers to a company or other body whose business includes receiving deposits or making loans, in Israel or abroad.',
    checks:['Keep the evidence of the lender’s business, the purchase contract, the delivery record and the loan or credit agreement.', 'Establish that the financing was used for the acquisition to the satisfaction of the assessing officer.'],
  },
];
const financeTiming = [
  ['before', 'Received before delivery', 'Match the loan or credit drawdown to the delivery record and to the acquisition.'],
  ['replacement', 'Replaced earlier financing after delivery', 'Trace the replacement credit to all or part of the earlier qualifying loan or credit. Keep both agreements and the evidence of how the proceeds were used.'],
  ['secured', 'Received within three months after delivery', 'Check the delivery and drawdown dates, the pledge of the aircraft or vessel securing repayment, and evidence of the acquisition purpose.'],
  ['other', 'Different or unclear timing', 'Check the dates, source of finance and collateral before selecting a timing route.'],
];

export function bindCharterExemptionWorkspace() {
  const panel = document.createElement('details');
  panel.id = 'charterExemptionWorkspace';
  panel.className = 'explainer dp-workspace lp-workspace';
  panel.innerHTML = `
    <summary><strong id="charterExemptionTitle" tabindex="-1">Aircraft and vessel charter payments · חכירת כלי טיס וכלי שיט</strong><span>＋</span></summary>
    <div class="method">
      <span class="eyebrow">§5(4)(b) · 1976 ORDER AND 1978 AMENDMENT</span>
      <h3>Find the route that matches the payment</h3>
      <p>The order addresses specified payments from an Israeli resident to a nonresident. Its definitions cover aircraft carrying passengers or cargo on international routes and vessels carrying cargo on international routes. They also include specified equipment and accessories, plus containers and trailers for vessels.</p>
      <div class="dp-layout">
        <div>
          <label>Payment type<select id="charterPayment">
            <option value="">Choose a payment type</option>
            ${paymentRoutes.map(({id,label}) => `<option value="${id}">${label}</option>`).join('')}
          </select></label>
          <div id="charterTimingPanel" hidden>
            <label>When was the bank financing received?<select id="charterTiming">
              <option value="">Choose the timing on the loan record</option>
              ${financeTiming.map(([id,label]) => `<option value="${id}">${label}</option>`).join('')}
            </select></label>
          </div>
          <p class="dp-note">Keep evidence of the payer’s and payee’s residence, the asset’s use and the nature of each payment. Check the law and order for the transaction year.</p>
        </div>
        <div class="dp-output" id="charterExemptionResult" aria-live="polite"></div>
      </div>
      <p>For payment processing, check the withholding rules and the applicable approval or documentation. <a href="#year-end/nonresident/payment">Review §170 withholding</a> or <a href="https://www.gov.il/he/service/itc-declaration-payment-foreign-resident">open the Tax Authority’s Form 2513 service</a>.</p>
      <details>
        <summary>Read the order, amendment and dates</summary>
        <ul>
          <li><a href="${evidence}gazette3534.pdf#page=7">Original order · Gazette 3534, pages 1727–1728</a></li>
          <li><a href="${evidence}gazette3880.pdf#page=2">1978 amendment · Gazette 3880, page 1918</a></li>
          <li><a href="${evidence}amendment198.pdf#page=7">Ordinance Amendment 198 · surviving charter provision</a></li>
        </ul>
      </details>
    </div>`;
  document.getElementById('nonresidentWorkspace').insertAdjacentElement('afterend', panel);
  const payment = panel.querySelector('#charterPayment');
  const timing = panel.querySelector('#charterTiming');
  const timingPanel = panel.querySelector('#charterTimingPanel');
  const output = panel.querySelector('#charterExemptionResult');
  function render() {
    const route = paymentRoutes.find(entry => entry.id === payment.value);
    timingPanel.hidden = payment.value !== 'institution';
    if (!route) {
      output.textContent = 'Choose a payment type to see the relevant rule and documents.';
      return;
    }
    const timingCheck = !timingPanel.hidden ? financeTiming.find(([id]) => id === timing.value)?.[2] : null;
    const checks = timingCheck ? [...route.checks, timingCheck] : route.checks;
    output.innerHTML = `<h4>${route.title}</h4><p>${route.rule}</p><ul>${checks.map(check => `<li>${check}</li>`).join('')}</ul>`;
  }
  payment.addEventListener('change', () => {
    timing.value = '';
    render();
  });
  timing.addEventListener('change', render);
  render();
}
