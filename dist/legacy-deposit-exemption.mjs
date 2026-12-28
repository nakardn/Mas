function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value;
}

export function legacyIndexedDeposit({opened, paid, termDays, principal, openingIndex, finalReferenceIndex, verified}) {
  if (!validDate(opened) || !validDate(paid) || opened < '1995-03-01' || paid >= '2003-01-01' || paid <= opened) return null;
  const elapsedDays = (Date.parse(paid) - Date.parse(opened)) / 86400000;
  if (!Number.isInteger(termDays) || termDays < 31 || termDays > elapsedDays || verified !== true) return null;
  if (![principal, openingIndex, finalReferenceIndex].every(value => Number.isFinite(value) && value > 0)) return null;
  const addition = principal * (finalReferenceIndex - openingIndex) / openingIndex;
  return Number.isFinite(addition) ? {addition} : null;
}
