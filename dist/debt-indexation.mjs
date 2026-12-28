const amountPattern = /^\d{1,9}(?:\.\d{1,2})?$/;
const ratePattern = /^\d{1,3}(?:\.\d{1,4})?$/;

function scaledInteger(value, places) {
  const [whole, decimal = ''] = value.split('.');
  return BigInt(whole + decimal.padEnd(places, '0'));
}

export function shareholderIndexationCeiling(months) {
  if (!Array.isArray(months) || months.length !== 12) return null;
  let prior = 0n;
  let total = 0n;
  const rows = [];
  for (const month of months) {
    const {balance, cpiRise} = month ?? {};
    if (typeof balance !== 'string' || !amountPattern.test(balance) ||
        typeof cpiRise !== 'string' || !ratePattern.test(cpiRise)) return null;
    const current = scaledInteger(balance, 2);
    const change = current - prior;
    const contribution = change * scaledInteger(cpiRise, 4);
    rows.push({change:Number(change) / 100, contribution:Number(contribution) / 100000000});
    total += contribution;
    prior = current;
  }
  return {rows, total:Number(total) / 100000000};
}
