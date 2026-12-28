import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  compareHirePurchaseTerm, EQUIPMENT_SOURCES, hirePurchaseFeeReference, registryDeduction,
} from '../dist/section20-equipment.mjs';

const registry = (year, overrides) => registryDeduction({
  year,
  connection: 3000,
  software: 7000,
  connectionConfirmed: true,
  softwareConfirmed: true,
  ...overrides,
});

test('registry deduction uses separate ceilings from each covered payment year', () => {
  assert.equal(registry(1988).components[1].deduction, 1750);
  assert.equal(registry(1989).components[1].deduction, 2000);
  assert.equal(registry(1989).components[0].deduction, null);
  assert.equal(registry(1990).total, 3450);
  for (const year of [2006, 2007, 2008, 2009, 2010, 2011, 2020, 2021, 2022, 2023, 2024]) {
    assert.equal(registry(year).total, 8400, String(year));
  }
  assert.equal(registry(2024, { connection: 170.01, software: 6000 }).total, 6170.01);
  assert.throws(() => registry(2024, { software: 0.001 }), /decimal places/);
});

test('a dated guide limit does not flow into another year or replace confirmation', () => {
  for (const year of [2012, 2013, 2014, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023]) {
    const source = 'connectionGuide' + year;
    assert.deepEqual(registry(year).components.map(component => [component.deduction, component.source]),
      [[2400, source], [6000, source]]);
  }
  assert.equal(registry(2022, { softwareConfirmed: false }).total, null);
  const earlier = registry(2015);
  assert.equal(earlier.knownSubtotal, 2400);
  assert.deepEqual(earlier.components[1],
    {type: 'software', ceiling: null, source: 'connectionGuide2015', status: 'year-unverified', deduction: null});
  assert.equal(earlier.total, null);
  const current = registry(2025);
  assert.equal(current.knownSubtotal, 2400);
  assert.equal(current.components[1].status, 'year-unverified');
  assert.equal(current.total, null);
  assert.equal(registry(2025, { software: 0 }).total, 2400);
  assert.equal(registry(2025, { connectionConfirmed: false }).components[0].status, 'facts-unconfirmed');
  assert.equal(registry(2026).total, null);
});

test('historical registry rules use the tax year and both amounts on the original Gazette page', () => {
  const rows = [
    [1991, 1000, 2800, 5420, 7],
    [1992, 1100, 3100, 5486, 10],
    [1993, 1200, 3400, 5571, 29],
    [1994, 1400, 4000, 5646, 15],
    [1995, 1500, 4300, 5717, 23],
    [1996, 1700, 4900, 5797, 28],
    [1997, 1900, 5300, 5862, 12],
    [1998, 2000, 5500, 5939, 16],
    [1999, 2200, 5900, 6008, 10],
    [2000, 2300, 6000, 6069, 8],
    [2001, 2300, 6000, 6142, 3],
    [2003, 2400, 6000, 6278, 8],
    [2004, 2400, 6000, 6360, 24],
    [2005, 2400, 6000, 6440, 7],
  ];
  for (const [year, connection, software, issue, page] of rows) {
    const result = registry(year);
    assert.deepEqual(result.components.map(component => component.deduction), [connection, software]);
    const source = EQUIPMENT_SOURCES[result.components[0].source];
    assert.ok(source[1].endsWith(`gazette${issue}.pdf#page=${page}`), String(year));
  }
  const missing = registry(2002);
  assert.equal(missing.total, null);
  assert.deepEqual(missing.components.map(component => component.status), ['year-unverified', 'year-unverified']);
});

test('hire-purchase comparisons preserve the opposing term tests and exact threshold', () => {
  const compare = (category, contractMonths) => compareHirePurchaseTerm({
    category, contractMonths, depreciationMonths: 49,
  });
  const singleEntry = compare('single-entry', 37);
  assert.deepEqual(singleEntry.published, { percent: 100, minimumMonths: 49, meets: false });
  assert.deepEqual(singleEntry.guide, { percent: 75, minimumMonths: 37, meets: true });
  assert.equal(singleEntry.agrees, false);
  const doubleEntry = compare('double-entry', 37);
  assert.deepEqual(doubleEntry.published, singleEntry.guide);
  assert.deepEqual(doubleEntry.guide, singleEntry.published);
  assert.equal(compare('double-entry', 36).published.meets, false);
  assert.equal(compare('double-entry', 49).guide.meets, true);
});

test('fee timing needs both terms, verified facts and a possible full-year allocation', () => {
  const compare = contractMonths => compareHirePurchaseTerm({
    category: 'double-entry', contractMonths, depreciationMonths: 48,
  });
  const input = { term: compare(48), confirmed: true, currentFees: 12000, preUseFees: 4500, fullTaxYears: 3 };
  assert.deepEqual(hirePurchaseFeeReference(input), { currentFees: 12000, preUseShare: 1500, annualReference: 13500 });
  assert.equal(hirePurchaseFeeReference({ ...input, term: compare(36) }), null);
  assert.equal(hirePurchaseFeeReference({ ...input, confirmed: false }), null);
  assert.throws(() => hirePurchaseFeeReference({ ...input, fullTaxYears: 4 }), /leave room/);
  const fractional = hirePurchaseFeeReference({ ...input, currentFees: 0.01, preUseFees: 1 });
  assert.equal(fractional.preUseShare, 1 / 3);
  assert.equal(fractional.annualReference, 103 / 300);
});

test('local worksheet citations resolve to packaged PDFs', async () => {
  for (const [, url] of Object.values(EQUIPMENT_SOURCES)) {
    if (!url.startsWith('./')) continue;
    const file = new URL('../dist/' + url.split('#')[0], import.meta.url);
    const bytes = await readFile(file);
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-', file.href);
  }
});
