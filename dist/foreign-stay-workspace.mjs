import { FOREIGN_STAY_LIMITS, foreignStayDeduction, specialistStayTax } from './foreign-stay.mjs';

const money = new Intl.NumberFormat('en-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 2 });
const format = value => money.format(value);
const threshold = new Intl.NumberFormat('en-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 4 });
const tables = {
  2023: './legal/evidence/followup-historical-payroll2023-limits.pdf#page=8',
  2024: './legal/evidence/followup-procedure-development-lodging-2024.pdf#page=12',
  2025: './legal/evidence/followup-pension-wage-payroll2025.pdf#page=11',
  2026: './legal/evidence/followup-historical-payroll2026-penalties.pdf#page=13',
};

function mealRow(funding = false) {
  const row = document.createElement('div');
  row.className = 'rpt-grid';
  row.dataset.mealRow = '';
  row.innerHTML = `<label>Days at this cost<input type="number" data-meal-days min="1" max="366" step="1" required></label>
    <label>Actual cost per day · ₪<input type="number" data-meal-paid min="0" max="1000000000" step=".01" required></label>
    ${funding ? '<label data-funded-field>Employer paid per day · ₪<input type="number" data-meal-funded min="0" max="1000000000" value="0" step=".01" required></label>' : ''}
    <div class="inline-actions"><button type="button" class="secondary" data-remove-meals aria-label="Remove these meal days">Remove</button></div>`;
  return row;
}

export function bindSpecialistStay() {
  const panel = document.createElement('details');
  panel.className = 'explainer dp-workspace';
  panel.id = 'specialistStayWorkspace';
  panel.innerHTML = `<summary><strong id="specialistStayTitle" tabindex="-1">Foreign athletes and journalists · ספורטאי חוץ ועיתונאי חוץ</strong><span>＋</span></summary>
    <div class="method">
      <h3>From stay expenses to the 25% income-tax component</h3>
      <p>Deduct qualifying accommodation and meals from the related income, subject to the travel rule. The regulations tax the resulting income at 25% in the highest band of taxable income.</p>
      <details class="dp-sources"><summary>Eligibility, travel and source documents</summary>
        <p>Section 75א covers specific nonresident categories. A journalist must be registered with the foreign press association in Israel, come for journalism and be paid for it by a nonresident. An athlete must come for the qualifying sporting activity, which excludes coaching. Confirm that the income falls inside the applicable 36-month journalist or 48-month athlete rule.</p>
        <p>When counted days abroad exceed 30 during the tax year, multiply the expenses by the days actually in Israel divided by the full year. For athletes, sport-related days abroad are excluded from the 30-day test.</p>
        <div class="inline-actions">
          <a href="./legal/evidence/followup-procedure-foreign-journalist-1996.pdf#page=1" target="_blank" rel="noopener">Journalist regulations ↗</a>
          <a href="./legal/evidence/followup-procedure-foreign-athlete-1998.pdf#page=2" target="_blank" rel="noopener">Athlete regulations ↗</a>
          <a href="./legal/evidence/followup-procedure-foreign-athlete-2005.pdf#page=5" target="_blank" rel="noopener">48-month amendment ↗</a>
          <a href="./legal/evidence/followup-procedure-foreign-athlete-meals-2024.pdf#page=3" target="_blank" rel="noopener">Tax Authority meal examples ↗</a>
          <a id="specialistStayTable" target="_blank" rel="noopener">Tax Authority meal cap ↗</a>
        </div>
      </details>
      <form id="specialistStayForm">
        <div class="rpt-grid">
          <label>Tax year<select name="year">${Object.keys(FOREIGN_STAY_LIMITS).reverse().map(year => `<option>${year}</option>`).join('')}</select></label>
          <label>Category<select name="category"><option value="athlete">Foreign athlete</option><option value="journalist">Foreign journalist</option></select></label>
          <label>Income from qualifying work · ₪<input name="gross" type="number" min="0" max="1000000000" step=".01" required></label>
          <label>Documented lodging or rent in Israel · ₪<input name="lodging" type="number" min="0" max="1000000000" step=".01" value="0" required></label>
          <label>Days in Israel during the tax year<input name="daysInIsrael" type="number" min="1" max="366" step="1" required></label>
          <label>Total days abroad during the tax year<input name="daysAbroad" type="number" min="0" max="365" step="1" value="0" required></label>
          <label id="specialistSportDays">Of those, days abroad for the sport<input name="sportDays" type="number" min="0" max="365" step="1" value="0" required></label>
        </div>
        <fieldset>
          <legend>Meals</legend>
          <label id="specialistMealMethod">Athlete’s annual evidence route<select name="method"><option value="actual">With proof of each expense</option><option value="no-receipts">Without meal receipts</option></select></label>
          <p class="field-help" id="specialistMealHelp"></p>
          <div id="specialistMealRows"></div>
          <p class="field-help">Changing the tax year or category clears the meal rows.</p>
          <button type="button" class="secondary" id="specialistAddMeals">Add meal days</button>
        </fieldset>
        <label class="rpt-check"><input name="confirmed" type="checkbox"> I checked the §75א category, qualifying income period, travel count, costs and any applicable Tax Authority guidance. Meal days are distinct.</label>
        <button type="submit" class="primary">Calculate income-tax component</button>
      </form>
      <div class="dp-result" id="specialistStayResult" role="status" aria-live="polite" hidden></div>
    </div>`;
  document.getElementById('foreignStayWorkspace').after(panel);
  const within = id => panel.querySelector('#' + id);
  const form = within('specialistStayForm');
  const field = name => form.elements.namedItem(name);
  const meals = within('specialistMealRows');
  const result = within('specialistStayResult');
  const clear = () => {
    result.textContent = '';
    result.hidden = true;
    field('confirmed').checked = false;
  };
  const sync = () => {
    const year = field('year').value;
    const athlete = field('category').value === 'athlete';
    const athleteGuidance = athlete && Number(year) >= 2024;
    within('specialistSportDays').hidden = !athlete;
    field('sportDays').disabled = !athlete;
    within('specialistMealMethod').hidden = !athleteGuidance;
    field('method').disabled = !athleteGuidance;
    for (const label of meals.querySelectorAll('[data-funded-field]')) {
      label.hidden = !athleteGuidance;
      label.querySelector('input').disabled = !athleteGuidance;
    }
    within('specialistStayTable').href = year === '2023' ? within('specialistStayTable').dataset.meal2023 : tables[year];
    const cap = FOREIGN_STAY_LIMITS[year].dailyMeals;
    const rules = !athleteGuidance
      ? 'Enter actual costs for days with no employer meal funding. Review employer-funded meals separately.'
      : field('method').value === 'actual'
        ? 'Keep proof of each amount claimed and the employer’s statement of funding by day.'
        : `The maximum is ${format(cap * 0.30)} per day without any employer funding. Keep the employer’s statement of funding by day.`;
    within('specialistMealHelp').textContent = `The regulation caps meals at ${format(cap)} per day. Group days only when their amounts match. ${rules}`;
  };
  within('specialistStayTable').dataset.meal2023 = './legal/evidence/followup-historical-payroll2023-limits.pdf#page=9';
  sync();
  form.addEventListener('input', event => {
    if (event.target !== field('confirmed')) clear();
    if (event.target === field('category') || event.target === field('year')) {
      field('method').value = 'actual';
      meals.replaceChildren();
    }
    sync();
  });
  within('specialistAddMeals').addEventListener('click', () => {
    const row = mealRow(true);
    meals.append(row);
    clear();
    sync();
    row.querySelector('input').focus();
  });
  meals.addEventListener('click', event => {
    const button = event.target.closest('[data-remove-meals]');
    if (!button) return;
    button.closest('[data-meal-row]').remove();
    clear();
    within('specialistAddMeals').focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    result.hidden = false;
    try {
      const number = name => field(name).valueAsNumber;
      const r = specialistStayTax({
        year: Number(field('year').value), category: field('category').value,
        gross: number('gross'), lodging: number('lodging'), daysInIsrael: number('daysInIsrael'),
        daysAbroad: number('daysAbroad'), sportDaysAbroad: field('sportDays').disabled ? 0 : number('sportDays'),
        method: field('method').disabled ? 'actual' : field('method').value,
        confirmed: field('confirmed').checked,
        meals: Array.from(meals.children, row => {
          const funded = row.querySelector('[data-meal-funded]');
          return {
            days: row.querySelector('[data-meal-days]').valueAsNumber,
            dailyPaid: row.querySelector('[data-meal-paid]').valueAsNumber,
            dailyFunded: funded.disabled ? 0 : funded.valueAsNumber,
          };
        }),
      });
      result.innerHTML = `<h4>25% income-tax component · ${format(r.tax)}</h4>
        <p>Meals before travel adjustment ${format(r.mealBeforeTravel)}. With ${r.countedDaysAbroad} counted days abroad, ${(r.expenseShare * 100).toFixed(2)}% of the eligible expenses are deductible.</p>
        <p>Expenses after travel adjustment ${format(r.deduction)}. Income subject to the 25% rate ${format(r.taxable)}.</p>
        <p class="field-help">Check treaty relief, any additional tax and other income separately.${r.excessExpense ? ' Review how to treat the expenses that exceed this qualifying income.' : ''}</p>`;
    } catch (error) {
      result.textContent = error.message;
    }
  });
}

export function bindForeignStay() {
  const panel = document.createElement('details');
  panel.id = 'foreignStayWorkspace';
  panel.className = 'explainer dp-workspace';
  panel.innerHTML = `<summary><strong id="foreignStayTitle" tabindex="-1">Foreign experts and visiting lecturers · הוצאות שהייה לתושב חוץ</strong><span>＋</span></summary>
    <div class="method">
      <h3>What can you deduct for a stay in Israel?</h3>
      <p>If you qualify, the regulations let you deduct documented lodging or apartment rent in Israel and the amount you actually paid for meals up to a daily cap. Apply the deduction to the related teaching, research or service income. The eligible stay is limited to 12 months across tax years.</p>
      <details class="dp-sources"><summary>Who qualifies?</summary>
        <p>A foreign expert must be a nonresident lawfully staying in Israel or the designated area, invited from abroad by an Israeli resident who is neither a manpower contractor nor a recruiter. The expert must work in their unique specialty throughout the stay and receive compensation above the applicable threshold, with lawful withholding.</p>
        <p>A visiting lecturer is a nonresident professor or teacher invited from abroad who is paid for teaching or research at a qualifying higher education institution.</p>
        <div class="inline-actions">
          <a href="./legal/evidence/followup-procedure-foreign-stay-regulations.pdf#page=1" target="_blank" rel="noopener">1979 regulations, rules 1–2 ↗</a>
          <a id="foreignStayTable" target="_blank" rel="noopener">Tax Authority payroll table ↗</a>
          <a id="foreignStayMealTable" href="./legal/evidence/followup-historical-payroll2023-limits.pdf#page=9" target="_blank" rel="noopener" hidden>2023 meal cap table ↗</a>
        </div>
      </details>
      <form id="foreignStayForm">
        <div class="rpt-grid">
          <label>Tax year<select name="year">${Object.keys(FOREIGN_STAY_LIMITS).reverse().map(year => `<option>${year}</option>`).join('')}</select></label>
          <label>Category<select name="category"><option value="expert">Foreign expert</option><option value="lecturer">Visiting lecturer</option></select></label>
          <label>Verified eligible days in Israel for this year<input type="number" name="daysInIsrael" min="1" max="366" step="1" required></label>
          <label>Documented lodging or apartment rent · ₪<input type="number" name="lodging" value="0" min="0" max="1000000000" step=".01" required></label>
        </div>
        <fieldset id="foreignStayExpert">
          <legend>Expert’s compensation test</legend>
          <p class="field-help">Use the full verified stay and its service compensation for a stay within one tax year. Check longer stays, mixed years or whole months plus extra days separately.</p>
          <div class="rpt-grid">
            <label>Length of stay<select name="duration"><option value="months">Whole months</option><option value="short">Less than one month</option></select></label>
            <label><span id="foreignStayDurationLabel">Number of whole months</span><input type="number" name="durationCount" min="1" max="12" step="1" required></label>
            <label>Service compensation with tax withheld · ₪<input type="number" name="pay" min="0" max="1000000000" step=".01" required></label>
          </div>
        </fieldset>
        <fieldset>
          <legend>Meals you paid for</legend>
          <p class="field-help">Enter one row per day, or group days with the same actual cost. Count each day once. The daily cap is <strong id="foreignStayMealLimit"></strong>.</p>
          <div id="foreignStayMeals"></div>
          <button type="button" class="secondary" id="foreignStayAddMeals">Add meal days</button>
        </fieldset>
        <label class="rpt-check"><input type="checkbox" name="confirmed"> I verified the category and expense records. All amounts are for the selected tax year, within the eligible 12-month period. Any days entered for meals are distinct.</label>
        <button type="submit" class="primary">Calculate deduction</button>
      </form>
      <div class="dp-result" id="foreignStayResult" role="status" aria-live="polite"></div>
    </div>`;
  document.getElementById('foreignWorkerCreditWorkspace').after(panel);
  const within = id => panel.querySelector('#' + id);
  const form = within('foreignStayForm');
  const field = name => form.elements.namedItem(name);
  const expert = within('foreignStayExpert');
  const meals = within('foreignStayMeals');
  const result = within('foreignStayResult');

  const clear = () => {
    result.textContent = '';
    result.hidden = true;
    field('confirmed').checked = false;
  };
  const sync = () => {
    const isExpert = field('category').value === 'expert';
    expert.hidden = !isExpert;
    expert.disabled = !isExpert;
    const short = field('duration').value === 'short';
    within('foreignStayDurationLabel').textContent = short ? 'Days in this shorter stay' : 'Number of whole months';
    field('durationCount').max = short ? 30 : 12;
    const year = field('year').value;
    within('foreignStayMealLimit').textContent = format(FOREIGN_STAY_LIMITS[year].dailyMeals);
    within('foreignStayTable').href = tables[year];
    within('foreignStayMealTable').hidden = year !== '2023';
  };
  clear();
  sync();
  form.addEventListener('input', event => {
    if (event.target !== field('confirmed')) clear();
    if (event.target === field('duration')) field('durationCount').value = '';
    sync();
  });
  within('foreignStayAddMeals').addEventListener('click', () => {
    const row = mealRow();
    meals.append(row);
    clear();
    row.querySelector('input').focus();
  });
  meals.addEventListener('click', event => {
    const button = event.target.closest('[data-remove-meals]');
    if (!button) return;
    button.closest('[data-meal-row]').remove();
    clear();
    within('foreignStayAddMeals').focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    result.hidden = false;
    try {
      const r = foreignStayDeduction({
        year: Number(field('year').value),
        category: field('category').value, duration: field('duration').value,
        durationCount: field('durationCount').valueAsNumber, pay: field('pay').valueAsNumber,
        lodging: field('lodging').valueAsNumber, daysInIsrael: field('daysInIsrael').valueAsNumber,
        confirmed: field('confirmed').checked,
        meals: Array.from(meals.children, row => ({
          days: row.querySelector('[data-meal-days]').valueAsNumber,
          dailyPaid: row.querySelector('[data-meal-paid]').valueAsNumber,
        })),
      });
      const payTest = r.payThreshold === null ? '' :
        `<p>Verified pay must exceed ${threshold.format(r.payThreshold)} for the supplied stay. ${r.passesPayTest ? 'The pay test is met.' : 'The pay test is unmet.'}</p>`;
      result.innerHTML = `${payTest}${r.passesPayTest ? `<h4>Calculated deduction · ${format(r.deduction)}</h4>
        <p>Documented lodging or rent ${format(r.lodging)}. Meals ${format(r.cappedMeals)} after the daily cap, from ${format(r.mealsPaid)} paid over ${r.mealDays} days.</p>` : ''}`;
    } catch (error) {
      result.textContent = error.message;
    }
  });
}
