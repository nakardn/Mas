import test from 'node:test';
import assert from 'node:assert/strict';
import {donationRelief,donationCarryForward,donationCarryBalances,reconcilePayrollDonations,treatyDonationRelief,TREATY_DONATION_EXAMPLE,DONATION_RULES} from '../dist/donations.mjs';

test('donation reconciliation keeps the direct payroll principal separate from credit actually received', () => {
 const inputs={donations:30000,taxableIncome:100000,taxAvailable:12000,payrollDonations:25000,appliedCredit:8750,recordsVerified:true};
 const result=reconcilePayrollDonations(inputs);
 assert.equal(result.donationsOutsideDirectPayroll,5000);
 assert.equal(result.annual.eligibleDonations,30000);
 assert.equal(result.annual.creditUsed,10500);
 assert.equal(result.difference,1750);
 assert.equal(reconcilePayrollDonations({...inputs,taxAvailable:8000}).difference,-750);
 assert.equal(reconcilePayrollDonations({...inputs,appliedCredit:null}).difference,null);
 assert.equal(reconcilePayrollDonations({...inputs,payrollDonations:0,appliedCredit:0}).difference,10500);
 assert.throws(()=>reconcilePayrollDonations({...inputs,payrollDonations:25000.01}),/exceeds/);
 assert.throws(()=>reconcilePayrollDonations({...inputs,donations:24999.99}),/must be part/);
 assert.throws(()=>reconcilePayrollDonations({...inputs,recordsVerified:false}),/Confirm/);
 const boundary=reconcilePayrollDonations({...inputs,donations:207,payrollDonations:207,appliedCredit:0});
 assert.equal(boundary.annual.boundaryReview,true);
 assert.equal(boundary.difference,null);
});
import {annualEstimate} from '../dist/tax.mjs';
import {donationCarryCSV} from '../dist/exports.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<.000001,`${a} != ${b}`);
test('2024 Tax Authority example caps ₪36,000 in donations at ₪30,000 on ₪100,000 of taxable income',()=>{
 const r=donationRelief({year:2024,donations:36000,taxableIncome:100000,taxAvailable:12000});
 assert.equal(r.eligibleDonations,30000);
 assert.equal(r.excessDonations,6000);
 assert.equal(r.creditUsed,10500);
 assert.equal(r.lastCarryYear,2027);
 assert.equal(donationRelief({year:2024,donations:207,taxableIncome:100000}).boundaryReview,true);
});
test('2025 assessment example applies the treaty ceiling before combining the donations',()=>{
 const published=treatyDonationRelief(TREATY_DONATION_EXAMPLE);
 assert.equal(published.shared.creditPotential,87500);
 assert.equal(published.shared.creditUsed,null);
 assert.equal(published.shared.unusedCredit,null);
 const input={...TREATY_DONATION_EXAMPLE,taxAvailable:100000};
 const r=treatyDonationRelief(input);
 assert.deepEqual([r.usWithinTreaty,r.usAboveTreaty,r.shared.ceiling,r.shared.eligibleDonations,r.shared.creditUsed],[50000,20000,300000,250000,87500]);
 const limited=treatyDonationRelief({...input,sharedCeilingIncome:600000,taxAvailable:50000});
 assert.deepEqual([limited.shared.eligibleDonations,limited.shared.excessDonations,limited.shared.creditUsed],[180000,70000,50000]);
 close(limited.shared.creditPotential,63000);
 const noUSIncome=treatyDonationRelief({...input,israeliGifts:207,usTaxableIncome:0});
 assert.equal(noUSIncome.usWithinTreaty,0);
 assert.equal(noUSIncome.shared.creditUsed,0);
});
test('Competing prior years preserve the aggregate credit and show allocation bounds by original year',()=>{
 const balances=[{originYear:2025,balance:25000},{originYear:2022,balance:1000},{originYear:2023,balance:20000}];
 const input={year:2026,balances,donations:2000,taxableIncome:100000,taxAvailable:20000};
 const r=donationCarryBalances(input);
 assert.deepEqual([r.priorBase,r.currentBase,r.creditUsed],[30000,0,10500]);
 assert.deepEqual(r.byYear.map(row=>[row.originYear,row.expiryYear,row.minUsed,row.maxUsed,row.minLeft,row.maxLeft]),[
  [2022,2025,0,0,1000,1000],[2023,2026,5000,20000,0,15000],[2025,2028,10000,25000,0,15000]
 ]);
 assert.deepEqual(r.remainingPrior,{
  alreadyExpired:1000,minExpiring:0,maxExpiring:15000,
  minWithinWindowNextYear:0,maxWithinWindowNextYear:15000
 });
 const noCapacity=donationCarryBalances({...input,taxableIncome:0}).remainingPrior;
 assert.deepEqual(noCapacity,{
  alreadyExpired:1000,minExpiring:20000,maxExpiring:20000,
  minWithinWindowNextYear:25000,maxWithinWindowNextYear:25000
 });
 assert.deepEqual(donationCarryBalances({...input,balances:balances.toReversed()}),r);
 assert.throws(()=>donationCarryBalances({...input,balances:[balances[0],balances[0]]}),/same original year/);
 const exported=donationCarryCSV({...input,result:r});
 assert.match(exported,/"2023","2026","20000","5000","20000","0","15000"/);
 assert.match(exported,/"Credit usable this year \(₪\)","10500"/);
 assert.doesNotMatch(exported,/1301 · 364\/292/);
 const previous={...input,year:2025,balances:balances.filter(row=>row.originYear<2025)};
 assert.match(donationCarryCSV({...previous,result:donationCarryBalances(previous)}),/2025 Form 1301 · 364\/292/);
});
test('Earlier excess uses the shared ceiling before new gifts and preserves the original expiry',()=>{
 const input={year:2025,originYear:2023,balance:40000,donations:2000,taxableIncome:100000,taxAvailable:5000};
 const result=donationCarryForward(input);
 assert.deepEqual([result.priorBase,result.currentBase,result.priorAvailableNextYear,result.priorExpired],[30000,0,10000,0]);
 assert.deepEqual([result.expiryYear,result.creditPotential,result.creditUsed,result.unusedCredit],[2026,10500,5000,5500]);
 const last=donationCarryForward({...input,year:2026});
 assert.deepEqual([last.priorBase,last.priorAvailableNextYear,last.priorExpired],[30000,0,10000]);
 const expired=donationCarryForward({...input,originYear:2021});
 assert.deepEqual([expired.priorBase,expired.currentBase,expired.priorExpired],[0,2000,40000]);
 assert.throws(()=>donationCarryForward({...input,donations:207}),RangeError);
 const within=donationCarryForward({...input,balance:500,donations:0});
 assert.deepEqual([within.priorBase,within.currentBase,within.creditUsed],[500,0,175]);
});
// Synthetic calculations from the published rates, not official personalized assessments.
test('A qualifying ₪1,000 gift gives ₪350 relief, not a ₪1,000 refund or a deduction',()=>{const r=donationRelief({donations:1000,taxableIncome:108000,taxAvailable:2953.2});close(r.creditUsed,350);close(r.eligibleDonations,1000);close(r.excessDonations,0);});
test('Minimum uses the statute’s strict exceeding wording and identifies the disputed exact boundary',()=>{for(const donations of [0,206.99,207]){const r=donationRelief({donations,taxableIncome:100000,taxAvailable:10000});close(r.creditUsed,0);close(r.excessDonations,0);assert.equal(r.boundaryReview,donations===207);}const above=donationRelief({donations:207.01,taxableIncome:100000,taxAvailable:10000});close(above.creditUsed,72.4535);});
test('The minimum is a threshold, not a deductible slice of a qualifying donation',()=>{close(donationRelief({donations:208,taxableIncome:100000,taxAvailable:10000}).creditUsed,72.8);});
test('The 30% limit applies to donation principal before the 35% credit rate',()=>{const r=donationRelief({donations:40000,taxableIncome:100000,taxAvailable:20000});close(r.ceiling,30000);close(r.creditPotential,10500);close(r.excessDonations,10000);});
test('The fixed annual cap takes over when 30% of income exceeds it',()=>{const r=donationRelief({donations:20000000,taxableIncome:50000000,taxAvailable:10000000});close(r.ceiling,10354816);close(r.creditPotential,3624185.6);close(r.excessDonations,9645184);});
test('Insufficient tax does not create an excess-donation carry-forward',()=>{const r=donationRelief({donations:1000,taxableIncome:60000,taxAvailable:0});close(r.creditPotential,350);close(r.creditUsed,0);close(r.unusedCredit,350);close(r.excessDonations,0);});
test('Zero taxable income leaves qualifying donations above the zero income ceiling',()=>{const r=donationRelief({donations:1000,taxableIncome:0,taxAvailable:0});close(r.eligibleDonations,0);close(r.excessDonations,1000);close(r.unusedCredit,0);});
test('Unused credit and excess donation principal are kept separate when both occur',()=>{const r=annualEstimate({year:2026,gross:100000,points:2.25,donations:40000});close(r.beforeCredits,10635.2);close(r.donation.creditUsed,4101.2);close(r.donation.unusedCredit,6398.8);close(r.donation.excessDonations,10000);close(r.income,0);});
test('Excess donation windows cover precisely the following three tax years',()=>{for(const year of [2025,2026]){const r=donationRelief({year,donations:40000,taxableIncome:100000});assert.equal(r.firstCarryYear,year+1);assert.equal(r.lastCarryYear,year+3);}});
test('Annual donation relief changes the six-month example by exactly ₪350',()=>{const r=annualEstimate({year:2026,gross:108000,withheld:11603.1,pension:6480,donations:1000});close(r.income,2603.2);close(r.balance,8999.9);close(r.usedCredits,9152);});
test('Payroll relief already received is represented in withholding and is not counted twice',()=>{const r=annualEstimate({year:2026,gross:216000,pension:12960,donations:1000,withheld:22856.2});close(r.income,22856.2);close(r.balance,0);});
test('Donation relief preserves annual gross-tax-credit arithmetic over boundary cases',()=>{for(const gross of [0,10000,60000,100000,216000,1000000])for(const donations of [0,207,208,1000,40000,10000000]){const r=annualEstimate({year:2026,gross,donations});close(r.income+r.usedCredits,r.beforeCredits+r.surcharge);assert.ok(r.income>=0);close(r.donation.eligibleDonations+r.donation.excessDonations,r.donation.qualifies?donations:0);}});
test('Invalid donation amounts, income, tax and unsupported years fail explicitly',()=>{for(const k of ['donations','taxableIncome','taxAvailable'])for(const v of [-1,NaN,Infinity,'1000'])assert.throws(()=>donationRelief({[k]:v}),RangeError);assert.throws(()=>donationRelief({year:2023}),RangeError);assert.throws(()=>annualEstimate({donations:-1}),RangeError);assert.ok(Object.isFrozen(DONATION_RULES));});
