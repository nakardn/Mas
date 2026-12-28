import {incomeTax} from './tax.mjs';
export const PERIOD_POINT_VALUE=242;
const whole=(v,n,min,max)=>{if(!Number.isInteger(v)||v<min||v>max)throw new RangeError(`${n}: enter a whole number from ${min} to ${max}.`);};
const amount=(v,n)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${n}: enter a finite nonnegative amount, at most 1,000,000,000.`);};
export function monthIndex(value){if(typeof value!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(value))throw new RangeError('Use a verified calendar month in YYYY-MM format.');const [y,m]=value.split('-').map(Number);whole(y,'Calendar year',2000,2100);return y*12+m-1;}
export const monthKey=i=>`${Math.floor(i/12)}-${String(i%12+1).padStart(2,'0')}`;
function targetYear(year){if(![2024,2025,2026].includes(year))throw new RangeError('Credit calendars support tax years 2024 through 2026.');}
export function combinedImmigrantCredit({ year, immigrantPointMonths, section38Points, spouseIncome, recordsVerified } = {}) {
 targetYear(year);
 if (recordsVerified !== true) throw new RangeError('Verify the joint assessment, both spouses’ roles and the annual inputs.');
 whole(immigrantPointMonths, 'Section 35 point-months', 0, 36);
 if (![0, 1.75, 2].includes(section38Points)) throw new RangeError('Select the applicable full-year section 38 component for the comparison.');
 amount(spouseIncome, 'Nonregistered immigrant spouse’s annual income');
 const section35Credit = immigrantPointMonths * PERIOD_POINT_VALUE;
 const section38Credit = section38Points * 12 * PERIOD_POINT_VALUE;
 const threshold = 5 * (section35Credit + section38Credit);
 const exclude = spouseIncome <= threshold;
 return {
  year, spouseIncome, section35Credit, section38Credit, threshold, exclude,
  jointIncomeComponent: exclude ? 0 : spouseIncome,
  jointCreditComponent: exclude ? 0 : section35Credit + section38Credit,
 };
}
function annual(rows,year){const months=Array.from({length:12},(_,i)=>{const month=`${year}-${String(i+1).padStart(2,'0')}`;return rows.find(r=>r.month===month)??{month,stage:null,clockMonth:null,monthlyPoints:0,status:'outside-window'};});const pointMonths=months.reduce((s,r)=>s+r.monthlyPoints,0);return {months,pointMonths,annualPoints:pointMonths/12,nominalCredit:pointMonths*PERIOD_POINT_VALUE};}
export function immigrantCredit({year,arrivalMonth,presence,exclusions=[],eligibilityVerified=false,historyVerified=false}){
 targetYear(year);const start=monthIndex(arrivalMonth);if(start>year*12+11)throw new RangeError('Arrival is after the selected tax year.');
 if(eligibilityVerified!==true||historyVerified!==true)throw new RangeError('Verify section 35 status, first-time/cohort history, month classification and all requests before building the clock.');
 if(!Array.isArray(presence)||presence.length!==12||presence.some(v=>typeof v!=='boolean'))throw new RangeError('Classify actual Israeli-presence entitlement for each of the twelve selected-year months.');
 if(!Array.isArray(exclusions)||exclusions.length>60)throw new RangeError('Use at most sixty verified clock-exclusion intervals.');
 const ranges=exclusions.map(r=>{const a=monthIndex(r.start),b=monthIndex(r.end);if(a<start||b<a)throw new RangeError('Each clock exclusion must start on/after arrival and end on/after its start.');if(!['absence','regular-service','postsecondary-study'].includes(r.kind)||r.verified!==true)throw new RangeError('Verify each exclusion category, request and exact calendar-month treatment.');return {...r,a,b};}).sort((a,b)=>a.a-b.a);
 for(let i=1;i<ranges.length;i++)if(ranges[i].a<=ranges[i-1].b)throw new RangeError('Clock exclusions overlap; one month can be excluded only once.');
 const modern=Math.floor(start/12)>=2022,stages=modern?[[12,1],[18,3],[12,2],[12,1]]:[[18,3],[12,2],[12,1]],total=stages.reduce((s,[n])=>s+n,0),rows=[];
 let used=0;
 for(let i=start;used<total;i++){
  if(i>=2101*12)throw new RangeError('The classified clock extends beyond this worksheet’s calendar range.');
  const excluded=ranges.find(r=>i>=r.a&&i<=r.b);let stage=null,monthlyPoints=0,status;
  if(excluded)status='paused-'+excluded.kind;
  else{used++;let boundary=0;stage=stages.findIndex(([n])=>(boundary+=n,used<=boundary))+1;monthlyPoints=stages[stage-1][1];status='clock-month';if(Math.floor(i/12)===year&&!presence[i%12]){monthlyPoints=0;status='clock-consumed-no-presence-credit';}}
  rows.push({month:monthKey(i),clockMonth:excluded?null:used,stage,monthlyPoints,status});
 }
 const selected=annual(rows,year),calendar=Array.from(new Set(rows.map(r=>r.month.slice(0,4))),Number).map(y=>({year:y,pointMonths:rows.filter(r=>r.month.startsWith(y+'-')).reduce((s,r)=>s+r.monthlyPoints,0)}));
 return {section:'35',year,arrivalMonth,cohort:modern?'2022-and-later':'before-2022',clockLength:total,startMonth:arrivalMonth,lastClockMonth:rows.at(-1).month,exclusions:ranges.map(({a,b,...r})=>r),presence:[...presence],rows,...selected,calendar,calendarScope:'Current rules and supplied exclusions; presence reviewed only for selected year. Other-year rows are a clock illustration, not certified entitlement or money forecasts.',completeEntitlement:false};
}
export function dischargedCredit({year,releaseMonth,tier,eligibilityVerified=false,tierVerified=false}){
 targetYear(year);const release=monthIndex(releaseMonth);if(release>year*12+11)throw new RangeError('Discharge is after the selected tax year.');
 if(eligibilityVerified!==true||tierVerified!==true)throw new RangeError('Verify qualifying discharged status and the correct service-credit tier from actual records.');
 if(![1,2].includes(tier))throw new RangeError('Use the independently verified one- or two-point full-year tier.');
 const rows=Array.from({length:36},(_,i)=>({month:monthKey(release+1+i),clockMonth:i+1,stage:1,monthlyPoints:tier,status:'qualifying-period'}));
 return {section:'39A',year,releaseMonth,tier,startMonth:rows[0].month,lastClockMonth:rows.at(-1).month,clockLength:36,rows,...annual(rows,year),incomeScope:'personal-exertion income only; annual comparison below is salary-only',completeEntitlement:false};
}
export function periodCredits({year,immigrant=null,discharged=null,annualSalary=null,scopeVerified=false}){
 targetYear(year);if(scopeVerified!==true)throw new RangeError('Verify the selected components, monthly treatment and nonduplication first.');if(!immigrant&&!discharged)throw new RangeError('Select at least one verified period-based component.');
 const oleh=immigrant?immigrantCredit({...immigrant,year}):null,service=discharged?dischargedCredit({...discharged,year}):null,months=Array.from({length:12},(_,i)=>({month:`${year}-${String(i+1).padStart(2,'0')}`,immigrant:oleh?.months[i].monthlyPoints??0,discharged:service?.months[i].monthlyPoints??0})).map(r=>({...r,total:r.immigrant+r.discharged})),pointMonths=months.reduce((s,r)=>s+r.total,0),nominalCredit=pointMonths*PERIOD_POINT_VALUE;
 let comparison=null;
 if(annualSalary){const p=annualSalary;if(p.scopeVerified!==true)throw new RangeError('Verify the separate salary-only annual comparison and all other credits/bases.');for(const k of ['income','otherAnnualPoints','otherCredits','withheld'])amount(p[k],k);
  const tax=incomeTax({income:p.income,year,periods:12,points:p.otherAnnualPoints,pensionCredit:false});
  const otherNominal=tax.pointsCredit+p.otherCredits;
  const ordinaryBeforePeriod=Math.max(0,tax.beforeCredits-otherNominal);
  const creditUsed=Math.min(nominalCredit,ordinaryBeforePeriod);
  const reviewPending=tax.surcharge>0&&otherNominal+nominalCredit>tax.beforeCredits+1e-7;
  const beforePeriod=otherNominal>tax.beforeCredits+1e-7&&tax.surcharge>0?null:ordinaryBeforePeriod+tax.surcharge;
  const afterPeriod=reviewPending?null:ordinaryBeforePeriod-creditUsed+tax.surcharge;
  comparison={income:p.income,otherAnnualPoints:p.otherAnnualPoints,otherCredits:p.otherCredits,taxBeforeCredits:tax.beforeCredits+tax.surcharge,additionalTax:tax.surcharge,beforePeriod,creditUsed,unusedPeriodCredit:nominalCredit-creditUsed,afterPeriod,withheld:p.withheld,balance:afterPeriod===null?null:p.withheld-afterPeriod,reviewPending,certifiedRefund:null};
 }
 return {year,immigrant:oleh,discharged:service,months,pointMonths,annualPoints:pointMonths/12,nominalCredit,comparison,completeEntitlement:false,unusedCarryForward:false,certifiedEntitlement:null,filingDeadline:null};
}
