import {refundHoldNotes} from './refund-hold.mjs';
import {MONTHLY_EARNED_SURCHARGE_THRESHOLDS} from './tax.mjs';
import {calendarMonthsAfter, parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';
import {hasStatutoryRestCalendar, statutoryRestDay} from './holiday-reporting.mjs';
// Preparation and route classification only; no filing, legal deadline or merits decision.
export const PROCEDURE_STAGES=[
 ['unknown','I’m not sure what the document is'],['assessment','I want to review an assessment record or notice'],['assessment-periods','I need to check the officer’s assessment or objection period'],['reopening','I’m checking whether an assessment can be reopened'],['withholding','A withholding assessment under section 167'],['collection','A third-party collection notice under section 119A'],['prepare','I’m preparing a return'],['family-return','I need to file after a change in marital status'],['submitted','I submitted a return / have a receipt'],['request','I received an information or capital-statement demand'],['self','A notice based on my filed return'],['adjusted','An assessment changing my filed return'],['missing','An assessment issued because no return was filed'],['objection','I already filed an objection'],['order','A written order deciding the objection · §152(b)'],['books','A books-rejection notice · §130(c)'],['receipt-review','An unrecorded-receipt decision or reconsideration · §145ב(a)(1)'],['receipt-repeat','A repeat unrecorded-receipt decision · §145ב(a)(2)'],['refund','A refund decision or delayed refund'],['ruling','I’m considering a statutory tax ruling'],
 ['receipt-register','Failure to keep a required cash-register tape · §145ב(b)'],
 ['receipt-institution','A Director’s decision on an institution’s unrecorded receipts · §145ב(c)'],
 ['receipt-forfeiture','A decision to seize or forfeit part of a receipt · §145ב(d)']
];
export const PROCEDURE_MAP=[['Prepare','131'],['Submit','131ג'],['Assessment','145'],['Objection','150'],['Court appeal','153']];
const annual='https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals';
export const ASSESSMENT_RECORD_TYPES={
 list:{label:'Assessment list or internal record',note:'Section 148 requires the assessing officer to prepare lists showing the taxpayer’s name and address, taxable income, tax and other prescribed particulars. Complete copies of all assessment and correcting notices filed at the assessing office can constitute those lists. Obtain the notice and its delivery evidence to review service and response rights.'},
 notice:{label:'Assessment notice',note:'Section 149 calls for the notice to state taxable income, tax payable and the applicable rights under §150 or §153. It describes personal delivery or registered mail to the usual home or business address. Check the legal basis and service evidence for your case.'},
 correction:{label:'Corrected assessment notice',note:'Keep both versions. Compare the income, tax, reasons, rights and service evidence for each notice. Confirm which notice governs the disputed item and which response period applies.'},
 balance:{label:'Payment balance or filing receipt',note:'Find the underlying assessment notice. The Tax Authority explains that the balance can reflect amounts already paid or withheld, so compare the notice’s tax calculation with the payment record.'}
};
export const RECEIPT_RULE_SOURCE='https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=137';
export const RECEIPT_THRESHOLD_SOURCE='https://www.gov.il/BlobFolder/reports/state-revenues-report-2004/he/state-revenues-report_2004_Report2004_18.pdf';
const receiptMoney=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:0,maximumFractionDigits:3});
export function receiptForfeitureReview(receipt,threshold){
 if(![receipt,threshold].every(value=>/^(?:\d{1,12}(?:\.\d{1,2})?|\.\d{1,2})$/.test(value)&&Number(value)>0))return '';
 const amount=Number(receipt),limit=Number(threshold);
 const figures=`Receipt ${receiptMoney.format(amount)}. Entered threshold ${receiptMoney.format(limit)}.`;
 if(amount<limit)return `${figures} The receipt is below the entered threshold.`;
 if(amount===limit)return `${figures} The amounts are equal. The Ordinance says “above” the prescribed amount, while the Ministry’s description of the regulations says “or more.” Verify how the boundary applies to your decision.`;
 return `${figures} The receipt is above the entered threshold. Half of the full receipt is ${receiptMoney.format(amount/2)}. Check the decision, the recording requirement and the officer’s findings.`;
}
export const RECEIPT_REPEAT_EXAMPLES={
 sameYear:{
  label:'Two failures in the same tax year',
  facts:'A required receipt goes unrecorded in May 2025. The assessing officer issues a written warning in June. A second required receipt goes unrecorded in October 2025.',
  result:'The presumption that the books are unacceptable can also apply to 2023 and 2024, the two tax years before 2025.'
 },
 acrossYears:{
  label:'Two failures across consecutive tax years',
  facts:'A required receipt goes unrecorded in November 2024. The assessing officer issues a written warning in December. A second required receipt goes unrecorded in February 2025.',
  result:'The failures fall within 12 consecutive months spanning two tax years. The presumption can also apply to 2023, the year before the first tax year in that period.'
 },
 lateWarning:{
  label:'The warning comes after both failures',
  facts:'Required receipts go unrecorded in May and October 2025. The assessing officer issues the first written warning in November 2025.',
  result:'Neither failure followed the warning. These two failures do not trigger the earlier-year presumption under §145ב(a)(2)(a).'
 }
};
const routes={
 'receipt-review':{
  title:'Review a decision about an unrecorded receipt',
  position:null,
  showAssessmentMap:false,
  summary:'Under §145ב(a)(1), the assessing officer considers whether there was a sufficient reason for failing to record a receipt that the bookkeeping rules required. If the officer refuses a request to change the decision, the refusal can be appealed as if it were an order under §152(b).',
  timing:'The section gives 30 days from receipt of the initial decision to ask for reconsideration. It gives 60 days from the date the reconsideration decision was made to appeal a refusal, including a partial refusal. Verify the dates and applicable procedure for your case.',
  sections:['130','145ב','152','153','158'],
  steps:[
   'Keep the initial decision, delivery evidence and the applicable bookkeeping instructions.',
   'Gather the receipt or transaction records and the evidence for your explanation of what happened.',
   'If you requested reconsideration, keep the request, filing acknowledgement and full decision. Record when the initial decision was received and when the reconsideration decision was made.',
   'Check whether the officer also issued a repeat-failure decision or corrected assessments for earlier years.'
  ],
  link:null,
  internal:['Review the repeat-failure decision','year-end/procedure/receipt-repeat']
 },
 'receipt-repeat':{
  title:'Review a repeat unrecorded-receipt decision',
  position:null,
  showAssessmentMap:false,
  summary:'Section 145ב(a)(2) can extend a presumption that the books are unacceptable to earlier tax years, even if returns were accepted and assessments were already made. It requires at least two failures to record required receipts in one tax year or within 12 consecutive months spanning two tax years, with at least one failure after the assessing officer’s written warning. The presumption is subject to the officer accepting a sufficient reason for the failure.',
  timing:'Amendment 118 provides for an appeal as if the decision were a §152(b) order, within 60 days from the date the decision was made, or together with the appeal against assessments resulting from the nonrecording. Check which documents exist and confirm the procedure and timing that apply.',
  sections:['145ב','152','153','158'],
  steps:[
   'Gather the alleged missed receipts, dates, applicable record duty, written warning and its delivery evidence.',
   'Keep the officer’s decision on the explanation and identify the years affected by the earlier-year presumption.',
   'Keep each resulting corrected assessment and its delivery record. Match each assessment to the decision and tax year.',
   'Check whether a separate or joint appeal applies. Under §145ב(a)(2)(b), if the court upholds the decision rejecting the explanation but fully allows the assessment appeal on the officer’s finding of nonrecording, the earlier-year presumption does not apply.'
  ],
  link:'https://fs.knesset.gov.il/14/law/14_lsr_211570.pdf#page=1',
  linkLabel:'Enacted Amendment 118 · Gazette 1690',
  internal:['Review the resulting assessments','year-end/procedure/assessment']
 },
 'receipt-register':{
  title:'Review a required cash-register record',
  position:null,
  showAssessmentMap:false,
  summary:'Section 145ב(b) treats the taxpayer’s books as unacceptable if the Director’s instructions under §130 required a cash-register tape and the taxpayer failed to keep it.',
  timing:'Verify the section cited on the actual decision and how it was delivered. Subsection (b) specifies the consequence for the books and sets no separate review period.',
  sections:['130','145ב'],
  steps:[
   'Identify the bookkeeping instructions in force for the business, period and register system.',
   'Gather the register records, any equivalent records allowed by the applicable instructions, and evidence of any outage or missing period.',
   'Keep the decision and delivery evidence. If there is also an unrecorded-receipt decision or an assessment notice, record its legal basis and response period separately.'
  ],
  link:RECEIPT_RULE_SOURCE,
  linkLabel:'Income Tax Ordinance · §145ב(b)'
 },
 'receipt-institution':{
  title:'Review an institution’s unrecorded receipts',
  position:null,
  showAssessmentMap:false,
  summary:'For an institution within §130(a)(4), §145ב(c) treats its books as unacceptable after at least two failures to record required receipts within 12 consecutive months, unless the Director accepts a sufficient reason for the nonrecording.',
  timing:'If the Director rejects the reason, §145ב(c)(2) allows an appeal as if the decision were an order under §152(b), within 60 days from delivery of notice to the institution.',
  sections:['130','145ב','152','153'],
  steps:[
   'Confirm the institution falls under §130(a)(4) and identify the bookkeeping instructions that applied.',
   'List the receipt dates and required records. Gather the evidence for the institution’s explanation.',
   'Keep the Director’s decision and the evidence of when notice was delivered to the institution.'
  ],
  link:RECEIPT_RULE_SOURCE,
  linkLabel:'Income Tax Ordinance · §145ב(c)'
 },
 'receipt-forfeiture':{
  title:'Review a decision to seize or forfeit part of a receipt',
  position:null,
  showAssessmentMap:false,
  summary:'Section 145ב(d) allows the assessing officer to seize and forfeit half of an unrecorded receipt above the applicable prescribed threshold, unless the officer accepts a sufficient reason for the nonrecording. The section excludes deputy and assistant assessing officers and chief collectors from this power.',
  timing:'Section 145ב(d) allows an appeal as if the decision were an order under §152(b), within 60 days from the date the decision was made.',
  sections:['120ב','130','145ב','152','153'],
  steps:[
   'Keep the full decision, including the date it was made, the signer’s role and any inventory or acknowledgement of the funds seized.',
   'Gather the transaction records and evidence about whether recording was required and why it was missed.',
   'Verify the prescribed threshold applicable at the time, including any adjustment under §120ב. Compare the decision’s figure with half of the unrecorded receipt amount.'
  ],
  link:RECEIPT_RULE_SOURCE,
  linkLabel:'Income Tax Ordinance · §145ב(d)'
 },
 assessment:{
  title:'Review your assessment notice and its supporting records',
  position:2,
  summary:'An assessment list records the assessment at the tax office. The notice gives you the assessed figures and applicable challenge rights. Start with the document you actually have.',
  timing:'Use the actual service evidence and the legal basis of the notice. Section 149 points to §150 or §153 as applicable.',
  sections:['148','149','145','150','152','153'],
  steps:[
   'Keep the complete notice, any earlier or correcting notice, and evidence of how and when each was delivered.',
   'Match the taxpayer, tax year, notice reference and assessment basis to any filed return and its acknowledgement.',
   'Compare taxable income, assessed tax and the stated objection or appeal rights. Reconcile the separate balance with withholding, advances and other payments.',
   'Check whether the document reflects your return, changes it, was issued without a return, or follows an objection. Use that stage to verify the applicable next step.'
  ],
  link:annual,
  linkLabel:'Tax Authority guidance on assessment notices'
 },
 withholding:{title:'Use the section 167/168 withholding-assessment framework.',position:null,showAssessmentMap:false,summary:'A payer’s section 167 withholding assessment has the specific section 168 objection framework. Do not assume the ordinary section 150 thirty-day description or this route applies to every notice involving withholding, including a distinct section 173 assessment.',timing:'Section 168 states a written objection within two weeks and applies sections 150–158 with its adaptation. It also describes a seven-day payment rule for the stated assessment/order/appeal events, subject to another prescribed date. Use the worksheet for the officer’s ordinary assessment period. For the payer’s objection or payment, verify the actual notice, service, governing procedure and any applicable special rule.',sections:['164','166','167','168','173','237','238'],steps:['Keep the complete assessment, reasons, computation and delivery evidence.','Confirm that the notice relies on section 167, rather than treating every withholding dispute as the same route.','Reconcile payer reports, deduction/remittance records, certificates and the disputed payment categories.','Verify the section 168 objection requirements, applicable trigger/period and official channel; keep the completed filing acknowledgement.','Review the separate payment requirement, any actual extension or stay and the next appeal route if an order is issued.'],link:null},
 collection:{title:'Check the specific third-party collection ground.',position:null,showAssessmentMap:false,summary:'Section 119A has different grounds for collection from asset/activity recipients, controlling holders and certain officers. Check the exact subsection, debt/transfer facts, any recipient-value limit and available evidence. Company compliance responsibility alone does not establish every personal collection ground.',timing:'Section 119A(f) states 21 days from service of the collection notice for an objection to the Director, then 30 days from service of the Director’s decision for a District Court appeal. These are distinct from section 150’s ordinary assessment-objection route. Verify actual service, applicability, procedural and any operative special rules; no deadline or stay is determined here.',sections:['119א','117','195א','237','238'],steps:['Keep the complete collection notice, its legal ground, computation and service evidence.','Identify the exact 119A limb and distinguish the original taxpayer’s debt from the recipient/officer collection ground.','Organize the relevant transfer, consideration, valuation, ownership/control, payment and finality evidence, and any limb-specific defence.','Verify the Director-objection route and timing; if a Director’s decision exists, check the separate court appeal process and service.','Review collection and any actual stay or payment direction separately; a preparation note does not suspend collection.'],link:null},
 unknown:{title:'Identify the document before choosing a remedy.',position:null,summary:'Find the issuing authority, tax year, document title, legal section, service details and stated response rights. A balance, receipt and assessment are different records.',timing:'No response period is inferred from an unidentified document.',sections:['131','135','145','149'],steps:['Keep the complete document, attachments and envelope or delivery evidence.','Identify the tax system and the legal section on the notice.','Confirm whether this is a request, assessment, objection order or another decision.','Verify the applicable response and payment requirements through the relevant official channel.'],link:annual,linkLabel:'Official income-tax return guidance'},
 'assessment-periods':{title:'Compare the officer’s assessment and objection periods.',position:null,showAssessmentMap:false,summary:'An annual return, a later objection and an objection against an assessment made without a return can start different periods.',timing:'Section 145(a)(2) governs review of a filed return. Section 152(c) has two ordinary starting points and a separate no-return branch.',sections:['145','150','152','147'],steps:['Keep the complete return or objection and evidence of when it was filed.','Identify the specific type of assessment and check any applicable extension.','Review communications, agreement or order, and separately identify any deadline for you to respond.'],link:null},
 reopening:{title:'Check the assessment before requesting reopening.',position:null,showAssessmentMap:false,summary:'Section 147 gives the Director power to reopen certain assessments. Identify the kind of assessment and the applicable dates first.',timing:'The ordinary reference is one year after the later applicable review or objection period, or six years from an assessment under §145(b). Special rules can change the result.',sections:['145','147','150','152','160'],steps:['Keep the original filed return or refund claim, assessment and receipt dates.','Identify whether the assessing officer reviewed the return under §145(a)(2) or made an assessment without a return under §145(b).','For a disability exemption, keep the approval and its effective dates, and check which assessed years it covers.','Confirm the applicable procedure with the assessing office and track any objection or appeal separately.'],link:null},
 'family-return':{title:'Prepare the right filing declaration for this year.',position:0,showAssessmentMap:false,summary:'The reporting steps depend on what changed and on the year covered by the return.',timing:'Check the declaration before completing the annual return or refund claim. Verify the deadline for the return separately.',sections:['131','65','66','160'],steps:['Confirm the tax year and the marital status recorded by the Tax Authority.','Check the appropriate declaration and channel.','Keep the declaration with the return, supporting documents and completed filing acknowledgement.'],link:null},
 prepare:{title:'Verify filing duty and the correct return route.',position:0,summary:'Section 131 reporting and section 134A exemptions must be checked before treating the short refund return as appropriate. A mandatory return deadline is separate from the refund window.',timing:'Use the year-specific filing date and any applicable extension; the six-year refund framework is not a mandatory-filing extension.',sections:['131','132','133','134א','160'],steps:['Verify whether a full return is required and which year it concerns.','Gather all relevant income, withholding and relief evidence, including the required schedules.','Check the applicable filing channel, signature and current deadline or granted extension.','Complete the official process and retain the final filing acknowledgement.'],link:annual,linkLabel:'Official 2025 individual return service',internal:['Prepare the year-end checklist','year-end']},
 submitted:{title:'Keep the filing receipt and follow the assessment.',position:1,summary:'A draft, a transmission and a completed filing are not always the same event. A completed return can become self-assessment; the authority can still review it under the applicable rules.',timing:'No assessment-finality or refund-payment date is calculated from the receipt here.',sections:['131ג','144','145','159א','160א'],steps:['Retain the complete filed return, schedules and submission acknowledgement.','Check whether the chosen route required any further signature or delivery step.','Reconcile the resulting assessment notice with the return and recorded payments.','Identify and respond to any request for further information.'],link:annual,linkLabel:'Check official submission and follow-up steps'},
 request:{title:'Answer the actual information demand.',position:null,summary:'Section 135 covers demands for returns, capital statements, documents and explanations. Ordinance section 135 is not the employee refund form numbered 135.',timing:'Check the demand’s response requirement. For capital statements, compare the deadline in the demand with the 120-day calendar reference below. Other information demands have their own timing rules.',sections:['135','131ג'],steps:['Read the issuing office, legal basis, requested material and reference date.','Distinguish an annual return from a capital statement or another information request.','Verify the actual due date and extensions separately from the filing channel. The selected final order sets 1 January 2027 for individual capital-statement online filing.','Prepare the evidence and retain actual receipt/date confirmation. Rule 6 makes that confirmation necessary to complete digital wealth-report submission; the September 2026 notice says physical/scanned-inquiry submissions will not count from 1 January 2027.'],link:'https://www.gov.il/he/service/itc1219',linkLabel:'Official capital-statement service · only if that was requested'},
 self:{title:'Reconcile the self-assessment notice with your return.',position:2,summary:'Identify whether the notice reflects the return’s own figures, an arithmetic/processing change, or a different substantive assessment. The correction or challenge route depends on that distinction.',timing:'No generic objection or correction deadline is assigned to this description.',sections:['145','149','147','150'],steps:['Compare the notice with the exact filed return and schedules.','Reconcile income, deductions, credits, withholding, advances and other recorded payments.','Identify the precise error or disputed treatment and the notice’s legal basis.','Verify the appropriate correction/challenge channel and timing without assuming one request preserves every remedy.'],link:annual,linkLabel:'Official assessment follow-up information'},
 adjusted:{title:'Check the reasoned-objection route.',position:3,summary:'For the stated assessment dispute, section 150 describes a written objection setting out the grounds precisely. Section 158A provides hearing/reasons rules with its stated conditions.',timing:'Section 150(a)’s ordinary period is thirty days from service of the assessment notice. Confirm service, applicability, special rules and any granted extension; asking for extra time does not itself establish an extension.',sections:['145','149','150','151','158א','183'],steps:['Keep the assessment, reasons, calculation method and evidence of service.','Identify each disputed item and the supporting facts and documents.','Verify the correct objection period and any extension with the actual notice and governing law.','Use the prescribed official channel and retain evidence of timely filing.','Check the undisputed balance and the separate payment obligation.'],link:null},
 missing:{title:'Address the special missing-return rule.',position:3,summary:'Under section 150(b), where a section 145(b) assessment was issued without a return, ordinarily only the relevant filed return is treated as the objection, unless the stated exception is established.',timing:'The missing-return rule is not a promise of unlimited time. Verify the applicable period, any extension and the return requirement; an ordinary objection letter alone may be insufficient.',sections:['145','150','183'],steps:['Confirm that the notice is an assessment under section 145(b) for the year concerned.','Establish which return is missing and whether a stated section 150(b) exception is relevant.','Prepare the complete correct-year return and supporting material.','Verify timing and the official submission route; keep filing evidence.','Check payment obligations separately from the missing-return response.'],link:annual,linkLabel:'Official return instructions · select the correct year'},
 objection:{title:'Track the objection’s evidence and outcome.',position:3,summary:'An objection may require further material. It can end in agreement or a written order under section 152(b). Do not infer deemed acceptance merely from a period of silence.',timing:'Section 152(c) has different time conditions, including a separate no-return-assessment rule. No acceptance-by-lapse date is determined here.',sections:['150','151','152','183','184'],steps:['Keep the original objection, its filing evidence and the assessment it challenges.','Track information requests, responses, hearing records and any proposed agreement.','Identify whether a final agreement or a section 152(b) order has been issued.','Verify any asserted time-bar/deemed-acceptance position against the full applicable record and law.','Recheck undisputed payment obligations and the next remedy when an outcome arrives.'],link:null},
 order:{title:'Identify the District Court appeal route.',position:4,summary:'A person aggrieved by the section 152(b) order has the section 153 court route. It is distinct from restarting the original objection before the assessing officer.',timing:'Check the current court procedure regulations, service date, competent court and applicable directions. Section 150’s objection period is not used as a generic court countdown.',sections:['152','153','154','155','156','158','184'],steps:['Keep the complete order, reasons, assessment and service evidence.','Verify the competent court, applicable procedure, filing period, fee and security requirements.','Organize the return, objection, evidence and procedural history for the appeal.','Verify the correct court filing process and retain its acknowledgement.','Check the undisputed balance and any actual collection/stay direction separately.'],link:null},
 books:{title:'Keep the books dispute and assessment dispute separate.',position:null,summary:'For a section 130(c) books-rejection notice, section 130 provides the committee/alternative court framework. A committee challenge does not replace the assessment objection under section 150.',timing:'Section 130 has different periods for different decisions. This route concerns the stated books-rejection notice, not every refusal of a records-related request. Verify the exact provision and service.',sections:['130','146','150','153','155'],steps:['Keep the books-rejection notice, detailed reasons and delivery evidence.','Identify the exact records decision and the permitted committee or court route.','Check whether there is also an assessment requiring a separate objection.','Prepare the relevant books, instructions and evidence about the alleged defects.','Verify each applicable period and retain separate filing acknowledgements.'],link:null},
 refund:{title:'Identify the basis for the refund decision.',position:2,summary:'Section 159A covers a provisional refund based on a section 131 return. Section 160 covers a refund based on an assessment. Section 160A sets conditions for holding a refund during assessment proceedings.',timing:'Sections 159A, 160 and 160A have distinct timing and condition rules. No ninety-day guarantee or refund-appeal date is calculated here.',sections:['159א','160','160א','145'],steps:['Reconcile the filed return, assessment, tax withheld or paid, and claimed excess.','Check that required returns and evidence have been delivered through the correct process.','Find the refund decision or notice and identify the section it cites. If the authority is reclaiming a refund, identify whether the payment was based on your return or on an assessment. For a return-based refund under section 159A(d), compare the principal with the separate interest and indexation amounts.','Verify the applicable follow-up or challenge route and its timing.','Provide bank details through the official Tax Authority service for payment by bank credit.'],link:'https://www.gov.il/he/service/itc135',linkLabel:'Tax Authority Form 135 for eligible individuals exempt from annual filing'}
};
function validDate(value){return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value+'T00:00:00Z'))&&new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value;}

