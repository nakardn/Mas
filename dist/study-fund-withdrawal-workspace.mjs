import {
  STUDY_FUND_GUIDE, STUDY_FUND_ROUTES, STUDY_FUND_WITHHOLDING_RULES, STUDY_FUND_ACCOUNT_RULES, STUDY_FUND_ACCOUNT_CHECKS,
  studyFundWithdrawalReference, studyFundWithholdingReference, studyFundAccountReview, kibbutzStudyFundDepositReference, KIBBUTZ_FAVORED_DEPOSITS,
} from './study-fund-withdrawal.mjs';

const $ = id => document.getElementById(id);
const ils = new Intl.NumberFormat('en-IL', {style:'currency', currency:'ILS'});
const resultText = {
  before: 'The planned withdrawal is before the calendar reference for this route.',
  boundary: 'The planned date falls on the anniversary. Confirm the first permitted withdrawal date with your fund.',
  after: 'The planned date is after the anniversary for this route. Check the fund’s confirmation and the amounts eligible for exemption.',
  'beneficiary-route': 'The ordinary three- and six-year periods do not apply to this route. Ask the fund to confirm the recipient’s entitlement and the amounts eligible for exemption.',
};
const closureText = {
  'ordinary-closure': 'For the ordinary exemption, a withdrawal closes the account to further deposits. The remaining balance can still be withdrawn under the applicable exemption conditions.',
  'exception-reference': 'The entered withdrawal is within one third of the balance, with no similar withdrawal in the previous 12 months. Ask the fund to confirm the Israeli training exception before making further deposits.',
  'verify-history': 'The amount is within one third of the balance. Check the previous 12 months for a similar training withdrawal before relying on the exception.',
};

function withholdingPanel() {
  const moneyInput = (id, label, required) => `<label>${label}<input id="${id}" type="number" inputmode="decimal" min="0" max="1000000000" step=".01" ${required?'required':''}></label>`;
  return `<section class="finance-box" aria-labelledby="studyFundWithholdingTitle">
   <h4 id="studyFundWithholdingTitle">How much might the fund deduct?</h4>
   <p>Use the payment amounts supplied by the fund. The timing check above helps you ask the right questions. Your fund can identify which part of your payment the withholding regulations cover.</p>
   <form id="studyFundWithholdingForm">
    <div class="finance-two">
     <label>Payment year<select id="studyFundWithholdingYear"><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></label>
     <label>Fund’s withdrawal classification<select id="studyFundWithholdingRoute"><option value="early">Early withdrawal</option><option value="after-period">Taxable gains after the qualifying period</option></select></label>
    </div>
    <div class="finance-two">${moneyInput('studyFundGross','Gross payment (₪)',true)}${moneyInput('studyFundTaxable','Amount subject to this withholding (₪)',true)}</div>
    <p class="field-help" id="studyFundTaxableHelp"></p>
    <div class="finance-two">${moneyInput('studyFundAuthorized','Reduced deduction confirmed under a written authorization (optional, ₪)',false)}${moneyInput('studyFundWithheld','Actual deduction on the fund’s Form 0857 (optional, ₪)',false)}</div>
    <label class="check"><input id="studyFundWithholdingConfirmed" type="checkbox" required><span>I verified the classification and the amounts for this payment. For a post-period payment, any taxable gains entered come from contributions paid from 1 January 2012.</span></label>
    <button type="submit" class="button secondary">Compare withholding</button>
    <div id="studyFundWithholdingResult" role="status"></div>
   </form>
   <p class="field-help">Withholding is the amount deducted when the fund pays you. The final tax depends on the applicable assessment. Check old deposits, mixed or partially exempt payments, and any reduced-withholding approval separately.</p>
   <p class="field-help"><a href="${STUDY_FUND_WITHHOLDING_RULES}" target="_blank" rel="noopener">Withholding regulations, including Form 0857 ↗</a> · <a href="https://www.gov.il/BlobFolder/reports/state-revenues-report-2011-2012/he/state-revenues-report_2011-2012_Report2011-2012_17.pdf" target="_blank" rel="noopener">Finance Ministry explanation of the 2012 rates ↗</a></p>
  </section>`;
}

