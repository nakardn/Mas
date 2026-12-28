import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {load} from 'cheerio';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {OFFENCE_EXPLANATIONS,ADMINISTRATION_EXPLANATIONS} from '../dist/administration-explanations.mjs';
import {SCHEDULE_EXPLANATIONS} from '../dist/schedule-explanations.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {coverage,filterOrdinance,legalStats,resolveLegalAnchor} from '../dist/ordinance-model.mjs';
import {RIGHTS_ROUTES,RIGHTS_GROUPS,sortRecordedEvents,businessOmissionReference,attendanceDemandReference} from '../dist/rights-routes.mjs';
import {administrativeFineAmount,administrativeFineReference} from '../dist/administrative-fine.mjs';
import {incomeFineIndexation} from '../dist/income-fine-indexation.mjs';
import {recreationPayParticipation,recreationPayReporting,recreationPayComparison2026} from '../dist/recreation-pay.mjs';
import {refundRepresentationReference} from '../dist/refund-representation.mjs';
import {taiwanEmploymentReview} from '../dist/taiwan-employment.mjs';

test('2026 recreation pay compares gross payments for the same covered days',()=>{
 const facts={rateBasis:'extension-order',eligibleDays:5,paid:2090,verified:true};
 assert.deepEqual(recreationPayComparison2026(facts),{rate:451.5,eligibleDays:5,paid:2090,expected:2257.5,difference:167.5});
 assert.equal(recreationPayComparison2026({...facts,paid:2257.5}).difference,0);
 assert.equal(recreationPayComparison2026({...facts,paid:2257.51}).difference,-.01);
 const own=recreationPayComparison2026({...facts,rateBasis:'other-verified',verifiedRate:500,eligibleDays:4.25});
 assert.equal(own.expected,2125);
 assert.equal(recreationPayComparison2026({...facts,eligibleDays:4.25}).expected,1918.88);
 assert.throws(()=>recreationPayComparison2026({...facts,verified:false}),/same 2026 period/);
 assert.throws(()=>recreationPayComparison2026({...facts,rateBasis:'other-verified'}),/verified daily rate/);
});

test('Taiwan employment short-stay treatment requires all three Article 15 conditions',()=>{
 const input={days:183,localEmployer:'no',localBaseBearsPay:'no',verified:true};
 assert.deepEqual(taiwanEmploymentReview(input),{checks:[true,true,true],status:'short-stay'});
 assert.equal(taiwanEmploymentReview({...input,days:184}).status,'ordinary-rule');
 assert.equal(taiwanEmploymentReview({...input,localBaseBearsPay:'yes'}).status,'ordinary-rule');
 assert.equal(taiwanEmploymentReview({...input,localEmployer:'unknown'}).status,'needs-evidence');
 assert.equal(taiwanEmploymentReview({...input,localEmployer:'yes',localBaseBearsPay:'unknown'}).status,'ordinary-rule');
 assert.throws(()=>taiwanEmploymentReview({...input,verified:false}));
});

test('Type 91 authorisation compares the later start and earlier recorded limiting event',()=>{
 const input={signed:'2024-02-29',registered:'2024-02-28',verified:true};
 assert.deepEqual(refundRepresentationReference(input),{start:'2024-02-29',anniversary:'2026-02-28',reference:'2026-02-28',events:[]});
 const registeredLater={...input,registered:'2024-03-01',cancelled:'2025-01-05',fileChanged:'2024-12-31'};
 assert.deepEqual(refundRepresentationReference(registeredLater),{start:'2024-03-01',anniversary:'2026-03-01',reference:'2024-12-31',events:['file-type change']});
 assert.equal(refundRepresentationReference({...registeredLater,fileChanged:'',cancelled:'2026-05-01'}).reference,'2026-03-01');
 assert.throws(()=>refundRepresentationReference({...input,cancelled:'2024-02-27'}));
 assert.throws(()=>refundRepresentationReference({...input,verified:false}));
});

test('Recreation-pay withholding distinguishes the historical half-day conditions and employer amount',()=>{
 const input={year:2024,kind:'annual',dayPrice:480,payFraction:.75,employmentFraction:.5,thresholdFraction:.75,averagePay:4500,entitledDays:5,employerPart:30,verified:true};
 assert.deepEqual(recreationPayParticipation(input),{dayBase:480,threshold:4500,halfDay:true,reduction:90,total:120});
 assert.equal(recreationPayParticipation({...input,entitledDays:6}).reduction,180);
 assert.equal(recreationPayParticipation({...input,averagePay:4500.01}).halfDay,false);
 const result=recreationPayParticipation({...input,year:2025,dayPrice:400,averagePay:4612.5,entitledDays:6});
 assert.deepEqual(result,{dayBase:418,threshold:4612.5,halfDay:true,reduction:78.375,total:108.375});
 assert.equal(recreationPayParticipation({...input,year:2025,dayPrice:650}).dayBase,471.4);
});

