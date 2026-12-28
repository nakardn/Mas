import {calendarAnniversary,parseCalendarDate} from './service-calendar.mjs';

export const PROTECTED_SOURCES=[{title:'1986 replacement rules · Gazette4956,p1176 · reproduced scan',url:'./legal/evidence/followup-costs-gazette4956.pdf#page=4'},{title:'1977 scope/infrastructure rules · Gazette3769,p87 · reproduced scan',url:'./legal/evidence/lease-payments-1977.pdf#page=5'},{title:'Tax Authority2025guide · PDF38/printed36',url:'./legal/evidence/deposit-annual2025.pdf#page=38'}];
export const PROTECTED_CALENDAR_SOURCE='./legal/evidence/followup-procedure-interpretation-law-1981.pdf#page=3';

export function protectedTenancyDates({acquiredOn='',vacatedOn='',eventOn=''}={}){
 const acquisitionDate=calendarAnniversary(acquiredOn,3);
 const restrictionDate=calendarAnniversary(vacatedOn,2);
 const compare=(actual,start,reference)=>{
  if(!actual||!reference)return null;
  if(!parseCalendarDate(actual)||actual<start)return 'check-dates';
  if(actual===reference)return 'boundary';
  return actual<reference?'before':'after';
 };
 return {
  acquisitionDate,
  vacation:compare(vacatedOn,acquiredOn,acquisitionDate),
  restrictionDate,
  event:compare(eventOn,vacatedOn,restrictionDate),
 };
}
export const PROTECTED_FACTS={status:'Actual protected-premises/owner/payment status and relevant regulatory scope established',category:'Acquisition/vacation classification independently established; no automatic three-year date classification',restriction:'Actual two-year rule2position reviewed; any open window and later adjustment are tracked',income:'Disjoint available key-money/rental pools independently reconciled after other deductions',alternative:'No duplicate expense, flat-rate/exempt-route deduction or alternative1989residential depreciation claim',period:'This is a new eligible2025payment and its first-year component, with actual timing established',evidence:'Cost, receipts, legal scope and actual rate/life/area evidence independently reconciled'};
function units(v,k,places=2){if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError('Supply finite nonnegative '+k+' up to1billion.');const[c,e='0']=v.toString().split(/[eE]/),[w,f='']=c.split('.'),n=BigInt(w+f),s=Number(e)-f.length+places;if(s>=0)return n*10n**BigInt(s);const d=10n**BigInt(-s);if(n%d)throw new RangeError('Use at most '+places+'decimal places for '+k+'.');return n/d;}
const min=(...a)=>a.reduce((x,y)=>x<y?x:y),noAward={approvedDeduction:null,approvedCarry:null,taxSaved:null,finalTax:null,refund:null,officialSubmission:false};
export function protectedTenancy(p={}){
 if(p.year!==2025||p.paymentYear!==2025||!['scenario','records'].includes(p.mode)||p.scopeVerified!==true)throw new RangeError('Confirm the selected2025new-payment/first-year component and supplied facts or illustration assumptions.');
 if(!['evacuation','infrastructure'].includes(p.route)||!['unknown','general','early'].includes(p.category)||!['unknown','no-trigger-established','restricted'].includes(p.restriction))throw new RangeError('Retain the actual selected route, acquisition/vacation category and rule2position.');
 const cost=units(p.cost,'eligible cost'),prior=units(p.prior,'prior same-cost deductions',6);if(prior!==0n)throw new RangeError('This first-year component requires zero prior deductions for the same cost; reconcile later-year or already-claimed2025amounts separately.');
 const facts={};for(const k of Object.keys(PROTECTED_FACTS)){if(!['yes','no','unknown'].includes(p.facts?.[k]))throw new RangeError('Establish yes, no or unknown for '+k+'.');facts[k]=p.facts[k];}
 if(typeof p.evidence!=='string'||!p.evidence.trim()||p.evidence.length>1000)throw new RangeError('Retain a short actual evidence reference or explicit illustration note.');
 const inputs={route:p.route,category:p.category,restriction:p.restriction,cost:p.cost,prior:p.prior,paymentYear:2025,facts,evidence:p.evidence.trim()},relevant=p.route==='infrastructure'?['status','alternative','period','evidence']:Object.keys(PROTECTED_FACTS),ready=relevant.every(k=>facts[k]==='yes');
 let branch=ready?'conditional-component':'conditions-unresolved',deduction=null,keyUsed=null,rentUsed=null,remaining=null,annualReference=null,ratePercent=null,eligibleCost=null,ceiling=null,exactAnnual=null,pool=null;
 if(p.route==='evacuation'){
  const anyKey=units(p.anyKey,'available key money from any building'),anyRent=units(p.anyRent,'available building rent'),sameKey=units(p.sameKey,'same-premises reletting key money'),sameRent=units(p.sameRent,'same-premises reletting rent'),rate=units(p.depreciationPercent,'actual depreciation percentage');if(rate>10000n)throw new RangeError('The depreciation percentage cannot exceed100.');Object.assign(inputs,{anyKey:p.anyKey,anyRent:p.anyRent,sameKey:p.sameKey,sameRent:p.sameRent,depreciationPercent:p.depreciationPercent});
  if(ready&&(p.category==='unknown'||p.restriction==='unknown'))branch='classification-unresolved';
  if(branch==='conditional-component'){
   const restricted=p.restriction==='restricted',k=restricted?sameKey:anyKey,r=restricted?sameRent:anyRent;pool=restricted?'same-premises-reletting':'any-building';
   if(p.category==='early'){branch='early-wording-review';annualReference=Number(cost*rate)/1e6;ratePercent=Number(rate)/100;exactAnnual={numerator:(cost*rate).toString(),denominator:'1000000',unit:'ILS'};}
   else {const half=cost*5000n,cap=restricted?half:cost*10000n,key=min(k*10000n,cap),rent=min(r*10000n,half>key?half-key:0n,cap-key),used=key+rent;keyUsed=Number(key)/1e6;rentUsed=Number(rent)/1e6;deduction=Number(used)/1e6;remaining=Number(cost*10000n-used)/1e6;ceiling=Number(cap)/1e6;eligibleCost=p.cost;}
  }
 }else{
  const total=units(p.totalArea,'total building area',3),protectedArea=units(p.protectedArea,'protected-rented area in the payment year',3);if(total===0n||protectedArea>total)throw new RangeError('Supply positive total area and a protected-rented part no larger than it.');if(!Number.isInteger(p.remainingYears)||p.remainingYears<1||p.remainingYears>1000)throw new RangeError('Supply independently established whole remaining depreciation years from1to1000.');Object.assign(inputs,{totalArea:p.totalArea,protectedArea:p.protectedArea,remainingYears:p.remainingYears});
  if(ready){const n=BigInt(p.remainingYears),rateN=1000n>65n*n?65n:1n,rateD=1000n>65n*n?1000n:n,annualN=cost*protectedArea*rateN,annualD=total*rateD;annualReference=Number(annualN)/Number(annualD)/100;deduction=annualReference;eligibleCost=Number(cost*protectedArea)/Number(total)/100;remaining=Number(cost*protectedArea*rateD-annualN)/Number(annualD)/100;ratePercent=Number(rateN)*100/Number(rateD);exactAnnual={numerator:annualN.toString(),denominator:(annualD*100n).toString(),unit:'ILS'};}
 }
 return {year:2025,mode:p.mode,inputs,branch,pool,eligibleCost,ceiling,keyUsed,rentUsed,deduction,unabsorbedCost:remaining,annualReference,ratePercent,exactAnnual,sources:PROTECTED_SOURCES,...noAward};
}
const cell=v=>{let s=v===null?'Unresolved':typeof v==='object'?JSON.stringify(v):String(v);if(/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
export function protectedTenancyCSV(r){return '\uFEFF'+[['MAS · selected2025protected-premises first-year component','Conditional arithmetic; not accepted deductions, carry or tax saved'],['Mode',r.mode],...Object.entries(r.inputs),...['branch','pool','eligibleCost','ceiling','keyUsed','rentUsed','deduction','unabsorbedCost','annualReference','ratePercent','exactAnnual',...Object.keys(noAward)].map(k=>[k,r[k]]),['Scope','New2025payment only; actual three-year category and two-year position supplied. Open windows/later adjustments, subsequent-year carry and early-vacation usable deduction remain separately reviewed.'],['Precision','Exact integer/rational arithmetic; decimal displays are references, not official rounding.'],['Checked','2026-11-10; full current instrument/commencement and comprehensive legal review pending'],...r.sources.map(s=>[s.title,s.url])].map(row=>row.map(cell).join(',')).join('\r\n');}
