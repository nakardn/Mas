import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { incomeTaxRoundedToAgorot, bracketWideningComparison } from '../dist/tax.mjs';
import { youthAnnualSalary } from '../dist/youth-salary.mjs';
import { compare, evaluate, metrics } from '../impact/analyze.mjs';
import { prepare } from '../impact/model.mjs';
import { gross, regions } from '../impact/regions.mjs';
import { early2026 } from '../impact/payslips.mjs';
import { reserveGroups, reserveReport } from '../impact/reserve.mjs';
import { reservePointsBySchedule } from '../dist/credit-points.mjs';
import { smt, verify } from '../impact/verify.mjs';
import { markdown } from '../impact/cli.mjs';

const scenario = name => JSON.parse(readFileSync(new URL('../impact/examples/' + name + '.json', import.meta.url)));
const widening = scenario('widening');
const same = {original: {year: 2026}, proposed: {year: 2026}};
const cents = n => Math.round(n * 100);
const covers = (rows, x) => rows.some(r => r.from <= x && x <= r.to && (!r.residues || r.residues.includes(x % 100)));

test('Historical joint grid, cent holes, first maximum and credit saturation', () => {
  const r = compare(widening);
  assert.equal(r.status, 'EXACT');
  assert.equal(r.properties.equivalent.status, 'DISPROVED');
  assert.equal(r.properties.noLosers.status, 'PROVED');
  assert.equal(r.properties.requested.counterexample.netChange, 285000 * .11 + 266000 * .04);
  assert.equal(r.bounds.netChange.max.x, 2509979);
  assert.equal(r.count.losers, '0');
  assert.equal(BigInt(r.count.unaffected) + BigInt(r.count.winners), 100000000001n ** 2n);
  const p = r.profiles[0];
  assert.deepEqual(p.incomes.winners, [{from:1615002,to:1615002},{from:1615005,to:1615007},{from:1615009,to:1e11}]);
  for (const threshold of [1615000, 1900000, 2244000, 2510000]) {
    for (let x = threshold - 100; x <= threshold + 100; x++) {
      const w = evaluate(widening, p.name, x, 0);
      assert.equal(covers(p.incomes.winners, x), w.netChange > 0);
      assert.equal(covers(p.minimumAt, x), w.netChange === 41990);
    }
  }
  const capped = evaluate(widening, p.name, 1800000, 280000);
  assert.equal(capped.netChange, 11950);
  assert.equal(capped.usedCreditChange, -8400);
  assert.equal(capped.netChange, cents(bracketWideningComparison({taxablePay: 18000, monthlyCredits: 2800}).monthlyDifference));
  assert.equal(compare({...widening, periods: 12}).bounds.netChange.max.netChange, 503880);
});

test('Every historical table and period agrees with MAS at knots, ties, floors and seeded inputs', () => {
  let seed = 8128;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2**32;
  for (let year = 2015; year <= 2026; year++) for (const periods of [1, 12]) {
    const model = prepare({original: {year}, proposed: {year}, periods});
    const pieces = regions(model);
    if (year === 2017 && periods === 12) assert.equal(model.old.surcharge, 64000000);
    for (const row of pieces) {
      const xs = [row.from, row.from + 1, row.to - 1, row.to];
      for (let j = 0; j < 30; j++) xs.push(row.from + Math.floor(random() * (row.to - row.from + 1)));
      for (const x of xs) {
        const g = gross(row.old, x);
        for (const c of [0, Math.max(0,g - 1), g, g + 1, Math.floor(random() * x)]) {
          const actual = incomeTaxRoundedToAgorot({income: x/100, credits: c/100, year, periods});
          assert.equal(cents(actual), Math.max(0, g - c));
        }
      }
    }
  }
  const fixtures = JSON.parse(readFileSync(new URL('fixtures.json', import.meta.url))).published2026;
  for (const {gross: income, tax} of fixtures.cases)
    assert.ok(Math.abs(evaluate(same, 'No points', income*100, 0).originalTax - tax*100) <= 50);
});