export function capitalStatementDeadline({demandDate='',statementDate='',noticeDue='',receiptDate=''}={}) {
 if(!parseCalendarDate(demandDate)||!parseCalendarDate(statementDate))return {status:'dates-needed'};
 const anchor=demandDate>=statementDate?demandDate:statementDate;
 const timing={serviceDate:anchor,serviceConfirmed:true};
 const {calendarReference:minimum}=serviceCalendarReference(timing,{days:120});
 if(!minimum)return {status:'dates-needed'};
 const restCalendarAvailable=hasStatutoryRestCalendar(minimum);
 const restTiming=restCalendarAvailable?serviceCalendarReference(timing,{days:120,skipLastDay:statutoryRestDay}):null;
 const adjustedMinimum=restTiming?.lastDayReference??null;
 let noticeStatus='compatible';
 if(!noticeDue)noticeStatus='missing';
 else if(!parseCalendarDate(noticeDue))noticeStatus='invalid';
 else if(noticeDue<minimum)noticeStatus='earlier';
 else if(adjustedMinimum&&noticeDue<adjustedMinimum)noticeStatus='rest-day-review';
 const noticeRestDay=noticeStatus==='compatible'?statutoryRestDay(parseCalendarDate(noticeDue)):'';
 const receiptStatus=!receiptDate?null:!parseCalendarDate(receiptDate)||receiptDate<anchor?'review-date':
   noticeStatus!=='compatible'?null:receiptDate<noticeDue?'before':receiptDate===noticeDue?'on':'after';
 return {status:'reference',anchor,anchorKind:demandDate===statementDate?'both':anchor===demandDate?'demand':'statement',
  minimum,adjustedMinimum,skippedLastDays:restTiming?.skippedLastDays??[],noticeDue,noticeStatus,noticeRestDay,receiptStatus};
}

