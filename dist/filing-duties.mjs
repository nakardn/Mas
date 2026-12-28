// Document preparation: recorded facts never become an official filing or authority decision.
import {serviceCalendarReference} from './service-calendar.mjs';

const noticeAmendment='https://www.gov.il/BlobFolder/legalinfo/standards_law/he/laws_standards-law_law1892.pdf';
const sameDayNoticeFrom='2003-07-01';
const startAndChangeNoticeFrom='1978-08-22';
const locationNoticeFrom='1980-01-31';
const priorNoticeRule='https://fs.knesset.gov.il/9/law/9_lsr_208778.pdf';
const locationAmendment='https://fs.knesset.gov.il/%5C9%5Claw%5C9_lsr_208783.PDF';
export const FILING_DUTY_SOURCES = {
 businessLaw:'legal/income-tax-ordinance-btl.pdf#page=128',
 noticeAmendment,
 signingLaw:'legal/income-tax-ordinance-btl.pdf#page=135',
 form5329:'legal/evidence/filing-form5329.pdf#page=1',
 form2550:'legal/evidence/followup-procedure-business-closure-form2550.pdf#page=1',
 closureLaw:'legal/income-tax-ordinance-btl.pdf#page=129',
 closureCalendar:'https://www.btl.gov.il/Laws1/00_0086_000000.pdf#page=2',
 closing:'https://www.gov.il/he/service/itc2550',
 closingVat:'https://www.gov.il/he/service/vat-18',
 closingInsurance:'https://www.btl.gov.il/Insurance/National%20Insurance/type_list/Self_Employed/Pages/close.aspx',
 return2025:'legal/evidence/filing-form1301-2025.pdf#page=5',
 combinedOpening:'legal/evidence/filing-combined-opening2024.pdf#page=1',
 startupGuide:'https://www.gov.il/he/pages/income-tax-guide-open-business',
 opening:'https://www.gov.il/he/service/itc5329',
 corporateOpening:'https://www.gov.il/he/service/itc4436',
 address:'https://www.gov.il/he/service/update-addresses',
 exemptOpening:'https://www.gov.il/he/service/request-open-exempt-dealer-via-internet'
};
export const FILING_DUTY_ROUTES = {
 business:{section:'134',title:'Business starts & changes',intro:'A new business, a new profession, another location, a move or a change of activity can require its own written notice.'},
 closure:{section:'135 / 164',title:'Closing an individual business or withholding file',intro:'Prepare Form 2550, check the response period if the form was sent to you, and keep each agency’s closure record.'},
 preparer:{section:'143',title:'Paid help with a document',intro:'Anyone helping another person prepare an Ordinance document for payment must declare that help on the document.'},
 signing:{section:'144',title:'Signing & authority',intro:'Review the actual document and who signs. Paid preparation, authority to act and knowledge of the contents are separate questions.'}
};
export const BUSINESS_EVENTS = {
 'business-start':'Opening a business', 'profession-start':'Starting a profession',
 'additional-location':'Adding a place of business', move:'Moving the business or profession',
 'activity-change':'Changing the business or profession type'
};
const states=['yes','no','unknown'];
const state=(p,k)=>{if(!states.includes(p[k]))throw new RangeError('Choose recorded, missing or unknown for '+k+'.');return p[k];};
const text=(v,k)=>{if(v===undefined)return '';if(typeof v!=='string'||v.length>160)throw new RangeError('Use a text reference of at most 160 characters for '+k+'.');return v.trim();};
function date(v,k){if(v===''||v===undefined)return null;if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||v<'1900-01-01'||v>'2100-12-31'||!Number.isFinite(Date.parse(v+'T00:00:00Z'))||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v)throw new RangeError('Use a real date between 1900 and 2100 for '+k+'.');return v;}
const item=(id,title,value,next)=>({id,title,state:value==='yes'?'recorded':value==='no'?'missing':'unknown',next});
const note=(id,title,value,next)=>({id,title,state:value?'recorded':'missing',next});
function finish(route,inputs,items,extra={}){
 return {route,section:FILING_DUTY_ROUTES[route].section,inputs:structuredClone(inputs),items,
 recordedItems:items.filter(x=>x.state==='recorded').length,openItems:items.filter(x=>x.state!=='recorded').length,
 officialSubmission:false,compliance:null,filingDuty:null,operativeDeadline:null,authorityValidated:null,signatureValidated:null,
 ...extra};
}
function businessNoticeTiming({event,eventDate,receiptDate}, datesVerified) {
 if (!eventDate) return {status:'event-date-needed'};
 const beginning=['additional-location','move'].includes(event)?locationNoticeFrom:startAndChangeNoticeFrom;
 if (eventDate < beginning) return {status:'historical-review'};
 const historical = eventDate < sameDayNoticeFrom;
 const {calendarReference:reference, comparison} = serviceCalendarReference(
  {serviceDate:eventDate, serviceConfirmed:true, filingDate:datesVerified ? receiptDate : ''},
  {days:historical ? 90 : 0, allowFilingBeforeTrigger:true},
 );
 if (historical && reference >= sameDayNoticeFrom) return {status:'transition-review', reference};
 const daysFromReference = datesVerified
  ? (Date.parse(receiptDate) - Date.parse(reference)) / 86_400_000
  : null;
 return {status:'reference', basis:historical?'former-90-days':'event-date', reference, comparison, daysFromReference};
}
export function prepareBusinessNotice(p={}){
 if(!Object.hasOwn(BUSINESS_EVENTS,p.event))throw new RangeError('Choose one of the five section 134 event branches.');
 if(!['individual','company','unknown'].includes(p.person))throw new RangeError('Identify the individual/company route or leave it unknown.');
 if(!['unknown','office','5329','4436','address','exempt-opening'].includes(p.channel))throw new RangeError('Choose an actual submission route or leave it unknown.');
 const inputs={event:p.event,person:p.person,eventDate:date(p.eventDate,'event'),receiptDate:date(p.receiptDate,'receipt'),
  before:text(p.before,'before'),after:text(p.after,'after'),office:text(p.office,'office'),document:text(p.document,'document'),receipt:text(p.receipt,'receipt'),channel:p.channel};
 for(const k of ['officeVerified','writtenNotice','routeVerified','submissionEvidence'])inputs[k]=state(p,k);
 const start=['business-start','profession-start'].includes(inputs.event),location=['move','additional-location'].includes(inputs.event);
 const historicalNotice=inputs.eventDate!==null&&inputs.eventDate<sameDayNoticeFrom;
 const dateGuidance=historicalNotice?'Check the applicable historical version and any transition rules.':start?'Confirm when ordinary income-producing activity began. The Tax Authority’s startup guide explains how it identifies the date.':'Confirm the actual change date.';
 const items=[note('event-date','Actual start or change date',inputs.eventDate,dateGuidance),
  note('change-record',start?'New activity and actual business location':'Before / after activity and location',inputs.after&&(start||inputs.before),'Keep the activity description, actual place and evidence of this particular change in the official notice.'),
  item('office','Competent assessing office',inputs.officeVerified==='yes'&&inputs.office?'yes':inputs.officeVerified==='unknown'?'unknown':'no','Verify the assessing officer with jurisdiction over where the business is located or the profession is carried on.'),
  item('written-notice','Written notice and its retained version',inputs.writtenNotice==='yes'&&inputs.document?'yes':inputs.writtenNotice==='unknown'?'unknown':'no','Prepare and keep the actual written notice, its date and supporting record. An annual return or a MAS download does not itself send this notice.'),
  item('channel','Actual route and case-specific requirements',inputs.routeVerified==='yes'&&inputs.channel!=='unknown'&&inputs.person!=='unknown'?'yes':inputs.routeVerified==='unknown'?'unknown':'no','Check the current official service for this person and event, including required attachments and destination.'),
  item('receipt','Submission record for this notice',inputs.submissionEvidence==='yes'&&inputs.receipt&&inputs.receiptDate?'yes':inputs.submissionEvidence==='unknown'?'unknown':'no','Keep the actual submitted version and official acknowledgment or delivery evidence. MAS does not authenticate receipt or decide legal service.')];
 const services=[];
 if(start&&inputs.person!=='company')services.push({title:'Form 5329 for individuals',url:FILING_DUTY_SOURCES.opening,note:'Check the required attachments and filing channel. The printed 120-day information demand is under section 135.'});
 if(start&&inputs.person!=='individual')services.push({title:'Form 4436 for entities',url:FILING_DUTY_SOURCES.corporateOpening,note:'Check the entity-specific documents and channel. The online option for eligible private or business entities is through a representative connected to the Tax Authority’s processing service. Retain the file-opening letter and the written notice record.'});
 if(location)services.push({title:'Tax Authority business-address update service',url:FILING_DUTY_SOURCES.address,note:inputs.event==='additional-location'?'Ask the assessing office how to record the additional location while keeping the existing one. Include both addresses in the written notice.':'Check whether the address update covers all particulars of the move. The listed supporting documents include a lease or ownership contract.'});
 if(start&&inputs.person==='individual')services.push({title:'Combined opening route for an eligible VAT-exempt dealer',url:FILING_DUTY_SOURCES.exemptOpening,note:'Eligibility is separate. This route can open VAT and income-tax files and pass information to National Insurance when needed; verify the resulting files rather than assuming all registrations were completed.'});
 const routeWarnings=[];
 if(inputs.channel==='address'&&!location)routeWarnings.push('An address update alone does not describe a business start or activity-type change. Verify the appropriate written-notice route with the assessing office.');
 if(inputs.channel==='exempt-opening'&&(!start||inputs.person!=='individual'))routeWarnings.push('The individual eligible-exempt-dealer opening route does not establish a company or change-notice route.');
 if(inputs.channel==='5329'&&inputs.person==='company')routeWarnings.push('Do not apply the individual5329 service to a company without verifying the proper company registration route.');
 if(inputs.channel==='4436'&&(!start||inputs.person==='individual'))routeWarnings.push('Form 4436 opens an entity file. Check the route for this individual or change event with the assessing office.');
 for(const warning of routeWarnings)items.push({id:'route-warning-'+items.length,title:'Submission-route mismatch to review',state:'missing',next:warning});
 const chronology=!inputs.eventDate||!inputs.receiptDate?'insufficient-dates':inputs.receiptDate<inputs.eventDate?'receipt-before-event':inputs.receiptDate===inputs.eventDate?'same-calendar-date':'receipt-after-event';
 const noticeDatesVerified=p.noticeDatesVerified===true&&routeWarnings.length===0&&
  ['office','written-notice','channel','receipt'].every(id=>items.find(x=>x.id===id).state==='recorded');
 const timing=businessNoticeTiming(inputs,noticeDatesVerified);
 const draft=['טיוטת הכנה בלבד — אינה הודעה שהוגשה ואינה טופס רשמי',
  'אל: פקיד השומה המוסמך [יש לאמת ולמלא פרטים מלאים במסמך הרשמי]',
  'הנדון: הודעה לפי סעיף134 לפקודת מס הכנסה',
  'סוג האירוע: '+BUSINESS_EVENTS[inputs.event], 'תאריך ההתחלה / השינוי: '+(inputs.eventDate??'[לא תועד]'),
  'לפני השינוי (כינוי בלבד): '+(inputs.before||'[יש להשלים ככל שרלוונטי]'),
  'לאחר השינוי / הפעילות והמקום החדשים (כינוי בלבד): '+(inputs.after||'[יש להשלים]'),
  '[להשלים פרטי זיהוי, כתובת עסק מלאה, תיאור מדויק, מסמכים וחתימה במסלול הרשמי; אין להזין אותם כאן]',
  '[אם ניתן סיוע בתשלום, לבדוק הצהרת המסייע על המסמך לפי143; לבדוק הרשאה ותוכן לפי144]',
  'טיוטה זו דורשת עריכה ובדיקה ואינה אישור עמידה בחובה.'].join('\n');
 return finish('business',inputs,items,{statutoryEventReference:inputs.eventDate,chronology,historicalNotice,timing,noticeDatesVerified,services,routeWarnings,draft,
  rule:historicalNotice?(timing.status==='reference'?'The former rule used 90 days from the event. The linked filing services reflect current procedures.':'Check the applicable historical version and any transition rule. The linked filing services reflect current procedures.'):'Under the current rule, give written notice to the competent assessing officer no later than the start/change date. Check any special directions that apply to the event.',
  sources:[FILING_DUTY_SOURCES.businessLaw,FILING_DUTY_SOURCES.noticeAmendment,
   ...(historicalNotice?[priorNoticeRule,locationAmendment]:[]),
   FILING_DUTY_SOURCES.startupGuide,FILING_DUTY_SOURCES.form5329,...services.map(s=>s.url)]});
}
export const CLOSURE_FILES = {
 income:'Income-tax file',
 withholding:'Withholding file',
 vat:'VAT registration',
 insurance:'National Insurance self-employed file'
};
export const CLOSURE_STATES = {
 unknown:'Check whether this applies',
 open:'Open · request still to send',
 sent:'Request sent · waiting for confirmation',
 confirmed:'Closure confirmed',
 'not-applicable':'Does not apply'
};
export function prepareBusinessClosure(p={}){
 const {request}=p;
 if(!['unknown','apply','demand'].includes(request))throw new RangeError('Choose how you received or obtained Form 2550.');
 const inputs={request,stopDate:date(p.stopDate,'cessation')};
 if(request==='demand'){
  inputs.receivedDate=date(p.receivedDate,'demand receipt');
  inputs.responseDate=date(p.responseDate,'completed response');
  inputs.receiptVerified=p.receiptVerified===true;
 }
 const items=[note('cessation','Actual cessation date',inputs.stopDate,'Keep the records that establish when this activity stopped. If a withholding file is involved, Form 2550 separately asks about the last covered payments.')];
 const next={
  unknown:'Verify whether this file applies and check its current status.',
  open:'Use the official service and retain the submitted request.',
  sent:'Keep your submission receipt and look for the closure decision and recorded effective date.',
  confirmed:'Keep the official closure record and check its effective date.',
  'not-applicable':'Marked as not applicable in your records.'
 };
 for(const [key,label] of Object.entries(CLOSURE_FILES)){
  const status=p[key];
  if(!Object.hasOwn(CLOSURE_STATES,status))throw new RangeError('Choose a status for '+label+'.');
  inputs[key]=status;
  if(status!=='not-applicable'){
   items.push(item(key,label,status==='confirmed'?'yes':status==='open'?'no':'unknown',next[status]));
  }
 }
 const demandTiming=request==='demand'?serviceCalendarReference({
  serviceDate:inputs.receivedDate,filingDate:inputs.responseDate||'',serviceConfirmed:inputs.receiptVerified
 },{days:14}):null;
 if(request==='demand'){
  items.push(item('response','Signed response and submission evidence',demandTiming.status==='reference'&&demandTiming.comparison&&
   demandTiming.comparison!=='check-filing-date'?'yes':'no','Keep the actual demand, proof of receipt and acknowledgement for the response.'));
 }
 const services=[
  {title:'Tax Authority · close an individual income-tax or withholding file',url:FILING_DUTY_SOURCES.closing,
   note:'Use Form 2550. Keep the assessing office’s closure notification and check any outstanding return, withholding or advance-payment obligations.'},
  {title:'Tax Authority · close VAT registration',url:FILING_DUTY_SOURCES.closingVat,
   note:'The VAT service describes Form 18 and the online option for eligible exempt dealers or representatives.'},
  {title:'National Insurance · close self-employed registration',url:FILING_DUTY_SOURCES.closingInsurance,
   note:'Report the end of self-employment promptly using the multi-year report. National Insurance handles closure independently.'}
 ];
 return finish('closure',inputs,items,{demandTiming,services,
  rule:'The 14-day reference starts when you receive a §135 demand that states this period. A person initiating the closure request uses Form 2550 without using their cessation date to start that count.',
  sources:[FILING_DUTY_SOURCES.closureLaw,FILING_DUTY_SOURCES.form2550,FILING_DUTY_SOURCES.closureCalendar,...services.map(s=>s.url)]
 });
}

