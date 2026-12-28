export const SAVINGS_AUTHORITY_SOURCES = [
  ['Ordinance section 129ה', './legal/income-tax-ordinance-btl.pdf#page=123'],
  ['December 2002 final Act · insertion and rate ceiling', './legal/evidence/followup-savings-december2002.pdf#page=14'],
  ['December 2002 final Act · commencement', './legal/evidence/followup-savings-december2002.pdf#page=22'],
  ['Original Amendment 132 · general commencement', './legal/evidence/amendment-132.pdf#page=52'],
  ['Ordinary withholding regulations · authority and interest provisions', './legal/evidence/followup-savings-withholding2005.pdf#page=2'],
];

function rateUnits(rate) {
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) throw new RangeError('Enter a rate from 0% to 100%.');
  const scaled = rate * 10000;
  const units = Math.round(scaled);
  if (Math.abs(scaled - units) > 1e-8) throw new RangeError('Use up to four decimal places for a percentage.');
  return units;
}

export function savingsPlanRateCheck({ route, individualRate, instrumentRate = null }) {
  if (!['unknown', 'withholding', 'institutional'].includes(route)) throw new RangeError('Choose the identified tax treatment.');
  if (route === 'withholding') return { status: 'ordinary-withholding' };
  if (individualRate === null) return { status: 'comparator-needed' };
  const ceiling = rateUnits(individualRate) - 150000;
  const result = { difference: ceiling / 10000, positiveRatePossible: ceiling > 0 };
  if (route !== 'institutional' || instrumentRate === null) return { ...result, status: 'instrument-needed' };
  const proposed = rateUnits(instrumentRate);
  return { ...result, status: proposed > ceiling ? 'above-ceiling' : 'within-ceiling', instrumentRate };
}