export const CAPITAL_STATEMENT_DIGITAL_START='2027-01-01';
const CAPITAL_STATEMENT_PORTAL_LAUNCH='2025-05-05';
export const CAPITAL_STATEMENT_CHANNELS=Object.freeze({
 digital:'Full filing in the capital-statement system',
 software:'Data sent from software only',
 inquiry:'Scanned statement through the online inquiry system',
 paper:'Paper statement delivered to the tax office',
});

export function capitalStatementFilingChannel({channel='',attemptDate='',receiptDate=''}={}) {
 if(!Object.hasOwn(CAPITAL_STATEMENT_CHANNELS,channel))return {status:'choose-channel'};
 const date=attemptDate||receiptDate;
 if(!date)return {status:'date-needed'};
 if(!parseCalendarDate(date)||(receiptDate&&(!parseCalendarDate(receiptDate)||receiptDate<date)))return {status:'review-dates'};
 if(date<CAPITAL_STATEMENT_PORTAL_LAUNCH)return {status:'historical-date'};
 if(channel==='software')return {status:'software-transfer-only'};
 const mandatoryDigital=date>=CAPITAL_STATEMENT_DIGITAL_START;
 const crossesStart=!mandatoryDigital&&receiptDate>=CAPITAL_STATEMENT_DIGITAL_START;
 if(channel!=='digital'&&mandatoryDigital)return {status:'wrong-channel'};
 if(channel!=='digital'&&crossesStart)return {status:'transition-review'};
 return {status:receiptDate?'confirmation-recorded':'confirmation-needed',mandatoryDigital,crossesStart};
}