test('Exhaustive two-dimensional checks of projections, counts, extrema, and counterexample replay', () => {
  for (const options of [
    {...widening, income:[16149.34,16153.36], credits:[2345.95,2346.22]},
    {...widening, income:[25099.2,25102.5], credits:[5226.95,5227.02]},
    {...same, proposed:{year:2026,changes:[{band:1,percent:11}]}, income:[1,6], credits:[.12,.29], previouslyUntaxed:true},
    {...scenario('tradeoff'), income:[11855,11864.51], credits:[0,.01]},
    {...same, proposed:{year:2026,changes:[{band:1,percent:0}]}, income:[4,7], credits:[.4,.6]},
    {...same, original:{year:2015}, income:[6998.05,7000.14], credits:[759.9,760.12]}
  ]) {
    const report = compare(options), model = prepare(options);
    assert.equal(report.status, 'EXACT');
    const [p] = report.profiles;
    const count = {winners:0,losers:0,unaffected:0};
    const observed = new Map();
    for (let x = model.income[0]; x <= model.income[1]; x++) {
      const values = [];
      for (let c = model.credits[0]; c <= model.credits[1]; c++) {
        const originalTax = model.old.replay(x, c + p.oldCredit);
        if (model.previouslyUntaxed && originalTax) continue;
        const proposedTax = model.next.replay(x, c + p.newCredit);
        const taxChange = proposedTax - originalTax;
        const grossTaxChange = model.next.replay(x, 0) - model.old.replay(x, 0);
        const group = taxChange < 0 ? 'winners' : taxChange > 0 ? 'losers' : 'unaffected';
        count[group]++;
        values.push({group, originalTax, proposedTax, taxChange, netChange: originalTax - proposedTax,
          grossTaxChange, usedCreditChange: grossTaxChange - taxChange});
      }
      observed.set(x, values);
    }
    for (const [x, values] of observed) {
      for (const group of Object.keys(count)) assert.equal(covers(p.incomes[group], x), values.some(v => v.group === group));
      assert.equal(covers(p.minimumAt, x), values.some(v => v.taxChange === p.taxChange[0]));
      assert.equal(covers(p.maximumAt, x), values.some(v => v.taxChange === p.taxChange[1]));
    }
    for (const group of Object.keys(count)) assert.equal(report.count[group], String(count[group]));
    const all = [...observed.values()].flat();
    for (const key of metrics) for (const side of ['min','max']) {
      const w = report.bounds[key][side];
      assert.deepEqual(w, evaluate(options, w.name, w.x, w.c));
      assert.equal(w[key], Math[side](...all.map(v => v[key])));
    }
  }
});

test('Points, confirmed child allocations, conditional queries and actual youth worksheet', () => {
  const r = compare(scenario('points'));
  assert.deepEqual(r.profiles.map(p => p.taxChange[0]), [-21600,-55200,-31200]);
  assert.equal(r.bounds.grossTaxChange.min.grossTaxChange, 0);
  assert.equal(r.properties.requested.status, 'DISPROVED');
  assert.equal(compare({...widening, previouslyUntaxed:true}).properties.equivalent.status, 'PROVED');
  const youth = {...same, periods:12, profiles:[{name:'16',points:2.25,proposedPoints:3.25}]};
  const profile = compare(youth).profiles[0];
  assert.equal(profile.taxChange[0], -290400);
  for (const x of [0,6534004,6534005,9000000,profile.minimumAt[0].from,10000000]) {
    const actual = youthAnnualSalary({birthYear:2010,baseProfile:'resident',annualPay:x/100,scopeConfirmed:true});
    assert.equal(evaluate(youth,'16',x,0).netChange, cents(actual.youthCreditUsed));
  }
});

