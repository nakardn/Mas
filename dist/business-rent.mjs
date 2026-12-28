import {parseCalendarDate} from './service-calendar.mjs';

export function businessRentWithholding({paidOn, rent, withholdingBase, withheld, remitted,
 certificate, reportVerified, confirmed} = {}) {
 if (confirmed !== true) throw new RangeError('Confirm the covered rent, withholding base and payment records.');
 const date = parseCalendarDate(paidOn);
 const year = date?.getUTCFullYear();
 if (!year || year < 2023 || year > 2026) throw new RangeError('Enter a payment date from 2023 through 2026.');
 const cents = (amount,label) => {
  if (!Number.isFinite(amount) || amount < 0 || amount > 1e9) throw new RangeError(label+' must be between zero and 1 billion shekels.');
  return Math.round(amount*100);
 };
 const expense = cents(rent,'Rent for deduction review');
 const base = cents(withholdingBase,'Withholding base');
 const actual = cents(withheld,'Tax withheld');
 const paid = cents(remitted,'Tax remitted');
 if (paid > actual || actual > base) throw new RangeError('Reconcile the withholding base, amount withheld and amount remitted.');
 let rate = 35;
 if (certificate) {
  const {rate:writtenRate, from, through} = certificate;
  if (!Number.isFinite(writtenRate) || writtenRate < 0 || writtenRate > 35 ||
   !parseCalendarDate(from) || !parseCalendarDate(through) || from > paidOn || through < paidOn) {
   throw new RangeError('Use a verified written rate from 0% to 35% that applies on the payment date.');
  }
  rate = writtenRate;
 }
 const expected = Math.round(base * rate/100);
 const shortfall = Math.max(0,expected-actual);
 const notRemitted = actual-paid;
 const recordsReady = shortfall === 0 && notRemitted === 0 && reportVerified === true;
 const cardReference = new Date(Date.UTC(year,date.getUTCMonth(),date.getUTCDate()+7)).toISOString().slice(0,10);
 const monthlyReference = new Date(Date.UTC(year,date.getUTCMonth()+1,15)).toISOString().slice(0,10);
 return {rate,expected:expected/100,shortfall:shortfall/100,notRemitted:notRemitted/100,
  excessWithheld:Math.max(0,actual-expected)/100,expenseForReview:recordsReady?expense/100:null,
  cardReference,monthlyReference,certificateReference:(year+1)+'-03-20',annualReference:(year+1)+'-03-31'};
}
