export function companyIncomeDirection({decision, coveredIncome, approvedPercent, verified}) {
  if (verified !== true || !Number.isFinite(coveredIncome) || coveredIncome < 0) return null;
  if (decision === 'exemption') {
    if (approvedPercent != null) return null;
    return {coveredIncome, rate: 0, taxComponent: 0};
  }
  if (decision !== 'rate' || !Number.isFinite(approvedPercent) || approvedPercent <= 0 || approvedPercent > 15) return null;

  const rate = approvedPercent / 100;
  return {coveredIncome, rate, taxComponent: coveredIncome * rate};
}
