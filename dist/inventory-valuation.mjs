import {calendarAnniversary,parseCalendarDate} from './service-calendar.mjs';

export const INVENTORY_EVENTS = {
 closure: 'Business or part of a business stopped or transferred',
 withdrawal: 'Inventory removed without full consideration',
 conversion: 'Inventory converted into a fixed asset in the same business',
};

export const RENTAL_INVENTORY_EVENTS = {
 building: 'Qualifying building converted to rental or institutional rental',
 lot: 'Qualifying lot in an approved rental-building plan',
 transfer: 'Qualifying property transfer to the owners’ company as required by the Investment Center',
};

function cents(value,label) {
 if (!Number.isFinite(value)||value<0||value>1e9||value!==Math.round(value*100)/100) {
  throw new RangeError('Enter '+label+' in shekels and agorot.');
 }
 return Math.round(value*100);
}

export function inventoryHoldingReference(acquiredOn='',convertedOn='') {
 if (acquiredOn===''&&convertedOn==='') return null;
 const anniversary=calendarAnniversary(acquiredOn,4);
 if (!anniversary||!parseCalendarDate(convertedOn)||convertedOn<acquiredOn) {
  throw new RangeError('Enter both calendar dates for the same asset. Conversion must be on or after acquisition.');
 }
 if (convertedOn===anniversary) return {anniversary,relation:'on',held:null};
 return convertedOn<anniversary
  ? {anniversary,relation:'before',held:'under'}
  : {anniversary,relation:'after',held:'elapsed'};
}

export function inventoryHoldingStatus(verifiedStatus,reference) {
 if (verifiedStatus&&reference?.held&&verifiedStatus!==reference.held) {
  throw new RangeError('The selected holding period disagrees with the dates. Check both before calculating.');
 }
 return verifiedStatus||reference?.held||null;
}

function inventoryPaymentLimit(remaining,sale,proceeds,label) {
 if (sale==='whole') return remaining;
 if (sale!=='part') throw new RangeError('Choose the later inventory sale status.');
 return Math.min(remaining,cents(proceeds,label));
}

function originalCostComponents({original, additions, depreciation}) {
 const gross=cents(original,'the verified original cost before additions');
 const extra=cents(additions,'verified additions to the original cost');
 const reduction=cents(depreciation,'verified depreciation that reduces tax cost');
 const remaining=gross+extra-reduction;
 if (remaining<0) throw new RangeError('Check the cost records. The depreciation entered exceeds the original cost and verified additions.');
 return {original:gross/100,additions:extra/100,depreciation:reduction/100,remaining:remaining/100};
}

function propertyIndex(value,label) {
 if (!Number.isFinite(value)||value<=0||value>1e6||Math.round(value*1e6)/1e6!==value) {
  throw new RangeError('Enter '+label+' as a positive index with up to six decimals.');
 }
 return BigInt(Math.round(value*1e6));
}

function roundPropertyAgorot(numerator,denominator) {
 const amount=Number((2n*numerator+denominator)/(2n*denominator));
 if(!Number.isSafeInteger(amount)||amount>1e11) throw new RangeError('Check the scale of the index values and expenses.');
 return amount;
}

function propertyLaterExpensePayments(eventDate,eventIndex,payments) {
 if (!parseCalendarDate(eventDate)) throw new RangeError('Enter the accepted conversion date for the expense calculation.');
 if (!Array.isArray(payments)||payments.length<1||payments.length>40) throw new RangeError('Enter between one and 40 later payments.');
 const index=propertyIndex(eventIndex,'the verified index on the conversion date');
 let numerator=0n,denominator=1n;
 const rows=payments.map(({date,expense,charges,paymentIndex},i)=>{
  const row=i+1;
  if (!parseCalendarDate(date)||date<=eventDate) throw new RangeError('Payment '+row+' must be after the conversion date.');
  const principal=cents(expense,'eligible expenses for payment '+row);
  const paidCharges=cents(charges,'interest and linkage paid for payment '+row);
  const payment=propertyIndex(paymentIndex,'the verified index for payment '+row);
  const adjusted=BigInt(principal+paidCharges)*index;
  numerator=numerator*payment+adjusted*denominator;
  denominator*=payment;
  return {date,eligiblePaid:(principal+paidCharges)/100,value:roundPropertyAgorot(adjusted,payment)/100};
 });
 return {rows,amount:roundPropertyAgorot(numerator,denominator)};
}

