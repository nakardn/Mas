import {parseCalendarDate} from './service-calendar.mjs';

const money=(name,value)=>{if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1e9)throw new RangeError('Invalid '+name);};
const chargeTypes=['principal','interest','indexation'];
const balance=debt=>debt.principal+debt.interest+debt.indexation;

function allocateDebt(debt,opening,applied){
 const allocation=Object.fromEntries(chargeTypes.map(key=>[key,opening?applied*(debt[key]/opening):0]));
 return {...debt,opening,applied,allocation,remaining:opening-applied,
  closing:Object.fromEntries(chargeTypes.map(key=>[key,Math.max(0,debt[key]-allocation[key])]))};
}

export function allocateTaxpayerDebt({debts,payment,recordsVerified,scopeVerified,designatedYear=null}={}){
 if(recordsVerified!==true||scopeVerified!==true||!Array.isArray(debts)||debts.length<1||debts.length>6)throw new RangeError('Verify one taxpayer capacity and one to six complete year debts');
 money('hypothetical payment',payment);const seen=new Set();
 for(const d of debts){if(!d||!Number.isInteger(d.year)||d.year<2000||d.year>2026||seen.has(d.year))throw new RangeError('Use unique actual taxpayer debt years2000–2026');seen.add(d.year);for(const k of ['principal','interest','indexation'])money(k,d[k]);}
 const total=debts.reduce((sum,debt)=>sum+balance(debt),0);if(payment>total)throw new RangeError('An amount above this verified snapshot is outside the allocation model');
 if(designatedYear!==null){
  const designated=debts.find(debt=>debt.year===designatedYear);
  if(!designated)throw new RangeError('Enter the verified debt snapshot for the designated tax year');
  if(payment>balance(designated))throw new RangeError('The payment exceeds the designated year’s debt');
 }
 let available=payment;
 const years=debts.map(d=>({...d})).sort((a,b)=>a.year-b.year).map(d=>{
  const opening=balance(d);
  const applied=designatedYear===null||d.year===designatedYear?Math.min(available,opening):0;
  available=Math.max(0,available-applied);
  return allocateDebt(d,opening,applied);
 });
 return {payment,total,remaining:total-payment,years,designatedYear,actualPosting:null,settlement:null,payoffQuote:null,interestAccrual:null,deadline:null};
}

function cents(name,value){
 money(name,value);
 const rounded=Math.round(value*100);
 if(Math.abs(value-rounded/100)>1e-7)throw new RangeError(`Enter ${name} to the nearest agora.`);
 return rounded;
}

export function allocateWithholdingDebt({debts,payment,capacity,confirmed}={}){
 if(!['withholding','unspecified'].includes(capacity)||confirmed!==true||!Array.isArray(debts)||debts.length<1||debts.length>6){
  throw new RangeError('Verify the capacity and enter one to six complete withholding debts.');
 }
 const paid=cents('payment',payment);
 const groups=new Map();
 let total=0;
 for(const [index,debt] of debts.entries()){
  if(!parseCalendarDate(debt?.arose))throw new RangeError(`Enter the verified date for debt ${index+1}.`);
  const opening=chargeTypes.reduce((sum,type)=>sum+cents(type,debt[type]),0);
  const group=groups.get(debt.arose)??[];
  group.push({...debt,number:index+1,openingCents:opening});
  groups.set(debt.arose,group);
  total+=opening;
 }
 if(paid>total)throw new RangeError('The payment exceeds the listed withholding debts. Check any excess with the Tax Authority.');
 let available=paid;
 const allocations=[];
 for(const date of [...groups.keys()].sort()){
  const group=groups.get(date);
  const groupBalance=group.reduce((sum,debt)=>sum+debt.openingCents,0);
  if(available>0&&available<groupBalance&&group.filter(debt=>debt.openingCents>0).length>1){
   throw new RangeError(`The payment only partly covers multiple debts dated ${date}. Check their order with the Tax Authority.`);
  }
  for(const {openingCents,...debt} of group){
   const applied=Math.min(available,openingCents);
   available-=applied;
   allocations.push(allocateDebt(debt,openingCents/100,applied/100));
  }
 }
 return {capacity,payment,total:total/100,remaining:(total-paid)/100,allocations};
}
