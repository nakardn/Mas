import { agorot, prepare, requireSupported, fingerprint } from './model.mjs';
import { regions, cells, gross, population, vertices } from './regions.mjs';

export const metrics = ['originalTax', 'proposedTax', 'taxChange', 'netChange', 'grossTaxChange', 'usedCreditChange'];
const groups = ['winners', 'losers', 'unaffected'];

function amounts(originalTax, proposedTax, grossTaxChange) {
  const taxChange = proposedTax - originalTax;
  return {originalTax, proposedTax, taxChange, netChange: originalTax - proposedTax,
    grossTaxChange, usedCreditChange: grossTaxChange - taxChange};
}

function valueAt({A, B}, c, profile) {
  return amounts(Math.max(0, A - c), Math.max(0, B - c), B + profile.newCredit - A - profile.oldCredit);
}

// Independent concrete substitution, including gross tax and credits.
function replay(model, witness) {
  const {x, c, name} = witness;
  const profile = model.cases.find(p => p.name === name);
  const originalTax = model.old.replay(x, c + profile.oldCredit);
  const proposedTax = model.next.replay(x, c + profile.newCredit);
  const observed = amounts(originalTax, proposedTax, model.next.replay(x, 0) - model.old.replay(x, 0));
  if (metrics.some(m => observed[m] !== witness[m])) throw new Error('MAS replay disagreed with symbolic translation');
  return {...witness, replayed: true};
}

export function evaluate(options, name, x, c) {
  const model = prepare(options);
  const profile = model.cases.find(p => p.name === name);
  const row = regions(model).find(r => r.from <= x && x <= r.to);
  requireSupported(profile && row && Number.isInteger(x) && Number.isInteger(c) &&
    c >= model.credits[0] && c <= model.credits[1], 'Witness outside domain');
  const edge = {A: gross(row.old, x) - profile.oldCredit, B: gross(row.next, x) - profile.newCredit};
  requireSupported(!model.previouslyUntaxed || edge.A <= c, 'Original tax must be zero');
  return replay(model, {name, x, c, ...valueAt(edge, c, profile)});
}

function check(bounds, {metric, op, value}) {
  const {min, max} = bounds[metric];
  const target = agorot(value, true);
  const failure = op !== '>=' && max[metric] > target ? max :
    op !== '<=' && min[metric] < target ? min : null;
  return failure ? {status: 'DISPROVED', counterexample: failure} : {status: 'PROVED'};
}

function counts() {
  return {winners: 0n, losers: 0n, unaffected: 0n};
}

function serialize(count) {
  return Object.fromEntries(groups.map(g => [g, String(count[g])]));
}

// Project each nonempty group onto income. A row spans whole shekels
// [start,end] and a set of agorot remainders. Coalesce adjacent full rows.
function projection(events) {
  const rows = [];
  function append(from, to) {
    if (rows.at(-1)?.to === from - 1 && !rows.at(-1).residues) rows.at(-1).to = to;
    else rows.push({from, to});
  }
  let previous, mask = 0n;
  for (const k of [...events.keys()].sort((a,b) => a - b)) {
    if (mask) {
      const residues = [];
      for (let r = 0; r < 100; r++) if (mask & (1n << BigInt(r))) residues.push(r);
      const from = previous * 100 + residues[0], to = (k - 1) * 100 + residues.at(-1);
      if (residues.length === 100) append(from, to);
      else if (k === previous + 1) {
        for (const r of residues) append(previous * 100 + r, previous * 100 + r);
      } else rows.push({from, to, residues});
    }
    mask ^= events.get(k);
    previous = k;
  }
  return rows;
}

function project(events, [left, right]) {
  const bit = 1n << BigInt(left.x % 100);
  for (const k of [Math.floor(left.x / 100), Math.floor(right.x / 100) + 1]) {
    events.set(k, (events.get(k) ?? 0n) ^ bit);
    if (!events.get(k)) events.delete(k);
  }
}

// For a fixed income, tax change is monotone in c (direction depends
// on A versus B). The sign is fixed within the cell. Its extreme over
// c is thus affine in k and attained at one or both income endpoints.
function trackExtreme(state, cell, choose) {
  const [a, b] = cell.map(({A, B, lo, hi}) => {
    const delta = c => Math.max(0, B - c) - Math.max(0, A - c);
    return choose(delta(lo), delta(hi));
  });
  const value = choose(a, b);
  if (choose(state.value, value) !== value) return;
  if (state.value !== value) state.events.clear();
  state.value = value;
  const [left, right] = cell;
  project(state.events, [a === value ? left : right, b === value ? right : left]);
}

function solve(options) {
  const model = prepare(options);
  requireSupported(!model.property || metrics.includes(model.property.metric), 'Unsupported property metric');
  const pieces = regions(model);
  const bounds = Object.fromEntries(metrics.map(key => [key, {}]));
  const total = counts(), profiles = [];
  const stats = {regions: pieces.length, cells: 0, vertices: 0, replays: 0};
  for (const profile of model.cases) {
    const count = counts();
    const events = Object.fromEntries(groups.map(g => [g, new Map()]));
    const min = {value: Infinity, events: new Map()}, max = {value: -Infinity, events: new Map()};
    for (const row of pieces) {
      for (const cell of cells(row, profile, model)) {
        stats.cells++;
        trackExtreme(min, cell, Math.min);
        trackExtreme(max, cell, Math.max);
        const numbers = population(cell);
        for (const g of groups) {
          count[g] += numbers[g];
          total[g] += numbers[g];
          if (numbers[g]) project(events[g], cell);
        }
        for (const [edge, c] of vertices(cell)) {
          stats.vertices++;
          const values = valueAt(edge, c, profile);
          let point;
          for (const key of metrics) {
            const bound = bounds[key];
            if (!bound.min || values[key] < bound.min[key] || values[key] > bound.max[key]) {
              point ??= {name: profile.name, x: edge.x, c, ...values};
              if (!bound.min || values[key] < bound.min[key]) bound.min = point;
              if (!bound.max || values[key] > bound.max[key]) bound.max = point;
            }
          }
        }
      }
    }
    profiles.push({...profile, count: serialize(count), taxChange: min.value === Infinity ? null : [min.value, max.value],
      minimumAt: projection(min.events), maximumAt: projection(max.events),
      incomes: Object.fromEntries(groups.map(g => [g, projection(events[g])]))});
  }
  if (!stats.cells) return {status: 'EMPTY', reason: 'No inputs meet the filter'};
  const checked = new Map();
  for (const bound of Object.values(bounds)) {
    for (const side of ['min', 'max']) {
      const point = bound[side];
      if (!checked.has(point)) checked.set(point, replay(model, point));
      bound[side] = checked.get(point);
    }
  }
  stats.replays = checked.size;
  const properties = {
    equivalent: check(bounds, {metric: 'taxChange', op: '==', value: 0}),
    noLosers: check(bounds, {metric: 'taxChange', op: '<=', value: 0}),
    nonnegative: check(bounds, {metric: 'proposedTax', op: '>=', value: 0})
  };
  if (model.property) properties.requested = check(bounds, model.property);
  return {status: 'EXACT', fingerprint, options, unit: 'agorot', periods: model.periods,
    income: model.income, credits: model.credits, previouslyUntaxed: model.previouslyUntaxed,
    pieces, profiles, count: serialize(total), bounds, properties, stats};
}

export function compare(options) {
  try {
    return solve(structuredClone(options));
  } catch (error) {
    return {status: error instanceof RangeError || error instanceof TypeError ? 'UNSUPPORTED' : 'UNKNOWN',
      reason: error.message};
  }
}
