import {
 allocateArrears, allocateVacationPayout, lateWageLookback, lateWageCompensation,
 ARREARS_FIRST_RECEIPT_YEAR, VACATION_FIRST_RECEIPT_YEAR, SPREADING_LAST_RECEIPT_YEAR,
} from './income-timing.mjs';

const ils = new Intl.NumberFormat('en-IL', {style:'currency', currency:'ILS'});
const money = agorot => ils.format(agorot / 100);

function mountLateWageCompensation(parent) {
 const panel=document.createElement('details');
 panel.id='lateWageCompensationWorkspace';
 panel.className='finance-sources';
 panel.innerHTML=`<summary><strong id="lateWageCompensationTitle" tabindex="-1">Check compensation for late payment of wages</strong></summary>
  <p>Enter the statutory compensation separately from the wages themselves. The exemption first uses the verified indexation and interest on the late wages. Any month over its threshold triggers a separate tax component.</p>
  <form>
   <div class="finance-two">
    <label>Compensation receipt date<input name="receivedDate" type="date" min="2025-01-01" max="2026-12-31" required></label>
    <label>Statutory compensation received (₪)<input name="compensation" type="number" min="0" max="1000000000000" step="0.01" required></label>
    <label>Verified indexation and interest limit (₪)<input name="linkageAndInterest" type="number" min="0" max="1000000000000" step="0.01" required></label>
    <label>Verified tax component within the capped amount (₪)<input name="taxComponent" type="number" min="0" max="1000000000000" step="0.01"></label>
   </div>
   <p class="field-help">The tax component is the part of the compensation attributable to wages that would have been paid as tax if they had been paid on time. Leave it blank if it has yet to be established.</p>
   <p data-late-wage-window></p>
   <div class="finance-two" data-late-wage-maxima></div>
   <label class="check"><input name="verified" type="checkbox" required><span>I verified the statutory compensation and the taxable income in all 24 preceding months used here.</span></label>
   <div class="inline-actions"><button type="submit" class="primary">Check the compensation →</button><button type="reset" class="subtle">Clear</button></div>
   <p role="status"></p>
  </form>
  <div class="finance-output" data-late-wage-result aria-live="polite" hidden></div>
  <p><a href="./legal/income-tax-ordinance-btl.pdf#page=24" target="_blank" rel="noopener">Income Tax Ordinance · §9(21) ↗</a> · <a href="./legal/evidence/deposit-annual2025.pdf#page=55" target="_blank" rel="noopener">2025 guide · exempt income ↗</a></p>`;
 parent.append(panel);
 const form=panel.querySelector('form'),fields=form.elements;
 const range=form.querySelector('[data-late-wage-window]'),maxima=form.querySelector('[data-late-wage-maxima]');
 const status=form.querySelector('[role="status"]'),output=panel.querySelector('[data-late-wage-result]');
 const clear=()=>{status.textContent='';output.hidden=true;output.replaceChildren();};
 const refreshWindow=()=>{
  range.textContent='';maxima.replaceChildren();
  if(!fields.receivedDate.value)return;
  try {
   const {first,last,years}=lateWageLookback(fields.receivedDate.value);
   range.textContent=`Calendar reference ${first} to ${last}. Use only the months in that period for each year's maximum.`;
   maxima.innerHTML=years.map(({year,ceiling})=>`<label>${year} · Highest monthly taxable income (₪)<input name="income${year}" type="number" min="0" max="1000000000000" step="0.01" aria-describedby="lateWageCeiling${year}" required><small id="lateWageCeiling${year}">Threshold ${ils.format(ceiling)}</small></label>`).join('');
  } catch(error){status.textContent=error.message;}
 };
 form.addEventListener('input',event=>{
  if(event.target!==fields.verified)fields.verified.checked=false;
  clear();if(event.target===fields.receivedDate)refreshWindow();
 });
 form.addEventListener('reset',()=>{clear();queueMicrotask(refreshWindow);});
 form.addEventListener('submit',event=>{
  event.preventDefault();clear();
  try {
   const monthlyMaxima=Object.fromEntries([...maxima.querySelectorAll('input')].map(input=>[input.name.slice(6),input.valueAsNumber]));
   const result=lateWageCompensation({receivedDate:fields.receivedDate.value,monthlyMaxima,recordsVerified:fields.verified.checked,
    compensation:fields.compensation.valueAsNumber,linkageAndInterest:fields.linkageAndInterest.valueAsNumber,
    taxComponent:fields.taxComponent.value===''?null:fields.taxComponent.valueAsNumber});
   const component=result.taxComponent===null?'Needs verification':ils.format(result.taxComponent);
   const exempt=result.remainingExempt===null?'Needs the tax component':ils.format(result.remainingExempt);
   const reason=result.limitTriggered?'At least one month exceeded its threshold.':'None of the entered months exceeded its threshold.';
   const filing=fields.receivedDate.value.startsWith('2025')?'<p>For the 2025 return, list the verified exempt portion in Form 1301 item 45 and include it in the field 209 total. <a href="./legal/evidence/filing-form1301-2025.pdf#page=9" target="_blank" rel="noopener">Form 1301 · exempt amounts ↗</a></p>':'';
   output.innerHTML=`<h4>Compensation under §9(21)</h4><p>${reason}</p><dl class="invest-breakdown">
    <div><dt>Within the indexation and interest limit</dt><dd>${ils.format(result.cappedCompensation)}</dd></div>
    <div><dt>Amount outside this exemption limit</dt><dd>${ils.format(result.aboveCap)}</dd></div>
    <div><dt>Tax component payable under the rule</dt><dd>${component}</dd></div>
    <div><dt>Remaining exempt compensation</dt><dd>${exempt}</dd></div></dl>${filing}
    <p>Review the wages and any amount outside this exemption separately. The calendar reference uses the 24 complete months before the receipt month.</p>`;
   output.hidden=false;
  } catch(error){status.textContent=error.message;}
 });
}

