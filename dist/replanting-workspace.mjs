import { compareReplantingArea, replantingAreaPeriod, replantingDeclaration, replantingTiming, REPLANTING_CATEGORIES, REPLANTING_SOURCES } from './replanting.mjs';
import { ordinaryTaxYearForDate } from './service-calendar.mjs';

const formatArea = new Intl.NumberFormat('en-IL', { maximumFractionDigits: 5 });
const formatMoney = new Intl.NumberFormat('en-IL', { style: 'currency', currency: 'ILS' });
const formatDate = new Intl.DateTimeFormat('en-GB', { dateStyle:'medium', timeZone:'UTC' });

export function bindReplanting() {
  const panel = document.createElement('details');
  panel.id = 'replantingWorkspace';
  panel.className = 'explainer dp-workspace';
  panel.innerHTML = `
    <summary><strong id="replantingTitle" tabindex="-1">Replanting expenses · הוצאות שינטוע</strong><span>＋</span></summary>
    <div class="method rpt-body">
      <h3>When can replanting costs be deducted?</h3>
      <p>Find the area limits in force for the project, then check when the qualifying expenses can be deducted against agricultural income.</p>
      <button type="button" class="secondary" id="rpt-example">Load an example</button>
      <form id="rpt-form">
        <div class="rpt-grid">
          <label>Tax year shown on the assessment <input id="rpt-year" type="number" min="1984" max="9999" step="1" required></label>
          <label>Date replanting began <input id="rpt-start" type="date" required></label>
          <label>Taxpayer and replanting category
            <select id="rpt-category" required><option value="">Choose a category</option>${Object.entries(REPLANTING_CATEGORIES).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select>
          </label>
          <label>Declared replanting area · dunams <input id="rpt-declared" type="number" min="0" max="1000000000" step="0.001" required></label>
          <label>Plantation area owned for most of the tax year · dunams <input id="rpt-owned" type="number" min="0" max="1000000000" step="0.001" required></label>
        </div>
        <p>Use the smaller of the declared removal and replacement areas. Before tax year 1987, the ordinary tax year began on 1 April. The 1986 tax year ended on 31 December. For projects under different rules or a special assessment period, check each project’s records separately.</p>
        <details class="rpt-sources">
          <summary><strong>Check the start and completion declarations</strong></summary>
          <p>Sign the declaration at the start or completion of the project, as applicable. Regulation 7(1) gives a separate 90-day filing period for each declaration. Keep acceptable accounts for the project period and provide the assessing officer with the Ministry of Agriculture’s confirmation.</p>
          <div class="rpt-grid">
            <label>Date the start declaration was filed <input id="rpt-startFiled" type="date"></label>
            <label>Date replanting was completed <input id="rpt-end" type="date"></label>
            <label>Date the completion declaration was filed <input id="rpt-endFiled" type="date"></label>
          </div>
          <div id="rpt-declarations" aria-live="polite" aria-atomic="true"></div>
          <p class="field-help">Calendar references use the recorded event dates. Check any applicable final-day rule, extension and filing evidence separately.</p>
          <div class="inline-actions"><a href="./legal/evidence/followup-costs-gazette4618.pdf#page=6">Annex A · start declaration</a><a href="./legal/evidence/followup-costs-gazette4618.pdf#page=8">Annex B · completion declaration</a></div>
        </details>
        <h4>Trace the expense timing</h4>
        <div class="rpt-grid">
          <label>Planting or grafting of the full declared project
            <select id="rpt-completion"><option value="unknown">Still to be established</option><option value="completed">Completed by the end of the selected year</option><option value="later">Completes after the selected year</option></select>
          </label>
          <label>Eligible net costs awaiting release or newly available this year · ₪ <input id="rpt-costs" type="number" min="0" max="1000000000" step="0.01"></label>
          <label>Eligible balance available from prior years · ₪ <input id="rpt-prior" type="number" min="0" max="1000000000" step="0.01"></label>
          <label>Available agricultural income for the selected year · ₪ <input id="rpt-income" type="number" min="0" max="1000000000" step="0.01"></label>
        </div>
        <p>Use actual costs attributed to qualifying plots. Exclude VAT and separately excluded assets or rights, and subtract relevant proceeds from removed trees. Enter the prior balance only once. A balance already available can be used while new costs await project completion.</p>
        <details class="rpt-sources">
          <summary>Conditions and sources</summary>
          <p>The regulations cover qualifying replacement or grafting without increasing total owned planted area. They define the eligible cost period through the first-fruit tax year. Check the start and completion declarations, the stated 90-day filing periods, acceptable books and the agricultural approval. Keep allowed costs out of the original cost used for depreciation and capital gains under rule 6.</p>
          <p>Rule 3 caps the expenses of qualifying plots. Above the area threshold it also sets a minimum based on expenses. The 1991 amendment changes the threshold and area cap in both branches. The consolidated copy still prints the older limits for rule 3(2). Verify the applicable expense minimum and plot costs before entering a deduction.</p>
          <ul>${REPLANTING_SOURCES.map(([label, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${label}</a></li>`).join('')}</ul>
        </details>
        <label class="rpt-confirm"><input id="rpt-confirm" type="checkbox"><span>I established the applicable rules, area, eligible expenses, timing and agricultural income for my case, or I am working through the example assumptions.</span></label>
        <button type="submit" class="primary">Compare area and calculate timing</button>
        <p id="rpt-status" role="status"></p>
      </form>
      <section id="rpt-result" aria-label="Replanting calculation" hidden></section>
    </div>`;
  document.getElementById('protectedTenancyWorkspace').insertAdjacentElement('afterend', panel);

  const get = id => panel.querySelector('#rpt-' + id);
  const clear = () => {
    get('result').hidden = true;
    get('status').textContent = '';
  };
  const readPeriod = () => replantingAreaPeriod(get('start').value, get('year').valueAsNumber);
  const selectCategory = () => {
    const period = readPeriod()?.period;
    for (const option of get('category').options) {
      option.disabled = period === 'original' ? ['new','old'].includes(option.value) : option.value === 'individual';
    }
    if (get('category').selectedOptions[0]?.disabled) get('category').value = '';
  };
  const declarationLine = (label, date, filed) => {
    const reference = replantingDeclaration(date, filed);
    if (reference.status !== 'reference') return label+' declaration · check the project date.';
    const day = formatDate.format(new Date(reference.calendarReference+'T00:00:00Z'));
    const comparisons = {before:'filed before that day',on:'filed on day 90',after:'filed after day 90','check-filing-date':'check the filing date against the event date'};
    return label+' declaration · day 90 falls on '+day+(reference.comparison ? ' · '+comparisons[reference.comparison] : '')+'.';
  };
  const refreshDeclarations = () => {
    const start = get('start').value, end = get('end').value;
    const lines = [declarationLine('Start',start,get('startFiled').value)];
    if (start && end && end < start) lines.push('Completion was entered before the start. Check both event dates.');
    else lines.push(declarationLine('Completion',end,get('endFiled').value));
    get('declarations').replaceChildren(...lines.map(line => {
      const result = document.createElement('p');
      result.textContent = line;
      return result;
    }));
  };
  get('form').addEventListener('input', event => {
    clear();
    if (event.target !== get('confirm')) get('confirm').checked = false;
    if (['rpt-year','rpt-start'].includes(event.target.id)) selectCategory();
    if (['rpt-start','rpt-startFiled','rpt-end','rpt-endFiled'].includes(event.target.id)) refreshDeclarations();
  });
  get('example').addEventListener('click', () => {
    const example = { year:2026, start:'2025-10-15', startFiled:'2026-01-13', end:'', endFiled:'', category:'old', declared:20, owned:80, completion:'later', costs:60000, prior:15000, income:12000 };
    for (const [field, value] of Object.entries(example)) get(field).value = value;
    get('confirm').checked = false;
    selectCategory();
    refreshDeclarations();
    clear();
  });
  selectCategory();
  refreshDeclarations();
  get('form').addEventListener('submit', event => {
    event.preventDefault();
    try {
      const selected = readPeriod();
      if (!selected) throw new RangeError('Use an ordinary tax year from 1984 onward and a project begun after 31 March 1984, by the end of the selected tax year.');
      const area = compareReplantingArea(get('category').value, get('declared').valueAsNumber, get('owned').valueAsNumber, selected.period);
      const completionDate = get('end').value;
      const documentCompletion = completionDate && (ordinaryTaxYearForDate(completionDate) <= get('year').valueAsNumber ? 'completed' : 'later');
      let timing = null;
      if (get('confirm').checked && get('completion').value !== 'unknown') {
        if (completionDate && (completionDate < get('start').value || documentCompletion !== get('completion').value)) {
          throw new RangeError('Check the recorded completion date against the project start and your completion choice.');
        }
        timing = replantingTiming({
          eligibleCosts: get('costs').valueAsNumber,
          priorAvailable: get('prior').valueAsNumber,
          farmIncome: get('income').valueAsNumber,
          completion: get('completion').value,
          confirmed: true,
        });
      }
      const rows = [
        [selected.label+' · area reference', formatArea.format(area.amendment.area) + ' dunams'],
      ];
      if (selected.period === '1991' && get('category').value === 'old') {
        rows.push(['Older wording in consolidated copy', formatArea.format(area.consolidated.area) + ' dunams']);
      }
      if (timing) {
        rows.push(
          ['Costs released in the selected year', formatMoney.format(timing.released)],
          ['Costs awaiting project completion', formatMoney.format(timing.deferred)],
          ['Total available before the income limit', formatMoney.format(timing.available)],
          ['Deduction reference', formatMoney.format(timing.deductionReference)],
          ['Available balance left by the income limit', formatMoney.format(timing.incomeLimitedBalance)],
        );
      }
      const review = document.createElement('p');
      review.textContent = area.review;
      const table = document.createElement('dl');
      table.className = 'rpt-sequence';
      for (const [label, value] of rows) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const amount = document.createElement('dd');
        term.textContent = label;
        amount.textContent = value;
        row.append(term, amount);
        table.append(row);
      }
      get('result').replaceChildren(review, table);
      get('result').hidden = false;
      get('status').textContent = timing ? 'Timing calculated from the supplied costs and agricultural income.' : 'Confirm the applicable facts and completion position to calculate timing.';
    } catch (error) {
      clear();
      get('status').textContent = error.message;
    }
  });
}
