import {calendarAnniversary,calendarMonthsAfter,parseCalendarDate,serviceCalendarReference} from './service-calendar.mjs';

export function registrarRestrictionTiming({service='',warrant='',application='',confirmed}={}){
 if(confirmed!==true)return {status:'confirm'};
 const serviceReference=calendarMonthsAfter(service,1);
 const warrantReference=calendarMonthsAfter(warrant,12);
 if(!serviceReference||!warrantReference||(application&&!parseCalendarDate(application)))return {status:'check-dates'};
 const later=[serviceReference,warrantReference].sort().at(-1);
 const compare=date=>!application?null:application<date?'before':application===date?'on':'after';
 return {status:'reference',serviceReference,warrantReference,later,
  serviceComparison:compare(serviceReference),warrantComparison:compare(warrantReference)};
}

export function registrarReinstatementTiming({cancelled='',reinstated='',noticeType='',noticeDate='',confirmed}={}){
 if(confirmed!==true)return {status:'confirm'};
 const anniversary=calendarMonthsAfter(cancelled,12);
 if(!anniversary||!parseCalendarDate(reinstated)||reinstated<cancelled)return {status:'check-dates'};
 if(reinstated===anniversary)return {status:'check-anniversary',anniversary};
 const days=reinstated<anniversary?15:30;
 const requiredNotice=days===15?'registered-sent':'warning-served';
 if(noticeType!==requiredNotice)return {status:'check-notice',anniversary,requiredNotice,days};
 if(!parseCalendarDate(noticeDate)||noticeDate<reinstated)return {status:'check-dates'};
 const r=serviceCalendarReference({serviceDate:noticeDate,serviceConfirmed:true},{days});
 if(r.status!=='reference')return {status:'check-dates'};
 return {status:'reference',anniversary,requiredNotice,days,reference:r.calendarReference};
}

export function registrarAppealPreparation({decision,leave,stay}={}){
 if(decision==='application')return {route:'respond-to-application'};
 if(!['passport','exit','other-restriction'].includes(decision)||
    !['granted','absent','unclear'].includes(leave)||!['effective','conditional','absent','unclear'].includes(stay)){
  return {route:'check-decision'};
 }
 return {
  route:decision==='other-restriction'?(leave==='granted'?'leave-granted':'permission-route'):'as-of-right',
  forum:'Magistrates’ Court',stay,automaticStay:false,
 };
}

export function vehicleAttachmentRecord({location,physicalDate='',registrationDate='',serviceDate='',noticeEffort,disabledRegistration}={}){
 if(location==='near'||location==='outside')return {status:location};
 if(location!=='away')return {status:'check-location'};
 if([physicalDate,registrationDate,serviceDate].some(date=>date&&!parseCalendarDate(date)))return {status:'check-dates'};
 const compare=date=>{
  if(!date)return 'missing';
  if(!physicalDate)return 'no-physical-date';
  if(date===physicalDate)return 'same-day';
  return date<physicalDate?'before':'after';
 };
 return {status:'away',registration:compare(registrationDate),service:compare(serviceDate),
  servicePrecedesRegistration:Boolean(serviceDate&&registrationDate&&serviceDate<registrationDate),
  noticeEffort:noticeEffort==='yes'||noticeEffort==='no'?noticeEffort:'unknown',
  disabledRegistration:disabledRegistration==='yes'||disabledRegistration==='no'?disabledRegistration:'unknown'};
}

export const GUARANTEE_EVIDENCE=[
 {key:'extension',label:'Guarantee required for a §186 extension',record:'Get the approved extension and signed guarantee. Match the guarantor, debt and amounts to the demand.'},
 {key:'collectible',label:'Debt collectible from the debtor under §193',record:'Ask the office for the basis for collection from the debtor and check any order affecting collection.'},
 {key:'chapter',label:'Debt falls under Chapter One of Part X',record:'Ask the office for the section under which the underlying debt is payable.'},
 {key:'guaranteeLaw',label:'Guarantee Law review confirms the demand can be made',record:'Check the prior demand on the debtor or the basis for an exception under §8, along with any other applicable Guarantee Law conditions.'},
 {key:'oral',label:'Oral explanation of administrative enforcement',record:'Ask for the record of what the guarantor was told orally about enforcing the guarantee under the Taxes (Collection) Ordinance.'},
 {key:'written',label:'Written explanation on the Director’s prescribed form, signed by the guarantor',record:'Get the signed prescribed form and check that it explains this enforcement route.'},
];

export function guaranteeEnforcementRecord({route,...evidence}={}){
 if(route==='court')return {status:'court'};
 if(route!=='administrative')return {status:'check-route'};
 const checks=GUARANTEE_EVIDENCE.map(item=>({
  ...item,status:evidence[item.key]==='yes'?'recorded':evidence[item.key]==='no'?'issue':'missing',
 }));
 return {status:'administrative',checks};
}

