import { ordinaryTaxYearForDate, parseCalendarDate, serviceCalendarReference } from './service-calendar.mjs';

export const REPLANTING_SOURCES = [
  ['1984 regulations, Gazette 4618, page 1291', './legal/evidence/followup-costs-gazette4618.pdf#page=5'],
  ['1987 amendment, Gazette 5004, page 406', './legal/evidence/followup-costs-gazette5004.pdf#page=2'],
  ['1991 amendment, Gazette 5332, page 523', './legal/evidence/followup-costs-gazette5332.pdf#page=5'],
  ['Knesset Finance Committee discussion of the 1991 amendment', './legal/evidence/replanting-finance-committee-1991.pdf#page=15'],
  ['Ordinary tax-year transition · Ordinance Amendment 71', './legal/evidence/followup-procedure-tax-period-amendment71.pdf#page=6'],
  ['National Insurance Institute consolidated copy, rule 3', './legal/evidence/replanting-consolidated.pdf#page=2'],
];

export const REPLANTING_CATEGORIES = {
  individual: 'Other taxpayer · all declared replanting',
  new: 'Other taxpayer · first expenses in the selected tax year',
  old: 'Other taxpayer · first expenses in an earlier tax year',
  entity: 'Qualifying entity',
  partnership: 'Partnership',
};

const AREA_RULES = {
  original: { threshold:5, percent:15, cap:15, entityPercent:10, entityCap:50, partnershipCap:35, label:'1984 regulations' },
  '1987': { threshold:5, percent:15, cap:15, entityPercent:10, entityCap:300, partnershipCap:300, label:'1987 amendment' },
  '1991': { threshold:8, percent:25, cap:25, entityPercent:16, entityCap:400, partnershipCap:400, label:'1991 amendment' },
};

export function replantingAreaPeriod(start, taxYear) {
  const startYear = ordinaryTaxYearForDate(start);
  if (startYear === null || startYear < 1984 || !Number.isInteger(taxYear) || taxYear > 9999 || startYear > taxYear) return null;
  const period = taxYear < 1986 ? 'original' : startYear < 1990 ? '1987' : '1991';
  return { period, label:AREA_RULES[period].label };
}

export function replantingDeclaration(eventDate, filingDate = '') {
  if (!parseCalendarDate(eventDate) || eventDate < '1984-04-01') return {status:'date-needed'};
  return serviceCalendarReference({serviceDate:eventDate,filingDate,serviceConfirmed:true},{days:90});
}

function nonnegative(value, label, decimals) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1e9) {
    throw new RangeError('Enter a nonnegative ' + label + ' up to one billion.');
  }
  const scaled = value * 10 ** decimals;
  const rounded = Math.round(scaled);
  if (Math.abs(scaled - rounded) > Math.max(1e-7, Math.abs(scaled) * Number.EPSILON)) {
    throw new RangeError(label + ' allows up to ' + decimals + ' decimal places.');
  }
  return rounded;
}

function individualArea(declared, owned, threshold, percent, cap) {
  return {
    threshold,
    area: declared <= threshold ? declared : Math.min(declared, owned * percent / 100, cap),
    monetaryMinimumApplies: declared > threshold,
  };
}

export function compareReplantingArea(category, declared, owned, period = '1991') {
  if (!Object.hasOwn(REPLANTING_CATEGORIES, category)) throw new RangeError('Choose the applicable taxpayer category.');
  if (!Object.hasOwn(AREA_RULES,period)) throw new RangeError('Check the applicable regulation period.');
  const isIndividual = ['individual','new','old'].includes(category);
  if (isIndividual && (category === 'individual') !== (period === 'original')) throw new RangeError('Choose the individual category that applies to the selected period.');
  nonnegative(declared, 'declared replanting area', 3);
  nonnegative(owned, 'majority-year owned area', 3);
  const rules = AREA_RULES[period];
  if (isIndividual) {
    const amendment = individualArea(declared, owned, rules.threshold, rules.percent, rules.cap);
    const olderConflict = period === '1991' && category === 'old';
    const consolidated = olderConflict ? individualArea(declared, owned, 5, 15, 15) : { ...amendment };
    let review = 'The selected area is within the threshold. Use the qualifying expenses for the declared area.';
    if (amendment.monetaryMinimumApplies) review = period === '1991'
      ? 'The area limit must be read with the expense minimum. The 1991 substitution leaves the later five-dunam expense reference open to review. Use actual plot costs and verify the applicable minimum.'
      : 'Above five dunams, the published rule also sets a monetary minimum equal to the expenses of replanting five dunams. Use verified plot expenses and apply the agricultural-income limit separately.';
    if (olderConflict) review += ' The consolidated copy retains the older area threshold and cap. The displayed Gazette result uses the 1991 amendments to both figures.';
    return {
      amendment, consolidated, review,
    };
  }
  const percent = category === 'entity' ? rules.entityPercent : 20;
  const cap = category === 'entity' ? rules.entityCap : rules.partnershipCap;
  const area = { area: Math.min(declared, owned * percent / 100, cap), threshold: null, monetaryMinimumApplies: false };
  const partnerLimits = {
    original:'15 dunams for other partners and 50 for qualifying entities',
    '1987':'15 dunams each for new and older replanting for other partners and 300 for qualifying entities',
    '1991':'15 dunams for other partners under the new or older wording, and 400 for qualifying entities',
  };
  return {
    amendment: area,
    consolidated: { ...area },
    review: category === 'partnership'
      ? 'Reconcile each partner’s own and allocated expenses. The selected period gives partner limits of '+partnerLimits[period]+'.'
      : 'Confirm that the taxpayer meets the definition of a qualifying entity.',
  };
}

export function replantingTiming({ eligibleCosts, priorAvailable, farmIncome, completion, confirmed }) {
  if (!['completed', 'later', 'unknown'].includes(completion)) throw new RangeError('Choose the documented planting or grafting completion position.');
  const costs = nonnegative(eligibleCosts, 'eligible project costs', 2);
  const prior = nonnegative(priorAvailable, 'prior available balance', 2);
  const income = nonnegative(farmIncome, 'available agricultural income', 2);
  if (confirmed !== true || completion === 'unknown') return null;
  const released = completion === 'completed' ? costs : 0;
  const available = prior + released;
  const used = Math.min(available, income);
  return {
    released: released / 100,
    deferred: (costs - released) / 100,
    available: available / 100,
    deductionReference: used / 100,
    incomeLimitedBalance: (available - used) / 100,
  };
}
