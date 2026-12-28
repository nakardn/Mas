// A statutory reference calendar is separate from an Authority-published schedule.
export const HOLIDAY_SOURCES = {
  law: 'legal/income-tax-ordinance-btl.pdf#page=144',
  calendar2025: 'legal/evidence/holiday-calendar2025.pdf#page=2',
  calendar2026: 'legal/evidence/holiday-calendar2026.pdf#page=2',
  restCalendar2027: 'https://www.boi.org.il/media/35olzmy2/zahav-holidays-2027-heb.pdf',
  schedule2026: 'https://www.gov.il/he/pages/pa151025-2',
  schedule2026Copy: 'https://files.cdn-files-a.com/uploads/2927374/normal_6995d9e85b8dc.pdf',
  februaryExtension2026: 'https://www.gov.il/en/pages/sa050326-2',
  februaryRelief2026: 'https://www.capitax.co.il/Attachments/23032026.pdf#page=1',
  marchRelief2026: 'https://www.gov.il/he/pages/sa270426-2',
  schedule2027: 'https://www.gov.il/he/pages/pa131026-1'
};
const DAY = 86400000;
function parse(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new RangeError('Use a complete ISO calendar date.');
  const n = Date.parse(s + 'T00:00:00Z');
  if (!Number.isFinite(n) || new Date(n).toISOString().slice(0, 10) !== s) throw new RangeError('Enter a real calendar date.');
  return n;
}
const iso = n => new Date(n).toISOString().slice(0, 10);
const festivals = {
  2025: [['04-13','Passover · first day'],['04-19','Passover · seventh day'],['06-02','Shavuot'],['09-23','Rosh Hashanah · first day'],['09-24','Rosh Hashanah · second day'],['10-02','Yom Kippur'],['10-07','Sukkot · first day'],['10-14','Shemini Atzeret']],
  2026: [['04-02','Passover · first day'],['04-08','Passover · seventh day'],['05-22','Shavuot'],['09-12','Rosh Hashanah · first day'],['09-13','Rosh Hashanah · second day'],['09-21','Yom Kippur'],['09-26','Sukkot · first day'],['10-03','Shemini Atzeret']],
  2027: [['04-22','Passover · first day'],['04-28','Passover · seventh day'],['06-11','Shavuot'],['10-02','Rosh Hashanah · first day'],['10-03','Rosh Hashanah · second day'],['10-11','Yom Kippur'],['10-16','Sukkot · first day'],['10-23','Shemini Atzeret']],
};
const intermediate = {
  2025:[['04-14','04-18','Passover · Chol Hamoed'],['10-08','10-13','Sukkot · Chol Hamoed']],
  2026:[['04-03','04-07','Passover · Chol Hamoed'],['09-27','10-02','Sukkot · Chol Hamoed']],
  2027:[['04-23','04-27','Passover · Chol Hamoed'],['10-17','10-22','Sukkot · Chol Hamoed']],
};
const publicRestDays = {
  '2025-05-01': 'Independence Day',
  '2026-04-22': 'Independence Day',
  '2026-10-27': 'Knesset election day',
};

function jewishRestReasons(date, weekday) {
  const reasons = weekday === 6 ? ['Shabbat'] : [];
  const festival = festivals[date.slice(0, 4)].find(([monthDay]) => date.slice(5) === monthDay);
  if (festival) reasons.push(festival[1]);
  return reasons;
}

export function hasPaymentRestCalendar(date) {
  return ['2025','2026'].includes(date.slice(0, 4));
}

export function paymentRestDay(date) {
  const day = date.toISOString().slice(0, 10);
  if (!hasPaymentRestCalendar(day)) return '';
  return [...jewishRestReasons(day, date.getUTCDay()), publicRestDays[day]].filter(Boolean).join(' and ');
}

// The Bank of Israel confirms the dates. The statute determines which days count.
export function hasStatutoryRestCalendar(date) {
  return hasPaymentRestCalendar(date) || date.startsWith('2027-');
}

