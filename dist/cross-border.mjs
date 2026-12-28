import {calendarMonthsAfter,parseCalendarDate} from './service-calendar.mjs';

export const PAYMENT_TYPES=Object.freeze([
 ['01','Shares in a foreign entity','Contract and entity incorporation document'],['02','Real estate abroad','Purchase contract'],['03','Other tangible property abroad','Purchase contract and invoice'],['04','Loan to a nonresident','Loan agreement'],['05','Owner loan to a foreign entity','Loan agreement'],['06','Company repayment of loan principal','Loan agreement and accountant confirmation that payment is principal'],['07','Interest in a foreign partnership','Partnership agreement'],['08','Purchase of options','Purchase contract'],['09','Option exercise price','Purchase contract'],['10','Digital assets through a KYC trading venue','Trading-venue purchase confirmation, payer public-wallet address and transaction identifier (Tx Hash)']
].map(([code,label,evidence])=>Object.freeze({code,label,evidence})));
export const RESIDENCY_FORM='https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_itc1348.pdf';
export const RESIDENCY_YEARS=Object.freeze([[2025,365],[2024,366],[2023,365]].map(Object.freeze));

const DAY_MS=86_400_000;
function civilDay(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const parsed=new Date(value+'T00:00:00Z');
 return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value
  ? parsed.getTime()/DAY_MS:null;
}

export function residencyTravelDays(stays){
 const dates=new Set();
 const issues=[];
 const first=civilDay('2023-01-01');
 const last=civilDay('2025-12-31');
 for(const [index,[start,end]] of stays.entries()){
  const arrival=civilDay(start),departure=civilDay(end);
  if(arrival===null||departure===null||arrival>departure){
   issues.push({index,message:'Enter two valid dates in chronological order.'});
   continue;
  }
  if(departure<first||arrival>last){
   issues.push({index,message:'Include at least one date from 2023 through 2025.'});
   continue;
  }
  for(let day=Math.max(arrival,first);day<=Math.min(departure,last);day++)dates.add(day);
 }
 const counts=RESIDENCY_YEARS.map(([year,max])=>{
  const start=civilDay(year+'-01-01');
  let count=0;
  for(let offset=0;offset<max;offset++)if(dates.has(start+offset))count++;
  return count;
 });
 return {counts,issues};
}

export const MUTUAL_AGREEMENT_GUIDE='https://www.gov.il/BlobFolder/policy/professional-directives-01-2023/he/IncomeTax_IncomeTaxRepresentInfo_Professional-directives-01-23.pdf';
export const TREATY_DIRECTORY='https://www.gov.il/he/departments/dynamiccollectors/international_agreements';

export function mutualAgreementTiming({rule, noticeDate, confirmed, periodMonths, filingDate = ''}) {
 if (!confirmed || !['treaty','reasonable-time'].includes(rule)) return {status:'verify'};
 const months = rule === 'reasonable-time' ? 36 : Number(periodMonths);
 if (!Number.isInteger(months) || months <= 0) return {status:'period'};
 const reference = calendarMonthsAfter(noticeDate, months);
 if (!reference) return {status:'notice'};
 let comparison = null;
 if (filingDate) {
  if (!parseCalendarDate(filingDate)) comparison = 'invalid';
  else if (filingDate < reference) comparison = 'before';
  else comparison = filingDate === reference ? 'on' : 'after';
 }
 return {status:'reference', rule, reference, comparison};
}
export const RESIDENCY_TREATIES=Object.freeze({
 us:Object.freeze({
  name:'United States',
  article:'Article 3(1)–(2)',
  url:'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/usa_dtpa/he/international_agreements_usa_%20dtpa%20-eng.pdf',
  threshold:'Confirm dual residence under Article 3(1), including its special rule for U.S. citizens and green-card holders.',
  home:'If you maintain a permanent home in only one country, start there. If in both or neither, compare personal and economic ties. Article 3(2)(a) deems the center of vital interests of a qualifying oleh under §35 to be in Israel.',
  later:'If the center of vital interests cannot be determined, check habitual abode. If in both or neither, check citizenship. If citizenship still leaves a tie, the competent authorities settle it by mutual agreement.',
  note:'Check Article 6(3)–(4) separately. Its saving clause and exceptions can affect taxation even after applying the residence article.'
 }),
 sg:Object.freeze({
  name:'Singapore',
  article:'Article 4(1)–(2)',
  url:'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/singapor_dta_new-eng/en/international_agreements_singapor_dtpa-eng.pdf',
  threshold:'Confirm that you are a resident of both states within Article 4(1) for the period.',
  home:'If a permanent home is available only in one state, start there. If both states have one, compare personal and economic ties. If neither has one, go directly to habitual abode.',
  later:'If closer ties cannot be determined or neither state has a permanent home available, check habitual abode. If in both or neither, check nationality. If the earlier tests leave the case unresolved, the competent authorities settle it by mutual agreement.',
  note:'Check the agreement and its Multilateral Instrument changes for the relevant period.'
 })
});
export const RESIDENCY_REGULATIONS='https://olaw.org.il/takanot/takanot-6475.pdf#page=6';