function kibbutzDepositsPanel() {
  const years=Object.keys(KIBBUTZ_FAVORED_DEPOSITS).reverse();
  return `<section class="finance-box" aria-labelledby="studyFundKibbutzTitle">
   <h4 id="studyFundKibbutzTitle">Kibbutz fund deposits and the withdrawal exemption</h4>
   <p>Use the fund’s total for one member and one deposit year. The favored-deposit limit identifies which deposits may produce exempt growth if the withdrawal qualifies. The kibbutz’s contribution deduction has a separate calculation.</p>
   <form id="studyFundKibbutzForm">
    <div class="finance-two">
     <label>Deposit tax year<select id="studyFundKibbutzYear">${years.map(year=>`<option>${year}</option>`).join('')}</select></label>
     <label>Confirmed deposits for this year (₪)<input id="studyFundKibbutzPaid" type="number" inputmode="decimal" min="0" max="1000000000" step=".01" required></label>
    </div>
    <label class="check"><input type="checkbox" id="studyFundKibbutzConfirmed" required><span>I checked the fund’s §58א classification and this member’s deposits for the selected year.</span></label>
    <button type="submit" class="button secondary">Compare with the deposit limit</button>
    <div id="studyFundKibbutzResult" role="status"></div>
   </form>
   <p class="field-help">Ask the fund to trace the gains to the underlying deposits and confirm the amounts eligible at withdrawal.</p>
   <div class="inline-actions"><a href="./legal/income-tax-ordinance-btl.pdf#page=22" target="_blank" rel="noopener">Read §9(16א)(c)(3) ↗</a><a href="#year-end/entity/cooperative">Check the kibbutz contribution deduction →</a></div>
  </section>`;
}

function bindKibbutzDepositsPanel() {
  const form=$('studyFundKibbutzForm'), result=$('studyFundKibbutzResult');
  const year=$('studyFundKibbutzYear'), paid=$('studyFundKibbutzPaid'), confirmed=$('studyFundKibbutzConfirmed');
  form.addEventListener('input',event=>{
    if(event.target!==confirmed)confirmed.checked=false;
    if(event.target===year)paid.value='';
    result.replaceChildren();
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    try {
      const r=kibbutzStudyFundDepositReference({year:Number(year.value),paid:paid.valueAsNumber,confirmed:confirmed.checked});
      const {published,alternate}=r;
      result.innerHTML=`<div class="finance-output"><h5>${r.year} deposits · Tax Authority table</h5>
       <dl class="invest-breakdown"><div><dt>Published annual limit</dt><dd>${ils.format(published.ceiling)}</dd></div>
       <div><dt>Deposits within the limit</dt><dd>${ils.format(published.within)}</dd></div>
       <div><dt>Deposits above the limit</dt><dd>${ils.format(published.above)}</dd></div></dl>
       <p><a href="${published.source}" target="_blank" rel="noopener">Read the Tax Authority table ↗</a></p>
       ${alternate?`<details><summary>Why some 2024 tables show ${ils.format(alternate.ceiling)}</summary><p>The Tax Authority updated its 2024 booklet on 30 April 2025 to ${ils.format(published.ceiling)}. The Ministry of Education’s exam table uses ${ils.format(alternate.ceiling)}. That figure would put ${ils.format(alternate.within)} within the limit and ${ils.format(alternate.above)} above it. If your fund records use that figure, ask the fund whether it applied the update.</p><p><a href="./legal/evidence/followup-historical-kibbutz-study-payroll-2024.pdf#page=8" target="_blank" rel="noopener">Read the Tax Authority’s update ↗</a> · <a href="${alternate.source}" target="_blank" rel="noopener">View the exam table ↗</a></p></details>`:''}</div>`;
    } catch(error) {
      result.textContent=error.message;
    }
  });
}

