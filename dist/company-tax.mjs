import { indexedInterestAmounts, REFUND_ANNUAL_RATE, refundCpiChange } from './refund-interest.mjs';

export const PROFIT_METHODS=Object.freeze(['none','seven-year','lifetime-net']);
const money=(v,label,{negative=false,max=1e9}={})=>{if(typeof v!=='number'||!Number.isFinite(v)||v<(negative?-1e9:0)||v>max)throw new RangeError(label+' is outside the supported numeric range.');return v;};
/** Arithmetic on independently established statutory components; no asset,
 * income, entity-status, exemption election or transitional classification. */
export function retainedProfitBase({accumulated=0,exempt=0,method='none',cashProtection=0,expenseProtection=0,assetProtection=0}={}){
 if(!PROFIT_METHODS.includes(method))throw new RangeError('Choose the actual verified exempt-profit method.');
 money(accumulated,'Accumulated profits');money(exempt,'Exempt accumulated-profit component');money(cashProtection,'Allocated cash protection',{max:750000});money(expenseProtection,'Verified expense protection');
 if(exempt>accumulated)throw new RangeError('The exempt component cannot exceed the accumulated profits entered.');
 if(method==='none'&&exempt!==0)throw new RangeError('No-exempt-profit mode requires a zero exempt component.');
 const assetAllowed=method!=='lifetime-net',asset=assetAllowed?money(assetProtection,'Verified asset protection',{negative:true}):null;
 const taxableAccumulated=accumulated-exempt,protection=Math.max(cashProtection,expenseProtection,assetAllowed?asset:0),excess=Math.max(taxableAccumulated-protection,0);
 return {accumulated,exempt,method,taxableAccumulated,cashProtection,expenseProtection,assetProtection:asset,assetAllowed,protection,excess};
}
function comparePercentage(amount, total, percent) {
 const amountCents = Math.round(amount * 100), totalCents = Math.round(total * 100);
 if (amountCents / 100 === amount && totalCents / 100 === total) return amountCents * 100 - totalCents * percent;
 return amount - total * (percent / 100);
}

export function companySurcharge({year=2026,recordsVerified=false,ordinaryRouteVerified=false,dividends=0,qualifyingDividends=0,currentNetLoss=0,previousExcess=0,...components}={}){
 if(year!==2026)throw new RangeError('This ordinary-route worksheet supports 2026 only. Earlier-year and transitional routes need separate verification.');
 if(recordsVerified!==true||ordinaryRouteVerified!==true)throw new RangeError('Confirm the independently established components and ordinary 2026 route before calculating.');
 const base=retainedProfitBase(components);
 for(const [k,v] of Object.entries({dividends,qualifyingDividends,currentNetLoss,previousExcess}))money(v,k);
 if(qualifyingDividends>dividends)throw new RangeError('Qualifying tax-paid dividend amounts must be a subset of total dividends entered.');
 const lossThreshold=base.accumulated*.1,halfExcessThreshold=previousExcess*.5,sixPercentThreshold=base.accumulated*.06;
 const lossComparison=comparePercentage(currentNetLoss,base.accumulated,10),halfExcessComparison=comparePercentage(qualifyingDividends,previousExcess,50);
 const tests={loss:lossComparison>0,halfExcess:halfExcessComparison>0,sixPercent:comparePercentage(qualifyingDividends,base.accumulated,6)>=0};
 const boundaryReview={loss:base.accumulated>0&&lossComparison===0,halfExcess:previousExcess>0&&halfExcessComparison===0};
 const afterDividends=Math.max(base.excess-dividends,0),beforeExceptions=afterDividends*.02,exceptionMet=Object.values(tests).some(Boolean),surcharge=exceptionMet?0:beforeExceptions;
 return {...base,year,dividends,qualifyingDividends,currentNetLoss,previousExcess,lossThreshold,halfExcessThreshold,sixPercentThreshold,tests,boundaryReview,afterDividends,beforeExceptions,exceptionMet,surcharge,eligibilityDetermined:false,finalCompanyTax:null,shareholderTax:null,refund:null};
}

const DISTRIBUTION_START = '2025-01-01';
const DISTRIBUTION_END = '2025-11-30';
const STATUTORY_TAX_DEADLINE = '2025-12-31';
const CIRCULAR_TAX_DEADLINE = '2026-01-31';

function calendarDate(value, label) {
 const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  ? new Date(`${value}T00:00:00Z`) : null;
 if (!date || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
  throw new RangeError(`Enter a valid calendar date for ${label}.`);
 }
 return value;
}

const daysAfter = (end, start) => Math.max(0, (Date.parse(end) - Date.parse(start)) / 86_400_000);

/** Calendar-year payment and election timelines under section 81F(c) and Circular 7/2025 section 5. */
export function companyRetainedProfitTiming({
 year, route, filingDate, paidOn = '', electionReportedOn = '', recordsVerified = false,
} = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the applicable route and company dates.');
 if (![2025, 2026].includes(year)) throw new RangeError('Choose 2025 or 2026.');
 if (!['addition', 'december-dividend'].includes(route)) throw new RangeError('Choose the applicable timing route.');
 const isAddition = route === 'addition';
 const filing = calendarDate(filingDate, isAddition ? 'the applicable filing deadline' : 'actual return filing');
 if (filing < `${year + 1}-01-01`) throw new RangeError('The company’s annual filing date must follow the selected calendar tax year.');
 const yearEndLimit = `${year + 1}-12-31`;
 const earlierDate = filing < yearEndLimit ? filing : yearEndLimit;
 const paymentDeadline = isAddition ? earlierDate : `${year + 1}-01-16`;
 const payment = paidOn ? calendarDate(paidOn, 'actual payment') : null;
 const reportDeadline = isAddition ? null : earlierDate;
 const reported = !isAddition && electionReportedOn ? calendarDate(electionReportedOn, 'dividend election reporting') : null;
 return {
  year, route, filingDate: filing, yearEndLimit, paymentDeadline, reportDeadline, paidOn: payment, electionReportedOn: reported,
  paymentDaysLate: payment === null ? null : daysAfter(payment, paymentDeadline),
  reportDaysLate: reported === null ? null : daysAfter(reported, reportDeadline),
  deemedDistributionDate: isAddition ? null : `${year}-12-31`,
 };
}

