import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { incomeTaxRoundedToAgorot } from '../dist/tax.mjs';
import { compare } from './analyze.mjs';
import { smt, verify } from './verify.mjs';

const example = name => JSON.parse(readFileSync(new URL('./examples/' + name + '.json', import.meta.url)));
const widening = example('widening');
const small = {...widening, income: [16150, 17150], credits: [0, 0]};
const many = {...example('points'), credits:[0,1e6],
  profiles: Array.from({length: 100}, (_,i) => ({name: String(i), points: i / 4}))};

function measure(fn, repeats) {
  const times = [];
  let result;
  for (let i = 0; i <= repeats; i++) {
    const start = performance.now();
    result = fn();
    if (i) times.push(performance.now() - start);
  }
  times.sort((a,b) => a - b);
  return [result, +times[Math.floor(times.length / 2)].toFixed(2)];
}

function enumerate() {
  let winners = 0, min = Infinity, max = -Infinity;
  for (let x = small.income[0] * 100; x <= small.income[1] * 100; x++) {
    const tax = year => Math.round(incomeTaxRoundedToAgorot({income: x / 100, year}) * 100);
    const delta = tax(2026) - tax(2025);
    winners += Number(delta < 0);
    min = Math.min(delta, min);
    max = Math.max(delta, max);
  }
  return {winners, min, max};
}

console.log(process.version, process.platform, process.arch);
for (const [name, input] of Object.entries({small, widening, points: example('points'), tradeoff: example('tradeoff'), many})) {
  const [r, ms] = measure(() => compare(input), 5);
  assert.equal(r.status, 'EXACT');
  const row = {name, ms, ...r.stats, smtBytes: Buffer.byteLength(smt(r))};
  if (process.env.Z3) {
    const [outcome, verifyMs] = measure(() => verify(r, process.env.Z3), 3);
    Object.assign(row, {solver:outcome.status, verifyMs});
  }
  if (name === 'small') {
    const [actual, enumerationMs] = measure(enumerate, 3);
    assert.deepEqual(actual, {winners: Number(r.count.winners), min:r.bounds.taxChange.min.taxChange, max:r.bounds.taxChange.max.taxChange});
    row.enumerationMs = enumerationMs;
  }
  console.log(JSON.stringify(row));
}
console.log('Process peak RSS (KiB)', process.resourceUsage().maxRSS);