function propertyEntryCost(status,remainingCost,components,eventDate) {
 if (components==null) return {status,cost:cents(remainingCost,'the verified remaining acquisition value')/100};
 const acquisition=cents(components.acquisition,'the established acquisition value');
 const expenses=cents(components.expenses,'the eligible expenses through conversion');
 const laterPayments=components.laterPayments==null?null:
  propertyLaterExpensePayments(eventDate,components.eventIndex,components.laterPayments);
 const laterExpenseValue=laterPayments?.amount??cents(components.laterExpenseValue,'the verified statutory value of later-paid expenses');
 const depreciation=cents(components.depreciation,'the verified depreciation reduction');
 const remaining=acquisition+expenses+laterExpenseValue-depreciation;
 if (remaining<0) throw new RangeError('The depreciation entered exceeds the acquisition value and eligible expenses. Check the property tax records.');
 return {status,cost:remaining/100,...(laterPayments&&{propertyPayments:laterPayments.rows}),propertyComponents:{
  acquisition:acquisition/100,expenses:expenses/100,laterExpenseValue:laterExpenseValue/100,depreciation:depreciation/100,
 }};
}

export function inventoryEntryReference({asset, held, acquiredOn, convertedOn, rentalApproval, remainingCost, originalCost, propertyCost, sale, outstandingTax, proceeds, verified} = {}) {
 if (verified!==true) throw new RangeError('Confirm the conversion, holding period and applicable rule first.');
 const holding=inventoryHoldingStatus(held,inventoryHoldingReference(acquiredOn,convertedOn));
 if (!['capital','property'].includes(asset)||!['under','elapsed'].includes(holding)) {
  return {status:'review'};
 }
 if (holding==='under') {
  if (asset==='property') return propertyEntryCost('continuing-cost',remainingCost,propertyCost,convertedOn);
  if (originalCost!=null) {
   const costComponents=originalCostComponents(originalCost);
   return {status:'continuing-cost',cost:costComponents.remaining,costComponents};
  }
  return {status:'continuing-cost',cost:cents(remainingCost,'the verified remaining cost')/100};
 }
 if (asset==='property') {
  if (rentalApproval==='verified') {
   return propertyEntryCost('rental-exempt',remainingCost,propertyCost,convertedOn);
  }
  if (rentalApproval!=='outside') return {status:'approval-review'};
 }
 if (sale==='unsold') return {status:'deferred',payment:0,unpaid:null};
 const unpaid=cents(outstandingTax,'verified remaining tax on the conversion');
 const payment=inventoryPaymentLimit(unpaid,sale,proceeds,'consideration received on this partial sale');
 return {status:'deferred',payment:payment/100,unpaid:(unpaid-payment)/100};
}

export function inventorySaleLedger({assessedTax, paidTax, sales, verified} = {}) {
 if (verified!==true) throw new RangeError('Confirm the deferred assessment, conversion tax paid and sale records.');
 if (!Array.isArray(sales)||sales.length<1||sales.length>40) throw new RangeError('Enter between one and 40 later sales.');
 const assessed=cents(assessedTax,'the assessed conversion tax');
 const paid=cents(paidTax,'the verified amount already paid against that tax');
 if (paid>assessed) throw new RangeError('Reconcile the payments. The entered principal payments exceed the assessed conversion tax.');
 let deferred=assessed;
 const rows=sales.map(({sale,proceeds},index)=>{
  if (sale==='whole'&&index!==sales.length-1) throw new RangeError('A sale of all remaining stock must be the last sale.');
  const applied=inventoryPaymentLimit(deferred,sale,proceeds,'consideration received for sale '+(index+1));
  deferred-=applied;
  return {sale,proceeds:sale==='part'?proceeds:null,applied:applied/100,deferred:deferred/100};
 });
 const activated=assessed-deferred;
 return {rows,activated:activated/100,deferred:deferred/100,paid:paid/100,
  activatedUnpaid:Math.max(0,activated-paid)/100,paidAboveReference:Math.max(0,paid-activated)/100,
  totalUnpaid:(assessed-paid)/100};
}

