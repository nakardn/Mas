import {parseCalendarDate} from './service-calendar.mjs';

export const PRIVATE_PROPERTY_FIELDS = [
 {code:10,label:'Property in Israel'},
 {code:20,label:'Property abroad'},
 {code:30,label:'Bank and financial accounts',signed:true,help:'Use balances on the statement date, including digital payment accounts. Enter an overdraft as a negative balance and count it once.'},
 {code:40,label:'Digital assets',help:'Use documented acquisition costs. Keep quantity, acquisition, wallet and applicable provider records for the statement date.'},
 {code:50,label:'Cash held outside financial institutions',help:'List cash you hold outside banks and other financial institutions.'},
 {code:60,label:'Insurance, pension, provident and savings plans',help:'Use total contributions for this field. Leave out interest, indexation and other gains.'},
 {code:70,label:'Securities and investment funds',help:'Use actual investment cost from the institution’s records.'},
 {code:80,label:'Private loans made to others',help:'Use outstanding principal. Gather the borrower’s identity, relationship to you, loan year and currency.'},
 {code:90,label:'Vehicles, boats and aircraft',help:'Use the amount paid. Gather the type, licence or registration number, and purchase date.'},
 {code:100,label:'Jewellery, precious metals, art and collections',help:'Use cost and gather the item type and purchase date.'},
 {code:110,label:'Household contents',help:'Use cost for durable household goods, such as furniture and appliances. Gather the item type and purchase date.'},
 {code:120,label:'Other private property',help:'Use cost for property still to be reported after items 1–11. Gather the item type and purchase date.'},
];

export const PRIVATE_LIABILITY_FIELDS = [
 {code:130,label:'Bank and financial institution liabilities',help:'Use outstanding debt in cost terms for mortgages and other institution loans. Count a current-account overdraft only in field 30.'},
 {code:140,label:'Private loans and liabilities to other creditors',help:'Use outstanding debt in cost terms. Gather the creditor’s identity, relationship to you, debt year and currency.'},
];

export const PART_B_GROUPS = [
 {label:'Business investment',start:300,net:340},
 {label:'Partnership investment',start:350,net:390},
 {label:'Company, cooperative or other entity',start:400,net:440},
].map(group=>({...group,fields:[
 {code:group.start,label:'Your capital account',signed:true},
 {code:group.start+10,label:'Your current account with the business',signed:true,help:'Use a negative amount if you owe the business on this account.'},
 {code:group.start+20,label:group.start===400?'Loans you made and payments for shares awaiting allotment':'Loans you made to the business'},
 {code:group.start+30,label:'Loans you took from the business'},
]}));
export const PART_B_ANNEX_FIELD={code:450,label:'Net investments reported on additional Part B annexes',signed:true};

const BUSINESS_CURRENT_ASSETS=[
 {code:500,label:'Cash and cash cheques on hand'},
 {code:510,label:'Notes and cheques receivable'},
 {code:520,label:'Card receipts awaiting settlement'},
 {code:530,label:'Customer receivables'},
];
const BUSINESS_OTHER_ASSETS=[
 {code:550,label:'Inventory'}, {code:560,label:'Other current assets'},
 {code:570,label:'Bank and financial accounts',signed:true,help:'Include overdrafts as negative balances.'},
 {code:580,label:'Securities and investment funds'}, {code:590,label:'Loans made and other receivables'},
 {code:600,label:'Digital assets'}, {code:610,label:'Real estate in Israel'}, {code:620,label:'Real estate abroad'},
 {code:630,label:'Vehicles and heavy equipment'}, {code:640,label:'Machinery, equipment and furnishings'},
 {code:650,label:'Other fixed assets'}, {code:660,label:'Payments on account of fixed assets'},
];
const BUSINESS_DEBTS=[
 {code:680,label:'Amounts owed to suppliers'}, {code:690,label:'Notes and cheques payable'},
 {code:710,label:'Loans from financial institutions'}, {code:720,label:'Other loans and liabilities'},
];
export const PART_C_GROUPS=[
 {label:'Current assets',fields:BUSINESS_CURRENT_ASSETS},
 {label:'Other assets',fields:BUSINESS_OTHER_ASSETS},
 {label:'Liabilities',fields:BUSINESS_DEBTS},
];
export const PART_C_ANNEX_FIELD={code:760,label:'Combined share from additional Part C annexes',signed:true};

