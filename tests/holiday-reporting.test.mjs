import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {holidayDay,holidayReportingReference as reference,publishedReporting2027 as published,publishedReporting,hasPaymentRestCalendar,statutoryRestDay,holidayReportingCSV} from '../dist/holiday-reporting.mjs';
const calc=(baseDate,extra={})=>reference({baseDate,calendar:'jewish-2025-2026',provision:'173b-report',...extra});
test('Sukkot2025 counts the whole run then Friday as weekday3',()=>{
 const r=calc('2025-10-15');assert.equal(r.restCount,5);assert.equal(r.endOfRun,'2025-10-14');assert.equal(r.referenceDate,'2025-10-19');assert.equal(r.run[0].date,'2025-10-07');assert.equal(r.count.find(x=>x.date==='2025-10-17').countedWeekday,3);assert.equal(r.count.find(x=>x.date==='2025-10-18').countedWeekday,null);
});
test('Passover2025 triggers at exactly3 and follows rest days beyond original date',()=>{
 const r=calc('2025-04-15');assert.equal(r.restCount,3);assert.equal(r.endOfRun,'2025-04-19');assert.equal(r.referenceDate,'2025-04-23');assert.equal(r.run.length,8);assert.equal(r.daysMoved,8);
});
test('Sukkot2026 merges Shabbat/festival overlaps without double counting',()=>{
 assert.deepEqual(holidayDay('2026-09-26').reasons,['Shabbat','Sukkot · first day']);const r=calc('2026-10-01');assert.equal(r.restCount,5);assert.equal(r.referenceDate,'2026-10-07');assert.equal(r.run.length,8);
});
test('Two preceding rest days do not trigger and base date itself is excluded',()=>{
 const r=calc('2026-09-15');assert.equal(r.restCount,2);assert.equal(r.triggered,false);assert.equal(r.referenceDate,r.baseDate);assert.deepEqual(r.count,[]);const x=calc('2025-09-24');assert.equal(x.preceding.at(-1).date,'2025-09-23');assert.equal(x.restCount,2);
});
test('Ordinary Friday/Sunday, festival eves and civil-service leave are not imported as Jewish rest days',()=>{
 for(const day of ['2025-10-06','2025-10-17','2025-10-19','2026-03-03','2026-03-31'])assert.equal(holidayDay(day).rest,false,day);
 assert.equal(holidayDay('2025-10-13').rest,true);assert.equal(calc('2026-04-15').triggered,false);
});
test('Distinct reporting/payment contexts share only the selected holiday arithmetic',()=>{
 const r=calc('2025-10-15',{provision:'175f-payment'});assert.equal(r.referenceDate,'2025-10-19');assert.equal(r.provision,'175f-payment');assert.equal(r.legalDeadline,null);assert.equal(r.filesAnything,false);assert.equal(r.paysAnything,false);
});
test('Unsupported dates, original contexts and faith calendars fail explicitly',()=>{
 for(const day of ['2026-02-30','2026-2-03','2027-10-15','2024-10-15','2025-01-05','2026-12-21','',null])assert.throws(()=>calc(day));
 assert.throws(()=>calc('2026-04-15',{calendar:'christian'}),/Other religious/);assert.throws(()=>calc('2026-04-15',{provision:'annual-return'}),/Choose/);assert.throws(()=>holidayDay('2028-01-01'),/2025–2027/);
});
test('Every supported day gives a conserved, ordered date trace without claiming an operative date',()=>{
 for(const year of [2025,2026,2027])for(let n=Date.UTC(year,0,6);n<=Date.UTC(year,11,20);n+=86400000){const day=new Date(n).toISOString().slice(0,10),r=calc(day,{calendar:'jewish-2025-2027'});assert.equal(r.preceding.length,5);assert.equal(r.restCount,r.preceding.filter(d=>d.rest).length);assert.equal(r.triggered,r.restCount>=3);assert.ok(r.referenceDate>=r.baseDate);assert.equal(r.legalDeadline,null);if(r.triggered){assert.equal(r.count.filter(d=>d.countedWeekday).length,4);assert.equal(r.count.at(-1).countedWeekday,4);assert.ok(r.run.every(d=>d.rest));assert.equal(r.run.at(-1).date,r.endOfRun);}}
});
test('2027 uses Chol Hamoed under §173ב while preserving the distinct payment rest-day rules',()=>{
 const scope={calendar:'jewish-2025-2027'};
 const sukkot=calc('2027-10-20',scope), passover=calc('2027-04-26',scope);
 assert.equal(sukkot.endOfRun,'2027-10-23');
 assert.equal(sukkot.referenceDate,'2027-10-27');
 assert.equal(passover.endOfRun,'2027-04-28');
 assert.equal(passover.referenceDate,'2027-05-03');
 assert.equal(holidayDay('2027-10-22').rest,true);
 assert.equal(statutoryRestDay(new Date('2027-10-22')), '');
 assert.equal(statutoryRestDay(new Date('2027-05-12')), 'Independence Day');
 assert.equal(holidayDay('2027-05-12').rest,false);
 assert.equal(hasPaymentRestCalendar('2027-10-22'),false);
});
test('2027 published dates preserve all24 income-tax cells of the official table',()=>{
 const advances=['02-15','03-18','04-15','05-24','06-17','07-15','08-16','09-15','10-28','11-15','12-15','2028-01-17'];
 const withholding=['02-16','03-18','04-19','05-24','06-17','07-19','08-16','09-16','10-28','11-16','12-16','2028-01-17'];
 for(let month=1;month<=12;month++)for(const[reportType,dates]of [['advance',advances],['withholding',withholding]]){const r=published({month,reportType}),expected=dates[month-1];assert.equal(r.publishedDate,expected.length===5?'2027-'+expected:expected);assert.equal(r.reportingPeriod,'2027-'+String(month).padStart(2,'0'));assert.equal(r.operativePersonalDeadline,null);assert.equal(r.laterDirectionsCheckedThrough,null);}
});
test('Published schedule footnotes keep statutory and administrative reasons separate',()=>{
 assert.deepEqual(published({month:9,reportType:'advance'}).reasons.map(x=>x.number),[4,5,7]);assert.deepEqual(published({month:2,reportType:'advance'}).reasons.map(x=>x.number),[7]);assert.deepEqual(published({month:1,reportType:'withholding'}).reasons,[]);assert.equal(published({month:3,reportType:'withholding'}).ordinaryDate,'2027-04-16');assert.equal(published({month:12,reportType:'advance'}).ordinaryDate,'2028-01-15');
});
test('2026 retains both original notice columns and their differing footnotes',()=>{
 const advances=['02-16','03-16','04-27','05-18','06-15','07-15','08-17','09-24','10-19','11-16','12-15','2027-01-18'];
 const withholding=['02-16','03-16','04-27','05-18','06-16','07-16','08-17','09-24','10-19','11-16','12-16','2027-01-18'];
 for(const [reportType,dates] of [['advance',advances],['withholding',withholding]]) {
  dates.forEach((day,index)=>{
   const r=publishedReporting({year:2026,month:index+1,reportType});
   assert.equal(r.publishedDate,day.length===5?'2026-'+day:day);
   assert.equal(r.operativePersonalDeadline,null);
  });
 }
 assert.equal(publishedReporting({year:2026,month:9,reportType:'advance'}).footnotes,'7');
 assert.equal(publishedReporting({year:2026,month:9,reportType:'withholding'}).footnotes,'4');
 assert.throws(()=>publishedReporting({year:2025,month:9,reportType:'advance'}),/2026 or 2027/);
});
test('The 2026 extension and relief dates preserve the report type and original schedule',()=>{
 for(const reportType of ['advance','withholding']) {
  const feb=publishedReporting({year:2026,month:2,reportType});
  assert.equal(feb.publishedDate,'2026-03-16');
  assert.equal(feb.extension.date,'2026-03-26');
  assert.equal(feb.relief.through,'2026-04-20');
  assert.match(feb.relief.scope,/continued/);
 }
 const advance=publishedReporting({year:2026,month:3,reportType:'advance'});
 const withholding=publishedReporting({year:2026,month:3,reportType:'withholding'});
 assert.equal(advance.publishedDate,'2026-04-27');
 assert.equal(advance.relief.through,'2026-04-29');
 assert.equal(advance.extension,null);
 assert.equal(withholding.relief,null);
 assert.equal(withholding.publishedDate,'2026-04-27');
});
test('No other year/report or invalid period is silently substituted into the published schedule',()=>{
 for(const month of [0,13,1.5,'1',null])assert.throws(()=>published({month,reportType:'advance'}));for(const reportType of ['annual','vat','detailed',''])assert.throws(()=>published({month:1,reportType}));
});
test('Inputs are detached and export retains actual scope and non-filing status',()=>{
 const p={baseDate:'2025-10-15',calendar:'jewish-2025-2026',provision:'173b-report'},r=reference(p);p.baseDate='2026-04-15';assert.equal(r.inputs.baseDate,'2025-10-15');const csv=holidayReportingCSV(r);assert.ok(csv.startsWith('\uFEFF'));assert.match(csv,/2025-10-19/);assert.match(csv,/Not determined/);assert.match(holidayReportingCSV({alias:'=HYPERLINK("x")'}),/'=HYPERLINK/);
});
test('Retained law/calendar evidence matches exact bytes and every comprehensive review stays pending',async()=>{
 const s=JSON.parse(await readFile('research/holiday-reporting/sources.json','utf8'));for(const f of s.files){const b=await readFile(f.path);assert.equal(b.length,f.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256);}for(const v of Object.values(s.comprehensiveReviews))assert.equal(v,'pending');assert.ok(s.indexedOfficialSources.every(x=>x.url.startsWith('https://www.gov.il/')||x.url.startsWith('https://fs.knesset.gov.il/')));
});
test('Both routes are integrated with the notice links and the earlier source link is valid',async()=>{
 const app=await readFile('dist/app.mjs','utf8'),ui=await readFile('dist/holiday-reporting-workspace.mjs','utf8'),mutual=await readFile('dist/mutual-fund-workspace.mjs','utf8');assert.match(app,/bindMutualFundWorkspace\(\);bindHolidayReportingWorkspace\(\);bindCollectionWorkspace/);assert.match(app,/#year-end\/holiday-reporting\//);assert.match(ui,/Reproduced notice/);assert.match(ui,/Other religious calendars/);assert.match(mutual,/mutual-fund-circular2003\.pdf/);assert.doesNotMatch(mutual,/mutual-fund-circular 2003/);
});
