export const PROJECT_SOURCES={law:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=15',position:'https://www.gov.il/BlobFolder/news/sa301225-3/en/ReportStation_2025_1.pdf#page=28',exam2020:'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/taxes_b_fall_2020/he/roei_heshbon_test_exmes_spring2020_taxes_b_fall_2020.pdf#page=22',exam2021:'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/taxes_b_spring_2021/he/roei_heshbon_test_exmes_spring2021_taxes_b_spring_2021.pdf#page=22'};
const amount=(v,n,signed=false)=>{if(typeof v!=='number'||!Number.isFinite(v)||v>1e12||v<(signed?-1e12:0))throw new RangeError(n+' must be a finite '+(signed?'signed':'nonnegative')+' amount within 1 trillion.');return v;};
const evidenceNames={classificationVerified:'the actual statutory project/source classification',scopeVerified:'the governing year and complete nonduplicated records',progressVerified:'the original progress basis and supported completion',estimateVerified:'tax-reconciled revenue/cost estimates or final actual amounts',priorVerified:'the signed prior reporting history',readinessVerified:'the actual earliest statutory readiness event',noTriggerVerified:'that neither statutory readiness trigger occurred by year-end',salesVerified:'the actual sales revenue and disjoint sold/parking areas',costVerified:'the complete building cost and permit-area basis',unitsVerified:'all relevant statutory work units and inventory land',expenseBaseVerified:'the statutory expense pools and prior allocations',incomeDefinitionVerified:'the statutory other-income and preferred-income definitions'};
const verify=(p,ks)=>{for(const k of ks)if(p[k]!==true)throw new RangeError('Establish '+evidenceNames[k]+' before calculating.');};
const common=p=>{if(!Number.isInteger(p.year)||p.year<2018||p.year>2026)throw new RangeError('Use a supported illustration year from 2018 to 2026. Actual-year applicability requires independent review.');if(!['scenario','records','official-example'].includes(p.mode))throw new RangeError('Choose scenario, reconciled records or a labelled historical official example.');if(typeof p.label!=='string'||!p.label.trim()||p.label.length>120)throw new RangeError('Use an asset/project alias of 1–120 characters.');verify(p,['classificationVerified','scopeVerified']);};
const date=v=>{if(v==='')return null;if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v+'T00:00:00Z'))||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v)throw new RangeError('Use a valid complete YYYY-MM-DD event date or leave an unoccurred event empty.');return v;};
export function projectRecognition(p={}){
 common(p);verify(p,['progressVerified','estimateVerified','priorVerified']);
 if(typeof p.durationMonths!=='number'||!Number.isFinite(p.durationMonths)||p.durationMonths<=12||p.durationMonths>1200)throw new RangeError('Establish qualifying work lasting more than twelve months. A recurring separable service contract is not automatically prolonged work.');
 if(!['money','quantity'].includes(p.basis)||p.originalBasis!==p.basis||!['open','complete'].includes(p.stage)||typeof p.priorReportingStarted!=='boolean')throw new RangeError('Establish and retain the original progress basis, work stage and previous recognition state.');
 for(const k of ['totalRevenue','cumulativeCost','remainingCost'])amount(p[k],k);amount(p.priorReportedNet,'Signed total actually reported in previous years',true);
 if(!p.priorReportingStarted&&p.priorReportedNet!==0)throw new RangeError('Nonzero prior reported income/loss conflicts with no previous recognition. Reconcile the actual history.');
 const totalCost=p.cumulativeCost+p.remainingCost;if(totalCost<=0)throw new RangeError('Establish a positive total tax-cost estimate.');let progress;
 if(p.basis==='money')progress=p.cumulativeCost/totalCost;
 else{amount(p.quantityDone,'Cumulative quantity completed');amount(p.quantityTotal,'Total quantitative scope');if(p.quantityTotal<=0||p.quantityDone>p.quantityTotal)throw new RangeError('Completed quantity must fit a positive total scope.');progress=p.quantityDone/p.quantityTotal;}
 if(p.stage==='complete'&&(p.remainingCost!==0||Math.abs(progress-1)>1e-10))throw new RangeError('Completion requires no remaining cost and complete performance on the chosen basis. Use actual final revenue/cost.');
 const totalResult=p.totalRevenue-totalCost,incomeGate=p.priorReportingStarted||progress>=.25,lossGate=p.stage==='complete'||progress>=.5;
 const cumulativeTarget=p.stage==='complete'?totalResult:totalResult<0?(lossGate?totalResult*progress:0):(incomeGate?totalResult*progress:0),candidateDelta=cumulativeTarget-p.priorReportedNet;
 // Do not convert a negative estimate reversal below the loss gate into an approved offset.
 const pendingReversal=p.stage!=='complete'&&candidateDelta<0&&(totalResult>=0||!lossGate);
 return {kind:'contract',year:p.year,mode:p.mode,label:p.label,basis:p.basis,stage:p.stage,progress,totalCost,totalResult,incomeGate,lossGate,cumulativeTarget,priorReportedNet:p.priorReportedNet,candidateDelta,currentRecognition:pendingReversal?null:candidateDelta,pendingReversal,unrecognizedForecast:totalResult-cumulativeTarget,reportPreparationNeeded:incomeGate||lossGate||p.stage==='complete',approvedLossUse:null,finalTax:null,inputs:{...p}};
}
export function buildingRecognition(p={}){
 common(p);verify(p,['readinessVerified','salesVerified','costVerified']);amount(p.durationMonths,'Construction duration');if(p.durationMonths<=12)throw new RangeError('Establish an owner-built building whose construction lasts more than a year.');
 const electricDate=date(p.electricDate),finishConditionsDate=date(p.finishConditionsDate),events=[electricDate,finishConditionsDate].filter(Boolean).sort();if(!events.length)verify(p,['noTriggerVerified']);
 const readyDate=events[0]??null,readyYear=readyDate?Number(readyDate.slice(0,4)):null,ready=readyYear!==null&&readyYear<=p.year,firstReadyYear=readyYear===p.year;
 for(const k of ['priorRevenue','currentRevenue','totalCost','permitArea','priorSoldArea','priorParkingArea','currentSoldArea','currentParkingArea'])amount(p[k],k);
 if(p.permitArea<=0||p.priorParkingArea>p.priorSoldArea||p.currentParkingArea>p.currentSoldArea||p.priorSoldArea+p.currentSoldArea>p.permitArea)throw new RangeError('Reconcile positive total permitted area and disjoint sold/parking areas within it.');
 const priorEligibleArea=p.priorSoldArea-p.priorParkingArea,currentEligibleArea=p.currentSoldArea-p.currentParkingArea,recognizedArea=ready?(firstReadyYear?priorEligibleArea+currentEligibleArea:currentEligibleArea):0,recognizedRevenue=ready?(firstReadyYear?p.priorRevenue+p.currentRevenue:p.currentRevenue):0,allocatedCost=p.totalCost*recognizedArea/p.permitArea;
 return {kind:'building',year:p.year,mode:p.mode,label:p.label,electricDate,finishConditionsDate,readyDate,readyYear,ready,firstReadyYear,priorEligibleArea,currentEligibleArea,recognizedArea,permitArea:p.permitArea,allocationFraction:recognizedArea/p.permitArea,recognizedRevenue,allocatedCost,marginBeforeOtherAdjustments:recognizedRevenue-allocatedCost,deferredSalesRevenue:ready?0:p.priorRevenue+p.currentRevenue,parkingExcludedFromSoldNumerator:ready?(firstReadyYear?p.priorParkingArea:0)+p.currentParkingArea:0,unallocatedPermitAreaAgainstSoldNonparking:p.permitArea-priorEligibleArea-currentEligibleArea,approvedLossUse:null,priorCostTrueUp:null,parkingCostTreatment:null,finalTax:null,inputs:{...p}};
}