function wholeShekels(value,signed=false) {
 if(typeof value!=='string')return null;
 const text=value.trim().replace(/^−/,'-');
 if(!/^-?(?:\d{1,12}|\d{1,3}(?:,\d{3}){1,3})$/.test(text))return null;
 const amount=Number(text.replaceAll(',',''));
 return signed||amount>=0?amount:null;
}

function readAmounts(definitions,fields,blanksAreZero) {
 const amounts={};
 const missing=[];
 const invalid=[];
 for(const {code,signed} of definitions){
  const entry=fields?.[code]??'';
  if(typeof entry==='string'&&entry.trim()===''){
   if(blanksAreZero===true)amounts[code]=0;
   else missing.push(code);
  }else{
   const value=wholeShekels(entry,signed);
   if(value===null)invalid.push(code);
   else amounts[code]=value;
  }
 }
 return invalid.length||missing.length?{status:'review-fields',invalid,missing}:{status:'reference',amounts};
}

const sumFields=(definitions,amounts)=>definitions.reduce((total,{code})=>total+amounts[code],0);

export const CAPITAL_STATEMENT_PRIVATE_RECORD_FIELDS = [...PRIVATE_PROPERTY_FIELDS.filter(({code})=>code>=30), ...PRIVATE_LIABILITY_FIELDS];

export function capitalStatementPrivateRecords({statementDate,rows=[],verified=false}={}) {
 if(!parseCalendarDate(statementDate))return {status:'date-needed'};
 if(!rows.length)return {status:'records-needed'};
 const totals={};
 for(const [index,{field,amount}] of rows.entries()){
  const definition=CAPITAL_STATEMENT_PRIVATE_RECORD_FIELDS.find(({code})=>String(code)===field);
  const value=definition?wholeShekels(amount,definition.signed):null;
  if(value===null)return {status:'review-row',row:index+1};
  const subtotal=(totals[field]??0)+value;
  if(!Number.isSafeInteger(subtotal))return {status:'review-total',field};
  totals[field]=subtotal;
 }
 for(const [field,amount] of Object.entries(totals)){
  if(wholeShekels(String(amount),true)===null)return {status:'review-total',field};
 }
 if(verified!==true)return {status:'confirmation-needed'};
 return {status:'reference',totals};
}

export function capitalStatementPartB({fields={},blanksAreZero=false}={}) {
 const parsed=readAmounts([...PART_B_GROUPS.flatMap(group=>group.fields),PART_B_ANNEX_FIELD],fields,blanksAreZero);
 if(parsed.status!=='reference')return parsed;
 const {amounts}=parsed;
 const totals=Object.fromEntries(PART_B_GROUPS.map(({start,net})=>[
  net,netInvestment(amounts[start],amounts[start+10],amounts[start+20],amounts[start+30]),
 ]));
 return {status:'reference',totals,annexes:amounts[450],net:totals[340]+totals[390]+totals[440]+amounts[450]};
}

const netInvestment=(capital,current,lent,borrowed)=>capital+current+lent-borrowed;

export function capitalStatementPartBAnnexes({statementDate,rows=[],verified=false}={}) {
 return capitalStatementAnnexTotals(statementDate,rows,verified,row=>{
  const capital=wholeShekels(row.capital,true);
  const current=wholeShekels(row.current,true);
  const lent=wholeShekels(row.lent);
  const borrowed=wholeShekels(row.borrowed);
  return [capital,current,lent,borrowed].includes(null)?null:netInvestment(capital,current,lent,borrowed);
 });
}

function percentageUnits(value) {
 if(typeof value!=='string'||!/^\d{1,3}(?:\.\d{1,6})?$/.test(value.trim()))return null;
 const [whole,fraction='']=value.trim().split('.');
 const units=BigInt(whole)*1_000_000n+BigInt(fraction.padEnd(6,'0'));
 return units<=100_000_000n?units:null;
}