test('The 2025 officeholder rule prorates the July salary deduction for a partial year',()=>{
 const input={year:2025,kind:'officeholder',employmentFraction:.5,verified:true};
 assert.equal(recreationPayParticipation(input).reduction,235.7);
 assert.equal(recreationPayParticipation({...input,year:2024}).reduction,471.4);
 assert.equal(recreationPayParticipation(input).total,null);
 assert.throws(()=>recreationPayParticipation({...input,year:2026}));
});

test('The in-kind recreation-pay route uses the tax value and the correct year-specific adjustments',()=>{
 const input={kind:'in-kind',year:2024,benefitValue:5000,entitledDays:10,thresholdFraction:1,averagePay:7000,verified:true};
 assert.deepEqual(recreationPayParticipation(input),
  {dayBase:500,unadjustedDay:500,threshold:6000,halfDay:false,reduction:500,total:null,valueAfter:4500});
 assert.equal(recreationPayParticipation({...input,benefitValue:2500,entitledDays:5,averagePay:6000}).reduction,250);
 assert.equal(recreationPayParticipation({...input,benefitValue:2500,entitledDays:5,averagePay:6000.01}).reduction,500);
 const current={...input,year:2025,payFraction:.75,employmentFraction:.5,thresholdFraction:.75,averagePay:4612.5,employerPart:20};
 const capped=recreationPayParticipation(current);
 assert.equal(capped.dayBase,471.4);
 assert.equal(capped.halfDay,true);
 assert.ok(Math.abs(capped.reduction-88.3875)<1e-10);
 assert.ok(Math.abs(capped.total-108.3875)<1e-10);
 const floored=recreationPayParticipation({...current,benefitValue:3000});
 assert.equal(floored.dayBase,418);
 assert.equal(floored.reduction,78.375);
 assert.equal(recreationPayParticipation({...current,benefitValue:25}).valueAfter,null);
 assert.equal(recreationPayParticipation({...current,benefitValue:25}).total,null);
 assert.throws(()=>recreationPayParticipation({...current,entitledDays:0}),/number of recreation days/);
});

test('Periodic recreation pay reproduces both Tax Authority monthly examples and keeps catch-up rows separate',()=>{
 const input={kind:'installment',year:2025,dayPrice:420,averagePay:7000,thresholdFraction:1,verified:true,
  installment:{firstMonth:4,lastMonth:4,payFraction:1}};
 assert.equal(recreationPayParticipation(input).reduction,35);
 assert.equal(recreationPayParticipation({...input,year:2024,dayPrice:480,entitledDays:10}).reduction,40);
 const earlierInstallments=[{firstMonth:3,lastMonth:3,payFraction:.75},{firstMonth:1,lastMonth:2,payFraction:.5}];
 const result=recreationPayParticipation({...input,earlierInstallments,employerPart:10});
 assert.deepEqual(result.earlier.map(row=>[row.firstMonth,row.reduction]),[[1,35],[3,26.25]]);
 assert.equal(result.current.reduction,35);
 assert.equal(result.catchUp,61.25);
 assert.equal(result.reduction,96.25);
 assert.equal(result.total,106.25);
 assert.equal(recreationPayParticipation({...input,earlierInstallments,averagePay:6150}).reduction,48.125);
 assert.equal(recreationPayParticipation({...input,dayPrice:400}).dayBase,418);
 for(const prior of [{firstMonth:2,lastMonth:3,payFraction:1},{firstMonth:4,lastMonth:4,payFraction:1}]){
  assert.throws(()=>recreationPayParticipation({...input,earlierInstallments:[...earlierInstallments,prior]}),/separate months/);
 }
 assert.throws(()=>recreationPayParticipation({...input,installment:{firstMonth:1,lastMonth:12,payFraction:1}}),/annual cash/);
});

test('Recreation-pay reporting keeps the earlier employee payroll and the 2025 Ordinance reference separate',()=>{
 const prepaid={year:2025,event:'full-prepayment'};
 assert.deepEqual(recreationPayReporting({...prepaid,lastEmploymentMonth:6}),
  {status:'different-months',employeeMonth:'2025-06',withholdingMonth:'2025-07',form102Type:10});
 for(const month of [7,12]){
  const result=recreationPayReporting({...prepaid,lastEmploymentMonth:month});
  assert.equal(result.status,'same-month');
  assert.equal(result.employeeMonth,'2025-07');
 }
 assert.throws(()=>recreationPayReporting({...prepaid,lastEmploymentMonth:0}),/employment month/);
 assert.throws(()=>recreationPayReporting({...prepaid,year:2024,lastEmploymentMonth:6}),/2025/);
});

