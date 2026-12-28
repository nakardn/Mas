import { DEVICE_SOURCES } from './initial-device.mjs';

const evidence = './legal/evidence/';
// Each row records the tax year named in the Gazette, its issue and PDF page, and the two ceilings.
const historicalRegistryLimits = {
  1991: { issue: 5420, page: 7, connection: 1000, software: 2800 },
  1992: { issue: 5486, page: 10, connection: 1100, software: 3100 },
  1993: { issue: 5571, page: 29, connection: 1200, software: 3400 },
  1994: { issue: 5646, page: 15, connection: 1400, software: 4000 },
  1995: { issue: 5717, page: 23, connection: 1500, software: 4300 },
  1996: { issue: 5797, page: 28, connection: 1700, software: 4900 },
  1997: { issue: 5862, page: 12, connection: 1900, software: 5300 },
  1998: { issue: 5939, page: 16, connection: 2000, software: 5500 },
  1999: { issue: 6008, page: 10, connection: 2200, software: 5900 },
  2000: { issue: 6069, page: 8, connection: 2300, software: 6000 },
  2001: { issue: 6142, page: 3, connection: 2300, software: 6000 },
  2003: { issue: 6278, page: 8, connection: 2400, software: 6000 },
  2004: { issue: 6360, page: 24, connection: 2400, software: 6000 },
  2005: { issue: 6440, page: 7, connection: 2400, software: 6000 },
};

export const EQUIPMENT_SOURCES = {
  originalConnection: ['1989 computer-connection regulations · Gazette 5190', evidence + 'followup-costs-gazette5190.pdf#page=2'],
  software: ['1991 software amendment · Gazette 5322', evidence + 'followup-costs-gazette5322.pdf#page=3'],
  earlyLimits: ['Original 1991 limits · Gazette 5346', evidence + 'followup-costs-gazette5346.pdf#page=15'],
  ...Object.fromEntries(Object.entries(historicalRegistryLimits).map(([year, { issue, page }]) => [
    'limits' + year,
    [`${year} limits · Gazette ${issue}`, evidence + `followup-costs-gazette${issue}.pdf#page=${page}`],
  ])),
  limits2006: ['2006 limits · Gazette 6544', evidence + 'followup-costs-gazette6544.pdf#page=15'],
  limits2007: ['2007 limits · Gazette 6623', evidence + 'followup-costs-gazette6623.pdf#page=8'],
  limits2008: ['2008 limits · Gazette 6724', evidence + 'followup-costs-gazette6724.pdf#page=15'],
  limits2009: ['2009 limits · Gazette 6822', evidence + 'followup-costs-gazette6822.pdf#page=4'],
  limits2010: ['2010 limits · Gazette 7023', evidence + 'followup-costs-gazette7023.pdf#page=7'],
  limits2011: ['2011 limits · Gazette 7068', evidence + 'followup-costs-gazette7068.pdf#page=3'],
  connectionGuide2012: ['Tax Authority 2012 guide · initial deduction (b)', 'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_daz2012.pdf'],
  connectionGuide2013: ['Tax Authority 2013 guide · initial deduction (b)', 'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_daz2013.pdf'],
  connectionGuide2014: ['Tax Authority 2014 guide · printed page 62', evidence + 'followup-costs-registryguide2014.pdf#page=1'],
  connectionGuide2015: ['Tax Authority 2015 guide · printed page 62', evidence + 'followup-costs-registryguide2015.pdf#page=1'],
  connectionGuide2016: ['Tax Authority 2016 guide · printed page 62', evidence + 'followup-costs-registryguide2016.pdf#page=1'],
  connectionGuide2017: ['Tax Authority 2017 guide · printed page 65', evidence + 'followup-costs-registryguide2017.pdf#page=1'],
  connectionGuide2018: ['Tax Authority 2018 guide · page 138', 'https://www.gov.il/files/taxes/KnowYourRights2018/files/basic-html/page138.html'],
  connectionGuide2019: ['Tax Authority 2019 guide · initial deduction (b)', 'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da_2019.pdf'],
  connectionGuide2020: DEVICE_SOURCES.guide2020,
  connectionGuide2021: DEVICE_SOURCES.guide2021,
  connectionGuide2022: DEVICE_SOURCES.guide2022,
  connectionGuide2023: DEVICE_SOURCES.guide2023,
  connectionGuide2024: ['Tax Authority 2024 guide · printed pages 76–77', evidence + 'followup-costs-registryguide2024.pdf#page=78'],
  connectionGuide: ['Tax Authority 2025 guide · printed page 80', evidence + 'deposit-annual2025.pdf#page=82'],
  hireOriginal: ['1989 hire-purchase regulations · Gazette 5221', evidence + 'followup-costs-gazette5221.pdf#page=2'],
  hireVehicles: ['1995 vehicle amendment · Gazette 5686', evidence + 'followup-costs-gazette5686.pdf#page=4'],
  hireCategories: ['2008 user categories · Gazette 6676', evidence + 'followup-costs-gazette6676.pdf#page=4'],
  hireConsolidated: ['National Insurance Institute · consolidated hire-purchase regulations', evidence + 'followup-costs-hirepurchasebtl.pdf'],
  hireGuide: ['Tax Authority 2025 guide · printed page 77', evidence + 'deposit-annual2025.pdf#page=79'],
};

