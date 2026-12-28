import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {realEstateExchangeBasis as exchange,redevelopmentDepreciationBasis as redevelopment,realEstateReplacementCSV} from '../dist/real-estate-replacement.mjs';
const part=(extra={})=>({depreciable:true,nonDepreciable:40000,priorDepreciation:40000,rate:2,...extra});
const base=(extra={})=>({year:2026,mode:'scenario',frameworkVerified:true,periodVerified:true,valuationsVerified:true,oldBasisVerified:true,allocationVerified:true,depreciationHistoryVerified:true,rateVerified:true,exclusionsVerified:true,saleDate:'2002-01-01',purchaseDate:'2002-02-01',saleValue:1000000,replacementAdjustedValue:1200000,oldResidual:300000,additionalValueVerified:true,additionalAcquisitionValue:200000,carry:part(),additional:part({nonDepreciable:50000,priorDepreciation:10000}),...extra});
const redev=(extra={})=>({...base(),otherUnitVerified:true,capVerified:true,coveredBasisVerified:true,noncashVerified:true,replacementUnitValue:900000,cap:800000,coveredOldResidual:200000,...extra});
test('Larger replacement keeps old basis and acquisition-date additional-right basis separate',()=>{const r=exchange(base());assert.equal(r.branch,'higher');assert.equal(r.carryBasis,300000);assert.equal(r.additionalAdjustedValue,200000);assert.equal(r.additionalShare,1/6);assert.equal(r.originalCost27A,500000);assert.equal(r.components[0].annualReference,5200);assert.equal(r.components[1].annualReference,3000);assert.equal(r.annualReference,8200);});
test('Acquisition-date additional-right value is not substituted by adjusted comparison excess',()=>{const r=exchange(base({additionalAcquisitionValue:250000}));assert.equal(r.additionalAdjustedValue,200000);assert.equal(r.additionalAcquisitionValue,250000);assert.equal(r.originalCost27A,550000);assert.equal(r.components[1].annualReference,4000);});
test('Equal replacement carries old remaining cost without an additional right',()=>{const r=exchange(base({replacementAdjustedValue:1000000,additionalAcquisitionValue:0}));assert.equal(r.branch,'equal');assert.equal(r.exemptShare,1);assert.equal(r.originalCost27A,300000);assert.equal(r.components.length,1);assert.equal(r.annualReference,5200);});
test('Lower replacement applies the exempt homogeneous-cohort share without duplicate sold basis',()=>{const r=exchange(base({replacementAdjustedValue:800000,additionalAcquisitionValue:0}));assert.equal(r.branch,'lower');assert.equal(r.exemptShare,.8);assert.equal(r.carryBasis,240000);assert.equal(r.oldBasisOutsideCarry,60000);assert.equal(r.soldValueOutsideExemption,200000);assert.equal(r.originalCost27A,240000);assert.equal(r.annualReference,4000);assert.equal(r.carryBasis+r.oldBasisOutsideCarry,r.oldResidual);});
test('Actual Authority19.1example retains80of100old basis at80%replacement value',()=>{const r=exchange(base({saleValue:1000000,replacementAdjustedValue:800000,oldResidual:100,additionalAcquisitionValue:0,carry:part({nonDepreciable:0,priorDepreciation:0})}));assert.equal(r.carryBasis,80);assert.equal(r.oldBasisOutsideCarry,20);});
test('Replacement rate drives the reference and cumulative remaining basis caps it',()=>{const r=exchange(base({replacementAdjustedValue:1000000,additionalAcquisitionValue:0,carry:part({rate:4,priorDepreciation:259000})}));assert.equal(r.components[0].uncappedAnnualReference,10400);assert.equal(r.annualReference,1000);assert.equal(r.components[0].referenceClosingRemaining,0);});
test('Nondepreciable property retains statutory cost but creates no depreciation reference',()=>{const r=exchange(base({carry:part({depreciable:false,nonDepreciable:0,priorDepreciation:0,rate:NaN}),additional:part({depreciable:false,nonDepreciable:0,priorDepreciation:0,rate:NaN})}));assert.equal(r.originalCost27A,500000);assert.equal(r.eligibleOriginalBasis,0);assert.equal(r.annualReference,0);});
test('The historical period applies to the sale and the 12-month window applies to the acquisition',()=>{
 const opening={saleDate:'2001-11-07',purchaseDate:'2000-11-07'};
 const closing={saleDate:'2010-12-31',purchaseDate:'2011-12-31'};
 assert.deepEqual(exchange(base(opening)).acquisitionWindow,{first:'2000-11-07',last:'2002-11-07'});
 assert.deepEqual(exchange(base(closing)).acquisitionWindow,{first:'2009-12-31',last:'2011-12-31'});
 assert.throws(()=>exchange(base({...opening,purchaseDate:'2000-11-06'})),/ordinary reference window/);
 assert.throws(()=>exchange(base({...closing,purchaseDate:'2012-01-01'})),/ordinary reference window/);
 for(const saleDate of ['2001-11-06','2011-01-01','2026-01-01','2002-02-30','2002-2-01']){
  assert.throws(()=>exchange(base({saleDate})),/Enter a sale date/);
 }
 assert.throws(()=>exchange(base({purchaseDate:'2002-02-30'})),/ordinary reference window/);
 assert.deepEqual(exchange(base({saleDate:'2008-02-29',purchaseDate:'2009-02-28'})).acquisitionWindow,
  {first:'2007-02-28',last:'2009-02-28'});
});
test('Every ordinary scope fact and additional valuation must be independently established or assumed',()=>{for(const key of ['frameworkVerified','periodVerified','valuationsVerified','oldBasisVerified','allocationVerified','depreciationHistoryVerified','rateVerified','exclusionsVerified','additionalValueVerified'])assert.throws(()=>exchange(base({[key]:false})));assert.throws(()=>exchange(base({year:2025})));assert.throws(()=>exchange(base({mode:'exemption-approved'})));});
test('Mapped land and prior depreciation cannot exceed their actual component basis',()=>{assert.throws(()=>exchange(base({carry:part({nonDepreciable:300001})})));assert.throws(()=>exchange(base({carry:part({priorDepreciation:260001})})));assert.throws(()=>exchange(base({additional:part({nonDepreciable:50000,priorDepreciation:150001})})));assert.throws(()=>exchange(base({carry:part({depreciable:'unknown'})})));});
test('Invalid values, missing rates and spurious additional components fail visibly',()=>{for(const key of ['saleValue','replacementAdjustedValue','oldResidual','additionalAcquisitionValue'])for(const value of [-1,NaN,Infinity,'100',1e12+1])assert.throws(()=>exchange(base({[key]:value})));for(const key of ['saleValue','replacementAdjustedValue'])assert.throws(()=>exchange(base({[key]:0})));for(const rate of [0,-1,100.1,NaN,'2'])assert.throws(()=>exchange(base({carry:part({rate})})));assert.throws(()=>exchange(base({replacementAdjustedValue:1000000,additionalAcquisitionValue:1})));});
test('Redevelopment uses actual covered old basis without inventing a universal cap/value ratio',()=>{const r=redevelopment(redev());assert.equal(r.coveredValue,800000);assert.equal(r.outsideCoveredValue,100000);assert.equal(r.originalCost27A,200000);assert.equal(r.oldBasisOutsideThisComponent,100000);assert.equal(r.annualReference,3200);assert.equal(r.outsideValueBasis,null);assert.notEqual(r.originalCost27A,300000*800000/900000);});
test('Redevelopment rejects unknown other-unit/cap/covered/cash conditions and excessive covered basis',()=>{for(const key of ['otherUnitVerified','capVerified','coveredBasisVerified','noncashVerified'])assert.throws(()=>redevelopment(redev({[key]:false})));assert.throws(()=>redevelopment(redev({coveredOldResidual:300001})));assert.throws(()=>redevelopment(redev({cap:0})));assert.throws(()=>redevelopment(redev({replacementUnitValue:0})));});
test('Below-ceiling redevelopment can carry the independently established full old balance',()=>{const r=redevelopment(redev({replacementUnitValue:700000,coveredOldResidual:300000}));assert.equal(r.outsideCoveredValue,0);assert.equal(r.originalCost27A,300000);assert.equal(r.annualReference,5200);});
test('Mixed redevelopment carries only the documented property basis and reports cash separately',()=>{
 const mixed={additionalCash:35000,cashConsiderationVerified:true,coveredPropertyValue:750000};
 const r=redevelopment(redev(mixed));
 assert.equal(r.additionalCash,35000);
 assert.equal(r.coveredValue,750000);
 assert.equal(r.outsideCoveredValue,150000);
 assert.equal(r.originalCost27A,200000);
 assert.equal(r.annualReference,3200);
 assert.equal(r.propertyTaxAssessment,null);
 const underCap=redevelopment(redev({...mixed,replacementUnitValue:700000,coveredPropertyValue:700000}));
 assert.equal(underCap.outsideCoveredValue,0);
 assert.equal(underCap.additionalCash,35000);
 for(const invalid of [{cashConsiderationVerified:false},{coveredPropertyValue:undefined},{coveredPropertyValue:800000.01},{additionalCash:-1}]){
  assert.throws(()=>redevelopment(redev({...mixed,...invalid})),RangeError);
 }
 assert.throws(()=>redevelopment(redev({...mixed,coveredPropertyValue:0})),/positive covered old basis/);
});
test('Fractional basis preserves precision and supplied facts are detached without mutation',()=>{const p=base({replacementAdjustedValue:333333.33,additionalAcquisitionValue:0,carry:part({nonDepreciable:0,priorDepreciation:0})}),before=structuredClone(p),r=exchange(p);assert.deepEqual(p,before);assert.ok(Math.abs(r.carryBasis-99999.999)<1e-8);p.oldResidual=1;assert.equal(r.inputs.oldResidual,300000);});
test('References never become an actual annual deduction, exemption, assessment, refund or deadline',()=>{const r=exchange(base());for(const k of ['actualCurrentYearDeduction','approvedExemption','propertyTaxAssessment','finalIncomeTax','refund','deadline'])assert.equal(r[k],null);assert.equal(r.filesAnything,false);assert.ok(r.components.every(x=>x.actualCurrentYearDeduction===null));const s=realEstateReplacementCSV({...r,alias:'=HYPERLINK("x")'});assert.ok(s.startsWith('\uFEFF'));assert.match(s,/'=HYPERLINK/);assert.match(s,/Not determined/);});
test('Actual official law/Gazette/instruction bytes match the researched provenance',async()=>{const s=JSON.parse(await readFile('research/real-estate-replacement/sources.json','utf8'));for(const f of s.files){const b=await readFile(f.path);assert.equal(b.length,f.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256);}for(const v of Object.values(s.comprehensiveReviews))assert.equal(v,'pending');});
test('Both routes bind to the actual depreciation host and retain historical/annual scope distinctions',async()=>{const app=await readFile('dist/app.mjs','utf8'),ui=await readFile('dist/real-estate-replacement-workspace.mjs','utf8');assert.match(app,/bindDepreciationWorkspace\(\);bindRealEstateReplacementWorkspace\(\)/);assert.match(app,/#year-end\/real-estate-replacement\//);assert.match(ui,/\$\('depWorkspace'\)/);assert.match(ui,/12 months before or after the sale/);assert.match(ui,/not an actual claim/);assert.match(ui,/Use the documented allocation for the basis/);});