function bindWithholdingPanel() {
  const form = $('studyFundWithholdingForm'), result = $('studyFundWithholdingResult');
  const route = $('studyFundWithholdingRoute'), confirmed = $('studyFundWithholdingConfirmed');
  const optionalAmount = id => $(id).value === '' ? null : $(id).valueAsNumber;
  function sync() {
    $('studyFundTaxableHelp').textContent = route.value === 'early'
      ? 'Use the taxable amount on the fund’s breakdown. For example, employee deposits and employer deposits already taxed through payroll are excluded from the early-withdrawal base. A self-employed saver checks which deposits were allowed as deductions.'
      : 'Enter the taxable gains on contributions above the favored amount, as identified by the fund. Leave the eligible gains and returned principal out of this box.';
  }
  form.addEventListener('input', event => {
    if (event.target !== confirmed) confirmed.checked = false;
    result.replaceChildren();
    sync();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const r = studyFundWithholdingReference({
        year:Number($('studyFundWithholdingYear').value), route:route.value,
        gross:$('studyFundGross').valueAsNumber, taxable:$('studyFundTaxable').valueAsNumber,
        authorizedWithholding:optionalAmount('studyFundAuthorized'), actualWithholding:optionalAmount('studyFundWithheld'),
        confirmed:confirmed.checked,
      });
      const rows = [
        [`Standard withholding at ${Math.round(r.rate * 100)}%`, r.standardWithholding],
        ['Expected deduction using the entered records', r.expectedWithholding],
        ['Gross payment after expected withholding', r.afterExpectedWithholding],
      ];
      if (r.actualWithholding !== null) rows.push(['Actual deduction supplied', r.actualWithholding], ['Actual deduction minus expected deduction', r.difference]);
      result.innerHTML = `<div class="finance-output"><h5>Withholding on ${ils.format(r.taxable)} of ${ils.format(r.gross)}</h5><dl class="invest-breakdown">${rows.map(([label,amount])=>`<div><dt>${label}</dt><dd>${ils.format(amount)}</dd></div>`).join('')}</dl></div>`;
    } catch (error) {
      result.textContent = error.message;
    }
  });
  sync();
}

function accountPanel() {
  const accountType = (id,label) => `<label>${label}<select id="${id}"><option value="employee">Employee</option><option value="self-employed">Self-employed</option></select></label>`;
  return `<section class="finance-box" aria-labelledby="studyFundAccountsTitle">
   <h4 id="studyFundAccountsTitle">Can my newer account use the older account’s waiting period?</h4>
   <p>Use the fund records for two accounts held by the same person. This checklist covers a replacement account. If you transferred the entire account to another manager, ask for the continuity record for that transfer.</p>
   <form id="studyFundAccountsForm">
    <div class="finance-two">${accountType('studyFundOldType','Older account status')}${accountType('studyFundNewType','Newer account status')}</div>
    <label>Which account do you plan to withdraw from?<select id="studyFundWithdrawalAccount"><option value="new">Newer account</option><option value="old">Older account</option></select></label>
    <fieldset id="studyFundAccountEvidence"><legend>Check the records from both funds</legend>
     ${Object.entries(STUDY_FUND_ACCOUNT_CHECKS).map(([key,label])=>`<label data-account-check-row="${key}">${label}
      <select data-account-check="${key}"><option value="unknown">Still to check</option><option value="yes">Yes</option><option value="no">No</option></select></label>`).join('')}
    </fieldset>
    <button type="submit" class="button secondary">Review the two accounts</button>
    <div id="studyFundAccountsResult" role="status"></div>
   </form>
   <p class="field-help">Ask the old fund for its confirmed first-payment date, closure record and any withdrawal dates, amounts and purposes. For two employee accounts, keep a copy of the change notice and the record sent by the old fund to the new fund. Funds can ask for proof of seniority and the newer account’s completed payout.</p>
   <p class="field-help">A qualifying withdrawal under the temporary COVID-19 relief from 10 August 2020 through 9 February 2021 did not count as a disqualifying tax-exempt withdrawal for this rule. Check how the fund recorded it.</p>
   <div class="inline-actions"><a href="${STUDY_FUND_ACCOUNT_RULES.original}" target="_blank" rel="noopener">1993 regulations · Gazette 5517 ↗</a><a href="${STUDY_FUND_ACCOUNT_RULES.amendment}" target="_blank" rel="noopener">1996 amendment · Gazette 5768 ↗</a><a href="${STUDY_FUND_ACCOUNT_RULES.historicalRelief}" target="_blank" rel="noopener">Tax Authority guidance on the historical exception ↗</a></div>
  </section>`;
}

