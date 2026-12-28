import {calendarAnniversary,parseCalendarDate} from './service-calendar.mjs';

const amount=(v,label)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e12)throw new RangeError(label+' must be a nonnegative finite amount up to1trillion.');return v;};
const checks=(p,keys)=>{for(const key of keys)if(p[key]!==true)throw new RangeError('Establish or explicitly assume '+key+' before calculating.');};
export const EXCHANGE_SALE_PERIOD={first:'2001-11-07',last:'2010-12-31'};

export function exchangePurchaseWindow(saleDate){
 if(!parseCalendarDate(saleDate)||saleDate<EXCHANGE_SALE_PERIOD.first||saleDate>EXCHANGE_SALE_PERIOD.last){
  throw new RangeError('Enter a sale date from 7 November 2001 through 31 December 2010 for this ordinary business-property exchange.');
 }
 return {first:calendarAnniversary(saleDate,-1),last:calendarAnniversary(saleDate,1)};
}
export const REAL_ESTATE_REPLACEMENT_SOURCES={law:'legal/income-tax-ordinance-btl.pdf#page=38',originalDefinitions:'legal/evidence/replacement-amendment50.pdf#page=11',exchangeAmendment:'legal/evidence/followup-procedure-property-amendment55.pdf#page=7',exchangeGuidance:'legal/evidence/followup-procedure-property-instruction6-2006.pdf#page=15',extension:'legal/evidence/replacement-amendment66.pdf#page=1',instruction:'legal/evidence/replacement-instruction5-2003.pdf#page=3',redevelopment:'legal/evidence/replacement-instruction4-2013.pdf#page=6',redevelopmentForm:'legal/evidence/followup-procedure-property-form4922.pdf#page=3',guide:'legal/evidence/deposit-annual2025.pdf#page=81'};
function common(p){if(p.year!==2026)throw new RangeError('This worksheet supplies a2026basis/rate reference only.');if(!['scenario','records'].includes(p.mode))throw new RangeError('Choose explicit assumptions or independently reconciled records.');checks(p,['frameworkVerified','periodVerified','valuationsVerified','oldBasisVerified','allocationVerified','depreciationHistoryVerified','rateVerified','exclusionsVerified']);}
function component(p,key,title,basis){
 const row=p[key];if(!row||typeof row.depreciable!=='boolean')throw new RangeError('Establish whether '+title+' is depreciable; unknown is not treated as yes.');
 const nonDepreciable=amount(row.nonDepreciable,'Mapped land / other nondepreciable basis'),priorDepreciation=amount(row.priorDepreciation,'Depreciation after replacement through31December2025');
 if(nonDepreciable>basis)throw new RangeError('Mapped nondepreciable basis exceeds this component’s27A original cost.');
 const eligibleOriginalBasis=row.depreciable?basis-nonDepreciable:0;
 if(priorDepreciation>eligibleOriginalBasis)throw new RangeError('Prior post-replacement depreciation exceeds this eligible component basis. Do not deduct pre-exchange depreciation twice.');
 if(row.depreciable&&(typeof row.rate!=='number'||!Number.isFinite(row.rate)||row.rate<=0||row.rate>100))throw new RangeError('Supply an independently established replacement-asset rate above0%and at most100%. The old asset’s rate is not carried over.');
 const rate=row.depreciable?row.rate:0,openingRemaining=eligibleOriginalBasis-priorDepreciation,uncappedAnnualReference=eligibleOriginalBasis*rate/100,annualReference=Math.min(uncappedAnnualReference,openingRemaining);
 return{key,title,originalCost27A:basis,depreciable:row.depreciable,nonDepreciable,eligibleOriginalBasis,priorDepreciation,openingRemaining,rate,uncappedAnnualReference,annualReference,referenceClosingRemaining:openingRemaining-annualReference,actualCurrentYearDeduction:null};
}
function finish(p,kind,data,components){return{kind,year:p.year,mode:p.mode,inputs:structuredClone(p),...data,components,originalCost27A:components.reduce((s,r)=>s+r.originalCost27A,0),eligibleOriginalBasis:components.reduce((s,r)=>s+r.eligibleOriginalBasis,0),annualReference:components.reduce((s,r)=>s+r.annualReference,0),actualCurrentYearDeduction:null,approvedExemption:null,propertyTaxAssessment:null,finalIncomeTax:null,refund:null,deadline:null,filesAnything:false,sources:REAL_ESTATE_REPLACEMENT_SOURCES};}
export function realEstateExchangeBasis(p={}){
 common(p);
 const {saleDate,purchaseDate}=p;
 const acquisitionWindow=exchangePurchaseWindow(saleDate);
 if(!parseCalendarDate(purchaseDate)||purchaseDate<acquisitionWindow.first||purchaseDate>acquisitionWindow.last){
  throw new RangeError(`Enter an acquisition date within the ordinary reference window from ${acquisitionWindow.first} through ${acquisitionWindow.last}.`);
 }
 const saleValue=amount(p.saleValue,'Established sale value'),replacementAdjustedValue=amount(p.replacementAdjustedValue,'Replacement value adjusted to the sale date'),oldResidual=amount(p.oldResidual,'Old right’s remaining original cost immediately before exchange');
 if(!saleValue||!replacementAdjustedValue)throw new RangeError('Both statutory comparison values must be positive.');
 const exemptShare=Math.min(1,replacementAdjustedValue/saleValue),taxableShare=1-exemptShare,carryBasis=oldResidual*exemptShare,oldBasisOutsideCarry=oldResidual-carryBasis,branch=replacementAdjustedValue===saleValue?'equal':replacementAdjustedValue<saleValue?'lower':'higher';
 let additionalAcquisitionValue=0,additionalAdjustedValue=0,additionalShare=0;
 if(branch==='higher'){checks(p,['additionalValueVerified']);additionalAcquisitionValue=amount(p.additionalAcquisitionValue,'Actual additional right value at its acquisition date');additionalAdjustedValue=replacementAdjustedValue-saleValue;additionalShare=additionalAdjustedValue/replacementAdjustedValue;}
 else if((p.additionalAcquisitionValue??0)!==0)throw new RangeError('There is no additional-right branch when replacement value is equal or lower.');
 const components=[component(p,'carry','Carryover / exempt replacement part',carryBasis)];if(branch==='higher')components.push(component(p,'additional','Additional replacement right',additionalAcquisitionValue));
 return finish(p,'exchange',{branch,saleDate,purchaseDate,acquisitionWindow,saleValue,replacementAdjustedValue,oldResidual,exemptShare,taxableShare,exemptSoldValue:Math.min(saleValue,replacementAdjustedValue),soldValueOutsideExemption:Math.max(0,saleValue-replacementAdjustedValue),carryBasis,oldBasisOutsideCarry,additionalAdjustedValue,additionalShare,additionalAcquisitionValue,scope:'One independently established qualifying ordinary business-property exchange and homogeneous old-basis cohort. Lower replacement carries only the exempt old-basis proportion. Higher replacement separates old-basis carryover from the actual acquisition-date value of the additional right. Comparison values, acquisition-date values and depreciation basis are distinct; no automatic CPI or land/grant allocation.'},components);
}
export function redevelopmentDepreciationBasis(p={}){
 common(p);checks(p,['otherUnitVerified','capVerified','coveredBasisVerified']);
 const hasCashRecord=Object.hasOwn(p,'additionalCash');
 checks(p,[hasCashRecord?'cashConsiderationVerified':'noncashVerified']);
 const additionalCash=hasCashRecord?amount(p.additionalCash,'Additional cash consideration'):0;
 const replacementUnitValue=amount(p.replacementUnitValue,'Actual replacement other-unit value'),cap=amount(p.cap,'Actual applicable value ceiling'),coveredOldResidual=amount(p.coveredOldResidual,'Independently established old remaining basis attributable to the covered portion'),oldResidual=amount(p.oldResidual,'Total old right remaining original cost');
 if(!replacementUnitValue||!cap)throw new RangeError('Actual replacement-unit value and ceiling must be positive.');
 if(coveredOldResidual>oldResidual)throw new RangeError('The covered old basis cannot exceed the old right’s total remaining basis.');
 const maximumCovered=Math.min(replacementUnitValue,cap);
 const coveredValue=additionalCash>0?amount(p.coveredPropertyValue,'Verified property value within the covered component'):maximumCovered;
 if(coveredValue>maximumCovered)throw new RangeError('Covered property value exceeds the smaller of the replacement property value and the ceiling.');
 if(coveredValue===0&&coveredOldResidual>0)throw new RangeError('A positive covered old basis requires a covered property component.');
 const outsideCoveredValue=replacementUnitValue-coveredValue;
 return finish(p,'redevelopment',{replacementUnitValue,cap,coveredValue,outsideCoveredValue,additionalCash,oldResidual,coveredOldResidual,oldBasisOutsideThisComponent:oldResidual-coveredOldResidual,scope:'Selected §27א(b)(1)(c) nonresidential replacement-property component. The covered old basis comes from the transaction records. With additional cash, supply the covered property value separately. The §49כז cash treatment and property above the covered amount require separate assessment.',outsideValueBasis:null},[component(p,'carry','Covered replacement other-unit component',coveredOldResidual)]);
}
export function realEstateReplacementCSV(r){const rows=[['MAS27A property replacement basis','No exemption award, operative deadline, complete property tax or actual2026depreciation claim'],['Annual amount','Full-year rate reference capped at supplied opening remaining basis']];const walk=(v,k)=>{if(v&&typeof v==='object')for(const[a,b]of Object.entries(v))walk(b,k?k+'.'+a:a);else rows.push([k,v===null?'Not determined':v]);};walk(r,'result');return '\uFEFF'+rows.map(row=>row.map(v=>{let s=String(v??'');if(typeof v!=='number'&&/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
