export const WATER_ORDER_CHECKS = [
  ['Order §1', 'Entity and operating history', 'Check incorporation and trading records for a cooperative or company, activity before tax year 1975 and water supply as its sole activity.'],
  ['Order §1(1)', 'Customers', 'Reconcile the customer register to residents of the local authority where the supplier operates or to its members only.'],
  ['Order §1(2)', 'Water price', 'Keep the price-setting record and invoices. The order names the Water Commission. Verify the applicable pricing authority for the year.'],
  ['Order §1(3)', 'Loans and water-bill credit', 'Check the loan ledger. The only exception stated is credit to members for current water bills for up to four months.'],
  ['Order §1(4)', 'Use of profits', 'Reconcile all profits to renewal of water-production assets or funds reserved exclusively for that renewal.'],
  ['Order §1(5)(a)', 'Current profits', 'Locate the express founding-document clause barring members from sharing in current profits.'],
  ['Order §1(5)(b)', 'Members’ receipts on winding up', 'Locate the express clause limiting members’ receipts to the nominal amount of their shares or membership fees paid.'],
  ['Order §1(5)(c)', 'Assets on winding up', 'Locate the express clause transferring all assets to the State or a local authority on winding up.'],
  ['Order §2', 'Water-sale income', 'Reconcile the supplier’s own water-sale income separately from other receipts. Review any other activity against the sole-activity condition.'],
];

export function waterSalesReview(year, answers) {
  if (!Number.isInteger(year) || year < 1900 || year > 2100) return 'Enter a tax year from 1900 to 2100 to check the order’s start date.';
  if (year < 1975) return 'This year falls before the amended order’s stated application period.';
  const gaps = answers.filter(answer => answer === 'gap').length;
  const reviewed = answers.filter(answer => answer === 'documented').length;
  if (gaps) return `${gaps} marked ${gaps === 1 ? 'gap' : 'gaps'} to resolve. ${reviewed} of ${WATER_ORDER_CHECKS.length} items documented.`;
  if (reviewed === WATER_ORDER_CHECKS.length) return 'All listed items are marked documented. Confirm that the order and price-setting arrangements apply to the selected year before relying on the exemption.';
  return `${reviewed} of ${WATER_ORDER_CHECKS.length} items documented. Check the remaining evidence for this tax year.`;
}

export function bindWaterSales() {
  const panel = document.createElement('details');
  panel.id = 'waterSalesWorkspace';
  panel.className = 'explainer dp-workspace';
  panel.innerHTML = `
    <summary><strong id="waterSalesTitle" tabindex="-1">Water-sale income exemption · פטור על הכנסה ממכירת מים</strong><span>＋</span></summary>
    <div class="finance-body">
      <div class="finance-hero">
        <div><span class="eyebrow">SECTION 16ג · WATER SUPPLIERS</span><h3>Check the exemption one condition at a time</h3><p>The order exempts a qualifying water association’s income from selling water. Use this worksheet to review the supplier, the income and the records for one tax year.</p></div>
        <div class="finance-equation"><span><b>Before tax year 1975</b><small>Operating history in the definition</small></span><span><b>Tax year 1975 onward</b><small>Application period under the amended order</small></span></div>
      </div>
      <section class="finance-box">
        <form>
          <label for="waterTaxYear">Tax year under review</label>
          <input id="waterTaxYear" type="number" min="1900" max="2100" step="1" value="2026" required>
          <div class="finance-two">
            ${WATER_ORDER_CHECKS.map(([reference, title, detail], index) => `<div><label for="waterCheck${index}">${title} · ${reference}</label><p id="waterDetail${index}" class="field-help">${detail}</p><select id="waterCheck${index}" aria-describedby="waterDetail${index}"><option value="pending">To verify</option><option value="documented">Evidence documented</option><option value="gap">Gap or condition unmet</option></select></div>`).join('')}
          </div>
          <div class="finance-output"><p id="waterReviewStatus" role="status"></p><button type="reset" class="text-button">Clear worksheet</button></div>
        </form>
      </section>
      <details class="finance-sources"><summary>Order, amendment and regulator context</summary>
        <p>The original 1979 order applied from tax year 1978. The 1980 amendment replaced 1978 with 1975 in §3. The separate operating-history condition is in §1.</p>
        <ul>
          <li><a href="#ordinance/${encodeURIComponent('סעיף_16ג')}">Read Ordinance §16ג</a></li>
          <li><a href="legal/evidence/followup-water-sales-gazette4013.pdf#page=6" target="_blank" rel="noopener">1979 order · Gazette 4013, p. 1690 ↗</a></li>
          <li><a href="legal/evidence/followup-water-sales-gazette4112.pdf#page=13" target="_blank" rel="noopener">1980 amendment · Gazette 4112, p. 1391 ↗</a></li>
          <li><a href="https://www.gov.il/BlobFolder/generalpage/call-17-11-21/he/council_calls_17-11-21_ria-17-11.pdf" target="_blank" rel="noopener">Water Authority · 2021 rural regulation report ↗</a></li>
        </ul>
      </details>
    </div>`;
  document.getElementById('replantingWorkspace').after(panel);
  const form = panel.querySelector('form');
  const year = form.querySelector('input');
  const checks = [...form.querySelectorAll('select')];
  const status = form.querySelector('[role="status"]');
  const refresh = () => {
    status.textContent = waterSalesReview(year.valueAsNumber, checks.map(check => check.value));
  };
  form.addEventListener('input', event => {
    if (event.target === year) checks.forEach(check => { check.value = 'pending'; });
    refresh();
  });
  form.addEventListener('reset', () => requestAnimationFrame(refresh));
  form.addEventListener('submit', event => event.preventDefault());
  refresh();
}
