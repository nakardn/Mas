import {calendarAnniversary, parseCalendarDate} from './service-calendar.mjs';

export const REIT_RATES=Object.freeze({ordinary:.47,rental:.20,capital:.25,irregular:.70});
export const REIT_EXAMPLE=Object.freeze({ordinary:4000,rental:3000,capital:2000,irregular:1000});
export function reitWithholding(input){
 if(input.year!==2026)throw new RangeError('Only the stated ordinary 2026 scope is supported.');
 if(input.classificationVerified!==true||input.holderScopeVerified!==true)throw new RangeError('Verify both the income classification and individual rate scope.');
 const components=Object.entries(REIT_RATES).map(([kind,rate])=>{const gross=input[kind];if(typeof gross!=='number'||!Number.isFinite(gross)||gross<0||gross>1e9)throw new RangeError('Amounts must be finite numbers between zero and one billion shekels.');return {kind,gross,rate,withholding:gross*rate,cash:gross-gross*rate};});
 const gross=components.reduce((s,c)=>s+c.gross,0),withholding=components.reduce((s,c)=>s+c.withholding,0);
 return {year:2026,components,gross,withholding,cash:gross-withholding,finalAnnualTax:null,refundOrDebt:null,fundTax:null,eligibilityDetermined:false};
}

export const REIT_RENTAL_HOUSING_AMENDMENT_DATE = '2026-03-31';
const ACQUISITION_START = '2016-06-07';
const ACQUISITION_END = '2033-12-31';

const FUND_INCOME_RATES={irregular:[70,60],rental:[20,null],shortHeld:[null,23],other:[null,null]};

export function reitIncomeAttribution({category, earnedYear, transferDate = '', total, transferred,
 shareholderShare, confirmed} = {}) {
 if(confirmed!==true) throw new RangeError('Confirm the tax category, covered transfer and verified taxable amounts.');
 if(!Object.hasOwn(FUND_INCOME_RATES,category)||!Number.isInteger(earnedYear)||earnedYear<2023||earnedYear>2026) throw new RangeError('Choose an income category and a fund tax year from 2023 through 2026.');
 if([total,transferred,shareholderShare].some(value=>!Number.isFinite(value)||value<0||value>1e10)) throw new RangeError('Enter verified amounts from zero to ₪10 billion.');
 const [base,paid,holder]=[total,transferred,shareholderShare].map(value=>Math.round(value*100));
 if(paid>base||holder>paid) throw new RangeError('The shareholder amount must fit within the timely transfer and the transfer within fund taxable income.');
 const date=parseCalendarDate(transferDate), shareholderYear=date?.getUTCFullYear();
 if(paid&&(!date||shareholderYear<earnedYear||shareholderYear>earnedYear+1)) throw new RangeError('Enter the verified transfer date for these amounts.');
 const retained=base-paid;
 const [holderRate,fundRate]=FUND_INCOME_RATES[category];
 const component=(value,rate)=>({base:value/100,rate,tax:rate===null&&value?null:Math.round(value*(rate??0)/100)/100});
 return {fundYear:earnedYear,shareholderYear:holder?shareholderYear:null,transferred:paid/100,
  shareholder:component(holder,holderRate),fund:component(retained,fundRate)};
}

export function reitAssociationAttribution({acquired, control, fundHolding, annualResult, assets, liabilities,
 otherProfitRights, postAcquisitionResult, historical, confirmed} = {}) {
 if(confirmed!==true) throw new RangeError('Verify the association, acquisition and holdings through year end.');
 const date=parseCalendarDate(acquired), year=date?.getUTCFullYear();
 if(!date||year<2023||year>2026) throw new RangeError('Enter a qualifying acquisition from 2023 through 2026.');
 const percent=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max;
 if(!percent(control,50,100)) throw new RangeError('Verify at least 50% of the means of control were acquired in qualifying purchases and are still held.');
 if(!percent(fundHolding,0,100)||!percent(otherProfitRights,0,100)) throw new RangeError('Enter verified holding and profit-right percentages from 0 to 100.');
 const amount=(value,signed=false)=>Number.isFinite(value)&&Math.abs(value)<=1e10&&(signed||value>=0);
 if(!amount(annualResult,true)||!amount(postAcquisitionResult,true)||!amount(assets)||!amount(liabilities)){
  throw new RangeError('Enter the verified amounts up to ₪10 billion. Use a negative number for a loss.');
 }
 const end=Date.UTC(year+1,0,1);
 const days=(end-date)/86400000, fullDays=(end-Date.UTC(year,0,1))/86400000;
 const fraction=fundHolding/100;
 let legacy=null;
 if(historical){
  const {eligibleProfit, holding, paidOn=''}=historical;
  if(!amount(eligibleProfit)||!percent(holding,0,100)||(paidOn&&(!parseCalendarDate(paidOn)||paidOn<acquired))){
   throw new RangeError('Check the verified historic profit, holding percentage and payment date.');
  }
  const reference=calendarAnniversary(acquired,4);
  legacy={base:eligibleProfit*holding/100, reference, later:paidOn?paidOn>reference:null};
 }
 return {days,fullDays,fundResult:annualResult*days/fullDays*fraction,
  fundAssets:assets*fraction,fundLiabilities:liabilities*fraction,
  otherResult:postAcquisitionResult*otherProfitRights/100,legacy};
}

