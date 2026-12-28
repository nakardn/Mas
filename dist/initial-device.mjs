import { ordinaryTaxYearForDate } from './service-calendar.mjs';

const evidence = './legal/evidence/';

export const DEVICE_SOURCES = {
  consolidated: ['National Insurance Institute · consolidated 1975 regulations', evidence + 'followup-costs-deviceregulations.pdf'],
  original: ['1975 original regulations · Gazette 3286', evidence + 'followup-costs-gazette3286.pdf#page=2'],
  gazette1975: ['10,000-pound initial limit · Gazette 3419', evidence + 'followup-costs-gazette3419.pdf#page=2'],
  gazette1976: ['Addition of ticket machines · Gazette 3620', evidence + 'followup-costs-gazette3620.pdf#page=3'],
  gazette1978: ['16,000-pound initial limit · Gazette 3826', evidence + 'followup-costs-gazette3826.pdf#page=2'],
  gazette1980: ['28,000-pound initial limit · Gazette 4075', evidence + 'followup-costs-gazette4075.pdf#page=2'],
  currency1980: ['Shekel Currency Law, 1980 · section 2', evidence + 'equipment-shekel-currency-law-1980.pdf#page=1'],
  taxYearTransition: ['Tax-year transition · Ordinance Amendment 71', evidence + 'followup-procedure-tax-period-amendment71.pdf#page=6'],
  schedule: ['1981 schedule and first-lease rule · Gazette 4291', evidence + 'followup-costs-gazette4291.pdf#page=3'],
  newShekel: ['1985 new-shekel row · Gazette 4928', evidence + 'followup-costs-gazette4928.pdf#page=4'],
  currency: ['New Shekel Currency Law, 1985 · sections 2, 4 and 5', 'https://fs.knesset.gov.il/%5C11%5Claw%5C11_lsr_210449.PDF'],
  terminal: ['Terminal definition and schedule column · Gazette 5024', evidence + 'followup-costs-gazette5024.pdf#page=2'],
  gazette2011: ['2011 schedule row · Gazette 7069', 'https://olaw.org.il/takanot/takanot-7069.pdf#page=4'],
  gazette2012: ['2012 schedule row · Gazette 7211', 'https://olaw.org.il/takanot/takanot-7211.pdf#page=8'],
  gazette2020: ['2020 schedule row · Gazette 9014', 'https://www.haimasher.com/Media/Uploads/3jr.pdf#page=1'],
  guide2020: ['Tax Authority 2020 guide · printed page 74', 'https://claltax.com/wp-content/uploads/2021/08/Guides_IncomeTax_da2020.pdf#page=75'],
  gazette2021: ['2021 schedule row · Gazette 9862', evidence + 'followup-costs-gazette9862.pdf#page=2'],
  guide2021: ['Tax Authority 2021 guide · printed page 77', 'https://www.capitax.co.il/Attachments/da_2021.pdf#page=77'],
  guide2022: ['Tax Authority 2022 guide · printed page 77', 'https://claltax.com/wp-content/uploads/2023/02/Guides_IncomeTax_da-2022.pdf#page=79'],
  gazette2023: ['2023 schedule row · Gazette 10987', evidence + 'followup-costs-gazette10987.pdf#page=2'],
  guide2023: ['Tax Authority 2023 guide · printed page 77', 'https://claltax.com/wp-content/uploads/2024/03/Guides_IncomeTax_da-2023.pdf'],
  guide2024: ['Tax Authority 2024 guide · printed page 76', evidence + 'followup-costs-registryguide2024.pdf#page=78'],
  guide2025: ['Tax Authority 2025 guide · printed page 80', evidence + 'deposit-annual2025.pdf#page=82'],
};

export const DEVICE_TYPES = {
  register: 'Cash register',
  ticket: 'Travel-ticket machine',
  terminal: 'Portable receipt and invoice terminal',
};

export function initialDeviceCurrency(year) {
  if (year >= 1973 && year < 1980) return 'israeli-pound';
  if (year >= 1980 && year < 1985) return 'old-shekel';
  return 'new-shekel';
}

// The schedule uses Israeli pounds through 1979, old shekels 1980–1984, and new shekels thereafter.
// Columns are cash register, travel-ticket machine and terminal.
const limits = {
  1975: [10000, null, null],
  1976: [10000, 10000, null],
  1977: [16000, 16000, null],
  1978: [16000, 16000, null],
  1979: [28000, 28000, null],
  1980: [2800, 2800, null],
  1981: [6000, 10000, null],
  1982: [12000, 20000, null],
  1983: [35000, 50000, null],
  1984: [250000, 250000, null],
  1985: [750, 550, null],
  1986: [1200, 750, 1500],
  1987: [1400, 900, 2000],
  1988: [1700, 1100, 2500],
  1989: [2000, 1300, 3000],
  1990: [2400, 1600, 3600],
  1991: [2900, 1900, 4300],
  1992: [3500, 2300, 5000],
  1993: [3800, 2500, 5500],
  1994: [4200, 2750, 6000],
  1995: [4500, 2900, 6500],
  1996: [5100, 3200, 7300],
  1997: [5500, 3500, 7900],
  1998: [5700, 3600, 8200],
  1999: [6100, 3900, 8800],
  2000: [6100, 3900, 8800],
  2001: [6200, 3900, 8900],
  2002: [6600, 4200, 9500],
  2003: [6600, 4200, 9500],
  2004: [6600, 4200, 9500],
  2005: [6700, 4300, 9700],
  2006: [6900, 4400, 9900],
  2007: [7000, 4400, 10000],
  2008: [7300, 4700, 10500],
  2009: [7500, 4800, 10800],
  2010: [7700, 4900, 11000],
  2011: [7900, 5100, 11400],
  2012: [8100, 5100, 11600],
  2013: [8200, 5200, 11800],
  2014: [8200, 5200, 11800],
  2015: [8200, 5200, 11800],
  2016: [8100, 5200, 11700],
  2017: [8100, 5200, 11700],
  2018: [8200, 5200, 11800],
  2019: [8200, 5200, 11900],
  2020: [8200, 5200, 11800],
  2021: [8400, 5300, 12000],
  2022: [8200, 5200, 11800],
  2023: [9100, 5800, 13100],
  2024: [9100, 5800, 13100],
  2025: [9100, 5800, 13100],
};

