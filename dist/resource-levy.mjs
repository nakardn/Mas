import {parseCalendarDate} from './service-calendar.mjs';

export function resourceLevyLedger({movements,confirmed} = {}) {
 if (confirmed !== true) throw new RangeError('Confirm the liable taxpayer, levy records and allocation before calculating.');
 if (!Array.isArray(movements) || !movements.length || movements.length > 50) {
  throw new RangeError('Enter between one and 50 levy movements for one taxpayer.');
 }
 const years = new Map();
 for (const {kind,date,amount} of movements) {
  const eventDate = parseCalendarDate(date);
  const year = eventDate?.getUTCFullYear();
  if (year < 2023 || year > 2026 || year === undefined) {
   throw new RangeError('Use payment or receipt dates in tax years 2023 through 2026.');
  }
  if (kind !== 'payment' && kind !== 'refund') throw new RangeError('Select a levy payment or refund.');
  const amountCents = Math.round(amount * 100);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e12 || Math.abs(amount-amountCents/100)>0.0000001) {
   throw new RangeError('Each movement needs a positive shekel amount of up to 1 trillion, to two decimal places.');
  }
  const totals = years.get(year) ?? {payment:0,refund:0};
  totals[kind] += amountCents;
  years.set(year,totals);
 }
 return [...years].sort(([left],[right])=>left-right).map(([year,totals])=>({
  year,deduction:totals.payment/100,businessIncome:totals.refund/100,
  netTaxableChange:(totals.refund-totals.payment)/100,
 }));
}