export const CAPITAL_STATEMENT_PART_D = Object.freeze([
 {key:'Safes',section:1,label:'A safe you possess or control, directly or indirectly',
  records:'Record each safe’s location. For a bank safe, gather the bank name, branch and safe number. List items you own under the appropriate asset category in the main statement.'},
 {key:'SafeProperty',section:1,label:'Property belonging to someone else in a safe you possess or control',
  records:'Prepare an attachment with the item description, the owner’s name and ID or company number, and the documented cost for each item.'},
 {key:'Authority',section:2,label:'Authority over someone else’s accounts, property or liabilities in Israel or abroad',
  records:'Include powers of attorney, guardianship, trusteeship, representation or account signing authority, including your spouse or partner’s roles. For the disclosure, prepare the description, owner’s name and ID or company number, and shekel amount. Attach the details of the property, cost and owners as requested.'},
 {key:'OtherProperty',section:3,label:'Other property belonging to someone else that you hold and have not already disclosed',
  records:'Prepare an attachment with the item description, location, owner’s name and ID or company number, and cost. Use this line for property still to be disclosed.'},
 {key:'Prior',section:4,label:'A previously filed capital statement',
  records:'Copy the date and the combined private and business net capital from the prior statement.'},
]);

export function capitalStatementPartDReview(answers = {}) {
 return CAPITAL_STATEMENT_PART_D
  .filter(({key})=>key!=='SafeProperty'||answers.Safes==='yes')
  .map(({key,section,label,records})=>({
   key,section,label,
   guidance:answers[key]==='yes' ? records : answers[key]==='no'
    ? key==='Prior' ? 'For a first statement, leave item 4 blank.' : 'You marked this item as not applicable.'
    : 'Check your records before completing this item.',
  }));
}

export const REFUND_FORM_SERVICE = 'https://www.gov.il/he/service/itc135';
export const REFUND_FORM_GUIDE = 'https://www.gov.il/he/pages/tax-return-application-guide?chapterIndex=1';
export const REFUND_SHORT_FORMS = Object.freeze({
 2020:'https://www.gov.il/BlobFolder/service/itc135/he/Service_Pages_Income_tax_annual-report-2020_135%20-%202020.pdf',
 2021:'https://www.gov.il/BlobFolder/service/annual-tax-report-2021/he/Service_Pages_Income_tax_annual-report-2021_135%20-%202021.pdf',
 2022:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2022-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2022_annual-singular-report-2022_135-2022.pdf',
 2023:'https://www.gov.il/BlobFolder/service/itc135/he/Service_Pages_Income_tax_annual-report-2023_135-2023.pdf',
 2024:'https://www.gov.il/BlobFolder/service/itc135/he/Service_Pages_Income_tax_annual-report-2024_135-2024.pdf',
 2025:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_itc135-2025.pdf'
});
export const REFUND_RETURN_SERVICES = Object.freeze({
 2020:'https://www.gov.il/he/service/annual-tax-report-2020',
 2021:'https://www.gov.il/he/service/annual-tax-report-2021',
 2022:'https://www.gov.il/he/service/reporting-and-payment-2022-annual-tax-report-for-individuals',
 2023:'https://www.gov.il/he/service/reporting-and-payment-2023-annual-tax-report-for-individuals',
 2024:'https://www.gov.il/he/service/reporting-and-payment-2024-annual-tax-report-for-individuals',
 2025:'https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals'
});

export const RETURN_DEADLINE_PUBLICATIONS = Object.freeze({
 2020:REFUND_RETURN_SERVICES[2020],
 2021:REFUND_RETURN_SERVICES[2021],
 2022:'https://t.me/s/taxes_il?before=285',
 2023:REFUND_RETURN_SERVICES[2023],
 2024:'https://www.gov.il/en/pages/sa150625-1',
 2025:REFUND_RETURN_SERVICES[2025]
});
const RETURN_GENERAL_DATES = {
 2021:['2022-05-31','2022-06-30'],
 2022:['2023-05-31','2023-06-30'],
 2023:['2024-05-31','2024-06-30'],
 2024:['2025-07-31','2025-07-31'],
 2025:['2026-05-29','2026-06-30']
};
export const COMPANY_RETURN_DEADLINES = {
 2020:{date:null,source:'https://www.gov.il/he/service/annual-report-companies-2020'},
 2021:{date:'2022-06-30',source:'https://www.gov.il/he/service/annual-report-companies-2021'},
 2022:{date:'2023-06-30',source:RETURN_DEADLINE_PUBLICATIONS[2022]},
 2023:{date:'2024-07-31',source:'https://t.me/s/taxes_il/394'},
 2024:{date:'2025-07-31',source:'https://www.gov.il/he/service/reporting-and-payment-annual-tax-report-2024-companies'},
 2025:{date:'2026-07-31',source:'https://www.gov.il/he/service/reporting-and-payment-annual-tax-report-2025-companies'}
};
export const SPECIAL_PERIOD_DEADLINE_SOURCES = [
 'https://www.btl.gov.il/Laws1/00_0086_000000.pdf#page=2',
 'https://www.gov.il/BlobFolder/policy/income-tax-inst-05-2008/he/Policy_IncomeTaxInst_hor05-2008.pdf'
];
export const ESTIMATED_RETURN_GUIDE='https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=10';
export const REPRESENTATIVE_EXTENSIONS_2025={
 notice:'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info-280426-1/he/IncomeTax_represent-info-280426-1.pdf',
 augustUpdate:'https://www.capitax.co.il/Attachments/20082026.pdf',
 septemberUpdate:'https://www.capitax.co.il/Attachments/23092026.pdf',
 novemberUpdate:'https://www.gov.il/he/pages/pa221126-1',
 procedure:'https://www.gov.il/BlobFolder/policy/inst-11-2023/he/IncomeTax_inst-11-2023.pdf',
 stages:[
  {individualDate:'2026-09-23',individualShare:10,entityDate:'2026-10-29',entityShare:10},
  {individualDate:'2026-11-30',individualShare:50,entityDate:'2026-12-31',entityShare:40},
  {individualDate:'2027-02-28',individualShare:100,entityDate:'2027-03-31',entityShare:100}
 ]
};

export function representativeQuota2025({portfolio,stage,total,submitted}={}){
 if(!['individual','entity'].includes(portfolio)||!Number.isInteger(stage)||stage<1||stage>3){
  throw new RangeError('Choose the filing group and measurement stage.');
 }
 const schedule=REPRESENTATIVE_EXTENSIONS_2025.stages[stage-1];
 return representativeQuotaAtCheckpoint({date:schedule[`${portfolio}Date`],share:schedule[`${portfolio}Share`],total,submitted});
}

export function representativeQuotaAtCheckpoint({date,share,total,submitted}={}){
 if(!validDate(date)||!Number.isInteger(share)||share<0||share>100){
  throw new RangeError('Enter the confirmed checkpoint date and a whole percentage from 0 to 100.');
 }
 if(!Number.isSafeInteger(total)||total<1||total>1e9||!Number.isSafeInteger(submitted)||submitted<0||submitted>total){
  throw new RangeError('Enter whole counts. The total must be positive and the filed count cannot exceed it.');
 }
 const minimum=Math.ceil(total*share/100);
 return {date,share,minimum,additional:Math.max(0,minimum-submitted)};
}