/** Illustrate one outstanding principal under section 159A(a), using actual calendar days / 365. */
export function companyRetainedProfitInterest({ timing, principal, startIndex, endIndex, recordsVerified = false } = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the outstanding principal, applicable rate and CPI values.');
 if (timing?.route !== 'addition' || !timing.paidOn) throw new RangeError('Enter the full payment date for the 2% addition.');
 const due = calendarDate(timing.paymentDeadline, 'the payment deadline');
 const paid = calendarDate(timing.paidOn, 'actual payment');
 const days = daysAfter(paid, due);
 const original = agorot(principal, 'Outstanding principal') / 100;
 const cpiChange = refundCpiChange(startIndex, endIndex);
 if (!Number.isFinite(cpiChange)) throw new RangeError('Enter positive CPI values on the same series base.');
 const details = { principal: original, days, cpiChange, startIndex, endIndex, annualRate: REFUND_ANNUAL_RATE };
 if (days > 0 && cpiChange < 0) return { ...details, amounts: null };
 return { ...details, amounts: indexedInterestAmounts(original, days === 0 ? 0 : cpiChange, REFUND_ANNUAL_RATE, days / 365) };
}

function agorot(value, label, { allowZero = false } = {}) {
 const rounded = Math.round(money(value, label) * 100);
 if (rounded / 100 !== value || (!allowZero && rounded === 0)) {
  throw new RangeError(`${label} must be ${allowZero ? 'nonnegative' : 'positive'} and entered to the nearest agora.`);
 }
 return rounded;
}

function signedAgorot(value, label) {
 const signed = money(value, label, { negative: true });
 return Math.sign(signed) * agorot(Math.abs(signed), label, { allowZero: true });
}

/** §81D adds back only the charge already subtracted from the starting figure. */
export function reconcileCompanyAddition({ startingIncome, deductedAddition, verified } = {}) {
 if (verified !== true) throw new RangeError('Confirm the starting figure and whether the charge was already deducted.');
 const income = signedAgorot(startingIncome, 'Starting income');
 const addback = agorot(deductedAddition, 'Addition already deducted', { allowZero: true });
 return { startingIncome, addback: addback / 100, adjustedIncome: (income + addback) / 100 };
}

/** Reporting figures only for the published 2025 instructions and forms. */
export function prepareCompanyAdditionReturn({ accumulated, excess, dividends, position, verified } = {}) {
 if (verified !== true) throw new RangeError('Confirm the 2025 amounts and the applicable reporting position.');
 const opening = agorot(accumulated, 'Prior-year accumulated profits', { allowZero: true });
 const current = agorot(excess, 'Current excess profits before dividends', { allowZero: true });
 const distributions = agorot(dividends, 'Current dividends deducted from excess profits', { allowZero: true });
 if (!['payable', 'zero-exception', 'zero-base'].includes(position)) throw new RangeError('Choose the verified reason for the company’s reporting position.');
 const remaining = Math.max(0, current - distributions);
 if (position === 'payable' && remaining === 0) throw new RangeError('The entered amounts leave no positive base for the 2% addition.');
 if (position === 'zero-base' && remaining > 0) throw new RangeError('The entered amounts leave a positive base. Confirm the applicable exception or revise the amounts.');
 const addition = position === 'payable' ? remaining * 2 / 10000 : 0;
 return { accumulated, excess, dividends, position, remainingBase: remaining / 100, addition,
  belowAnnexThreshold: opening < 75000000, field167: excess, field073: position === 'zero-exception' ? null : remaining / 100 };
}

/** Distributing company only, for verified 2026 gross amounts and regulation 2 records. */
export function companyIntercompanyDividend({
 total, directlyQualifying = 0, intercompany = 0, paid = 0, routeVerified = false,
} = {}) {
 const gross = agorot(total, 'Total gross dividends', { allowZero: true });
 const direct = agorot(directlyQualifying, 'Directly qualifying dividends', { allowZero: true });
 const inter = agorot(intercompany, 'Section 126(b) dividends', { allowZero: true });
 const remitted = agorot(paid, 'Withholding actually remitted', { allowZero: true });
 if (direct + inter > gross) throw new RangeError('The two dividend portions must fit within the total gross dividends.');
 if (inter === 0 && remitted > 0) throw new RangeError('Enter a section 126(b) amount for the withholding you recorded.');
 const expected = Math.floor((inter * 35 + 50) / 100);
 const paymentMatches = expected > 0 && remitted === expected;
 const covered = routeVerified === true && paymentMatches ? inter : 0;
 return {
  total, directlyQualifying, intercompany, paid, expectedWithholding: expected / 100,
  paymentMatches, recognizedIntercompany: covered / 100, qualifyingDividends: (direct + covered) / 100,
 };
}