const ceilings = {
  1988: { software: [1750, 'earlyLimits'] },
  1989: { software: [2000, 'earlyLimits'] },
  1990: { connection: [1000, 'earlyLimits'], software: [2450, 'earlyLimits'] },
  ...Object.fromEntries(Object.entries(historicalRegistryLimits).map(([year, { connection, software }]) => [
    year, { connection: [connection, 'limits' + year], software: [software, 'limits' + year] },
  ])),
  2006: { connection: [2400, 'limits2006'], software: [6000, 'limits2006'] },
  2007: { connection: [2400, 'limits2007'], software: [6000, 'limits2007'] },
  2008: { connection: [2400, 'limits2008'], software: [6000, 'limits2008'] },
  2009: { connection: [2400, 'limits2009'], software: [6000, 'limits2009'] },
  2010: { connection: [2400, 'limits2010'], software: [6000, 'limits2010'] },
  2011: { connection: [2400, 'limits2011'], software: [6000, 'limits2011'] },
  2012: { connection: [2400, 'connectionGuide2012'], software: [6000, 'connectionGuide2012'] },
  2013: { connection: [2400, 'connectionGuide2013'], software: [6000, 'connectionGuide2013'] },
  2014: { connection: [2400, 'connectionGuide2014'], software: [6000, 'connectionGuide2014'] },
  2015: { connection: [2400, 'connectionGuide2015'], software: [null, 'connectionGuide2015'] },
  2016: { connection: [2400, 'connectionGuide2016'], software: [6000, 'connectionGuide2016'] },
  2017: { connection: [2400, 'connectionGuide2017'], software: [6000, 'connectionGuide2017'] },
  2018: { connection: [2400, 'connectionGuide2018'], software: [6000, 'connectionGuide2018'] },
  2019: { connection: [2400, 'connectionGuide2019'], software: [6000, 'connectionGuide2019'] },
  2020: { connection: [2400, 'connectionGuide2020'], software: [6000, 'connectionGuide2020'] },
  2021: { connection: [2400, 'connectionGuide2021'], software: [6000, 'connectionGuide2021'] },
  2022: { connection: [2400, 'connectionGuide2022'], software: [6000, 'connectionGuide2022'] },
  2023: { connection: [2400, 'connectionGuide2023'], software: [6000, 'connectionGuide2023'] },
  2024: { connection: [2400, 'connectionGuide2024'], software: [6000, 'connectionGuide2024'] },
  2025: { connection: [2400, 'connectionGuide'], software: [null, 'connectionGuide'] },
};