export const SPECIAL_COLLECTION_DOCUMENTS={
 security:{label:'Written demand to provide security immediately',section:'§194(a)(1)',
  meaning:'This route applies where tax on that income was already assessed or advances are due. The officer can demand immediate security in writing.',
  records:['Keep the written demand, the assessment or advance account, and proof of any security the office accepted.']},
 return:{label:'Written demand to prepare a return immediately',section:'§194(a)(3)',
  meaning:'This applies where the person was not yet required to file a return for that income. The officer can demand a return immediately, then proceed to an assessment under §194(a)(2).',
  records:['Keep the written demand, the income and period it covers, and any return and filing receipt. Check for a separate assessment notice.']},
 assessment:{label:'Notice of an assessment under §194',section:'§194(a)(2) and (b)',
  meaning:'If that income has not already been assessed, the officer can assess it using the return. If there is no return or the return is unsatisfactory to the officer, the statute allows an amount the officer considers reasonable. The assessed tax is payable immediately when the notice is served.',
  records:['Keep the notice, assessment basis, return if filed, service record and proof of any payment.']},
 application:{label:'Tax Authority application to court',section:'§194(c) or (c1)',
  meaning:'Where the relevant tax is unpaid or the required security was not provided, the officer can ask the competent court for an order. The court can issue an order without the taxpayer present.',
  records:['Keep the application, demand or assessment, and records of service, payment or security. Check the case for a signed order and its response instructions.']},
 attachment:{label:'Court order attaching or seizing property',section:'§194(c)(2)',
  meaning:'The court can order attachment. To order seizure under this paragraph, it must find a reasonable risk that the tax will not be collected and that attachment alone is insufficient.',
  records:['Keep the signed order and its property list. Check what the order permits, its stated reasons, and any subsequent order changing it.']},
 exit:{label:'Court order preventing a taxpayer from leaving Israel',section:'§194(c)(1)',
  meaning:'This branch concerns a court order delaying the taxpayer’s departure from Israel.',
  records:['Keep the signed order. Check whose departure it restricts, any conditions or dates specified, and any later variation or cancellation.']},
 company:{label:'Court exit order concerning a closely held company',section:'§194(c1)',
  meaning:'For a company within §76, this branch covers an active manager, a business manager, or a shareholder with at least 25% of voting power or at least 25% of the capital on winding up. The order must serve the specified §119א collection, investigation or other action needed to secure payment. The court must be satisfied that departure could frustrate that purpose and that suitable security cannot be imposed.',
  records:['Keep the signed order and reasons. Check the company classification and any role, voting or winding-up rights relied on by the court.']},
};

export function specialCollectionDocument(key){
 return Object.hasOwn(SPECIAL_COLLECTION_DOCUMENTS,key)?SPECIAL_COLLECTION_DOCUMENTS[key]:null;
}

export const REPORT_PENALTY_2026={
 online:{label:'Late online return · §195ב(a)',monthly:600},
 activity:{label:'Late provider activity report · §195ב(b)',monthly:6000},
 noActivity:{label:'Late provider no-activity report · §195ב(c)',monthly:600}
};

export const REPORT_PENALTY_RATE_SOURCES={
 2023:{online:540,activity:5490,href:'legal/evidence/followup-historical-payroll2023-limits.pdf#page=10',label:'2023 Tax Authority amounts'},
 2024:{online:560,activity:5670,href:'legal/evidence/followup-procedure-report-payroll2024.pdf#page=14',label:'2024 Tax Authority amounts'},
 2025:{online:580,activity:5870,href:'legal/evidence/followup-pension-wage-payroll2025.pdf#page=13',label:'2025 Tax Authority amounts'},
 2026:{online:REPORT_PENALTY_2026.online.monthly,activity:REPORT_PENALTY_2026.activity.monthly,href:'legal/evidence/gazette-12173.pdf#page=2',label:'2026 Gazette amounts'},
};

export function reportingPenaltyNoticeTiming({sentDate='',paymentDate='',argumentsDate='',petition='none',decisionDate='',confirmed}={}){
 if(confirmed!==true)return {status:'confirm'};
 const calendar=filingDate=>serviceCalendarReference({serviceDate:sentDate,serviceConfirmed:true,filingDate},{days:30});
 const payment=calendar(paymentDate);
 const writtenArguments=calendar(argumentsDate);
 if(payment.status!=='reference'||payment.comparison==='check-filing-date'||writtenArguments.comparison==='check-filing-date'){
  return {status:'check-dates'};
 }
 if(!['none','no-stay','director-consent','court-stay'].includes(petition))return {status:'check-petition'};
 if(petition==='court-stay'&&decisionDate&&(!parseCalendarDate(decisionDate)||decisionDate<sentDate))return {status:'check-decision'};
 return {status:'reference',day30:payment.calendarReference,payment:payment.comparison,writtenArguments:writtenArguments.comparison,
  amountDate:petition==='court-stay'?(decisionDate||null):sentDate,petition};
}

