import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as mas from '../dist/tax.mjs';
import {compareSalary, components} from '../dist/salary-impact.mjs';
import {salaryReport,salaryMarkdown} from '../impact/salary.mjs';

const example = name => readFileSync(new URL('../impact/examples/salary.'+name,import.meta.url),'utf8');
const scenario = JSON.parse(example('json'));
const {salary,grid,...mixed} = scenario;
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' != '+b);

function digest(engine) {
  let seed = 802;
  const rand = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  const hash = createHash('sha256');
  for (let i=0; i<1000; i++) {
    const salary = rand()*1e6, points = rand()*33, pensionRate = rand()*100;
    const pensionCredit = rand()>.15, pensionBase = rand()*1e6;
    hash.update(JSON.stringify(engine.calculate({salary,points,pensionBase,pensionCredit,pensionRate,
      taxableBenefits:rand()*1000,insuranceBenefits:rand()*1000})));
    hash.update(JSON.stringify(engine.incomeTax({income:salary,points,year:2024+(i%3),periods:i%2?1:12,
      pointMonths:rand(),pensionCredit,insuredIncome:pensionBase,pensionContributions:rand()*1000})));
  }
  return hash.digest('hex');
}

test('Pre-refactor salary and income-tax snapshot, 2,000 serialized MAS results',()=>{
  // Captured using the unmodified local tax.mjs before parameterizing the arithmetic.
  assert.equal(digest(mas),'a0007276369a3cf400f9a6db71f5a58897e3c194943967a08a65d5e26aaaf0bd');
});

test('Exact grid report reproduces the live example including a sub-agora sign',()=>{
  const report = salaryReport(scenario);
  const g = report.operational;
  assert.deepEqual(g.counts,{gain:29889,loss:23218,unchanged:6894});
  assert.equal(g.subAgora.gain,1);
  assert.equal(g.min.salary,19000);
  assert.equal(g.max.salary,22000);
  assert.equal(g.noLosers,false);
  assert.deepEqual(g.min,compareSalary(mixed).at(19000));
  assert.deepEqual(g.max,compareSalary(mixed).at(22000));
  close(report.payslip.change.net,207.53);
  assert.equal(report.idealized.net.find(r=>r.from==='44753').signAt,0);
  assert.equal(compareSalary(mixed).at(44753).change.net,3.637978807091713e-12);
  assert.equal(salaryMarkdown(report),example('md').replaceAll('\r\n','\n'));
});

test('Lower insurance rates, shifted thresholds and separate employer outlay',()=>{
  const profile = {taxableBenefits:1000,insuranceBenefits:500,pensionBase:8500};
  const m = compareSalary({profile,proposed:{nationalLow:100,nationalHigh:600,healthLow:300,healthHigh:450,
    niLow:8000,niCap:50000,employerHigh:800}});
  for(const salary of [0,7203,7500,7500.01,10000,49500,50000,100000]) {
    const {original,proposed} = m.at(salary);
    assert.deepEqual(original,mas.calculate({salary,...profile}));
    const low=Math.min(8000,salary+500), high=Math.max(0,Math.min(50000,salary+500)-8000);
    assert.equal(proposed.national,low*.01+high*.06);
    assert.equal(proposed.health,low*.03+high*.045);
    assert.equal(proposed.employerNI,low*.0451+high*.08);
    assert.equal(proposed.net,salary-(original.income+proposed.national+proposed.health)-original.pension);
  }
  assert.equal(m.symbolic().national.at(-1).salary,51410);
  const employer = compareSalary({proposed:{employerHigh:999}}).at(50000);
  assert.equal(employer.change.net,0);
  assert.ok(employer.change.employerNI>0);
});

test('Pension credit capacity, maximum eligible deposits and fixed pension bases',()=>{
  const pension = compareSalary({proposed:{pensionRate:7}});
  close(pension.at(4000).change.net,-40);
  close(pension.at(9000).change.net,-58.5);
  close(pension.at(18000).change.net,-180);
  const fixed = compareSalary({profile:{pensionBase:9000},proposed:{pensionRate:7,pensionCredit:false}});
  assert.deepEqual(fixed.at(17999.93).proposed,mas.calculate({salary:17999.93,pensionRate:7,pensionCredit:false,pensionBase:9000}));
  const edited=compareSalary({proposed:{pensionCap:700,pensionLimit:500,pensionRelief:3000}});
  assert.equal(edited.at(12000).proposed.retirementCredit,180);
  assert.equal(edited.at(16000).proposed.retirementCredit,210);
});

test('Rational regions match the continuous interpretation at generated knots and across all components',()=>{
  const num = str => { const [a,b=1]=str.split('/'); return Number(a)/Number(b); };
  for(const options of [mixed,{original:{bracketYear:2025}},
    {profile:{points:3.75,pensionRate:6.4,pensionBase:8500.22,insuranceBenefits:990,taxableBenefits:1325.95},
      proposed:{pensionRate:7.5,nationalHigh:800,healthLow:278,niLow:7950,niCap:45000,point:275,
        surchargeThreshold:50000,surchargeRate:500,changes:[{band:1,bps:1100},{band:3,ceiling:19300.25}]}},
    {profile:{pensionCredit:false,taxableBenefits:40000},proposed:{pensionCredit:true,pensionRate:9}}]) {
    const model=compareSalary(options), rows=model.symbolic();
    const xs=new Set([0,10.05,1000000]);
    for(const list of Object.values(rows)) for(const r of list) {
      for(const d of [-1,0,1]) xs.add(Math.max(0,Math.round(r.salary*100)+d)/100);
    }
    for(let i=0;i<70000;i+=571) xs.add(i);
    for(const x of xs) {
      const {change}=model.at(x);
      for(const key of components) {
        const r=rows[key].findLast(row=>row.salary<=x);
        close(num(r.slope)*x+num(r.intercept),change[key]);
      }
    }
  }
});

test('Operational cent grid, old-zero restriction, invalid configurations and equivalence',()=>{
  const model=compareSalary(mixed);
  const scan=model.scan({from:6891,to:6894,step:.01,previouslyUntaxed:true});
  assert.ok(scan.equivalent);
  let n=0;
  for(let i=689100;i<=689400;i++) if(mas.calculate({salary:i/100}).income===0) n++;
  assert.equal(scan.counts.unchanged,n);
  assert.equal(model.scan({from:30000,to:30010,previouslyUntaxed:true}).status,'EMPTY');
  const z=compareSalary().scan({to:100});
  assert.equal(z.equivalent,true);
  for(const proposed of [{niLow:70000},{pensionRate:101},{nationalLow:.0104},{unrecognized:true},
    {point:-1},{bracketYear:2019},{changes:[{band:3,ceiling:8000}]}]) assert.throws(()=>compareSalary({proposed}),RangeError);
  for(const bad of [{to:1.001},{step:0},{from:10,to:2},{to:9999999,step:.01},{to:10,step:3}])
    assert.throws(()=>model.scan(bad),RangeError);
});

test('The salary site links to the standalone comparison and public scripts',()=>{
  const read = name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
  assert.match(read('index.html'), /href="\.\/impact\.html"/);
  assert.match(read('impact.html'),/src="\.\/impact-page\.mjs"/);
  assert.match(read('impact-worker.mjs'),/compareSalary/);
});
