import {youthCreditAge} from './youth-salary.mjs';

const POINT=2904;
const amount=(v,label)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${label}: enter a finite amount from 0 to 1,000,000,000.`);return v;};
const incomeCents=(value,label)=>{
 const supplied=amount(value,label);
 const rounded=Math.round(supplied*100);
 if(Math.abs(supplied-rounded/100)>1e-7)throw new RangeError(label+': use shekels and agorot.');
 return rounded;
};
const confirm=(p,keys)=>{for(const k of keys)if(p[k]!==true)throw new RangeError('Verify the actual year, assessment, entitlement, allocation and supporting records before calculating.');};
const year=p=>{if(![2024,2025,2026].includes(p.year))throw new RangeError('Choose a tax year from 2024 through 2026.');};
export function familyCredits(p){
 year(p);confirm(p,['scopeVerified','recordsVerified','allocationVerified']);
 if(!['individual','separate','combined'].includes(p.assessment)||!['none','maintained','working','helping'].includes(p.spouseRoute))throw new RangeError('Choose the independently established assessment and one spouse-credit route.');
 for(const k of ['add37','childAllowance','remarried','youth'])if(typeof p[k]!=='boolean')throw new RangeError('Verify each selected family-credit condition.');
 if(p.assessment==='individual'&&(p.spouseRoute!=='none'||p.add37||p.remarried))throw new RangeError('Spouse/remarriage credits need an actual married assessment context.');
 if(p.assessment!=='combined'&&['working','helping'].includes(p.spouseRoute))throw new RangeError('Sections 38 and 39 are not credits in a separate calculation under 66(c)(2).');
 if(p.spouseRoute==='none'&&p.add37)throw new RangeError('Select the maintained-spouse route to request section 37 alone.');
 if(p.spouseRoute==='maintained'&&p.add37)throw new RangeError('Section 37 is already selected. Do not add it twice.');
 const rows=[],notes=[];let baseReviewNeeded=false,baseIllustrations=null;
 if(p.spouseRoute==='maintained'||p.add37){
  if(!['retirement','qualifying-disability'].includes(p.qualifiedReason))throw new RangeError('Section 37 needs a verified retirement-age or qualifying 9(5) blindness/disability basis; marriage or an unemployed spouse alone is insufficient.');
  confirm(p,['qualifiedVerified','maintainedVerified']);
  rows.push({section:p.assessment==='separate'?'37 / 66(c)(2)':'37',label:'Verified maintained-spouse component',points:p.assessment==='separate'?.5:1});
 }
 if(p.spouseRoute==='working'){
  confirm(p,['registeredVerified','earnedVerified','childAllowanceVerified','noImmigrantInteractionVerified']);
  const otherIncome=amount(p.otherSpouseEarned,'Actual nonregistered-spouse income'),points=p.childAllowance?2:1.75,threshold=5*points*POINT;
  baseReviewNeeded=otherIncome<=threshold;
  rows.push({section:'38',label:'Working-spouse component · includes the quarter travel point',points:baseReviewNeeded?0:points,ordinaryPoints:points,otherIncome,threshold,inclusiveLowIncomeBranch:baseReviewNeeded});
  if(baseReviewNeeded){
   notes.push('Section 38(b) removes these fractional credits at or below the five-times boundary. The 1992 text presented for final readings and the Tax Authority guide exclude the nonregistered spouse’s income. The published Gazette and retained Ordinance say registered spouse. Confirm the applicable amount with the assessing office before filing.');
   if(p.registeredBaseAmount!=null||p.nonregisteredBaseAmount!=null){
    const registered=incomeCents(p.registeredBaseAmount,'Registered spouse’s taxable amount before the exclusion');
    const nonregistered=incomeCents(p.nonregisteredBaseAmount,'Other spouse’s taxable amount before the exclusion');
    baseIllustrations={
     beforeExclusion:(registered+nonregistered)/100,
     gazetteRemaining:nonregistered/100,
     guideRemaining:registered/100,
    };
   }
  }
 }
 if(p.spouseRoute==='helping'){
  confirm(p,['helperVerified','childAllowanceVerified']);
  const hours=amount(p.helperHours,'Minimum actual hours in every relevant week'),months=p.helperMonths;if(hours>168)throw new RangeError('Weekly hours cannot exceed 168.');
  if(!Number.isInteger(months)||months<0||months>12)throw new RangeError('Enter whole verified qualifying months from 0 to 12; uncertain part-month treatment requires review.');
  const meetsRecordedThreshold=hours>=24&&months>=9;
  rows.push({section:'39',label:'Helping-spouse component · actual business/professional work',points:meetsRecordedThreshold?(p.childAllowance?1.75:1.5):0,hours,months,meetsRecordedThreshold});
  notes.push('Hours mean at least 24 in every relevant week over nine qualifying months, not an annual average. Section 38 and 39 are alternatives; this ledger uses only the selected route.');
 }
 if(p.remarried){confirm(p,['remarriageVerified','formerSpouseSupportVerified','courtDecisionVerified']);rows.push({section:'40A',label:'Verified remarriage and former-spouse maintenance',points:1});notes.push('Former-spouse maintenance is distinct from child maintenance under 40(b). The verified personal allocation must prevent the same entitlement being duplicated between spouses.');}
 if(p.youth){
  if(p.assessment!=='individual')throw new RangeError('The youth calculation here covers the individual’s own unmarried case. Married/minor-spouse allocation needs the family assessment workflow.');
  confirm(p,['youthVerified']);
  const age=youthCreditAge(p.year,p.birthYear);
  if(age===null)throw new RangeError('Enter the actual birth year.');
  rows.push({section:'40B',label:'Own youth point · turns 16 or 17 in the tax year',points:[16,17].includes(age)?1:0,birthYear:p.birthYear,age});
 }
 if(!rows.length)throw new RangeError('Select at least one verified family component.');
 const points=rows.reduce((s,r)=>s+r.points,0),nominal=points*POINT,taxAvailable=amount(p.taxAvailable,'Separately established available tax'),creditUsed=baseReviewNeeded?null:Math.min(nominal,taxAvailable);
 return {mode:'credits',year:p.year,assessment:p.assessment,spouseRoute:p.spouseRoute,rows:rows.map(r=>({...r,nominal:r.points*POINT})),points,nominal,taxAvailable,creditUsed,unusedCredit:creditUsed===null?null:nominal-creditUsed,taxRemaining:creditUsed===null?null:taxAvailable-creditUsed,baseReviewNeeded,baseIllustrations,notes,annualImportEligible:p.assessment!=='combined'&&!baseReviewNeeded,sourceInputs:structuredClone(p),completeEntitlement:false,automaticAssessmentChoice:false,refund:null,usedCreditAllocation:null};
}

export function marriageCalendar(p){
 year(p);confirm(p,['scopeVerified','nonRegisteredVerified','componentsVerified','monthClassificationVerified']);
 const u=p.unmarried;
 if(!u||![0,2].includes(u.resident)||![0,.25].includes(u.travel)||![0,1].includes(u.youth))throw new RangeError('Verify the selected 34 resident, 36 travel and 40B youth components.');
 const children=amount(u.children,'Verified unmarried-period 40(b) point total'),married=amount(p.marriedPoints,'Verified section 66 point total');
 const unmarried=u.resident+u.travel+u.youth+children;
 if(unmarried>50||married>50)throw new RangeError('The selected point totals must be from 0 to 50.');
 if(!Array.isArray(p.monthStates)||p.monthStates.length!==12||p.monthStates.some(s=>!['unmarried','married'].includes(s)))throw new RangeError('Classify all twelve months under the actual section 41 treatment.');
 const unmarriedMonths=p.monthStates.filter(s=>s==='unmarried').length;
 if(unmarriedMonths===0||unmarriedMonths===12)throw new RangeError('Section 41 here requires an actual part-year marriage case, not twelve identical status months.');
 const monthlyPoints=p.monthStates.map(s=>s==='unmarried'?unmarried:married),pointMonths=monthlyPoints.reduce((a,b)=>a+b,0),points=pointMonths/12;
 return {mode:'marriage-calendar',year:p.year,unmarried:{...u,total:unmarried,months:unmarriedMonths,annualPoints:unmarried*unmarriedMonths/12},married:{total:married,months:12-unmarriedMonths,annualPoints:married*(12-unmarriedMonths)/12},monthStates:[...p.monthStates],monthlyPoints,pointMonths,points,nominal:pointMonths*(POINT/12),sourceInputs:structuredClone(p),completeEntitlement:false,automaticStatusClassification:false,refund:null,scope:'Only the point groups specified by section 41. Other entitlements and actual partial-month/status treatment require separate verification; not a work-month or residence proration.'};
}

export function registeredSpouseTrace(p){
 const route=p.route??'joint-choice';
 if(!['joint-choice','officer-designation','elected-spouse-review'].includes(route))throw new RangeError('Choose the section 64B route shown by your records.');
 if(!Number.isInteger(p.year)||p.year<2025||p.year>2035)throw new RangeError('Choose a target year from 2025 to 2035.');
 confirm(p,['recordsVerified','incomeDefinitionVerified']);
 const selectedIncome=amount(p.selectedIncome,'Selected spouse income');
 const otherIncome=amount(p.otherIncome,'Other spouse income');
 const common={route,year:p.year,selectedIncome,otherIncome,registeredSpouseDetermined:null,noticeSubmitted:false,deadline:null,minimumTermYears:5};
 if(route==='officer-designation'){
  const neitherHasIncome=selectedIncome===0&&otherIncome===0;
  return {...common,incomeEvidenceYear:p.year-2,threshold:(selectedIncome+otherIncome)/2,
   meetsArithmeticTest:neitherHasIncome?null:selectedIncome>otherIncome,neitherHasIncome,
   reference:neitherHasIncome?'64B(c) · neither spouse has taxable income in the reference year':'64B(a) · more than half of combined taxable income two years before the first tax year at issue'};
 }
 const threshold=.25*otherIncome;
 if(route==='elected-spouse-review'){
  return {...common,incomeEvidenceYear:p.year,threshold,meetsArithmeticTest:selectedIncome<threshold,
   reference:'64B(d)(2) · elected spouse’s same-year income, excluding shared-source income failing 66(d)'};
 }
 if(!Number.isInteger(p.noticeYear)||p.noticeYear<2020||p.noticeYear>=p.year)throw new RangeError('Enter the actual notice year before the target tax year. Timing and service must still be independently verified.');
 return {...common,noticeYear:p.noticeYear,incomeEvidenceYear:p.noticeYear-1,threshold,meetsArithmeticTest:selectedIncome>=threshold,
  reference:'64B(b) · notice-year-minus-one income, excluding shared-source income failing 66(d)'};
}

function familyCivilDate(value,label){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)){
  throw new RangeError('Enter a valid date for '+label+'.');
 }
 const date=new Date(value+'T00:00:00Z');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==value||
    date.getUTCFullYear()<1900||date.getUTCFullYear()>9998){
  throw new RangeError('Enter a valid date for '+label+'.');
 }
 return date;
}

export function registeredSpouseNoticeDates({decisionYear,targetYear,letterDate}={}){
 if(!Number.isInteger(decisionYear)||decisionYear<2023||decisionYear>9998||
    (targetYear!==decisionYear&&targetYear!==decisionYear+1)){
  throw new RangeError('Enter a decision year from 2023 onward and that year or the following year as the target.');
 }
 const date=familyCivilDate(letterDate,'the date printed on the letter');
 if(date.getUTCFullYear()<decisionYear){
  throw new RangeError('Use the actual date printed on the letter, on or after the start of the decision year.');
 }
 date.setUTCDate(date.getUTCDate()+45);
 const letterPlus45=date.toISOString().slice(0,10);
 const septemberReference=targetYear===decisionYear+1?`${decisionYear}-09-30`:null;
 return {decisionYear,targetYear,letterDate,letterPlus45,septemberReference,
  referenceDate:septemberReference&&septemberReference>letterPlus45?septemberReference:letterPlus45};
}

export function spouseProceedingDates({route,notifiedBothOn='',receivedOn=''}={}){
 if(!['second-objection','second-appeal','nonregistered-notice'].includes(route)){
  throw new RangeError('Choose the route shown by the records.');
 }
 const followOn=route!=='nonregistered-notice';
 if(!followOn&&notifiedBothOn)throw new RangeError('Use the other-spouse route for a notice to both spouses.');
 if(!notifiedBothOn&&!receivedOn)throw new RangeError('Enter an established notice or receipt date.');
 let noticePlus30=null;
 if(notifiedBothOn){
  const date=familyCivilDate(notifiedBothOn,'the date the officer notified both spouses');
  date.setUTCDate(date.getUTCDate()+30);
  noticePlus30=date.toISOString().slice(0,10);
 }
 if(receivedOn)familyCivilDate(receivedOn,'the date the nonregistered spouse received the notice');
 return {route,notifiedBothOn:notifiedBothOn||null,receivedOn:receivedOn||null,noticePlus30};
}

export function familyIncomeAllocation(p){
 year(p);
 confirm(p,['scopeVerified','incomeVerified','propertyVerified']);
 const registeredEarned=incomeCents(p.registeredEarned,'Registered spouse personal-exertion income');
 const otherEarned=incomeCents(p.otherEarned,'Other spouse personal-exertion income');
 const pooled=incomeCents(p.generalNonpersonal,'Other taxable nonpersonal income');
 const registeredProperty=incomeCents(p.registeredProperty,'Registered spouse section 66(b) property income');
 const otherProperty=incomeCents(p.otherProperty,'Other spouse section 66(b) property income');
 const poolRecipient=pooled===0?'none'
  :registeredEarned===0&&otherEarned===0?'registered'
  :registeredEarned===otherEarned?'unresolved'
  :registeredEarned>otherEarned?'registered':'other';
 const spouse=(earned,property,role)=>{
  const pooledAmount=poolRecipient===role?pooled:0;
  return {earned:earned/100,property:property/100,pooled:pooledAmount/100,subtotal:(earned+property+pooledAmount)/100};
 };
 return {year:p.year,poolRecipient,registered:spouse(registeredEarned,registeredProperty,'registered'),
  other:spouse(otherEarned,otherProperty,'other'),unallocated:poolRecipient==='unresolved'?pooled/100:0};
}

export function childIncomeAttribution(p){
 year(p);
 const lifetimeAssignment=p.origin==='lifetime-assignment';
 confirm(p,lifetimeAssignment?['sourceVerified']:['familyVerified','sourceVerified']);
 if(!Number.isInteger(p.birthYear)||p.birthYear<1900||p.birthYear>p.year)throw new RangeError('Enter the child’s birth year.');
 if(!lifetimeAssignment&&!['combined','separate'].includes(p.assessment))throw new RangeError('Choose the established assessment route.');
 if(!lifetimeAssignment&&p.householdStatus!==undefined&&!['within','outside','unresolved'].includes(p.householdStatus)){
  throw new RangeError('Choose the child’s household status.');
 }
 if(!['interest','capital-gain','reit','transparent-company','other'].includes(p.category)||
    !['ordinary','inheritance','injury','lifetime-assignment','unresolved'].includes(p.origin)){
  throw new RangeError('Choose the verified income category and the source of the underlying asset.');
 }
 const taxableIncome=amount(p.taxableIncome,'Taxable income from this source');
 const ageReached=p.year-p.birthYear;
 const common={year:p.year,ageReached,assessment:lifetimeAssignment?null:p.assessment,category:p.category,origin:p.origin,taxableIncome};
 if(lifetimeAssignment){
  const facts=p.assignmentFacts??{};
  const under20=ageReached>0&&ageReached<20?'yes':ageReached>20?'no':facts.under20AtStart??'unknown';
  const checks=[under20,facts.unmarriedAtStart??'unknown',facts.assignorAlive??'unknown'];
  if(checks.some(answer=>!['yes','no','unknown'].includes(answer)))throw new RangeError('Choose yes, no or unknown for each assignment fact.');
  const status=checks.includes('no')?'condition-missing':checks.includes('unknown')?'facts-needed':'conditions-met';
  return {...common,treatment:'assignment-review',registeredSpouseAmount:null,
   assignment83:{status,assignorAmount:status==='conditions-met'?taxableIncome:null}};
 }
 let treatment='registered-spouse';
 if(ageReached>=18||p.category==='other')treatment='outside-rule';
 else if(p.householdStatus==='outside'||p.householdStatus==='unresolved')treatment='household-review';
 else if(p.category==='transparent-company'&&p.transparentCommencementVerified!==true)treatment='transparent-company-review';
 else if(p.category!=='transparent-company'){
  if(p.origin==='unresolved')treatment='origin-review';
  else if(p.origin!=='ordinary')treatment=p.assessment==='combined'?'section65-exception':'separate-exception-review';
 }
 return {...common,treatment,registeredSpouseAmount:treatment==='registered-spouse'?taxableIncome:treatment==='section65-exception'||treatment==='outside-rule'?0:null};
}

export const CHILD_INCOME_ORIGINS={
 ordinary:'Ordinary origin',
 inheritance:'Inheritance',
 injury:'Bodily-injury compensation or insurance',
 unresolved:'Origin still under review',
};
export const CHILD_INCOME_SPLIT_CATEGORIES=['interest','capital-gain','reit'];

export function childIncomeOriginSplit(p){
 if(!CHILD_INCOME_SPLIT_CATEGORIES.includes(p.category))throw new RangeError('The origin breakdown covers interest, capital gains and statutory real estate investment fund income.');
 const total=incomeCents(p.taxableIncome,'Total taxable investment income');
 const parts=Object.entries(CHILD_INCOME_ORIGINS).map(([origin,label])=>({
  origin,cents:incomeCents(p.parts?.[origin],label),
 }));
 if(parts.reduce((sum,part)=>sum+part.cents,0)!==total){
  throw new RangeError('Make the origin amounts add up to the total taxable income. Enter any known amount with an unverified origin in the review field.');
 }
 const totals={attributed:0,excluded:0,review:0};
 const rows=parts.map(({origin,cents})=>{
  const {treatment,registeredSpouseAmount}=childIncomeAttribution({...p,origin,taxableIncome:cents/100});
  const bucket=registeredSpouseAmount===null?'review':treatment==='registered-spouse'?'attributed':'excluded';
  totals[bucket]+=cents;
  return {origin,treatment,amount:cents/100,bucket};
 }).filter(row=>row.amount>0);
 return {year:p.year,assessment:p.assessment,taxableIncome:total/100,rows,
  attributed:totals.attributed/100,excluded:totals.excluded/100,review:totals.review/100,
  registeredSpouseAmount:totals.review>0?null:totals.attributed/100};
}

export function sharedIncomeSourceReview(p){
 const statuses=['yes','no','unknown'];
 if(!statuses.includes(p.dependent))throw new RangeError('Identify whether the two income sources depend on each other.');
 if(p.dependent!=='yes')return {status:p.dependent==='no'?'no-shared-source':'review',checks:[]};
 if(!statuses.includes(p.home))throw new RangeError('Identify whether the income is produced at the spouses’ home.');
 const checks=[
  {id:'necessary',answer:p.necessary},
  {id:'proportionate',answer:p.proportionate},
 ];
 if(p.home==='yes')checks.push({id:'regular-home',answer:p.regularHome},{id:'most-at-home',answer:p.mostAtHome});
 if(p.home==='unknown')checks.push({id:'home-location',answer:'unknown'});
 if(checks.some(check=>!statuses.includes(check.answer)))throw new RangeError('Record the evidence for each applicable condition.');
 const status=checks.some(check=>check.answer==='no')?'condition-missing'
  :checks.some(check=>check.answer==='unknown')?'review':'conditions-recorded';
 return {status,checks};
}

export function familyPreparation(p){
 const routes={registered:['Check the actual existing registered-spouse determination and five-year history, rather than assuming the higher current earner is registered.','For a joint 64B(b) choice, use income from the year preceding the notice year and exclude shared-source income that fails 66(d).','The joint written notice is at least three months before the target tax year; the choice normally lasts at least five tax years, with statutory exceptions. Verify the actual deadline and decision.','Use current service/form 4435. An arithmetic ratio or unsigned draft does not change registration.'],independent:['Classify each spouse’s actual personal-exertion income and establish the separate-calculation request under 66(a). Pension income has its own history/eligibility conditions.','Section 66(c) governs each spouse’s deductions and credits. The maintained-spouse component is half a point; 38/39 are excluded. Do not transfer unused credits automatically.','Nonpersonal income generally follows the higher personal-exertion-income spouse, with separate property/minor-income exceptions. Complete the allocation before calculating tax.'],shared:['Document why each spouse’s personal work is necessary to produce the shared-source income.','Document income proportional to each spouse’s actual contribution, rather than an arbitrary equal split.','If the source operates from the home, establish regular use and that most activity occurs there.','Section 67 agricultural personal-work income refers to these 66(d) conditions; a shared source does not itself establish that they are met.'],property:['Identify the property and its acquisition/ownership history, rather than treating all investments as separately owned.','Section 66(b) permits a request for income from property owned a year before marriage or inherited during marriage, subject to its actual conditions. The guide requires the same original property; replacement assets or purchases with inherited cash need separate classification.','Add such property income to that spouse’s other separately calculated income where required. Check special rates, exemptions, losses and minor-child income separately.'],marriage:['Distinguish the marriage/reunion-year filing choice (Form 4430) from the registered-spouse choice (4435) and the tax calculation itself.','For a nonregistered spouse married for part of the year, 41 specifies unmarried-period point groups and the 66 married-period rules. Establish actual months and component eligibility first.','Do not use the number of work months as a marriage, residence or point-entitlement calendar.'],separation:['Actual spouses under the Ordinance depend on marriage and a shared household. Living apart and a claimed separation require evidence and the assessing-office process.','Current service 4440 requests a judicial/tribunal document and supporting evidence; the printed form says attach the decision if it exists. Where none exists, confirm the actual office’s evidence requirements.','The declaration is not itself a divorce, automatic tax-status decision or completed personal assessment.'],rights:['Both spouses’ actual income must be represented: two separately filed reports are not automatically separate tax calculations.','Under 66A the nonregistered spouse can object/appeal regarding their income share; notices and receipt affect actual procedural periods.','A change of registered spouse does not automatically remove historic collection exposure; 66A(d) also applies correspondingly to refunds.','Verify actual notice receipt, decisions, obligations and deadlines through the procedural/collection routes.']};
 if(!Object.hasOwn(routes,p.route)||p.recordsVerified!==true)throw new RangeError('Choose a route and verify the actual family records.');
 return {route:p.route,steps:['Keep both spouses’ annual evidence and the actual tax year. Names, IDs and documents are not collected by MAS.','Establish the registered spouse, filing arrangement and combined/separate tax calculation as three different questions.',...routes[p.route]],registeredSpouseDetermined:null,assessmentChoice:null,legalDeadline:null,submitted:false};
}