function ownedNetEquity(equity,shareUnits) {
 const rounded=Number((BigInt(Math.abs(equity))*shareUnits+50_000_000n)/100_000_000n);
 return equity<0&&rounded!==0?-rounded:rounded;
}

function capitalStatementAnnexTotals(statementDate,rows,verified,readShare) {
 if(!parseCalendarDate(statementDate))return {status:'date-needed'};
 if(!rows.length)return {status:'annexes-needed'};
 const shares=[];
 for(const [index,row] of rows.entries()){
  const share=readShare(row);
  if(share===null)return {status:'review-annex',row:index+1};
  shares.push(share);
 }
 const total=shares.reduce((sum,share)=>sum+BigInt(share),0n);
 if(wholeShekels(String(total),true)===null)return {status:'review-annex-total'};
 if(verified!==true)return {status:'confirmation-needed'};
 return {status:'reference',shares,total:Number(total)};
}

export function capitalStatementPartCAnnexes({statementDate,rows=[],verified=false}={}) {
 return capitalStatementAnnexTotals(statementDate,rows,verified,row=>{
  const assets=wholeShekels(row.assets,true);
  const liabilities=wholeShekels(row.liabilities);
  const ownership=percentageUnits(row.ownership);
  return assets===null||liabilities===null||ownership===null?null:ownedNetEquity(assets-liabilities,ownership);
 });
}

export function capitalStatementPartC({fields={},blanksAreZero=false,ownership=''}={}) {
 const parsed=readAmounts([...PART_C_GROUPS.flatMap(group=>group.fields),PART_C_ANNEX_FIELD],fields,blanksAreZero);
 if(parsed.status!=='reference')return parsed;
 const shareUnits=percentageUnits(ownership);
 if(shareUnits===null)return {status:'review-ownership'};
 const {amounts}=parsed;
 const currentAssets=sumFields(BUSINESS_CURRENT_ASSETS,amounts);
 const assets=currentAssets+sumFields(BUSINESS_OTHER_ASSETS,amounts);
 const currentLiabilities=amounts[680]+amounts[690];
 const liabilities=sumFields(BUSINESS_DEBTS,amounts);
 const equity=assets-liabilities;
 const ownedEquity=ownedNetEquity(equity,shareUnits);
 return {status:'reference',currentAssets,assets,currentLiabilities,liabilities,equity,ownedEquity,annexes:amounts[760],net:ownedEquity+amounts[760]};
}

function businessAmount(value) {
 return Number.isSafeInteger(value)&&Math.abs(value)<100_000_000_000_000?value:wholeShekels(value,true);
}

export function capitalStatementTotals({fields={},blanksAreZero=false,business=null,previous=null,statementDate=''}={}) {
 const parsed=readAmounts([...PRIVATE_PROPERTY_FIELDS,...PRIVATE_LIABILITY_FIELDS],fields,blanksAreZero);
 if(parsed.status!=='reference')return parsed;
 const assetTotal=sumFields(PRIVATE_PROPERTY_FIELDS,parsed.amounts);
 const liabilityTotal=sumFields(PRIVATE_LIABILITY_FIELDS,parsed.amounts);
 const privateNet=assetTotal-liabilityTotal;
 const balanced=businessAmount(business?.balanced);
 const unbalanced=businessAmount(business?.unbalanced);
 const combinedNet=balanced!==null&&unbalanced!==null?privateNet+balanced+unbalanced:null;
 const priorTotal=previous?wholeShekels(previous.amount,true):null;
 const priorDateValid=previous&&parseCalendarDate(previous.date)&&parseCalendarDate(statementDate)&&previous.date<statementDate;
 const change=combinedNet!==null&&priorTotal!==null&&priorDateValid?{date:previous.date,priorTotal,difference:combinedNet-priorTotal}:null;
 return {status:'reference',assetTotal,liabilityTotal,privateNet,combinedNet,change};
}