export const RESIDENCY_REGULATION_CASES=[
 ['2(1)','State of Israel employee','Confirm the employment relationship with the State of Israel began while you were an Israeli resident. This paragraph specifies no five-year limit. Keep the employment contract and evidence of residence when it began.'],
 ['2(2)','Other designated public employer','Confirm the employer is listed in §1(a)(4) and the employment relationship began while you were an Israeli resident. Confirm that five years have not elapsed since you started working abroad for that same employer. Keep the employer classification, contract and overseas start record.'],
 ['3(1)','Foreign diplomat or consular official','Document regular service in an official capacity for a foreign state. The category also covers a spouse and children who live with the official. Keep accreditation and evidence of the shared residence if relevant.'],
 ['3(2)','Foreign military or United Nations service','Verify that you are a soldier in a foreign country’s military or in United Nations service. Keep official service records.'],
 ['3(3)','Arrival for IDF service','Verify that you arrived for IDF service and requested treatment as a nonresident. The rule runs until qualifying service ends. Career military service is excluded from the definition. Keep arrival, service and request records.'],
 ['3(4)','Student','Verify at least half of a study program, the first three years of the stay in Israel, and a request for treatment as a nonresident. Keep enrollment, course-load, arrival and request records.'],
 ['3(5)','Teacher, lecturer or researcher','Verify that you serve in that capacity for the higher-education or other teaching institution where you are based in Israel and are within the first three years of the stay. Keep the appointment and arrival records.'],
 ['3(6)','Religious official','Verify an invitation from an Israeli religious institution, an actual religious role for that institution, and the first three years of the stay. Keep the invitation, role description and arrival records.'],
 ['3(7)','Hospital or rehabilitation admission','Verify that you entered for inpatient treatment or became ill during your stay and that the §1(a)(2) day presumptions would not have applied without the admission period. Keep admission dates and both day counts.'],
 ['3(8)','Foreign journalist or athlete','Verify the applicable §75א definition and the first five years of the stay in Israel. Keep credentials, activity and arrival records.']
].map(([rule,label,evidence])=>Object.freeze({rule,label,evidence}));

export const RESIDENCY_CIRCULAR='https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-01-2011/he/Policy_IncomeTaxInst_hoz1-2011.pdf';
export const RESIDENCY_AMENDMENT='https://www.gov.il/BlobFolder/legalinfo/reforms-immigrants-income-tax-reduction/he/generalInformation_reforms_2184_08.pdf';

