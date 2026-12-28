import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {load} from 'cheerio';
import {bindProcedureWorkspace, setProcedureStage} from '../dist/procedure-workspace.mjs';
import {refundOffsetNotice} from '../dist/refund-timing.mjs';
import {postedRefundOffset} from '../dist/refund-interest.mjs';

test('Refund offsets compare dispatch dates and reconcile the posted amount to the cent', () => {
  assert.equal(refundOffsetNotice({sent:'2025-12-20',offset:'2026-01-13'}).comparison,'before');
  assert.equal(refundOffsetNotice({sent:'2025-12-20',offset:'2026-01-14'}).comparison,'on');
  assert.equal(refundOffsetNotice({sent:'2025-12-20',offset:'2026-01-15'}).comparison,'after');
  assert.equal(refundOffsetNotice({sent:'2026-02-01',offset:'2026-01-31'}).status,'date-order');
  assert.equal(refundOffsetNotice({sent:'2026-02-30',offset:'2026-03-01'}).status,'dates-needed');
  assert.equal(refundOffsetNotice({sent:'2018-12-15',offset:'2019-01-15'}).status,'historical-review');
  assert.equal(refundOffsetNotice({sent:'9999-12-31',offset:'9999-12-31'}).status,'service-date-needed');
  const amounts={refund:'1800.25',debt:'950.20',applied:'700.15',verified:true};
  const result=postedRefundOffset(amounts);
  assert.equal(result.refundRemaining,1100.10);
  assert.equal(result.debtRemaining,250.05);
  assert.equal(postedRefundOffset({...amounts,applied:'950.21'}),null);
  assert.equal(postedRefundOffset({...amounts,refund:'700.14'}),null);
  assert.equal(postedRefundOffset({...amounts,applied:'0'}),null);
  assert.equal(postedRefundOffset({...amounts,applied:'1.001'}),null);
  assert.equal(postedRefundOffset({...amounts,verified:false}),null);
  assert.equal(postedRefundOffset({...amounts,refund:'700.15'}).refundShare,1);
});

