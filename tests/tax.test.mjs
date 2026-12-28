import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {calculate,salaryPointsComparison,annualEstimate,incomeTax,includedVAT,BRACKETS,RULES,bracketWideningComparison,dailyWageWithholding,reconcileEarly2026Withholding,incomeTaxRoundedToAgorot} from '../dist/tax.mjs';
import {ordinaryRentalBands,ordinaryRentalAgeComparison} from '../dist/rental-comparison.mjs';
const fixtures=JSON.parse(await readFile(new URL('./fixtures.json',import.meta.url),'utf8'));
const close=(actual,expected,tolerance=1e-7)=>assert.ok(Math.abs(actual-expected)<=tolerance,`Expected ${expected}, received ${actual}`);

test('Section 121 comparison reuses the occupied salary bands when showing ordinary taxable rent',()=>{
 const amounts={year:2026,earned:100000,passive:30000};
 const {younger,older,saving}=ordinaryRentalAgeComparison(amounts);
 assert.deepEqual(younger,ordinaryRentalBands({...amounts,age60:false}));
 assert.deepEqual(older,ordinaryRentalBands({...amounts,age60:true}));
 assert.equal(saving,younger.rentalTax-older.rentalTax);
 close(saving,4543.20);
 close(younger.earnedTax,10635.20);
 close(younger.rentalTax,9300);
 close(older.earnedTax,10635.20);
 close(older.rentalTax,4756.80);
 close(younger.beforeCredits-older.beforeCredits,4543.20);
 const upper={year:2026,earned:300000,passive:3000};
 for(const age60 of [false,true])close(ordinaryRentalBands({...upper,age60}).rentalTax,1002);
 assert.equal(ordinaryRentalAgeComparison(upper).saving,0);
});

test('Salary points preview replaces the point total while retaining benefits, insurance and pension',()=>{
 const input={salary:18000.09,points:8,pensionBase:13500.37,pensionRate:6.5,taxableBenefits:1000.57,insuranceBenefits:700};
 const {baseline,next,saving}=salaryPointsComparison({...input,basePoints:2.25,totalPoints:3.75});
 assert.deepEqual(baseline,calculate({...input,points:2.25}));
 assert.deepEqual(next,calculate({...input,points:3.75}));
 assert.equal(saving,baseline.income-next.income);
 close(saving,363);
 const capped=salaryPointsComparison({salary:6000,pensionRate:0,basePoints:2.25,totalPoints:4.25});
 assert.equal(capped.next.income,0);
 assert.equal(capped.saving,55.5);
 assert.throws(()=>salaryPointsComparison({salary:6000,basePoints:2.25}),/totalPoints/);
});

