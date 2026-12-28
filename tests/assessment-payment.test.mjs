import assert from 'node:assert/strict';
import test from 'node:test';
import {fatcaPenaltyReduction,guaranteeEnforcementRecord,institutionPenaltyProcedure,institutionRepeatReference,registrarAppealPreparation,registrarReinstatementTiming,registrarRestrictionTiming,reportingPenaltyNoticeTiming,specialCollectionDocument,vehicleAttachmentRecord} from '../dist/collection-routes.mjs';
import {assessmentInterestTimeline, assessmentPaymentReference, chargeNoticePaymentReference, excessExpenseInterestReference, institutionOverlapReference, institutionPenaltyAppealReference, institutionPenaltyLatePayment, judgmentRefundReference, lateAdvanceCalendar, reportingPenaltyRefundReference, returnPaymentReference, unreportedBusinessAdvanceReference} from '../dist/assessment-payment.mjs';

const missingNotice = {event:'start', periodKind:'calendar', eventDate:'2026-07-01', periodEnd:'2026-12-31', principal:'10000.25', scopeConfirmed:true};

test('institution overlap distinguishes the same-act two-law rule and a filed indictment',()=>{
 const input={confirmed:true,sameAct:'yes'};
 assert.equal(institutionOverlapReference({...input,route:'penalties',otherLaw:'yes'}).status,'single-penalty');
 assert.equal(institutionOverlapReference({...input,route:'penalties',otherLaw:'no'}).status,'check-penalty-laws');
 assert.equal(institutionOverlapReference({...input,route:'criminal',criminalStage:'intention'}).status,'intention-notice');
 assert.deepEqual(institutionOverlapReference({...input,route:'criminal',criminalStage:'filed-other'}),{status:'filed',refund:null});
 assert.equal(institutionOverlapReference({...input,route:'penalties',sameAct:'no',otherLaw:'yes'}).status,'different-act');
});

test('institution refund after indictment requires the subsection (b) circumstances and earlier payment',()=>{
 const input={confirmed:true,route:'criminal',sameAct:'yes',criminalStage:'filed-after-notice',newFacts:'yes',paidBeforeIndictment:'yes',
  principal:'6900.25',paymentDate:'2026-01-01',indictmentDate:'2026-03-01',refundDate:'2026-03-04'};
 assert.deepEqual(institutionOverlapReference(input).refund,{principal:6900.25,from:'2026-01-01',to:'2026-03-04',days:62});
 for(const changed of [{newFacts:'unknown'},{paidBeforeIndictment:'no'},{criminalStage:'filed-other'}]){
  assert.deepEqual(institutionOverlapReference({...input,...changed}),{status:'filed',refund:null});
 }
 assert.equal(institutionOverlapReference({...input,refundDate:'2026-02-01'}).problem,'dates');
 assert.equal(institutionOverlapReference({...input,refundDate:''}).refund.days,null);
});

test('institution late-payment estimate charges simple interest on the indexed principal',()=>{
 const input={confirmed:true,dueDate:'2025-01-01',throughDate:'2026-01-01',recordType:'paid',principal:'6000',startIndex:'100',endIndex:'110',indicesConfirmed:true};
 const result=institutionPenaltyLatePayment(input);
 assert.equal(result.days,365);
 assert.deepEqual(result.amounts,{original:6000,indexation:600,indexed:6600,interest:264,total:6864});
 assert.equal(institutionPenaltyLatePayment({...input,indicesConfirmed:false,recordType:'snapshot'}).status,'period');
 assert.equal(institutionPenaltyLatePayment({...input,throughDate:'2025-01-01'}).status,'no-delay');
 assert.equal(institutionPenaltyLatePayment({...input,endIndex:'99'}).status,'review-deflation');
 assert.equal(institutionPenaltyLatePayment({...input,endIndex:'abc'}).status,'check-indices');
 assert.equal(institutionPenaltyLatePayment({...input,recordType:'unknown'}).status,'check-dates');
});

test('institution repeat comparison uses the earlier breach date and keeps anniversary cases open',()=>{
 const input={confirmed:true,earlier:'2024-02-29',current:'2026-02-28',sameProvision:'yes',priorPenalty:'yes'};
 assert.deepEqual(institutionRepeatReference(input),{status:'reference',anniversary:'2026-02-28',when:'on',evidence:'matches'});
 assert.equal(institutionRepeatReference({...input,current:'2026-02-27'}).when,'before');
 assert.equal(institutionRepeatReference({...input,current:'2026-03-01'}).when,'after');
 assert.equal(institutionRepeatReference({...input,current:'2024-02-29'}).when,'same-date');
 assert.equal(institutionRepeatReference({...input,current:'2024-02-28'}).status,'check-dates');
 assert.equal(institutionRepeatReference({...input,sameProvision:'no'}).evidence,'does-not-match');
 assert.equal(institutionRepeatReference({...input,priorPenalty:'unknown'}).evidence,'check-records');
});

