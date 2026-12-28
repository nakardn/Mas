import {parseCalendarDate} from './service-calendar.mjs';

const within=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max;

const publicationDate={2024:'2024-03-18',2025:'2025-03-27'};

export const RECREATION_ORDER_DAY_2026=451.50;

export function recreationPayComparison2026({rateBasis,verifiedRate,eligibleDays,paid,verified}={}){
 if(verified!==true)throw new RangeError('Verify the applicable rate, days and payments for the same 2026 period.');
 if(!['extension-order','other-verified'].includes(rateBasis))throw new RangeError('Choose the confirmed rate basis.');
 const rate=rateBasis==='extension-order'?RECREATION_ORDER_DAY_2026:verifiedRate;
 if(!within(rate,.01,1e6)||Math.round(rate*100)/100!==rate)throw new RangeError('Enter the verified daily rate in shekels and agorot.');
 if(!within(eligibleDays,0,366))throw new RangeError('Enter the verified equivalent days for the payment period.');
 if(!within(paid,0,1e9)||Math.round(paid*100)/100!==paid)throw new RangeError('Enter the gross recreation pay already received in shekels and agorot.');
 const expectedCents=Math.round(Math.round(rate*100)*eligibleDays);
 const differenceCents=expectedCents-Math.round(paid*100);
 return {rate,eligibleDays,paid,expected:expectedCents/100,difference:differenceCents/100};
}

export function recreationPayReporting({year,event,paymentDate,lastEmploymentMonth}={}){
 if(![2024,2025].includes(year))throw new RangeError('Choose 2024 or 2025.');
 const july=year+'-07';
 const timing=(employeeMonth,withholdingMonth)=>({
  status:employeeMonth===withholdingMonth?'same-month':'different-months',
  employeeMonth,withholdingMonth,form102Type:10,
 });
 switch(event){
  case 'payment':
  case 'first-periodic-reduction':
   if(!parseCalendarDate(paymentDate)||!paymentDate.startsWith(year+'-')||paymentDate<publicationDate[year]){
    throw new RangeError(`Enter an actual ${year} payment on or after ${year===2024?'18 March':'27 March'}.`);
   }
   return timing(paymentDate.slice(0,7),paymentDate.slice(0,7));
  case 'officeholder':
   return timing(july,july);
  case 'full-prepayment':
   if(year!==2025)throw new RangeError('Use this special prepayment rule for 2025.');
   if(!Number.isInteger(lastEmploymentMonth)||lastEmploymentMonth<1||lastEmploymentMonth>12){
    throw new RangeError('Confirm the final employment month or that employment continued through July.');
   }
   return timing('2025-'+String(Math.min(lastEmploymentMonth,7)).padStart(2,'0'),july);
  case 'settled-before-law':
   return {status:'settled-before-law',employeeMonth:null,withholdingMonth:null,form102Type:null};
  default:
   throw new RangeError('Choose the payroll event supported by your records.');
 }
}

export function recreationPayParticipation({year,kind,dayPrice,benefitValue,payFraction,employmentFraction,thresholdFraction,averagePay,entitledDays,employerPart,verified,installment,earlierInstallments=[]}={}){
 if(![2024,2025].includes(year)||!['annual','installment','in-kind','officeholder'].includes(kind)||verified!==true)throw new RangeError('Confirm the historical year and the applicable payroll case.');
 const inKind=kind==='in-kind', periodic=kind==='installment', prorate=kind==='annual'||(!periodic&&year===2025);
 if(prorate&&!within(employmentFraction,0,1))throw new RangeError('Enter the verified share of the period worked.');
 if(employerPart!=null&&!within(employerPart,0,1e9))throw new RangeError('Enter the verified employer portion in shekels.');
 if(kind==='officeholder'){
  const reduction=471.4*(year===2025?employmentFraction:1);
  return {reduction,total:employerPart==null?null:reduction+employerPart,threshold:null,halfDay:null,dayBase:471.4};
 }
 if((year===2024||inKind)&&!within(entitledDays,0.01,366))throw new RangeError('Enter the number of recreation days the employee would have been entitled to in cash.');
 if(inKind?!within(benefitValue,0.01,1e9):!within(dayPrice,0.01,1e9))throw new RangeError(inKind?'Enter the verified taxable value of the benefit before reduction.':'Enter the verified daily rate.');
 if((prorate&&!within(payFraction,0,1))||!within(thresholdFraction,0,1)||!within(averagePay,0,1e9))throw new RangeError('Enter the verified pay average and applicable fractions.');
 const unadjustedDay=inKind?benefitValue/entitledDays:dayPrice;
 const dayBase=year===2025?Math.min(471.4,Math.max(418,unadjustedDay)):unadjustedDay;
 const threshold=(year===2025?6150:6000)*thresholdFraction;
 const halfDay=averagePay<=threshold&&(year===2025||entitledDays===5);
 const qualifyingShare=halfDay?0.5:1;
 if(periodic){
  function calculatePeriod({firstMonth,lastMonth,payFraction}={}){
   if(!Number.isInteger(firstMonth)||!Number.isInteger(lastMonth)||firstMonth<1||lastMonth>12||firstMonth>lastMonth){
    throw new RangeError('Choose the first and last covered month for each installment.');
   }
   if(!within(payFraction,0,1))throw new RangeError('Enter the verified position share for each installment.');
   const reduction=dayBase/12*(lastMonth-firstMonth+1)*payFraction*qualifyingShare;
   return {firstMonth,lastMonth,reduction};
  }
  const current=calculatePeriod(installment);
  if(current.firstMonth===1&&current.lastMonth===12)throw new RangeError('Use the annual cash option for a single full-year payment.');
  const earlier=earlierInstallments.map(calculatePeriod).sort((a,b)=>a.firstMonth-b.firstMonth);
  for(const [index,period] of earlier.entries()){
   if(period.lastMonth>=current.firstMonth||(index>0&&earlier[index-1].lastMonth>=period.firstMonth)){
    throw new RangeError('Each catch-up installment must cover separate months before the current installment.');
   }
  }
  const catchUp=earlier.reduce((sum,period)=>sum+period.reduction,0);
  const reduction=current.reduction+catchUp;
  return {reduction,total:employerPart==null?null:reduction+employerPart,threshold,halfDay,dayBase,current,earlier,catchUp};
 }
 const reduction=dayBase*(prorate?payFraction*employmentFraction:1)*qualifyingShare;
 const result={reduction,total:employerPart==null?null:reduction+employerPart,threshold,halfDay,dayBase};
 if(!inKind)return result;
 const valueAfter=benefitValue-reduction;
 return {...result,unadjustedDay,valueAfter:valueAfter>=0?valueAfter:null,total:valueAfter<0?null:result.total};
}
