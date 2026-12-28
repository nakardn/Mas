// Selected advance and withholding checks for verified 2026 records.
import {parseCalendarDate} from './service-calendar.mjs';

const amount=(n,name)=>{if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1e9)throw new RangeError(`${name} must be a finite amount from 0 to 1,000,000,000.`);return n;};

export function ownerPaymentAdvanceReduction({paidOn, advance, unusedWithholding, paymentVerified, reportingVerified} = {}){
 if(!parseCalendarDate(paidOn)||!paidOn.startsWith('2026-')||paymentVerified!==true||reportingVerified!==true)return null;
 const toCents=(value,label)=>{
  const cents=Math.round(amount(value,label)*100);
  if(Math.abs(value-cents/100)>1e-7)throw new RangeError('Enter the amounts in shekels and agorot.');
  return cents;
 };
 const advanceCents=toCents(advance,'Company advance');
 const withheldCents=toCents(unusedWithholding,'Available withholding');
 const applied=Math.min(advanceCents,withheldCents);
 return {applied:applied/100,remainingAdvance:(advanceCents-applied)/100,excessForReview:(withheldCents-applied)/100};
}
export function advanceCertificateReview({paymentMonth,records,remainingAdvance=null}={}){
 if(typeof paymentMonth!=='string'||!/^2026-(0[1-9]|1[0-2])$/.test(paymentMonth))throw new RangeError('Enter the payment month on the verified 2026 notice.');
 if(!Array.isArray(records)||records.length<1||records.length>24)throw new RangeError('Enter 1 to 24 certificate records.');
 let advanceCents=null;
 if(remainingAdvance!==null){
  advanceCents=Math.round(amount(remainingAdvance,'Remaining advance')*100);
  if(Math.abs(remainingAdvance-advanceCents/100)>1e-7)throw new RangeError('Enter the remaining advance in shekels and agorot.');
 }
 const seen=new Map(),rows=[],conflicts=new Set();
 let duplicateCopies=0;
 for(const record of records){
  if(!record||typeof record!=='object')throw new RangeError('Enter the details for each certificate.');
  const {alias,kind,withheldOn,tax,used,evidence,coveredIncome}=record;
  if(typeof alias!=='string'||!alias.trim()||alias.trim().length>80)throw new RangeError('Enter a short alias for each withholding entry.');
  if(!['business','salary','foreign','other'].includes(kind)||!['yes','no'].includes(evidence)||!['yes','no','unknown'].includes(coveredIncome))throw new RangeError('Identify the source and its written evidence and income match.');
  const date=new Date(withheldOn+'T00:00:00Z');
  if(typeof withheldOn!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(withheldOn)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==withheldOn)throw new RangeError('Enter the actual withholding date.');
  amount(tax,'Certified tax');amount(used,'Prior use');
  const taxCents=Math.round(tax*100),usedCents=Math.round(used*100);
  if(Math.abs(tax-taxCents/100)>1e-7||Math.abs(used-usedCents/100)>1e-7||usedCents>taxCents)throw new RangeError('Use shekels and agorot, with prior use at or below certified tax.');
  const key=alias.trim().toLowerCase(),signature=JSON.stringify([kind,withheldOn,taxCents,usedCents,evidence,coveredIncome]);
  if(seen.has(key)){
   if(seen.get(key)===signature)duplicateCopies++;
   else conflicts.add(key);
   continue;
  }
  seen.set(key,signature);
  let status='eligible';
  if(kind!=='business')status='outside-scope';
  else if(!withheldOn.startsWith('2026-'))status='wrong-year';
  else if(evidence!=='yes')status='missing-evidence';
  else if(coveredIncome!=='yes')status='income-unconfirmed';
  else if(taxCents===usedCents)status='already-used';
  else if(withheldOn.slice(0,7)>paymentMonth)status='later-month';
  else if(withheldOn.slice(0,7)===paymentMonth)status='cutoff-review';
  rows.push({alias:alias.trim(),status,unused:(taxCents-usedCents)/100,
   available:status==='eligible'?(taxCents-usedCents)/100:0});
 }
 const eligibleCents=rows.reduce((sum,row)=>sum+Math.round(row.available*100),0);
 const reviewCents=rows.reduce((sum,row)=>sum+(row.status==='cutoff-review'?Math.round(row.unused*100):0),0);
 let offset=null;
 if(!conflicts.size&&advanceCents!==null){
  const applied=Math.min(advanceCents,eligibleCents);
  offset={applied:applied/100,unused:(eligibleCents-applied)/100,remainingAdvance:(advanceCents-applied)/100};
 }
 return {paymentMonth,rows,duplicateCopies,conflicts:[...conflicts],
  available:conflicts.size?null:eligibleCents/100,currentMonthForReview:conflicts.size?null:reviewCents/100,offset};
}
export function advanceOffsetPlan({year=2026,mode='percentage',openingWithholding=0,periods=[],scopeVerified=false}={}){
 if(year!==2026)throw new RangeError('This worksheet supports 2026 only. Earlier/later years require separate verification.');
 if(!['percentage','fixed'].includes(mode))throw new RangeError('Choose a verified turnover-percentage or fixed-amount demand.');
 if(scopeVerified!==true)throw new RangeError('Confirm the demand, written certificates, same-year eligibility, timing and unused balances first.');
 amount(openingWithholding,'Opening unused eligible withholding');
 if(!Array.isArray(periods)||periods.length<1||periods.length>12)throw new RangeError('Enter 1 to 12 ordered advance periods for this one file/year.');
 let carry=openingWithholding,grossTotal=0,offsetTotal=0,cashTotal=0,newWithholdingTotal=0;
 const rows=periods.map((p,i)=>{if(!p||typeof p!=='object')throw new RangeError('Every period needs its verified amounts.');const newWithholding=amount(p.newWithholding,'New eligible withholding');let gross,base=null,rate=null;
  if(mode==='percentage'){base=amount(p.base,'Verified turnover base');if(typeof p.rate!=='number'||!Number.isFinite(p.rate)||p.rate<0||p.rate>100)throw new RangeError('The percentage illustration accepts a verified demand rate from 0% to 100%.');rate=p.rate;gross=base*rate/100;}else gross=amount(p.advance,'Verified fixed advance');
  const opening=carry,available=opening+newWithholding,offset=Math.min(available,gross),cash=Math.max(0,gross-offset);carry=Math.max(0,available-offset);grossTotal+=gross;offsetTotal+=offset;cashTotal+=cash;newWithholdingTotal+=newWithholding;
  return {period:i+1,base,rate,gross,openingWithholding:opening,newWithholding,available,offset,cash,closingWithholding:carry};
 });
 return {year,mode,openingWithholding,rows,grossTotal,offsetTotal,cashTotal,newWithholdingTotal,withholdingTotal:openingWithholding+newWithholdingTotal,closingWithholding:carry,finalTax:null,refund:null,calculatesDeadline:false,filesAnything:false};
}
export const ADVANCE_EXAMPLES={
 carry:{label:'Carry ₪3,000 into the next period',mode:'percentage',openingWithholding:0,periods:[{base:100000,rate:5,newWithholding:8000},{base:100000,rate:5,newWithholding:1000},{base:100000,rate:5,newWithholding:1000}]},
 remaining:{label:'An unused balance is not a refund',mode:'fixed',openingWithholding:0,periods:[{advance:2000,newWithholding:5000},{advance:1000,newWithholding:0}]}
};
