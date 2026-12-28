// General CPI, series 120010. Release dates come from the individual CBS releases.
// From January 2025 onward the CBS feed also supplies values on the 2022 base.
const releaseRoot = 'https://www.cbs.gov.il/he/mediarelease/Madad/DocLib/';
export const REFUND_CPI_FEED = 'https://api.cbs.gov.il/index/data/price?id=120010&startPeriod=11-2024&endPeriod=10-2026&format=json&download=false&lang=en&coef=true';
export const REFUND_CPI_COVERAGE = {from:'2024-12-16',to:'2026-11-20'};
const publications = [
 ['2024-12-15','November 2024',108.7,'2024/399/10_24_399b.pdf'],
 ['2025-01-15','December 2024',108.4,'2025/016/10_25_016b.pdf'],
 ['2025-02-14','January 2025',109.011,'2025/052/10_25_052b.pdf'],
 ['2025-03-14','February 2025',109.011,'2025/087/10_25_087b.pdf'],
 ['2025-04-15','March 2025',109.548,'2025/119/10_25_119b.pdf'],
 ['2025-05-15','April 2025',110.7294,'2025/152/10_25_152b.pdf'],
 ['2025-06-15','May 2025',110.4072,'2025/184/10_25_184b.pdf'],
 ['2025-07-15','June 2025',110.7294,'2025/220/10_25_220e.pdf'],
 ['2025-08-15','July 2025',111.159,'2025/258/10_25_258e.pdf'],
 ['2025-09-15','August 2025',111.9108,'2025/301/10_25_301b.pdf'],
 ['2025-10-15','September 2025',111.2664,'2025/325/10_25_325b.pdf'],
 ['2025-11-14','October 2025',111.8034,'2025/364/10_25_364b.pdf'],
 ['2025-12-15','November 2025',111.2664,'2025/404/10_25_404e.pdf'],
 ['2026-01-15','December 2025',111.2664,'2026/017/10_26_017e.pdf'],
 ['2026-02-15','January 2026',110.9442,'2026/053/10_26_053b.pdf'],
 ['2026-03-15','February 2026',111.159,'2026/082/10_26_082e.pdf'],
 ['2026-04-15','March 2026',111.5886,'2026/112/10_26_112e.pdf'],
 ['2026-05-15','April 2026',112.8774,'2026/151/10_26_151b.pdf'],
 ['2026-06-15','May 2026',112.5552,'2026/187/10_26_187b.pdf'],
 ['2026-07-15','June 2026',112.5552,'2026/223/10_26_223b.pdf'],
 ['2026-08-14','July 2026',112.8774,'2026/257/10_26_257e.pdf'],
 ['2026-09-15','August 2026',113.6292,'2026/293/10_26_293e.pdf'],
 ['2026-10-15','September 2026',113.0922,'2026/326/10_26_326e.pdf'],
 // CBS reported 105.2 on the 2024 base. Its published 1.074 coefficient links to the 2022 base.
 ['2026-11-15','October 2026',112.9848,'2026/362/10_26_362b.pdf'],
].map(([published,month,value,release])=>({published,month,value,url:releaseRoot+release}));

export function refundCpiPublication(date) {
 if (date < REFUND_CPI_COVERAGE.from || date > REFUND_CPI_COVERAGE.to) return null;
 return publications.findLast(row=>row.published < date) ?? null;
}

export function refundCpiReleasedOn(date) {
 return publications.some(row=>row.published===date);
}

export function refundCpiPublications({start,end}) {
 const first = refundCpiPublication(start);
 const last = refundCpiPublication(end);
 if (!first || !last) return null;
 return {first,last,change:(last.value-first.value)/first.value};
}