export const FIRST_ALTERNATIVE_RECIPIENT = 'first-receiving-company';
export const MAX_ALTERNATIVE_PAYMENTS = 16;

/** Regulation 4(a)–(b), a single actual 2026 distribution and the documented onward branches. */
export function companyAlternativeDividend({
 gross, distributedOn, links, certificates = false, attached = false, routeVerified = false,
} = {}) {
 const initial = agorot(gross, 'Original gross dividend');
 const date = calendarDate(distributedOn, 'the first distribution');
 if (!date.startsWith('2026-')) throw new RangeError('Use actual distributions in calendar tax year 2026 for this check.');
 if (!Array.isArray(links) || links.length < 1 || links.length > MAX_ALTERNATIVE_PAYMENTS) {
  throw new RangeError(`Enter 1 to ${MAX_ALTERNATIVE_PAYMENTS} onward distributions.`);
 }
 const companies = new Map([[FIRST_ALTERNATIVE_RECIPIENT, { amount: initial, date, sent: 0, label: 'First receiving company' }]]);
 const ids = new Set(companies.keys());
 const issues = [];
 if (routeVerified !== true) issues.push('Confirm the company, dividend, election and recipient records.');
 if (certificates !== true) issues.push('Confirm the first receiving company’s certificates from before and after the distribution.');
 if (attached !== true) issues.push('Confirm that the required certificates were supplied with the original company’s annual return.');
 let intercompanyWithholding = 0;
 for (const [index, { id, parentId, type, gross: amount, distributedOn: on, evidence, paid }] of links.entries()) {
  const label = `Onward distribution ${index + 1}`;
  if (!id || ids.has(id) || !companies.has(parentId)) throw new RangeError(`${label} must come from an earlier receiving company.`);
  ids.add(id);
  const company = companies.get(parentId);
  const actual = calendarDate(on, label);
  const cents = agorot(amount, label);
  company.sent += cents;
  if (actual < company.date || !actual.startsWith('2026-')) issues.push(`${label} must follow receipt in the same tax year.`);
  if (evidence !== true) issues.push(`${label} is missing its route evidence.`);
  switch (type) {
   case 'forward':
    companies.set(id, { amount: cents, date: actual, sent: 0, label: `Company receiving onward distribution ${index + 1}` });
    break;
   case 'intercompany': {
    const check = companyIntercompanyDividend({ total: amount, intercompany: amount, paid, routeVerified: true });
    intercompanyWithholding += agorot(paid, 'Onward tax paid', { allowZero: true });
    if (!check.paymentMatches) issues.push(`${label} withholding must match ${check.expectedWithholding.toLocaleString('en-IL')} ₪ at 35%.`);
    break;
   }
   case 'final':
    break;
   default:
    throw new RangeError(`${label} needs a recipient route.`);
  }
 }
 for (const { amount, sent, label } of companies.values()) {
  if (amount !== sent) issues.push(`${label} must distribute its full gross receipt onward. Difference: ₪${((amount - sent) / 100).toLocaleString('en-IL')}.`);
 }
 return { gross, qualifyingGross: issues.length ? 0 : gross, issues, intercompanyWithholding: intercompanyWithholding / 100,
  reportingDeadline: '2027-04-30' };
}

export const MAX_DIVIDEND_BALANCE_EVENTS = 16;

/** Regulation 3(e)–(f), one ultimate shareholder and an interchangeable holding in one company. */
export function companyDividendBalance({ opening = 0, events, verified = false } = {}) {
 if (verified !== true) throw new RangeError('Confirm the shareholder, company and source records before calculating.');
 if (!Array.isArray(events) || !events.length || events.length > MAX_DIVIDEND_BALANCE_EVENTS) {
  throw new RangeError(`Enter 1 to ${MAX_DIVIDEND_BALANCE_EVENTS} events in transaction order.`);
 }
 let balance = agorot(opening, 'Opening balance', { allowZero: true });
 let previousYear = 2025;
 let holdingSold = false;
 const rows = events.map(({ type, year, amount, percent }, index) => {
  const label = `Event ${index + 1}`;
  if (!Number.isInteger(year) || year < previousYear || year > 2100) {
   throw new RangeError(`${label} needs a tax year from 2025 to 2100, in transaction order.`);
  }
  if (holdingSold) throw new RangeError(`${label} follows the sale of the entire remaining holding. Start a separate record for a new holding.`);
  previousYear = year;
  const cents = agorot(amount, `${label} amount`, { allowZero: type === 'sale' });
  let change;
  let remainder = null;
  switch (type) {
   case 'attribution':
    change = Math.floor(cents * 65 / 100);
    break;
   case 'distribution':
    change = -Math.min(cents, balance);
    remainder = (cents + change) / 100;
    break;
   case 'sale': {
    const units = Math.round(percent * 10000);
    if (!Number.isFinite(percent) || units <= 0 || units > 1000000 || units / 10000 !== percent) {
     throw new RangeError(`${label} needs the percentage of the remaining holding sold, to at most four decimal places.`);
    }
    change = -Number(BigInt(balance) * BigInt(units) / 1000000n);
    if (-change > cents) throw new RangeError(`${label} has a calculated reduction greater than the sale consideration. Verify the tax treatment separately.`);
    remainder = (cents + change) / 100;
    holdingSold = units === 1000000;
    break;
   }
   default: throw new RangeError(`${label} needs an attribution, a cash distribution or a share sale.`);
  }
  balance += change;
  return { type, year, amount, change: change / 100, balance: balance / 100, remainder };
 });
 return { opening, rows, closing: balance / 100 };
}