export function linkedCompanyExtension({fileType,companyDate,shareholderDate}={}){
 if(fileType==='other')return {status:'contact-office'};
 if(fileType!=='30')return {status:'verify-file'};
 if(!validDate(companyDate))return {status:'company-date-needed'};
 if(!validDate(shareholderDate))return {status:'personal-date-needed',companyDate};
 const comparison=shareholderDate===companyDate?'on':shareholderDate<companyDate?'before':'after';
 return {status:'compared',companyDate,shareholderDate,comparison};
}

export const PORTFOLIO_EXTENSION_CHECKS=[
 ['olderReturn','Required return missing for either of the two prior years'],
 ['fine','Unpaid administrative fine'],
 ['criminalProceeding','File in criminal proceedings'],
 ['officeBlock','Assessing office blocked the portfolio extension'],
];

export function portfolioExtensionFileReview(conditions={}){
 const blockers=PORTFOLIO_EXTENSION_CHECKS.filter(([key])=>['present','cleared-later'].includes(conditions[key]));
 if(blockers.length)return {status:'blocked-at-measurement',blockers:blockers.map(([,label])=>label)};
 if(PORTFOLIO_EXTENSION_CHECKS.some(([key])=>conditions[key]!=='clear'))return {status:'verify-measurement-record'};
 return {status:'check-recorded-extension'};
}

function estimatePaymentBalance(due,credited){
 function cents(value){
  const match=/^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(String(value));
  if(!match) return null;
  return Number(match[1]+(match[2]??'').padEnd(2,'0'));
 }
 const dueCents=cents(due), creditedCents=cents(credited);
 if(dueCents===null||dueCents<=0||creditedCents===null) return null;
 return {due:dueCents/100,credited:creditedCents/100,remaining:Math.max(0,dueCents-creditedCents)/100};
}

export function annualReturnDeadline({
 year,category,periodEnd,periodConfirmed,extensionDate='',extensionConfirmed=false,filingDate='',
 individualExtension=false,estimateFiling='',estimatePayment='',estimateTaxDue='',
 estimateDate='',estimateDateConfirmed=false,estimateDueAmount='',estimateCreditedAmount='',estimateAmountsConfirmed=false,
}={}) {
 const special=category==='special';
 const companyDates=category==='company-online'||category==='controlling-shareholder';
 if (!special && (!Number.isInteger(year) || !Object.hasOwn(RETURN_DEADLINE_PUBLICATIONS,year) || (!companyDates && !['ordinary','double-entry','online'].includes(category)))) return null;
 const statutoryDate = special
  ? periodConfirmed===true && calendarMonthsAfter(periodEnd,5)
  : `${year+1}-${category==='ordinary'?'04-30':'05-31'}`;
 if (!statutoryDate) return null;
 const generalDate = special ? null : companyDates ? COMPANY_RETURN_DEADLINES[year].date : RETURN_GENERAL_DATES[year]?.[category==='online'?1:0] ?? null;
 const earlierPublicDate = generalDate !== null && generalDate < statutoryDate;
 const extensionFloor = !generalDate || earlierPublicDate ? statutoryDate : generalDate;
 const extensionStatus = !extensionDate ? 'none'
  : !validDate(extensionDate) || extensionDate<extensionFloor ? 'review-date'
  : extensionConfirmed===true ? 'confirmed' : 'unverified';
 const referenceDate = extensionStatus==='confirmed' ? extensionDate : special ? statutoryDate : earlierPublicDate ? null : generalDate;
 const comparison = !referenceDate || !validDate(filingDate) || (special && filingDate<=periodEnd) ? null
  : filingDate<referenceDate ? 'before' : filingDate===referenceDate ? 'on' : 'after';
 const endOfPeriod = special ? periodEnd : `${year}-12-31`;
 const estimateDateStatus = !estimateDate ? null
  : !validDate(estimateDate)||estimateDate<=endOfPeriod||estimateDate>extensionDate ? 'review'
  : estimateDateConfirmed===true ? 'confirmed' : 'unverified';
 const estimateReference = estimateDateStatus==='confirmed' ? estimateDate : statutoryDate;
 const compareEstimate = date => !validDate(date) || date<=endOfPeriod ? null
  : date<estimateReference ? 'before' : date===estimateReference ? 'on' : 'after';
 const balance = estimateTaxDue==='yes'&&estimateAmountsConfirmed===true&&(!estimateDateStatus||estimateDateStatus==='confirmed')
  ? estimatePaymentBalance(estimateDueAmount,estimateCreditedAmount) : null;
 const estimate = extensionStatus==='confirmed' && individualExtension===true ? {
  referenceDate:estimateReference,
  filingComparison:compareEstimate(estimateFiling),
  taxDue:estimateTaxDue==='yes' || estimateTaxDue==='no' ? estimateTaxDue : null,
  paymentComparison:estimateTaxDue==='yes' ? compareEstimate(estimatePayment) : null,
  ...(estimateDateStatus?{dateStatus:estimateDateStatus}:{}),
  ...(balance?{balance}:{}),
 } : null;
 return {year,category,statutoryDate,generalDate,earlierPublicDate,extensionStatus,referenceDate,comparison,...(special?{periodEnd}:{}),...(estimate?{estimate}:{})};
}

export function annualReturnDeadlineNotes(result) {
 if (!result) return '';
 const {year,category,periodEnd,statutoryDate,generalDate,earlierPublicDate,referenceDate,extensionStatus,comparison,estimate}=result;
 const form=category==='company-online'?'1214':category==='controlling-shareholder'?'1301 for a controlling shareholder':'1301';
 return [
  periodEnd ? `Section 132(b)(2) return timing for the approved special period ending ${periodEnd}` : `Form ${form} timing for tax year ${year}`,
  `Statutory starting date: ${statutoryDate}`,
  periodEnd ? 'Check applicable rest-day or other adjustments to the calendar reference.' : generalDate ? `Published general date: ${generalDate}` : 'General filing date remains unverified for this year.',
  ...(earlierPublicDate?['The public date precedes the statutory starting date for this category. Verify which date applies.']:[]),
  ...(extensionStatus==='confirmed'?[`Confirmed extension date used: ${referenceDate}`]:[]),
  ...(comparison?[`The entered filing date is ${comparison} the date used for this comparison.`]:[]),
  ...(estimate?[
   `Section 133 estimated-return ${estimate.dateStatus==='confirmed'?'confirmed reference date':'statutory starting date'}: ${estimate.referenceDate}`,
   `Estimated return filing: ${estimate.filingComparison ?? 'check date'}`,
   `Payment of tax due on the estimate: ${estimate.taxDue==='no'?'no tax due as entered':estimate.paymentComparison ?? 'check tax due and payment date'}`,
   ...(estimate.balance?[
    `Tax due on estimate: ₪${estimate.balance.due.toFixed(2)}`,
    `Credited through the estimated-return reference date: ₪${estimate.balance.credited.toFixed(2)}`,
    `Uncovered estimate at the reference date: ₪${estimate.balance.remaining.toFixed(2)}`,
   ]:[]),
   ESTIMATED_RETURN_GUIDE
  ]:[]),
  ...(periodEnd ? SPECIAL_PERIOD_DEADLINE_SOURCES : [
   category==='company-online'||(category==='controlling-shareholder'&&year!==2020)
    ? COMPANY_RETURN_DEADLINES[year].source : RETURN_DEADLINE_PUBLICATIONS[year]
  ])
 ].join('\r\n');
}

export function refundClaimCalendar(filingDate, taxYear) {
 if (!validDate(filingDate)) return null;
 const filingYear = Number(filingDate.slice(0,4));
 if (filingYear < 1906 || filingYear > 9994) return null;
 const lastDay = year => `${year+6}-12-31`;
 const years = Array.from({length:6}, (_,index) => {
  const year = filingYear-6+index;
  return {year, deadline:lastDay(year)};
 });
 let claim = null;
 if (Number.isInteger(taxYear) && taxYear >= 1900 && taxYear <= 9993) {
  const deadline = lastDay(taxYear);
  const status = taxYear >= filingYear ? 'not-ended' : filingDate > deadline ? 'closed' : 'open';
  claim = {year:taxYear, deadline, status};
 }
 return {filingDate, years, claim};
}