export function foreignResidenceReview(startYear,israelDays,centerOfLife){
 if(!Number.isInteger(startYear)||startYear<2007||startYear>2025)return null;
 const years=Array.from({length:4},(_,i)=>startYear+i);
 const calendarDays=years.slice(0,2).map(year=>civilDay((year+1)+'-01-01')-civilDay(year+'-01-01'));
 const abroad=calendarDays.map((max,i)=>{
  const input=String(israelDays[i]??'').trim();
  return /^\d+$/.test(input)&&Number(input)<=max?max-Number(input):null;
 });
 const checks=[
  ...abroad.map(days=>days===null?null:days>=183),
  ...years.slice(2).map((_,i)=>centerOfLife[i]==='abroad'?true:centerOfLife[i]==='israel'?false:null)
 ];
 return {years,calendarDays,abroad,checks,result:checks.includes(false)?'not-met':checks.includes(null)?'pending':'met'};
}
export function residencyDayTests(dayCounts){
 const days=RESIDENCY_YEARS.map(([,max],i)=>{
  const raw=String(dayCounts[i]??'').trim();
  return /^\d+$/.test(raw)&&Number(raw)<=max?Number(raw):null;
 });
 const [current]=days;
 const total=days.includes(null)?null:days.reduce((sum,daysInYear)=>sum+daysInYear,0);
 return {
  days,total,
  single:current===null?null:current>=183,
  combined:current!==null&&current<30?false:total===null?null:total>=425
 };
}
export const MUTUAL_AGREEMENT_MLI_SOURCES=[
 ['Tax Authority Circular 1/2022 · §17','https://www.gov.il/BlobFolder/policy/inst-itc-0122/he/IncomeTax_inst-itc-0122.pdf#page=69'],
 ['MLI text · Articles 16 and 35','https://legalinstruments.oecd.org/public/doc/358/body-text.en.html'],
 ['Israel’s deposited reservation · Article 16(5)(a)','https://www.oecd.org/content/dam/oecd/en/topics/policy-sub-issues/beps-mli/beps-mli-position-israel-instrument-deposit.pdf'],
 ['OECD matching database','https://www.oecd.org/en/data/tools/beps-mli-matching-database.html']
];
export const MUTUAL_AGREEMENT_MLI_CHECKS=[
 ['Treaty coverage','Check whether both countries listed the same treaty, and review their applicable reservations and notifications. Use the bilateral treaty and relevant protocols alongside the MLI.'],
 ['Where to submit','Israel reserved against the MLI sentence that allows filing with either competent authority. Follow the applicable bilateral article, including any residence or nationality rule and any treaty wording that already allows filing with either authority.'],
 ['When to submit','Check whether the separate three-year sentence applies. It can replace a shorter period or add a period where there was none, subject to matching and reservations. A longer treaty period can still apply. Keep the actual first notification and confirm the filing period.'],
 ['When the change takes effect','Article 35(4) generally looks at when the case was presented and the later entry into force for the two countries, with an exception for cases already ineligible under the earlier treaty. Check reservations and any later addition to the covered treaty list.']
];
export const MUTUAL_AGREEMENT_FOLLOWUP=Object.freeze({
 'more-information':{
  title:'The authority asked for more information',
  action:'Use the deadline in the request. Circular §5.4 specifies 21 working days or the period requested and allows a reasoned extension request. Keep the request, supporting material and proof of your reply.',
  reference:'§§5.4–5.5',page:9
 },
 'request-declined':{
  title:'Israel declined the request',
  action:'Keep the written decision and reasons. Check your available domestic remedies and deadlines. The circular describes notice to the other competent authority and leaves continuation to the Israeli competent authority’s discretion.',
  reference:'§§6.5–6.6, 7.4',page:10
 },
 'no-agreement':{
  title:'The procedure ended without agreement',
  action:'Keep the written outcome. Check any domestic remedies still available. Under the circular, Israel is not required to give unilateral relief if it finds that its taxation complies with Israeli law and the applicable treaty.',
  reference:'§6.10',page:10
 },
 'agreement-notice':{
  title:'I received a proposed outcome to accept or dispute',
  action:'Check the actual notice for the response deadline. The circular specifies 30 days unless the notice sets another period. Review the consequences of acceptance, including finality and steps to end any related court appeal. Disagreement or missing the response period can leave the agreement nonbinding.',
  reference:'§6.11',page:11
 },
 'implementation':{
  title:'The outcome was accepted and needs implementation',
  action:'If Israeli tax or an assessment needs to change, contact the assessment office with the decision and required calculations or amended return. Check treaty provisions on domestic time limits. Follow up with the other country on its own implementation.',
  reference:'§§6.12, 8.1–8.3',page:13
 }
});
export const MUTUAL_AGREEMENT_CHECKLIST=[
 ['Treaty and recipient authority','§§3, 5.3.2, 5.3.4','Identify the applicable treaty and amendments, tax years, mutual agreement article, articles relied on and competent authority that can accept the request.'],
 ['First notice and parallel deadlines','§§3.5–3.6, 5.3.14, 7','Keep the first notice of the disputed action and proof of when it was communicated. Check the treaty time limit, whether any domestic limitation period has expired, and the separate objection and appeal dates.'],
 ['Identity and relationships','§§5.3.1, 5.3.3','Prepare applicant and relevant entity details. Where relevant, document relationships, ownership and control for the affected years and the two preceding years. Keep identifiers in your own filing records.'],
 ['Facts, amounts and relief','§§5.3.5–5.3.13','Gather the disputed action, assessments, audit correspondence and supporting facts. Explain the treaty issue and requested relief. Record the Israeli and foreign tax in shekels and the relevant currency. Transfer-pricing cases need the additional records in §5.3.13.'],
 ['Other proceedings and decisions','§§5.3.15–5.3.18','Gather relevant domestic and foreign rulings, assessments, agreements, court documents and any other mutual agreement request, including its annexes, recipient and date.'],
 ['Statements, signatures and copies','§§5.1–5.3, 5.3.19–5.3.24','Review the information-sharing statements, commitments to update and supply records, and affidavit and representation requirements. Prepare the signed written request in Hebrew with an English translation, required annexes, and copies for the offices that apply to your case.']
];
export const COMPANY_RESIDENCE_TREATIES=Object.freeze({
 uk:{
  name:'United Kingdom',article:'Article II(1)(h)(iii), as amended by the 2019 Protocol',
  process:'The tax authorities seek agreement on treaty residence, considering the place of effective management, where the entity was incorporated or otherwise constituted, and other relevant facts.',
  pending:'Without agreement, treaty tax relief or exemptions apply only to the extent and in the manner agreed by the authorities.',
  url:'https://www.gov.uk/government/publications/israel-tax-treaties/1962-uk-israel-double-taxation-convention-as-amended-by-the-1970-and-2019-protocols-in-force'
 },
 us:{
  name:'United States',article:'Article 3(3)',
  process:'The competent authorities seek agreement on the residence question and on how the treaty applies to the entity.',
  pending:'Until a determination, the entity is generally treated as resident of neither state for treaty purposes. Article 3(3) preserves specified uses of Articles 26, 27 and 31 and certain dividend, interest and royalty payments made by the entity. Check the exact cross-references for the payment involved.',
  url:RESIDENCY_TREATIES.us.url
 }
});
export const COMPANY_RESIDENCE_FACTS=[
 ['incorporation','Was the company incorporated in Israel?'],
 ['management','Is actual control and management exercised in Israel?'],
 ['newcomer','Is the Israeli control and management exercised by a qualifying §14(a) first-time or veteran returning resident within ten years of becoming resident, or by someone acting on that person’s behalf?'],
 ['independent','Would the company be an Israeli resident even without that person’s or representative’s exercise of control and management?'],
 ['request','Has the company asked for the exception to be disapplied?']
];
export const COMPANY_RESIDENCE_OUTCOMES={
 pending:'Establish the facts for the relevant period before drawing a conclusion.',
 incorporation:'Israeli incorporation meets the domestic residence test in §1(b)(1).',
 management:'The supplied facts point to Israeli residence under the control-and-management test in §1(b)(2).',
 exception:'On the supplied facts, the newcomer exception removes this basis for residence under §1(b)(2).',
 neither:'On the supplied facts, neither of the two domestic bases for company residence is met.'
};
export function companyResidenceReview({incorporation,management,newcomer,independent,request}){
 if(incorporation==='yes')return 'incorporation';
 if(incorporation!=='no')return 'pending';
 if(management==='no')return 'neither';
 if(management!=='yes')return 'pending';
 if(newcomer==='no'||independent==='yes'||request==='yes')return 'management';
 if(newcomer==='yes'&&independent==='no'&&request==='no')return 'exception';
 return 'pending';
}
export const CROSS_BORDER_ROUTES={
 'company-residence':{
  title:'I need to check a company’s Israeli tax residence',tag:'COMPANIES / DOMESTIC RESIDENCE',section:'1',
  summary:'Section 1 provides two alternative bases for a body of persons to be an Israeli resident. Check Israeli incorporation and where the business is actually controlled and managed.',
  checks:[
   'Keep the incorporation record and identify the period and entity you are reviewing.',
   'Trace who made and implemented material business decisions and where. Keep evidence of deliberations, delegated authority and actual decisions, including significant day-to-day decisions.',
   'Where a first-time or veteran returning resident or their representative manages the company from Israel, review the ten-year condition, the company’s independent residence basis and any company request.'
  ],
  next:'Check treaty residence, reporting, and where income is sourced separately. The worksheet applies the domestic branches to facts you have already verified.',
  sources:[
   ['Income Tax Ordinance §1','./legal/income-tax-ordinance-btl.pdf#page=6'],
   ['Tax Authority Circular 4/2002 · control and management','https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-4-2002/he/Policy_IncomeTaxInst_ma4-2002.pdf'],
   ['Tax Authority 2016 supplement to Circular 4/2002','https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-04-2002/he/Policy_IncomeTaxProfessionalInst_hoz23082016_04_2002_1_acc.pdf']
  ]
 },
 'mutual-agreement':{
  title:'I need help preparing a tax treaty dispute',tag:'TREATY / MUTUAL AGREEMENT',section:'196',
  summary:'If a tax authority’s action results or could result in taxation contrary to the applicable treaty, its mutual agreement article may let you ask a designated tax authority for assistance.',
  checks:[
   'Identify the applicable treaty, affected years and disputed action. Keep the original notification and its date.',
   'Check the competent authority, the treaty’s submission period and domestic objection and appeal periods separately.',
   'Prepare your facts, tax amounts, supporting records and requested relief before approaching the competent authority.'
  ],
  next:'Use the checklist below to prepare the request. Filing a mutual agreement request does not stop the time to file an Israeli objection or appeal.',
  sources:[['Tax Authority Circular 1/2023',MUTUAL_AGREEMENT_GUIDE],['Official treaty directory',TREATY_DIRECTORY]]
 },
 residence:{
  title:'I want to check my Israeli tax-residency days',tag:'2025 / TAX RESIDENCY',section:'1',
  summary:'Israeli tax residency for an individual starts with where their life is centered. Section 1 sets two day-count tests that can create a presumption that this center is in Israel. Either the individual or the assessing officer can rebut it.',
  checks:[
   'Reconcile your Israel entry and exit dates for 2025, 2024 and 2023. Count each date spent wholly or partly in Israel once.',
   'Gather evidence of your home, family, regular work or business, economic ties and social ties. If relevant, obtain a tax-residency certificate from the other country.',
   'If you claim to be a foreign resident despite meeting a day test, review §131(a)(5ה), its exceptions, and the 2025 Form 1348 before filing.'
  ],
  next:'Check where your life is centered even if you meet neither day test. Review any special residency rules or applicable treaty separately.',
  sources:[
   ['Ordinance §1','./legal/income-tax-ordinance-btl.pdf#page=6'],
   ['Ordinance §131','./legal/income-tax-ordinance-btl.pdf#page=125'],
   ['Tax Authority Form 1348 · 2025 filing',RESIDENCY_FORM],
   ['Tax Authority · 2025 annual filing','https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals']
  ]
 },
 source:{
  title:'I work across borders or for a foreign employer',tag:'WHERE THE WORK HAPPENED',section:'4א',
  summary:'For ordinary wages, start with where you physically worked. For professional fees, start with where you performed the service. Keep tax residence and the country of the payer in separate fields in your records.',
  checks:[
   'Separate wages from professional fees. Keep the contract, payroll or invoices, and a dated record of where the work or services were performed.',
   'Where work spans countries, reconcile pay components and their actual work periods. Obtain a supported allocation for shared pay. Check the designated public-employer exception and residence when employment began.',
   'Record the country and foreign tax paid on each matched component. For the 2025 return, reconcile verified foreign salary to Form 1301 salary fields 158/172 and Form 1324 fields 403 and 458.'
  ],
  next:'Use your work-location records to check source, then check residence, treaty treatment and any foreign-tax credit separately. A foreign payment or foreign withholding alone cannot establish foreign source.',
  sources:[
   ['Ordinance §4א','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=14'],
   ['2025 Form 1324','./legal/evidence/followup-historical-worksource1324.pdf']
  ]
 },
 overseas:{title:'I work abroad',tag:'RESIDENCE ≠ LOCATION',section:'67א',summary:'An overseas assignment has several layers: residence, where salary is sourced, applicable employment rules, expenses and foreign tax.',checks:['Verify actual tax residence, employer and assignment dates; a foreign address or payroll label does not settle residence.','Check whether the work exceeded eight continuous months. The 2025 return guide phrases the threshold differently. A shorter period can qualify under the separate security approval for employees sent abroad.','Reconcile gross salary, benefits, reimbursements, permitted expenses, spouse duplicate-claim declarations, foreign tax and annual reporting.'],next:'Use the date comparison and check the current-year rules before claiming special treatment. Reconcile the overseas pay, expenses and foreign tax against your records.',sources:[['Gazette 7995 · enacted rule','https://olaw.org.il/takanot/takanot-7995.pdf#page=4'],['2018 Tax Authority payroll guide','./legal/evidence/overseas-work2018-payroll-guide.pdf#page=3'],['2025 Tax Authority return guide','./legal/evidence/deposit-annual2025.pdf#page=80']]},
 holding:{title:'I own holding-company shares',tag:'CASH ≠ ATTRIBUTED INCOME',section:'67ב',summary:'The Israeli holding-company framework has separate company, foreign-held-company, shareholder and share-sale rules.',checks:['Establish the company’s actual qualifying status/election, held-company tests, qualifying rights and holding periods.','Trace year-end undistributed profits and direct/indirect attribution separately from cash dividends, prior tax and any newcomer relief.','For a disposal, reconcile the sold share’s qualifying prior-tax cohort, no earlier dividend receipt, ownership chain, verified index adjustment and supplied sale-tax component.'],next:'The optional credit component below cannot certify eligibility or replace a full company/shareholder return. Do not duplicate 94B relief for the same profits.'},
 nonresident:{title:'I pay or represent a nonresident',tag:'WITHHOLDING ≠ FINAL TAX',section:'68א',summary:'Recipient residence, Israeli control/entitlement, representative duties, source and payment withholding are distinct questions.',checks:['Verify the recipient, actual income/source, beneficial rights, control grouping, any treaty and the complete relief sought. Exactly 25% has different roles in 68A’s control and entitlement limbs.','Check any VAT-linked representative appointment and its income-tax consequences. Tax payment powers under 68B concern the nonresident’s assets.','Choose the actual payment procedure with the bank/assessing officer. Form 2513 is a request; 2513/2 is a conditioned bank declaration for listed non-taxable payments. Neither is automatic proof of final exemption.'],next:'The ordinary official service requires supporting payment-nature evidence and an actual response. The declaration route below prepares records without granting approval or sending a form.'},
 shipping:{title:'I deal with foreign transport income',tag:'SOURCE ≠ GROSS RECEIPTS',section:'70',summary:'Shipping agreements, Israeli-loaded traffic, accepted certificates and alternative assessments need separate evidence.',checks:['Verify the operator and actual applicable agreement or approval under 70. Identify Israeli-loaded traffic and sole-transshipment facts under 71.','Obtain the accepted tax-authority certificate, accounting period and profit/depreciation ratios for 72, or the actual alternative 73 assessment and re-computation records.','For an occasional ship, obtain the stated officer decision. Air/cable/wireless businesses refer to 70–73 with changes; do not silently import the separate 74 exception.'],next:'Verify the actual treaty, certificate, percentage and depreciation records. If the assessment used §73, compare the date of a request for a §72 recalculation below.'},
 specialists:{title:'I am a foreign journalist or athlete',tag:'JOB TITLE ≠ QUALIFICATION',section:'75א',summary:'The statute defines specific activities and leaves tax, expenses and periods to the applicable regulations.',checks:['Verify residence, arrival purpose, actual journalism/press registration/foreign payer or qualifying regular sport participation at an Israeli association/club. Coaching is expressly excluded from the sport definition.','Read the complete applicable regulations and any treaty, including duration, actual allowed costs and documentary conditions.','Keep source years clear: the 2025 annual guide discusses 25% treatment; the April 2026 payroll table publishes a ₪360 daily meals ceiling. Neither establishes individual entitlement.'],next:'The section 75א worksheet traces the 25% component using verified income and expenses. Check the applicable treaty and final assessment separately.'}
};
export function overseasAssignmentReference({startedOn, endedOn}={}){
 if(!parseCalendarDate(startedOn)||!parseCalendarDate(endedOn)||endedOn<startedOn)return {status:'check-dates'};
 if(startedOn<'2019-01-01')return {status:'historical'};
 const reference=calendarMonthsAfter(startedOn,8);
 if(!reference)return {status:'check-dates'};
 const comparison=endedOn<reference?'before':endedOn===reference?'on':'after';
 return {status:'reference',reference,comparison};
}