export function institutionPenaltyProcedure({noticeDate='',outcome='pending',verifiedEnd='',demandDate='',confirmed}={}){
 if(confirmed!==true)return {status:'confirm'};
 if(!['pending','submitted','no-arguments','closed'].includes(outcome))return {status:'check-outcome'};
 const day30=date=>serviceCalendarReference({serviceDate:date,serviceConfirmed:true},{days:30}).calendarReference;
 const argumentsDay30=day30(noticeDate);
 if(!argumentsDay30||(verifiedEnd&&(!parseCalendarDate(verifiedEnd)||verifiedEnd<argumentsDay30))){
  return {status:'check-notice-dates'};
 }
 if(outcome==='submitted'&&demandDate&&(!parseCalendarDate(demandDate)||demandDate<noticeDate))return {status:'check-demand-date'};
 const delivery=outcome==='no-arguments'?verifiedEnd:outcome==='submitted'?demandDate:'';
 return {status:'reference',outcome,argumentsDay30,verifiedEnd:verifiedEnd||null,
  demandDelivery:delivery||null,paymentDay30:delivery?day30(delivery)??null:null,
  amountDate:outcome==='no-arguments'?noticeDate:outcome==='submitted'&&delivery?delivery:null};
}

export function institutionRepeatReference({earlier='',current='',sameProvision,priorPenalty,confirmed}={}){
 if(confirmed!==true)return {status:'confirm'};
 const anniversary=calendarAnniversary(earlier,2);
 if(!anniversary||!parseCalendarDate(current)||current<earlier)return {status:'check-dates'};
 const when=current===earlier?'same-date':current===anniversary?'on':current<anniversary?'before':'after';
 const evidence=sameProvision==='no'||priorPenalty==='no'?'does-not-match':sameProvision==='yes'&&priorPenalty==='yes'?'matches':'check-records';
 return {status:'reference',anniversary,when,evidence};
}

export const FATCA_REDUCTION_GROUNDS={
 correction:'The institution stopped the breach on its own initiative and reported it to the Director.',
 prevention:'The institution had procedures to identify and prevent the breach, then acted to prevent recurrence and reduce harm.',
 minor:'The breach was minor in the circumstances, taking its scale, possible gain, avoided loss and potential harm into account.',
 technical:'A proven technical defect caused the required checks, classification or transmission of account information to fail.',
};

export function fatcaPenaltyReduction({branch,base,history='none',grounds=[],confirmed}={}){
 if(confirmed!==true)return {status:'confirm'};
 if(!['ordinary','nil-report'].includes(branch))return {status:'check-branch'};
 if(typeof base!=='string'||!/^\d{1,9}(?:\.\d{1,2})?$/.test(base)||Number(base)<=0)return {status:'check-base'};
 const historyRates={none:0,'five-clean':30,'three-same-clean':10};
 if(!Object.hasOwn(historyRates,history)||!Array.isArray(grounds)||new Set(grounds).size!==grounds.length||
  !grounds.every(ground=>Object.hasOwn(FATCA_REDUCTION_GROUNDS,ground)))return {status:'check-grounds'};
 const baseCents=Math.round(Number(base)*100);
 const selectedRate=historyRates[history]+50*grounds.length;
 const ordinaryCapCents=Math.floor(baseCents*85/100);
 const nilException=branch==='nil-report'&&selectedRate>85;
 if(nilException&&baseCents-ordinaryCapCents<50000)return {status:'check-nil-base'};
 const limitCents=nilException?baseCents-50000:ordinaryCapCents;
 const reductionCents=Math.min(Math.floor(baseCents*selectedRate/100),limitCents);
 return {status:'reference',base:baseCents/100,selectedRate,historyRate:historyRates[history],
  grounds:[...grounds],limit:nilException?'nil-floor':'ordinary-cap',reduction:reductionCents/100,
  remaining:(baseCents-reductionCents)/100,appliedRate:100*reductionCents/baseCents};
}

export function reportingPenalty2026(branch,fullMonths){
 if(!Object.hasOwn(REPORT_PENALTY_2026,branch))return null;
 return reportingPenaltyTotal(REPORT_PENALTY_2026[branch].monthly,fullMonths);
}

