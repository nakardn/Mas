import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {positionThresholds,netToGross,netPayNoticeReference,withholdingCreditReference,annualWithholdingReportReference,annualWithholdingCorrection,informationDemandCalendar} from '../dist/reporting-components.mjs';

test('Annual withholding corrections distinguish extra records, replacements, file cancellation and a filing demand',()=>{
 const evidence={transmissionVerified:true,approvalVerified:true,originalTransmitter:true,permissionVerified:true};
 const additional={route:'additional',firstFile:'uploaded'};
 assert.equal(annualWithholdingCorrection({...additional,permissionVerified:true}),'check-transmission');
 assert.equal(annualWithholdingCorrection({...additional,...evidence,firstFile:'entered'}),'data-entry-limit');
 assert.equal(annualWithholdingCorrection({...additional,transmissionVerified:true}),'request-permission');
 assert.equal(annualWithholdingCorrection({...additional,...evidence}),'transmit-as-authorized');
 const replacement={route:'replacement',...evidence};
 assert.equal(annualWithholdingCorrection({...replacement,approvalVerified:false}),'check-online-approval');
 assert.equal(annualWithholdingCorrection({...replacement,originalTransmitter:false}),'original-transmitter-needed');
 assert.equal(annualWithholdingCorrection(replacement),'transmit-as-authorized');
 assert.equal(annualWithholdingCorrection({route:'cancel-file'}),'request-file-cancellation');
 assert.equal(annualWithholdingCorrection({route:'cancel-file',permissionVerified:true}),'retransmit-as-directed');
 assert.equal(annualWithholdingCorrection({route:'withdraw-demand',permissionVerified:true}),'contact-local-office');
 assert.equal(annualWithholdingCorrection({route:'withdraw-demand',demandCancellationVerified:true}),'keep-cancellation');
});
import {calculate} from '../dist/tax.mjs';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {REPORTING_EXPLANATIONS} from '../dist/reporting-explanations.mjs';
import {REPORTING_ROUTES} from '../dist/reporting-routes.mjs';
import {FORMS,SOURCES} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
const p={year:2025,nonCapitalIncome:3e6,capitalIncome:1.5e6,currentBenefit:5e6,windowBenefit:10e6,windowYears:4,recordsVerified:true};
const n={year:2026,netTarget:13404.087,points:2.25,pensionRate:6,pensionCredit:true,recordsVerified:true,scopeVerified:true};
test('A §137 request can set a later date and a stated date before the minimum stays unresolved',()=>{
 const request={section:'137',confirmed:true,triggerDate:'2026-12-12',responseDate:'2027-01-11'};
 assert.equal(informationDemandCalendar(request).calendarDate,'2027-01-11');
 assert.equal(informationDemandCalendar(request).comparison,null);
 assert.equal(informationDemandCalendar({...request,statedDate:'2027-01-11'}).comparison,'on');
 assert.equal(informationDemandCalendar({...request,statedDate:'2027-01-20'}).comparison,'before');
 const early=informationDemandCalendar({...request,statedDate:'2027-01-10'});
 assert.equal(early.statedBeforeMinimum,true);
 assert.equal(early.comparisonDate,null);
 assert.equal(informationDemandCalendar({...request,confirmed:false}).status,'verify-demand');
});
test('A §139 residence lookback uses the notice date and the response period uses service',()=>{
 const result=informationDemandCalendar({section:'139',confirmed:true,noticeDate:'2026-05-31',triggerDate:'2026-06-02',statedDate:'2026-07-03',responseDate:'2026-07-04'});
 assert.equal(result.residenceStart,'2026-02-28');
 assert.equal(result.calendarDate,'2026-07-02');
 assert.equal(result.comparison,'after');
 assert.equal(informationDemandCalendar({section:'139',confirmed:true,noticeDate:'2026-06-03',triggerDate:'2026-06-02'}).status,'check-dates');
});
test('A §140 demand can set a date earlier than the ordinary 30 days',()=>{
 const request={section:'140',confirmed:true,triggerDate:'2026-05-01',responseDate:'2026-05-16'};
 assert.equal(informationDemandCalendar(request).comparisonDate,'2026-05-31');
 const specified=informationDemandCalendar({...request,statedDate:'2026-05-15'});
 assert.equal(specified.statedBeforeMinimum,false);
 assert.equal(specified.comparisonDate,'2026-05-15');
 assert.equal(specified.comparison,'after');
 assert.equal(informationDemandCalendar({...request,responseDate:'2026-02-30'}).status,'check-dates');
});
test('Forms 126 and 856 need both dates and proof for the revised 2025 window',()=>{
 const report={year:2025,form:'126',transmitted:'2026-07-25',approved:'2026-07-30',proofHeld:true};
 const result=annualWithholdingReportReference(report);
 assert.equal(result.statutoryDate,'2026-04-30');
 assert.equal(result.notice.extension,'2026-06-30');
 assert.equal(result.status,'within-published-window');
 assert.equal(annualWithholdingReportReference({...report,form:'856',approved:'2026-07-31'}).status,'after-published-window');
 assert.equal(annualWithholdingReportReference({...report,proofHeld:false}).status,'proof-needed');
 assert.equal(annualWithholdingReportReference({...report,approved:''}).status,'proof-needed');
 assert.throws(()=>annualWithholdingReportReference({...report,approved:'2026-07-24'}),/Approval must follow/);
});
test('2024 sanction relief and 2026 statutory reference preserve the distinct published scope',()=>{
 const report={year:2024,form:'856',transmitted:'2025-06-20',approved:'2025-07-31',proofHeld:true};
 assert.equal(annualWithholdingReportReference(report).status,'sanction-relief-window');
 assert.equal(annualWithholdingReportReference({...report,approved:'2025-06-30'}).status,'within-published-window');
 assert.equal(annualWithholdingReportReference({...report,approved:'2025-08-01'}).status,'after-published-window');
 assert.equal(annualWithholdingReportReference({...report,year:2023,transmitted:'2024-05-31',approved:'2024-06-30'}).status,'within-published-window');
 assert.deepEqual(annualWithholdingReportReference({...report,year:2026,transmitted:'2027-04-20',approved:'2027-05-01'}),{year:2026,form:'856',statutoryDate:'2027-04-30',notice:null,status:'after-statutory-reference'});
});
test('Section 165 offsets one withholding only once and only for the confirmed year',()=>{
 const p={withholdingYear:2026,selectedYear:2027,withheld:1000.11,alreadyIncluded:100.01,taxBeforeThisCredit:690.11,recordsVerified:true,recipientStatus:'ordinary',remitted:false};
 assert.deepEqual(withholdingCreditReference(p),{possibleYears:[2026,2027],selectedYear:2027,available:900.1,status:'reference',creditAgainstTax:690.11,taxRemaining:0,excess:209.99});
 assert.equal(withholdingCreditReference({...p,selectedYear:null}).status,'review-year');
 assert.equal(withholdingCreditReference({...p,recipientStatus:'unresolved'}).status,'review-recipient');
 assert.throws(()=>withholdingCreditReference({...p,selectedYear:2028}),/following year/);
 assert.throws(()=>withholdingCreditReference({...p,alreadyIncluded:1000.12}),/cannot exceed/);
 assert.throws(()=>withholdingCreditReference({...p,withheld:1000.115}),/agorot/);
});
test('Section 165 requires remittance or the accepted strict-under-50-percent exception for a controlling holder',()=>{
 const p={withholdingYear:2026,selectedYear:2026,withheld:500,alreadyIncluded:200,taxBeforeThisCredit:900,recordsVerified:true,recipientStatus:'controlling'};
 assert.equal(withholdingCreditReference(p).status,'review-remittance');
 assert.equal(withholdingCreditReference({...p,controlPercent:50,exceptionConfirmed:true}).status,'review-remittance');
 assert.equal(withholdingCreditReference({...p,controlPercent:49.99,exceptionConfirmed:false}).status,'review-remittance');
 assert.equal(withholdingCreditReference({...p,controlPercent:49.99,exceptionConfirmed:true}).taxRemaining,600);
 assert.equal(withholdingCreditReference({...p,remitted:true,controlPercent:100}).creditAgainstTax,300);
});
test('Section 141 counts from agreement formation and compares the parties separately',()=>{
 const input={agreementDate:'2026-12-18',scopeVerified:true,payerDate:'2027-01-16',recipientDate:'2027-01-17'};
 assert.deepEqual(netPayNoticeReference(input),{calendarReference:'2027-01-17',lastDayReference:null,skippedLastDays:[],payerComparison:'before',recipientComparison:'on'});
 const incomplete=netPayNoticeReference({...input,payerDate:'2026-12-17',recipientDate:''});
 assert.equal(incomplete.payerComparison,'check-filing-date');
 assert.equal(incomplete.recipientComparison,null);
 assert.throws(()=>netPayNoticeReference({...input,scopeVerified:false}),/Verify the agreement/);
 assert.throws(()=>netPayNoticeReference({...input,agreementDate:'2026-02-29'}),/valid date/);
});
test('Section 141 can use the selected last-day calendar across Shavuot and Shabbat',()=>{
 const input={agreementDate:'2027-05-12',scopeVerified:true,payerDate:'2027-06-13',recipientDate:'2027-06-14'};
 const adjusted=netPayNoticeReference({...input,useJewishCalendar:true});
 assert.equal(adjusted.calendarReference,'2027-06-11');
 assert.equal(adjusted.lastDayReference,'2027-06-13');
 assert.deepEqual(adjusted.skippedLastDays.map(day=>day.reason),['Shavuot','Shabbat']);
 assert.equal(adjusted.payerComparison,'on');
 assert.equal(adjusted.recipientComparison,'after');
 assert.equal(netPayNoticeReference(input).payerComparison,'after');
 assert.equal(netPayNoticeReference({...input,agreementDate:'2028-05-12',useJewishCalendar:true}).lastDayReference,null);
});
test('131E equality does not cross any strict numerical boundary',()=>{const r=positionThresholds(p);for(const k of ['incomeGate','annualGate','windowGate','benefitGate'])assert.equal(r[k],false);});
test('Each independent 131E branch crosses immediately above its boundary',()=>{for(const [input,output] of [['nonCapitalIncome','incomeGate'],['capitalIncome','incomeGate'],['currentBenefit','annualGate'],['windowBenefit','windowGate']]){const r=positionThresholds({...p,[input]:p[input]+.01});assert.equal(r[output],true);}assert.equal(positionThresholds({...p,currentBenefit:0,windowBenefit:10000001}).benefitGate,true);});
test('Income and advantage gates stay separate and no legal or filing decision is manufactured',()=>{const r=positionThresholds({...p,currentBenefit:6e6});assert.equal(r.incomeGate,false);assert.equal(r.benefitGate,true);for(const k of ['filingDuty','legalCorrectness','tax','deadline'])assert.equal(r[k],null);assert.equal(positionThresholds({...p,year:2026}).preparationOnly,true);});
test('Invalid year, aggregation period, classification confirmation and monetary coercions fail explicitly',()=>{for(const year of [2024,2027,'2025',undefined])assert.throws(()=>positionThresholds({...p,year}));for(const windowYears of [0,5,1.5,'4',null])assert.throws(()=>positionThresholds({...p,windowYears}));for(const recordsVerified of [false,1,'true',undefined])assert.throws(()=>positionThresholds({...p,recordsVerified}));for(const k of ['nonCapitalIncome','capitalIncome','currentBenefit','windowBenefit'])for(const v of [-1,NaN,Infinity,null,'100',1e9+1])assert.throws(()=>positionThresholds({...p,[k]:v}));});
test('Constructed net-to-gross reverses the established18000 salary case',()=>{const r=netToGross(n);assert.ok(Math.abs(r.gross-18000)<1e-6);assert.ok(Math.abs(r.net-13404.087)<1e-7);assert.ok(Math.abs(r.gross-r.net-r.incomeTax-r.national-r.health-r.pension)<1e-7);for(const k of ['finalPayroll','contractValidity','noticeDeadline'])assert.equal(r[k],null);});
test('Inverse converges across tax/insurance/pension cap boundaries without rounding intermediate values',()=>{for(const gross of [0,.01,1000,7010,7703,10060,11316.6666667,19000,25100,46690,51910,60130,100000,1000000])for(const pensionRate of [0,6,7.5])for(const pensionCredit of [false,true]){const target=calculate({salary:gross,points:2.25,pensionRate,pensionCredit}).net,r=netToGross({...n,netTarget:target,pensionRate,pensionCredit});assert.ok(Math.abs(r.gross-gross)<1e-6,`${gross}/${pensionRate}/${pensionCredit}`);assert.ok(Math.abs(r.error)<1e-7);assert.ok(r.iterations<=100);}});
test('Unsupported gross-up assumptions and out-of-range inputs are rejected',()=>{for(const k of ['recordsVerified','scopeVerified'])for(const v of [false,1,'true',null,undefined])assert.throws(()=>netToGross({...n,[k]:v}));for(const year of [2025,2027,'2026'])assert.throws(()=>netToGross({...n,year}));for(const pensionCredit of [0,1,'true',undefined])assert.throws(()=>netToGross({...n,pensionCredit}));for(const [k,max] of [['netTarget',1e6],['points',50],['pensionRate',7.5]])for(const v of [-1,NaN,Infinity,null,'1',max+.01])assert.throws(()=>netToGross({...n,[k]:v}));});
test('All38reporting and29assessment entries have scoped explanations with comprehensive flags pending',async()=>{const d=JSON.parse(await readFile(new URL('../dist/legal/ordinance.json',import.meta.url))),plan=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url)));assert.equal(Object.keys(REPORTING_EXPLANATIONS).length,32);for(const [part,count] of [['part-12',38],['part-13',29]]){const es=d.entries.filter(e=>e.partId===part);assert.equal(es.length,count);for(const e of es){assert.ok(EXPLANATIONS[e.number],e.number);const c=plan.entries.find(c=>c.id===e.id);for(const k of ['comprehensiveLegalReview','comprehensiveRegulationsReview','comprehensiveEffectiveDateReview'])assert.equal(c[k],'pending');}}for(const r of Object.values(REPORTING_ROUTES)){assert.ok(EXPLANATIONS[r.section]);assert.equal(r.checks.length,3);}});
test('Eight captured official sources retain byte hashes, actual form years and bounded read scope',async()=>{const inv=JSON.parse(await readFile(new URL('../research/reporting/sources.json',import.meta.url)));assert.equal(inv.length,8);for(const d of inv){const b=await readFile(new URL('../'+d.file,import.meta.url));assert.equal(createHash('sha256').update(b).digest('hex'),d.sha256);if(d.bytes)assert.equal(b.length,d.bytes);}assert.equal(inv.find(d=>d.file.endsWith('form1346-2025.pdf')).printedTaxYear,2025);assert.equal(inv.find(d=>d.file.endsWith('form1346-annual-legacy.pdf')).printedTaxYear,2021);assert.ok(inv.find(d=>d.file.endsWith('positions-2025.pdf')).readPages.length<54);});
test('Disclosure finder distinguishes four forms and preserves printed version warnings',()=>{assert.deepEqual(filterForms(FORMS,{goal:'reporting'}).map(f=>f.id),['1346','1345','1213','1347','1214','1301']);assert.equal(new Set(FORMS.map(f=>f.id)).size,FORMS.length);assert.match(SOURCES.positionDisclosure.url,/itc1346.*2025/);assert.match(FORMS.find(f=>f.id==='1347').description,/2023.*2016.*2026/);assert.match(REPORTING_EXPLANATIONS['145ב'].paragraphs.join(' '),/Amendment 118.*152\(b\).*60 days.*resulting assessments.*141\(b\)/);});
test('employer, occupier and supplementary notices compare the actual stated date without a 30-day minimum', () => {
 for (const section of ['136','138','142']) {
  const request = {section,confirmed:true,triggerDate:'2026-11-02',statedDate:'2026-11-12',responseDate:'2026-11-13'};
  const result = informationDemandCalendar(request);
  assert.equal(result.calendarDate,null);
  assert.equal(result.statedBeforeMinimum,false);
  assert.equal(result.comparisonDate,'2026-11-12');
  assert.equal(result.comparison,'after');
  assert.equal(informationDemandCalendar({...request,statedDate:''}).comparisonDate,null);
  assert.equal(informationDemandCalendar({...request,statedDate:'2026-11-01'}).status,'check-dates');
 }
});

test('Section 135A compares the workload notice to 15 days from receipt',()=>{
 const request={section:'135א',confirmed:true,triggerDate:'2026-12-22',statedDate:'2027-01-01'};
 const result=informationDemandCalendar({...request,responseDate:'2027-01-06'});
 assert.equal(result.calendarDate,'2027-01-06');
 assert.equal(result.comparisonDate,'2027-01-06');
 assert.equal(result.statedDate,null);
 assert.equal(result.comparison,'on');
 assert.equal(informationDemandCalendar({...request,responseDate:'2027-01-07'}).comparison,'after');
 assert.equal(informationDemandCalendar({...request,responseDate:'2026-12-21'}).status,'check-dates');
});