test('FATCA combines selected grounds up to the ordinary cap or the verified nil-report floor',()=>{
 const input={branch:'ordinary',base:'29750',history:'five-clean',grounds:['correction','technical'],confirmed:true};
 assert.deepEqual(fatcaPenaltyReduction(input),{
  status:'reference',base:29750,selectedRate:130,historyRate:30,grounds:['correction','technical'],
  limit:'ordinary-cap',reduction:25287.5,remaining:4462.5,appliedRate:85,
 });
 const nil=fatcaPenaltyReduction({...input,branch:'nil-report'});
 assert.equal(nil.remaining,500);
 assert.equal(nil.limit,'nil-floor');
 assert.equal(fatcaPenaltyReduction({...input,branch:'nil-report',grounds:['correction']}).remaining,5950);
 assert.equal(fatcaPenaltyReduction({...input,history:'three-same-clean',grounds:[]}).selectedRate,10);
});

test('FATCA keeps the modeled reduction within the cap even for fractional agorot',()=>{
 const input={branch:'ordinary',base:'5950.01',history:'none',grounds:['correction','prevention'],confirmed:true};
 assert.equal(fatcaPenaltyReduction(input).reduction,5057.50);
 assert.equal(fatcaPenaltyReduction({...input,branch:'nil-report',base:'3000'}).status,'check-nil-base');
 assert.equal(fatcaPenaltyReduction({...input,grounds:['correction','correction']}).status,'check-grounds');
 assert.equal(fatcaPenaltyReduction({...input,confirmed:false}).status,'confirm');
});

test('an institution appeal uses final decision delivery and separates stay from filing',()=>{
 const input={confirmed:true,delivered:'2025-12-15',filed:'2026-01-14'};
 assert.deepEqual(institutionPenaltyAppealReference(input),{
  status:'reference',day30:'2026-01-14',comparison:'on',stay:'none',revisedAmountDate:null,refund:null,
 });
 assert.equal(institutionPenaltyAppealReference({...input,stay:'director',decision:'2026-02-03'}).revisedAmountDate,'2026-02-03');
 assert.equal(institutionPenaltyAppealReference({...input,stay:'court'}).revisedAmountDate,null);
 assert.equal(institutionPenaltyAppealReference({...input,filed:'',stay:'court'}).status,'check-appeal');
});

test('the institution appeal refund uses the ordered principal and deposit-to-refund interval',()=>{
 const input={confirmed:true,delivered:'2025-12-15',filed:'2026-01-14',decision:'2026-03-01',refundOrdered:true,
  paidAmount:'5950',orderedAmount:'1200.25',fundingDate:'2026-02-10',refunded:'2026-03-12'};
 assert.deepEqual(institutionPenaltyAppealReference(input).refund,{principal:1200.25,from:'2026-02-10',to:'2026-03-12',days:30});
 assert.equal(institutionPenaltyAppealReference({...input,refunded:''}).refund.days,null);
 assert.equal(institutionPenaltyAppealReference({...input,orderedAmount:'6000'}).status,'check-refund-amounts');
 assert.equal(institutionPenaltyAppealReference({...input,refunded:'2026-02-28'}).status,'check-refund-dates');
});

test('an unanswered institution notice uses the verified response-period end for deemed delivery',()=>{
 const input={noticeDate:'2025-12-20',outcome:'no-arguments',confirmed:true};
 assert.deepEqual(institutionPenaltyProcedure({...input,verifiedEnd:'2026-02-02'}),{
  status:'reference',outcome:'no-arguments',argumentsDay30:'2026-01-19',verifiedEnd:'2026-02-02',demandDelivery:'2026-02-02',paymentDay30:'2026-03-04',amountDate:'2025-12-20',
 });
 assert.equal(institutionPenaltyProcedure(input).paymentDay30,null);
 assert.equal(institutionPenaltyProcedure({...input,verifiedEnd:'2026-01-18'}).status,'check-notice-dates');
});

test('after arguments, the delivered institution demand selects amount and payment references',()=>{
 const input={noticeDate:'2025-12-20',outcome:'submitted',demandDate:'2026-02-02',confirmed:true};
 const result=institutionPenaltyProcedure(input);
 assert.equal(result.amountDate,'2026-02-02');
 assert.equal(result.paymentDay30,'2026-03-04');
 assert.equal(institutionPenaltyProcedure({...input,demandDate:'2025-12-19'}).status,'check-demand-date');
 assert.equal(institutionPenaltyProcedure({...input,outcome:'closed'}).amountDate,null);
 assert.equal(institutionPenaltyProcedure({...input,confirmed:false}).status,'confirm');
});