export function reitSupervisedResale({rentalStart,sale,value,certification,followup,conditionalTax=null,confirmed} = {}) {
 if(confirmed!==true) throw new RangeError('Confirm the qualifying property category, continuous rental period and sale facts.');
 if(!parseCalendarDate(rentalStart)||!parseCalendarDate(sale)||sale<rentalStart) throw new RangeError('Enter the rental start and sale dates in chronological order.');
 const firstSale=calendarAnniversary(rentalStart,15), fullTerm=calendarAnniversary(rentalStart,20);
 if(!firstSale||!fullTerm) throw new RangeError('Use a rental start date with valid 15- and 20-year references.');
 if(sale<firstSale) return {status:'before-15',firstSale,fullTerm};
 if(sale>=fullTerm) return {status:'at-or-after-20',firstSale,fullTerm};
 if(!Number.isFinite(value)||value<=0||value>1e10) throw new RangeError('Enter a positive verified sale value up to ₪10 billion.');
 if(!['approved','absent','pending'].includes(certification)||!['current','missing','pending'].includes(followup)) {
  throw new RangeError('Check the government housing company approval and annual certificates.');
 }
 const special=Math.round(Math.round(value*100)*15/100)/100;
 const status=certification==='absent'||(certification==='approved'&&followup==='missing')?'special':
  certification==='approved'&&followup==='current'?'conditional':'review';
 if(status==='conditional'&&conditionalTax!==null&&(!Number.isFinite(conditionalTax)||conditionalTax<0||conditionalTax>1e10)) {
  throw new RangeError('Enter a verified tax amount up to ₪10 billion under the continuing-rental route.');
 }
 return {status,firstSale,fullTerm,special,initial:status==='conditional'?conditionalTax:null};
}

export function reitListedTransfer({transfer, reviewDate, saleDate = '', saleProceeds = null,
 units, prices = [], confirmed} = {}) {
 if(!parseCalendarDate(transfer)||!parseCalendarDate(reviewDate)||reviewDate<transfer||
  (saleDate&&(!parseCalendarDate(saleDate)||saleDate<transfer||saleDate>reviewDate))) {
  throw new RangeError('Enter valid transfer, review and sale dates in chronological order.');
 }
 const windowEnd=calendarAnniversary(ACQUISITION_START,7);
 if(transfer<ACQUISITION_START||transfer>windowEnd) return {status:'outside-window',windowEnd};
 if(confirmed!==true) throw new RangeError('Confirm the historical transfer period, trustee records and applicable valuations.');
 if(!Number.isSafeInteger(units)||units<=0||units>1e9) throw new RangeError('Enter between one and one billion shares for this tranche.');
 const end=calendarAnniversary(transfer,5);
 if(saleDate===end) return {status:'boundary',end};
 if(saleDate&&saleDate<end){
  if(!Number.isFinite(saleProceeds)||saleProceeds<0||saleProceeds>1e12) throw new RangeError('Enter the verified total sale proceeds for this tranche.');
  return {status:'actual-sale',end,event:saleDate,proceeds:saleProceeds};
 }
 if(reviewDate<end) return {status:'open',end};
 if(!prices.length) return {status:'prices-needed',end};
 if(prices.length!==30||prices.some(price=>!Number.isFinite(price)||price<0||price>1e6)) {
  throw new RangeError('Enter all 30 verified trading-day closing prices in shekels, in order.');
 }
 const average=prices.reduce((sum,price)=>sum+price,0)/30;
 return {status:'deemed-sale',end,event:end,average,proceeds:average*units,reacquisitionDate:saleDate?end:null};
}

