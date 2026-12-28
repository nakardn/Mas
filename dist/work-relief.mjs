export const LOCALITY_BANDS=Object.freeze([[7,146640],[10,180000],[12,186000],[12,186600],[12,213240],[12,226560],[14,180000],[14,213240],[14,219960],[14,259920],[16,226560],[18,245400],[18,259920],[20,259920],[20,267840]].map(Object.freeze));
import {parseCalendarDate} from './service-calendar.mjs';

export const LOCALITY_BANDS_BY_YEAR=Object.freeze({
 2023:Object.freeze([[7,141840],[10,174120],[12,180000],[12,180600],[12,206400],[12,219240],[14,212880],[14,251520],[16,206400],[16,219240],[18,251520],[20,251520],[20,259080]].map(Object.freeze)),
 2024:Object.freeze([[10,180000],[12,186000],[12,186600],[12,213240],[12,226560],[14,219960],[14,259920],[16,213240],[16,226560],[18,259920],[20,259920],[20,267840],[7,146640]].map(Object.freeze)),
 2025:Object.freeze([[10,180000],[12,186000],[12,186600],[12,213240],[12,226560],[14,219960],[14,259920],[16,226560],[18,245400],[18,259920],[20,259920],[20,267840],[7,146640]].map(Object.freeze)),
 2026:LOCALITY_BANDS
});
const money=(value,label)=>{if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1e9)throw new RangeError(label+' must be a finite amount from 0 to 1,000,000,000.');return value;};
function scope(verified){if(verified!==true)throw new RangeError('Verify the stated scope and records before calculating.');}

export function historicLocalityCredit2003({route, qualifyingIncome, taxAvailable, oldAnnualCeiling, oldRate, scopeVerified}={}) {
 scope(scopeVerified);
 money(qualifyingIncome,'Eligible 2003 income');
 money(taxAvailable,'Available income tax');
 let periods;
 switch(route){
  case 'lost':
   if(!Number.isFinite(oldRate)||oldRate<=0||oldRate>100)throw new RangeError('Enter the verified 2003 rate under the former rules.');
   money(oldAnnualCeiling,'Former annual income ceiling');
   if(oldAnnualCeiling===0)throw new RangeError('Enter the verified former annual ceiling before halving.');
   periods=[{period:'January–June',income:qualifyingIncome/2,ceiling:oldAnnualCeiling/2,rate:oldRate}];
   break;
  case 'dimona':
   periods=['January–June','July–December'].map(period=>({period,income:qualifyingIncome/2,ceiling:65640,rate:20}));
   break;
  case 'netivot':
  case 'sderot':
   periods=[{period:'Full 2003 tax year',income:qualifyingIncome,ceiling:131280,rate:route==='netivot'?11:13}];
   break;
  default:throw new RangeError('Choose the verified historical route.');
 }
 const components=periods.map(p=>({...p,credit:Math.min(p.income,p.ceiling)*p.rate/100}));
 const gross=components.reduce((sum,p)=>sum+p.credit,0);
 return {components,gross,usable:Math.min(gross,taxAvailable)};
}

export function easternLocalityPayrollCorrection({employeeRefunds,withholdingDue,scopeVerified}={}){
 scope(scopeVerified);
 const amounts=[
  [employeeRefunds,'Refunds issued to employees'],
  [withholdingDue,'Current Form 102 withholding available']
 ];
 for(const [value,label] of amounts){
  money(value,label);
  if(Math.round(value*100)/100!==value)throw new RangeError(label+' must use at most two decimal places.');
 }
 const refunds=Math.round(employeeRefunds*100);
 const withholding=Math.round(withholdingDue*100);
 const offset=Math.min(refunds,withholding);
 return {offsetThisMonth:offset/100,withholdingAfterOffset:(withholding-offset)/100,residual:(refunds-offset)/100};
}
function ordinaryLocalityBand(score, year = 2026) {
 if (score < 25) return null;
 if (score < 50) return [7, year === 2023 ? 141840 : 146640];
 if (score < 60) return [10, year === 2023 ? 174120 : 180000];
 return [12, year === 2023 ? 206400 : 213240];
}
function fullYearLocalityBand2023(rate, ceiling) {
 if (rate === 20 && ceiling === 259080) return 'southern conflict-zone credit under §11(b1)';
 return null;
}