test('reporting penalty refunds use actual paid principal and start on the payment date',()=>{
 const record={confirmed:true,paid:'yes',paymentAmount:'600.35',paymentDate:'2025-12-31',refundDate:'2026-01-31',creditedAmount:'608.40'};
 for(const [outcome,section] of [['director-cancelled','§195ד(d)'],['petition-accepted','§195ט(b)'],['indictment-annual','§195ח(b)'],['indictment-withholding','§195ח(b)']]){
  assert.deepEqual(reportingPenaltyRefundReference({...record,outcome}),{
   status:'reference',section,principal:600.35,from:'2025-12-31',to:'2026-01-31',days:31,credit:608.4,difference:8.05,
  });
 }
 assert.deepEqual(reportingPenaltyRefundReference({...record,outcome:'indictment-annual',paid:'no'}),{status:'unpaid',section:'§195ח(b)'});
 assert.equal(reportingPenaltyRefundReference({...record,outcome:'unclear'}).status,'check-outcome');
});

test('reporting penalty refund date can remain pending and credit requires a valid date',()=>{
 const record={confirmed:true,paid:'yes',paymentAmount:'600',paymentDate:'2026-01-01',outcome:'petition-accepted'};
 assert.equal(reportingPenaltyRefundReference(record).days,null);
 assert.equal(reportingPenaltyRefundReference({...record,refundDate:'2026-01-01'}).days,0);
 assert.equal(reportingPenaltyRefundReference({...record,refundDate:'2025-12-31'}).status,'review-dates');
 assert.equal(reportingPenaltyRefundReference({...record,creditedAmount:'605'}).status,'review-dates');
 assert.equal(reportingPenaltyRefundReference({...record,confirmed:false}).status,'verify-records');
});

test('the reporting penalty notice uses dispatch for day 30 and checks payment and arguments separately',()=>{
 const record={sentDate:'2026-12-05',paymentDate:'2027-01-05',argumentsDate:'2027-01-04',confirmed:true};
 assert.deepEqual(reportingPenaltyNoticeTiming(record),{
  status:'reference',day30:'2027-01-04',payment:'after',writtenArguments:'on',amountDate:'2026-12-05',petition:'none',
 });
 assert.equal(reportingPenaltyNoticeTiming({...record,confirmed:false}).status,'confirm');
 assert.equal(reportingPenaltyNoticeTiming({...record,paymentDate:'2026-12-04'}).status,'check-dates');
});

test('the amount-date switch requires a court stay and the decision date on the petition',()=>{
 const record={sentDate:'2025-12-05',confirmed:true,decisionDate:'2026-02-01'};
 assert.equal(reportingPenaltyNoticeTiming({...record,petition:'no-stay'}).amountDate,'2025-12-05');
 assert.equal(reportingPenaltyNoticeTiming({...record,petition:'director-consent'}).amountDate,'2025-12-05');
 assert.equal(reportingPenaltyNoticeTiming({...record,petition:'court-stay'}).amountDate,'2026-02-01');
 assert.equal(reportingPenaltyNoticeTiming({...record,petition:'court-stay',decisionDate:''}).amountDate,null);
 assert.equal(reportingPenaltyNoticeTiming({...record,petition:'court-stay',decisionDate:'2025-12-04'}).status,'check-decision');
});

test('special collection documents keep immediate service, return demand, and court measures distinct',()=>{
 assert.equal(specialCollectionDocument('security').section,'§194(a)(1)');
 assert.equal(specialCollectionDocument('return').section,'§194(a)(3)');
 assert.match(specialCollectionDocument('assessment').meaning,/immediately when the notice is served/);
 assert.match(specialCollectionDocument('application').records[0],/Check the case for a signed order/);
 assert.match(specialCollectionDocument('attachment').meaning,/attachment alone is insufficient/);
 assert.equal(specialCollectionDocument('exit').section,'§194(c)(1)');
 assert.match(specialCollectionDocument('company').meaning,/capital on winding up/);
 assert.equal(specialCollectionDocument('constructor'),null);
});

test('a guarantor demand checks §193א administrative records independently and follows court papers separately',()=>{
 const evidence={extension:'yes',collectible:'yes',chapter:'no',guaranteeLaw:'unknown',written:'yes'};
 const result=guaranteeEnforcementRecord({...evidence,route:'administrative'});
 assert.equal(result.status,'administrative');
 assert.deepEqual(Object.fromEntries(result.checks.map(({key,status})=>[key,status])),{
  extension:'recorded',collectible:'recorded',chapter:'issue',guaranteeLaw:'missing',oral:'missing',written:'recorded',
 });
 assert.deepEqual(guaranteeEnforcementRecord({...evidence,route:'court'}),{status:'court'});
 assert.deepEqual(guaranteeEnforcementRecord({...evidence,route:'unknown'}),{status:'check-route'});
});