function reportingPenaltyTotal(monthly,fullMonths){
 if(!Number.isSafeInteger(fullMonths)||fullMonths<0)return null;
 const amount=monthly*fullMonths;
 return Number.isSafeInteger(amount)?{monthly,fullMonths,amount}:null;
}

export function reportingPenaltyAmount({date,branch,fullMonths,qualifyingNoActivity}={}){
 if(!parseCalendarDate(date)||!Object.hasOwn(REPORT_PENALTY_2026,branch))return null;
 const year=Number(date.slice(0,4)), rates=REPORT_PENALTY_RATE_SOURCES[year];
 if(!rates)return null;
 if(branch==='noActivity'&&(date<'2026-07-01'||qualifyingNoActivity!==true))return null;
 const total=reportingPenaltyTotal(branch==='noActivity'?rates.online:rates[branch],fullMonths);
 return total?{...total,year}:null;
}

export const LATE_FINE_BRANCHES={
 annual:{label:'Late annual return · §188(a)',unit:'full month'},
 omitted:{label:'Omitted reportable action · §188(a1)',unit:'full month'},
 payer:{label:'Late §161 or §171 report · §188(c)',unit:'full month'},
 withholding:{label:'Late §164–166 withholding report · §188(d)',unit:'full month'},
 certificate:{label:'Missing withholding certificate · §188(f)',unit:'recipient'},
 capital:{label:'Late capital statement · §188(g)',unit:'full month'},
 capitalExtended:{label:'Capital statement filed after an approved later date · §188(g)',unit:'full month'}
};

function lateFineAgorot(branch,rateText,units){
 if(!Object.hasOwn(LATE_FINE_BRANCHES,branch)||typeof rateText!=='string'||!/^\d+(\.\d{1,2})?$/.test(rateText)||!Number.isSafeInteger(units)||units<0)return null;
 const [shekels,agorot='']=rateText.split('.');
 const rate=Number(shekels)*100+Number(agorot.padEnd(2,'0'));
 const total=rate*units;
 return rate>0&&Number.isSafeInteger(rate)&&Number.isSafeInteger(total)?{rate,total}:null;
}

export function lateFineAmount(branch,rateText,units){
 const result=lateFineAgorot(branch,rateText,units);
 return result?{rate:result.rate/100,amount:result.total/100,unit:LATE_FINE_BRANCHES[branch].unit}:null;
}

export function lateFinePeriodTotal(branch,periods){
 if(!Array.isArray(periods)||periods.length<1)return null;
 if(periods.length>1&&LATE_FINE_BRANCHES[branch]?.unit!=='full month')return null;
 let totalAgorot=0;
 for(const period of periods){
  const result=lateFineAgorot(branch,period?.rate,period?.units);
  if(!result)return null;
  totalAgorot+=result.total;
  if(!Number.isSafeInteger(totalAgorot))return null;
 }
 return totalAgorot/100;
}

export const DEFICIENCY_BRANCHES={
 ordinary:{label:'§191(b) · 15% ordinary deficiency penalty',percent:15,grounds:'Review the assessing officer’s reasons and your evidence of reasonable care in preparing the return or in failing to file. The taxpayer has the burden of showing lack of negligence to the officer’s satisfaction.'},
 deliberate:{label:'§191(c) · 30% deliberate evasion penalty',percent:30,grounds:'Check the decision for the reasonable grounds on which the Director or an authorized delegate believed the deficiency was created deliberately and with intent to evade tax.'},
 disclosure:{label:'§191(c1) · 30% specified disclosure or planning penalty',percent:30,grounds:'Check which statutory ground the assessing officer found caused the deficiency, and how the officer applied the discretion to impose the penalty.'}
};

const validWholeShekels=amount=>Number.isSafeInteger(amount)&&amount>=0&&amount<=1_000_000_000_000;

const waiverRoles={assessor:'Assessing officer',deputy:'Deputy assessing officer',coordinator:'Unit coordinator',chief:'Chief collection officer',deputyChief:'Deputy chief collection officer'};
export const INSTALMENT_PROCEDURE='https://www.gov.il/BlobFolder/policy/professional-directives-01-2024/he/IncomeTax_professional-directives-12024.pdf';
export const REPRESENTATIVE_INSTALMENT_NOTICE='https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info081224-1/he/IncomeTax_represent-info081224-1.pdf';