export function bindArrearsWorkspace() {
 const panel = document.createElement('details');
 panel.id = 'arrearsWorkspace';
 panel.className = 'explainer';
 panel.innerHTML = `
 <summary><div><span class="eyebrow">§8(c)(1)–(2) · פריסת הכנסה</span><strong>Back pay, pension arrears and unused vacation</strong></div><span aria-hidden="true">＋</span></summary>
 <div class="finance-body">
  <h3 id="arrearsTitle" tabindex="-1">Which years count for the tax calculation?</h3>
  <p>The rule depends on what you were paid for. Back pay and qualifying pension arrears follow the years the payer identifies. A payout for unused vacation is divided into equal shares.</p>
  <form id="arrearsForm">
   <fieldset class="tm-row"><legend>Payment details</legend>
    <label>Type of payment<select data-spreading-type><option value="arrears">Back pay</option><option value="pension">Qualifying pension arrears</option><option value="vacation">Payout for unused vacation</option></select></label>
    <label>Year you received the payment<input type="number" data-receipt-year min="${ARREARS_FIRST_RECEIPT_YEAR}" max="${SPREADING_LAST_RECEIPT_YEAR}" value="${SPREADING_LAST_RECEIPT_YEAR}" aria-describedby="arrearsReceiptHelp" required></label>
    <p class="field-help" id="arrearsReceiptHelp"></p>
    <p data-pension-criteria hidden>The payer should confirm the pension type and breakdown. Tax Authority guidance lists budgetary retirement and survivor pensions, pensions and survivor pensions paid by a pension provident fund, and loss-of-earning-capacity pensions. The rule applies to qualifying arrears paid from 1 January 2011. <a href="./legal/evidence/followup-historical-timing-instructions2012.pdf#page=2" target="_blank" rel="noopener">Read the Tax Authority guidance ↗</a></p>
    <fieldset class="arrears-branch" data-arrears-fields><legend>Payer’s breakdown</legend>
     <p class="field-help">Enter all amounts from the payer’s statement. The window includes the receipt year and five previous years. Amounts from earlier years stay in the receipt year.</p>
     <div data-arrears-rows></div>
     <button type="button" class="subtle" data-add-arrears>＋ Add an amount</button>
    </fieldset>
    <fieldset class="arrears-branch" data-vacation-fields hidden disabled><legend>Vacation payout and years</legend>
     <p class="field-help">The last year is always the receipt year. The limit is six years or the relevant years of employment, whichever is fewer. Use the verified number of whole years eligible for this payment.</p>
     <label>Gross vacation payout in shekels<input type="number" data-vacation-amount min="0.01" max="999999999.99" step="0.01" inputmode="decimal" value="60000" required></label>
     <div class="finance-two">
      <label>Verified eligible service years<input type="number" data-eligible-years min="1" max="100" value="10" required></label>
      <label>Calculation years to request<input type="number" data-requested-years min="1" max="6" value="6" required></label>
     </div>
    </fieldset>
   </fieldset>
   <div class="inline-actions"><button type="submit" class="primary">Show the calculation years →</button><button type="reset" class="subtle">Reset example</button></div>
   <p data-arrears-message role="status"></p>
  </form>
  <section class="finance-output arrears-output" aria-labelledby="arrearsResultTitle" aria-live="polite" hidden></section>
  <details class="finance-sources"><summary>Prepare the request and read the sources</summary>
   <p>Ask the payer for the amount attributable to each year. Submit Form 116ג with the supporting records. The Tax Authority describes tax coordination during the receipt year for back pay from a former employer or pension arrears. After year-end, the request can be made with the return for the receipt year.</p>
   <p>The allocation is for calculating tax. Circular 2/2022 explains that a person who is otherwise exempt from filing does not have to file returns for each earlier year solely because of this request. Income and withholding are reported in the receipt year. Check the filing or refund deadline separately, especially when using an older receipt year.</p>
   <p><a href="#ordinance/סעיף_8">Income Tax Ordinance §8(c)(1)–(2)</a> · <a href="./legal/evidence/severance-circular2-2022.pdf#page=2" target="_blank" rel="noopener">Circular 2/2022 · arrears ↗</a> · <a href="./legal/evidence/severance-circular2-2022.pdf#page=4" target="_blank" rel="noopener">Circular 2/2022 · vacation pay ↗</a> · <a href="https://www.gov.il/he/service/itc-request-spread-income-over-number-years" target="_blank" rel="noopener">Official Form 116ג service ↗</a></p>
  </details>
 </div>`;
 document.getElementById('incomeTimingWorkspace').before(panel);
 mountLateWageCompensation(panel.querySelector('.finance-body'));
 const form = panel.querySelector('form');
 const rows = form.querySelector('[data-arrears-rows]');
 const type = form.querySelector('[data-spreading-type]');
 const receipt = form.querySelector('[data-receipt-year]');
 const receiptHelp = form.querySelector('#arrearsReceiptHelp');
 const pensionCriteria = form.querySelector('[data-pension-criteria]');
 const arrearsFields = form.querySelector('[data-arrears-fields]');
 const vacationFields = form.querySelector('[data-vacation-fields]');
 const add = form.querySelector('[data-add-arrears]');
 const message = form.querySelector('[data-arrears-message]');
 const output = panel.querySelector('.arrears-output');

 function refreshRows() {
  add.disabled = rows.children.length >= 20;
  for (const [index, row] of Array.from(rows.children).entries()) {
   row.querySelector('legend').textContent = 'Amount ' + (index + 1);
   row.querySelector('button').disabled = rows.children.length === 1;
  }
 }

 function appendRow(year = '', amount = '') {
  const row = document.createElement('fieldset');
  row.className = 'arrears-row';
  row.innerHTML = `<legend></legend><div class="finance-two">
   <label>Year the payer attributed it to<input type="number" data-attributed-year min="1900" max="${SPREADING_LAST_RECEIPT_YEAR}" required></label>
   <label>Gross arrears in shekels<input type="number" data-arrears-amount min="0.01" max="999999999.99" step="0.01" inputmode="decimal" required></label>
   </div><button type="button" class="subtle" data-remove-arrears>Remove this amount</button>`;
  row.querySelector('[data-attributed-year]').value = year;
  row.querySelector('[data-arrears-amount]').value = amount;
  rows.append(row);
  return row;
 }

 function clearResult() {
  output.hidden = true;
  output.replaceChildren();
  message.textContent = '';
 }

 function setExample() {
  type.value = 'arrears';
  rows.replaceChildren();
  appendRow(2020, 3000);
  appendRow(2021, 6000);
  appendRow(2025, 9000);
  refreshRows();
  updateMode();
 }

 function updateMode() {
  const vacation = type.value === 'vacation';
  vacationFields.hidden = vacationFields.disabled = !vacation;
  arrearsFields.hidden = arrearsFields.disabled = vacation;
  pensionCriteria.hidden = type.value !== 'pension';
  receipt.min = vacation ? VACATION_FIRST_RECEIPT_YEAR : ARREARS_FIRST_RECEIPT_YEAR;
  receiptHelp.textContent = `This worksheet covers payments received from ${receipt.min} through ${receipt.max}.`;
  clearResult();
 }

 setExample();
 form.addEventListener('input', clearResult);
 type.addEventListener('change', updateMode);
 form.addEventListener('reset', setExample);
 form.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button === add) {
   appendRow().querySelector('input').focus();
  } else if (button?.hasAttribute('data-remove-arrears')) {
   const row = button.closest('fieldset');
   (row.nextElementSibling ?? row.previousElementSibling)?.querySelector('input').focus();
   row.remove();
  } else {
   return;
  }
  refreshRows();
  clearResult();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  clearResult();
  try {
   const receiptYear = receipt.valueAsNumber;
   const vacation = type.value === 'vacation';
   const result = vacation
    ? allocateVacationPayout({
      receiptYear,
      amount: form.querySelector('[data-vacation-amount]').value,
      eligibleYears: form.querySelector('[data-eligible-years]').valueAsNumber,
      requestedYears: form.querySelector('[data-requested-years]').valueAsNumber,
     })
    : allocateArrears({
      receiptYear,
      items: Array.from(rows.children, row => ({
       year: row.querySelector('[data-attributed-year]').valueAsNumber,
       amount: row.querySelector('[data-arrears-amount]').value,
      })),
     });
   const explanation = vacation
    ? `The maximum for this payment is ${result.maximumYears} years. The requested period divides ${money(result.total)} into ${result.rows.length === 1 ? 'one share' : result.rows.length + ' equal shares'}.`
    : `${money(result.total)} in total. ${money(result.older)} from before ${result.firstYear} stays in ${result.receiptYear}, the year you received it.`;
   const period = result.firstYear === receiptYear ? String(receiptYear) : `${result.firstYear}–${receiptYear}`;
   output.innerHTML = `
    <h4 id="arrearsResultTitle">${period} calculation window</h4>
    <p>${explanation}</p>
    <ol aria-label="Payment by tax calculation year" class="arrears-chart">${result.rows.map(({year,agorot}) => `
     <li><strong>${year}</strong><span aria-hidden="true"><i style="width:${agorot / result.total * 100}%"></i></span><b>${money(agorot)}</b></li>`).join('')}</ol>
    ${result.roundedShares ? '<p class="field-help">Displayed shares are rounded to the nearest agora. Use the exact payment total and confirm the treatment of any rounding difference on the assessment.</p>' : ''}
    <p class="field-help">To calculate tax, the Tax Authority uses the applicable income, rates and relief for each year. This chart shows the allocation of the entered payment.</p>`;
   output.hidden = false;
   message.textContent = `Calculation years shown for ${period}.`;
  } catch (error) {
   message.textContent = error.message;
  }
 });
}
