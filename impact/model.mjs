import { readFileSync } from 'node:fs';
import { compileFunction } from 'node:vm';
import { createHash } from 'node:crypto';
import { incomeTaxRoundedToAgorot, earnedSurchargeThreshold } from '../dist/tax.mjs';
import { WORKER_CREDIT_YEARS } from '../dist/foreign-worker-credit.mjs';
import { selectedPoints } from '../dist/credit-points.mjs';

export function requireSupported(ok, message) {
  if (!ok) throw new RangeError(message);
}

// The private tables and loop are adjacent in MAS. Pin this reviewed fragment
// so a semantic edit cannot silently reuse the old symbolic translation.
const file = new URL('../dist/tax.mjs', import.meta.url);
const source = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const core = source.slice(source.indexOf('export const RULES'), source.indexOf('function annualizedPayrollWithholding'));
export const fingerprint = createHash('sha256').update(core).digest('hex');

function loadEngine() {
  if (fingerprint !== '5feac1547495e9420678ac1d5afb1aebbf991648b16ae14cb886677962e86faa') return null;
  // Compile only trusted repository code. Supply a proposed table as data,
  // never as source. No writes to the browser module or its frozen tables.
  const fragment = core.replace(/^export /gm, '')
    .replace('function earnedTaxUnits({', 'function earnedTaxUnits(table, {')
    .replace('const brackets=earnedBrackets[year]??historicalEarnedBrackets[year];', 'const brackets=table;');
  return compileFunction(fragment + `
    return {
      tables: {...historicalEarnedBrackets, ...earnedBrackets},
      replay: (table, input) => roundedTaxAgorot(earnedTaxUnits(table, input))
    };
  `)();
}
const engine = loadEngine();

function fields(obj, allowed) {
  requireSupported(obj && Object.getPrototypeOf(obj) === Object.prototype, 'Expected a plain object');
  for (const key of Object.keys(obj)) requireSupported(allowed.includes(key), 'Unknown field ' + key);
}

export function agorot(value, signed = false) {
  const cents = Math.round(value * 100);
  requireSupported(Number.isSafeInteger(cents) && Math.abs(value) <= 1e9 &&
    (signed || cents >= 0) && cents / 100 === value, 'Expected ILS with at most two decimals, magnitude <= 1e9');
  return cents;
}

function range(pair) {
  requireSupported(Array.isArray(pair) && pair.length === 2 && pair[0] <= pair[1], 'Expected [low, high]');
  return [agorot(pair[0]), agorot(pair[1])];
}

function schedule(spec, periods) {
  fields(spec, ['year', 'changes', 'pointValue']);
  const {year, changes = [], pointValue} = spec;
  requireSupported(Number.isInteger(year) && Object.hasOwn(engine.tables, year), 'Unsupported tax year');
  const table = engine.tables[year].map(row => [...row]);
  const edited = new Set();
  requireSupported(Array.isArray(changes), 'Expected an array of band changes');
  for (const change of changes) {
    fields(change, ['band', 'percent', 'ceiling']);
    const {band, percent, ceiling} = change;
    requireSupported(Number.isInteger(band) && band >= 1 && band <= table.length &&
      !edited.has(band) && (percent !== undefined || ceiling !== undefined), 'Invalid or repeated band');
    edited.add(band);
    if (percent !== undefined) {
      requireSupported(Number.isInteger(percent) && percent >= 0 && percent <= 100, 'Expected whole percent from 0 to 100');
      table[band - 1][1] = percent / 100;
    }
    if (ceiling !== undefined) {
      requireSupported(band < table.length && Number.isInteger(ceiling) && ceiling <= 1e9, 'Expected whole monthly ceiling on a finite band');
      table[band - 1][0] = ceiling;
    }
  }
  let start = 0;
  const bands = table.map(([ceiling, rate]) => {
    const end = ceiling * periods * 100;
    requireSupported(end > start, 'Band ceilings must be strictly increasing');
    const band = {start, end, percent: Math.round(rate * 100)};
    start = end;
    return band;
  });
  const monthly = pointValue === undefined ? WORKER_CREDIT_YEARS[year].annualPointValue / 12 : pointValue;
  requireSupported(Number.isInteger(monthly) && monthly >= 0 && monthly <= 10000, 'Expected monthly point value in whole ILS up to 10000');
  return {
    year, monthly, bands, surcharge: earnedSurchargeThreshold(year, periods) * 100, extra: year < 2017 ? 2 : 3,
    replay(x, credit) {
      const input = {year, periods, income: x / 100, credits: credit / 100};
      const tax = changes.length ? engine.replay(table, input) : incomeTaxRoundedToAgorot(input);
      return Math.round(tax * 100);
    }
  };
}

export function prepare(options) {
  requireSupported(engine, 'MAS tax source changed. Review the translation before updating the fingerprint.');
  fields(options, ['original', 'proposed', 'periods', 'income', 'credits', 'profiles', 'previouslyUntaxed', 'property']);
  const {original, proposed, periods = 1, income = [0, 1e9], credits = [0, 0],
    profiles = [{name: 'No points', points: 0}], previouslyUntaxed = false, property} = options;
  requireSupported([1, 12].includes(periods) && typeof previouslyUntaxed === 'boolean', 'Expected periods 1 or 12 and boolean previouslyUntaxed');
  const old = schedule(original, periods), next = schedule(proposed, periods);
  requireSupported(Array.isArray(profiles) && profiles.length > 0 && profiles.length <= 500, 'Expected 1 to 500 profiles');
  const names = new Set();
  const cases = Array.from(profiles, profile => {
    fields(profile, ['name', 'points', 'proposedPoints', 'resident']);
    const {name, points, resident, proposedPoints} = profile;
    requireSupported(typeof name === 'string' && name.trim() && !names.has(name), 'Expected distinct profile names');
    names.add(name);
    let before = points, after = proposedPoints === undefined ? points : proposedPoints;
    if (resident !== undefined) {
      requireSupported(points === undefined && proposedPoints === undefined, 'Choose resident or explicit points');
      fields(resident, ['base', 'children', 'scopeVerified']);
      requireSupported(Array.isArray(resident.children) && [2.25, 2.75].includes(resident.base), 'Expected resident base and children');
      for (const child of resident.children) fields(child, ['birthYear', 'allocation', 'election', 'motherElectionVerified']);
      before = selectedPoints({...resident, year: old.year}).total;
      after = selectedPoints({...resident, year: next.year}).total;
    }
    for (const p of [before, after]) requireSupported(Number.isInteger(p * 4) && typeof p === 'number' &&
      p >= 0 && p <= 200, 'Expected 0 to 200 points in quarter steps');
    return {name, before, after, oldCredit: before * old.monthly * periods * 100,
      newCredit: after * next.monthly * periods * 100};
  });
  if (property !== undefined) {
    fields(property, ['metric', 'op', 'value']);
    requireSupported(['<=', '>=', '=='].includes(property.op), 'Expected <=, >= or ==');
    agorot(property.value, true);
  }
  return {old, next, cases, periods, income: range(income), credits: range(credits), previouslyUntaxed, property};
}