export function shippingReassessmentReference({periodEnd, filedOn='', assessedUnder73}={}){
 if(assessedUnder73!==true)return {status:'verify-assessment'};
 const reference=calendarMonthsAfter(periodEnd,72);
 if(!reference||(filedOn!==''&&(!parseCalendarDate(filedOn)||filedOn<=periodEnd)))return {status:'check-dates'};
 const comparison=filedOn===''?null:filedOn<reference?'before':filedOn===reference?'on':'after';
 return {status:'reference',reference,comparison};
}

export function publicEmployerSource(employerListed, residentAtStart){
 if(employerListed==='no'||residentAtStart==='no')return 'ordinary';
 if(employerListed==='yes'&&residentAtStart==='yes')return 'israel';
 return 'pending';
}

export function establishmentSource(category, payerResidence, expenseLocation, employerSource='pending'){
 if(!['interest','intangibles','pension'].includes(category))return 'outside-scope';
 if(!['israel','abroad'].includes(payerResidence)||!['israel','abroad','none'].includes(expenseLocation))return 'pending';
 const override=payerResidence==='israel'&&expenseLocation==='abroad'?'foreign':
  payerResidence==='abroad'&&expenseLocation==='israel'?'israel':null;
 if(category==='pension'&&employerSource==='israel'){
  return override==='foreign'?'overlap':'israel';
 }
 if(category==='pension'&&employerSource!=='ordinary'&&override!=='israel')return 'pension-review';
 return override??(payerResidence==='israel'?'israel':'foreign');
}

