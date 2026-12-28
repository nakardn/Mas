import {incomeTax,RULES} from './tax.mjs';
import {youthCreditAge} from './youth-salary.mjs';
import {donationRelief,donationCarryBalances} from './donations.mjs';
import {pensionRelief} from './pension-relief.mjs';
import {careRelief} from './care-relief.mjs';
import {familyCredits,marriageCalendar} from './family-relief.mjs';
import {businessProfit,trainingDeduction,niDeduction} from './business-deductions.mjs';
import {microBusinessIncome} from './small-business.mjs';
import {studyCredit} from './study-credit.mjs';
import {periodCredits} from './period-credits.mjs';
import {localityCredit,localityCessationCredit,localityMoveCredit,shiftCredit} from './work-relief.mjs';
import {annualPassiveLedger,annualBankInterestRate} from './annual-passive.mjs';
import {domesticRental,foreignRental} from './rentals.mjs';
import {ordinaryRentalBands} from './rental-comparison.mjs';
import {capitalGainRate} from './capital-components.mjs';
import {annualShareLosses} from './capital-loss.mjs';
import {additionalTax} from './investments.mjs';

const fields=['taxable','insured','pension','withheld'];
const amount=(v,label)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${label}: enter an amount between 0 and 1,000,000,000.`);return v;};

export function nationalInsuranceReporting2025({kind, person, certifiedAmount, includedIn106=0, verified}={}) {
 if (verified!==true) throw new RangeError('Verify the benefit category and the amounts in the 2025 records.');
 if (!['employee','self-employed','exempt-pension'].includes(kind) || !['registered','other'].includes(person)) {
  throw new RangeError('Select the verified benefit category and taxpayer column.');
 }
 const gross = Math.round(amount(certifiedAmount,'Certified benefit amount')*100);
 const included = Math.round(amount(includedIn106,'Benefit already included in Form 106')*100);
 if (!gross || included>gross || (kind!=='employee' && included!==0)) {
  throw new RangeError('Enter a positive certified amount and a valid Form 106 overlap for an employee benefit.');
 }
 const reportingAmount = (gross-included)/100;
 if (kind==='exempt-pension') return {route:kind,field:'209',reportingAmount};
 if (reportingAmount===0) return {route:'included-in-106',field:null,reportingAmount};
 const field = kind==='employee' ? (person==='registered'?'194':'196') : (person==='registered'?'250':'270');
 return {route:kind,field,reportingAmount};
}

export function nationalInsuranceBenefitSpread({kind, receiptYear, direction, gross, withheld, receiptDays, otherDays, verified}={}) {
 if (verified!==true) throw new RangeError('Verify the payment, withholding and paid days from the National Insurance certificate.');
 if (!['maternity','reserve'].includes(kind) || !['previous','next'].includes(direction) ||
     !Number.isInteger(receiptYear) || receiptYear<2024 || receiptYear>2026) {
  throw new RangeError('Select a supported benefit, receipt year and adjacent year.');
 }
 const otherYear=receiptYear+(direction==='previous'?-1:1);
 const yearDays=year=>(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
 if (!Number.isInteger(receiptDays) || receiptDays<(kind==='maternity'?1:0) || receiptDays>yearDays(receiptYear) ||
     !Number.isInteger(otherDays) || otherDays<1 || otherDays>yearDays(otherYear)) {
  throw new RangeError('Enter valid paid-day counts for both years. Maternity allowance must cover days in both years for this comparison.');
 }
 const grossAgorot=Math.round(amount(gross,'Certified gross benefit')*100);
 const withheldAgorot=Math.round(amount(withheld,'Certified income tax withheld')*100);
 if (!grossAgorot || withheldAgorot>grossAgorot) throw new RangeError('Use a positive gross benefit and withholding no greater than the benefit.');
 const base={receiptYear,otherYear,cash:{year:receiptYear,gross:grossAgorot/100,withheld:withheldAgorot/100}};
 if (kind==='reserve'&&direction==='next') return {...base,status:'review',rows:[]};
 const totalDays=receiptDays+otherDays;
 const otherGross=Math.round(grossAgorot*otherDays/totalDays),otherWithheld=Math.round(withheldAgorot*otherDays/totalDays);
 const rows=[{year:receiptYear,days:receiptDays,gross:(grossAgorot-otherGross)/100,withheld:(withheldAgorot-otherWithheld)/100},
  {year:otherYear,days:otherDays,gross:otherGross/100,withheld:otherWithheld/100}].sort((a,b)=>a.year-b.year);
 return {...base,status:'comparison',rows};
}
const same=(a,b)=>Math.abs(a-b)<1e-7;
const zero=()=>Object.fromEntries(fields.map(k=>[k,0]));
const totals=(v,label)=>Object.fromEntries(fields.map(k=>[k,amount(v?.[k],`${label} · ${k}`)]));

function reconcileAdditionalTaxCredit(input,surcharge,available){
 if(input==null)return null;
 if(input.verified!==true)throw new RangeError('Confirm the documented credit allocation for this year and these income and credit records.');
 if(surcharge.total<=0||available<=1e-7)throw new RangeError('Use this allocation only when additional tax and unused credits both remain.');
 const general=amount(input.general,'Credit applied to general additional tax');
 const capital=amount(input.capital,'Credit applied to capital-source additional tax');
 if(general>surcharge.generalTax+1e-7||capital>surcharge.capitalTax+1e-7||general+capital>available+1e-7){
  throw new RangeError('The recorded credit exceeds the selected tax layer or the total credit still available.');
 }
 return {general,capital,total:general+capital,generalAfter:Math.max(0,surcharge.generalTax-general),
  capitalAfter:Math.max(0,surcharge.capitalTax-capital),remaining:Math.max(0,available-general-capital)};
}
export function monthlyTaxablePay(cash,noncash,duesDeduction=0){
 if(duesDeduction>cash)throw new RangeError('The verified union-dues deduction exceeds the taxable cash entered for this month.');
 return cash+noncash-duesDeduction;
}
export function payerLedger(payers){
 if(!Array.isArray(payers)||!payers.length||payers.length>20)throw new RangeError('Enter between one and twenty payer records.');
 const keys=new Set(),rows=payers.map((p,i)=>{
  if(typeof p.key!=='string'||!/^payer-[1-9]\d{0,5}$/.test(p.key)||keys.has(p.key))throw new RangeError('Each payer needs a distinct local reference.');keys.add(p.key);
  if(!['annual','monthly','included'].includes(p.mode)||!['employment','other-earned','business','micro-business'].includes(p.classification))throw new RangeError('Choose the evidence mode and actual income classification.');
  const certificate=totals(p.certificate,`Payer ${i+1}`);
  if(p.mode==='included')return {key:p.key,mode:p.mode,classification:p.classification,certificate,coveredBy:p.coveredBy,included:false,totals:zero(),months:[],differences:zero()};
  if(p.recordsVerified!==true)throw new RangeError(`Verify payer ${i+1} income classification, year, certificate and combined employer-contribution treatment.`);
  let values=certificate,months=[];
  if(p.mode==='monthly'){
   if(!Array.isArray(p.months)||p.months.length!==12)throw new RangeError('Monthly detail needs all twelve calendar months, including zeros.');
   months=p.months.map((m,j)=>{
    const cash=amount(m.cash,`Month ${j+1} taxable cash`);
    const noncash=amount(m.noncash,`Month ${j+1} taxable noncash`);
    const duesDeduction=amount(m.duesDeduction??0,`Month ${j+1} verified union-dues deduction`);
    if(duesDeduction&&p.classification!=='employment')throw new RangeError('The monthly union-dues adjustment applies to employment records.');
    return {month:j+1,cash,noncash,duesDeduction,taxable:monthlyTaxablePay(cash,noncash,duesDeduction),...Object.fromEntries(fields.slice(1).map(k=>[k,amount(m[k],`Month ${j+1} ${k}`)]))};
   });
   values=Object.fromEntries(fields.map(k=>[k,months.reduce((s,m)=>s+m[k],0)]));
  }
  const differences=Object.fromEntries(fields.map(k=>[k,values[k]-certificate[k]]));
  const mismatches=fields.filter(k=>!same(values[k],certificate[k]));
  if(mismatches.length){
   const labels={taxable:'taxable income',insured:'insured income',pension:'payroll pension payments',withheld:'tax withheld'};
   const duesHint=mismatches.includes('taxable')&&months.some(m=>m.duesDeduction>0)
    ?' Check whether monthly taxable cash already reflects the union-dues deduction.'
    :'';
   throw new RangeError(`Payer ${i+1}: monthly detail differs from annual evidence for ${mismatches.map(k=>labels[k]).join(', ')}.${duesHint}`);
  }
  const reportedDues=p.classification==='employment'?amount(p.reportedDuesDeduction??0,'Verified annual union-dues deduction'):0;
  const monthlyDues=months.reduce((sum,m)=>sum+m.duesDeduction,0);
  if(values.insured>values.taxable+Math.max(reportedDues,monthlyDues)+1e-7){
   throw new RangeError('Insured income exceeds taxable salary plus the verified union-dues deduction. Check the separate Form 106 figures.');
  }
  if(p.classification!=='employment'&&(values.insured||values.pension))throw new RangeError('Own nonemployment pension contributions are separate from the payroll pension columns. Resolve the actual income/contribution classification first.');
  return {key:p.key,mode:p.mode,classification:p.classification,certificate,included:true,totals:values,months,differences,reportedDues,monthlyDues};
 });
 for(const r of rows.filter(r=>!r.included))if(!rows.some(v=>v.key===r.coveredBy&&v.included))throw new RangeError('An already-included record must point to a different, included payer. No chains or duplicate additions.');
 if(!rows.some(r=>r.included))throw new RangeError('Keep at least one included payer record.');
 const combined=Object.fromEntries(fields.map(k=>[k,rows.reduce((s,r)=>s+r.totals[k],0)]));
 const employment=rows.filter(r=>r.included&&r.classification==='employment').reduce((s,r)=>s+r.totals.taxable,0);
 const monthly=Array.from({length:12},(_,i)=>({month:i+1,...Object.fromEntries(fields.map(k=>[k,rows.reduce((s,r)=>s+(r.months[i]?.[k]||0),0)]))}));
 const business=rows.filter(r=>r.included&&['business','micro-business'].includes(r.classification)).reduce((s,r)=>s+r.totals.taxable,0),hasMicroBusiness=rows.some(r=>r.included&&r.classification==='micro-business'),hasOrdinaryBusiness=rows.some(r=>r.included&&r.classification==='business');
 if(hasMicroBusiness&&hasOrdinaryBusiness)throw new RangeError('Do not mix ordinary actual-expense and micro 30% business classifications for this taxpayer without resolving the actual annual route.');
 return {rows,...combined,employment,otherEarned:combined.taxable-employment,business,hasMicroBusiness,hasOrdinaryBusiness,monthly,unallocated:rows.filter(r=>r.included&&r.mode==='annual').reduce((s,r)=>s+r.totals.taxable,0),excluded:rows.filter(r=>!r.included).map(r=>({key:r.key,coveredBy:r.coveredBy,...r.certificate}))};
}

function capitalGainPlacement(gainInput,ordinaryIncome,otherSpecialIncome){
 const first=capitalGainRate({...gainInput,otherOrdinaryIncome:ordinaryIncome});
 const last=otherSpecialIncome?capitalGainRate({...gainInput,otherOrdinaryIncome:ordinaryIncome+otherSpecialIncome}):first;
 const orderingPending=last.taxComponent-first.taxComponent>1e-7;
 return {bands:first.bands,minimum:first.taxComponent,maximum:last.taxComponent,orderingPending,
  taxBeforeCredits:orderingPending?null:first.taxComponent};
}

function reconcileForm134(input,year,payers){
 if(!input)return null;
 if(year!==2025||input.year!==year||input.verified!==true){
  throw new RangeError('Verify the completed 2025 Form 134 and the matching annual employment records before applying its amounts.');
 }
 if(!payers.rows.some(row=>row.included&&row.classification==='employment')){
  throw new RangeError('Form 134 employment adjustments require at least one included employment payer.');
 }
 const certificateEmployment=amount(input.certificateEmployment,'Form 134 original employment total');
 if(!same(certificateEmployment,payers.employment)){
  throw new RangeError('The Form 134 original employment total must match the included employment records before the adjustment.');
 }
 const {wageAdjustment}=input;
 if(!Number.isFinite(wageAdjustment)||Math.abs(wageAdjustment)>1e9){
  throw new RangeError('Enter the signed Form 134 wage adjustment, including a minus sign for a reduction.');
 }
 const employeeDeduction=amount(input.employeeDeduction,'Form 134 employee income-protection deduction');
 const reportedEmployment=certificateEmployment+wageAdjustment;
 const netEmployment=reportedEmployment-employeeDeduction;
 if(netEmployment<0)throw new RangeError('The Form 134 adjustment and deduction exceed the original employment income.');
 return {year,certificateEmployment,wageAdjustment,employeeDeduction,reportedEmployment,netEmployment};
}

export function annualLedger(p){
 if(![2024,2025,2026].includes(p.year))throw new RangeError('Choose a tax year from 2024 through 2026.');
 for(const k of ['scopeVerified','pointsVerified','noDuplicateReliefVerified'])if(p[k]!==true)throw new RangeError('Verify the ordinary-earned-income scope, actual point entitlement and absence of duplicated relief.');
 const payers=payerLedger(p.payers);
 const form134=reconcileForm134(p.form134,p.year,payers);
 const employment=form134?.netEmployment??payers.employment;
 const incomeBeforePersonalDeductions=payers.taxable+(form134?.wageAdjustment??0);
 const employeeInsuranceDeduction=form134?.employeeDeduction??0;
 const passive=annualPassiveLedger({year:p.year,records:p.passiveRecords,scopeVerified:p.passiveScopeVerified,bankRefundPrincipal:p.bankRefundPrincipal});
 let rental=null;
 if(p.rentalInputs){
  const {year,gross,tenantRelief,qualifyingPaid,scopeVerified,tenantConditionsVerified,taxPaid}=p.rentalInputs;
  if(year!==p.year)throw new RangeError('Match the residential rent and any applied tax payment to the ledger year.');
  if(!(gross>0))throw new RangeError('Enter positive gross residential rent for the selected 10% route.');
  rental={...domesticRental({year,gross,tenantRelief,qualifyingPaid,scopeVerified,tenantConditionsVerified}),taxPaid:amount(taxPaid,'Verified rental income tax already applied to this year')};
 }
 const ordinaryRentalInput=p.ordinaryRentalInputs;
 let foreignRent=null;
 if(p.foreignRentalInputs){
  const {year,gross,depreciation,scopeVerified,taxPaid}=p.foreignRentalInputs;
  if(year!==p.year)throw new RangeError('Match the foreign rent and Israeli tax payment to the ledger year.');
  if(!(gross>0))throw new RangeError('Enter positive gross foreign rent for the selected 15% route.');
  foreignRent={...foreignRental({year,gross,depreciation,scopeVerified}),taxPaid:amount(taxPaid,'Verified Israeli tax applied to this foreign rent')};
 }
 const shareSaleInput=p.shareSaleInputs;
 const eligibleAmount=kind=>passive.rows.filter(row=>row.lossEligible&&row.kind===kind).reduce((sum,row)=>sum+row.income,0);
 const eligibleDividend=eligibleAmount('dividend-25'),eligibleInterest=eligibleAmount('security-interest-25');
 if((eligibleDividend>0||eligibleInterest>0)&&!(shareSaleInput?.lossInputs?.currentLoss>0))throw new RangeError('To offset the selected dividends or bond interest, enter available current-year securities losses in the share-sale section.');
 let shareLosses=null;
 let taxableShareGain=0,shareSaleWithheld=0;
 if(shareSaleInput){
  const {year,taxableRealGain,withheld,scopeVerified,age60}=shareSaleInput;
  if(year!==p.year||scopeVerified!==true||typeof age60!=='boolean')throw new RangeError('Verify the listed-share route, age, taxable gain and withholding for this ledger year.');
  taxableShareGain=amount(taxableRealGain,'Verified taxable real gain from listed shares');
  if(shareSaleInput.lossInputs){
   shareLosses=annualShareLosses({...shareSaleInput.lossInputs,year,realGain:taxableShareGain,eligibleDividend,eligibleInterest});
   taxableShareGain=shareLosses.taxableRealGain;
  }
  shareSaleWithheld=amount(withheld,'Verified available withholding on share sales');
  if(!age60&&p.passiveAge60Bands===true)throw new RangeError('Use the same age-60 status for share sales and interest in this tax year.');
 }
 let ordinaryRentalBase=0,ordinaryRentalTaxPaid=0;
 if(ordinaryRentalInput){
  const {year,base,scopeVerified,taxPaid,age60}=ordinaryRentalInput;
  if(year!==p.year||scopeVerified!==true||typeof age60!=='boolean')throw new RangeError('Verify ordinary residential rent, taxable base, attribution, age and payments for this ledger year.');
  if(!age60&&p.passiveAge60Bands===true)throw new RangeError('Use the same age-60 status for rental income and interest in this tax year.');
  if(shareSaleInput&&shareSaleInput.age60!==age60)throw new RangeError('Use the same age-60 status for rental income and share sales in this tax year.');
  ordinaryRentalBase=amount(base,'Verified ordinary taxable residential rent');
  ordinaryRentalTaxPaid=amount(taxPaid,'Verified ordinary rental tax already applied to this year');
 }
 if((passive.income>0||rental?.base>0||foreignRent?.base>0||ordinaryRentalBase>0||taxableShareGain>0)&&p.pensionMode==='selected')throw new RangeError('The detailed pension worksheet needs a separate review of qualifying income and deduction allocation when investment income is included. The standard insured-payroll component uses employment records only.');
 if(!Array.isArray(p.monthlyPoints)||p.monthlyPoints.length!==12||p.monthlyPoints.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0||v>50))throw new RangeError('Enter twelve independently established monthly point-equivalent amounts from 0 to 50.');
 const pointMonths=p.monthlyPoints.reduce((a,b)=>a+b,0),pointsNominal=pointMonths*242;
 const rentalCreditProfile=ordinaryRentalInput?.basicCreditProfile??'unconfirmed';
 const rentalBasicPoints={'unconfirmed':0,'resident':2.25,'resident-woman':2.75};
 if(!Object.hasOwn(rentalBasicPoints,rentalCreditProfile))throw new RangeError('Choose a supported basic credit profile for ordinary rent.');
 const basicPointsForRent=rentalBasicPoints[rentalCreditProfile];
 if(p.monthlyPoints.some(points=>points<basicPointsForRent))throw new RangeError('Include the confirmed basic points in every month of the annual point calendar. Do not add them a second time.');
 let study=null;
 if(p.studyInputs){
  if(p.studyInputs.year!==p.year)throw new RangeError('Load study credits for the same tax year as the annual ledger.');
  study=studyCredit(p.studyInputs);
  if(study.points===0)throw new RangeError('The selected study calendar has no credit in this tax year.');
 }
 const studyNominal=study?.annualNominal??0;
 let periods=null;
 if(p.periodInputs){
  if(p.periodInputs.year!==p.year)throw new RangeError('Load arrival or discharge credits for the same tax year as the annual ledger.');
  periods=periodCredits({...p.periodInputs,annualSalary:null});
  if(periods.pointMonths===0)throw new RangeError('The selected arrival or discharge calendar has no credit in this tax year.');
 }
 const periodNominal=periods?.nominalCredit??0;
 let youth=null;
 if(p.youthBirthYear!=null){
  const ageReached=youthCreditAge(p.year,p.youthBirthYear);
  if(ageReached!==16&&ageReached!==17)throw new RangeError('The youth credit applies in the year the worker turns 16 or 17. Check the birth year or clear it.');
  if(p.marriageInputs)throw new RangeError('Review the youth point alongside the section 41 marriage calendar before entering it. Use the calendar for any youth amount already included there.');
  youth={ageReached,points:1,nominalCredit:12*RULES.point};
 }
 let businessSource=null,microSource=null,training=null,ni=null,trainingAmount=0,niAmount=0,niAddition=0;
 if(p.businessSource&&p.microSource)throw new RangeError('Select one actual business-income route, rather than both ordinary expenses and micro 30%.');
 if(p.businessSource){businessSource=businessProfit(p.businessSource.inputs);const row=payers.rows.find(r=>r.key===p.businessSource.payerKey&&r.included&&r.classification==='business');if(businessSource.year!==p.year||!businessSource.annualImportEligible||!row||!same(row.totals.taxable,businessSource.taxProfit)||!same(row.totals.withheld,businessSource.withheld))throw new RangeError('Rebuild/reload the same-year ordinary business workpaper and reconcile the selected business record exactly.');}
 if(p.microSource){microSource=microBusinessIncome(p.microSource.inputs);const row=payers.rows.find(r=>r.key===p.microSource.payerKey&&r.included&&r.classification==='micro-business'),benefit=payers.rows.find(r=>r.key===p.microSource.benefitPayerKey&&r.included&&r.classification==='other-earned');if(microSource.year!==p.year||microSource.boundaryReview||!row||!same(row.totals.taxable,microSource.businessComponent)||(microSource.directBenefits>0&&(!benefit||!same(benefit.totals.taxable,microSource.directBenefits))))throw new RangeError('Rebuild/reload the supported same-year micro component. Direct NI benefits must match their own included other-earned record; compensation equality remains under review.');}
 if(p.niInputs){ni=niDeduction(p.niInputs);if(ni.year!==p.year||!ni.annualImportEligible)throw new RangeError('Load a same-year National Insurance worksheet whose deduction and refund treatment are supported.');if(payers.hasMicroBusiness&&ni.route!=='micro')throw new RangeError('The micro route displaces section 47A. Do not add an ordinary NI deduction.');if(!payers.hasMicroBusiness&&ni.route==='micro')throw new RangeError('Reconcile the actual micro classification before loading its NI treatment.');niAmount=ni.deduction;niAddition=ni.incomeAddition;if(niAddition>0&&p.niGainScopeVerified!==true)throw new RangeError('Verify the NI excess-refund gain’s ordinary personal-exertion classification and that it is not already in any payer income.');}
 if(p.trainingInputs){training=trainingDeduction(p.trainingInputs);if(training.year!==p.year||training.regime!==(payers.hasMicroBusiness?'micro':'ordinary')||training.businessBase>payers.business+niAddition+1e-7)throw new RangeError('Match the training ledger year, actual ordinary/micro route and independently established business-income base.');trainingAmount=training.deduction;}
 const pensionOther=payers.otherEarned+niAddition-trainingAmount;let pensionBusiness=payers.business+niAddition-trainingAmount;
 let deduction=0,pensionNominal=0,pension=null;
 if(!['none','standard','selected'].includes(p.pensionMode))throw new RangeError('Choose one pension method.');
 if(form134&&p.pensionMode!=='none'&&payers.insured>employment+1e-7){
  throw new RangeError('The Form 134 change leaves less net employment income than reported insured pay. Review the actual pension-credit bases before combining the worksheets.');
 }
 if(p.pensionMode==='standard'){
  const qualifyingInsured=payers.rows.filter(r=>r.included).reduce((sum,r)=>sum+Math.min(r.totals.taxable,r.totals.insured),0);
  const eligible=Math.min(payers.pension,.07*qualifyingInsured,8148);pension={method:'Standard insured-payroll component only',qualifyingInsured,eligible,credit:eligible*.35,completeEntitlement:false};pensionNominal=pension.credit;
 }
 if(p.pensionMode==='selected'){
  if(payers.rows.some(r=>r.included&&r.totals.insured>r.totals.taxable+1e-7)){
   throw new RangeError('The selected pension worksheet needs a separate review when certified insured pay exceeds taxable pay after union dues.');
  }
  const s=p.pensionInputs;
  // A deemed NI refund gain is not automatically assigned to every special
  // pension business-credit base. Its actual treatment is separately verified.
  if(niAddition>0&&p.niGainScopeVerified===true&&s)pensionBusiness=s.business;
  if(!s||s.year!==p.year||!same(s.wage,employment)||!same(s.other,pensionOther)||!same(s.business,pensionBusiness)||!same(s.insured,payers.insured)||!same(s.payroll,payers.pension))throw new RangeError(`Pension bases differ under this limited scope: employment ${employment}, qualifying other ${pensionOther}, business ${pensionBusiness}, insured ${payers.insured}, payroll ${payers.pension}, year ${p.year}. Verify actual definitions and records after training/before47–47A; do not change evidence merely to fit.`);
  pension=pensionRelief({...s,annualSalary:false});deduction=pension.deduction;pensionNominal=pension.credit;
  if(s.creditRegime==='privileged'&&s.creditBasis==='income'&&s.allocationMode!=='none'&&!same(pension.postUninsured,Math.max(0,incomeBeforePersonalDeductions+niAddition-trainingAmount-payers.insured-deduction-niAmount-employeeInsuranceDeduction)))throw new RangeError('Reconcile the privileged post-deduction uninsured credit base after actual 47 and 47A deductions; the old salary-only derivation cannot ignore another deduction.');
 }
 const beforeNI=incomeBeforePersonalDeductions+niAddition-trainingAmount-deduction-employeeInsuranceDeduction;
 if(ni&&niAmount>0&&ni.incomeCap>(ni.route==='nonwage'?Math.min(Math.max(0,pensionOther),beforeNI):beforeNI)+1e-7)throw new RangeError('The verified NI income cap exceeds the remaining supported income. Establish the actual nonwage/pension allocation; it is not inferred here.');
 const totalDeductions=trainingAmount+deduction+niAmount+employeeInsuranceDeduction;
 const earnedTaxableIncome=incomeBeforePersonalDeductions+niAddition-totalDeductions;
 if(earnedTaxableIncome<0)throw new RangeError('Reconcile the actual personal deductions and income allocation before calculating a negative taxable base.');
 const ordinaryRental=ordinaryRentalInput?{
  year:p.year,base:ordinaryRentalBase,taxPaid:ordinaryRentalTaxPaid,age60:ordinaryRentalInput.age60,
  ...ordinaryRentalBands({year:p.year,earned:earnedTaxableIncome,passive:ordinaryRentalBase,age60:ordinaryRentalInput.age60})
 }:null;
 const hasInterest=passive.rows.some(row=>row.income>0&&!row.kind.startsWith('dividend-'));
 const useAge60Bands=p.passiveAge60Bands===true||((ordinaryRental?.age60===true||shareSaleInput?.age60===true)&&hasInterest);
 const flatRentalBase=(rental?.base??0)+(foreignRent?.base??0);
 const dividendLossOffset=shareLosses?.dividendOffset??0;
 const securityInterestLossOffset=shareLosses?.securityInterestOffset??0;
 const investmentLossOffset=dividendLossOffset+securityInterestLossOffset;
 const passiveTaxable=passive.income-investmentLossOffset;
 const bankInterestRate=annualBankInterestRate({year:p.year,passive,earnedTaxableIncome,ordinaryRentalBase,otherRateIncome:flatRentalBase+taxableShareGain,dividendLossOffset,securityInterestLossOffset,useAge60Bands});
 let shareSales=null,sharedCappedInvestment=null;
 if(shareSaleInput){
  const ordinaryIncome=earnedTaxableIncome+ordinaryRentalBase;
  const gainInput={year:p.year,taxableRealGain:taxableShareGain,age60:shareSaleInput.age60,ceiling:.25};
  const otherSpecialIncome=passiveTaxable+flatRentalBase;
  shareSales={...gainInput,withheld:shareSaleWithheld,losses:shareLosses,...capitalGainPlacement(gainInput,ordinaryIncome,otherSpecialIncome)};
  const indexedInterest=bankInterestRate?.indexed?.interest??0;
  if(shareSaleInput.age60&&taxableShareGain>0&&indexedInterest>0){
   // Both components have the same capped marginal rates. Swapping them
   // changes the split, but only other income can change their combined tax.
   const sharedIncome=taxableShareGain+indexedInterest;
   const others=otherSpecialIncome-indexedInterest;
   sharedCappedInvestment={taxableShareGain,indexedInterest,sharedIncome,
    ...capitalGainPlacement({...gainInput,taxableRealGain:sharedIncome},ordinaryIncome,others)};
  }
 }
 const passiveTaxBeforeCredits=bankInterestRate ? bankInterestRate.taxBeforeCredits : passive.baseTax-investmentLossOffset*.25;
 const investmentRatePending=sharedCappedInvestment
  ? sharedCappedInvestment.orderingPending||bankInterestRate.unindexed?.rateReview===true
  : bankInterestRate?.reviewPending===true||shareSales?.orderingPending===true;
 const investmentTaxBeforeCredits=investmentRatePending?null:sharedCappedInvestment
  ? sharedCappedInvestment.taxBeforeCredits+bankInterestRate.dividendTax+(bankInterestRate.unindexed?.ceilingTax??0)
  : passiveTaxBeforeCredits+(shareSales?.taxBeforeCredits??0);
 const capitalTaxable=passiveTaxable+flatRentalBase+ordinaryRentalBase+taxableShareGain;
 const taxableIncome=earnedTaxableIncome+capitalTaxable;
 const tax=incomeTax({year:p.year,income:earnedTaxableIncome,periods:12,points:0,pensionCredit:false});
 const surcharge=additionalTax({year:p.year,totalTaxable:taxableIncome,capitalTaxable});
 let care=null,careNominal=0;
 if(p.careInputs){
  if(p.careInputs.year!==p.year||!same(p.careInputs.taxableIncome,taxableIncome))throw new RangeError('Rebuild the care worksheet using this year and taxable income after the selected pension deduction, then load it again.');
  // Retain its verified eligibility and nominal formula, not its separate capacity allocation.
  care=careRelief(p.careInputs);careNominal=care.totalNominal;
 }
 let family=null,marriage=null,familyNominal=0;
 if(p.familyInputs&&p.marriageInputs)throw new RangeError('Stable-status family credits and a part-year marriage calendar require different assessment scopes. Resolve and select one family mode.');
 if(p.familyInputs){
  family=familyCredits(p.familyInputs);
  if(family.year!==p.year||!family.annualImportEligible)throw new RangeError('Load same-year independently allocated individual/separate family components. Combined-family assessment and unresolved bases need their own workflow.');
  if(youth&&family.rows.some(row=>row.section==='40B'))throw new RangeError('The linked family worksheet already checks the youth point. Use one youth-credit entry.');
  familyNominal=family.nominal;
 }
 if(p.marriageInputs){marriage=marriageCalendar(p.marriageInputs);if(marriage.year!==p.year||p.monthlyPoints.some((v,i)=>v+1e-7<marriage.monthlyPoints[i]))throw new RangeError('The selected section 41 year/calendar must be represented in the annual points. Rebuild the source and review any independently established additional points.');}
 let shift=null;
 if(p.shiftSource){
  const {payerKey,inputs}=p.shiftSource;
  const payer=payers.rows.find(row=>row.included&&row.classification==='employment'&&row.key===payerKey);
  shift=shiftCredit(inputs);
  if(shift.year!==p.year||!payer||!same(shift.totalEmployerIncome,payer.totals.taxable))throw new RangeError('Match the shift worksheet to an included employment payer with the same tax year and annual income.');
 }
 let locality=null;
 if(p.localityInputs){
  if(p.localityInputs.cessationYear!==undefined)locality=localityCessationCredit(p.localityInputs);
  else if(p.localityInputs.periods)locality=localityMoveCredit(p.localityInputs);
  else locality=localityCredit(p.localityInputs);
  if(locality.year!==p.year||locality.eligibleIncome>earnedTaxableIncome+1e-7)throw new RangeError('Match the locality worksheet to this tax year and keep its eligible earned income within annual earned taxable income after deductions.');
  if(shift&&p.workCreditsCoordinated!==true)throw new RangeError('Verify the remaining tax capacity for the locality and shift credits together before applying both.');
 }
 const gifts=amount(p.donations,'Qualifying current-year cash donations');
 if(gifts>0&&p.donationsVerified!==true)throw new RangeError('Verify current-year section 46 cash gifts and approval without duplicate payroll relief.');
 const d=donationRelief({year:p.year,donations:gifts,taxableIncome,taxAvailable:0});
 if(p.donationBalances!==undefined&&!Array.isArray(p.donationBalances))throw new RangeError('Prior donation balances must be an array.');
 const carryEnabled=p.donationCarryEnabled===true||(p.donationBalances?.length??0)>0;
 let carry=null;
 if(carryEnabled){
  if(p.donationBalancesVerified!==true)throw new RangeError('Verify actual remaining excess-donation principal, original years, earlier use and the assessment before loading prior balances.');
  const {creditUsed,unusedCredit,...principal}=donationCarryBalances({year:p.year,balances:p.donationBalances,donations:gifts,taxableIncome,taxAvailable:0});
  carry=principal;
 }
 const donations={donations:gifts,qualifies:d.qualifies,boundaryReview:d.boundaryReview,ceiling:d.ceiling,eligible:carry?carry.priorBase+carry.currentBase:d.eligibleDonations,excess:carry?carry.currentAboveUnusedCeiling:d.excessDonations,creditPotential:carry?carry.creditPotential:d.creditPotential,firstCarryYear:d.firstCarryYear,lastCarryYear:d.lastCarryYear,carry};
 const nominalCredits=pointsNominal+studyNominal+periodNominal+(youth?.nominalCredit??0)+pensionNominal+careNominal+familyNominal+(shift?.used??0)+(locality?.used??0)+donations.creditPotential;
 const creditsUsedAgainstBands=Math.min(tax.beforeCredits,nominalCredits),unusedAgainstBands=Math.max(0,nominalCredits-tax.beforeCredits);
 // Only basic points left after charging them first to earned tax are guaranteed
 // to remain available for rent irrespective of how the earned credits are ordered.
 const basicCreditForRent=basicPointsForRent*12*242;
 const rentTaxBeforeCredits=ordinaryRental?.rentalTax??0;
 const minimumRentCredit=Math.min(rentTaxBeforeCredits,Math.max(0,basicCreditForRent-tax.beforeCredits));
 const remainingUnallocatedCredit=Math.max(0,unusedAgainstBands-minimumRentCredit);
 const additionalTaxCredit=reconcileAdditionalTaxCredit(p.additionalTaxCredit,surcharge,remainingUnallocatedCredit);
 const unallocatedCreditAfterSurtax=additionalTaxCredit?.remaining??remainingUnallocatedCredit;
 const additionalTaxCoordinationPending=surcharge.total>0&&remainingUnallocatedCredit>1e-7&&!additionalTaxCredit;
 const passiveCreditCoordinationPending=passiveTaxable>0&&unallocatedCreditAfterSurtax>1e-7;
 const shareCreditCoordinationPending=taxableShareGain>0&&unallocatedCreditAfterSurtax>1e-7;
 const shareLossCoordinationPending=shareLosses?.unusedCurrentLoss>1e-7&&passive.rows.some(row=>
  (row.kind.startsWith('dividend-')||row.kind==='security-interest-25')&&!row.lossEligible&&row.income>0);
 const ordinaryRentalCreditPending=rentTaxBeforeCredits-minimumRentCredit>1e-7&&unallocatedCreditAfterSurtax>1e-7;
 const ordinaryRentalBasicCredit=ordinaryRental?{
  profile:rentalCreditProfile,points:basicPointsForRent,nominal:basicCreditForRent,usedAgainstRent:minimumRentCredit
 }:null;
 const reviewPending=additionalTaxCoordinationPending||passiveCreditCoordinationPending||shareCreditCoordinationPending||shareLossCoordinationPending||ordinaryRentalCreditPending||investmentRatePending||d.boundaryReview;
 const ordinaryTaxAfterCredits=tax.beforeCredits-creditsUsedAgainstBands;
 if(youth){
  const taxAfterOtherCredits=Math.max(0,tax.beforeCredits-(nominalCredits-youth.nominalCredit));
  youth.ordinaryTaxReduction=Math.round((taxAfterOtherCredits-ordinaryTaxAfterCredits)*100)/100;
 }
 const flatRentalTax=(rental?.routeTax??0)+(foreignRent?.routeTax??0);
 const surchargeAfterCredits=additionalTaxCredit?additionalTaxCredit.generalAfter+additionalTaxCredit.capitalAfter:surcharge.total;
 const modeledTax=reviewPending?null:ordinaryTaxAfterCredits+investmentTaxBeforeCredits+flatRentalTax+rentTaxBeforeCredits-minimumRentCredit+surchargeAfterCredits;
 const withheld=payers.withheld+passive.availableWithholding+shareSaleWithheld;
 const rentalTaxPaid=(rental?.taxPaid??0)+(foreignRent?.taxPaid??0)+ordinaryRentalTaxPaid;
 const taxPayments=withheld+rentalTaxPaid;
 return {year:p.year,planning:p.year===2026,payers,form134,passive,passiveTaxable,dividendLossOffset,securityInterestLossOffset,shareSales,sharedCappedInvestment,investmentTaxBeforeCredits,rental,foreignRent,ordinaryRental,ordinaryRentalBasicCredit,rentalTaxPaid,bankInterestRate,passiveTaxBeforeCredits,earnedTaxableIncome,businessSource,microSource,training,ni,trainingDeduction:trainingAmount,niDeduction:niAmount,niIncomeAddition:niAddition,totalDeductions,pensionQualifyingOther:pensionOther,pensionQualifyingBusiness:pensionBusiness,monthlyPoints:[...p.monthlyPoints],pointMonths,annualEquivalentPoints:pointMonths/12,pointsNominal,study,studyNominal,periods,periodNominal,youth,pensionMode:p.pensionMode,pension,deduction,taxableIncome,bands:tax.bands,beforeCredits:tax.beforeCredits,additionalTax:surcharge.generalTax,capitalAdditionalTax:surcharge.capitalTax,surcharge,care,careNominal,family,marriage,familyNominal,pensionNominal,shift,locality,donations,nominalCredits,creditsUsedAgainstBands,unusedAgainstBands,remainingUnallocatedCredit,unallocatedCreditAfterSurtax,additionalTaxCredit,surchargeAfterCredits,ordinaryTaxAfterCredits,additionalTaxCoordinationPending,passiveCreditCoordinationPending,shareCreditCoordinationPending,shareLossCoordinationPending,ordinaryRentalCreditPending,reviewPending,modeledTax,withheld,taxPayments,estimatedBalance:modeledTax===null?null:taxPayments-modeledTax,usedCreditAllocation:null,unusedCreditCarryForward:false,assessedRefund:null,completeAssessment:false};
}

export function annualPrizeBaseline(result) {
  if (!result || result.reviewPending || !Number.isFinite(result.modeledTax)) return null;
  const {totalTaxable,capitalTaxable} = result.surcharge;
  return Object.freeze({year:result.year,total:totalTaxable,capital:result.year>=2025?capitalTaxable:0});
}
