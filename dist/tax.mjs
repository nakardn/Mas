// Sources and independently published fixtures are documented in tests/fixtures.json.
import {donationRelief} from './donations.mjs';
import {payrollWholeShekels} from './payroll-rounding.mjs';
export const RULES = Object.freeze({year:2026,point:242,niLow:7703,niCap:51910,pensionCap:679,surchargeThreshold:60130});
export const BRACKETS=Object.freeze([[7010,.10],[10060,.14],[19000,.20],[25100,.31],[46690,.35],[Infinity,.47]].map(Object.freeze));
export const BRACKETS_2025=Object.freeze([[7010,.10],[10060,.14],[16150,.20],[22440,.31],[46690,.35],[Infinity,.47]].map(Object.freeze));
// Both years use these thresholds in the Tax Authority's earned-income tables.
export const BRACKETS_2024=BRACKETS_2025;
export const BRACKETS_2023=Object.freeze([[6790,.10],[9730,.14],[15620,.20],[21710,.31],[45180,.35],[Infinity,.47]].map(Object.freeze));
const earnedBrackets={2024:BRACKETS_2024,2025:BRACKETS_2025,2026:BRACKETS};
const historicalEarnedBrackets={
 2015:[[5270,.10],[9000,.14],[13990,.21],[19980,.31],[41790,.34],[Infinity,.48]],
 2016:[[5220,.10],[8920,.14],[13860,.21],[19800,.31],[41410,.34],[Infinity,.48]],
 2017:[[6220,.10],[8920,.14],[14320,.20],[19900,.31],[41410,.35],[Infinity,.47]],
 2018:[[6240,.10],[8950,.14],[14360,.20],[19960,.31],[41530,.35],[Infinity,.47]],
 2019:[[6310,.10],[9050,.14],[14530,.20],[20200,.31],[42030,.35],[Infinity,.47]],
 2020:[[6330,.10],[9080,.14],[14580,.20],[20260,.31],[42160,.35],[Infinity,.47]],
 2021:[[6290,.10],[9030,.14],[14490,.20],[20140,.31],[41910,.35],[Infinity,.47]],
 2022:[[6450,.10],[9240,.14],[14840,.20],[20620,.31],[42910,.35],[Infinity,.47]],
 2023:BRACKETS_2023
};
export const MONTHLY_EARNED_SURCHARGE_THRESHOLDS=Object.freeze({
 2015:67560,2016:66960,2017:53333,2018:53490,2019:54130,2020:54300,2021:53970,2022:55270,2023:58190,
 2024:RULES.surchargeThreshold,2025:RULES.surchargeThreshold,2026:RULES.surchargeThreshold
});
export function earnedSurchargeThreshold(year,periods=1){
 // The published 2017 monthly reference is rounded. The annual threshold is exact.
 return year===2017&&periods===12?640000:MONTHLY_EARNED_SURCHARGE_THRESHOLDS[year]*periods;
}
function nonnegative(values){for(const [name,value] of Object.entries(values))if(!Number.isFinite(value)||value<0)throw new RangeError(`${name} must be a finite nonnegative number`);}
function decimalUnits(value){
 const [coefficient,exponent='0']=String(value).split(/[eE]/);
 const [whole,fraction='']=coefficient.split('.');
 const shift=Number(exponent)-fraction.length;
 return {units:BigInt(whole+fraction)*10n**BigInt(Math.max(0,shift)),scale:10n**BigInt(Math.max(0,-shift))};
}
function earnedTaxUnits({income,year=2026,periods=1,credits=0}){
 nonnegative({income,credits});
 if(!Number.isInteger(year)||!Object.hasOwn(MONTHLY_EARNED_SURCHARGE_THRESHOLDS,year)||![1,12].includes(periods))throw new RangeError('Choose a supported year and monthly or annual period.');
 const brackets=earnedBrackets[year]??historicalEarnedBrackets[year];
 const pay=decimalUnits(income),relief=decimalUnits(credits),scale=pay.scale>relief.scale?pay.scale:relief.scale;
 const payUnits=pay.units*(scale/pay.scale),creditUnits=relief.units*(scale/relief.scale);
 let previous=0n,taxUnits=0n;
 for(const [ceiling,rate] of brackets){
  if(payUnits<=previous)break;
  const upper=Number.isFinite(ceiling)?BigInt(ceiling*periods)*scale:payUnits;
  const slice=(payUnits<upper?payUnits:upper)-previous;
  taxUnits+=slice*BigInt(Math.round(rate*100));
  previous=upper;
 }
 const surchargeStart=BigInt(earnedSurchargeThreshold(year,periods))*scale;
 if(payUnits>surchargeStart)taxUnits+=(payUnits-surchargeStart)*(year<2017?2n:3n);
 taxUnits-=creditUnits*100n;
 return {taxUnits:taxUnits>0n?taxUnits:0n,scale};
}
function roundedTaxAgorot({taxUnits,scale}){
 const roundedCents=(2n*taxUnits+scale)/(2n*scale);
 return Number(roundedCents/100n)+Number(roundedCents%100n)/100;
}
export function incomeTaxRoundedToAgorot(input){return roundedTaxAgorot(earnedTaxUnits(input));}