test('the vehicle records compare registration and service only for public parking away from the premises',()=>{
 const record={physicalDate:'2026-11-24',registrationDate:'2026-11-23',serviceDate:'2026-11-24',noticeEffort:'no',disabledRegistration:'yes'};
 assert.deepEqual(vehicleAttachmentRecord({...record,location:'away'}),{
  status:'away',registration:'before',service:'same-day',servicePrecedesRegistration:false,noticeEffort:'no',disabledRegistration:'yes',
 });
 assert.deepEqual(vehicleAttachmentRecord({...record,location:'near'}),{status:'near'});
 assert.deepEqual(vehicleAttachmentRecord({...record,location:'outside'}),{status:'outside'});
 assert.deepEqual(vehicleAttachmentRecord({...record,location:'unknown'}),{status:'check-location'});
});

test('the vehicle records distinguish missing dates, conflicting chronology and malformed dates',()=>{
 const record={location:'away',registrationDate:'2026-11-25',serviceDate:'2026-11-23'};
 assert.deepEqual(vehicleAttachmentRecord({...record,physicalDate:'2026-11-24'}),{
  status:'away',registration:'after',service:'before',servicePrecedesRegistration:true,noticeEffort:'unknown',disabledRegistration:'unknown',
 });
 assert.deepEqual(vehicleAttachmentRecord({location:'away',registrationDate:'2026-11-25'}),{
  status:'away',registration:'no-physical-date',service:'missing',servicePrecedesRegistration:false,noticeEffort:'unknown',disabledRegistration:'unknown',
 });
 assert.deepEqual(vehicleAttachmentRecord({...record,physicalDate:'2026-11-31'}),{status:'check-dates'});
});

test('the registrar response route follows the actual decision and treats a pause order separately',()=>{
 const common={leave:'absent',stay:'absent'};
 assert.deepEqual(registrarAppealPreparation({...common,decision:'exit'}),{
  route:'as-of-right',forum:'Magistrates’ Court',stay:'absent',automaticStay:false,
 });
 assert.equal(registrarAppealPreparation({...common,decision:'passport'}).route,'as-of-right');
 assert.equal(registrarAppealPreparation({...common,decision:'other-restriction'}).route,'permission-route');
 assert.deepEqual(registrarAppealPreparation({decision:'other-restriction',leave:'granted',stay:'conditional'}),{
  route:'leave-granted',forum:'Magistrates’ Court',stay:'conditional',automaticStay:false,
 });
 assert.deepEqual(registrarAppealPreparation({decision:'application'}),{route:'respond-to-application'});
 assert.equal(registrarAppealPreparation({...common,decision:'court-order'}).route,'check-decision');
});

test('a reinstatement uses dispatch or service depending on when the registrar reinstated the restriction',()=>{
 const sameCase={cancelled:'2025-02-10',confirmed:true};
 const registered={...sameCase,reinstated:'2026-02-09',noticeType:'registered-sent',noticeDate:'2026-02-15'};
 assert.deepEqual(registrarReinstatementTiming(registered),{
  status:'reference',anniversary:'2026-02-10',requiredNotice:'registered-sent',days:15,reference:'2026-03-02',
 });
 const warning={...sameCase,reinstated:'2026-02-11',noticeType:'warning-served',noticeDate:'2026-02-15'};
 assert.equal(registrarReinstatementTiming(warning).reference,'2026-03-17');
 assert.equal(registrarReinstatementTiming({...warning,noticeType:'registered-sent'}).status,'check-notice');
 assert.equal(registrarReinstatementTiming({...warning,noticeDate:'2026-02-10'}).status,'check-dates');
 assert.deepEqual(registrarReinstatementTiming({...registered,reinstated:'2026-02-10'}),{
  status:'check-anniversary',anniversary:'2026-02-10',
 });
 assert.equal(registrarReinstatementTiming({...warning,confirmed:false}).status,'confirm');
});

test('§194א compares independent month and year references, with equality visible',()=>{
 const common={service:'2026-01-31',warrant:'2025-04-02',confirmed:true};
 assert.deepEqual(registrarRestrictionTiming({...common,application:'2026-04-02'}),{
  status:'reference',serviceReference:'2026-02-28',warrantReference:'2026-04-02',later:'2026-04-02',
  serviceComparison:'after',warrantComparison:'on',
 });
 const r=registrarRestrictionTiming({...common,warrant:'2024-02-29',application:'2026-02-27'});
 assert.equal(r.warrantReference,'2025-02-28');
 assert.equal(r.later,'2026-02-28');
 assert.equal(r.serviceComparison,'before');
 assert.equal(registrarRestrictionTiming({...common,warrant:''}).status,'check-dates');
 assert.equal(registrarRestrictionTiming({...common,confirmed:false}).status,'confirm');
});

