// Limited individual worksheets; source mapping is in research/investments.md.
export const INVESTMENT_RULES=Object.freeze({threshold:721560,generalRate:.03,capitalRate:.02});
const ADDITIONAL_TAX_THRESHOLDS = Object.freeze({2013:811560,2014:811560,2015:810720,2016:803520,2017:640000,2018:641880,2019:649560,2020:651600,2021:647640,2022:663240,2023:698280,2024:721560,2025:721560,2026:721560});
export const HOME_SALE_SURCHARGE_THRESHOLD=5_385_285;
const nonnegative=values=>{for(const [name,value] of Object.entries(values))if(!Number.isFinite(value)||value<0)throw new RangeError(`${name} must be finite and nonnegative`);};
export function homeSaleSurchargeBase({year,saleDate,saleValue,exempt,realGain}){
 if(![2024,2025,2026].includes(year))throw new RangeError('Supported years: 2024, 2025 and 2026');
 let threshold=HOME_SALE_SURCHARGE_THRESHOLD;
 if(year===2024){
  const parsed=new Date(saleDate+'T00:00:00Z');
  if(!/^2024-\d{2}-\d{2}$/.test(saleDate)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==saleDate){
   return {status:'verify-sale-date',includedGain:null};
  }
  threshold=saleDate<'2024-01-16'?5_220_200:5_382_285;
 }
 nonnegative({saleValue});
 if(saleValue===0)throw new RangeError('Sale value must be positive');
 if(saleValue<=threshold)return {status:'at-or-below',includedGain:0,threshold};
 if(exempt===true)return {status:'exempt',includedGain:0};
 if(exempt!==false)return {status:'verify-exemption',includedGain:null};
 if(realGain===undefined)return {status:'verify-gain',includedGain:null};
 nonnegative({realGain});
 return {status:'included',includedGain:realGain};
}
export function additionalTax({year=2026,totalTaxable=0,capitalTaxable=0}={}){
 if(!Number.isInteger(year)||!Object.hasOwn(ADDITIONAL_TAX_THRESHOLDS,year))throw new RangeError('Supported additional-tax years: 2013 through 2026');
 nonnegative({totalTaxable,capitalTaxable});if(capitalTaxable>totalTaxable)throw new RangeError('Capital-source income must be a subset of total taxable income');
 const threshold=ADDITIONAL_TAX_THRESHOLDS[year];
 const generalExcess=Math.max(0,totalTaxable-threshold),capitalExcess=year<2025?0:Math.max(0,capitalTaxable-threshold);
 const generalRate=year<2017?.02:INVESTMENT_RULES.generalRate;
 const generalTax=generalExcess*generalRate,capitalTax=capitalExcess*INVESTMENT_RULES.capitalRate;
 return {year,totalTaxable,capitalTaxable,threshold,generalRate,generalExcess,capitalExcess,generalTax,capitalTax,total:generalTax+capitalTax};
}
export function foreignSecurityResult({costForeign,proceedsForeign,purchaseRate,saleRate}){
 nonnegative({costForeign,proceedsForeign,purchaseRate,saleRate});
 if(costForeign===0||purchaseRate===0||saleRate===0)throw new RangeError('Cost and exchange rates must be positive');
 const costILS=costForeign*purchaseRate,proceedsILS=proceedsForeign*saleRate,nominal=proceedsILS-costILS,indexChange=costForeign*(saleRate-purchaseRate);
 if(![costILS,proceedsILS,nominal,indexChange].every(Number.isFinite))throw new RangeError('Amounts exceed the supported numeric range');
 const exemptInflation=Math.min(Math.max(nominal,0),Math.max(indexChange,0)),taxableGain=Math.max(nominal,0)-exemptInflation;
 const nominalLoss=Math.max(-nominal,0),eligibleLoss=Math.min(nominalLoss,Math.max((costForeign-proceedsForeign)*saleRate,0));
 return {costForeign,proceedsForeign,purchaseRate,saleRate,costILS,proceedsILS,nominal,indexChange,exemptInflation,taxableGain,nominalLoss,eligibleLoss,excludedLoss:nominalLoss-eligibleLoss};
}
// Published inputs and results: Tax Authority instruction 5/2025, examples 3.1–3.3.
export const SURCHARGE_EXAMPLES=Object.freeze([
 {id:'3.1',totalTaxable:700000,capitalTaxable:300000,published:0},
 {id:'3.2',totalTaxable:1100000,capitalTaxable:700000,published:11353},
 {id:'3.3',totalTaxable:1500000,capitalTaxable:1100000,published:30922}
].map(Object.freeze));
// Published annex examples: circular 10/2025, pages 10–11. Rates are ILS per USD.
export const FX_EXAMPLES=Object.freeze([
 {id:'1',label:'Price ↑ · currency ↑',costForeign:1000,proceedsForeign:1200,purchaseRate:3.4,saleRate:3.7,nominal:1040,taxableGain:740,eligibleLoss:0},
 {id:'2',label:'Price ↓ · currency ↑',costForeign:1000,proceedsForeign:800,purchaseRate:3.4,saleRate:3.7,nominal:-440,taxableGain:0,eligibleLoss:440},
 {id:'2b',label:'Currency gain outweighs price loss',costForeign:1000,proceedsForeign:800,purchaseRate:3.4,saleRate:5,nominal:600,taxableGain:0,eligibleLoss:0},
 {id:'3',label:'Price ↑ · currency ↓',costForeign:1000,proceedsForeign:1200,purchaseRate:3.7,saleRate:3.4,nominal:380,taxableGain:380,eligibleLoss:0},
 {id:'4',label:'Price ↓ · currency ↓',costForeign:1000,proceedsForeign:900,purchaseRate:3.7,saleRate:3.4,nominal:-640,taxableGain:0,eligibleLoss:340}
].map(Object.freeze));
