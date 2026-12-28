// Ordinary selected grant component, not an election or withholding instruction.
// Direct law 9(7A)(a)(1)–(2),(e) and retained Tax Authority 161 notes7–12,17,28.
import {refundClaimCalendar} from './procedure.mjs';
import {calendarMonthsAfter, parseCalendarDate} from './service-calendar.mjs';

export const SEVERANCE_RULES=Object.freeze({2025:Object.freeze({annualCeiling:13750}),2026:Object.freeze({annualCeiling:13750})});
export const SEVERANCE_SOURCES=Object.freeze({law:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=19',form:'https://www.gov.il/BlobFolder/service/notice-of-retirement/he/tofes-161.pdf',spread:'https://www.gov.il/BlobFolder/service/itc-request-spread-income-over-number-years/he/Service_Pages_Income_tax_itc116c.pdf',circular:'https://www.gov.il/BlobFolder/policy/professional-directives-02-2022/he/IncomeTax_IncomeTax_professional-directives-02-2022.pdf'});

export function severanceReferralChecklist({retirementDate, submissionDate} = {}) {
 const reference = calendarMonthsAfter(retirementDate, 3);
 if (!reference || !parseCalendarDate(submissionDate)) throw new RangeError('Enter valid retirement and submission dates.');
 if (submissionDate < retirementDate) throw new RangeError('The submission date must be on or after retirement.');
 const comparison = submissionDate === reference ? 'on' : submissionDate > reference ? 'after' : 'before';
 return {reference, comparison, currentFundBalanceRequired: comparison === 'after'};
}
const amount=(v,n)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${n}: enter a finite amount from 0 to 1,000,000,000.`);return v;};
const yearRule=year=>{if(!Object.hasOwn(SEVERANCE_RULES,year)||typeof year!=='number')throw new RangeError('This grant worksheet supports 2025 and 2026 only.');return SEVERANCE_RULES[year];};
export function severanceGrant({year=2026,lastSalary,serviceYears,employer=0,funds=0,other=0,basis='authority',claim=null,scopeVerified=false}={}){
 const rule=yearRule(year);
 if(scopeVerified!==true)throw new RangeError('Verify the ordinary one-employment grant, salary, net service period, payment classification and absence of earlier continuity or duplicate exemptions.');
 amount(lastSalary,'Verified last monthly salary');if(lastSalary===0)throw new RangeError('A positive verified last monthly salary is required.');
 if(typeof serviceYears!=='number'||!Number.isFinite(serviceYears)||serviceYears<=0||serviceYears>80)throw new RangeError('Enter the verified actual service period, including the fractional year, above zero and up to 80 years.');
 for(const [n,v]of Object.entries({employer,funds,other}))amount(v,n);
 const total=employer+funds+other;if(total>1e9)throw new RangeError('Combined grants cannot exceed 1,000,000,000.');
 if(!['statutory','authority'].includes(basis))throw new RangeError('Select the statutory one-month or ordinary Authority 150% calculation.');
 const statutoryPerYear=Math.min(lastSalary,rule.annualCeiling),authorityPerYear=Math.min(lastSalary*1.5,rule.annualCeiling),statutoryCapacity=statutoryPerYear*serviceYears,authorityCapacity=authorityPerYear*serviceYears;
 const perYear=basis==='statutory'?statutoryPerYear:authorityPerYear,capacity=perYear*serviceYears,maximumExempt=Math.min(total,capacity);
 if(claim!==null){amount(claim,'Illustrative exempt amount');if(claim>maximumExempt)throw new RangeError('The illustrative exempt amount exceeds the smaller of the grant and selected exemption capacity.');}
 const exempt=claim===null?maximumExempt:claim,taxable=total-exempt;
 return {year,lastSalary,serviceYears,employer,funds,other,total,basis,annualCeiling:rule.annualCeiling,statutoryPerYear,authorityPerYear,statutoryCapacity,authorityCapacity,statutoryMaximum:Math.min(total,statutoryCapacity),authorityMaximum:Math.min(total,authorityCapacity),perYear,capacity,maximumExempt,exempt,taxable,unusedCapacity:capacity-exempt,unclaimedMaximum:maximumExempt-exempt,claimMode:claim===null?'maximum':'selected',approved:false};
}

function forwardAllocation(taxable, receiptYear, firstYear, years){
 const annualAmount=taxable/years;
 const rows=Array.from({length:years},(_,index)=>({year:firstYear+index,amount:annualAmount}));
 return {annualAmount,rows,reportYears:[...new Set([receiptYear,...rows.map(row=>row.year)])]};
}

// Circular 2/2022 §§4.3.3–4.3.7, with the six-year conflict recorded in the result.
export function grantForwardSchedule({year=2026,serviceYears,taxable,start='retirement',lateRetirementVerified=false,scopeVerified=false}={}){
 if(!Number.isInteger(year)||year<2021||year>2026)throw new RangeError('The forward schedule supports receipt years 2021 to 2026.');
 amount(taxable,'Taxable grant');
 if(scopeVerified!==true)throw new RangeError('Verify an ordinary grant, retirement and receipt in the selected year, the actual service period, and the selected spreading request.');
 const period=grantForwardPeriod({year,serviceYears,start,lateRetirementVerified});
 const base={year,serviceYears,taxable,start,approved:false,taxCalculated:false};
 if(taxable===0)return {...base,status:'zero',years:0,rows:[],annualAmount:0,reportYears:[]};
 if(period.status==='illustration')return {...base,...period,...forwardAllocation(taxable,year,period.firstYear,period.years)};
 const result={...base,...period,rows:[],annualAmount:null,reportYears:[]};
 if(period.status==='review'){
  // Show both readings separately from the ordinary schedule and reporting fields.
  const firstYear=start==='retirement'?year:year+1;
  const years=start==='defer'?1:2;
  result.boundaryComparison={
   ifApproved:forwardAllocation(taxable,year,firstYear,years),
   receiptYearOnly:{year,amount:taxable},
  };
 }
 return result;
}

export function grantForwardPeriod({year,serviceYears,start='retirement',lateRetirementVerified=false}){
 if(!Number.isInteger(year)||year<1900||year>2026)throw new RangeError('Enter the verified retirement event year.');
 if(typeof serviceYears!=='number'||!Number.isFinite(serviceYears)||serviceYears<=0||serviceYears>80)throw new RangeError('Verify the service period from above zero to 80 years.');
 if(!['retirement','late','defer'].includes(start))throw new RangeError('Select the first-year alternative.');
 if(start==='late'&&lateRetirementVerified!==true)throw new RangeError('Verify the late-retirement condition under circular 4.3.5, including its explicit 30 September wording, before illustrating the unreduced deferral.');
 if(serviceYears<6)return {status:'unavailable',years:0,reason:'The ordinary sources do not permit forward spreading below six service years.'};
 if(serviceYears===6)return {status:'review',years:null,reason:'Circular 2/2022 sections 4.3.3–4.3.4 give two allocation years for six service years. Appendix B of the same circular and Form 116ג note 3 exclude six years or less. Confirm the treatment with the assessing office.'};
 const ordinaryYears=Math.min(6,Math.floor(serviceYears/4+.5));
 return {status:'illustration',ordinaryYears,years:ordinaryYears-(start==='defer'?1:0),firstYear:year+(start==='retirement'?0:1)};
}

// Ordinance §8(c)(3) and Circular 2/2022 §4.2. The user establishes the payable work period.
export function grantBackwardSchedule({year=2026,firstWorkYear,taxable,scopeVerified=false}={}){
 yearRule(year);
 amount(taxable,'Taxable grant');
 if(scopeVerified!==true)throw new RangeError('Verify the continuous work-year range covered by the grant and that retirement and receipt took place in the same selected year.');
 if(!Number.isInteger(firstWorkYear)||firstWorkYear<1900||firstWorkYear>year)throw new RangeError('Enter the first verified work tax year covered by the grant, on or before the receipt year.');
 const base={direction:'backward',year,firstWorkYear,taxable,approved:false,taxCalculated:false};
 const firstYear=Math.max(firstWorkYear,year-5);
 const workYears=Array.from({length:year-firstYear+1},(_,i)=>firstYear+i);
 return backwardAllocation(base,workYears);
}

export function backwardGrantWindow(receiptYear){
 if(!Number.isInteger(receiptYear)||receiptYear<2023||receiptYear>2026){
  throw new RangeError('Choose a verified receipt tax year from 2023 to 2026.');
 }
 return Array.from({length:6},(_,index)=>receiptYear-5+index);
}

export function grantBackwardCoveredYears({receiptYear,taxable,workYears,scopeVerified=false}={}){
 const window=backwardGrantWindow(receiptYear);
 amount(taxable,'Verified taxable grant');
 if(scopeVerified!==true){
  throw new RangeError('Verify the taxable grant, its receipt year and the work years to which it relates.');
 }
 if(!Array.isArray(workYears)||new Set(workYears).size!==workYears.length||workYears.some(year=>!window.includes(year))){
  throw new RangeError('Select each verified work year once within the displayed receipt-year window.');
 }
 const years=[...workYears].sort((a,b)=>a-b);
 const base={direction:'backward',year:receiptYear,taxable,window,workYears:years,approved:false,taxCalculated:false};
 return backwardAllocation(base,years);
}

function backwardAllocation(base,workYears){
 const {year,taxable}=base;
 const empty={years:0,firstYear:null,rows:[],priorEvidenceYears:[]};
 if(taxable===0)return {...base,...empty,status:'zero',annualAmount:0};
 if(workYears.length===0)return {...base,...empty,status:'unavailable',annualAmount:null,
  reason:'The grant covers no verified work year in the six-year window. Check the receipt-year treatment with the assessing office.'};
 const years=workYears.length;
 const annualAmount=taxable/years;
 const rows=workYears.map(year=>({year,amount:annualAmount}));
 return {...base,status:'illustration',years,firstYear:workYears[0],annualAmount,rows,
  priorEvidenceYears:workYears.filter(workYear=>workYear<year)};
}

export function backwardGrantRequest({receiptYear,submissionDate,filingDuty='unknown'}={}){
 if(!Number.isInteger(receiptYear)||receiptYear<1900||receiptYear>9993){
  throw new RangeError('Enter the verified tax year of receipt.');
 }
 if(!['unknown','required','voluntary'].includes(filingDuty)){
  throw new RangeError('Choose the receipt-year filing status.');
 }
 const calendar=refundClaimCalendar(submissionDate,receiptYear);
 if(!calendar)throw new RangeError('Enter a valid submission date.');
 const {claim}=calendar;
 const submissionYear=Number(submissionDate.slice(0,4));
 if(submissionYear<receiptYear)throw new RangeError('The request date cannot precede the receipt tax year.');
 const result={receiptYear,submissionDate,refundWindow:null};
 if(submissionYear===receiptYear)return {...result,channel:'coordination'};
 if(filingDuty==='required')return {...result,channel:'annual-return',returnForm:'1301'};
 if(filingDuty==='voluntary'){
  const verifiedShortFormExclusion=receiptYear>=2020&&receiptYear<=2025;
  return {...result,channel:'refund-claim',refundWindow:claim,returnForm:verifiedShortFormExclusion?'1301':'year-specific'};
 }
 return {...result,channel:'review-duty'};
}

export function severanceReturn2025({route,spouse,taxable,withheld=null,certificateField='',verified=false}={}){
 if(!['unspread','forward-approved'].includes(route)||!['registered','other'].includes(spouse)){
  throw new RangeError('Choose the verified grant treatment and the person who received the income.');
 }
 if(verified!==true)throw new RangeError('Verify the 2025 records and any spreading approval before preparing the field reference.');
 amount(taxable,'2025 taxable grant amount');
 if(withheld!==null)amount(withheld,'Tax withheld and attributed to 2025');
 const forward=route==='forward-approved';
 const registered=spouse==='registered';
 const income={item:forward?'5b':'5a',field:forward?(registered?'358':'372'):(registered?'258':'272'),amount:taxable};
 const field=forward?'040':['040','042'].includes(certificateField)?certificateField:null;
 const withholding=withheld===null?null:{item:field==='040'?'87':field==='042'?'84':null,field,amount:withheld};
 return {year:2025,route,spouse,income,withholding};
}