/** Section 81C(a)(1)–(3), for verified control, expense and year-end asset figures. */
export function companyProtectionComponents({
 year, formationYear, companyCount, waiverCount, selectedWaived, expenses, assets = null,
 recordsVerified = false,
} = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the control group, filed waivers, deductible expenses and applicable asset figures.');
 if (![2025, 2026].includes(year)) throw new RangeError('Choose 2025 or 2026.');
 if (!Number.isInteger(formationYear) || formationYear < 1800 || formationYear > year) {
  throw new RangeError('Enter the actual company formation year.');
 }
 if (!Number.isSafeInteger(companyCount) || companyCount < 1 || !Number.isSafeInteger(waiverCount)
  || waiverCount < 0 || waiverCount > companyCount || typeof selectedWaived !== 'boolean' || (companyCount === 1 && waiverCount > 0)
  || (selectedWaived && waiverCount === 0) || (!selectedWaived && waiverCount === companyCount)) {
  throw new RangeError('Reconcile the number of companies and filed waivers, including this company.');
 }
 const nonWaivingCompanies = companyCount - waiverCount;
 const cashProtection = selectedWaived ? 0 : 750_000 / nonWaivingCompanies;

 const expenseYears = Array.from({ length: Math.min(year - formationYear + 1, 3) }, (_, index) => year - index);
 const costs = expenseYears.map(expenseYear => agorot(expenses?.[expenseYear], `Eligible ${expenseYear} expenses`, { allowZero: true }));
 const annualExpense = costs[0] / 100;
 const averageExpense = costs.length > 1 ? costs.reduce((sum, cost) => sum + cost, 0) / (costs.length * 100) : null;
 const expenseProtection = Math.max(annualExpense, averageExpense ?? 0);

 let assetProtection = null;
 if (assets !== null) {
  const assetCost = agorot(assets.assetCost, 'Tax cost of company assets', { allowZero: true });
  const specialCost = agorot(assets.specialCost, 'Tax cost of special assets', { allowZero: true });
  const contributedEquity = agorot(assets.contributedEquity, 'Statutory equity amount', { allowZero: true });
  const relatedLoan = agorot(assets.relatedLoan, 'Related-party loan balance', { allowZero: true });
  const heldCost = agorot(assets.heldCost, 'Qualifying held-entity cost', { allowZero: true });
  const heldCostAlreadyIncluded = agorot(assets.heldCostAlreadyIncluded ?? 0, 'Qualifying held cost already in the asset base', { allowZero: true });
  if (specialCost > assetCost) throw new RangeError('Special asset cost cannot exceed total company asset cost.');
  if (heldCostAlreadyIncluded > heldCost || heldCostAlreadyIncluded > assetCost - specialCost) {
   throw new RangeError('The overlap cannot exceed the qualifying held cost or the assets left after subtracting special assets.');
  }
  assetProtection = (assetCost - specialCost - contributedEquity - relatedLoan + heldCost - heldCostAlreadyIncluded) / 100;
 }
 return {
  year, formationYear, companyCount, waiverCount, selectedWaived, nonWaivingCompanies, cashProtection,
  expenseYears, annualExpense, averageExpense, expenseProtection, assetProtection,
  largestProtection: Math.max(cashProtection, expenseProtection, assetProtection ?? 0),
 };
}

/** Sections 77(a) and 81A with the accounting adjustments in Circular 7/2025. */
export function companyAccumulatedProfitComponents({ year, tax, accounting, recordsVerified = false } = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the reconciled opening records for both bases.');
 if (![2025, 2026].includes(year)) throw new RangeError('Choose 2025 or 2026.');
 const cents = (amount, label) => agorot(amount, label, { allowZero: true });
 const taxIncome = cents(tax?.taxableIncome, 'Cumulative taxable income')
  + cents(tax?.otherIncome, 'Exempt income and real-estate gains not already included');
 const taxBasis = taxIncome - cents(tax?.taxPaid, 'Company tax paid')
  - cents(tax?.dividends, 'Dividends distributed from these earnings') - cents(tax?.unusedLoss, 'Unused losses');
 const accountingBasisBeforeFloor = signedAgorot(accounting?.retained, 'Accounting retained earnings')
  + cents(accounting?.capitalized, 'Capitalized profits') + cents(accounting?.transparent, 'Unrecorded retained transparent-entity profits')
  - signedAgorot(accounting?.equityMethod, 'Equity-method profits or losses in retained earnings');
 const alreadyTax = cents(tax?.includedAttribution, 'Already-attributed profits still in the tax basis');
 const alreadyAccounting = cents(accounting?.includedAttribution, 'Already-attributed profits still in the accounting basis');
 const accountingBasis = Math.max(0, accountingBasisBeforeFloor);
 const taxAdjusted = taxBasis - alreadyTax;
 const accountingAdjusted = Math.max(0, accountingBasisBeforeFloor - alreadyAccounting);
 const comparison = Math.min(taxAdjusted, accountingAdjusted);

 return {
  year, openingYear: year - 1, taxBasis: taxBasis / 100, accountingBasis: accountingBasis / 100,
  accountingBasisBeforeFloor: accountingBasisBeforeFloor / 100, taxAdjusted: taxAdjusted / 100,
  accountingAdjusted: accountingAdjusted / 100, lowerAdjustedBasis: comparison / 100,
  controllingBasis: taxAdjusted === accountingAdjusted ? 'tie' : taxAdjusted < accountingAdjusted ? 'tax' : 'accounting',
  openingAmount: comparison >= 0 ? comparison / 100 : null,
 };
}

