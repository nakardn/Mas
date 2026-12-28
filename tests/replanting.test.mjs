import test from 'node:test';
import assert from 'node:assert/strict';
import { compareReplantingArea, replantingAreaPeriod, replantingDeclaration, replantingTiming } from '../dist/replanting.mjs';
import { ordinaryTaxYearPeriod } from '../dist/service-calendar.mjs';

test('ordinary date lookup handles the shortened 1986 income-tax year and the January switch', () => {
  const year1985 = {year:1985, start:'1985-04-01', end:'1986-03-31'};
  const year1986 = {year:1986, start:'1986-04-01', end:'1986-12-31'};
  assert.deepEqual(ordinaryTaxYearPeriod('1986-03-31'), year1985);
  assert.deepEqual(ordinaryTaxYearPeriod('1986-04-01'), year1986);
  assert.deepEqual(ordinaryTaxYearPeriod('1986-12-31'), year1986);
  assert.deepEqual(ordinaryTaxYearPeriod('1987-01-01'), {year:1987, start:'1987-01-01', end:'1987-12-31'});
  assert.equal(ordinaryTaxYearPeriod('1961-03-31'), null);
  assert.equal(ordinaryTaxYearPeriod('1986-02-29'), null);
});

test('older replanting uses separate area references for the two retained sources', () => {
  const result = compareReplantingArea('old', 20, 80);
  assert.equal(result.amendment.area, 20);
  assert.equal(result.consolidated.area, 12);
  assert.equal(compareReplantingArea('old', 7, 20).amendment.area, 7);
  assert.equal(compareReplantingArea('old', 7, 20).consolidated.area, 3);
  assert.equal(compareReplantingArea('new', 9, 20).amendment.monetaryMinimumApplies, true);
});

test('entity and partnership limits use the applicable percentage and 400-dunam ceiling', () => {
  assert.equal(compareReplantingArea('entity', 450, 2000).amendment.area, 320);
  assert.equal(compareReplantingArea('partnership', 450, 3000).amendment.area, 400);
  assert.equal(compareReplantingArea('partnership', 10, 3000).amendment.area, 10);
});

test('Gazette replanting regimes select the applicable tax year and project cohort independently', () => {
  assert.equal(replantingAreaPeriod('1984-03-31',1984),null);
  assert.equal(replantingAreaPeriod('1984-04-01',1985).period,'original');
  assert.equal(replantingAreaPeriod('1986-03-31',1985).period,'original');
  assert.equal(replantingAreaPeriod('1986-04-01',1985),null);
  assert.equal(replantingAreaPeriod('1986-12-31',1986).period,'1987');
  assert.equal(replantingAreaPeriod('1987-01-01',1986),null);
  assert.equal(replantingAreaPeriod('1984-04-01',1986).period,'1987');
  assert.equal(replantingAreaPeriod('1989-12-31',1990).period,'1987');
  assert.equal(replantingAreaPeriod('1990-01-01',1989),null);
  assert.equal(replantingAreaPeriod('1990-01-01',1990).period,'1991');
  assert.equal(compareReplantingArea('individual',5,20,'original').amendment.area,5);
  assert.equal(compareReplantingArea('individual',7,20,'original').amendment.area,3);
  assert.equal(compareReplantingArea('entity',500,4000,'original').amendment.area,50);
  assert.equal(compareReplantingArea('partnership',500,4000,'original').amendment.area,35);
  assert.equal(compareReplantingArea('entity',500,4000,'1987').amendment.area,300);
  assert.equal(compareReplantingArea('partnership',500,4000,'1987').amendment.area,300);
  assert.equal(compareReplantingArea('old',20,80,'1987').amendment.area,12);
  assert.throws(()=>compareReplantingArea('old',20,80,'original'),RangeError);
});

test('Replanting declaration dates use separate 90-day comparisons with year-end and leap-day handling', () => {
  assert.equal(replantingDeclaration('2025-10-15','2026-01-13').comparison,'on');
  const completion = replantingDeclaration('2024-02-29','2024-05-30');
  assert.equal(completion.calendarReference,'2024-05-29');
  assert.equal(completion.comparison,'after');
  assert.equal(replantingDeclaration('2024-02-29','2024-02-28').comparison,'check-filing-date');
  assert.equal(replantingDeclaration('2024-02-30').status,'date-needed');
});

test('completion deferral does not block use of a separately available prior balance', () => {
  const input = { eligibleCosts: 60000, priorAvailable: 15000, farmIncome: 12000, completion: 'later', confirmed: true };
  assert.deepEqual(replantingTiming(input), {
    released: 0, deferred: 60000, available: 15000, deductionReference: 12000, incomeLimitedBalance: 3000,
  });
  assert.deepEqual(replantingTiming({ ...input, completion: 'completed' }), {
    released: 60000, deferred: 0, available: 75000, deductionReference: 12000, incomeLimitedBalance: 63000,
  });
  assert.equal(replantingTiming({ ...input, completion: 'unknown' }), null);
  assert.equal(replantingTiming({ ...input, confirmed: false }), null);
});