const assessmentPlan={regular:24,higher:30,above:500_000,senior:[18,1_000_000],deputy:[12,500_000]};
const periodicPlan={regular:8,higher:12,above:500_000,senior:[8,500_000],deputy:[6,250_000]};
export const INSTALMENT_DEBTS={
 incomeAssessment:{label:'Income tax assessment',page:2,plan:assessmentPlan},
 advances:{label:'Income tax advances',page:2,plan:periodicPlan},
 investment:{label:'Dividend, capital gain outside periodic reporting, or §3(ט1) owner withdrawal',page:2,plan:{regular:4,senior:[4,100_000]}},
 withholdingAssessment:{label:'Withholding assessment',page:3,plan:assessmentPlan},
 withholdingReports:{label:'Periodic withholding reports',page:3,plan:{...periodicPlan,above:1_000_000}},
 dividendReport:{label:'Dividend in a periodic withholding report',page:3},
 workerLevy:{label:'Outstanding foreign-worker levy',page:3,plan:{regular:36}}
};

export function officeInstalmentLimits({type,balanceText,annualReports,confirmed}){
 if(confirmed!==true||!Object.hasOwn(INSTALMENT_DEBTS,type)||typeof balanceText!=='string'||!/^\d+(\.\d{1,2})?$/.test(balanceText))return null;
 const [shekels,agorot='']=balanceText.split('.');
 const cents=Number(shekels)*100+Number(agorot.padEnd(2,'0'));
 if(!Number.isSafeInteger(cents)||cents<=0)return null;
 if(type==='withholdingReports'&&(!Number.isSafeInteger(annualReports)||annualReports<1))return null;
 const {plan,page}=INSTALMENT_DEBTS[type];
 const balance=cents/100;
 if(!plan)return {balance,page,reason:'dividend-report',roles:[]};
 if(type==='withholdingReports'&&annualReports>4)return {balance,page,reason:'report-limit',roles:[]};
 const roles=[{name:waiverRoles.assessor,max:plan.higher&&cents>plan.above*100?plan.higher:plan.regular}];
 if(plan.senior&&cents<=plan.senior[1]*100){
  roles.push({name:waiverRoles.deputy,max:plan.senior[0]},{name:waiverRoles.chief,max:plan.senior[0]});
 }
 if(plan.deputy&&cents<=plan.deputy[1]*100)roles.push({name:waiverRoles.deputyChief,max:plan.deputy[0]});
 return {balance,page,roles};
}
const assessorLimits={assessor:Infinity,deputy:500_000};
const collectionLimits={chief:300_000,deputyChief:100_000};
export const WAIVER_FINE_TYPES={
 late:{label:'§188(a) or (g) · annual return or capital statement',limits:{...assessorLimits,coordinator:100_000},allDebtsOnly:true,page:7},
 offset:{label:'§190א · improper offset against advances',limits:assessorLimits,allDebtsOnly:false,page:7},
 withholding:{label:'§191א · failure to withhold',limits:assessorLimits,allDebtsOnly:true,page:8}
};

export function waiverFineRoles(type,amount,allDebts){
 if(!Object.hasOwn(WAIVER_FINE_TYPES,type)||!validWholeShekels(amount)||amount===0)return null;
 const {limits,allDebtsOnly}=WAIVER_FINE_TYPES[type];
 const applicableLimits=allDebtsOnly&&allDebts!==true?limits:{...limits,...collectionLimits};
 return Object.entries(applicableLimits).filter(([,limit])=>amount<=limit).map(([role,limit])=>({name:waiverRoles[role],limit}));
}

export const WAIVER_INTEREST_TYPES={
 income:{label:'Income tax',assessorPercentCap:200_000,page:5},
 withholdingAssessment:{label:'Withholding debt from an assessment',assessorPercentCap:200_000,page:6},
 withholdingReport:{label:'Withholding debt from periodic reports',assessorPercentCap:80_000,page:6}
};

export function waiverInterestRoles(type,balance,request){
 if(!Object.hasOwn(WAIVER_INTEREST_TYPES,type)||!validWholeShekels(balance)||!validWholeShekels(request)||request===0||request>balance)return null;
 const halfBalance=Math.floor(balance/2);
 const limits={
  assessor:Math.max(40_000,Math.min(WAIVER_INTEREST_TYPES[type].assessorPercentCap,halfBalance)),
  deputy:Math.max(30_000,Math.min(80_000,halfBalance)),
  chief:Math.max(20_000,Math.min(80_000,halfBalance)),
  deputyChief:Math.min(15_000,halfBalance)
 };
 return Object.entries(limits).map(([role,limit])=>{
  const ceiling=Math.min(balance,limit);
  return {name:waiverRoles[role],ceiling,withinLimit:request<=ceiling};
 });
}

export function missedWithholdingPenalty({required,withheld,scopeVerified}){
 if(scopeVerified!==true||!validWholeShekels(required)||!validWholeShekels(withheld)||withheld>required)return null;
 const shortfall=required-withheld;
 return {shortfall,penalty:shortfall*15/100};
}