export const EXEMPT_PROFIT_CATEGORIES = Object.freeze([
 'investment', 'preferredFactory', 'technology', 'approvedFactory', 'industrialSales', 'building', 'financialInstitution',
]);

/** Section 81A definitions, on verified after-tax and undistributed profit pools. */
export function companyExemptProfitMethods({ year, accumulated, sevenYears, sinceFormation, specialAssetCost, recordsVerified = false } = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the eligible profit sources, periods, deductions and special-asset costs.');
 if (![2025, 2026].includes(year)) throw new RangeError('Choose 2025 or 2026.');
 const opening = agorot(accumulated, 'Opening accumulated profits', { allowZero: true });
 const assets = agorot(specialAssetCost, 'Special assets at current year-end tax cost', { allowZero: true });
 const sum = (entries, label) => EXEMPT_PROFIT_CATEGORIES.reduce((total, key) => total + signedAgorot(entries?.[key], `${label} ${key} profits`), 0);
 const recent = sum(sevenYears, 'Seven-year');
 const lifetime = sum(sinceFormation, 'Since-formation');
 const result = (exempt, assetProtectionAllowed) => ({
  exempt: exempt / 100, taxableAccumulated: (opening - exempt) / 100, assetProtectionAllowed,
  transferable: exempt >= 0 && exempt <= opening,
 });
 return {
  year, accumulated, openingYear: year - 1, windowStart: year - 7, specialAssetCost,
  beforeSpecialAssets: lifetime / 100,
  methods: { 'seven-year': result(recent, true), 'lifetime-net': result(lifetime - assets, false) },
 };
}

/** Amendment 277 section 5(d), on a verified qualifying loan and asset valuation. */
export function companyLegacyLoan({ kind, issuedOn, termChanged, openingValue, borrowerValue, heldSpecialValue } = {}) {
 if (!['capital-note', 'cross-border', 'other'].includes(kind) || typeof termChanged !== 'boolean') {
  throw new RangeError('Choose the verified loan category and whether the capital-note term changed.');
 }
 const beforeCommencement = calendarDate(issuedOn, 'loan origination') < DISTRIBUTION_START;
 const opening = agorot(openingValue, 'Loan value at commencement', { allowZero: true });
 const total = agorot(borrowerValue, 'Total borrower value');
 const special = agorot(heldSpecialValue, 'Held special-asset value', { allowZero: true });
 if (special > total) throw new RangeError('Held special-asset value cannot exceed the total borrower value entered.');
 const qualifyingCategory = kind !== 'other';
 const assetMajority = special * 2 > total;
 const exceptionMet = qualifyingCategory && beforeCommencement && !termChanged && !assetMajority;
 return {
  kind, issuedOn, termChanged, openingValue, borrowerValue, heldSpecialValue,
  qualifyingCategory, beforeCommencement, assetMajority, exceptionMet,
  assetShare: 100 * special / total,
  commencementValueCovered: exceptionMet ? opening / 100 : null,
 };
}

/** Section 62A(d) annual ratios and amendment 277 section 5(e) for tax year 2025. */
export function companyProfitabilityElection({ years, recordsVerified = false } = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the verified section 62A amounts for all three years.');
 const annual = [2023, 2024, 2025].map(year => {
  const { activityIncome, taxableIncome, relatedPayments } = years?.[year] ?? {};
  const revenue = BigInt(agorot(activityIncome, `Activity income for ${year}`));
  const taxable = signedAgorot(taxableIncome, `Taxable income for ${year}`);
  const related = agorot(relatedPayments, `Related-company payments for ${year}`, { allowZero: true });
  const profit = BigInt(taxable + related);
  return { year, activityIncome, taxableIncome, relatedPayments, revenue, profit };
 });
 // Average the three ratios with a common denominator to preserve the strict 25% boundary.
 const [first, second, last] = annual;
 const numerator = first.profit * second.revenue * last.revenue
  + second.profit * first.revenue * last.revenue + last.profit * first.revenue * second.revenue;
 const denominator = 3n * first.revenue * second.revenue * last.revenue;
 return {
  annual: annual.map(({ revenue, profit, ...entry }) => ({ ...entry, percent: 100 * Number(profit) / Number(revenue) })),
  averagePercent: 100 * Number(numerator) / Number(denominator),
  yearOnlyAbove25: last.profit * 4n > last.revenue,
  averageAbove25: numerator * 4n > denominator,
 };
}