export function localityRequiresRateReview(year, name) {
 return year === 2026 && ['יושיביה', 'צאלים'].includes(name);
}

export function localityFullYearRoute(year, row) {
 if (!row) return null;
 if (year === 2023) {
  return fullYearLocalityBand2023(row.rate, row.ceiling);
 }
 if ([2024, 2025, 2026].includes(year) && row.source === `payroll${year}` && row.rate === 20 && row.ceiling === 267840) {
  return 'southern conflict-zone credit under §11(b1)';
 }
 if (year !== 2026) return null;
 if (row.source === 'eastAugust2026') return 'eastern conflict-zone credit under §11(b4)';
 if (row.name === 'נוף הגליל') return 'mixed-city credit under §11(b3)';
 if (row.name === 'אשקלון') return 'Tekuma-area credit under §11(b2)';
 return null;
}

export function localityMoveReview(year, first, residentMonths, second = null) {
 if (second) return localityFullYearRoute(year, first) ?? localityFullYearRoute(year, second);
 return residentMonths < 12 ? localityFullYearRoute(year, first) : null;
}

export function compareTekumaCredit({eligibleIncome, availableTax, ordinaryScore = null, scopeVerified} = {}) {
 scope(scopeVerified);
 money(eligibleIncome, 'Eligible annual income');
 money(availableTax, 'Available tax');
 if (ordinaryScore !== null && (!Number.isInteger(ordinaryScore) || ordinaryScore < 25 || ordinaryScore > 100)) {
  throw new RangeError('Enter a verified ordinary score from 25 to 100, or choose no ordinary credit.');
 }
 const ordinaryBand = ordinaryScore === null ? null : ordinaryLocalityBand(ordinaryScore);
 const credit = ([rate, ceiling]) => {
  const potential = Math.min(eligibleIncome, ceiling) * rate / 100;
  return {rate, ceiling, potential, used: Math.min(potential, availableTax)};
 };
 const tekuma = credit(ordinaryBand
  ? [Math.min(14, ordinaryBand[0] + 7), Math.min(180000, ordinaryBand[1] + 36000)]
  : [7, 146640]);
 return {tekuma, ordinary: ordinaryBand ? credit(ordinaryBand) : null};
}

export function mixedCityCredit({eligibleIncome, availableTax, alternativeCredit = null, fullYearVerified} = {}) {
 if (fullYearVerified !== true) throw new RangeError('Verify full-year residence in a qualifying mixed city.');
 if (alternativeCredit !== null) money(alternativeCredit, 'Verified usable alternative credit');
 const result = localityCredit({year:2026, rate:12, ceiling:226560, eligibleIncome, availableTax, scopeVerified:true});
 return {...result, alternativeCredit};
}