test('Missing business notice uses the event-to-year-end midpoint and separates the tax-debt date', () => {
  const initial = unreportedBusinessAdvanceReference(missingNotice);
  assert.deepEqual(initial.midpointCandidates, ['2026-09-30', '2026-10-01']);
  assert.equal(initial.debtTreatmentDate,'2026-12-31');
  assert.equal(initial.amountStatus, 'choose-midpoint');
  assert.equal(initial.charge, undefined);
  assert.equal(unreportedBusinessAdvanceReference({...missingNotice,midpoint:'2026-07-01'}).amountStatus,'review-midpoint');
  const endOfYear = unreportedBusinessAdvanceReference({...missingNotice,eventDate:'2026-12-31'});
  assert.equal(endOfYear.amountStatus,'zero-period');
  assert.equal(endOfYear.charge,0);
});

test('A verified business change uses the amount of the allowable increase and the approved special period end', () => {
  const result = unreportedBusinessAdvanceReference({
    ...missingNotice, event:'change', periodKind:'special', periodStart:'2025-07-01',
    eventDate:'2026-01-01', periodEnd:'2026-06-30', principal:'5000', indicesConfirmed:true, startIndex:'100', endIndex:'101',
  });
  assert.equal(result.midpoint,'2026-04-01');
  assert.equal(result.debtTreatmentDate,'2026-06-30');
  assert.equal(result.days,90);
  assert.equal(result.indexation,50);
  assert.ok(Math.abs(result.interest - 49.80821917808219) < 0.000001);
  assert.ok(Math.abs(result.charge - 99.80821917808219) < 0.000001);
});

test('A missing-notice charge needs verified causation, period, amount and index records', () => {
  assert.equal(unreportedBusinessAdvanceReference({...missingNotice,scopeConfirmed:false}).status,'verify-scope');
  assert.equal(unreportedBusinessAdvanceReference({...missingNotice,periodEnd:'2025-12-31'}).status,'review-period');
  assert.equal(unreportedBusinessAdvanceReference({...missingNotice,periodKind:'special',periodStart:'2026-07-02'}).status,'review-period');
  assert.equal(unreportedBusinessAdvanceReference({...missingNotice,principal:'0'}).status,'review-principal');
  const midpoint = {...missingNotice,midpoint:'2026-10-01'};
  assert.equal(unreportedBusinessAdvanceReference(midpoint).amountStatus,'verify-indices');
  assert.equal(unreportedBusinessAdvanceReference({...midpoint,indicesConfirmed:true}).amountStatus,'review-indices');
  assert.equal(unreportedBusinessAdvanceReference({...midpoint,indicesConfirmed:true,startIndex:'101',endIndex:'100'}).amountStatus,'review-deflation');
});

test('Section 185 judgment refund separates the tax period from the late repayment period', () => {
  const input = {recordsConfirmed:true, assessedPrincipal:'1000.10', paidPrincipal:'1300.25', paymentDate:'2024-12-01', judgmentDate:'2024-12-20', judgmentDueDate:'2024-12-30', refundDate:'2025-01-10'};
  assert.deepEqual(judgmentRefundReference(input), {
    status:'reference', principal:30015, dueDate:'2024-12-30',
    ordinancePeriod:{from:'2024-12-01',to:'2024-12-30',days:29},
    judgmentInterestPeriod:{from:'2024-12-30',to:'2025-01-10',days:11}, includes2025Regime:true,
  });
  assert.equal(judgmentRefundReference({...input, refundDate:'2025-01-01'}).includes2025Regime,false);
  assert.equal(judgmentRefundReference({...input, refundDate:'2024-12-30'}).judgmentInterestPeriod,null);
  assert.equal(judgmentRefundReference({...input, refundDate:'2024-12-25'}).ordinancePeriod.to,'2024-12-25');
  assert.equal(judgmentRefundReference({...input, judgmentDueDate:'2024-12-18'}).dueDate,'2024-12-20');
  assert.equal(judgmentRefundReference({...input, judgmentDueDate:''}).dueDate,'2024-12-20');
  assert.equal(judgmentRefundReference({...input, paidPrincipal:'1000.10'}).status,'no-overpayment');
  assert.equal(judgmentRefundReference({...input, refundDate:'2024-12-19'}).status,'review-dates');
  assert.equal(judgmentRefundReference({...input, paymentDate:'2017-12-01', judgmentDate:'2017-12-30', judgmentDueDate:''}).status,'review-earlier-guidance');
});
import {holidayReportingReference} from '../dist/holiday-reporting.mjs';

const records = {recordsConfirmed: true, serviceDate: '2026-11-20'};

