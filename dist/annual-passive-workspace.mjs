import {ANNUAL_PASSIVE_TYPES} from './annual-passive.mjs';
const number=field=>field.value===''?NaN:Number(field.value);
export function mountAnnualPassive({container,claimYear,onEdit}){
 let sequence=0;
 container.innerHTML=`<section class="finance-box"><span class="eyebrow">OPTIONAL · ORDINARY ISRAELI INTEREST & DIVIDENDS</span><h4>Keep investment income and its withholding separate.</h4><p>Add the verified taxable income, not the account balance or net cash received. Include each income amount and tax deduction once. These records join the annual taxable-income total and additional-tax calculation, and the ledger shows their tax alongside earned-income tax.</p><label class="check"><input id="reconcilePassiveAge60" type="checkbox" disabled><span>Compare age-60 tax bands for interest</span></label><p class="field-help">Select this if you reached age 60 during the tax year or earlier and have verified the interest category. For indexed interest the ledger compares where it can fall in the bands when you have other investments. For unindexed interest it compares the stated 15% rate with a lower-band illustration. If either comparison changes the tax, the balance needs review.</p><div data-passive-rows></div><button type="button" data-passive-add class="button secondary">+ Add interest or dividend</button><label class="check"><input id="reconcilePassiveScope" type="checkbox" disabled><span>I verified Israeli-source ordinary treatment, ownership and applicable rates. For interest I verified nonbusiness treatment, post-2011 accrual, the applicable indexation and any payer relationships, financing expenses, exemptions and deductions. For bond interest I verified that the interest came from a fully indexed Israeli security. I selected the age-60 option if I reached age 60 during the tax year or earlier and am checking whether age-60 rates affect interest. These records exclude securities gains, foreign income or tax, rent, trust or company attribution, and special dividend regimes. Any loss offsets or expense allocation in the entered taxable base were independently resolved. Selected personal deductions are applied to earned income here. The detailed pension worksheet requires a separate mixed-income review.</span></label><p class="field-help">The 30% dividend category requires the actual substantial-holder test, including the preceding twelve months. MAS does not determine that status. Interest at a maximum rate can need a lower ordinary rate in other profiles. Use the dedicated investment worksheets for those cases.</p><p class="field-help">Copy original withholding and any same-year amount already returned separately. A positive earlier-use amount requires full tax-account review; an advance offset must not simply be subtracted again from annual withholding. The download retains source amounts; this is not official Form 1301/867 field mapping. If credits exceed ordinary earned-income tax, the combined balance is withheld pending credit-allocation review.</p><div class="inline-actions"><a href="https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=40" target="_blank" rel="noopener">Tax Authority guide · dividends and interest ↗</a><a href="https://www.gov.il/he/pages/guide-to-taxes-on-income-from-deposits-and-savings-and-tax-relief-programs?chapterIndex=2" target="_blank" rel="noopener">Tax Authority guide · age-60 interest bands ↗</a><a href="./legal/income-tax-ordinance-btl.pdf#page=120" target="_blank" rel="noopener">§§125B–125C ↗</a><a href="#investments/surcharge">Explore both additional-tax layers →</a></div><p data-passive-count class="field-help" role="status">No investment records selected.</p></section>`;
 const rows=container.querySelector('[data-passive-rows]'),addButton=container.querySelector('[data-passive-add]'),scope=container.querySelector('#reconcilePassiveScope'),count=container.querySelector('[data-passive-count]');
 addButton.insertAdjacentHTML('afterend',`<details class="finance-box" data-bank-refund-panel hidden>
  <summary>Reconcile a refund that covers several bank records</summary>
  <p>Use this when the amount already returned is confirmed for the same taxpayer, tax year and bank records, and the refund is recorded as one total.</p>
  <label class="check"><input data-bank-refund-use type="checkbox"><span>Use one combined bank-refund amount</span></label>
  <label data-bank-refund-label hidden>Refund principal already received · ₪<input data-bank-refund-amount type="number" min="0" max="1000000000" step="0.01" disabled></label>
  <p>Enter the original withholding on each bank record and 0 for its individual refund when using the combined amount. For the 2025 return, use the original certified withholding in field 043.</p>
  <div class="inline-actions"><a href="#investments/interest">Open the bank-interest filing worksheet →</a><a href="legal/evidence/followup-bank-refund-routing-2024.pdf#page=43" target="_blank" rel="noopener">Read the 2024 Tax Authority reconciliation instructions ↗</a></div>
 </details>`);
 const bankRefundPanel=container.querySelector('[data-bank-refund-panel]');
 const bankRefundUse=container.querySelector('[data-bank-refund-use]');
 const bankRefundLabel=container.querySelector('[data-bank-refund-label]');
 const bankRefundAmount=container.querySelector('[data-bank-refund-amount]');
 const age60=container.querySelector('#reconcilePassiveAge60');
 const all=()=>[...rows.querySelectorAll('[data-annual-passive]')];
 const resetBankRefund=()=>{bankRefundUse.checked=false;bankRefundAmount.value='';};
 function sync(){
  const entries=all(), total=entries.length;
  const hasBank=entries.some(row=>row.querySelector('[data-passive-kind]').value.startsWith('bank-interest-'));
  bankRefundPanel.hidden=!hasBank;
  if(!hasBank)resetBankRefund();
  const refundEnabled=hasBank&&bankRefundUse.checked;
  bankRefundAmount.required=refundEnabled;
  bankRefundAmount.disabled=bankRefundLabel.hidden=!refundEnabled;
  addButton.disabled=total>=20;scope.disabled=total===0;age60.disabled=total===0;
  if(!total)age60.checked=false;
  scope.required=total>0;
  count.textContent=total?total+' anonymous investment record'+(total===1?'':'s')+' · verify the original certificate year and separate tax amounts.':'No investment records selected.';
 }
 function syncDividendLoss(row){
  const input=row.querySelector('[data-passive-loss-eligible]');
  const eligible=['dividend-25','security-interest-25'].includes(row.querySelector('[data-passive-kind]').value);
  input.disabled=input.closest('label').hidden=!eligible;
  if(!eligible)input.checked=false;
 }
 function edited(){scope.checked=false;onEdit();}
 function add(values={}){
  if(all().length>=20)return;
  const id=++sequence,row=document.createElement('fieldset');row.dataset.annualPassive='passive-'+id;
  const field=(key,label,value,attrs='')=>`<label>${label}<input data-passive-${key} type="number" min="0" max="1000000000" step="any" value="${value}" required ${attrs}></label>`;
  row.innerHTML=`<legend>Investment record ${id}</legend><div class="finance-two"><label>Certificate / record tax year<input data-passive-year type="number" min="2024" max="2026" step="1" value="${values.year??claimYear()}" required></label><label>Verified income category<select data-passive-kind>${Object.entries(ANNUAL_PASSIVE_TYPES).map(([key,type])=>`<option value="${key}">${type.label}</option>`).join('')}</select></label>${field('income','Verified taxable income · ₪',values.income??0)}${field('withheld','Original Israeli tax withheld · ₪',values.withheld??0)}${field('returned','Tax already returned / refunded · ₪',values.returned??0)}${field('used','Tax already credited elsewhere · ₪',values.previouslyUsed??0)}</div><label class="check"><input type="checkbox" data-passive-verified required><span>I reconciled this record’s year, taxable base, applicable category, original withholding and prior returns/uses. It is not included in another income record.</span></label><label class="check" hidden><input type="checkbox" data-passive-loss-eligible disabled><span>Use available current-year securities losses on this eligible securities income after the selected share-gain offset. I verified the interest or dividend was paid on a security in this tax year and that the selected loss has not already reduced the amount entered.</span></label><button type="button" class="subtle" data-passive-remove>Remove investment record ${id}</button>`;
  rows.append(row);if(values.kind)row.querySelector('[data-passive-kind]').value=values.kind;syncDividendLoss(row);sync();edited();
 }
 addButton.addEventListener('click',()=>add());
 rows.addEventListener('click',event=>{const button=event.target.closest('[data-passive-remove]');if(button){button.closest('[data-annual-passive]').remove();sync();edited();}});
 const invalidate=event=>{
  if(event.target===scope){onEdit();return;}
  const row=event.target.closest('[data-annual-passive]');if(row&&event.target!==row.querySelector('[data-passive-verified]')){row.querySelector('[data-passive-verified]').checked=false;syncDividendLoss(row);}
  sync();
  scope.checked=false;onEdit();
 };
 for(const type of ['input','change'])container.addEventListener(type,invalidate);
 sync();
 return {
  read(){return {passiveScopeVerified:scope.checked,passiveAge60Bands:age60.checked,bankRefundPrincipal:bankRefundUse.checked?number(bankRefundAmount):null,passiveRecords:all().map(row=>({key:row.dataset.annualPassive,year:number(row.querySelector('[data-passive-year]')),kind:row.querySelector('[data-passive-kind]').value,income:number(row.querySelector('[data-passive-income]')),withheld:number(row.querySelector('[data-passive-withheld]')),returned:number(row.querySelector('[data-passive-returned]')),previouslyUsed:number(row.querySelector('[data-passive-used]')),lossEligible:row.querySelector('[data-passive-loss-eligible]').checked,recordsVerified:row.querySelector('[data-passive-verified]').checked}))};},
  clear(){rows.replaceChildren();sequence=0;scope.checked=false;sync();},
  invalidateYear(){scope.checked=false;resetBankRefund();sync();},
  add
 };
}
