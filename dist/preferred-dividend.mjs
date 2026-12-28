export function preferredDividendComposition({year, dividend, preferredIncome, totalIncome, verified}) {
  if (verified !== true || !Number.isInteger(year) || year < 1962 || year > 2002) return null;
  if (![dividend, preferredIncome, totalIncome].every(Number.isFinite)) return null;
  if (dividend <= 0 || totalIncome <= 0 || preferredIncome < 0 || preferredIncome > totalIncome) return null;

  const share = preferredIncome / totalIncome;
  const preferred = dividend * share;
  return {share, preferred, remainder: dividend - preferred};
}
