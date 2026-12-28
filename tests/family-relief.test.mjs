import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {familyCredits,marriageCalendar,registeredSpouseTrace,registeredSpouseNoticeDates,spouseProceedingDates,familyIncomeAllocation,childIncomeAttribution,childIncomeOriginSplit,sharedIncomeSourceReview,familyPreparation} from '../dist/family-relief.mjs';
import {annualLedger} from '../dist/annual-ledger.mjs';
import {FORMS,SOURCES} from '../dist/data.mjs';
import {filterForms} from '../dist/planning.mjs';
import {SECTION_GUIDES,READING_PATHS} from '../dist/ordinance-content.mjs';
import {EXPLANATIONS} from '../dist/ordinance-explanations.mjs';
import {FAMILY_GUIDE_UPDATES} from '../dist/family-explanations.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} ≠ ${b}`);
const p={year:2026,assessment:'separate',spouseRoute:'maintained',add37:false,childAllowance:false,remarried:false,youth:false,qualifiedReason:'retirement',qualifiedVerified:true,maintainedVerified:true,registeredVerified:true,earnedVerified:true,noImmigrantInteractionVerified:true,otherSpouseEarned:60000,childAllowanceVerified:true,helperHours:24,helperMonths:9,helperVerified:true,remarriageVerified:true,formerSpouseSupportVerified:true,courtDecisionVerified:true,birthYear:2010,youthVerified:true,taxAvailable:10000,scopeVerified:true,recordsVerified:true,allocationVerified:true};
const calendar={year:2026,unmarried:{resident:2,travel:.25,children:0,youth:0},marriedPoints:3.25,monthStates:[...Array(6).fill('unmarried'),...Array(6).fill('married')],scopeVerified:true,nonRegisteredVerified:true,componentsVerified:true,monthClassificationVerified:true};
const annual={year:2026,payers:[{key:'payer-1',mode:'annual',classification:'employment',certificate:{taxable:216000,insured:216000,pension:12960,withheld:23206.2},recordsVerified:true}],monthlyPoints:Array(12).fill(2.25),pensionMode:'standard',donations:0,scopeVerified:true,pointsVerified:true,noDuplicateReliefVerified:true};
test('Section 66(d) applies the home conditions only to income produced at home',()=>{
 const p={dependent:'yes',home:'no',necessary:'yes',proportionate:'yes',regularHome:'no',mostAtHome:'no'};
 assert.deepEqual(sharedIncomeSourceReview({dependent:'no'}),{status:'no-shared-source',checks:[]});
 assert.equal(sharedIncomeSourceReview({dependent:'unknown'}).status,'review');
 assert.equal(sharedIncomeSourceReview(p).status,'conditions-recorded');
 assert.equal(sharedIncomeSourceReview({...p,home:'yes',regularHome:'yes'}).status,'condition-missing');
 assert.equal(sharedIncomeSourceReview({...p,home:'yes',regularHome:'yes',mostAtHome:'yes'}).status,'conditions-recorded');
 assert.equal(sharedIncomeSourceReview({...p,home:'unknown'}).status,'review');
 assert.equal(sharedIncomeSourceReview({...p,proportionate:'unknown'}).status,'review');
 assert.throws(()=>sharedIncomeSourceReview({...p,home:'yes',mostAtHome:null}),/each applicable condition/);
});
test('Child income uses the age reached in the tax year and the category-specific asset rules',()=>{
 const p={year:2026,birthYear:2009,category:'interest',origin:'ordinary',assessment:'combined',
  taxableIncome:650.25,familyVerified:true,sourceVerified:true};
 assert.equal(childIncomeAttribution(p).registeredSpouseAmount,650.25);
 for(const householdStatus of ['outside','unresolved']){
  const household=childIncomeAttribution({...p,householdStatus});
  assert.equal(household.treatment,'household-review');
  assert.equal(household.registeredSpouseAmount,null);
 }
 assert.throws(()=>childIncomeAttribution({...p,householdStatus:'unknown-option'}),/household status/);
 assert.equal(childIncomeAttribution({...p,birthYear:2008}).treatment,'outside-rule');
 assert.equal(childIncomeAttribution({...p,category:'other'}).treatment,'outside-rule');
 for(const category of ['interest','reit','capital-gain']){
  for(const origin of ['inheritance','injury']){
   assert.equal(childIncomeAttribution({...p,category,origin}).registeredSpouseAmount,0);
   assert.equal(childIncomeAttribution({...p,category,origin,assessment:'separate'}).registeredSpouseAmount,null);
  }
 }
 const transparent={...p,category:'transparent-company',origin:'inheritance'};
 assert.equal(childIncomeAttribution(transparent).treatment,'transparent-company-review');
 assert.equal(childIncomeAttribution(transparent).registeredSpouseAmount,null);
 assert.equal(childIncomeAttribution({...transparent,transparentCommencementVerified:true}).registeredSpouseAmount,650.25);
 assert.equal(childIncomeAttribution({...p,origin:'unresolved'}).registeredSpouseAmount,null);
 assert.throws(()=>childIncomeAttribution({...p,sourceVerified:false}),/Verify/);
});
test('Mixed investment income reconciles each agora and isolates protected or unresolved origins',()=>{
 const p={year:2026,birthYear:2009,category:'interest',assessment:'combined',taxableIncome:650.25,
  familyVerified:true,sourceVerified:true,parts:{ordinary:300.12,inheritance:200.03,injury:100.04,unresolved:50.06}};
 const buckets=r=>[r.attributed,r.excluded,r.review,r.registeredSpouseAmount];
 assert.deepEqual(buckets(childIncomeOriginSplit(p)),[300.12,300.07,50.06,null]);
 assert.deepEqual(buckets(childIncomeOriginSplit({...p,householdStatus:'outside'})),[0,0,650.25,null]);
 assert.deepEqual(buckets(childIncomeOriginSplit({...p,assessment:'separate'})),[300.12,0,350.13,null]);
 assert.deepEqual(buckets(childIncomeOriginSplit({...p,birthYear:2008})),[0,650.25,0,0]);
 assert.deepEqual(buckets(childIncomeOriginSplit({...p,taxableIncome:600.19,parts:{...p.parts,unresolved:0}})),[300.12,300.07,0,300.12]);
 assert.throws(()=>childIncomeOriginSplit({...p,taxableIncome:650.24}),/add up/);
 assert.throws(()=>childIncomeOriginSplit({...p,parts:{...p.parts,injury:100.044}}),/agorot/);
 assert.throws(()=>childIncomeOriginSplit({...p,category:'other'}),/covers interest/);
 assert.throws(()=>childIncomeOriginSplit({...p,sourceVerified:false}),/Verify/);
});
test('Section 83 uses age and marital status at the start of the year independently of spousal assessment',()=>{
 const assignmentFacts={assignorAlive:'yes',unmarriedAtStart:'yes'};
 const p={year:2026,birthYear:2007,category:'other',origin:'lifetime-assignment',taxableIncome:650.25,sourceVerified:true,assignmentFacts};
 const check=(change={},facts={})=>childIncomeAttribution({...p,...change,assignmentFacts:{...assignmentFacts,...facts}});
 const met={status:'conditions-met',assignorAmount:650.25};
 const missing={status:'condition-missing',assignorAmount:null};
 const needed={status:'facts-needed',assignorAmount:null};
 assert.deepEqual(check().assignment83,met);
 assert.equal(check().registeredSpouseAmount,null);
 assert.equal(check().assessment,null);
 assert.deepEqual(check({birthYear:2006}).assignment83,needed);
 assert.deepEqual(check({birthYear:2006},{under20AtStart:'yes'}).assignment83,met);
 assert.deepEqual(check({birthYear:2006},{under20AtStart:'no'}).assignment83,missing);
 assert.deepEqual(check({birthYear:2005},{under20AtStart:'yes'}).assignment83,missing);
 assert.deepEqual(check({birthYear:2026}).assignment83,needed);
 assert.deepEqual(check({},{assignorAlive:'no'}).assignment83,missing);
 assert.deepEqual(check({},{unmarriedAtStart:'unknown'}).assignment83,needed);
 assert.throws(()=>check({sourceVerified:false}),/Verify/);
});
test('Section 66 keeps qualifying property with its owner and allocates ordinary income by the earned-income comparison',()=>{
 const p={year:2026,registeredEarned:50000,otherEarned:70000,generalNonpersonal:8000,
  registeredProperty:12000,otherProperty:4000,scopeVerified:true,incomeVerified:true,propertyVerified:true};
 const high=familyIncomeAllocation(p);
 assert.deepEqual(high.registered,{earned:50000,property:12000,pooled:0,subtotal:62000});
 assert.deepEqual(high.other,{earned:70000,property:4000,pooled:8000,subtotal:82000});
 const noEarned=familyIncomeAllocation({...p,registeredEarned:0,otherEarned:0});
 assert.equal(noEarned.registered.pooled,8000);
 assert.equal(noEarned.other.subtotal,4000);
 const tie=familyIncomeAllocation({...p,otherEarned:50000});
 assert.equal(tie.unallocated,8000);
 assert.equal(tie.other.subtotal,54000);
 assert.equal(familyIncomeAllocation({...p,otherEarned:50000,generalNonpersonal:0}).poolRecipient,'none');
 assert.throws(()=>familyIncomeAllocation({...p,propertyVerified:false}),/Verify/);
 assert.throws(()=>familyIncomeAllocation({...p,generalNonpersonal:1.001}),/agorot/);
});
test('Section 66A keeps both-spouse notification and the nonregistered spouse’s receipt separate',()=>{
 const dates={notifiedBothOn:'2026-12-15',receivedOn:'2026-12-20'};
 for(const route of ['second-objection','second-appeal']){
  assert.deepEqual(spouseProceedingDates({route,...dates}),{route,...dates,noticePlus30:'2027-01-14'});
 }
 const receiptOnly=spouseProceedingDates({route:'nonregistered-notice',receivedOn:dates.receivedOn});
 assert.equal(receiptOnly.noticePlus30,null);
 assert.equal(receiptOnly.receivedOn,dates.receivedOn);
 assert.equal(spouseProceedingDates({route:'second-appeal',receivedOn:dates.receivedOn}).noticePlus30,null);
 assert.throws(()=>spouseProceedingDates({route:'nonregistered-notice',...dates}),/other-spouse route/);
 assert.throws(()=>spouseProceedingDates({route:'second-objection',notifiedBothOn:'2026-02-29'}),/valid date/);
});
test('Officer change date comparison follows both model notices and calendar cutoffs',()=>{
 const nextYear={decisionYear:2026,targetYear:2027,letterDate:'2026-07-31'};
 assert.deepEqual(registeredSpouseNoticeDates(nextYear),{
  ...nextYear,letterPlus45:'2026-09-14',septemberReference:'2026-09-30',referenceDate:'2026-09-30',
 });
 assert.equal(registeredSpouseNoticeDates({...nextYear,letterDate:'2026-08-16'}).referenceDate,'2026-09-30');
 assert.equal(registeredSpouseNoticeDates({...nextYear,letterDate:'2026-09-01'}).referenceDate,'2026-10-16');
 const current=registeredSpouseNoticeDates({decisionYear:2024,targetYear:2024,letterDate:'2024-02-29'});
 assert.equal(current.septemberReference,null);
 assert.equal(current.referenceDate,'2024-04-14');
 assert.throws(()=>registeredSpouseNoticeDates({...nextYear,letterDate:'2026-02-29'}),/printed on the letter/);
 assert.throws(()=>registeredSpouseNoticeDates({...nextYear,targetYear:2025}),/that year or the following year/);
});
test('Section 64B officer routes use the correct income years and strict thresholds',()=>{
 const verified={year:2027,selectedIncome:50000,otherIncome:50000,recordsVerified:true,incomeDefinitionVerified:true};
 const designation={...verified,route:'officer-designation'};
 const tie=registeredSpouseTrace(designation);
 assert.equal(tie.incomeEvidenceYear,2025);
 assert.equal(tie.threshold,50000);
 assert.equal(tie.meetsArithmeticTest,false);
 assert.equal(registeredSpouseTrace({...designation,selectedIncome:50000.01}).meetsArithmeticTest,true);
 const noIncome=registeredSpouseTrace({...designation,selectedIncome:0,otherIncome:0});
 assert.equal(noIncome.neitherHasIncome,true);
 assert.equal(noIncome.meetsArithmeticTest,null);
 assert.equal(noIncome.registeredSpouseDetermined,null);
 const review={...verified,route:'elected-spouse-review',otherIncome:100000,selectedIncome:25000};
 assert.equal(registeredSpouseTrace(review).incomeEvidenceYear,2027);
 assert.equal(registeredSpouseTrace(review).meetsArithmeticTest,false);
 assert.equal(registeredSpouseTrace({...review,selectedIncome:24999.99}).meetsArithmeticTest,true);
});
test('Official separate-maintained-spouse illustration gives half a point; combined verified37is one',()=>{for(const year of [2025,2026]){const r=familyCredits({...p,year});assert.equal(r.points,.5);assert.equal(r.nominal,1452);assert.equal(r.creditUsed,1452);assert.equal(r.annualImportEligible,true);const c=familyCredits({...p,year,assessment:'combined'});assert.equal(c.points,1);assert.equal(c.nominal,2904);assert.equal(c.annualImportEligible,false);}});
test('Marriage/unemployment alone cannot establish37; actual qualified status and maintenance are separately required',()=>{for(const change of [{qualifiedReason:'none'},{qualifiedVerified:false},{maintainedVerified:false}])assert.throws(()=>familyCredits({...p,...change}));const r=familyCredits({...p,qualifiedReason:'qualifying-disability'});assert.equal(r.nominal,1452);assert.equal(r.refund,null);});
test('Official working-spouse combined illustration includes quarter travel plus1.75, not just1.75',()=>{const r=familyCredits({...p,assessment:'combined',spouseRoute:'working',childAllowance:true});assert.equal(r.points,2);assert.equal(r.nominal,5808);assert.equal(r.rows[0].threshold,29040);assert.equal(r.baseReviewNeeded,false);});
test('Working-spouse noallowance component is1.75points and additional37is included once only',()=>{const b={...p,assessment:'combined',spouseRoute:'working'};const r=familyCredits(b);assert.equal(r.points,1.75);assert.equal(r.nominal,5082);const q=familyCredits({...b,add37:true});assert.equal(q.points,2.75);assert.equal(q.nominal,7986);assert.equal(q.rows.length,2);assert.throws(()=>familyCredits({...p,add37:true}));});
test('Inclusive low-income38boundaries suppress fractionalcredits and withhold capacity/base result',()=>{for(const [childAllowance,threshold]of [[false,25410],[true,29040]]){for(const otherSpouseEarned of [0,threshold-.01,threshold]){const r=familyCredits({...p,assessment:'combined',spouseRoute:'working',childAllowance,otherSpouseEarned});assert.equal(r.points,0);assert.equal(r.baseReviewNeeded,true);assert.equal(r.creditUsed,null);assert.equal(r.taxRemaining,null);assert.match(r.notes.join(' '),/registered spouse/);}const r=familyCredits({...p,assessment:'combined',spouseRoute:'working',childAllowance,otherSpouseEarned:threshold+.01});assert.equal(r.baseReviewNeeded,false);assert.equal(r.points,childAllowance?2:1.75);}});

