import test from 'node:test';
import assert from 'node:assert/strict';
import { foreignStayDeduction, specialistStayTax } from '../dist/foreign-stay.mjs';

const expert = {
  year: 2026, category: 'expert', duration: 'months', durationCount: 2,
  daysInIsrael: 58, lodging: 1800, confirmed: true,
  meals: [{ days: 2, dailyPaid: 500 }, { days: 1, dailyPaid: 150 }],
};

test('foreign-stay expenses use daily caps and strict whole-month expert compensation', () => {
  const equal = foreignStayDeduction({ ...expert, pay: 29600 });
  assert.equal(equal.passesPayTest, false);
  assert.equal(equal.deduction, 0);
  const above = foreignStayDeduction({ ...expert, pay: 29600.01 });
  assert.equal(above.passesPayTest, true);
  assert.equal(above.cappedMeals, 870);
  assert.equal(above.deduction, 2670);
});

test('short expert stays use the exact day fraction and lecturer expenses have a separate route', () => {
  const short = { ...expert, duration: 'short', durationCount: 1, daysInIsrael: 1, meals: [] };
  assert.equal(foreignStayDeduction({ ...short, pay: 493.33 }).passesPayTest, false);
  assert.equal(foreignStayDeduction({ ...short, pay: 493.34 }).passesPayTest, true);
  const lecturer = foreignStayDeduction({ ...expert, category: 'lecturer', year: 2023 });
  assert.equal(lecturer.payThreshold, null);
  assert.equal(lecturer.deduction, 2650);
  assert.throws(() => foreignStayDeduction({ ...expert, category: 'lecturer', daysInIsrael: 2 }), /exceed/);
  assert.throws(() => foreignStayDeduction({ ...expert, pay: 30000, confirmed: false }), /Confirm/);
});

const specialist = { year: 2024, category: 'athlete', gross: 20000, lodging: 3660,
  daysInIsrael: 300, daysAbroad: 31, confirmed: true };

test('specialist expense proration distinguishes 30 counted days from 31 in a leap year', () => {
  const journalist = specialistStayTax({ ...specialist, category: 'journalist' });
  assert.equal(journalist.deduction, 3000);
  assert.equal(journalist.tax, 4250);
  const athlete = specialistStayTax({ ...specialist, sportDaysAbroad: 1 });
  assert.equal(athlete.countedDaysAbroad, 30);
  assert.equal(athlete.deduction, 3660);
  assert.equal(athlete.tax, 4085);
});

test('athlete evidence routes account for employer meal funding by day', () => {
  const meals = [
    { days: 1, dailyPaid: 200, dailyFunded: 120 },
    { days: 1, dailyPaid: 200, dailyFunded: 250 },
    { days: 1, dailyPaid: 200, dailyFunded: 360 },
    { days: 1, dailyPaid: 200, dailyFunded: 0 },
    { days: 1, dailyPaid: 75, dailyFunded: 0 },
  ];
  assert.equal(specialistStayTax({ ...specialist, meals }).mealBeforeTravel, 585);
  assert.equal(specialistStayTax({ ...specialist, meals, method: 'no-receipts' }).mealBeforeTravel, 183);
  assert.throws(() => specialistStayTax({ ...specialist, year: 2023, meals }), /employer-funded/);
  assert.throws(() => specialistStayTax({ ...specialist, category: 'journalist', method: 'no-receipts' }), /route/);
});
