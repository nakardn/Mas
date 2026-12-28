import {calendarAnniversary,parseCalendarDate} from './service-calendar.mjs';

const money=(name,value,max=1e9)=>{if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>max)throw new RangeError('Invalid '+name);};
export function ordinaryForeignCreditCap({worldOrdinaryIncome,foreignBasketIncome,israeliOrdinaryTax}){
 for(const [key,value] of Object.entries({worldOrdinaryIncome,foreignBasketIncome,israeliOrdinaryTax}))money(key,value);
 if(foreignBasketIncome>worldOrdinaryIncome||(!worldOrdinaryIncome&&israeliOrdinaryTax))throw new RangeError('Inconsistent ordinary income or tax for the foreign credit.');
 const ratio=worldOrdinaryIncome?foreignBasketIncome/worldOrdinaryIncome:0;
 return {ratio,cap:ratio*israeliOrdinaryTax};
}
export function specialForeignCredit({treatment, israeliSourceTax, foreignTax, verified}={}){
 if(verified!==true || !['special','exempt'].includes(treatment))throw new RangeError('Verify the Israeli tax treatment and that the foreign tax was paid on that same source.');
 money('foreign tax paid',foreignTax);
 if(treatment==='exempt')return {cap:0,credit:0,remainingIsraeliTax:0,unappliedForeignTax:foreignTax,treatment};
 money('Israeli tax on the same foreign-source income',israeliSourceTax);
 const credit=Math.min(israeliSourceTax,foreignTax);
 return {cap:israeliSourceTax,credit,remainingIsraeliTax:israeliSourceTax-credit,unappliedForeignTax:foreignTax-credit,treatment};
}
export function foreignCreditCorrection({cause,originalCredit,revisedCredit,verified,decisionDate='',actionDate=''}={}){
 if(verified!==true||!['foreign-tax','israeli-tax','controlled-loss'].includes(cause))throw new RangeError('Verify the cause and the two comparable Israeli credit amounts.');
 money('original credit',originalCredit);
 money('recomputed credit',revisedCredit);
 const difference=(Math.round(revisedCredit*100)-Math.round(originalCredit*100))/100;
 const reference=decisionDate?calendarAnniversary(decisionDate,2):null;
 if(decisionDate&&!reference)throw new RangeError('Enter a valid independently verified event date.');
 if(actionDate&&(!reference||!parseCalendarDate(actionDate)))throw new RangeError('Enter valid dates for the relevant event and the assessment or claim.');
 const comparison=actionDate?(
  actionDate<decisionDate?'preceding-event':actionDate<reference?'before':actionDate===reference?'on':'after'
 ):null;
 return {difference,reference,comparison};
}
export function dividendReliefReduction({grossedDividend,withholdingRate,netIsraeliRate,recipientRate,verified}={}){
 if(verified!==true)throw new RangeError('Verify the dividend and applicable double-tax relief before calculating.');
 money('grossed dividend',grossedDividend);
 for(const [label,rate] of [['withholding rate',withholdingRate],['net Israeli rate',netIsraeliRate],['recipient rate',recipientRate]])money(label,rate,100);
 if(netIsraeliRate>withholdingRate)throw new RangeError('The net Israeli rate exceeds the withholding rate. Check both rates.');
 const reliefRate=withholdingRate-netIsraeliRate;
 const reductionRate=Math.max(0,reliefRate-recipientRate);
 return {reliefRate,reductionRate,reduction:grossedDividend*(reductionRate/100)};
}
export const DIVIDEND_RELIEF_MAX_PORTIONS=20;
export function dividendReliefSchedule({portions,verified,baseline}={}){
 if(!Array.isArray(portions)||portions.length<1||portions.length>DIVIDEND_RELIEF_MAX_PORTIONS){
  throw new RangeError(`Enter between 1 and ${DIVIDEND_RELIEF_MAX_PORTIONS} dividend portions.`);
 }
 const ordered=portions.map((portion,index)=>({
  ...portion,
  ...dividendReliefReduction({...portion,verified}),
  number:index+1,
 })).sort((a,b)=>a.netIsraeliRate-b.netIsraeliRate);
 const groups=[];
 for(const portion of ordered){
  const last=groups.at(-1);
  if(last?.netIsraeliRate===portion.netIsraeliRate)last.portions.push(portion);
  else groups.push({netIsraeliRate:portion.netIsraeliRate,portions:[portion]});
 }
 const totalReduction=ordered.reduce((total,portion)=>total+portion.reduction,0);
 if(baseline===undefined)return {groups,totalReduction};
 const {basis,before,recorded,confirmed}=baseline??{};
 if(confirmed!==true||!['163','160'].includes(basis)){
  throw new RangeError('Confirm one established set-off or refund for these same portions.');
 }
 const inAgorot=(label,value)=>{
  money(label,value,DIVIDEND_RELIEF_MAX_PORTIONS*1e9);
  const cents=Math.round(value*100);
  if(cents/100!==value)throw new RangeError('Enter the assessment amounts in shekels and agorot.');
  return cents;
 };
 const available=inAgorot('amount before the adjustment',before);
 const posted=recorded===undefined?null:inAgorot('amount recorded after the adjustment',recorded);
 const calculated=available-Math.round(totalReduction*100);
 const reconciliation={basis,before,recorded:recorded??null,expected:null,difference:null,status:'reduction-exceeds-baseline'};
 if(calculated>=0){
  reconciliation.expected=calculated/100;
  reconciliation.difference=posted===null?null:(posted-calculated)/100;
  reconciliation.status='compared';
 }
 return {groups,totalReduction,reconciliation};
}
export function foreignCreditPaymentYear({incomeYear,paidOn,ordinaryPaymentVerified}={}){
 if(![2024,2025,2026].includes(incomeYear))throw new RangeError('Choose an Israeli calendar tax year from 2024 through 2026.');
 if(ordinaryPaymentVerified!==true)throw new RangeError('Verify that the payment belongs to the selected income and the ordinary §207B timing rule applies.');
 if(typeof paidOn!=='string'||!(/^[1-9]\d{3}-\d{2}-\d{2}$/).test(paidOn))throw new RangeError('Enter the actual foreign payment date.');
 const date=new Date(paidOn+'T00:00:00Z');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==paidOn)throw new RangeError('Enter a valid payment date.');
 const windowEnds=`${incomeYear+2}-12-31`;
 const withinWindow=paidOn<=windowEnds;
 const paymentYear=Number(paidOn.slice(0,4));
 return {incomeYear,paidOn,windowEnds,paymentYear,withinWindow,
  reviewYear:withinWindow?incomeYear:paymentYear,sameSourcePaymentYearReview:!withinWindow};
}
export function foreignTaxRateDate(input){
 const timing=foreignCreditPaymentYear(input);
 const yearEnd=String(timing.incomeYear)+'-12-31';
 const interveningPayment=timing.paidOn>yearEnd&&timing.withinWindow;
 return {...timing,rateDate:interveningPayment?yearEnd:timing.paidOn,rule:interveningPayment?'6(2)':timing.withinWindow?'6(1)':'6(3)'};
}