export function reitFounderTransfer({purchase, shareConsideration, otherConsideration, propertyValue,
 propertyForShares, ordinaryTaxOnOther = null, listing, ordinaryTaxOnAll = null, confirmed} = {}) {
 if(confirmed!==true) throw new RangeError('Confirm the qualifying pre-listing transfer and the statutory valuations.');
 if(!parseCalendarDate(purchase)||!['pending','timely','missed'].includes(listing)) throw new RangeError('Enter the acquisition date and listing status.');
 const toCents=value=>{
  if(!Number.isFinite(value)||value<0||value>1e10) throw new RangeError('Enter amounts from zero to ₪10 billion.');
  return Math.round(value*100);
 };
 const shares=toCents(shareConsideration), other=toCents(otherConsideration);
 const property=toCents(propertyValue), allocated=toCents(propertyForShares);
 if(!shares||!property||!allocated||allocated>property||(other===0&&property!==allocated)||(other>0&&property===allocated)){
  throw new RangeError('Reconcile the shares, other consideration and the property allocated to each.');
 }
 const split=other>shares;
 const reducedBase=split?allocated:property;
 const ordinaryBase=property-reducedBase;
 const reducedTax=Math.round(reducedBase/200);
 const ordinaryTax=split?(ordinaryTaxOnOther===null?null:toCents(ordinaryTaxOnOther)):0;
 const initial=ordinaryTax===null?null:reducedTax+ordinaryTax;
 let additional=null;
 if(listing==='missed'&&initial!==null&&ordinaryTaxOnAll!==null){
  const full=toCents(ordinaryTaxOnAll);
  if(full<initial) throw new RangeError('Reconcile the full ordinary tax with the initial purchase-tax amount.');
  additional=full-initial;
 }
 return {split,shareConsideration:shares/100,otherConsideration:other/100,reducedBase:reducedBase/100,
  ordinaryBase:ordinaryBase/100,propertyForShares:allocated/100,propertyForOther:(property-allocated)/100,
  reducedTax:reducedTax/100,initial:initial===null?null:initial/100,additional:additional===null?null:additional/100,
  indexationStarts:listing==='missed'?purchase:null};
}

export function reitPurchaseTax({purchase, reviewDate, value, ordinaryTax = null, listing, shortHolding,
 alreadyProductive, conversionReference = '', productive = '', confirmed} = {}) {
 if (confirmed!==true) throw new RangeError('Confirm the covered purchase and verified reference amounts and dates.');
 if (!parseCalendarDate(purchase)||!parseCalendarDate(reviewDate)||reviewDate<purchase) {
  throw new RangeError('Enter valid purchase and review dates in chronological order.');
 }
 if (!['met','failed','pending'].includes(listing)||!['met','failed','pending'].includes(shortHolding)) {
  throw new RangeError('Choose the verified or pending status of each condition.');
 }
 if (!Number.isFinite(value)||value<=0||value>1e10) throw new RangeError('Enter a positive verified acquisition value up to ₪10 billion.');
 const reducedCents=Math.round(Math.round(value*100)/200);
 if (alreadyProductive!==true&&productive&&(!parseCalendarDate(productive)||productive<purchase||productive>reviewDate)) {
  throw new RangeError('Check the actual income-producing date against the acquisition and review dates.');
 }
 let conversion='pending';
 if (alreadyProductive===true) conversion='met';
 else if (conversionReference) {
  if (!parseCalendarDate(conversionReference)||conversionReference<purchase) {
   throw new RangeError('Check the conversion reference and any actual income-producing date.');
  }
  if (productive) conversion=productive<=conversionReference?'met':'failed';
  else if (reviewDate>conversionReference) conversion='failed';
 }
 const conditions={listing,conversion,shortHolding};
 const states=Object.values(conditions);
 const status=states.includes('failed')?'difference':states.includes('pending')?'pending':'no-trigger';
 let principal=null;
 if(status==='difference'&&ordinaryTax!==null){
  if (!Number.isFinite(ordinaryTax)||ordinaryTax<0||ordinaryTax>1e10||Math.round(ordinaryTax*100)<reducedCents) {
   throw new RangeError('Check the ordinary acquisition-date tax against the reduced tax.');
  }
  principal=(Math.round(ordinaryTax*100)-reducedCents)/100;
 }
 return {conditions,status,reduced:reducedCents/100,principal,indexationStarts:status==='difference'?purchase:null};
}

