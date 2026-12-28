import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {combinedImmigrantCredit,monthIndex,immigrantCredit,dischargedCredit,periodCredits} from '../dist/period-credits.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {findForms} from '../dist/planning.mjs';
const presence=()=>Array(12).fill(true),oleh={year:2025,arrivalMonth:'2022-09',presence:presence(),exclusions:[],eligibilityVerified:true,historyVerified:true},service={year:2025,releaseMonth:'2022-08',tier:2,eligibilityVerified:true,tierVerified:true};
test('Section 35(b) uses five times the two credits and excludes the income and credits at equality',()=>{
 const data={year:2025,immigrantPointMonths:12,section38Points:1.75,spouseIncome:39930,recordsVerified:true};
 const exact=combinedImmigrantCredit(data);
 assert.deepEqual([exact.section35Credit,exact.section38Credit,exact.threshold],[2904,5082,39930]);
 assert.equal(exact.exclude,true);
 assert.equal(exact.jointIncomeComponent,0);
 assert.equal(exact.jointCreditComponent,0);
 const over=combinedImmigrantCredit({...data,spouseIncome:39930.01});
 assert.equal(over.jointIncomeComponent,39930.01);
 assert.equal(over.jointCreditComponent,7986);
 assert.equal(combinedImmigrantCredit({...data,section38Points:0}).threshold,14520);
 assert.throws(()=>combinedImmigrantCredit({...data,recordsVerified:false}),/Verify the joint assessment/);
 assert.throws(()=>combinedImmigrantCredit({...data,immigrantPointMonths:1.5}),/whole number/);
});
test('2024 guide example and arrival stages use the documented 2024 point value',()=>{
 const r=periodCredits({year:2024,discharged:{...service,releaseMonth:'2021-08'},immigrant:oleh,scopeVerified:true});
 assert.equal(r.discharged.lastClockMonth,'2024-08');
 assert.deepEqual(r.discharged.months.map(m=>m.monthlyPoints),[2,2,2,2,2,2,2,2,0,0,0,0]);
 assert.equal(r.discharged.nominalCredit,3872);
 assert.equal(r.immigrant.pointMonths,36);
 assert.equal(r.immigrant.nominalCredit,8712);
 assert.equal(r.nominalCredit,12584);

});
test('2024 salary comparison uses the official bands and keeps withholding separate',()=>{
 const {comparison:c}=periodCredits({year:2024,discharged:{...service,releaseMonth:'2021-08'},scopeVerified:true,
  annualSalary:{income:216000,otherAnnualPoints:2.25,otherCredits:0,withheld:25000,scopeVerified:true}});
 assert.equal(c.taxBeforeCredits,35034);
 assert.equal(c.beforePeriod,28500);
 assert.equal(c.creditUsed,3872);
 assert.equal(c.afterPeriod,24628);
 assert.equal(c.balance,372);
});
test('additional tax is shown separately and ambiguous credit use leaves the balance pending',()=>{
 const p={year:2024,discharged:{...service,releaseMonth:'2021-08'},scopeVerified:true};
 const input={income:731560,otherAnnualPoints:0,otherCredits:0,withheld:0,scopeVerified:true};
 const clean=periodCredits({...p,annualSalary:input}).comparison;
 assert.equal(clean.additionalTax,300);
 assert.equal(clean.reviewPending,false);
 assert.equal(clean.beforePeriod-clean.afterPeriod,3872);
 const overlap=periodCredits({...p,annualSalary:{...input,otherCredits:clean.taxBeforeCredits-clean.additionalTax-100}}).comparison;
 assert.equal(overlap.beforePeriod,400);
 assert.equal(overlap.creditUsed,100);
 assert.equal(overlap.reviewPending,true);
 assert.equal(overlap.afterPeriod,null);
 assert.equal(overlap.balance,null);
});
test('Official guide discharge example counts eight selected-year months; shekel arithmetic is independently derived',()=>{const r=dischargedCredit(service);assert.equal(r.startMonth,'2022-09');assert.equal(r.lastClockMonth,'2025-08');assert.equal(r.rows.length,36);assert.deepEqual(r.months.map(v=>v.monthlyPoints),[2,2,2,2,2,2,2,2,0,0,0,0]);assert.equal(r.pointMonths,16);assert.equal(r.annualPoints,4/3);assert.equal(r.nominalCredit,3872);assert.equal(dischargedCredit({...service,year:2026}).nominalCredit,0);});
test('Discharge month excluded; December and expiry boundaries are consecutive and inclusive',()=>{for(const[tier,expected]of [[1,2904],[2,5808]]){assert.equal(dischargedCredit({...service,releaseMonth:'2025-12',tier}).nominalCredit,0);assert.equal(dischargedCredit({...service,releaseMonth:'2025-12',year:2026,tier}).nominalCredit,expected);}const feb=dischargedCredit({...service,year:2026,releaseMonth:'2026-02'});assert.equal(feb.pointMonths,20);assert.equal(feb.nominalCredit,4840);assert.equal(feb.lastClockMonth,'2029-02');assert.equal(dischargedCredit({...service,releaseMonth:'2022-11',tier:1}).nominalCredit,2662);});
test('Published Knesset modern-stage table totals 54 months, 102 monthly units, 8.5 annual equivalents',()=>{const r=immigrantCredit(oleh);assert.equal(r.rows.length,54);assert.deepEqual([1,2,3,4].map(i=>r.rows.filter(v=>v.stage===i).length),[12,18,12,12]);assert.deepEqual([1,2,3,4].map(i=>r.rows.filter(v=>v.stage===i).reduce((s,v)=>s+v.monthlyPoints*242,0)),[2904,13068,5808,2904]);assert.equal(r.rows.reduce((s,v)=>s+v.monthlyPoints,0),102);assert.equal(102/12,8.5);assert.equal(102*242,24684);});
test('Constructed September 2022 immigrant calendar changes stages within a tax year',()=>{const r=immigrantCredit(oleh);assert.deepEqual(r.months.map(v=>v.monthlyPoints),[3,3,2,2,2,2,2,2,2,2,2,2]);assert.equal(r.pointMonths,26);assert.equal(r.annualPoints,13/6);assert.equal(r.nominalCredit,6292);const next=immigrantCredit({...oleh,year:2026});assert.deepEqual(next.months.map(v=>v.monthlyPoints),[2,2,1,1,1,1,1,1,1,1,1,1]);assert.equal(next.nominalCredit,3388);assert.equal(next.lastClockMonth,'2027-02');});
test('Arrival month included; 2021/2022 cohort boundary preserves older 42-month schedule',()=>{const old=immigrantCredit({...oleh,arrivalMonth:'2021-09'});assert.equal(old.clockLength,42);assert.equal(old.lastClockMonth,'2025-02');assert.equal(old.nominalCredit,484);const dec=immigrantCredit({...oleh,arrivalMonth:'2021-12'});assert.equal(dec.nominalCredit,1210);const now=immigrantCredit({...oleh,arrivalMonth:'2025-12'});assert.equal(now.pointMonths,1);assert.equal(now.months[11].clockMonth,1);assert.equal(now.nominalCredit,242);assert.equal(immigrantCredit({...oleh,arrivalMonth:'2022-01'}).clockLength,54);});
test('Presence controls credit without silently pausing or extending the clock',()=>{const p=presence();p[0]=false;const r=immigrantCredit({...oleh,presence:p});assert.equal(r.pointMonths,23);assert.equal(r.nominalCredit,5566);assert.equal(r.months[0].clockMonth,29);assert.equal(r.months[0].status,'clock-consumed-no-presence-credit');assert.equal(r.lastClockMonth,'2027-02');assert.equal(immigrantCredit({...oleh,presence:Array(12).fill(false)}).nominalCredit,0);});
test('Verified requested exclusions preserve counted months, do not consume a stage and do not duplicate credit',()=>{const r=immigrantCredit({...oleh,exclusions:[{start:'2024-01',end:'2024-06',kind:'absence',verified:true}]});assert.equal(r.rows.length,60);assert.equal(r.lastClockMonth,'2027-08');assert.equal(r.pointMonths,32);assert.equal(r.nominalCredit,7744);assert.equal(r.rows.filter(v=>v.clockMonth===null).length,6);const selected=immigrantCredit({...oleh,exclusions:[{start:'2025-01',end:'2025-06',kind:'postsecondary-study',verified:true}]});assert.deepEqual(selected.months.slice(0,6).map(v=>v.monthlyPoints),[0,0,0,0,0,0]);assert.equal(selected.months[6].clockMonth,29);assert.equal(selected.pointMonths,14);assert.equal(selected.nominalCredit,3388);});
test('Exclusion after clock exhaustion does not revive old entitlement; long study pause is not incorrectly capped by absence rule',()=>{const expired=immigrantCredit({...oleh,arrivalMonth:'2020-01',exclusions:[{start:'2024-01',end:'2024-12',kind:'regular-service',verified:true}]});assert.equal(expired.lastClockMonth,'2023-06');assert.equal(expired.nominalCredit,0);assert.equal(expired.rows.length,42);const long=immigrantCredit({...oleh,exclusions:[{start:'2023-01',end:'2027-12',kind:'postsecondary-study',verified:true}]});assert.equal(long.rows.filter(v=>v.clockMonth===null).length,60);assert.equal(long.lastClockMonth,'2032-02');});
test('Exclusions reject overlap, reversed/out-of-scope months and unverified categories',()=>{const row={start:'2024-01',end:'2024-06',kind:'absence',verified:true};for(const exclusions of [[{...row,end:'2023-12'}],[{...row,start:'2021-12'}],[{...row,verified:false}],[{...row,kind:'unemployed'}],[row,{...row,start:'2024-06',end:'2024-12'}],Array(61).fill(row)])assert.throws(()=>immigrantCredit({...oleh,exclusions}));});
test('Both independently eligible periods stack and retain separate calendars and statutory income scopes',()=>{const r=periodCredits({year:2025,immigrant:oleh,discharged:service,scopeVerified:true});assert.equal(r.pointMonths,42);assert.equal(r.annualPoints,3.5);assert.equal(r.nominalCredit,10164);assert.equal(r.immigrant.nominalCredit+r.discharged.nominalCredit,10164);assert.equal(r.completeEntitlement,false);assert.equal(r.certifiedEntitlement,null);assert.match(r.discharged.incomeScope,/personal-exertion/);assert.equal(r.unusedCarryForward,false);});
test('Annual salary comparison uses the selected-year fractions once and a combined tax floor',()=>{const r=periodCredits({year:2025,immigrant:oleh,discharged:service,scopeVerified:true,annualSalary:{income:120000,otherAnnualPoints:2.25,otherCredits:1000,withheld:9000,scopeVerified:true}});const a=r.comparison;// Independent 2025 bands: 84,120*10% + 35,880*14% =13,435.20; basic points6,534.
 assert.ok(Math.abs(a.taxBeforeCredits-13435.2)<1e-8);assert.ok(Math.abs(a.beforePeriod-5901.2)<1e-8);assert.ok(Math.abs(a.creditUsed-5901.2)<1e-8);assert.ok(Math.abs(a.unusedPeriodCredit-4262.8)<1e-8);assert.equal(a.afterPeriod,0);assert.equal(a.balance,9000);assert.equal(a.certifiedRefund,null);});