/** Selected section 62A components on reconciled figures, for one owner and source at a time. */
export function companyOwnerAttribution({ route, recordsVerified = false, ...values } = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the route, statutory figures and applicable company and owner conditions.');
 const amount = (key, label) => agorot(values[key], label, { allowZero: true }) / 100;
 const percentage = (key, label) => money(values[key], label, { max: 100 });
 const cents = value => BigInt(Math.round(value * 100));
 if (route === 'dividend') {
  const dividend = amount('dividend', 'Dividend received');
  const income = dividend * 55 / 100;
  const basicDividendTax = values.verified25Percent === true ? income / 4 : null;
  return { route, dividend, incomeBeforeAdjustments: income, income, basicDividendTax };
 }
 const profitRights = percentage('profitRights', 'Owner rights to company profits');
 const rightsUnits = Math.round(profitRights * 10_000);
 if (rightsUnits / 10_000 !== profitRights) throw new RangeError('Enter profit rights to at most four decimal places.');
 const rights = BigInt(rightsUnits);
 const rightsDenominator = 1_000_000n;
 if (route === 'partnership') {
  const participation = percentage('participation', 'Company share of partnership income');
  if (participation === 0) throw new RangeError('Enter the company’s positive share of partnership income.');
  const partnershipIncome = amount('partnershipIncome', 'Partnership taxable income attributed to the company');
  const ownerPay = amount('ownerPay', 'Reconciled owner payments deductible under section 62A(a2)');
  const denominator = rightsDenominator * 100n;
  const gross = cents(partnershipIncome) * 55n * rights;
  const incomeBeforeAdjustments = Number(gross) / Number(denominator) / 100;
  const routeMet = participation < 10;
  const afterDeduction = gross - cents(ownerPay) * denominator;
  return {
   route, participation, partnershipIncome, profitRights, ownerPay, incomeBeforeAdjustments, routeMet,
   income: routeMet && afterDeduction >= 0n ? Number(afterDeduction) / Number(denominator) / 100 : null,
  };
 }
 if (route !== 'profitability') throw new RangeError('Choose an attribution route.');

 const revenue = amount('revenue', 'Personal-effort activity income');
 const taxable = amount('taxable', 'Taxable income from that activity');
 const related = amount('related', 'Qualifying related-company payments');
 const alreadyAttributed = amount('alreadyAttributed', 'Already attributed income for this owner');
 const { controllerCount } = values;
 if (!Number.isSafeInteger(controllerCount) || controllerCount < 1 || controllerCount > 1000) {
  throw new RangeError('Enter a valid count of controllers after applying the relative grouping rule.');
 }
 if (revenue === 0 || related > revenue) {
  throw new RangeError('Enter positive activity income and reconcile related payments within it.');
 }
 const ceiling = controllerCount * 30_000_000;
 const belowCeiling = revenue < ceiling;
 const profitability = (taxable + related) / revenue * 100;
 const profitTest = (Math.round(taxable * 100) + Math.round(related * 100)) * 4 > Math.round(revenue * 100);
 const retainedComponent = (revenue - related) / 4;
 const excessQuarterCents = 4n * cents(taxable) - cents(revenue) + cents(related);
 const companyExcess = Number(excessQuarterCents) / 400;
 const denominator = rightsDenominator * 4n;
 const gross = excessQuarterCents * rights;
 const incomeBeforeAdjustments = Number(gross) / Number(denominator) / 100;
 const afterOverlap = gross - cents(alreadyAttributed) * denominator;
 return {
  route, revenue, taxable, related, controllerCount, ceiling, belowCeiling, profitability, profitTest,
  retainedComponent, companyExcess, profitRights, alreadyAttributed, incomeBeforeAdjustments,
  income: belowCeiling && profitTest && afterOverlap >= 0n ? Number(afterOverlap) / Number(denominator) / 100 : null,
 };
}

/** Section 62A(c2)(5), 2025 individual return. Figures are certified for the same shareholder and distribution. */
export function companyDividendAlternative2025({
 income084, income092, dividendBeforeWithholding, companyTaxPaid, withholding,
 sectionTaxBeforeCredits = null, recordsVerified = false,
} = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the same-year dividend, attribution and tax records.');
 const total = agorot(income084, 'Field 084 income', { allowZero: true })
  + agorot(income092, 'Field 092 income', { allowZero: true });
 if (total === 0) throw new RangeError('Enter the certified gross attributed income in field 084 or 092.');
 const dividend = agorot(dividendBeforeWithholding, 'Dividend before withholding');
 if (dividend > total) throw new RangeError('Provide only the part of the dividend covered by this alternative.');
 const companyPaid = agorot(companyTaxPaid, 'Certified company tax paid', { allowZero: true });
 const withheld = agorot(withholding, 'Dividend tax withheld', { allowZero: true });
 if (withheld > dividend) throw new RangeError('Dividend tax withheld cannot exceed the dividend.');
 const assessed = sectionTaxBeforeCredits === null ? null : agorot(sectionTaxBeforeCredits, 'Tax before these credits', { allowZero: true });

 const companyCreditCeiling = Math.floor(total * 23 / 100);
 const companyCredit = Math.min(companyPaid, companyCreditCeiling);
 const credits = companyCredit + withheld;
 const difference = assessed === null ? null : assessed - credits;
 return {
  year: 2025, income084, income092, attributedIncome: total / 100,
  dividendBeforeWithholding, companyTaxPaid, withholding,
  dividendCash: (dividend - withheld) / 100,
  companyCreditCeiling: companyCreditCeiling / 100,
  reportableCompanyCredit: companyCredit / 100,
  companyTaxAboveCeiling: (companyPaid - companyCredit) / 100,
  combinedCredits: credits / 100, sectionTaxBeforeCredits,
  remainingTaxComponent: difference === null ? null : Math.max(difference, 0) / 100,
  creditsAboveEnteredTax: difference === null ? null : Math.max(-difference, 0) / 100,
 };
}