test('Section 182 tests 75% exactly and separates the at-filing date from the guide reference', () => {
  const input = {
    taxpayer: 'individual', recordsConfirmed: true, totalIncome: '100000', employmentPensionIncome: '75000',
    returnTax: '12523.04', priorPayments: '12422.99', filingDate: '2026-07-15', filingDeadline: '2026-06-30',
  };
  assert.deepEqual(returnPaymentReference(input), {status: 'reference', branch: 'individual-exception', balance: 10005});
  const below = {...input, employmentPensionIncome: '74999.99'};
  assert.deepEqual(returnPaymentReference(below), {
    status: 'reference', branch: 'individual-order', balance: 10005, filingDate: '2026-07-15', guideDate: '2026-06-30',
  });
  const entity = {...input, taxpayer: 'entity', filingDate: '2026-06-01'};
  assert.equal(returnPaymentReference(entity).guideDate, '2026-06-01');
  assert.equal(returnPaymentReference({...entity, filingDeadline: ''}).guideDate, '');
  assert.deepEqual(returnPaymentReference({...entity, priorPayments: '12523.04'}), {
    status: 'reference', branch: 'entity', balance: 0,
  });
  assert.equal(returnPaymentReference({...input, employmentPensionIncome: '100000.01'}).status, 'review-income');
  assert.equal(returnPaymentReference({...entity, filingDate: '2026-06-31'}).status, 'review-dates');
});

test('Section 192A counts from verified notice dispatch and uses an adjusted date only when confirmed', () => {
  const notice = {dispatchDate: '2028-02-17', dispatchConfirmed: true};
  assert.equal(chargeNoticePaymentReference({...notice, dispatchConfirmed: false}).status, 'verify-service');
  assert.equal(chargeNoticePaymentReference({...notice, dispatchDate: '2028-02-31'}).status, 'service-date-needed');
  assert.deepEqual(chargeNoticePaymentReference({...notice, paymentDate: '2028-03-18'}), {
    status: 'reference', calendarReference: '2028-03-18', reference: '2028-03-18', adjustment: 'none', comparison: 'on',
  });
  assert.equal(chargeNoticePaymentReference({...notice, paymentDate: '2028-02-16'}).comparison, 'before');
  const adjusted = {...notice, adjustedDate: '2028-03-19', paymentDate: '2028-03-19'};
  const unverified = chargeNoticePaymentReference(adjusted);
  assert.equal(unverified.adjustment, 'unverified');
  assert.equal(unverified.comparison, 'after');
  const confirmed = chargeNoticePaymentReference({...adjusted, adjustmentConfirmed: true});
  assert.equal(confirmed.reference, '2028-03-19');
  assert.equal(confirmed.comparison, 'on');
  assert.equal(chargeNoticePaymentReference({...adjusted, adjustedDate: '2028-02-16', adjustmentConfirmed: true}).adjustment, 'review-date');
});

test('Section 192A moves only the final day for the verified 2025–2026 statutory calendar', () => {
  const options = {dispatchConfirmed: true, restDaysConfirmed: true};
  const shavuot = chargeNoticePaymentReference({...options, dispatchDate: '2026-04-22', paymentDate: '2026-05-24'});
  assert.equal(shavuot.calendarReference, '2026-05-22');
  assert.equal(shavuot.reference, '2026-05-24');
  assert.equal(shavuot.comparison, 'on');
  assert.deepEqual(shavuot.skippedLastDays, [
    {date: '2026-05-22', reason: 'Shavuot'},
    {date: '2026-05-23', reason: 'Shabbat'},
  ]);
  for (const [dispatchDate, expected, skipped] of [
    ['2025-04-01', '2025-05-02', 'Independence Day'],
    ['2026-03-07', '2026-04-06', undefined], // Passover intermediate day.
    ['2026-07-01', '2026-07-31', undefined], // Friday during court recess.
    ['2026-09-27', '2026-10-28', 'Knesset election day'],
  ]) {
    const result = chargeNoticePaymentReference({...options, dispatchDate});
    assert.equal(result.reference, expected);
    assert.equal(result.skippedLastDays[0]?.reason, skipped);
  }
  const adjusted = chargeNoticePaymentReference({
    ...options, dispatchDate: '2026-04-22', adjustedDate: '2026-05-25', adjustmentConfirmed: true,
  });
  assert.equal(adjusted.lastDayReference, '2026-05-24');
  assert.equal(adjusted.reference, '2026-05-25');
  const outside = chargeNoticePaymentReference({...options, dispatchDate: '2026-12-15'});
  assert.equal(outside.restCalendarUnavailable, true);
  assert.equal(outside.reference, '2027-01-14');
});

test('Sections 183 and 184 use only the undisputed principal once the relevant challenge is filed', () => {
  for (const [documentType, section] of [['assessment', '183'], ['order', '184']]) {
    const input = {...records, documentType, balance: '25000.21', undisputed: '10000.09'};
    assert.equal(assessmentPaymentReference(input).status, 'verify-challenge');
    const filed = assessmentPaymentReference({...input, challengeStatus: 'filed'});
    assert.equal(filed.section, section);
    assert.equal(filed.principal, 1000009);
    assert.equal(filed.disputed, 1500012);
    assert.equal(filed.timing.reference, '2026-12-05');
    assert.equal(assessmentPaymentReference({...input, challengeStatus: 'not-filed'}).principal, 2500021);
    assert.equal(assessmentPaymentReference({...input, challengeStatus: 'filed', undisputed: '25000.22'}).status, 'review-amounts');
  }
  assert.equal(assessmentPaymentReference({...records, documentType: 'agreement', balance: '55.17'}).principal, 5517);
});

