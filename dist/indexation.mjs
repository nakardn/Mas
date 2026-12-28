// Exact nonnegative rational arithmetic: no rounded display amount is reused as an indexation base.
export const ROUNDING_PROFILES=Object.freeze({
 income:{unit:120,order:1,title:'Income ceiling · annual amount',scope:'Established income ceiling within120A/120B; separate substantive amendments still apply.'},
 credit:{unit:12,order:2,title:'Credit-point value · annual amount',scope:'Annual value of one credit point; not a count of points or a monthly income threshold.'},
 allowance:{unit:1,order:3,title:'Allowance-point amount · נקודת קיצבה',scope:'Allowance point, distinct from an income-tax credit point.'},
 disabilityEarned:{unit:1200,order:4,title:'Order 4 disability exemption amount',scope:'Order retains9(5)(a)cross-reference. Establish the exact current amount/category and later amendments separately.'},
 disabilityOther:{unit:120,order:5,title:'Order 5 non-earned disability exemption amount',scope:'Order retains9(5)(b)cross-reference. No medical status, current category or exemption eligibility is decided.'},
 grant:{unit:10,order:6,title:'Retirement/death grant amount',scope:'Actual covered9(7A)/32(9)(a)(1)amount. Not the final exempt grant or a year-of-service multiplication.'},
 employee:{unit:12,order:7,title:'Employee concession under 9(20)',scope:'Actual covered concession amount; eligibility and current scope remain separate.'},
 qualifyingPension:{unit:10,order:8,title:'Qualifying-pension amount under 9A',scope:'Use the established statutory periodic amount, not an annual total substituted for a monthly ceiling.'},
 pensionExempt:{unit:1,order:9,title:'Pension exempt amount under 9A(b)',scope:'Actual adjusted exempt amount; no retirement-basket entitlement or automatic annual/monthly conversion.'},
 medical:{unit:120,order:10,title:'Care/medical-cost ceiling under 44(a)(1)',scope:'Actual statutory ceiling, not an inflation adjustment to actual care expenditure.'},
 pensionCredit:{unit:12,order:11,title:'Pension-credit amount under 45A(d)',scope:'Actual covered statutory amount; pension status and all contribution/percentage interactions remain separate.'},
 eligibleIncome:{unit:1200,order:12,title:'Eligible-income amount under 47',scope:'Actual eligible-income amount in the correct statutory units and category.'},
 nonfilingFine:{unit:10,order:13,title:'Order 13 nonfiling-fine amount',scope:'Rounding demonstration only. The actual188adjustment basis and procedure are separate; no120Bfreeze is inferred for a fine.'}
});
export const INDEXATION_SOURCES={law:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=118',rounding:'https://www.btl.gov.il/Laws1/03_0103_000064.pdf',payroll:'https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2026.pdf'};
export const INDEXATION_GROUPS=Object.freeze({
 'Income ceilings': [
  ['121','§121','Individual income tax bracket boundaries','The 2026 law separately widened specified brackets. For example, the annual 20% earned-income band ends at ₪228,000 in 2026.','freeze',10],
  ['121ב','§121ב','Additional tax threshold','The Tax Authority lists ₪721,560 a year as the 2026 additional-tax threshold. The rules for including a home sale in taxable income use a separate amount.','freeze',11]
 ],
 'Point values': [
  ['33א','§33א','Value of one credit point','§120ב(a) names the credit-point value directly. The Tax Authority lists ₪242 per month for 2026.','freeze',12],
  ['120ב','§120ב(b)','Allowance-point amount','§120ב(a) names this amount directly. Subsection (b) also provides a separate agreement-based adjustment subject to the freeze.','allowance']
 ],
 'Social allowance amounts': [
  ['9','§9(5)','Disability exemption amounts'],
  ['9','§9(7א)','Retirement and death grant amounts'],
  ['9','§9(16א), (16ב)','Employee and self-employed training fund amounts'],
  ['9','§9(18א)','Historical reference retained in the definition','§9(18א) is marked repealed in the captured text. Check the applicable historical version before relying on this reference.',null],
  ['9','§9(20)','Value of qualifying employer-organized transport','§120א lists the exempt amount. The captured §9(20) describes the value of qualifying transport and gives no fixed shekel figure to adjust.',null],
  ['9א','§9א(a)','Qualifying pension ceiling','The Tax Authority lists the qualifying pension ceiling as ₪9,430 per month for 2026.','freeze',12],
  ['17','§17(5א)','Self-employed training fund qualifying income amount'],
  ['32','§32(9)','Specified deduction limit','For the severance contribution limit in §32(9)(a)(2), the Tax Authority lists ₪13,310 per year for 2023 and ₪13,750 for 2026. The death-grant rule in §32(9)(b) has a separate test.','freeze',12],
  ['44','§44(a)(1)','Amount ceiling for care-expense credit'],
  ['45א','§45א','Specified pension and insurance credit amounts'],
  ['47','§47','Specified pension deduction amounts'],
  ['58א','§58א(c)','Training fund amount for a member of a collective kibbutz','The Ordinance lists this amount for indexation. The payroll booklet’s ₪293,397 row covers self-employed training funds under §17(5א). The Florentin judgment records the Authority’s correction for both provisions, rounding upward to the next whole shekel. MAS estimates the collective-kibbutz ceiling at ₪283,905 for 2023 and ₪293,397 for 2024–2027 using the common base, annual indexation, rounding and freeze. Confirm the amount for filing.'],
  ['125ד','§125ד','Specified interest relief amounts'],
  ['57','§57(b)(1)','Former ceiling for separate kibbutz assessment','Amendment 199 removed the separate-assessment ceiling for income produced from 1 January 2014. The separate-assessment conditions remain in §57(b)(1).',null],
  ['66','§66(e)(2)','Former ceiling for separate spouse assessment','Amendment 199 repealed §66(e) for income produced from 1 January 2014. For the current shared-income-source rule, see §66(d).',null]
 ],
 'Recognized donation amounts': [
  ['46','§46(a)','Specified donation amounts','Check the statutory monetary limits for the tax year. The percentage of income and the credit rate are separate rules.','freeze']
 ]
});

export function indexationCategory(key){
 for(const [group,rows] of Object.entries(INDEXATION_GROUPS)){
  const row=rows.find(([,citation])=>citation===key);
  if(!row)continue;
  const [section,citation,title,note,route='freeze',payrollPage]=row;
  const historicalAssessmentCeiling=citation==='§57(b)(1)'||citation==='§66(e)(2)';
  return {group,section,citation,title,note,route,payrollPage,historicalAssessmentCeiling};
 }
 return null;
}
const gcd=(a,b)=>b?gcd(b,a%b):a;
const rat=(n,d=1n)=>{const g=gcd(n,d);return{n:n/g,d:d/g};},mul=(a,b)=>rat(a.n*b.n,a.d*b.d),sub=(a,b)=>({n:a.n*b.d-b.n*a.d,d:a.d*b.d}),value=x=>Number(x.n)/Number(x.d),exact=x=>x.n+'/'+x.d;
function decimal(v,label,max=1e9){const s=typeof v==='number'&&Number.isFinite(v)?String(v):typeof v==='string'?v.trim():'';if(!/^\d{1,16}(?:\.\d{1,6})?$/.test(s))throw new RangeError(label+': use a nonnegative decimal with up to six decimal places.');const[a,b='']=s.split('.'),r=rat(BigInt(a+b),10n**BigInt(b.length));if(r.n>BigInt(max)*r.d)throw new RangeError(label+' exceeds the supported range.');return r;}
function bounded(x){if(x.n>1000000000000n*x.d)throw new RangeError('The adjusted amount exceeds the supported1trillionrange.');return x;}
function profile(k,adjustment=false){const r=ROUNDING_PROFILES[k];if(!Object.hasOwn(ROUNDING_PROFILES,k)||adjustment&&k==='nonfilingFine')throw new RangeError('Choose an applicable supported rounding profile; fines are rounding-only here.');return r;}
function common(p,checks){if(!['scenario','records'].includes(p.mode))throw new RangeError('Choose scenario or supplied independently reconciled records.');if(typeof p.label!=='string'||!p.label.trim()||p.label.length>120)throw new RangeError('Enter a case alias of1–120characters.');for(const k of checks)if(p[k]!==true)throw new RangeError('Establish or explicitly assume the required evidence: '+k+'.');}
function round(x,r){bounded(x);const q=BigInt(r.unit),lowerCount=x.n/(x.d*q),remainder=x.n-lowerCount*x.d*q,up=2n*remainder>=x.d*q,rounded=(lowerCount+(up?1n:0n))*q,delta=sub(rat(rounded),x);return{unrounded:value(x),unroundedExact:exact(x),unit:r.unit,lower:Number(lowerCount*q),upper:Number((lowerCount+1n)*q),remainder:Number(remainder)/Number(x.d),half:r.unit/2,roundsUp:up,rounded:Number(rounded),roundingDifference:value(delta),roundingDifferenceExact:exact(delta)};}
function ratio(row){const start=decimal(row.start,'Opening published index',1e6),end=decimal(row.end,'Closing published index',1e6);if(start.n===0n||end.n===0n)throw new RangeError('Both matched index levels must be positive.');const factor=rat(end.n*start.d,end.d*start.n);return{factor,start,end,changePercent:(value(factor)-1)*100};}
const finish=(p,kind,data)=>({kind,mode:p.mode,label:p.label.trim(),inputs:structuredClone(p),...data,sources:INDEXATION_SOURCES,publishedThresholdIssued:null,entitlementDetermined:false,changesSalary:false,filesAnything:false,legalDeadline:null});
export function roundWholeShekel(amount){
 return round(decimal(amount,'Amount before rounding'),{unit:1});
}
export function roundAdjustedAmount(p={}){common(p,['scopeVerified','profileVerified','unitsVerified']);const r=profile(p.profile),x=decimal(p.amount,'Amount before rounding');return finish(p,'rounding',{profile:p.profile,profileTitle:r.title,orderClause:r.order,scope:r.scope,...round(x,r),nextAdjustmentBaseExact:exact(x),nextAdjustmentBase:value(x)});}
export function januaryFreezeTrail(p={}){
 common(p,['scopeVerified','baseVerified','profileVerified','indicesVerified','amendmentsVerified']);const r=profile(p.profile,true);
 if(!Number.isInteger(p.throughYear)||p.throughYear<2025||p.throughYear>2028)throw new RangeError('Choose a trail ending2025–2028.');
 if(p.throughYear>=2027&&p.mode!=='scenario')throw new RangeError('2027/2028figures are scenario-only in this2026review; no future CPI or published threshold is certified.');
 if(typeof p.replace2026!=='boolean')throw new RangeError('Explicitly establish whether a separately effective2026bracket-base replacement applies.');
 let base=decimal(p.base2024,'Unrounded January2024base'),replacement=null;
 if(p.replace2026){if(p.profile!=='income'||p.replacementVerified!==true)throw new RangeError('The selected2026replacement needs the income-ceiling profile and actual amendment/base evidence.');replacement=decimal(p.replacementBase,'Actual separately enacted replacement base');}
 if(!Array.isArray(p.indices)||p.indices.length!==p.throughYear-2024)throw new RangeError('Keep one ordered preceding-year index pair for every displayed year.');
 const base2024=round(base,r),rows=[];let previousEnd=null;
 for(let i=0;i<p.indices.length;i++){const year=2025+i,x=p.indices[i];if(x?.indexYear!==year-1)throw new RangeError('Index pairs must identify the immediately preceding calendar year in order.');const f=ratio(x);if(previousEnd&&previousEnd.n*f.start.d!==f.start.n*previousEnd.d)throw new RangeError('Adjacent index periods must use one reconciled continuous series. Rebase externally rather than mixing index bases.');previousEnd=f.end;
  let replacementApplied=false;if(year===2026&&replacement){base=replacement;replacementApplied=true;}
  const frozen=year<=2027,adjusted=frozen?base:mul(base,f.factor),out=round(adjusted,r);
  rows.push({year,indexYear:x.indexYear,suppliedIndexChangePercent:f.changePercent,indexRatioExact:exact(f.factor),frozen,replacementApplied,baseBeforeAdjustment:value(base),baseBeforeAdjustmentExact:exact(base),appliedFactor:frozen?1:value(f.factor),appliedFactorExact:frozen?'1/1':exact(f.factor),...out,nextAdjustmentBaseExact:exact(adjusted)});
  // Freeze carries the actual unrounded2024/deemed2024base, never a displayed rounded result.
  if(!frozen)base=adjusted;
 }
 const last=rows.at(-1);return finish(p,'january',{profile:p.profile,profileTitle:r.title,orderClause:r.order,base2024,rows,lastRounded:last.rounded,lastUnrounded:last.unrounded,lastUnroundedExact:last.unroundedExact,nextAdjustmentBaseExact:last.nextAdjustmentBaseExact,usesOnly2027ChangeFor2028:p.throughYear===2028,actualFutureAmount:null,replacementScope:p.replace2026?'Separately supplied2026bracket-base replacement, effective from2026and deemed January2024for120B(e)under Act288clauses5–7. Not retroactively applied to2025.':'No separate substantive replacement supplied; actual later amendments still require review.'});
}
export function ordinaryJanuaryAdjustment(p={}){
 common(p,['scopeVerified','baseVerified','profileVerified','indicesVerified','ordinaryRuleVerified']);const r=profile(p.profile,true),base=decimal(p.base,'Actual unrounded prior adjustment base'),f=ratio(p),adjusted=mul(base,f.factor);return finish(p,'ordinary',{profile:p.profile,profileTitle:r.title,orderClause:r.order,base:value(base),baseExact:exact(base),indexChangePercent:f.changePercent,indexRatioExact:exact(f.factor),...round(adjusted,r),nextAdjustmentBaseExact:exact(adjusted),scope:'Generic120B(a)/order15arithmetic only, assuming the ordinary adjustment actually applies. Not a2025–2027freeze override or a historical/future legal-year reconstruction.'});
}
export function allowancePoint2026(p={}){
 common(p,['scopeVerified','agreementVerified','baseVerified','indicesVerified']);if(p.year!==2026)throw new RangeError('This selected allowance-point branch supports the2026freeze only.');if(!Number.isInteger(p.month)||p.month<1||p.month>12)throw new RangeError('Choose the actual agreement’s effective calendar month.');if(p.agreementEstablished!==true)throw new RangeError('Establish the actual cost-of-living agreement/condition under120B(b); no trigger is inferred.');const base=decimal(p.baseJanuary2024,'Actual unrounded January2024allowance-point base'),f=ratio(p),r=ROUNDING_PROFILES.allowance;return finish(p,'allowance',{year:2026,month:p.month,...round(base,r),suppliedIndexChangePercent:f.changePercent,appliedFactor:1,frozen:true,unappliedOrdinaryReference:round(mul(base,f.factor),r),nextAdjustmentBaseExact:exact(base),scope:'Allowance-point amount under120B(b), not income-tax credit points.2026freeze under120B(e)(1)overrides the selected adjustment; actual agreement/status and all other laws remain separate.'});
}
export function indexationCSV(r){const rows=[['MAS statutory indexation/rounding','Selected current-framework component; future values are scenarios'],['Status','No official threshold, actual CPI certification, entitlement, salary change, deadline or filing.'],['Precision','Exact rational numerator/denominator is retained. Display approximations never drive rounding or the next base.']];const walk=(v,k)=>{if(v&&typeof v==='object')for(const[a,b]of Object.entries(v))walk(b,k?k+'.'+a:a);else rows.push([k,v===null?'Not determined':v]);};walk(r,'result');return '\uFEFF'+rows.map(row=>row.map(x=>{let s=String(x??'');if(typeof x!=='number'&&/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
