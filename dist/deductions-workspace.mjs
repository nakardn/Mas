import {downloadBlob} from './localized-download.mjs';
import {SOURCES} from './data.mjs';
import {EXPENSE_ROWS,businessProfit,trainingDeduction,niDeduction,expensePreparation,payrollCostDeductionYear,withholdingDeductionReview,invoiceDeductionReview,cashSanctionDeductionReview} from './business-deductions.mjs';
import {csv} from './exports.mjs';
import {bookkeepingRetention} from './bookkeeping-restrictions.mjs';
const $=id=>document.getElementById(id),n=id=>$(id).value===''?NaN:Number($(id).value),c=id=>$(id).checked,fmt=v=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',maximumFractionDigits:2}).format(v);
const input=(id,label,value=0,extra='')=>`<label for="${id}">${label}<input id="${id}" type="number" min="0" max="1000000000" step="any" value="${value}" required ${extra}></label>`;
const verify=(id,text)=>`<label class="check"><input id="${id}" type="checkbox" required><span>${text}</span></label>`;
const niReturnGuide='./legal/evidence/deposit-annual2025.pdf#page=65';
const niAssessmentInstruction='./legal/evidence/followup-pension-wage-assessment-2025.pdf#page=49';
const niStandardReturn='./legal/evidence/followup-donations-form1301-2025-print.pdf';

