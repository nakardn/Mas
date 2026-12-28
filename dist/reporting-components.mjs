import {calculate} from './tax.mjs';
import {hasStatutoryRestCalendar, statutoryRestDay} from './holiday-reporting.mjs';
import {calendarMonthsAfter, parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';

export function informationDemandCalendar({
 section, confirmed, triggerDate, noticeDate='', statedDate='', responseDate='',
}={}) {
 const workload=section==='135א';
 const noticePeriod=['136','138','142'].includes(section);
 if(!workload&&!noticePeriod&&!['137','139','140'].includes(section)) return {status:'select-section'};
 if(confirmed!==true) return {status:'verify-demand'};
 if(!parseCalendarDate(triggerDate)) return {status:'check-dates'};
 const raw=noticePeriod?null:serviceCalendarReference({serviceDate:triggerDate,serviceConfirmed:true},{days:workload?15:30});
 if(raw&&raw.status!=='reference') return {status:'check-dates'};
 const publicBody=section==='140';
 const residence=section==='139';
 if(workload)statedDate='';
 if([statedDate,responseDate].some(date=>date&&(!parseCalendarDate(date)||date<triggerDate))
  || (residence&&(!parseCalendarDate(noticeDate)||noticeDate>triggerDate))) return {status:'check-dates'};
 const calendarDate=raw?.calendarReference??null;
 const statedBeforeMinimum=!noticePeriod&&!publicBody&&!!statedDate&&statedDate<calendarDate;
 const comparisonDate=statedBeforeMinimum?null:statedDate|| (publicBody||workload?calendarDate:null);
 const comparison=!comparisonDate||!responseDate?null
  :responseDate<comparisonDate?'before':responseDate===comparisonDate?'on':'after';
 return {
  status:'reference',section,calendarDate,statedDate:statedDate||null,statedBeforeMinimum,
  comparisonDate,comparison,...(residence?{noticeDate,residenceStart:calendarMonthsAfter(noticeDate,-3)}:{}),
 };
}

export const ANNUAL_WITHHOLDING_NOTICES=Object.freeze({
 2023:Object.freeze({extension:'2024-05-31', approvalCutoff:'2024-06-30', notice:'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-040324-1/he/IncomeTax_represent-info-040324-1.pdf'}),
 2024:Object.freeze({extension:'2025-05-29', approvalCutoff:'2025-06-30', sanctionRelief:'2025-07-31', notice:'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info-130525-1/he/IncomeTax_IncomeTaxRepresentInfo_represent-info-130525-1.pdf'}),
 2025:Object.freeze({extension:'2026-06-30', approvalCutoff:'2026-07-30', notice:'https://www.capitax.co.il/Attachments/28052026-1.pdf'}),
});

export function annualWithholdingReportReference({year,form,transmitted='',approved='',proofHeld=false}={}) {
 if(![2023,2024,2025,2026].includes(year)||!['126','856'].includes(form))throw new RangeError('Choose a listed report and tax year.');
 const firstDay=`${year+1}-01-01`;
 if([transmitted,approved].some(date=>date!==''&&(!parseCalendarDate(date)||date<firstDay))||
   (transmitted&&approved&&approved<transmitted))throw new RangeError('Check the records. Approval must follow or coincide with the transmission for the same report.');
 const statutoryDate=`${year+1}-04-30`;
 const notice=ANNUAL_WITHHOLDING_NOTICES[year]??null;
 const details={year,form,statutoryDate,notice};
 if(!transmitted||!approved||proofHeld!==true)return {...details,status:'proof-needed'};
 if(!notice)return {...details,status:approved<=statutoryDate?'by-statutory-reference':'after-statutory-reference'};
 if(approved<=notice.approvalCutoff)return {...details,status:'within-published-window'};
 if(notice.sanctionRelief&&approved<=notice.sanctionRelief)return {...details,status:'sanction-relief-window'};
 return {...details,status:'after-published-window'};
}

export function annualWithholdingCorrection({
 route,firstFile,transmissionVerified,approvalVerified,originalTransmitter,permissionVerified,demandCancellationVerified
}={}){
 if(route==='withdraw-demand')return demandCancellationVerified===true?'keep-cancellation':'contact-local-office';
 if(route==='cancel-file')return permissionVerified===true?'retransmit-as-directed':'request-file-cancellation';
 if(route!=='additional'&&route!=='replacement')return 'choose-route';
 if(transmissionVerified!==true)return 'check-transmission';
 if(route==='additional'){
  if(firstFile==='entered')return 'data-entry-limit';
  if(firstFile!=='uploaded')return 'check-original-channel';
 }else{
  if(approvalVerified!==true)return 'check-online-approval';
  if(originalTransmitter!==true)return 'original-transmitter-needed';
 }
 return permissionVerified===true?'transmit-as-authorized':'request-permission';
}

export function netPayNoticeReference({agreementDate, scopeVerified, useJewishCalendar, payerDate='', recipientDate=''}={}) {
 if(scopeVerified!==true)throw new RangeError('Verify the agreement date and the minimum employment amount after section 164 withholding.');
 const trigger={serviceDate:agreementDate,serviceConfirmed:true};
 const options={days:30};
 const raw=serviceCalendarReference(trigger,options);
 if(raw.status!=='reference')throw new RangeError('Enter a valid date when the agreement was made.');
 const covered=useJewishCalendar===true&&hasStatutoryRestCalendar(raw.calendarReference);
 if(covered)options.skipLastDay=statutoryRestDay;
 const compare=filingDate=>serviceCalendarReference({...trigger,filingDate},options);
 const payer=compare(payerDate),recipient=compare(recipientDate);
 return {calendarReference:raw.calendarReference,lastDayReference:covered?payer.lastDayReference:null,
  skippedLastDays:payer.skippedLastDays??[],payerComparison:payer.comparison,recipientComparison:recipient.comparison};
}
const money=(n,v,max=1e9)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>max)throw new RangeError('Invalid '+n);};
export function withholdingCreditReference({withholdingYear, selectedYear=null, recordsVerified, withheld, alreadyIncluded,
 taxBeforeThisCredit, recipientStatus, remitted, controlPercent=null, exceptionConfirmed}={}) {
 if(![2024,2025,2026].includes(withholdingYear))throw new RangeError('Use a withholding year from 2024 through 2026.');
 const possibleYears=[withholdingYear,withholdingYear+1];
 if(selectedYear!==null&&!possibleYears.includes(selectedYear))throw new RangeError('Choose the withholding year or the following year, as recorded for this credit.');
 if(recordsVerified!==true)throw new RangeError('Verify the tax actually deducted, its matching income and the existing credits.');
 for(const [name,value] of [['actual withholding',withheld],['withholding already included',alreadyIncluded],['tax before this credit',taxBeforeThisCredit]]){
  money(name,value);
  if(Math.round(value*100)/100!==value)throw new RangeError('Enter '+name+' in shekels and agorot.');
 }
 if(alreadyIncluded>withheld)throw new RangeError('The part already included cannot exceed the amount withheld.');
 if(!['ordinary','controlling','unresolved'].includes(recipientStatus))throw new RangeError('Confirm the recipient’s status under §32(9).');
 const available=Math.round(withheld*100)-Math.round(alreadyIncluded*100);
 const result={possibleYears,selectedYear,available:available/100};
 if(recipientStatus==='unresolved')return {...result,status:'review-recipient'};
 if(recipientStatus==='controlling'&&remitted!==true){
  if(controlPercent!==null)money('percentage of control',controlPercent,100);
  if(controlPercent===null||controlPercent>=50||exceptionConfirmed!==true)return {...result,status:'review-remittance'};
 }
 if(selectedYear===null)return {...result,status:'review-year'};
 const used=Math.min(available,Math.round(taxBeforeThisCredit*100));
 return {...result,status:'reference',creditAgainstTax:used/100,taxRemaining:(Math.round(taxBeforeThisCredit*100)-used)/100,excess:(available-used)/100};
}