test('Annual equivalent need not be constant monthly entitlement; other credits are not secretly granted pension relief',()=>{const r=periodCredits({year:2026,discharged:{...service,releaseMonth:'2025-12'},scopeVerified:true,annualSalary:{income:216000,otherAnnualPoints:1.125,otherCredits:0,withheld:20000,scopeVerified:true}}); // Independent 2026 bands: 8,412 + 5,124 + 95,280*20% =32,592.
 assert.equal(r.comparison.taxBeforeCredits,32592);assert.equal(r.comparison.beforePeriod,29325);assert.equal(r.comparison.creditUsed,5808);assert.equal(r.comparison.afterPeriod,23517);assert.equal(r.comparison.balance,-3517);});
test('Invalid years, status records, fractions, dates and money do not become apparently certified results',()=>{for(const v of ['2025-00','2025-13','2025-1','2025-01-01','1999-12',202501])assert.throws(()=>monthIndex(v));for(const c of [{year:2027},{eligibilityVerified:1},{historyVerified:false},{presence:[]},{presence:Array(12).fill(1)},{arrivalMonth:'2026-01'}])assert.throws(()=>immigrantCredit({...oleh,...c}));for(const c of [{tier:'2'},{tier:0},{tier:1.5},{tierVerified:false},{eligibilityVerified:false},{releaseMonth:'2026-01'}])assert.throws(()=>dischargedCredit({...service,...c}));assert.throws(()=>periodCredits({year:2025,scopeVerified:true}));assert.throws(()=>periodCredits({year:2025,discharged:service,scopeVerified:false}));for(const c of [{scopeVerified:false},{income:NaN},{income:-1},{otherAnnualPoints:1000000001},{otherAnnualPoints:'2.25'},{otherCredits:Infinity},{withheld:-1}])assert.throws(()=>periodCredits({year:2025,discharged:service,scopeVerified:true,annualSalary:{income:120000,otherAnnualPoints:2.25,otherCredits:0,withheld:0,scopeVerified:true,...c}}));});
test('Month ledger preserves input immutability and whole-unit conservation across cohorts/years',()=>{for(const arrivalMonth of ['2021-12','2022-01','2022-09','2024-02','2025-12'])for(const year of [2025,2026]){const p={...oleh,arrivalMonth,year,presence:presence()},copy=structuredClone(p),r=immigrantCredit(p);assert.deepEqual(p,copy);assert.equal(r.rows.filter(v=>v.clockMonth!==null).length,r.clockLength);assert.equal(r.pointMonths,r.months.reduce((s,v)=>s+v.monthlyPoints,0));assert.equal(r.nominalCredit,r.pointMonths*242);assert.equal(r.months.length,12);}});
test('Sections 35/39A link to the explicit limited component and evidence finder uses existing official routes',()=>{for(const n of ['35','39א']){assert.equal(SECTION_GUIDES[n].status,'partial');assert.ok(SECTION_GUIDES[n].links.some(([,r])=>r==='salary/periods'));}assert.deepEqual(findForms('period-credits'),['101','106','116','135','1301']);});
test('Captured primary period sources retain exact recorded provenance',async()=>{for(const path of ['immigrant-credit','discharged-credit','period-examples']){const manifest=JSON.parse(await readFile(new URL(`../research/${path}/sources.json`,import.meta.url),'utf8'));for(const s of manifest.documents||manifest.sources){const file=s.path||s.file,b=await readFile(new URL('../'+file,import.meta.url));assert.equal(b.length,s.bytes,file);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256,file);}}});
