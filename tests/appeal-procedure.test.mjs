import assert from 'node:assert/strict';
import test from 'node:test';
import {APPEAL_STAGES, appealFilingReference, compareAppealFee} from '../dist/appeal-procedure.mjs';

const standardNotice = {filingYear:'2026', category:'confirmed-item-17'};

test('District Court item 17 fee comparison distinguishes equal, lower and higher recorded fees', () => {
  for (const [registryAmount, difference] of [['1067', 0], ['1066.99', -0.01], ['1067.25', 0.25], ['0', -1067]]) {
    assert.deepEqual(compareAppealFee({...standardNotice, registryAmount}), {reference:1067, difference});
  }
});

test('Fee comparison requires the filing year, confirmed fee class and a valid recorded amount', () => {
  for (const change of [
    {filingYear:'2025'}, {category:'other'}, {registryAmount:''}, {registryAmount:'-1'},
    {registryAmount:'1.001'}, {registryAmount:'1e3'}, {registryAmount:null},
  ]) {
    assert.equal(compareAppealFee({...standardNotice, registryAmount:'1067', ...change}), null);
  }
});

test('Each 30-day stage uses its own recipient and service event', () => {
  assert.deepEqual(APPEAL_STAGES.map(({rule, actor, days, from}) => [rule, actor, days, from]), [
    ['2', 'Appellant', 30, 'Service of the appealable assessment on the appellant'],
    ['5(a)', 'Respondent', 30, 'Service of the notice of appeal on the respondent'],
    ['5(c)', 'Appellant', 30, 'Service of the assessment reasons on the appellant'],
  ]);
});

test('Each appeal stage counts from the day after its verified service, including leap day', () => {
  for (const rule of APPEAL_STAGES.map(stage => stage.rule)) {
    const input = {rule, serviceDate: '2024-02-01', filingDate: '2024-03-02'};
    assert.deepEqual(appealFilingReference(input), {status: 'verify-service'});
    assert.deepEqual(appealFilingReference({...input, serviceConfirmed: true}), {
      status: 'reference', calendarReference: '2024-03-02', reference: '2024-03-02',
      adjustment: 'none', comparison: 'on',
    });
  }
  assert.deepEqual(appealFilingReference({rule: '150', serviceConfirmed: true}), {status: 'select-stage'});
  assert.deepEqual(appealFilingReference({rule: '2', serviceConfirmed: true, serviceDate: '2026-02-30'}), {status: 'service-date-needed'});
});

test('Appeal filing comparison uses a case-specific adjusted date only when confirmed', () => {
  const input = {
    rule: '5(c)', serviceDate: '2026-10-05', serviceConfirmed: true,
    filingDate: '2026-11-04', adjustedDate: '2026-10-30',
  };
  const baseline = appealFilingReference(input);
  assert.equal(baseline.adjustment, 'unverified');
  assert.equal(baseline.comparison, 'on');
  for (const [adjustedDate, comparison] of [['2026-10-30', 'after'], ['2026-11-05', 'before']]) {
    const adjusted = appealFilingReference({...input, adjustedDate, adjustmentConfirmed: true});
    assert.deepEqual(adjusted, {
      status: 'reference', calendarReference: '2026-11-04', reference: adjustedDate,
      adjustment: 'confirmed', comparison,
    });
  }
  const invalid = appealFilingReference({
    ...input, adjustedDate: '2026-10-04', adjustmentConfirmed: true, filingDate: '2026-10-03',
  });
  assert.equal(invalid.adjustment, 'review-date');
  assert.equal(invalid.comparison, 'check-filing-date');
});

