const directFilingCodes={directFirst:1,directDoctoral:4};
export const STUDY_KINDS={bachelor:'First academic degree',master:'Second academic degree',medicine:'Medicine or dentistry doctorate',directFirst:'Direct doctorate · first-degree stage',directDoctoral:'Direct doctorate · doctoral stage',professional:'Recognised professional certificate'};
const whole=(v,n,min,max)=>{if(!Number.isInteger(v)||v<min||v>max)throw new RangeError(`${n}: use a whole number from ${min} to ${max}.`);};
export function studyCredit({year=2026,claims,eligibilityVerified=false,coordinationVerified=false,mixedDirectCohortVerified=false}){
 if(![2024,2025,2026].includes(year))throw new RangeError('Study components support tax years 2024 through 2026.');
 if(eligibilityVerified!==true||coordinationVerified!==true)throw new RangeError('Verify recognised completion, residency, eligibility and all prior claims/elections.');
 if(!Array.isArray(claims)||claims.length<1||claims.length>2)throw new RangeError('Use one study route or the permitted two academic stages.');
 const kinds=claims.map(c=>c.kind);if(new Set(kinds).size!==kinds.length)throw new RangeError('A degree/certificate component may be included only once.');
 if(claims.length===2&&!([kinds.includes('bachelor'),kinds.includes('master')].every(Boolean)||[kinds.includes('directFirst'),kinds.includes('directDoctoral')].every(Boolean)))throw new RangeError('Only first/second degrees or the two verified direct-doctorate stages can be combined.');
 const phases=claims.map(c=>{if(!Object.hasOwn(STUDY_KINDS,c.kind))throw new RangeError('Choose a supported study route.');whole(c.completionYear,'Certified completion year',c.kind==='professional'?2018:2014,year);const modern=c.completionYear>=2023;
  if(!['next','following','internship'].includes(c.startRule))throw new RangeError('Choose the actual permitted start rule.');
  if(c.startRule==='following'&&modern)throw new RangeError('The free following-year election is limited to the temporary pre-2023 cohort.');
  let startYear=c.completionYear+1;
  if(c.startRule==='following')startYear++;
  if(c.startRule==='internship'){
   if(!['bachelor','master'].includes(c.kind)||c.internshipVerified!==true)throw new RangeError('Verify the statutory required-internship condition for a first/second degree.');
   whole(c.internshipStartYear,'Actual internship start year',c.completionYear,c.completionYear+1);whole(c.internshipEndYear,'Actual internship end year',c.internshipStartYear,year);startYear=c.internshipEndYear+1;
  }
  let values;
  if(c.kind==='medicine')values=modern?[1,1,1,.5,.5]:[1,.5];
  else if(c.kind==='directDoctoral')values=modern?[.5,.5]:[.5];
  else {whole(c.studyYears,'Verified eligible whole study-year count',1,50);const point=c.kind==='master'?.5:1,max=c.kind==='master'?2:3;values=Array(modern?Math.min(max,c.studyYears):1).fill(point);}
  return {kind:c.kind,title:STUDY_KINDS[c.kind],completionYear:c.completionYear,startRule:c.startRule,startYear,filingCode2025:modern?(directFilingCodes[c.kind]??null):null,cohort:modern?'2023-and-later':'temporary-pre-2023',calendar:values.map((points,i)=>({year:startYear+i,points})),points:values[year-startYear]??0};
 });
 const first=phases.find(p=>p.kind==='directFirst'),doctoral=phases.find(p=>p.kind==='directDoctoral');if(first&&doctoral&&doctoral.completionYear<first.completionYear)throw new RangeError('The doctoral-stage completion cannot precede the first-degree stage.');
 if(first&&doctoral&&first.cohort!==doctoral.cohort&&mixedDirectCohortVerified!==true)throw new RangeError('Verify which rules apply to each stage when the completions fall on opposite sides of 2023.');
 const years=[...new Set(phases.flatMap(p=>p.calendar.map(c=>c.year)))].sort((a,b)=>a-b),calendar=years.map(y=>({year:y,points:phases.reduce((sum,p)=>sum+(p.calendar.find(c=>c.year===y)?.points??0),0)}));
 return {year,phases,points:phases.reduce((sum,p)=>sum+p.points,0),calendar,monthlyNominal:phases.reduce((sum,p)=>sum+p.points,0)*242,annualNominal:phases.reduce((sum,p)=>sum+p.points,0)*2904,completeEntitlement:false,unusedPointCarryForward:false,legalDeadline:null};
}
