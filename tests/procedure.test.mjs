import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ASSESSMENT_RECORD_TYPES,PROCEDURE_STAGES,procedurePlan,procedureNotes,RECEIPT_REPEAT_EXAMPLES,receiptForfeitureReview,representativeQuota2025,representativeQuotaAtCheckpoint,linkedCompanyExtension,portfolioExtensionFileReview} from '../dist/procedure.mjs';

test('Portfolio extension checks the four file conditions at the measurement date',()=>{
 const clear={olderReturn:'clear',fine:'clear',criminalProceeding:'clear',officeBlock:'clear'};
 assert.equal(portfolioExtensionFileReview(clear).status,'check-recorded-extension');
 assert.equal(portfolioExtensionFileReview({...clear,criminalProceeding:''}).status,'verify-measurement-record');
 assert.deepEqual(portfolioExtensionFileReview({...clear,fine:'cleared-later',officeBlock:'present'}),{
  status:'blocked-at-measurement',
  blockers:['Unpaid administrative fine','Assessing office blocked the portfolio extension'],
 });
});
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {REFUND_HOLD_EXAMPLES,refundHold} from '../dist/refund-hold.mjs';
import {illustrateRefundInterest,refundCpiChange,refundAccrualPeriod,capitalAdvanceRefundPrincipal,erroneousRefundDebt} from '../dist/refund-interest.mjs';
import {refundPaymentReference} from '../dist/refund-timing.mjs';
import {refundCpiPublication,refundCpiPublications} from '../dist/refund-cpi-publications.mjs';
import {capitalStatementDeadline,capitalStatementFilingChannel,capitalStatementPartDReview} from '../dist/procedure.mjs';
import {capitalStatementPropertyCost} from '../dist/capital-statement-cost.mjs';
import {capitalStatementPrivateRecords,capitalStatementPartB,capitalStatementPartBAnnexes,capitalStatementPartC,capitalStatementPartCAnnexes,capitalStatementTotals} from '../dist/capital-statement-totals.mjs';
const data=JSON.parse(await readFile(new URL('../dist/legal/ordinance.json',import.meta.url),'utf8'));
test('A linked company extension compares recorded dates without substituting the company date for the individual date',()=>{
 const input={fileType:'30',companyDate:'2026-12-31'};
 assert.deepEqual(linkedCompanyExtension(input),{status:'personal-date-needed',companyDate:'2026-12-31'});
 for(const [shareholderDate,comparison] of [['2026-10-29','before'],['2026-12-31','on'],['2027-01-12','after']]){
  assert.deepEqual(linkedCompanyExtension({...input,shareholderDate}),
   {status:'compared',companyDate:input.companyDate,shareholderDate,comparison});
 }
 assert.equal(linkedCompanyExtension({...input,fileType:'other'}).status,'contact-office');
 assert.equal(linkedCompanyExtension({...input,fileType:''}).status,'verify-file');
 assert.equal(linkedCompanyExtension({...input,companyDate:'2026-02-29'}).status,'company-date-needed');
});
test('the 2025 schedule through September compares individual and entity filing counts against their own checkpoints',()=>{
 const inputs={stage:2,total:101,submitted:40};
 assert.deepEqual(representativeQuota2025({...inputs,portfolio:'individual'}),{date:'2026-11-30',share:50,minimum:51,additional:11});
 assert.deepEqual(representativeQuota2025({...inputs,portfolio:'entity'}),{date:'2026-12-31',share:40,minimum:41,additional:1});
 assert.equal(representativeQuota2025({...inputs,portfolio:'entity',stage:1}).date,'2026-10-29');
 assert.equal(representativeQuota2025({...inputs,portfolio:'individual',stage:3,submitted:101}).additional,0);
 for(const patch of [{total:0},{submitted:102},{submitted:40.5},{stage:4},{portfolio:'mixed'}]){
  assert.throws(()=>representativeQuota2025({portfolio:'individual',...inputs,...patch}),RangeError);
 }
});
test('a verified quota checkpoint can use revised terms without changing the stored schedule',()=>{
 const example={date:'2027-01-05',share:35,total:101,submitted:22};
 assert.deepEqual(representativeQuotaAtCheckpoint(example),{date:'2027-01-05',share:35,minimum:36,additional:14});
 assert.equal(representativeQuotaAtCheckpoint({...example,submitted:101}).additional,0);
 for(const patch of [{date:''},{date:'2027-02-29'},{share:null},{share:40.5},{share:101},{submitted:102}]){
  assert.throws(()=>representativeQuotaAtCheckpoint({...example,...patch}),RangeError);
 }
 assert.equal(representativeQuota2025({portfolio:'individual',stage:2,total:101,submitted:22}).date,'2026-11-30');
});
test('Form 1219 financial records preserve signed account balances and separate other fields',()=>{
 const input={statementDate:'2025-12-31',verified:true,rows:[
  {field:'30',amount:'18,000'},{field:'30',amount:'−3,500'},{field:'40',amount:'1200'},
  {field:'50',amount:'0'},{field:'60',amount:'6000'},{field:'70',amount:'9500'},{field:'70',amount:'2200'},
 ]};
 assert.deepEqual(capitalStatementPrivateRecords(input),{status:'reference',totals:{30:14500,40:1200,50:0,60:6000,70:11700}});
 assert.equal(capitalStatementPrivateRecords({...input,verified:false}).status,'confirmation-needed');
 assert.equal(capitalStatementPrivateRecords({...input,rows:[]}).status,'records-needed');
 assert.equal(capitalStatementPrivateRecords({...input,statementDate:'2025-02-29'}).status,'date-needed');
 for(const row of [{field:'70',amount:'-1'},{field:'60',amount:'1.25'},{field:'10',amount:'10'},{field:'30',amount:''}]){
  assert.deepEqual(capitalStatementPrivateRecords({...input,rows:[...input.rows,row]}),{status:'review-row',row:8});
 }
 const large={field:'30',amount:'999999999999'};
 assert.deepEqual(capitalStatementPrivateRecords({...input,rows:[large,large]}),{status:'review-total',field:'30'});
});
test('Form 1219 private asset rows preserve loan principal, cost and liabilities in their own fields',()=>{
 const records={statementDate:'2025-12-31',verified:true,rows:[
  {field:'80',amount:'1200'},{field:'90',amount:'10000'},{field:'100',amount:'500'},
  {field:'110',amount:'700'},{field:'120',amount:'300'},{field:'130',amount:'4200'},
  {field:'140',amount:'750'},{field:'140',amount:'250'},
 ]};
 const result=capitalStatementPrivateRecords(records);
 assert.deepEqual(result,{status:'reference',totals:{80:1200,90:10000,100:500,110:700,120:300,130:4200,140:1000}});
 assert.deepEqual(capitalStatementTotals({fields:Object.fromEntries(Object.entries(result.totals).map(([code,amount])=>[code,String(amount)])),blanksAreZero:true}),{
  status:'reference',assetTotal:12700,liabilityTotal:5200,privateNet:7500,combinedNet:null,change:null
 });
 assert.deepEqual(capitalStatementPrivateRecords({...records,rows:[{field:'130',amount:'-500'}]}),{status:'review-row',row:1});
});
test('Form 1219 totals keep overdrafts and signed business equity and compare matching combined figures',()=>{
 const fields={10:'1,000,000',20:'320,000',30:'−2,001',70:'70,000',130:'200,000',140:'11,000'};
 const input={fields,blanksAreZero:true,business:{balanced:'-3,500',unbalanced:'875'},
  statementDate:'2026-06-30',previous:{date:'2023-12-31',amount:'1,120,000'}};
 assert.deepEqual(capitalStatementTotals(input),{status:'reference',assetTotal:1387999,liabilityTotal:211000,
  privateNet:1176999,combinedNet:1174374,change:{date:'2023-12-31',priorTotal:1120000,difference:54374}});
 assert.equal(capitalStatementTotals({...input,business:{balanced:'0',unbalanced:''}}).combinedNet,null);
 assert.equal(capitalStatementTotals({...input,previous:{...input.previous,date:'2027-01-01'}}).change,null);
 assert.equal(capitalStatementTotals({fields:{30:'-200',140:'1000'},blanksAreZero:true}).privateNet,-1200);
 assert.deepEqual(capitalStatementTotals({fields:{80:'-1',130:'1.25'},blanksAreZero:true}).invalid,[80,130]);
 assert.equal(capitalStatementTotals({fields}).status,'review-fields');
});
test('Form 1219 Part B adds signed account balances and annexes and deducts loans taken',()=>{
 const result=capitalStatementPartB({blanksAreZero:true,fields:{300:'500',310:'-40',320:'90',330:'100',
  360:'-10',380:'20',400:'100',410:'5',420:'20',430:'15',450:'-5'}});
 assert.deepEqual(result,{status:'reference',totals:{340:450,390:-30,440:110},annexes:-5,net:525});
 assert.deepEqual(capitalStatementPartB({blanksAreZero:true,fields:{430:'-15'}}).invalid,[430]);
 assert.equal(capitalStatementPartB({fields:{300:'10'}}).status,'review-fields');
});
test('Field 450 combines net investments from separately checked balance-sheet annexes',()=>{
 const rows=[{capital:'250',current:'−40',lent:'30',borrowed:'100'},{capital:'0',current:'-6',lent:'10',borrowed:'30'}];
 const input={statementDate:'2026-12-31',rows,verified:true};
 assert.deepEqual(capitalStatementPartBAnnexes(input),{status:'reference',shares:[140,-26],total:114});
 assert.equal(capitalStatementPartBAnnexes({...input,verified:false}).status,'confirmation-needed');
 assert.equal(capitalStatementPartBAnnexes({...input,statementDate:'2026-02-29'}).status,'date-needed');
 assert.deepEqual(capitalStatementPartBAnnexes({...input,rows:[rows[0],{...rows[1],lent:'-5'}]}),{status:'review-annex',row:2});
});
test('Form 1219 Part C calculates equity before ownership and separately adds the annex shares',()=>{
 const result=capitalStatementPartC({blanksAreZero:true,ownership:'37.5',fields:{500:'100',510:'200',520:'300',530:'400',
  550:'500',570:'-50',680:'200',690:'50',710:'100',720:'25',760:'-10'}});
 assert.deepEqual(result,{status:'reference',currentAssets:1000,assets:1450,currentLiabilities:250,
  liabilities:375,equity:1075,ownedEquity:403,annexes:-10,net:393});
 const negative=capitalStatementPartC({blanksAreZero:true,ownership:'50',fields:{500:'100',710:'101'}});
 assert.equal(negative.ownedEquity,-1);
 assert.equal(capitalStatementPartC({blanksAreZero:true,ownership:'100.001'}).status,'review-ownership');
 const combined=capitalStatementTotals({blanksAreZero:true,business:{balanced:525,unbalanced:result.net}});
 assert.equal(combined.combinedNet,918);
});
test('Field 760 sums separately rounded signed ownership shares from the same statement date',()=>{
 const rows=[{assets:'301',liabilities:'0',ownership:'50'},{assets:'100',liabilities:'103',ownership:'50'}];
 const input={statementDate:'2026-12-31',rows,verified:true};
 assert.deepEqual(capitalStatementPartCAnnexes(input),{status:'reference',shares:[151,-2],total:149});
 assert.equal(capitalStatementPartCAnnexes({...input,verified:false}).status,'confirmation-needed');
 assert.equal(capitalStatementPartCAnnexes({...input,statementDate:''}).status,'date-needed');
 assert.equal(capitalStatementPartCAnnexes({...input,rows:[]}).status,'annexes-needed');
 assert.deepEqual(capitalStatementPartCAnnexes({...input,rows:[rows[0],{...rows[1],liabilities:'-3'}]}),{status:'review-annex',row:2});
 assert.equal(capitalStatementPartCAnnexes({...input,rows:Array(2).fill({assets:'999999999999',liabilities:'0',ownership:'100'})}).status,'review-annex-total');
});
test('the property cost uses each payment’s exchange quote and rounds the documented ownership share',()=>{
 const rows=[
  {date:'2025-01-20',currency:'JPY',amount:'10000',rate:'2.09',units:100},
  {date:'2025-01-25',currency:'USD',amount:'1000',rate:'3.555'},
  {date:'2025-01-31',currency:'ILS',amount:'11'},
 ];
 const context={statementDate:'2025-01-31',shareNumerator:1,shareDenominator:2};
 const result=capitalStatementPropertyCost({...context,rows});
 assert.deepEqual(result.payments.map(p=>p.shekels),[209,3555,11]);
 assert.equal(result.total,3775);
 assert.equal(result.share,1887.5);
 assert.equal(result.reportable,1888);
 assert.equal(capitalStatementPropertyCost({...context,rows:[{...rows[2],amount:'0.35'}]}).reportable,1);
 assert.deepEqual(capitalStatementPropertyCost({...context,rows,statementDate:'2025-01-30'}),{status:'review-payment',row:3});
 assert.deepEqual(capitalStatementPropertyCost({...context,rows:[{...rows[0],rate:''}]}),{status:'review-payment',row:1});
 assert.equal(capitalStatementPropertyCost({...context,rows,shareNumerator:3}).status,'share-needed');
});
test('an installment purchase preserves full property cost and the independently verified personal liability',()=>{
 const input={statementDate:'2026-08-31',shareNumerator:1,shareDenominator:2,
  installment:{purchasePrice:'1040000',personalDebt:'271111.5',creditor:'other'},
  rows:[{kind:'purchase',date:'2026-08-05',currency:'ILS',amount:'450000'},
   {kind:'additional',date:'2026-08-06',currency:'ILS',amount:'20000'}]};
 const result=capitalStatementPropertyCost(input);
 assert.equal(result.total,1060000);
 assert.equal(result.reportable,530000);
 assert.deepEqual(result.liability,{field:140,reportable:271112});
 assert.deepEqual(result.payments.map(row=>row.includedInFullPrice),[true,false]);
 const bank=capitalStatementPropertyCost({...input,rows:[],installment:{...input.installment,creditor:'financial'}});
 assert.equal(bank.reportable,520000);
 assert.equal(bank.liability.field,130);
 assert.equal(capitalStatementPropertyCost({...input,installment:{...input.installment,personalDebt:''}}).status,'installment-records-needed');
 assert.equal(capitalStatementPropertyCost({...input,installment:{...input.installment,creditor:'unknown'}}).status,'installment-records-needed');
 const paid=capitalStatementPropertyCost({...input,installment:null});
 assert.equal(paid.reportable,235000);
 assert.equal(paid.liability,null);
});
test('property fields distinguish location and the ₪1 gift entry requires a verified interest without separate costs',()=>{
 const statementDate='2026-06-30';
 const purchased=capitalStatementPropertyCost({statementDate,location:'israel',
  rows:[{date:'2024-06-04',currency:'ILS',amount:'1000'}]});
 assert.equal(purchased.reportable,1000);
 assert.equal(purchased.property.field,10);
 const gift={ownedOnStatementDate:true,entireInterestReceived:true,separateCosts:false};
 for(const [location,field] of [['israel',10],['foreign',20]]){
  const result=capitalStatementPropertyCost({statementDate,location,gift,shareNumerator:1,shareDenominator:3});
  assert.equal(result.reportable,1);
  assert.equal(result.property.field,field);
  assert.equal(result.gift,true);
  assert.equal(result.liability,null);
 }
 assert.equal(capitalStatementPropertyCost({statementDate,gift:{...gift,separateCosts:null}}).status,'gift-costs-needed');
 assert.equal(capitalStatementPropertyCost({statementDate,gift:{...gift,separateCosts:true}}).status,'gift-costs-review');
 assert.equal(capitalStatementPropertyCost({statementDate,gift:{...gift,ownedOnStatementDate:false}}).status,'gift-confirmation-needed');
});
test('the §135 reference starts at the later date and flags a notice before the minimum',()=>{
 const dates={demandDate:'2024-01-15',statementDate:'2024-02-29'};
 const early=capitalStatementDeadline({...dates,noticeDue:'2024-06-27',receiptDate:'2024-06-27'});
 assert.equal(early.anchorKind,'statement');
 assert.equal(early.minimum,'2024-06-28');
 assert.equal(early.noticeStatus,'earlier');
 assert.equal(early.receiptStatus,null);
 const same=capitalStatementDeadline({...dates,noticeDue:'2024-06-28',receiptDate:'2024-06-28'});
 assert.equal(same.noticeStatus,'compatible');
 assert.equal(same.receiptStatus,'on');
 const laterDemand=capitalStatementDeadline({...dates,demandDate:'2024-03-01',noticeDue:'2024-07-15',receiptDate:'2024-07-16'});
 assert.equal(laterDemand.anchorKind,'demand');
 assert.equal(laterDemand.minimum,'2024-06-29');
 assert.equal(laterDemand.receiptStatus,'after');
 assert.equal(capitalStatementDeadline({...dates,statementDate:dates.demandDate}).anchorKind,'both');
 assert.equal(capitalStatementDeadline({...dates,statementDate:'2023-02-29'}).status,'dates-needed');
});
test('the §135 last-day reference skips statutory days in succession and preserves the date on the notice',()=>{
 const shavuot={demandDate:'2027-02-11',statementDate:'2027-02-10'};
 const originalNotice=capitalStatementDeadline({...shavuot,noticeDue:'2027-06-11',receiptDate:'2027-06-12'});
 assert.equal(originalNotice.minimum,'2027-06-11');
 assert.equal(originalNotice.adjustedMinimum,'2027-06-13');
 assert.deepEqual(originalNotice.skippedLastDays,[{date:'2027-06-11',reason:'Shavuot'},{date:'2027-06-12',reason:'Shabbat'}]);
 assert.equal(originalNotice.noticeStatus,'rest-day-review');
 assert.equal(originalNotice.receiptStatus,null);
 const same=capitalStatementDeadline({...shavuot,noticeDue:'2027-06-13',receiptDate:'2027-06-13'});
 assert.equal(same.receiptStatus,'on');
 const lateDate=capitalStatementDeadline({...shavuot,noticeDue:'2027-06-19'});
 assert.equal(lateDate.noticeRestDay,'Shabbat');
 const bankOnly=capitalStatementDeadline({demandDate:'2027-04-14',statementDate:'2027-04-14'});
 assert.equal(bankOnly.adjustedMinimum,'2027-08-12');
 assert.deepEqual(bankOnly.skippedLastDays,[]);
 const earlierYear=capitalStatementDeadline({demandDate:'2024-03-01',statementDate:'2024-03-01'});
 assert.equal(earlierYear.minimum,'2024-06-29');
 assert.equal(earlierYear.adjustedMinimum,null);
});
test('the capital-statement channel changes on 1 January 2027 and expects a dated confirmation',()=>{
 for(const channel of ['paper','inquiry']){
  assert.equal(capitalStatementFilingChannel({channel,attemptDate:'2026-12-31',receiptDate:'2026-12-31'}).status,'confirmation-recorded');
  assert.equal(capitalStatementFilingChannel({channel,attemptDate:'2027-01-01'}).status,'wrong-channel');
  assert.equal(capitalStatementFilingChannel({channel,attemptDate:'2026-12-31',receiptDate:'2027-01-01'}).status,'transition-review');
 }
 const digital={channel:'digital',attemptDate:'2027-01-01'};
 assert.equal(capitalStatementFilingChannel(digital).status,'confirmation-needed');
 assert.equal(capitalStatementFilingChannel({...digital,receiptDate:'2027-01-02'}).status,'confirmation-recorded');
 assert.equal(capitalStatementFilingChannel({...digital,receiptDate:'2026-12-31'}).status,'review-dates');
 assert.equal(capitalStatementFilingChannel({channel:'digital',attemptDate:'2026-12-31',receiptDate:'2027-01-01'}).crossesStart,true);
 assert.equal(capitalStatementFilingChannel({channel:'paper',attemptDate:'2024-01-01'}).status,'historical-date');
});
test('software transfer dates are not filing receipts and the online system began on 5 May 2025',()=>{
 const launch='2025-05-05';
 assert.equal(capitalStatementFilingChannel({channel:'digital',attemptDate:'2025-05-04'}).status,'historical-date');
 assert.equal(capitalStatementFilingChannel({channel:'digital',attemptDate:launch,receiptDate:launch}).status,'confirmation-recorded');
 for(const date of [launch,'2026-12-31','2027-01-01']){
  const transfer={channel:'software',attemptDate:date,receiptDate:date};
  assert.deepEqual(capitalStatementFilingChannel(transfer),{status:'software-transfer-only'});
  assert.equal(capitalStatementFilingChannel({...transfer,channel:'digital'}).status,'confirmation-recorded');
 }
});
test('Form 1219 Part D asks for safe contents only when a safe applies and keeps later disclosures independent',()=>{
 const rows=capitalStatementPartDReview({Safes:'no',SafeProperty:'yes',Authority:'yes',OtherProperty:'review',Prior:'no'});
 assert.deepEqual(rows.map(({section})=>section),[1,2,3,4]);
 assert.match(rows[1].guidance,/guardianship.*shekel amount/);
 assert.match(rows[2].guidance,/Check your records/);
 assert.match(rows[3].guidance,/first statement.*blank/);
 const safeRows=capitalStatementPartDReview({Safes:'yes',SafeProperty:'yes',OtherProperty:'yes',Prior:'yes'});
 assert.deepEqual(safeRows.map(({section})=>section),[1,1,2,3,4]);
 assert.match(safeRows[0].guidance,/bank name, branch and safe number/);
 assert.match(safeRows[1].guidance,/owner’s name.*documented cost/);
 assert.match(safeRows[3].guidance,/location/);
 assert.match(safeRows[4].guidance,/combined private and business net capital/);
});
test('CPI publication lookup skips releases on the boundary day and bridges the 2025 base change',()=>{
 assert.equal(refundCpiPublication('2025-02-14').value,108.4);
 assert.equal(refundCpiPublication('2025-02-15').value,109.011);
 assert.equal(refundCpiPublication('2024-12-15'),null);
 assert.equal(refundCpiPublication('2026-11-15').month,'September 2026');
 assert.equal(refundCpiPublication('2026-11-16').value,112.9848);
 assert.equal(refundCpiPublication('2026-11-20').month,'October 2026');
 assert.equal(refundCpiPublication('2026-11-21'),null);
 const pair=refundCpiPublications({start:'2024-12-31',end:'2025-04-16'});
 assert.equal(pair.first.value,108.7);
 assert.equal(pair.last.value,109.548);
 assert.ok(Math.abs(pair.change-0.848/108.7)<1e-12);
});
test('CPI lookup follows the actual early releases and covers completed 2025 tax years',()=>{
 assert.equal(refundCpiPublication('2025-11-14').month,'September 2025');
 assert.equal(refundCpiPublication('2025-11-15').value,111.8034);
 assert.equal(refundCpiPublication('2026-08-14').month,'June 2026');
 assert.equal(refundCpiPublication('2026-08-15').value,112.8774);
 const pair=refundCpiPublications({start:'2025-12-31',end:'2026-11-14'});
 assert.equal(pair.first.value,111.2664);
 assert.equal(pair.last.value,113.0922);
 assert.ok(Math.abs(pair.change-1.7/103.6)<1e-12);
});
test('Refund accrual starts on the later supplied date and stops on the supplied refund date',()=>{
 const dates={periodEnd:'2024-12-31',payment:'2025-02-28',refund:'2025-09-01'};
 assert.deepEqual(refundAccrualPeriod(dates),{start:'2025-02-28',end:'2025-09-01',basis:'payment'});
 assert.equal(refundAccrualPeriod({...dates,payment:'2024-02-29'}).basis,'period-end');
 assert.equal(refundAccrualPeriod({...dates,payment:dates.periodEnd}).basis,'both');
 assert.equal(refundAccrualPeriod({...dates,refund:dates.payment}).start,dates.payment);
 assert.equal(refundAccrualPeriod({...dates,refund:'2025-02-27'}),null);
 assert.equal(refundAccrualPeriod({...dates,payment:'2025-02-29'}),null);
 assert.equal(refundAccrualPeriod({...dates,payment:''}),null);
});
test('Refund illustration applies annual interest to the CPI-adjusted principal',()=>{
 assert.deepEqual(illustrateRefundInterest('10000','3','1'),{
  original:10000,indexation:300,indexed:10300,interest:412,total:10712,
 });
 assert.equal(illustrateRefundInterest('10000','0','2').total,10800);
 assert.equal(illustrateRefundInterest('10000','0','0').total,10000);
 assert.deepEqual(illustrateRefundInterest('10000','-3','1'),{
  original:10000,indexation:-300,indexed:9700,interest:388,total:10088,
 });
 assert.equal(illustrateRefundInterest('10000','-100','1'),null);
 assert.equal(illustrateRefundInterest('-10000','-3','1'),null);
 assert.equal(illustrateRefundInterest('10000','-3','-1'),null);
 assert.equal(illustrateRefundInterest('10000','3','1.5'),null);
 assert.equal(illustrateRefundInterest('','3','1'),null);
});
test('Refund illustration uses the two same-base CPI values without rounding their ratio',()=>{
 assert.equal(refundCpiChange('100','97'),-0.03);
 assert.equal(refundCpiChange('123.456','123.456'),0);
 assert.deepEqual(illustrateRefundInterest('10000',{startIndex:'100',endIndex:'103'},'1'),
  illustrateRefundInterest('10000','3','1'));
 const result=illustrateRefundInterest('10000',{startIndex:'110',endIndex:'111'},'1');
 assert.ok(Math.abs(result.indexation-10000/110)<1e-10);
 assert.equal(illustrateRefundInterest('10000',{startIndex:'0',endIndex:'103'},'1'),null);
 assert.equal(illustrateRefundInterest('10000',{startIndex:'100',endIndex:''},'1'),null);
 assert.equal(illustrateRefundInterest('10000',null,'1'),null);
});
test('Refund hold uses the enacted initial cap and reproduces the instruction examples',()=>{
 const review={stage:'review',refund:'200',amount:'60',confirmed:true};
 assert.deepEqual(refundHold(review),{cap:60,comparedAmount:200,outsideHold:140});
 assert.deepEqual(refundHold({...review,refund:'0.01'}),{cap:0.005,comparedAmount:0.01,outsideHold:0.005});
 assert.equal(refundHold({...review,confirmed:false}),null);
 assert.equal(refundHold({...review,amount:'-1'}),null);
 assert.equal(refundHold({...review,amount:'0.001'}),null);
 assert.equal(refundHold({...review,stage:'decision',held:'201'}),null);
 assert.deepEqual(REFUND_HOLD_EXAMPLES.map(example=>{
  const {cap,outsideHold}=refundHold({...example,confirmed:true});
  return [cap,outsideHold];
 }),[[75000,125000],[75000,0],[60000,15000],[180000,20000],[180000,0]]);
 assert.ok(SECTION_GUIDES['160א'].links.some(([,route])=>route==='year-end/procedure/refund'));
});
test('Preparation notes export only a valid confirmed refund-hold calculation with its own source and figures',()=>{
 const example=REFUND_HOLD_EXAMPLES[2];
 const input={...example,example:example.label,confirmed:true};
 const notes=(plan,hold)=>procedureNotes(plan,new Set(),'',
  null,null,null,null,'',hold);
 const plan=procedurePlan({stage:'refund'});
 const exported=notes(plan,input);
 assert.match(exported,/Official example B · decision/);
 assert.match(exported,/Previously held:.*75,000/);
 assert.match(exported,/Cap on the continued hold:.*60,000/);
 assert.match(exported,/Previously held amount above this cap:.*15,000/);
 assert.match(exported,/gazette|law1892\.pdf#page=39/i);
 assert.match(exported,/hor13-2004\.pdf/);
 assert.match(notes(plan,{...input,amount:'55000'}),/Amounts entered in the worksheet/);
 assert.doesNotMatch(notes(plan,{...input,confirmed:false}),/Refund hold under §160א/);
 assert.doesNotMatch(notes(plan,{...input,held:'200001'}),/Refund hold under §160א/);
 assert.doesNotMatch(notes(procedurePlan({tax:'vat',stage:'refund'}),input),/Refund hold under §160א/);
 assert.doesNotMatch(notes(procedurePlan({stage:'adjusted'}),input),/Refund hold under §160א/);
});
test('An unidentified document does not receive a computed period or automatic outcome',()=>{const p=procedurePlan();assert.equal(p.position,null);assert.equal(p.calculatesDeadline,false);assert.equal(p.filesAnything,false);assert.match(p.title,/Identify/);});
test('Preparing a return distinguishes filing duty from the refund window',()=>{const p=procedurePlan({stage:'prepare'});assert.ok(p.sections.includes('134א'));assert.match(p.timing,/not a mandatory-filing extension/);});
test('A filing receipt is not treated as final substantive assessment or a refund guarantee',()=>{const p=procedurePlan({stage:'submitted'});assert.equal(p.position,1);assert.ok(p.sections.includes('145'));assert.match(p.timing,/No assessment-finality or refund-payment date/);});
test('Information demand guidance distinguishes capital statements from refund Form 135',()=>{const p=procedurePlan({stage:'request'});assert.match(p.summary,/not the employee refund form/);assert.match(p.link,/itc1219$/);assert.ok(!p.sections.includes('150'));});
test('A self-assessment discrepancy does not automatically receive the ordinary objection clock',()=>{const p=procedurePlan({stage:'self'});assert.match(p.timing,/No generic objection or correction deadline/);assert.equal(p.position,2);});
test('Assessment review keeps internal lists, notices, corrections and balances distinct in the export',()=>{
 const plan=procedurePlan({stage:'assessment'});
 assert.ok(plan.sections.includes('148')&&plan.sections.includes('149'));
 assert.equal(plan.calculatesDeadline,false);
 assert.match(ASSESSMENT_RECORD_TYPES.list.note,/all assessment and correcting notices/);
 assert.match(ASSESSMENT_RECORD_TYPES.notice.note,/§150 or §153/);
 assert.match(ASSESSMENT_RECORD_TYPES.correction.note,/Keep both versions/);
 assert.match(ASSESSMENT_RECORD_TYPES.balance.note,/paid or withheld/);
 for(const record of Object.values(ASSESSMENT_RECORD_TYPES)){
  const notes=procedureNotes(plan,new Set([0]),'',null,null,record);
  assert.ok(notes.includes(record.label)&&notes.includes(record.note));
 }
 const vat=procedurePlan({tax:'vat',stage:'assessment'});
 assert.doesNotMatch(procedureNotes(vat,new Set(),'',null,null,ASSESSMENT_RECORD_TYPES.notice),/Record reviewed|§149/);
 for(const section of ['148','149'])assert.ok(SECTION_GUIDES[section].links.some(([,route])=>route==='year-end/procedure/assessment'));
});
test('Ordinary assessment objections require precise written grounds and a verified service-based period',()=>{const p=procedurePlan({stage:'adjusted'});assert.ok(p.sections.includes('150'));assert.match(p.summary,/grounds precisely/);assert.match(p.timing,/thirty days from service/);assert.match(p.timing,/does not itself establish an extension/);assert.ok(p.steps.some(s=>/undisputed/.test(s)));});
test('A no-return assessment requires the special section 150(b) route, not just an objection letter',()=>{const p=procedurePlan({stage:'missing'});assert.match(p.summary,/only the relevant filed return/);assert.match(p.timing,/letter alone may be insufficient/);assert.ok(!p.sections.includes('158א'));});
test('A pending objection does not become accepted merely because the site shows a delay',()=>{const p=procedurePlan({stage:'objection'});assert.match(p.summary,/Do not infer deemed acceptance/);assert.match(p.timing,/No acceptance-by-lapse date/);assert.equal(p.calculatesDeadline,false);});
test('An objection order leads to court procedure, not a repeated objection countdown',()=>{const p=procedurePlan({stage:'order'});assert.equal(p.position,4);assert.ok(p.sections.includes('153')&&p.sections.includes('158'));assert.match(p.timing,/not used as a generic court countdown/);});
test('Books rejection and assessment objection remain parallel duties',()=>{const p=procedurePlan({stage:'books'});assert.ok(p.sections.includes('130')&&p.sections.includes('146')&&p.sections.includes('150'));assert.match(p.summary,/does not replace/);});
test('Section 145ב routes distinguish initial reconsideration from repeat nonrecording and related assessments',()=>{
 const initial=procedurePlan({stage:'receipt-review'});
 assert.match(initial.timing,/30 days from receipt of the initial decision/);
 assert.match(initial.timing,/60 days from the date the reconsideration decision was made/);
 const repeat=procedurePlan({stage:'receipt-repeat'});
 assert.match(repeat.timing,/§152\(b\).*60 days.*together with the appeal/);
 assert.match(repeat.steps.join(' '),/written warning.*corrected assessment/);
 assert.match(procedureNotes(repeat),/211570\.pdf/);
 for(const plan of [initial,repeat]){
  assert.equal(plan.calculatesDeadline,false);
  assert.equal(plan.showAssessmentMap,false);
  assert.ok(SECTION_GUIDES['145ב'].links.some(([,route])=>route===`year-end/procedure/${plan.stage}`));
  assert.deepEqual(procedurePlan({tax:'vat',stage:plan.stage}).sections,[]);
 }
});
test('Refund route distinguishes the return, assessment, hold and recovery provisions',()=>{
 const plan=procedurePlan({stage:'refund'});
 for (const section of ['159א','160','160א']) assert.ok(plan.sections.includes(section));
 assert.match(plan.summary,/159A.*provisional.*160 covers a refund based on an assessment.*160A.*holding/);
 assert.ok(plan.steps.some(step=>step.includes('159A(d)')&&step.includes('principal')&&step.includes('indexation')));
 assert.match(plan.link,/itc135$/);
 assert.match(plan.timing,/No ninety-day guarantee/);
});
test('Repeat nonrecording examples distinguish the earlier years and the warning condition',()=>{
 const {sameYear,acrossYears,lateWarning}=RECEIPT_REPEAT_EXAMPLES;
 assert.match(sameYear.result,/2023 and 2024/);
 assert.match(acrossYears.result,/apply to 2023, the year before the first tax year/);
 assert.match(lateWarning.result,/Neither failure followed the warning/);
 const repeat=procedurePlan({stage:'receipt-repeat'});
 for(const example of Object.values(RECEIPT_REPEAT_EXAMPLES)){
  const notes=procedureNotes(repeat,new Set(),'',null,null,null,example);
  assert.ok(notes.includes(example.label)&&notes.includes(example.facts)&&notes.includes(example.result));
  assert.match(notes,/00_0103_000000\.pdf#page=137/);
 }
 const other=procedurePlan({stage:'receipt-review'});
 assert.doesNotMatch(procedureNotes(other,new Set(),'',null,null,null,sameYear),/Illustrative example/);
 assert.doesNotMatch(procedureNotes(repeat),/Illustrative example/);
});
test('Receipt forfeiture arithmetic uses a supplied threshold and half the whole receipt',()=>{
 for(const invalid of ['',undefined,'0','-1','3e4','123.456'])assert.equal(receiptForfeitureReview(invalid,'29000'),'');
 assert.equal(receiptForfeitureReview('40000',''),'');
 assert.match(receiptForfeitureReview('28999.99','29000'),/below the entered threshold/);
 const equal=receiptForfeitureReview('29000.00','29000');
 assert.match(equal,/amounts are equal/);
 assert.doesNotMatch(equal,/Half of/);
 const above=receiptForfeitureReview('40000.01','29000');
 assert.match(above,/Half of the full receipt is\s+₪20,000\.005/);
 const forfeiture=procedurePlan({stage:'receipt-forfeiture'});
 assert.ok(procedureNotes(forfeiture,new Set(),'',null,null,null,null,above).includes(above));
 const repeat=procedurePlan({stage:'receipt-repeat'});
 assert.doesNotMatch(procedureNotes(repeat,new Set(),'',null,null,null,null,above),/Amount check/);
});
test('Other §145ב decisions keep the record duty, decision maker and timing distinct',()=>{
 const register=procedurePlan({stage:'receipt-register'});
 const institution=procedurePlan({stage:'receipt-institution'});
 const forfeiture=procedurePlan({stage:'receipt-forfeiture'});
 assert.match(register.summary,/instructions under §130 required a cash-register tape/);
 assert.match(register.timing,/sets no separate review period/);
 assert.match(institution.summary,/§130\(a\)\(4\).*at least two.*12 consecutive months.*Director/);
 assert.match(institution.timing,/60 days from delivery of notice to the institution/);
 assert.match(forfeiture.summary,/half of an unrecorded receipt.*excludes deputy and assistant assessing officers and chief collectors/);
 assert.match(forfeiture.timing,/60 days from the date the decision was made/);
 assert.ok(forfeiture.sections.includes('120ב'));
 for(const plan of [register,institution,forfeiture]){
  assert.equal(plan.calculatesDeadline,false);
  assert.equal(plan.showAssessmentMap,false);
  assert.ok(PROCEDURE_STAGES.some(([stage])=>stage===plan.stage));
  assert.ok(SECTION_GUIDES['145ב'].links.some(([,route])=>route===`year-end/procedure/${plan.stage}`));
  assert.match(procedureNotes(plan),/00_0103_000000\.pdf#page=137/);
  assert.deepEqual(procedurePlan({tax:'vat',stage:plan.stage}).sections,[]);
 }
});
test('Estate, VAT and unknown-tax assessment routes never inherit an income-tax objection period',()=>{for(const tax of ['estate','vat','unknown']){const p=procedurePlan({tax,stage:'adjusted'});assert.deepEqual(p.sections,[]);assert.ok(!p.timing.includes('thirty'));assert.equal(p.position,null);}});
test('The ruling chapter spans tax laws but preserves before-transaction rules for VAT and real estate',()=>{for(const tax of ['estate','vat']){const p=procedurePlan({tax,stage:'ruling'});assert.ok(p.sections.includes('158ד'));assert.match(p.timing,/before the transaction/);}assert.match(procedurePlan({tax:'income',stage:'ruling'}).timing,/before or after the transaction/);});
test('A recorded date is explicit user input, not calculated, and is checked for calendar validity',()=>{assert.throws(()=>procedurePlan({recordedDate:'2026-12-01'}),RangeError);for(const value of ['2026-02-31','2026-02-29','bad','2026-13-01'])assert.throws(()=>procedurePlan({recordedDate:value,dateVerified:true}),RangeError);const p=procedurePlan({recordedDate:'2024-02-29',dateVerified:true});assert.equal(p.recordedDate,'2024-02-29');assert.match(p.dateBasis,/not computed/);assert.equal(p.calculatesDeadline,false);});
test('Export records prepared items and the date without claiming filing, timeliness or preserved rights',()=>{const p=procedurePlan({stage:'adjusted',recordedDate:'2026-12-01',dateVerified:true}),s=procedureNotes(p,new Set([0]));assert.match(s,/\[prepared\]/);assert.match(s,/not an objection, appeal, return or legal deadline/);assert.match(s,/not calculated or validated by MAS/);assert.match(s,/2026-12-01/);});
test('Every procedural route has real source sections and independent result arrays',()=>{for(const [stage] of PROCEDURE_STAGES){const p=procedurePlan({stage});for(const n of p.sections)assert.ok(data.entries.some(e=>e.number===n),stage+': '+n);assert.ok(p.steps.length>=3);}const a=procedurePlan({stage:'adjusted'});a.steps.pop();assert.equal(procedurePlan({stage:'adjusted'}).steps.length,5);});
test('Unknown tax/stage values and forged confirmation types fail explicitly',()=>{for(const args of [{tax:'other'},{stage:'appeal-won'},{dateVerified:'yes'},{recordedDate:20261201}])assert.throws(()=>procedurePlan(args),RangeError);});
test('The captured official annual guide retains its exact source hash',async()=>{const m=JSON.parse(await readFile(new URL('../research/procedure/sources.json',import.meta.url),'utf8')),bytes=await readFile(new URL('../research/procedure/'+m.file,import.meta.url));assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert.equal(bytes.length,m.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),m.sha256);});

test('Ruling timing applies a strict return deadline for income tax and a pre-transaction rule for VAT and real estate',async()=>{
 const {rulingTimingReview}=await import('../dist/procedure.mjs');
 for(const tax of ['vat','estate']){
  assert.match(rulingTimingReview(tax,'completed','before'),/do not meet/);
  assert.match(rulingTimingReview(tax,'planned',''),/before carrying out/);
 }
 assert.match(rulingTimingReview('income','completed','before'),/meets this part/);
 assert.match(rulingTimingReview('income','planned','at-or-after'),/does not meet/);
 assert.match(rulingTimingReview('income','completed',''),/Confirm/);
 assert.match(procedureNotes(procedurePlan({stage:'ruling'}),new Set(),rulingTimingReview('income','completed','before')),/Timing check on supplied facts:.*meets this part/);
});

test('Ruling status notes preserve the assessment appeal route and statutory withdrawal conditions',async()=>{
 const {RULING_RESPONSES}=await import('../dist/procedure.mjs');
 assert.match(RULING_RESPONSES.agreed[1],/no appeal/);
 assert.match(RULING_RESPONSES.nonagreed[1],/appeal against the assessment/);
 assert.match(RULING_RESPONSES.pending[1],/Director’s approval/);
 assert.match(RULING_RESPONSES.changed[1],/omitted.*changed.*misleading/);
 const notes=procedureNotes(procedurePlan({stage:'ruling'}),new Set(),'',RULING_RESPONSES.nonagreed);
 assert.match(notes,/Ruling status: Ruling without agreement/);
 assert.match(notes,/appeal against the assessment/);
});

test('Ruling calendar comparison preserves the reference event and holds same-day cases open',async()=>{
 const {rulingCalendarReview}=await import('../dist/procedure.mjs');
 for(const tax of ['income','vat','estate']){
  const basis=tax==='income'?'applicable return deadline':'transaction';
  assert.ok(rulingCalendarReview(tax,'2024-02-29','2024-03-01').includes('before the '+basis));
  assert.match(rulingCalendarReview(tax,'2024-03-02','2024-03-01'),/does not meet/);
  assert.match(rulingCalendarReview(tax,'2024-03-01','2024-03-01'),/Same day.*actual time/);
  for(const invalid of ['',undefined,'2025-02-29','2024-02-30','2024-3-1']){
   assert.match(rulingCalendarReview(tax,invalid,'2024-03-01'),/both complete calendar dates/);
  }
 }
 const comparison=rulingCalendarReview('income','2025-03-01','2025-03-02');
 assert.match(procedureNotes(procedurePlan({stage:'ruling'}),new Set(),comparison),/Request 2025-03-01. Return deadline 2025-03-02/);
 assert.equal(rulingCalendarReview('unknown','2025-03-01','2025-03-02'),'');
});

test('The ordinary §160(a) refund window includes its sixth year end and rolls over on 1 January',async()=>{
 const {refundClaimCalendar}=await import('../dist/procedure.mjs');
 const authorityExample=refundClaimCalendar('2026-12-31',2020);
 assert.deepEqual(authorityExample.years.map(({year})=>year),[2020,2021,2022,2023,2024,2025]);
 assert.deepEqual(authorityExample.claim,{year:2020,deadline:'2026-12-31',status:'open'});
 assert.deepEqual(authorityExample.years[1],{year:2021,deadline:'2027-12-31'});
 const rollover=refundClaimCalendar('2027-01-01',2020);
 assert.equal(rollover.years[0].year,2021);
 assert.equal(rollover.claim.status,'closed');
 assert.equal(refundClaimCalendar('2026-12-31',2026).claim.status,'not-ended');
 assert.equal(refundClaimCalendar('2026-01-03',2027).claim.status,'not-ended');
 assert.equal(refundClaimCalendar('2025-02-29',2020),null);
 assert.equal(refundClaimCalendar('2024-02-29',2020.5).claim,null);
 assert.match(procedureNotes(procedurePlan({stage:'refund'}),new Set(),'',null,null,null,null,'',null,authorityExample.claim.deadline),/Ordinary §160\(a\) filing window: 2026-12-31/);
});

test('Refund form guidance requires the year, prior-return status, filing duty and short-form exclusions',async()=>{
 const {refundFormRoute,REFUND_RETURN_SERVICES,REFUND_SHORT_FORMS}=await import('../dist/procedure.mjs');
 const profile={year:2025,previousReturn:'no',filingDuty:'no',excludedIncome:'no'};
 assert.equal(refundFormRoute(profile),'short-form-candidate');
 assert.equal(refundFormRoute({...profile,year:2024}),'short-form-candidate');
 for (const year of [2020,2021,2022,2023]){
  assert.equal(refundFormRoute({...profile,year}),'short-form-candidate');
  assert.equal(refundFormRoute({...profile,year,filingDuty:'yes'}),'review-full-return');
  assert.match(REFUND_SHORT_FORMS[year],new RegExp(year+'\\.pdf$'));
  assert.match(REFUND_RETURN_SERVICES[year],new RegExp(String(year)));
 }
 assert.equal(refundFormRoute({...profile,year:2019}),'year-specific');
 assert.equal(refundFormRoute({...profile,year:2026}),'year-specific');
 assert.equal(refundFormRoute({...profile,previousReturn:'yes',filingDuty:'yes'}),'amendment');
 assert.equal(refundFormRoute({...profile,previousReturn:''}),'check-prior-return');
 assert.equal(refundFormRoute({...profile,filingDuty:'yes'}),'review-full-return');
 assert.equal(refundFormRoute({...profile,excludedIncome:'yes'}),'review-full-return');
 assert.equal(refundFormRoute({...profile,filingDuty:''}),'check-eligibility');
 assert.equal(refundFormRoute({...profile,excludedIncome:''}),'check-eligibility');
 const salaryReview={year:2025,salaryLimit:'within',spouseSalaryLimit:'exceeds',additionalTax:'open'};
 assert.equal(refundFormRoute({...profile,salaryReview}),'review-salary-thresholds');
 assert.equal(refundFormRoute({...profile,salaryReview:{...salaryReview,year:2020}}),'short-form-candidate');
 assert.equal(refundFormRoute({...profile,salaryReview,previousReturn:'yes'}),'amendment');
 assert.equal(refundFormRoute({...profile,salaryReview,previousReturn:''}),'check-prior-return');
 assert.match(REFUND_RETURN_SERVICES[2024],/2024/);
 assert.match(REFUND_RETURN_SERVICES[2025],/2025/);
 assert.match(procedureNotes(procedurePlan({stage:'refund'}),new Set(),'',null,null,null,null,'',null,'','Review the full-return route.'),/Refund filing route: Review the full-return route/);
});

test('Salary filing review applies the separate salary and §121B thresholds for each person',async()=>{
 const {salaryFilingReview}=await import('../dist/procedure.mjs');
 const figures={year:2025,salary:723000,taxable:721560,spouseTaxable:0,withholding:'yes',otherConditions:'no'};
 for(const year of [2024,2025,2026]){
  const result=salaryFilingReview({...figures,year});
  assert.equal(result.salaryLimit,'within');
  assert.equal(result.additionalTax,'within');
  assert.equal(result.withholding,'yes');
  assert.equal(result.otherConditions,'no');
 }
 assert.equal(salaryFilingReview({...figures,salary:723000.01}).salaryLimit,'exceeds');
 assert.equal(salaryFilingReview({...figures,taxable:721560.01}).additionalTax,'exceeds');
 assert.equal(salaryFilingReview({...figures,spouseTaxable:721560.01,taxable:NaN}).additionalTax,'exceeds');
 assert.equal(salaryFilingReview({...figures,spouseTaxable:500000,taxable:500000}).additionalTax,'within');
 assert.equal(salaryFilingReview({...figures,spouseTaxable:undefined}).additionalTax,'open');
 assert.equal(salaryFilingReview({...figures,salary:-1}).salaryLimit,'open');
 for(const [year,salaryCeiling,additionalTaxThreshold] of [
  [2020,649000,651600],[2021,665000,647640],[2022,700000,663240],[2023,723000,698280]
 ]){
  const atLimits={...figures,year,salary:salaryCeiling,spouseSalary:salaryCeiling,taxable:additionalTaxThreshold};
  const result=salaryFilingReview(atLimits);
  assert.equal(result.salaryCeiling,salaryCeiling);
  assert.equal(result.additionalTaxThreshold,additionalTaxThreshold);
  assert.equal(result.salaryLimit,'within');
  assert.equal(result.spouseSalaryLimit,'within');
  assert.equal(result.additionalTax,'within');
  assert.equal(salaryFilingReview({...atLimits,spouseSalary:salaryCeiling+.01}).spouseSalaryLimit,'exceeds');
  assert.equal(salaryFilingReview({...atLimits,spouseTaxable:additionalTaxThreshold+.01}).additionalTax,'exceeds');
  assert.equal(salaryFilingReview({...atLimits,spouseSalary:undefined}).spouseSalaryLimit,'open');
 }
 assert.equal(salaryFilingReview({...figures,year:2019}),null);
 assert.equal(salaryFilingReview({...figures,year:'2023'}),null);
});

test('salary payer evidence reconciles separate annual totals and changes the refund route when needed',async()=>{
 const {salaryFilingReview,refundFormRoute}=await import('../dist/procedure.mjs');
 const year=2025;
 const payers=[
  {person:'taxpayer',amount:100000,treatment:'section164'},
  {person:'taxpayer',amount:20000,treatment:'maximum'},
  {person:'taxpayer',amount:5000,treatment:'coordination'},
  {person:'spouse',amount:90000,treatment:'section164'},
 ];
 const form={year,previousReturn:'no',filingDuty:'no',excludedIncome:'no'};
 const review=(overrides={})=>salaryFilingReview({year,payers,salary:125000,spouseSalary:90000,withholding:'yes',...overrides});
 const route=overrides=>refundFormRoute({...form,salaryReview:review(overrides)});
 const replace=(index,fields)=>payers.map((row,i)=>i===index?{...row,...fields}:row);
 assert.deepEqual(review().payerEvidence.taxpayer,{status:'within',total:125000});
 assert.deepEqual(review().payerEvidence.spouse,{status:'within',total:90000});
 assert.equal(route(), 'short-form-candidate');
 assert.equal(route({withholding:'no'}),'review-salary-withholding');
 assert.equal(route({payers:replace(1,{treatment:'shortfall'})}),'review-salary-withholding');
 assert.equal(route({payers:replace(3,{treatment:'shortfall'})}),'review-salary-withholding');
 assert.equal(route({otherConditions:'no'}),'check-salary-filing-evidence');
 assert.equal(route({payers:replace(1,{amount:20000.01})}),'check-salary-filing-evidence');
 assert.equal(route({payers:replace(3,{person:''})}),'check-salary-filing-evidence');
 assert.equal(review({payers:replace(1,{treatment:'section164'})}).payerEvidence.taxpayer.basis,'primary');
 assert.equal(review({payers:replace(2,{treatment:''})}).payerEvidence.taxpayer.basis,'treatment');
 assert.equal(review({payers:replace(3,{treatment:'coordination'})}).payerEvidence.spouse.status,'within');
 assert.equal(review({year:2023}).payerEvidence,null);
 assert.equal(refundFormRoute({...form,salaryReview:review({payers:[],withholding:'no'})}),'review-salary-withholding');
});

test('Ordinary Form 1301 deadlines distinguish statute, public extensions and confirmed individual extensions',async()=>{
 const {annualReturnDeadline,annualReturnDeadlineNotes}=await import('../dist/procedure.mjs');
 const ordinary={year:2025,category:'ordinary'};
 const publicDate=annualReturnDeadline({...ordinary,filingDate:'2026-05-29'});
 assert.equal(publicDate.statutoryDate,'2026-04-30');
 assert.equal(publicDate.generalDate,'2026-05-29');
 assert.equal(publicDate.comparison,'on');
 const online=annualReturnDeadline({year:2025,category:'online',filingDate:'2026-06-29'});
 assert.equal(online.statutoryDate,'2026-05-31');
 assert.equal(online.generalDate,'2026-06-30');
 assert.equal(online.comparison,'before');
 const doubleEntry=annualReturnDeadline({year:2025,category:'double-entry',filingDate:'2026-05-30'});
 assert.equal(doubleEntry.statutoryDate,'2026-05-31');
 assert.equal(doubleEntry.generalDate,'2026-05-29');
 assert.equal(doubleEntry.earlierPublicDate,true);
 assert.equal(doubleEntry.comparison,null);
 for(const category of ['ordinary','online','double-entry']){
  assert.equal(annualReturnDeadline({year:2024,category}).generalDate,'2025-07-31');
 }
 for(const year of [2021,2022,2023]){
  for(const [category,monthDay] of [['ordinary','05-31'],['double-entry','05-31'],['online','06-30']]){
   const filingDate=`${year+1}-${monthDay}`;
   const result=annualReturnDeadline({year,category,filingDate});
   assert.equal(result.generalDate,filingDate);
   assert.equal(result.comparison,'on');
   assert.equal(result.earlierPublicDate,false);
  }
 }
 const unverifiedYear={year:2020,category:'ordinary',filingDate:'2021-05-01'};
 const unverified=annualReturnDeadline(unverifiedYear);
 assert.equal(unverified.statutoryDate,'2021-04-30');
 assert.equal(unverified.generalDate,null);
 assert.equal(unverified.comparison,null);
 assert.match(annualReturnDeadlineNotes(unverified),/General filing date remains unverified/);
 assert.equal(annualReturnDeadline({...unverifiedYear,extensionDate:'2021-06-30',extensionConfirmed:true}).comparison,'before');
 const individual={...ordinary,extensionDate:'2026-09-15',filingDate:'2026-07-01'};
 assert.equal(annualReturnDeadline(individual).comparison,'after');
 assert.equal(annualReturnDeadline(individual).extensionStatus,'unverified');
 const confirmed=annualReturnDeadline({...individual,extensionConfirmed:true});
 assert.equal(confirmed.comparison,'before');
 assert.match(annualReturnDeadlineNotes(confirmed),/Confirmed extension date used: 2026-09-15/);
 assert.equal(annualReturnDeadline({...ordinary,extensionDate:'2026-05-01',extensionConfirmed:true}).extensionStatus,'review-date');
 assert.equal(annualReturnDeadline({...ordinary,category:'special'}),null);
 assert.equal(annualReturnDeadline({...ordinary,year:2026}),null);
});

test('Special assessment periods count five calendar months from the approved end',async()=>{
 const {annualReturnDeadline,annualReturnDeadlineNotes}=await import('../dist/procedure.mjs');
 const options={category:'special',periodEnd:'2023-09-30',periodConfirmed:true,filingDate:'2024-02-29'};
 const leap=annualReturnDeadline(options);
 assert.equal(leap.statutoryDate,'2024-02-29');
 assert.equal(leap.referenceDate,'2024-02-29');
 assert.equal(leap.generalDate,null);
 assert.equal(leap.comparison,'on');
 assert.match(annualReturnDeadlineNotes(leap),/approved special period ending 2023-09-30/);
 assert.equal(annualReturnDeadline({...options,periodEnd:'2024-09-30'}).statutoryDate,'2025-02-28');
 assert.equal(annualReturnDeadline({...options,periodEnd:'2024-07-31'}).statutoryDate,'2024-12-31');
 assert.equal(annualReturnDeadline({...options,periodEnd:'2024-01-30'}).statutoryDate,'2024-06-30');
 assert.equal(annualReturnDeadline({...options,periodConfirmed:false}),null);
 assert.equal(annualReturnDeadline({...options,periodEnd:'2023-09-31'}),null);
 assert.equal(annualReturnDeadline({...options,filingDate:'2023-09-30'}).comparison,null);
 const extension=annualReturnDeadline({...options,extensionDate:'2024-03-04',extensionConfirmed:true});
 assert.equal(extension.referenceDate,'2024-03-04');
 assert.equal(extension.comparison,'before');
});

test('Company and controlling-shareholder return dates use the published category for each year',async()=>{
 const {annualReturnDeadline,annualReturnDeadlineNotes}=await import('../dist/procedure.mjs');
 for(const [year,date] of [[2021,'2022-06-30'],[2022,'2023-06-30'],[2023,'2024-07-31'],[2024,'2025-07-31'],[2025,'2026-07-31']]){
  for(const category of ['company-online','controlling-shareholder']){
   const result=annualReturnDeadline({year,category,filingDate:date});
   assert.equal(result.statutoryDate,`${year+1}-05-31`);
   assert.equal(result.generalDate,date);
   assert.equal(result.comparison,'on');
  }
 }
 const company=annualReturnDeadline({year:2025,category:'company-online'});
 assert.match(annualReturnDeadlineNotes(company),/Form 1214.*2025/);
 assert.equal(annualReturnDeadline({year:2020,category:'company-online'}).generalDate,null);
 assert.notEqual(company.generalDate,annualReturnDeadline({year:2025,category:'online'}).generalDate);
});

test('A verified individual §133 extension keeps estimated filing and payment separate from the final return',async()=>{
 const {annualReturnDeadline,annualReturnDeadlineNotes}=await import('../dist/procedure.mjs');
 const entry={year:2023,category:'online',extensionDate:'2024-08-01',extensionConfirmed:true,individualExtension:true,
  filingDate:'2024-07-30',estimateFiling:'2024-05-31',estimatePayment:'2024-06-01',estimateTaxDue:'yes'};
 const result=annualReturnDeadline(entry);
 assert.equal(result.comparison,'before');
 assert.deepEqual(result.estimate,{referenceDate:'2024-05-31',filingComparison:'on',taxDue:'yes',paymentComparison:'after'});
 assert.match(annualReturnDeadlineNotes(result),/Payment of tax due on the estimate: after/);
 assert.equal(annualReturnDeadline({...entry,individualExtension:false}).estimate,undefined);
 assert.equal(annualReturnDeadline({...entry,extensionConfirmed:false}).estimate,undefined);
 assert.equal(annualReturnDeadline({...entry,estimateTaxDue:'no'}).estimate.paymentComparison,null);
 assert.equal(annualReturnDeadline({...entry,estimateFiling:'2023-12-31'}).estimate.filingComparison,null);
});

test('The §133 estimate uses a separately confirmed date and compares only credited amounts by that date',async()=>{
 const {annualReturnDeadline,annualReturnDeadlineNotes}=await import('../dist/procedure.mjs');
 const input={year:2025,category:'online',extensionDate:'2026-09-15',extensionConfirmed:true,individualExtension:true,
  filingDate:'2026-09-15',estimateDate:'2026-06-30',estimateDateConfirmed:true,
  estimateFiling:'2026-06-30',estimatePayment:'2026-07-01',estimateTaxDue:'yes',
  estimateDueAmount:'900.01',estimateCreditedAmount:'900',estimateAmountsConfirmed:true};
 const result=annualReturnDeadline(input);
 assert.equal(result.comparison,'on');
 assert.equal(result.referenceDate,'2026-09-15');
 assert.deepEqual(result.estimate,{referenceDate:'2026-06-30',dateStatus:'confirmed',filingComparison:'on',
  paymentComparison:'after',taxDue:'yes',balance:{due:900.01,credited:900,remaining:.01}});
 assert.match(annualReturnDeadlineNotes(result),/Uncovered estimate at the reference date: ₪0.01/);
 const pending=annualReturnDeadline({...input,estimateDateConfirmed:false});
 assert.equal(pending.estimate.dateStatus,'unverified');
 assert.equal(pending.estimate.referenceDate,'2026-05-31');
 assert.equal(pending.estimate.balance,undefined);
 assert.equal(annualReturnDeadline({...input,estimateDate:'2026-09-16'}).estimate.dateStatus,'review');
 assert.equal(annualReturnDeadline({...input,estimateCreditedAmount:'950'}).estimate.balance.remaining,0);
 for(const patch of [{estimateCreditedAmount:'-1'},{estimateDueAmount:'0'},{estimateDueAmount:'0.001'},{estimateAmountsConfirmed:false}]){
  assert.equal(annualReturnDeadline({...input,...patch}).estimate.balance,undefined);
 }
});

test('Family filing plans distinguish the declaration, the reporting channel and other changes in status',async()=>{
 const {familyReturnPlan}=await import('../dist/family-return.mjs');
 assert.equal(familyReturnPlan({event:'unknown'}),null);
 const separate=familyReturnPlan({event:'marriage',choice:'separate',channel:'refund-online'});
 assert.match(separate.steps.join(' '),/section D under §131\(a\)\(1\).*signed by both spouses/);
 assert.ok(separate.links.some(([,url])=>url.includes('inst-13-2021')));
 const joint=familyReturnPlan({event:'marriage',choice:'joint',channel:'non-online'});
 assert.match(joint.steps.join(' '),/both spouses’ income.*non-online filing/);
 assert.ok(!joint.steps.some(step=>step.includes('section D')));
 const reunite=familyReturnPlan({event:'reunited',choice:'joint',channel:'online'});
 assert.match(reunite.steps.join(' '),/Form 4441.*before sending the return/);
 const pending=familyReturnPlan({event:'marriage',channel:'refund-online'});
 assert.match(pending.steps.join(' '),/year stays unavailable until you choose/);
 assert.ok(familyReturnPlan({event:'separated'}).links[0][1].endsWith('itc4440'));
 assert.ok(familyReturnPlan({event:'priorRefund'}).links[0][1].endsWith('itc4442'));
 assert.ok(procedurePlan({stage:'family-return'}).sections.includes('131'));
});

test('Disability refund timing reproduces both Circular 7/2010 examples and the changeover after the cutoff',async()=>{
 const {disabilityRefundWindow}=await import('../dist/disability-refund-window.mjs');
 const basis={applicationDate:'2003-09-01',decisionDate:'2007-07-01',scopeConfirmed:true};
 const prompt=disabilityRefundWindow({...basis,filingDate:'2007-12-31'});
 assert.equal(prompt.status,'application-basis');
 assert.equal(prompt.basisDate,'2003-09-01');
 assert.equal(prompt.oldestYear,1997);
 assert.equal(prompt.lastCompletedYear,2006);
 assert.deepEqual(prompt.frozenYears,[2003,2006]);
 const delayed=disabilityRefundWindow({...basis,filingDate:'2010-05-01'});
 assert.equal(delayed.status,'suspended-year-count');
 assert.equal(delayed.basisDate,'2010-05-01');
 assert.equal(delayed.oldestYear,1999);
 assert.equal(delayed.lastCompletedYear,2009);
 assert.deepEqual(delayed.frozenYears,[2003,2007]);
 const leap={...basis,decisionDate:'2023-11-02'};
 assert.equal(disabilityRefundWindow({...leap,filingDate:'2024-02-29'}).applicationBasisThrough,'2024-02-29');
 assert.equal(disabilityRefundWindow({...leap,filingDate:'2024-02-29'}).status,'application-basis');
 assert.equal(disabilityRefundWindow({...leap,filingDate:'2024-03-01'}).status,'suspended-year-count');
 const longDelay=disabilityRefundWindow({...basis,filingDate:'2014-01-01'});
 assert.equal(longDelay.oldestYear,2008);
 assert.equal(longDelay.frozenYears,null);
 assert.equal(disabilityRefundWindow({...basis,filingDate:'2007-01-31'}).status,'review-chronology');
 assert.equal(disabilityRefundWindow({...basis,filingDate:'2010-02-29'}).status,'dates-needed');
 assert.equal(disabilityRefundWindow({...basis,filingDate:'2010-05-01',scopeConfirmed:false}).status,'verify-scope');
});

test('Section 147 ordinary reference uses the later applicable period or the no-return assessment date',async()=>{
 const {reopeningReference}=await import('../dist/assessment-reopening.mjs');
 const adjusted={route:'adjusted',reviewEnd:'2028-12-31',ordinaryConfirmed:true};
 assert.deepEqual(reopeningReference(adjusted),{status:'reference',date:'2029-12-31',basis:'2028-12-31',years:1});
 assert.equal(reopeningReference({...adjusted,objectionEnd:'2028-06-30'}).basis,'2028-12-31');
 assert.equal(reopeningReference({...adjusted,objectionEnd:'2029-02-28'}).date,'2030-02-28');
 assert.equal(reopeningReference({...adjusted,objectionEnd:'2029-02-29'}).status,'dates-needed');
 assert.equal(reopeningReference({...adjusted,ordinaryConfirmed:false}).status,'verify-ordinary-branch');
 const missing={route:'no-return',assessmentDate:'2024-02-29',ordinaryConfirmed:true};
 assert.deepEqual(reopeningReference(missing),{status:'reference',date:'2030-02-28',basis:'2024-02-29',years:6});
 assert.equal(reopeningReference({...missing,route:'untouched'}).status,'restricted-self-assessment');
 assert.equal(reopeningReference({route:'unknown'}).status,'identify-assessment');
 assert.ok(procedurePlan({stage:'reopening'}).sections.includes('147'));
});

test('Sections 145 and 152 take the later of the four-year period and the objection anniversary',async()=>{
 const {assessmentPeriodReference,OBJECTION_PERIOD_DECISION}=await import('../dist/assessment-reopening.mjs');
 const filed={taxYear:2022,returnDate:'2023-08-08',confirmed:true};
 assert.equal(assessmentPeriodReference({...filed,route:'review'}).reviewEnd,'2027-12-31');
 const late=assessmentPeriodReference({...filed,route:'ordinary-objection',objectionDate:'2027-09-15'});
 assert.equal(late.objectionAnniversary,'2028-09-15');
 assert.equal(late.objectionEnd,'2028-09-15');
 const early=assessmentPeriodReference({...filed,route:'ordinary-objection',objectionDate:'2025-01-20'});
 assert.equal(early.objectionEnd,'2027-12-31');
 const leap=assessmentPeriodReference({...filed,route:'ordinary-objection',objectionDate:'2028-02-29'});
 assert.equal(leap.objectionEnd,'2029-02-28');
 assert.equal(assessmentPeriodReference({...filed,route:'ordinary-objection',objectionDate:'2027-12-31'}).objectionEnd,'2028-12-31');
 assert.match(OBJECTION_PERIOD_DECISION,/8006-14\.pdf#page=2/);
 const noReturn=assessmentPeriodReference({...filed,route:'no-return-objection',objectionDate:'2025-09-15'});
 assert.deepEqual(noReturn,{status:'reference',reviewEnd:null,objectionEnd:'2030-12-31'});
 assert.equal(assessmentPeriodReference({...filed,taxYear:2012,route:'review'}).status,'tax-year-needed');
 assert.equal(assessmentPeriodReference({...filed,route:'ordinary-objection',objectionDate:'2023-08-07'}).status,'review-chronology');
 assert.equal(assessmentPeriodReference({...filed,route:'review',confirmed:false}).status,'verify-scope');
 assert.ok(procedurePlan({stage:'assessment-periods'}).sections.includes('152'));
});

test('Section 150 counts thirty calendar days after service and carries only verified adjustments',async()=>{
 const {objectionFilingReference}=await import('../dist/assessment-reopening.mjs');
 const input={serviceDate:'2023-11-01',serviceConfirmed:true};
 assert.equal(objectionFilingReference(input).calendarReference,'2023-12-01');
 assert.equal(objectionFilingReference({...input,filingDate:'2023-12-01'}).comparison,'on');
 assert.equal(objectionFilingReference({...input,filingDate:'2023-10-31'}).comparison,'check-filing-date');
 const adjusted={...input,adjustedDate:'2024-03-01',filingDate:'2024-02-29'};
 assert.equal(objectionFilingReference(adjusted).comparison,'after');
 assert.equal(objectionFilingReference(adjusted).adjustment,'unverified');
 assert.equal(objectionFilingReference({...adjusted,adjustmentConfirmed:true}).comparison,'before');
 assert.equal(objectionFilingReference({...adjusted,adjustedDate:'2023-11-30',adjustmentConfirmed:true}).adjustment,'review-date');
 assert.equal(objectionFilingReference({...input,serviceDate:'2024-02-01'}).calendarReference,'2024-03-02');
 assert.equal(objectionFilingReference({...input,serviceDate:'2023-02-29'}).status,'service-date-needed');
 assert.equal(objectionFilingReference({...input,serviceConfirmed:false}).status,'verify-service');
});

test('Tax-ruling preparation notes include the selected fee route and evidence check',async()=>{
 const {RULING_FEE_ROUTES}=await import('../dist/ruling-fee-workspace.mjs');
 const route=RULING_FEE_ROUTES.find(item=>item.id==='notice');
 const notes=procedureNotes(procedurePlan({stage:'ruling'}),new Set(),'',null,route);
 assert.match(notes,/Fee route: Reporting an asset transfer on Form 1512/);
 assert.ok(notes.includes(route.check));
 assert.doesNotMatch(procedureNotes(procedurePlan({stage:'prepare'}),new Set(),'',null,route),/Fee route/);
});

test('Restructuring fee guidance preserves distinct notice, paid approval and voucher routes',async()=>{
 const {RULING_FEE_ROUTES}=await import('../dist/ruling-fee-workspace.mjs');
 const {SECTION_GUIDES}=await import('../dist/ordinance-content.mjs');
 const notice=RULING_FEE_ROUTES.find(({id})=>id==='notice');
 const transfer=RULING_FEE_ROUTES.find(({id})=>id==='transfer');
 const merger=RULING_FEE_ROUTES.find(({id})=>id==='merger');
 assert.match(notice.title,/assessing officer/);
 assert.ok(notice.links.some(([url])=>url==='#year-end/ruling-fee/transfer'));
 assert.match(transfer.check,/Form 1513/);
 assert.match(merger.check,/pay online or at the post office, then upload the paid voucher/);
 assert.ok(SECTION_GUIDES['104ז'].links.some(([,route])=>route==='year-end/ruling-fee/notice'));
 assert.ok(SECTION_GUIDES['103ט'].links.some(([,route])=>route==='year-end/ruling-fee/merger'));
});
test('Merger approval fee uses the reduced tier at the inclusive turnover boundary', async () => {
 const {mergerFeeTier}=await import('../dist/ruling-fee-workspace.mjs');
 const schedule={threshold:3516700,reducedFee:8790,ordinaryFee:17600,verified:true};
 assert.deepEqual(mergerFeeTier({...schedule,turnover:3516700}),{eligibleForReducedTier:true,fee:8790});
 assert.deepEqual(mergerFeeTier({...schedule,turnover:3516700.01}),{eligibleForReducedTier:false,fee:17600});
 assert.throws(()=>mergerFeeTier({...schedule,turnover:0,verified:false}),/Confirm/);
 assert.throws(()=>mergerFeeTier({...schedule,turnover:3516700.001}),/decimal places/);
 assert.throws(()=>mergerFeeTier({...schedule,turnover:0,reducedFee:17600}),/must be lower/);
});
test('A qualifying section 91 refund accrues from payment even when it precedes year-end',()=>{
 const dates={periodEnd:'2025-12-31',payment:'2025-06-12',refund:'2026-04-13'};
 assert.equal(refundAccrualPeriod(dates).start,'2025-12-31');
 assert.deepEqual(refundAccrualPeriod({...dates,route:'capital-advance'}),{start:'2025-06-12',end:'2026-04-13',basis:'capital-payment'});
 assert.equal(refundAccrualPeriod({route:'capital-advance',payment:dates.payment,refund:'2025-06-11'}),null);
 assert.equal(refundAccrualPeriod({route:'capital-advance',payment:dates.payment,refund:dates.payment}).start,dates.payment);
});

test('Section 91 excess principal uses the verified payment and return amounts',()=>{
 const amounts={paid:'12570.95',returnTax:'3000.33',verified:true};
 assert.equal(capitalAdvanceRefundPrincipal(amounts),9570.62);
 assert.equal(capitalAdvanceRefundPrincipal({...amounts,returnTax:'15000'}),0);
 assert.equal(capitalAdvanceRefundPrincipal({...amounts,returnTax:'0'}),12570.95);
 assert.equal(capitalAdvanceRefundPrincipal({...amounts,verified:false}),null);
 assert.equal(capitalAdvanceRefundPrincipal({...amounts,returnTax:''}),null);
});

test('Section 159א(d) treats only the unwarranted refund principal as debt from the return year end',()=>{
 const inputs={basis:'return',verified:true,taxYear:2025,paidPrincipal:'2500.20',allowedPrincipal:'1500.15'};
 assert.deepEqual(erroneousRefundDebt(inputs),{principal:1000.05,debtDate:'2025-12-31'});
 assert.deepEqual(erroneousRefundDebt({...inputs,allowedPrincipal:'2500.20'}),{principal:0,debtDate:null});
 for (const variation of [{basis:'capital'},{basis:'assessment'},{verified:false},{taxYear:1982},{allowedPrincipal:''},{allowedPrincipal:'2500.21'},{paidPrincipal:'2500.201'}]) {
  assert.equal(erroneousRefundDebt({...inputs,...variation}),null);
 }
});
const timedRefund = {route:'return',taxYear:2025,filing:'2026-03-31',confirmed:true,hold:'clear'};

test('The return-based payment reference selects the later of 90 days from filing and 31 July',()=>{
 const earlier=refundPaymentReference({...timedRefund,actualRefund:'2026-07-31'});
 assert.equal(earlier.first,'2026-06-29');
 assert.equal(earlier.date,'2026-07-31');
 assert.equal(earlier.comparison,'on');
 const later=refundPaymentReference({...timedRefund,filing:'2026-06-30',actualRefund:'2026-09-29'});
 assert.equal(later.date,'2026-09-28');
 assert.equal(later.comparison,'after');
});

test('The recorded outstanding-return hold ceiling runs separately from the regular comparison',()=>{
 const held={...timedRefund,hold:'other-returns',actualRefund:'2026-11-20'};
 const result=refundPaymentReference({...held,otherReturnFiling:'2026-08-22'});
 assert.equal(result.date,'2026-07-31');
 assert.equal(result.otherReturnCeiling,'2026-11-20');
 assert.equal(result.comparison,null);
 assert.equal(refundPaymentReference({...held,otherReturnFiling:'2026-07-31'}).status,'other-return-date-needed');
 assert.equal(refundPaymentReference({...held,hold:'other'}).comparison,null);
});

test('Assessment timing uses the actual payment year, clamps leap day, and checks the filing window',()=>{
 const facts={...timedRefund,route:'assessment',taxYear:2020,filing:'2024-01-31',assessment:'2024-02-29',payment:'2024-02-08'};
 const result=refundPaymentReference(facts);
 assert.equal(result.first,'2025-02-28');
 assert.equal(result.second,'2026-12-31');
 assert.equal(result.date,result.second);
 assert.equal(refundPaymentReference({...facts,assessment:'2026-03-01'}).date,'2027-03-01');
 assert.deepEqual(refundPaymentReference({...facts,filing:'2027-01-01'}),{status:'filing-window-exceeded',claimEnd:'2026-12-31'});
 assert.equal(refundPaymentReference({...facts,confirmed:false}).status,'verify-route');
});
test('Ordinary withholding assessment uses the later of the two filing-year references',async()=>{
 const {withholdingAssessmentReference:compare}=await import('../dist/assessment-reopening.mjs');
 const p={taxYear:2024,returnDate:'2025-06-20',report126:'2025-06-30',report856:'2026-01-05',dispatchDate:'2030-12-31',confirmed:true};
 assert.deepEqual(compare(p),{status:'reference',incomeEnd:'2029-12-31',withholdingEnd:'2030-12-31',lastReport:'2026-01-05',reference:'2030-12-31',later:'withholding-report',comparison:'on'});
 assert.equal(compare({...p,dispatchDate:'2031-01-01'}).comparison,'after');
 assert.equal(compare({...p,returnDate:'2027-01-01'}).later,'income-return');
 assert.equal(compare({...p,report856:''}).later,'both');
 assert.equal(compare({...p,report126:'',report856:''}).status,'dates-needed');
 assert.equal(compare({...p,dispatchDate:'2025-07-01'}).status,'review-chronology');
 assert.equal(compare({...p,taxYear:2012}).status,'tax-year-needed');
});
test('Section 168 uses separate objection and payment periods and retains confirmed adjustment evidence',async()=>{
 const {withholdingResponseReference:reference}=await import('../dist/assessment-reopening.mjs');
 const objection={event:'objection',triggerDate:'2027-05-28',actionDate:'2027-06-13',confirmed:true};
 assert.equal(reference(objection).calendarReference,'2027-06-11');
 assert.equal(reference(objection).comparison,'after');
 const rest=reference({...objection,restCalendarConfirmed:true});
 assert.equal(rest.reference,'2027-06-13');
 assert.equal(rest.comparison,'on');
 assert.deepEqual(rest.skippedLastDays.map(d=>d.reason),['Shavuot','Shabbat']);
 assert.equal(reference({...objection,restCalendarConfirmed:true,adjustedDate:'2027-06-12',adjustmentConfirmed:true}).adjustment,'review-date');
 assert.equal(reference({...objection,adjustedDate:'2027-06-20',adjustmentConfirmed:false}).reference,'2027-06-11');
 assert.equal(reference({...objection,adjustedDate:'2027-06-20',adjustmentConfirmed:true}).reference,'2027-06-20');
 for(const event of ['notice-payment','order-payment','judgment-payment']){
  assert.equal(reference({event,triggerDate:'2027-06-04',confirmed:true}).calendarReference,'2027-06-11');
 }
 assert.equal(reference({event:'judgment-payment',triggerDate:'2024-12-04',confirmed:true,restCalendarConfirmed:true}).calendarUnavailable,true);
 assert.equal(reference({...objection,confirmed:false}).status,'verify-service');
});
test('Investment filing checks use the separate Schedule E income and Schedule F turnover thresholds',async()=>{
 const {investmentFilingReview,refundFormRoute}=await import('../dist/procedure.mjs');
 const taxable=(amount,withholding='yes')=>({route:'taxable',amount,withholding});
 for(const year of [2024,2025,2026]){
  const limits=investmentFilingReview({year,interest:taxable(717000),securities:taxable(2810000)});
  assert.equal(limits.interest.status,'within');
  assert.equal(limits.securities.status,'within');
  const cases=investmentFilingReview({year,interest:taxable(717000.01),securities:taxable(2810000.01)});
  assert.equal(cases.interest.basis,'ceiling');
  assert.equal(cases.securities.basis,'ceiling');
 }
 const mixed=investmentFilingReview({year:2025,interest:{route:'exempt'},securities:taxable(1000,'no')});
 const form={year:2025,previousReturn:'no',filingDuty:'no',excludedIncome:'no'};
 assert.equal(mixed.interest.basis,'exempt');
 assert.equal(mixed.securities.basis,'withholding');
 assert.equal(refundFormRoute({...form,investmentReview:mixed}),'review-investment-exemption');
 assert.equal(refundFormRoute({...form,previousReturn:'yes',investmentReview:mixed}),'amendment');
 const unresolved=investmentFilingReview({year:2025,interest:taxable(1000,'')});
 assert.equal(refundFormRoute({...form,investmentReview:unresolved}),'check-investment-exemption');
 assert.equal(investmentFilingReview({year:2023}),null);
});
test('Filing overrides distinguish inclusive foreign thresholds, strict trust threshold and the prior-year rent rule',async()=>{
 const {filingOverrideReview,refundFormRoute}=await import('../dist/procedure.mjs');
 const flags={control:'no',joint:'no',spread:'no',authors:'no',surtax:'no',trustCreated:'no',otherDuty:'no',request:'no',
  prior:'no',foreignTreatment:'ordinary',foreignRights:'no',foreignAssets:2085999.99,foreignBanks:2085999.99,trustReceived:100000};
 const check=patch=>filingOverrideReview({year:2025,facts:{...flags,...patch}});
 const item=(result,id)=>result.checks.find(row=>row.id===id).status;
 assert.equal(check().status,'clear');
 for(const id of ['foreignAssets','foreignBanks']){
  const exact=check({[id]:2086000});
  assert.equal(exact.foreignAtBoundary,true);
  assert.equal(item(exact,id),'triggered');
  assert.equal(item(check({[id]:2086000,foreignTreatment:'special'}),id),'open');
 }
 assert.equal(item(check({trustReceived:100000.01}),'trustReceived'),'triggered');
 assert.equal(item(check({trustCreated:'yes',trustReceived:0}),'trustCreated'),'triggered');
 assert.equal(item(check({prior:'rent-only',currentRent:'yes'}),'prior'),'clear');
 assert.equal(item(check({prior:'rent-only',currentRent:'no'}),'prior'),'triggered');
 assert.equal(item(check({prior:'rent-only'}),'prior'),'open');
 assert.equal(filingOverrideReview({year:2023}),null);
 assert.equal(filingOverrideReview({year:2025}).status,'not-started');
 const form={year:2025,previousReturn:'no',filingDuty:'no',excludedIncome:'no'};
 assert.equal(refundFormRoute({...form,overrideReview:check()}),'short-form-candidate');
 assert.equal(refundFormRoute({...form,overrideReview:check({request:'yes'})}),'review-filing-override');
 assert.equal(refundFormRoute({...form,overrideReview:check({foreignRights:''})}),'check-filing-overrides');
});
test('Schedules B and D share the published amount but distinguish tax treatment and Form 135 eligibility',async()=>{
 const {otherIncomeFilingReview,refundFormRoute}=await import('../dist/procedure.mjs');
 const profile=(route,amount=375000,approvedRate)=>({route,amount,approvedRate});
 for(const year of [2024,2025,2026]){
  const result=otherIncomeFilingReview({year,rent:profile('section122-paid'),additional:profile('approved-withholding',375000,30),
   foreign:profile('advance-paid'),pension:profile('no-additional-israeli-tax')});
  assert.equal(result.status,'within');
  assert.equal(result.shortFormExcluded,true);
  assert.equal(result.categories.additional.status,'within');
  assert.equal(result.categories.foreign.status,'within');
 }
 const read=change=>otherIncomeFilingReview({year:2025,...change});
 assert.equal(read({rent:profile('section122-paid',375000.01)}).categories.rent.basis,'ceiling');
 assert.equal(read({rent:profile('zero-tax',20000)}).categories.rent.status,'open');
 assert.equal(read({additional:profile('approved-withholding',375000,29.99)}).categories.additional.status,'outside');
 assert.equal(read({foreign:profile('withholding-only',1000)}).categories.foreign.status,'open');
 assert.equal(read({foreign:profile('security-exempt',1000)}).categories.foreign.status,'open');
 const form={year:2025,previousReturn:'no',filingDuty:'no',excludedIncome:'no'};
 assert.equal(refundFormRoute({...form,otherIncomeReview:read({rent:profile('section122-paid')})}),'short-form-candidate');
 assert.equal(refundFormRoute({...form,otherIncomeReview:read({foreign:profile('other-foreign-exempt')})}),'review-foreign-income-form');
 assert.equal(refundFormRoute({...form,otherIncomeReview:read({rent:profile('section122-paid',375001)})}),'review-other-income-exemption');
 assert.equal(refundFormRoute({...form,otherIncomeReview:read({additional:profile('approved-withholding')})}),'check-other-income-exemption');
 assert.equal(otherIncomeFilingReview({year:2023}),null);
});

test('renewable electricity and leasing keep the statutory tax and combined filing ceilings separate',async()=>{
 const {renewableIncomeFilingReview,refundFormRoute}=await import('../dist/procedure.mjs');
 const election=(amount,route='exempt')=>({amount,route});
 const read=(year,sales,lease)=>renewableIncomeFilingReview({year,sales,lease});
 for(const [year,maximum,sales,lease] of [[2024,120000,27000,5600],[2025,120000,27900,5800],[2026,122833,28600,6000]]){
  const atLimits=read(year,election(sales),election(lease));
  assert.equal(atLimits.electricity.exempt,sales);
  assert.equal(atLimits.land.exempt,lease);
  assert.equal(read(year,election(1000)).electricity.tax,0);
  assert.equal(read(year,election(sales+0.01)).electricity.basis,'sales-election');
  assert.equal(read(year,election(maximum,'ten-percent')).status,'within');
  const over=read(year,election(maximum+0.01,'ten-percent'));
  assert.equal(over.status,'outside');
  assert.equal(over.electricity.taxable,maximum);
  assert.equal(over.electricity.ordinary,0.01);
  assert.equal(read(year,election(maximum-1000,'ten-percent'),election(1000.01)).aboveMaximum,true);
 }
 const rent=read(2024,undefined,election(6000)).land;
 assert.deepEqual([rent.exempt,rent.taxable,rent.rate,rent.tax],[5200,800,31,248]);
 assert.equal(read(2026,undefined,election(12000)).land.exempt,0);
 assert.equal(read(2026,undefined,election(7000,'ten-percent')).land.tax,700);
 assert.equal(read(2026,election(NaN)).status,'open');
 assert.equal(read(2023,election(1000)),null);
 const form={year:2025,previousReturn:'no',filingDuty:'no',excludedIncome:'no'};
 assert.equal(refundFormRoute({...form,renewableReview:read(2025,election(27000))}),'short-form-candidate');
 assert.equal(refundFormRoute({...form,renewableReview:read(2025,election(27900.01))}),'check-renewable-income-exemption');
 assert.equal(refundFormRoute({...form,renewableReview:read(2025,election(120000.01,'ten-percent'))}),'review-renewable-income-exemption');
});

test('renewable expenses reduce only the statutory taxable slice and preserve filing gross',async()=>{
 const {renewableIncomeFilingReview,refundFormRoute}=await import('../dist/procedure.mjs');
 const year=2025;
 const read=(lease,sales)=>renewableIncomeFilingReview({year,lease,sales});
 const form={year,previousReturn:'no',filingDuty:'no',excludedIncome:'no'};
 const lease={route:'exempt',amount:7000,expenses:1750};
 const result=read(lease);
 assert.equal(result.total,7000);
 assert.equal(result.status,'within');
 assert.deepEqual(result.land.expense,{status:'claimed',share:2400/7000,gross:2400,allocated:600,balance:1800});
 assert.equal(result.land.tax,744);
 assert.equal(result.land.leaseTaxAfterExpenses,558);
 assert.equal(refundFormRoute({...form,renewableReview:result}),'review-renewable-expense-form');
 const loss=read({...lease,expenses:8750});
 assert.equal(loss.land.expense.balance,-600);
 assert.equal(loss.land.leaseTaxAfterExpenses,null);
 const zero=read({...lease,expenses:7000});
 assert.equal(zero.land.expense.balance,0);
 assert.equal(zero.land.leaseTaxAfterExpenses,0);
 assert.equal(read({...lease,route:'ten-percent'}).land.expense,null);
 assert.equal(read({...lease,amount:5800}).land.expenseEligible,false);
 assert.equal(read({...lease,expenses:0}).expenseReview,null);
 const invalid=read({...lease,expenses:-1});
 assert.equal(refundFormRoute({...form,renewableReview:invalid}),'check-renewable-expenses');
 const sales={route:'ten-percent',amount:125000,expenses:25000};
 const electricity=read(undefined,sales);
 assert.equal(electricity.total,125000);
 assert.equal(electricity.electricity.tax,12000);
 assert.deepEqual(electricity.electricity.expense,{status:'claimed',share:0.04,gross:5000,allocated:1000,balance:4000});
 assert.equal(refundFormRoute({...form,renewableReview:electricity}),'review-renewable-income-exemption');
 assert.equal(read(undefined,{...sales,amount:120000}).electricity.expense,null);
});

test('renewable bookkeeping and VAT use their own conditions alongside annual filing',async()=>{
 const {renewableIncomeFilingReview,refundFormRoute}=await import('../dist/procedure.mjs');
 const year=2025;
 const sales={route:'ten-percent',amount:120000,withholding:'full'};
 const lease={route:'ten-percent',amount:1000,withholding:'paid-directly'};
 const vat={transactions:'qualifying-only',periodicDuty:'no',turnover:120000};
 const read=(change={})=>renewableIncomeFilingReview({year,sales,lease,vat,...change});
 const report=read();
 assert.equal(report.status,'outside');
 assert.deepEqual(report.recordkeeping,{electricity:'eligible',lease:'payment-review',vat:'eligible'});
 assert.equal(read({sales:{...sales,amount:120000.01}}).recordkeeping.electricity,'over-limit');
 assert.equal(read({lease:{...lease,amount:130000,withholding:'full'}}).recordkeeping.lease,'eligible');
 assert.equal(read({sales:{...sales,withholding:'incomplete'}}).recordkeeping.electricity,'withholding-incomplete');
 assert.equal(read({sales:{route:'exempt',amount:20000,withholding:'none-due'}}).recordkeeping.electricity,'zero-review');
 assert.equal(read({vat:{...vat,turnover:120000.01}}).recordkeeping.vat,'over-limit');
 assert.equal(read({vat:{...vat,transactions:'mixed'}}).recordkeeping.vat,'mixed');
 assert.equal(read({vat:{...vat,periodicDuty:'yes'}}).recordkeeping.vat,'existing-duty');
 assert.equal(read({vat:{...vat,periodicDuty:''}}).recordkeeping.vat,'open');
 assert.equal(read({vat:{...vat,turnover:NaN}}).recordkeeping.vat,'turnover-needed');
 const form={year,previousReturn:'no',filingDuty:'no',excludedIncome:'no'};
 const below=read({sales:{...sales,amount:30000,withholding:'incomplete'}});
 assert.equal(refundFormRoute({...form,renewableReview:below}),'short-form-candidate');
});