export function inventoryValuation({
 event, basis, marketValue, agreedPrice, priceAccepted, land, writtenSale, rentalEvent, taxCost, cash, verified,
} = {}) {
 if (!Object.hasOwn(INVENTORY_EVENTS,event)) throw new RangeError('Choose the verified inventory event.');
 if (verified!==true) throw new RangeError('Confirm the event and independently supported tax figures.');
 const cost=cents(taxCost,'the verified inventory cost');
 const cashReceived=cents(cash,'the cash received');
 let deemed;
 if (basis==='rental-cost') {
  if (event==='closure'||!Object.hasOwn(RENTAL_INVENTORY_EVENTS,rentalEvent)) {
   throw new RangeError('Use the cost exception only for a verified §85(d)(1) event under §85(a)(2).');
  }
  if ((rentalEvent==='transfer')!==(event==='withdrawal')) {
   throw new RangeError('Choose the matching inventory removal or conversion event for the rental exception.');
  }
  deemed=cost;
 } else if (basis==='accepted-price') {
  if (event==='conversion'||priceAccepted!==true||typeof land!=='boolean'||(land&&writtenSale!==true)) {
   throw new RangeError('The agreed price requires an accepted sale price and a written sale for real property.');
  }
  deemed=cents(agreedPrice,'the accepted price');
 } else if (basis==='market') {
  deemed=cents(marketValue,'the verified unencumbered market value');
 } else {
  throw new RangeError('Choose the applicable valuation basis.');
 }
 return {
  deemedProceeds:deemed/100,
  cashReceived:cashReceived/100,
  inventoryDifference:(deemed-cost)/100,
  fixedAssetBasis:event==='conversion'&&basis!=='rental-cost'?deemed/100:null,
 };
}

export const RENTAL_RESALE_LAWS = {
 property: 'Real Estate Taxation Law',
 'rental-1981': 'Section 4 of the 1981 residential rental encouragement law',
 'chapter-seven': 'Chapter Seven 1 of the Encouragement of Capital Investments Law',
};