test('Under §185 only a positive judgment shortfall has a payment date', () => {
  for (const documentType of ['district', 'supreme']) {
    const input = {...records, documentType, assessedPrincipal: '200.01', adjustedDate: '2026-12-06', adjustmentConfirmed: true};
    const shortfall = assessmentPaymentReference({...input, paidPrincipal: '100.05'});
    assert.equal(shortfall.principal, 9996);
    assert.equal(shortfall.timing.calendarReference, '2026-12-05');
    assert.equal(shortfall.timing.reference, '2026-12-06');
    const overpayment = assessmentPaymentReference({...input, paidPrincipal: '300.15'});
    assert.deepEqual(overpayment, {status: 'reference', section: '185', principal: -10014, disputed: 0, timing: null});
    assert.equal(assessmentPaymentReference({...input, paidPrincipal: '200.01'}).timing, null);
  }
});

test('Sections 183–185 retain their service dates and principal rules when applying the last-day calendar', () => {
  const options = {...records, serviceDate: '2026-05-07', restDaysConfirmed: true};
  const cases = [
    [{documentType: 'assessment', challengeStatus: 'filed', balance: '200', undisputed: '85'}, 8500],
    [{documentType: 'agreement', balance: '200'}, 20000],
    [{documentType: 'order', challengeStatus: 'not-filed', balance: '200'}, 20000],
    [{documentType: 'district', assessedPrincipal: '200', paidPrincipal: '115'}, 8500],
    [{documentType: 'supreme', assessedPrincipal: '200', paidPrincipal: '115'}, 8500],
  ];
  for (const [inputs, principal] of cases) {
    const result = assessmentPaymentReference({...options, ...inputs});
    assert.equal(result.principal, principal);
    assert.equal(result.timing.calendarReference, '2026-05-22');
    assert.equal(result.timing.reference, '2026-05-24');
    assert.deepEqual(result.timing.skippedLastDays.map(({reason}) => reason), ['Shavuot', 'Shabbat']);
  }
  const [judgment] = cases.at(-1);
  assert.equal(assessmentPaymentReference({...options, ...judgment, paidPrincipal: '225'}).timing, null);
  const adjusted = assessmentPaymentReference({
    ...options, ...judgment, adjustedDate: '2026-05-28', adjustmentConfirmed: true,
  });
  assert.equal(adjusted.timing.lastDayReference, '2026-05-24');
  assert.equal(adjusted.timing.reference, '2026-05-28');
  const outside = assessmentPaymentReference({...options, ...judgment, serviceDate: '2026-12-22'});
  assert.equal(outside.timing.restCalendarUnavailable, true);
  assert.equal(outside.timing.reference, '2027-01-06');
});

test('Payment comparison needs verified records, valid service and amounts to the nearest agora', () => {
  const input = {...records, documentType: 'assessment', challengeStatus: 'filed', balance: '50', undisputed: '0'};
  assert.equal(assessmentPaymentReference({...input, recordsConfirmed: false}).status, 'verify-records');
  assert.equal(assessmentPaymentReference({...input, serviceDate: '2026-02-30'}).status, 'service-date-needed');
  assert.equal(assessmentPaymentReference({...input, balance: '50.001'}).status, 'review-amounts');
  assert.deepEqual(assessmentPaymentReference(input), {status: 'reference', section: '183', principal: 0, disputed: 5000, timing: null});
});

test('The interest timeline excludes verified appeal and deferral periods from ordinary days', () => {
  const input = {
    taxPeriodEnd: '2025-12-31', paymentDate: '2026-01-10',
    appealStart: '2026-01-02', appealEnd: '2026-01-04',
    extensionStart: '2026-01-04', extensionEnd: '2026-01-08', periodsConfirmed: true,
  };
  const result = assessmentInterestTimeline(input);
  assert.deepEqual(result, {
    status: 'timeline', totalDays: 10, periods: [
      {section: '187(a)', from: '2025-12-31', to: '2026-01-02', days: 2},
      {section: '185(2)', from: '2026-01-02', to: '2026-01-04', days: 2},
      {section: '186', from: '2026-01-04', to: '2026-01-08', days: 4},
      {section: '187(a)', from: '2026-01-08', to: '2026-01-10', days: 2},
    ],
  });
  assert.deepEqual(assessmentInterestTimeline({...input, extensionStart: '2026-01-03'}), {status: 'overlapping-special-periods'});
  assert.deepEqual(assessmentInterestTimeline({...input, extensionEnd: ''}), {status: 'review-special-period', section: '186'});
  assert.deepEqual(assessmentInterestTimeline({...input, periodsConfirmed: false}), {status: 'verify-periods'});
});