function bindAccountPanel() {
  const form = $('studyFundAccountsForm'), result = $('studyFundAccountsResult');
  const inputs = [...form.querySelectorAll('[data-account-check]')];
  const read = () => studyFundAccountReview({
    oldType:$('studyFundOldType').value, newType:$('studyFundNewType').value,
    withdrawingFrom:$('studyFundWithdrawalAccount').value,
    evidence:Object.fromEntries(inputs.map(input => [input.dataset.accountCheck,input.value])),
  });
  function sync() {
    const keys = new Set(read().checks.map(check => check.key));
    $('studyFundAccountEvidence').hidden = keys.size === 0;
    for (const input of inputs) {
      input.disabled = !keys.has(input.dataset.accountCheck);
      input.closest('[data-account-check-row]').hidden = input.disabled;
    }
  }
  form.addEventListener('input', event => {
    if (['studyFundOldType','studyFundNewType'].includes(event.target.id)) {
      for (const input of inputs) input.value = 'unknown';
    }
    result.replaceChildren();
    sync();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const review = read();
    const messages = {
      'outside-route': 'The replacement-account route in these regulations covers two employee accounts or a change between employee and self-employed status. Ask the funds whether a different arrangement applies to your two self-employed accounts.',
      'condition-unmet': 'The records show at least one unmet condition. Check the marked answers with the fund before relying on the older waiting period.',
      'missing-records': 'Some conditions still need records. Ask the fund to check the outstanding items.',
      'ready-for-fund': 'The entered records address the checklist. Ask the funds to confirm the arrangement and the first permitted withdrawal date.',
    };
    const outstanding = review.checks.filter(check => check.state !== 'yes');
    result.innerHTML = `<div class="finance-output"><h5>${review.regulation ?? 'Account types'}</h5><p>${messages[review.status]}</p>
     ${outstanding.length ? '<ul>'+outstanding.map(({key})=>`<li>${STUDY_FUND_ACCOUNT_CHECKS[key]}</li>`).join('')+'</ul>' : ''}
     ${review.regulation ? '<p>If the funds treat the accounts as one, the newer account’s full balance must be paid before withdrawing from the older account.</p>' : ''}</div>`;
  });
  sync();
}

