import {csv} from './exports.mjs';
export const EMPLOYEE_LOAN_RATE={2025:.0669,2026:.0653};
export const EMPLOYEE_LOAN_CPI_LIMIT=8640;
const amount=(v,name)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e12)throw new RangeError(name+' must be a finite nonnegative number, at most 1 trillion.');return v;};
const accrual=(v,name)=>{if(typeof v!=='number'||!Number.isFinite(v)||Math.abs(v)>1e12)throw new RangeError(name+' must be finite and between -1 trillion and 1 trillion.');return v;};
export function statutoryDailyIndex({published,nextPublished,day,daysInMonth}){
 if(![28,29,30,31].includes(daysInMonth)||!Number.isInteger(day)||day<1||day>daysInMonth)throw new RangeError('Check the calendar day and month length.');
 amount(published,'Published index');amount(nextPublished,'Next published index');if(!published||!nextPublished)throw new RangeError('Both published indices must be positive and use the same base.');
 return published+(nextPublished-published)*day/daysInMonth;
}
// This component accepts reconciled statutory balances/exposure, not raw cash repayments.
// Reg.4 balance allocation/corrections and reg.5 payroll payment dates need actual records.
export function employeeLoanMonth({year=2026,month=1,peakAggregate,employeeControlsEmployer=false,rows=[],recordsVerified=false,balanceRulesVerified=false}={}){
 if(![2025,2026].includes(year)||!Number.isInteger(month)||month<1||month>12)throw new RangeError('Choose a month in 2025 or 2026.');
 if(recordsVerified!==true||balanceRulesVerified!==true)throw new RangeError('Confirm the complete employee loan records, monthly peak and regulation 4/5 balance/timing reconciliation.');
 if(typeof employeeControlsEmployer!=='boolean')throw new RangeError('Confirm the section 3(ט) control classification.');
 amount(peakAggregate,'Peak aggregate principal');if(!Array.isArray(rows)||!rows.length||rows.length>10)throw new RangeError('Enter 1–10 loans for the same employee, employer and month.');
 const daysInMonth=new Date(Date.UTC(year,month,0)).getUTCDate(),cpiRoute=!employeeControlsEmployer&&peakAggregate<=EMPLOYEE_LOAN_CPI_LIMIT;
 const ids=new Set();const loans=rows.map((r,i)=>{
  const label=String(r.label??'').trim();if(!label||label.length>70||ids.has(label))throw new RangeError('Use a unique loan label of 1–70 characters.');ids.add(label);
  const principalDays=amount(r.principalDays,'Reconciled principal-days'),peak=amount(r.peak,'Peak statutory balance'),contractInterest=accrual(r.contractInterest,'Contract interest accrued'),balanceCorrection=amount(r.balanceCorrection??0,'Regulation 4(d) addition');
  if(peak>peakAggregate||principalDays>peak*daysInMonth+1e-7||(!peak&&principalDays))throw new RangeError('Principal-days and individual peaks must fit the monthly aggregate and calendar.');
  if(balanceCorrection>peak)throw new RangeError('A regulation 4(d) addition cannot exceed the entered peak statutory balance.');
  let prescribedInterest,rate;
  if(cpiRoute){
   if(typeof r.cpiInterest!=='number'||!Number.isFinite(r.cpiInterest)||Math.abs(r.cpiInterest)>1e12)throw new RangeError('Enter the verified CPI-route accrual, including any negative index movement.');
   prescribedInterest=r.cpiInterest;rate=null;
   if(principalDays===0&&prescribedInterest!==0)throw new RangeError('Nonzero CPI accrual requires a nonzero statutory balance exposure.');
  }else{rate=EMPLOYEE_LOAN_RATE[year];prescribedInterest=principalDays*rate/365;}
  const interestDifference=Math.max(0,prescribedInterest-contractInterest),benefit=interestDifference+balanceCorrection;
  return {label,principalDays,peak,contractInterest,balanceCorrection,prescribedInterest,rate,interestDifference,benefit};
 });
 if(peakAggregate>loans.reduce((s,r)=>s+r.peak,0)+1e-7)throw new RangeError('The aggregate peak exceeds the sum of the entered loan peaks. Include all loans.');
 if(loans.reduce((s,r)=>s+r.principalDays,0)>peakAggregate*daysInMonth+1e-7)throw new RangeError('Combined principal-days exceed the aggregate peak × calendar days.');
 const sum=k=>loans.reduce((s,r)=>s+r[k],0);
 return {year,month,daysInMonth,peakAggregate,employeeControlsEmployer,route:cpiRoute?'cpi':'annual',annualRate:cpiRoute?null:EMPLOYEE_LOAN_RATE[year],threshold:EMPLOYEE_LOAN_CPI_LIMIT,rows:loans,prescribedInterest:sum('prescribedInterest'),contractInterest:sum('contractInterest'),balanceCorrection:sum('balanceCorrection'),benefit:sum('benefit'),taxPayable:null,insurance:null,cashSalary:null};
}
export function employeeLoanCSV(r){return csv([['MAS employee-loan monthly valuation','Limited section 3(ט)(1)(א) component; not tax payable'],['Year',r.year],['Month',r.month],['Calendar days',r.daysInMonth],['Annual-rate day denominator',365],['Employee controls employer under section 3T',r.employeeControlsEmployer],['Route',r.route],['Aggregate peak',r.peakAggregate],['Annual rate',r.annualRate??'CPI route'],['Threshold',r.threshold],['Scope','One employee, one employer, no other relevant employer loans, one month. Verified statutory principal-days and regulation 4/5 reconciliation supplied by user. CPI-route accrual supplied separately. No raw repayment allocation or entitlement determined.'],['Loan','Principal-days','Peak','Prescribed accrual','Contractual accrued interest/linkage','Reg 4(d) addition','Noncash employment-income benefit'],...r.rows.map(x=>[x.label,x.principalDays,x.peak,x.prescribedInterest,x.contractInterest,x.balanceCorrection,x.benefit]),['Total benefit',r.benefit],['Tax payable','Not calculated'],['Regulations','https://www.btl.gov.il/Laws1/02_0103_100070.pdf'],['Salary note','No automatic salary, pension or insurance change. Avoid duplicating an existing payroll benefit.']].map(row=>row.map(v=>typeof v==='number'?String(v):/^[=+@-]/.test(String(v).trimStart())||[9,10,13].includes(String(v).charCodeAt(0))?"'"+v:String(v))));}