export function booksTaxAddition({taxableIncome,rate,advanceStatus,baseYearRate,scopeVerified}){
 if(scopeVerified!==true||!validWholeShekels(taxableIncome)||![10,20].includes(rate))return null;
 const addition=taxableIncome*rate/100;
 const grossAdvanceIncrease=2*rate;
 const reduction=[0,10,20].includes(baseYearRate)?2*baseYearRate:null;
 let advanceIncrease=null;
 if(advanceStatus==='exception')advanceIncrease=0;
 if(advanceStatus==='applies'&&reduction!==null&&reduction<=grossAdvanceIncrease)advanceIncrease=grossAdvanceIncrease-reduction;
 return {addition,grossAdvanceIncrease,reduction,advanceIncrease};
}

export function compareDeficiencyThresholds({taxYear,assessedTax,reportedTax,filingStatus='filed'}){
 if(!Number.isInteger(taxYear)||taxYear<2025||taxYear>2028||!validWholeShekels(assessedTax))return null;
 if(filingStatus!=='filed'&&filingStatus!=='no-return-145b')return null;
 const noReturn=filingStatus==='no-return-145b';
 if(!noReturn&&!validWholeShekels(reportedTax))return null;
 const deficiency=noReturn?assessedTax:Math.max(0,assessedTax-reportedTax);
 const exceedsHalf=deficiency*2>assessedTax;
 const meets2025Guide=!noReturn&&taxYear===2025&&reportedTax>0?deficiency*2>=reportedTax:null;
 return {
  deficiency,
  share:assessedTax>0?deficiency/assessedTax:null,
  exceedsHalf,
  guideShare:meets2025Guide===null?null:deficiency/reportedTax,
  meets2025Guide
 };
}

export function deficiencyPenalty({taxYear,assessedTax,reportedTax,branch,scopeVerified,filingStatus='filed'}){
 if(!Object.hasOwn(DEFICIENCY_BRANCHES,branch)||scopeVerified!==true)return null;
 if(filingStatus==='no-return-145b'&&branch!=='ordinary')return null;
 const comparison=compareDeficiencyThresholds({taxYear,assessedTax,reportedTax,filingStatus});
 if(!comparison)return null;
 const {deficiency,share,exceedsHalf}=comparison;
 const exceedsDisclosureMinimum=deficiency>500_000;
 const percent=DEFICIENCY_BRANCHES[branch].percent;
 const amount=exceedsHalf&&(branch!=='disclosure'||exceedsDisclosureMinimum)?deficiency*percent/100:null;
 return {deficiency,share,exceedsHalf,exceedsDisclosureMinimum,percent,amount};
}

export function deficiencyPenaltyBar({branch,indictment,priorDisclosurePenalty}){
 if(indictment==='yes')return 'same-act-indictment';
 const priorApplies=branch==='ordinary'||branch==='deliberate';
 if(priorApplies&&priorDisclosurePenalty==='yes')return 'prior-disclosure-penalty';
 if(indictment!=='no'||(priorApplies&&priorDisclosurePenalty!=='no'))return 'check-records';
 return null;
}

export const INSTITUTION_PENALTY_2026={
 existing:{label:'Information or checks for an existing account holder · §195י(b)',base:5950},
 prospective:{label:'Information or checks for a prospective account holder · §195י(c)',base:59500},
 transmission:{label:'Missing or incomplete information transfer · §195י(d)',base:29750}
};

const INSTITUTION_PENALTY_AMOUNTS={
 2023:{existing:5440,prospective:54390,transmission:27190},
 2024:{existing:5620,prospective:56210,transmission:28100},
 2025:{existing:5810,prospective:58130,transmission:29070},
 2026:Object.fromEntries(Object.entries(INSTITUTION_PENALTY_2026).map(([key,entry])=>[key,entry.base])),
};

export function institutionPenaltyRateSource(amountDate){
 if(!parseCalendarDate(amountDate))return null;
 const year=Number(amountDate.slice(0,4));
 return Object.hasOwn(INSTITUTION_PENALTY_AMOUNTS,year)?REPORT_PENALTY_RATE_SOURCES[year]:null;
}

export function institutionPenalty2026(branch,amountDate,breachStatus){
 if(typeof amountDate!=='string'||!amountDate.startsWith('2026-'))return null;
 return institutionPenaltyAmount(branch,amountDate,breachStatus);
}

export function institutionPenaltyAmount(branch,amountDate,breachStatus){
 if(!Object.hasOwn(INSTITUTION_PENALTY_2026,branch)||!institutionPenaltyRateSource(amountDate))return null;
 if(breachStatus!=='ordinary'&&breachStatus!=='repeat')return null;
 const base=INSTITUTION_PENALTY_AMOUNTS[Number(amountDate.slice(0,4))][branch];
 const repeatAddition=breachStatus==='repeat'?base:0;
 return {base,repeatAddition,total:base+repeatAddition};
}

