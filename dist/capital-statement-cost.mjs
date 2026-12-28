import {parseCalendarDate} from './service-calendar.mjs';

export const CAPITAL_COST_SOURCES = {
 form:'https://www.gov.il/BlobFolder/service/itc1219/he/Service_Pages_Income_tax_itc1219.pdf#page=8',
 property:'https://www.gov.il/BlobFolder/service/itc1219/he/Service_Pages_Income_tax_itc1219.pdf#page=9',
 liabilities:'https://www.gov.il/BlobFolder/service/itc1219/he/Service_Pages_Income_tax_itc1219.pdf#page=10',
 rates:'https://boi.org.il/en/economic-roles/financial-markets/exchange-rates/',
};

export const CAPITAL_COST_UNITS = [1, 10, 100, 1000];
export const CAPITAL_STATEMENT_PROPERTY_FIELDS = {
 israel:{label:'In Israel',section:1,field:10},
 foreign:{label:'Outside Israel',section:2,field:20},
};
export const CAPITAL_STATEMENT_CREDITORS = {
 financial:{label:'Bank or other financial institution',field:130},
 other:{label:'Seller or other nonfinancial creditor',field:140},
};
const SCALE=1_000_000n;
const PAYMENT_SCALE=SCALE*SCALE*1000n;

function scaledPositive(value) {
 if(typeof value!=='string'||!/^\d{1,12}(?:\.\d{1,6})?$/.test(value.trim()))return null;
 const [whole,fraction='']=value.trim().split('.');
 const scaled=BigInt(whole)*SCALE+BigInt(fraction.padEnd(6,'0'));
 return scaled>0n?scaled:null;
}

function roundedShekels(numerator,denominator) {
 return (numerator*2n+denominator)/(denominator*2n);
}

export function capitalStatementPropertyCost({statementDate,location='foreign',rows=[],shareNumerator=1,shareDenominator=1,installment=null,gift=null}={}) {
 if(!parseCalendarDate(statementDate))return {status:'statement-date-needed'};
 if(!Object.hasOwn(CAPITAL_STATEMENT_PROPERTY_FIELDS,location))return {status:'property-location-needed'};
 if(!Array.isArray(rows))return {status:'costs-needed'};
 const property=CAPITAL_STATEMENT_PROPERTY_FIELDS[location];
 if(gift){
  if(gift.ownedOnStatementDate!==true||gift.entireInterestReceived!==true)return {status:'gift-confirmation-needed'};
  if(gift.separateCosts==null)return {status:'gift-costs-needed'};
  if(gift.separateCosts!==false||installment||rows.length)return {status:'gift-costs-review'};
  return {status:'reference',gift:true,property,payments:[],reportable:1,liability:null};
 }
 if(!Number.isInteger(shareNumerator)||!Number.isInteger(shareDenominator)||shareNumerator<1||shareNumerator>shareDenominator||shareDenominator>1_000_000){
  return {status:'share-needed'};
 }
 if(!installment&&rows.length<1)return {status:'costs-needed'};
 const purchasePrice=installment?scaledPositive(installment.purchasePrice):null;
 const unpaid=installment?scaledPositive(installment.personalDebt):null;
 const creditor=installment&&Object.hasOwn(CAPITAL_STATEMENT_CREDITORS,installment.creditor)?CAPITAL_STATEMENT_CREDITORS[installment.creditor]:null;
 if(installment&&(!purchasePrice||!unpaid||!creditor))return {status:'installment-records-needed'};
 let total=purchasePrice?(purchasePrice*PAYMENT_SCALE)/SCALE:0n;
 const payments=[];
 for(const [index,row] of rows.entries()){
  const {date,amount,currency,rate='',units=1,kind='purchase'}=row??{};
  const foreign=currency!=='ILS';
  const payment=scaledPositive(amount);
  const exchange=foreign?scaledPositive(rate):SCALE;
  if(!parseCalendarDate(date)||date>statementDate||!payment||!exchange||!/^([A-Z]{3})$/.test(currency??'')||
    (foreign&&!CAPITAL_COST_UNITS.includes(units))||!['purchase','additional'].includes(kind)){
   return {status:'review-payment',row:index+1};
  }
  const shekels=payment*exchange*(1000n/BigInt(foreign?units:1));
  const includedInFullPrice=!!installment&&kind==='purchase';
  if(!includedInFullPrice)total+=shekels;
  payments.push({date,currency,amount,rate:foreign?rate:'1',units:foreign?units:1,shekels:Number(shekels)/Number(PAYMENT_SCALE),includedInFullPrice});
 }
 if(total>1_000_000_000_000n*PAYMENT_SCALE)return {status:'amount-too-large'};
 const denominator=PAYMENT_SCALE*BigInt(shareDenominator);
 const numerator=total*BigInt(shareNumerator);
 const rounded=roundedShekels(numerator,denominator);
 return {status:'reference',property,payments,total:Number(total)/Number(PAYMENT_SCALE),
  share:Number(numerator)/Number(denominator),reportable:Number(rounded===0n?1n:rounded),
  liability:unpaid?{field:creditor.field,reportable:Number(roundedShekels(unpaid,SCALE))}:null};
}
