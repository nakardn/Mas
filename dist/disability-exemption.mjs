// Selected §9(5) personal-exertion component with verified approval.
const currentLimits=Object.freeze({ordinary:445200,benefit:684000,short:81960,injuryInterest:337200});
export const DISABILITY_LIMITS=Object.freeze({
 2022:Object.freeze({ordinary:409200,benefit:628800,short:75360,injuryInterest:309960}),
 2023:Object.freeze({ordinary:430800,benefit:661200,short:79320,injuryInterest:326280}),
 2024:currentLimits,
 2025:currentLimits,
 2026:currentLimits,
});
export const DISABILITY_YEARS=Object.freeze(Object.keys(DISABILITY_LIMITS).map(Number));
export const disabilityYearDays=year=>year===2024?366:365;
export function disabilityMonthlyBenefitCeiling(year, benefitMonths){
 if(!DISABILITY_YEARS.includes(year))throw new RangeError('Choose a tax year from 2022 through 2026.');
 if(!Number.isInteger(benefitMonths)||benefitMonths<0||benefitMonths>12)throw new RangeError('Use the verified number of qualifying months from 0 to 12.');
 const {ordinary,benefit}=DISABILITY_LIMITS[year],ordinaryMonths=12-benefitMonths;
 const ordinaryShare=ordinary*ordinaryMonths/12,benefitShare=benefit*benefitMonths/12;
 return {ordinary,benefit,ordinaryMonths,benefitMonths,ordinaryShare,benefitShare,ceiling:ordinaryShare+benefitShare};
}
const amount=(v,n)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${n}: enter a finite amount from 0 to 1,000,000,000.`);return v;};
export function disabilityCombinedIncome(p){
 if(!DISABILITY_YEARS.includes(p.year))throw new RangeError('Choose a tax year from 2022 through 2026.');
 if(!['ordinary','benefit'].includes(p.category)||p.scopeVerified!==true)throw new RangeError('Confirm the full-year approval, applicable category and the source of each amount.');
 const earned=amount(p.earned,'Personal-exertion income');
 const other=amount(p.other,'Ordinary income outside personal exertion');
 const injuryInterest=amount(p.injuryInterest,'Interest on qualifying injury proceeds');
 const limits=DISABILITY_LIMITS[p.year];
 const earnedCeiling=limits[p.category];
 const earnedExempt=Math.min(earned,earnedCeiling);
 if(other>0&&injuryInterest>0)return {status:'mixed',earnedCeiling,earnedExempt};
 const status=injuryInterest>0?'injury':'ordinary';
 const combinedCeiling=status==='injury'?limits.injuryInterest:limits.short;
 const eligibleOther=status==='injury'?injuryInterest:other;
 const available=Math.max(0,combinedCeiling-earned);
 const otherExempt=Math.min(eligibleOther,available);
 return {status,earnedCeiling,earnedExempt,combinedCeiling,available,otherExempt,
  otherRemaining:eligibleOther-otherExempt,earnedRemaining:earned-earnedExempt,totalExempt:earnedExempt+otherExempt};
}

export function disabilityMixedIncomeRecord(input,allocation){
 const reference=disabilityCombinedIncome(input);
 if(reference.status!=='mixed')throw new RangeError('Use this record when both other income and qualifying injury-funded interest are present.');
 if(allocation?.verified!==true)throw new RangeError('Confirm the assessment or written allocation for this year.');
 const cents=(value,label)=>{
  const decimal=amount(value,label);
  const units=Math.round(decimal*100);
  if(units/100!==decimal)throw new RangeError(`${label}: use shekels and agorot.`);
  return units;
 };
 const gross={earned:input.earned,other:input.other,injuryInterest:input.injuryInterest};
 const rows=Object.entries(gross).map(([source,value])=>{
  const entered=cents(value,'Entered income');
  const exempt=cents(allocation[source],'Confirmed exemption');
  if(exempt>entered)throw new RangeError('A confirmed exemption exceeds the income entered for that source.');
  return {source,income:entered/100,exempt:exempt/100,remaining:(entered-exempt)/100,exemptCents:exempt,remainingCents:entered-exempt};
 });
 const exempt=rows.reduce((total,row)=>total+row.exemptCents,0);
 const remaining=rows.reduce((total,row)=>total+row.remainingCents,0);
 if(rows[0].exempt>reference.earnedExempt)throw new RangeError('The recorded personal-exertion exemption exceeds the published allowance for that income.');
 const combinedCeiling=DISABILITY_LIMITS[input.year].injuryInterest;
 if(rows[1].exemptCents+rows[2].exemptCents>0&&exempt>combinedCeiling*100){
  throw new RangeError('The recorded exemptions exceed the published combined ceiling. Reconcile the amounts and any separately approved ceiling with the assessing office.');
 }
 return {rows:rows.map(({source,income,exempt,remaining})=>({source,income,exempt,remaining})),totalExempt:exempt/100,totalRemaining:remaining/100};
}

export function disabilityEarnedLedger(p){
 if(p.scopeVerified!==true)throw new RangeError('Verify the actual income-tax approval, qualifying annual income, certified period, constant ceiling category and any earlier-year use.');
 if(!['long','exact'].includes(p.periodType)||!['ordinary','benefit'].includes(p.category))throw new RangeError('Choose the approved period and independently established ceiling category.');
 const long=p.periodType==='long';
 if(!long&&(!Number.isInteger(p.approvedDays)||p.approvedDays<1||p.approvedDays>364))throw new RangeError('For an exact shorter period, enter its complete certified1–364day total. For365days or more use the long-period category.');
 if(!Array.isArray(p.years)||p.years.length<1||p.years.length>(long?DISABILITY_YEARS.length:2))throw new RangeError('Select at least one supported year. A shorter period can span at most two years.');
 const seen=new Set();
 const rows=p.years.map(({year,coveredDays,annualIncome})=>{
  if(!DISABILITY_YEARS.includes(year)||seen.has(year))throw new RangeError('Each supported tax year may appear once.');
  seen.add(year);
  const daysInYear=disabilityYearDays(year);
  if(!Number.isInteger(coveredDays)||coveredDays<1||coveredDays>daysInYear)throw new RangeError(`Enter 1–${daysInYear} approved days for ${year}.`);
  amount(annualIncome,'Annual qualifying personal-exertion income before §9(5)');
  const fullYear=long&&coveredDays===daysInYear;
  const factor=fullYear?1:coveredDays/365;
  const eligibleIncome=annualIncome*factor;
  const annualCeiling=long?DISABILITY_LIMITS[year][p.category]:(p.approvedDays>=185?DISABILITY_LIMITS[year].short:0);
  const adjustedCeiling=long?annualCeiling*factor:annualCeiling;
  const candidate=Math.min(eligibleIncome,adjustedCeiling);
  return {year,coveredDays,daysInYear,fullYear,annualIncome,factor,eligibleIncome,annualCeiling,adjustedCeiling,candidate};
 }).sort((a,b)=>a.year-b.year);
 const coveredTotal=rows.reduce((a,b)=>a+b.coveredDays,0);
 if(!long&&coveredTotal!==p.approvedDays)throw new RangeError('A shorter-period ledger must contain the complete certified period across its one or two supported years. Other-year or incomplete-period cases need separate review.');
 if(!long&&rows.length===2&&rows[1].year!==rows[0].year+1)throw new RangeError('A continuous shorter period can only cross into the next tax year.');
 const priorExempt=amount(p.priorExempt??0,'Earlier-year exemption already used');
 if(long&&priorExempt!==0)throw new RangeError('The short-period shared-cap input does not apply to the long-period calculation.');
 if(!long&&(rows.length===1||p.approvedDays<185)&&priorExempt!==0)throw new RangeError('No earlier-year exemption can be entered for this single-year or under185-day component.');
 const status=long?'long':p.approvedDays>=185?'short':'under185',sharedCeiling=status==='short'?rows[0].annualCeiling:null;
 if(status==='short'&&rows.length===2&&rows[1].annualCeiling!==sharedCeiling)throw new RangeError('These years have different published ceilings. Verify the shared limit for this period with the assessing officer.');
 if(status==='short'&&rows.length===2&&p.priorUseVerified!==true)throw new RangeError('Verify the actual earlier-year exemption already used, including a verified zero. This ledger does not choose or amend that earlier claim.');
 if(status==='short'&&rows.length===2&&priorExempt>rows[0].candidate)throw new RangeError('The entered earlier-year use exceeds that year’s apportioned-income/short-ceiling component. Reconcile the actual approved record.');
 let used=0;
 for(let i=0;i<rows.length;i++){const r=rows[i];r.sharedAvailable=status==='short'?Math.max(0,sharedCeiling-used):null;r.exempt=status==='under185'?0:status==='long'?r.candidate:i===0&&rows.length===2?priorExempt:Math.min(r.candidate,r.sharedAvailable);used+=r.exempt;r.priorRecord=status==='short'&&rows.length===2&&i===0;r.incomeOutsideFraction=r.annualIncome-r.eligibleIncome;r.coveredIncomeRemaining=r.eligibleIncome-r.exempt;r.annualIncomeRemaining=r.annualIncome-r.exempt;}
 return {status,category:p.category,periodType:p.periodType,approvedDays:long?null:p.approvedDays,coveredTotal,priorExempt,rows,sharedCeiling,sharedUnused:sharedCeiling===null?null:Math.max(0,sharedCeiling-used),totalExempt:used,totalIncome:rows.reduce((a,b)=>a+b.annualIncome,0),totalRemaining:rows.reduce((a,b)=>a+b.annualIncomeRemaining,0),approved:false,medicalQualificationDetermined:false,taxCalculated:false};
}
