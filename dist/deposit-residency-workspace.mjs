const gazette2002 = 'legal/evidence/followup-deposit-history-gazette6214.pdf';
const gazette2003 = 'legal/evidence/followup-deposit-residency-gazette6270.pdf';
const personal = 'The interest is outside a business or profession and is neither booked nor required to be booked.';
const security = 'The deposit was neither used to make a bank loan nor pledged for a bank loan to an Israeli-resident relative or entity controlled by the holder.';

const routes = {
  foreign: {
    title: 'Nonresident · Form 2402',
    note: 'The order uses the later of the start of the tax year and 14 days after the deposit first opened. The annual guide mentions only the 14-day limb.',
    href: gazette2002 + '#page=7',
    checks: ['The holder and every co-holder are foreign residents. The foreign-currency deposit is held at a banking corporation or the Accountant General.', 'The deposit is outside the books of any Israeli permanent establishment and is not required to be recorded there. The interest is outside a business or profession.', security],
  },
  first: {
    title: 'First-time Israeli resident · Form 2402',
    note: 'The order requires a bank deposit with a fixed term of at least three months. The 20-year period runs from first becoming an Israeli tax resident. For Form 2402 the Gazette uses first opening, while Circular 9/2011 summarizes the deposit event.',
    href: gazette2002 + '#page=9',
    checks: ['The holder is a first-time Israeli tax resident. The foreign-currency bank deposit has a verified fixed term of at least three months.', 'The deposit contains only funds held abroad before becoming an Israeli resident.', personal, security],
  },
  returning: {
    title: 'Returning resident · Form 2409',
    note: 'The order uses 14 days after the funds were deposited. The 2025 annual guide instead refers to first opening. Circular 9/2011 describes the deposit event and includes veteran returning residents in this route when the conditions are met.',
    href: gazette2003 + '#page=7',
    checks: ['Verify the banking corporation, returning-resident status, and residence at transfer and deposit under §2(2). The order specifies timing while a foreign resident or after becoming a returning resident.', 'The deposit contains only funds held abroad that arose during nonresidence abroad. They did not come from a sale of Israeli assets to which §89(b) applied.', personal, 'The deposit was neither used to make a bank loan nor pledged for a bank loan to an Israeli-resident relative. Verify the definition referenced in the order for the relevant year.'],
  },
};

const dayMillis = 86_400_000;
function day(date) {
  const ms = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date + 'T00:00:00Z') : NaN;
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== date) throw new RangeError('Enter valid dates for all displayed fields.');
  return ms / dayMillis;
}

export function depositResidencyTiming(route, inputs) {
  const { payment, opened, declaration, transfer, deposited, residence, firstAccrual, lastAccrual } = inputs;
  const paid = day(payment), opening = day(opened), declared = day(declaration);
  if (paid < opening || paid < declared) throw new RangeError('This worksheet covers payments made after opening and on or after the recorded declaration. Check the dates or the withholding separately.');
  if (opening < day('2003-01-01')) throw new RangeError('Use the historical rules below for a deposit opened before 1 January 2003.');

  if (route === 'foreign') {
    const yearStart = day(payment.slice(0, 4) + '-01-01');
    const comparison = Math.max(yearStart, opening + 14);
    return [{ label: 'Form 2402 · later reference date', value: new Date(comparison * dayMillis).toISOString().slice(0, 10), within: declared <= comparison }];
  }
  if (route !== 'first' && route !== 'returning') throw new RangeError('Choose a residence route.');

  const funding = day(deposited), movement = day(transfer), resident = day(residence);
  const declarationAnchor = route === 'first' ? opening : funding;
  if (funding < opening || funding < movement || funding > paid || declared < declarationAnchor || paid < resident) throw new RangeError('Check the sequence of transfer, opening, deposit, declaration, residence and payment dates.');
  const years = route === 'first' ? 20 : 5;
  const anniversary = String(Number(residence.slice(0, 4)) + years) + residence.slice(4);
  let windowEnds;
  try { windowEnds = day(anniversary); }
  catch { throw new RangeError('Verify the legal anniversary separately for this leap-day case.'); }
  const form = route === 'first' ? 'Form 2402 · first opening to declaration' : 'Form 2409 · deposit to declaration';
  const rows = [
    { label: 'Transfer to deposit · 90-day test', value: (funding - movement) + ' calendar days', within: funding - movement <= 90 },
    { label: form, value: (declared - declarationAnchor) + ' calendar days', within: declared - declarationAnchor <= 14 },
    { label: years + '-year anniversary · payment date test', value: anniversary, within: paid === windowEnds ? null : paid < windowEnds },
  ];
  if (route === 'returning') {
    const start = day(firstAccrual), end = day(lastAccrual);
    if (start > end || end > paid || start < funding) throw new RangeError('Check the first and last interest days against the deposit and payment.');
    rows.push({ label: 'Interest period within the return window', value: firstAccrual + ' to ' + lastAccrual, within: end === windowEnds ? null : start >= resident && end < windowEnds });
  }
  return rows;
}

