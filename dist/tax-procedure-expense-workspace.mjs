import {taxProcedureExpense} from './business-deductions.mjs';

const format = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});

export function bindTaxProcedureExpense() {
 const panel = document.createElement('details');
 panel.className = 'explainer dp-workspace';
 panel.id = 'taxProcedureExpenseWorkspace';
 panel.innerHTML = `<summary><strong id="taxProcedureExpenseTitle" tabindex="-1">Tax return and appeal costs · הוצאות הכנת דוח, שומה וערעור</strong><span>＋</span></summary>
  <div class="method">
   <h3>Which expense can you deduct, and in which year?</h3>
   <p>Section 17(11) covers preparing a tax return and dealing with tax assessments or appeals. For one verified expense, compare the year it belongs to and the conditions that affect the amount.</p>
   <form id="taxProcedureExpenseForm">
    <div class="rpt-grid">
     <label>Tax year<select name="year"><option>2026</option><option>2025</option><option>2024</option><option>2023</option></select></label>
     <label>Expense type<select name="kind"><option value="return">Preparing a tax return</option><option value="assessment">Handling an assessment</option><option value="appeal">Court appeal or books committee objection</option></select></label>
     <label>Related income<select name="income"><option value="business">Business or profession</option><option value="other">Other verified eligible income</option></select></label>
     <label id="taxExpenseBooks">Business books and return<select name="books"><option value="">Select verified position</option><option value="based-on-books">Books kept and return based on them</option><option value="missing-books">Books missing or return not based on them</option></select></label>
     <label id="taxExpenseBasis">Reporting basis<select name="accounting"><option value="cash">Cash</option><option value="accrual">Accrual</option></select></label>
     <label><span id="taxExpenseDateLabel">Date you paid for return preparation</span><input name="eventDate" type="date" required></label>
     <label>Expense claimed · ₪<input name="paid" type="number" min="0" max="1000000000" step=".01" required></label>
     <label id="taxExpenseFinding">Court or committee finding<select name="appealFinding"><option value="">Select verified position</option><option value="clear">No finding of both harassment and lack of reasonable justification</option><option value="barred">Found both harassment and lack of reasonable justification</option></select></label>
     <label id="taxExpenseAward">Costs awarded in your favor for this appeal · ₪<input name="awarded" type="number" min="0" max="1000000000" value="0" step=".01" required></label>
    </div>
    <label class="rpt-check"><input name="confirmed" type="checkbox"> I checked that the expense relates to this taxable income and has not already been claimed. Any costs award entered relates to the same proceeding.</label>
    <button type="submit" class="primary">Calculate the deduction</button>
   </form>
   <div class="dp-result" id="taxProcedureExpenseResult" role="status" aria-live="polite" hidden></div>
   <details class="dp-sources"><summary>What records should I check?</summary>
    <p>Keep the invoice and payment or service record, books where required, and the actual court or committee decision. The Tax Authority explains that return preparation belongs to the payment year on a cash basis or the year the representative actually supplied the service on an accrual basis. Verify the recognition date separately for assessment and appeal costs.</p>
    <div class="inline-actions">
     <a href="./legal/income-tax-ordinance-btl.pdf#page=34" target="_blank" rel="noopener">Ordinance §17(11) ↗</a>
     <a href="./legal/evidence/deposit-annual2025.pdf#page=78" target="_blank" rel="noopener">Tax Authority guide, expense item 10 ↗</a>
    </div>
   </details>
  </div>`;
 document.getElementById('deductionsWorkspace').after(panel);
 const byId = id => panel.querySelector('#'+id);
 const form = byId('taxProcedureExpenseForm');
 const field = name => form.elements.namedItem(name);
 const result = byId('taxProcedureExpenseResult');
 const showField = (id,name,visible) => {
  byId(id).hidden = !visible;
  field(name).disabled = !visible;
 };
 const sync = () => {
  const kind = field('kind').value;
  showField('taxExpenseBooks','books',field('income').value === 'business');
  showField('taxExpenseBasis','accounting',kind === 'return');
  showField('taxExpenseFinding','appealFinding',kind === 'appeal');
  showField('taxExpenseAward','awarded',kind === 'appeal');
  byId('taxExpenseDateLabel').textContent = kind !== 'return' ? 'Verified recognition date' :
   field('accounting').value === 'cash' ? 'Date you paid for return preparation' : 'Date the representative supplied the service';
 };
 sync();
 form.addEventListener('input', event => {
  result.hidden = true;
  result.textContent = '';
  if (event.target !== field('confirmed')) field('confirmed').checked = false;
  if (event.target === field('accounting') || event.target === field('kind')) field('eventDate').value = '';
  sync();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  result.hidden = false;
  try {
   const r = taxProcedureExpense({
    year:Number(field('year').value), kind:field('kind').value, accounting:field('accounting').value,
    eventDate:field('eventDate').value, paid:field('paid').valueAsNumber,
    awarded:field('awarded').disabled ? 0 : field('awarded').valueAsNumber,
    income:field('income').value, books:field('books').value, appealFinding:field('appealFinding').value,
    confirmed:field('confirmed').checked,
   });
   result.innerHTML = `<h4>Deduction in the selected year · ${format.format(r.deduction)}</h4>
    <p>Recognition year from the supplied date: ${r.recognitionYear}. Amount after any costs award: ${format.format(r.net)}.</p>
    ${r.matchingYear ? '' : '<p>The verified date falls in a different tax year.</p>'}
    ${r.booksBar ? '<p>The business expense is barred because the required books-and-return condition was not met.</p>' : ''}
    ${r.appealBar ? '<p>The finding bars this appeal expense.</p>' : ''}
    ${r.awardExceedsClaim ? '<p>Review the portion of the award above the claimed expense separately.</p>' : ''}`;
  } catch (error) {
   result.textContent = error.message;
  }
 });
}
