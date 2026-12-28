import {incomeTax} from './tax.mjs';
export const PENSION_LIMITS=Object.freeze({employment:116400,other:164400,credit:232800,additional:291000,minimum:2268});
export const MEMBER_REFERENCES=Object.freeze({2024:24069,2025:24069,2026:26436});
const money=(v,n)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${n}: enter a finite amount from 0 to 1,000,000,000.`);return v;};
const LITERAL_MEMBER_REFERENCES=Object.freeze({2024:24069.12,2025:24069.12,2026:26436.48});
export function comparePensionMemberThresholds(year,payments){
 const published=MEMBER_REFERENCES[year],literal=LITERAL_MEMBER_REFERENCES[year];
 if(!Number.isInteger(year)||!Object.hasOwn(MEMBER_REFERENCES,year))throw new RangeError('Choose a tax year from 2024 through 2026.');
 money(payments,'Total eligible payments for the member');
 return {payments,published,literal,meetsPublished:payments>=published,meetsLiteral:payments>=literal};
}
export const FORM_158_MINIMUM_2025 = 25567;
const FORM_158_GUIDE_MINIMUMS = Object.freeze({
 2020: 20258,
 2021: 20258,
 2022: 20258,
 2023: 22790,
 2024: MEMBER_REFERENCES[2024],
 2025: MEMBER_REFERENCES[2025]
});
export function compareForm158Thresholds(year,parentPayments) {
 if(!Number.isInteger(year)||!Object.hasOwn(FORM_158_GUIDE_MINIMUMS,year))throw new RangeError('Choose a Form 158 tax year from 2020 through 2025.');
 money(parentPayments,'Qualifying pension contributions paid for the parent');
 const guideMinimum = FORM_158_GUIDE_MINIMUMS[year];
 const formMinimum = year === 2025 ? FORM_158_MINIMUM_2025 : guideMinimum;
 const meetsGuide = parentPayments >= guideMinimum;
 const meetsForm = parentPayments >= formMinimum;
 return {
  guideMinimum,
  formMinimum,
  meetsGuide,
  meetsForm,
  sourcesDisagree: meetsGuide !== meetsForm
 };
}
export function compareForm158Thresholds2025(parentPayments) {
 return compareForm158Thresholds(2025,parentPayments);
}
export function checkForm158ChildAge(year,birthYear) {
 if(!Number.isInteger(year)||!Object.hasOwn(FORM_158_GUIDE_MINIMUMS,year))throw new RangeError('Choose a Form 158 tax year from 2020 through 2025.');
 if(!Number.isInteger(birthYear)||birthYear<1900||birthYear>year)throw new RangeError('Enter a birth year from 1900 through the selected tax year.');
 const ageReached=year-birthYear;
 return {ageReached,meetsAgeCondition:ageReached>=18};
}
export function checkForm158PensionSplit(paid,deduction,creditBase) {
 const paidCents=Math.round(money(paid,'Listed pension payments')*100);
 const deductionCents=Math.round(money(deduction,'Selected deduction')*100);
 const creditCents=Math.round(money(creditBase,'Selected credit payment base')*100);
 const remainingCents=paidCents-deductionCents-creditCents;
 return {remaining:Math.max(remainingCents,0)/100,overAllocated:Math.max(-remainingCents,0)/100};
}
const cap=(n,max)=>Math.max(0,Math.min(n,max));
const extra=(pool,base)=>Math.min(pool,.07*base+Math.min(Math.max(0,pool-.12*base),.04*base));
const keys=['payroll','independent','life','survivor'];
const empty=()=>Object.fromEntries(keys.map(k=>[k,0]));
const sum=p=>keys.reduce((s,k)=>s+p[k],0);
export function pensionRelief(p){
 const {year,route,creditRegime}=p;if(!Number.isInteger(year)||!Object.hasOwn(MEMBER_REFERENCES,year)||!['ordinary','privileged'].includes(route)||!['ordinary','privileged'].includes(creditRegime))throw new RangeError('Choose a tax year from 2024 through 2026 and an independently verified route.');
 if(p.recordsVerified!==true||p.scopeVerified!==true)throw new RangeError('Verify all income, payment, route and coordination records first.');
 if(route==='privileged'&&creditRegime!=='privileged')throw new RangeError('A privileged deduction requires independently verified privileged membership.');
 let memberThresholdComparison;
 if(creditRegime==='privileged'){
  if(p.memberStatusVerified!==true)throw new RangeError('Verify actual privileged membership separately from the deduction-route choice.');
  memberThresholdComparison=comparePensionMemberThresholds(year,p.totalForMember);
  if(!memberThresholdComparison.meetsPublished)throw new RangeError('Listed member payments are below the published status reference.');
 }
 for(const k of ['wage','insured','other','business','standalone','payroll','life','survivor'])money(p[k],k);
 if(creditRegime==='privileged'&&p.totalForMember<p.payroll+p.standalone)throw new RangeError('Reconcile member-status payments with all listed own deposits.');
 if(p.insured>p.wage||p.business>p.other)throw new RangeError('Insured income cannot exceed wages; business income must be within other income.');
 if(typeof p.age50!=='boolean')throw new RangeError('Verify whether age 50 was reached at the start of the year.');
 const L=PENSION_LIMITS.employment,H=PENSION_LIMITS.other,T=p.wage+p.other,U=T-p.insured,Qw=Math.min(p.wage,L),Qo=cap(p.other,H-Qw),Q=Qw+Qo;
 let detail,maximum;
 if(route==='ordinary'){
  const wageBase=Math.max(0,Math.min(p.wage-p.insured,L,Math.min(p.wage,PENSION_LIMITS.additional)-p.insured));
  const wageCap=Math.min((p.age50?.075:.05)*wageBase,.05*L),nonwageBase=Math.min((p.age50?.105:.07)*Qo,.07*H);
  const nonwageExtra=Math.min(Math.max(0,p.standalone-(p.age50?nonwageBase+.05*Qo:.12*Qo)),(p.age50?.06:.04)*Qo),nonwageCap=Math.min(nonwageBase+nonwageExtra,.11*H);
  maximum=Math.min(p.standalone,wageCap+nonwageCap);detail={wageBase,wageCap,nonwageQualifying:Qo,nonwageBase,nonwageExtra,nonwageCap};
 }else{
  if(p.memberStatusVerified!==true)throw new RangeError('Privileged status must be independently established; no membership is inferred here.');
  money(p.totalForMember,'Total eligible payments for the member');money(p.memberReference,'Verified threshold used in the second-pool ledger');
  if(p.totalForMember<p.payroll+p.standalone||![MEMBER_REFERENCES[year],memberThresholdComparison.literal].includes(p.memberReference))throw new RangeError('Member payments must include the listed own payroll/independent payments; use the published reference or explicitly labelled literal-rate sensitivity.');
  const firstIncome=Math.max(0,Math.min(T,L)-p.insured),firstMaximum=Math.min(p.standalone,.11*firstIncome),secondIncome=Math.max(0,Math.min(U,L,Math.min(T,PENSION_LIMITS.additional)-Math.max(p.insured,L))),secondPool=Math.max(0,Math.min(p.totalForMember-p.memberReference,p.standalone-firstMaximum)),secondMaximum=extra(secondPool,secondIncome);
  maximum=firstMaximum+secondMaximum;detail={firstIncome,firstMaximum,secondIncome,secondPoolAtMaximum:secondPool,secondMaximum,threshold:p.memberReference,publishedThreshold:MEMBER_REFERENCES[year],literalThreshold:memberThresholdComparison.literal};
 }
 const requestedDeduction=p.deduction==='maximum'?maximum:money(p.deduction,'Selected deduction');if(requestedDeduction>maximum+1e-7)throw new RangeError('Selected deduction exceeds this scenario’s section 47 ceiling.');const deduction=Math.min(requestedDeduction,maximum);
 if(route==='privileged'){detail.selectedFirst=Math.min(deduction,detail.firstMaximum);detail.selectedSecond=deduction-detail.selectedFirst;detail.selectedSecondPool=Math.max(0,Math.min(p.totalForMember-p.memberReference,p.standalone-detail.selectedFirst));if(detail.selectedSecond>extra(detail.selectedSecondPool,detail.secondIncome)+1e-7)throw new RangeError('The selected second deduction is not supported by this pool.');}
 const available=p.standalone-deduction;
 let firstCap,secondCap,postUninsured=null;
 if(creditRegime==='privileged'&&p.creditBasis==='income'&&p.allocationMode!=='none'&&p.postUninsured==='salary-only'&&(p.other!==0||p.salaryBaseVerified!==true))throw new RangeError('Derived uninsured income requires verified salary-only income with no other deductions.');
 if(creditRegime==='ordinary'){firstCap=.07*Qw;secondCap=.05*Qo;}
 else {postUninsured=p.allocationMode==='none'||p.creditBasis==='minimum'?0:p.postUninsured==='salary-only'?Math.max(0,p.wage-p.insured-deduction):money(p.postUninsured,'Independently established post-deduction uninsured taxable income');if(postUninsured>Math.max(0,U-deduction)+1e-7)throw new RangeError('Post-deduction uninsured taxable income exceeds the listed pre-deduction amount less section 47.');if(p.insured){firstCap=.07*Math.min(p.insured,L);secondCap=.05*Math.min(postUninsured,PENSION_LIMITS.credit-Math.min(p.insured,L));}else{firstCap=0;secondCap=.05*Math.min(postUninsured,PENSION_LIMITS.credit);}}
 if(!['income','minimum'].includes(p.creditBasis)||!['none','pension-only','manual'].includes(p.allocationMode))throw new RangeError('Choose a credit basis and allocation method.');
 let first=empty(),second=empty();
 if(p.allocationMode==='pension-only'){
  if(p.creditBasis==='minimum'){first.payroll=Math.min(p.payroll,PENSION_LIMITS.minimum);first.independent=Math.min(available,PENSION_LIMITS.minimum-first.payroll);}
  else {first.payroll=Math.min(p.payroll,creditRegime==='privileged'?.07*Math.min(p.insured,L):firstCap,firstCap);first.independent=Math.min(available,firstCap-first.payroll);second.independent=Math.min(available-first.independent,secondCap);}
 }else if(p.allocationMode==='manual'){for(const [name,target] of [['first',first],['second',second]])for(const k of keys)target[k]=money(p.allocations?.[name]?.[k],name+' '+k);}
 const used=Object.fromEntries(keys.map(k=>[k,first[k]+second[k]]));
 if(used.payroll>p.payroll+1e-7||used.independent>available+1e-7||used.life>p.life+1e-7||used.survivor>p.survivor+1e-7)throw new RangeError('A credited payment exceeds the actual undeducted payment pool.');
 for(const [k,limit]of Object.entries({payroll:p.payroll,independent:available,life:p.life,survivor:p.survivor})){if(used[k]>limit){first[k]=Math.min(first[k],limit);second[k]=Math.min(second[k],Math.max(0,limit-first[k]));used[k]=first[k]+second[k];}}
 if(p.creditBasis==='minimum'){
  if(sum(first)+sum(second)>PENSION_LIMITS.minimum+1e-7||sum(second)>0||used.survivor>0)throw new RangeError('The supported minimum-base path uses one 2,268 base, pension/life payments only. Survivor-floor coordination needs separate review.');
 }else{
  if(sum(first)>firstCap+1e-7||sum(second)>secondCap+1e-7||second.payroll>0||(creditRegime==='privileged'&&first.payroll>.07*Math.min(p.insured,L)+1e-7))throw new RangeError('A source cap was exceeded or payroll payments were placed against uninsured/nonemployment income.');
  if(creditRegime==='ordinary'){
   if(used.survivor>.015*Q+1e-7||used.life+used.survivor+second.independent>.05*Q+1e-7)throw new RangeError('Ordinary life/survivor/nonemployment sublimit exceeded.');
  }else if(p.insured){const B=Math.min(p.insured,L);if(first.life+first.survivor>.05*B+1e-7||first.survivor>.015*B+1e-7||second.survivor>.015*postUninsured+1e-7)throw new RangeError('Privileged insured/uninsured insurance sublimit exceeded.');}
  else if(used.survivor>.015*Q+1e-7)throw new RangeError('Survivor insurance exceeds 1.5% of qualifying income.');
 }
 const ordinaryCredit=(used.payroll+used.independent+used.survivor)*.35+used.life*.25;
 const extraBase=money(p.extraBase,'Selected additional 0.5% payment base'),extraCap=.005*Math.min(p.business,Math.max(0,PENSION_LIMITS.credit-p.insured));
 if(extraBase>0&&(p.noDisabilityDeductionVerified!==true||extraBase>extraCap+1e-7||extraBase>available-used.independent+1e-7))throw new RangeError('Additional credit needs verified business conditions and a distinct unused independent payment within its 0.5% cap.');
 const credit=ordinaryCredit+extraBase*.35,unrelieved={payroll:p.payroll-used.payroll,independent:available-used.independent-extraBase,life:p.life-used.life,survivor:p.survivor-used.survivor};
 let annual=null;
 if(p.annualSalary===true){if(p.other!==0||p.business!==0||p.annualScopeVerified!==true)throw new RangeError('Annual salary comparison requires salary only and the complete stated scope.');money(p.points,'Verified constant annual points');money(p.withheld,'Actual annual income-tax withholding');if(p.points>100)throw new RangeError('Review the supplied annual credit-point total.');if(creditRegime==='privileged'&&p.allocationMode!=='none'&&p.creditBasis==='income'&&Math.abs(postUninsured-Math.max(0,p.wage-p.insured-deduction))>1e-7)throw new RangeError('The supported salary comparison has no other deductions; reconcile the post-deduction uninsured base.');const before=incomeTax({income:p.wage,year,periods:12,points:p.points,pensionCredit:false}),after=incomeTax({income:Math.max(0,p.wage-deduction),year,periods:12,points:p.points,pensionCredit:false}),usedCredit=Math.min(after.income,credit),tax=after.income-usedCredit;annual={beforePension:before.income,afterDeduction:after.income,deductionTaxSaving:before.income-after.income,creditUsed:usedCredit,unusedCredit:credit-usedCredit,incomeTax:tax,withheld:p.withheld,balance:p.withheld-tax,completeAssessment:false};}
 return {sourceInputs:structuredClone(p),year,route,creditRegime,...(memberThresholdComparison&&{memberThresholdComparison}),qualifyingEmployment:Qw,qualifyingOther:Qo,deductionMaximum:maximum,deduction,detail,independentAfterDeduction:available,postUninsured,creditBasis:p.creditBasis,allocationMode:p.allocationMode,firstCap,secondCap,first,second,used,creditCalculated:p.allocationMode!=='none',ordinaryCredit,extraBase,extraCap,extraCredit:extraBase*.35,credit,unrelieved,annual,certifiedDeduction:null,certifiedCredit:null,filingDeadline:null};
}