export function positionThresholds({year,nonCapitalIncome,capitalIncome,currentBenefit,windowBenefit,windowYears,recordsVerified}={}){
 if(![2025,2026].includes(year)||recordsVerified!==true)throw new RangeError('Verify year, position-specific amounts and scope');
 for(const [n,v] of Object.entries({nonCapitalIncome,capitalIncome,currentBenefit,windowBenefit}))money(n,v);
 if(!Number.isInteger(windowYears)||windowYears<1||windowYears>4)throw new RangeError('Window must cover one to four tax years');
 // The aggregate belongs to the same externally classified position and a
 // separately established window. No automatic rolling-window selection.
 const incomeGate=nonCapitalIncome>3e6||capitalIncome>1.5e6,annualGate=currentBenefit>5e6,windowGate=windowBenefit>10e6;
 return {year,nonCapitalIncome,capitalIncome,currentBenefit,windowBenefit,windowYears,incomeGate,annualGate,windowGate,benefitGate:annualGate||windowGate,filingDuty:null,legalCorrectness:null,tax:null,deadline:null,preparationOnly:year===2026};
}
export function netToGross({year,netTarget,points,pensionRate,pensionCredit,recordsVerified,scopeVerified}={}){
 if(year!==2026||recordsVerified!==true||scopeVerified!==true||typeof pensionCredit!=='boolean')throw new RangeError('Verify ordinary 2026 salary scope');
 money('net target',netTarget,1e6);money('points',points,50);money('pension percentage',pensionRate,7.5);
 const assess=salary=>calculate({salary,points,pensionRate,pensionCredit,pensionBase:salary});
 let low=0,high=Math.max(1,netTarget),iterations=0;
 while(assess(high).net<netTarget){high*=2;if(high>1e7)throw new RangeError('Target outside supported search range');}
 if(netTarget===0)high=0;
 while(high-low>1e-7&&iterations<100){const middle=(low+high)/2;if(assess(middle).net<netTarget)low=middle;else high=middle;iterations++;}
 const gross=(low+high)/2,r=assess(gross);
 return {year,netTarget,points,pensionRate,pensionCredit,gross,net:r.net,incomeTax:r.income,national:r.national,health:r.health,pension:r.pension,error:r.net-netTarget,iterations,finalPayroll:null,contractValidity:null,noticeDeadline:null};
}