export function refundFormRoute({year, previousReturn, filingDuty, excludedIncome, salaryReview, investmentReview, overrideReview, otherIncomeReview, renewableReview}={}) {
 if (!Object.hasOwn(REFUND_SHORT_FORMS,year)) return 'year-specific';
 if (previousReturn === 'yes') return 'amendment';
 if (previousReturn !== 'no') return 'check-prior-return';
 if (filingDuty === 'yes' || excludedIncome === 'yes') return 'review-full-return';
 if (overrideReview?.year===year&&overrideReview.status==='triggered') return 'review-filing-override';
 if (salaryReview?.year === year) {
  if([salaryReview.salaryLimit,salaryReview.spouseSalaryLimit,salaryReview.additionalTax].includes('exceeds'))return 'review-salary-thresholds';
  if(salaryReview.withholding==='no')return 'review-salary-withholding';
 }
 if (investmentReview?.year === year) {
  const statuses=[investmentReview.interest.status,investmentReview.securities.status];
  if(statuses.includes('outside'))return 'review-investment-exemption';
  if(statuses.includes('open'))return 'check-investment-exemption';
 }
 if (otherIncomeReview?.year===year) {
  if(otherIncomeReview.shortFormExcluded)return 'review-foreign-income-form';
  if(otherIncomeReview.status==='outside')return 'review-other-income-exemption';
  if(otherIncomeReview.status==='open')return 'check-other-income-exemption';
 }
 if (renewableReview?.year===year) {
  if(renewableReview.status==='outside')return 'review-renewable-income-exemption';
  if(renewableReview.status==='open')return 'check-renewable-income-exemption';
  if(renewableReview.expenseReview==='invalid')return 'check-renewable-expenses';
  if(renewableReview.expenseReview==='claimed')return 'review-renewable-expense-form';
 }
 if (overrideReview?.year===year&&overrideReview.status==='open') return 'check-filing-overrides';
 if (salaryReview?.year===year&&(salaryReview.payerEvidence?.status==='open'||salaryReview.otherConditions==='no'))return 'check-salary-filing-evidence';
 if (filingDuty === 'no' && excludedIncome === 'no') return 'short-form-candidate';
 return 'check-eligibility';
}

export const SALARY_FILING_REGULATIONS='https://www.btl.gov.il/Laws1/02_0103_100009.pdf';
const SALARY_FILING_LIMITS={
 2020:[649000,'https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/itc_itc_necuyim2021-1.pdf'],
 2021:[665000,'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/he/generalInformation_income-tax-yearly-deductions-booklet_yearly-deductions-booklet-2022.pdf'],
 2022:[700000,'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2022.pdf'],
 2023:[723000,'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/he/generalInformation_income-tax-yearly-deductions-booklet_yearly-deductions-booklet-2024.pdf'],
 2024:[723000,'https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2025.pdf'],
 2025:[723000,'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=5'],
 2026:[723000,REFUND_FORM_GUIDE]
};
function validSalaryFilingAmount(value){
 return Number.isFinite(value)&&value>=0&&value<=1e9;
}
function checkSalaryPayers(payers,salary,spouseSalary){
 if(!Array.isArray(payers)||!payers.length)return null;
 const check=(person,declared)=>{
  const rows=payers.filter(row=>row?.person===person);
  const total=rows.reduce((sum,row)=>sum+(validSalaryFilingAmount(row.amount)?Math.round(row.amount*100):0),0);
  if(rows.some(row=>row.treatment==='shortfall'))return {status:'outside',basis:'shortfall',total:total/100};
  if(!validSalaryFilingAmount(declared)||rows.some(row=>!validSalaryFilingAmount(row.amount)||row.amount<0.01)){
   return {status:'open',basis:'amounts',total:total/100};
  }
  if(total!==Math.round(declared*100))return {status:'open',basis:'reconcile',total:total/100};
  if(!rows.length)return {status:'within',total:0};
  const ordinary=rows.filter(row=>row.treatment==='section164').length;
  const resolved=rows.every(row=>['section164','maximum','coordination'].includes(row.treatment));
  if(!resolved)return {status:'open',basis:'treatment',total:total/100};
  if(rows.length>1&&ordinary!==1)return {status:'open',basis:'primary',total:total/100};
  return {status:'within',total:total/100};
 };
 const taxpayer=check('taxpayer',salary), spouse=check('spouse',spouseSalary);
 const statuses=[taxpayer.status,spouse.status];
 const unknownOwner=payers.some(row=>!['taxpayer','spouse'].includes(row?.person));
 const status=statuses.includes('outside')?'outside':unknownOwner||statuses.includes('open')?'open':'within';
 return {taxpayer,spouse,status,unknownOwner};
}
export function salaryFilingReview({year,salary,spouseSalary,taxable,spouseTaxable,withholding,otherConditions,payers}={}) {
 if (!Number.isInteger(year)||!Object.hasOwn(SALARY_FILING_LIMITS,year)) return null;
 const [salaryCeiling,source]=SALARY_FILING_LIMITS[year];
 const additionalTaxThreshold=MONTHLY_EARNED_SURCHARGE_THRESHOLDS[year]*12;
 const amount=validSalaryFilingAmount;
 const salaryStatus = value => !amount(value) ? 'open' : value>salaryCeiling ? 'exceeds' : 'within';
 const additionalTax = [taxable,spouseTaxable].some(value=>amount(value) && value>additionalTaxThreshold)
  ? 'exceeds'
  : amount(taxable) && amount(spouseTaxable) ? 'within' : 'open';
 const payerEvidence=year>=2024?checkSalaryPayers(payers,salary,spouseSalary):null;
 const withholdingStatus=withholding==='no'||payerEvidence?.status==='outside'?'no':
  payerEvidence?.status==='open'?'open':withholding==='yes'||payerEvidence?.status==='within'?'yes':'open';
 return {year,salaryCeiling,additionalTaxThreshold,source,salaryLimit:salaryStatus(salary),
  spouseSalaryLimit:salaryStatus(spouseSalary),additionalTax,
  withholding:withholdingStatus,payerEvidence,
  otherConditions:['yes','no'].includes(otherConditions)?otherConditions:'open'};
}

const INVESTMENT_FILING_SOURCES={
 2024:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2024.pdf#page=5',
 2025:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=5',
 2026:REFUND_FORM_GUIDE,
};
export function investmentFilingReview({year,interest,securities}={}){
 if(!Number.isInteger(year)||!Object.hasOwn(INVESTMENT_FILING_SOURCES,year))return null;
 const check=(profile,ceiling)=>{
  const {route,amount,withholding}=profile??{};
  if(!route)return {ceiling,status:'unselected'};
  if(route==='exempt')return {ceiling,status:'within',basis:'exempt'};
  if(route==='outside')return {ceiling,status:'outside',basis:'category'};
  if(route!=='taxable')return {ceiling,status:'open',basis:'category'};
  if(Number.isFinite(amount)&&amount>ceiling)return {ceiling,status:'outside',basis:'ceiling'};
  if(withholding==='no')return {ceiling,status:'outside',basis:'withholding'};
  if(!Number.isFinite(amount)||amount<0)return {ceiling,status:'open',basis:'amount'};
  if(withholding!=='yes')return {ceiling,status:'open',basis:'withholding'};
  return {ceiling,status:'within',basis:'taxable'};
 };
 return {year,source:INVESTMENT_FILING_SOURCES[year],interest:check(interest,717000),securities:check(securities,2810000)};
}

export function otherIncomeFilingReview({year,rent,additional,foreign,pension}={}){
 if(!Number.isInteger(year)||!Object.hasOwn(INVESTMENT_FILING_SOURCES,year))return null;
 const ceiling=375000;
 const check=({route,amount,approvedRate}={},eligible=[],review=[])=>{
  if(!route)return {status:'unselected'};
  if(Number.isFinite(amount)&&amount>ceiling)return {status:'outside',basis:'ceiling'};
  if(route==='outside')return {status:'outside',basis:'route'};
  if(review.includes(route))return {status:'open',basis:route};
  if(!eligible.includes(route))return {status:'open',basis:'route'};
  if(!Number.isFinite(amount)||amount<0)return {status:'open',basis:'amount'};
  if(route==='approved-withholding'){
   if(!Number.isFinite(approvedRate)||approvedRate<0||approvedRate>100)return {status:'open',basis:'approved-rate'};
   if(approvedRate<30)return {status:'outside',basis:'approved-rate'};
  }
  return {status:'within',basis:route};
 };
 const categories={
  rent:check(rent,['section122-paid'],['zero-tax']),
  additional:check(additional,['maximum-withholding','approved-withholding','eligible-exempt','verified-mix']),
  foreign:check(foreign,['advance-paid','other-foreign-exempt'],['withholding-only','security-exempt']),
  pension:check(pension,['no-additional-israeli-tax']),
 };
 const statuses=Object.values(categories).map(row=>row.status);
 const status=statuses.includes('outside')?'outside':statuses.includes('open')?'open':'within';
 const shortFormExcluded=[foreign?.route,pension?.route].some(route=>route&&route!=='unknown');
 return {year,ceiling,source:INVESTMENT_FILING_SOURCES[year],categories,status,shortFormExcluded};
}

