import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { DEVICE_SOURCES, earlyRegisterDeduction, initialDeviceSchedule } from '../dist/initial-device.mjs';

const schedule = overrides => initialDeviceSchedule({
  year: 2023,
  device: 'register',
  route: 'owned-use',
  originalCost: 17100,
  confirmed: true,
  ...overrides,
});

test('the capped first year and four equal shares trace the same original cost', () => {
  const result = schedule();
  assert.equal(result.source, DEVICE_SOURCES.gazette2023);
  assert.equal(result.firstYear, 9100);
  assert.equal(result.remainingAfterFirstYear, 8000);
  assert.deepEqual(result.years.map(row => row.deduction), [9100, 2000, 2000, 2000, 2000]);
  assert.deepEqual(result.years.map(row => row.remaining), [8000, 6000, 4000, 2000, 0]);
  assert.deepEqual(schedule({ originalCost: 8000 }).years.map(row => row.deduction), [8000, 0, 0, 0, 0]);
  assert.deepEqual(schedule({ originalCost: 9100.01 }).years.map(row => row.deduction), [9100, 0.0025, 0.0025, 0.0025, 0.0025]);
});

test('ordinary depreciation uses part of the combined first-year amount without changing later shares', () => {
  const ordinary = { firstYearOrdinaryDepreciation: 2000.01 };
  assert.deepEqual(schedule(ordinary).firstYearReconciliation,
    { ordinary: 2000.01, additionalWithinSchedule: 7099.99, excessForReview: 0 });
  assert.deepEqual(schedule(ordinary).years, schedule().years);
  assert.deepEqual(schedule({ firstYearOrdinaryDepreciation: 9100 }).firstYearReconciliation,
    { ordinary: 9100, additionalWithinSchedule: 0, excessForReview: 0 });
  assert.deepEqual(schedule({ originalCost: 8000, firstYearOrdinaryDepreciation: 8000.01 }).firstYearReconciliation,
    { ordinary: 8000.01, additionalWithinSchedule: null, excessForReview: 0.01 });
  assert.equal(schedule({ ...ordinary, confirmed: false }).firstYearReconciliation, undefined);
  assert.equal(schedule({ year: 2025, ...ordinary }).guideOnly, true);
  assert.equal(schedule({ year: 1975, ...ordinary }).currency, 'israeli-pound');
  assert.throws(() => schedule({ firstYearOrdinaryDepreciation: 2000.001 }), /two decimal places/);
});

test('historical and guide years retain their sources and do not fill a missing year', () => {
  assert.equal(schedule({ year: 1985 }).cap, 750);
  assert.equal(schedule({ year: 1995 }).source[1].split('#')[1], 'page=2');
  assert.equal(schedule({ year: 1996 }).source[1].split('#')[1], 'page=3');
  assert.equal(schedule({ year: 2021 }).cap, 8400);
  assert.equal(schedule({ year: 2011 }).source, DEVICE_SOURCES.gazette2011);
  assert.equal(schedule({ year: 2012 }).source, DEVICE_SOURCES.gazette2012);
  assert.equal(schedule({ year: 2024 }).source, DEVICE_SOURCES.guide2024);
  const guide = schedule({ year: 2025 });
  assert.equal(guide.guideOnly, true);
  assert.equal(guide.source, DEVICE_SOURCES.guide2025);
  assert.equal(guide.years[4].year, 2029);
  assert.equal(schedule({ year: 2026 }).status, 'year-unverified');
  assert.equal(schedule({ year: 1974 }).status, 'historical-currency');
});

test('the 2022 guide identifies three separate ceilings and four later years', () => {
  const result = schedule({ year: 2022, originalCost: 12200 });
  assert.equal(result.guideOnly, true);
  assert.equal(result.source, DEVICE_SOURCES.guide2022);
  assert.deepEqual(result.years.map(({ year, deduction }) => [year, deduction]),
    [[2022, 8200], [2023, 1000], [2024, 1000], [2025, 1000], [2026, 1000]]);
  assert.equal(schedule({ year: 2022, device: 'ticket', route: 'ticket-lease' }).cap, 5200);
  const terminal = schedule({ year: 2022, device: 'terminal' });
  assert.equal(terminal.cap, 11800);
  assert.equal(terminal.terminalWording, true);
});

test('2020 and 2021 source differences preserve the statutory calculation', () => {
  assert.equal(schedule({ year: 2020 }).source, DEVICE_SOURCES.gazette2020);
  assert.equal(schedule({ year: 2020, device: 'register' }).guideDiscrepancy, undefined);
  const conflictingRows = [
    [2020, 'terminal', 11800, 11900],
    [2021, 'register', 8400, 8200],
    [2021, 'ticket', 5300, 5200],
    [2021, 'terminal', 12000, 11800],
  ];
  for (const [year, device, statutoryCap, guideCap] of conflictingRows) {
    const result = schedule({ year, device });
    assert.equal(result.firstYear, statutoryCap);
    assert.deepEqual(result.guideDiscrepancy, { cap: guideCap, source: DEVICE_SOURCES['guide' + year] });
  }
  assert.equal(schedule({ year: 2023 }).guideDiscrepancy, undefined);
});