export const ENFORCEMENT_NOTICES={
 demand:{label:'Tax office demand or attachment',section:'193',office:'Tax Authority collection office',records:['Keep the demand or attachment notice, proof of delivery, tax periods and payment receipts.','For an attachment with a bank or another third party, keep that notice too and reconcile it with the tax office’s account statement.'],url:'https://www.gov.il/he/service/scheduling-appointment-taxes'},
 vehicle:{label:'Attachment of a vehicle under §193',section:'193',office:'Tax Authority collection office',records:['Keep the attachment report and record where the vehicle was parked. Section 193(b) addresses the debtor’s vehicle parked in a public place.','If it was parked away from the debtor’s premises, request the Licensing Office attachment record, proof of service and the officer’s notice log. Ask for the vehicle’s registered status on that date.'],url:'https://www.gov.il/he/service/scheduling-appointment-taxes'},
 guarantee:{label:'Demand against a guarantor',section:'193א',office:'Issuing tax office or court named on the document',records:['Keep the payment extension, signed guarantee and signed explanation of the collection process.','For administrative enforcement, check the underlying debt, the chapter it falls under, any bar under the Guarantee Law and the oral and written explanation to the guarantor.'],url:'https://www.gov.il/he/service/scheduling-appointment-taxes'},
 urgent:{label:'Immediate tax or security demand, or a court order',section:'194',office:'Issuing tax office or court named on the document',records:['Check whether the document demands security, requires an immediate return, gives notice of an assessment or records a court order.','Keep the service record, payment or security evidence and the actual court order. Section 194(d) preserves objection and appeal rights after payment or provision of security.'],url:'https://www.gov.il/he/service/scheduling-appointment-taxes'},
 restrictions:{label:'Application or decision about a registrar restriction',section:'194א',office:'Registrar for the Fines Collection Centre',records:['Keep the Director’s application, list of tax debts already in collection, fully served payment demand, collection warrant and registrar decision if issued.','Check dates against the modified rules in §194א(b) and the actual decision. The Centre’s service covers requests concerning restrictions in its files.'],url:'https://www.gov.il/he/service/restriction_information_appeal'},
 lawsuit:{label:'Court claim to recover tax',section:'195',office:'Court named on the claim',records:['Keep the filed claim, proof of service, the underlying tax account, payment evidence and any court directions.','Compare the tax and costs claimed with the assessment, payments and any collections recorded under §193.'],url:'https://www.gov.il/he/service/notice_court_case'}
};