function isCalendarDate(value) {
 if (typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000')) return false;
 const date=new Date(value+'T00:00:00Z');
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}

export function rentalResaleBasis({asset, law, interest, saleDate, basisDate, basisValue, saleValue, verified} = {}) {
 if (asset==='bare-lot'||law==='other') return {status:'outside'};
 if (!['building','lot-with-building'].includes(asset)||!Object.hasOwn(RENTAL_RESALE_LAWS,law)||verified!==true) {
  return {status:'review'};
 }
 if (!['whole','part'].includes(interest)) throw new RangeError('Choose the whole property or the part that was sold.');
 if (!isCalendarDate(saleDate)||!isCalendarDate(basisDate)||basisDate>saleDate) {
  throw new RangeError('Enter valid dates. The acquisition day must be on or before the later sale.');
 }
 const basis=cents(basisValue,'the verified acquisition value of the interest sold');
 const nominalDifference=saleValue==null?null:(cents(saleValue,'the sale value of the same interest')-basis)/100;
 return {status:'carried',interest,saleDate,basisDate,basisValue:basis/100,nominalDifference};
}

export const INSTITUTIONAL_RATE_PERIODS = [
 {label:'From the first rental date', individual:29, company:11},
 {label:'From the tax year after the first rental period ends', individual:27.5, company:9},
 {label:'From the tax year after the second rental period ends', individual:25.5, company:7},
 {label:'From the tax year after the third rental period ends', individual:24, company:5},
];

export function institutionalRentalTax({kind, taxpayer, period, tender, taxable, verified} = {}) {
 if (verified!==true) throw new RangeError('Confirm the applicable scheme and the verified taxable amount.');
 if (!['rent','sale','dividend'].includes(kind)) throw new RangeError('Choose the type of qualifying income.');
 const basis=cents(taxable,'the qualifying taxable amount');
 let rate=20;
 if (kind!=='dividend') {
  if (!['individual','company'].includes(taxpayer)||typeof tender!=='boolean') throw new RangeError('Choose the applicable taxpayer and tender treatment.');
  const selected=tender?0:period;
  if (!Number.isInteger(selected)||!INSTITUTIONAL_RATE_PERIODS[selected]) throw new RangeError('Choose the verified statutory rate tier.');
  rate=INSTITUTIONAL_RATE_PERIODS[selected][taxpayer];
 }
 // Rates are whole or half percentage points. Round only the displayed component to an agora.
 const tax=Math.round(basis*(rate*2)/200)/100;
 return {rate,tax};
}

export function institutionalDepreciationOffset({phase, income, depreciation, otherInstitutionalIncome, priorUsed, section28Used, verified} = {}) {
 if (verified!==true) throw new RangeError('Confirm the approved plan, the five-year status and the reported amounts.');
 if (!['restricted','after'].includes(phase)) throw new RangeError('Choose whether the five-year restriction still applies.');
 const propertyIncome=cents(income,'taxable income before depreciation');
 const allowance=cents(depreciation,'the verified depreciation amount');
 const ownDeduction=Math.min(propertyIncome,allowance);
 const excess=allowance-ownDeduction;
 const prior=phase==='after'?cents(priorUsed,'earlier offsets of the same loss'):0;
 const allowedOffset=phase==='restricted'
  ? Math.min(excess,cents(otherInstitutionalIncome,'available taxable income from other institutional-rental buildings'))
  : cents(section28Used,'the verified excess already used under §28');
 if (prior+allowedOffset>excess) throw new RangeError('Earlier offsets and the recorded §28 offset exceed the depreciation loss available.');
 return {
  ownDeduction:ownDeduction/100,
  taxableAfterDeduction:(propertyIncome-ownDeduction)/100,
  excess:excess/100,
  priorUsed:prior/100,
  allowedOffset:allowedOffset/100,
  remaining:(excess-prior-allowedOffset)/100,
 };
}

export function diamondInventoryValue({
 year, acquired, carats, cost, evidence, saleEstimate, completionCosts, saleCosts, priceList, verified,
} = {}) {
 if (verified!==true) throw new RangeError('Confirm the diamond inventory, date, cost and supporting records.');
 if (!Number.isInteger(year)||year<2017||year>9997) throw new RangeError('Enter a supported calendar tax year starting in 2017.');
 const date=new Date(typeof acquired==='string'?acquired+'T00:00:00Z':NaN);
 if (!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==acquired||acquired<'2017-01-01'||acquired>year+'-12-31') {
  throw new RangeError('Use a verified purchase date from 1 January 2017 through the selected year-end.');
 }
 if (!Number.isFinite(carats)||carats<=0) throw new RangeError('Enter the verified weight in carats.');
 const original=cents(cost,'inventory cost');
 const anniversary=new Date(date);
 anniversary.setUTCMonth(date.getUTCMonth()+13,1);
 const endOfMonth=new Date(anniversary);
 endOfMonth.setUTCMonth(endOfMonth.getUTCMonth()+1,0);
 anniversary.setUTCDate(Math.min(date.getUTCDate(),endOfMonth.getUTCDate()));
 const holdingReference=anniversary.toISOString().slice(0,10);
 const base={holdingReference,cost,allowance:0,closingValue:cost};
 if (carats<1) return {...base,status:'under-weight'};
 if (holdingReference>year+'-12-31') return {...base,status:'held-too-short'};
 if (!['centre','gemologist','other'].includes(evidence)||(carats>3&&evidence==='other')) {
  return {...base,status:'evidence-review',allowance:null,closingValue:null};
 }
 const market=cents(saleEstimate,'estimated selling price')-cents(completionCosts,'completion costs')-cents(saleCosts,'selling costs');
 if (market<0) throw new RangeError('Check the valuation when the estimated costs exceed the selling price.');
 const value=evidence==='other'?Math.max(market,cents(priceList,'listed price')):market;
 const closing=Math.min(original,value);
 return {...base,status:'calculated',marketValue:value/100,allowance:(original-closing)/100,closingValue:closing/100};
}

export function perpetualDiamondCost({method, movements, verified} = {}) {
 if (verified!==true) throw new RangeError('Confirm that this pool and chronological records use the chosen cost method.');
 if (!['fifo','average'].includes(method)||!Array.isArray(movements)||!movements.length||movements.length>100) {
  throw new RangeError('Choose a cost method and enter between one and 100 movements.');
 }
 const lots=[];
 let quantity=0, inventory=0, totalIssued=0;
 const rows=movements.map(({kind,quantity:units,cost},index)=>{
  const entry=index+1;
  const scaled=Math.round(units*1000);
  if (!Number.isFinite(units)||units<=0||units>1e6||scaled/1000!==units||!['receipt','issue'].includes(kind)) {
   throw new RangeError('Movement '+entry+' needs a positive quantity with up to three decimal places.');
  }
  let issued=0;
  if (kind==='receipt') {
   const received=cents(cost,'the cost of receipt '+entry);
   if (method==='fifo') lots.push({quantity:scaled,cost:received});
   quantity+=scaled;
   inventory+=received;
  } else {
   if (scaled>quantity) throw new RangeError('Movement '+entry+' issues more than the stock on hand.');
   if (method==='average') {
    issued=scaled===quantity?inventory:inventory*scaled/quantity;
   } else {
    let remaining=scaled;
    while (remaining>0) {
     const lot=lots[0], used=Math.min(remaining,lot.quantity);
     const usedCost=used===lot.quantity?lot.cost:lot.cost*used/lot.quantity;
     issued+=usedCost;
     remaining-=used;
     lot.quantity-=used;
     lot.cost-=usedCost;
     if (lot.quantity===0) lots.shift();
    }
   }
   quantity-=scaled;
   inventory=quantity===0?0:inventory-issued;
   totalIssued+=issued;
  }
  return {entry,kind,quantity:units,issueCost:issued/100,quantityOnHand:quantity/1000,valueOnHand:inventory/100};
 });
 return {method,rows,closingQuantity:quantity/1000,closingCost:inventory/100,totalIssuedCost:totalIssued/100};
}