export function scoreLocality({socioeconomicCluster, peripheralityCluster, nearBorder} = {}) {
 for (const cluster of [socioeconomicCluster, peripheralityCluster]) {
  if (!Number.isInteger(cluster) || cluster < 1 || cluster > 10) throw new RangeError('Choose official clusters from 1 to 10.');
 }
 if (typeof nearBorder !== 'boolean') throw new TypeError('Choose the statutory border status.');
 const socioeconomic = ([100, 90, 80, 60, 30, 15][socioeconomicCluster - 1] ?? 0) * 35 / 100;
 const peripherality = ([100, 100, 80, 55, 30, 10][peripheralityCluster - 1] ?? 0) * 40 / 100;
 const border = nearBorder ? 25 : 0;
 const unrounded = socioeconomic + peripherality + border;
 const score = Math.round(unrounded);
 const band = ordinaryLocalityBand(score);
 return {socioeconomic, peripherality, border, unrounded, score, rate: band?.[0] ?? null, ceiling: band?.[1] ?? null};
}
export function eilatResidentCredit({year, eligibleIncome, availableTax, residentMonths = 12, scopeVerified} = {}) {
 if (![2023, 2024, 2025, 2026].includes(year)) throw new RangeError('Choose a tax year from 2023 through 2026.');
 scope(scopeVerified);
 if (!Number.isInteger(residentMonths) || residentMonths < 1 || residentMonths > 12) {
  throw new RangeError('Enter 1 to 12 verified qualifying months in the tax year.');
 }
 money(eligibleIncome, 'Verified annual qualifying income from the Eilat area');
 money(availableTax, 'Verified available tax on that income for the claim period');
 const ceiling = year === 2023 ? 259800 : 268560;
 const rate = 10;
 const eligibleBase = Math.min(eligibleIncome, ceiling);
 const potential = eligibleBase * rate / 100 * residentMonths / 12;
 const used = Math.min(potential, availableTax);
 return {year, ceiling, rate, eligibleBase, residentMonths, potential, availableTax, used,
  unused: potential - used, remainingTaxComponent: availableTax - used};
}
export function specialSalaryCredit({year, specialSalary, availableTax, scopeVerified, fullYearLocalityCredit = null} = {}) {
 if (![2023, 2024, 2025, 2026].includes(year)) throw new RangeError('Choose a tax year from 2023 through 2026.');
 scope(scopeVerified);
 money(specialSalary, 'Verified special salary');
 money(availableTax, 'Available tax');
 if (fullYearLocalityCredit !== null) money(fullYearLocalityCredit, 'Verified full-year locality credit');
 const rate = 5;
 const ceiling = year === 2023 ? 172560 : 178320;
 const eligibleBase = Math.min(specialSalary, ceiling);
 const potential = eligibleBase * rate / 100;
 const used = Math.min(potential, availableTax);
 return {
  year, rate, ceiling, eligibleBase, potential, availableTax, used, unused: potential - used,
  remainingTaxComponent: availableTax - used,
  fullYearLocalityCredit,
  betterOption: fullYearLocalityCredit === null ? null
   : fullYearLocalityCredit > used ? 'locality'
   : fullYearLocalityCredit < used ? 'special-salary' : 'equal',
 };
}
export function localityCredit({year=2026,rate,ceiling,eligibleIncome,availableTax,scopeVerified=false,residentMonths=12,continuousResidenceVerified=false,urbanElectionVerified=false}={}){
 if(!Number.isInteger(year)||!Object.hasOwn(LOCALITY_BANDS_BY_YEAR,year))throw new RangeError('Choose a supported locality tax year.');
 scope(scopeVerified);
 if(!LOCALITY_BANDS_BY_YEAR[year].some(([r,c])=>r===rate&&c===ceiling))throw new RangeError('Use a published locality rate and ceiling for the selected year.');
 if(!Number.isInteger(residentMonths)||residentMonths<1||residentMonths>12)throw new RangeError('Enter 1 to 12 verified qualifying months in the tax year.');
 if(year===2023&&residentMonths<12&&fullYearLocalityBand2023(rate,ceiling))throw new RangeError('This 2023 band is available here for full-year residence only.');
 if(residentMonths<12&&continuousResidenceVerified!==true)throw new RangeError('Verify at least 12 continuous months of residence before calculating a part-year credit.');
 if(year===2023&&residentMonths<12&&rate===12&&ceiling===180000&&urbanElectionVerified!==true)throw new RangeError('Confirm the 2023 urban credit election for the qualifying period before calculating.');
 money(eligibleIncome,'Eligible annual income');money(availableTax,'Available tax');
 const eligibleBase=Math.min(eligibleIncome,ceiling),fullYearPotential=eligibleBase*rate/100;
 const potential=fullYearPotential*(residentMonths/12),used=Math.min(potential,availableTax);
 return {year,rate,ceiling,eligibleIncome,eligibleBase,residentMonths,fullYearPotential,incomeAboveCeiling:eligibleIncome-eligibleBase,potential,availableTax,used,unused:potential-used,remainingTaxComponent:availableTax-used,finalTax:null,refund:null};
}
export function localityCessationCredit({year,cessationYear,priorScore,eligibleIncome,availableTax,scopeVerified=false,cessationVerified=false,fullYearsVerified=false,restoredInFollowingYear}={}){
 scope(scopeVerified);
 if(![2023,2024,2025,2026].includes(year))throw new RangeError('Choose a locality tax year from 2023 through 2026.');
 if(cessationVerified!==true||!Number.isInteger(cessationYear)||![cessationYear,cessationYear+1].includes(year))throw new RangeError('Verify the year the locality lost its eligibility. This credit covers that year and the following year.');
 if(fullYearsVerified!==true)throw new RangeError('Verify full-year residence in the year before cessation and each year for which you claim this credit.');
 if(year===cessationYear+1&&restoredInFollowingYear!==false)throw new RangeError('Verify that the locality stayed ineligible in the year after cessation. A restored locality follows its applicable current rule.');
 if(!Number.isInteger(priorScore)||priorScore<25||priorScore>100)throw new RangeError('Enter the official total score from the year before cessation, from 25 to 100.');
 const [rate,ceiling]=ordinaryLocalityBand(priorScore,year);
 const result=localityCredit({year,rate,ceiling,eligibleIncome,availableTax,scopeVerified:true});
 return {...result,cessationYear,scoreYear:cessationYear-1,priorScore};
}
export function localityMoveCredit({year=2026,eligibleIncome,availableTax,scopeVerified=false,periods,allocationVerified=false}={}){
 scope(scopeVerified);
 money(availableTax,'Available tax');
 if(allocationVerified!==true)throw new RangeError('Verify the two residence periods and assign each qualifying month only once.');
 if(!Array.isArray(periods)||periods.length!==2||periods.some(period=>!period||typeof period.localityId!=='string'||!period.localityId.trim())||periods[0].localityId===periods[1].localityId)throw new RangeError('Select two distinct eligible localities.');
 const rows=periods.map(period=>{
  const {rate,ceiling,eligibleBase,fullYearPotential,residentMonths,potential}=localityCredit({...period,year,eligibleIncome,availableTax:0,scopeVerified});
  return {localityId:period.localityId,localityName:period.localityName,rate,ceiling,eligibleBase,fullYearPotential,residentMonths,potential};
 });
 const residentMonths=rows.reduce((sum,row)=>sum+row.residentMonths,0);
 if(residentMonths>12)throw new RangeError('The verified months across the two localities cannot exceed twelve.');
 const potential=rows.reduce((sum,row)=>sum+row.potential,0),used=Math.min(potential,availableTax);
 return {year,eligibleIncome,residentMonths,periods:rows,potential,availableTax,used,unused:potential-used,remainingTaxComponent:availableTax-used,finalTax:null,refund:null};
}