export function buildingRecognitionTimeline(p={}) {
 common(p);
 if (!Array.isArray(p.sales) || !p.sales.length) throw new RangeError('Enter at least one year of sales records.');
 const byYear = new Map();
 for (const row of p.sales) {
  const {year, revenue, soldArea, parkingArea} = row;
  if (!Number.isInteger(year) || year < 2018 || year > p.year || byYear.has(year)) {
   throw new RangeError('Use distinct tax years from 2018 through the selected review year.');
  }
  for (const key of ['revenue','soldArea','parkingArea']) amount(row[key],key);
  if (parkingArea > soldArea) throw new RangeError('A year’s parking area cannot exceed its gross sold area.');
  byYear.set(year,{revenue,soldArea,parkingArea});
 }
 const zeros = {revenue:0,soldArea:0,parkingArea:0};
 const latest = buildingRecognition({...p, priorRevenue:0, priorSoldArea:0, priorParkingArea:0, currentRevenue:0, currentSoldArea:0, currentParkingArea:0});
 const firstYear = Math.min(...byYear.keys(), latest.readyYear >= 2018 ? latest.readyYear : p.year);
 let priorRevenue=0, priorSoldArea=0, priorParkingArea=0;
 const years=[];
 for (let year=firstYear; year<=p.year; year++) {
  const {revenue,soldArea,parkingArea} = byYear.get(year) ?? zeros;
  const annual = buildingRecognition({...p, year, priorRevenue, priorSoldArea, priorParkingArea,
   currentRevenue:revenue,currentSoldArea:soldArea,currentParkingArea:parkingArea});
  const {ready,firstReadyYear,recognizedRevenue,recognizedArea,allocatedCost,marginBeforeOtherAdjustments,deferredSalesRevenue} = annual;
  years.push({year, revenue, soldArea, parkingArea, ready, firstReadyYear, recognizedRevenue, recognizedArea, allocatedCost,
   marginBeforeOtherAdjustments, deferredSalesRevenue});
  priorRevenue+=revenue;
  priorSoldArea+=soldArea;
  priorParkingArea+=parkingArea;
 }
 return {kind:'building-timeline',year:p.year,mode:p.mode,label:p.label,readyDate:latest.readyDate,readyYear:latest.readyYear,years,
  totalRecognized:years.reduce((sum,row)=>sum+row.recognizedRevenue,0),totalAllocatedCost:years.reduce((sum,row)=>sum+row.allocatedCost,0),
  deferredSalesRevenue:years.at(-1).deferredSalesRevenue,finalTax:null,inputs:{...p}};
}

