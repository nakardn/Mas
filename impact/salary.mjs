import {compareSalary} from '../dist/salary-impact.mjs';

// A separate mode keeps monthly Number salaries out of the cent-rounded
// comparison and its SMT encoding. Preserve the original inputs for replay.
export function salaryReport(input) {
  const {salary=24000,grid={},...options} = input;
  const analysis = compareSalary(options);
  return {input,unit:'ILS',payslip:analysis.at(salary),idealized:analysis.symbolic(),operational:analysis.scan(grid)};
}

export function salaryMarkdown(report) {
  const {payslip:p,operational:g,idealized} = report;
  const money = x => x!==0 && Math.abs(x)<.01 ? String(x) : x.toFixed(2);
  const lines = [
    '# Monthly salary impact', '',
    'Amounts are ILS for a fixed profile. The changes below are proposed minus original. A larger deduction reduces take-home pay.',
    '', '| Component | Original | Proposed | Change |','|---|---:|---:|---:|'
  ];
  for (const [key,name] of Object.entries({salary:'Cash salary',income:'Income tax',national:'National Insurance',
    health:'Health insurance',pension:'Employee pension',net:'Take-home pay',retirementCredit:'Pension credit before capacity',employerNI:'Employer NI (separate)'})) {
    lines.push(`| ${name} | ${money(p.original[key])} | ${money(p.proposed[key])} | ${money(p.proposed[key]-p.original[key])} |`);
  }
  lines.push('', '## MAS arithmetic', '');
  if (g.status === 'EMPTY') lines.push('No grid positions meet the filter.');
  else {
    lines.push(`Checked ${g.from} to ${g.to} inclusive in ${g.step} ILS steps${g.previouslyUntaxed?' for salaries with zero previous income tax':''}. Classification uses the sign of the full unrounded difference.`,
      '', `- ${g.counts.gain} gains, including ${g.subAgora.gain} below one agora`,
      `- ${g.counts.loss} losses, including ${g.subAgora.loss} below one agora`,
      `- ${g.counts.unchanged} unchanged`,
      `- Minimum ${g.min.change.net} at salary ${g.min.salary}`,
      `- Maximum ${g.max.change.net} at salary ${g.max.salary}`,
      '', '| From | Through | Net effect |','|---:|---:|---|',
      ...g.runs.map(r=>`| ${r.from} | ${r.to} | ${r.group} |`));
    if (g.truncated) lines.push('', 'Only the first 500 runs are listed. Counts and extrema cover the whole grid.');
  }
  lines.push('', '## Idealized net change', '',
    'Continuous decimal calculation, independent of grid limits and filtering. Each row gives slope × salary + intercept until the next start. A zero at a start can differ from MAS by floating-point noise.',
    '', '| Start | Slope | Intercept |','|---:|---:|---:|',
    ...idealized.net.map(r=>`| ${r.from} | ${r.slope} | ${r.intercept} |`),
    '', '## Replay input', '', '```json', JSON.stringify(report.input,null,2), '```', '');
  return lines.join('\n');
}