const RENEWABLE_LIMITS={
 2024:{maximum:120000,electricity:27000,lease:5600,source:'legal/evidence/recreation-return-guide2024.pdf#page=44'},
 2025:{maximum:120000,electricity:27900,lease:5800,source:'legal/evidence/deposit-annual2025.pdf#page=44'},
 2026:{maximum:122833,electricity:28600,lease:6000,source:'legal/evidence/followup-renewable-notice.pdf#page=3'},
};

export function renewableIncomeFilingReview({year,sales,lease,vat}={}){
 if(!Number.isInteger(year)||!Object.hasOwn(RENEWABLE_LIMITS,year))return null;
 const limits=RENEWABLE_LIMITS[year];
 const check=(profile,category)=>{
  const {route,amount,expenses}=profile??{};
  if(!route)return {status:'unselected'};
  if(route==='outside')return {status:'outside',basis:'conditions'};
  if(!['exempt','ten-percent'].includes(route))return {status:'open',basis:'conditions'};
  if(!Number.isFinite(amount)||amount<=0||amount>1000000000)return {status:'open',basis:'amount'};
  const gross=Math.round(amount*100);
  const maximum=limits.maximum*100;
  const exemption=limits[category]*100;
  if(route==='exempt'&&category==='electricity'&&gross>exemption){
   return {status:'open',basis:'sales-election',gross};
  }
  const exempt=route==='exempt'?Math.max(0,Math.min(gross,2*exemption-gross)):0;
  const ordinary=category==='electricity'?Math.max(0,gross-maximum):0;
  const taxable=gross-exempt-ordinary;
  const rate=route==='ten-percent'?10:category==='lease'?31:0;
  const expenseBase=category==='electricity'?ordinary:rate===31?taxable:0;
  const expenseEligible=expenseBase>0;
  let expense=null;
  if(expenseEligible&&expenses!==undefined){
   if(!Number.isFinite(expenses)||expenses<0||expenses>1000000000){
    expense={status:'invalid'};
   }else{
    const cents=Math.round(expenses*100);
    // Round the apportioned amount to an agora without a floating-point product.
    const dividend=BigInt(cents)*BigInt(expenseBase);
    const allocated=Number((dividend*2n+BigInt(gross))/(BigInt(gross)*2n));
    expense={status:cents>0?'claimed':'zero',share:expenseBase/gross,gross:expenseBase/100,
     allocated:allocated/100,balance:(expenseBase-allocated)/100};
   }
  }
  const tax=Math.round(taxable*rate/100)/100;
  const leaseAfterExpenses=category==='lease'&&expense?.status==='claimed';
  return {status:'within',gross,exempt:exempt/100,taxable:taxable/100,rate,tax,ordinary:ordinary/100,
   expenseEligible,expense,leaseTaxAfterExpenses:leaseAfterExpenses&&expense.balance>=0?
    Math.round(expense.balance*rate)/100:null};
 };
 const electricity=check(sales,'electricity'), land=check(lease,'lease');
 const books=(row,withholding,hasElectricityCeiling)=>{
  if(row.status!=='within')return row.status;
  if(hasElectricityCeiling&&row.gross>limits.maximum*100)return 'over-limit';
  if(withholding==='full')return 'eligible';
  if(withholding==='incomplete')return 'withholding-incomplete';
  if(withholding==='paid-directly')return 'payment-review';
  if(withholding==='none-due')return 'zero-review';
  return 'open';
 };
 const vatRelief=()=>{
  const {transactions,periodicDuty,turnover}=vat??{};
  if(!transactions)return 'unselected';
  if(transactions==='mixed')return 'mixed';
  if(periodicDuty==='yes')return 'existing-duty';
  if(transactions!=='qualifying-only')return 'open';
  if(!Number.isFinite(turnover)||turnover<0.01||turnover>1000000000)return 'turnover-needed';
  if(Math.round(turnover*100)>limits.maximum*100)return 'over-limit';
  return periodicDuty==='no'?'eligible':'open';
 };
 const rows=[electricity,land];
 const total=rows.reduce((sum,row)=>sum+(row.gross??0),0);
 const aboveMaximum=total>limits.maximum*100;
 const status=aboveMaximum||rows.some(row=>row.status==='outside')?'outside':
  rows.some(row=>row.status==='open')?'open':total>0?'within':'unselected';
 const expenses=rows.map(row=>row.expense?.status);
 const expenseReview=expenses.includes('invalid')?'invalid':expenses.includes('claimed')?'claimed':null;
 const recordkeeping={
  electricity:books(electricity,sales?.withholding,true),
  lease:books(land,lease?.withholding,false),
  vat:vatRelief(),
 };
 return {year,limits,electricity,land,status,total:total/100,aboveMaximum,expenseReview,recordkeeping};
}

export const FILING_OVERRIDE_QUESTIONS=[
 ['control','Controlling shareholder under §32(9)','3(a)(1)'],
 ['joint','Spouse income included and no separate calculation allowed under §66','3(a)(2)'],
 ['spread','Approved forward spreading of a retirement or death grant or a pension lump sum','3(a)(3)'],
 ['authors','Authors’ fees as defined in the applicable withholding order','3(a)(4)'],
 ['surtax','Additional tax owed by either spouse under §121ב','3(a)(8)'],
 ['trustCreated','The resident taxpayer created a trust this year','5א'],
 ['otherDuty','A verified reporting duty outside §131(a)(1)–(5)','5ב'],
 ['request','The assessing officer required this return','6'],
];

export function filingOverrideReview({year,facts={}}={}){
 if(!Number.isInteger(year)||!Object.hasOwn(INVESTMENT_FILING_SOURCES,year))return null;
 const foreignCeiling=2086000, trustCeiling=100000;
 const yesNo=value=>value==='yes'?'triggered':value==='no'?'clear':'open';
 const threshold=(value,ceiling,inclusive)=>{
  if(!Number.isFinite(value)||value<0)return 'open';
  return (inclusive?value>=ceiling:value>ceiling)?'triggered':'clear';
 };
 const checks=FILING_OVERRIDE_QUESTIONS.map(([id,label,rule])=>({id,label,rule,status:yesNo(facts[id])}));
 let prior=yesNo(facts.prior);
 if(facts.prior==='rent-only')prior=facts.currentRent==='yes'?'clear':facts.currentRent==='no'?'triggered':'open';
 checks.push({id:'prior',label:'Independent duty to file last year',rule:'3(a)(5) and 3(b)',status:prior});
 const foreign=(id,label,rule,status)=>{
  const special=facts.foreignTreatment!=='ordinary';
  checks.push({id,label,rule,status:special&&status==='triggered'?'open':status});
 };
 foreign('foreignRights','Specified interest in a foreign entity','3(a)(6)(a)',yesNo(facts.foreignRights));
 foreign('foreignAssets','Other foreign assets','3(a)(6)(b)',threshold(facts.foreignAssets,foreignCeiling,true));
 foreign('foreignBanks','Combined foreign bank balance on one day','3(a)(7)',threshold(facts.foreignBanks,foreignCeiling,true));
 checks.push({id:'trustReceived',label:'Money or value received from a trust',rule:'5א',status:threshold(facts.trustReceived,trustCeiling,false)});
 const started=Object.values(facts).some(value=>typeof value==='number'?Number.isFinite(value):Boolean(value));
 const status=!started?'not-started':checks.some(item=>item.status==='triggered')?'triggered':checks.some(item=>item.status==='open')?'open':'clear';
 const foreignAtBoundary=[facts.foreignAssets,facts.foreignBanks].includes(foreignCeiling);
 return {year,checks,status,foreignCeiling,trustCeiling,foreignAtBoundary,source:INVESTMENT_FILING_SOURCES[year].replace('#page=5','#page=6')};
}

