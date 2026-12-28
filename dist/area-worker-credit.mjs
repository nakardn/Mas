import { incomeTax } from './tax.mjs';

export const AREA_WORKER_CREDIT_SOURCES = {
  order: ['1995 area-resident credit order · Gazette 5674, printed page 1356', './legal/evidence/followup-worker-areaorder1995.pdf#page=4'],
  procedure: ['Population and Immigration Authority · 2024 construction payroll, §§2.8.2–2.8.3', './legal/evidence/followup-worker-areapayroll2024.pdf#page=3'],
  circular2025: ['Population and Immigration Authority · January 2025 payroll circular', './legal/evidence/followup-worker-area-payroll-2025.pdf#page=1'],
  points2026: ['Tax Authority · 2026 monthly credit-point value, page 12', 'https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2026.pdf#page=12'],
  brackets2026: ['Enacted 2026 wage brackets · §121 and application date', './legal/evidence/followup-procedure-salary-brackets-act2026.pdf#page=4'],
  employerPayroll: ['Population and Immigration Authority · employer payslips from January 2025, page 14', 'https://www.gov.il/BlobFolder/policy/palestinian_workers_constructions_procedure/he/9.1.1001.pdf#page=14'],
  committee2017: ['Finance Committee · January 2017 hearing on the earlier proposal', 'https://oknesset.org/meetings/2/0/2012764.html'],
  unionDues: ['Published union-dues deduction regulation · Gazette 7079', './legal/evidence/followup-worker-union-dues-7079.pdf#page=1'],
  evidence: ['Section 48 · publication and legal evidence', '#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_48'],
};

function calculatePointCredit(points, remainingTax) {
  if (!Number.isFinite(remainingTax) || remainingTax < 0 || remainingTax > 1e9) {
    throw new RangeError('Enter remaining tax between zero and one billion shekels.');
  }
  const scaled = remainingTax * 100;
  const capacity = Math.round(scaled);
  if (Math.abs(scaled - capacity) > Math.max(1e-7, scaled * Number.EPSILON)) {
    throw new RangeError('Enter remaining tax to two decimal places.');
  }
  const monthlyPointValue = 242;
  const nominal = Math.round(points * monthlyPointValue * 100);
  const used = Math.min(nominal, capacity);
  return {
    monthlyPointValue, points,
    nominalCredit: nominal / 100,
    usableCredit: used / 100,
    unusedCredit: (nominal - used) / 100,
    taxPoolAfterCredit: (capacity - used) / 100,
  };
}

export function areaWorkerCredit({ year, confirmed, halfPoint, spousePoint, remainingTax }) {
  if (year !== 2024 || confirmed !== true) return null;
  if (typeof halfPoint !== 'boolean' || typeof spousePoint !== 'boolean') {
    throw new RangeError('Choose the confirmed position for each additional credit.');
  }
  const components = [
    { section: '34', label: 'Base points', points: 2 },
    { section: '36', label: 'Travel credit', points: 0.25 },
  ];
  if (halfPoint) components.push({ section: '36א', label: 'Additional half-point', points: 0.5 });
  if (spousePoint) components.push({ section: '37', label: 'Qualifying supported spouse', points: 1 });
  const points = components.reduce((sum, component) => sum + component.points, 0);
  return { components, ...calculatePointCredit(points, remainingTax) };
}

export function areaWorkerRecordedCredit({ year, points, remainingTax }) {
  if (year !== 2025 && year !== 2026) return null;
  if (!Number.isFinite(points) || points < 0 || points * 242 > Number.MAX_SAFE_INTEGER / 100) {
    throw new RangeError('Enter the nonnegative number of points recorded for this wage month.');
  }
  return calculatePointCredit(points, remainingTax);
}


export function areaWorkerWageEstimate({ year = 2025, taxableWages, points, treatmentFeeBasis = 0 }) {
  if (![2025, 2026].includes(year)) throw new RangeError('Use a 2025 or 2026 wage month.');
  if (!Number.isFinite(taxableWages) || taxableWages < 0 || taxableWages > 1e9) {
    throw new RangeError('Enter monthly taxable wages between zero and one billion shekels.');
  }
  if (!Number.isFinite(treatmentFeeBasis) || treatmentFeeBasis < 0 || treatmentFeeBasis > taxableWages) {
    throw new RangeError('Enter a verified treatment-fee amount between zero and the wage entered.');
  }
  if (year === 2026 && treatmentFeeBasis !== 0) {
    throw new RangeError('For 2026, use the taxable wage after any deduction already applied by payroll.');
  }
  const duesDeduction = treatmentFeeBasis * 0.5;
  const taxableAfterDues = taxableWages - duesDeduction;
  const { bands, beforeCredits } = incomeTax({ year, income: taxableAfterDues });
  const ordinaryTax = Math.round(beforeCredits * 100) / 100;
  const credit = areaWorkerRecordedCredit({ year, points, remainingTax: ordinaryTax });
  return { bands: bands.filter(band => band.base > 0), ordinaryTax, duesDeduction, taxableAfterDues, ...credit };
}
