import {downloadBlob} from './localized-download.mjs';
import {initializeLanguage} from './i18n.mjs';
import {createLazyPanel} from './lazy-panels.mjs';
import {bindBonusPay} from './bonus-pay-workspace.mjs';
import {bindSalaryCoordination} from './salary-coordination-workspace.mjs';
import {bindYouthSalary} from './youth-salary-workspace.mjs';
import {bindElectionPay} from './election-pay.mjs';
import {bindPayrollRounding} from './payroll-rounding.mjs';
import {bindAdvanceOrderWorkspace} from './advance-order-workspace.mjs';
import {donationCarryBalances,treatyDonationRelief,TREATY_DONATION_EXAMPLE} from './donations.mjs';
import {bindDonationPayrollWorkspace} from './donation-payroll-workspace.mjs';
import {bindForeignWorkerCredit} from './foreign-worker-credit-workspace.mjs';
import {bindForeignStay,bindSpecialistStay} from './foreign-stay-workspace.mjs';
import {bindSeafarer} from './seafarer-workspace.mjs';
import {bindResourceLevy} from './resource-levy-workspace.mjs';
import {bindEarlyPaymentRelief} from './early-payment-relief-workspace.mjs';
import {bindAdvanceDiscountHistory} from './advance-discount-history-workspace.mjs';
import {bindAdvanceRefundHistory} from './advance-refund-history-workspace.mjs';
import {bindPensionAdviceWorkspace} from './pension-advice-workspace.mjs';
import {bindCharterExemptionWorkspace} from './charter-exemption-workspace.mjs';
import {bindCourtRulingWorkspace} from './court-ruling-workspace.mjs';
import {bindAppealProcedureWorkspace} from './appeal-procedure-workspace.mjs';
import {bindRulingFeeWorkspace,selectRulingFeeRoute} from './ruling-fee-workspace.mjs';
import {bindNoticeServiceWorkspace} from './notice-service-workspace.mjs';
import {bindSpecialPeriodWorkspace} from './special-period-workspace.mjs';
import {bindCapitalClassificationWorkspace} from './capital-classification-workspace.mjs';
import {bindMicroEligibilityWorkspace} from './micro-eligibility-workspace.mjs';
import {bindCloselyHeldWorkspace} from './closely-held-workspace.mjs';
import {bindNewcomerReportingWorkspace} from './newcomer-reporting-workspace.mjs';
import {bindNewcomerEarnedWorkspace} from './newcomer-earned-workspace.mjs';
import {bindFilingDutiesWorkspace} from './filing-duties-workspace.mjs';
import {bindRealEstateReplacementWorkspace} from './real-estate-replacement-workspace.mjs';
import {bindLocalityRestrictionWorkspace} from './locality-restriction-workspace.mjs';
import {bindHolidayReportingWorkspace} from './holiday-reporting-workspace.mjs';
import {bindMutualFundWorkspace} from './mutual-fund-workspace.mjs';
import {bindFundEntityWorkspace} from './fund-entity-workspace.mjs';
import {bindCooperativeRebate} from './cooperative-rebate-workspace.mjs';
import {bindAreaSourceWorkspace} from './area-source-workspace.mjs';
import {bindInsurerWorkspace} from './insurer-workspace.mjs';
import {bindIndexationWorkspace} from './indexation-workspace.mjs';
import {bindDebtIndexationWorkspace} from './debt-indexation-workspace.mjs';
import {bindLegacyDepositExemption} from './legacy-deposit-exemption-workspace.mjs';
import {bindInvestmentReliefWorkspace} from './investment-relief-workspace.mjs';
import {bindNonresidentWorkspace} from './nonresident-workspace.mjs';
import {bindCompanyIncomeDirection} from './company-income-direction-workspace.mjs';
import {bindTransparentCompanyWorkspace} from './transparent-company-workspace.mjs';
import {bindDeemedWorkspace} from './deemed-workspace.mjs';
import {bindCorporateComponents} from './corporate-components-workspace.mjs';
import {bindMaintenanceWorkspace} from './maintenance-workspace.mjs';
import {bindAdvanceBasisWorkspace} from './advance-basis-workspace.mjs';
import {bindExcessWorkspace} from './excess-workspace.mjs';
import {bindRepresentativeWorkspace} from './representative-workspace.mjs';
import {bindLongProjectsWorkspace} from './long-projects-workspace.mjs';
import {bindWaterSales} from './water-sales-workspace.mjs';
import {bindReplanting} from './replanting-workspace.mjs';
import { bindSection20Equipment } from './section20-equipment-workspace.mjs';
import { bindInitialDevice } from './initial-device-workspace.mjs';
import { bindAreaWorkerCredit } from './area-worker-credit-workspace.mjs';
import { bindSavingsPlanAuthority } from './savings-plan-authority-workspace.mjs';
import {bindProtectedTenancy} from './protected-tenancy-workspace.mjs';
import {bindLeasePayments} from './lease-payments-workspace.mjs';
import {bindLeaseholdAdaptation} from './leasehold-adaptation-workspace.mjs';
import {bindDepreciationWorkspace} from './depreciation-workspace.mjs';
import {bindResearchWorkspace} from './research-workspace.mjs';
import {bindPensionTransferWorkspace} from './pension-transfer-workspace.mjs';
import {bindSpecialRateWorkspace} from './special-rate-workspace.mjs';
import {bindIncomeTimingWorkspace} from './income-timing-workspace.mjs';
import {bindArrearsWorkspace} from './arrears-workspace.mjs';
import {bindPensionSpreadingWorkspace} from './pension-spreading-workspace.mjs';
import {bindCreditRestrictionWorkspace} from './credit-restriction-workspace.mjs';
import {bindForeignLossWorkspace} from './foreign-loss-workspace.mjs';
import {bindForeignSocialWorkspace} from './foreign-social-workspace.mjs';
import {bindRetiredIncomeWorkspace} from './retired-income-workspace.mjs';
import {bindPrizeWorkspace} from './prize-workspace.mjs';
import {bindEmployerContributionWorkspace} from './employer-contribution-workspace.mjs';
import {bindStudyFundWithdrawalWorkspace} from './study-fund-withdrawal-workspace.mjs';
import {bindEmployeeLoanWorkspace} from './employee-loan-workspace.mjs';
import {bindDividendWorkspace} from './dividend-workspace.mjs';
import {bindPreferredDividendWorkspace} from './preferred-dividend-workspace.mjs';
import {bindCapitalLossWorkspace} from './capital-loss-workspace.mjs';

import {bindDeductionsWorkspace} from './deductions-workspace.mjs';
import {bindTaxProcedureExpense} from './tax-procedure-expense-workspace.mjs';
import {bindBusinessRent} from './business-rent-workspace.mjs';
import {bindBusinessBadDebt} from './business-bad-debt-workspace.mjs';
import {bindFinancingRefund} from './financing-refund-workspace.mjs';
import {bindFamilyWorkspace} from './family-workspace.mjs';
import {bindAnnualWorkspace} from './annual-workspace.mjs';
import {bindCareWorkspace} from './care-workspace.mjs';
import {bindEquityWorkspace} from './equity-workspace.mjs';
import {bindPeriodWorkspace} from './period-workspace.mjs';
import {bindPensionWorkspace} from './pension-workspace.mjs';
import {bindRightsWorkspace,setRightsRoute} from './rights-workspace.mjs';
import {bindForeignCreditWorkspace} from './foreign-credit-workspace.mjs';
import {bindCollectionWorkspace,setCollectionRoute} from './collection-workspace.mjs';
import {bindRestructuringWorkspace,setRestructuringRoute} from './restructuring-workspace.mjs';
import {bindReportingWorkspace,setReportingRoute} from './reporting-workspace.mjs';
import {bindCapitalWorkspace} from './capital-workspace.mjs';
import {bindSpecialWorkspace,setSpecialRoute} from './special-workspace.mjs';
import {bindAttributionWorkspace,setAttributionRoute} from './attribution-workspace.mjs';
import {bindCrossBorderWorkspace,setCrossBorderRoute} from './cross-border-workspace.mjs';
import {bindReitWorkspace} from './reit-workspace.mjs';
import {bindCompanyWorkspace,setCompanyTopic} from './company-workspace.mjs';
import {bindEntityWorkspace,setEntityRoute} from './entity-workspace.mjs';
import {bindSmallBusinessWorkspace,setSmallBusinessMode} from './small-business-workspace.mjs';
import {bindWorkReliefWorkspace,openWorkReliefRoute} from './work-relief-workspace.mjs';
import {bindAdvanceWorkspace} from './advance-workspace.mjs';
import {bindEstateWorkspace} from './estate-workspace.mjs';
import {bindRetirementWorkspace} from './retirement-workspace.mjs';
import {bindDisabilityWorkspace} from './disability-workspace.mjs';
import {bindStateLoanWorkspace} from './state-loan-workspace.mjs';
import {bindDepositWorkspace} from './deposit-workspace.mjs';
import {bindSeveranceWorkspace} from './severance-workspace.mjs';
import {bindContinuitySpreadingWorkspace} from './continuity-spreading-workspace.mjs';
import {bindDeathGrantWorkspace} from './death-grant-workspace.mjs';
import {bindLateRetirementGrantWorkspace} from './late-retirement-grant-workspace.mjs';
import {bindSpreadAtDeathWorkspace} from './spread-at-death-workspace.mjs';
import {bindSpreadingApprovalWorkspace} from './spreading-approval-workspace.mjs';
import {bindRentalWorkspace} from './rental-workspace.mjs';
import {calculate,BRACKETS,includedVAT,annualEstimate,bracketWideningComparison,reconcileEarly2026Withholding} from './tax.mjs';
import {ordinaryRentalAgeComparison} from './rental-comparison.mjs';
import {SOURCES,FORMS} from './data.mjs';
import {filingPlan,filterForms,findForms} from './planning.mjs';
import {csv,checklistText,donationCarryCSV} from './exports.mjs';