export function meitarSettlementCredit({arrivalYear, year, residentMonths, continuousResidenceVerified,
 approvedPeriodCredit, availableTax, scopeVerified} = {}) {
 if (![2021, 2022].includes(arrivalYear) || !(year === 2023 || (year === 2024 && arrivalYear === 2022))) {
  throw new RangeError('The arrangement covers 2023 for 2021 arrivals and 2023–2024 for 2022 arrivals.');
 }
 if (!Number.isInteger(residentMonths) || residentMonths < 1 || residentMonths > 12) {
  throw new RangeError('Enter 1 to 12 confirmed months of residence in Meitar in the claim year.');
 }
 if (continuousResidenceVerified !== true) throw new RangeError('Confirm at least 12 consecutive months of residence in Meitar.');
 scope(scopeVerified);
 const potential = money(approvedPeriodCredit, 'Confirmed credit for those months');
 money(availableTax, 'Available tax');
 const used = Math.min(potential, availableTax);
 return {year, arrivalYear, residentMonths, potential, availableTax, used,
  unused: potential - used, remainingTaxComponent: availableTax - used};
}
const currentShiftLimits={incomeCeiling:143040,creditCeiling:12540};
export const SHIFT_EXTENSION_START = '2027-01-01';
export const SHIFT_EXTENSION_END = '2027-02-10';

export function shiftExtensionApplies(date) {
 if (!parseCalendarDate(date) || !date.startsWith('2027-')) {
  throw new RangeError('Enter a valid work date in 2027.');
 }
 return date >= SHIFT_EXTENSION_START && date <= SHIFT_EXTENSION_END;
}

