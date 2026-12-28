import {historicalAdvanceDiscount,historicalAdvanceRule} from './advance-discount-history.mjs';

const evidence = './legal/evidence/followup-advance-discount-';
const money = new Intl.NumberFormat('en-IL', {style:'currency', currency:'ILS', maximumFractionDigits:4});
const historicalAmount = new Intl.NumberFormat('en-IL',{maximumFractionDigits:4});
const historicalSources = [
  [3959,3,885,'March 1979 rule'],[3996,2,1446,'June 1979 amendment'],[4021,2,1790,'August 1979 rule'],
  [4118,2,1476,'1980 rate amendment'],[4235,2,1000,'1981 rate amendment'],[4263,4,1350,'1981 payment window'],
  [4319,3,615,'1982 rate amendment'],[4408,1,1681,'Temporary 1982 payment window'],[4581,2,776,'1984 rate and withholding amendment'],
  [4667,3,1975,'1984 diamond-business exclusion'],
];

export function bindAdvanceDiscountHistory() {
  const panel = document.createElement('details');
  panel.id = 'advanceDiscountHistory';
  panel.className = 'explainer dp-workspace lp-workspace';
  panel.innerHTML = `
    <summary><strong id="advanceDiscountHistoryTitle" tabindex="-1">Historical advance-payment discount · הנחה למקדימים</strong><span>＋</span></summary>
    <div class="method">
      <span class="eyebrow">§181א · HISTORICAL REGULATIONS</span>
      <h3>What the early advance discount used to pay</h3>
      <p>Section 181א allows the Finance Minister to set discounts by regulation with Finance Committee approval. The historical rules changed the rate, the payment window and what counted as an advance.</p>
      <section aria-labelledby="advanceDiscountToday">
        <h4 id="advanceDiscountToday">Which payment are you making today?</h4>
        <p>The 1989 repeal ended the historical discount from tax year 1990. The Tax Authority’s current advance guidance gives no replacement discount. Use the amount in the applicable notice and match the action to your case.</p>
        <ul>
          <li><strong>Pay a periodic advance.</strong> <a href="https://www.gov.il/he/service/itc-payment-online-incometax">Report and pay through the Tax Authority</a>.</li>
          <li><strong>Ask to lower an advance that is too high.</strong> <a href="https://www.gov.il/he/service/itc-2216a">Open the Form 2216א service</a>.</li>
          <li><strong>Pay toward the tax balance after year-end.</strong> <a href="#year-end/early-payment/relief">Check section 187א relief on interest and indexation</a>.</li>
        </ul>
        <p class="field-help"><a href="legal/evidence/deposit-annual2025.pdf#page=118">Tax Authority guide to paying 2026 advances ↗</a></p>
      </section>
      <ol class="fd-map" aria-label="Historical rate by tax year">
        <li><article><b>10%</b><span>Tax year 1986</span><small>Original rate for qualifying advance payments.</small></article></li>
        <li><article><b>5%</b><span>Tax years 1987–1989</span><small>The 1987 amendment reduced the rate.</small></article></li>
        <li><article><b>Repealed</b><span>From tax year 1990</span><small>The 1989 instrument repealed these regulations.</small></article></li>
      </ol>
      <div class="dp-layout">
        <div>
          <h4>Check the applicable instrument</h4>
          <p>Choose a tax year to see the rate and the applicable conditions. The regulations treated the discount as tax paid for that year. Use the amount and currency in your historical record.</p>
          <p id="advanceDiscountRule" class="notice" aria-live="polite" hidden></p>
        </div>
        <form id="advanceDiscountForm">
          <h4>Illustrate a historical discount</h4>
          <label>Tax year<select name="year" required><option value="">Choose a tax year</option>${Array.from({length:11},(_,index)=>`<option>${1979+index}</option>`).join('')}<option value="1990">1990 or later</option></select></label>
          <label>Qualifying advance in the recorded currency<input name="advance" type="text" inputmode="decimal" pattern="[0-9]{1,9}([.][0-9]{1,2})?" title="Enter a positive amount with up to two decimal places." required disabled></label>
          <label class="check"><input name="conditions" type="checkbox" required disabled><span>I am assuming the applicable conditions for the selected year are met.</span></label>
          <button class="button primary" type="submit">Show historical discount</button>
          <p id="advanceDiscountResult" role="status"></p>
        </form>
      </div>
      <details>
        <summary>Read the original Gazettes</summary>
        <ul>
          ${historicalSources.map(([issue,page,printed,label])=>`<li><a href="${evidence}gazette${issue}.pdf#page=${page}">${label} · Gazette ${issue}, page ${printed}</a></li>`).join('')}
          <li><a href="${evidence}gazette4905.pdf#page=3">1986 regulations · Gazette 4905, page 535</a></li>
          <li><a href="${evidence}gazette4997.pdf#page=3">1987 amendment · Gazette 4997, page 319</a></li>
          <li><a href="${evidence}gazette5236.pdf#page=4">1989 repeal · Gazette 5236, page 172</a></li>
        </ul>
      </details>
    </div>`;
  document.getElementById('earlyReliefWorkspace').insertAdjacentElement('afterend', panel);
  const form = panel.querySelector('form');
  const result = panel.querySelector('#advanceDiscountResult');
  const ruleNote = panel.querySelector('#advanceDiscountRule');
  const yearField = form.elements.namedItem('year');
  const advanceField = form.elements.namedItem('advance');
  const conditionsField = form.elements.namedItem('conditions');
  form.addEventListener('input', event => {
    if(event.target!==conditionsField)conditionsField.checked=false;
    const rule=historicalAdvanceRule(Number(yearField.value));
    const historical=rule?.rate!=null;
    advanceField.disabled=!historical;
    conditionsField.disabled=!historical;
    ruleNote.hidden=!rule;
    ruleNote.textContent=rule?(historical?`${rule.rate}% for qualifying advances. ${rule.condition}`:rule.condition):'';
    result.textContent=yearField.value==='1990'?'These discount regulations were repealed from tax year 1990. Check the current payment routes above.':'';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const year = Number(yearField.value);
    if (year === 1990) {
      result.textContent = 'These discount regulations were repealed from tax year 1990.';
      return;
    }
    if (historicalAdvanceRule(year)?.rate == null) {
      result.textContent = 'Choose a year with a verified rate.';
      return;
    }
    const value = historicalAdvanceDiscount({year, advance:advanceField.value, conditionsMet:conditionsField.checked});
    result.textContent = value
      ? `${value.rate}% of the advance gives a historical discount of ${year<1986?historicalAmount.format(value.discount)+' in the recorded currency':money.format(value.discount)} before any rounding.`
      : 'Enter a positive advance and confirm the historical conditions to see the illustration.';
  });
}