export const COLLECTION_ROUTES={
 notice:{title:'An assessment or payment notice',section:'185',intro:'First identify the document and charge. Principal, interest, indexation, fines and administrative penalties follow different rules.',checks:['Keep the complete notice, statutory references, actual dispatch/delivery and payment history.','Separate assessment disagreement from the payment/collection stage; use the real stay or extension decision.','Reconcile the actual account snapshot with returns, withholding and all payments/set-offs.'],next:'Use the assessment procedure workspace for the actual decision. No period or payable balance is inferred from a notice heading alone.'},
 extension:{title:'A payment extension or instalment request',section:'186',intro:'Section 186 lets the assessing officer extend qualifying payment dates for a satisfactory reason. Interest and indexation under §159א(a) apply during the extension.',checks:['Get the current account statement, classify the debt and identify the full balance in the file. Give the tax office your request in writing, with reasons and supporting evidence.','Check past arrangements, administrative fines and debts in other or related tax files. Ask the office about any security, liens or guarantees. The periodic withholding arrangement calls for a personal guarantee.','Keep the signed terms and confirm the approval validity, payment dates, refund offsets and collection status with the office. Enforcement generally continues while the request is pending, and the arrangement itself does not prevent enforcement notices.'],next:'Start with your tax office. It can refer exceptional requests outside its delegated limits to the Tax Authority’s headquarters committee.'},
 early:{title:'Early payment and interest relief',section:'187א',intro:'The first post-year months can affect the specified interest relief, not the principal tax.',checks:['Identify the actual tax year/special assessment period and relevant return deadline.','Keep dated actual payments and the applicable interest base/order.','Distinguish full/half/quarter interest relief from a reduction of the tax itself.'],next:'Verify the current legal route and actual payment posting. No date or interest saving is calculated here.'},
 late:{title:'A late return or missing certificate',section:'188',intro:'Use the provision cited on the notice. Most §188 fines use full months. A missing withholding certificate uses the number of recipients.',checks:['Keep the notice, the original deadline, any approved extension and proof of filing or certificate delivery.','Confirm the applicable indexed amount per full month or per recipient with the tax office. Ask for a breakdown if the notice gives only a total.','For a capital statement filed after a later deadline that was granted on request, §188(g) uses the separate amount from that later date.'],next:'If the notice cites §195ב for a late online return, choose the electronic-report route above.'},
 advances:{title:'A late or reduced advance payment',section:'190',intro:'Advance consequences are distinct from the separate weekly late-payment law.',checks:['Reconcile actual advance demands, payments, approved reductions and the return tax.','Keep business-start/change notices, withheld-tax certificates and the actual offset periods.','Identify the exact 190 branch and its interest/indexation period; do not substitute a generic weekly percentage.'],next:'Use the existing advance worksheet for independently verified advance/withholding components. The final penalty and interest remain outside MAS.'},
 deficiency:{title:'A deficiency, books or withholding penalty',section:'191',intro:'A deficiency is the shortfall between the tax due and the tax reported. The calculation uses the tax due as its denominator.',checks:['Keep the return, the assessment and the paragraph cited in the penalty decision. Compare tax liabilities before payments.','Check the decision’s stated grounds, any indictment for the same act and any §191(c1) penalty for the same deficiency.','Use the separate provisions for failure to withhold, missing books or cash-buyer identification.'],next:'The check below covers one confirmed §191 branch for tax years 2025–2028. For a §145(b) assessment without a return, the worksheet covers the ordinary branch. Interest, indexation and the outcome of a challenge require separate review.'},
 waiver:{title:'A request to reduce interest or a charge',section:'192',intro:'Prepare a written, reasoned evidence file. A request generally does not suspend collection.',checks:['Identify each charge’s legal section and the office/authority able to consider relief.','Prepare a dated factual explanation and supporting evidence under the current 2025 procedure; protect personal documents for the official destination.','Keep actual decisions, implementation terms and any separate stay. No listed circumstance guarantees relief.'],next:'Review the official procedure and contact the relevant tax office. MAS does not submit a request, upload evidence or change the debt.'},
 enforcement:{title:'Collection, attachment, security or restrictions',section:'193',intro:'The actual collection action and its safeguards need their own record.',checks:['Keep the enforceable debt, payment history, collection notices and property/security details.','Distinguish ordinary collection from 194 special-risk measures or 194A registrar restrictions.','Keep actual court/registrar/office orders and any stay; a challenge alone does not prove enforcement stopped.'],next:'Use the actual applicable process promptly. The local preparation route neither cancels an attachment nor replaces legal proceedings.'},
 allocation:{title:'A partial payment towards tax debt',section:'195א',intro:'Identify the debt first, then divide the payment across the charges that make up that debt.',checks:['Verify whether the payment concerns your own tax or tax you owed as a withholding agent. For your own tax, check whether the payment designates a year. For withholding debt, check the date each debt arose.','Use complete principal, interest and indexation snapshots for each debt. Check for any other charges or special rules that affect allocation.','Keep the official payment reference and check how the Tax Authority posted it.'],next:'Choose the worksheet that matches the capacity shown in the payment record.'},
 electronic:{title:'An electronic-report administrative charge',section:'195ב',intro:'Check the report, the notice and the amount using the published rates for the relevant date.',checks:['Identify the report and filing duty, the full months of delay and the amount date under §195ה.','Keep the written §195ג notice, dispatch evidence, and the §195ד arguments and affidavit.','Check payment and any actual stay separately. Filing arguments or a petition leaves the payment period in place unless an applicable stay takes effect.'],next:'Use the notice worksheet to find the amount date. The amount checker covers published 2023–2026 rates.'},
 institution:{title:'A financial institution’s information penalty',section:'195י',intro:'Intention notice, opportunity to argue, reasoned decision and appeal are distinct stages.',checks:['Verify the reporting institution, account/check/transfer duty and actual alleged act.','Keep 195JA intention notice, delivery evidence, arguments/extension and final demand/reasons.','Check updated amount/repeat/reduction rules and the specific Magistrates’ Court appeal; no automatic payment stay.'],next:'For a historical intention notice, check the warning period that began on 4 February 2017. For a FATCA reduction request, keep the evidence for each applicable ground and any written decision.'},
 provider:{title:'A licensed provider’s activity or no-activity report',section:'195ב',intro:'The quarterly declaration under §141א applies to providers required to hold a licence under the regulated financial services law.',checks:['Check the applicable licence, quarter and whether any transactions qualify individually or in a group under regulation 3. Verify the operative indexed thresholds before declaring no activity.','For Q3 2026, check the official extension to 10 December 2026 before counting any late months. Retain the acknowledgement from the reporting system.','Check which provision the charge notice cites. The 2026 rates per full month are ₪600 for the no-activity branch and ₪6,000 for the specified activity report branch.'],next:'Use the official provider filing service to confirm the deadline and submission status.'}
};