test('Recreation-pay reporting distinguishes actual payments, catch-up reductions and settled employment',()=>{
 for(const [year,publication] of [[2024,'2024-03-18'],[2025,'2025-03-27']]){
  for(const event of ['payment','first-periodic-reduction']){
   assert.equal(recreationPayReporting({year,event,paymentDate:publication}).employeeMonth,year+'-03');
   assert.throws(()=>recreationPayReporting({year,event,paymentDate:year+'-03-01'}),/on or after/);
   assert.throws(()=>recreationPayReporting({year,event,paymentDate:year+'-04-31'}),/actual/);
  }
  assert.deepEqual(recreationPayReporting({year,event:'officeholder'}),
   {status:'same-month',employeeMonth:year+'-07',withholdingMonth:year+'-07',form102Type:10});
  assert.deepEqual(recreationPayReporting({year,event:'settled-before-law'}),
   {status:'settled-before-law',employeeMonth:null,withholdingMonth:null,form102Type:null});
 }
 assert.throws(()=>recreationPayReporting({year:2026,event:'officeholder'}),/2024 or 2025/);
});
import {compoundingPaymentReference} from '../dist/compounding-reference.mjs';
import {incomeEvidenceReference} from '../dist/income-evidence-reference.mjs';
import {prosecutionTimeReference} from '../dist/prosecution-time-reference.mjs';
import {taxBailReference} from '../dist/tax-bail-reference.mjs';
import {bookkeepingRestriction} from '../dist/bookkeeping-restrictions.mjs';
import {FORMS} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8'),law=JSON.parse(await read('dist/legal/ordinance.json'));
const fixedFine={stage:'initial',noticeService:'2026-02-03',confirmed:true};
test('Section 33(a) compares the assessed allowance to the original expense claim at agora precision',()=>{
 const input={branch:'assessed',confirmed:true,amounts:{claimed:'4000.01',assessed:'4000'}};
 assert.deepEqual(bookkeepingRestriction(input),{status:'reference',branch:'assessed',claimed:4000.01,assessed:4000,change:-0.01});
 assert.equal(bookkeepingRestriction({...input,amounts:{claimed:'4000',assessed:'4000.01'}}).change,0.01);
 for(const amounts of [{claimed:'4000'},{claimed:'4000',assessed:'-1'},{claimed:'4.0001',assessed:'3'},null]){
  assert.equal(bookkeepingRestriction({...input,amounts}).status,'verify-amounts');
 }
 assert.equal(bookkeepingRestriction({...input,confirmed:false}).status,'verify-scope');
});
test('Section 33 maps verified restrictions to distinct claims without combining a loss with deductions',()=>{
 const amounts={prior:'100',depreciation:'15',interest:'24.75',badDebts:'10',offset:'20',yearLoss:'350'};
 const check=branch=>bookkeepingRestriction({branch,confirmed:true,amounts});
 assert.deepEqual(check('prior').items,[{id:'prior',claimed:100,recognized:0}]);
 assert.deepEqual(check('aggravated').items.map(x=>x.id),['prior','badDebts','offset','yearLoss']);
 assert.deepEqual(check('missing').items.map(x=>x.id),['prior','depreciation','interest','badDebts','offset','yearLoss']);
 assert.deepEqual(check('unbased').items.map(x=>x.id),['depreciation','interest','badDebts','offset','yearLoss']);
 assert.ok(check('missing').items.every(x=>x.recognized===0));
});
test('Section 227 compares the exact ordinary calendar boundary and preserves the kind of record',()=>{
 const release={releaseDate:'2026-01-01',confirmed:true};
 const filed={...release,indictmentState:'filed'};
 assert.equal(taxBailReference({...filed,recordDate:'2026-06-29'}).ordinaryComparison,'before');
 assert.deepEqual(taxBailReference({...filed,recordDate:'2026-06-30'}),{
  status:'reference',state:'filed',ordinary:'2026-06-30',ordinaryComparison:'on',
  ordered:null,orderComparison:null,orderPending:false,
 });
 const record=taxBailReference({...release,indictmentState:'not-filed',recordDate:'2026-07-01'});
 assert.equal(record.state,'not-filed');
 assert.equal(record.ordinaryComparison,'after');
 assert.equal(taxBailReference({...release,recordDate:'2026-07-01'}).ordinaryComparison,null);
 assert.equal(taxBailReference({...filed,recordDate:'2025-12-31'}).status,'verify-indictment-record');
 assert.equal(taxBailReference({...filed,recordDate:'2026-02-29'}).status,'verify-indictment-record');
 assert.equal(taxBailReference({...release,confirmed:false}).status,'verify-release');
});
test('Section 227 separates a confirmed court date from the ordinary date',()=>{
 const input={releaseDate:'2026-01-01',confirmed:true,indictmentState:'filed',recordDate:'2026-06-30'};
 const pending=taxBailReference({...input,orderDate:'2026-06-01'});
 assert.equal(pending.ordered,null);
 assert.equal(pending.orderPending,true);
 const shorter=taxBailReference({...input,orderDate:'2026-06-01',orderConfirmed:true});
 assert.equal(shorter.ordinaryComparison,'on');
 assert.equal(shorter.ordered,'2026-06-01');
 assert.equal(shorter.orderComparison,'after');
 const extension=taxBailReference({...input,orderDate:'2026-07-01',orderConfirmed:true});
 assert.equal(extension.ordered,'2026-07-01');
 assert.equal(extension.orderComparison,'before');
 assert.equal(taxBailReference({...input,orderDate:'2025-12-31',orderConfirmed:true}).status,'verify-order-date');
});
test('Section 225 six- and ten-year references run from the verified tax-year end',()=>{
 const input={branch:'ordinary',taxYearEnd:'2015-12-31',filed:'2020-07-28',confirmed:true};
 const ordinary=prosecutionTimeReference(input);
 assert.equal(ordinary.years,6);
 assert.equal(ordinary.ordinary,'2021-12-31');
 assert.equal(ordinary.ordinaryComparison,'before');
 const section220=prosecutionTimeReference({...input,branch:'220',filed:'2025-12-31'});
 assert.equal(section220.years,10);
 assert.equal(section220.ordinary,'2025-12-31');
 assert.equal(section220.ordinaryComparison,'on');
 assert.equal(prosecutionTimeReference({...input,taxYearEnd:'2020-02-29'}).ordinary,'2026-02-28');
});
test('Section 225 separately compares a confirmed adjusted case date without replacing the ordinary reference',()=>{
 const input={branch:'ordinary',taxYearEnd:'2015-12-31',filed:'2022-01-01',confirmed:true,verifiedDate:'2022-03-10'};
 const pending=prosecutionTimeReference(input);
 assert.equal(pending.ordinaryComparison,'after');
 assert.equal(pending.adjusted,null);
 assert.equal(pending.adjustmentPending,true);
 const complete=prosecutionTimeReference({...input,adjustmentConfirmed:true});
 assert.equal(complete.ordinaryComparison,'after');
 assert.equal(complete.adjustedComparison,'before');
 assert.equal(prosecutionTimeReference({...input,confirmed:false}).status,'verify-offence');
 assert.equal(prosecutionTimeReference({...input,filed:'2026-02-30'}).status,'verify-filing');
});
test('Section 223 spending compares the same year without a tax deduction and uses a strict excess',()=>{
 const input={branch:'spending',reported:'105000.14',expenses:'105000.14',taxPaid:12000,confirmed:true};
 assert.deepEqual(incomeEvidenceReference(input),{status:'reference',branch:'spending',observed:105000.14,
  reported:105000.14,benchmark:105000.14,gap:0,exceeds:false});
 assert.equal(incomeEvidenceReference({...input,expenses:'105000.15'}).gap,0.01);
 assert.equal(incomeEvidenceReference({...input,expenses:'105000.15'}).exceeds,true);
 assert.equal(incomeEvidenceReference({...input,confirmed:false}).status,'verify-scope');
});
test('Section 223 wealth deducts tax paid, requires a positive gain and enforces the five-year limit',()=>{
 const input={branch:'wealth',reported:'200000',taxPaid:'23000',growth:'177000.01',
  startDate:'2020-02-29',endDate:'2025-02-28',confirmed:true,edition:'ordinary'};
 const result=incomeEvidenceReference(input);
 assert.equal(result.benchmark,177000);
 assert.equal(result.gap,0.01);
 assert.equal(result.exceeds,true);
 assert.equal(result.lastReference,'2025-02-28');
 assert.equal(incomeEvidenceReference({...input,endDate:'2025-03-01'}).status,'over-period');
 assert.equal(incomeEvidenceReference({...input,reported:10,taxPaid:100,growth:-1}).exceeds,false);
 assert.equal(incomeEvidenceReference({...input,growth:177000}).exceeds,false);
});
test('Section 223 temporary period accepts seven years only for verified historical declarations',()=>{
 const input={branch:'wealth',reported:125000,taxPaid:20000,growth:110000,
  startDate:'1973-01-15',endDate:'1980-01-15',confirmed:true,edition:'temporary'};
 assert.equal(incomeEvidenceReference(input).status,'verify-temporary');
 assert.equal(incomeEvidenceReference({...input,temporaryConfirmed:true}).years,7);
 assert.equal(incomeEvidenceReference({...input,temporaryConfirmed:true,endDate:'1980-01-16'}).status,'over-period');
});
test('Section 221 compares a documented amount against twice the independent offence maximum',()=>{
 const input={kind:'ceiling',base:'27500.30',comparison:'55000.60',confirmed:true};
 assert.deepEqual(compoundingPaymentReference(input),{
  status:'reference',kind:'ceiling',base:27500.3,multiplier:2,amount:55000.6,compared:{entered:55000.6,relation:'equal'},
 });
 assert.equal(compoundingPaymentReference({...input,comparison:'55000.61'}).compared.relation,'above');
 assert.equal(compoundingPaymentReference({...input,comparison:'55000.59'}).compared.relation,'below');
 assert.equal(compoundingPaymentReference({...input,comparison:''}).compared,null);
 assert.equal(compoundingPaymentReference({...input,confirmed:false}).status,'verify-scope');
});
test('Section 220B triples the actual covered third-party payment from commencement',()=>{
 const input={kind:'third-party',base:'651.12',paymentDate:'1992-07-01',confirmed:true};
 assert.deepEqual(compoundingPaymentReference(input),{status:'reference',kind:'third-party',base:651.12,multiplier:3,amount:1953.36});
 assert.equal(compoundingPaymentReference({...input,paymentDate:'1992-06-30'}).status,'before-commencement');
 assert.equal(compoundingPaymentReference({...input,paymentDate:'1992-02-30'}).status,'verify-payment-date');
 assert.equal(compoundingPaymentReference({...input,base:'0.001'}).status,'verify-amount');
});
test('Section 220A selects the prior CBS releases and reproduces the same-base arithmetic',()=>{
 const input={amount:10000,yearEnd:'2025-12-31',imposed:'2026-11-16',mode:'cbs',confirmed:true};
 const result=incomeFineIndexation(input);
 assert.equal(result.status,'reference');
 assert.equal(result.first.published,'2025-12-15');
 assert.equal(result.last.published,'2026-11-15');
 assert.ok(Math.abs(result.adjusted-10000*105.2/103.6)<1e-9);
 assert.equal(incomeFineIndexation({...input,imposed:'2026-11-15'}).status,'same-day-review');
 assert.equal(incomeFineIndexation({...input,imposed:'2026-11-21'}).status,'outside-coverage');
 assert.equal(incomeFineIndexation({...input,confirmed:false}).status,'verify-applicability');
});
test('Section 220A keeps manual publication chronology, equality and a CPI fall distinct',()=>{
 const input={amount:10000,yearEnd:'2023-12-31',imposed:'2024-02-15',mode:'manual',confirmed:true,
  openingValue:100,openingPublication:'2023-12-15',closingValue:105,closingPublication:'2024-02-15'};
 assert.equal(incomeFineIndexation(input).status,'same-day-review');
 const verified={...input,sameDayConfirmed:true};
 assert.equal(incomeFineIndexation(verified).adjusted,10500);
 assert.equal(incomeFineIndexation({...verified,closingValue:100}).adjusted,10000);
 const fall=incomeFineIndexation({...verified,closingValue:95});
 assert.equal(fall.status,'negative-change');
 assert.equal(fall.adjusted,null);
 assert.equal(incomeFineIndexation({...verified,closingPublication:'2024-02-16'}).status,'verify-publications');
 assert.equal(incomeFineIndexation({...verified,closingPublication:'2023-12-15'}).status,'verify-indices');
});
test('Section 230A compares the inclusive 30-day and calendar-year boundaries',()=>{
 const first={firstDemand:'2024-02-29',confirmed:true};
 const compare=secondDemand=>attendanceDemandReference({...first,secondDemand});
 assert.equal(compare('2024-03-29').interval,'short');
 assert.deepEqual(compare('2024-03-30'),{status:'reference',interval:'within',
  earliest:'2024-03-30',latest:'2025-02-28',daysApart:30,attendance:'unverified',reason:'unverified'});
 assert.equal(compare('2025-02-28').interval,'within');
 assert.equal(compare('2025-03-01').interval,'long');
 assert.equal(attendanceDemandReference({firstDemand:'2023-03-01',secondDemand:'2024-03-01',confirmed:true}).daysApart,366);
});
test('Section 230A requires verified demands and keeps attendance and explanations independent',()=>{
 const dates={firstDemand:'2026-01-01',secondDemand:'2026-02-01',confirmed:true};
 const result=attendanceDemandReference({...dates,attendance:'both-missed',reason:'sent'});
 assert.equal(result.interval,'within');
 assert.equal(result.attendance,'both-missed');
 assert.equal(result.reason,'sent');
 assert.equal(attendanceDemandReference({...dates,confirmed:false}).status,'verify-demands');
 assert.equal(attendanceDemandReference({...dates,secondDemand:'2025-12-31'}).status,'review-dates');
 assert.equal(attendanceDemandReference({...dates,firstDemand:'2025-02-29'}).status,'review-dates');
});
const fineSchedule={confirmed:true,recurrence:'first'};
test('Administrative income tax fine uses only the listed schedule rows and verified repeat status',()=>{
 const examples={notice:2125,turnover:2125,demand:980,books:8500,receipt:4390};
 for(const [row,base] of Object.entries(examples)){
  assert.equal(administrativeFineAmount({...fineSchedule,row}).total,base);
  assert.equal(administrativeFineAmount({...fineSchedule,row,recurrence:'repeat'}).total,base*2);
  assert.equal(administrativeFineAmount({...fineSchedule,row,recurrence:'further'}).total,base*3);
 }
 assert.equal(administrativeFineAmount({...fineSchedule,row:'216(6)'}).status,'select-row');
 assert.equal(administrativeFineAmount({...fineSchedule,row:'notice',confirmed:false}).status,'verify-schedule');
 assert.equal(administrativeFineAmount({...fineSchedule,row:'notice',recurrence:''}).status,'verify-schedule');
});
test('Annual-return fine selects the verified delay band and the improper offset uses its own principal',()=>{
 const input={...fineSchedule,row:'annual'};
 assert.equal(administrativeFineAmount(input).status,'verify-delay');
 assert.equal(administrativeFineAmount({...input,delayBand:'short'}).total,2125);
 assert.equal(administrativeFineAmount({...input,delayBand:'middle'}).total,4250);
 assert.equal(administrativeFineAmount({...input,delayBand:'long'}).total,8500);
 assert.equal(administrativeFineAmount({...fineSchedule,row:'offset',principal:'750.35',recurrence:'repeat'}).total,1500.7);
});
test('Withholding fine uses the ten-percent base and independently verified indexation',()=>{
 const input={...fineSchedule,row:'deduct',principal:'12500',recurrence:'further'};
 assert.deepEqual(administrativeFineAmount(input),{status:'reference',base:1250,adjustment:null,multiplier:3,total:null});
 assert.equal(administrativeFineAmount({...input,indexation:'0'}).total,3750);
 assert.equal(administrativeFineAmount({...input,row:'remit',indexation:'12.30'}).total,3786.9);
 assert.equal(administrativeFineAmount({...input,principal:'0.05',indexation:'0'}).total,0.02);
 assert.equal(administrativeFineAmount({...input,indexation:'bad'}).status,'verify-indexation');
 assert.equal(administrativeFineAmount({...input,principal:''}).status,'verify-principal');
});
test('Administrative fine uses separate 30-day response and 60-day payment references',()=>{
 const r=administrativeFineReference({...fixedFine,responseDate:'2026-03-05',paymentDate:'2026-04-05'});
 assert.equal(r.response.reference,'2026-03-05');
 assert.equal(r.response.comparison,'on');
 assert.equal(r.payment.reference,'2026-04-04');
 assert.equal(r.payment.comparison,'after');
 assert.equal(r.trialException,false);
 assert.equal(administrativeFineReference({...fixedFine,confirmed:false}).status,'verify-scope');
});
test('Pending cancellation keeps the payment reference and refusal starts a fresh trial period',()=>{
 const pending=administrativeFineReference({...fixedFine,stage:'pending',responseDate:'2026-02-20',trialExceptionConfirmed:true});
 assert.equal(pending.action,'cancellation');
 assert.equal(pending.response.reference,'2026-03-05');
 assert.equal(pending.payment.reference,'2026-04-04');
 assert.equal(pending.trialException,false);
 const refused=administrativeFineReference({...fixedFine,stage:'refused',refusalService:'2026-04-20',responseDate:'2026-05-20'});
 assert.equal(refused.action,'trial');
 assert.equal(refused.response.reference,'2026-05-20');
 assert.equal(refused.payment.reference,'2026-04-04');
 assert.equal(administrativeFineReference({...fixedFine,stage:'refused',refusalService:'2026-02-01'}).status,'review-refusal');
});
test('A verified qualifying trial request and adjusted deadline stay independent of the payment comparison',()=>{
 const input={...fixedFine,responseKind:'trial',responseDate:'2026-03-07',responseAdjusted:'2026-03-07',
  trialExceptionConfirmed:true,paymentDate:'2026-04-04'};
 const unconfirmed=administrativeFineReference(input);
 assert.equal(unconfirmed.response.adjustment,'unverified');
 assert.equal(unconfirmed.trialException,false);
 assert.equal(unconfirmed.payment.comparison,'on');
 const result=administrativeFineReference({...input,responseAdjustmentConfirmed:true});
 assert.equal(result.response.reference,'2026-03-07');
 assert.equal(result.response.calendarReference,'2026-03-05');
 assert.equal(result.trialException,true);
 assert.equal(result.payment.comparison,null);
 assert.equal(result.payment.reference,'2026-04-04');
 const adjustedPayment=administrativeFineReference({...fixedFine,paymentAdjusted:'2026-04-06',paymentAdjustmentConfirmed:true});
 assert.equal(adjustedPayment.payment.reference,'2026-04-06');
 assert.equal(adjustedPayment.response.reference,'2026-03-05');
});
const noticeCase={
 event:'business-start',confirmed:true,asOfDate:'2026-07-02',
 notice:{state:'filed',dueDate:'2025-10-01',filedDate:'2025-10-02'},
 firstReturn:{state:'filed',dueDate:'2026-06-30',filedDate:'2026-07-01'},
};
test('215A compares both independently verified dates and identifies the applicable subsection',()=>{
 const result=businessOmissionReference(noticeCase);
 assert.equal(result.subsection,'a');
 assert.equal(result.paired,'paired-dates');
 assert.equal(result.notice.days,1);
 assert.equal(result.firstReturn.days,1);
 const move=businessOmissionReference({...noticeCase,event:'move',firstReturn:{...noticeCase.firstReturn,filedDate:'2026-06-30'}});
 assert.equal(move.subsection,'b');
 assert.equal(move.paired,'not-paired');
 assert.equal(move.firstReturn.days,0);
 assert.equal(businessOmissionReference({...noticeCase,event:'activity-change'}).status,'event-outside-215a');
});
test('A missing first return remains open until after the entered due date',()=>{
 const input={...noticeCase,firstReturn:{state:'missing',dueDate:'2026-06-30'}};
 const on=businessOmissionReference({...input,asOfDate:'2026-06-30'});
 assert.equal(on.firstReturn.status,'period-open');
 assert.equal(on.paired,'unresolved');
 const after=businessOmissionReference({...input,asOfDate:'2026-07-01'});
 assert.equal(after.firstReturn.status,'missing-after-date');
 assert.equal(after.paired,'paired-dates');
 assert.equal(businessOmissionReference({...input,asOfDate:''}).status,'review-dates');
});
test('Unverified and incomplete evidence does not become a missed filing',()=>{
 assert.equal(businessOmissionReference({...noticeCase,confirmed:false}).status,'verify-scope');
 assert.equal(businessOmissionReference({...noticeCase,asOfDate:'2026-06-29'}).status,'review-dates');
 assert.equal(businessOmissionReference({...noticeCase,firstReturn:null}).status,'review-dates');
 const incomplete=businessOmissionReference({...noticeCase,firstReturn:{state:'unknown',dueDate:'2026-06-30'}});
 assert.equal(incomplete.firstReturn.status,'unknown');
 assert.equal(incomplete.paired,'unresolved');
 const unknownDueDate=businessOmissionReference({...noticeCase,firstReturn:{state:'unknown'}});
 assert.equal(unknownDueDate.firstReturn.dueDate,null);
 assert.equal(unknownDueDate.notice.status,'filed-after-date');
 assert.equal(unknownDueDate.paired,'unresolved');
});
test('Every captured numbered provision and all four schedules now have their own explanation and retained pending reviews',async()=>{assert.equal(Object.keys(OFFENCE_EXPLANATIONS).length,23);assert.equal(Object.keys(ADMINISTRATION_EXPLANATIONS).length,23);assert.equal(Object.keys(SCHEDULE_EXPLANATIONS).length,4);assert.equal(Object.keys(EXPLANATIONS).length,581);const plan=JSON.parse(await read('research/ordinance/coverage-plan.json'));for(const e of law.entries){const key=e.number||e.id;assert.ok(EXPLANATIONS[key],key);assert.ok(SECTION_GUIDES[key],key);const c=plan.entries.find(c=>c.id===e.id);assert.equal(c.orientation,e.number?'scoped-section-explanation':'scoped-schedule-explanation');for(const k of ['comprehensiveLegalReview','comprehensiveRegulationsReview','comprehensiveEffectiveDateReview'])assert.equal(c[k],'pending');}assert.equal(legalStats(law).notes,581);});
test('Schedule lookup, depth/status filters, reading paths and English search use stable IDs rather than empty numbers',()=>{assert.equal(filterOrdinance(law,{status:'explanations'}).length,581);assert.equal(filterOrdinance(law,{status:'notes'}).length,581);const ss=filterOrdinance(law,{path:'schedules'});assert.equal(ss.length,4);for(const e of ss){assert.equal(coverage(e),e.id==='תוספת_1א1'?'partial':'guidance');assert.equal(resolveLegalAnchor(law,e.id),e);}assert.ok(filterOrdinance(law,{query:'Liechtenstein'}).some(e=>e.id==='תוספת_1א'));assert.ok(filterOrdinance(law,{query:'Taiwan'}).some(e=>e.id==='תוספת_1א1'));assert.equal(READING_PATHS.length,81);assert.ok(READING_PATHS.some(p=>p.id==='annual-ledger'&&p.sections.includes('165')));});
test('All twelve second-schedule provisions survive while enactment signature, glossary and site navigation are excluded',()=>{const e=law.entries.find(e=>e.id==='תוספת_2'),$=load(e.html);for(let i=1;i<=12;i++){assert.equal($(`[id="תוספת_2_פרט_${i}"]`).length,1);assert.equal(resolveLegalAnchor(law,'תוספת_2_פרט_'+i),e);}assert.match(e.text,/1947/);assert.match(e.text,/תחולה/);assert.doesNotMatch(e.text,/Ascendants|Fraternity|פנחס רוזן|חוקי מס –|ויקיפדיה/);assert.equal($('[id="מונחים_המשמשים_בפקודת_מס_הכנסה"]').length,0);assert.equal($('table').length,0);assert.match(law.entries.find(e=>e.number==='11').html,/<table/);assert.match(law.entries.find(e=>e.number==='121').html,/<table/);});
test('Actual-event ordering is chronological, stable for equal dates and keeps undated records without inventing deadlines',()=>{const es=Object.freeze([Object.freeze({type:'decision',date:'2026-11-06',evidence:'copy'}),Object.freeze({type:'notice',date:'2025-09-02',evidence:'reconciled'}),Object.freeze({type:'delivery',date:'',evidence:'missing'}),Object.freeze({type:'receipt',date:'2026-11-06',evidence:'copy'})]);const result=sortRecordedEvents(es);assert.deepEqual(result.map(e=>e.type),['notice','decision','receipt','delivery']);assert.equal(result[3].date,'');assert.equal(es[0].type,'decision');for(const e of result)assert.ok(!('deadline' in e)&&!('validService' in e)&&!('outcome' in e));});
test('Event validation rejects malformed/impossible calendars, out-of-range dates and unknown categories',()=>{for(const date of ['2025-02-29','2026-04-31','2026-13-01','2026-1-01','1899-12-31','2101-01-01','2026-11-06T12:00:00','not-a-date'])assert.throws(()=>sortRecordedEvents([{type:'notice',date,evidence:'copy'}]),date);assert.doesNotThrow(()=>sortRecordedEvents([{type:'taking',date:'2024-02-29',evidence:'copy'}]));assert.deepEqual(sortRecordedEvents([]),[]);assert.throws(()=>sortRecordedEvents(Array(9).fill({type:'notice',date:'',evidence:'missing'})));assert.throws(()=>sortRecordedEvents([{type:'conviction-inferred',date:'',evidence:'copy'}]));assert.throws(()=>sortRecordedEvents([{type:'notice',date:'',evidence:'legally-served'}]));});
test('All rights routes identify real provisions and keep preparation separate from actual legal outcomes',()=>{assert.equal(Object.keys(RIGHTS_GROUPS).length,3);assert.equal(Object.keys(RIGHTS_ROUTES).length,30);for(const r of Object.values(RIGHTS_ROUTES)){assert.ok(RIGHTS_GROUPS[r.group]);assert.ok(law.entries.some(e=>(e.number||e.id)===r.section));assert.equal(r.checks.length,3);assert.ok(r.intro.length>30);assert.ok(r.next.length>60);}assert.match(RIGHTS_ROUTES.disclosure.intro,/closed on 31 August 2026/);assert.match(RIGHTS_ROUTES.privilege.checks.join(' '),/two seven-day/);assert.match(RIGHTS_ROUTES.responsibility.checks.join(' '),/OR/);});
test('Eleven original or observed source records retain exact hashes and declared path bases',async()=>{for(const [name,base] of [['offences','research/offences/'],['administration',''],['schedules','']]){const inv=JSON.parse(await read(`research/${name}/sources.json`));assert.equal(inv.documents.length,name==='offences'?3:4);for(const s of inv.documents){const bytes=await readFile(new URL('../'+base+s.file,import.meta.url));assert.equal(bytes.length,s.bytes,s.file);assert.equal(createHash('sha256').update(bytes).digest('hex'),s.sha256,s.file);assert.ok(s.readScope.length>80);assert.ok(s.url.startsWith('https://'));}}});
test('Version and interpretation differences remain visible rather than changing salary, fine or eligibility rules',()=>{assert.match(ADMINISTRATION_EXPLANATIONS['235א'].paragraphs.join(' '),/footnote 96/);assert.match(ADMINISTRATION_EXPLANATIONS['240'].paragraphs.join(' '),/whole[ -]lira/);assert.match(ADMINISTRATION_EXPLANATIONS['240ב'].paragraphs.join(' '),/300,000/);assert.match(ADMINISTRATION_EXPLANATIONS['247'].paragraphs.join(' '),/2024 file.*2025 Form 126.*field 50.*field 51ב/);assert.match(ADMINISTRATION_EXPLANATIONS['246'].checkpoints[0][1],/item 57.*field 011 or 012/);assert.match(OFFENCE_EXPLANATIONS['216'].paragraphs.join(' '),/without their knowledge and that they took all reasonable steps/);assert.match(OFFENCE_EXPLANATIONS['224א'].paragraphs.join(' '),/OR/);assert.match(OFFENCE_EXPLANATIONS['223'].summary,/not an automatic guilty verdict/);assert.match(SCHEDULE_EXPLANATIONS['תוספת_1'].paragraphs.join(' '),/inapplicable/);});
test('New finder cards label the closed procedure and preserve existing route membership',()=>{assert.equal(FORMS.length,114);assert.deepEqual(filterForms(FORMS,{goal:'offences'}).map(f=>f.id),['COMPOUND','DISCLOSUREHISTORY','DEBTRELIEF','1301']);assert.deepEqual(filterForms(FORMS,{goal:'administration'}).map(f=>f.id),['6111','FOI','1214','2279א','1301']);assert.match(FORMS.find(f=>f.id==='DISCLOSUREHISTORY').description,/closed 31 August 2026/);assert.match(FORMS.find(f=>f.id==='6111').description,/exactly ₪300,000/);});
test('business books retention uses the later of year-end and actual filing references', async () => {
 const {bookkeepingRetention} = await import('../dist/bookkeeping-restrictions.mjs');
 assert.deepEqual(bookkeepingRetention({taxYear:2025,filedOn:'2026-06-30'}), {
  yearReference:'2032-12-31', filingReference:'2032-06-30', laterReference:'2032-12-31',
 });
 assert.equal(bookkeepingRetention({taxYear:2025,filedOn:'2027-02-01'}).laterReference,'2033-02-01');
 assert.equal(bookkeepingRetention({taxYear:2025,filedOn:'2026-12-31'}).laterReference,'2032-12-31');
 assert.equal(bookkeepingRetention({taxYear:2025,filedOn:'2028-02-29'}).filingReference,'2034-02-28');
 assert.equal(bookkeepingRetention({taxYear:2025}).laterReference,null);
 assert.throws(()=>bookkeepingRetention({taxYear:2025,filedOn:'2025-12-30'}), /actual filing date/);
});
