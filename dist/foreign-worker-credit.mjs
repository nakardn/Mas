import {incomeTaxRoundedToAgorot,earnedSurchargeThreshold} from './tax.mjs';
const regulations=[
 {title:'2014 regulations · Gazette7430,p14 · third-party reproduction',url:'./legal/evidence/followup-worker-regulations2014.pdf#page=1'},
 {title:'2017 amendment · Gazette7754,p472 · third-party reproduction',url:'./legal/evidence/followup-worker-amend2017.pdf#page=1'},
 {title:'2018 amendment · Gazette8059,p2656 · third-party reproduction · proration from2019',url:'./legal/evidence/followup-worker-amend2018.pdf#page=1'}
];
const transitionGuide={title:'Tax Authority Instruction 3/2020 · 2017–2019 transition',url:'https://www.gov.il/BlobFolder/policy/3-2020-income-tax-inst-/he/Policy_IncomeTaxInst_hor-03-2020.pdf#page=8'};
const committeeReview={title:'Knesset committee discussion · 13 July 2026',url:'https://main.knesset.gov.il/News/PressReleases/Pages/press13072026b.aspx'};
export const WORKER_CREDIT_YEARS={
 2015:{annualPointValue:2616,otherQuarterPoints:0,guide:{title:'Tax Authority 2015 payroll booklet · bands and original worker-credit rules',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_luah_ezer_2015.pdf'},workerGuide:{title:'Tax Authority 2015 annual guide · annual point value',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da_2015.pdf'}},
 2016:{annualPointValue:2592,otherQuarterPoints:0,guide:{title:'Tax Authority 2016 payroll booklet · bands and point value',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/en/generalInformation_income-tax-monthly-deductions-booklet_luah_ezer_2016_acc.pdf'}},
 2017:{annualPointValue:2580,otherQuarterPoints:2,guide:{title:'Tax Authority 2017 payroll booklet · bands, point value and temporary half point',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_luah_ezer_2017_acc.pdf'},workerGuide:transitionGuide},
 2018:{annualPointValue:2592,guide:{title:'Tax Authority 2018 payroll booklet · bands, point value and one-point amendment',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_luah_azer_hodshi_2018_acc.pdf'},workerGuide:transitionGuide},
 2019:{annualPointValue:2616,guide:{title:'Tax Authority 2019 annual payroll booklet · tax bands and point value',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/he/luah_nikuim_shnati_2019_acc.pdf#page=9'}},
 2020:{annualPointValue:2628,guide:{title:'Tax Authority 2020 payroll booklet · tax bands and point value',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/he/itc_auxiliary-board-for-calculation-Income-tax-2020.pdf'}},
 2021:{annualPointValue:2616,guide:{title:'Tax Authority 2021 payroll booklet · tax bands and point value',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/he/generalInformation_income-tax-yearly-deductions-booklet_yearly-deductions-booklet-2021.pdf'},workerGuide:{title:'Tax Authority 2021 annual guide · foreign-worker credits',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_IncomeTax_da2021.pdf'}},
 2022:{annualPointValue:2676,guide:{title:'Tax Authority 2022 payroll booklet · tax bands and point value',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/he/generalInformation_income-tax-yearly-deductions-booklet_yearly-deductions-booklet-2022.pdf'},workerGuide:{title:'Tax Authority 2022 annual guide · foreign-worker credits',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2022.pdf'}},
 2023:{annualPointValue:2820,guide:{title:'Tax Authority 2023 payroll booklet · tax bands and point value',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/he/generalInformation_income-tax-yearly-deductions-booklet_yearly-deductions-booklet-2023.pdf'}},
 2024:{annualPointValue:2904,guide:{title:'Tax Authority 2024 guide · point value (PDF63) and worker credits (PDF94)',url:'./legal/evidence/followup-costs-registryguide2024.pdf#page=94'}},
 2025:{annualPointValue:2904,guide:{title:'Tax Authority 2025 guide · point value (PDF17) and worker credits (PDF97)',url:'./legal/evidence/deposit-annual2025.pdf#page=97'}},
 2026:{annualPointValue:2904,documentedOnly:true,guide:{title:'Tax Authority 2026 payroll booklet · tax bands and point value',url:'./legal/evidence/deposit-payroll2026.pdf#page=12'},workerGuide:committeeReview}
};
export function workerCreditSources(year){
 const {guide,workerGuide}=WORKER_CREDIT_YEARS[year];
 return workerGuide ? [guide,workerGuide,...regulations] : [guide,...regulations];
}
export function workerEmploymentIncomeLimit(year){
 return earnedSurchargeThreshold(year,12);
}
export const WORKER_FACTS={definition:'Foreign-worker definition and actual B/1 visa/licence established',lawful:'Lawful stay and employment established for the selected months',exclusions:'Foreign-expert and guest-lecturer exclusions reviewed',category:'Actual regulatory category established; nursing permit and 3א(ב) extension where relevant',months:'Qualifying stay months independently reconciled, with no duplicated month or category change',income:'Relevant section 2(1)/(2) income and remaining tax capacity reconciled after other credits',half:'Section 36A half-point position independently established'};
export const WORKER_MONTH_CATEGORIES=[
 ['none','Confirmed zero',0],
 ['other','Other lawful work · 1 point',4],
 ['other-half','Other lawful work with §36א · 1.5 points',6],
 ['nursing','Lawful nursing work · 2.25 points',9],
 ['nursing-half','Lawful nursing work with §36א · 2.75 points',11],
];
const workerCategoryQuarters=new Map(WORKER_MONTH_CATEGORIES.map(([key,,quarters])=>[key,quarters]));
export const WORKER_PAYROLL_SOURCES=[
 {title:'Tax Authority · Form 106 salary and withholding certificate',url:'https://www.gov.il/en/service/itc-106'},
 {title:'Ministry of Labor · Home-care pay split with a nursing agency',url:'https://www.gov.il/he/pages/forgein-nursing?chapterIndex=3'},
 {title:'Tax Authority · Current-year tax coordination',url:'https://www.gov.il/en/service/tax-coordination-online'},
 {title:'Tax Authority · Documents for a prior-year refund request',url:'https://www.gov.il/he/pages/tax-return-application-guide?chapterIndex=5'}
];
const noAward={eligibility:null,actualCredit:null,finalTax:null,refund:null,carryForward:null,officialSubmission:false};
function documentedPointUnits(value){
 if(typeof value!=='number'||!Number.isFinite(value)||value<0)throw new RangeError('Enter a nonnegative documented point amount.');
 const units=Math.round(value*10000);
 if(!Number.isSafeInteger(units)||units/10000!==value)throw new RangeError('Use no more than four decimal places for each documented point amount.');
 return units;
}

export function tallyWorkerPointMonths(months, blanksAreZero=false){
 if(!Array.isArray(months)||months.length!==12)throw new RangeError('Review the 12 months of the tax year.');
 let total=0,blankCount=0;
 for(const [index,entry] of months.entries()){
  if(entry===''){blankCount++;continue;}
  if(typeof entry!=='string'||!/^\d+(?:\.\d{1,4})?$/.test(entry))throw new RangeError(`Check the point amount for month ${index+1}.`);
  total+=documentedPointUnits(Number(entry));
  if(!Number.isSafeInteger(total))throw new RangeError('Check the documented total.');
 }
 if(blankCount===12)return {status:'empty'};
 if(blankCount&&blanksAreZero!==true)return {status:'unconfirmed-months',blankCount};
 return {status:'reference',pointMonths:total/10000};
}
function cents(v,label='remaining tax'){if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError('Enter '+label+' as an amount from ₪0 to ₪1 billion.');const [coefficient,exp='0']=v.toString().split(/[eE]/),[whole,fraction='']=coefficient.split('.'),n=BigInt(whole+fraction),shift=Number(exp)-fraction.length+2;if(shift>=0)return n*10n**BigInt(shift);const divisor=10n**BigInt(-shift);if(n%divisor)throw new RangeError('Use at most two decimal places for '+label+'.');return n/divisor;}

function resolveCapacity({year,taxCapacity, taxBeforeCredits, otherCreditsUsed, taxableEmploymentIncome}) {
 if(taxableEmploymentIncome!==undefined){
  cents(taxableEmploymentIncome,'annual taxable employment income');
  const limit=workerEmploymentIncomeLimit(year);
  if(taxableEmploymentIncome>limit)throw new RangeError('This employment illustration supports annual taxable pay up to ₪'+limit.toLocaleString('en-IL')+'. Review additional tax separately above that amount.');
  if(taxCapacity!==undefined||taxBeforeCredits!==undefined)throw new RangeError('Choose one method for entering the remaining tax.');
  taxBeforeCredits=incomeTaxRoundedToAgorot({year,income:taxableEmploymentIncome,periods:12});
  const taxCents=cents(taxBeforeCredits);
  const credits=cents(otherCreditsUsed,'other credits used');
  if(credits>taxCents)throw new RangeError('Other credits used cannot exceed the modeled tax before credits.');
  return {capacity:taxCents-credits,breakdown:{taxableEmploymentIncome,taxBeforeCredits,otherCreditsUsed}};
 }
 const usesBreakdown=taxBeforeCredits!==undefined||otherCreditsUsed!==undefined;
 if(!usesBreakdown)return {capacity:cents(taxCapacity),breakdown:null};
 if(taxCapacity!==undefined)throw new RangeError('Choose one method for entering the remaining tax.');
 const tax=cents(taxBeforeCredits,'tax before credits'), credits=cents(otherCreditsUsed,'other credits used');
 if(credits>tax)throw new RangeError('Other credits used cannot exceed the tax before credits. Enter the amount actually used.');
 return {capacity:tax-credits,breakdown:{taxBeforeCredits,otherCreditsUsed}};
}
export function foreignWorkerCredit(p={}){
 if(!Number.isInteger(p.year)||!Object.hasOwn(WORKER_CREDIT_YEARS,p.year))throw new RangeError('This component supports tax years 2015 through 2026.');
 const {annualPointValue,documentedOnly,otherQuarterPoints=4}=WORKER_CREDIT_YEARS[p.year];
 if(!['scenario','records'].includes(p.mode)||p.scopeVerified!==true)throw new RangeError('Confirm the selected tax year and distinguish supplied facts from illustration assumptions.');
 if(typeof p.evidence!=='string'||p.evidence.length>1000)throw new RangeError('Keep an evidence or assumption note of at most 1,000 characters.');
 const evidence=p.evidence.trim(),{capacity,breakdown}=resolveCapacity(p);
 if(documentedOnly){
  if(p.categoryMonths!==undefined)throw new RangeError('Use independently confirmed point amounts for 2026.');
  if(p.mode!=='records')throw new RangeError('Enter independently confirmed 2026 records for this calculation.');
  const pointMonths=p.pointMonths??null;
  const units=pointMonths===null?null:documentedPointUnits(pointMonths);
  // Apply the monthly point value, rounding only the final credit to agorot.
  const nominal=units===null||!evidence?null:(BigInt(units)*BigInt(annualPointValue*100/12)+5000n)/10000n;
  return creditResult(p,{pointMonths,taxCapacity:Number(capacity)/100,...breakdown,evidence},capacity,nominal,null,pointMonths===null?null:pointMonths/12);
 }
 const facts={};
 for(const k of Object.keys(WORKER_FACTS)){if(!['yes','no','unknown'].includes(p.facts?.[k]))throw new RangeError('Establish yes, no or unknown for '+k+'.');facts[k]=p.facts[k];}
 if(p.categoryMonths!==undefined){
  if(p.year<2019||p.mode!=='records')throw new RangeError('Use confirmed monthly categories for 2019 through 2025.');
  const months=p.categoryMonths;
  if(!Array.isArray(months)||months.length!==12)throw new RangeError('Review all 12 months.');
  if(months.some(key=>key!==''&&!workerCategoryQuarters.has(key)))throw new RangeError('Check the categories entered for the months.');
  const ready=!!evidence&&Object.values(facts).every(value=>value==='yes')&&months.every(key=>key!=='');
  const quarters=ready?months.reduce((sum,key)=>sum+workerCategoryQuarters.get(key),0):null;
  const pointMonths=quarters===null?null:quarters/4;
  const nominal=quarters===null?null:BigInt(quarters*annualPointValue)*100n/48n;
  return creditResult(p,{categoryMonths:[...months],pointMonths,taxCapacity:Number(capacity)/100,...breakdown,facts,evidence},capacity,nominal,null,pointMonths===null?null:pointMonths/12);
 }
 if(!['unknown','nursing','other'].includes(p.category)||!['unknown','with-half','without-half'].includes(p.half))throw new RangeError('Choose an established category and half-point position, or leave them unresolved.');
 if(!Number.isInteger(p.months)||p.months<0||p.months>12)throw new RangeError('Record a whole number of independently reconciled qualifying months from 0 to 12.');
 const ready=p.category!=='unknown'&&p.half!=='unknown'&&Object.values(facts).every(x=>x==='yes')&&!!evidence;
 const transitionReview=p.year>=2017&&p.year<2019&&p.category==='other'&&p.months!==12;
 const quarters=ready&&!transitionReview?(p.category==='nursing'?9:otherQuarterPoints)+(p.half==='with-half'?2:0):null;
 // Every supported point value divides into whole agorot per quarter-point month.
 const nominal=quarters===null?null:BigInt(quarters*p.months*annualPointValue)*100n/48n;
 const result=creditResult(p,{category:p.category,half:p.half,months:p.months,taxCapacity:Number(capacity)/100,...breakdown,facts,evidence},capacity,nominal,quarters===null?null:quarters/4,quarters===null?null:quarters*p.months/48);
 if(transitionReview)result.branch='pre-2019-part-year-review';
 return result;
}
function creditResult({year,mode},inputs,capacity,nominal,fullYearPoints,proratedPoints){
 const used=nominal===null?null:nominal<capacity?nominal:capacity;
 return {year,mode,inputs,branch:nominal===null?'conditions-unresolved':'conditional-credit-component',fullYearPoints,proratedPoints:nominal===null?null:proratedPoints,annualPointValue:WORKER_CREDIT_YEARS[year].annualPointValue,nominalCredit:nominal===null?null:Number(nominal)/100,usableCredit:used===null?null:Number(used)/100,unusedCredit:used===null?null:Number(nominal-used)/100,remainingPool:used===null?null:Number(capacity-used)/100,sources:workerCreditSources(year),...noAward};
}
const cell=v=>{let s=v===null?'Unresolved':typeof v==='object'?JSON.stringify(v):String(v);if(/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
export function workerCreditCSV(r){return '\uFEFF'+[['MAS · selected '+r.year+' foreign-worker credit','Conditional arithmetic; not an eligibility decision or refund'],['Tax year',r.year],['Mode',r.mode],...Object.entries(r.inputs),...['branch','fullYearPoints','proratedPoints','annualPointValue','nominalCredit','usableCredit','unusedCredit','remainingPool',...Object.keys(noAward)].map(k=>[k,r[k]]),['Scope','No automatic residence, immigration, permit, partial-month, category-change or unsupported-year law determination. No duplicated credit.'],['Checked','2026-11-14; comprehensive legal/regulatory/effective-date review pending'],...[...r.sources,...WORKER_PAYROLL_SOURCES].map(x=>[x.title,x.url])].map(row=>row.map(cell).join(',')).join('\r\n');}