export function reconcileWorkPay(total, israel, abroad){
 const cents=amount=>{
  if(typeof amount!=='string'||!/^\d{1,12}(?:\.\d{1,2})?$/.test(amount))return null;
  const [shekels,fraction='']=amount.split('.');
  return Number(shekels)*100+Number(fraction.padEnd(2,'0'));
 };
 const [totalCents,israelCents,abroadCents]=[total,israel,abroad].map(cents);
 if([totalCents,israelCents,abroadCents].includes(null))return null;
 return {totalCents,israelCents,abroadCents,remainingCents:totalCents-israelCents-abroadCents};
}

export function holdingShareCredit(p){
 if(p.year!==2026||p.recordsVerified!==true||p.singleCohortVerified!==true)throw new RangeError('Confirm the verified single-cohort 2026 scope.');
 for(const k of ['priorTax','saleTax'])if(typeof p[k]!=='number'||!Number.isFinite(p[k])||p[k]<0||p[k]>1e9)throw new RangeError('Tax components must be numbers from zero to one billion.');
 if(typeof p.indexMultiplier!=='number'||!Number.isFinite(p.indexMultiplier)||p.indexMultiplier<1||p.indexMultiplier>100)throw new RangeError('Supply a verified nondecreasing index multiplier from 1 to 100; declining-index interpretation is outside this component.');
 const adjustedPriorTax=p.priorTax*p.indexMultiplier,credit=Math.min(adjustedPriorTax,p.saleTax);
 return {year:2026,priorTax:p.priorTax,indexMultiplier:p.indexMultiplier,saleTax:p.saleTax,adjustedPriorTax,credit,unapplied:adjustedPriorTax-credit,componentBalance:p.saleTax-credit,eligibilityDetermined:false,finalAnnualTax:null,refundOrDebt:null};
}