test('The ordinary Supreme Court route uses a separately confirmed 60-day clock', () => {
  const input = {rule: '137(a)', serviceDate: '2026-11-19', filingDate: '2027-01-18', serviceConfirmed: true};
  assert.deepEqual(appealFilingReference(input), {status: 'verify-supreme-route'});
  assert.deepEqual(appealFilingReference({...input, supremeRouteConfirmed: true, serviceConfirmed: false}), {status: 'verify-service'});
  assert.deepEqual(appealFilingReference({...input, supremeRouteConfirmed: true}), {
    status: 'reference', calendarReference: '2027-01-18', reference: '2027-01-18',
    adjustment: 'none', comparison: 'on',
  });
});

test('A respondent uses the latest applicable service under 137(b)', () => {
  const input = {
    rule: '137(b)', supremeRouteConfirmed: true, serviceConfirmed: true,
    serviceDate: '2026-11-19', securityNoticeDate: '2026-11-20', securityWaiverDate: '2026-11-22',
    filingDate: '2026-11-21',
  };
  assert.deepEqual(appealFilingReference(input), {
    status: 'reference', latestServiceDate: '2026-11-22',
    calendarReference: '2027-01-21', reference: '2027-01-21',
    adjustment: 'none', comparison: 'before',
  });
  assert.equal(appealFilingReference({...input, securityWaiverDate: ''}).latestServiceDate, '2026-11-20');
  assert.equal(appealFilingReference({...input, securityWaiverDate: '', securityNoticeDate: ''}).latestServiceDate, '2026-11-19');
  assert.deepEqual(appealFilingReference({...input, securityNoticeDate: '2026-11-31'}), {status: 'review-security-dates'});
  assert.deepEqual(appealFilingReference({...input, serviceConfirmed: false}), {status: 'verify-service'});
});

test('A decision on a verified cancellation request triggers 137(c) without using security dates', () => {
  const input = {
    rule: '137(c)', supremeRouteConfirmed: true, serviceConfirmed: true,
    serviceDate: '2026-11-22', securityNoticeDate: '2026-11-24',
    filingDate: '2027-01-22', adjustedDate: '2027-01-22', adjustmentConfirmed: true,
  };
  assert.deepEqual(appealFilingReference(input), {
    status: 'reference', calendarReference: '2027-01-21', reference: '2027-01-22',
    adjustment: 'confirmed', comparison: 'on',
  });
  assert.deepEqual(appealFilingReference({...input, supremeRouteConfirmed: false}), {status: 'verify-supreme-route'});
});

test('The confirmed Supreme Court count excludes both endpoints of Passover, summer and Sukkot recesses', () => {
  const confirmed = {rule: '137(a)', serviceConfirmed: true, supremeRouteConfirmed: true, recessConfirmed: true};
  const passover = appealFilingReference({...confirmed, serviceDate: '2026-03-31'});
  assert.equal(passover.calendarReference, '2026-05-30');
  assert.equal(passover.countedReference, '2026-06-07');
  assert.equal(passover.daysExcluded, 8);

  const summerAndSukkot = appealFilingReference({...confirmed, serviceDate: '2026-07-20'});
  assert.equal(summerAndSukkot.calendarReference, '2026-09-18');
  assert.equal(summerAndSukkot.countedReference, '2026-11-13');
  assert.equal(summerAndSukkot.daysExcluded, 56);

  const duringSukkot = appealFilingReference({...confirmed, serviceDate: '2026-10-02'});
  assert.equal(duringSukkot.daysExcluded, 1);
  assert.equal(duringSukkot.countedReference, '2026-12-02');
});