test('An ordinary interest timeline uses elapsed dates and has no segment for same-day payment', () => {
  const input = {taxPeriodEnd: '2024-02-28', paymentDate: '2024-03-01', periodsConfirmed: true};
  assert.deepEqual(assessmentInterestTimeline(input), {
    status: 'timeline', totalDays: 2, periods: [{section: '187(a)', from: '2024-02-28', to: '2024-03-01', days: 2}],
  });
  assert.deepEqual(assessmentInterestTimeline({...input, paymentDate: '2024-02-28'}), {
    status: 'timeline', totalDays: 0, periods: [],
  });
});

test('Section 187(d) illustration starts at tax year-end and applies interest to the indexed principal', () => {
  const input = {
    taxYear: '2025', principal: '10000', paymentDate: '2026-12-31',
    startIndex: '100', endIndex: '103', scopeConfirmed: true,
  };
  const result = excessExpenseInterestReference(input);
  assert.deepEqual(result, {
    status: 'illustration', yearEnd: '2025-12-31', paymentDate: '2026-12-31', days: 365, annualRate: 0.04,
    amounts: {original: 10000, indexation: 300, indexed: 10300, interest: 412, total: 10712},
  });
  assert.equal(excessExpenseInterestReference({...input, taxYear: '1998'}).status, 'review-excess-dates');
  assert.equal(excessExpenseInterestReference({...input, paymentDate: '2025-12-31'}).status, 'no-excess-accrual');
  assert.equal(excessExpenseInterestReference({...input, endIndex: '98'}).status, 'review-excess-deflation');
  assert.equal(excessExpenseInterestReference({...input, scopeConfirmed: false}).status, 'verify-excess-expense');
});

test('An aggregate advance preserves both midpoint dates when the seven-day threshold differs', () => {
  const input = {
    mode: 'aggregate', scopeConfirmed: true, taxYearEnd: '2026-12-31',
    periodStart: '2026-01-01', periodEnd: '2026-01-04', paymentDate: '2026-01-10',
  };
  assert.deepEqual(lateAdvanceCalendar(input).comparisons, [
    {dueDate: '2026-01-02', lateDays: 8, initial: {from: '2026-01-02', to: '2026-01-10', days: 8}, continuation: null},
    {dueDate: '2026-01-03', lateDays: 7, initial: null, continuation: null},
  ]);
  assert.equal(lateAdvanceCalendar({...input, periodEnd: '2026-01-03'}).comparisons.length, 1);
});

test('Late advance penalty uses the year-end cap and a separate period on the penalty itself', () => {
  const input = {
    mode: 'dated', scopeConfirmed: true, taxYearEnd: '2026-12-31',
    dueDate: '2026-12-28', paymentDate: '2027-01-05', penaltyPaymentDate: '2027-01-11',
  };
  assert.deepEqual(lateAdvanceCalendar(input).comparisons, [{
    dueDate: '2026-12-28', lateDays: 8,
    initial: {from: '2026-12-28', to: '2026-12-31', days: 3},
    continuation: {from: '2026-12-31', to: '2027-01-11', days: 11},
  }]);
  assert.equal(lateAdvanceCalendar({...input, scopeConfirmed: false}).status, 'verify-scope');
  assert.equal(lateAdvanceCalendar({...input, penaltyPaymentDate: '2026-12-30'}).status, 'review-penalty-payment');
});

test('The verified holiday adjustment and the ordinary seven-day threshold both govern the late-advance penalty', () => {
  const dueDate = '2025-04-15';
  const holidayDueDate = holidayReportingReference({
    baseDate: dueDate, provision: '175f-payment', calendar: 'jewish-2025-2026',
  }).referenceDate;
  assert.equal(holidayDueDate, '2025-04-23');
  const input = {mode: 'holiday', scopeConfirmed: true, dueDate, holidayDueDate, taxYearEnd: '2025-12-31'};
  const onDeadline = lateAdvanceCalendar({...input, paymentDate: '2025-04-23'});
  assert.equal(onDeadline.paidWithinHolidayDeferral, true);
  assert.equal(onDeadline.comparisons[0].lateDays, 8);
  assert.equal(onDeadline.comparisons[0].initial, null);
  assert.deepEqual(lateAdvanceCalendar({...input, paymentDate: '2025-04-24'}).comparisons[0].initial, {
    from: '2025-04-15', to: '2025-04-24', days: 9,
  });
  const noPenalty = lateAdvanceCalendar({...input, holidayDueDate: '2025-04-20', paymentDate: '2025-04-22'});
  assert.equal(noPenalty.paidWithinHolidayDeferral, false);
  assert.equal(noPenalty.comparisons[0].initial, null);
  assert.equal(lateAdvanceCalendar({...input, holidayDueDate: dueDate, paymentDate: '2025-04-24'}).status, 'review-holiday-date');
});
