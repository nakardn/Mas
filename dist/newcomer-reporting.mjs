// Amendment 272: the independently established residence cohort is not a flight-date guess.
export const NEWCOMER_SOURCES={law:'legal/income-tax-ordinance-btl.pdf#page=129',residence:'legal/income-tax-ordinance-btl.pdf#page=32',company:'legal/income-tax-ordinance-btl.pdf#page=130',amendment:'legal/evidence/newcomer-amendment272.pdf#page=3',application:'legal/evidence/newcomer-amendment272.pdf#page=4',circular:'legal/evidence/newcomer-circular9-2011.pdf#page=12',form150:'legal/evidence/followup-historical-form150-circular2026.pdf#page=3'};
export const NEWCOMER_ROUTES={cohort:{section:'134ב',title:'Foreign income & asset reporting'},company:{section:'135א1',title:'A demand to a managed foreign company'}};
const tri=(p,k)=>{if(!['yes','no','unknown'].includes(p[k]))throw new RangeError('Choose yes, no or unknown for '+k+'.');return p[k];};
const ref=(v,k)=>{if(v===undefined)return '';if(typeof v!=='string'||v.length>160)throw new RangeError('Use an alias/reference of at most 160 characters for '+k+'.');return v.trim();};
function date(v){if(v===''||v===undefined)return null;if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||v<'1900-01-01'||v>'2026-12-31'||!Number.isFinite(Date.parse(v+'T00:00:00Z'))||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v)throw new RangeError('Use a real date through 31 December 2026, or leave it blank.');return v;}
export function newcomerCohort(p={}){
 if(![2025,2026].includes(p.year))throw new RangeError('This reporting preparation supports 2025 and 2026.');
 if(!['first-resident','veteran-returner','ordinary-returner','unknown'].includes(p.status))throw new RangeError('Choose the actual tax-residence class or leave it unknown.');
 if(!['none','elected','unknown'].includes(p.adjustment))throw new RangeError('Record the adjustment-year election position.');
 const inputs={year:p.year,status:p.status,residenceDate:date(p.residenceDate),arrivalDate:date(p.arrivalDate),statusRecord:ref(p.statusRecord,'status'),cohortRecord:ref(p.cohortRecord,'cohort'),adjustment:p.adjustment};
 for(const k of ['statusVerified','residenceVerified','adjustmentReviewed'])inputs[k]=tri(p,k);
 let branch='unresolved',reason='Establish the tax-residence class and legal date, with the actual evidence and any adjustment-year effect.';
 if(inputs.status==='ordinary-returner'&&inputs.statusVerified==='yes'&&inputs.statusRecord){branch='outside-qualifying-class';reason='Ordinary returning-resident status alone is not the first-resident/veteran-returner class required for 134B. Its other tax benefits need separate review.';}
 else if(['first-resident','veteran-returner'].includes(inputs.status)&&inputs.statusVerified==='yes'&&inputs.statusRecord&&inputs.residenceVerified==='yes'&&inputs.cohortRecord&&inputs.residenceDate&&(inputs.adjustment==='none'||inputs.adjustmentReviewed==='yes')){
  if(inputs.residenceDate>inputs.year+'-12-31'){branch='after-selected-year';reason='The supplied residence start is after the selected return year. Establish that year’s actual residence and reporting position separately.';}
  else if(inputs.residenceDate<'2007-01-01'){branch='historical-review';reason='The selected former relief and circular concern residence beginning 2007 or later. Earlier cohorts require separate historical reconstruction.';}
  else if(inputs.residenceDate<'2026-01-01'){branch='legacy-cohort';reason='The supplied established date precedes 1 January 2026. Former 134B and 135(1)(b) can remain relevant, subject to their actual ten-year period and item-specific exclusions.';}
  else{branch='new-cohort';reason='The supplied established date is 1 January 2026 or later. Amendment 272 applies the repeal of 134B and deletion of 135(1)(b) to this cohort. This removes these reporting shields; actual filing/demand rules and substantive tax relief remain separate.';}
 }
 return {inputs,branch,reason,residenceDetermined:false,actualEligibility:null,operativeDeadline:null};
}
const limits={tax:null,exemptionAward:null,filingDuty:null,operativeDeadline:null,officialSubmission:false,compliance:null};
export function newcomerReportingPreparation(p={}){
 const cohort=newcomerCohort(p),inputs={...cohort.inputs,withinPeriod:tri(p,'withinPeriod'),ordinaryReturnReviewed:tri(p,'ordinaryReturnReviewed'),wealthDemand:tri(p,'wealthDemand')};
 if(!Array.isArray(p.rows)||!p.rows.length||p.rows.length>20)throw new RangeError('Use 1–20 distinct income/asset records.');
 const aliases=new Set(),rows=p.rows.map(x=>{
  const alias=ref(x.alias,'item');if(!alias||aliases.has(alias.toLowerCase()))throw new RangeError('Give each income/asset record a distinct alias.');aliases.add(alias.toLowerCase());
  if(!['income','wealth-asset','form150-interest'].includes(x.kind))throw new RangeError('Choose the actual report context for each item.');
  if(!['foreign','israel','mixed','unknown'].includes(x.source))throw new RangeError('Choose actual source/location or leave it unresolved.');
  const r={alias,kind:x.kind,source:x.source,sourceVerified:tri(x,'sourceVerified'),optedOut:tri(x,'optedOut'),gift97a5:tri(x,'gift97a5')};
  let branch='unresolved',reason='Establish this item’s actual source/location, report context and cohort.';
  if(r.source==='israel'&&r.sourceVerified==='yes'){branch='outside-foreign-scope';reason='Israeli-source income or an Israeli asset is outside this foreign-income/foreign-asset shield. Review its actual reporting treatment separately.';}
  else if(r.source==='mixed'){branch='split-required';reason='Split the actual foreign and Israeli portions using established sourcing/allocation rules before applying this foreign-item route. A foreign payer, account or currency does not establish foreign source.';}
  else if(r.source==='foreign'&&r.sourceVerified==='yes'){
   if(cohort.branch==='new-cohort'){branch='ordinary-reporting-review';reason=r.kind==='wealth-asset'?'The former foreign-asset exclusion in 135(1)(b) is deleted for this cohort. Review the actual 135 demand and its scope; an asset does not itself create an annual wealth declaration.':r.kind==='form150-interest'?'Circular 04/2026 calls for Form 150 when its conditions apply and an annual return is required or voluntarily filed. During the §14(a) benefit period, check the limited relief for parts ג2 and ג3.':'The former 134B foreign-income reporting shield is repealed for this cohort. Review 131, current return-exemption regulations and applicable annexes; no automatic annual-return decision follows from this worksheet.';}
   else if(cohort.branch==='legacy-cohort'){
    if(inputs.withinPeriod==='no'){branch='outside-period';reason='Your answers place the item outside the actual remaining ten-year reporting-relief period. No fresh ten-year period starts in 2026.';}
    else if(r.optedOut==='yes'||r.gift97a5==='yes'){branch='legacy-exclusion';reason='The former relief has an exclusion for opting out of 14(a) tax relief on the relevant income and for an asset received under 97(a)(5) from 1 January 2007. For assets, opting out on all or part of their income matters. Review the applicable exclusion and actual reporting route.';}
    else if(inputs.withinPeriod==='yes'&&r.optedOut==='no'&&r.gift97a5==='no'){branch='legacy-relief-candidate';reason=r.kind==='wealth-asset'?'Former 135(1)(b) foreign-asset exclusion is a candidate on the supplied facts. Check the actual demand, remaining period, asset and exclusions. This does not cancel the whole demand.':r.kind==='form150-interest'?'Circular 9/2011 section 7.2 discusses the former Form 150 foreign-asset disclosure treatment and its exclusions. Verify current form, applicable cohort and actual item; no universal Form 150 exemption is issued.':'Former 134B omission of this foreign income from a 131 return is a candidate on the supplied facts. A required return for other income can still remain due.';}
    else reason='Establish the actual remaining ten-year period, any 14(a) opt-out and the 97(a)(5) gift exclusion before treating this item as covered.';
   }else if(cohort.branch==='outside-qualifying-class'){branch='outside-qualifying-class';reason=r.kind==='form150-interest'?'For ordinary returning residents, Circular 04/2026 calls for Form 150 when its conditions and the annual-return requirement apply, including when the return is filed voluntarily. Check the limited relief for part ג2 during the §14(c) benefit period.':cohort.reason;}
   else reason=cohort.reason;
  }
  return {...r,branch,reason,reportingExemptionAward:null,taxExemptionAward:null};
 });
 return {route:'cohort',cohort,inputs,rows,candidates:rows.filter(r=>r.branch==='legacy-relief-candidate').length,reviewItems:rows.filter(r=>r.branch!=='legacy-relief-candidate').length,
  next:[inputs.ordinaryReturnReviewed==='yes'?'Keep the independent ordinary-return analysis, other-income and disclosure records.':'Review ordinary return duties/exemptions and other disclosures separately; old 134B concerns selected foreign income, not an unconditional no-return certificate.',inputs.wealthDemand==='yes'?'Keep the full actual wealth demand and its dates, person, assets and response requirements.':'A wealth declaration is a separate demand-based context. Record and review any actual 135 notice before deciding what to supply.','Keep source/location evidence, actual14/97tax-relief analysis and the applicable form version. The 2011circular is dated guidance; it does not override the 2026 cohort amendment.'],
  sources:Object.values(NEWCOMER_SOURCES),...limits};
}
export function newcomerCompanyDemand(p={}){
 const cohort=newcomerCohort(p),inputs={...cohort.inputs,company:ref(p.company,'company'),demand:ref(p.demand,'demand'),request:p.request};
 if(!['return131','information135','unknown'].includes(inputs.request))throw new RangeError('Identify the actual131return or135information request.');
 for(const k of ['companyExclusion','writtenDemand','accountingRecords','responseRoute'])inputs[k]=tri(p,k);
 const selectedMinimum=inputs.request==='return131'?90:inputs.request==='information135'?120:null;
 const selectedRule=inputs.request==='return131'?'A 131 return demand under 135A1 must not set a date before 90 days from the demand.':inputs.request==='information135'?'A 135 information demand under 135A1 must not set a date before 120 days from the demand.':'Identify which demand branch is actually used:131return and135information have different minimum periods.';
 let branch='unresolved';
 if(cohort.branch==='new-cohort'&&inputs.companyExclusion==='yes')branch=inputs.writtenDemand==='yes'&&inputs.demand?'specific-demand-review':'check-actual-demand';
 else if(cohort.branch==='legacy-cohort')branch='outside-selected-new-cohort';
 else if(inputs.companyExclusion==='no')branch='outside-selected-company-exclusion';
 const items=[{title:'Qualifying person and actual amendment cohort',recorded:cohort.branch==='new-cohort',next:cohort.reason},
  {title:'Actual company and specified residence exclusion',recorded:!!inputs.company&&inputs.companyExclusion==='yes',next:'Establish the company’s actual residence position under 1(b)(2), including the newcomer-management exclusion. Foreign incorporation alone is insufficient.'},
  {title:'Written company demand and exact branch',recorded:inputs.writtenDemand==='yes'&&!!inputs.demand&&inputs.request!=='unknown',next:selectedRule+' Keep the full actual notice and specified response date; MAS does not establish service or calculate an operative deadline.'},
  {title:'Accounting documentation',recorded:inputs.accountingRecords==='yes',next:'135A1(b) requires documentation in accordance with generally accepted accounting principles to enable the report/information. Do not substitute the manager’s personal tax exemption for company records.'},
  {title:'Actual response route and retained version',recorded:inputs.responseRoute==='yes',next:'Confirm the office, requested particulars, actual submission route and required supporting records. Retain the version supplied and official acknowledgment.'}];
 return {route:'company',cohort,inputs,branch,items,selectedMinimumDays:selectedMinimum,selectedRule,minimumAppliedToPerson:false,recordedItems:items.filter(x=>x.recorded).length,openItems:items.filter(x=>!x.recorded).length,sources:[NEWCOMER_SOURCES.company,NEWCOMER_SOURCES.amendment,NEWCOMER_SOURCES.application],...limits};
}
const safe=x=>{const s=String(x??'Not determined');return /^\s*[=+\-@\t\r]/.test(s)?"'"+s:s;};
export function newcomerReportingCSV(r){if(!r||!Object.hasOwn(NEWCOMER_ROUTES,r.route))throw new TypeError('Prepare an actual reporting route first.');const rows=[['MAS newcomer reporting preparation','No residence, exemption, final tax, filing decision, operative deadline or official submission'],['Route',NEWCOMER_ROUTES[r.route].title],['Established-date cohort comparison',r.cohort.branch],['Cohort reason',r.cohort.reason],...Object.entries(r.inputs).map(([k,v])=>['Input '+k,v]),...(r.rows??[]).map(x=>[x.alias,x.kind,x.source,x.sourceVerified,x.optedOut,x.gift97a5,x.branch,x.reason,'No tax/reporting exemption awarded']),...(r.items??[]).map(x=>[x.title,x.recorded?'recorded':'open',x.next]),...(r.next??[]).map(x=>['Next',x]),...(r.selectedRule?[['Selected statutory demand wording',r.selectedRule],['Selected minimum days only',r.selectedMinimumDays],['Minimum applied to person',false]]:[]),...Object.entries(limits).map(([k,v])=>[k,v]),...r.sources.map(x=>['Source',x]),['Checked','2026-11-09; comprehensive legal/regulatory/effective-date review pending']];return '\uFEFF'+rows.map(row=>row.map(x=>'"'+safe(x).replaceAll('"','""')+'"').join(',')).join('\r\n');}