test('Daily wage withholding uses the statutory annual gross-up and credits before dividing by 300',()=>{
 const r=dailyWageWithholding({wage:500,points:0,confirmed:true});
 assert.deepEqual(r,{roundedWage:500,annualized:150000,annualCredits:0,annualTax:19392,beforeRounding:64.64,withholding:65});
 const withPoints=dailyWageWithholding({wage:280.49,points:2.25,confirmed:true});
 assert.equal(withPoints.annualTax,1866);
 assert.equal(withPoints.withholding,6);
 assert.equal(dailyWageWithholding({wage:280.5,points:2.25,confirmed:true}).annualized,84300);
 assert.throws(()=>dailyWageWithholding({wage:500,points:0}),/Schedule B/);
});
for(const c of fixtures.published2026.cases)test(`Published Ministry of Finance cumulative tax: gross ${c.gross}`,()=>{close(calculate({salary:c.gross,points:0,pensionRate:0}).income,c.tax,.500001);});
for(const c of fixtures.insurance2026.cases)test(`Official insurance rate derivation: gross ${c.gross}`,()=>{const r=calculate({salary:c.gross});close(r.national,c.national);close(r.health,c.health);});
for(const c of fixtures.annual.cases)test(`Annual independent fixture: ${c.name}`,()=>{const r=annualEstimate(c.input);close(r.beforeCredits,c.beforeCredits);close(r.income,c.tax);close(r.balance,c.balance);});
test('Income tax, national, health and pension independently reconcile to default net',()=>{const r=calculate();close(r.beforeCredits,2716);close(r.pointsCredit,544.5);close(r.retirementCredit,237.65);close(r.income,1933.85);close(r.national,800.9012);close(r.health,781.1618);close(r.net,13404.087);});
test('The 2026 bracket comparison isolates widened slices and caps the same credits independently',()=>{
 const unchanged=bracketWideningComparison({taxablePay:16150});
 close(unchanged.monthlyDifference,0);
 const r=bracketWideningComparison({taxablePay:18000,monthlyCredits:544.5+237.65});
 close(r.earlier,2137.35);
 close(r.updated,1933.85);
 close(r.monthlyDifference,203.5);
 for(const taxablePay of [25100,60130,100000]){
  close(bracketWideningComparison({taxablePay}).monthlyDifference,2850*.11+2660*.04);
 }
 const capped=bracketWideningComparison({taxablePay:18000,monthlyCredits:2800});
 close(capped.updated,0);
 close(capped.monthlyDifference,119.5);
});
test('Early 2026 payslips account for a separate correction exactly once',()=>{
 const input={taxablePay:18000,monthlyCredits:782.15,months:3,withheld:6412.05};
 assert.deepEqual(reconcileEarly2026Withholding(input),{
  earlier:6412.05,updated:5801.55,netWithheld:6412.05,bracketReduction:610.50,difference:610.50,
 });
 assert.equal(reconcileEarly2026Withholding({...input,correction:610.50}).difference,0);
 assert.equal(reconcileEarly2026Withholding({...input,withheld:5801.55}).difference,0);
 assert.equal(reconcileEarly2026Withholding({...input,correction:700}).difference,-89.50);
 assert.throws(()=>reconcileEarly2026Withholding({...input,correction:6412.06}),/at or below/);
 assert.throws(()=>reconcileEarly2026Withholding({...input,withheld:6412.051}),/agorot/);
 assert.throws(()=>reconcileEarly2026Withholding({...input,months:4}),/January 2026/);
});
test('Early 2026 reconciliation applies changing pay and credits separately to each payslip',()=>{
 const payslips=[{taxablePay:18000,monthlyCredits:782.15},{taxablePay:19000,monthlyCredits:600},
  {taxablePay:5000,monthlyCredits:600}];
 const input={months:3,payslips,withheld:4766.85,correction:517};
 assert.deepEqual(reconcileEarly2026Withholding(input),{
  earlier:4766.85,updated:4249.85,netWithheld:4249.85,bracketReduction:517,difference:0,
  monthly:[{earlier:2137.35,updated:1933.85,reduction:203.5},{earlier:2629.5,updated:2316,reduction:313.5},
   {earlier:0,updated:0,reduction:0}],
 });
 assert.throws(()=>reconcileEarly2026Withholding({...input,payslips:payslips.slice(0,2)}),/every selected payslip/);
 assert.throws(()=>reconcileEarly2026Withholding({...input,payslips:[...payslips.slice(0,2),{}]}),/verified credits/);
});
test('Rounded employment tax uses decimal inputs and rounds after credits and surcharge',()=>{
 assert.equal(incomeTaxRoundedToAgorot({income:40.15,year:2025,periods:12}),4.02);
 assert.equal(incomeTaxRoundedToAgorot({income:1492.35,year:2025,periods:12}),149.24);
 assert.equal(incomeTaxRoundedToAgorot({income:40.15,credits:0.001}),4.01);
 assert.equal(incomeTaxRoundedToAgorot({income:40.15,credits:10}),0);
 assert.equal(incomeTaxRoundedToAgorot({income:1e-7}),0);
 assert.equal(incomeTaxRoundedToAgorot({income:10280390.37}),5128810.49);
 assert.equal(reconcileEarly2026Withholding({taxablePay:10280390.37,monthlyCredits:0,months:1,withheld:0}).updated,5128810.49);
 assert.equal(incomeTaxRoundedToAgorot({income:120000,year:2024,periods:12}),13435.20);
 for(const input of [{income:-1},{income:NaN},{income:Infinity},{income:1,year:'2026'},{income:1,periods:2},{income:1,credits:NaN}])assert.throws(()=>incomeTaxRoundedToAgorot(input),RangeError);
});
test('Surcharge is additional to 47% and starts at the correct monthly and annual thresholds',()=>{close(calculate({salary:60130,points:0,pensionRate:0}).surcharge,0);close(calculate({salary:61130,points:0,pensionRate:0}).income,19180.3);close(annualEstimate({gross:721560,year:2026,points:0}).surcharge,0);close(annualEstimate({gross:733560,year:2026,points:0}).surcharge,360);});
test('Crossing any income-tax or insurance threshold remains continuous with a positive raise',()=>{for(const salary of [7010,10060,19000,25100,46690,7703,51910,60130]){const before=calculate({salary:salary-.01}),after=calculate({salary:salary+.01});assert.ok(after.net>before.net);assert.ok(after.net-before.net<=.020001);}});
test('Unused credit cannot turn negative tax into a refund inside the salary model',()=>{for(const salary of [0,1,5000]){const r=calculate({salary,points:50});close(r.income,0);assert.ok(r.unusedCredits>=0);close(r.usedCredits,r.beforeCredits+r.surcharge);}});
test('The 2026 pension credit cap is 237.65 monthly and 2851.80 annually',()=>{close(calculate({salary:40000,pensionRate:7}).retirementCredit,237.65);close(annualEstimate({gross:480000,pension:33600}).retirementCredit,2851.8);});
test('Standard insured-income pension relief is limited to insured pay, not all gross',()=>{close(calculate({salary:20000,pensionBase:1000,pensionRate:20}).retirementCredit,24.5);close(annualEstimate({gross:240000,insuredIncome:12000,pension:2400}).retirementCredit,294);});
test('Pension switch, zero deposits and zero pensionable pay are handled independently',()=>{close(calculate({pensionCredit:false}).retirementCredit,0);close(calculate({pensionRate:0}).retirementCredit,0);close(calculate({pensionBase:0}).pension,0);close(calculate({pensionBase:100000}).pension,1080);});
test('Two basic resident profiles differ by half a point where tax is payable',()=>{close(calculate({points:2.75}).net-calculate({points:2.25}).net,121);close(annualEstimate({gross:216000,points:2.25}).income-annualEstimate({gross:216000,points:2.75}).income,1452);});
test('Full-year point entitlement does not shrink to the number of months worked',()=>{const r=annualEstimate({gross:108000,points:2.25,pension:6480});close(r.pointsCredit,6534);close(r.income,2953.2);assert.notEqual(r.income,calculate({salary:18000}).income*6);});
test('Twelve identical monthly salaries agree with annual income tax in 2026',()=>{for(const salary of [0,5000,10000,18000,19000,25100,50000,60130,100000]){const m=calculate({salary}),a=annualEstimate({year:2026,gross:salary*12,pension:m.pension*12,withheld:m.income*12});close(a.income,m.income*12);close(a.balance,0);}});
test('Gross is conserved across a broad salary sweep without negative deductions',()=>{for(let salary=0;salary<=200000;salary+=137){const r=calculate({salary});close(r.net+r.taxes+r.pension,salary);assert.ok(r.income>=0&&r.national>=0&&r.health>=0&&r.pension>=0&&r.net>=0);}});
test('VAT is extracted from final price using 18/118, not 18% of the final price',()=>{close(includedVAT(118),18);close(includedVAT(1180),180);close(includedVAT(5000),762.7118644067797);close(includedVAT(0),0);});
test('Invalid numbers and unsupported years fail instead of creating plausible tax figures',()=>{for(const salary of [-1,NaN,Infinity,'18000'])assert.throws(()=>calculate({salary}),RangeError);assert.throws(()=>calculate({pensionRate:101}),RangeError);assert.throws(()=>annualEstimate({year:2023,gross:10000}),RangeError);assert.throws(()=>annualEstimate({withheld:-1}),RangeError);assert.throws(()=>incomeTax({income:1,periods:3}),RangeError);assert.throws(()=>incomeTax({income:1,pointMonths:13,periods:12}),RangeError);assert.throws(()=>includedVAT(-1),RangeError);});
test('Accidental edits cannot mutate exported regulatory tables',()=>{assert.throws(()=>{BRACKETS[0][0]=1},TypeError);assert.throws(()=>{RULES.point=1},TypeError);});