const shiftLimits=new Map([
 [2022,{incomeCeiling:131520,creditCeiling:11520}],
 [2023,{incomeCeiling:138480,creditCeiling:12120}],
 [2024,currentShiftLimits],[2025,currentShiftLimits],[2026,currentShiftLimits],
]);
export function shiftCredit({year=2026,totalEmployerIncome,qualifyingShiftIncome,availableTax,scopeVerified=false}={}){
 const limits=shiftLimits.get(year);
 if(!limits)throw new RangeError('Choose a shift-credit tax year from 2022 through 2026.');
 scope(scopeVerified);
 money(totalEmployerIncome,'Total employer income');
 money(qualifyingShiftIncome,'Qualifying shift income');
 money(availableTax,'Available tax');
 if(qualifyingShiftIncome>totalEmployerIncome)throw new RangeError('The qualifying shift portion cannot exceed the total income from that employer.');
 const {incomeCeiling,creditCeiling}=limits;
 const rate=15;
 const excessEmployerIncome=Math.max(totalEmployerIncome-incomeCeiling,0);
 const eligibleBase=Math.max(qualifyingShiftIncome-excessEmployerIncome,0);
 const beforeCreditCeiling=eligibleBase*rate/100;
 const potential=Math.min(beforeCreditCeiling,creditCeiling);
 const used=Math.min(potential,availableTax);
 return {year,totalEmployerIncome,qualifyingShiftIncome,incomeCeiling,creditCeiling,rate,excessEmployerIncome,eligibleBase,excludedShiftIncome:qualifyingShiftIncome-eligibleBase,beforeCreditCeiling,creditCeilingReduction:beforeCreditCeiling-potential,potential,availableTax,used,unused:potential-used,remainingTaxComponent:availableTax-used,finalTax:null,refund:null};
}
export function normalizeLocality(value){return String(value).normalize('NFKC').replace(/[\u0591-\u05c7]/g,'').replace(/[״׳"']/g,'').replace(/[-־–]/g,' ').replace(/\s+/g,' ').trim().toLocaleLowerCase();}
export function findLocalityHistoryRow(rows, selected) {
 if (selected.code) {
  const sameCode = rows.filter(row => row.code === selected.code);
  if (sameCode.length) return sameCode.length === 1 ? sameCode[0] : null;
 }
 const name = normalizeLocality(selected.name);
 const matches = rows.filter(row => normalizeLocality(row.name) === name &&
  (!row.code || !selected.code || row.code === selected.code));
 return matches.length === 1 ? matches[0] : null;
}
export function searchLocalities(rows,query=''){const q=normalizeLocality(query);return rows.filter(r=>!q||normalizeLocality([r.name,r.code??'',r.aliases??''].join(' ')).includes(q));}
export function shiftScheduleCheck({shift, startTime, consecutiveMinutes, regularFullShift, followsPriorShift}) {
 if (shift !== 'second' && shift !== 'third') throw new RangeError('Choose the second or third shift.');
 if (!Number.isInteger(consecutiveMinutes) || consecutiveMinutes < 1 || consecutiveMinutes > 1440) {
  throw new RangeError('Enter consecutive work time as a whole number of minutes from 1 to 1,440.');
 }
 const minimumMinutes = shift === 'second' ? 420 : 360;
 const checks = [
  {label:'Full daily quota in the regular roster', met:regularFullShift === true},
  {label:`At least ${minimumMinutes / 60} consecutive hours`, met:consecutiveMinutes >= minimumMinutes},
  shift === 'second'
   ? {label:'Starts after the first shift ends', met:followsPriorShift === true}
   : {label:'Starts as the second shift ends', met:followsPriorShift === true},
 ];
 if (shift === 'second') {
  if (typeof startTime !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
   throw new RangeError('Enter a valid second-shift start time.');
  }
  checks.push({label:'Starts at 14:00 or later', met:startTime >= '14:00'});
 }
 return {checks, matchesSchedule:checks.every(check => check.met)};
}
