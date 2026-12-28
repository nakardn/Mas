import {studyCredit} from './study-credit.mjs';
// Selected components only. Eligibility/allocation must be verified outside MAS.
export const CHILD_AGES=Object.freeze(['Birth year','Turns 1–2','Turns 3','Turns 4–5','Turns 6–17','Turns 18']);
export const CHILD_TABLE=Object.freeze([[2.5,2.5],[4.5,4.5],[3.5,3.5],[2.5,2.5],[2,1],[.5,0]].map(Object.freeze));
export const POINT_VALUE=242;
const CREDIT_POINTS_YEARS=Object.freeze([2024,2025,2026]);
function integer(value,name,min,max){if(!Number.isInteger(value)||value<min||value>max)throw new RangeError(`${name} must be a whole number from ${min} to ${max}`);}
function currentChildPoints(age){
 const row=age===0?0:age<=2?1:age===3?2:age<=5?3:age<=17?4:5;
 return age<=18?CHILD_TABLE[row]:[0,0];
}
export function compareChildCreditSchedules(age){
 integer(age,'Age reached during the tax year',0,19);
 const current=currentChildPoints(age);
 const historical=age===0?[1.5,1.5]:age<=5?[2.5,2.5]:age>=13&&age<=17?[1,0]:current;
 return {historical,current,difference:current.map((points,column)=>points-historical[column])};
}
export function childPoints({year,birthYear,allocation,election='none',motherElectionVerified=false}){
 if(!CREDIT_POINTS_YEARS.includes(year))throw new RangeError('Child table supports 2024 through 2026');
 integer(birthYear,'Birth year',1900,year);const age=year-birthYear;
 if(!['column1','column2','both'].includes(allocation))throw new RangeError('Verify the statutory child-credit allocation first');
 if(!['none','defer','receive'].includes(election))throw new RangeError('Unknown birth-year election');
 const [first,second]=currentChildPoints(age);
 const ordinary=allocation==='column1'?first:allocation==='column2'?second:first+second;
 let adjustment=0;
 if(election!=='none'){
  if(motherElectionVerified!==true)throw new RangeError('Verify the mother’s election and its prior-year record');
  if(election==='defer'){if(age!==0)throw new RangeError('A point can be deferred only from the birth year');adjustment=-1;}
  if(election==='receive'){if(age!==1)throw new RangeError('A previously deferred point belongs only to the year after birth');adjustment=1;}
 }
 return {year,birthYear,age,allocation,election,ordinary,adjustment,points:ordinary+adjustment};
}
export function combatantPoints({year,days,certificateVerified=false}){
 if(year!==2026)throw new RangeError('This reserve component supports tax year 2026, using 2025 service');
 integer(days,'Certified qualifying days',0,365);
 if(certificateVerified!==true)throw new RangeError('Verify the IDF section 39B eligibility certificate');
 return {year,serviceYear:year-1,days,points:reservePointsBySchedule(days,'temporary')};
}
export function reservePointsBySchedule(days,schedule){
 integer(days,'Qualifying service days',0,366);
 if(schedule==='ordinary')return days<20?0:Math.min(4,.75+Math.floor((days-20)/5)*.25);
 if(schedule!=='temporary')throw new RangeError('Unknown reserve-credit schedule');
 return days<30?0:days<40?.5:days<50?.75:Math.min(4,1+Math.floor((days-50)/5)*.25);
}
export function selectedPoints({year=2026,base=2.25,children=[],reserve=null,study=null,scopeVerified=false}){
 if(!CREDIT_POINTS_YEARS.includes(year))throw new RangeError('Supported years: 2024 through 2026');
 if(![2.25,2.75].includes(base))throw new RangeError('Select the verified full-year basic resident profile');
 if(scopeVerified!==true)throw new RangeError('Confirm the selected components and full-year scope');
 if(!Array.isArray(children)||children.length>20)throw new RangeError('Use at most twenty child rows');
 const rows=children.map(c=>childPoints({...c,year})),childTotal=rows.reduce((s,c)=>s+c.points,0),service=reserve?combatantPoints({...reserve,year}):null;
 const studies=study?studyCredit({...study,year}):null;
 const total=base+childTotal+(service?.points??0)+(studies?.points??0);
 return {year,base,children:rows,childTotal,reserve:service,reservePoints:service?.points??0,study:studies,studyPoints:studies?.points??0,total,monthlyMaximum:total*POINT_VALUE,annualMaximum:total*POINT_VALUE*12,completeEntitlement:false};
}
export function pointNotes(p){return ['MAS · selected credit-point components',`Tax year: ${p.year}`,`Basic resident components: ${p.base}`, ...p.children.map((c,i)=>`Child row ${i+1}: born ${c.birthYear}; turns ${c.age}; ${c.allocation}; ordinary ${c.ordinary}; election ${c.election}; adjustment ${c.adjustment}; points ${c.points}`),`Child components: ${p.childTotal}`,p.reserve?`Combatant reserve: ${p.reserve.days} certified qualifying days in ${p.reserve.serviceYear}; ${p.reservePoints} points`:'Combatant reserve component: not included',...(p.study?p.study.phases.map(c=>`Study: ${c.title}; completed ${c.completionYear}; start ${c.startYear}; ${c.calendar.map(v=>v.year+': '+v.points).join('; ')}; selected-year points ${c.points}${p.year===2025&&c.filingCode2025&&c.points?`; 2025 return code ${c.filingCode2025}`:''}`):['Study component: not included']),`Selected total: ${p.total} points`,`Nominal maximum: ILS ${p.monthlyMaximum.toFixed(2)} per month / ILS ${p.annualMaximum.toFixed(2)} for the year`,'Selected components only, not a determination of complete entitlement. Actual relief is limited by the applicable income tax.','Extra family/maintenance, disability, earlier/mixed or uncoordinated study, immigrant, discharged-service, locality and other relief are excluded. Verify allocations, elections, full-year residence and evidence.','Birth-year election requires the mother’s verified choice; receipt next year requires a point actually deferred.','Study calendars require verified awards/certificates, actual completion/study-year counts and prior-use/election coordination. No unused point carry-forward or refund is inferred. Form 119 revision 11.2024; https://www.gov.il/en/service/itc119', 'This preparation worksheet files nothing. Do not claim the same points twice or independently at multiple payers without the applicable coordination.','Law: sections 33A, 34, 36, 36A, 39B, 40, 40C–40E, 41, 66.',...(p.year===2024?['Tax Authority 2024 annual guide, PDF pages 63–64 and 66–68: https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2024.pdf#page=64']:['Official tables: https://www.gov.il/BlobFolder/policy/inst-07-2025/he/IncomeTax_inst-07-2025.pdf']),...(p.reserve?['https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info161225-1/he/IncomeTax_employers-info161225-1.pdf']:[])].join('\r\n');}
