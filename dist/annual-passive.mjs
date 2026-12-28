import {depositRateComponent} from './deposit-interest.mjs';

export const ANNUAL_PASSIVE_TYPES=Object.freeze({
 'bank-interest-15':Object.freeze({label:'Ordinary bank-deposit interest · 15%',rate:.15}),
 'bank-interest-25':Object.freeze({label:'Ordinary bank-deposit interest · up to 25%',rate:.25}),
 'security-interest-25':Object.freeze({label:'Fully indexed Israeli bond interest · up to 25%',rate:.25}),
 'dividend-25':Object.freeze({label:'Ordinary Israeli company dividend · 25%',rate:.25}),
 'dividend-30':Object.freeze({label:'Ordinary Israeli company dividend · 30% substantial-holder route',rate:.30})
});
const amount=(value,label)=>{
 if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1e9)throw new RangeError(label+' must be between zero and ₪1,000,000,000.');
 return value;
};
export function annualPassiveLedger({year,records=[],scopeVerified=false,bankRefundPrincipal=null}={}){
 if(![2024,2025,2026].includes(year))throw new RangeError('Choose a tax year from 2024 through 2026.');
 if(!Array.isArray(records)||records.length>20)throw new RangeError('Use up to twenty selected interest and dividend records.');
 if(records.length&&scopeVerified!==true)throw new RangeError('Verify the selected Israeli interest and dividend profiles, applicable rates and absence of unresolved special relief first.');
 const keys=new Set();
 const rows=records.map(record=>{
  if(!record||typeof record!=='object'||typeof record.key!=='string'||!/^passive-[1-9]\d*$/.test(record.key)||keys.has(record.key))throw new RangeError('Each selected investment record needs its own anonymous passive-number reference.');
  keys.add(record.key);
  if(record.year!==year||record.recordsVerified!==true)throw new RangeError('Reconcile each selected investment record and its withholding for the same tax year.');
  if(!Object.hasOwn(ANNUAL_PASSIVE_TYPES,record.kind))throw new RangeError('Choose a supported interest or dividend category.');
  const lossEligible=record.lossEligible===true;
  if(lossEligible&&!['dividend-25','security-interest-25'].includes(record.kind))throw new RangeError('Only verified ordinary 25% dividends and eligible bond interest can be selected for this securities-loss route.');
  const income=amount(record.income,'Verified taxable investment income'),withheld=amount(record.withheld,'Original Israeli withholding'),returned=amount(record.returned??0,'Withholding already returned'),previouslyUsed=amount(record.previouslyUsed??0,'Withholding already credited elsewhere');
  if(previouslyUsed>0)throw new RangeError('Prior withholding use needs full annual tax-account review. Do not subtract an advance offset a second time; this component does not reconcile it.');
  if(returned+previouslyUsed>withheld+1e-7)throw new RangeError('Returned and previously credited tax cannot exceed this record’s actual withholding.');
  const type=ANNUAL_PASSIVE_TYPES[record.kind];
  return {key:record.key,year,kind:record.kind,label:type.label,rate:type.rate,income,baseTax:income*type.rate,lossEligible,withheld,returned,previouslyUsed,availableWithholding:Math.max(0,withheld-returned)};
 });
 const sums=Object.fromEntries(['income','baseTax','withheld','returned','previouslyUsed','availableWithholding'].map(key=>[key,rows.reduce((sum,row)=>sum+row[key],0)]));
 let bankRefund=null;
 if(bankRefundPrincipal!==null){
  const refund=amount(bankRefundPrincipal,'Bank-refund principal');
  const bankRows=rows.filter(row=>row.kind.startsWith('bank-interest-'));
  if(!bankRows.length)throw new RangeError('Enter the bank-deposit records covered by the combined refund.');
  if(bankRows.some(row=>row.returned>0))throw new RangeError('Use the combined bank refund or the refunds entered on individual bank records. Check for duplicate amounts.');
  const withheld=bankRows.reduce((total,row)=>total+row.withheld,0);
  if(refund-withheld>1e-7)throw new RangeError('The bank refund exceeds withholding on the entered bank records. Check for missing certificates or amounts from another year.');
  const availableWithholding=Math.max(0,withheld-refund);
  bankRefund={withheld,principal:refund,availableWithholding};
  sums.returned+=refund;
  sums.availableWithholding-=withheld-availableWithholding;
  // A total from the tax account cannot establish how much remains on one certificate.
  for(const row of bankRows)row.availableWithholding=null;
 }
 if(Object.values(sums).some(value=>value>1e9))throw new RangeError('Combined selected investment amounts exceed the supported range.');
 return {rows,...sums,bankRefund,classificationDetermined:false,specialReliefCalculated:false,officialFieldMapping:false};
}

export function annualBankInterestRate({year, passive, earnedTaxableIncome, ordinaryRentalBase=0, otherRateIncome=0, dividendLossOffset=0, securityInterestLossOffset=0, useAge60Bands}) {
 if (useAge60Bands !== true) return null;
 const sumIncome = kind => passive.rows.filter(row => row.kind === kind).reduce((sum, row) => sum + row.income, 0);
 const grossIndexedIncome = sumIncome('bank-interest-25') + sumIncome('security-interest-25');
 const indexedIncome = grossIndexedIncome - securityInterestLossOffset;
 const unindexedIncome = sumIncome('bank-interest-15');
 if (!grossIndexedIncome && !unindexedIncome) throw new RangeError('Enter positive interest to compare age-60 rates.');
 if (!indexedIncome && !unindexedIncome) return null;

 const dividendRows = passive.rows.filter(row => row.kind.startsWith('dividend-'));
 const dividendIncome = dividendRows.reduce((sum, row) => sum + row.income, 0) - dividendLossOffset;
 const dividendTax = dividendRows.reduce((sum, row) => sum + row.baseTax, 0) - dividendLossOffset*.25;
 const compare = (interest, kind, otherEarned) => depositRateComponent({
  year,
  interest,
  otherEarned,
  age60: true,
  kind,
  scopeVerified: true
 });
 const ordinaryIncome = earnedTaxableIncome + ordinaryRentalBase;
 const indexed = indexedIncome ? compare(indexedIncome, 'indexed', ordinaryIncome) : null;
 const incomeBeforeIndexed = unindexedIncome + dividendIncome + otherRateIncome;
 // Capped marginal rates are nondecreasing. The earliest and latest placements
 // bound the component even if part of the intervening income occupies the bands.
 const indexedMinimum = indexed?.taxBeforeCredits ?? 0;
 const indexedMaximum = indexed && incomeBeforeIndexed
  ? compare(indexedIncome, 'indexed', ordinaryIncome + incomeBeforeIndexed).taxBeforeCredits
  : indexedMinimum;
 const unindexed = unindexedIncome ? compare(unindexedIncome, 'unindexed', earnedTaxableIncome) : null;
 const indexedOrderingPending = indexedMaximum - indexedMinimum > 1e-7;
 const reviewPending = indexedOrderingPending || (unindexed?.rateReview ?? false);
 return {
  indexed: indexed && {...indexed, taxBeforeCredits: indexedOrderingPending ? null : indexedMinimum},
  indexedPlacement: indexed && {incomeBeforeIndexed, minimum: indexedMinimum, maximum: indexedMaximum, orderingPending: indexedOrderingPending},
  unindexed,
  dividendTax,
  reviewPending,
  taxBeforeCredits: reviewPending ? null : indexedMinimum + (unindexed?.ceilingTax ?? 0) + dividendTax
 };
}
