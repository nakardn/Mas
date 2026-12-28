import {parseCalendarDate} from './service-calendar.mjs';

const dayMs = 86_400_000;

function agorot(value, label) {
 const cents = Math.round(value * 100);
 if (!Number.isFinite(value) || value < 0 || value > 1e9 || Math.abs(value - cents / 100) > 0.0000001) {
  throw new RangeError(label + ' must be an amount from zero to 1 billion shekels, to two decimal places.');
 }
 return cents;
}

export function seafarerDeduction({year, voyageDays, haderaDays = 0, consecutiveStart = '',
 consecutiveEnd = '', shipPay, foreignCurrencyPay, usdRate, confirmed} = {}) {
 if (![2023,2024,2025,2026].includes(year)) throw new RangeError('Select a tax year from 2023 through 2026.');
 if (confirmed !== true) throw new RangeError('Confirm the qualifying vessel, sailing days, payments and conversion basis.');
 const yearStart = Date.UTC(year,0,1);
 const yearEnd = Date.UTC(year+1,0,1);
 const days = voyageDays + haderaDays;
 if (!Number.isInteger(voyageDays) || !Number.isInteger(haderaDays) ||
  voyageDays < 0 || haderaDays < 0 || days > (yearEnd - yearStart) / dayMs) {
  throw new RangeError('Reconcile the distinct voyage and Hadera days for the selected year.');
 }
 let consecutiveDays = 0;
 if (consecutiveStart || consecutiveEnd) {
  const start = parseCalendarDate(consecutiveStart), end = parseCalendarDate(consecutiveEnd);
  if (!start || !end || end.getUTCFullYear() !== start.getUTCFullYear()+1 || +start >= yearEnd || +end < yearStart) {
   throw new RangeError('Enter a verified continuous period across two consecutive tax years, including the selected year.');
  }
  const overlap = (Math.min(+end + dayMs,yearEnd) - Math.max(+start,yearStart)) / dayMs;
  if (overlap > days) throw new RangeError('The period includes more qualifying days in this year than you entered.');
  consecutiveDays = (+end - +start) / dayMs + 1;
 }
 const wages = agorot(shipPay,'Pay earned aboard qualifying vessels');
 const foreign = agorot(foreignCurrencyPay,'Qualifying foreign currency paid');
 if (foreign > wages) throw new RangeError('The qualifying foreign-currency pay cannot exceed the matched employment income.');
 const rateUnits = Math.round(usdRate * 1e6);
 if (!Number.isFinite(usdRate) || rateUnits < 1 || usdRate > 100 || Math.abs(usdRate - rateUnits / 1e6) > 1e-9) {
  throw new RangeError('Enter the verified NIS per US dollar rate with up to six decimal places.');
 }
 const eligible = days >= 50 || consecutiveDays >= 50;
 const wageLimit = Math.floor(wages / 2);
 const dailyUsd = 41 * days;
 const dailyLimit = Math.floor(dailyUsd * rateUnits / 10000);
 const deduction = eligible ? Math.min(foreign,wageLimit,dailyLimit) : 0;
 return {days,consecutiveDays,eligible,dailyUsd,wageLimit:wageLimit/100,dailyLimit:dailyLimit/100,
  foreignCurrencyPay:foreign/100,deduction:deduction/100,remainingShipPay:(wages-deduction)/100};
}
