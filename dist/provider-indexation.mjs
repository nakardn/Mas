// CBS general CPI series 120010, October observations on the average-2018 base.
// These observations were published in November. Integer scale preserves the CBS values.
const octoberCpi = [
  1012000000000n, 1004000000000n, 1027072000000n, 1079228000000n,
  1119534558000n, 1158835107000n, 1187550000018n,
];
const baseThresholds = [50000n, 120000n];

function roundHundred(amount, currentIndex, previousIndex) {
  const numerator = amount * currentIndex;
  const unit = previousIndex * 100n;
  return (2n * numerator + unit) / (2n * unit) * 100n;
}

export function providerIndexationTrail() {
  let roundedCarry = baseThresholds;
  return octoberCpi.map((index, position) => {
    const previous = octoberCpi[Math.max(0, position - 1)];
    roundedCarry = roundedCarry.map(amount => roundHundred(amount, index, previous));
    // Carrying exact values forward cancels intermediate CPI ratios.
    const exactCarry = baseThresholds.map(amount => roundHundred(amount, index, octoberCpi[0]));
    return {
      year: 2020 + position,
      publishedIn: 2019 + position,
      cpi: Number(index) / 1e10,
      roundedCarry: roundedCarry.map(Number),
      exactCarry: exactCarry.map(Number),
    };
  });
}

export function providerIndexationRows() {
  return [
    ['Regulation 3 threshold comparison', 'January updates, 2020–2026'],
    ['Status', 'Confirm the operative figures and rounding method with the Tax Authority before filing.'],
    ['Index', 'CBS general CPI series 120010, October observations published in November, average 2018 base.'],
    ['Commencement', '28 November 2019. The first update uses the same October 2019 index for both dates.'],
    ['Grouping', 'Same provider and same applicant or beneficiary the provider must identify.'],
    ['Lower amount', '30-day grouping and calendar-quarter transfers of assets from abroad.'],
    ['Higher amount', 'General calendar-quarter grouping.'],
    ['January update', 'November publication year', 'CPI', 'Rounded carry, lower amount', 'Rounded carry, higher amount', 'Unrounded carry, lower amount', 'Unrounded carry, higher amount'],
    ...providerIndexationTrail().map(row => [row.year, row.publishedIn, String(row.cpi), ...row.roundedCarry, ...row.exactCarry]),
    ['Regulation 3', 'https://www.capitax.co.il/Attachments/03122018.pdf#page=3'],
    ['Commencement notice', 'https://olaw.org.il/yalkut/yalkut-8318.pdf#page=2'],
    ['CBS series', 'https://api.cbs.gov.il/index/data/price?id=120010&startPeriod=10-2019&endPeriod=10-2025&format=json&download=false&lang=en&coef=true'],
    ['Filing instructions and extensions', 'https://www.gov.il/he/service/provides-financial-services'],
  ];
}
