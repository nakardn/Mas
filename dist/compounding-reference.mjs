import {parseCalendarDate} from './service-calendar.mjs';

export const THIRD_PARTY_FINE_START='1992-07-01';
export const COMPOUNDING_SOURCES={
 ordinance:'legal/income-tax-ordinance-btl.pdf#page=158',
 civilTax:'legal/income-tax-ordinance-btl.pdf#page=159',
 amendment32:'legal/evidence/followup-procedure-amendment32.pdf#page=13',
 amendment88:'legal/evidence/followup-procedure-amendment88.pdf#page=3',
 decisions:'https://www.gov.il/BlobFolder/reports/enforcment-koffer/he/Publications_koffer-committee_ransom-committees-2024.pdf#page=2',
};

function positiveAgorot(value) {
 const text=String(value ?? '');
 if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return null;
 const [shekels,fraction='']=text.split('.');
 const amount=Number(shekels+fraction.padEnd(2,'0'));
 return amount>0 && Number.isSafeInteger(amount*3) ? amount : null;
}

export function compoundingPaymentReference({kind,base,comparison,paymentDate,confirmed}={}) {
 if (confirmed!==true) return {status:'verify-scope'};
 if (kind!=='ceiling' && kind!=='third-party') return {status:'select-kind'};
 const baseAgorot=positiveAgorot(base);
 if (baseAgorot===null) return {status:'verify-amount'};
 if (kind==='third-party') {
  if (!parseCalendarDate(paymentDate)) return {status:'verify-payment-date'};
  if (paymentDate<THIRD_PARTY_FINE_START) return {status:'before-commencement'};
  return {status:'reference',kind,base:baseAgorot/100,multiplier:3,amount:baseAgorot*3/100};
 }
 const amount=baseAgorot*2;
 let compared=null;
 if (comparison!=null && comparison!=='') {
  const entered=positiveAgorot(comparison);
  if (entered===null) return {status:'verify-comparison'};
  compared={entered:entered/100,relation:entered>amount?'above':entered<amount?'below':'equal'};
 }
 return {status:'reference',kind,base:baseAgorot/100,multiplier:2,amount:amount/100,compared};
}
