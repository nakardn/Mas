// Individuals only; current-year cash donations. See research/donations.md.
export const DONATION_RULES = Object.freeze({minimum:207,ceiling:10354816,share:.30,creditRate:.35});
export const DIRECT_PAYROLL_DONATION_LIMIT = 25000;
export function donationRelief({year=2026,donations=0,taxableIncome=0,taxAvailable=0}={}){
 if(![2024,2025,2026].includes(year))throw new RangeError('Supported donation years: 2024 through 2026');
 for(const [name,value] of Object.entries({donations,taxableIncome,taxAvailable}))if(!Number.isFinite(value)||value<0)throw new RangeError(`${name} must be finite and nonnegative`);
 const ceiling=Math.min(taxableIncome*DONATION_RULES.share,DONATION_RULES.ceiling);
 // Section 46(a) says "exceeding" the minimum; flag the exact boundary in the UI.
 const qualifies=donations>DONATION_RULES.minimum;
 const eligibleDonations=qualifies?Math.min(donations,ceiling):0;
 const excessDonations=qualifies?Math.max(0,donations-ceiling):0;
 const creditPotential=eligibleDonations*DONATION_RULES.creditRate;
 const creditUsed=Math.min(creditPotential,taxAvailable);
 return {year,donations,ceiling,qualifies,boundaryReview:donations===DONATION_RULES.minimum,eligibleDonations,excessDonations,creditPotential,creditUsed,unusedCredit:creditPotential-creditUsed,firstCarryYear:year+1,lastCarryYear:year+3};
}

export function reconcilePayrollDonations({
 donations, taxableIncome, taxAvailable, payrollDonations, appliedCredit = null, recordsVerified,
} = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the donation records, tax and payroll figures first.');
 const annual = donationRelief({year:2026, donations, taxableIncome, taxAvailable});
 if (!Number.isFinite(payrollDonations) || payrollDonations < 0 || payrollDonations > donations) {
  throw new RangeError('The direct payroll donation amount must be part of the total qualifying donations.');
 }
 if (payrollDonations > DIRECT_PAYROLL_DONATION_LIMIT) {
  throw new RangeError('The direct payroll donation amount exceeds ₪25,000. Check the records and separate tax coordination.');
 }
 if (appliedCredit !== null && (!Number.isFinite(appliedCredit) || appliedCredit < 0)) {
  throw new RangeError('Enter a nonnegative amount of credit actually applied.');
 }
 const difference = appliedCredit === null || annual.boundaryReview
  ? null
  : Math.round((annual.creditUsed - appliedCredit) * 100) / 100;
 return {
  annual, payrollDonations, donationsOutsideDirectPayroll: donations - payrollDonations, appliedCredit, difference,
 };
}

// Instruction 3/2001 §1.2 puts carried principal ahead of new gifts.
// When more than one original year competes, show allocation bounds without assuming an order.
export function donationCarryBalances({year, balances, donations, taxableIncome, taxAvailable}){
 const current=donationRelief({year,donations,taxableIncome,taxAvailable});
 if(!Array.isArray(balances)||!balances.length||balances.length>3)throw new RangeError('Enter one to three prior balances.');
 const years=new Set();
 let activeTotal=0;
 for(const {originYear,balance} of balances){
  if(!Number.isInteger(originYear)||originYear<2000||originYear>=year)throw new RangeError('Choose a donation year before the claim year.');
  if(years.has(originYear))throw new RangeError('Combine balances from the same original year.');
  if(!Number.isFinite(balance)||balance<=0||balance>1e9)throw new RangeError('Enter a positive prior-year donation balance of no more than ₪1 billion.');
  years.add(originYear);
  if(year<=originYear+3)activeTotal+=balance;
 }
 if(activeTotal>0&&donations>0&&!current.qualifies){
  throw new RangeError('A current-year donation total of ₪207 or less combined with an earlier balance needs separate review.');
 }
 const priorBase=Math.min(activeTotal,current.ceiling);
 const currentBase=Math.min(current.eligibleDonations,Math.max(current.ceiling-priorBase,0));
 const byYear=balances.toSorted((a,b)=>a.originYear-b.originYear).map(({originYear,balance})=>{
  const expiryYear=originYear+3;
  const expired=year>expiryYear;
  const minUsed=expired?0:Math.max(priorBase-(activeTotal-balance),0);
  const maxUsed=expired?0:Math.min(balance,priorBase);
  return {originYear,expiryYear,balance,minUsed,maxUsed,minLeft:balance-maxUsed,maxLeft:balance-minUsed};
 });
 const creditPotential=(priorBase+currentBase)*DONATION_RULES.creditRate;
 const creditUsed=Math.min(creditPotential,taxAvailable??0);
 // At most one original year can have its final claim year now.
 const expiringNow=byYear.find(row=>row.expiryYear===year);
 const alreadyExpired=byYear.filter(row=>row.expiryYear<year).reduce((sum,row)=>sum+row.balance,0);
 const minExpiring=expiringNow?.minLeft??0;
 const maxExpiring=expiringNow?.maxLeft??0;
 const unallocatedPrior=activeTotal-priorBase;
 return {
  year,byYear,ceiling:current.ceiling,priorBase,currentBase,
  remainingPrior:{
   alreadyExpired,minExpiring,maxExpiring,
   minWithinWindowNextYear:Math.max(unallocatedPrior-maxExpiring,0),
   maxWithinWindowNextYear:Math.max(unallocatedPrior-minExpiring,0)
  },
  currentAboveUnusedCeiling:current.qualifies?current.donations-currentBase:0,
  creditPotential,creditUsed,unusedCredit:creditPotential-creditUsed
 };
}

export function donationCarryForward({originYear,balance,...inputs}){
 const {byYear:[row],...result}=donationCarryBalances({...inputs,balances:[{originYear,balance}]});
 return {...result,originYear,expiryYear:row.expiryYear,
  priorAvailableNextYear:result.year<row.expiryYear?row.minLeft:0,
  priorExpired:result.year>=row.expiryYear?row.minLeft:0};
}

// Article 15A(2) and Tax Authority Instruction 08/2026 §9.18.2.
export const TREATY_DONATION_EXAMPLE=Object.freeze({
 israeliGifts:200000,usGifts:70000,usTaxableIncome:200000,sharedCeilingIncome:1000000,taxAvailable:null
});
export function treatyDonationRelief({israeliGifts,usGifts,usTaxableIncome,sharedCeilingIncome,taxAvailable}){
 for(const value of [israeliGifts,usGifts,usTaxableIncome,sharedCeilingIncome,...(taxAvailable===null?[]:[taxAvailable])]){
  if(!Number.isFinite(value)||value<0)throw new RangeError('Enter a nonnegative amount in every field.');
 }
 const usCeiling=usTaxableIncome*.25;
 const usWithinTreaty=Math.min(usGifts,usCeiling);
 const shared=donationRelief({year:2025,donations:israeliGifts+usWithinTreaty,taxableIncome:sharedCeilingIncome,taxAvailable:taxAvailable??0});
 if(taxAvailable===null){shared.creditUsed=null;shared.unusedCredit=null;}
 return {usCeiling,usWithinTreaty,usAboveTreaty:usGifts-usWithinTreaty,shared};
}
