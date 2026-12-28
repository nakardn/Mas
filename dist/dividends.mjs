import {additionalTax} from './investments.mjs';
import {capitalLossEligibility} from './capital-loss.mjs';
import {csv} from './exports.mjs';
import {calendarMonthsAfter, parseCalendarDate} from './service-calendar.mjs';

export function dividendHoldingEvidence({receiptDate, evidenceDate, controlPercent, otherDatesChecked = false} = {}) {
 const dividend = parseCalendarDate(receiptDate);
 if (!dividend || ![2025,2026].includes(dividend.getUTCFullYear())) {
  throw new RangeError('Enter a dividend receipt date in 2025 or 2026.');
 }
 if (!parseCalendarDate(evidenceDate) || evidenceDate > receiptDate) {
  throw new RangeError('The holding record must be dated on or before receipt of the dividend.');
 }
 if (!Number.isFinite(controlPercent) || controlPercent < 0 || controlPercent > 100) {
  throw new RangeError('Enter a percentage from 0 through 100 for one type of control right.');
 }
 const reference = calendarMonthsAfter(receiptDate, -12);
 const timing = evidenceDate === reference ? 'boundary' : evidenceDate < reference ? 'earlier' : 'within';
 const meetsThreshold = controlPercent >= 10;
 let rate = null;
 if (meetsThreshold && timing === 'within') rate = 30;
 else if (!(meetsThreshold && timing === 'boundary') && otherDatesChecked === true) rate = 25;
 return {reference,timing,meetsThreshold,rate};
}
export const DISTRIBUTION_KINDS={ordinary:'Ordinary company dividend · 25%',substantial:'Verified substantial-holder dividend · 30%','taxable-fund':'Distribution from a taxable mutual fund · holder exemption','exempt-fund':'Distribution from an exempt mutual fund · 25% to holder'};
const amount=(value,name)=>{if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1e12)throw new RangeError(name+' must be a finite nonnegative amount no greater than 1 trillion.');return value;};
const label=(value,name)=>{if(typeof value!=='string'||!value.trim()||value.trim().length>70)throw new RangeError(name+' is required (up to 70 characters).');return value.trim();};
export function distributionLedger({year=2026,rows=[],recordsVerified=false,scopeVerified=false,lossAllocationVerified=false,baseline=null}={}){
 if(![2025,2026].includes(year))throw new RangeError('Supported years are 2025 and 2026.');
 if(recordsVerified!==true||scopeVerified!==true)throw new RangeError('Verify the records, recipient, statutory category and scope before calculating.');
 if(!Array.isArray(rows)||rows.length<1||rows.length>10)throw new RangeError('Enter 1–10 distribution rows.');
 const ids=new Set();const distributions=rows.map(row=>{
  const id=label(row.id,'Row ID');if(ids.has(id))throw new RangeError('Distribution row IDs must be unique.');ids.add(id);
  const name=label(row.label,'Distribution label');if(!Object.hasOwn(DISTRIBUTION_KINDS,row.kind))throw new RangeError('Verify the supported distribution category.');
  if(!['israel','foreign'].includes(row.source))throw new RangeError('Verify each distribution source.');
  const gross=amount(row.gross,'Gross distribution'),lossUsed=amount(row.lossUsed??0,'Loss allocated'),israeliWithholding=amount(row.israeliWithholding??0,'Recorded Israeli withholding'),foreignTax=amount(row.foreignTax??0,'Recorded foreign tax');
  const fund=['taxable-fund','exempt-fund'].includes(row.kind),exempt=row.kind==='taxable-fund',rate=exempt?0:row.kind==='substantial'?.30:.25;
  if(lossUsed>gross)throw new RangeError('A loss allocation cannot exceed its distribution.');
  if(lossUsed){
   if(fund)throw new RangeError('Do not apply this securities-dividend loss route to mutual-fund distributed profits.');
   if(lossAllocationVerified!==true)throw new RangeError('Verify the current-year securities-loss allocation, priority and absence of duplicate use.');
   if(!['same','other'].includes(row.lossRelation))throw new RangeError('Only a verified current securities loss from the same/another security is supported. Carried losses do not offset this dividend.');
   const eligible=capitalLossEligibility({kind:'security',security:'A'},{kind:'dividend',security:row.lossRelation==='same'?'A':'B',rate:rate*100});
   if(!eligible.eligible)throw new RangeError(eligible.reason);
  }
  const exemptAmount=exempt?gross:0,taxable=exempt?0:gross-lossUsed,baseTax=taxable*rate;
  return {id,label:name,kind:row.kind,source:row.source,gross,lossUsed,lossRelation:lossUsed?row.lossRelation:'none',rate,exemptAmount,taxable,baseTax,israeliWithholding,foreignTax};
 });
 const sum=key=>distributions.reduce((s,row)=>s+row[key],0),taxable=sum('taxable'),baseTax=sum('baseTax');let annual=null;
 if(baseline!==null){
  if(!baseline||baseline.verified!==true)throw new RangeError('Verify both annual additional-tax bases exclude every distribution row before adding them.');
  amount(baseline.total,'Baseline total taxable income');amount(baseline.capital,'Baseline capital-source taxable income');
  const before=additionalTax({year,totalTaxable:baseline.total,capitalTaxable:baseline.capital}),after=additionalTax({year,totalTaxable:baseline.total+taxable,capitalTaxable:baseline.capital+taxable});
  annual={before,after,generalIncrement:after.generalTax-before.generalTax,capitalIncrement:after.capitalTax-before.capitalTax,increment:after.total-before.total};
 }
 return {year,rows:distributions,gross:sum('gross'),lossUsed:sum('lossUsed'),exempt:sum('exemptAmount'),taxable,baseTax,israeliWithholding:sum('israeliWithholding'),foreignTax:sum('foreignTax'),annual,selectedTaxComponent:baseTax+(annual?.increment??0),foreignCredit:null,finalTax:null,refund:null,filingRequired:null};
}
export function distributionRows(r){return [['MAS dividend and fund-distribution ledger','Selected verified individual components; not final tax/refund or a filing'],['Tax year',r.year],['Gross distributions',r.gross],['Current securities losses allocated',r.lossUsed],['Holder-exempt distributions',r.exempt],['Taxable distribution base',r.taxable],['Fixed-rate tax before personal/foreign relief',r.baseTax],['Additional-tax increment',r.annual?.increment??'Not calculated'],['Selected tax component before relief',r.selectedTaxComponent],['Israeli withholding recorded separately',r.israeliWithholding],['Foreign tax recorded separately · not credited',r.foreignTax],['Final tax / refund / foreign credit','Not calculated'],[],['Row ID','Label','Category','Source','Gross','Loss allocated','Loss relation','Fixed rate','Holder-exempt amount','Taxable','Base tax','Recorded Israeli withholding','Recorded foreign tax'],...r.rows.map(row=>[row.id,row.label,row.kind,row.source,row.gross,row.lossUsed,row.lossRelation,row.rate,row.exemptAmount,row.taxable,row.baseTax,row.israeliWithholding,row.foreignTax]),...(r.annual?[[],['Annual additional-tax comparison','Baseline excludes all these rows'],['Before: total taxable',r.annual.before.totalTaxable],['Before: capital-source taxable',r.annual.before.capitalTaxable],['Before: additional tax',r.annual.before.total],['After: total taxable',r.annual.after.totalTaxable],['After: capital-source taxable',r.annual.after.capitalTaxable],['After: additional tax',r.annual.after.total],['General3%increment',r.annual.generalIncrement],['Capital2%increment',r.annual.capitalIncrement]]:[]),[],['Scope','Ordinary resident individual dividends under125B(1)/(2), or verified nonbusiness statutory fund distributions under125B1. Actual substantial-holder status including the preceding12months is externally established. Special rates, treaty/newcomer/foreign-entity regimes, attribution, deemed/previously taxed distributions, product recognition, personal/foreign relief, withholding instructions and final settlement are outside scope. No age-based band reduction is applied to these fixed rates.'],['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=120'],['Authority2025guide ·PDF40','https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=40'],['Authority capital-loss circular10/2025','https://www.gov.il/BlobFolder/policy/professional-directives-271125-1/he/IncomeTax_professional-directives-271125-1.pdf#page=5']];}
export function distributionCSV(r){return csv(distributionRows(r).map(row=>row.map(value=>typeof value==='number'?String(value):/^\s*[=+@-]/.test(String(value))?"'"+value:value)));}