export function constructionAllocation(p={}){
 common(p);verify(p,['unitsVerified','expenseBaseVerified','incomeDefinitionVerified']);for(const k of ['headOffice','interestExpenses','otherIncome','preferredIncome'])amount(p[k],k);if(p.preferredIncome>p.otherIncome)throw new RangeError('Preferred income cannot exceed the established section18(d) other-income base.');
 if(!Array.isArray(p.units)||p.units.length<1||p.units.length>10)throw new RangeError('Provide one to ten disjoint work-unit / inventory-land records.');const seen=new Set();
 const units=p.units.map(u=>{if(typeof u.id!=='string'||!u.id||seen.has(u.id)||typeof u.label!=='string'||!u.label.trim()||u.label.length>120||!['work','land'].includes(u.type))throw new RangeError('Use unique record IDs, short aliases and established work-unit / inventory-land classifications.');seen.add(u.id);amount(u.currentCost,'Current work-unit execution cost');amount(u.cumulativeBase,'Cumulative execution / acquisition cost including prior-year statutory allocations');if(u.type==='land'&&u.currentCost!==0)throw new RangeError('Inventory land is not a work-unit execution numerator for head-office allocation. Use zero current execution cost.');if(u.type==='work'&&u.cumulativeBase<u.currentCost)throw new RangeError('Cumulative work-unit basis cannot be smaller than its current execution cost.');return{...u};});
 const currentWork=units.reduce((s,u)=>s+u.currentCost,0),cumulativeAll=units.reduce((s,u)=>s+u.cumulativeBase,0),headOfficeDenominator=currentWork+p.otherIncome,interestDenominator=cumulativeAll+p.otherIncome;
 if((p.headOffice>0&&headOfficeDenominator===0)||(p.interestExpenses>0&&interestDenominator===0))throw new RangeError('A positive allocation pool has no statutory denominator. Reconcile the facts; no zero or arbitrary allocation is inferred.');
 const items=units.map(u=>({...u,headOffice:u.type==='work'&&headOfficeDenominator?p.headOffice*u.currentCost/headOfficeDenominator:0,interest:interestDenominator?p.interestExpenses*u.cumulativeBase/interestDenominator:0}));
 const allocatedHeadOffice=items.reduce((s,u)=>s+u.headOffice,0),allocatedInterest=items.reduce((s,u)=>s+u.interest,0),unallocatedHeadOffice=Math.max(0,p.headOffice-allocatedHeadOffice),remainingInterest=Math.max(0,p.interestExpenses-allocatedInterest),preferredInterest=p.otherIncome?remainingInterest*p.preferredIncome/p.otherIncome:0;
 return {kind:'allocation',year:p.year,mode:p.mode,label:p.label,currentWork,cumulativeAll,headOfficeDenominator,interestDenominator,items,allocatedHeadOffice,allocatedInterest,unallocatedHeadOffice,remainingInterest,preferredInterest,ordinaryRemainingInterest:Math.max(0,remainingInterest-preferredInterest),currentDeduction:null,releaseYear:null,finalTax:null,inputs:{...p}};
}
export function projectCSV(result){const rows=[['MAS · selected project-income / construction allocation component','value'],['No certified accountant report, approved loss, official form or assessment is issued','']];for(const[k,v]of Object.entries(PROJECT_SOURCES))rows.push(['Primary source '+k,v]);function walk(o,path='result'){for(const[k,v]of Object.entries(o)){if(v!==null&&typeof v==='object')walk(v,path+'.'+k);else rows.push([path+'.'+k,v===null?'Not determined':v]);}}walk(result);return '\uFEFF'+rows.map(r=>r.map(v=>'"'+(typeof v==='number'?String(v):/^[\s]*[=+@-]/.test(String(v))?"'"+v:String(v)).replaceAll('"','""')+'"').join(',')).join('\r\n');}
