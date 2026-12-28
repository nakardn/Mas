import {parseCalendarDate} from './service-calendar.mjs';

export const MICRO_REPORT_SERVICE='https://www.gov.il/he/service/report-and-payment-for-micro-business-owner';
export const MICRO_PENSION_REPORT_INSTRUCTION='./legal/evidence/followup-bank-refund-routing-2024.pdf#page=9';
export const MICRO_REPRESENTATIVE_NOTICE={date:'2026-09-23',source:'./legal/evidence/followup-procedure-micro-representative-2026-08-31.pdf#page=1'};
export const MICRO_REPORT_REGULATIONS={
 original:'./legal/evidence/followup-procedure-micro-report-gazette-11554.pdf#page=2',
 amendment:'./legal/evidence/followup-procedure-micro-gazette-12133.pdf#page=2',
 guidance:'https://www.gov.il/BlobFolder/policy/represent-info-07122025-1/he/IncomeTax_represent-info-071225-1.pdf#page=2'
};
export const MICRO_REPORT_DEADLINES={
 2024:{date:'2025-07-31',qualifyingReceiptsDate:'2025-12-31',source:'https://www.gov.il/en/pages/sa150625-1',fullReturn:'https://www.gov.il/he/service/reporting-and-payment-2024-annual-tax-report-for-individuals'},
 2025:{date:'2026-08-31',source:MICRO_REPORT_SERVICE,fullReturn:'https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals'},
 2026:{date:'2027-03-31',source:MICRO_REPORT_SERVICE,fullReturn:'https://www.gov.il/he/departments/topics/annual-tax-reports-for-itc'}
};
export function microReportTiming({year,filing='',taxDue='',payment='',qualifyingReceiptsConfirmed=false,representativeExtensionConfirmed=false,adjustedDate='',adjustmentConfirmed,adjustmentScope='both',unfiled=false,unpaid=false,asOf=''}={}){
 if(!Number.isInteger(year)||!Object.hasOwn(MICRO_REPORT_DEADLINES,year))return null;
 const dates=MICRO_REPORT_DEADLINES[year];
 const qualifyingReceiptsExtension=Boolean(dates.qualifyingReceiptsDate&&qualifyingReceiptsConfirmed===true);
 const yearEnd=`${year}-12-31`,published=qualifyingReceiptsExtension?dates.qualifyingReceiptsDate:dates.date;
 const representativeExtension=year===2025&&representativeExtensionConfirmed===true;
 const filingReference=representativeExtension?MICRO_REPRESENTATIVE_NOTICE.date:published;
 const filingCovered=adjustmentScope==='filing'||adjustmentScope==='both';
 const paymentCovered=adjustmentScope==='payment'||adjustmentScope==='both';
 const confirmed=adjustmentConfirmed===true && (filingCovered||paymentCovered) && parseCalendarDate(adjustedDate)
  && (!filingCovered||adjustedDate>=filingReference) && (!paymentCovered||adjustedDate>=published);
 const deadline=confirmed&&filingCovered?adjustedDate:filingReference;
 const paymentDeadline=confirmed&&paymentCovered?adjustedDate:published;
 const comparison=(value,deadline)=>!parseCalendarDate(value)||value<=yearEnd?null
  : value<deadline?'before':value===deadline?'on':'after';
 const filingPending=unfiled===true;
 const paymentPending=taxDue==='yes'&&unpaid===true;
 return {
  ordinaryDate:`${year+1}-03-31`,published,deadline,qualifyingReceiptsExtension,
  adjustment:!adjustedDate?'none':confirmed?'used':'review',
  ...(representativeExtension?{representativeExtension}:{}),
  ...(representativeExtension||deadline!==paymentDeadline?{paymentDeadline}:{}),
  filing:comparison(filingPending?asOf:filing,deadline),payment:taxDue==='yes'?comparison(paymentPending?asOf:payment,paymentDeadline):null,
  filingPending,paymentPending,
  taxDue:taxDue==='yes'||taxDue==='no'?taxDue:null
 };
}

export const MICRO_CEILING_2026=122833;
export const MICRO_CEILINGS=Object.freeze({2024:120000,2025:120000,2026:MICRO_CEILING_2026});
export const MICRO_MODES=Object.freeze(['ordinary','compensation-overflow','exit-transition']);
export const MICRO_ASSET_LAW='./legal/evidence/amendment-266.pdf#page=26';
export const MICRO_ASSET_FORM='./legal/evidence/followup-procedure-capital-treatment-2025-form1399.pdf#page=1';
export const MICRO_EXIT_FILING_GUIDE='./legal/evidence/deposit-annual2025.pdf#page=20';
export const MICRO_CERTIFICATE_INSTRUCTION='./legal/evidence/followup-procedure-micro-withholding-2026.pdf';
export function microWithholdingCertificate({fileChange,paymentDate,validFrom,validTo,paymentCovered}={}){
 if(!['new','reclassified','other'].includes(fileChange))return {status:'choose-file'};
 if(paymentCovered!=='yes')return {status:paymentCovered==='no'?'other-payment':'check-certificate'};
 if(![paymentDate,validFrom,validTo].every(value=>parseCalendarDate(value)))return {status:'check-dates'};
 if(validTo<validFrom)return {status:'reversed-range'};
 const comparison=paymentDate<validFrom?'before':paymentDate>validTo?'after':'within';
 return {status:'compared',comparison,paymentDate,validFrom,validTo};
}
const amount=(v,label)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(label+' must be a finite amount between 0 and 1,000,000,000.');return v;};
/** Income-component arithmetic only: route, taxable receipt classification and
 * deduction entitlement must be independently verified. Never files a return. */
