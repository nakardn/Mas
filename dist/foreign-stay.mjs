export const FOREIGN_STAY_LIMITS = Object.freeze({
  2023: { monthlyPay: 14300, dailyMeals: 350 },
  2024: { monthlyPay: 14800, dailyMeals: 360 },
  2025: { monthlyPay: 14800, dailyMeals: 360 },
  2026: { monthlyPay: 14800, dailyMeals: 360 },
});

function cents(value, label) {
  const scaled = value * 100;
  const rounded = Math.round(scaled);
  if (!Number.isFinite(value) || value < 0 || value > 1e9 || Math.abs(scaled - rounded) > 0.00002) {
    throw new RangeError(label + ' must be a nonnegative shekel amount with up to two decimal places.');
  }
  return rounded;
}

function stayLimits(year, daysInIsrael) {
  if (!Object.hasOwn(FOREIGN_STAY_LIMITS, year)) throw new RangeError('Select a year from 2023 through 2026.');
  const daysInYear = (Date.UTC(Number(year) + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000;
  if (!Number.isInteger(daysInIsrael) || daysInIsrael < 1 || daysInIsrael > daysInYear) {
    throw new RangeError('Enter the verified number of eligible days in Israel for this tax year.');
  }
  return { ...FOREIGN_STAY_LIMITS[year], daysInYear };
}

function totalMeals(meals, daysInIsrael, allowedDailyCents) {
  if (!Array.isArray(meals)) throw new RangeError('Enter the meal costs by day or by group of days.');
  let mealDays = 0;
  let mealCents = 0;
  let allowedMealCents = 0;
  for (const meal of meals) {
    const { days, dailyPaid } = meal;
    if (!Number.isInteger(days) || days < 1 || days > daysInIsrael) {
      throw new RangeError('Each meal row needs a valid count of days.');
    }
    const dailyCents = cents(dailyPaid, 'Meal cost per day');
    mealDays += days;
    mealCents += dailyCents * days;
    allowedMealCents += allowedDailyCents(dailyCents, meal) * days;
  }
  if (mealDays > daysInIsrael) throw new RangeError('Meal rows exceed the verified days in Israel. Count each day only once.');
  return { mealDays, mealCents, allowedMealCents };
}

export function foreignStayDeduction({ year, category, duration, durationCount, pay, lodging,
  daysInIsrael, meals = [], confirmed } = {}) {
  if (category !== 'expert' && category !== 'lecturer') throw new RangeError('Select the applicable category.');
  if (confirmed !== true) throw new RangeError('Confirm the category, expenses and qualifying stay before calculating.');
  const { monthlyPay, dailyMeals } = stayLimits(year, daysInIsrael);
  const lodgingCents = cents(lodging, 'Documented lodging or rent');
  const { mealDays, mealCents, allowedMealCents } = totalMeals(
    meals, daysInIsrael, dailyCents => Math.min(dailyCents, dailyMeals * 100),
  );
  let payThreshold = null;
  let passesPayTest = true;
  if (category === 'expert') {
    const wholeMonths = duration === 'months';
    if ((!wholeMonths && duration !== 'short') || !Number.isInteger(durationCount) ||
        durationCount < 1 || durationCount > (wholeMonths ? 12 : 30)) {
      throw new RangeError('Enter the verified whole months or the days of a stay shorter than one month.');
    }
    if (!wholeMonths && daysInIsrael > durationCount) throw new RangeError('Eligible days exceed the verified stay.');
    const multiplier = wholeMonths ? 1 : 30;
    const thresholdCents = monthlyPay * 100 * durationCount;
    payThreshold = thresholdCents / (multiplier * 100);
    passesPayTest = cents(pay, 'Service compensation') * multiplier > thresholdCents;
  }
  return {
    year, payThreshold, passesPayTest, dailyMeals, mealDays, lodging: lodgingCents / 100,
    mealsPaid: mealCents / 100, cappedMeals: allowedMealCents / 100,
    deduction: passesPayTest ? (lodgingCents + allowedMealCents) / 100 : 0,
  };
}

export function specialistStayTax({ year, category, gross, lodging, daysInIsrael, daysAbroad,
  sportDaysAbroad = 0, method = 'actual', meals = [], confirmed } = {}) {
  const athlete = category === 'athlete';
  if (!athlete && category !== 'journalist') throw new RangeError('Select the applicable category.');
  if (confirmed !== true) throw new RangeError('Confirm the applicable rules, income period, travel and expense records.');
  const { dailyMeals, daysInYear } = stayLimits(year, daysInIsrael);
  if (!Number.isInteger(daysAbroad) || daysAbroad < 0 || daysInIsrael + daysAbroad > daysInYear ||
      !Number.isInteger(sportDaysAbroad) || sportDaysAbroad < 0 || sportDaysAbroad > daysAbroad ||
      (!athlete && sportDaysAbroad !== 0)) {
    throw new RangeError('Reconcile the days in Israel, days abroad and any sport-related days abroad.');
  }
  if (method !== 'actual' && (method !== 'no-receipts' || !athlete || Number(year) < 2024)) {
    throw new RangeError('Select an evidence route available for this category and year.');
  }
  const cap = dailyMeals * 100;
  const { allowedMealCents } = totalMeals(meals, daysInIsrael, (paid, meal) => {
    const funded = cents(meal.dailyFunded ?? 0, 'Employer-funded meal amount');
    if (funded && (!athlete || Number(year) < 2024)) {
      throw new RangeError('Review employer-funded meals separately for this category and year.');
    }
    const dayCap = method === 'no-receipts'
      ? (funded ? 0 : cap * 0.30)
      : Math.max(0, cap - funded);
    return Math.min(paid, dayCap);
  });
  const grossCents = cents(gross, 'Income from the qualifying activity');
  const lodgingCents = cents(lodging, 'Documented lodging or rent');
  const countedDaysAbroad = daysAbroad - sportDaysAbroad;
  const expenseShare = countedDaysAbroad > 30 ? daysInIsrael / daysInYear : 1;
  const deductionCents = Math.round((allowedMealCents + lodgingCents) * expenseShare);
  const taxableCents = Math.max(0, grossCents - deductionCents);
  return {
    dailyMeals, countedDaysAbroad, expenseShare, mealBeforeTravel: allowedMealCents / 100,
    deduction: deductionCents / 100, taxable: taxableCents / 100, tax: Math.round(taxableCents / 4) / 100,
    excessExpense: Math.max(0, deductionCents - grossCents) / 100,
  };
}
