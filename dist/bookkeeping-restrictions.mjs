import {calendarAnniversary, parseCalendarDate} from './service-calendar.mjs';

export const BOOKKEEPING_SOURCES={
 ordinance:'legal/income-tax-ordinance-btl.pdf#page=42',
 guidance:'legal/evidence/followup-procedure-bookkeeping-expenses.pdf#page=2',
 losses:'legal/evidence/followup-historical-capital-loss-circular.pdf#page=8',
};

export const BOOKKEEPING_AMOUNTS={
 claimed:'Expenses claimed before the officer’s determination',
 assessed:'Expenses allowed in the actual assessment',
 prior:'Earlier-year loss claimed against this year’s income',
 depreciation:'Depreciation deduction claimed this year',
 interest:'Interest deduction claimed this year',
 badDebts:'Bad-debt deduction claimed this year',
 offset:'Current-year loss claimed as an offset',
 yearLoss:'Current-year loss claimed for recognition',
};

export const BOOKKEEPING_BRANCHES={
 assessed:{title:'§33(a) · Officer determined allowable expenses',fields:['claimed','assessed']},
 prior:{title:'§33(b) · No acceptable books for the year',fields:['prior']},
 aggravated:{title:'§33(b) · Required books found unacceptable in aggravating circumstances',fields:['prior','badDebts','offset','yearLoss']},
 missing:{title:'§§33(b) and 33(c) · Required books were never kept',fields:['prior','depreciation','interest','badDebts','offset','yearLoss']},
 unbased:{title:'§33(c) · The return was not based on the required books',fields:['depreciation','interest','badDebts','offset','yearLoss']},
};

export function bookkeepingRestriction({branch,confirmed,amounts={}}={}){
 if(!Object.hasOwn(BOOKKEEPING_BRANCHES,branch)) return {status:'select-branch'};
 if(confirmed!==true) return {status:'verify-scope'};
 if(!amounts||typeof amounts!=='object') return {status:'verify-amounts'};
 const {fields}=BOOKKEEPING_BRANCHES[branch];
 const entries=[];
 for(const field of fields){
  const value=String(amounts[field]??'').trim();
  if(value==='') continue;
  if(!/^\d{1,12}(?:\.\d{1,2})?$/.test(value)) return {status:'verify-amounts'};
  const [whole,fraction='']=value.split('.');
  entries.push([field,Number(whole+fraction.padEnd(2,'0'))]);
 }
 if(entries.length===0||(branch==='assessed'&&entries.length!==fields.length)) return {status:'verify-amounts'};
 if(branch==='assessed'){
  const [[,claimed],[,assessed]]=entries;
  return {status:'reference',branch,claimed:claimed/100,assessed:assessed/100,change:(assessed-claimed)/100};
 }
 return {status:'reference',branch,items:entries.map(([id,amount])=>({id,claimed:amount/100,recognized:0}))};
}
export function bookkeepingRetention({taxYear, filedOn = ''} = {}) {
 if (!Number.isInteger(taxYear) || taxYear < 2024 || taxYear > 2026) {
  throw new RangeError('Choose a calendar tax year from 2024 through 2026.');
 }
 const yearEnd = `${taxYear}-12-31`;
 const yearReference = calendarAnniversary(yearEnd, 7);
 if (filedOn === '') return {yearReference, filingReference:null, laterReference:null};
 if (!parseCalendarDate(filedOn) || filedOn < yearEnd) {
  throw new RangeError('Enter the actual filing date for this tax year, on or after its last day.');
 }
 const filingReference = calendarAnniversary(filedOn, 6);
 if (filingReference === null) throw new RangeError('The filing date is outside the supported calendar.');
 return {yearReference,filingReference,laterReference:filingReference > yearReference ? filingReference : yearReference};
}
