import {BRACKETS,BRACKETS_2025,BRACKETS_2024} from './tax.mjs';
const money=(name,n)=>{if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1e9)throw new RangeError(`${name} must be a verified amount from zero to one billion.`);};
export function gainBreakdown(consideration,remainingCost,adjustedRemainingCost){
 const nominalResult=consideration-remainingCost;
 const nominalGain=Math.max(0,nominalResult);
 const nominalLoss=Math.max(0,-nominalResult);
 const inflation=Math.min(nominalGain,adjustedRemainingCost-remainingCost);
 return {nominalResult,nominalGain,nominalLoss,inflation,realGain:nominalGain-inflation};
}

export function departureGain({deemedConsideration,remainingCost,adjustedRemainingCost,recordsVerified}={}){
 if(recordsVerified!==true||![deemedConsideration,remainingCost,adjustedRemainingCost].every(n=>Number.isFinite(n)&&n>=0)||adjustedRemainingCost<remainingCost)return null;
 return gainBreakdown(deemedConsideration,remainingCost,adjustedRemainingCost);
}

export function capitalGainRate({year,taxableRealGain,otherOrdinaryIncome,age60,ceiling}){
 const brackets=new Map([[2024,BRACKETS_2024],[2025,BRACKETS_2025],[2026,BRACKETS]]).get(year);
 if(!brackets||typeof age60!=='boolean'||![.15,.20,.25,.30].includes(ceiling))throw new RangeError('Verify the supported capital-gain tax year, lower-band eligibility and rate ceiling.');
 money('Taxable real gain',taxableRealGain);
 money('Income below the taxable gain',otherOrdinaryIncome);
 let previous=0;
 const bands=brackets.map(([monthlyTop,ordinaryRate])=>{
  const to=monthlyTop*12,from=previous;previous=to;
  const base=Math.max(0,Math.min(otherOrdinaryIncome+taxableRealGain,to)-Math.max(otherOrdinaryIncome,from));
  const referenceRate=age60?ordinaryRate:Math.max(.31,ordinaryRate),rate=Math.min(ceiling,referenceRate);
  return {from,to,base,ordinaryRate,referenceRate,rate,tax:base*rate};
 }).filter(band=>band.base>0);
 return {bands,taxComponent:bands.reduce((sum,band)=>sum+band.tax,0)};
}
// substantial means the independently verified higher-ceiling case for the actual kind; no holding-status classification is performed.
// age60 means verified tax-year entitlement to lower bands, including any applicable121(b)(2) condition.
export function ordinaryDisposal({year,kind,grossValue,sellingExpenses,remainingCost,adjustedRemainingCost,lossUsed,otherOrdinaryIncome,age60,substantial,recordsVerified,scopeVerified}={}){
 if(year!==2026||recordsVerified!==true||scopeVerified!==true)throw new RangeError('Verify the supported ordinary with original acquisition on or after 1 January 2012 2026 disposal and complete records.');
 if(!['ordinary','security','debt'].includes(kind))throw new RangeError('Choose a supported actual asset category.');
 for(const [k,v] of Object.entries({grossValue,sellingExpenses,remainingCost,lossUsed,otherOrdinaryIncome}))money(k,v);
 if(typeof age60!=='boolean'||typeof substantial!=='boolean')throw new TypeError('Age-year and substantial-shareholder status must be verified booleans.');
 if(kind==='ordinary'&&substantial)throw new RangeError('The 30% substantial-shareholder ceiling is not a generic asset-sale rate.');
 if(kind!=='debt'){money('adjustedRemainingCost',adjustedRemainingCost);if(adjustedRemainingCost<remainingCost)throw new RangeError('Declining-index cases are outside this ordinary component.');}
 const consideration=grossValue-sellingExpenses;
 const {nominalResult,nominalGain,nominalLoss,inflation,realGain}=gainBreakdown(consideration,remainingCost,kind==='debt'?remainingCost:adjustedRemainingCost);
 if(lossUsed>realGain)throw new RangeError('The independently verified loss used cannot exceed this real gain.');
 const taxableRealGain=realGain-lossUsed,ceiling=kind==='debt'?(substantial ? .20 : .15):(substantial ? .30 : .25);
 const {bands,taxComponent}=capitalGainRate({year,taxableRealGain,otherOrdinaryIncome,age60,ceiling});
 return {year,kind,grossValue,sellingExpenses,consideration,remainingCost,adjustedRemainingCost:kind==='debt'?null:adjustedRemainingCost,nominalResult,nominalGain,nominalLoss,inflation,realGain,lossUsed,taxableRealGain,otherOrdinaryIncome,age60,substantial,ceiling,bands,taxComponent,eligibleLoss:null,finalAnnualTax:null,additionalTax:null,refundOrDebt:null};
}
