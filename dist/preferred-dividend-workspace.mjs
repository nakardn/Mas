import {preferredDividendComposition} from './preferred-dividend.mjs';

const amount = new Intl.NumberFormat('en-IL', {maximumFractionDigits: 6});
const percent = new Intl.NumberFormat('en-IL', {style: 'percent', maximumFractionDigits: 4});

export function bindPreferredDividendWorkspace() {
  const panel = document.createElement('details');
  panel.className = 'explainer dp-workspace';
  panel.id = 'preferredDividendWorkspace';
  panel.innerHTML = `
    <summary><strong id="preferredDividendTitle" tabindex="-1">Historical preferred-income dividends · דיבידנד מהכנסה מועדפת</strong><span>＋</span></summary>
    <div class="method">
      <span class="eyebrow">§13א · 1963 ORDER</span>
      <h3>How much of a dividend carried the underlying treatment?</h3>
      <p>The order applied to an investment company whose shares traded on a stock exchange. It excluded licensed insurers and companies engaged in banking under the laws named in the order. Preferred income meant interest or dividends with relief or exemption under another enactment.</p>
      <p>The order applied from tax year 1962 and was repealed on 1 January 2003. Use amounts in the same currency and denomination. Take both income amounts from the year that generated the profits used for the dividend. For distributions from multiple profit years, first establish the amount attributable to each year.</p>
      <div class="dp-layout">
        <form id="preferredDividendForm">
          <div class="dp-grid">
            <label>Dividend payment tax year<input name="year" type="number" min="1962" max="2002" step="1" required></label>
            <label>Dividend from the selected profit year<input name="dividend" type="number" min="0" step="any" required></label>
            <label>Preferred income in that profit year<input name="preferredIncome" type="number" min="0" step="any" required></label>
            <label>Total company income in that profit year<input name="totalIncome" type="number" min="0" step="any" required></label>
          </div>
          <label class="check"><input type="checkbox" name="verified" required><span>I verified the company category, underlying relief, matching profit year and payment before 1 January 2003, or assume them for the example.</span></label>
          <div class="form-actions">
            <button type="submit" class="button primary">Calculate dividend split</button>
            <button type="button" class="button secondary" id="preferredDividendExample">Load an example</button>
          </div>
        </form>
        <div class="dp-output">
          <h4>Apply the profit-year income ratio</h4>
          <p>Divide preferred income by total company income for the profit year. Apply that percentage to the dividend from those profits.</p>
          <div id="preferredDividendResult" role="status"></div>
          <p class="dp-note">The qualifying share follows the treatment of the underlying preferred income. The remaining share needs its own tax treatment. Establish the underlying relief separately to work out any shareholder tax.</p>
        </div>
      </div>
      <p><a href="./legal/income-tax-ordinance-btl.pdf#page=31">Read §13א</a> · <a href="./legal/evidence/followup-preferred-dividend-order1963.pdf">Read the 1963 order</a> · <a href="./legal/evidence/followup-deposit-history-gazette6214.pdf#page=12">Read the 2002 repeal</a></p>
    </div>`;
  document.getElementById('dividendWorkspace').insertAdjacentElement('afterend', panel);
  const form = panel.querySelector('form');
  const result = panel.querySelector('#preferredDividendResult');
  form.addEventListener('input', () => { result.replaceChildren(); });
  panel.querySelector('#preferredDividendExample').addEventListener('click', () => {
    const example = {year: '2000', dividend: '30000', preferredIncome: '20000', totalIncome: '80000'};
    for (const [name, value] of Object.entries(example)) form.elements.namedItem(name).value = value;
    form.elements.namedItem('verified').checked = true;
    result.textContent = 'Example loaded with assumed historical conditions.';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const split = preferredDividendComposition({
      year: Number(fields.get('year')),
      dividend: Number(fields.get('dividend')),
      preferredIncome: Number(fields.get('preferredIncome')),
      totalIncome: Number(fields.get('totalIncome')),
      verified: fields.has('verified'),
    });
    if (!split) {
      result.textContent = 'Enter a positive dividend and total income. Preferred income must be between zero and total income.';
      return;
    }
    result.innerHTML = `
      <p><strong>${percent.format(split.share)}</strong> of the dividend follows the underlying preferred treatment.</p>
      <div class="dd-base-bar" aria-hidden="true"><b style="width:${split.share * 100}%"></b><span style="width:${(1 - split.share) * 100}%"></span></div>
      <p><strong>${amount.format(split.preferred)}</strong> preferred-income portion · <strong>${amount.format(split.remainder)}</strong> remaining portion</p>`;
  });
}