export function reitShareLoss({saleYear, transferYear, loss, usedElsewhere, attributed, depreciation, irregular,
 alreadyTaxed, confirmed} = {}) {
 if (confirmed !== true) throw new RangeError('Confirm the share sale, the same fund and the income breakdown.');
 if ([saleYear,transferYear].some(year=>!Number.isInteger(year)||year<2023||year>2026)) {
  throw new RangeError('Choose tax years from 2023 to 2026.');
 }
 const amounts=[loss,usedElsewhere,attributed,depreciation,irregular,alreadyTaxed];
 if(amounts.some(value=>!Number.isFinite(value)||value<0||value>1e10)) throw new RangeError('Enter amounts from zero to ₪10 billion.');
 const [saleLoss,otherOffset,regularIncome,depreciationIncome,irregularIncome,dividends]=amounts.map(value=>Math.round(value*100));
 if(otherOffset>saleLoss) throw new RangeError('Loss already used elsewhere cannot exceed the sale loss.');
 const sameYear=saleYear===transferYear;
 const available=saleLoss-otherOffset;
 const income=regularIncome+depreciationIncome;
 const applied=sameYear?Math.min(available,income):0;
 return {sameYear,available:available/100,eligible:sameYear?income/100:0,applied:applied/100,
  remainingLoss:(available-applied)/100,remainingAttributed:(income-applied)/100,
  irregular:irregularIncome/100,alreadyTaxed:dividends/100};
}

export function reitDistributionTests({year, taxableIncome, exemptIncome, nondeductibleExpenses, annualTransferred,
 sale, depreciation, confirmed} = {}) {
 if (confirmed !== true) throw new RangeError('Confirm the income categories and the amounts transferred by each reference date.');
 if (!Number.isInteger(year)||year<2023||year>2026) throw new RangeError('Choose a tax year from 2023 to 2026.');
 const cents=(value, signed=false)=>{
  if (!Number.isFinite(value)||Math.abs(value)>1e10||(!signed&&value<0)) throw new RangeError('Check the entered amounts. Each is limited to ₪10 billion.');
  return Math.sign(value)*Math.round(Math.abs(value)*100);
 };
 const annualDate=`${year+1}-04-30`;
 const base=cents(taxableIncome,true)+cents(exemptIncome)-cents(nondeductibleExpenses);
 const compare=(minimum,transferred,date)=>({minimum:minimum/100,transferred:transferred/100,
  difference:Math.max(0,minimum-transferred)/100,date});
 const annual={...compare(Math.max(0,Math.ceil(base*9/10)),cents(annualTransferred),annualDate),base:base/100};
 let property=null;
 if(sale){
  if(!['capital','appreciation'].includes(sale.kind)||!parseCalendarDate(sale.date)||Number(sale.date.slice(0,4))!==year){
   throw new RangeError('Choose the gain type and a sale date in the selected year.');
  }
  const gain=cents(sale.gain), exception=cents(sale.exception??0);
  if(exception>gain||(exception>0&&sale.kind!=='appreciation')){
   throw new RangeError('The verified exchange exception can only reduce eligible real-estate appreciation, up to the amount of that gain.');
  }
  property={...compare(gain-exception,cents(sale.transferred),calendarAnniversary(sale.date,1)),gain:gain/100,exception:exception/100};
 }
 let optional=null;
 if(depreciation){
  const amount=cents(depreciation.amount);
  if(!parseCalendarDate(depreciation.date)||depreciation.date<`${year}-01-01`) throw new RangeError('Enter the optional depreciation distribution date for the selected income year.');
  optional={amount:amount/100,date:annualDate,within:depreciation.date<=annualDate};
 }
 return {annual,property,optional};
}