export function preparePaidAssistance(p={}){
 const inputs={document:text(p.document,'document'),helper:text(p.helper,'helper')};
 for(const k of ['paid','declaration','helperDetails','versionRetained'])inputs[k]=state(p,k);
 const items=[note('document','Exact document and version',inputs.document,'Identify the actual return, notice, form or other Ordinance document.'),
  item('payment','Payment for help established',inputs.paid==='unknown'?'unknown':'yes','Resolve whether help was supplied for payment. Do not replace an unknown payment arrangement with an unpaid assumption.')];
 if(inputs.paid==='yes'){
  items.push(item('declaration','Paid helper’s declaration on that document',inputs.declaration,'The helper must declare the paid assistance on the actual document. A fee invoice, separate MAS worksheet or taxpayer signature does not stand in for that declaration.'),
   item('helper-details','Actual helper and required form particulars',inputs.helperDetails==='yes'&&inputs.helper?'yes':inputs.helperDetails==='unknown'?'unknown':'no','Identify the actual paid helper. Use the document’s prescribed declaration and particulars; 143 is not limited to licensed representatives.'));
 }else if(inputs.paid==='unknown')items.push({id:'payment-unresolved',title:'Paid-assistance branch unresolved',state:'unknown',next:'If assistance was paid, check the helper’s declaration on the actual document. No declaration exemption is established while payment is unknown.'});
 items.push(item('retained','Prepared / declared version retained',inputs.versionRetained,'Retain the version actually reviewed and, where applicable, declared by the helper. Check any later change again.'));
 return finish('preparer',inputs,items,{paidAssistanceBranch:inputs.paid,helperDeclaration:inputs.paid==='yes'?'required-on-actual-document':inputs.paid==='no'?'paid-condition-not-reported':'unresolved',
  rule:'Section 143 covers paid help with an Ordinance return, notice, form or other document. It does not by itself authorize representation or remove the signer’s separate responsibilities.',
  sources:[FILING_DUTY_SOURCES.signingLaw,FILING_DUTY_SOURCES.return2025]});
}
export function prepareSigning(p={}){
 if(!['self','both-spouses','registered-spouse-only','representative','unknown'].includes(p.signer))throw new RangeError('Choose the actual signing arrangement or leave it unknown.');
 const inputs={document:text(p.document,'document'),signer:p.signer,authorityRecord:text(p.authorityRecord,'authority record')};
 for(const k of ['contentsReviewed','versionRetained','authority','spouseAuthority'])inputs[k]=state(p,k);
 const items=[note('document','Exact document and attachments',inputs.document,'Identify the actual return, statement or form and the attachments covered by it.'),
  item('contents','Contents reviewed by the actual signer',inputs.contentsReviewed,'A signer is treated as knowing every matter in the document. Review the actual contents and resolve errors before using the official signing route.'),
  item('retained','Signed / reviewed version and changes retained',inputs.versionRetained,'Keep the actual version, attachments, signature/submission evidence and any later correction.')];
 let spouseRule=false;
 if(inputs.signer==='unknown')items.push({id:'signer',title:'Actual signer unresolved',state:'unknown',next:'Identify who signs and in whose name the document is given.'});
 if(inputs.signer==='representative')items.push(item('authority','Actual authority for acting in another person’s name',inputs.authority==='yes'&&inputs.authorityRecord?'yes':inputs.authority==='unknown'?'unknown':'no','Establish the actual authority and official representation requirements. Payment for preparation alone does not grant authority to sign or submit.'));
 if(inputs.signer==='registered-spouse-only'){
  spouseRule=true;
  items.push(item('spouse-authority','Other spouse’s actual power of attorney',inputs.spouseAuthority==='yes'&&inputs.authorityRecord?'yes':inputs.spouseAuthority==='unknown'?'unknown':'no','Under 144(b), the registered spouse signing alone is treated as declaring possession of the other spouse’s power of attorney to sign in their name. Verify and retain the actual authorization; MAS does not create it.'));
 }
 return finish('signing',inputs,items,{spouseRule,
  rule:'Under 144(a), an apparently attributable document is treated as given by or with the person’s authority unless the contrary is proved; a signer is treated as knowing its contents. MAS does not decide the presumption or whether it has been rebutted.',
  spouseExplanation:spouseRule?'Registered spouse alone: 144(b) treats the signer as declaring possession of the other spouse’s power of attorney. This is not MAS granting or validating that power.':null,
  sources:[FILING_DUTY_SOURCES.signingLaw,FILING_DUTY_SOURCES.return2025]});
}
const safe=v=>{const s=String(v??'Not determined');return /^\s*[=+\-@\t\r]/.test(s)?"'"+s:s;};
export function filingDutiesCSV(r){
 if(!r||!Object.hasOwn(FILING_DUTY_ROUTES,r.route))throw new TypeError('Prepare a document route before exporting.');
 const rows=[['MAS preparation only','No official notice, declaration, signature, authority validation or compliance decision'],['Section',r.section],['Route',FILING_DUTY_ROUTES[r.route].title],['Rule',r.rule],['Recorded items',r.recordedItems],['Open items',r.openItems],
  ...Object.entries(r.inputs).map(([k,v])=>['Input '+k,v]),...r.items.map(x=>[x.title,x.state,x.next]),
  ['Operative deadline',r.operativeDeadline],['Compliance',r.compliance],['Official submission',r.officialSubmission],['Signature validated',r.signatureValidated],['Authority validated',r.authorityValidated],
  ...(r.statutoryEventReference?[['User-supplied event-date reference',r.statutoryEventReference],['Entered-date chronology only',r.chronology]]:[]),
  ...(r.timing?[['Date evidence verified',r.noticeDatesVerified],['Calendar status',r.timing.status],['Calendar basis',r.timing.basis],['Calendar reference',r.timing.reference],['Notice against reference',r.timing.comparison],['Days from reference (signed)',r.timing.daysFromReference]]:[]),
  ...(r.demandTiming?[['Closure demand calendar status',r.demandTiming.status],['Ordinary 14-day calendar reference',r.demandTiming.calendarReference],['Response compared to calendar reference',r.demandTiming.comparison]]:[]),
  ...(r.spouseExplanation?[['Registered-spouse rule',r.spouseExplanation]]:[]),...(r.services??[]).map(s=>[s.title,s.url,s.note]),...r.sources.map(s=>['Source',s]),['Research checked',(r.route==='closure'?'2026-11-26':'2026-11-09')+'; full legal/regulatory/effective-date review pending']];
 return '\uFEFF'+rows.map(row=>row.map(v=>'"'+safe(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
}