function annualizedPayrollWithholding(wage,points,payPeriods) {
 if(!Number.isFinite(points)||points<0||points>100) throw new RangeError('Enter verified credit points from 0 to 100.');
 const roundedWage=payrollWholeShekels(wage).rounded;
 const pointUnits=decimalUnits(points);
 const annualCredits=Number(pointUnits.units*BigInt(RULES.point*12))/Number(pointUnits.scale);
 const annualized=roundedWage*payPeriods;
 const {taxUnits,scale}=earnedTaxUnits({income:annualized,year:2026,periods:12,credits:annualCredits});
 const divisor=scale*BigInt(payPeriods)*100n;
 const whole=taxUnits/divisor;
 const rounded=whole+(taxUnits%divisor*100n>divisor*49n?1n:0n);
 return {roundedWage,annualized,annualCredits,annualTax:Number(taxUnits)/Number(scale)/100,
  beforeRounding:Number(taxUnits)/Number(divisor),withholding:Number(rounded)};
}
export function dailyWageWithholding({wage,points,confirmed} = {}) {
 if(confirmed!==true) throw new RangeError('Confirm that Schedule B applies to this day’s pay and that the credit points are verified.');
 return annualizedPayrollWithholding(wage,points,300);
}
export function householdNonresidentWithholding({wage,points,confirmed} = {}) {
 if(confirmed!==true) throw new RangeError('Confirm that Schedule C applies to this pay and verify the actual payroll credit points.');
 return annualizedPayrollWithholding(wage,points,12);
}
export function incomeTaxDifferenceRoundedToAgorot({incomeBefore,incomeAfter,year=2026,periods=12,credits=0}){
 nonnegative({incomeBefore,incomeAfter});
 if(incomeAfter<incomeBefore)throw new RangeError('The comparison income must not be below the starting income.');
 const before=earnedTaxUnits({income:incomeBefore,year,periods,credits}),after=earnedTaxUnits({income:incomeAfter,year,periods,credits});
 const scale=before.scale>after.scale?before.scale:after.scale;
 return roundedTaxAgorot({taxUnits:after.taxUnits*(scale/after.scale)-before.taxUnits*(scale/before.scale),scale});
}
// The salary explorer and the impact analyzer share the same expression
// order. Keep the BigInt withholding path above separate.
export const SALARY_POLICY=Object.freeze({
 ...RULES, brackets:BRACKETS, surchargeRate:.03, pensionLimit:.07, pensionRelief:.35,
 nationalLow:.0104, nationalHigh:.07, healthLow:.0323, healthHigh:.0517,
 employerLow:.0451, employerHigh:.076
});
const numbers={add:(a,b)=>a+b, sub:(a,b)=>a-b, mul:(a,b)=>a*b, div:(a,b)=>a/b, min:Math.min, max:Math.max};

