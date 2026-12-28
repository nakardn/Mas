import test from 'node:test';
import assert from 'node:assert/strict';
import {annualPassiveLedger} from '../dist/annual-passive.mjs';
import {annualLedger} from '../dist/annual-ledger.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} versus ${b}`);
const record=(key='passive-1',income=1000,kind='bank-interest-15',year=2026)=>({key,year,kind,income,withheld:income*(kind==='dividend-30'?.30:kind==='bank-interest-15'?.15:.25),returned:0,previouslyUsed:0,recordsVerified:true});
const base={year:2026,payers:[{key:'payer-1',classification:'employment',mode:'annual',certificate:{taxable:216000,insured:216000,pension:12960,withheld:23206.2},recordsVerified:true}],monthlyPoints:Array(12).fill(2.25),pensionMode:'standard',donations:0,scopeVerified:true,pointsVerified:true,noDuplicateReliefVerified:true};
const calc=change=>annualLedger({...base,passiveRecords:[record()],passiveScopeVerified:true,...change});

test('Each selected ordinary category uses its fixed-rate component, without inventing eligibility',()=>{
 const r=annualPassiveLedger({year:2026,scopeVerified:true,records:['bank-interest-15','bank-interest-25','dividend-25','dividend-30'].map((kind,i)=>record('passive-'+(i+1),1000,kind))});
 assert.deepEqual(r.rows.map(v=>v.baseTax),[150,250,250,300]);near(r.income,4000);near(r.baseTax,950);near(r.availableWithholding,950);assert.equal(r.classificationDetermined,false);assert.equal(r.specialReliefCalculated,false);assert.equal(r.officialFieldMapping,false);
});
test('Salary plus bank interest adds tax and actual withholding once, without changing earned bands or payroll pension',()=>{
 const before=annualLedger(base),r=calc();near(r.earnedTaxableIncome,216000);near(r.taxableIncome,217000);near(r.beforeCredits,before.beforeCredits);near(r.pensionNominal,before.pensionNominal);near(r.modeledTax,before.modeledTax+150);near(r.withheld,before.withheld+150);near(r.estimatedBalance,0);assert.equal(r.reviewPending,false);assert.equal(r.completeAssessment,false);
});
test('Age-60 indexed deposits share the unused annual bands across bank records',()=>{
 for(const year of [2024,2025,2026]){
  const certificate={taxable:84000,insured:0,pension:0,withheld:8400};
  const r=calc({year,payers:[{...base.payers[0],certificate}],pensionMode:'none',passiveAge60Bands:true,
   passiveRecords:[record('passive-1',20000,'bank-interest-25',year),record('passive-2',28000,'bank-interest-25',year)],monthlyPoints:Array(12).fill(0)});
  near(r.bankInterestRate.indexed.ceilingTax,12000);
  near(r.passiveTaxBeforeCredits,7392);
  near(r.modeledTax,15792);
  near(r.estimatedBalance,4608);
  assert.deepEqual(r.bankInterestRate.indexed.bands.filter(b=>b.base>0).map(b=>[b.base,b.appliedRate]),[[120,.10],[36600,.14],[11280,.20]]);
 }
});
test('The age-60 indexed choice preserves the ceiling and accounts for unindexed interest',()=>{
 const indexed=record('passive-1',24000,'bank-interest-25');
 const r=calc({passiveAge60Bands:true,passiveRecords:[indexed]});
 near(r.passiveTaxBeforeCredits,5400);
 near(calc({passiveRecords:[indexed]}).passiveTaxBeforeCredits,6000);
 const mixed=calc({passiveAge60Bands:true,passiveRecords:[indexed,record('passive-2',1000)]});
 assert.deepEqual(mixed.bankInterestRate.indexedPlacement,{incomeBeforeIndexed:1000,minimum:5400,maximum:5450,orderingPending:true});
 near(mixed.bankInterestRate.unindexed.taxBeforeCredits,150);
 assert.equal(mixed.modeledTax,null);
 near(mixed.withheld,29356.2);
});

