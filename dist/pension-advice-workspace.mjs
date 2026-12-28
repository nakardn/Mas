const licenceSearch = 'https://www.gov.il/he/service/agents_and_consultants_search';
const evidence = './legal/evidence/followup-pension-advice-';
const form1301 = './legal/evidence/followup-pension-advice-form1301.pdf';
const routes = [
  {
    id:'personal',
    label:'I paid the adviser or reimbursed expenses',
    title:'Keep the adviser invoice separate',
    checks:[
      'Keep the adviser agreement and itemized invoice or receipt, with the payer, recipient and payment date. Use the licence search to check the licence category, and verify that it covered the date of service.',
      'Ask for the published §47ג instrument that covers this payment and year. Check its conditions, the applicable contribution limits and the filing instructions before including the fee in a pension amount.',
    ],
    links:[[licenceSearch, 'Check the adviser licence']],
  },
  {
    id:'employer',
    label:'My employer paid the adviser',
    title:'Start with the employer’s payment record',
    checks:[
      'Ask payroll for the payer, recipient, date and purpose. Keep the adviser invoice, payroll treatment and pension-fund certificate as separate records.',
      'If prescribed conditions cover the fee, §§3(ה3) and 17(5א) concern employment-income treatment and the employer’s deduction. Personal relief under §§45א and 47 requires its own check.',
    ],
    links:[[licenceSearch, 'Check the adviser licence']],
  },
  {
    id:'fund',
    label:'I have a certificate for a pension-fund contribution',
    title:'Start with the fund’s annual tax certificate',
    checks:[
      'Match the amount and tax year to the certificate. Check whether the fund recorded it as an employee or independent-member contribution.',
      'For 2025, Form 1301 lists independent-member deductions in fields 135/180 and credits in fields 268/269. Form 135 also distinguishes the two routes. Check eligibility and avoid claiming the same amount twice.',
    ],
    links:[[form1301 + '#page=3', 'Open Form 1301 deduction fields'], [form1301 + '#page=4', 'Open Form 1301 credit fields'], ['#year-end/pension', 'Use the pension contribution worksheet']],
  },
  {
    id:'mixed',
    label:'My statement combines fees, contributions or other charges',
    title:'Ask for an itemized breakdown',
    checks:[
      'Identify who received each charge and who paid it. Ask for separate amounts for adviser fees, reimbursed expenses, any distribution commission, management or licence fees, and the amount credited as a contribution.',
      'Match only the verified contribution to the fund certificate. Keep the adviser fee with the agreement and receipt while you verify its §47ג treatment.',
    ],
    links:[[licenceSearch, 'Check the licence category'], [evidence + 'license6468.pdf#page=2', 'Read the 2006 professional licensing-fee rules']],
  },
];

export function bindPensionAdviceWorkspace() {
  const panel = document.createElement('details');
  panel.id = 'pensionAdviceWorkspace';
  panel.className = 'explainer dp-workspace lp-workspace';
  panel.innerHTML = `
    <summary><strong id="pensionAdviceTitle" tabindex="-1">Pension adviser fees and contributions · ייעוץ פנסיוני</strong><span>＋</span></summary>
    <div class="method">
      <span class="eyebrow">§47ג · PENSION ADVICE</span>
      <h3>Which payment are you looking at?</h3>
      <p>Start with the record you have. Section 47ג lets the Finance Minister set conditions under which certain adviser fees and expense reimbursements can be treated as provident-fund payments. MAS has verified the statutory power and the ordinary 2025 contribution fields. An applicable instrument for the adviser fee remains unverified.</p>
      <div class="dp-layout">
        <div><label>Payment record<select id="pensionAdviceRoute">
          <option value="">Choose the record you have</option>
          ${routes.map(({id,label}) => `<option value="${id}">${label}</option>`).join('')}
        </select></label></div>
        <div class="dp-output" id="pensionAdviceResult" aria-live="polite"></div>
      </div>
      <details>
        <summary>Read the law and filing instructions</summary>
        <ul>
          <li><a href="${evidence}gazette2024.pdf#page=18">2005 Act inserting §47ג</a></li>
          <li><a href="${evidence}amendment183.pdf#page=15">2011 amendment to the adviser-law reference</a></li>
          <li><a href="${evidence}form135.pdf#page=4">2025 Form 135 contribution instructions</a></li>
          <li><a href="https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals">Tax Authority 2025 annual return service</a></li>
        </ul>
      </details>
    </div>`;
  document.getElementById('pensionWorkspace').insertAdjacentElement('afterend', panel);
  const select = panel.querySelector('#pensionAdviceRoute');
  const output = panel.querySelector('#pensionAdviceResult');
  function render() {
    const route = routes.find(entry => entry.id === select.value);
    output.innerHTML = route
      ? `<h4>${route.title}</h4><ol>${route.checks.map(check => `<li>${check}</li>`).join('')}</ol><ul>${route.links.map(([url,label]) => `<li><a href="${url}">${label}</a></li>`).join('')}</ul>`
      : '<p>Choose a payment record to see which documents to check.</p>';
  }
  select.addEventListener('change', render);
  render();
}
