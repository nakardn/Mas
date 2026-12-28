import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { compare, metrics } from './analyze.mjs';
import { smt, verify } from './verify.mjs';
import { salaryReport, salaryMarkdown } from './salary.mjs';

const money = n => (n / 100).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const range = (a,b) => a === b ? money(a) : money(a) + ' … ' + money(b);
const intervals = list => list.map(({from, to, residues}) =>
  range(from, to) + (residues ? ' with agorot in {' + residues.join(',') + '}' : '')).join(' / ') || 'none';

function formula({slope, intercept}) {
  const b = intercept / 100;
  return `R(${slope}x/100${b ? (b < 0 ? ' − ' : ' + ') + Math.abs(b) : ''})`;
}

function witness(p) {
  return `${p.name}, income ${money(p.x)}, other credits ${money(p.c)}, tax ${money(p.originalTax)} → ${money(p.proposedTax)}`;
}

export function markdown(r) {
  if (r.status !== 'EXACT') return r.status + ' — ' + r.reason + '\n';
  const {original, proposed, property} = r.options;
  const labels = {
    equivalent: 'Equal liability everywhere', noLosers: 'Nobody pays more',
    nonnegative: 'Proposed liability is nonnegative',
    requested: property && `${property.metric} ${property.op} ${property.value} ILS`
  };
  const lines = [
    `# Earned-income tax impact · ${original.year} → ${proposed.year}`,
    '', 'MAS rounded calculation · ' + (r.periods === 12 ? 'annual' : 'monthly') + ' · ILS unless indicated.',
    '', `Income ${range(...r.income)}, other credits ${range(...r.credits)}` +
      (r.previouslyUntaxed ? ', restricted to zero original tax.' : '.'),
    '', 'Each input is one profile, income and other-credit amount on the agora grid. Counts describe this grid only.',
    '', '## Effects', '',
    '| Amount | Minimum | Maximum |', '|---|---:|---:|',
    ...metrics.map(key => `| ${key} | ${money(r.bounds[key].min[key])} | ${money(r.bounds[key].max[key])} |`),
    '', 'Changes are proposed minus original. Net is income less this tax alone. Gross tax precedes all credits.',
    '', ...['min','max'].map(side => `- Tax change ${side} · ${witness(r.bounds.taxChange[side])}`),
    '', '## Checks', '',
    ...Object.entries(r.properties).map(([name, p]) => `- ${labels[name]} · ${p.status}${p.counterexample ? ' · ' + witness(p.counterexample) : ''}`),
    '', '## Who is affected?', '',
    'For each profile the ranges show incomes with **at least one** admissible other-credit amount in each group. Ranges include both endpoints and can overlap. The formulas below classify individual pairs.'
  ];
  for (const p of r.profiles) {
    lines.push('', '### ' + p.name, '',
      `Points ${p.before} → ${p.after}. Point credits P = ${p.oldCredit}, Q = ${p.newCredit} agorot.`, '');
    for (const [key, set] of Object.entries(p.incomes)) lines.push(`- ${key} (${p.count[key]} inputs) · ${intervals(set)}`);
    if (p.taxChange) lines.push(
      `- Minimum tax change ${money(p.taxChange[0])} · ${intervals(p.minimumAt)}`,
      `- Maximum tax change ${money(p.taxChange[1])} · ${intervals(p.maximumAt)}`);
  }
  lines.push('', '## Exact piecewise calculation', '',
    'Use **agorot** for x (income), c (other credits), P, Q and formula results. R rounds half up to an integer. Income ranges in the first column are ILS.',
    '', '| Income | Original gross G | Proposed gross H |', '|---|---|---|',
    ...r.pieces.map(t => `| ${range(t.from, t.to)} | ${formula(t.old)} | ${formula(t.next)} |`),
    '', 'Set A = G − P and B = H − Q. Tax change is max(0, B − c) − max(0, A − c).',
    '', '- If A > B and c < A, the saving is min(A − B, A − c).',
    '- If B > A and c < B, the loss is min(B − A, B − c).',
    '- If A = B or c ≥ max(A, B), tax is unchanged.',
    '', `Exact over the stated grid · ${r.stats.cells} cells · ${r.stats.replays} distinct extremal witnesses replayed. Eligibility is assumed.`,
    '', '## Reproduction input', '', '```json', JSON.stringify(r.options, null, 2), '```', '');
  return lines.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const {values, positionals} = parseArgs({allowPositionals: true, options: {
      json: {type: 'boolean'}, smt: {type: 'boolean'}, verify: {type: 'boolean'}, salary: {type:'boolean'}
    }});
    if (positionals.length > 1 || [values.json,values.verify,values.smt].filter(Boolean).length>1 ||
      (values.salary && (values.smt || values.verify))) throw new Error('Use [scenario.json] [--json | --smt | --verify] or --salary [scenario.json] [--json]');
    const file = positionals[0] ?? new URL(values.salary?'./examples/salary.json':'./examples/widening.json', import.meta.url);
    const input = JSON.parse(readFileSync(file, 'utf8'));
    const report = values.salary ? salaryReport(input) : compare(input);
    if (values.salary ? report.operational.status !== 'EXACT_GRID' : report.status !== 'EXACT') process.exitCode = 1;
    if (values.json) console.log(JSON.stringify(report, null, 2));
    else if (values.salary) process.stdout.write(salaryMarkdown(report));
    else if (process.exitCode) console.error(markdown(report));
    else if (values.smt) process.stdout.write(smt(report));
    else if (values.verify) {
      const result = verify(report, process.env.Z3 || 'z3');
      console.log(result);
      if (result.status !== 'UNSAT') process.exitCode = 1;
    } else process.stdout.write(markdown(report));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
