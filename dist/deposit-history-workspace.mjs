import {depositAccrualSplit} from './deposit-interest.mjs';

const money = new Intl.NumberFormat('en-IL', {style:'currency', currency:'ILS'});

export function bindDepositHistory(container) {
  const workspace = document.createElement('details');
  workspace.id = 'depositHistory';
  workspace.className = 'finance-box deposit-body deposit-next deposit-history';
  workspace.innerHTML = `
    <summary>Split interest from an older deposit</summary>
    <h4 id="depositHistoryTitle" tabindex="-1">One interest payment, several rates</h4>
    <p>The rate can depend on when the interest accrued. Split one continuous payment across the ordinary rate periods, or include a verified exemption carried over from before the 2003 reform.</p>
    <p><a href="#investments/interest/legacy-exemption">Calculate the 1995 indexed addition for a deposit paid before repeal</a></p>
    <div class="deposit-grid">
      <form>
        <div class="deposit-fields">
          <label>Accrual start<input name="start" type="date" max="9999-12-31" required></label>
          <label>Accrual end<input name="end" type="date" max="9999-12-31" required></label>
        </div>
        <p class="field-help">Use the bank’s accrual period. This worksheet measures elapsed calendar days from the start up to the end boundary. Use the payment date only when it is also the accrual end.</p>
        <label>Interest to allocate · ₪<input name="interest" type="number" min="0" max="1000000000" step="0.01" required></label>
        <p class="field-help">Use verified taxable interest for the ordinary split. When checking the 2003 transition, include the interest covered by the prior exemption. Leave principal and separately exempt indexation out of both amounts.</p>
        <label>Which transition applies?<select name="transition">
          <option value="ordinary">Ordinary rate periods from 2003 onward</option>
          <option value="before-may-2000">2003 reform · approved and opened before 8 May 2000</option>
          <option value="may-2000-onward">2003 reform · approved or opened on or after 8 May 2000</option>
        </select></label>
        <div data-prior-exemption hidden>
          <label data-withdrawal-boundary hidden>First taxable accrual date<input name="taxableFrom" type="date" min="2003-01-02" max="9999-12-31" disabled></label>
          <p class="field-help" data-withdrawal-help hidden>Use the accrual boundary confirmed by the bank for the first withdrawal available after 1 January 2003 that preserves interest and other returns already earned. The Tax Authority’s examples distinguish losing a future bonus from cutting interest already earned.</p>
          <label class="check"><input name="priorExemption" type="checkbox" disabled><span>I verified that this deposit qualified for the pre-reform interest exemption and checked the applicable deposit cohort.</span></label>
        </div>
        <label>Indexation for the whole period<select name="kind" required>
          <option value="">Choose the verified category</option>
          <option value="indexed">Fully indexed</option>
          <option value="unindexed">Unindexed or partially indexed</option>
        </select></label>
        <label>2006 and 2012 rate changes<select name="laterMode">
          <option value="standard">Standard dates</option>
          <option value="contract">Use verified dates for this contract</option>
        </select></label>
        <div data-contract-cutoffs hidden>
          <p class="field-help">A later date requires a deposit that was both approved and opened before the relevant law was published. Use the first accrual date the bank confirms for the new rate, based on when a withdrawal was allowed without worsening the contract terms.</p>
          <label>Date by which the deposit was approved and opened<input name="established" type="date" max="9999-12-31" disabled></label>
          <div class="deposit-fields">
            <label>First day under the 2006 rates<input name="from2006" type="date" min="2006-01-01" max="9999-12-31" value="2006-01-01" disabled></label>
            <label>First day under the 2012 rates<input name="from2012" type="date" min="2012-01-01" max="9999-12-31" value="2012-01-01" disabled></label>
          </div>
          <p class="field-help">Keep the standard date for either change that applies on schedule. If your bank supplied amounts by period, reconcile to those amounts before using this day-based estimate.</p>
        </div>
        <label class="check">
          <input name="standard" type="checkbox" required>
          <span>I checked the contract and bank record. This payment can be allocated by elapsed days, the selected 2003 treatment and later accrual dates apply, and one indexation category applies throughout.</span>
        </label>
        <div class="inline-actions">
          <button type="submit" class="button primary">Split the interest →</button>
          <button type="button" class="text-button" data-history-example>Try an example</button>
          <button type="button" class="text-button" data-transition-example>Try a 2003 transition</button>
          <button type="button" class="text-button" data-contract-example>Try delayed rate changes</button>
        </div>
        <p class="field-help" role="status" data-history-status></p>
      </form>
      <div class="deposit-history-result" data-history-result>
        <p>For a deposit that crosses a rate change, the worksheet allocates the interest by each period’s share of the total days.</p>
      </div>
    </div>
    <details class="deposit-source-details">
      <summary>Transition dates and sources</summary>
      <p>Amendment 132 section 90(יב) distinguishes the 2003 cohorts. The 2005 and 2011 Acts preserve separate exceptions for contracts approved and opened before 10 August 2005 and 6 December 2011, respectively. For a postponed change, use the verified first accrual date at the new rate. Coinciding or overlapping transitions require separate review.</p>
      <p><a href="legal/evidence/followup-deposit-history-circular2002.pdf#page=5" target="_blank" rel="noopener">Tax Authority circular · 2003 transition and examples ↗</a> · <a href="legal/evidence/followup-deposit-history-amendment147.pdf#page=59" target="_blank" rel="noopener">2005 Act ↗</a> · <a href="legal/evidence/followup-deposit-history-taxburden2011.pdf#page=10" target="_blank" rel="noopener">2011 Act ↗</a> · <a href="legal/evidence/deposit-annual2025.pdf#page=42" target="_blank" rel="noopener">Tax Authority’s 2025 guide ↗</a></p>
    </details>`;
  container.append(workspace);
  const form = workspace.querySelector('form');
  const fields = form.elements;
  const output = workspace.querySelector('[data-history-result]');
  const status = workspace.querySelector('[data-history-status]');
  const exemption = workspace.querySelector('[data-prior-exemption]');
  const withdrawal = workspace.querySelector('[data-withdrawal-boundary]');
  const withdrawalHelp = workspace.querySelector('[data-withdrawal-help]');
  const contract = workspace.querySelector('[data-contract-cutoffs]');
  const syncTransition = () => {
    const ordinary = fields.transition.value === 'ordinary';
    const older = fields.transition.value === 'before-may-2000';
    exemption.hidden = ordinary;
    fields.priorExemption.disabled = ordinary;
    fields.priorExemption.required = !ordinary;
    withdrawal.hidden = !older;
    withdrawalHelp.hidden = !older;
    fields.taxableFrom.disabled = !older;
    fields.taxableFrom.required = older;
    const useContract = fields.laterMode.value === 'contract';
    contract.hidden = !useContract;
    for (const field of [fields.established, fields.from2006, fields.from2012]) {
      field.disabled = !useContract;
      field.required = useContract;
    }
  };
  const resetResult = () => {
    output.textContent = 'Calculate to see the amount and reference rate for each period.';
    status.textContent = '';
  };

  form.addEventListener('input', event => {
    if (event.target !== fields.standard) fields.standard.checked = false;
    if (event.target !== fields.standard && event.target !== fields.priorExemption) fields.priorExemption.checked = false;
    syncTransition();
    resetResult();
  });
  workspace.querySelector('[data-history-example]').addEventListener('click', () => {
    fields.transition.value = 'ordinary';
    fields.laterMode.value = 'standard';
    fields.priorExemption.checked = false;
    syncTransition();
    fields.start.value = '2005-01-01';
    fields.end.value = '2013-01-01';
    fields.interest.value = '2922';
    fields.kind.value = 'indexed';
    fields.standard.checked = true;
    form.requestSubmit();
  });
  workspace.querySelector('[data-transition-example]').addEventListener('click', () => {
    fields.transition.value = 'before-may-2000';
    fields.laterMode.value = 'standard';
    syncTransition();
    fields.start.value = '2000-01-01';
    fields.end.value = '2006-01-01';
    fields.interest.value = '2192';
    fields.kind.value = 'indexed';
    fields.taxableFrom.value = '2005-01-01';
    fields.priorExemption.checked = true;
    fields.standard.checked = true;
    form.requestSubmit();
  });
  workspace.querySelector('[data-contract-example]').addEventListener('click', () => {
    fields.transition.value = 'ordinary';
    fields.laterMode.value = 'contract';
    fields.priorExemption.checked = false;
    syncTransition();
    fields.start.value = '2005-01-01';
    fields.end.value = '2014-01-01';
    fields.interest.value = '3287';
    fields.kind.value = 'indexed';
    fields.established.value = '2005-01-01';
    fields.from2006.value = '2007-01-01';
    fields.from2012.value = '2013-01-01';
    fields.standard.checked = true;
    form.requestSubmit();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const result = depositAccrualSplit({
        start:fields.start.value, end:fields.end.value, interest:fields.interest.valueAsNumber,
        kind:fields.kind.value, standardCutoffs:fields.standard.checked,
        reform2003:fields.transition.value === 'ordinary' ? undefined : {
          cohort:fields.transition.value, taxableFrom:fields.taxableFrom.value, priorExemptionVerified:fields.priorExemption.checked,
        },
        contractCutoffs:fields.laterMode.value === 'contract' ? {
          established:fields.established.value, from2006:fields.from2006.value, from2012:fields.from2012.value,
          verified:fields.standard.checked,
        } : undefined,
      });
      output.innerHTML = renderDepositAccrual(result);
      status.textContent = `Split into ${result.slices.length} ${result.slices.length === 1 ? 'period' : 'periods'} across ${result.totalDays.toLocaleString('en-IL')} days.`;
    } catch (error) {
      resetResult();
      status.textContent = error.message;
    }
  });
}

export function renderDepositAccrual(result) {
  return `
    <div class="deposit-history-bar" aria-hidden="true">${result.slices.map(slice => `<i style="width:${100 * slice.days / result.totalDays}%"></i>`).join('')}</div>
    <ol class="deposit-history-periods">${result.slices.map(slice => `
      <li><div><b>${slice.priorExemption ? 'Prior exemption' : slice.rate + '%'}</b><span>${slice.from} to ${slice.to} · ${slice.days.toLocaleString('en-IL')} days</span></div>
      <strong>${money.format(slice.interest)}</strong></li>`).join('')}</ol>
    <div class="deposit-total">
      <small>Tax at the reference rates</small>
      <strong>${money.format(result.referenceTax)}</strong>
      <p>See the interest allocated to each period above. This estimate applies the stated rates or ceilings before personal relief, lower bands where applicable, additional tax or withholding. The total uses the unrounded allocation.</p>
    </div>`;
}