const labels = {
  payment: 'Interest payment date', opened: 'Date the deposit first opened', declaration: 'Date the relevant declaration was delivered',
  transfer: 'Date funds were transferred to Israel', deposited: 'Date those funds went into the deposit', residence: 'Verified date of Israeli tax residence for this order',
  firstAccrual: 'First day covered by this interest payment', lastAccrual: 'Last day covered by this interest payment',
};

export function bindDepositResidency(container) {
  const panel = document.createElement('details');
  panel.id = 'depositResidency';
  panel.className = 'finance-box deposit-body deposit-next deposit-history';
  panel.innerHTML = `
    <summary>Foreign-currency deposits and residency · פיקדון מט״ח ותושבות</summary>
    <h4 id="depositResidencyTitle" tabindex="-1">Which deposit order applies to you?</h4>
    <p>Review one transfer and one interest payment using actual bank dates. The worksheet compares ordinary calendar intervals and highlights the evidence to verify.</p>
    <label for="depositResidencyRoute">Tax residency route</label><select id="depositResidencyRoute">${Object.entries(routes).map(([key, rule]) => `<option value="${key}">${rule.title}</option>`).join('')}</select>
    <p data-residence-note></p>
    <div class="deposit-grid">
      <form><div class="deposit-fields" data-residence-fields></div><button type="submit" class="primary">Compare dates</button></form>
      <aside class="finance-output"><h5>Records to verify</h5><ul data-residence-checks></ul><p role="status"></p><dl class="invest-breakdown" data-residence-result></dl><a data-residence-source target="_blank" rel="noopener">Read the selected Gazette order ↗</a></aside>
    </div>
    <details class="finance-sources"><summary>Historical rules and official guidance</summary>
      <p>The 2002 orders apply to interest paid from 1 January 2003. For nonresident deposits opened earlier, the new declaration clause starts 1 January 2004. The first-time resident order gives earlier openings a declaration transition to the start of tax year 2004.</p>
      <p>The returning-resident order was published on 27 October 2003 and applies to interest paid from 1 January 2003. If the 1970 order previously applied, the transition runs to the earlier of the end of 2007 and ten years after return, subject to a Form 2409 declaration to the assessing officer within three months of publication.</p>
      <p>Verify legal counting and holiday rules, exact anniversaries, and leap-day cases separately. Confirm the relevant bank declaration and treatment of mixed interest periods. The comparison gives no withholding or tax amount.</p>
      <ul><li><a href="#ordinance/${encodeURIComponent('סעיף_16')}">Read Ordinance §16</a></li><li><a href="${gazette2002}#page=6" target="_blank" rel="noopener">Gazette 6214 · 2002 nonresident and first-time resident orders ↗</a></li><li><a href="${gazette2003}#page=7" target="_blank" rel="noopener">Gazette 6270 · returning-resident order ↗</a></li><li><a href="legal/evidence/newcomer-circular9-2011.pdf#page=2" target="_blank" rel="noopener">Tax Authority Circular 9/2011, §4.2 ↗</a></li><li><a href="https://taxes2025.mag.calltext.co.il/magazine/150/pages/30" target="_blank" rel="noopener">Tax Authority’s 2025 annual guide, Chapter D ↗</a></li><li><a href="https://www.btl.gov.il/Laws1/02_0103_100269.pdf" target="_blank" rel="noopener">Bank withholding, regulation 4 ↗</a></li></ul>
    </details>`;
  container.append(panel);
  const select = panel.querySelector('select'), form = panel.querySelector('form');
  const status = panel.querySelector('[role="status"]'), result = panel.querySelector('[data-residence-result]');
  const clear = () => { status.textContent = ''; result.replaceChildren(); };
  function show() {
    const route = select.value, rule = routes[route];
    const fields = ['payment', 'opened', 'declaration'];
    if (route !== 'foreign') fields.push('transfer', 'deposited', 'residence');
    if (route === 'returning') fields.push('firstAccrual', 'lastAccrual');
    panel.querySelector('[data-residence-fields]').innerHTML = fields.map(key => `<label>${labels[key]}<input name="${key}" type="date" min="1900-01-01" max="2100-12-31" required></label>`).join('');
    panel.querySelector('[data-residence-note]').textContent = rule.note;
    panel.querySelector('[data-residence-checks]').innerHTML = rule.checks.map(check => `<li>${check}</li>`).join('');
    panel.querySelector('[data-residence-source]').href = rule.href;
    clear();
  }
  select.addEventListener('input', show);
  form.addEventListener('input', clear);
  form.addEventListener('submit', event => {
    event.preventDefault();
    clear();
    try {
      const rows = depositResidencyTiming(select.value, Object.fromEntries(new FormData(form)));
      result.innerHTML = rows.map(({ label, value, within }) => `<div><dt>${label}</dt><dd>${value} · ${within === null ? 'Verify boundary' : within ? 'Within comparison' : 'Outside comparison'}</dd></div>`).join('');
      status.textContent = 'Calendar comparison only. Verify the listed records and legal dates.';
    } catch (error) {
      status.textContent = error.message;
    }
  });
  show();
}