test('Downstream payslip reconciliation respects independent months and single correction', () => {
  const result = early2026({months:[{income:[18000,18000],credits:[782.15,782.15]},
    {income:[19000,26000],credits:[600,600]}, {income:[0,5000],credits:[600,600]}], withheld:4766.85, correction:517});
  assert.equal(result.bracketReduction.min.result.bracketReduction,517);
  assert.equal(result.bracketReduction.max.result.bracketReduction,623.4);
  assert.equal(result.difference.max.result.difference,0);
  assert.equal(result.difference.min.result.difference,-2206);
});

test('Service-day grouping isolates a >= 30 to > 30 mutation at exactly 30 days', () => {
  const profiles = reserveGroups(days => days > 30 ? reservePointsBySchedule(days,'temporary') : 0);
  const changed = compare({...same, periods:12, profiles}).profiles.filter(p => p.count.losers !== '0');
  assert.deepEqual(changed.map(p => [p.name, p.taxChange[1]]), [['30',145200]]);
  assert.equal(reserveGroups().length,20);
  const expected = readFileSync(new URL('../impact/examples/reserve.md', import.meta.url),'utf8');
  assert.equal(reserveReport(), expected.replaceAll('\r\n','\n'));
});

test('Mutations include shared errors, boundary shifts, eligibility removal and rounding', () => {
  for (const proposed of [{year:2025},{year:2026,changes:[{band:3,percent:19}]},
    {year:2026,changes:[{band:1,ceiling:7009}]},{year:2026,pointValue:0}]) {
    const r = compare({...same,proposed,profiles:[{name:'resident',points:2.25}]});
    assert.equal(r.properties.equivalent.status,'DISPROVED');
  }
  const mutant = {year:2026,changes:[{band:1,percent:11}]};
  const r = compare({original:mutant,proposed:mutant,income:[0,100],property:{metric:'proposedTax',op:'<=',value:10}});
  assert.equal(r.properties.equivalent.status,'PROVED');
  assert.equal(r.properties.requested.counterexample.proposedTax,1100);
  assert.equal(compare({original:{year:2024},proposed:{year:2025}}).properties.equivalent.status,'PROVED');
  assert.notEqual(evaluate(same,'No points',5,0).originalTax,Math.floor(5 * .1));
  const moved = compare({...same,profiles:[{name:'age 16',points:3.25,proposedPoints:2.25}]});
  assert.equal(moved.properties.noLosers.counterexample.taxChange,24200);
});

test('Unsupported inputs and empty domains never prove equivalence', () => {
  for (const patch of [{proposed:{year:2014}},{periods:2},{credits:[1,0]},{income:[0,.001]},
    {income:[0,1e9+1]},{profiles:[]},{profiles:[{name:'a',resident:{base:2.25,children:[]}}]},
    {proposed:{year:2026,changes:[{band:3,percent:20.5}]}},{proposed:{year:2026,changes:[{band:3,ceiling:10060}]}},
    {property:{metric:'missing',op:'<=',value:0}}, {credit:[1,2]}]) {
    assert.equal(compare({...same,...patch}).status,'UNSUPPORTED');
  }
  assert.equal(compare({...same,previouslyUntaxed:true,income:[50000,60000]}).status,'EMPTY');
  assert.equal(verify(compare(same),'missing-executable-for-test').status,'UNKNOWN');
  const bad = compare(same);
  bad.bounds.originalTax.max.originalTax++;
  assert.throws(() => smt(bad), /witness/);
});

for (const name of ['widening','tradeoff','points']) {
  test('Reproducible impact report · ' + name, () => {
    const r = compare(scenario(name));
    const expected = readFileSync(new URL('../impact/examples/' + name + '.md', import.meta.url),'utf8');
    assert.equal(markdown(r), expected.replaceAll('\r\n','\n'));
    if (process.env.Z3) assert.equal(verify(r,process.env.Z3).status,'UNSAT');
  });
}
