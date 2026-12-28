import test from 'node:test';
import assert from 'node:assert/strict';
import { examples } from '../dist/rule-examples.mjs';

const inputExamples = examples.filter(ex => ex.edit !== 'rule');

// At each opening slider position, in ILS. These reference pairs also make
// changing the direction, basis or units of a scenario visible in review.
const reference = {
  'prize-taper': [308, 13650],
  'shift-work': [6522, 7206],
  'capital-surtax': [14353.2, 17922],
  'rent-exemption': [2058, 1692],
  'indexed-deposit': [16560, 15000],
  'disability-exemption': [430800, 440000],
  'ni-refund': [7280, 5200],
  'care-income-test': [0, 7000],
  'eilat-credit': [25980, 26400],
  'capital-gain-bands': [18750, 13756.8],
  'home-sale': [500000, 0],
  'retirement-basket': [3500, 2422.25],
  severance: [25000, 0],
  'donation-capacity': [3500, 7700],
  'tenant-deduction': [3000, 0],
  'training-fund': [10350, 6452.865],
  'foreign-credit': [20000, 12000],
  'company-loss': [15000, 0],
  'replacement-machinery': [25000, 40000],
  'foreign-pension': [30000, 20000],
};

function field(args, path) {
  const keys = path.split('.');
  const last = keys.pop();
  const object = keys.reduce((value, key) => value[key], args);
  assert.ok(Object.hasOwn(object, last), path);
  return {get value() {return object[last];}, set value(x) {object[last] = x;}};
}

async function pair(ex) {
  const run = (await import('../dist/' + ex.module))[ex.name];
  const base = structuredClone(ex.args), edited = structuredClone(ex.args);
  const amendment = field(edited, ex.edit);
  assert.equal(typeof amendment.value, typeof ex.proposed);
  assert.notEqual(amendment.value, ex.proposed);
  amendment.value = ex.proposed;
  const before = field(base, ex.axis), after = field(edited, ex.axis);
  return x => {
    before.value = after.value = x;
    return [run(...base)[ex.output], run(...edited)[ex.output]];
  };
}

test('Rule comparisons ship bilingual labels and stable, unique IDs', () => {
  assert.deepEqual(inputExamples.map(x => x.id).sort(), Object.keys(reference).sort());
  for (const ex of inputExamples) {
    for (const key of ['title', 'description', 'label', 'outputLabel', 'editLabel']) {
      assert.match(ex[key], /[A-Za-z]/);
      assert.match(ex.he[key], /[א-ת]/);
    }
    assert.equal(typeof ex.higherBetter, 'boolean');
    assert.match(ex.module, /^[a-z0-9-]+\.mjs$/);
  }
});

for (const ex of inputExamples) {
  test('Both sides of every slider position execute in MAS · ' + ex.id, async () => {
    const run = await pair(ex);
    const {from, to, step} = ex;
    const x = field(ex.args, ex.axis).value;
    assert.ok(from <= x && x <= to && step > 0);
    assert.equal((x - from) % step, 0);
    assert.equal((to - from) % step, 0);
    run(x).forEach((v, i) => assert.ok(Math.abs(v - reference[ex.id][i]) < 1e-7));
    let changed = 0, unchanged = 0;
    for (let i = from; i <= to; i += step) {
      const [oldAmount, newAmount] = run(i);
      assert.ok(Number.isFinite(oldAmount) && Number.isFinite(newAmount));
      if (newAmount === oldAmount) unchanged++;
      else changed++;
    }
    assert.ok(changed > 0 && unchanged > 0);
  });
}

test('Showcase threshold inclusivity matches the source worksheets to an agora', async () => {
  const byId = id => pair(examples.find(ex => ex.id === id));
  const care = await byId('care-income-test');
  assert.deepEqual(care(182000), [7000, 7000]);
  assert.deepEqual(care(182000.01), [0, 7000]);
  assert.deepEqual(care(188000), [0, 7000]);
  assert.deepEqual(care(188000.01), [0, 0]);
  const home = await byId('home-sale');
  assert.deepEqual(home(5385285), [0, 0]);
  assert.deepEqual(home(5385285.01), [500000, 0]);
  const company = await byId('company-loss');
  assert.equal(company(1999999.99)[1], 0);
  assert.deepEqual(company(2000000), [25000, 25000]);
});