const yearSources = {
  1975: 'gazette1975',
  1976: 'gazette1975',
  1977: 'gazette1978',
  1978: 'gazette1978',
  1979: 'gazette1980',
  1980: 'gazette1980',
  1981: 'schedule',
  1985: 'newShekel',
  1986: 'terminal',
  2011: 'gazette2011',
  2012: 'gazette2012',
  2020: 'gazette2020',
  2021: 'gazette2021',
  2022: 'guide2022',
  2023: 'gazette2023',
  2024: 'guide2024',
  2025: 'guide2025',
};

const guideDiscrepancies = {
  2020: { terminal: 11900 },
  2021: { register: 8200, ticket: 5200, terminal: 11800 },
};

function costInHundredths(amount, label) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0 || amount > 1e9) {
    throw new RangeError(`Enter ${label} from zero to one billion.`);
  }
  const scaled = amount * 100;
  const rounded = Math.round(scaled);
  if (Math.abs(scaled - rounded) > Math.max(1e-7, rounded * Number.EPSILON)) {
    throw new RangeError(`Enter ${label} to two decimal places.`);
  }
  return rounded;
}

export function earlyRegisterDeduction({ year, firstDepreciation, secondDepreciation }) {
  if (year !== 1973 && year !== 1974) {
    throw new RangeError('Choose 1973 or 1974 as the first-use tax year.');
  }
  return [firstDepreciation, secondDepreciation].map((amount, index) => {
    const ordinary = costInHundredths(amount, 'ordinary depreciation in Israeli pounds');
    return {
      year: year + index,
      ordinary: ordinary / 100,
      additional: Math.min(ordinary * 6, 300000) / 100,
    };
  });
}

export function initialDeviceSchedule({ year, device, route, originalCost, confirmed, firstUseDate = '', firstYearOrdinaryDepreciation = null }) {
  if (!Number.isInteger(year) || year < 1973 || year > 9995) {
    throw new RangeError('Enter a whole tax year from 1973 onward.');
  }
  if (!Object.hasOwn(DEVICE_TYPES, device)) throw new RangeError('Choose the device type.');
  if (route !== 'owned-use' && (route !== 'ticket-lease' || device !== 'ticket')) {
    throw new RangeError('Use the first-lease route only for a travel-ticket machine.');
  }
  if (year < 1975) return { status: 'historical-currency' };
  if (route === 'ticket-lease' && year < 1981) return { status: 'lease-period-review', source: DEVICE_SOURCES.schedule };
  if (year === 1976 && device === 'ticket' && (ordinaryTaxYearForDate(firstUseDate) !== year || firstUseDate < '1976-11-18')) {
    return { status: 'ticket-commencement-review', source: DEVICE_SOURCES.gazette1976 };
  }
  const column = Object.keys(DEVICE_TYPES).indexOf(device);
  const currency = initialDeviceCurrency(year);
  const cap = limits[year]?.[column] ?? null;
  if (cap === null) return { status: 'year-unverified' };
  const currencyNames = { 'israeli-pound':'Israeli pounds', 'old-shekel':'old shekels', 'new-shekel':'new shekels' };
  const cost = costInHundredths(originalCost, 'original cost in '+currencyNames[currency]);
  const terminalWording = device === 'terminal';
  const baseSource = yearSources[year] ?? 'consolidated';
  const result = {
    status: confirmed === true ? 'calculated' : 'facts-unconfirmed',
    cap,
    currency,
    source: DEVICE_SOURCES[baseSource],
    guideOnly: baseSource.startsWith('guide'),
    terminalWording,
  };
  const otherCap = guideDiscrepancies[year]?.[device];
  if (year >= 1976 && year <= 1980 && device === 'ticket') result.deviceSource = DEVICE_SOURCES.gazette1976;
  if (year === 1980) result.currencySource = DEVICE_SOURCES.currency1980;
  if (otherCap !== undefined) {
    result.guideDiscrepancy = { cap: otherCap, source: DEVICE_SOURCES['guide' + year] };
  }
  if (baseSource === 'consolidated') {
    result.source = [result.source[0], result.source[1] + (year <= 1995 ? '#page=2' : '#page=3')];
  }
  if (confirmed !== true) return result;

  const first = Math.min(cost, cap * 100);
  const remainder = cost - first;
  if (firstYearOrdinaryDepreciation !== null) {
    const ordinary = costInHundredths(firstYearOrdinaryDepreciation, 'first-year ordinary depreciation in '+currencyNames[currency]);
    const difference = first - ordinary;
    result.firstYearReconciliation = {
      ordinary: ordinary / 100,
      additionalWithinSchedule: difference >= 0 ? difference / 100 : null,
      excessForReview: Math.max(0, -difference) / 100,
    };
  }
  return {
    ...result,
    originalCost: cost / 100,
    firstYear: first / 100,
    remainingAfterFirstYear: remainder / 100,
    years: Array.from({ length: 5 }, (_, i) => {
      // Quarter-agora units preserve all four equal shares without rounding the total.
      const annual = i === 0 ? first * 4 : remainder;
      const remaining = remainder * (4 - i);
      return { year: year + i, deduction: annual / 400, remaining: remaining / 400 };
    }),
  };
}