test('The recess option uses the respondent’s actual trigger and respects a confirmed adjusted date', () => {
  const respondent = {
    rule: '137(b)', serviceConfirmed: true, supremeRouteConfirmed: true, recessConfirmed: true,
    serviceDate: '2026-03-04', securityNoticeDate: '2026-03-31', filingDate: '2026-06-07',
  };
  const result = appealFilingReference(respondent);
  assert.equal(result.latestServiceDate, '2026-03-31');
  assert.equal(result.reference, '2026-06-07');
  assert.equal(result.comparison, 'on');
  const adjusted = appealFilingReference({...respondent, adjustedDate: '2026-06-08', adjustmentConfirmed: true});
  assert.equal(adjusted.reference, '2026-06-08');
  assert.equal(adjusted.countedReference, '2026-06-07');
  assert.equal(adjusted.comparison, 'before');
  assert.equal(appealFilingReference({...respondent, rule: '2'}).calendarReference, '2026-04-03');
  assert.equal(appealFilingReference({...respondent, rule: '2'}).daysExcluded, undefined);
  assert.equal(appealFilingReference({...respondent, recessConfirmed: false}).reference, '2026-05-30');
  assert.deepEqual(appealFilingReference({...respondent, rule: '137(a)', serviceDate: '2020-10-01'}), {
    status: 'court-calendar-unavailable',
  });
});

test('A verified final-day adjustment moves Friday or Saturday after the court period is counted', () => {
  const district = {rule: '2', serviceConfirmed: true, finalDaysConfirmed: true, filingDate: '2026-11-15'};
  for (const [serviceDate, calendarReference] of [['2026-10-14', '2026-11-13'], ['2026-10-15', '2026-11-14']]) {
    const result = appealFilingReference({...district, serviceDate});
    assert.equal(result.calendarReference, calendarReference);
    assert.equal(result.lastDayReference, '2026-11-15');
    assert.equal(result.comparison, 'on');
  }
  const ordinary = appealFilingReference({...district, serviceDate: '2026-10-13'});
  assert.equal(ordinary.lastDayReference, '2026-11-12');
  const supreme = appealFilingReference({
    rule: '137(a)', supremeRouteConfirmed: true, serviceConfirmed: true,
    recessConfirmed: true, finalDaysConfirmed: true, serviceDate: '2026-07-20',
    adjustedDate: '2026-11-16', adjustmentConfirmed: true,
  });
  assert.equal(supreme.countedReference, '2026-11-13');
  assert.equal(supreme.lastDayReference, '2026-11-15');
  assert.equal(supreme.reference, '2026-11-16');
});

test('The last-day check follows consecutive rest days and leaves internal recess days in the District Court count', () => {
  const params = {rule: '2', serviceConfirmed: true, finalDaysConfirmed: true};
  const roshHashanah = appealFilingReference({...params, serviceDate: '2026-08-13'});
  assert.equal(roshHashanah.calendarReference, '2026-09-12');
  assert.equal(roshHashanah.lastDayReference, '2026-09-14');
  assert.deepEqual(roshHashanah.skippedLastDays, [
    {date: '2026-09-12', reason: 'Rosh Hashanah'},
    {date: '2026-09-13', reason: 'Rosh Hashanah'},
  ]);
  const lastDayInRecess = appealFilingReference({...params, serviceDate: '2026-03-03'});
  assert.equal(lastDayInRecess.calendarReference, '2026-04-02');
  assert.equal(lastDayInRecess.lastDayReference, '2026-04-09');
  assert.equal(lastDayInRecess.skippedLastDays.length, 7);
  const pastRecess = appealFilingReference({...params, serviceDate: '2026-03-11'});
  assert.equal(pastRecess.lastDayReference, '2026-04-12');
  assert.deepEqual(pastRecess.skippedLastDays.map(day => day.reason), ['Friday final-day rule', 'Saturday rest day']);
});

test('Independence Day follows its statutory Gregorian observation after Hebrew conversion', () => {
  const params = {rule: '2', serviceConfirmed: true, finalDaysConfirmed: true};
  for (const [serviceDate, observed, nextDay] of [
    ['2024-04-14', '2024-05-14', '2024-05-15'],
    ['2025-04-01', '2025-05-01', '2025-05-04'],
    ['2026-03-23', '2026-04-22', '2026-04-23'],
  ]) {
    const result = appealFilingReference({...params, serviceDate});
    assert.equal(result.calendarReference, observed);
    assert.equal(result.skippedLastDays[0].reason, 'Independence Day');
    assert.equal(result.lastDayReference, nextDay);
  }
});