function niFilingHelp(r){
 if(r.year!==2025)return '';
 if(r.route==='micro')return `<div class="deduction-reference"><b>2025 microbusiness filing</b><p>The filing instruction closes fields 030 and 089 for the ordinary microbusiness deduction. It describes a separate online opening when pension income is entered in fields 258 or 272 and refers to the conditions of §47A(b). Check the pension and Form 106 records for that route.</p><p><a href="./legal/evidence/followup-pension-wage-assessment-2025.pdf#page=14">Tax Authority instruction · microbusiness reporting</a></p></div>`;
 if(r.route!=='nonwage')return '';
 const filing=r.filing2025;
 const component=filing?.excessIncomeItem2aField
  ? `<p><strong>${fmt(filing.excessIncomeComponent)}</strong> is the excess-refund income component for item 2(a), field <strong>${filing.excessIncomeItem2aField}</strong>. Check what the return already includes for this person before adding this amount.</p>`
  : filing
   ? `<p>Item 54 uses field <strong>${filing.item54Field}</strong> for this person. The eligible principal after refunds is <strong>${fmt(filing.principalBeforeIncomeCap)}</strong> before the 52% calculation and the income cap. There is no excess-refund income component in this comparison.</p>`
   : '<p>For a verified self-employed certificate, choose the taxpayer’s column above to show the filing fields and the amount for the selected case.</p>';
 return `<div class="deduction-reference" id="niFiling2025Result">
  <b>2025 Form 1301 · National Insurance</b>
  ${component}
  <p>Item 54 uses fields 030 and 089 for payments. Item 2(a) uses 250 and 270 for covered self-employed benefits and refunds. Use the annual National Insurance certificate for the person whose payments or refund are shown.</p>
  <p>If the payment is for a prior year, check the online-only fields 130 and 189 against the certificate. The filing instruction identifies these fields even if the taxpayer stopped being self-employed. Check the applicable allocation before entering the payments.</p>
  <div class="inline-actions"><a href="${niStandardReturn}#page=2">2025 Form 1301 · item 2(a)</a><a href="${niStandardReturn}#page=3">2025 Form 1301 · item 54</a><a href="${niReturnGuide}">Tax Authority guide</a><a href="${niAssessmentInstruction}">2025 filing instruction · §9.1</a></div>
 </div>`;
}
let profit=null,training=null,ni=null,preparation=null,loadingProfitExample=false;
function clear(kind){if(kind==='business'){profit=null;$('businessProfitResult').hidden=true;}if(kind==='training'){training=null;$('trainingDeductionResult').hidden=true;}if(kind==='ni'){ni=null;$('niDeductionResult').hidden=true;}document.dispatchEvent(new CustomEvent('mas:deduction-source-changed',{detail:kind}));}
function unconfirm(id){$(id).querySelectorAll('input[type=checkbox][required]').forEach(e=>e.checked=false);}
function focusResult(id){$(id).tabIndex=-1;$(id).focus({preventScroll:true});$(id).scrollIntoView({behavior:'instant',block:'start'});}
function titleAmount(value){const text=fmt(value);return `<span class="deduction-amount ${text.length>13?'long':''}">${text}</span>`;}
function profitSplit(r){if(r.income<=0||r.taxProfit===null||r.taxProfit<0||r.taxBasisExpenses<0)return '';return `<div class="deduction-split" role="img" aria-label="Reconciled business income ${fmt(r.income)}: selected expense basis ${fmt(r.taxBasisExpenses)}, business-income component ${fmt(r.taxProfit)}"><i style="width:${r.taxBasisExpenses/r.income*100}%"></i><b style="width:${r.taxProfit/r.income*100}%"></b></div><div class="deduction-split-labels"><span>Selected expense basis <b>${fmt(r.taxBasisExpenses)}</b></span><span>Business-income component <b>${fmt(r.taxProfit)}</b></span></div><p class="field-help">A tax-basis reconciliation. Depreciation, private/reference payments and personal contributions mean this is not a cash-in-bank split.</p>`;}
function expenseOptions(){const present=new Set([...document.querySelectorAll('[data-business-expense]')].map(r=>r.dataset.businessExpense));$('businessExpenseCategory').innerHTML=EXPENSE_ROWS.map(([key,row,label])=>`<option value="${key}" ${present.has(key)?'disabled':''}>${row} · ${label}</option>`).join('');const first=EXPENSE_ROWS.find(r=>!present.has(r[0]));if(first)$('businessExpenseCategory').value=first[0];$('businessAddExpense').disabled=!first;}
function addExpense(key='services',values={}){if(document.querySelector(`[data-business-expense="${key}"]`))return;const d=EXPENSE_ROWS.find(v=>v[0]===key);if(!d)return;const row=document.createElement('section');row.className='deduction-expense';row.dataset.businessExpense=key;row.innerHTML=`<div class="deduction-row-heading"><h5>${d[1]} / ${d[2]}</h5><button type="button" class="subtle" data-remove-expense>Remove</button></div><div class="deduction-expense-fields">${input('businessRecorded-'+key,'Recorded expense / already-net allowed amount · ₪',values.recorded||0)}${input('businessAddback-'+key,'Disallowed portion already included · ₪',values.addback||0)}<label>Treatment<select data-expense-mode><option value="book">Recorded cost, with included disallowance added back</option><option value="net">Amount is already net legally allowed expense</option><option value="review">Evidence / allowance still needs review</option></select></label></div><p class="field-help">${key==='vehicle'?'Include vehicle depreciation here once; do not repeat it in nonvehicle depreciation.':key==='depreciation'?'Enter the independently established nonvehicle annual allowance, not an asset’s full acquisition price.':key==='bad-debts'?'This ordinary bad-debt row is for accrual reporting. A cash reporter must not deduct an unpaid receipt already absent from income.':key==='other'?'Own pension, training, disability insurance and NI payments are outside this row and need their personal-deduction treatment.':'The category does not itself establish a deduction. Verify the legal year, allowed portion, regulations, records and compliance.'} Net mode requires zero further add-back. An unresolved positive expense blocks the tax-basis total.</p>`;$('businessExpenseRows').append(row);row.querySelector('[data-expense-mode]').value=values.mode||'book';expenseOptions();clear('business');}
function profitParams(){const entered=new Map([...document.querySelectorAll('[data-business-expense]')].map(row=>[row.dataset.businessExpense,{key:row.dataset.businessExpense,recorded:n('businessRecorded-'+row.dataset.businessExpense),addback:n('businessAddback-'+row.dataset.businessExpense),mode:row.querySelector('[data-expense-mode]').value}]));return {year:n('businessProfitYear'),accounting:$('businessAccounting').value,vat:$('businessVAT').value,income:n('businessIncome'),openingInventory:n('businessOpening'),purchases:n('businessPurchases'),closingInventory:n('businessClosing'),additionalDepreciation:n('businessAdditionalDepreciation'),excludedPayments:n('businessExcluded'),withheld:n('businessWithheld'),rows:EXPENSE_ROWS.map(([key])=>entered.get(key)||{key,recorded:0,addback:0,mode:'net'}),scopeVerified:c('businessScope'),recordsVerified:c('businessRecords'),taxBasisVerified:c('businessTaxBasis'),noPersonalDeductionsVerified:c('businessNoPersonal'),complianceVerified:c('businessCompliance')};}
function trainingParams(){return {year:n('trainingYear'),regime:$('trainingRegime').value,paid:n('trainingPaid'),businessBase:n('trainingBusinessBase'),salaryFunded:n('trainingSalaryFunded'),deduction:$('trainingDeductionChoice').value==='maximum'?'maximum':n('trainingSelectedAmount'),selectionVerified:c('trainingSelectionVerified'),scopeVerified:c('trainingScope'),recordsVerified:c('trainingRecords'),baseVerified:c('trainingBaseVerified'),salaryBaseVerified:c('trainingSalaryVerified'),noDuplicateVerified:c('trainingNoDuplicate')};}
function niParams(){return {year:n('niDeductionYear'),route:$('niDeductionRoute').value,mode:$('niDeductionMode').value,filingPerson:$('niFilingPerson').value,paid:n('niPrincipalPaid'),refund:n('niPrincipalRefund'),netPrincipal:n('niNetPrincipal'),refundsPresent:c('niRefundsPresent'),incomeCap:n('niIncomeCap'),healthExcluded:n('niHealthExcluded'),additionsExcluded:n('niAdditionsExcluded'),employerExceptionVerified:c('niEmployerException'),recordsVerified:c('niRecords'),routeVerified:c('niRouteVerified'),capVerified:c('niCapVerified'),exclusionsVerified:c('niExclusions')};}
function syncNI(){const selected=$('trainingDeductionChoice').value==='amount';$('trainingSelectedFields').hidden=!selected;$('trainingSelectedAmount').disabled=!selected;$('trainingSelectionVerified').disabled=!selected;$('trainingSelectionVerified').required=selected;const historical=n('niDeductionYear')===2024,mode=$('niDeductionMode');if(historical)mode.value='components';mode.options[1].disabled=historical;$('niYearRule').hidden=!historical;const filing=n('niDeductionYear')===2025&&$('niDeductionRoute').value==='nonwage';$('niFilingPersonRow').hidden=$('niFilingPerson').disabled=!filing;if(!filing)$('niFilingPerson').value='';const components=mode.value==='components';$('niGrossFields').hidden=!components;$('niNetFields').hidden=components;for(const id of ['niPrincipalPaid','niPrincipalRefund'])$(id).disabled=!components;for(const id of ['niNetPrincipal','niRefundsPresent'])$(id).disabled=components;const exception=$('niDeductionRoute').value==='employer-exception';$('niEmployerExceptionRow').hidden=!exception;$('niEmployerException').disabled=!exception;$('niEmployerException').required=exception;}
function renderProfit(r){profit=r;$('businessProfitResult').hidden=false;$('businessProfitResult').innerHTML=`<span class="eyebrow">${r.year} / ${r.planning?'PLANNING WORKPAPER':'FORM 1320 RECONCILIATION'}</span><h4>${r.taxProfit===null?'Resolve the remaining expense treatment.':titleAmount(r.taxProfit)}</h4><p>Tax-basis business component before personal deductions and any separately allowed loss offsets. ${r.taxProfit===null?'Book figures remain visible; no final component is inferred.':r.lossReview?'A negative result needs the actual loss-recognition/offset route. It is not an automatic salary refund.':'It is income, not the final tax bill.'}</p>${profitSplit(r)}<div class="deduction-trace">${[['Business income · before customer withholding',r.income],['Opening stock + purchases − closing stock',r.costOfSales],['All recorded costs / expense entries',r.recordedExpenses],['Recorded result before remaining adjustments',r.bookProfit],['Disallowed portions included above · added back once',r.knownAddbacks],['Separate additional depreciation',r.additionalDepreciation],['Reference payments kept outside expenses',r.excludedPayments],['Actual income tax withheld · not an expense',r.withheld]].map(([t,v])=>`<div><span>${t}</span><b>${fmt(v)}</b></div>`).join('')}</div><details><summary>Inspect each expense and add-back</summary><ul>${r.rows.filter(v=>v.recorded||v.mode==='review').map(v=>`<li>Row ${v.formRow} · ${v.label}: recorded ${fmt(v.recorded)}; ${v.allowed===null?'allowance unresolved':`add-back ${fmt(v.addback)}; net expense ${fmt(v.allowed)}`} · ${v.mode}.</li>`).join('')}</ul></details><p class="field-help">This follows the captured 2025 annex arithmetic; 2026 is planning, not a published completed 2026 return. Asset rates, legal deductibility, VAT classification and acceptable books remain externally established.</p><div class="inline-actions"><button type="button" class="button secondary" data-deduction-download="business">↓ Download business workpaper</button>${r.annualImportEligible?'<a href="#year-end/reconcile">Load a business-income record →</a>':r.lossReview?'<a href="#learn/losses">Review loss treatment →</a>':'<a href="#forms/business-deductions">Review expense evidence →</a>'}</div>`;$('businessProfitStatus').textContent=r.review?'Expense review blocks the tax-basis component.':r.lossReview?'Book reconciliation built; loss recognition and offset remain separate.':'Business component reconciled. Personal deductions remain separate.';focusResult('businessProfitResult');}
function renderTraining(r){training=r;$('trainingDeductionResult').hidden=false;$('trainingDeductionResult').innerHTML=`<span class="eyebrow">${r.year} / SECTION 17(5A)</span><h4>${fmt(r.deduction)} selected deduction</h4><p>A deduction lowers taxable income. It does not mean the entire amount is returned in cash.</p><div class="deduction-trace">${[['Actual own self-employed payments',r.paid],['Business-income base · independently established',r.businessBase],['Salary that funded employer training · verified source',r.salaryFunded],['Salary reduction · capped at ₪188,544',r.salaryReduction],['Remaining coordinated income ceiling',r.coordinatedCeiling],['Eligible income · lower base/ceiling',r.eligibleIncome],['4.5% formula maximum · see precision note',r.formulaMaximum],['Available payment/formula maximum',r.availableMaximum],['Selected deduction used once',r.deduction],['Payment without this selected income deduction',r.unrelievedPayment]].map(([t,v])=>`<div><span>${t}</span><b>${fmt(v)}</b></div>`).join('')}</div><p class="field-help">The unrounded full-ceiling formula is ₪${r.fullCeilingExact}; official tables print ₪13,203. In the published mixed-income example the formula is ₪4,718.385 while the guide prints ₪4,718. Filing-rounding treatment is separate; downloads retain the exact arithmetic.</p><div class="deduction-reference"><b>Two different limits</b><p>The ${r.year} Tax Authority growth-exemption deposit reference is ${fmt(r.growthDepositReference)}. It is not this income deduction, an instruction to deposit that amount, or proof of a tax-free withdrawal. Fund, holding-period and other actual conditions remain external.</p></div><p>${r.regime==='micro'?'Section 87D expressly retains the 17(5A) training exception alongside the verified 30% route. Ordinary actual expenses and a 47A NI deduction are different.':'Keep this personal deduction outside the business expense rows. The actual statutory base and coordination with all other deductions must be established, not inferred from cash receipts.'}</p><div class="inline-actions"><button type="button" class="button secondary" data-deduction-download="training">↓ Download training deduction</button><a href="#year-end/reconcile">Load selected annual deduction →</a></div>`;$('trainingDeductionStatus').textContent='Selected formula traced. Eligibility, the statutory income base and filing rounding remain independently established.';focusResult('trainingDeductionResult');}
function renderNI(r){ni=r;$('niDeductionResult').hidden=false;$('niDeductionResult').innerHTML=`<span class="eyebrow">${r.year} / SECTION 47A</span><h4>${r.review?'Refund treatment needs review.':r.incomeAddition>0?titleAmount(r.incomeAddition)+' income addition':titleAmount(r.deduction)+' selected deduction'}</h4><div class="deduction-trace">${[[r.year===2024?'Eligible payments used for 2024':'Eligible principal after prior-year refunds',r.year===2024?r.deductionPrincipal:r.netPrincipal],['Verified remaining income cap',r.incomeCap],['Health amounts kept outside the principal',r.healthExcluded],['Excluded additions · reference only',r.additionsExcluded],['Ordinary 52% formula on eligible principal',r.ordinaryFormula],['Actual selected deduction',r.deduction]].map(([t,v])=>`<div><span>${t}</span><b>${fmt(v)}</b></div>`).join('')}</div><p>${r.review?'The prior-year refund needs separate review for the selected route.':r.incomeAddition>0?'From 2025, 52% of excess prior-year principal refunds is treated as current business income. If that gain is already in a payer record, do not load it again; this net-refund case has no current NI deduction to add.':r.route==='micro'?'Section 87D displaces the ordinary 47A deduction. The zero deduction here is not a rule that all NI benefits are exempt.':r.year===2024?'The Tax Authority’s 2024 instructions calculate the deduction from eligible payments before subtracting qualifying prior-year refunds.': 'A 52% deduction reduces taxable income within the verified cap. It does not reduce income tax by 52% of the payment.'}</p><p class="field-help">NI principal excludes health and the specified late/refund additions. Receipt can include a statutory debt setoff or funds made available, not just a bank credit. For 2025/2026, use the current-year netting rule; older tax-2024 instructions saying to ignore refunds are not applied. Earlier returns are not automatically amended.</p><p class="field-help">An already-net principal figure is used once, not reduced by a refund again. The actual remaining cap and mixed pension/nonwage allocation require external verification; the annual handoff rejects impossible totals rather than inferring a legal allocation.</p>${niFilingHelp(r)}<div class="inline-actions"><button type="button" class="button secondary" data-deduction-download="ni">↓ Download NI ledger</button>${r.annualImportEligible?'<a href="#year-end/reconcile">Load the selected annual treatment →</a>':'<a href="#forms/business-deductions">Find the actual return/evidence route →</a>'}</div>`;$('niDeductionStatus').textContent=r.review?'Micro refund treatment remains a review boundary.':'NI principal and selected deduction/income component calculated; no refund or final tax is certified.';focusResult('niDeductionResult');}
function example(which){
 if(which==='profit'){loadingProfitExample=true;$('businessProfitForm').reset();loadingProfitExample=false;$('businessProfitYear').value='2025';$('businessAccounting').value='accrual';$('businessIncome').value='300000';$('businessOpening').value='10000';$('businessPurchases').value='60000';$('businessClosing').value='15000';$('businessExpenseRows').innerHTML='';addExpense('services',{recorded:45000});addExpense('vehicle',{recorded:50000,addback:27500});addExpense('depreciation',{recorded:10000});unconfirm('businessProfitForm');clear('business');$('businessProfitStatus').textContent='Constructed 1320 reconciliation loaded. The vehicle allowance is a separately established assumption using a specific published 2025 component, not a universal current vehicle rate.';}
 if(which==='training'||which==='micro-training'){$('trainingDeductionForm').reset();$('trainingYear').value=which==='training'?'2025':'2026';$('trainingRegime').value=which==='training'?'ordinary':'micro';$('trainingPaid').value=which==='training'?'7000':'5000';$('trainingBusinessBase').value=which==='training'?'140000':'70000';$('trainingSalaryFunded').value=which==='training'?'200000':'0';unconfirm('trainingDeductionForm');clear('training');$('trainingDeductionStatus').textContent=which==='training'?'Official 2025 mixed-income component inputs loaded. Confirm the actual assumptions; this is not a published full tax assessment.':'Constructed micro example: externally established business base ₪70,000, own payments ₪5,000. Training is a retained exception, not a second 30% expense claim.';}
 if(which==='ni'){$('niDeductionForm').reset();$('niPrincipalPaid').value='10000';$('niPrincipalRefund').value='2000';$('niIncomeCap').value='100000';syncNI();unconfirm('niDeductionForm');clear('ni');$('niDeductionStatus').textContent='Constructed payment/refund example loaded. Verify actual eligible principal, receipt year and remaining cap.';}
}
export function bindDeductionsWorkspace(){
 const e=document.createElement('details');e.id='deductionsWorkspace';e.className='explainer';e.innerHTML=`<summary><div><span class="eyebrow">17 · 18 · 30–33 · 47A / BUSINESS & PERSONAL DEDUCTIONS</span><strong>From business receipts to taxable income.</strong></div><span>＋</span></summary><div class="finance-body deductions-body"><div class="finance-hero"><div><span class="eyebrow">רווח מעסק · הוצאות · ניכויים אישיים</span><h3 id="deductionsTitle" tabindex="-1">See what changes<br>the income being taxed.</h3><p>Start with the business result. Reconcile any disallowed costs. Then keep personal contribution deductions in their own place, before applying the annual tax bands.</p></div><div class="finance-equation"><span><b>01 / Business result</b><small>Income, expenses and tax adjustments</small></span><span><b>02 / Personal deductions</b><small>Training, pension and eligible NI have different bases</small></span><span><b>03 / Annual income tax</b><small>Bring verified components together once</small></span></div></div><section class="finance-box"><h4>Inspect a specific example.</h4><div class="inline-actions"><button type="button" class="button secondary" data-deduction-example="profit">Business reconciliation</button><button type="button" class="text-button" data-deduction-example="training">Official training example</button><button type="button" class="text-button" data-deduction-example="ni">NI payment + refund</button><button type="button" class="text-button" data-deduction-example="micro-training">Micro + retained training</button></div><p class="field-help">The official training example checks one deduction. The other ledgers are constructed arithmetic, not published taxpayer assessments.</p></section><details class="finance-box" id="businessProfitDetails" open><summary><strong>1 / Reconcile an ordinary business result</strong></summary><p>One business, using the actual reporting and tax/VAT basis. A purchase, invoice or bank debit does not by itself establish a deduction.</p><form id="businessProfitForm"><div class="finance-two"><label>Tax year<select id="businessProfitYear"><option value="2025">2025 · captured Form 1320</option><option value="2026">2026 · planning</option><option value="2024">2024</option></select></label><label>Actual reporting basis<select id="businessAccounting"><option value="cash">Cash</option><option value="accrual">Accrual</option></select></label><label>Actual VAT status<select id="businessVAT"><option value="vat-registered">VAT-registered · verified tax basis</option><option value="vat-exempt">VAT-exempt dealer</option></select></label>${input('businessIncome','Business income before customer withholding · correct VAT/tax basis · ₪')}</div><p class="field-help">Forms 1320 for 2024 and 2025 use amounts excluding VAT except for an exempt VAT dealer. Do not automatically convert every cash payment or every nonrecoverable VAT item. VAT exemption and the income-tax micro route are different statuses.</p><div class="deduction-inventory"><h4>Cost of sales · enter zeros if not applicable</h4><div class="finance-two">${input('businessOpening','Opening inventory · ₪')}${input('businessPurchases','Purchases entering cost of sales · ₪')}${input('businessClosing','Closing inventory · ₪')}</div><p class="field-help">Opening + purchases − closing. Purchases are not deducted a second time in another expense row.</p></div><h4>Recorded expenses and included disallowances</h4><p class="field-help">Use recorded cost plus an add-back, or an already-net allowed amount. Vehicle/regulated percentages and depreciation allowances must be established for the actual facts/year. Do not add back an adjustment twice.</p><div id="businessExpenseRows"></div><div class="inline-actions"><label>Expense category<select id="businessExpenseCategory"></select></label><button type="button" id="businessAddExpense" class="button secondary">+ Add expense category</button></div><div class="finance-two">${input('businessAdditionalDepreciation','Separately established additional depreciation · Form 1343 · ₪')}${input('businessExcluded','Reference private/capital/tax payments kept outside expense rows · ₪')}${input('businessWithheld','Actual annual income tax withheld on this business income · ₪')}</div>${verify('businessScope','Ordinary individual business/profession, one business per workpaper; no micro 30% stacking, partnership share, agricultural allocation, exempt/preferred income, special construction/controller/nonresident timing or unresolved loss offsets.')}${verify('businessRecords','Actual books, expense evidence, inventory and annual reporting basis were established. MAS does not rule that books are acceptable.')}${verify('businessTaxBasis','The actual income and expense VAT/tax basis is verified; bank receipts are not mistaken for gross revenue and purchases/depreciation are used once.')}${verify('businessNoPersonal','Own pension, training, NI and disability-insurance payments are not also in these business expenses. Personal deductions remain separate.')}${verify('businessCompliance','Actual deductibility, regulated allowances, payment year, allocation-number, withholding/remittance/reporting and any cash-law sanction requirements were checked for the applicable year. Review items are marked unresolved.')}<div class="inline-actions"><button type="submit" class="button primary">Reconcile business result →</button><button type="reset" class="subtle">Reset business workpaper</button></div><p id="businessProfitStatus" role="status"></p></form><section id="businessProfitResult" class="finance-result" hidden aria-live="polite"></section></details><details class="finance-box" id="trainingDeductionDetails"><summary><strong>2 / Own training-fund deduction · 17(5A)</strong></summary><p>Own self-employed payments, a verified business-income base and salary-funded training coordination are separate quantities. Enter no employer contribution as your own payment.</p><form id="trainingDeductionForm"><div class="finance-two"><label>Tax year<select id="trainingYear"><option value="2026">2026</option><option value="2025">2025</option><option value="2024">2024</option></select></label><label>Actual income-tax business route<select id="trainingRegime"><option value="ordinary">Ordinary business</option><option value="micro">Verified micro 30% route</option></select></label>${input('trainingPaid','Own eligible self-employed training-fund payments · ₪')}${input('trainingBusinessBase','Independently established 17(5A) business-income base · ₪')}${input('trainingSalaryFunded','Actual salary that funded employer training · 106 basis, not contribution · ₪')}</div><label>Selected deduction scenario<select id="trainingDeductionChoice"><option value="maximum">Trace the unrounded payment/formula maximum</option><option value="amount">Trace a specified amount within that maximum</option></select></label><div id="trainingSelectedFields" hidden>${input('trainingSelectedAmount','Specified selected deduction · ₪')}${verify('trainingSelectionVerified','I verified this selected scenario or actual record and its coordination; the tool does not prescribe filing rounding or submit a choice.')}<p class="field-help">For example, the printed ₪4,718 is below the exact ₪4,718.385 formula and can be traced explicitly. The published ₪13,203 full-cap reference is slightly above the raw formula; its exact filing boundary remains outside this model.</p></div>${verify('trainingScope','Actual eligible self-employed training payments and the selected ordinary/micro route apply. No historical 53A reclassification or other-year amount is claimed again.')}${verify('trainingRecords','Actual own-payment certificates and year are verified. The growth-deposit exemption is a different inquiry.')}${verify('trainingBaseVerified','The statutory business-income base and its coordination with all other deductions are independently established; raw turnover or a bank balance is not automatically that base.')}${verify('trainingSalaryVerified','The statutory salary-funded training base, actual periods/excess treatment and source coordination are established; zero means no such qualifying salary, not merely no employee contribution. This is not an automatic derivation from raw cash salary.')}${verify('trainingNoDuplicate','These payments/deductions are not already in Form 1320 expenses or another claim. Micro 30% retains the training exception; it does not permit stacking ordinary expenses.')}<div class="inline-actions"><button type="submit" class="button primary">Trace training deduction →</button><button type="reset" class="subtle">Reset training deduction</button></div><p id="trainingDeductionStatus" role="status"></p></form><section id="trainingDeductionResult" class="finance-result" hidden aria-live="polite"></section></details><details class="finance-box" id="niDeductionDetails"><summary><strong id="niDeductionTitle" tabindex="-1">3 / National Insurance payments, refunds and the 52% deduction · 47A</strong></summary><p>National Insurance, health contributions and tax withholding are different amounts. From 2025, prior-year principal refunds received this year affect this year’s calculation.</p><form id="niDeductionForm"><div class="finance-two"><label>Tax year<select id="niDeductionYear"><option value="2026">2026</option><option value="2025">2025</option><option value="2024">2024</option></select></label><label>Actual legal route<select id="niDeductionRoute"><option value="nonwage">47A(a) · eligible nonwage NI principal</option><option value="employer-exception">47A(b) · actual employer-not-liable exception</option><option value="micro">Micro 30% · 47A displaced</option></select></label></div><label id="niFilingPersonRow" hidden>Whose self-employed National Insurance certificate are you using?<select id="niFilingPerson" disabled><option value="">Show general filing guidance</option><option value="registered">Registered taxpayer or sole filer</option><option value="spouse">Other spouse</option></select></label><label>Use one evidence representation<select id="niDeductionMode"><option value="components">Gross eligible principal paid and refunds separately</option><option value="net">My verified principal figure is already net</option></select></label><p id="niYearRule" class="field-help" hidden>For 2024, use the eligible payments line on the certificate. Enter any qualifying prior-year refund separately.</p><div id="niGrossFields" class="finance-two">${input('niPrincipalPaid','Eligible principal paid this year · excludes health/additions · ₪')}${input('niPrincipalRefund','Eligible prior-year assessment-difference refund received this year · ₪')}</div><div id="niNetFields" hidden>${input('niNetPrincipal','Signed net principal · positive paid / negative excess refund · ₪',0)}<label class="check"><input id="niRefundsPresent" type="checkbox"><span>This net figure contains a prior-year refund; micro treatment therefore needs separate review.</span></label><p class="field-help">Enter net principal, not an already calculated 52% deduction. Do not subtract refunds from an already-net figure again.</p></div><div class="finance-two">${input('niIncomeCap','Externally established remaining income cap before this deduction · ₪')}${input('niHealthExcluded','Health principal already excluded from the eligible amounts · reference ₪')}${input('niAdditionsExcluded','Late/refund additions already excluded · reference ₪')}</div><label class="check" id="niEmployerExceptionRow" hidden><input id="niEmployerException" type="checkbox"><span>I verified the exact employer-not-liable and personal-payment conditions of 47A(b); this is not ordinary NI withheld on employee wages or an employer merely failing to pay.</span></label>${verify('niRecords','The actual annual records, current-year payments and receipt year of any prior-year refund are verified, including any offset/made-available receipt. No already-net figure is netted a second time.')}${verify('niRouteVerified','The selected statutory route and eligible principal are established. Ordinary employee NI is excluded unless the specific 47A(b) exception actually applies; micro displacement is respected.')}${verify('niCapVerified','The actual remaining taxable-income cap and any mixed wage/nonwage/pension allocation are independently established. The ordinary route uses the verified nonwage cap, not total cash salary.')}${verify('niExclusions','Health, ordinary wage NI, penalties/late additions and the specified statutory refund addition are excluded where required. Reference fields are not subtracted from already-clean principal again.')}<div class="inline-actions"><button type="submit" class="button primary">Build NI deduction / refund ledger →</button><button type="reset" class="subtle">Reset NI ledger</button></div><p id="niDeductionStatus" role="status"></p></form><section id="niDeductionResult" class="finance-result" hidden aria-live="polite"></section></details><details class="finance-box"><summary><strong>4 / Resolve expense evidence, compliance or historical allocation</strong></summary><form id="expensePreparationForm"><label>What needs to be checked?<select id="expensePreparationRoute"><option value="ordinary">Ordinary costs, reporting basis and personal deductions</option><option value="invoice">Invoice allocation and 32(18)</option><option value="withholding">Withholding / remittance / reporting under 32A</option><option value="cash">Actual cash-law sanction and 32(16A)</option><option value="books">Books, expense estimation and loss restrictions</option><option value="micro">Micro 30% and retained training exception</option><option value="historical">Historical 53A · 2024 payments classified into 2023</option></select></label>${verify('expensePreparationVerified','I will use the actual records, decisions, dates and applicable rules. This checklist determines no violation, acceptable books, deduction approval or deadline.')}<button type="submit" class="button secondary">Build the evidence route →</button><p id="expensePreparationStatus" role="status"></p></form><div id="expensePreparationResult"></div></details><details class="finance-box"><summary>Direct law, official forms and source limits</summary><p>The captured 2025 Form 1320 (revision 12.2025) and 2025 annual guide explain the reconciliation and separate personal fields. The 2025 refund rule is supported by final Amendment 266; the historical 53A window by Amendment 273. Current invoice/withholding guidance has separate payment dates and a documented 31 May / 1 June 2026 source difference.</p><p>These are verified component formulas and evidence routes. All expense regulations, mixed-source deduction ordering, actual bases, NI refund treatment in the micro route and the full assessment remain separate reviews. The tool does not turn a user-selected expense category into an approved deduction or calculate a NI/health refund.</p><div class="inline-actions"><a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_17">Read 17 →</a><a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_47%D7%90">Read 47A →</a><a href="https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=61" target="_blank" rel="noopener">Official annual guide ↗</a><a href="${SOURCES.businessProfit2025.url}" target="_blank" rel="noopener">Actual 2025 Form 1320 ↗</a><a href="${SOURCES.expenseCircular2026.url}" target="_blank" rel="noopener">Official expense circular ↗</a><a href="${SOURCES.niRefundAct.url}" target="_blank" rel="noopener">NI Act: principal and receipt ↗</a><a href="${SOURCES.niAmendment266.url}" target="_blank" rel="noopener">Final NI-refund amendment ↗</a><a href="${SOURCES.reserveDeposit273.url}" target="_blank" rel="noopener">Historical deposit amendment ↗</a><a href="#forms/business-deductions">Find the actual forms and evidence →</a><a href="#year-end/pension">Pension deductions and credits →</a><a href="#year-end/small-business">Micro business route →</a><a href="#year-end/reconcile">Return to annual ledger →</a></div><p><a href="https://www.gov.il/BlobFolder/service/reporting-and-payment-2024-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2024_itc1320-2024.pdf" target="_blank" rel="noopener">2024 Form 1320 ↗</a> · <a href="./legal/evidence/followup-costs-registryguide2024.pdf#page=58" target="_blank" rel="noopener">2024 training-fund deduction ↗</a> · <a href="https://www.gov.il/BlobFolder/policy/inst-07-2025/he/IncomeTax_inst-07-2025.pdf#page=40" target="_blank" rel="noopener">2024 National Insurance refund instructions ↗</a></p></details></div>`;
 $('annualEstimator').before(e);bindPayrollCostTiming();bindWithholdingDeductionReview(e);bindInvoiceDeductionReview(e);bindCashSanctionDeductionReview(e);bindBookkeepingRetention();$('niNetPrincipal').min='-1000000000';
 $('businessAddExpense').addEventListener('click',()=>{addExpense($('businessExpenseCategory').value);unconfirm('businessProfitForm');});
 e.addEventListener('click',event=>{const remove=event.target.closest('[data-remove-expense]');if(remove){remove.closest('[data-business-expense]').remove();expenseOptions();unconfirm('businessProfitForm');clear('business');}const ex=event.target.closest('[data-deduction-example]');if(ex){const kind=ex.dataset.deductionExample;$(kind==='profit'?'businessProfitDetails':kind==='ni'?'niDeductionDetails':'trainingDeductionDetails').open=true;example(kind);}const button=event.target.closest('[data-deduction-download]');if(button){const r={business:profit,training,ni,preparation}[button.dataset.deductionDownload];if(!r)return;const rows=[['MAS business and personal deduction ledger','Component arithmetic and evidence; not an official form or assessed refund']],flatten=(o,path='')=>{for(const[k,v]of Object.entries(o)){const key=path?path+'.'+k:k;if(v&&typeof v==='object')flatten(v,key);else rows.push([key,v===null?'Not determined':String(v)]);}};flatten(r);if(button.dataset.deductionDownload==='preparation')for(const check of document.querySelectorAll('[data-expense-ready]'))rows.push(['Evidence '+(Number(check.dataset.expenseReady)+1),check.checked?'Prepared':'To verify']);const u=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=`MAS-${button.dataset.deductionDownload}-deductions.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}});
 for(const [id,kind]of [['businessProfitForm','business'],['trainingDeductionForm','training'],['niDeductionForm','ni']]){$(id).addEventListener('input',event=>{if(event.target.type!=='checkbox'||event.target.id==='niRefundsPresent')unconfirm(id);clear(kind);syncNI();});$(id).addEventListener('reset',()=>{if(kind==='business'&&loadingProfitExample)return;clear(kind);setTimeout(()=>{if(kind==='business'){$('businessExpenseRows').innerHTML='';addExpense('services');}unconfirm(id);syncNI();},0);});}
 $('businessProfitForm').addEventListener('submit',event=>{event.preventDefault();try{renderProfit(businessProfit(profitParams()));}catch(error){clear('business');$('businessProfitStatus').textContent=error.message;}});
 $('trainingDeductionForm').addEventListener('submit',event=>{event.preventDefault();try{renderTraining(trainingDeduction(trainingParams()));}catch(error){clear('training');$('trainingDeductionStatus').textContent=error.message;}});
 $('niDeductionForm').addEventListener('submit',event=>{event.preventDefault();try{renderNI(niDeduction(niParams()));}catch(error){clear('ni');$('niDeductionStatus').textContent=error.message;}});
 $('expensePreparationForm').addEventListener('input',event=>{if(event.target.type!=='checkbox')unconfirm('expensePreparationForm');preparation=null;$('expensePreparationResult').innerHTML='';});$('expensePreparationForm').addEventListener('submit',event=>{event.preventDefault();try{preparation=expensePreparation({route:$('expensePreparationRoute').value,recordsVerified:c('expensePreparationVerified')});$('expensePreparationResult').innerHTML=`<ol class="care-evidence">${preparation.steps.map((t,i)=>`<li><label class="check"><input type="checkbox" data-expense-ready="${i}"><span>${t}</span></label></li>`).join('')}</ol><button type="button" class="subtle" data-deduction-download="preparation">↓ Download evidence route</button>`;$('expensePreparationStatus').textContent='Evidence route built. No legal decision, filing or election is made.';}catch(error){$('expensePreparationStatus').textContent=error.message;}});
 addExpense('services');syncNI();
}
export function getSelectedBusinessInputs(){return profit?structuredClone(profit.sourceInputs):null;}
export function getSelectedTrainingInputs(){return training?structuredClone(training.sourceInputs):null;}
export function getSelectedNIInputs(){return ni?.annualImportEligible?structuredClone(ni.sourceInputs):null;}
function bindCashSanctionDeductionReview(host){
 const panel=document.createElement('details');
 panel.className='explainer';
 panel.id='cashSanctionDeductionReview';
 panel.innerHTML=`<summary><div><span class="eyebrow">§32(16א) · שימוש במזומן</span>
  <strong id="cashSanctionDeductionTitle" tabindex="-1">Check a cash-law sanction against a business expense</strong></div></summary>
  <div class="finance-body">
   <p>For expenses paid from 1 January 2026, the rule applies when the payment was found to violate the Cash Use Law and a §9 monetary sanction was imposed for that violation. Use the records for one outgoing business payment.</p>
   <form class="tm-row">
    <div class="finance-two">
     <label>Business expense payment date<input type="date" name="paidDate" required></label>
     <label>Documented stage for this payment<select name="stage">
      <option value="">Choose from your records</option>
      <option value="none">Verified no §9 sanction applies</option>
      <option value="intent">Notice of intent · response stage</option>
      <option value="imposed">§9 sanction imposed</option>
      <option value="pending-appeal">§9 sanction imposed · appeal pending</option>
      <option value="reduced">Ruling reduced the sanction or needs interpretation</option>
      <option value="overturned">Court accepted the appeal against imposing the sanction</option>
     </select></label>
    </div>
    <fieldset data-cash-stage="intent" hidden disabled><legend>Notice of intent</legend>
     <label>Verified date the notice was served<input type="date" name="noticeServed"></label>
     <p class="field-help">Send Form 9100 and supporting documents to the office named in the notice. The Director can grant up to 45 additional days. Use the granted date if you have an extension.</p>
    </fieldset>
    <fieldset data-cash-stage="imposed pending-appeal" hidden disabled><legend>Decision and payment demand</legend>
     <div class="finance-two">
      <label>Verified service date of final decision notice<input type="date" name="decisionServed"></label>
      <label>Verified service date of sanction payment demand<input type="date" name="demandServed"></label>
     </div>
     <p class="field-help">The appeal goes to the Magistrates’ Court where its president sits. The Director or court must authorize a stay of sanction payment.</p>
    </fieldset>
    <fieldset data-cash-stage="overturned" hidden disabled><legend>Excess income tax paid because the expense was disallowed</legend>
     <div class="finance-two">
      <label>Verified excess income tax paid · ₪<input type="number" name="excessTax" min="0" max="1000000000" step="0.01" inputmode="decimal"></label>
      <label>Date this excess income tax was paid<input type="date" name="taxPaidDate"></label>
      <label>Actual income-tax refund date, if available<input type="date" name="refundDate"></label>
     </div>
     <p class="field-help">Use income-tax records for a single payment and a single refund. Any return of the sanction itself follows Cash Use Law §17(c).</p>
    </fieldset>
    <label class="check"><input type="checkbox" name="confirmed"><span>I checked the stage and any entered dates or amounts against the records for this expense.</span></label>
    <div class="inline-actions"><button type="submit" class="button primary">Check this expense →</button><button type="reset" class="subtle">Reset</button></div>
   </form>
   <div class="finance-output" role="status" hidden></div>
   <div class="inline-actions">
    <a href="#ordinance/סעיף_32">Read §32 →</a>
    <a href="./legal/evidence/gazette-3384.pdf#page=10">Gazette 3384 · amendment ↗</a>
    <a href="./legal/evidence/followup-procedure-business-expense-circular2026.pdf#page=3">Tax Authority Circular 03/2026 ↗</a>
    <a href="./legal/evidence/followup-procedure-cash-deduction-act2710.pdf#page=7">Cash Use Law · notice through appeal ↗</a>
    <a href="https://www.gov.il/he/service/claims-against-sanctions-reduce-cash-use" target="_blank" rel="noopener">Get Form 9100 and instructions ↗</a>
    <a href="#year-end/deductions/invoice">Check an invoice allocation number →</a>
   </div>
  </div>`;
 host.querySelector('summary').after(panel);
 const form=panel.querySelector('form'),result=panel.querySelector('[role=status]');
 const fields=form.elements;
 function sync(){
  for(const group of form.querySelectorAll('[data-cash-stage]')){
   group.hidden=group.disabled=!group.dataset.cashStage.split(' ').includes(fields.stage.value);
  }
  result.hidden=true;
  result.replaceChildren();
 }
 form.addEventListener('input',event=>{
  if(event.target!==fields.confirmed)fields.confirmed.checked=false;
  if(event.target===fields.stage||event.target===fields.paidDate){
   for(const field of form.querySelectorAll('fieldset input'))field.value='';
  }
  sync();
 });
 form.addEventListener('reset',()=>setTimeout(sync,0));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const inputs=Object.fromEntries(new FormData(form));
  const messages={
   'payment-date-needed':'Enter the date this expense was paid.',
   'before-commencement':'This payment predates the §32(16א) deduction restriction.',
   'verify-records':'Verify the stage for this payment, including whether the notice has become a payment demand by law.',
   'no-sanction':'The documented facts do not trigger this restriction. Use the other applicable expense deduction rules.',
   intent:'A notice of intent alone leaves the §9 sanction unconfirmed. Under §9(d), a notice is treated as a served payment demand when the response period ends without written arguments.',
   imposed:'The imposed sanction triggers the §32(16א) deduction restriction for the covered payment.',
   'pending-appeal':'The existing sanction triggers the deduction restriction while the appeal is unresolved. Check any order affecting the sanction or its payment.',
   'review-judgment':'Check what part of the decision remains in force and how the tax assessment treats the affected payment.',
   'verify-excess-tax':'Compare the assessment and payment records. Enter the verified excess income tax paid or enter zero if none was paid.',
   'no-excess-tax':'There is no excess income-tax payment to refund on the entered record.',
   'verify-tax-payment-date':'Check when the excess income tax was paid. The worksheet uses that date to start the indexation and interest period.',
   'verify-refund-date':'Check the refund date against the income-tax payment date.',
   refund:'The excess income tax is refundable with statutory indexation and interest over the period below. Use the assessment and refund records to verify the additions.',
  };
  try{
   const r=cashSanctionDeductionReview({...inputs,confirmed:fields.confirmed.checked});
   const rows=[
    ['Written response · day 45',r.responseReference],
    ['Appeal · day 30',r.appealReference],
    ['Sanction payment · day 30',r.sanctionPaymentReference],
    ['Excess income tax paid',r.principal===undefined?null:fmt(r.principal)],
    ['Indexation and interest start',r.taxPaidDate],
    ['Indexation and interest end',r.status==='refund'?(r.refundDate??'Actual refund date'):null],
   ].filter(([,value])=>value);
   const guidance=['intent','imposed','pending-appeal'].includes(r.status)?'<p class="field-help">Calendar references use the entered service dates. Check actual or deemed service, any granted extension or stay, and applicable last-day rules.</p>':'';
   result.innerHTML=`<p>${messages[r.status]}</p>${rows.length?`<dl class="invest-breakdown">${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`:''}${guidance}`;
  }catch(error){result.textContent=error.message;}
  result.hidden=false;
 });
}
function bindInvoiceDeductionReview(host){
 const panel=document.createElement('details');
 panel.className='explainer';
 panel.id='invoiceDeductionReview';
 panel.innerHTML=`<summary><div><span class="eyebrow">§32(18) · חשבוניות ישראל</span>
  <strong id="invoiceDeductionTitle" tabindex="-1">Check the allocation number for a business expense</strong></div></summary>
  <div class="finance-body">
   <p>Section 32(18) restricts an income-tax deduction if input VAT was disallowed under VAT Law §38(a1). Check the expense payment date and the applicable invoice threshold separately.</p>
   <form id="invoiceDeductionForm" class="tm-row">
    <div class="finance-two">
     <label>When was the expense paid?<input type="date" name="paidDate" required></label>
     <label>Which invoice are you checking?<select name="invoiceType"><option value="">Check the purchase and its VAT treatment</option><option value="ordinary">Ordinary VAT-bearing invoice to an עוסק מורשה</option><option value="exempt-or-zero">Invoice contains only exempt or zero-rated transactions</option><option value="special">Special treatment, exception or another document</option></select></label>
    </div>
    <fieldset data-invoice-deduction-details hidden disabled><legend>Details from this supplier’s tax invoice</legend>
     <div class="finance-two">
      <label>Invoice issue date<input type="date" name="invoiceDate"></label>
      <label>Full invoice amount before VAT · ₪<input type="number" name="netAmount" min="0" max="1000000000" step="0.01" inputmode="decimal"></label>
     </div>
     <label>Allocation on the tax invoice<select name="allocation"><option value="">Still to verify</option><option value="verified">Final allocation number verified for this invoice</option><option value="provisional">Provisional approval on a quote or pro forma</option><option value="missing">No final allocation number</option></select></label>
    </fieldset>
    <div class="inline-actions"><button type="submit" class="button primary">Check the invoice</button><button type="reset" class="subtle">Clear records</button></div>
   </form>
   <div id="invoiceDeductionResult" class="finance-output" role="status" hidden></div>
   <p class="field-help">For an above-threshold purchase, ask the supplier for the final allocation number and verify it with the Tax Authority. A supplier may request a number after issue. The ordinary time limit for deducting input VAT still applies.</p>
   <div class="inline-actions">
    <a href="#ordinance/סעיף_32">Read §32 →</a>
    <a href="legal/evidence/gazette-3384.pdf#page=11">Gazette 3384 · commencement and threshold ↗</a>
    <a href="legal/evidence/followup-procedure-expense-invoice-vat-instruction.pdf#page=1">VAT Instruction 01/2025 · invoice requirements ↗</a>
    <a href="https://www.gov.il/he/service/verify-vendor-invoice-information" target="_blank" rel="noopener">Verify the supplier’s number ↗</a>
    <a href="https://www.gov.il/he/service/request-assignment-number-for-tax-invoice" target="_blank" rel="noopener">Supplier allocation service ↗</a>
    <a href="#year-end/deductions/cash-sanction">Check a cash-law sanction →</a>
   </div>
  </div>`;
 host.querySelector('summary').after(panel);
 const form=$('invoiceDeductionForm'),fields=form.elements,result=$('invoiceDeductionResult');
 const details=form.querySelector('[data-invoice-deduction-details]');
 function sync(){
  details.hidden=details.disabled=fields.invoiceType.value!=='ordinary';
  result.hidden=true;
  result.replaceChildren();
 }
 form.addEventListener('input',({target})=>{
  if([fields.invoiceType,fields.invoiceDate,fields.netAmount].includes(target))fields.allocation.value='';
  sync();
 });
 form.addEventListener('reset',()=>setTimeout(sync,0));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const messages={
   'payment-date-needed':'Enter the actual expense payment date.',
   'before-expense-commencement':'This payment predates the 1 August 2025 start of §32(18). Check the rules for input VAT separately.',
   'no-vat-component':'The Tax Authority’s instruction does not require an allocation number for an invoice containing only exempt or zero-rated transactions.',
   'special-treatment':'Verify the applicable VAT rule and the treatment under §38(a1). Special transactions and approved exceptions need their own check.',
   'verify-invoice-type':'Verify the invoice and the purchaser’s VAT status first.',
   'invoice-date-needed':'Enter the tax invoice’s actual issue date.',
   'check-other-invoice-year':'The verified thresholds in this worksheet cover invoices issued during 2025 and 2026. Check the applicable year’s rule.',
   'amount-needed':'Enter the full invoice amount before VAT.',
   'threshold-not-exceeded':'The entered amount is at or below the applicable threshold.',
   'allocation-recorded':'Keep the final allocation number and the matching invoice with your records. Verify the rest of the deduction conditions.',
   'provisional-only':'A provisional approval cannot be used to deduct input VAT. Ask the supplier for the final allocation number on the tax invoice.',
   'missing-allocation':'Check the missing number with the supplier. Where input VAT is disallowed under §38(a1), §32(18) also bars the related income-tax expense.',
   'verify-allocation':'Check the final allocation in the official service before relying on the invoice for input VAT and the expense deduction.'
  };
  try{
   const r=invoiceDeductionReview({paidDate:fields.paidDate.value,invoiceDate:fields.invoiceDate.value,
    invoiceType:fields.invoiceType.value,netAmount:fields.netAmount.value,allocation:fields.allocation.value});
   const comparison=r.amount===undefined?'':`<dl class="invest-breakdown"><div><dt>Invoice before VAT</dt><dd>${fmt(r.amount)}</dd></div>
     <div><dt>Threshold on the invoice issue date</dt><dd>${fmt(r.threshold)}</dd></div></dl>`;
   result.innerHTML=`<p>${messages[r.status]}</p>${comparison}`;
  }catch(error){result.textContent=error.message;}
  result.hidden=false;
 });
}

function bindWithholdingDeductionReview(host) {
 const section=document.createElement('details');
 section.id='withholdingDeductionReview';
 section.className='explainer';
 section.innerHTML=`
  <summary><div><span class="eyebrow">§32א · ניכוי במקור</span><strong id="withholdingDeductionTitle" tabindex="-1">Check withholding records for a business expense</strong></div></summary>
  <div class="finance-body">
   <p>Start with one payment and the withholding requirement that applied on its payment date. For covered payments from 1 January 2026, §32א links the expense deduction and certain advance reductions to withholding, remittance and an identifying report.</p>
   <form id="withholdingDeductionForm" class="tm-row">
    <div class="finance-two">
     <label>Actual payment date<input type="date" name="paidDate" required></label>
     <label>Did this payment require withholding?<select name="duty"><option value="">Check the rule for this payment</option><option value="yes">Yes, I verified the withholding duty</option><option value="no">No, I verified there was no duty</option></select></label>
    </div>
    <label>Did the assessing officer accept an exception for this payment?
     <select name="exception"><option value="">No accepted exception recorded</option><option value="recipient-paid">Recipient reported the income and paid the tax</option><option value="officer-approval">Withholding and remittance followed the officer’s approval</option><option value="no-duty">The officer accepted proof there was no withholding duty</option></select>
    </label>
    <fieldset data-withholding-deduction-amounts hidden disabled><legend>Amounts for this payment</legend>
     <div class="finance-two">
      <label>Verified withholding required · ₪<input type="number" name="required" min="0" max="1000000000" step="0.01" inputmode="decimal"></label>
      <label>Actually deducted · ₪<input type="number" name="deducted" min="0" max="1000000000" step="0.01" inputmode="decimal"></label>
      <label>Actually remitted and matched to this payment · ₪<input type="number" name="remitted" min="0" max="1000000000" step="0.01" inputmode="decimal"></label>
      <label>Required §166 or §171 report<select name="report"><option value="">Check filing and recipient details</option><option value="confirmed">Filed with accurate recipient details</option><option value="pending">Missing, pending or needs correction</option></select></label>
     </div>
     <label class="check"><input type="checkbox" name="mainlyPrivate"><span>This is rent for a mainly private home with a documented area used for business.</span></label>
    </fieldset>
    <div class="inline-actions"><button class="button primary" type="submit">Check these records</button><button class="subtle" type="reset">Clear records</button></div>
   </form>
   <div class="finance-output" id="withholdingDeductionResult" role="status" hidden></div>
   <p class="field-help">Keep the payment evidence, posted remittance, required report and the assessing officer’s decision, where applicable. To identify the recipient, §32א calls for an accurate name, address and identification number. Enter those details only in the official report.</p>
   <div class="inline-actions"><a href="#ordinance/סעיף_32א">Read §32א →</a><a href="./legal/evidence/followup-procedure-business-expense-circular2026.pdf#page=3">Tax Authority Circular 03/2026 · §1.1.3 ↗</a><a href="#year-end/reporting/annual-withholding/corrections">Resolve a Form 126 or 856 issue →</a><a href="#year-end/business-rent">Check withholding on business rent →</a><a href="#year-end/deductions/invoice">Check an invoice allocation number →</a></div>
  </div>`;
 host.querySelector('summary').after(section);
 const form=$('withholdingDeductionForm'),fields=form.elements,result=$('withholdingDeductionResult');
 const amounts=form.querySelector('[data-withholding-deduction-amounts]');
 function sync(){
  amounts.hidden=amounts.disabled=fields.duty.value!=='yes'||Boolean(fields.exception.value);
  result.hidden=true;
  result.replaceChildren();
 }
 form.addEventListener('input',({target})=>{
  if(target===fields.paidDate||target===fields.duty)fields.exception.value='';
  if(target===fields.paidDate){fields.duty.value='';fields.report.value='';}
  sync();
 });
 form.addEventListener('reset',()=>setTimeout(sync,0));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const r=withholdingDeductionReview({paidDate:fields.paidDate.value,duty:fields.duty.value,
    required:fields.required.value,deducted:fields.deducted.value,remitted:fields.remitted.value,
    report:fields.report.value,exception:fields.exception.value,mainlyPrivate:fields.mainlyPrivate.checked});
   const messages={
    'payment-date-needed':'Enter the actual payment date.',
    'earlier-law':'The amendment applies from 1 January 2026. Check the earlier §32א reporting rule and the withholding duties in force on this payment date.',
    'exception-recorded':'Keep the officer’s decision and the records supporting the exception you selected.',
    'no-duty-recorded':'Keep the documents establishing why this payment had no withholding duty.',
    'verify-duty':'Check the withholding rule and any certificate valid on the payment date.',
    'amounts-needed':'Enter all three amounts, including a confirmed zero when nothing was deducted or remitted.',
    'check-zero-duty':'Check the entered withholding duty. If a valid exemption means no withholding was required, verify that branch instead.',
    'records-complete':'The entered amounts and report cover the three §32א checks for this payment.',
    'records-incomplete':'Resolve the amount or reporting gaps before relying on this payment for the deduction or advance reduction.',
    'mixed-use-review':'The Tax Authority says §32א does not disallow the entire mainly private home-rent expense in its example. Verify the relative floor areas and the treatment of the business portion separately.'
   };
   const amountsReview=r.withholdingShortfall===undefined?'':`
    <dl class="invest-breakdown">
     <div><dt>Required withholding still to reconcile</dt><dd>${fmt(r.withholdingShortfall)}</dd></div>
     <div><dt>Remittance still to reconcile</dt><dd>${fmt(r.remittanceShortfall)}</dd></div>
     <div><dt>Report with accurate recipient details</dt><dd>${r.reportVerified?'Recorded':'Still to verify'}</dd></div>
    </dl>`;
   result.innerHTML=`<p>${messages[r.status]}</p>${amountsReview}<p class="field-help">Use this check alongside the other deduction rules for the expense.</p>`;
  }catch(error){result.textContent=error.message;}
  result.hidden=false;
 });
}

function bindPayrollCostTiming() {
 const section = document.createElement('details');
 section.id = 'payrollCostTiming';
 section.className = 'explainer';
 section.innerHTML = `
  <summary><div><span class="eyebrow">§18(a) · עיתוי ניכוי הוצאות שכר</span><strong id="payrollCostTimingTitle" tabindex="-1">When can an employer deduct a payroll expense?</strong></div><span aria-hidden="true">＋</span></summary>
  <div class="finance-body">
   <p>Covered costs such as severance, vacation, convalescence, holiday and sick pay generally belong to the year they were paid. A covered December amount paid into a qualifying provident fund within one month after year-end can belong to the earlier year.</p>
   <p class="field-help">The prefilled figures are an example. Replace them with the actual payment details.</p>
   <form class="tm-row">
    <div class="finance-two">
     <label>Calendar year of the expense<select name="year"><option>2026</option><option>2025</option><option>2024</option></select></label>
     <label>Actual payment<select name="recipient"><option value="fund">Paid to a qualifying provident fund</option><option value="employee">Paid directly to the eligible person</option><option value="unpaid">Still unpaid</option></select></label>
     <label data-payroll-date>Date paid<input type="date" name="paidDate" value="2027-01-31" required></label>
     <label>Covered amount in shekels<input type="number" name="amount" min="0" max="1000000000" step="0.01" value="8000" required></label>
    </div>
    <label class="check" data-payroll-december><input type="checkbox" name="decemberExpense" checked><span>The fund payment relates to the last month of the selected tax year.</span></label>
    <label class="check"><input type="checkbox" name="confirmed" required><span>I checked that the cost is otherwise deductible, falls under §18(a), and is supported by the records.</span></label>
    <div class="inline-actions"><button class="button primary" type="submit">Show the deduction year</button><button class="subtle" type="reset">Reset example</button></div>
    <p role="status" data-payroll-status></p>
   </form>
   <div class="finance-output arrears-output" data-payroll-result hidden></div>
   <p class="field-help">This worksheet uses a calendar tax year and applies only the timing rule for the entered expense. Controller payments, special assessment periods and the employee’s own income-tax treatment follow separate rules.</p>
   <p><a href="#ordinance/סעיף_18">Read §18 in the Ordinance</a> · <a href="./legal/income-tax-ordinance-btl.pdf#page=35" target="_blank" rel="noopener">Ordinance PDF ↗</a></p>
  </div>`;
 const host = $('deductionsWorkspace');
 host.querySelector('summary').after(section);
 const form = section.querySelector('form');
 const {year,recipient,paidDate,amount,decemberExpense,confirmed} = form.elements;
 const status = section.querySelector('[data-payroll-status]');
 const result = section.querySelector('[data-payroll-result]');
 const dateFormat = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 function clearResult() {
  confirmed.checked = false;
  result.hidden = true;
  result.replaceChildren();
  status.textContent = '';
 }
 function updateFields() {
  paidDate.disabled = section.querySelector('[data-payroll-date]').hidden = recipient.value === 'unpaid';
  decemberExpense.disabled = section.querySelector('[data-payroll-december]').hidden = recipient.value !== 'fund';
 }
 updateFields();
 form.addEventListener('change', updateFields);
 form.addEventListener('input', event => {
  if (event.target === confirmed && confirmed.checked) return;
  clearResult();
 });
 form.addEventListener('reset', () => queueMicrotask(() => {
  updateFields();
  clearResult();
 }));
 form.addEventListener('submit', event => {
  event.preventDefault();
  try {
   const outcome = payrollCostDeductionYear({
    year:Number(year.value), recipient:recipient.value, decemberExpense:decemberExpense.checked,
    paidDate:paidDate.disabled ? '' : paidDate.value, amount:amount.valueAsNumber, confirmed:confirmed.checked,
   });
   const explanation = outcome.exception
    ? 'The December fund payment was made within a month of year-end.'
    : outcome.deductionYear === null ? 'Section 18(a) ties the timing to payment.' : 'The expense follows the actual payment year.';
   result.innerHTML = `
    <h4>${outcome.deductionYear === null ? 'Awaiting payment' : 'Deduction year is ' + outcome.deductionYear}</h4>
    <p>${explanation}</p>
    <div class="tm-summary"><div><span>Covered expense</span><strong>${fmt(outcome.amount)}</strong></div><div><span>Amount for ${outcome.taxYear}</span><strong>${fmt(outcome.sameYearAmount)}</strong></div>
    ${outcome.monthEnd ? '<div><span>December fund payment cutoff</span><strong>' + dateFormat.format(new Date(outcome.monthEnd)) + '</strong></div>' : ''}</div>`;
   result.hidden = false;
   status.textContent = outcome.deductionYear === null ? 'No deduction year while unpaid.' : 'Timing result shown for ' + outcome.deductionYear + '.';
  } catch (error) {
   result.hidden = true;
   status.textContent = error.message;
  }
 });
}
function bindBookkeepingRetention() {
 const panel = document.createElement('details');
 panel.id = 'bookkeepingRetention';
 panel.className = 'explainer';
 panel.innerHTML = `
  <summary><div><span class="eyebrow">§130 · הוראות ניהול פנקסים</span><strong id="bookkeepingRetentionTitle" tabindex="-1">How long should I keep the business books?</strong></div><span aria-hidden="true">＋</span></summary>
  <div class="finance-body">
   <p>For the required accounting system, compare seven years after the end of the tax year with six years after you filed its income tax return. Keep the records for the longer period.</p>
   <form class="tm-row">
    <div class="finance-two">
     <label>Calendar tax year<select name="year"><option>2026</option><option selected>2025</option><option>2024</option></select></label>
     <label>Actual filing date, if already filed<input name="filedOn" type="date"></label>
    </div>
    <p class="field-help">Use the date on the filing confirmation. With no filing date, the table gives the year-end reference only.</p>
    <div class="inline-actions"><button type="submit" class="button primary">Compare the retention dates</button><button type="reset" class="subtle">Reset</button></div>
    <p role="status" data-retention-status></p>
   </form>
   <div class="finance-output arrears-output" data-retention-result hidden></div>
   <p class="field-help">These are the ordinary §25(c) dates for the required accounting system. Records subject to a separate rule, pending proceedings or another retention obligation need their own check. Keep the filing confirmation with the records.</p>
   <p><a href="#ordinance/סעיף_130">Ordinance §130</a> · <a href="./legal/evidence/followup-procedure-bookkeeping-expenses.pdf#page=2" target="_blank" rel="noopener">Tax Authority guidance on §25(c) ↗</a></p>
  </div>`;
 $('deductionsWorkspace').querySelector('summary').after(panel);
 const form = panel.querySelector('form');
 const result = panel.querySelector('[data-retention-result]');
 const status = panel.querySelector('[data-retention-status]');
 const formatter = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 const date = value => formatter.format(new Date(value));
 function clear() {
  result.hidden = true;
  result.replaceChildren();
  status.textContent = '';
 }
 form.addEventListener('input', clear);
 form.addEventListener('reset', clear);
 form.addEventListener('submit', event => {
  event.preventDefault();
  clear();
  try {
   const {yearReference,filingReference,laterReference} = bookkeepingRetention({
    taxYear:Number(form.elements.year.value), filedOn:form.elements.filedOn.value,
   });
   result.innerHTML = `
    <h4>${laterReference ? 'Later reference is ' + date(laterReference) : 'Year-end reference is ' + date(yearReference)}</h4>
    <dl class="tm-summary retention-dates">
     <div><dt>Seven years after tax year-end</dt><dd>${date(yearReference)}</dd></div>
     <div><dt>Six years after filing</dt><dd>${filingReference ? date(filingReference) : 'Needs the actual filing date'}</dd></div>
    </dl>`;
   result.hidden = false;
   status.textContent = laterReference ? 'Both dates are shown below.' : 'The filing date is blank. The later date is still open.';
  } catch (error) {
   status.textContent = error.message;
  }
 });
}