function cents(amount, label) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0 || amount > 1e9) {
    throw new RangeError('Enter an amount between zero and one billion shekels for ' + label + '.');
  }
  const scaled = amount * 100;
  const rounded = Math.round(scaled);
  if (Math.abs(scaled - rounded) > Math.max(1e-7, scaled * Number.EPSILON)) {
    throw new RangeError('Use up to two decimal places for ' + label + '.');
  }
  return rounded;
}

export function registryDeduction({ year, connection, software, connectionConfirmed, softwareConfirmed }) {
  if (!Number.isInteger(year) || year < 1988 || year > 9999) throw new RangeError('Enter a tax year from 1988 onward.');
  const payments = [
    ['connection', cents(connection, 'direct connection'), connectionConfirmed],
    ['software', cents(software, 'approved software'), softwareConfirmed],
  ];
  let knownCents = 0;
  const components = payments.map(([type, paid, confirmed]) => {
    const [ceiling, source] = ceilings[year]?.[type] ?? [null, null];
    if (paid === 0) return { type, ceiling, source, status: 'no-payment', deduction: 0 };
    if (ceiling === null) return { type, ceiling, source, status: 'year-unverified', deduction: null };
    if (confirmed !== true) return { type, ceiling, source, status: 'facts-unconfirmed', deduction: null };
    const deductionCents = Math.min(paid, ceiling * 100);
    knownCents += deductionCents;
    return { type, ceiling, source, status: 'calculated', deduction: deductionCents / 100 };
  });
  const knownSubtotal = knownCents / 100;
  const complete = components.every(component => component.deduction !== null);
  return { components, knownSubtotal, total: complete ? knownSubtotal : null };
}

export function compareHirePurchaseTerm({ category, contractMonths, depreciationMonths }) {
  if (category !== 'single-entry' && category !== 'double-entry') {
    throw new RangeError('Choose a supported bookkeeping category.');
  }
  for (const months of [contractMonths, depreciationMonths]) {
    if (!Number.isInteger(months) || months < 1 || months > 1200) {
      throw new RangeError('Enter whole periods from 1 to 1,200 months.');
    }
  }
  const singleEntry = category === 'single-entry';
  const publishedPercent = singleEntry ? 100 : 75;
  const guidePercent = singleEntry ? 75 : 100;
  const minimum = percent => Math.ceil(depreciationMonths * percent / 100);
  const published = { percent: publishedPercent, minimumMonths: minimum(publishedPercent) };
  const guide = { percent: guidePercent, minimumMonths: minimum(guidePercent) };
  published.meets = contractMonths >= published.minimumMonths;
  guide.meets = contractMonths >= guide.minimumMonths;
  return { contractMonths, published, guide, agrees: published.meets === guide.meets };
}

export function hirePurchaseFeeReference({ term, confirmed, currentFees, preUseFees, fullTaxYears }) {
  if (term?.published.meets !== true || term?.guide.meets !== true || confirmed !== true) return null;
  const current = cents(currentFees, 'current-year fees');
  const deferred = cents(preUseFees, 'pre-use fees');
  if (!deferred) return { currentFees: current / 100, preUseShare: 0, annualReference: current / 100 };
  if (!Number.isInteger(fullTaxYears) || fullTaxYears < 1 || fullTaxYears > 100) {
    throw new RangeError('Enter the number of full tax years from first income-producing use through contract end.');
  }
  if (fullTaxYears * 12 >= term.contractMonths) {
    throw new RangeError('The full income-producing years must leave room for the pre-use period within the contract.');
  }
  const divisor = fullTaxYears * 100;
  return {
    currentFees: current / 100,
    preUseShare: deferred / divisor,
    annualReference: (current * fullTaxYears + deferred) / divisor,
  };
}