import {bindInvestmentWorkspace,setInvestmentTool} from './investment-workspace.mjs';
import {bindPointsWorkspace,refreshPointsSalary} from './points-workspace.mjs';
import {bindProcedureWorkspace,setProcedureStage,openRenewableRecordkeeping} from './procedure-workspace.mjs';
import {bindLossWorkspace,bindRentalLossWorkspace} from './loss-workspace.mjs';
const $=id=>document.getElementById(id);
const fmt=(n,d=0)=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
const pct=n=>(n*100).toFixed(1)+'%';
const number=id=>Number($(id).value);
const colors=['#175448','#d78469','#d7b773','#9cb9c9','#bbb5cc'];
let factor=1,current,activeView='salary',guideIndex=0,lastGuideFocus,annualCurrent=null;
let planChecks=new Set(),planContext='',exampleLoaded=false;
const views=['tools','salary','year-end','forms','learn','investments','ordinance','sources'];
const investmentDetails=new Map([
 ['rent/compare/work-relocation',['workRelocationGuide']],
 ['rent/compare/development-area',['developmentLodgingGuide']],
 ['equity/spreading',['equitySpreading']],
 ['dividends/holding-period',['dividendHoldingWorkspace','dividendHoldingTitle']],
 ['dividends/preferred-history',['preferredDividendWorkspace','preferredDividendTitle']],
 ['interest/indexation',['depositIndexation','depositIndexationTitle']],
 ['interest/residency',['depositResidency','depositResidencyTitle']],
 ['interest/history',['depositHistory','depositHistoryTitle']],
 ['interest/legacy-exemption',['legacyDepositExemption','legacyDepositTitle']],
]);
const lazyTools=createLazyPanel({
 load:()=>import('./tool-directory-workspace.mjs'),
 setup:module=>module.bindToolDirectory({beforeOpen:route=>{if(route==='forms')clearForms();}}),
 show:module=>module.setToolsRoute(),
 isActive:()=>activeView==='tools',
 onLoading:loading=>{$('toolLoading').hidden=!loading;$('toolContents').hidden=loading;if(loading){$('toolLoadingText').textContent='Loading the tool directory…';$('toolRetry').hidden=true;}},
 onError:()=>{$('toolLoading').hidden=false;$('toolLoadingText').textContent='The tool directory could not load. Your calculator inputs are unchanged. Try again, or open the salary tool.';$('toolRetry').hidden=false;}
});
const lazyOrdinance=createLazyPanel({
 load:()=>import('./ordinance.mjs'),
 show:(module,anchor,isCurrent)=>module.showOrdinance(anchor,{isCurrent}),
 isActive:()=>activeView==='ordinance',
 onLoading:loading=>{$('lawModuleError').hidden=true;if(loading)$('lawLoading').hidden=false;},
 onError:()=>{$('lawLoading').hidden=true;$('lawModuleError').hidden=false;}
});
$('toolRetry').addEventListener('click',()=>lazyTools.open());
$('lawModuleRetry').addEventListener('click',()=>lazyOrdinance.open(location.hash.split('/').slice(1).join('/')));

function params(){const salary=number('salary');return {salary,points:$('profile').value==='custom'?number('points'):Number($('profile').value),pensionRate:number('pension'),pensionBase:$('followBase').checked?salary:number('pensionBase'),pensionCredit:$('pensionCredit').checked,taxableBenefits:$('hasBenefits').checked?number('taxableBenefits'):0,insuranceBenefits:$('hasBenefits').checked?($('sameInsuranceBenefit').checked?number('taxableBenefits'):number('insuranceBenefits')):0};}
function syncBenefits(){const on=$('hasBenefits').checked;$('benefitFields').hidden=!on;for(const id of ['taxableBenefits','sameInsuranceBenefit','benefitsVerified'])$(id).disabled=!on;$('taxableBenefits').required=on;$('benefitsVerified').required=on;$('insuranceBenefits').disabled=!on||$('sameInsuranceBenefit').checked;$('insuranceBenefits').required=on&&!$('sameInsuranceBenefit').checked;if(on&&$('sameInsuranceBenefit').checked)$('insuranceBenefits').value=$('taxableBenefits').value;}
function validSalary(){return (!$('hasBenefits').checked||$('benefitsVerified').checked)&& ['salary','pension',...($('hasBenefits').checked?['taxableBenefits',...(!$('sameInsuranceBenefit').checked?['insuranceBenefits']:[])]:[]),...(!$('followBase').checked?['pensionBase']:[]),...($('profile').value==='custom'?['points']:[])].every(id=>$(id).value!==''&&$(id).validity.valid);}
const correctionPrompt='Enter your totals to compare the earlier and enacted monthly estimates with actual withholding.';
function clearSalaryCorrection(){ $('salaryCorrectionResult').textContent=correctionPrompt; }
const correctionPayslips=$('salaryCorrectionPayslips');
const correctionMonthNames=['January','February','March'];
correctionPayslips.innerHTML=correctionMonthNames.map(month=>`<fieldset><legend>${month}</legend>
 <label>Taxable pay · ₪<input data-correction-pay type="number" min="0" max="1000000000" step=".01" required inputmode="decimal"></label>
 <label>Total applicable income-tax credits · ₪<input data-correction-credits type="number" min="0" max="1000000000" step=".01" required inputmode="decimal"></label></fieldset>`).join('');