export function microBusinessIncome({year=2026,mode='ordinary',tradeTurnover=0,warCompensation=0,directBenefits=0,recordsVerified=false,routeVerified=false,priorYearCompensationRequestVerified=false}={}){
 if(![2024,2025,2026].includes(year))throw new RangeError('Choose a tax year from 2024 through 2026.');
 if(!MICRO_MODES.includes(mode))throw new RangeError('Choose one of the stated routes.');
 if(recordsVerified!==true||routeVerified!==true)throw new RangeError('Verify both the receipt records and the selected route before calculating.');
 amount(tradeTurnover,'VAT-law business turnover');amount(warCompensation,'Qualifying indirect-damage compensation');amount(directBenefits,'Separate taxable direct National Insurance benefits');
 const ceiling=MICRO_CEILINGS[year];
 const priorYearCompensationRequestRequired=year<2026&&warCompensation>0&&mode!=='compensation-overflow';
 if(priorYearCompensationRequestRequired&&priorYearCompensationRequestVerified!==true)throw new RangeError('Verify that the request to apply the turnover regulations to this 2024 or 2025 compensation is in place.');
 const turnover=tradeTurnover+warCompensation,totalReceipts=turnover+directBenefits;
 if(totalReceipts>1e9)throw new RangeError('Combined modeled receipts must not exceed 1,000,000,000.');
 if(mode==='ordinary'&&turnover>ceiling)throw new RangeError(`Combined business turnover and qualifying compensation exceed the ordinary ${year} ceiling. Review whether an overflow or exit-year route applies.`);
 if(mode==='compensation-overflow'&&(tradeTurnover>ceiling||turnover<=ceiling||warCompensation<=0))throw new RangeError('Compensation overflow requires business turnover within the ceiling and qualifying compensation that takes the combined amount above it.');
 const deductionBase=mode==='compensation-overflow'?tradeTurnover:turnover;
 const beforeCap=deductionBase*.3,deductionCap=mode==='exit-transition'?ceiling*.3:null;
 const deduction=deductionCap===null?beforeCap:Math.min(beforeCap,deductionCap),businessComponent=turnover-deduction;
 return {year,mode,ceiling,tradeTurnover,warCompensation,directBenefits,turnover,totalReceipts,ceilingExcess:Math.max(turnover-ceiling,0),deductionBase,beforeCap,deductionCap,deduction,businessComponent,incomeComponent:businessComponent+directBenefits,priorYearCompensationRequestVerified:priorYearCompensationRequestRequired&&priorYearCompensationRequestVerified,boundaryReview:mode==='compensation-overflow'&&tradeTurnover===ceiling,filingRoute:mode==='ordinary'?'verify-short-report-or-full-return':'full-annual-review',eligibilityDetermined:false,finalTax:null,refund:null};
}

export function microAssetYears(firstUseYear,saleYear){
 if(!Number.isInteger(saleYear)||!Object.hasOwn(MICRO_CEILINGS,saleYear)||!Number.isInteger(firstUseYear)||firstUseYear<1900||firstUseYear>saleYear)return [];
 const first=Math.max(2024,firstUseYear);
 return Array.from({length:saleYear-first+1},(_,i)=>first+i);
}

function moneyAgorot(value,label){
 if(typeof value!=='string'||!/^\d{1,10}(?:\.\d{1,2})?$/.test(value.trim())||Number(value)>1e9)throw new RangeError('Enter '+label+' in shekels and agorot.');
 return Math.round(Number(value)*100);
}

export function microPensionReport({certified='',reported='',confirmed=false}={}){
 if(confirmed!==true)return {status:'confirm-records'};
 if(certified===''||reported==='')return {status:'amounts-needed'};
 const certificate=moneyAgorot(certified,'the certified contribution total');
 const report=moneyAgorot(reported,'the short-report contribution amount');
 return {status:'compared',difference:(report-certificate)/100};
}

export function microAssetSale({firstUseYear,saleYear,saleValue,years,confirmed}={}){
 const expected=microAssetYears(firstUseYear,saleYear);
 if(!expected.length||!Array.isArray(years)||years.length!==expected.length)throw new RangeError('Check the sale year and confirm each listed asset-use year.');
 if(confirmed!==true)throw new RangeError('Confirm the sale value, asset use and deduction evidence.');
 const proceeds=moneyAgorot(saleValue,'the sale value');
 const rows=expected.map((year,i)=>{
  const entry=years[i];
  if(entry?.year!==year||!['claimed','not-claimed'].includes(entry.status))throw new RangeError('Check whether the 30% deduction applied in '+year+'.');
  const added=entry.status==='claimed'?moneyAgorot(entry.maximum,'the verified maximum for '+year):0;
  return {year,status:entry.status,added};
 });
 const addition=rows.reduce((sum,row)=>sum+row.added,0);
 return {saleYear,saleValue:proceeds/100,addition:addition/100,adjustedSaleValue:(proceeds+addition)/100,
  years:rows.map(({year,status,added})=>({year,status,addition:added/100}))};
}