/** Current section 62A(a)(3) presumption and (a)(5) staffing exception. */
export function companyServicePresumption({
 year, totalIncome, clientIncome, totalTaxable, clientTaxable,
 serviceMonths, fullWeightDays, halfWeightDays, recordsVerified = false,
} = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the company, controlling individual, client group and reconciled figures.');
 if (year !== 2025 && year !== 2026) throw new RangeError('This worksheet supports the 2025 and 2026 tax years.');
 if (!Number.isInteger(serviceMonths) || serviceMonths < 0 || serviceMonths > 36) {
  throw new RangeError('Enter the verified number of service months from 0 to 36.');
 }
 const daysInYear = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86_400_000;
 for (const days of [fullWeightDays, halfWeightDays]) {
  if (!Number.isSafeInteger(days) || days < 0 || days > 1_000_000) {
   throw new RangeError('Enter a nonnegative whole number of weighted employment days in each group.');
  }
 }
 const income = agorot(totalIncome, 'Adjusted company income', { allowZero: true });
 const client = agorot(clientIncome, 'Income from the selected client group', { allowZero: true });
 if (client > income) throw new RangeError('The client group’s income cannot exceed the adjusted company income.');
 const taxable = signedAgorot(totalTaxable, 'Adjusted company taxable income');
 const taxableClient = signedAgorot(clientTaxable, 'Taxable income from the selected client group');

 const incomeShare = income > 0 ? client * 100 / income : null;
 const taxableShare = taxable > 0 ? taxableClient * 100 / taxable : null;
 const incomeMet = income > 0 && client * 10 >= income * 7;
 const taxableMet = taxable > 0 && taxableClient * 10 >= taxable * 7;
 const durationMet = serviceMonths >= 22;
 const staffHalfDays = 2 * fullWeightDays + halfWeightDays;
 const staffingException = staffHalfDays >= 8 * daysInYear;
 const concentration = incomeMet || taxableMet ? 'met' : income === 0 || taxable <= 0 ? 'unresolved' : 'below';
 const presumption = staffingException || !durationMet || concentration === 'below' ? 'not-established'
  : concentration === 'unresolved' ? 'needs-review' : 'met';
 return {
  year, totalIncome, clientIncome, totalTaxable, clientTaxable, serviceMonths, fullWeightDays, halfWeightDays,
  incomeShare, taxableShare, incomeMet, taxableMet, durationMet, staffingException, concentration, presumption,
  staffCount: staffHalfDays / (2 * daysInYear),
 };
}

/** Current section 62A(a)(1) or (2), for a classified stream of a controlling individual's services. */
export function companyDirectServiceAttribution({
 year, route, recipientControl, officeHolder, employeeBasis, personalIncomeSource,
 sourceTaxableIncome, recordsVerified = false,
} = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the company, controlling individual, service relationship and taxable income.');
 if (year !== 2025 && year !== 2026) throw new RangeError('This worksheet supports 2025 and 2026.');
 const taxable = agorot(sourceTaxableIncome, 'Taxable company income from these services', { allowZero: true }) / 100;
 const common = { year, route, sourceTaxableIncome: taxable, reportingField: year === 2025 ? '351' : null };
 if (route === 'office') {
  if (typeof officeHolder !== 'boolean' || !['2(1)', '2(2)', '2(10)'].includes(personalIncomeSource)) {
   throw new RangeError('Select the verified office-holder status and individual income classification.');
  }
  const control = money(recipientControl, 'Highest interest in a means of control', { max: 100 });
  const ownershipException = control >= 25;
  const applies = officeHolder && !ownershipException;
  return { ...common, section: '62A(a)(1)', officeHolder, recipientControl: control, ownershipException,
   applies, personalIncomeSource, attributedIncome: applies ? taxable : null };
 }
 if (route !== 'employee' || !['direct', 'presumption', 'unestablished'].includes(employeeBasis)) {
  throw new RangeError('Choose the verified employee-like services basis.');
 }
 const applies = employeeBasis !== 'unestablished';
 return { ...common, section: '62A(a)(2)', employeeBasis, applies, personalIncomeSource: '2(2)',
  attributedIncome: applies ? taxable : null };
}

/** Section 62A(c1): direct expenses when identifiable, otherwise the statutory income ratio. */
export function companyServiceExpenseAllocation({
 method, specialIncome, totalIncome, eligibleExpense, recordsVerified = false,
} = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the income classification, expense evidence and allocation method.');
 if (!['direct', 'proportional'].includes(method)) throw new RangeError('Select the verified expense allocation method.');
 const special = agorot(specialIncome, 'Special income', { allowZero: true });
 const expenses = agorot(eligibleExpense, 'Eligible expenses', { allowZero: true });
 const total = method === 'proportional' ? agorot(totalIncome, 'Total company income') : null;
 if (total !== null && special > total) throw new RangeError('Special income cannot exceed total company income.');
 const incomeShare = total === null ? null : special / total;
 const denominator = BigInt(total ?? 1);
 const amount = BigInt(expenses) * BigInt(total === null ? 1 : special);
 const remainder = BigInt(special) * denominator - amount;
 return {
  method, specialIncome, totalIncome: total === null ? null : totalIncome, eligibleExpense,
  incomeShare, allocatedExpense: Number(amount) / Number(denominator) / 100,
  netSpecialIncome: Number(remainder) / Number(denominator) / 100,
 };
}

/** Ordinary 2025 filing of verified personal-effort attribution under section 62A(c2)(1)–(4). */
export function companyOrdinaryAttribution2025({
 income351, income087, companyIncomeBeforeAttribution, personalWithholding, recordsVerified = false,
} = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the ordinary route and the matched company and shareholder figures.');
 const attributed = agorot(income351, 'Section 62A(a) attributed income', { allowZero: true })
  + agorot(income087, 'Section 62A(a1) and (a2) attributed income', { allowZero: true });
 const companyBefore = signedAgorot(companyIncomeBeforeAttribution, 'Company taxable result before this attribution');
 agorot(personalWithholding, 'Verified withholding assigned to the shareholder', { allowZero: true });
 if (attributed === 0 && personalWithholding > 0) {
  throw new RangeError('Confirm that the withholding relates to income attributed in this worksheet.');
 }
 return {
  year: 2025, income351, income087, companyIncomeBeforeAttribution, personalWithholding,
  attributedIncome: attributed / 100, correspondingCompanyExpense: attributed / 100,
  companyIncomeAfterAttribution: (companyBefore - attributed) / 100,
 };
}

