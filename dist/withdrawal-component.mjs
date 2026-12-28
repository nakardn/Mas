export const WITHDRAWAL_SERVICE='https://www.gov.il/he/service/withdrawal-funds';
export const CAPTURED_MONTHLY_MINIMUM=6443.85;
const DAY=86400000;
const iso=date=>date.toISOString().slice(0,10);
const calendarMonth=(year,month)=>iso(new Date(Date.UTC(year,month,1))).slice(0,7);
const validMonth=value=>typeof value==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(value);

export function withdrawalDeclarationTiming({referenceMonth,filedOn}={}){
 if(!validMonth(referenceMonth)||referenceMonth<'2025-08'||referenceMonth>'2026-12'){
  throw new RangeError('Choose an income month from August 2025 through December 2026.');
 }
 const filingDate=new Date(typeof filedOn==='string'?filedOn+'T00:00:00Z':NaN);
 if(!Number.isFinite(filingDate.getTime())||iso(filingDate)!==filedOn||filedOn<'2025-10-26'){
  throw new RangeError('Enter a valid fund receipt date on or after 26 October 2025.');
 }
 const [year,month]=referenceMonth.split('-').map(Number);
 const referenceEnd=new Date(Date.UTC(year,month,0));
 const lastDay=iso(new Date(referenceEnd.getTime()+60*DAY));
 const monthDistance=12*(filingDate.getUTCFullYear()-year)+filingDate.getUTCMonth()+1-month;
 let status='within';
 if(monthDistance<=0)status='before-month-end';
 else if(filedOn>lastDay)status='after-ordinary-window';
 else if(monthDistance>2)status='guidance-difference';
 const serviceMonths=[referenceMonth,calendarMonth(year,month),calendarMonth(year,month+1)];
 return {referenceMonth,filedOn,referenceEnd:iso(referenceEnd),lastDay,monthDistance,status,serviceMonths};
}

export function lowIncomeWithdrawal({
 year,totalMonthlyIncome,childUnder18,recordsVerified,scopeVerified,referenceMonth,filedOn,
 priorCoverageStart='',priorCoverageEnd='',
}={}){
 if(year!==2026||recordsVerified!==true||scopeVerified!==true)throw new RangeError('Verify the published service route and complete records.');
 if(typeof totalMonthlyIncome!=='number'||!Number.isFinite(totalMonthlyIncome)||totalMonthlyIncome<0||totalMonthlyIncome>1e9)throw new RangeError('Enter complete monthly income from zero to one billion shekels.');
 if(typeof childUnder18!=='boolean')throw new TypeError('Verify the statutory child condition.');
 const timing=referenceMonth!==undefined||filedOn!==undefined?withdrawalDeclarationTiming({referenceMonth,filedOn}):null;
 let priorCoverage=null;
 if(priorCoverageStart||priorCoverageEnd){
  if(!timing||!validMonth(priorCoverageStart)||!validMonth(priorCoverageEnd)||priorCoverageStart>priorCoverageEnd){
   throw new RangeError('Enter both verified months of the existing request in order.');
  }
  const sharedMonths=timing.serviceMonths.filter(month=>priorCoverageStart<=month&&month<=priorCoverageEnd);
  priorCoverage={start:priorCoverageStart,end:priorCoverageEnd,sharedMonths};
 }
 const earlierRate=timing&&timing.referenceMonth<'2026-04';
 const referenceMinimum=earlierRate?6247.67:CAPTURED_MONTHLY_MINIMUM;
 const rateVintage=earlierRate?'April 2025':'April 2026';
 const threshold=referenceMinimum*(childUnder18?2:1),monthlyGap=Math.max(0,threshold-totalMonthlyIncome);
 const incomeYear=timing?Number(timing.referenceMonth.slice(0,4)):year;
 return {year:incomeYear,rateVintage,totalMonthlyIncome,childUnder18,threshold,monthlyGap,timing,periodMultiplier:3,
  serviceAmountLimit:priorCoverage?.sharedMonths.length?null:monthlyGap*3,eligible:null,approvedWithdrawal:null,actualTax:null,legalDeadline:null,
  ...(priorCoverage?{priorCoverage}:{})};
}