export function statutoryRestDay(date) {
  const day = date.toISOString().slice(0, 10);
  if (!day.startsWith('2027-')) return paymentRestDay(date);
  return [...jewishRestReasons(day, date.getUTCDay()), day==='2027-05-12'?'Independence Day':''].filter(Boolean).join(' and ');
}

export function holidayDay(date) {
  const time = parse(date), year = Number(date.slice(0, 4));
  if (!festivals[year]) throw new RangeError('The verified Jewish-calendar reference covers 2025–2027.');
  const weekday = new Date(time).getUTCDay();
  const reasons = jewishRestReasons(date, weekday);
  for (const [start,end,title] of intermediate[year]) if (date >= year+'-'+start && date <= year+'-'+end) reasons.push(title);
  return {date,weekday,rest:reasons.length>0,reasons};
}
export function holidayReportingReference(p = {}) {
  if (!['173b-report','175f-payment'].includes(p.provision)) throw new RangeError('Choose the chapter-one report or section175 payment rule.');
  if (!['jewish-2025-2026','jewish-2025-2027'].includes(p.calendar)) throw new RangeError('Other religious calendars require their actual governing holiday instruments; this reference uses the Jewish calendar only.');
  const due = parse(p.baseDate), year = Number(p.baseDate.slice(0,4));
  const maxYear = p.calendar === 'jewish-2025-2026' ? 2026 : 2027;
  if (year < 2025 || year > maxYear || p.baseDate < year+'-01-06' || p.baseDate > year+'-12-20') throw new RangeError(`Choose 6 January–20 December in 2025–${maxYear} so the trace stays within the verified calendar.`);
  const preceding = Array.from({length:5},(_,i)=>holidayDay(iso(due-(5-i)*DAY)));
  const restCount = preceding.filter(d=>d.rest).length, triggered = restCount>=3;
  let endOfRun = null, referenceDate = p.baseDate, run = [], count = [];
  if (triggered) {
    let end = parse(preceding.filter(d=>d.rest).at(-1).date);
    while (holidayDay(iso(end+DAY)).rest) end+=DAY;
    let start = end;
    while (holidayDay(iso(start-DAY)).rest) start-=DAY;
    for(let n=start;n<=end;n+=DAY)run.push(holidayDay(iso(n)));
    endOfRun=iso(end);
    let weekdays=0;
    for(let n=end+DAY;weekdays<4;n+=DAY){const day=holidayDay(iso(n));if(!day.rest)weekdays++;count.push({...day,countedWeekday:day.rest?null:weekdays});}
    referenceDate=count.at(-1).date;
    if (referenceDate<p.baseDate) throw new RangeError('The supplied base date needs separate interpretation; no earlier filing date is generated.');
  }
  return {kind:'statutory-reference',inputs:structuredClone(p),provision:p.provision,baseDate:p.baseDate,preceding,restCount,triggered,run,endOfRun,count,referenceDate,daysMoved:(parse(referenceDate)-due)/DAY,calendarScope:'Jewish statutory rest days plus Chol Hamoed; not civil-service leave, school holidays, bank days or a general Friday–Sunday weekend.',legalDeadline:null,filesAnything:false,paysAnything:false,sources:HOLIDAY_SOURCES};
}
// Factual dates/footnote numbers from the Authority notice dated13October2026.
// Period is the reported month, NOT the month in which payment falls due.
const schedule2027 = [
 ['2027-02-15','2027-02-16','',''],['2027-03-18','2027-03-18','7','7'],
 ['2027-04-15','2027-04-19','','4'],['2027-05-24','2027-05-24','4+5+7','4+5+7'],
 ['2027-06-17','2027-06-17','7','7'],['2027-07-15','2027-07-19','','4'],
 ['2027-08-16','2027-08-16','4',''],['2027-09-15','2027-09-16','',''],
 ['2027-10-28','2027-10-28','4+5+7','4+5+7'],['2027-11-15','2027-11-16','',''],
 ['2027-12-15','2027-12-16','',''],['2028-01-17','2028-01-17','4','4']
];
const schedule2026 = [
 ['2026-02-16','2026-02-16','4',''],['2026-03-16','2026-03-16','4',''],
 ['2026-04-27','2026-04-27','7','7'],['2026-05-18','2026-05-18','4','4'],
 ['2026-06-15','2026-06-16','',''],['2026-07-15','2026-07-16','',''],
 ['2026-08-17','2026-08-17','4','4'],['2026-09-24','2026-09-24','7','7'],
 ['2026-10-19','2026-10-19','7','4'],['2026-11-16','2026-11-16','4',''],
 ['2026-12-15','2026-12-16','',''],['2027-01-18','2027-01-18','4','4'],
];
const publishedSchedules = {
 2026:{rows:schedule2026,publishedOn:'2025-10-15',reviewedOn:'2026-11-23',
  source:HOLIDAY_SOURCES.schedule2026,copy:HOLIDAY_SOURCES.schedule2026Copy,
  evidenceAccess:'Dates and footnotes checked against a reproduced copy of the Tax Authority notice.'},
 2027:{rows:schedule2027,publishedOn:'2026-10-13',reviewedOn:'2026-11-09',
  source:HOLIDAY_SOURCES.schedule2027,copy:'https://www.gov.il/en/pages/pa131026-1',
  evidenceAccess:'Official Hebrew and English notice text retrieved through the search index; direct Hebrew-page retrieval returned 403.'},
};
export const SCHEDULE_REASONS = Object.freeze({4:'Weekly-rest-day direction / Sha’am Monday adjustment',5:'Statutory holiday provisions cited by the notice',6:'Number of available business days',7:'Adjustment following professional-bureau comments'});
export function publishedReporting({year, month, reportType}={}) {
 if (![2026,2027].includes(year)) throw new RangeError('Choose a 2026 or 2027 schedule.');
 if (!Number.isInteger(month)||month<1||month>12) throw new RangeError('Choose a reporting month.');
 if (!['advance','withholding'].includes(reportType)) throw new RangeError('Choose periodic income-tax advances or withholding.');
 const {rows, ...notice} = publishedSchedules[year];
 const row = rows[month-1], index = reportType==='advance'?0:1, footnotes = row[index+2];
 const extension = year===2026 && month===2 ? {
  date:'2026-03-26', publishedOn:'2026-03-05', source:HOLIDAY_SOURCES.februaryExtension2026,
  scope:'February monthly reports and January–February bimonthly reports, for both withholding and advances.',
 } : null;
 const relief = year===2026 && month===2 ? {
  through:'2026-04-20', publishedOn:'2026-03-23', source:HOLIDAY_SOURCES.februaryRelief2026,
  scope:'Late filing and payment penalties were waived under the notice. Interest and indexation continued through payment.',
 } : year===2026 && month===3 && reportType==='advance' ? {
  through:'2026-04-29', publishedOn:'2026-04-27', source:HOLIDAY_SOURCES.marchRelief2026,
  scope:'The advance report received relief from penalties, interest and indexation under the notice. For reports filed after the relief date, interest and indexation ran from 27 April.',
 } : null;
 return {
  kind:'published-schedule', reportingPeriod:`${year}-${String(month).padStart(2,'0')}`, reportType,
  ordinaryDate:iso(Date.UTC(year,month,index===0?15:16)), publishedDate:row[index], footnotes,
  reasons:footnotes?footnotes.split('+').map(n=>({number:Number(n),text:SCHEDULE_REASONS[n]})):[],
  ...notice, extension, relief, laterDirectionsCheckedThrough:null,
  operativePersonalDeadline:null, filesAnything:false, paysAnything:false,
 };
}

export function publishedReporting2027(p={}) {
 return publishedReporting({...p,year:2027});
}
export function holidayReportingCSV(result) {
 const rows=[['MAS reporting-calendar trace','Reference / published notice; check current applicable directions'],['Actual personal deadline','Not determined']];
 const walk=(v,k)=>{if(v&&typeof v==='object')for(const[a,b]of Object.entries(v))walk(b,k?k+'.'+a:a);else rows.push([k,v===null?'Not determined':v]);};walk(result,'result');
 return '\uFEFF'+rows.map(row=>row.map(v=>{let s=String(v??'');if(typeof v!=='number'&&/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(',')).join('\r\n');
}