test('The refund workspace checks the filing window, clears stale dates and keeps the CPI import separate from the sample duration', async () => {
  const $ = load(await readFile(new URL('../dist/index.html', import.meta.url), 'utf8'));
  const wrappers = new WeakMap();
  function wrap(element) {
    if (!element) return null;
    if (wrappers.has(element)) return wrappers.get(element);
    const node=$(element), handlers=new Map();
    const wrapper={
      node,handlers,dataset:{...node.data()},
      get id(){return node.attr('id')??'';},
      get value(){return node.val()??node.attr('value')??'';},
      set value(value){node.val(String(value));},
      get valueAsNumber(){return this.value===''?NaN:Number(this.value);},
      get checked(){return node.attr('checked')!==undefined;},
      set checked(value){if(value)node.attr('checked','');else node.removeAttr('checked');},
      get hidden(){return node.attr('hidden')!==undefined;},
      set hidden(value){if(value)node.attr('hidden','');else node.removeAttr('hidden');},
      get textContent(){return node.text();},
      set textContent(text){node.text(text);},
      set innerHTML(html){node.html(html);},
      set href(url){node.attr('href',url);},
      set target(target){node.attr('target',target);},
      set rel(rel){node.attr('rel',rel);},
      set disabled(value){if(value)node.attr('disabled','');else node.removeAttr('disabled');},
      addEventListener(type,listener){handlers.set(type,[...(handlers.get(type)??[]),listener]);},
      querySelector(selector){return wrap(node.find(selector)[0]);},
      querySelectorAll(selector){return node.find(selector).toArray().map(wrap);},
      closest(selector){return wrap(node.closest(selector)[0]);},
      removeAttribute(name){node.removeAttr(name);},
      append(child){node.append(child.node);},
      replaceChildren(){node.empty();},
      insertAdjacentHTML(position,html){assert.equal(position,'beforeend');node.append(html);},
      remove(){node.remove();},
      focus(){},
    };
    wrappers.set(element,wrapper);
    return wrapper;
  }
  const get = id => wrap($('#'+id)[0]);
  const procedureEvent = (type,target) => {
    for (const listener of get('procedureResult').handlers.get(type)??[]) listener({target});
  };
  function enter(id,value,event='input'){
    const input=get(id);
    if(typeof value==='boolean') input.checked=value;
    else input.value=value;
    procedureEvent(event,input);
  }
  const original=globalThis.document;
  globalThis.document={getElementById:get,createElement:tag=>wrap($('<'+tag+'>')[0])};
  try {
    bindProcedureWorkspace();
    setProcedureStage('refund');
    enter('refundOffsetRoute','authority','change');
    enter('refundOffsetFinality','open','change');
    assert.match(get('refundOffsetNotice').textContent,/pending appeals/);
    assert.equal(get('refundOffsetDates').hidden,true);
    enter('refundOffsetFinality','final','change');
    assert.equal(get('refundOffsetDates').hidden,false);
    enter('refundOffsetSent','2025-12-20');
    enter('refundOffsetDate','2026-01-14');
    assert.match(get('refundOffsetNotice').textContent,/14 Jan 2026.*on that day/);
    enter('refundOffsetRoute','attachment','change');
    assert.ok(get('refundOffsetAuthority').node.is('[disabled]'));
    assert.equal(get('refundOffsetSent').value,'');
    assert.match(get('refundOffsetNotice').textContent,/funds had already been seized/);
    enter('refundOffsetRoute','taxpayer','change');
    assert.match(get('refundOffsetNotice').textContent,/written confirmation.*final court judgment/);
    enter('refundOffsetRefund','1800.25');
    enter('refundOffsetDebt','950.20');
    enter('refundOffsetApplied','700.15');
    enter('refundOffsetVerified',true);
    assert.match(get('refundOffsetBalance').textContent,/1,100\.10[\s\S]*250\.05/);
    enter('refundOffsetDebt','900');
    assert.equal(get('refundOffsetVerified').checked,false);
    assert.match(get('refundOffsetBalance').textContent,/confirm the three amounts/);
    enter('refundRecoveryBasis','return','change');
    enter('refundRecoveryYear','2025');
    enter('refundRecoveryPaid','2500.20');
    enter('refundRecoveryAllowed','1500.15');
    enter('refundRecoveryVerified',true);
    assert.match(get('refundRecoveryResult').textContent,/1,000\.05.*31 Dec 2025/);
    enter('refundRecoveryPaid','2501');
    assert.equal(get('refundRecoveryVerified').checked,false);
    enter('refundRecoveryBasis','assessment','change');
    assert.equal(get('refundRecoveryFields').hidden,true);
    assert.equal(get('refundRecoveryPaid').value,'');
    assert.match(get('refundRecoveryResult').textContent,/separate enactment/);
    enter('refundRecoveryBasis','capital','change');
    assert.match(get('refundRecoveryResult').textContent,/expressly excludes/);
    enter('refundClaimDate','2026-12-31');
    enter('refundClaimYear','2020');
    assert.match(get('refundFormShortReturn').node.attr('href'),/135%20-%202020\.pdf$/);
    assert.equal(get('refundFormSmallBusiness').hidden,true);
    enter('salaryFilingAmount','649000');
    enter('salaryFilingSpouseAmount','649000.01');
    enter('salaryFilingTaxable','650000');
    enter('salaryFilingSpouse','0');
    assert.match(get('salaryFilingResult').textContent,/Your Schedule A salary ceiling · ₪649,000 · At or below/);
    assert.match(get('salaryFilingResult').textContent,/Spouse’s Schedule A salary ceiling · ₪649,000 · Above/);
    assert.match(get('salaryFilingResult').textContent,/§121B general threshold for you or your spouse · ₪651,600 · At or below/);
    enter('refundFormPrior','no','change');
    enter('refundFormDuty','no','change');
    enter('refundFormExclusions','no','change');
    assert.match(get('refundFormStatus').textContent,/above the selected year’s limit/);
    assert.equal(get('refundFormDocuments').hidden,true);
    assert.match(get('refundFormFullReturn').node.attr('href'),/2020/);
    enter('salaryFilingSpouseAmount','649000');
    assert.match(get('refundFormStatus').textContent,/Form 135 may fit/);
    assert.equal(get('refundFormDocuments').hidden,false);
    enter('salaryFilingTaxable','651600.01');
    assert.match(get('refundFormStatus').textContent,/above the selected year’s limit/);
    enter('salaryFilingTaxable','651600');
    assert.match(get('refundFormStatus').textContent,/Form 135 may fit/);
    enter('refundClaimDate','2027-01-01');
    assert.match(get('refundFormStatus').textContent,/ordinary refund window has closed/);
    assert.equal(get('refundFormDocuments').hidden,true);
    enter('refundClaimYear','2024');
    assert.equal(get('refundFormPrior').value,'');
    assert.equal(get('salaryFilingSpouseAmount').value,'');
    assert.equal(get('refundFormSmallBusiness').hidden,false);
    assert.match(get('refundFormShortReturn').node.attr('href'),/135-2024\.pdf$/);
    enter('refundFormPrior','no','change');
    enter('refundFormDuty','no','change');
    enter('refundFormExclusions','no','change');
    enter('salaryFilingInterestRoute','taxable');
    enter('salaryFilingInterestAmount','717000');
    assert.match(get('refundFormStatus').textContent,/Confirm the investment category/);
    enter('salaryFilingInterestWithholding','yes');
    assert.match(get('refundFormStatus').textContent,/Form 135 may fit/);
    enter('salaryFilingSecuritiesRoute','taxable');
    enter('salaryFilingSecuritiesAmount','2810000.01');
    enter('salaryFilingSecuritiesWithholding','yes');
    assert.match(get('salaryFilingInvestmentResult').textContent,/Listed security sales.*exceeds.*₪2,810,000/);
    assert.match(get('refundFormStatus').textContent,/Review the full-return instructions/);
    enter('salaryFilingSecuritiesAmount','2810000');
    assert.match(get('refundFormStatus').textContent,/Form 135 may fit/);
    enter('salaryFilingRenewablesalesRoute','ten-percent');
    enter('salaryFilingRenewablesalesAmount','114000');
    enter('salaryFilingRenewableleaseRoute','exempt');
    enter('salaryFilingRenewableleaseAmount','6000');
    assert.match(get('salaryFilingRenewableResult').textContent,/₪5,200 exempt.*₪800 at 31%.*₪248/);
    assert.match(get('salaryFilingRenewableResult').textContent,/field 222.*field 335/);
    assert.match(get('refundFormStatus').textContent,/Form 135 may fit/);
    enter('salaryFilingRenewablesalesWithholding','full');
    enter('salaryFilingRenewableleaseWithholding','paid-directly');
    enter('salaryFilingRenewableVatTransactions','qualifying-only');
    enter('salaryFilingRenewableVatTurnover','120000');
    enter('salaryFilingRenewableVatDuty','no');
    assert.match(get('salaryFilingRenewableRecordsResult').textContent,/electricity sales.*conditions.*property leases.*direct payment.*VAT registration/s);
    assert.match(get('refundFormStatus').textContent,/Form 135 may fit/);
    enter('salaryFilingRenewableVatTurnover','120000.01');
    assert.match(get('salaryFilingRenewableRecordsResult').textContent,/verified VAT turnover exceeds ₪120,000/);
    enter('salaryFilingRenewableleaseExpenses','1500');
    assert.equal(get('salaryFilingRenewableleaseWithholding').value,'');
    assert.match(get('salaryFilingRenewableResult').textContent,/receives ₪200.*₪600 at 31% after expenses.*₪186/);
    assert.match(get('refundFormStatus').textContent,/expenses to claim/);
    assert.match(get('refundFormFullReturn').node.attr('href'),/2024/);
    assert.equal(get('refundFormDocuments').hidden,true);
    enter('salaryFilingRenewableleaseExpenses','');
    enter('salaryFilingRenewableleaseAmount','6000.01');
    assert.match(get('refundFormStatus').textContent,/checked renewable income falls outside/);
    assert.match(get('refundFormFullReturn').node.attr('href'),/2024/);
    enter('refundFormDuty','yes','change');
    assert.match(get('refundFormFullReturn').node.attr('href'),/2024/);

    assert.match(get('refundPaymentResult').textContent,/tax year/);
    enter('refundPaymentYear','2025');
    enter('refundPaymentFiling','2026-03-31');
    enter('refundPaymentConfirmed',true);
    assert.match(get('refundPaymentResult').textContent,/31 Jul 2026/);
    enter('refundPaymentHold','other-returns');
    enter('refundPaymentOtherFiled','2026-08-22');
    enter('refundPaymentReceived','2026-11-20');
    assert.match(get('refundPaymentResult').textContent,/20 Nov 2026/);
    enter('refundPaymentFiling','2026-05-31');
    assert.equal(get('refundPaymentOtherFiled').value,'');
    assert.equal(get('refundPaymentReceived').value,'');
    assert.equal(get('refundPaymentConfirmed').checked,false);

    enter('refundAccrualRoute','capital-advance');
    enter('refundAccrualPayment','2026-03-25');
    enter('refundAccrualRefund','2026-11-20');
    enter('refundAccrualCapitalPaid','10000');
    enter('refundAccrualCapitalLiability','6000');
    enter('refundAccrualCapitalVerified',true);
    assert.match(get('refundAccrualResult').textContent,/25 Mar 2026.*20 Nov 2026/);
    procedureEvent('click',get('applyCapitalAdvancePrincipal'));
    assert.equal(get('refundInterestPrincipal').value,'4000');
    procedureEvent('click',get('applyRefundCpi'));
    assert.equal(get('refundInterestEndIndex').value,'112.9848');
    assert.equal(get('refundInterestYears').value,'');
    assert.match(get('refundInterestResult').textContent,/Enter the independently verified whole-year duration/);
    enter('refundAccrualRoute','ordinary');
    assert.equal(get('refundInterestPrincipal').value,'');
    assert.equal(get('refundInterestEndIndex').value,'');

    setProcedureStage('prepare');
    const representative=get('annualReturnDeadlineRepresentative');
    assert.equal(representative.hidden,false);
    assert.match(representative.textContent,/2026-09-23 · 10%/);
    assert.match(representative.textContent,/2026-10-29 · 10%/);
    assert.doesNotMatch(representative.textContent,/2026-08-31/);
    assert.match(representative.textContent,/2026-11-30 · 50%/);
    assert.match(representative.textContent,/2027-02-28 · 100%/);
    assert.match(representative.textContent,/2026-12-31 · 40%/);
    assert.equal(get('annualReturnDeadlineExtension').value,'');
    enter('annualReturnDeadlineCategory','company-online');
    assert.match(get('annualReturnDeadlineOutput').textContent,/Published general date · 2026-07-31/);
    assert.match(get('annualReturnDeadlineSource').node.attr('href'),/2025-companies/);
    enter('annualReturnDeadlineYear','2022');
    assert.equal(representative.hidden,true);
    enter('annualReturnDeadlineCategory','online');
    assert.match(get('annualReturnDeadlineOutput').textContent,/Published general date · 2023-06-30/);
    assert.match(get('annualReturnDeadlineSource').node.attr('href'),/taxes_il/);
    enter('annualReturnDeadlineExtension','2023-08-31');
    enter('annualReturnDeadlineConfirmed',true);
    enter('annualReturnDeadlineIndividualExtension',true);
    enter('annualReturnDeadlineEstimateFiling','2023-05-31');
    enter('annualReturnDeadlineEstimateTaxDue','yes');
    enter('annualReturnDeadlineEstimatePayment','2023-06-01');
    assert.match(get('annualReturnDeadlineOutput').textContent,/Estimated return · on the statutory starting date/);
    assert.match(get('annualReturnDeadlineOutput').textContent,/Tax due on the estimate · after the statutory starting date/);
    enter('annualReturnDeadlineEstimateDate','2023-06-01');
    assert.match(get('annualReturnDeadlineOutput').textContent,/Confirm the separate date/);
    enter('annualReturnDeadlineEstimateDateConfirmed',true);
    assert.match(get('annualReturnDeadlineOutput').textContent,/Estimated return · before the confirmed estimate date/);
    enter('annualReturnDeadlineEstimateDueAmount','1000.01');
    enter('annualReturnDeadlineEstimateCreditedAmount','1000');
    enter('annualReturnDeadlineEstimateAmountsConfirmed',true);
    assert.match(get('annualReturnDeadlineOutput').textContent,/Estimate balance at that date\s*₪0.01/);
    enter('annualReturnDeadlineEstimateDate','2023-05-31');
    assert.equal(get('annualReturnDeadlineEstimateDateConfirmed').checked,false);
    assert.equal(get('annualReturnDeadlineEstimateAmountsConfirmed').checked,false);
    enter('annualReturnDeadlineYear','2020');
    assert.equal(get('annualReturnDeadlineEstimateCheck').hidden,true);
    assert.equal(get('annualReturnDeadlineEstimatePayment').value,'');
    assert.equal(get('annualReturnDeadlineCategory').value,'');
    enter('annualReturnDeadlineCategory','ordinary');
    assert.match(get('annualReturnDeadlineOutput').textContent,/Published general date · Still to verify/);
    assert.match(get('annualReturnDeadlineSource').textContent,/2020 Form 1301/);
    enter('annualReturnDeadlineCategory','special');
    assert.equal(get('annualReturnDeadlineSpecial').hidden,false);
    enter('annualReturnDeadlinePeriodEnd','2023-09-30');
    enter('annualReturnDeadlinePeriodConfirmed',true);
    assert.match(get('annualReturnDeadlineOutput').textContent,/Five-month calendar reference · 2024-02-29/);
    enter('annualReturnDeadlinePeriodEnd','2024-09-30');
    assert.equal(get('annualReturnDeadlinePeriodConfirmed').checked,false);
    assert.match(get('annualReturnDeadlineOutput').textContent,/Enter and confirm the approved end date/);
    setProcedureStage('request');
    enter('capitalStatementDemand','2024-01-15');
    enter('capitalStatementAsOf','2024-02-29');
    enter('capitalStatementDue','2024-06-27');
    assert.match(get('capitalStatementDeadlineResult').textContent,/2024-06-28.*comes before/);
    enter('capitalStatementDue','2024-07-01');
    enter('capitalStatementReceipt','2024-07-01');
    assert.match(get('capitalStatementDeadlineResult').textContent,/matches the entered deadline/);
    enter('capitalStatementDemand','2024-03-01');
    assert.match(get('capitalStatementDeadlineResult').textContent,/2024-06-29.*date of demand/);
    enter('capitalStatementDemand','2027-02-11');
    enter('capitalStatementAsOf','2027-02-10');
    enter('capitalStatementDue','2027-06-11');
    assert.match(get('capitalStatementDeadlineResult').textContent,/moves to 2027-06-13.*Shavuot.*Shabbat.*before the adjusted reference/);
    enter('capitalStatementDue','2027-06-14');
    enter('capitalStatementReceipt','2027-06-14');
    enter('capitalStatementAttempt','2027-06-14');
    enter('capitalStatementChannel','paper');
    assert.match(get('capitalStatementChannelResult').textContent,/requires full digital filing/);
    assert.match(get('capitalStatementDeadlineResult').textContent,/Review the filing channel and dates/);
    assert.doesNotMatch(get('capitalStatementDeadlineResult').textContent,/matches the entered deadline/);
    enter('capitalStatementChannel','digital');
    assert.match(get('capitalStatementChannelResult').textContent,/confirmation names this statement/);
    assert.match(get('capitalStatementDeadlineResult').textContent,/matches the entered deadline/);
    enter('capitalStatementReceipt','');
    assert.match(get('capitalStatementChannelResult').textContent,/Keep the official filing confirmation/);
    enter('capitalStatementCostDate1','2026-07-01');
    enter('capitalStatementCostAmount1','100');
    enter('capitalStatementCostCurrency1','usd');
    enter('capitalStatementCostRate1','3.50');
    procedureEvent('click',get('capitalStatementAddCost'));
    enter('capitalStatementCostDate2','2026-07-02');
    enter('capitalStatementCostAmount2','101');
    enter('capitalStatementCostCurrency2','ils');
    enter('capitalStatementCostWhole','2');
    assert.match(get('capitalStatementCostResult').textContent,/₪226.*field 20/);
    assert.match(get('capitalStatementCostBreakdown').textContent,/USD 100 × 3.50 \/ 1/);
    procedureEvent('click',get('capitalStatementCostRemove2'));
    assert.match(get('capitalStatementCostResult').textContent,/₪175.*field 20/);
    enter('capitalStatementCostMode','installments');
    assert.equal(get('capitalStatementInstallment').hidden,false);
    enter('capitalStatementInstallmentPrice','1000');
    enter('capitalStatementInstallmentDebt','200.50');
    enter('capitalStatementInstallmentCreditor','other');
    assert.match(get('capitalStatementCostResult').textContent,/₪500.*field 20.*₪201.*field 140/);
    assert.match(get('capitalStatementCostBreakdown').textContent,/Included in the full price/);
    enter('capitalStatementCostKind1','additional');
    assert.match(get('capitalStatementCostResult').textContent,/₪675.*field 20.*₪201.*field 140/);
    enter('capitalStatementCostMode','paid');
    assert.equal(get('capitalStatementInstallment').hidden,true);
    assert.doesNotMatch(get('capitalStatementCostResult').textContent,/field 140/);
    enter('capitalStatementCostLocation','israel');
    assert.match(get('capitalStatementCostResult').textContent,/₪175.*field 10/);
    enter('capitalStatementCostMode','gift');
    assert.equal(get('capitalStatementGift').hidden,false);
    assert.equal(get('capitalStatementPurchasedCosts').hidden,true);
    enter('capitalStatementGiftOwned',true);
    enter('capitalStatementGiftInterest',true);
    enter('capitalStatementGiftCosts','no');
    assert.match(get('capitalStatementCostResult').textContent,/₪1.*gift or inheritance.*field 10/);
    enter('capitalStatementGiftCosts','yes');
    assert.match(get('capitalStatementCostResult').textContent,/Check how to record additional costs/);
    enter('capitalStatementGiftCosts','no');
    enter('capitalStatementAsOf','2027-02-12');
    assert.equal(get('capitalStatementGiftOwned').checked,false);
    assert.match(get('capitalStatementCostResult').textContent,/Confirm your ownership/);
    enter('capitalStatementSummary10','1,000');
    enter('capitalStatementSummary30','-50');
    enter('capitalStatementSummary130','200');
    assert.match(get('capitalStatementSummaryResult').textContent,/confirm that the blanks are zero/);
    enter('capitalStatementSummaryZero',true);
    assert.match(get('capitalStatementSummaryResult').textContent,/Field 200.*950.*Field 210.*200.*Field 220.*750/);
    enter('capitalStatementSummaryCombined',true);
    assert.equal(get('capitalStatementSummaryBusiness').hidden,false);
    enter('capitalStatementSummary460','-100');
    enter('capitalStatementSummary770','30');
    enter('capitalStatementSummaryPriorDate','2025-12-31');
    enter('capitalStatementSummaryPrior','500');
    assert.match(get('capitalStatementSummaryResult').textContent,/Field 800.*680.*2025-12-31.*180/);
    enter('capitalStatementPartBUse',true);
    assert.equal(get('capitalStatementPartBManual').hidden,true);
    assert.match(get('capitalStatementSummaryResult').textContent,/Complete both business totals/);
    enter('capitalStatementSummary300','100');
    enter('capitalStatementSummary310','-10');
    enter('capitalStatementSummary330','5');
    enter('capitalStatementPartBZero',true);
    assert.match(get('capitalStatementPartBResult').textContent,/Field 340.*85.*Field 460.*85/);
    enter('capitalStatementPartCUse',true);
    enter('capitalStatementSummary500','200');
    enter('capitalStatementSummary710','100');
    enter('capitalStatementPartCZero',true);
    enter('capitalStatementPartCOwnership','25');
    assert.match(get('capitalStatementPartCResult').textContent,/Field 740.*100.*Field 750.*25.*Field 770.*25/);
    assert.match(get('capitalStatementSummaryResult').textContent,/Field 800.*860.*2025-12-31.*360/);
    enter('capitalStatementSummary760','40');
    assert.match(get('capitalStatementPartCResult').textContent,/Field 760.*40.*Field 770.*65/);
    enter('capitalStatementAnnexUse',true);
    assert.equal(get('capitalStatementAnnexManual').hidden,true);
    enter('capitalStatementAnnexAssets1','301');
    enter('capitalStatementAnnexLiabilities1','0');
    enter('capitalStatementAnnexOwnership1','50');
    assert.match(get('capitalStatementSummaryResult').textContent,/Complete both business totals/);
    enter('capitalStatementAnnexVerified',true);
    assert.match(get('capitalStatementAnnexResult').textContent,/Annex 1.*151.*Field 760.*151/);
    assert.match(get('capitalStatementSummaryResult').textContent,/Field 800.*1,011/);
    enter('capitalStatementSummary450','12');
    enter('capitalStatementBAnnexUse',true);
    enter('capitalStatementBAnnexCapital1','250');
    enter('capitalStatementBAnnexCurrent1','-40');
    enter('capitalStatementBAnnexLent1','30');
    enter('capitalStatementBAnnexBorrowed1','100');
    assert.equal(get('capitalStatementAnnexVerified').checked,true);
    assert.match(get('capitalStatementPartBResult').textContent,/Complete field 450/);
    enter('capitalStatementBAnnexVerified',true);
    assert.match(get('capitalStatementBAnnexResult').textContent,/Annex 1.*140.*Field 450.*140/);
    assert.match(get('capitalStatementPartBResult').textContent,/Field 450.*140.*Field 460.*225/);
    assert.match(get('capitalStatementSummaryResult').textContent,/Field 800.*1,151/);
    enter('capitalStatementAsOf','2026-11-30');
    assert.equal(get('capitalStatementBAnnexVerified').checked,false);
    assert.equal(get('capitalStatementAnnexVerified').checked,false);
    assert.match(get('capitalStatementPartCResult').textContent,/Complete field 760/);
    enter('capitalStatementAnnexUse',false);
    assert.equal(get('capitalStatementSummary760').value,'40');
    enter('capitalStatementBAnnexUse',false);
    assert.equal(get('capitalStatementSummary450').value,'12');
  } finally {
    if(original===undefined) delete globalThis.document;
    else globalThis.document=original;
  }
});
