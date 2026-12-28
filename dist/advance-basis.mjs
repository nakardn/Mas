import {parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';

// Selected advance-setting components. No assessment, demand, filing or payment is issued.
export const BASIS_SOURCES={law:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf',guide:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf',reduction:'https://www.gov.il/he/service/itc-2216a'};
export const HISTORICAL_REFUND_PUBLICATION = '2020-07-29';
export const HISTORICAL_REFUND_FILING_LIMIT = '2020-09-29';

export function historicalAdvanceRefundDates({filedOn, decisionOn = ''} = {}) {
 if (!parseCalendarDate(filedOn)) return {status:'invalid-filing'};
 if (filedOn < HISTORICAL_REFUND_PUBLICATION) return {status:'before-publication'};
 if (filedOn > HISTORICAL_REFUND_FILING_LIMIT) return {status:'after-cutoff'};
 const result = serviceCalendarReference(
  {serviceDate:filedOn, filingDate:decisionOn, serviceConfirmed:true}, {days:60},
 );
 if (result.comparison === 'check-filing-date') return {status:'invalid-decision'};
 return {status:'reference', decisionReference:result.calendarReference, comparison:result.comparison};
}
const money=(n,name)=>{if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1e12)throw new RangeError(`${name} must be a finite amount from 0 to 1,000,000,000,000.`);return n;};
const yes=(p,keys)=>{for(const k of keys)if(p[k]!==true)throw new RangeError('Confirm '+k+' before calculating this selected component.');};
const common=(p,kind)=>{if(p.year!==2026)throw new RangeError('This selected worksheet supports 2026 only.');if(!['scenario','records'].includes(p.mode))throw new RangeError('Choose scenario assumptions or independently reconciled records.');if(typeof p.label!=='string'||!p.label.trim()||p.label.length>120)throw new RangeError('Enter a short case alias, up to 120 characters.');yes(p,['scopeVerified','figuresVerified']);return {kind,year:p.year,mode:p.mode,label:p.label.trim(),inputs:structuredClone(p),sources:BASIS_SOURCES,actualDemand:null,approvedChange:null,refund:null,interest:null,deadline:null,filesAnything:false};};
export function determiningAssessmentYear(records){
 const years=[];
 for(const {taxYear,assessmentDate} of records){
  if(!Number.isInteger(taxYear)||taxYear<1900||taxYear>=2026||
     typeof assessmentDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(assessmentDate))return {valid:false,year:null};
  const date=new Date(assessmentDate+'T00:00:00Z');
  if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==assessmentDate||
     Number(assessmentDate.slice(0,4))<taxYear)return {valid:false,year:null};
  if(assessmentDate<='2026-01-01')years.push(taxYear);
 }
 return {valid:true,year:years.length?Math.max(...years):null};
}
export function spouseAdvanceReconciliation({demand,records,sameFileVerified}={}){
 if(sameFileVerified!==true)throw new RangeError('Verify that the demand and all entries concern the same advance file and period.');
 const cents=(value,label)=>{
  const supplied=money(value,label);
  const rounded=Math.round(supplied*100);
  if(Math.abs(supplied-rounded/100)>1e-7)throw new RangeError(label+': enter shekels and agorot.');
  return rounded;
 };
 const gross=cents(demand,'Gross advance demand');
 if(!Array.isArray(records)||records.length>24)throw new RangeError('Enter up to 24 payment or credit records.');
 const unique=new Map(),conflicts=new Set();
 let duplicates=0;
 for(const record of records){
  const alias=typeof record?.alias==='string'?record.alias.trim():'';
  if(!alias||alias.length>80||!['cash','posted-credit'].includes(record.kind)){
   throw new RangeError('Give each entry a short alias and specify whether it is cash or a posted credit.');
  }
  const amount=cents(record.amount,'Recorded advance payment or credit');
  const key=alias.toLowerCase();
  const prior=unique.get(key);
  if(!prior)unique.set(key,{kind:record.kind,amount});
  else if(prior.kind===record.kind&&prior.amount===amount)duplicates++;
  else conflicts.add(key);
 }
 const base={demand:gross/100,uniqueRecords:unique.size,duplicates,conflicts:[...conflicts]};
 if(conflicts.size)return {...base,cashPaid:null,postedCredits:null,remaining:null,excess:null};
 let cash=0,credits=0;
 for(const record of unique.values()){
  if(record.kind==='cash')cash+=record.amount;
  else credits+=record.amount;
 }
 const difference=gross-cash-credits;
 return {...base,cashPaid:cash/100,postedCredits:credits/100,remaining:Math.max(0,difference)/100,excess:Math.max(0,-difference)/100};
}
export function determiningAdvanceBasis(p={}){
 const r=common(p,'determining');yes(p,['cutoffVerified']);const assessed=money(p.assessedTax,'Determining-year assessed tax'),disputed=money(p.disputedTax,'Disputed part');if(disputed>assessed)throw new RangeError('The disputed part cannot exceed the determining-year tax.');
 if(disputed>0&&p.finalComparatorPending===true){
  return {...r,assessedTax:assessed,disputedTax:disputed,undisputedTax:assessed-disputed,lastFinalTax:null,
   specialRule:null,selectedBase:null,selectedFrom:'pending-final-determination',grossReductionFromAssessed:null,adjustedDemand:null};
 }
 if(disputed>0)yes(p,['finalityVerified']);
 const lastFinal=disputed>0?money(p.lastFinalTax,'Latest final tax'):null;
 const undisputed=assessed-disputed,specialRule=disputed>0&&assessed>lastFinal,selectedBase=specialRule?Math.max(undisputed,lastFinal):assessed;
 return {...r,assessedTax:assessed,disputedTax:disputed,undisputedTax:undisputed,lastFinalTax:lastFinal,specialRule,selectedBase,selectedFrom:specialRule?(undisputed===lastFinal?'equal-comparators':undisputed>lastFinal?'undisputed':'latest-final'):'ordinary-determining-year',grossReductionFromAssessed:assessed-selectedBase,adjustedDemand:null};
}
export function advanceRevisionComparison(p={}){
 const r=common(p,'revision');if(!['reduction','filed-return','forecast-increase','books-transition'].includes(p.branch))throw new RangeError('Choose an actual section 180 branch.');yes(p,['branchVerified']);const advances=money(p.currentAdvances,'Current annual advance obligation');let data;
 if(p.branch==='reduction'){
  const forecast=money(p.forecastTax,'Supported current-year tax forecast'),base=money(p.determiningTax,'Determining-year tax');if(typeof p.booksRequired!=='boolean'||typeof p.booksKept!=='boolean')throw new RangeError('Establish both bookkeeping facts.');const booksBar=p.booksRequired&&!p.booksKept,comparisonMet=forecast<base,requestGap=Math.max(0,advances-forecast);
  data={forecastTax:forecast,determiningTax:base,booksBar,comparisonMet,requestGap,reviewCandidate:comparisonMet&&!booksBar,proposedTarget:forecast,automaticReduction:false};
 }else if(p.branch==='filed-return'){
  yes(p,['filedDuringYearVerified','upliftVerified']);const tax=money(p.filedReturnTax,'Tax under the section 131 return');if(typeof p.upliftFactor!=='number'||!Number.isFinite(p.upliftFactor)||p.upliftFactor<1||p.upliftFactor>10)throw new RangeError('Enter an established uplift factor from 1 to 10; 1 means no uplift.');const comparisonTax=tax*p.upliftFactor,gap=Math.max(0,comparisonTax-advances);
  data={filedReturnTax:tax,upliftFactor:p.upliftFactor,comparisonTax,comparisonMet:gap>0,increaseReference:gap,referenceTarget:Math.max(advances,comparisonTax),discretionary:true};
 }else if(p.branch==='forecast-increase'){
  yes(p,['reasonableGroundsVerified']);const forecast=money(p.forecastTax,'Supported expected tax'),percentageThreshold=advances*.2,amountThreshold=500000,threshold=Math.min(percentageThreshold,amountThreshold),signedDifference=forecast-advances,gap=Math.max(0,signedDifference),comparisonMet=signedDifference>0&&signedDifference>=threshold;
  data={forecastTax:forecast,percentageThreshold,amountThreshold,threshold,signedDifference,comparisonMet,increaseReference:comparisonMet?gap:0,referenceTarget:comparisonMet?forecast:advances,discretionary:true};
 }else{
  for(const k of ['individual','currentBooksKept','priorBooksKept','baseBooksKept','baseBooksRequired'])if(typeof p[k]!=='boolean')throw new RangeError('Establish every individual/bookkeeping condition.');yes(p,['priorReturnVerified']);const tax=money(p.priorReturnTax,'Tax under the preceding-year books-based return'),factsMet=p.individual&&p.currentBooksKept&&p.priorBooksKept&&!p.baseBooksKept&&!p.baseBooksRequired,comparisonMet=tax<advances,conditionsMet=factsMet&&comparisonMet;
  data={priorReturnTax:tax,factsMet,comparisonMet,conditionsMet,reductionReference:conditionsMet?advances-tax:0,referenceTarget:conditionsMet?tax:advances,statutoryReductionBranch:true};
 }
 return {...r,branch:p.branch,currentAdvances:advances,...data};
}
export function newTaxpayerAdvanceEstimate(p={}){
 const r=common(p,'new-taxpayer');yes(p,['entryConditionsVerified','estimateVerified','scheduleVerified']);const estimatedTax=money(p.estimatedTax,'Estimated annual tax before prepayments');if(!Array.isArray(p.periods)||!p.periods.length||p.periods.length>12)throw new RangeError('Enter 1 to 12 independently established period percentages.');const ids=new Set();let totalPercentage=0;
 const rows=p.periods.map((x,i)=>{if(!x||typeof x.id!=='string'||!x.id||ids.has(x.id))throw new RangeError('Every advance period needs a unique alias.');ids.add(x.id);if(typeof x.percentage!=='number'||!Number.isFinite(x.percentage)||x.percentage<0||x.percentage>100)throw new RangeError('Each selected percentage must be from 0 to 100.');totalPercentage+=x.percentage;return {period:i+1,id:x.id,percentage:x.percentage,grossAdvance:estimatedTax*x.percentage/100};});if(totalPercentage>100+1e-9)throw new RangeError('This selected allocation supports a total up to 100%; reconcile a different actual order separately.');
 return {...r,estimatedTax,totalPercentage,allocatedAdvance:rows.reduce((s,x)=>s+x.grossAdvance,0),unallocatedEstimate:estimatedTax*Math.max(0,100-totalPercentage)/100,rows,firstDeclaration:'With the first payment: estimated tax declaration.',secondDeclaration:'A further declaration six months after submission of the first declaration. This worksheet does not calculate a calendar deadline.',taxFromIncome:null,offsetsApplied:0,actualCashDue:null};
}
export function reducedAdvanceExposure(p={}){
 const r=common(p,'exposure');yes(p,['reductionVerified','reliefVerified','paymentsVerified']);const original=money(p.originalAdvances,'Original advances'),reduced=money(p.reducedAdvances,'Advance balance after the reduction'),returnTax=money(p.returnTax,'Tax under the filed return'),specifiedRelief=money(p.specifiedReliefTax,'Established tax saved by the specified relief'),paid=money(p.paidOnAdvances,'Actual payments allocated to these advances');if(reduced>original)throw new RangeError('The reduced obligation cannot exceed the original one.');if(!['other','specified-relief'].includes(p.reductionReason))throw new RangeError('Establish why the reduction was made.');
 const addback=p.reductionReason==='other'?specifiedRelief:0,comparisonTax=returnTax+addback,reduction=original-reduced,exposureBase=Math.min(reduction,Math.max(0,comparisonTax-reduced)),paidToRemainder=Math.min(paid,reduced),paidBeyondRemainder=Math.max(0,paid-reduced),paidToExposure=Math.min(exposureBase,paidBeyondRemainder),unpaidExposurePrincipal=exposureBase-paidToExposure;
 return {...r,originalAdvances:original,reducedAdvances:reduced,returnTax,specifiedReliefTax:specifiedRelief,reductionReason:p.reductionReason,addback,comparisonTax,reduction,exposureBase,paidOnAdvances:paid,paidToRemainder,paidToExposure,unpaidRemainder:Math.max(0,reduced-paid),unpaidExposurePrincipal,unassignedPayment:Math.max(0,paidBeyondRemainder-exposureBase),actualInterestDue:null,datesApplied:false,priorAccrualErased:false};
}
export function advanceBasisCSV(r){const rows=[['MAS selected advance-setting component','2026'],['Status','Illustration only; no assessment, approval, filing, payment, refund or legal deadline.'],['Precision','Numeric arithmetic is unrounded; UI figures round independently to cents.']];const walk=(v,k)=>{if(v&&typeof v==='object')for(const [a,b]of Object.entries(v))walk(b,k?k+'.'+a:a);else rows.push([k,v===null?'Not determined':typeof v==='boolean'?String(v):v]);};walk(r,'result');return '\uFEFF'+rows.map(row=>row.map(x=>{let v=String(x??'');if(typeof x!=='number'&&/^[\s]*[=+\-@]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