export const CARRY_BANDS = Object.freeze([35, 60, 75, 90]);

/** Amendment 277 §5(b). Each amount is verified against the statutory pool and payment window. */
export function companyDividendCarryYears({ accumulated, qualifying, recordsVerified = false } = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the opening accumulated profits and qualifying distributions.');
 const openingAgorot = agorot(accumulated, 'Opening accumulated profits');
 const qualifyingAgorot = agorot(qualifying, 'Qualifying distribution from those profits', { allowZero: true });
 if (qualifyingAgorot > openingAgorot) throw new RangeError('The amount taken from opening accumulated profits cannot exceed those profits.');

 const bands = CARRY_BANDS.map((minimumPercent, index) => {
  const difference = qualifyingAgorot * 100 - openingAgorot * minimumPercent;
  return { minimumPercent, throughYear: 2026 + index, met: difference >= 0, exact: difference === 0 };
 });
 const highest = bands.findLast(band => band.met);
 const years = highest ? Array.from({ length: highest.throughYear - 2025 }, (_, index) => 2026 + index) : [];
 return { accumulated, qualifying, bands, years, distributionPercent: qualifyingAgorot * 100 / openingAgorot };
}

/** Amendment 277 §5(a), (b) and (f), on independently reconciled profit pools. */
export function companyTransitionAdjustments({
 year, commencementRemaining, prior2024Remaining, currentExcess, priorExcess, qualifyingThisYear,
 carry, recordsVerified = false,
} = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the company scope and statutory profit pools.');
 if (!Number.isInteger(year) || year < 2025 || year > 2030) throw new RangeError('Choose a tax year from 2025 through 2030.');
 const amounts = { commencementRemaining, prior2024Remaining, currentExcess, priorExcess, qualifyingThisYear };
 const [remaining, remaining2024, current, prior, qualifying] = Object.entries(amounts)
  .map(([label, value]) => agorot(value, label, { allowZero: true }));

 const annualMet = remaining > 0 && qualifying * 5 >= remaining;
 const carryMet = carry ? companyDividendCarryYears({ ...carry, recordsVerified }).years.includes(year) : false;
 const applies = annualMet || carryMet;
 const currentAdjusted = current - remaining;
 const priorAdjusted = prior - remaining2024;
 return {
  year, ...amounts, annualMet, carryMet, applies,
  annualMinimum: remaining > 0 ? Math.ceil(remaining / 5) / 100 : null,
  currentAfterReduction: applies ? currentAdjusted / 100 : null,
  priorAdjustedForHalfTest: applies ? priorAdjusted / 100 : null,
  exceedsAdjustedHalf: applies && priorAdjusted >= 0 ? qualifying * 2 > priorAdjusted : null,
 };
}

/** Check only amendment 277 section 5(c), using verified ordinary distributions. */
export function companyDividendTransition({accumulated, distributions = [], recordsVerified = false} = {}) {
 if (recordsVerified !== true) throw new RangeError('Confirm the statutory profits, dividend classification and payment records.');
 const accumulatedAgorot = agorot(accumulated, 'Accumulated profits');
 if (!Array.isArray(distributions) || distributions.length > 100) {
  throw new RangeError('Enter up to 100 separately documented distributions.');
 }

 let statutoryAgorot = 0;
 let januaryAgorot = 0;
 const records = distributions.map((record, index) => {
  const label = `distribution ${index + 1}`;
  const amountAgorot = agorot(record.amount, `Amount for ${label}`);
  const distributedOn = calendarDate(record.distributedOn, `company payment of ${label}`);
  const receivedOn = calendarDate(record.receivedOn, `shareholder receipt of ${label}`);
  const taxPaidOn = record.taxPaidOn === '' ? '' : calendarDate(record.taxPaidOn, `company tax payment for ${label}`);
  if (receivedOn < distributedOn) throw new RangeError(`Shareholder receipt of ${label} precedes company payment.`);

  let treatment = 'outside-distribution-window';
  if (distributedOn >= DISTRIBUTION_START && receivedOn <= DISTRIBUTION_END) {
   treatment = taxPaidOn ? 'tax-paid-after-january' : 'tax-payment-unrecorded';
   if (taxPaidOn && taxPaidOn <= STATUTORY_TAX_DEADLINE) {
    statutoryAgorot += amountAgorot;
    treatment = 'statutory';
   } else if (taxPaidOn && taxPaidOn <= CIRCULAR_TAX_DEADLINE) {
    januaryAgorot += amountAgorot;
    treatment = 'january-guidance';
   }
  }
  return {amount: record.amount, distributedOn, receivedOn, taxPaidOn, treatment};
 });

 // At least 5% is one twentieth. Compare integers before display rounding.
 const statutoryMet = statutoryAgorot * 20 >= accumulatedAgorot;
 const circularMet = (statutoryAgorot + januaryAgorot) * 20 >= accumulatedAgorot;
 return {
  accumulated, minimumDistribution: Math.ceil(accumulatedAgorot / 20) / 100,
  statutoryAmount: statutoryAgorot / 100, januaryAmount: januaryAgorot / 100,
  circularAmount: (statutoryAgorot + januaryAgorot) / 100,
  statutoryMet, circularMet, records,
  surchargeUnderStatute: statutoryMet ? 0 : null,
  surchargeUnderCircular: circularMet ? 0 : null,
 };
}
