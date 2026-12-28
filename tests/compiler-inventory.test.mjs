import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inventory,indexModules} from '../impact/inventory.mjs';
import {cases} from '../impact/corpus/index.mjs';
import {annualPrizeBaseline} from '../dist/annual-ledger.mjs';
import {paymentRestDay,statutoryRestDay} from '../dist/holiday-reporting.mjs';
import {salaryFormula,calculate,SALARY_POLICY} from '../dist/tax.mjs';

const snapshot = inventory();
const byFile = new Map(snapshot.modules.map(m=>[m.file,m]));
const json = name => JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));

test('Static inventory handles aliases, arrow bindings, re-exports and browser side effects without evaluation',()=>{
  const {modules,entries} = indexModules(new Map([
    ['leaf.mjs','export const data=42; export const f=x=>x+1; const alias=f; export {alias as g};'],
    ['middle.mjs',"import {g as h} from './leaf.mjs'; export {h}; export {f as copy} from './leaf.mjs';"],
    ['ui/page.mjs',"export * from '../middle.mjs'; document.body.innerText='loading';"],
    ['ui/second.mjs',"export default x=>window.location; const lazy=()=>import('../leaf.mjs');"]
  ]));
  assert.deepEqual(entries.map(e=>e.name),['f','g','h','copy','h','copy','default']);
  assert.equal(entries.find(e=>e.name==='copy').definedIn,'leaf.mjs');
  assert.deepEqual(modules[2].dependencies,['middle.mjs']);
  assert.deepEqual(modules[2].browserGlobals,['document']);
  assert.deepEqual(modules[3].browserGlobals,[]);
  assert.deepEqual(modules[3].dynamicImports,['leaf.mjs']);
});

test('Every candidate and its static dependencies resolve without a browser entry script',()=>{
  const reached = new Set();
  function visit(file) {
    if (reached.has(file)) return;
    reached.add(file);
    const mod = byFile.get(file);
    assert.ok(mod,file);
    assert.deepEqual(mod.browserGlobals,[],file);
    for (const dep of mod.dependencies) visit(dep);
  }
  for (const r of snapshot.rules) visit(r.file);
  assert.ok(reached.has('annual-ledger.mjs') && reached.has('tax.mjs'));
  assert.ok(byFile.get('annual-ledger.mjs').dependencies.includes('donations.mjs'));
  assert.ok(byFile.get('app.mjs').browserGlobals.includes('document'));
  assert.deepEqual(snapshot.rules.filter(e=>e.file.endsWith('-workspace.mjs')).map(e=>e.name).sort(),
    ['depositIndexationComponents','depositResidencyTiming','mergerFeeTier','reviewForeignSocialPayment',
      'stateLoanTransitionShare','waterSalesReview']);
  for (const key of ['disabilityYearDays','monthKey','salaryFormula','institutionPenaltyAmount',
    'ordinaryRentalAgeComparison','salaryPointsComparison']) {
    assert.equal(snapshot.rules.filter(e=>e.name===key).length,1,key);
  }
  assert.ok(!snapshot.rules.some(e=>e.file.startsWith('rule-') || /CSV$/.test(e.name)));
});

test('Function discovery agrees with callable JS exports of published MAS library modules',async()=>{
  for (const m of snapshot.modules) {
    if (m.browserGlobals.length || /^(rule-|impact-)/.test(m.file)) continue;
    const actual = await import(new URL('../dist/'+m.file,import.meta.url));
    assert.deepEqual([...m.exports].sort(),Object.keys(actual).filter(k=>typeof actual[k]==='function').sort(),m.file);
  }
});

test('The provision inventory has its own denominator, independent of compiler entry points',()=>{
  const plan=json('../dist/legal/implementation-plan.json');
  const law=json('../dist/legal/ordinance.json');
  assert.deepEqual(plan.entries.map(x=>x.id).sort(),law.entries.map(x=>x.id).sort());
  const counts={};
  for (const row of plan.entries) counts[row.kind]=(counts[row.kind]||0)+1;
  assert.deepEqual(counts,plan.counts);
  assert.equal(plan.entries.length,plan.snapshot.capturedEntries);
});

test('The combined corpus has an input for every inventory candidate, including native argument types',()=>{
  const keys = new Set(cases.map(c=>c.module+'#'+c.name));
  const missing = snapshot.rules.filter(e=>!keys.has(e.file+'#'+e.name));
  assert.deepEqual(missing,[]);
  const args = name => cases.find(c=>c.name===name && c.test==='compiler-inventory.test.mjs').args;
  assert.deepEqual(annualPrizeBaseline(...args('annualPrizeBaseline')),{year:2025,total:175000,capital:24000});
  assert.equal(paymentRestDay(...args('paymentRestDay')),'Independence Day');
  assert.equal(statutoryRestDay(...args('statutoryRestDay')),'Independence Day');
  const [person,policy] = args('salaryFormula');
  assert.deepEqual(policy,SALARY_POLICY);
  assert.deepEqual(salaryFormula(person,policy),calculate(person));
});