export function reitAssetTests({date, listedOn = '', ordinaryProperty, rentalHousing, israeliProperty,
 constructionValue, paidConstructionCost, financialAssets, issueProceeds, otherAssets, loans, confirmed} = {}) {
 if (confirmed !== true) throw new RangeError('Confirm the classifications, amounts and annual valuation method.');
 if (!parseCalendarDate(date) || date < REIT_RENTAL_HOUSING_AMENDMENT_DATE || !['06-30','12-31'].includes(date.slice(5))) {
  throw new RangeError('Enter 30 June or 31 December under the amended rules.');
 }
 if (listedOn && !parseCalendarDate(listedOn)) throw new RangeError('Enter a valid listing date.');
 const listed = Boolean(listedOn && listedOn <= date);
 const amounts = [ordinaryProperty,rentalHousing,israeliProperty,constructionValue,paidConstructionCost,financialAssets,issueProceeds,otherAssets];
 if (listed) amounts.push(loans);
 if (amounts.some(value=>!Number.isSafeInteger(value)||value<0||value>1e12)) {
  throw new RangeError('Use whole shekels from zero to one trillion for each amount.');
 }
 const realEstate = ordinaryProperty + rentalHousing;
 const total = realEstate + constructionValue + financialAssets + otherAssets;
 if (!total || israeliProperty > realEstate || issueProceeds > financialAssets) {
  throw new RangeError('Check the total asset value and the two amounts already included in other rows.');
 }
 const constructionWithinCap = paidConstructionCost * 100 <= total * 20;
 const assetBase = realEstate + financialAssets;
 const qualifyingMix = constructionWithinCap ? assetBase + constructionValue : null;
 const postListingAssets = realEstate + issueProceeds;
 const loanLimit = (ordinaryProperty*60 + rentalHousing*80 + (total-realEstate)*20)/100;
 return {listed,total,constructionWithinCap, rows:[
  {id:'construction', amount:paidConstructionCost, base:total, rate:20, pass:constructionWithinCap},
  {id:'permitted', amount:qualifyingMix, base:total, rate:95, pass:qualifyingMix===null?null:qualifyingMix*100>=total*95},
  {id:'israel', amount:israeliProperty, base:realEstate, rate:75, pass:realEstate===0?null:israeliProperty*100>=realEstate*75},
  ...(listed?[
   {id:'listed-share', amount:postListingAssets, base:total, rate:75, pass:postListingAssets*100>=total*75},
   {id:'listed-floor', amount:postListingAssets, limit:200e6, pass:postListingAssets>=200e6},
   {id:'borrowing', amount:loans, limit:loanLimit, pass:loans<=loanLimit},
  ]:[]),
 ]};
}

export function reitRentalHousingDates({purchase, productive = '', areaVerified, rightsFiled = '',
 priorPeriodOpen, approvedUntil = '', above250Verified, confirmed} = {}) {
 if (confirmed !== true) throw new RangeError('Confirm the acquisition and the applicable property records.');
 if (!parseCalendarDate(purchase)) throw new RangeError('Enter a valid acquisition date.');
 if (purchase < ACQUISITION_START || purchase > ACQUISITION_END) return {status:'outside-window'};
 if (purchase < REIT_RENTAL_HOUSING_AMENDMENT_DATE && priorPeriodOpen !== true) {
  return {status:priorPeriodOpen === false ? 'prior-rules' : 'verify-transition'};
 }
 const planningReference = calendarAnniversary(purchase, 2);
 if (rightsFiled && (!parseCalendarDate(rightsFiled) || rightsFiled < purchase)) {
  throw new RangeError('Use a valid additional-rights filing date on or after acquisition.');
 }
 const timelyFiling = Boolean(rightsFiled && rightsFiled <= planningReference);
 const baseYears = areaVerified === true || timelyFiling ? 7 : 5;
 const baseReference = calendarAnniversary(purchase, baseYears);
 const maximumExtensionYears = above250Verified === true ? 7 : 3;
 const outerReference = calendarAnniversary(purchase, baseYears + maximumExtensionYears);
 if (approvedUntil && (!parseCalendarDate(approvedUntil) || approvedUntil <= baseReference || approvedUntil > outerReference)) {
  throw new RangeError('Enter the approved date after the ordinary reference and within the applicable extension limit.');
 }
 if (productive && (!parseCalendarDate(productive) || productive < purchase)) {
  throw new RangeError('Use a valid income-producing date on or after acquisition.');
 }
 const reference = approvedUntil || baseReference;
 const withinReference = productive ? productive <= reference : null;
 const ends = withinReference ? productive : reference;
 return {status:'compared', baseYears, planningReference, timelyFiling, baseReference,
  maximumExtensionYears, outerReference, reference, withinReference, ends};
}