function taxFormula({income,periods,points,pointMonths,pensionContributions,insuredIncome,pensionCredit},
                    brackets,policy,{add,sub,mul,min,max}){
 let previous=0;
 const bands=brackets.map(([ceiling,rate])=>{
  const to=ceiling*periods;
  const base=max(0,sub(to===Infinity?income:min(income,to),previous));
  const band={from:previous,to,rate,base,tax:mul(base,rate)};
  previous=to;
  return band;
 });
 const beforeCredits=bands.reduce((sum,b)=>add(sum,b.tax),0);
 const surcharge=mul(max(0,sub(income,policy.surchargeThreshold*periods)),policy.surchargeRate);
 const pointsCredit=mul(mul(points,policy.point),pointMonths);
 // Only standard insured employee deposits. Uninsured-income relief and s.47 excluded.
 const eligiblePension=min(min(pensionContributions,policy.pensionCap*periods),mul(min(income,insuredIncome),policy.pensionLimit));
 const retirementCredit=pensionCredit?mul(eligiblePension,policy.pensionRelief):0;
 const due=add(beforeCredits,surcharge), nominal=add(pointsCredit,retirementCredit);
 const usedCredits=min(due,nominal);
 return {bands,beforeCredits,surcharge,pointsCredit,retirementCredit,usedCredits,
  unusedCredits:sub(nominal,usedCredits),income:max(0,sub(due,usedCredits))};
}
export function incomeTax({income,year=2026,periods=1,points=0,pointMonths=periods,pensionContributions=0,insuredIncome=income,pensionCredit=true}){
 nonnegative({income,points,pointMonths,pensionContributions,insuredIncome});
 if(!Number.isInteger(year)||!Object.hasOwn(earnedBrackets,year))throw new RangeError('Supported income-tax years: 2024 through 2026');
 if(![1,12].includes(periods)||pointMonths>periods)throw new RangeError('Invalid tax period');
 return taxFormula({income,periods,points,pointMonths,pensionContributions,insuredIncome,pensionCredit},
  earnedBrackets[year],SALARY_POLICY,numbers);
}
export function bracketWideningComparison({taxablePay,monthlyCredits=0}={}){
 nonnegative({taxablePay,monthlyCredits});
 const taxUnder=year=>{
  const {beforeCredits,surcharge}=incomeTax({income:taxablePay,year});
  return Math.max(0,beforeCredits+surcharge-monthlyCredits);
 };
 const earlier=taxUnder(2025),updated=taxUnder(2026);
 return {earlier,updated,monthlyDifference:earlier-updated};
}
export function reconcileEarly2026Withholding({taxablePay,monthlyCredits=0,months,withheld,correction=0,payslips}={}){
 if(![1,2,3].includes(months))throw new RangeError('Select one to three consecutive months starting in January 2026.');
 nonnegative({withheld,correction});
 const cents=value=>Math.round(value*100+1e-7);
 const withheldCents=cents(withheld),correctionCents=cents(correction);
 if(withheld>1e9||correction>withheld||Math.abs(withheld-withheldCents/100)>1e-7||Math.abs(correction-correctionCents/100)>1e-7){
  throw new RangeError('Enter shekels and agorot, with any separate correction at or below the withholding entered.');
 }
 if(payslips!==undefined&&(!Array.isArray(payslips)||payslips.length!==months)){
  throw new RangeError('Enter taxable pay and credits for every selected payslip.');
 }
 const periods=payslips??Array.from({length:months},()=>({taxablePay,monthlyCredits}));
 const comparisons=periods.map(period=>{
  if(!period||typeof period.monthlyCredits!=='number') throw new RangeError('Enter the verified credits for each payslip.');
  const tax=year=>cents(incomeTaxRoundedToAgorot({income:period.taxablePay,year,credits:period.monthlyCredits}));
  return {earlier:tax(2025),updated:tax(2026)};
 });
 const earlier=comparisons.reduce((sum,row)=>sum+row.earlier,0),updated=comparisons.reduce((sum,row)=>sum+row.updated,0);
 const actual=withheldCents-correctionCents;
 return {earlier:earlier/100,updated:updated/100,netWithheld:actual/100,bracketReduction:(earlier-updated)/100,difference:(actual-updated)/100,
  ...(payslips?{monthly:comparisons.map(row=>({earlier:row.earlier/100,updated:row.updated/100,reduction:(row.earlier-row.updated)/100}))}:{})};
}
export function salaryFormula({salary=18000,points=2.25,pensionRate=6,pensionBase=salary,pensionCredit=true,taxableBenefits=0,insuranceBenefits=taxableBenefits},policy,ops=numbers){
 const {add,sub,mul,div,min,max}=ops;
 if(ops===numbers){
  nonnegative({salary,points,pensionRate,pensionBase,taxableBenefits,insuranceBenefits});
  if(pensionRate>100)throw new RangeError('Invalid pension rate');
 }
 const taxableSalary=add(salary,taxableBenefits),insuranceSalary=add(salary,insuranceBenefits);
 const insuredIncome=min(taxableSalary,pensionBase),pension=div(mul(insuredIncome,pensionRate),100);
 if(ops===numbers)nonnegative({taxableSalary,insuranceSalary,pension});
 const tax=taxFormula({income:taxableSalary,points,pensionContributions:pension,insuredIncome,pensionCredit,periods:1,pointMonths:1},
  policy.brackets,policy,ops);
 const low=min(insuranceSalary,policy.niLow),high=max(0,sub(min(insuranceSalary,policy.niCap),policy.niLow));
 const national=add(mul(low,policy.nationalLow),mul(high,policy.nationalHigh));
 const health=add(mul(low,policy.healthLow),mul(high,policy.healthHigh));
 const taxes=add(add(tax.income,national),health),net=sub(sub(salary,taxes),pension);
 return {...tax,salary,taxableBenefits,insuranceBenefits,taxableSalary,insuranceSalary,insuredIncome,points,national,health,pension,taxes,net,
  cashShortfall:max(0,sub(0,net)),effective:ops===numbers?(salary?taxes/salary:0):undefined,
  employerNI:add(mul(low,policy.employerLow),mul(high,policy.employerHigh))};
}
export function calculate(input={}){
 return salaryFormula(input,SALARY_POLICY);
}
// Income tax only. National Insurance must be calculated month by month.
export function annualEstimate({year=2025,gross=0,withheld=0,points=2.25,pointMonths=12,pension=0,insuredIncome=gross,pensionCredit=true,donations=0}={}){
 nonnegative({gross,withheld,pension});const tax=incomeTax({income:gross,year,periods:12,points,pointMonths,pensionContributions:pension,insuredIncome,pensionCredit});
 const donation=donationRelief({year,donations,taxableIncome:gross,taxAvailable:tax.income}),income=tax.income-donation.creditUsed;
 return {...tax,year,gross,withheld,donation,income,usedCredits:tax.usedCredits+donation.creditUsed,unusedCredits:tax.unusedCredits+donation.unusedCredit,balance:withheld-income};
}
export function includedVAT(amount){nonnegative({amount});return amount*18/118;}

// Compare the credit actually used at the same salary and pension settings.
export function salaryPointsComparison({basePoints,totalPoints,...input}={}){
 nonnegative({basePoints,totalPoints});
 const baseline=calculate({...input,points:basePoints});
 const next=calculate({...input,points:totalPoints});
 return {baseline,next,saving:baseline.income-next.income};
}