export function bindStudyFundWithdrawalWorkspace() {
  const workspace = document.createElement('details');
  workspace.id = 'studyFundWithdrawal';
  workspace.className = 'explainer dp-workspace';
  workspace.innerHTML = `<summary><strong id="studyFundTitle" tabindex="-1">When can I withdraw from my study fund? · קרן השתלמות</strong><span>＋</span></summary>
  <div class="finance-body">
   <p>Use the fund’s first payment records to check the three- or six-year period. The tax exemption depends on the withdrawal route and the deposits and gains in the account.</p>
   <form id="studyFundForm" class="finance-box">
    <div class="finance-two">
     <label>Account type<select id="studyFundType"><option value="employee">Employee</option><option value="self-employed">Self-employed</option><option value="kibbutz">Kibbutz member</option></select></label>
     <label>Withdrawal route<select id="studyFundRoute">${Object.entries(STUDY_FUND_ROUTES).map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select></label>
    </div>
    <div class="finance-two" id="studyFundPayment">
     <label>Day the first deposit was paid<input id="studyFundPaidOn" type="date" required></label>
     <label>Month the first deposit was for<input id="studyFundCreditedMonth" type="month" required></label>
    </div>
    <label>Planned or recorded withdrawal date<input id="studyFundWithdrawalOn" type="date" required></label>
    <fieldset id="studyFundTraining" hidden>
     <legend>Will the account stay open for deposits?</legend>
     <p>Use the amounts available at the withdrawal. For a self-employed fund, check the training expense and professional-purpose rules with the fund.</p>
     <label class="check"><input id="studyFundTrainingInIsrael" type="checkbox"><span>The qualifying training takes place in Israel.</span></label>
     <div id="studyFundClosureInputs" hidden>
      <label>Similar training withdrawal in the preceding 12 months<select id="studyFundPrior"><option value="unknown">Still to verify</option><option value="none">None</option><option value="yes">Yes</option></select></label>
      <div class="finance-two">
       <label>Available account balance (₪)<input id="studyFundBalance" type="number" min=".01" max="1000000000" step=".01" required></label>
       <label>Withdrawal amount (₪)<input id="studyFundAmount" type="number" min=".01" max="1000000000" step=".01" required></label>
      </div>
     </div>
    </fieldset>
    <label class="check"><input id="studyFundConfirmed" type="checkbox" required><span>I checked the fund’s dated records for this single account and verified any retirement-age, training or beneficiary condition for the selected route.</span></label>
    <button type="submit" class="button secondary">Check the withdrawal timing</button>
    <div id="studyFundResult" role="status"></div>
   </form>
   <p class="field-help">For two accounts, use the checklist below before applying an older account’s waiting period. The fund statement should distinguish eligible deposits, excess deposits and related gains before you estimate the tax.</p>
   <div class="inline-actions"><a href="#ordinance/סעיף_9">Read §9(16א) and (16ב) →</a><a href="${STUDY_FUND_GUIDE}" target="_blank" rel="noopener">Tax Authority study-fund guide ↗</a><a href="https://fs.knesset.gov.il/9/law/9_lsr_209361.PDF#page=3" target="_blank" rel="noopener">Calendar rule for anniversaries ↗</a><a href="#year-end/employer-deposits">Reconcile employer deposits →</a></div>
   ${kibbutzDepositsPanel()}
   ${accountPanel()}
   ${withholdingPanel()}
  </div>`;
  $('contribWorkspace').insertAdjacentElement('afterend',workspace);
  const form = $('studyFundForm'), result = $('studyFundResult');
  const value = name => $('studyFund' + name).value;
  const checked = name => $('studyFund' + name).checked;
  function setVisible(id, visible) {
    const group = $(id);
    group.hidden = !visible;
    for (const input of group.querySelectorAll('input,select')) input.disabled = !visible;
  }
  function sync() {
    const route = value('Route');
    setVisible('studyFundPayment', route !== 'death');
    setVisible('studyFundTraining', route === 'training');
    setVisible('studyFundClosureInputs', route === 'training' && checked('TrainingInIsrael'));
  }
  form.addEventListener('input', event => {
    if (event.target.id !== 'studyFundConfirmed') $('studyFundConfirmed').checked = false;
    result.replaceChildren();
    sync();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const r = studyFundWithdrawalReference({
        route:value('Route'), accountType:value('Type'), confirmed:checked('Confirmed'),
        paidOn:value('PaidOn'), creditedMonth:value('CreditedMonth'), withdrawalOn:value('WithdrawalOn'),
        trainingInIsrael:checked('TrainingInIsrael'), priorTrainingWithdrawal:value('Prior'),
        balance:Number(value('Balance')), withdrawal:Number(value('Amount')),
      });
      result.innerHTML = `<div class="finance-output"><h4>${r.section} · Withdrawal timing</h4><p>${resultText[r.status]}</p>
       ${r.anniversary ? `<dl class="invest-breakdown"><div><dt>End of actual payment month</dt><dd>${r.paymentMonthEnd}</dd></div><div><dt>Credited month reference, limited by the payment year</dt><dd>${r.creditedReference}</dd></div><div><dt>First-payment reference used</dt><dd>${r.firstPayment}</dd></div><div><dt>${r.years}-year anniversary</dt><dd>${r.anniversary}</dd></div><div><dt>Withdrawal date entered</dt><dd>${r.withdrawalOn}</dd></div></dl>` : ''}
       ${r.closure ? `<p>${closureText[r.closure]}</p>` : ''}</div>`;
    } catch (error) {
      result.textContent = error.message;
    }
  });
  sync();
  bindKibbutzDepositsPanel();
  bindAccountPanel();
  bindWithholdingPanel();
}