test('Unindexed age-60 interest shows both amounts when the 15% treatment changes tax',()=>{
 const evaluate=taxable=>calc({payers:[{...base.payers[0],certificate:{taxable,insured:0,pension:0,withheld:0}}],
  pensionMode:'none',monthlyPoints:Array(12).fill(0),passiveAge60Bands:true,passiveRecords:[record('passive-1',6000)]});
 const pending=evaluate(84000);
 near(pending.bankInterestRate.unindexed.lowerBandIllustration,835.2);
 near(pending.bankInterestRate.unindexed.ceilingTax,900);
 assert.equal(pending.bankInterestRate.indexed,null);
 assert.equal(pending.modeledTax,null);
 assert.equal(pending.estimatedBalance,null);
 const invariant=evaluate(120840);
 near(invariant.passiveTaxBeforeCredits,900);
 near(invariant.modeledTax,14460);
});

test('Dividends keep their fixed rates while the ledger compares age-60 interest placement',()=>{
 const dividends=[record('passive-2',1000,'dividend-25'),record('passive-3',1000,'dividend-30')];
 const evaluate=interest=>calc({passiveAge60Bands:true,passiveRecords:[record('passive-1',interest,'bank-interest-25'),...dividends]});
 const invariant=evaluate(5000);
 assert.deepEqual(invariant.bankInterestRate.indexedPlacement,{incomeBeforeIndexed:2000,minimum:1000,maximum:1000,orderingPending:false});
 near(invariant.passiveTaxBeforeCredits,1550);
 near(invariant.modeledTax,24756.2);
 near(invariant.estimatedBalance,250);
 const pending=evaluate(24000);
 assert.deepEqual(pending.bankInterestRate.indexedPlacement,{incomeBeforeIndexed:2000,minimum:5400,maximum:5500,orderingPending:true});
 near(pending.taxableIncome,242000);
 near(pending.passive.availableWithholding,6550);
 assert.equal(pending.passiveTaxBeforeCredits,null);
 assert.equal(pending.modeledTax,null);
 assert.equal(pending.estimatedBalance,null);
});
test('Returned withholding stays in the source trace but cannot be credited a second time',()=>{
 const source={...record(),returned:50},r=calc({passiveRecords:[source]});near(r.passive.withheld,150);near(r.passive.returned,50);near(r.passive.availableWithholding,100);near(r.estimatedBalance,-50);
 assert.throws(()=>calc({passiveRecords:[{...source,returned:151}]}),/cannot exceed/);
 assert.throws(()=>calc({passiveRecords:[{...source,previouslyUsed:1}]}),/full annual tax-account review/);
});
test('A combined refund reduces only bank withholding once without attributing it to a certificate',()=>{
 const records=[
  record('passive-1',1000,'bank-interest-15'),
  record('passive-2',1000,'bank-interest-25'),
  {...record('passive-3',1000,'dividend-25'),returned:15},
 ];
 const before=calc({passiveRecords:records});
 const after=calc({passiveRecords:records,bankRefundPrincipal:110});
 assert.deepEqual(after.passive.bankRefund,{withheld:400,principal:110,availableWithholding:290});
 assert.deepEqual(after.passive.rows.map(row=>row.availableWithholding),[null,null,235]);
 near(after.passive.withheld,650);
 near(after.passive.returned,125);
 near(after.passive.availableWithholding,525);
 near(after.modeledTax,before.modeledTax);
 near(after.estimatedBalance,before.estimatedBalance-110);
});
test('The combined bank refund matches entered bank certificates and cannot be duplicated by row',()=>{
 const make=(refund,records)=>annualPassiveLedger({year:2026,records,scopeVerified:true,bankRefundPrincipal:refund});
 const bank=record(), dividend=record('passive-2',1000,'dividend-25');
 assert.throws(()=>make(160,[bank,dividend]),/missing certificates/);
 assert.throws(()=>make(10,[{...bank,returned:10}]),/duplicate/);
 assert.throws(()=>make(10,[dividend]),/bank-deposit records/);
 assert.throws(()=>make(NaN,[bank]),/Bank-refund principal/);
 assert.equal(make(0,[bank]).bankRefund.availableWithholding,150);
 assert.equal(make(150,[bank]).availableWithholding,0);
 assert.equal(make(.80,[{...bank,withheld:.10},{...bank,key:'passive-2',withheld:.70}]).availableWithholding,0);
});
test('The general surcharge uses earned plus selected passive income',()=>{
 const r=calc({payers:[{...base.payers[0],certificate:{taxable:700000,insured:0,pension:0,withheld:0}}],pensionMode:'none',passiveRecords:[record('passive-1',30000)]});
 near(r.additionalTax,253.2);near(r.capitalAdditionalTax,0);near(r.surcharge.totalTaxable,730000);near(r.surcharge.capitalTaxable,30000);
});
test('Both surcharge layers reconcile independently derived mixed-income components, with no capital-source 2% in 2024',()=>{
 for(const year of [2024,2025,2026]){
  const r=calc({year,payers:[{...base.payers[0],certificate:{taxable:400000,insured:0,pension:0,withheld:0}}],pensionMode:'none',passiveRecords:[record('passive-1',500000,'dividend-25',year),record('passive-2',600000,'bank-interest-15',year)]});
  near(r.taxableIncome,1500000);near(r.passive.income,1100000);near(r.passive.baseTax,215000);near(r.additionalTax,23353.2);near(r.capitalAdditionalTax,year===2024?0:7568.8);near(r.surcharge.total,year===2024?23353.2:30922);
 }
});
test('Donation principal uses the combined taxable base while passive income never enters the standard insured-payroll base',()=>{
 const r=calc({donations:70000,donationsVerified:true});near(r.donations.ceiling,65100);near(r.donations.eligible,65100);near(r.donations.excess,4900);near(r.pension.qualifyingInsured,216000);
});
test('Mixed income cannot reuse an earned-only detailed pension calculation',()=>{
 const pensionInputs={year:2026,wage:216000,other:0,business:0,insured:216000,payroll:12960};
 assert.throws(()=>calc({pensionMode:'selected',pensionInputs}),/qualifying income and deduction allocation when investment income is included/);
});
test('Credit spillover into passive tax requires review instead of overcharging or silently choosing an allocation',()=>{
 const r=calc({payers:[{...base.payers[0],certificate:{taxable:1000,insured:0,pension:0,withheld:0}}],pensionMode:'none'});
 assert.equal(r.passiveCreditCoordinationPending,true);assert.equal(r.additionalTaxCoordinationPending,false);assert.equal(r.modeledTax,null);assert.equal(r.estimatedBalance,null);near(r.passive.baseTax,150);assert.equal(r.usedCreditAllocation,null);
});
test('Record year, evidence, supported categories and distinct references are mandatory',()=>{
 for(const change of [{passiveScopeVerified:false},{passiveRecords:'1000'},{passiveRecords:[{...record(),year:2025}]},{passiveRecords:[{...record(),recordsVerified:false}]},{passiveRecords:[{...record(),kind:'foreign-interest'}]},{passiveRecords:[record(),record()]},{passiveRecords:[{...record(),key:'<img>'}]},{passiveRecords:[{...record(),income:NaN}]},{passiveRecords:[{...record(),returned:-1}]}])assert.throws(()=>calc(change),RangeError);
 assert.throws(()=>annualPassiveLedger({year:2026,scopeVerified:true,records:Array.from({length:21},(_,i)=>record('passive-'+(i+1)))}),/twenty/);
 assert.throws(()=>annualPassiveLedger({year:2027}),RangeError);
});
test('Investment input snapshots are immutable and excluded by default',()=>{
 const input={...base,passiveRecords:[record()],passiveScopeVerified:true},before=structuredClone(input),r=annualLedger(input);assert.deepEqual(input,before);r.passive.rows[0].income=0;assert.equal(input.passiveRecords[0].income,1000);
 const ordinary=annualLedger(base);assert.deepEqual(ordinary.passive.rows,[]);near(ordinary.modeledTax,23206.2);near(ordinary.capitalAdditionalTax,0);
});