export function translateForeignTax({amount,quote,quoteUnits}={}){
 money('foreign tax amount',amount);
 if(!Number.isFinite(quote)||quote<=0||quote>1e9||!Number.isInteger(quoteUnits)||quoteUnits<1||quoteUnits>1000000)throw new RangeError('Enter a positive published quote and the whole number of currency units it covers.');
 return amount/quoteUnits*quote;
}
export function ordinaryForeignCredit(p={}){
 const {year,worldOrdinaryIncome,foreignBasketIncome,israeliOrdinaryTax,currentForeignTax,cohorts,recordsVerified,scopeVerified}=p;
 if(![2025,2026].includes(year)||recordsVerified!==true||scopeVerified!==true)throw new RangeError('Verify the supported resident-individual ordinary basket');
 money('currentForeignTax',currentForeignTax);
 if(!Array.isArray(cohorts)||cohorts.length>5)throw new RangeError('Inconsistent income/tax or excess cohorts');
 const seen=new Set();for(const c of cohorts){if(!c||!Number.isInteger(c.originYear)||c.originYear<year-5||c.originYear>=year||seen.has(c.originYear))throw new RangeError('Unique prior cohorts within five following tax years are required');seen.add(c.originYear);money('independently indexed eligible cohort',c.adjustedAmount);}
 const {ratio,cap}=ordinaryForeignCreditCap({worldOrdinaryIncome,foreignBasketIncome,israeliOrdinaryTax});
 let capacity=cap;
 const old=cohorts.map(c=>({...c})).sort((a,b)=>a.originYear-b.originYear).map(c=>{const used=Math.min(capacity,c.adjustedAmount);capacity=Math.max(0,capacity-used);return {...c,used,closingAmount:c.adjustedAmount-used,lastOrdinaryUseYear:c.originYear+5,windowEndsThisYear:c.originYear+5===year};});
 const oldCreditUsed=old.reduce((s,c)=>s+c.used,0),currentCreditUsed=Math.min(capacity,currentForeignTax),currentExcess=currentForeignTax-currentCreditUsed,creditUsed=oldCreditUsed+currentCreditUsed;
 return {year,worldOrdinaryIncome,foreignBasketIncome,israeliOrdinaryTax,currentForeignTax,ratio,cap,old,oldCreditUsed,currentCreditUsed,creditUsed,currentExcess,currentExcessOriginYear:year,currentExcessLastOrdinaryUseYear:year+5,remainingBasketTax:Math.max(0,cap-creditUsed),unappliedOld:old.reduce((s,c)=>s+c.closingAmount,0),certifiedCredit:null,certifiedCarryForward:null,finalAnnualTax:null,refund:null,paymentDeadline:null,preparationOnly:year===2026};
}
