// Route components, not a complete rental return. See research/rentals.md.
import {parseCalendarDate,serviceCalendarReference} from './service-calendar.mjs';

export const RENT_RULES=Object.freeze({monthlyExemption:5654,tenantDeductionCap:90000,domesticRate:.10,foreignRate:.15});
export const RENT_MONTHS=Object.freeze(['January','February','March','April','May','June','July','August','September','October','November','December']);
function yearCheck(year){if(![2023,2024,2025,2026].includes(year))throw new RangeError('Supported rental years are 2023 through 2026.');}
export function rentalExemptionCeiling(year){
 yearCheck(year);
 return year===2023?5471:RENT_RULES.monthlyExemption;
}
export function rentalPaymentReference({year,advances,paymentDate,adjustedDate,adjustmentConfirmed}={}){
 yearCheck(year);
 const servicePageDate=`${year+1}-01-31`;
 if(advances==='paid')return {status:'review-advances',servicePageDate};
 if(advances!=='none')return {status:'verify-advances',servicePageDate};
 return {
  ...serviceCalendarReference({
   serviceDate:`${year}-12-31`,serviceConfirmed:true,filingDate:paymentDate,adjustedDate,adjustmentConfirmed,
  },{
   days:30,allowFilingBeforeTrigger:true,
   skipLastDay:date=>date.getUTCDay()===6?'Saturday statutory rest day':'',
  }),
  servicePageDate,
 };
}
function amounts(values){for(const [k,v] of Object.entries(values))if(!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${k} must be a finite amount from 0 to 1,000,000,000`);}
export function rentalSaleDepreciation({saleValue,remainingAcquisitionValue,maximumDepreciation,annualAmounts,verified}={}){
 if(verified!==true)throw new RangeError('Confirm the property, the periods taxed at 10% and the independently verified values.');
 let years;
 if(annualAmounts!=null){
  if(!Array.isArray(annualAmounts)||annualAmounts.length<1||annualAmounts.length>50)throw new RangeError('Enter between one and 50 years.');
  const seen=new Set();
  years=annualAmounts.map(({year,amount})=>{
   if(!Number.isInteger(year)||year<1900||year>9999||seen.has(year))throw new RangeError('Enter one row per tax year.');
   seen.add(year);
   amounts({amount});
   if(Math.round(amount*100)/100!==amount)throw new RangeError('Enter each year’s depreciation in shekels and agorot.');
   return {year,amount};
  });
  maximumDepreciation=years.reduce((sum,row)=>sum+Math.round(row.amount*100),0)/100;
 }
 amounts({saleValue,remainingAcquisitionValue,maximumDepreciation});
 for(const amount of [saleValue,remainingAcquisitionValue,maximumDepreciation]){
  if(Math.round(amount*100)/100!==amount)throw new RangeError('Enter the verified amounts in shekels and agorot.');
 }
 const sale=Math.round(saleValue*100),basis=Math.round(remainingAcquisitionValue*100),adjustment=Math.round(maximumDepreciation*100);
 return {saleValue,remainingAcquisitionValue,maximumDepreciation,...(years&&{years}),adjustedSaleValue:(sale+adjustment)/100,
  nominalBefore:(sale-basis)/100,nominalAfter:(sale+adjustment-basis)/100};
}

export function rentalOverlap({year,letFrom,letTo,paidFrom,paidTo}={}){
 yearCheck(year);
 if(![letFrom,letTo,paidFrom,paidTo].every(value=>parseCalendarDate(value))){
  throw new RangeError('Enter four valid dates from your rental or care records.');
 }
 if(letFrom>letTo||paidFrom>paidTo)throw new RangeError('Each last day must be on or after its first day.');
 // ISO dates sort chronologically. Include the last covered day of each period.
 const from=[letFrom,paidFrom,`${year}-01-01`].sort().at(-1);
 const to=[letTo,paidTo,`${year}-12-31`].sort()[0];
 return from<=to?{from,to}:null;
}

export function domesticRental({year=2026,gross,tenantRelief=false,qualifyingPaid=0,scopeVerified=false,tenantConditionsVerified=false}){
 yearCheck(year);amounts({gross,qualifyingPaid});if(scopeVerified!==true)throw new RangeError('Verify the individual, domestic residential, nonbusiness route');
 if(typeof tenantRelief!=='boolean')throw new RangeError('Specify whether section 122(f) is used');
 if(!tenantRelief&&qualifyingPaid!==0)throw new RangeError('Qualifying payments require the separately verified section 122(f) route');
 if(tenantRelief&&tenantConditionsVerified!==true)throw new RangeError('Verify the sole-dwelling, family, payment and overlapping-period conditions');
 const deduction=tenantRelief?Math.min(gross,qualifyingPaid,RENT_RULES.tenantDeductionCap):0,base=gross-deduction;
 return {year,gross,tenantRelief,qualifyingPaid,deduction,unrelievedPayment:qualifyingPaid-deduction,base,rate:RENT_RULES.domesticRate,routeTax:base*RENT_RULES.domesticRate,completeTax:false};
}
export function foreignRental({year=2026,gross,depreciation=0,scopeVerified=false}){
 yearCheck(year);amounts({gross,depreciation});if(scopeVerified!==true)throw new RangeError('Verify the individual, nonbusiness foreign-property route and Israeli tax depreciation');
 if(depreciation>gross)throw new RangeError('Depreciation exceeding rent needs separate loss/route review; this worksheet supports a nonnegative base');
 const base=gross-depreciation;
 return {year,gross,depreciation,base,rate:RENT_RULES.foreignRate,routeTax:base*RENT_RULES.foreignRate,foreignCredit:0,completeTax:false};
}
export function rentalExemptionMonth({household,selected,year=2026}){
 amounts({household,selected});if(selected>household)throw new RangeError('Selected-property rent must be part of total household residential rent');
 const ceiling=rentalExemptionCeiling(year),excess=Math.max(0,household-ceiling),adjustedCeiling=Math.max(0,ceiling-excess),exempt=Math.min(selected,adjustedCeiling);
 return {household,selected,ceiling,excess,adjustedCeiling,exempt,taxableBeforeExpenses:selected-exempt};
}
export function rentalExemptionYear({year=2026,months,apportionableExpenses=0,scopeVerified=false}){
 yearCheck(year);if(scopeVerified!==true)throw new RangeError('Verify monthly household aggregation, selected-property exemption eligibility and expense allocation');
 if(!Array.isArray(months)||months.length!==12)throw new RangeError('Supply all twelve months separately; do not annualize an average');
 amounts({apportionableExpenses});const rows=months.map((m,i)=>({...rentalExemptionMonth({...m,year}),month:RENT_MONTHS[i]}));
 const sum=k=>rows.reduce((s,m)=>s+m[k],0),household=sum('household'),selected=sum('selected'),exempt=sum('exempt'),taxableBeforeExpenses=sum('taxableBeforeExpenses');
 if(apportionableExpenses>selected)throw new RangeError('Expense-over-income cases need separate review; this worksheet does not establish rental losses');
 const expenseFraction=selected?taxableBeforeExpenses/selected:0,allowedExpenses=apportionableExpenses*expenseFraction,ordinaryBase=taxableBeforeExpenses-allowedExpenses;
 return {year,months:rows,household,selected,exempt,taxableBeforeExpenses,apportionableExpenses,expenseFraction,allowedExpenses,ordinaryBase,completeTax:false};
}
export const RENT_EXAMPLES=Object.freeze([
 Object.freeze({id:'tenant1',mode:'domestic',label:'§122(f) · example 1',gross:150000,paid:110000}),
 Object.freeze({id:'tenant2',mode:'domestic',label:'§122(f) · example 2',gross:150000,paid:80000}),
 Object.freeze({id:'tenant3',mode:'domestic',label:'§122(f) · example 3',gross:70000,paid:80000}),
 Object.freeze({id:'exempt1',mode:'exemption',label:'Monthly exemption · example 1',household:6000,selected:6000,expenses:0}),
 Object.freeze({id:'exempt2',mode:'exemption',label:'Proportionate expenses · example 2',household:6000,selected:6000,expenses:25000}),
 Object.freeze({id:'exempt3',mode:'exemption',label:'Two dwellings · example 3',household:7000,selected:3000,expenses:0})
]);