const correctionMonths=[...correctionPayslips.querySelectorAll('fieldset')];
function syncSalaryCorrection(){
 const manual=$('salaryCorrectionMode').value==='individual';
 correctionPayslips.hidden=!manual;
 correctionMonths.forEach((row,index)=>{row.hidden=row.disabled=!manual||index>=number('salaryCorrectionMonths');});
}
syncSalaryCorrection();
$('salaryCorrectionForm').addEventListener('input',event=>{
 if(event.target!==$('salaryCorrectionScope'))$('salaryCorrectionScope').checked=false;
 syncSalaryCorrection();
 clearSalaryCorrection();
});
$('salaryCorrectionForm').addEventListener('submit',event=>{
 event.preventDefault();
 const result=$('salaryCorrectionResult');
 const manual=$('salaryCorrectionMode').value==='individual';
 if(!manual&&!current){result.textContent='Enter valid salary settings first.';return;}
 try{
  const months=number('salaryCorrectionMonths');
  const payslips=manual?correctionMonths.slice(0,months).map(row=>({
   taxablePay:row.querySelector('[data-correction-pay]').valueAsNumber,
   monthlyCredits:row.querySelector('[data-correction-credits]').valueAsNumber,
  })):undefined;
  const r=reconcileEarly2026Withholding({
   ...(manual?{payslips}:{taxablePay:current.taxableSalary,monthlyCredits:current.pointsCredit+current.retirementCredit}),
   months,withheld:number('salaryCorrectionWithheld'),correction:number('salaryCorrectionReceived'),
  });
  const rows=[
   ['Estimated tax at the earlier limits',r.earlier],['Estimated tax at the updated limits',r.updated],
   ['Estimated reduction from wider brackets',r.bracketReduction],['Actual withholding after the entered correction',r.netWithheld],
  ];
  const difference=r.difference===0?'Withholding matches this estimate.':
   fmt(Math.abs(r.difference),2)+(r.difference>0?' more withheld than estimated.':' less withheld than estimated.');
  const monthly=r.monthly?'<details><summary>See the estimate for each month</summary><dl>'+r.monthly.map((row,index)=>
   `<div class="tax-total"><dt>${correctionMonthNames[index]}</dt><dd>${fmt(row.earlier,2)} earlier · ${fmt(row.updated,2)} enacted</dd></div>`).join('')+'</dl></details>':'';
  result.innerHTML='<dl>'+rows.map(([label,value])=>'<div class="tax-total"><dt>'+label+'</dt><dd>'+fmt(value,2)+'</dd></div>').join('')+
   '</dl><p><strong>'+difference+'</strong></p>'+monthly+'<p class="field-help">The comparison sums monthly estimates rounded to agorot. For cumulative payroll or a refund claim, reconcile these figures with the employer’s payroll records.</p>';
 }catch(error){result.textContent=error.message;}
});
function renderSalary(){
 syncBenefits();refreshPointsSalary();
 $('pointsField').hidden=$('profile').value!=='custom';$('pensionBase').disabled=$('followBase').checked;
 if(!validSalary()){if($('salaryCorrectionMode').value==='repeat'){clearSalaryCorrection();$('salaryCorrectionScope').checked=false;}$('salaryBracketComparison').textContent='Enter valid salary settings to compare the brackets.';$('flowBar').hidden=true;$('benefitBases').hidden=true;$('net').textContent='—';$('mobileNet').textContent='—';$('periodCaption').textContent='Enter valid amounts and confirm any noncash values to update the estimate.';$('flowBar').innerHTML='';$('flowBar').setAttribute('aria-label','Enter valid salary inputs to see the breakdown.');$('allocation').innerHTML='';$('effective').textContent='—';$('saved').textContent='—';$('insight').textContent='Check your salary and settings to update the estimate.';$('bracketRows').innerHTML='';$('beforeCredits').textContent='—';$('credits').textContent='—';$('raiseNet').textContent='—';$('raiseText').textContent='Enter valid salary inputs first.';$('exportSalary').disabled=true;current=null;return;}
 const p=params(),r=calculate(p);
 if($('salaryCorrectionMode').value==='repeat'&&(!current||current.taxableSalary!==r.taxableSalary||current.pointsCredit!==r.pointsCredit||current.retirementCredit!==r.retirementCredit)){
  clearSalaryCorrection();$('salaryCorrectionScope').checked=false;
 }
 current=r;
 const comparison=bracketWideningComparison({taxablePay:r.taxableSalary,monthlyCredits:r.pointsCredit+r.retirementCredit});
 $('salaryBracketComparison').innerHTML=`<dl><div class="tax-total"><dt>Monthly income tax at the earlier limits</dt><dd><strong>${fmt(comparison.earlier,2)}</strong></dd></div><div class="tax-total"><dt>Monthly income tax at the enacted limits</dt><dd><strong>${fmt(comparison.updated,2)}</strong></dd></div><div class="tax-credit"><dt>Modeled monthly reduction</dt><dd><strong>${fmt(comparison.monthlyDifference,2)}</strong></dd></div></dl>`;$('flowBar').hidden=!!r.cashShortfall;$('exportSalary').disabled=false;
 if($('followBase').checked)$('pensionBase').value=p.salary;
 $('salaryRange').value=Math.min(80000,p.salary);$('pointValue').textContent=`${fmt(p.points*242,2)} of potential income-tax relief per month. Credits stop at the tax due.`;
 $('net').textContent=fmt(r.net*factor);$('mobileNet').textContent=fmt(r.net);$('mobileNet').previousElementSibling.textContent=r.cashShortfall?'Monthly cash balance':'Monthly take-home';document.querySelector('#paycheckResult .eyebrow').textContent=r.cashShortfall?'MODELED CASH BALANCE':'ESTIMATED TAKE-HOME';$('periodCaption').textContent=r.cashShortfall?`Modeled deductions exceed cash pay by ${fmt(r.cashShortfall*factor)}. This is a cash shortfall; payroll recovery or employer gross-up is not modeled.`:factor===1?'After taxes and your pension contribution, per month.':'For 12 identical months, after taxes and your pension contribution.';$('annualNote').hidden=factor===1;
 $('benefitBases').hidden=!$('hasBenefits').checked;$('benefitBases').innerHTML=`<span class="eyebrow">CASH AND PAYSLIP BASES · ${factor===1?'MONTHLY':'12 IDENTICAL MONTHS'}</span><dl><div><dt>Cash gross</dt><dd>${fmt(r.salary*factor)}</dd></div><div><dt>Income-tax pay</dt><dd>${fmt(r.taxableSalary*factor)}</dd></div><div><dt>Insurance pay · before ceiling</dt><dd>${fmt(r.insuranceSalary*factor)}</dd></div><div><dt>Pensionable pay</dt><dd>${fmt(r.insuredIncome*factor)}</dd></div></dl><p>Noncash values increase a verified assessment base, not your cash pay. No car valuation or employer tax gross-up is calculated.</p>`;
 const parts=[['Cash balance','נטו',r.net],['Income tax','מס הכנסה',r.income],['National insurance','ביטוח לאומי',r.national],['Health insurance','ביטוח בריאות',r.health],['Pension savings','פנסיה',r.pension]];
 $('flowBar').innerHTML=r.cashShortfall?'':parts.map(([name,,n],i)=>`<div style="width:${r.salary?n/r.salary*100:0}%;background:${colors[i]}" title="${name}: ${fmt(n*factor)}"></div>`).join('');
 $('flowBar').setAttribute('aria-label',r.cashShortfall?'Deductions exceed cash pay; a proportional cash-allocation chart is not shown.':parts.map(([name,,n])=>name+': '+fmt(n*factor)).join(', '));
 $('allocation').innerHTML=parts.map(([name,he,n],i)=>`<div class="allocation-row"><span class="dot" style="background:${colors[i]}"></span><span>${name}<span class="hebrew" lang="he">${he}</span></span><strong>${fmt(n*factor)}</strong><small>${pct(r.salary?n/r.salary:0)}</small></div>`).join('');
 $('effective').textContent=!r.salary&&r.taxes?'—':pct(r.effective);$('saved').textContent=pct(r.salary?r.pension/r.salary:0);
 $('insight').innerHTML=r.cashShortfall?`The noncash value was not added to cash pay. Verify how payroll handles the ${fmt(r.cashShortfall)} shortfall before treating this as a payable amount.`:r.salary?`For every ₪100 of cash gross, <strong>${fmt(r.net/r.salary*100,1)}</strong> reaches your pocket and <strong>${fmt(r.pension/r.salary*100,1)}</strong> goes toward your pension.`:'Start with any salary above zero to see how each shekel is divided.';
 $('bracketRows').innerHTML=r.bands.map(b=>`<div class="bracket-row ${b.base?'':'unused'}"><span class="bracket-rate">${Math.round(b.rate*100)}%</span><div class="bracket-track"><div class="bracket-fill" style="width:${b.to===Infinity?(b.base?100:0):b.base/(b.to-b.from)*100}%"></div><span>${b.to===Infinity?'Over '+fmt(b.from):fmt(b.from)+' – '+fmt(b.to)}</span></div><span class="bracket-amount">${fmt(b.tax,2)}</span></div>`).join('');
 $('beforeCredits').textContent=fmt(r.beforeCredits+r.surcharge,2);$('credits').textContent='− '+fmt(r.usedCredits,2);
 $('surchargeLabel').textContent=r.surcharge?`Includes ${fmt(r.surcharge,2)} surcharge.`:'3% surcharge applies above ₪60,130.';
 $('unusedCredits').textContent=r.unusedCredits>0?`${fmt(r.unusedCredits,2)} of potential relief is unused because income tax has reached zero.`:'All the modeled credit-point and pension relief is used.';
 const raise=$('raise').validity.valid?number('raise'):0,next=calculate({...p,salary:p.salary+raise,pensionBase:$('followBase').checked?p.salary+raise:p.pensionBase});
 $('raiseNet').textContent='+ '+fmt(next.net-r.net,2);$('raiseText').textContent=raise?`extra take-home per month from a ${fmt(raise)} gross raise. You keep ${pct((next.net-r.net)/raise)} of the raise.`:'Enter a raise to compare take-home pay.';
 document.querySelectorAll('[data-salary]').forEach(b=>{const active=+b.dataset.salary===p.salary;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});
 if($('guide').open&&$('guideNet'))$('guideNet').textContent=fmt(r.net);
 if($('guide').open&&$('guidePensionAmount'))$('guidePensionAmount').textContent=fmt(r.pension);
}
function resetSalary(){HTMLFormElement.prototype.reset.call($('salaryForm'));factor=1;setPeriod(1);renderSalary();}
function setPeriod(n){factor=n;for(const [id,v] of [['monthly',1],['annual',12]]){$(id).classList.toggle('active',v===n);$(id).setAttribute('aria-pressed',String(v===n));}renderSalary();}
function setView(view,{focus=true,scroll=true}={}){
 activeView=views.includes(view)?view:'salary';
 if(activeView==='tools')void lazyTools.open();
 document.body.classList.toggle('loan-route-active',activeView==='salary'&&location.hash==='#salary/loans');
 document.body.classList.toggle('period-route',activeView==='salary'&&location.hash==='#salary/periods');
 for(const name of views)$('panel-'+name).hidden=name!==activeView;
 document.querySelectorAll('[data-view]').forEach(el=>{if(el.dataset.view===activeView)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
 const panel=$('panel-'+activeView),title=panel.querySelector('h2');if(focus)title.focus({preventScroll:true});if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
 document.title={tools:'MAS · Find a tax tool',salary:'MAS · Check my salary','year-end':'MAS · Prepare the tax year',forms:'MAS · Find a form',learn:'MAS · Learn about your taxes',investments:'MAS · Investment income',ordinance:'MAS · Income Tax Ordinance library',sources:'MAS · Sources & checks'}[activeView];
 if(activeView==='salary'&&location.hash==='#salary/income-types'){
  $('salaryLayers').open=true;
  const comparison=$('salaryIncomeTypes');
  comparison.open=true;
  if(scroll)comparison.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('salaryIncomeTypesTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='deductions'){
  const host=$('deductionsWorkspace');
  host.open=true;
  const route=location.hash.split('/')[2];
  const [targetId,titleId]=route==='payroll-timing' ? ['payrollCostTiming','payrollCostTimingTitle']
   : route==='withholding' ? ['withholdingDeductionReview','withholdingDeductionTitle']
   : route==='invoice' ? ['invoiceDeductionReview','invoiceDeductionTitle']
   : route==='cash-sanction' ? ['cashSanctionDeductionReview','cashSanctionDeductionTitle']
   : route==='records' ? ['bookkeepingRetention','bookkeepingRetentionTitle']
   : route==='ni' ? ['niDeductionDetails','niDeductionTitle'] : ['deductionsWorkspace','deductionsTitle'];
  const target=$(targetId);
  target.open=true;
  if(scroll)target.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$(titleId).focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/tax-procedure-expenses'){
  $('taxProcedureExpenseWorkspace').open=true;
  if(scroll)$('taxProcedureExpenseWorkspace').scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('taxProcedureExpenseTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/business-rent'){
  $('businessRentWorkspace').open=true;
  if(scroll)$('businessRentWorkspace').scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('businessRentTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/business-bad-debt'){
  $('businessBadDebtWorkspace').open=true;
  if(scroll)$('businessBadDebtWorkspace').scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('businessBadDebtTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/financing-refund'){
  $('financingRefundWorkspace').open=true;
  if(scroll)$('financingRefundWorkspace').scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('financingRefundTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='family'){
  const workspace=$('familyWorkspace');
  const childIncome=location.hash==='#year-end/family/child-income';
  const target=childIncome?$('familyChildIncomeWorkspace'):workspace;
  workspace.open=true;
  if(childIncome)target.open=true;
  if(scroll)target.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$(childIncome?'familyChildIncomeTitle':'familyTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='reconcile'){
  const annual=$('reconcileWorkspace');
  annual.open=true;
  const panels={benefits:['annualNationalInsuranceReporting','nationalInsuranceReportingTitle'],
   'benefit-spreading':['annualNationalInsuranceSpread','nationalInsuranceSpreadTitle']};
  const subroute=location.hash.split('/')[2];
  const [panelId,titleId]=Object.hasOwn(panels,subroute)?panels[subroute]:['reconcileWorkspace','reconcileTitle'];
  const panel=$(panelId);
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$(titleId).focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='care'){$('careWorkspace').open=true;if(scroll)$('careWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('careTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.split('/')[1]==='pension'){
  const workspace=$('pensionWorkspace');
  const isForm158=location.hash==='#year-end/pension/form-158';
  const target=isForm158?$('pensionForm158'):workspace;
  workspace.open=true;
  if(isForm158)target.open=true;
  if(scroll)target.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$(isForm158?'pensionForm158Title':'pensionTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/pension-advice'){
  const panel = $('pensionAdviceWorkspace');
  panel.open = true;
  if(scroll) panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus) $('pensionAdviceTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='rights'){
  const route=location.hash.split('/')[2];
  setRightsRoute(route);
  const workspace=$('rightsWorkspace');
  const worksheet={
   'business-omission':'rightsBusinessOmissionTitle',
   'administrative-fine':'rightsAdministrativeFineTitle',
   'attendance-order':'rightsAttendanceOrderTitle',
   'income-fine-indexation':'rightsIncomeFineTitle',
   'compounding-amount':'rightsCompoundingTitle',
   'income-evidence':'rightsIncomeEvidenceTitle',
   'prosecution-time':'rightsProsecutionTimeTitle',
   'tax-bail':'rightsTaxBailTitle',
   'tax-rounding':'rightsTaxRoundingTitle',
   'bookkeeping-restrictions':'rightsBookkeepingTitle',
   recreation:'rightsRecreationPayTitle',
   representation:'rightsRefundRepresentationTitle',
   territory:'rightsTaiwanEmploymentTitle',
   blocked:'rightsBlockedIncomeTitle',
  }[route];
  const recreationComparison=route==='recreation'&&location.hash.split('/')[3]==='2026'?$('recreationComparison2026'):null;
  if(recreationComparison)recreationComparison.open=true;
  const heading=recreationComparison?.querySelector('summary')??$(worksheet??'rightsTitle');
  workspace.open=true;
  if(scroll)(worksheet?heading:workspace).scrollIntoView({behavior:'instant',block:'start'});
  if(focus)heading.focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='collection'){setCollectionRoute(location.hash.split('/')[2]);$('collectionWorkspace').open=true;if(scroll)$('collectionWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('collectionTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.split('/')[1]==='foreign-credit'){
  const workspace=$('foreignCreditWorkspace');
  const panels={'payment-date':'foreignCreditTiming','special-rate':'foreignCreditSpecial','correction':'foreignCreditCorrection','dividend-relief':'foreignCreditDividend','conversion':'foreignTaxConversion'};
  const route=location.hash.split('/')[2];
  const panelId=Object.hasOwn(panels,route)?panels[route]:null;
  const target=panelId?$(panelId):workspace;
  workspace.open=true;
  if(panelId)target.open=true;
  if(scroll)target.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$(panelId?panelId+'Title':'foreignCreditTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='restructuring'){setRestructuringRoute(location.hash.split('/')[2]);$('restructuringWorkspace').open=true;if(scroll)$('restructuringWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('restructureTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.split('/')[1]==='reporting'){
  const [,,route,tool]=location.hash.split('/');
  const workspace=$('reportingWorkspace');
  const reportTitles=new Map([['net','netPayNoticeTitle'],['demand','informationDemandTitle'],['withholding-credit','withholdingCreditTitle'],['annual-withholding','annualWithholdingTitle']]);
  const routeTitle=reportTitles.get(route);
  const correction=route==='annual-withholding'&&tool==='corrections'?$('annualWithholdingCorrection'):null;
  const title=correction?.querySelector('summary')??$(routeTitle??'reportingTitle');
  setReportingRoute(route);
  workspace.open=true;
  if(correction)correction.open=true;
  if(scroll)(correction??(routeTitle?title.closest('section'):workspace)).scrollIntoView({behavior:'instant',block:'start'});
  if(focus)title.focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='special'){setSpecialRoute(location.hash.split('/')[2]||'assignment');$('specialWorkspace').open=true;$('specialTitle').tabIndex=-1;if(focus)$('specialTitle').focus({preventScroll:true});if(scroll)$('specialWorkspace').scrollIntoView({behavior:'instant',block:'start'});}
 if(activeView==='forms'){
  const goal=location.hash.split('/')[1];
  if(findForms(goal).length>0){
   const picker=$('formGoal');
   picker.value=goal;
   $('formSearch').value='';
   renderForms();
   if(scroll)picker.closest('.finder').scrollIntoView({behavior:'instant',block:'start'});
   if(focus)picker.focus({preventScroll:true});
  }
 }
 if(activeView==='investments'){
  const [,tool,subsection,detail]=location.hash.split('/');
  const investment=setInvestmentTool(tool);
  if(tool){
   const [detailId,headingId]=investmentDetails.get([tool,subsection,detail].filter(Boolean).join('/'))??[];
   const root=tool==='rent'?investment.querySelector('[id^="rental-"]:not([hidden])')
    :tool==='reit'?$('reitTopic')
    :tool==='capital'?$('capitalTopicTitle')
    :investment;
   const destination=detailId?$(detailId):root;
   if(destination instanceof HTMLDetailsElement)destination.open=true;
   const heading=detailId
    ?(headingId?$(headingId):destination.querySelector('summary'))
    :tool==='capital-character'?$('capitalCharacterTitle')
    :destination.matches('h3,h4')?destination:destination.querySelector('h3,h4,summary');
   if(scroll)destination.scrollIntoView({behavior:'instant',block:'start'});
   if(focus&&heading){
    if(!heading.matches('summary,[tabindex]'))heading.tabIndex=-1;
    heading.focus({preventScroll:true});
   }
  }
 }
 if(activeView==='ordinance')void lazyOrdinance.open(location.hash.split('/').slice(1).join('/'));
 if(activeView==='salary'&&location.hash==='#salary/loans'){$('loanWorkspace').open=true;if(scroll)$('loanWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('loanTitle').focus({preventScroll:true});}
 if(activeView==='salary'&&location.hash==='#salary/benefits'){$('benefitSettings').open=true;if(scroll)$('benefitSettings').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('benefitSettings').querySelector('summary').focus({preventScroll:true});}
 if(activeView==='salary'&&location.hash==='#salary/periods'){$('periodWorkspace').open=true;if(scroll)$('periodWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('periodTitle').focus({preventScroll:true});}
 if(activeView==='salary'&&location.hash==='#salary/bonus'){$('bonusPayWorkspace').open=true;if(scroll)$('bonusPayWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('bonusPayTitle').focus({preventScroll:true});}
 if(activeView==='salary'&&location.hash==='#salary/coordination'){$('salaryCoordinationWorkspace').open=true;if(scroll)$('salaryCoordinationWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('salaryCoordinationTitle').focus({preventScroll:true});}
 if(activeView==='salary'&&['#salary/youth','#salary/youth/filing'].includes(location.hash)){
  const workspace=$('youthSalaryWorkspace'),filing=location.hash==='#salary/youth/filing';
  const heading=$(filing?'youthFilingTitle':'youthSalaryTitle');
  workspace.open=true;
  if(scroll)(filing?heading:workspace).scrollIntoView({behavior:'instant',block:'start'});
  if(focus)heading.focus({preventScroll:true});
 }
 if(activeView==='salary'&&location.hash==='#salary/election-pay'){$('electionPayWorkspace').open=true;if(scroll)$('electionPayWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('electionPayTitle').focus({preventScroll:true});}
 if(activeView==='salary'&&location.hash==='#salary/points'){$('pointsWorkspace').open=true;if(scroll)$('pointsWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('pointsTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/real-estate-replacement/')){$('replacementWorkspace').open=true;if(scroll)$('replacementWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('replacementTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/locality-restriction'){$('localityRestrictionWorkspace').open=true;if(scroll)$('localityRestrictionWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('localityRestrictionTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/foreign-worker/credit'){$('foreignWorkerCreditWorkspace').open=true;if(scroll)$('foreignWorkerCreditWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('foreignWorkerCreditTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/foreign-stay'){
  $('foreignStayWorkspace').open=true;
  if(scroll)$('foreignStayWorkspace').scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('foreignStayTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/seafarer'){
  $('seafarerWorkspace').open=true;
  if(scroll)$('seafarerWorkspace').scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('seafarerTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/resource-levy'){
  $('resourceLevyWorkspace').open=true;
  if(scroll)$('resourceLevyWorkspace').scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('resourceLevyTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/foreign-stay/specialists'){
  $('specialistStayWorkspace').open=true;
  if(scroll)$('specialistStayWorkspace').scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('specialistStayTitle').focus({preventScroll:true});
 }
 if (activeView === 'year-end' && location.hash === '#year-end/area-worker-credit') {
  const areaCredit = $('areaWorkerCreditWorkspace');
  areaCredit.open = true;
  if (scroll) areaCredit.scrollIntoView({behavior:'instant',block:'start'});
  if (focus) $('areaWorkerCreditTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/early-payment/relief'){$('earlyReliefWorkspace').open=true;if(scroll)$('earlyReliefWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('earlyReliefTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/advance-refund-history'){
  const panel = $('advanceRefundHistory');
  panel.open = true;
  if(scroll) panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus) $('advanceRefundHistoryTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/advance-discount-history'){
  const panel = $('advanceDiscountHistory');
  panel.open = true;
  if(scroll) panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus) $('advanceDiscountHistoryTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/court/')){$('courtRulingWorkspace').open=true;if(scroll)$('courtRulingWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('courtRulingTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.split('/')[1]==='appeal-procedure'){
  const routes = {
   '#year-end/appeal-procedure':['appealProcedureTitle'],
   '#year-end/appeal-procedure/payment':['assessmentPaymentTitle'],
   '#year-end/appeal-procedure/judgment-refund':['judgmentRefundTitle','judgmentRefundDetails'],
   '#year-end/appeal-procedure/return-payment':['returnPaymentTitle','returnPaymentDetails'],
   '#year-end/appeal-procedure/interest':['assessmentInterestTitle','assessmentInterestDetails'],
   '#year-end/appeal-procedure/excess':['excessExpenseInterestTitle','assessmentInterestDetails'],
   '#year-end/appeal-procedure/late-advance':['lateAdvanceTitle','lateAdvanceDetails'],
   '#year-end/appeal-procedure/business-start-charge':['unreportedBusinessAdvanceTitle','unreportedBusinessAdvanceDetails'],
   '#year-end/appeal-procedure/charge-notice':['chargeNoticeTitle','chargeNoticeDetails'],
  };
  const route = routes[location.hash];
  if(route){
   const panel = $('appealProcedureWorkspace');
   const heading = $(route[0]);
   panel.open = true;
   if(route[1]) $(route[1]).open = true;
   if(scroll) (route[0] === 'appealProcedureTitle' ? panel : heading).scrollIntoView({behavior:'instant',block:'start'});
   if(focus) heading.focus({preventScroll:true});
  }
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='ruling-fee'){
  const panel = $('rulingFeeWorkspace');
  selectRulingFeeRoute(location.hash.split('/')[2]);
  panel.open = true;
  if(scroll) panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus) $('rulingFeeTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/notices/')){$('noticeServiceWorkspace').open=true;if(scroll)$('noticeServiceWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('noticeServiceTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/special-period/')){$('specialPeriodWorkspace').open=true;if(scroll)$('specialPeriodWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('specialPeriodTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/micro-rules/')){$('microEligibilityWorkspace').open=true;if(scroll)$('microEligibilityWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('microEligibilityTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/closely-held/')){$('closelyWorkspace').open=true;if(scroll)$('closelyWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('closelyTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/newcomer-reporting/')){$('newcomerWorkspace').open=true;if(scroll)$('newcomerWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('newcomerTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/newcomer-earned-income'){
  const panel=$('newcomerEarnedWorkspace');
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)panel.querySelector('summary').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/filing-duties/')){$('filingDutiesWorkspace').open=true;if(scroll)$('filingDutiesWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('filingDutiesTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/holiday-reporting/')){$('holidayWorkspace').open=true;if(scroll)$('holidayWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('holidayTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/mutual-fund/')){$('mutualWorkspace').open=true;if(scroll)$('mutualWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('mutualTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/fund-entity/')){$('fundEntityWorkspace').open=true;if(scroll)$('fundEntityWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('fundEntityTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/cooperative-rebate'){
  $('cooperativeRebateWorkspace').open=true;
  if(scroll)$('cooperativeRebateWorkspace').scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('cooperativeRebateTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/area-source/')){$('areaSourceWorkspace').open=true;if(scroll)$('areaSourceWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('areaSourceTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/insurer/')){$('insurerWorkspace').open=true;if(scroll)$('insurerWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('insurerTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/indexation/')){$('indexationWorkspace').open=true;if(scroll)$('indexationWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('indexationTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/debt-indexation'){
  const panel = $('debtIndexationWorkspace');
  panel.open = true;
  if(scroll) panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus) $('debtIndexationTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/investment-relief/')){$('investmentReliefWorkspace').open=true;if(scroll)$('investmentReliefWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('investmentReliefTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/nonresident/')){$('nonresidentWorkspace').open=true;if(scroll)$('nonresidentWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('nonresidentTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/company-income-direction'){
  const panel = $('companyIncomeDirection');
  panel.open = true;
  if(scroll) panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus) $('companyIncomeDirectionTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/transparent-company'){
  const panel = $('transparentCompanyWorkspace');
  panel.open = true;
  if(scroll) panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus) $('transparentCompanyTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/charter-exemption'){
  const panel = $('charterExemptionWorkspace');
  panel.open = true;
  if(scroll) panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus) $('charterExemptionTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/deemed/')){$('deemedWorkspace').open=true;if(scroll)$('deemedWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('deemedTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/corporate/')){$('corporateComponentWorkspace').open=true;if(scroll)$('corporateComponentWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('corporateComponentTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/foreign-maintenance'){$('maintenanceWorkspace').open=true;if(scroll)$('maintenanceWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('maintenanceTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/advance-order/rates'){$('advanceOrderWorkspace').open=true;if(scroll)$('advanceOrderWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('advanceOrderTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/advance-basis/')){$('basisWorkspace').open=true;if(scroll)$('basisWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('basisTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/excess/')){$('excessWorkspace').open=true;if(scroll)$('excessWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('excessTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/representative/')){$('repWorkspace').open=true;if(scroll)$('repWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('repTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/projects/')){$('projectWorkspace').open=true;if(scroll)$('projectWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('projectTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/water-sales'){$('waterSalesWorkspace').open=true;if(scroll)$('waterSalesWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('waterSalesTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/replanting'){$('replantingWorkspace').open=true;if(scroll)$('replantingWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('replantingTitle').focus({preventScroll:true});}
 if (activeView === 'year-end' && location.hash === '#year-end/equipment') {
  const equipment = $('section20EquipmentWorkspace');
  equipment.open = true;
  if (scroll) equipment.scrollIntoView({behavior:'instant',block:'start'});
  if (focus) $('section20EquipmentTitle').focus({preventScroll:true});
 }
 if (activeView === 'year-end' && location.hash === '#year-end/initial-device') {
  const initialDevice = $('initialDeviceWorkspace');
  initialDevice.open = true;
  if (scroll) initialDevice.scrollIntoView({behavior:'instant',block:'start'});
  if (focus) $('initialDeviceTitle').focus({preventScroll:true});
 }
 if (activeView === 'year-end' && location.hash === '#year-end/savings-plan-authority') {
  const savingsPlan = $('savingsPlanAuthorityWorkspace');
  savingsPlan.open = true;
  if (scroll) savingsPlan.scrollIntoView({behavior:'instant',block:'start'});
  if (focus) $('savingsPlanAuthorityTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/leasehold/protected'){$('protectedTenancyWorkspace').open=true;if(scroll)$('protectedTenancyWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('protectedTenancyTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/leasehold/payments'){$('leasePaymentsWorkspace').open=true;if(scroll)$('leasePaymentsWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('leasePaymentsTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/leasehold/adaptation'){$('leaseholdAdaptationWorkspace').open=true;if(scroll)$('leaseholdAdaptationWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('leaseholdAdaptationTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/depreciation/')){$('depWorkspace').open=true;if(scroll)$('depWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('depTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/research/')){$('researchWorkspace').open=true;if(scroll)$('researchWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('researchTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/pension-transfer/severance'){
   $('pensionTransferWorkspace').open=true;
   $('pensionSeveranceElection').open=true;
   if(scroll)$('pensionSeveranceElection').scrollIntoView({behavior:'instant',block:'start'});
   if(focus)$('pensionSeveranceTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/pension-transfer'){$('pensionTransferWorkspace').open=true;if(scroll)$('pensionTransferWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('pensionTransferTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/special-rates/')){$('specialRateWorkspace').open=true;if(scroll)$('specialRateWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('specialRateTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&(location.hash==='#year-end/arrears'||location.hash==='#year-end/arrears/late-wage')){
  const lateWage=location.hash.endsWith('/late-wage');
  $('arrearsWorkspace').open=true;
  const panel=$(lateWage?'lateWageCompensationWorkspace':'arrearsWorkspace');
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$(lateWage?'lateWageCompensationTitle':'arrearsTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/pension-spreading'){
  const panel=$('pensionSpreadingWorkspace');
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('pensionSpreadingTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/continuity-spreading'){
  const panel=$('continuitySpreadingWorkspace');
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('continuitySpreadingTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/death-grant'){
  const panel=$('deathGrantWorkspace');
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('deathGrantTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/late-retirement-grant'){
  const panel=$('lateRetirementGrantWorkspace');
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('lateRetirementGrantTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/spread-at-death'){
  const panel=$('spreadAtDeathWorkspace');
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('spreadAtDeathTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/spreading-approval'){
  const panel=$('spreadingApprovalWorkspace');
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('spreadingApprovalTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/timing/')){$('incomeTimingWorkspace').open=true;if(scroll)$('incomeTimingWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('incomeTimingTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/foreign-credit/restriction'){$('creditRestrictionWorkspace').open=true;if(scroll)$('creditRestrictionWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('creditRestrictionTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/foreign-losses'){$('foreignLossWorkspace').open=true;if(scroll)$('foreignLossWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('foreignLossTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/prizes'){$('prizeWorkspace').open=true;if(scroll)$('prizeWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('prizeTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/study-fund-withdrawal'){
  const panel=$('studyFundWithdrawal');
  panel.open=true;
  if(scroll) panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus) $('studyFundTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/employer-deposits'){$('contribWorkspace').open=true;if(scroll)$('contribWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('contribTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&['#year-end/donations','#year-end/donations/claim','#year-end/donations/carry'].includes(location.hash)){
  const carry=location.hash.endsWith('/carry');
  const worksheet=$('donationWorksheet');
  if(!carry){
   $('annualEstimator').open=true;
   worksheet.open=true;
  }
  const target=carry?$('donationCarryWorkspace'):location.hash.endsWith('/claim')?$('donationClaimGuide'):worksheet;
  target.open=true;
  if(scroll)target.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)target.querySelector('summary').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/donations/us'){
  const panel=$('donationTreatyWorkspace');
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)panel.querySelector('summary').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/donations/payroll'){
  const panel=$('donationPayrollReconciliation');
  panel.open=true;
  if(scroll)panel.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('donationPayrollReconciliationTitle').focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='attribution'){setAttributionRoute(location.hash.split('/')[2]);$('attributionWorkspace').open=true;if(scroll)$('attributionWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('attributionTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.split('/')[1]==='cross-border'){setCrossBorderRoute(location.hash.split('/')[2]);$('crossBorderWorkspace').open=true;if(scroll)$('crossBorderWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('crossBorderTitle').focus({preventScroll:true});}
 if (activeView === 'year-end' && location.hash.split('/')[1] === 'company') {
  const [, , topic, worksheet] = location.hash.split('/');
  const target = setCompanyTopic(topic, worksheet);
  $('companyWorkspace').open = true;
  if (scroll) (target ?? $('companyWorkspace')).scrollIntoView({behavior:'instant',block:'start'});
  if (focus) (target?.querySelector('summary') ?? $('companyTitle')).focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='entity'){setEntityRoute(location.hash.split('/')[2]);$('entityWorkspace').open=true;if(scroll)$('entityWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('entityTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.split('/')[1]==='small-business'){
  const route=location.hash.split('/')[2];
  const workspace=$('smallBusinessWorkspace');
  const subsection=route==='report-timing'?$('microReportTiming'):route==='pension-records'?$('microPensionReport'):route==='asset-sale'?$('microAssetSale'):route==='withholding-certificate'?$('microWithholdingCertificate'):null;
  workspace.open=true;
  if(route==='pension-records')$('microReportTiming').open=true;
  if(subsection)subsection.open=true;
  else setSmallBusinessMode(route);
  if(scroll)(subsection??workspace).scrollIntoView({behavior:'instant',block:'start'});
  if(focus)(subsection?.querySelector('summary')??$('smallBusinessTitle')).focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash.split('/')[1]==='work-relief'){
  const {container,focusTarget}=openWorkReliefRoute(location.hash.split('/')[2]);
  if(scroll)container.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)focusTarget.focus({preventScroll:true});
 }
 if(activeView==='year-end'&&location.hash==='#year-end/advances'){$('advanceWorkspace').open=true;if(scroll)$('advanceWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('advanceTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/estate'){$('estateWorkspace').open=true;if(scroll)$('estateWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('estateTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/disability'){$('disabilityWorkspace').open=true;if(scroll)$('disabilityWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('disabilityTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/severance'){$('severanceWorkspace').open=true;if(scroll)$('severanceWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('severanceTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/foreign-social'){$('foreignSocialWorkspace').open=true;if(scroll)$('foreignSocialWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('foreignSocialTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.startsWith('#year-end/retired-income/')){$('retiredIncomeWorkspace').open=true;if(scroll)$('retiredIncomeWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('retiredIncomeTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash==='#year-end/retirement'){$('retirementWorkspace').open=true;if(scroll)$('retirementWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('retirementTitle').focus({preventScroll:true});}
 if(activeView==='year-end'&&location.hash.split('/')[1]==='procedure'){
  const [, ,stage,detail]=location.hash.split('/');
  if(stage)setProcedureStage(stage);
  $('procedureWorkspace').open=true;
  const refundReview=stage==='refund'&&detail==='assessment-review'?$('assessmentRefundReview'):null;
  if(refundReview)refundReview.open=true;
  const target=refundReview?.querySelector('summary')??(stage==='refund'&&detail==='renewable'?openRenewableRecordkeeping():null);
  if(scroll)(target??$('procedureWorkspace')).scrollIntoView({behavior:'instant',block:'start'});
  if(focus)(target??$('procedureTitle')).focus({preventScroll:true});
 }
 if(activeView==='learn'&&location.hash==='#learn/losses/building'){
  const workspace=$('rentalLossWorkspace');
  workspace.open=true;
  if(scroll)workspace.scrollIntoView({behavior:'instant',block:'start'});
  if(focus)$('rentalLossTitle').focus({preventScroll:true});
 }
 if(activeView==='learn'&&location.hash==='#learn/losses'){if(scroll)$('lossWorkspace').scrollIntoView({behavior:'instant',block:'start'});if(focus)$('lossTitle').focus({preventScroll:true});}
}
function navigate(view){if(location.hash==='#'+view)setView(view);else location.hash=view;}
function hashView(){const alias={calculator:'salary',brackets:'salary',spending:'learn'};const hash=location.hash.slice(1).split('/')[0];if(hash==='main')return;setView(alias[hash]??hash);}
window.addEventListener('hashchange',hashView);
document.addEventListener('click',e=>{
 const guide=e.target.closest('[data-guide]');if(guide){openGuide();return;}
 const link=e.target.closest('a');if(!link)return;
 if(link.dataset.find){$('formGoal').value='';$('formSearch').value=link.dataset.find;renderForms();setTimeout(()=>{$('formCards').querySelector('details')?.setAttribute('open','');},0);}
 if(link.dataset.goal){$('formGoal').value=link.dataset.goal;$('formSearch').value='';renderForms();}
 if(link.hasAttribute('data-open-layers'))$('salaryLayers').open=true;
 if(link.hasAttribute('data-open-settings'))$('salarySettings').open=true;
 if(link.hash&&views.includes(link.hash.slice(1).split('/')[0])&&location.hash===link.hash){e.preventDefault();setView(link.hash.slice(1).split('/')[0]);}
});
['salary','profile','points','pension','pensionBase','followBase','pensionCredit','raise','hasBenefits','taxableBenefits','insuranceBenefits','sameInsuranceBenefit','benefitsVerified'].forEach(id=>$(id).addEventListener('input',event=>{if(['hasBenefits','taxableBenefits','insuranceBenefits','sameInsuranceBenefit'].includes(event.target.id))$('benefitsVerified').checked=false;renderSalary();}));
$('salaryRange').addEventListener('input',()=>{$('salary').value=$('salaryRange').value;renderSalary();});
document.querySelectorAll('[data-salary]').forEach(b=>b.addEventListener('click',()=>{$('salary').value=b.dataset.salary;renderSalary();}));
$('salaryForm').addEventListener('submit',e=>e.preventDefault());$('resetSalary').addEventListener('click',resetSalary);

function showSalaryIncomeTypes(){
 const form=$('salaryIncomeTypesForm'),output=$('salaryIncomeTypesResult');
 const earned=form.elements.earned.valueAsNumber,passive=form.elements.rent.valueAsNumber;
 if(!form.checkValidity()){
  output.textContent='Enter annual taxable salary and rent to see the comparison.';
  return;
 }
 const {younger,older,saving}=ordinaryRentalAgeComparison({year:2026,earned,passive});
 const scale=Math.max(1,younger.beforeCredits);
 const row=(label,tax)=>`<div class="salary-income-row"><dt>${label}</dt><dd><strong>${fmt(tax.beforeCredits,2)}</strong><small>${fmt(tax.earnedTax,2)} salary tax · ${fmt(tax.rentalTax,2)} rent tax</small><span class="salary-income-bar" aria-hidden="true"><i style="width:${tax.earnedTax/scale*100}%"></i><i style="width:${tax.rentalTax/scale*100}%"></i></span></dd></div>`;
 output.innerHTML=`<dl>${row('Under 60 throughout the tax year',younger)}${row('Reached 60 by the end of the tax year',older)}</dl><p>${fmt(saving,2)} less ordinary tax when the age-60 bands apply to these amounts.</p>`;
}
$('salaryIncomeTypesForm').addEventListener('submit',event=>{event.preventDefault();showSalaryIncomeTypes();});
$('salaryIncomeTypesForm').addEventListener('input',()=>{$('salaryIncomeTypesResult').replaceChildren();});
showSalaryIncomeTypes();

$('monthly').addEventListener('click',()=>setPeriod(1));$('annual').addEventListener('click',()=>setPeriod(12));
$('showBreakdown').addEventListener('click',()=>{$('paycheckResult').scrollIntoView({behavior:'smooth',block:'start'});});
document.querySelectorAll('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()));
function download(name,content,type='text/plain;charset=utf-8'){const url=URL.createObjectURL(downloadBlob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('exportSalary').addEventListener('click',()=>{if(!current){$('salaryForm').reportValidity();return;}const p=params(),r=current;download('MAS-2026-salary.csv',csv([['MAS salary estimate',2026],['Period',factor===1?'Monthly':'12 identical months'],['Cash gross salary',r.salary*factor],['Noncash income-tax addition',r.taxableBenefits*factor],['Noncash insurance addition',r.insuranceBenefits*factor],['Income-tax pay',r.taxableSalary*factor],['Insurance pay before ceiling',r.insuranceSalary*factor],['Cash shortfall',r.cashShortfall*factor],['Total credit points',p.points],['Pension rate (%)',p.pensionRate],['Monthly pensionable salary',r.insuredIncome],['Standard pension relief enabled',p.pensionCredit],['Tax before credits incl surcharge',(r.beforeCredits+r.surcharge)*factor],['Credit points potential',r.pointsCredit*factor],['Pension relief potential',r.retirementCredit*factor],['Credits used',r.usedCredits*factor],['Income tax',r.income*factor],['National insurance',r.national*factor],['Health insurance',r.health*factor],['Employee pension',r.pension*factor],['Take-home',r.net*factor],['Employer NI (additional cost)',r.employerNI*factor],['Scope','Resident employee 18 to retirement; one steady cash salary; verified noncash additions only; no valuation, employer gross-up or special benefit treatment; annual view assumes identical months'],['Tax source',SOURCES.payroll.url],['Insurance source',SOURCES.insurance.url]]),'text/csv;charset=utf-8');});
// Year-end preparation is deliberately separate from the salary calculator.
function currentPlan(){return filingPlan({year:number('planYear'),route:$('filingRoute').value,events:[...document.querySelectorAll('[name=event]:checked')].map(el=>el.value)});}
function renderPlan(){const plan=currentPlan(),context=plan.year+'|'+$('filingRoute').value;if(context!==planContext){planChecks.clear();planContext=context;}
 const ids=new Set(plan.steps.map(s=>s.id));planChecks=new Set([...planChecks].filter(id=>ids.has(id)));
 $('planTitle').textContent=plan.title;$('planDeadline').textContent=plan.deadline;$('planDeadline').classList.toggle('amber',plan.current||plan.year===2020);
 $('planChecklist').innerHTML=plan.steps.map(s=>`<div class="checklist-item"><input type="checkbox" id="plan-${s.id}" data-step="${s.id}" ${planChecks.has(s.id)?'checked':''}><label for="plan-${s.id}">${s.label}</label><a href="${SOURCES[s.source].url}" target="_blank" rel="noopener" aria-label="Source for ${s.id} checklist item">↗</a></div>`).join('');
 updateProgress();const link=$('planOfficial');link.href=SOURCES[plan.source].url;link.textContent=plan.current?'Read guidance for preparation ↗':$('filingRoute').value==='unsure'?'Check official return requirements ↗':`Continue to official ${plan.form} guidance ↗`;
 $('planLinkNote').textContent=plan.current?'The 2026 return is not ready to file. The full-return link currently describes 2025; do not submit 2026 data there.':plan.source==='annual'&&plan.year!==2025?'The linked full-return service is for 2025. Select the correct year through the Tax Authority before filing.':'Opening a service or ticking every box does not submit a return. Confirm conditions and the correct year in the official service.';
}
function updateProgress(){const plan=currentPlan(),count=plan.steps.filter(s=>planChecks.has(s.id)).length;$('planProgress').textContent=`${count} / ${plan.steps.length} prepared`;}
$('planForm').addEventListener('input',renderPlan);$('planForm').addEventListener('submit',e=>e.preventDefault());$('planChecklist').addEventListener('change',e=>{const id=e.target.dataset.step;if(id){if(e.target.checked)planChecks.add(id);else planChecks.delete(id);updateProgress();}});
$('downloadPlan').addEventListener('click',()=>{const p=currentPlan();download(`MAS-${p.year}-preparation-checklist.txt`,checklistText(p,planChecks,SOURCES));});
function clearAnnual(){annualCurrent=null;$('annualResult').hidden=true;$('annualStatus').textContent='';}
function syncDonationConfirmation(){const has=number('yearDonations')>0;$('donationConfirmation').hidden=!has;$('donationVerified').required=has;}
$('yearDonations').addEventListener('input',syncDonationConfirmation);
$('annualForm').addEventListener('input',()=>{annualCurrent=null;$('annualResult').hidden=true;$('annualStatus').textContent='Inputs changed. Calculate again to update the estimate.';exampleLoaded=false;});
$('annualForm').addEventListener('reset',()=>{clearAnnual();exampleLoaded=false;$('donationVerified').required=false;$('donationConfirmation').hidden=true;});
function donationResult(d){if(!d.donations)return '';const allowed=d.donations?d.eligibleDonations/d.donations*100:0;
 return `<div class="donation-result"><span class="eyebrow">SECTION 46 / DONATION WORKSHEET</span><h4>${fmt(d.creditUsed,2)} less income tax</h4>${d.qualifies?`<p class="field-help">Donation base: green = eligible this year; gold = above this year’s ceiling.</p><div class="donation-bar" role="img" aria-label="${fmt(d.eligibleDonations,2)} eligible now; ${fmt(d.excessDonations,2)} above the annual ceiling"><span style="width:${allowed}%"></span></div>`:''}<dl><div><dt>Donations entered</dt><dd>${fmt(d.donations,2)}</dd></div><div><dt>Donation ceiling for this income</dt><dd>${fmt(d.ceiling,2)}</dd></div><div><dt>Donation base eligible this year</dt><dd>${fmt(d.eligibleDonations,2)}</dd></div><div><dt>Potential credit · 35%</dt><dd>${fmt(d.creditPotential,2)}</dd></div><div><dt>Credit used against remaining tax</dt><dd>${fmt(d.creditUsed,2)}</dd></div></dl>${d.boundaryReview?'<p class="notice"><strong>₪207 boundary: review needed.</strong> This estimate gives no donation credit at exactly the threshold. The statute and refund guide require an amount exceeding ₪207; another official guide uses “at least.” Confirm the treatment before filing.</p>':!d.qualifies?'<p>The entered total does not exceed ₪207, so no donation credit is included.</p>':''}${d.excessDonations>0?`<p class="notice"><strong>${fmt(d.excessDonations,2)} exceeds this year’s donation ceiling.</strong> This donation amount may qualify for use in ${d.firstCarryYear}–${d.lastCarryYear}, within each year’s limit and with the required records. It is not an extra refund now.</p>`:''}${d.unusedCredit>0?`<p><strong>${fmt(d.unusedCredit,2)} of potential credit is unused because remaining tax is insufficient.</strong> It is not added to the donation carry-forward. Section 46’s three-year rule concerns donations above the ceiling.</p>`:''}<p class="field-help">Current-year cash gifts only. Prior-year balances and approval eligibility are not determined. Already received payroll relief is reflected in actual tax withheld, not added again.</p></div>`;}
function showAnnual(){const r=annualEstimate({year:number('taxYear'),gross:number('yearGross'),withheld:number('yearWithheld'),points:number('yearPoints'),pension:number('yearPension'),insuredIncome:number('yearInsured'),donations:number('yearDonations')});annualCurrent=r;
 const label=r.balance>.005?'Potential overpayment':r.balance<-.005?'Potential underpayment':'Withholding matches this estimate';
 const explanation=r.balance>.005?'This is a modeled difference, not an approved refund. Other income, credits, deductions or an assessment can change it.':r.balance<-.005?'This estimate suggests more income tax may be due. Review the complete year before submitting a return.':'The modeled annual income tax matches the entered withholding within rounding.';
 $('annualResult').innerHTML=`<span class="eyebrow">${exampleLoaded?'FICTIONAL EXAMPLE · ':''}${r.year===2026?'2026 PLANNING ONLY':r.year+' SALARY-ONLY ESTIMATE'}</span><h3>${label}</h3><strong class="balance">${fmt(Math.abs(r.balance),2)}</strong><p>${explanation}</p><div class="annual-result-grid"><div><span>Annual taxable salary</span><strong>${fmt(r.gross,2)}</strong></div><div><span>Estimated annual income tax</span><strong>${fmt(r.income,2)}</strong></div><div><span>Income tax withheld</span><strong>${fmt(r.withheld,2)}</strong></div></div><p>Before credits: ${fmt(r.beforeCredits+r.surcharge,2)} · Credits used: ${fmt(r.usedCredits,2)}. National and health insurance are excluded.</p>${donationResult(r.donation)}${r.year===2026?'<p><strong>2026 is still in progress.</strong> This is a planning estimate. Wait for final certificates and the year-specific official forms.</p>':''}<div class="inline-actions"><button class="button secondary" id="exportAnnual" type="button">↓ Download this estimate</button><a href="${SOURCES.refund.url}" target="_blank" rel="noopener">Check with the official refund service ↗</a></div>`;
 $('annualResult').hidden=false;$('annualStatus').textContent='Estimate updated. It does not determine filing eligibility or submit a return.';
}
$('annualForm').addEventListener('submit',e=>{e.preventDefault();if($('annualForm').reportValidity())showAnnual();});
$('annualExample').addEventListener('click',()=>{for(const [id,v] of Object.entries({taxYear:2026,yearGross:108000,yearWithheld:11603.1,yearPension:6480,yearInsured:108000,yearPoints:2.25,yearDonations:0}))$(id).value=v;$('annualScope').checked=true;$('donationVerified').checked=false;syncDonationConfirmation();exampleLoaded=true;showAnnual();});
$('donationExample').addEventListener('click',()=>{$('annualExample').click();$('yearDonations').value=1000;$('donationVerified').checked=true;syncDonationConfirmation();exampleLoaded=true;showAnnual();});
const donationClaimRoute=$('donationClaimRoute');
const donationClaimPanels={
 payroll:$('donationClaimPayroll'),
 coordination:$('donationClaimCoordination'),
 annual:$('donationClaimAnnual')
};
function syncDonationClaimRoute(){
 for(const [route,panel] of Object.entries(donationClaimPanels)){
  panel.hidden=route!==donationClaimRoute.value;
 }
}
donationClaimRoute.addEventListener('change',syncDonationClaimRoute);
syncDonationClaimRoute();
bindDonationPayrollWorkspace();
const donationCarryForm=$('donationCarryForm');
const donationCarryResult=$('donationCarryResult');
let donationCarryReport=null;
function clearDonationCarry(){
 donationCarryReport=null;
 donationCarryResult.textContent='';
}
donationCarryForm.addEventListener('input',clearDonationCarry);
donationCarryForm.addEventListener('reset',clearDonationCarry);
donationCarryForm.addEventListener('submit',event=>{
 event.preventDefault();
 clearDonationCarry();
 try{
  const balances=[...donationCarryForm.querySelectorAll('[data-carry-balance]')].flatMap(row=>{
   const [origin,balance]=row.querySelectorAll('input');
   if(origin.value===''&&balance.value==='')return [];
   if(origin.value===''||balance.value==='')throw new RangeError('Enter both the original year and amount for each balance.');
   return [{originYear:origin.valueAsNumber,balance:balance.valueAsNumber}];
  });
  const inputs={
   year:number('carryClaimYear'),balances,
   donations:number('carryNewDonations'),taxableIncome:number('carryTaxableIncome'),taxAvailable:number('carryTaxAvailable')
  };
  const r=donationCarryBalances(inputs);
  donationCarryReport={...inputs,result:r};
  const rows=[
   ['Annual donation ceiling',r.ceiling],
   ['Prior balances within the ceiling',r.priorBase],
   ['New donations within the ceiling',r.currentBase],
   ['New donations outside the available annual ceiling',r.currentAboveUnusedCeiling],
   ['Potential credit',r.creditPotential],
   ['Credit usable against the tax entered',r.creditUsed],
   ['Potential credit unused because tax is too low',r.unusedCredit]
  ];
  const range=(min,max)=>min===max?fmt(min,2):`${fmt(min,2)} to ${fmt(max,2)}`;
  const remaining=r.remainingPrior;
  const balanceCards=[
   ['Credit usable this year',fmt(r.creditUsed,2)],
   ['Balance expiring after '+r.year,range(remaining.minExpiring,remaining.maxExpiring)],
   ['Prior balance still within its window next year',range(remaining.minWithinWindowNextYear,remaining.maxWithinWindowNextYear)]
  ];
  const cards=balanceCards.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
  const yearly=r.byYear.map(row=>`<div><dt>${row.originYear} · final claim year ${row.expiryYear}</dt><dd>${range(row.minUsed,row.maxUsed)} within ceiling<br>${range(row.minLeft,row.maxLeft)} ${r.year>=row.expiryYear?'outside window after this year':'left within window'}</dd></div>`).join('');
  const hasRanges=r.byYear.some(row=>row.minUsed!==row.maxUsed);
  donationCarryResult.innerHTML=`
   <h4>Donation credit for ${r.year}</h4>
   <dl class="donation-carry-highlights">${cards}</dl>
   ${remaining.alreadyExpired>0?`<p>Balance already outside the three-year window: <strong>${fmt(remaining.alreadyExpired,2)}</strong>.</p>`:''}
   <details class="donation-evidence"><summary>How the credit was calculated</summary><dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${fmt(value,2)}</dd></div>`).join('')}</dl></details>
   <h4>Balance by original year</h4><dl class="donation-balance-results">${yearly}</dl>
   ${hasRanges?'<p>The ranges share one ceiling. If more of the balance expires this year, less remains within its window next year. Verify the allocation by year before filing.</p>':''}
   <p>Reconcile the amount carried into the next return against the actual assessment.</p>
   <button type="button" class="button secondary" id="exportDonationCarry">Download the carry-forward worksheet (CSV)</button>`;
 }catch(error){donationCarryResult.textContent=error.message;}
});
donationCarryResult.addEventListener('click',event=>{
 if(event.target.id!=='exportDonationCarry'||!donationCarryReport)return;
 const year=donationCarryReport.result.year;
 download(`MAS-${year}-donation-carry-forward.csv`,donationCarryCSV(donationCarryReport),'text/csv;charset=utf-8');
});
const treatyDonationForm=$('treatyDonationForm');
const treatyDonationResult=$('treatyDonationResult');
function clearTreatyDonation(){treatyDonationResult.textContent='';}
treatyDonationForm.addEventListener('input',clearTreatyDonation);
treatyDonationForm.addEventListener('reset',clearTreatyDonation);
const treatyDonationFields={
 israeliGifts:'treatyIsraeliGifts',usGifts:'treatyUSGifts',usTaxableIncome:'treatyUSIncome',
 sharedCeilingIncome:'treatySharedIncome',taxAvailable:'treatyTaxAvailable'
};
$('treatyDonationExample').addEventListener('click',()=>{
 treatyDonationForm.reset();
 for(const [key,id] of Object.entries(treatyDonationFields))$(id).value=TREATY_DONATION_EXAMPLE[key]??'';
 renderTreatyDonation(treatyDonationRelief(TREATY_DONATION_EXAMPLE));
});
treatyDonationForm.addEventListener('submit',event=>{
 event.preventDefault();
 try{
  const inputs=Object.fromEntries(Object.entries(treatyDonationFields).map(([key,id])=>[key,number(id)]));
  renderTreatyDonation(treatyDonationRelief(inputs));
 }catch(error){treatyDonationResult.textContent=error.message;}
});
function renderTreatyDonation(r){
  const rows=[
   ['U.S. ceiling · 25% of U.S.-source taxable income',r.usCeiling],
   ['U.S. donations within the treaty ceiling',r.usWithinTreaty],
   ['U.S. donations above the treaty ceiling',r.usAboveTreaty],
   ['Combined annual ceiling',r.shared.ceiling],
   ['Combined donations eligible for credit',r.shared.eligibleDonations],
   ['Potential credit · 35%',r.shared.creditPotential]
  ];
  const isExample=r.shared.creditUsed===null;
  if(!isExample)rows.push(['Credit usable against the tax entered',r.shared.creditUsed]);
  const headline=isExample?`${fmt(r.shared.creditPotential,2)} potential credit in the official example`:`${fmt(r.shared.creditUsed,2)} usable credit in this estimate`;
  treatyDonationResult.innerHTML=`<h4>${headline}</h4>${isExample?'<p>The example gives no remaining tax amount. To estimate usable credit, enter that amount and confirm your inputs.</p>':''}<dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${fmt(value,2)}</dd></div>`).join('')}</dl>${r.shared.boundaryReview?'<p>The total eligible for the minimum test is exactly ₪207. This estimate applies the statutory requirement to exceed ₪207.</p>':''}${r.shared.excessDonations>0?`<p>${fmt(r.shared.excessDonations,2)} is above the shared ceiling. The worksheet does not assign this amount to either country or establish carry-forward eligibility.</p>`:''}`;
}
$('annualResult').addEventListener('click',e=>{if(e.target.id!=='exportAnnual'||!annualCurrent)return;const r=annualCurrent;download(`MAS-${r.year}-annual-estimate.csv`,csv([['MAS annual salary-only estimate',r.year],['Example data',exampleLoaded],['Gross',r.gross],['Annual pension deposits',number('yearPension')],['Annual insured salary',number('yearInsured')],['Constant full-year points',number('yearPoints')],['Income tax before credits',r.beforeCredits+r.surcharge],['Credit points potential',r.pointsCredit],['Pension relief potential',r.retirementCredit],['Credits used',r.usedCredits],['Current-year donations',r.donation.donations],['Donation base ceiling',r.donation.ceiling],['Eligible donation base',r.donation.eligibleDonations],['Donation credit potential',r.donation.creditPotential],['Donation credit used',r.donation.creditUsed],['Unused donation credit (not excess donations)',r.donation.unusedCredit],['Excess donations above ceiling',r.donation.excessDonations],['Potential carry-forward years',`${r.donation.firstCarryYear}–${r.donation.lastCarryYear}`],['Exact minimum boundary requires review',r.donation.boundaryReview],['Estimated income tax',r.income],['Tax withheld',r.withheld],['Difference (positive = modeled overpayment)',r.balance],['Scope','Salary only; full-year resident; constant points; standard insured employee pension relief; current-year cash donations only; no prior-year donation balances; no insurance refund; not a submission or assessment'],['Official guidance',SOURCES.refund.url],['Donation guidance',SOURCES.donations.url]]),'text/csv;charset=utf-8');});
// Search is plain text. User input is never interpolated into HTML.
function renderForms(){const matches=filterForms(FORMS,{goal:$('formGoal').value,query:$('formSearch').value});
 $('formCount').textContent=`${matches.length} ${matches.length===1?'form or service':'forms & services'}`;
 $('formCards').innerHTML=matches.length?matches.map(f=>`<article class="card form-card" id="form-${f.id}"><div class="form-top"><span class="form-id">${f.id==='NI'?'NI':f.id}</span><span class="chip">${f.tag}</span></div><h3>${f.title}</h3><p class="he-name" lang="he">${f.he}</p><p>${f.description}</p><details><summary>What to prepare & what happens next</summary><ul>${f.documents.map(d=>`<li>${d}</li>`).join('')}</ul><p>${f.next}</p><a href="${SOURCES[f.source].url}" target="_blank" rel="noopener" class="button secondary">${f.action} ↗</a></details></article>`).join(''):'<div class="card empty-state"><h3>No matching forms.</h3><p>Try a number like 106, a topic like refund, or clear the filters.</p><button class="button secondary" data-clear-forms>Show all forms</button></div>';
}
function clearForms(){$('formGoal').value='';$('formSearch').value='';renderForms();}
$('formGoal').addEventListener('change',renderForms);$('formSearch').addEventListener('input',renderForms);$('clearForms').addEventListener('click',clearForms);$('formCards').addEventListener('click',e=>{if(e.target.hasAttribute('data-clear-forms'))clearForms();});
function renderVAT(){if(!$('spend').validity.valid||$('spend').value===''){$('vat').textContent='—';$('goods').textContent='—';return;}const spend=number('spend'),vat=includedVAT(spend);$('vat').textContent=fmt(vat,2);$('goods').textContent=fmt(spend-vat,2);}
$('spend').addEventListener('input',renderVAT);
document.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-answer]').forEach(other=>other.classList.toggle('chosen',other===b));$('quizFeedback').textContent=b.dataset.answer==='slice'?'Exactly. Only the income in the higher layer gets its rate. Lower layers keep their own rates.':'Only the slice above the threshold gets the higher rate. Your earlier salary slices keep their lower rates. Try exploring your layers in the salary tool.';}));
const published=[[7010,701],[10060,1128],[19000,2916],[25100,4807],[46690,12364],[60130,18680]];
$('verificationSource').href=SOURCES.cumulative.url;
$('verificationRows').innerHTML=published.map(([salary,tax])=>`<tr><td>${fmt(salary)}</td><td>${fmt(tax)}</td><td><button type="button" data-verify="${salary}" aria-label="Try published tax example for ${salary} shekels">Try →</button></td></tr>`).join('');
$('verificationRows').addEventListener('click',e=>{const b=e.target.closest('[data-verify]');if(!b)return;$('hasBenefits').checked=false;$('benefitsVerified').checked=false;$('salary').value=b.dataset.verify;$('profile').value='custom';$('points').value=0;$('pension').value=0;$('pensionCredit').checked=false;$('followBase').checked=true;factor=1;setPeriod(1);$('salaryLayers').open=true;renderSalary();navigate('salary');});
$('sourceList').innerHTML=Object.values(SOURCES).map((s,i)=>`<a href="${s.url}" target="_blank" rel="noopener"><span>${String(i+1).padStart(2,'0')}</span><div><strong>${s.title}</strong><small>${s.note}</small></div><b>↗</b></a>`).join('');
// A real interactive walkthrough: changes use the same salary engine as the page.
function openGuide(){lastGuideFocus=document.activeElement;guideIndex=0;if(!current)resetSalary();$('guide').showModal();renderGuide();}
function renderGuide(){const p=params(),r=calculate(p);const content=[
 ()=>`<span class="eyebrow">01 / START WITH ONE NUMBER</span><h2 id="guideTitle" tabindex="-1">What’s your gross salary?</h2><p>Gross means before deductions. Use a sample or your monthly cash salary. Nothing you enter is saved or sent.</p><label for="guideSalary">Monthly gross salary (₪)</label><input id="guideSalary" type="number" min="0" max="200000" step="any" value="${p.salary}"><div class="guide-example"><strong id="guideNet">${fmt(r.net)}</strong>estimated monthly take-home with your current settings.</div>`,
 ()=>`<span class="eyebrow">02 / TAX COMES IN LAYERS</span><h2 id="guideTitle" tabindex="-1">A raise won’t tax all your pay at a higher rate.</h2><p>The first ₪7,010 uses 10%, the next slice uses 14%, and so on. Afterward, credits reduce the tax bill.</p><p>Which part gets the next bracket’s higher rate?</p><button class="guide-choice" data-guide-answer="all">All my salary</button><button class="guide-choice" data-guide-answer="slice">Only the slice in that bracket</button><p id="guideFeedback" class="guide-feedback" hidden></p>`,
 ()=>`<span class="eyebrow">03 / YOUR CREDIT POINTS</span><h2 id="guideTitle" tabindex="-1">Points bring the bill down.</h2><p>One point can reduce 2026 income tax by ₪242 per month. Basic resident profiles are a starting point. Children, studies and other entitlements may add more.</p><label for="guideProfile">Choose a basic profile</label><select id="guideProfile"><option value="2.25" ${p.points===2.25?'selected':''}>Resident · 2.25 points</option><option value="2.75" ${p.points===2.75?'selected':''}>Resident woman · 2.75 points</option><option value="keep" ${![2.25,2.75].includes(p.points)?'selected':''}>Keep my existing total points</option></select><div class="guide-example"><strong id="guideNet">${fmt(r.net)}</strong>estimated take-home. Extra entitlement should be verified with your payslip, Form 101 and official guidance.</div>`,
 ()=>`<span class="eyebrow">04 / TODAY’S CASH, FUTURE SAVINGS</span><h2 id="guideTitle" tabindex="-1">Pension is separate from tax.</h2><p>Your contribution reduces cash take-home but goes toward pension savings and cover. Eligible deposits also provide tax relief.</p><label for="guidePension">Employee pension rate (%)</label><input id="guidePension" type="number" min="0" max="20" step="any" value="${p.pensionRate}"><div class="guide-example"><strong id="guidePensionAmount">${fmt(r.pension)}</strong>saved from each monthly salary. Your pensionable-pay setting is preserved.</div>`,
 ()=>`<span class="eyebrow">05 / THE WHOLE YEAR MATTERS</span><h2 id="guideTitle" tabindex="-1">Monthly withholding is an advance.</h2><p>Final income tax looks at the year together. If work stopped or pay changed, multiplying one month’s tax by 12 can miss the result.</p><div class="guide-example"><strong>106 → 135 or 1301</strong>Collect salary certificates, confirm the correct return, then file through the official service.</div><p>A preparation checklist helps you gather evidence. It does not submit a return or guarantee a refund.</p>`,
 ()=>`<span class="eyebrow">06 / YOUR NEXT STEP</span><h2 id="guideTitle" tabindex="-1">What would help you now?</h2><p>Your salary settings are ready. Pick one thing to do next.</p><button class="guide-choice" data-guide-go="salary">Understand my take-home pay →</button><button class="guide-choice" data-guide-go="year-end">Prepare a year-end return or refund →</button><button class="guide-choice" data-guide-go="forms">Find an official form →</button>`
 ];$('guideContent').innerHTML=content[guideIndex]();$('guideProgress').innerHTML=content.map((_,i)=>`<span class="${i<=guideIndex?'done':''}"></span>`).join('');$('guideProgress').setAttribute('aria-label',`Step ${guideIndex+1} of ${content.length}`);$('guideStep').textContent=`${guideIndex+1} / ${content.length}`;$('guideBack').disabled=guideIndex===0;$('guideNext').textContent=guideIndex===5?'Done ✓':'Next →';$('guideTitle').focus();}
function closeGuide(){$('guide').close();lastGuideFocus?.focus({preventScroll:true});}
$('closeGuide').addEventListener('click',closeGuide);$('guideBack').addEventListener('click',()=>{guideIndex=Math.max(0,guideIndex-1);renderGuide();});$('guideNext').addEventListener('click',()=>{const input=$('guideContent').querySelector('input');if(input&&!input.reportValidity())return;if(input&&input.value===''){input.focus();return;}if(guideIndex===5){closeGuide();return;}guideIndex++;renderGuide();});
$('guideContent').addEventListener('input',e=>{const el=e.target;if(el.id==='guideSalary'&&el.value!==''&&el.validity.valid){$('salary').value=el.value;renderSalary();}if(el.id==='guidePension'&&el.value!==''&&el.validity.valid){$('pension').value=el.value;renderSalary();}if(el.id==='guideProfile'&&el.value!=='keep'){$('profile').value=el.value;renderSalary();}});
$('guideContent').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.guideAnswer){$('guideFeedback').hidden=false;$('guideFeedback').textContent=b.dataset.guideAnswer==='slice'?'Exactly. Each layer keeps its own rate. Only the extra slice gets the higher one.':'Only the slice in that bracket gets the higher rate. Your earlier slices keep their lower rates.';}if(b.dataset.guideGo){closeGuide();navigate(b.dataset.guideGo);}});
bindBonusPay({getSalary:()=>current?{taxablePay:current.taxableSalary,monthlyCredits:current.pointsCredit+current.retirementCredit}:null});bindPayrollRounding();bindDividendWorkspace();bindCapitalLossWorkspace();bindPointsWorkspace({getSalary:()=>validSalary()?params():null,setPoints:total=>{$('profile').value='custom';$('points').value=total;renderSalary();navigate('salary');$('paycheckResult').scrollIntoView({behavior:'instant',block:'start'});}});bindRestructuringWorkspace();bindReportingWorkspace();bindFilingDutiesWorkspace();bindNewcomerReportingWorkspace();bindNewcomerEarnedWorkspace($("newcomerWorkspace"));bindSpecialPeriodWorkspace();bindSpecialWorkspace();bindAttributionWorkspace();bindCrossBorderWorkspace();bindCapitalWorkspace();bindCapitalClassificationWorkspace();bindEquityWorkspace();bindReitWorkspace();bindCompanyWorkspace();bindCloselyHeldWorkspace();bindEntityWorkspace();bindSmallBusinessWorkspace();bindMicroEligibilityWorkspace();bindWorkReliefWorkspace();bindLocalityRestrictionWorkspace();bindAdvanceWorkspace();bindEstateWorkspace();bindRetirementWorkspace();bindRetiredIncomeWorkspace();bindForeignSocialWorkspace();bindSeveranceWorkspace();bindContinuitySpreadingWorkspace();bindDeathGrantWorkspace();bindLateRetirementGrantWorkspace();bindSpreadAtDeathWorkspace();bindSpreadingApprovalWorkspace();bindDepositWorkspace();bindStateLoanWorkspace();bindDisabilityWorkspace();bindRentalWorkspace();bindProcedureWorkspace();bindNoticeServiceWorkspace();bindCourtRulingWorkspace();bindInvestmentWorkspace();bindLossWorkspace();bindRentalLossWorkspace();bindForeignCreditWorkspace();bindForeignLossWorkspace();bindCreditRestrictionWorkspace();bindIncomeTimingWorkspace();bindArrearsWorkspace();bindPensionSpreadingWorkspace();bindSpecialRateWorkspace();bindPensionTransferWorkspace();bindResearchWorkspace();bindDepreciationWorkspace();bindRealEstateReplacementWorkspace();bindLongProjectsWorkspace();bindRepresentativeWorkspace();bindExcessWorkspace();bindAdvanceBasisWorkspace();bindAdvanceOrderWorkspace();bindMaintenanceWorkspace();bindCorporateComponents();bindDeemedWorkspace();bindNonresidentWorkspace();bindInvestmentReliefWorkspace();bindIndexationWorkspace();bindInsurerWorkspace();bindAreaSourceWorkspace();bindFundEntityWorkspace();bindMutualFundWorkspace();bindHolidayReportingWorkspace();bindCollectionWorkspace();bindEarlyPaymentRelief();bindRightsWorkspace();bindForeignWorkerCredit();bindPensionWorkspace();bindCareWorkspace();bindFamilyWorkspace();bindDeductionsWorkspace();bindAnnualWorkspace();bindEmployerContributionWorkspace();bindStudyFundWithdrawalWorkspace();bindPrizeWorkspace();bindPeriodWorkspace();bindEmployeeLoanWorkspace();bindLeaseholdAdaptation();bindLeasePayments();bindProtectedTenancy();bindReplanting();bindWaterSales();
bindSection20Equipment();
bindInitialDevice();
bindTaxProcedureExpense();
bindBusinessRent();
bindBusinessBadDebt();
bindFinancingRefund();
bindCooperativeRebate();
bindForeignStay();
bindSpecialistStay();
bindSeafarer();
bindResourceLevy();
bindAreaWorkerCredit();
bindSavingsPlanAuthority();
bindAppealProcedureWorkspace();
bindRulingFeeWorkspace();
bindAdvanceDiscountHistory();
bindAdvanceRefundHistory();
bindPensionAdviceWorkspace();
bindCharterExemptionWorkspace();
bindDebtIndexationWorkspace();
bindLegacyDepositExemption();
bindPreferredDividendWorkspace();
bindCompanyIncomeDirection();
bindTransparentCompanyWorkspace();
bindSalaryCoordination();
bindElectionPay();
bindYouthSalary();
renderSalary();renderPlan();renderForms();renderVAT();setView(location.hash?location.hash.slice(1).split('/')[0]:'salary',{focus:false,scroll:!!location.hash});
initializeLanguage(document,window);
