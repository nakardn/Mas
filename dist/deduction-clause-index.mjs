import {hasClauseAnchor} from './ordinance-model.mjs';

const deductions = [
 ['1', 'Interest on borrowed money', 'Check that the borrowed capital was used to earn the income.'],
 ['1.ב', 'Tax refund interest and the financing deduction', 'Compare the two exceptions when exempt interest is received in the same year.', [['Check refund interest','year-end/financing-refund']]],
 ['2', 'Rent paid to earn income', 'Check the rent paid for land or a building occupied to earn income.', [['Check business rent and withholding','year-end/business-rent']]],
 ['3', 'Repairs and tools', 'Check the repair or renewal of premises, plant, machinery or tools used to earn income.', [['Review business expenses','year-end/deductions']]],
 ['4', 'Bad debts and recoveries', 'Use the year the debt became bad or the year you later collected the written-off amount.', [['Trace a debt or recovery','year-end/business-bad-debt']]],
 ['5', 'Employer pension contributions', 'Check the applicable rates, conditions and any approval needed for an irregular payment.'],
 ['5א', 'Self-employed training fund contributions', 'Check the contribution against qualifying business or professional income and its annual ceiling.', [['Review the training-fund deduction','year-end/deductions']]],
 ['6', 'Preventing damage from natural hazards', 'Check measures against soil erosion, floods and other prescribed hazards.'],
 ['7', 'Precautions against air attacks', 'Check what the expense was incurred to protect against.'],
 ['8', 'Depreciation', 'Use the depreciation rules in the next division.', [['Calculate annual depreciation','year-end/depreciation/annual']]],
 ['9', 'Annual rebates to cooperative members', 'Compare the payment date and the share of transactions carried out with members.', [['Check the rebate deduction','year-end/cooperative-rebate']]],
 ['10', 'Deleted clause', 'The retained sources preserve the number as an inactive slot.'],
 ['11', 'Return preparation and appeal costs', 'Check which year the expense belongs to and whether books, a finding or a costs award affect it.', [['Check tax procedure costs','year-end/tax-procedure-expenses']]],
 ['12', 'Rent after moving for work', 'Match eligible rent paid against rent received from the permanent home within the five-year window.', [['Check the work-relocation deduction','investments/rent/compare/work-relocation']]],
 ['13', 'Lodging or rent in a development area', 'Check the separate nightly and monthly limits and the qualifying employment period.', [['Check the development-area deduction','investments/rent/compare/development-area']]],
 ['14', 'Other deductions set by regulations', 'Find the specific regulations that cover the expense.', [['Check a foreign expert’s or lecturer’s stay expenses','year-end/foreign-stay'],['Check an initial equipment deduction','year-end/initial-device'],['Check the seafarer deduction','year-end/seafarer']]],
 ['15', 'Natural-resource profit levies', 'Check the levy actually paid by the person liable under the Natural Resource Profits Taxation Law.', [['Reconcile levy payments and refunds','year-end/resource-levy']]],
];

export function renderDeductionClauseIndex(entry) {
 if (entry.number !== '17') return '';
 const rows = deductions.filter(([code]) => hasClauseAnchor(entry,entry.id+'.'+code));
 return `<details class="law-deduction-index" id="lawDeductionIndex">
  <summary>Find a deduction in §17</summary>
  <ul>${rows.map(([code,title,summary,tools=[]]) => {
   const anchor = entry.id+'.'+code;
   const label = code === '1.ב' ? '(1)(ב)' : '('+code+')';
   return `<li>
    <a class="law-deduction-text" href="#ordinance/${encodeURIComponent(anchor)}" data-law-anchor="${anchor}"><span>§17${label}</span> ${title}</a>
    <p>${summary}</p>
    ${tools.map(([label,route]) => `<a class="law-deduction-tool" href="#${route}">${label} →</a>`).join('')}
   </li>`;
  }).join('')}</ul>
 </details>`;
}