export function procedurePlan({tax='income',stage='unknown',recordedDate='',dateVerified=false}={}){
 if(!['income','estate','vat','unknown'].includes(tax)||!PROCEDURE_STAGES.some(([id])=>id===stage))throw new RangeError('Unknown procedural route');
 if(typeof recordedDate!=='string'||typeof dateVerified!=='boolean'||(recordedDate&&(!validDate(recordedDate)||!dateVerified)))throw new RangeError('A recorded date must be valid and explicitly verified');
 const common={tax,stage,recordedDate:recordedDate||null,dateBasis:'user-recorded; not computed or legally validated',calculatesDeadline:false,filesAnything:false};
 if(tax==='unknown')return {...common,title:'Identify the tax system first.',position:null,summary:'Income tax, VAT and real-estate taxes have different assessment and review systems. Read the issuing authority and legal basis before applying an ordinance route.',timing:'No legal period or remedy has been assigned.',sections:[],steps:['Identify the issuing authority and tax law.','Keep the complete document and service evidence.','Verify its stated remedy, channel and time requirement.'],link:null};
 if(stage==='ruling')return {...common,title:'Prepare a complete statutory ruling request.',position:null,summary:'The chapter distinguishes a ruling from an ordinary answer, an agreed ruling from a non-agreed one, and income-tax timing from VAT/real-estate timing. A request is not automatically a granted ruling.',timing:tax==='income'?'Section 158D(a) sets the relevant income-tax return-deadline condition for a request before or after the transaction. Verify the actual applicable deadline.':'Section 158D(b) requires the stated VAT/real-estate ruling request before the transaction. Do not import the income-tax after-transaction route.',sections:['158ב','158ג','158ד','158ה','158ו'],steps:['Identify the tax law, transaction and precise question.','Describe the whole sequence if this action is one step in a larger transaction. Gather material facts and supporting documents, including draft contracts where appropriate.','Include related prior requests and responses, and attach any power of attorney required for your representative. Check what identification the Authority needs before it can issue a ruling.','Verify request timing, any applicable fee and the official route.','Read conditions, agreed/non-agreed status and withdrawal restrictions before proceeding.'],link:'https://www.gov.il/he/service/preliminary-taxation-decisions',linkLabel:'Official preliminary tax-ruling service',greenLane:{
  url:'https://www.gov.il/he/service/pre-ruling-green-lane-tax',
  guidance:'Check whether the Tax Authority lists a dedicated form for your exact transaction. Review its criteria, declarations, commitments and required attachments. The public can apply, while online submission through the Green Lane system is reserved for registered representatives.'
 }};
 if(tax!=='income')return {...common,title:tax==='estate'?'Use the real-estate-tax route.':'Use the VAT route.',position:null,summary:'This is outside the income-tax assessment workflow. An income-tax objection rule or form must not be copied to this notice.',timing:'Verify the relevant tax law and service; no ordinance objection period is assigned.',sections:[],steps:['Keep the notice and service evidence.','Identify the correct tax-specific assessment or review process.','Verify its actual filing, response and payment requirements.'],link:tax==='estate'?'https://www.gov.il/he/service/request-correction-real-estate-tax':'https://www.gov.il/he/departments/topics/value_added_tax/govil-landing-page',linkLabel:'Relevant official tax-system guidance'};
 const route=routes[stage];return {...common,...route,steps:[...route.steps],sections:[...route.sections]};
}
export function rulingTimingReview(tax,transaction,returnTiming){
 if(tax==='vat'||tax==='estate'){
  if(transaction==='completed')return 'The supplied facts do not meet the pre-transaction requirement in §158ד(b).';
  if(transaction==='planned')return 'Under §158ד(b), submit before carrying out the transaction. Check the requirements of the specific route.';
  return 'Establish whether the transaction has already occurred. Section 158ד(b) requires filing before it occurs.';
 }
 if(returnTiming==='at-or-after')return 'The supplied timing does not meet §158ד(a), which requires filing before the applicable return deadline.';
 if(returnTiming==='before'&&(transaction==='planned'||transaction==='completed'))return 'The supplied timing meets this part of §158ד(a). Check any separate prior-approval requirement and the procedure for your request.';
 return 'Confirm the applicable §132 or §133 return deadline and whether the request will be submitted before it. Section 158ד(a) permits a request before or after the transaction, subject to that deadline.';
}

export function rulingCalendarReview(tax, requestDate, referenceDate) {
 if (!['income', 'vat', 'estate'].includes(tax)) return '';
 const income = tax === 'income';
 const event = income ? 'the applicable return deadline' : 'the transaction';
 const section = income ? '§158ד(a)' : '§158ד(b)';
 if (!validDate(requestDate) || !validDate(referenceDate)) {
  return 'Enter both complete calendar dates to compare them.';
 }
 const evidence = `Request ${requestDate}. ${income ? 'Return deadline' : 'Transaction'} ${referenceDate}.`;
 if (requestDate === referenceDate) {
  return `${evidence} Same day. Check the actual time of submission and ${event} under ${section}.`;
 }
 if (requestDate > referenceDate) {
  return `${evidence} The request date is after ${event} and does not meet the timing condition in ${section}.`;
 }
 return `${evidence} The request date is before ${event} and meets this date comparison under ${section}. Verify the applicable procedure and any separate approval requirement.`;
}

export const RULING_RESPONSES=Object.freeze({
 pending:['Request awaiting a decision','Keep the submitted request and any demand for additional information. Under §158ד(f), withdrawing before a decision requires the Director’s approval. Section 158ג(d) requires a reasonable opportunity to present arguments before a ruling is issued.'],
 agreed:['Ruling by agreement','Section 158ג(e) provides no appeal from an agreed ruling. Under §158ו(b), follow its conditions unless the transaction did not take place, the relevant income was not received, or the relevant expense was not incurred, as applicable.'],
 nonagreed:['Ruling without agreement','Section 158ג(e) allows a challenge as part of the applicable challenge or appeal against the assessment. Keep the ruling and any assessment, and check the governing tax law and response period.'],
 other:['Refusal or ordinary answer from the assessing officer','Section 158ג(b) allows the Director to refuse a ruling or direct the assessing officer to answer outside the statutory ruling process. Check the actual document and its legal basis before choosing a response.'],
 changed:['Facts or circumstances changed after a ruling','Under §158ו(a), the Director may withdraw a ruling if required information or documents were omitted, the relevant circumstances changed, or information supplied was false, incorrect or misleading. Keep the original ruling and a record of what changed.']
});
export function procedureNotes(plan,checked=new Set(),rulingTiming='',rulingResponse=null,rulingFee=null,assessmentRecord=null,receiptExample=null,forfeitureReview='',refundHoldInput=null,refundClaimTiming='',refundFormReview=''){
 return ['MAS · procedural preparation notes',plan.title,'','This is preparation, not an objection, appeal, return or legal deadline determination.',plan.summary,'Timing: '+plan.timing,...(plan.tax==='income'&&plan.stage==='assessment'&&assessmentRecord?['Record reviewed: '+assessmentRecord.label,assessmentRecord.note]:[]),...(plan.tax==='income'&&plan.stage==='receipt-repeat'&&receiptExample?['Illustrative example: '+receiptExample.label,receiptExample.facts,receiptExample.result,'Ordinance text: '+RECEIPT_RULE_SOURCE]:[]),...(plan.tax==='income'&&plan.stage==='receipt-forfeiture'&&forfeitureReview?['Amount check using the entered threshold: '+forfeitureReview,'Threshold background: '+RECEIPT_THRESHOLD_SOURCE]:[]),...(plan.tax==='income'&&plan.stage==='refund'?refundHoldNotes(refundHoldInput):[]),...(plan.tax==='income'&&plan.stage==='refund'&&refundClaimTiming?['Ordinary §160(a) filing window: '+refundClaimTiming,'Refund application: '+REFUND_FORM_SERVICE]:[]),...(plan.tax==='income'&&plan.stage==='refund'&&refundFormReview?['Refund filing route: '+refundFormReview,'Check the official instructions: '+REFUND_FORM_GUIDE]:[]),...(rulingTiming?['Timing check on supplied facts: '+rulingTiming]:[]),...(plan.stage==='ruling'&&rulingResponse?['Ruling status: '+rulingResponse[0],rulingResponse[1]]:[]),plan.recordedDate?'User-recorded verified date: '+plan.recordedDate+' (not calculated or validated by MAS).':'No verified date recorded.','',...plan.steps.map((s,i)=>`${checked.has(i)?'[prepared]':'[ ]'} ${s}`),'',...(plan.stage==='ruling'&&rulingFee?['Fee route: '+rulingFee.label,rulingFee.check,'']:[]),'Relevant ordinance sections: '+(plan.sections.join(', ')||'No income-tax route assigned'),...(plan.link?['Official guidance: '+plan.link]:[]),...(plan.greenLane?['Green Lane: '+plan.greenLane.guidance,plan.greenLane.url]:[]),'','The actual document, governing law, service, extensions and filing requirements must be checked.'].join('\r\n');
}
