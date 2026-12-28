import {parseCalendarDate,serviceCalendarReference} from './service-calendar.mjs';

export function mergerReportCalendar({mergerDate, officialDate='', filedOn='', period, confirmed}={}){
 if(confirmed!==true)return {status:'verify-records'};
 if(!['30','60-approved'].includes(period)||!parseCalendarDate(mergerDate)||(officialDate&&!parseCalendarDate(officialDate)))return {status:'check-dates'};
 const trigger=officialDate>mergerDate?officialDate:mergerDate;
 const days=period==='60-approved'?60:30;
 const result=serviceCalendarReference({serviceDate:trigger,filingDate:filedOn,serviceConfirmed:true},{days,allowFilingBeforeTrigger:true});
 if(result.status!=='reference'||result.comparison==='check-filing-date')return {status:'check-dates'};
 return {status:'reference',trigger,days,reference:result.calendarReference,comparison:result.comparison};
}

const money=(name,value,max=1e9)=>{if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>max)throw new RangeError('Invalid '+name);};
const confirm=p=>{if(p.recordsVerified!==true||p.scopeVerified!==true)throw new RangeError('Independently verify the records and supported scope');};
export function mergerLossSchedule(p={}){
 confirm(p);const {mergerYear,initialPool,annualIncome}=p;
 if(![2025,2026].includes(mergerYear)||!Array.isArray(annualIncome)||annualIncome.length!==5)throw new RangeError('Use five following years and a supported year-end merger');
 money('initial qualifying ordinary loss pool',initialPool);annualIncome.forEach(v=>money('defined eligible annual income',v));
 const quota=initialPool*.2;let remaining=initialPool,carry=0;
 const years=annualIncome.map((income,i)=>{const openingPool=remaining,priorQuota=carry,availableQuota=quota+priorQuota,incomeCap=income*.5,used=Math.min(remaining,availableQuota,incomeCap);remaining=Math.max(0,remaining-used);carry=Math.min(remaining,Math.max(0,availableQuota-used));return {year:mergerYear+i+1,income,openingPool,quota,priorQuota,availableQuota,incomeCap,used,incomeAfter:income-used,closingPool:remaining,blockedQuota:carry};});
 return {mergerYear,initialPool,quota,years,totalUsed:initialPool-remaining,balanceAfterFive:remaining,sixthYear:mergerYear+6,sixthYearOffset:null,eligibility:null,approval:null,tax:null,deadline:null};
}
export function restructuringShareBasis(p={}){
 confirm(p);const {kind,year,originalBasis,indexedBasis,marketValue,allocatedShares}=p;
 if(!['merger','asset'].includes(kind)||![2025,2026].includes(year))throw new RangeError('Supported ordinary current merger or asset-share branch only');
 for(const [k,v] of Object.entries({originalBasis,indexedBasis,marketValue,allocatedShares}))money(k,v);
 if(allocatedShares<=0||indexedBasis<originalBasis)throw new RangeError('Positive allotted units and a nondeclining independently indexed basis are required');
 const realLossReference=Math.max(0,indexedBasis-marketValue),adjustedBasis=Math.max(originalBasis,Math.min(indexedBasis,marketValue)),adjustmentDifference=adjustedBasis-originalBasis;
 return {kind,year,originalBasis,indexedBasis,marketValue,allocatedShares,realLossReference,adjustedBasis,adjustmentDifference,basisPerShare:adjustedBasis/allocatedShares,differencePerShare:adjustmentDifference/allocatedShares,companyAssetBasis:null,certifiedLoss:null,eligibility:null,approval:null,finalSaleTax:null,acquisitionDate:null,deadline:null};
}