test('section 38 shows the two source readings without calculating final tax or importing a base',()=>{
 const input={...p,assessment:'combined',spouseRoute:'working',childAllowance:false,otherSpouseEarned:25410,registeredBaseAmount:100000.05,nonregisteredBaseAmount:20000.01};
 const result=familyCredits(input);
 assert.deepEqual(result.baseIllustrations,{beforeExclusion:120000.06,gazetteRemaining:20000.01,guideRemaining:100000.05});
 assert.equal(result.rows[0].points,0);
 assert.equal(result.creditUsed,null);
 assert.equal(result.taxRemaining,null);
 assert.equal(result.annualImportEligible,false);
 assert.equal(familyCredits({...input,otherSpouseEarned:25410.01}).baseIllustrations,null);
 assert.equal(familyCredits({...input,registeredBaseAmount:null,nonregisteredBaseAmount:null}).baseIllustrations,null);
 assert.throws(()=>familyCredits({...input,registeredBaseAmount:null}),/Registered spouse/);
});
test('Immigrantinteraction and unverified registered/earned/allowance facts reject the clean38route',()=>{const b={...p,assessment:'combined',spouseRoute:'working'};for(const k of ['registeredVerified','earnedVerified','childAllowanceVerified','noImmigrantInteractionVerified'])assert.throws(()=>familyCredits({...b,[k]:false}));});
test('Helper39uses24hours in every week and9months, not averages or stacked38credits',()=>{const b={...p,assessment:'combined',spouseRoute:'helping'};assert.equal(familyCredits(b).nominal,4356);assert.equal(familyCredits({...b,childAllowance:true}).nominal,5082);assert.equal(familyCredits({...b,add37:true}).nominal,7260);for(const change of [{helperHours:23.99},{helperMonths:8}])assert.equal(familyCredits({...b,...change}).points,0);for(const change of [{helperHours:169},{helperMonths:8.5},{helperVerified:false}])assert.throws(()=>familyCredits({...b,...change}));assert.throws(()=>familyCredits({...b,spouseRoute:'working+helping'}));});
test('Separate assessment rejects38/39even with every qualification checked',()=>{for(const spouseRoute of ['working','helping'])assert.throws(()=>familyCredits({...p,spouseRoute}),/not credits/);});
test('Remarried former-spouse maintenance produces one component, distinct from childsupport or perpartner doubling',()=>{const b={...p,spouseRoute:'none',remarried:true};const r=familyCredits(b);assert.equal(r.points,1);assert.equal(r.nominal,2904);assert.equal(r.rows.length,1);for(const k of ['remarriageVerified','formerSpouseSupportVerified','courtDecisionVerified'])assert.throws(()=>familyCredits({...b,[k]:false}));});
test('Own youth point follows taxyear birthyear16/17; turns18doesnot receive prebirthday fractions',()=>{for(const year of [2025,2026])for(const age of [15,16,17,18,19]){const r=familyCredits({...p,year,assessment:'individual',spouseRoute:'none',youth:true,birthYear:year-age});assert.equal(r.points,[16,17].includes(age)?1:0);assert.equal(r.nominal,[16,17].includes(age)?2904:0);}assert.throws(()=>familyCredits({...p,spouseRoute:'none',youth:true}),/own unmarried/);});
test('Credit capacity is pooled once, zero-floored and never an assessed refund or point transfer',()=>{const r=familyCredits({...p,taxAvailable:1000});assert.equal(r.nominal,1452);assert.equal(r.creditUsed,1000);assert.equal(r.unusedCredit,452);assert.equal(r.taxRemaining,0);assert.equal(r.refund,null);assert.equal(r.usedCreditAllocation,null);assert.equal(r.automaticAssessmentChoice,false);});
test('Core source inputs are immutable and malformed/empty/unknown component requests are rejected',()=>{const snapshot=structuredClone(p),r=familyCredits(p);assert.deepEqual(p,snapshot);r.sourceInputs.qualifiedReason='none';assert.equal(p.qualifiedReason,'retirement');for(const change of [{year:2023},{year:2027},{scopeVerified:1},{recordsVerified:false},{allocationVerified:false},{assessment:'auto'},{spouseRoute:'none'},{taxAvailable:NaN},{taxAvailable:-1},{remarried:'yes'},{childAllowance:null},{assessment:'individual'}])assert.throws(()=>familyCredits({...p,...change}));});
test('Section41combines only the selected unmarried/married baskets into a single calendar',()=>{const r=marriageCalendar(calendar);assert.equal(r.unmarried.annualPoints,1.125);assert.equal(r.married.annualPoints,1.625);assert.equal(r.points,2.75);assert.equal(r.pointMonths,33);assert.equal(r.nominal,7986);assert.deepEqual(r.monthlyPoints,[...Array(6).fill(2.25),...Array(6).fill(3.25)]);assert.equal(r.automaticStatusClassification,false);});
test('Section41selected child/youth groups affect only their classified months',()=>{const r=marriageCalendar({...calendar,unmarried:{resident:2,travel:.25,children:2,youth:1},monthStates:[...Array(3).fill('unmarried'),...Array(9).fill('married')]});near(r.points,3.75);near(r.nominal,10890);});
test('Section41rejects registered/all-unmarried/all-married or unresolved months, not legal workmonthproration',()=>{for(const change of [{nonRegisteredVerified:false},{componentsVerified:false},{monthClassificationVerified:false},{scopeVerified:false},{monthStates:Array(12).fill('unmarried')},{monthStates:Array(12).fill('married')},{monthStates:Array(12).fill('worked')},{monthStates:Array(11).fill('married')},{unmarried:{resident:2.25,travel:.25,children:0,youth:0}},{marriedPoints:NaN}])assert.throws(()=>marriageCalendar({...calendar,...change}));const before=structuredClone(calendar),r=marriageCalendar(calendar);r.monthStates[0]='married';assert.deepEqual(calendar,before);});
test('64Bjoint choice uses inclusive25%ofpartner, not combined family income, and notice-year-minus-one',()=>{const b={year:2027,noticeYear:2026,selectedIncome:25000,otherIncome:100000,recordsVerified:true,incomeDefinitionVerified:true},r=registeredSpouseTrace(b);assert.equal(r.meetsArithmeticTest,true);assert.equal(r.threshold,25000);assert.equal(r.incomeEvidenceYear,2025);assert.equal(r.registeredSpouseDetermined,null);assert.equal(r.noticeSubmitted,false);assert.equal(r.deadline,null);assert.equal(registeredSpouseTrace({...b,selectedIncome:24999.99}).meetsArithmeticTest,false);assert.equal(registeredSpouseTrace({...b,year:2026,noticeYear:2024}).incomeEvidenceYear,2023);for(const change of [{noticeYear:2027},{year:2036},{incomeDefinitionVerified:false},{recordsVerified:false},{selectedIncome:-1}])assert.throws(()=>registeredSpouseTrace({...b,...change}));});
test('Distinct family preparation routes keep actual decisions, dates and elections undetermined',()=>{for(const route of ['registered','independent','shared','property','marriage','separation','rights']){const r=familyPreparation({route,recordsVerified:true});assert.ok(r.steps.length>=5);for(const k of ['registeredSpouseDetermined','assessmentChoice','legalDeadline'])assert.equal(r[k],null);assert.equal(r.submitted,false);}assert.match(familyPreparation({route:'property',recordsVerified:true}).steps.join(' '),/same original property/);assert.match(familyPreparation({route:'shared',recordsVerified:true}).steps.join(' '),/most activity/);assert.throws(()=>familyPreparation({route:'registered',recordsVerified:false}));});
test('Selected family nominalcredit integrates against actual annual pool instead of prior sourcecapacity',()=>{const r=annualLedger({...annual,familyInputs:{...p,taxAvailable:1000}});assert.equal(r.family.creditUsed,1000);assert.equal(r.familyNominal,1452);near(r.modeledTax,21754.2);near(r.estimatedBalance,1452);assert.equal(r.pointsNominal,6534);});
test('Combined family model, wrongyear and simultaneous stable/transition family modes are rejected by individual annualscope',()=>{for(const familyInputs of [{...p,assessment:'combined'},{...p,year:2025}])assert.throws(()=>annualLedger({...annual,familyInputs}));assert.throws(()=>annualLedger({...annual,familyInputs:p,marriageInputs:calendar}));});
test('Section41calendar joins annualpoints once, retains verified additions, and rejects missing sourcecalendarvalues',()=>{const c=marriageCalendar(calendar),r=annualLedger({...annual,monthlyPoints:c.monthlyPoints,marriageInputs:calendar});assert.equal(r.familyNominal,0);assert.equal(r.pointsNominal,7986);near(r.modeledTax,21754.2);const extra=annualLedger({...annual,monthlyPoints:c.monthlyPoints.map(v=>v+.5),marriageInputs:calendar});near(extra.pointsNominal,9438);assert.throws(()=>annualLedger({...annual,marriageInputs:calendar}));assert.throws(()=>annualLedger({...annual,monthlyPoints:c.monthlyPoints,marriageInputs:{...calendar,year:2025}}));});
test('2024 guide supports the selected spouse and youth components and the published working-spouse boundaries',()=>{
 const family={...p,year:2024};
 assert.equal(familyCredits(family).nominal,1452);
 assert.equal(familyCredits({...family,assessment:'combined'}).nominal,2904);
 for(const [childAllowance,threshold] of [[false,25410],[true,29040]]){
  const working={...family,assessment:'combined',spouseRoute:'working',childAllowance,otherSpouseEarned:threshold};
  assert.equal(familyCredits(working).rows[0].threshold,threshold);
  assert.equal(familyCredits(working).creditUsed,null);
  assert.equal(familyCredits({...working,otherSpouseEarned:threshold+1}).nominal,childAllowance?5808:5082);
  assert.equal(familyCredits({...working,spouseRoute:'helping'}).nominal,childAllowance?5082:4356);
 }
 assert.equal(familyCredits({...family,spouseRoute:'none',remarried:true}).nominal,2904);
 const youth={...family,assessment:'individual',spouseRoute:'none',youth:true};
 assert.equal(familyCredits({...youth,birthYear:2008}).nominal,2904);
 assert.equal(familyCredits({...youth,birthYear:2006}).nominal,0);
});
test('2024 annual ledger applies a same-year family credit or marriage calendar once',()=>{
 const base={...annual,year:2024},family={...p,year:2024,taxAvailable:1000};
 const familyResult=annualLedger({...base,familyInputs:family});
 assert.equal(familyResult.family.creditUsed,1000);
 assert.equal(familyResult.familyNominal,1452);
 near(familyResult.modeledTax,24196.2);

 const marriageInputs={...calendar,year:2024};
 const selected=marriageCalendar(marriageInputs);
 assert.equal(selected.pointMonths,33);
 assert.equal(selected.nominal,7986);
 const withMarriage={...base,monthlyPoints:selected.monthlyPoints,marriageInputs};
 const marriageResult=annualLedger(withMarriage);
 assert.equal(marriageResult.pointsNominal,7986);
 assert.equal(marriageResult.familyNominal,0);
 near(marriageResult.modeledTax,24196.2);
 assert.throws(()=>annualLedger({...withMarriage,year:2025}),/selected section 41 year/);
 assert.throws(()=>annualLedger({...base,year:2025,familyInputs:family}),/same-year/);
 assert.throws(()=>marriageCalendar({...marriageInputs,year:2023}),/2024 through 2026/);
});
test('Three official familyservicecards and Ordinance links are distinct and preserve historical/source nuance',()=>{assert.equal(FORMS.length,114);assert.deepEqual(filterForms(FORMS,{goal:'family'}).map(f=>f.id),['4435','4430','4440','101','106','135','1301']);assert.notEqual(SOURCES.familyRegistered.url,SOURCES.familyMarriage.url);assert.notEqual(SOURCES.familyMarriage.url,SOURCES.familySeparation.url);for(const k of ['37','38','39','40א','40ב','41','64ב','65','65א','66','66א','67'])assert.ok(SECTION_GUIDES[k].links.some(v=>v[1]==='year-end/family'));assert.ok(READING_PATHS.some(p=>p.id==='family-assessment'));});
test('New primary evidence keeps the exact captured bytes and honest bounded reading scopes',async()=>{for(const folder of ['family-credit','family-assessment']){const m=JSON.parse(await readFile(new URL(`../research/${folder}/sources.json`,import.meta.url),'utf8'));for(const d of m.documents||m.sources){const path=d.path||d.file;if(!path||!d.sha256)continue;const b=await readFile(new URL('../'+path,import.meta.url));assert.equal(b.length,d.bytes,path);assert.equal(createHash('sha256').update(b).digest('hex'),d.sha256,path);assert.ok(d.readScope);}}});
test('Refreshed family notes disclose the actual wording conflict without changing imported law',async()=>{assert.equal(Object.keys(FAMILY_GUIDE_UPDATES).length,12);const law=JSON.parse(await readFile(new URL('../dist/legal/ordinance.json',import.meta.url),'utf8'));assert.match(law.entries.find(e=>e.number==='38').text,/לא תיכלל הכנסתו של בן הזוג הרשום/);assert.match(EXPLANATIONS['38'].paragraphs.join(' '),/1992 Gazette and both captured law copies.*registered spouse/);assert.match(EXPLANATIONS['40ב'].paragraphs.join(' '),/turning 18 does not/);assert.match(EXPLANATIONS['66'].paragraphs.join(' '),/same original premarriage/);assert.match(EXPLANATIONS['66א'].paragraphs.join(' '),/not a universal initial/);});
test('Coverage links do not certify complete amendment, regulation or family assessment review',async()=>{const c=JSON.parse(await readFile(new URL('../research/ordinance/coverage-plan.json',import.meta.url),'utf8'));assert.equal(c.entries.filter(e=>e.familyReview).length,12);for(const e of c.entries){assert.equal(e.comprehensiveLegalReview,'pending');assert.equal(e.comprehensiveRegulationsReview,'pending');assert.equal(e.comprehensiveEffectiveDateReview,'pending');}});
