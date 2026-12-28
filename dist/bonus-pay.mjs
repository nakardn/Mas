import {incomeTax,incomeTaxDifferenceRoundedToAgorot} from './tax.mjs';
const cents=(value,label)=>{
 if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1e9||!/^\d+(?:\.\d{1,2})?$/.test(String(value)))throw new RangeError(label+' must be a nonnegative amount up to ₪1,000,000,000, with at most two decimal places.');
 const [whole,fraction='']=String(value).split('.');return Number(whole)*100+Number(fraction.padEnd(2,'0'));
};
const paymentRoutes={
 monthly:{factor:12,rule:'4(a)'},
 daily:{factor:300,rule:'4(b)'},
 liquidation:{factor:12,rule:'4(a)'},
};

export function irregularPayWithholding({route,direction,bonus,before,after,actual,confirmed}={}){
 if(confirmed!==true||!Object.hasOwn(paymentRoutes,route)) return {status:'confirm'};
 if(direction==='applies') return {status:'direction'};
 if(direction!=='none') return {status:'check-direction'};
 const {factor,rule}=paymentRoutes[route];
 const payment=cents(bonus,'Irregular payment');
 const baseline=cents(before,'Withholding on regular pay');
 const increased=cents(after,'Withholding on regular pay plus the slice');
 if(payment===0||increased<baseline){
  throw new RangeError('Enter a positive payment and check that the withholding with the slice is at least the amount without it.');
 }
 const comparison=(increased-baseline)*factor;
 const minimum=route==='liquidation'?Math.ceil(payment/4):null;
 const reference=Math.max(comparison,minimum??0);
 const actualCents=actual==null?null:cents(actual,'Actual withholding from the irregular payment');
 return {
  status:'reference',factor,rule,slice:bonus/factor,taxDifference:(increased-baseline)/100,
  comparison:comparison/100,minimum:minimum===null?null:minimum/100,reference:reference/100,
  abovePayment:reference>payment,difference:actualCents===null?null:(actualCents-reference)/100,
 };
}

export function bonusPayIllustration({year=2026,taxableMonthlyPay,bonus,monthlyCredits=0,scopeVerified=false}={}){
 if(![2025,2026].includes(year))throw new RangeError('Choose 2025 or 2026.');
 if(scopeVerified!==true)throw new RangeError('Verify the monthly-salary route, irregular payment and fixed credit assumptions first.');
 const payCents=cents(taxableMonthlyPay,'Monthly taxable pay'),bonusCents=cents(bonus,'Irregular payment'),creditCents=cents(monthlyCredits,'Fixed monthly credits');
 const incomeBefore=payCents*12/100,incomeAfter=(payCents*12+bonusCents)/100,annualCredits=creditCents*12/100;
 const before=incomeTax({income:incomeBefore,year,periods:12,pensionCredit:false}),after=incomeTax({income:incomeAfter,year,periods:12,pensionCredit:false});
 if([before,after].some(r=>r.surcharge>0&&annualCredits>r.beforeCredits+1e-7))throw new RangeError('Credits reach the additional-tax layer; the complete coordination rule needs separate review.');
 const annualBefore=Math.max(0,before.beforeCredits+before.surcharge-annualCredits),annualAfter=Math.max(0,after.beforeCredits+after.surcharge-annualCredits);
 const taxEffect=incomeTaxDifferenceRoundedToAgorot({incomeBefore,incomeAfter,year,periods:12,credits:annualCredits});
 return {year,taxableMonthlyPay,bonus,monthlyCredits,bonusTwelfth:bonus/12,comparisonMonthlyPay:incomeAfter/12,monthlyTaxBefore:annualBefore/12,monthlyTaxWithTwelfth:annualAfter/12,monthlyTaxDifference:(annualAfter-annualBefore)/12,taxEffect,annualIncomeBefore:incomeBefore,annualIncomeWithBonus:incomeAfter,annualTaxBefore:annualBefore,annualTaxWithBonus:annualAfter,payrollWithholding:null,finalAnnualTax:null,refund:null,netBonus:null};
}
export function bonusPayRows(r){return [
 ['MAS · irregular monthly-salary payment · regulation 4(a)',String(r.year)],
 ['Purpose','Annualized income-tax illustration before the complete payroll rounding/coordination process; not a payroll instruction or final annual assessment.'],
 ['Monthly taxable salary (ILS)',String(r.taxableMonthlyPay)],['Irregular payment (ILS)',String(r.bonus)],['Fixed monthly credit amount (ILS)',String(r.monthlyCredits)],
 ['One twelfth of payment (ILS)',String(r.bonusTwelfth)],['Monthly comparison income (ILS)',String(r.comparisonMonthlyPay)],
 ['Monthly tax without the twelfth (ILS)',String(r.monthlyTaxBefore)],['Monthly tax with the twelfth (ILS)',String(r.monthlyTaxWithTwelfth)],['Monthly difference before display rounding (ILS)',String(r.monthlyTaxDifference)],
 ['Annualized income-tax effect rounded to agorot (ILS)',String(r.taxEffect)],
 ['Annualized salary without payment (ILS)',String(r.annualIncomeBefore)],['Annualized salary plus payment (ILS)',String(r.annualIncomeWithBonus)],
 ['Limits','Actual irregular-pay classification, whole-shekel payroll rounding, cumulative pay, tax coordination, officer directions, varying credits and additional contribution relief require separate reconciliation. Daily workers and bankruptcy/liquidation payments are outside this illustration. National Insurance, health and pension cash deductions are excluded.'],
 ['Annual return','Actual salary and bonus totals may already appear in Form 106. Include each amount once when reconciling the tax year; the illustrated annualization does not defer any part of this payment into a later year.'],
 ['Retained regulations · regulation 4(a)–(c)','https://www.btl.gov.il/Laws1/02_0103_100076.pdf#page=2']
 ];}
