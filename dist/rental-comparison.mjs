import {BRACKETS,BRACKETS_2025,BRACKETS_2024,BRACKETS_2023} from './tax.mjs';
import {additionalTax} from './investments.mjs';
import {rentalExemptionYear,domesticRental,foreignRental} from './rentals.mjs';
import {ordinaryForeignCreditCap} from './foreign-credit-components.mjs';
import {calendarAnniversary,parseCalendarDate} from './service-calendar.mjs';

const amount=(v,label)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${label}: enter a number from 0 to 1,000,000,000.`);return v;};
const sum=a=>a.reduce((s,n)=>s+n,0);
const annualBrackets=new Map([[2023,BRACKETS_2023],[2024,BRACKETS_2024],[2025,BRACKETS_2025],[2026,BRACKETS]]);
function yearCheck(year){if(!annualBrackets.has(year))throw new RangeError('Select a tax year from 2023 through 2026.');}
const developmentRentCaps={2023:1930,2024:1990,2025:1990,2026:1990};

export function developmentAreaLodging({year,kind,startDate,expenseDate,paid,nightlyLimit,breakStart='',resumed='',confirmed}={}){
 yearCheck(year);
 if(confirmed!==true)throw new RangeError('Confirm the regular workplace, designated area and eligible expense.');
 if(!parseCalendarDate(startDate)||!parseCalendarDate(expenseDate)||!expenseDate.startsWith(`${year}-`)){
  throw new RangeError('Enter the start of regular work and an expense date in the selected tax year.');
 }
 let periodStart=startDate;
 if(breakStart||resumed){
  const earliestRestart=calendarAnniversary(breakStart,1);
  if(!earliestRestart||!parseCalendarDate(resumed)||breakStart<=startDate||resumed<earliestRestart){
   throw new RangeError('A restart requires a verified break of at least one year after regular work began.');
  }
  periodStart=resumed;
 }
 const threeYearReference=calendarAnniversary(periodStart,3);
 if(!threeYearReference||expenseDate<periodStart||expenseDate>threeYearReference){
  throw new RangeError('The expense date falls outside the three-year reference.');
 }
 amount(paid,'Qualifying expense');
 if(kind!=='rent'&&kind!=='night')throw new RangeError('Choose apartment rent or one night of lodging.');
 const cap=kind==='rent'?developmentRentCaps[year]:amount(nightlyLimit,'Verified three-star nightly cap including taxes');
 if(cap===0)throw new RangeError('Enter the positive nightly cap that applies to the lodging.');
 const deduction=Math.min(paid,cap);
 return {year,kind,periodStart,threeYearReference,cap,deduction,aboveCap:paid-deduction};
}
export function workRelocationRent({year,moveDate,paid,received,confirmed}={}){
 yearCheck(year);
 if(!parseCalendarDate(moveDate))throw new RangeError('Enter the date you moved into the rented home.');
 const fiveYearReference=calendarAnniversary(moveDate,5);
 if(!fiveYearReference)throw new RangeError('Enter a move date within the supported calendar range.');
 if(confirmed!==true)throw new RangeError('Confirm the work move, permanent home and the matched eligible rent amounts.');
 amount(paid,'Qualifying rent paid');
 amount(received,'Matched rent from the permanent home');
 const yearFirst=`${year}-01-01`,yearLast=`${year}-12-31`;
 const overlaps=moveDate<=yearLast&&fiveYearReference>=yearFirst;
 if(!overlaps&&(paid>0||received>0))throw new RangeError('The selected year falls outside the five-year reference. Enter payments and receipts only for the eligible period.');
 const deduction=overlaps?Math.min(paid,received):0;
 return {year,moveDate,fiveYearReference,overlaps,deduction,matchedRentAfterDeduction:received-deduction,unusedRentPaid:paid-deduction};
}
export function residentialRentalDepreciation({year,value,valuationIndex,openingIndex,closingIndex,months,confirmed}={}){
 yearCheck(year);
 if(confirmed!==true)throw new RangeError('Confirm the rental route, amount, indices and complete months.');
 for(const [number,label] of [[value,'Statutory dwelling value'],[valuationIndex,'Valuation index'],[openingIndex,'Opening index'],[closingIndex,'Closing index']]){
  if(amount(number,label)===0)throw new RangeError(`${label} must be greater than zero.`);
 }
 if(!Number.isInteger(months)||months<0||months>12)throw new RangeError('Enter a whole number of qualifying rental months from 0 to 12.');
 if(closingIndex<openingIndex)throw new RangeError('Verify the legal treatment of a falling annual index separately.');
 const annualIncrease=closingIndex/openingIndex-1;
 const adjustedValue=value*(openingIndex/valuationIndex)*(1+annualIncrease/2);
 const fullYear=adjustedValue*.02;
 return {year,months,adjustedValue,fullYear,allowance:fullYear*(months/12)};
}
export function ordinaryRentalBands({year,earned,passive,age60}){
 yearCheck(year);amount(earned,'Ordinary earned taxable income');amount(passive,'Ordinary nonbusiness rental base');if(typeof age60!=='boolean')throw new RangeError('Verify whether age 60 was reached during this tax year.');
 let from=0;const bands=annualBrackets.get(year).map(([c,rate])=>{const to=c*12,earnedBase=Math.max(0,Math.min(earned,to)-from),rentalBase=Math.max(0,Math.min(earned+passive,to)-Math.max(from,earned)),rentalRate=age60?rate:Math.max(.31,rate);const row={from,to,earnedBase,earnedRate:rate,earnedTax:earnedBase*rate,rentalBase,rentalRate,rentalTax:rentalBase*rentalRate};from=to;return row;});
 return {bands,earnedTax:sum(bands.map(b=>b.earnedTax)),rentalTax:sum(bands.map(b=>b.rentalTax)),beforeCredits:sum(bands.map(b=>b.earnedTax+b.rentalTax))};
}

export function foreignRentalComparison(p){
 const {year,gross,depreciation,age60}=p;
 const flat=foreignRental({year,gross,depreciation,scopeVerified:p.scopeVerified});
 if(!gross||p.comparisonVerified!==true)throw new RangeError('Enter positive rent and verify the ordinary-route income, costs and credits.');
 const earned=amount(p.earned,'Ordinary earned taxable income');
 const expenses=amount(p.expenses,'Other allowable expenses under ordinary taxation');
 if(expenses>flat.base)throw new RangeError('Expenses above rent after depreciation need a separate foreign-loss review.');
 const foreignTax=amount(p.foreignTax,'Eligible foreign income tax paid on this rent');
 const ordinaryBase=flat.base-expenses;
 const bands=ordinaryRentalBands({year,earned,passive:ordinaryBase,age60});
 const ordinaryCredits=amount(p.ordinaryCredits,'Personal credits on the ordinary route');
 const flatCredits=amount(p.flatCredits,'Personal credits for earned income on the 15% route');
 const ordinaryAfterPersonal=Math.max(0,bands.beforeCredits-ordinaryCredits);
 const flatAfterPersonal=Math.max(0,bands.earnedTax-flatCredits);
 const {cap}=ordinaryForeignCreditCap({worldOrdinaryIncome:earned+ordinaryBase,foreignBasketIncome:ordinaryBase,israeliOrdinaryTax:ordinaryAfterPersonal});
 const foreignCredit=Math.min(cap,foreignTax);
 const ordinaryAdditional=additionalTax({year,totalTaxable:earned+ordinaryBase,capitalTaxable:ordinaryBase});
 const flatAdditional=additionalTax({year,totalTaxable:earned+flat.base,capitalTaxable:flat.base});
 const ordinaryReview=ordinaryAdditional.total>0&&(foreignTax>0||ordinaryCredits>bands.beforeCredits);
 const flatReview=flatAdditional.total>0&&flatCredits>bands.earnedTax;
 const ordinary={base:ordinaryBase,bands,personalCreditsUsed:Math.min(ordinaryCredits,bands.beforeCredits),taxAfterPersonal:ordinaryAfterPersonal,
  foreignCreditCap:cap,foreignCredit,uncreditedForeignTax:foreignTax-foreignCredit,additional:ordinaryAdditional,
  reviewPending:ordinaryReview,total:ordinaryReview?null:ordinaryAfterPersonal-foreignCredit+ordinaryAdditional.total};
 const fixed={...flat,personalCreditsUsed:Math.min(flatCredits,bands.earnedTax),earnedTaxAfterPersonal:flatAfterPersonal,additional:flatAdditional,
  reviewPending:flatReview,total:flatReview?null:flatAfterPersonal+flat.routeTax+flatAdditional.total};
 const difference=ordinary.total===null||fixed.total===null?null:ordinary.total-fixed.total;
 return {year,gross,depreciation,earned,age60,expenses,foreignTax,ordinary,fixed,difference};
}
// Explicit scenarios, not an exhaustive route optimizer or a filed election.
export function rentalComparison(p){
 yearCheck(p.year);for(const k of ['scopeVerified','attributionVerified','expensesVerified','creditsVerified'])if(p[k]!==true)throw new RangeError('Verify the ordinary resident income scope, actual attribution, expense bases and route-specific credit amounts.');
 const earned=amount(p.earned,'Ordinary earned taxable income');if(typeof p.age60!=='boolean')throw new RangeError('Choose the actual tax-year age category.');
 if(!Array.isArray(p.properties)||p.properties.length<1||p.properties.length>4)throw new RangeError('Supply one to four attributed residential properties.');
 const keys=new Set(),properties=p.properties.map(v=>{
  if(typeof v.key!=='string'||!/^rental-[1-4]$/.test(v.key)||keys.has(v.key))throw new RangeError('Each property needs a distinct local reference.');keys.add(v.key);
  if(!Array.isArray(v.months)||v.months.length!==12)throw new RangeError('Enter all twelve monthly rent amounts for every property.');
  const months=v.months.map(n=>amount(n,'Monthly rent')),gross=sum(months),otherOrdinaryExpenses=amount(v.expenses,'Ordinary eligible expenses'),exemptionExpenses=amount(v.exemptionExpenses,'Eligible proportional expenses'),mixedExpenses=amount(v.mixedExpenses,'Eligible ordinary costs in mixed plan');
  let ordinaryDepreciation=0;
  if(v.ordinaryDepreciation!==undefined){
   if(v.ordinaryDepreciation?.year!==p.year)throw new RangeError('Recalculate the property’s depreciation for the selected tax year.');
   ordinaryDepreciation=residentialRentalDepreciation(v.ordinaryDepreciation).allowance;
  }
  const expenses=otherOrdinaryExpenses+ordinaryDepreciation;
  if(expenses>gross||exemptionExpenses>gross||mixedExpenses>gross)throw new RangeError('Expense-over-income or rental-loss cases require a separate recognized-loss calculation.');
  return {key:v.key,months,gross,expenses,otherOrdinaryExpenses,ordinaryDepreciation,exemptionExpenses,mixedExpenses,ordinaryBase:gross-expenses};
 });
 if(!Array.isArray(p.otherHousehold)||p.otherHousehold.length!==12)throw new RangeError('Supply twelve other-household rent totals for the shared exemption test.');
 const otherHousehold=p.otherHousehold.map(n=>amount(n,'Other household monthly rent')),household=otherHousehold.map((n,i)=>n+sum(properties.map(v=>v.months[i]))),selected=properties.find(v=>v.key===p.exemptionKey);
 if(!selected||!['ordinary','ten'].includes(p.otherRoute))throw new RangeError('Select the one exemption property and the route for the other attributed properties.');
 if(p.exemptionVerified!==true)throw new RangeError('Verify selected-property exemption eligibility, the complete family ceiling and that no other claim reuses the ceiling.');
 const exemption=rentalExemptionYear({year:p.year,months:household.map((n,i)=>({household:n,selected:selected.months[i]})),apportionableExpenses:selected.exemptionExpenses,scopeVerified:true});
 const qualifiedPaid=amount(p.qualifyingPaid,'Qualifying 122(f) payment');if(typeof p.tenantRelief!=='boolean')throw new RangeError('Specify whether the sole-dwelling payment exception applies.');
 if(p.tenantRelief&&(properties.length!==1||p.tenantVerified!==true))throw new RangeError('The 122(f) scenario requires one statutory sole dwelling and independently verified complete family/payment/overlap conditions.');
 if(!p.tenantRelief&&qualifiedPaid!==0)throw new RangeError('Remove payment amounts when the 122(f) exception is not selected.');
 const gross=sum(properties.map(v=>v.gross)),ten=domesticRental({year:p.year,gross,tenantRelief:p.tenantRelief,qualifyingPaid:qualifiedPaid,scopeVerified:true,tenantConditionsVerified:p.tenantVerified===true});
 const context={year:p.year,earned,age60:p.age60};
 const assessment=(id,ordinaryBase,specialBase,specialTax,credits,extra={})=>{credits=amount(credits,`${id} eligible ordinary credits`);const ordinary=ordinaryRentalBands({...context,passive:ordinaryBase}),usedCredits=Math.min(credits,ordinary.beforeCredits),unusedCredits=credits-usedCredits,ordinaryAfterCredits=ordinary.beforeCredits-usedCredits,additional=additionalTax({year:p.year,totalTaxable:earned+ordinaryBase+specialBase,capitalTaxable:ordinaryBase+specialBase}),reviewPending=unusedCredits>1e-7&&additional.total>0;return {id,ordinaryBase,specialBase,specialTax,credits,usedCredits,unusedCredits,ordinary,ordinaryAfterCredits,additional,reviewPending,total:reviewPending?null:ordinaryAfterCredits+specialTax+additional.total,...extra};};
 const baseline=assessment('baseline',0,0,0,p.credits?.baseline);
 const ordinary=assessment('ordinary',sum(properties.map(v=>v.ordinaryBase)),0,0,p.credits?.ordinary);
 const tenScenario=assessment('ten',0,ten.base,ten.routeTax,p.credits?.ten,{tenantDeduction:ten.deduction});
 const others=properties.filter(v=>v!==selected),mixedOrdinary=exemption.ordinaryBase+(p.otherRoute==='ordinary'?sum(others.map(v=>v.gross-v.mixedExpenses)):0),mixedSpecial=p.otherRoute==='ten'?sum(others.map(v=>v.gross)):0;
 const mixed=assessment('mixed',mixedOrdinary,mixedSpecial,mixedSpecial*.1,p.credits?.mixed,{exemption,otherRoute:p.otherRoute});
 const scenarios=[ordinary,tenScenario,mixed].map(s=>({...s,increment:s.total===null||baseline.total===null?null:s.total-baseline.total}));
 return {year:p.year,earned,age60:p.age60,properties,otherHousehold,household,gross,exemptionKey:p.exemptionKey,baseline,scenarios,completeAssessment:false,exhaustiveOptimization:false,sourceInputs:structuredClone(p)};
}

export function ordinaryRentalAgeComparison({year,earned,passive}){
 const younger=ordinaryRentalBands({year,earned,passive,age60:false});
 const older=ordinaryRentalBands({year,earned,passive,age60:true});
 return {younger,older,saving:Math.max(0,younger.rentalTax-older.rentalTax)};
}
