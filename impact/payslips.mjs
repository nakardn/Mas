import { reconcileEarly2026Withholding } from '../dist/tax.mjs';
import { compare } from './analyze.mjs';
import { agorot, requireSupported } from './model.mjs';

// Monthly domains are independent. Optimize each term separately, then
// replay the attaining tuple through MAS (including its correction logic).
export function early2026({months, withheld, correction = 0}) {
  try {
    requireSupported(Array.isArray(months) && [1, 2, 3].includes(months.length), 'Expected one to three monthly domains');
    const actual = agorot(withheld) - agorot(correction);
    requireSupported(actual >= 0, 'Correction exceeds withholding');
    const reports = Array.from(months, month => {
      requireSupported(month && Object.keys(month).every(k => ['income', 'credits'].includes(k)) &&
        Array.isArray(month.income), 'Supply income and optional credits ranges for each month');
      return compare({original: {year: 2025}, proposed: {year: 2026}, ...month});
    });
    const failed = reports.find(r => r.status !== 'EXACT');
    if (failed) return failed;
    function replay(metric, side) {
      const points = reports.map(r => r.bounds[metric][side]);
      const payslips = points.map(w => ({taxablePay: w.x / 100, monthlyCredits: w.c / 100}));
      const result = reconcileEarly2026Withholding({months: months.length, withheld, correction, payslips});
      const sum = key => points.reduce((s, w) => s + w[key], 0);
      if (Math.round(result.bracketReduction * 100) !== sum('netChange') ||
          Math.round(result.difference * 100) !== actual - sum('proposedTax')) throw new Error('Payslip replay mismatch');
      return {payslips, result};
    }
    return {status: 'EXACT', unit: 'ILS',
      bracketReduction: {min: replay('netChange', 'min'), max: replay('netChange', 'max')},
      difference: {min: replay('proposedTax', 'max'), max: replay('proposedTax', 'min')}};
  } catch (e) {
    return {status: e instanceof RangeError || e instanceof TypeError ? 'UNSUPPORTED' : 'UNKNOWN', reason: e.message};
  }
}