test('the 1973 and 1974 cash-register rule caps the extra deduction in each year', () => {
  assert.deepEqual(earlyRegisterDeduction({ year: 1973, firstDepreciation: 123.45, secondDepreciation: 500 }),
    [{ year: 1973, ordinary: 123.45, additional: 740.7 }, { year: 1974, ordinary: 500, additional: 3000 }]);
  assert.deepEqual(earlyRegisterDeduction({ year: 1974, firstDepreciation: 800, secondDepreciation: 0 }),
    [{ year: 1974, ordinary: 800, additional: 3000 }, { year: 1975, ordinary: 0, additional: 0 }]);
  assert.throws(() => earlyRegisterDeduction({ year: 1975, firstDepreciation: 100, secondDepreciation: 200 }), /1973 or 1974/);
  assert.throws(() => earlyRegisterDeduction({ year: 1974, firstDepreciation: 100, secondDepreciation: 200.005 }), /two decimal places/);
});

test('the 1981–1984 schedule stays in old shekels', () => {
  const register = schedule({ year: 1981, originalCost: 10000 });
  assert.equal(register.currency, 'old-shekel');
  assert.equal(register.source, DEVICE_SOURCES.schedule);
  assert.deepEqual(register.years.map(row => row.deduction), [6000, 1000, 1000, 1000, 1000]);
  assert.equal(schedule({ year: 1982 }).cap, 12000);
  assert.equal(schedule({ year: 1983, device: 'ticket', route: 'ticket-lease' }).cap, 50000);
  const transition = schedule({ year: 1984, originalCost: 270000 });
  assert.deepEqual(transition.years.map(({ year, deduction }) => [year, deduction]),
    [[1984, 250000], [1985, 5000], [1986, 5000], [1987, 5000], [1988, 5000]]);
  assert.equal(schedule({ year: 1985 }).currency, 'new-shekel');
  assert.equal(schedule({ year: 1983, device: 'terminal' }).status, 'year-unverified');
});

test('the initial deduction from 1975 to 1980 uses the earlier enactments and currency', () => {
  const [register1975,register1976,register1977,register1978,register1979] =
    [1975,1976,1977,1978,1979].map(year=>schedule({year,originalCost:40000}));
  assert.deepEqual([register1975,register1976,register1977,register1978,register1979].map(result=>result.cap),[10000,10000,16000,16000,28000]);
  assert.equal(register1975.currency,'israeli-pound');
  assert.equal(register1975.source,DEVICE_SOURCES.gazette1975);
  assert.equal(register1977.source,DEVICE_SOURCES.gazette1978);
  assert.deepEqual(register1979.years.map(row=>row.deduction),[28000,3000,3000,3000,3000]);
  const oldShekels=schedule({year:1980,originalCost:4000});
  assert.equal(oldShekels.currency,'old-shekel');
  assert.equal(oldShekels.currencySource,DEVICE_SOURCES.currency1980);
  assert.deepEqual(oldShekels.years.map(row=>row.deduction),[2800,300,300,300,300]);
  assert.equal(schedule({year:1975,device:'ticket'}).status,'year-unverified');
  const ticket = {year:1976,device:'ticket'};
  assert.equal(schedule(ticket).status,'ticket-commencement-review');
  assert.equal(schedule({...ticket,firstUseDate:'1976-11-17'}).status,'ticket-commencement-review');
  assert.equal(schedule({...ticket,firstUseDate:'1976-11-18'}).cap,10000);
  assert.equal(schedule({...ticket,firstUseDate:'1977-03-31'}).deviceSource,DEVICE_SOURCES.gazette1976);
  assert.equal(schedule({...ticket,firstUseDate:'1977-04-01'}).status,'ticket-commencement-review');
  assert.equal(schedule({...ticket,device:'ticket',route:'ticket-lease'}).status,'lease-period-review');
});

test('terminal illustrations, lease route and case confirmation are explicit', () => {
  const terminal = schedule({ device: 'terminal' });
  assert.equal(terminal.terminalWording, true);
  assert.equal(terminal.cap, 13100);
  assert.equal(schedule({ year: 1985, device: 'terminal' }).status, 'year-unverified');
  assert.equal(schedule({ device: 'ticket', route: 'ticket-lease' }).cap, 5800);
  assert.throws(() => schedule({ device: 'terminal', route: 'ticket-lease' }), /only for a travel-ticket machine/);
  assert.throws(() => schedule({ originalCost: 1.001 }), /two decimal places/);
  const unconfirmed = schedule({ confirmed: false });
  assert.equal(unconfirmed.status, 'facts-unconfirmed');
  assert.equal(unconfirmed.cap, 9100);
  assert.equal(unconfirmed.years, undefined);
});

test('local worksheet references resolve to included PDF copies', async () => {
  for (const [, url] of Object.values(DEVICE_SOURCES)) {
    if (!url.startsWith('./')) continue;
    const file = new URL('../dist/' + url.split('#')[0], import.meta.url);
    const bytes = await readFile(file);
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-', file.href);
  }
});
