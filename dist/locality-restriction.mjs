import {localityCredit} from './work-relief.mjs';
const amount=(v,label)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(label+' must be a nonnegative finite amount up to1billion.');return v;};
export const LOCALITY_RESTRICTION_SOURCES={law:'legal/income-tax-ordinance-btl.pdf#page=31',interest:'legal/income-tax-ordinance-btl.pdf#page=120',payroll:'legal/evidence/deposit-payroll2026.pdf#page=6',guide:'legal/evidence/deposit-annual2025.pdf#page=74'};
const payrollBase='https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet';
const historicalPayroll={2024:payrollBase+'-2024.pdf#page=19',2025:payrollBase+'-2025.pdf#page=18'};
export function localityRestrictionGate({category,applicableRate,proposedRelief}={}){
 if(!['passive-interest125c','other-current'].includes(category))throw new RangeError('Use the selected current125C interest or other-current category. Former PartE3 and repealed11A/11B require historical reconstruction.');
 amount(proposedRelief,'Proposed locality relief');
 if(category==='passive-interest125c'&&(typeof applicableRate!=='number'||!Number.isFinite(applicableRate)||applicableRate<0||applicableRate>25))throw new RangeError('Supply the actual applicable125C(b)/(c)rate from0%to25%; a withholding percentage is not substituted.');
 const blocked=category==='passive-interest125c'&&applicableRate<=15;
 return{category,applicableRate:category==='passive-interest125c'?applicableRate:null,blockedBy11C:blocked,proposedRelief,deniedProposedRelief:blocked?proposedRelief:0,notBlockedBy11C:blocked?0:proposedRelief,approvedRelief:null,reason:blocked?'Covered125C income at a rate not exceeding15%:11C prohibits the listed relief.':'This selected11C test does not prohibit it; the underlying benefit’s independent conditions still apply.'};
}
export function mixedLocalityCredit(p={}){
 if(![2024,2025,2026].includes(p.year))throw new RangeError('Choose a locality tax year from 2024 through 2026.');
 if(!['scenario','records'].includes(p.mode))throw new RangeError('Choose an explicit scenario or independently reconciled records.');
 for(const key of ['entitlementVerified','classificationVerified','taxAllocationVerified','rateVerified','noOverlapVerified'])if(p[key]!==true)throw new RangeError('Establish or explicitly assume the required fact: '+key+'.');
 if(!Array.isArray(p.rows)||!p.rows.length||p.rows.length>20)throw new RangeError('Enter1–20disjoint income components.');
 const seen=new Set(),rows=p.rows.map(row=>{
  if(!row||typeof row.alias!=='string'||!row.alias.trim()||row.alias.trim().length>100||seen.has(row.alias.trim().toLowerCase()))throw new RangeError('Use a distinct1–100character alias for each component.');seen.add(row.alias.trim().toLowerCase());
  if(!['eligible-earned','passive-interest125c','other-passive'].includes(row.category))throw new RangeError('Use eligible earned income, selected passive125C interest or other passive income. Historical PartE3 is not a current capital-gains label.');
  const income=amount(row.income,'Taxable income'),tax=amount(row.tax,'Tax actually attributable to this component'),proposedRelief=amount(row.proposedRelief,'Proposed locality relief');
  if(tax>income)throw new RangeError('Component tax cannot exceed its positive taxable-income base in this selected scope.');
  if(!income&&(tax||proposedRelief))throw new RangeError('A zero-income component cannot carry tax or proposed relief.');
  const eligible=row.category==='eligible-earned',gate=localityRestrictionGate({category:row.category==='passive-interest125c'?'passive-interest125c':'other-current',applicableRate:row.applicableRate,proposedRelief});
  return{alias:row.alias.trim(),income,tax,eligible,...gate,category:row.category,exclusion:eligible?null:gate.blockedBy11C?'11C rate restriction and independent earned-income condition':'Independent earned-income condition; passing11C does not grant relief'};
 });
 // One combined ceiling and one disjoint same-income tax capacity. Passive tax never enlarges that capacity.
 const eligibleIncome=rows.filter(r=>r.eligible).reduce((s,r)=>s+r.income,0),availableTax=rows.filter(r=>r.eligible).reduce((s,r)=>s+r.tax,0),component=localityCredit({year:p.year,rate:p.rate,ceiling:p.ceiling,eligibleIncome,availableTax,scopeVerified:true});
 const totalIncome=rows.reduce((s,r)=>s+r.income,0),enteredTax=rows.reduce((s,r)=>s+r.tax,0),excludedIncome=totalIncome-eligibleIncome,excludedTax=enteredTax-availableTax,deniedProposedRelief=rows.reduce((s,r)=>s+r.deniedProposedRelief,0),notBlockedProposedRelief=rows.reduce((s,r)=>s+r.notBlockedBy11C,0);
 return{year:p.year,mode:p.mode,inputs:structuredClone(p),rows,component,totalIncome,eligibleIncome,excludedIncome,enteredTax,availableTax,excludedTax,deniedProposedRelief,notBlockedProposedRelief,selectedRemainingTax:enteredTax-component.used,scope:'One independently established full-year section 11(b) locality credit for the selected tax year. Passive125C(b)/(c)interest excludes business/books/financing-expense/substantial-holder/related-party/special-fund exceptions. Other passive income is not classified for its own final tax. Actual tax attribution, prior credits and entitlement remain supplied facts.',finalTax:null,refund:null,carryForward:null,approvedRelief:null,filesAnything:false,changesSalary:false,sources:{...LOCALITY_RESTRICTION_SOURCES,payroll:p.year===2026?LOCALITY_RESTRICTION_SOURCES.payroll:historicalPayroll[p.year]}};
}
export function localityRestrictionCSV(result){const rows=[['MAS mixed-income locality component','No final assessment, entitlement award or refund'],['Not blocked by11C','Does not mean eligible under the underlying benefit']];const walk=(v,k)=>{if(v&&typeof v==='object')for(const[a,b]of Object.entries(v))walk(b,k?k+'.'+a:a);else rows.push([k,v===null?'Not determined':v]);};walk(result,'result');return '\uFEFF'+rows.map(row=>row.map(v=>{let s=String(v??'');if(typeof v!=='number'&&/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
