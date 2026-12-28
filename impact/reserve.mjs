import { pathToFileURL } from 'node:url';
import { combatantPoints, reservePointsBySchedule } from '../dist/credit-points.mjs';
import { compare } from './analyze.mjs';

// Hold the 2026 tax year and the verified 2.25-point base fixed. Change
// only the schedule. Consecutive days with identical point pairs have
// identical tax behavior, including rounding and credit exhaustion.
export function reserveGroups(proposed = days => reservePointsBySchedule(days, 'ordinary')) {
  const groups = [];
  for (let days = 0; days <= 365; days++) {
    const points = 2.25 + combatantPoints({year:2026, days, certificateVerified:true}).points;
    const proposedPoints = 2.25 + proposed(days);
    const last = groups.at(-1);
    if (last && last.points === points && last.proposedPoints === proposedPoints) last.to = days;
    else groups.push({from: days, to: days, points, proposedPoints});
  }
  return groups.map(({from, to, points, proposedPoints}) => ({
    name: from === to ? String(from) : from + '–' + to, points, proposedPoints
  }));
}

export function reserveReport() {
  const profiles = reserveGroups();
  const r = compare({original:{year:2026}, proposed:{year:2026}, periods:12, profiles});
  if (r.status !== 'EXACT') throw new Error(r.reason);
  const ils = x => (x / 100).toFixed(2);
  const rows = r.profiles.map(p => {
    const first = p.incomes.winners[0];
    return `| ${p.name} | ${p.before} | ${p.after} | ${first ? ils(first.from) : 'never'} | ${ils(-p.taxChange[0])} |`;
  });
  return [
    '# Switching the reserve point schedule', '',
    'Counterfactual for 2026 with a confirmed certificate, 2.25 base points and no other credits. Compare the MAS temporary schedule with the ordinary formula at the same 2025 service-day count. Annual taxable income spans ₪0 to ₪1 billion in agorot.',
    '', 'Every integer day count from 0 through 365 is included. Columns show total points. The first saving is one agora. Amounts are annual ILS.',
    '', '| Service days | Temporary | Ordinary | First income with a saving | Maximum saving |',
    '|---|---:|---:|---:|---:|', ...rows, '',
    'No increase in liability · ' + r.properties.noLosers.status,
    '', 'Reproduce with `node impact/reserve.mjs`.', ''
  ].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.stdout.write(reserveReport());
