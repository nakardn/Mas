import {BRACKETS,BRACKETS_2025,BRACKETS_2024} from './tax.mjs';
export const DEPOSIT_LIMITS=Object.freeze({2025:Object.freeze({incomeGate:69840,lowDeduction:10920,oneOlder:15000,bothOlder:18360,pensionAnnual:113160}),2026:Object.freeze({incomeGate:69840,lowDeduction:10920,oneOlder:15000,bothOlder:18360,pensionAnnual:113160})});
const amount=(v,n)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${n}: enter a finite amount from 0 to 1,000,000,000.`);return v;};
const limits=year=>{if(typeof year!=='number'||!Object.hasOwn(DEPOSIT_LIMITS,year))throw new RangeError('Supported tax years are 2025 and 2026.');return DEPOSIT_LIMITS[year];};

export function depositRetirementAgeCheck({year,birthDate,spouseBirthDate=null}={}){
 const {oneOlder,bothOlder}=limits(year);
 const cohortCutoff='1948-01-01';
 const mandatoryAgeCutoff=`${year-67}-12-31`;
 const check=(date,label)=>{
  try{accrualDay(date);}catch{throw new RangeError(`Enter a valid birth date for ${label}.`);}
  if(date>`${year}-12-31`)throw new RangeError(`The birth date for ${label} falls after the selected tax year.`);
  return {mandatoryAge:date<=mandatoryAgeCutoff,age55In2003:date<=cohortCutoff};
 };
 const claimant=check(birthDate,'the taxpayer');
 const spouse=spouseBirthDate===null?null:check(spouseBirthDate,'the spouse');
 const meetsAge=person=>person.mandatoryAge&&person.age55In2003;
 const count=[claimant,spouse].filter(person=>person&&meetsAge(person)).length;
 const category=['none','one','both'][count];
 return {year,claimant,spouse,category,ceiling:[0,oneOlder,bothOlder][count]};
}

export const DEPOSIT_RETURN_2025_FIELDS={
 shared:['078','126','142'],
 registered:['217','226','242'],
 other:['317','326','342'],
};
const depositReturnRates=[15,20,25];

export function depositReturn2025({rows,refundPrincipal=null,verified=false}={}){
 if(verified!==true)throw new RangeError('Confirm the amounts and reporting columns against the 2025 certificates.');
 if(!Array.isArray(rows)||rows.length===0)throw new RangeError('Add at least one certificate entry.');
 const cents=(value,label)=>{
  const exact=amount(value,label)*100;
  const rounded=Math.round(exact);
  if(Math.abs(exact-rounded)>0.00002)throw new RangeError(`${label}: enter up to two decimal places.`);
  return rounded;
 };
 const totals=new Map();
 let withholding=0;
 for(const row of rows){
  if(!row||!Object.hasOwn(DEPOSIT_RETURN_2025_FIELDS,row.column))throw new RangeError('Choose a confirmed Form 1301 column for every entry.');
  for(const [index,field] of DEPOSIT_RETURN_2025_FIELDS[row.column].entries()){
   const interest=cents(row[`rate${depositReturnRates[index]}`],`Interest for field ${field}`);
   const total=(totals.get(field)?.cents??0)+interest;
   totals.set(field,{item:21+index,field,cents:total});
  }
  withholding+=cents(row.withheld,'Certified deposit withholding');
 }
 const refund=refundPrincipal===null?null:cents(refundPrincipal,'Previously refunded principal');
 if(refund!==null&&refund>withholding)throw new RangeError('Refunded principal exceeds the certified deposit withholding. Check the tax year and the certificates covered by the refund.');
 const income=[...totals.values()].filter(row=>row.cents>0)
  .map(({item,field,cents})=>({item,field,amount:cents/100}))
  .sort((a,b)=>a.item-b.item||Number(a.field)-Number(b.field));
 return {
  income,withholding:{item:85,field:'043',amount:withholding/100},
  refundPrincipal:refund===null?null:refund/100,
  netWithholding:refund===null?null:(withholding-refund)/100,
 };
}

// Defined interest before these reliefs; independently reconciled household bases.
// D/E uses one spouse once. Mixed rate allocation and actual attribution are external.
export function depositHouseholdInputs({
 year,interest,otherTaxable,broadOnly,childAllowances=0,oldAgeBenefits=0,
}={}){
 limits(year);
 function cents(value,label){
  const valid=amount(value,label);
  const rounded=Math.round(valid*100);
  if(rounded/100!==valid)throw new RangeError('Enter the household amounts in shekels and agorot.');
  return rounded;
 }
 const taxableCents=cents(interest,'Entered bank interest')+cents(otherTaxable,'Other taxable household income');
 const broadCents=taxableCents+cents(broadOnly,'Other income included only in the broad test');
 const disputedCents=cents(childAllowances,'Child allowances')+cents(oldAgeBenefits,'Old-age benefits');
 if(year!==2026&&disputedCents>0)throw new RangeError('The additional benefit comparison uses the 2026 online guide.');
 const broadIncome=amount(broadCents/100,'Total household test income');
 const disputedBenefits=disputedCents/100;
 amount((broadCents+disputedCents)/100,'Household income including the benefits');
 return {taxableIncome:taxableCents/100,broadIncome,disputedBenefits};
}

export function depositRelief(p){
 const c=limits(p.year);amount(p.interest,'Defined household deposit interest');
 if(p.scopeVerified!==true)throw new RangeError('Verify eligible bank-deposit/savings interest, household attribution, income definitions and a single use of each relief.');
 if(typeof p.lowIncome!=='boolean'||typeof p.qualifyingExemption!=='boolean'||!['none','one','both'].includes(p.older))throw new RangeError('Choose the actual independently established relief categories.');
 let broad=0,taxable=0;
 if(p.lowIncome){broad=amount(p.broadIncome,'125D total household test income');taxable=amount(p.taxableIncome,'125D taxable household phase-down income');if(taxable>broad)throw new RangeError('Taxable household income cannot exceed the reconciled broader total in this component.');if(broad<p.interest)throw new RangeError('The broad125D test must include the entered interest; reconcile the complete household income.');}
 const disputedBenefits=amount(p.disputedBenefits??0,'Benefits omitted from the household total');
 if(disputedBenefits>0&&(p.year!==2026||!p.lowIncome))throw new RangeError('Use the benefit comparison with the 2026 income-tested deduction.');
 const incomeA=p.qualifyingExemption?amount(p.incomeA,'125E independently defined claimant income'):0;
 const incomeB=p.qualifyingExemption?amount(p.incomeB,'125E independently defined spouse income'):0;
 const qualifyingAmounts=(claimant,spouse)=>{
  const higherIncome=Math.max(claimant,spouse);
  const qualifyingBase=p.qualifyingExemption?Math.min(p.interest,Math.max(0,c.pensionAnnual-higherIncome)):0;
  return {higherIncome,qualifyingBase,exemptionPotential:qualifyingBase*.35};
 };
 const {higherIncome,qualifyingBase,exemptionPotential}=qualifyingAmounts(incomeA,incomeB);
 const olderPotential=p.older==='both'?c.bothOlder:p.older==='one'?c.oneOlder:0;
 const branch=(id,phaseIncome,gateIncome=broad,potential=exemptionPotential)=>{
  const reduction=gateIncome>c.incomeGate?Math.max(0,phaseIncome-c.incomeGate):0;
  const lowPotential=p.lowIncome?Math.max(0,c.lowDeduction-reduction):0;
  const lowUsed=Math.min(p.interest,lowPotential);
  const olderUsed=Math.min(p.interest-lowUsed,olderPotential);
  const deduction=lowUsed+olderUsed;
  const exemptionUsed=Math.min(p.interest-deduction,potential);
  const remaining=p.interest-deduction-exemptionUsed;
  return {id,gateIncome,phaseIncome,lowPotential,lowUsed,olderPotential,olderUsed,deduction,exemptionPotential:potential,exemptionUsed,remaining,relief:deduction+exemptionUsed};
 };
 const literal=branch('literal-taxable-phase',taxable),guide=branch('guide-total-phase',broad);
 const onlineGross=disputedBenefits>0?amount(broad+disputedBenefits,'Household total including the disputed benefits'):null;
 const onlineGuide=onlineGross===null?null:branch('online-guide-including-benefits',onlineGross,onlineGross);
 const baseConflict=[guide,onlineGuide].some(other=>other&&(
  Math.abs(literal.remaining-other.remaining)>1e-7||Math.abs(literal.lowPotential-other.lowPotential)>1e-7
 ));
 let listedGainComparison=null;
 if(p.listedGains!=null){
  if(!p.qualifyingExemption)throw new RangeError('Select the §125E exemption to compare the listed gains.');
  const claimant=incomeA+amount(p.listedGains.claimant,'Claimant listed-share gain');
  const spouse=incomeB+amount(p.listedGains.spouse,'Spouse listed-share gain');
  const withGains=qualifyingAmounts(claimant,spouse);
  const references=[literal,guide,onlineGuide].filter(Boolean);
  const included=references.map(({id,phaseIncome,gateIncome})=>branch(id,phaseIncome,gateIncome,withGains.exemptionPotential));
  const changesRemaining=included.some((item,index)=>Math.abs(item.remaining-references[index].remaining)>1e-7);
  listedGainComparison={claimant,spouse,...withGains,included,changesRemaining};
 }
 const requiresReview=baseConflict||listedGainComparison?.changesRemaining===true;
 return {year:p.year,interest:p.interest,lowIncome:p.lowIncome,broadIncome:broad,taxableIncome:taxable,older:p.older,qualifyingExemption:p.qualifyingExemption,incomeA,incomeB,higherIncome,qualifyingBase,exemptionPotential,limits:c,literal,guide,onlineGuide,baseConflict,listedGainComparison,requiresReview,remaining:requiresReview?null:literal.remaining,completeAssessment:false,reliefAssignedToOneSpouse:true};
}
// One verified rate bucket, ordinary earned income occupying the lower bands.
// 125C(b) is a ceiling; lower121 bands are tested where actually available.
export function depositRateComponent({year,interest,otherEarned=0,age60,kind,scopeVerified=false}){
 if(![2024,2025,2026].includes(year))throw new RangeError('Supported rate-comparison years are 2024 through 2026.');
 amount(interest,'Interest after independently verified relief');amount(otherEarned,'Other ordinary earned taxable income');
 if(scopeVerified!==true||typeof age60!=='boolean'||!['unindexed','indexed'].includes(kind))throw new RangeError('Verify one ordinary eligible15/25rate bucket, actual121 lower-band entitlement and absence of125C(d)/(e) exceptions.');
 const ceilingRate=kind==='unindexed'?.15:.25;
 let from=0;const bands=({2024:BRACKETS_2024,2025:BRACKETS_2025,2026:BRACKETS}[year]).map(([c,rate])=>{const to=c*12,base=Math.max(0,Math.min(otherEarned+interest,to)-Math.max(from,otherEarned)),ordinaryRate=age60?rate:Math.max(.31,rate),appliedRate=Math.min(ceilingRate,ordinaryRate),r={from,to,base,ordinaryRate,appliedRate,tax:base*appliedRate};from=to;return r;});
 const lowerBandIllustration=bands.reduce((s,b)=>s+b.tax,0),ceilingTax=interest*ceilingRate,rateReview=kind==='unindexed'&&age60&&lowerBandIllustration<ceilingTax-1e-7;
 // No primary modern source was found to reconcile125C(c)'s fixed15% wording
 // with a lower age60 band. Preserve both figures and withhold one conclusion.
 return {year,interest,otherEarned,age60,kind,ceilingRate,ceilingTax,bands,lowerBandIllustration,rateReview,taxBeforeCredits:rateReview?null:lowerBandIllustration,completeAssessment:false,additionalTaxIncluded:false};
}

const DEPOSIT_RATE_PERIODS = [
  {start:'2003-01-01', indexed:15, unindexed:10},
  {start:'2006-01-01', published:'2005-08-10', indexed:20, unindexed:15},
  {start:'2012-01-01', published:'2011-12-06', indexed:25, unindexed:15},
];
const DAY_MS = 86_400_000;

function accrualDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Enter both accrual dates.');
  const time = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) throw new RangeError('Enter valid calendar dates.');
  return time / DAY_MS;
}

function depositRateBoundaries(standardCutoffs, contractCutoffs) {
  const [, change2006, change2012] = DEPOSIT_RATE_PERIODS;
  if (!contractCutoffs) {
    if (standardCutoffs !== true) throw new RangeError('Verify the standard 2006 and 2012 cutoffs where they affect this payment.');
    return [change2006.start, change2012.start];
  }

  const {established, from2006, from2012, verified} = contractCutoffs;
  if (verified !== true) throw new RangeError('Confirm the applicable dates against the bank’s accrual record.');
  accrualDay(established);
  const boundaries = [from2006, from2012];
  for (const [index, change] of [change2006, change2012].entries()) {
    const boundary = boundaries[index];
    accrualDay(boundary);
    const year = change.start.slice(0,4);
    if (boundary < change.start) throw new RangeError(`The ${year} boundary cannot precede ${change.start}.`);
    if (boundary > change.start && established >= change.published) {
      throw new RangeError(`The ${year} contract exception requires approval and opening before ${change.published}.`);
    }
  }
  if (from2012 <= from2006) throw new RangeError('The 2012 transition must follow the 2006 transition for this calculation. Review coinciding or overlapping boundaries separately.');
  return boundaries;
}

export function depositAccrualSplit({start, end, interest, kind, standardCutoffs, reform2003, contractCutoffs}) {
  const startDay = accrualDay(start), endDay = accrualDay(end), totalDays = endDay - startDay;
  if (totalDays <= 0) throw new RangeError('The accrual end must follow the start.');
  const commencement = DEPOSIT_RATE_PERIODS[0].start;
  let taxableFrom = commencement;
  if (reform2003) {
    if (reform2003.priorExemptionVerified !== true) throw new RangeError('Verify the pre-reform exemption for this deposit.');
    if (reform2003.cohort === 'before-may-2000') {
      taxableFrom = reform2003.taxableFrom;
      accrualDay(taxableFrom);
      if (taxableFrom <= commencement) throw new RangeError('Enter the verified first taxable accrual date after 1 January 2003.');
    } else if (reform2003.cohort !== 'may-2000-onward') {
      throw new RangeError('Choose the verified deposit cohort.');
    }
  } else if (start < commencement) {
    throw new RangeError('Select the 2003 transition to include earlier accrual.');
  }
  const [from2006, from2012] = depositRateBoundaries(standardCutoffs, contractCutoffs);
  if (taxableFrom >= from2006 && end > taxableFrom) throw new RangeError('A 2003 transition that overlaps later rate changes requires separate review.');
  if (!['indexed','unindexed'].includes(kind)) throw new RangeError('Choose the verified indexation category for the whole period.');
  amount(interest,'Verified taxable interest');
  const cents = Math.round(interest * 100);
  if (Math.abs(interest * 100 - cents) > 0.00002) throw new RangeError('Enter interest to at most two decimal places.');

  // Preserve the entered interest in displayed cents, and calculate the reference tax from the exact shares.
  const round = (numerator, denominator) => Number((2n * numerator + denominator) / (2n * denominator));
  const total = BigInt(totalDays), interestCents = BigInt(cents);
  let cumulativeDays = 0, allocatedCents = 0, referenceNumerator = 0n;
  const slices = [];
  const [first, second, third] = DEPOSIT_RATE_PERIODS;
  const periods = [
    {...first,start:taxableFrom,end:from2006},
    {...second,start:from2006,end:from2012},
    {...third,start:from2012,end},
  ];
  if (reform2003) periods.unshift({start,end:taxableFrom,indexed:0,unindexed:0,priorExemption:true});
  for (const period of periods) {
    let from = start > period.start ? start : period.start;
    if (!period.priorExemption && from < taxableFrom) from = taxableFrom;
    const to = period.end < end ? period.end : end;
    if (from >= to) continue;
    const days = accrualDay(to) - accrualDay(from), rate = period[kind];
    cumulativeDays += days;
    const nextAllocation = round(interestCents * BigInt(cumulativeDays), total);
    const numerator = interestCents * BigInt(days * rate);
    slices.push({from,to,days,rate,interest:(nextAllocation - allocatedCents) / 100,priorExemption:period.priorExemption === true});
    allocatedCents = nextAllocation;
    referenceNumerator += numerator;
  }
  return {totalDays,slices,interest,referenceTax:round(referenceNumerator,total * 100n) / 100};
}
