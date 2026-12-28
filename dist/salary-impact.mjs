import {BRACKETS, BRACKETS_2025, SALARY_POLICY, salaryFormula} from './tax.mjs';
import {salaryRegions} from './salary-affine.mjs';

export const components = ['income','national','health','pension','net','beforeCredits','surcharge',
  'pointsCredit','retirementCredit','usedCredits','unusedCredits','taxes','cashShortfall','employerNI'];
const money = ['taxableBenefits','insuranceBenefits','pensionBase'];
const personal = ['points','pensionRate','pensionCredit',...money];
const limits = ['point','pensionCap','niLow','niCap','surchargeThreshold'];
const rates = ['nationalLow','nationalHigh','healthLow','healthHigh','employerLow','employerHigh',
  'pensionLimit','pensionRelief','surchargeRate'];

function check(ok, message) {
  if (!ok) throw new RangeError(message);
}
function validateKeys(obj, keys) {
  check(obj && Object.getPrototypeOf(obj) === Object.prototype,'Expected a salary settings object');
  for (const key of Object.keys(obj)) check(keys.includes(key),'Unknown salary setting: ' + key);
}
function cents(x, key) {
  const n = Math.round(x * 100);
  check(n >= 0 && n <= 1e11 && n / 100 === x, key + ' must be between 0 and 1 billion ILS with at most two decimals');
  return n;
}
function rate(bps, key) {
  check(Number.isInteger(bps) && bps >= 0 && bps <= 10000, key + ' must be 0–10,000 basis points');
  return bps / 10000;
}
function validateProfile(p) {
  for (const key of money) if (Object.hasOwn(p,key)) cents(p[key],key);
  for (const [key,max] of [['points',200],['pensionRate',100]]) {
    if (Object.hasOwn(p,key)) check(Number.isFinite(p[key]) && p[key] >= 0 && p[key] <= max,
      key + ' must be from 0 to ' + max);
  }
  if (Object.hasOwn(p,'pensionCredit')) check(typeof p.pensionCredit === 'boolean','Expected a pension credit switch');
}
function version(profile, edits) {
  validateKeys(edits,[...limits,...rates,...personal,'bracketYear','changes']);
  const {bracketYear = 2026, changes = []} = edits;
  check([2025,2026].includes(bracketYear),'Only the 2025 and 2026 bracket tables are available');
  const brackets = (bracketYear === 2025 ? BRACKETS_2025 : BRACKETS).map(row => [...row]);
  const seen = new Set();
  check(Array.isArray(changes),'Expected a list of bracket edits');
  for (const change of changes) {
    validateKeys(change,['band','ceiling','bps']);
    const {band,ceiling,bps} = change;
    check(Number.isInteger(band) && band >= 1 && band <= brackets.length && !seen.has(band) &&
      (ceiling !== undefined || bps !== undefined),'Invalid or duplicate band');
    seen.add(band);
    if (ceiling !== undefined) {
      check(band < brackets.length,'The final band must be open');
      cents(ceiling,'Band ceiling');
      brackets[band-1][0] = ceiling;
    }
    if (bps !== undefined) brackets[band-1][1] = rate(bps,'Band rate');
  }
  check(brackets.every(([end],i) => end > (i ? brackets[i-1][0] : 0)),'Band ceilings must increase');
  const policy = {...SALARY_POLICY,brackets}, person = {...profile};
  for (const [key,v] of Object.entries(edits)) {
    if (personal.includes(key)) person[key] = v;
    if (limits.includes(key)) {
      cents(v,key);
      policy[key] = v;
    }
    if (rates.includes(key)) policy[key] = rate(v,key);
  }
  validateProfile(person);
  check(policy.niLow <= policy.niCap,'Insurance threshold must not exceed the ceiling');
  return (salary,ops) => salaryFormula({...person,salary},policy,ops);
}

function scanGrid(before,after,at,grid) {
  validateKeys(grid,['from','to','step','previouslyUntaxed']);
  const {from=0,to=80000,step=1,previouslyUntaxed=false} = grid;
  const lo = cents(from,'Start'), hi = cents(to,'End'), stride = cents(step,'Step');
  check(typeof previouslyUntaxed === 'boolean','Expected a boolean filter');
  check(stride && hi >= lo && (hi-lo)%stride === 0,'Use an increasing grid with a positive step that reaches the end');
  const size = (hi-lo)/stride + 1;
  check(size <= 10000001,'Choose a smaller range or a larger salary step (limit 10,000,001 positions)');
  const counts = {gain:0,loss:0,unchanged:0}, runs = [];
  const subAgora = {gain:0,loss:0};
  let min = Infinity, max = -Infinity, least, most, last, runCount = 0;
  for (let i=lo; i<=hi; i+=stride) {
    const salary = i/100, a = before(salary);
    if (previouslyUntaxed && a.income !== 0) { last = null; continue; }
    const delta = after(salary).net - a.net;
    if (delta < min) { min = delta; least = salary; }
    if (delta > max) { max = delta; most = salary; }
    const group = delta > 0 ? 'gain' : delta < 0 ? 'loss' : 'unchanged';
    counts[group]++;
    if (delta !== 0 && Math.abs(delta) < .01) subAgora[group]++;
    if (last?.group !== group) {
      last = {group,from:salary,to:salary};
      runCount++;
      if (runCount <= 500) runs.push(last);
    } else last.to = salary;
  }
  if (least === undefined) return {status:'EMPTY'};
  return {status:'EXACT_GRID', from,to,step,previouslyUntaxed,counts,subAgora,runs,runCount,truncated:runCount > runs.length,
    min:at(least), max:at(most), equivalent:min===0 && max===0, noLosers:min>=0};
}

export function compareSalary(options = {}) {
  validateKeys(options,['profile','original','proposed']);
  const {profile={},original={},proposed={}} = options;
  validateKeys(profile,personal);
  validateProfile(profile);
  const before = version(profile,original), after = version(profile,proposed);
  function at(salary) {
    cents(salary,'Salary');
    const original = before(salary), proposed = after(salary);
    const change = Object.fromEntries(components.map(key => [key,proposed[key]-original[key]]));
    return {salary,original,proposed,change};
  }
  return {
    at,
    symbolic: () => salaryRegions(before,after,components),
    scan: (grid={}) => scanGrid(before,after,at,grid)
  };
}
