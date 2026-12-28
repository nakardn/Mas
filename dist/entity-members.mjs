export const ENTITY_ROUTES={
 partnership:{title:'Ordinary business partnership',section:'63',framework:'Taxable partnership income → each partner’s entitlement',who:'Each partner includes their established income share in their return. The head-partner report and partnership details are separate supporting duties.',evidence:['Actual joint business/profession and ordinary tax treatment; check special listed/limited-partnership orders or directions.','Verified taxable income, income sources, full-year profit-entitlement shares and any partner changes. Investment shares and cash drawings are separate records.','Head-partner responsibility, partnership agreement and the current Form 1504 / annual-return instructions.'],next:'Prepare the partnership details alongside each partner’s own annual return. The official service says each partner attaches Form 1504 annually; the 2025 annual guide also allows the stated annual-return Annex A, Part B alternative, and the ordinance has a head-partner report-on-demand provision. Verify the actual applicable instructions.',forms:'partnership'},
 cooperative:{title:'Cooperative kibbutz',section:'55',framework:'Kibbutz income and family calculation → coordinated member evidence',who:'The kibbutz framework covers the described income and members. Income not transferred by a member is separately assessed with no reuse of tax attributes already used by the kibbutz.',evidence:['Actual classification, bylaws, year-end membership and any separate income not transferred/reported through the kibbutz.','Living-support valuation, relevant family composition, qualifying-work records and any section 57 separate-calculation claim.','Actual Form 1443 income/tax allocation and reporting stage. For a section 58A study-fund deduction, keep the eligible member count, actual deposits and verified ceiling for the tax year.'],next:'Use the correct kibbutz/member records and official annual guide. No second basic points or lower bands should be claimed merely by rerunning a salary preset.',forms:'cooperative'},
 'renewing-60a':{title:'Renewing kibbutz · §60A',section:'60א',framework:'Each member’s grossed-up budget + equal share of the remainder',who:'The kibbutz calculation preserves income sources/rates. Member books and return duties, unreported income and incomplete declarations have separate rules.',evidence:['Actual section 54 classification, member status, economic independence/leave and applicable framework.','Budgets, benefits, lawful tax/insurance gross-up, taxable remainder and source-by-source member information.','Actual 1229/1229A, Form 1443 evidence, member disclosures and corrections after the kibbutz assessment.'],next:'Keep included income and budget transfers from being counted twice. Missing information can trigger specific maximum-rate consequences; MAS does not calculate those consequences.',forms:'cooperative'},
 'renewing-60b':{title:'Elected renewing kibbutz · §60B',section:'60ב',framework:'Member income separately · kibbutz asset income coordinated',who:'The elected route separates the defined member income from kibbutz asset income, with coordinated unused personal attributes and source/rate information.',evidence:['Actual general-meeting decision, written majority consent and notification; the text prevents withdrawal after notification.','Member income, work/service payments and certified qualifying mutual-guarantee contributions; verify the claim route.','Kibbutz asset-income allocations, member information, current 1229B / Form 1443 instructions and later corrections.'],next:'Do not infer this route from an individual preference. Check the actual election and year-specific forms; the service-page introduction has inconsistent 1229 labels, while the captured 1229 form explicitly says 60A.',forms:'cooperative'},
 agricultural:{title:'Agricultural cooperative claiming partnership treatment',section:'62',framework:'Verified association claim → member entitlement shares',who:'The section permits the stated agricultural-cooperative treatment for the claimed tax year only when its classification, decision, consent and return conditions are satisfied.',evidence:['Qualifying statutory classification and the actual relevant tax year.','General-meeting decision under the bylaws and written consent of most members.','The annual return’s actual claim and member names, addresses and taxable-income entitlement shares; retain sensitive records outside MAS.'],next:'Verify the section 62 claim before applying partnership treatment. This annual claim differs from the non-withdrawable section 60B election.',forms:'cooperative'}
};
const money=(v,label)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(label+' must be a finite nonnegative amount up to 1,000,000,000.');return v;};
export function kibbutzFundMemberCheck({ageAtYearEnd,section54Member,regularWork,otherFundContributions,qualifyingPayment}) {
 if(!Number.isInteger(ageAtYearEnd)||ageAtYearEnd<0||ageAtYearEnd>130||
    ![section54Member,regularWork,otherFundContributions,qualifyingPayment].every(value=>typeof value==='boolean'))return null;
 const reasons=[];
 if(!section54Member)reasons.push('The person does not meet the §54 membership definition.');
 if(ageAtYearEnd<21||ageAtYearEnd>=70)reasons.push('The person must have reached age 21 and still be under 70 at the end of the tax year.');
 if(!regularWork)reasons.push('The person must work regularly for the kibbutz or on its behalf.');
 if(otherFundContributions)reasons.push('The person received additional study fund contributions.');
 if(!qualifyingPayment)reasons.push('The kibbutz must have paid into a qualifying fund held in the member’s name.');
 return {included:reasons.length===0,reasons};
}
export const KIBBUTZ_FUND_YEARS = Object.freeze([1996,1997,1998,...Array.from({length:11},(_,index)=>2017+index)]);
export const KIBBUTZ_FUND_ORIGINAL = './legal/evidence/followup-historical-kibbutz-study-fund-1996.pdf';
const kibbutzFundOriginalGazette = 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/justice2015-21-0284/he/%D7%A1%D7%A4%D7%A8%20%D7%97%D7%95%D7%A7%D7%99%D7%9D%20-%20%D7%AA%D7%99%D7%A7%D7%95%D7%9F%20108.pdf#page=7';

export function kibbutzFundRates(year){
 if(!KIBBUTZ_FUND_YEARS.includes(year))throw new RangeError('Choose 1996–1998 or 2017–2027.');
 if(year===1996)return {threshold:0.8,cap:1.5};
 if(year===1997)return {threshold:1.7,cap:3};
 return {threshold:2.5,cap:4.5};
}

export function kibbutzFundCeilingReference(year) {
 if(!Number.isInteger(year)||year<2023||year>2027)return null;
 const baseYear=year===2023?2023:2024;
 return {
  amount:baseYear===2023?283905:293397,
  baseYear,
  evidence:`MAS statutory estimate for ${year}, using the common indexation and rounding rules and the Tax Authority’s ${baseYear} §17(5א) table.`,
  payroll:baseYear===2023
   ? './legal/evidence/followup-historical-payroll2023-limits.pdf#page=8'
   : './legal/evidence/followup-historical-kibbutz-study-payroll-2024.pdf#page=11',
 };
}

export function kibbutzStudyFundDeduction({year=2025,income,memberCeiling,eligibleMembers,payments,scopeVerified}) {
 const rates=kibbutzFundRates(year);
 if(scopeVerified!==true)throw new RangeError('Check the ceiling source, member count and payments for the same tax year.');
 money(income,'Taxable income before the deduction');
 money(memberCeiling,'Verified annual ceiling per member');
 money(payments,'Qualifying fund payments');
 if(memberCeiling===0||!Number.isSafeInteger(eligibleMembers)||eligibleMembers<0)
  throw new RangeError('Enter a positive annual ceiling and a nonnegative whole member count.');
 const combinedCeiling=memberCeiling*eligibleMembers;
 if(combinedCeiling>Number.MAX_SAFE_INTEGER)throw new RangeError('The combined ceiling is outside the supported range.');
 const qualifyingIncome=Math.min(income,combinedCeiling);
 const excludedPayments=qualifyingIncome*(rates.threshold*10)/1000;
 const deductionCeiling=qualifyingIncome*(rates.cap*10)/1000;
 const deduction=Math.min(deductionCeiling,Math.max(0,payments-excludedPayments));
 return {combinedCeiling,qualifyingIncome,excludedPayments,deductionCeiling,deduction};
}
export function kibbutzStudyFundRecord({year,ceilingEvidence,...inputs}) {
 const rates=kibbutzFundRates(year);
 if(typeof ceilingEvidence!=='string'||!ceilingEvidence.trim()||ceilingEvidence.trim().length>240)
  throw new RangeError('Record the source and year of the section 58A ceiling, using up to 240 characters.');
 const result=kibbutzStudyFundDeduction({...inputs,year});
 const thresholdPortion=Math.min(inputs.payments,result.excludedPayments);
 const aboveCapPortion=Math.max(0,inputs.payments-thresholdPortion-result.deduction);
 const reference=kibbutzFundCeilingReference(year);
 const ceilingSource=ceilingEvidence.trim();
 const statutoryEstimate=reference?.evidence===ceilingSource&&reference.amount===inputs.memberCeiling;
 return {year,rates,ceilingEvidence:ceilingSource,statutoryEstimate,inputs:{income:inputs.income,memberCeiling:inputs.memberCeiling,eligibleMembers:inputs.eligibleMembers,payments:inputs.payments},result,thresholdPortion,aboveCapPortion,notDeducted:inputs.payments-result.deduction};
}
export function kibbutzStudyFundRows(record) {
 const {year,rates,ceilingEvidence,inputs:i,result:r}=record;
 return [
  ['MAS · collective-kibbutz study-fund deduction · section 58A',String(year)],
  ['Status',year>=2026?year+' preparation only. Reconcile annual records after year end.':year+' calculation component from the entered annual records.'],
  ['Ceiling source',record.statutoryEstimate?ceilingEvidence:'Source record: '+ceilingEvidence],
  ['Taxable income before this deduction (ILS)',String(i.income)],
  ['Annual section 58A ceiling per member used (ILS)',String(i.memberCeiling)],
  ['Eligible funded members',String(i.eligibleMembers)],
  ['Qualifying contributions actually paid (ILS)',String(i.payments)],
  ['Combined member ceiling (ILS)',String(r.combinedCeiling)],
  ['Qualifying income · lower of income and combined ceiling (ILS)',String(r.qualifyingIncome)],
  [rates.threshold+'% threshold (ILS)',String(r.excludedPayments)],
  [rates.cap+'% deduction ceiling (ILS)',String(r.deductionCeiling)],
  ['Contributions within the threshold (ILS)',String(record.thresholdPortion)],
  ['Deduction component (ILS)',String(r.deduction)],
  ['Contributions above the deduction cap (ILS)',String(record.aboveCapPortion)],
  ['Total contributions not deducted in this component (ILS)',String(record.notDeducted)],
  ['Limit','A deduction reduces taxable income; it is not tax saved, an approved claim, a refund, or a conclusion about withdrawal taxation. No automatic carry-forward is calculated.'],
  ['Ceiling limit',record.statutoryEstimate?'Derived from the shared statutory base, indexation and rounding. Confirm the annual section 58A amount for filing.':'MAS has not verified the annual section 58A ceiling entered from your own records.'],
  ['Ordinance · section 58A(a)–(c)','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=50'],
  ...(year<=1998?[['Original transition rates · Gazette 1554',kibbutzFundOriginalGazette]]:[]),
  ['Tax Authority · historical circular 6/2003 · section 2.5','https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-6-2003/he/Policy_IncomeTaxInst_hoz6-2003.pdf#page=15']
 ];
}
const shareUnits=v=>{if(typeof v!=='number'||!Number.isFinite(v)||v<=0||v>100||!/^\d+(?:\.\d{1,6})?$/.test(String(v)))throw new RangeError('Each profit-entitlement share must be above zero, at most 100%, with at most six decimal places.');const [whole,part='']=String(v).split('.');return Number(whole)*1e6+Number(part.padEnd(6,'0'));};
export function partnershipComponent({year=2026,income=0,partners=[],scopeVerified=false}={}){
 if(year!==2026)throw new RangeError('This preparation worksheet supports tax year 2026 only.');
 if(scopeVerified!==true)throw new RangeError('Independently verify ordinary partnership treatment, the taxable-income component and the fixed full-year entitlement shares.');
 money(income,'Verified taxable business-income component');
 if(!Array.isArray(partners)||partners.length<2||partners.length>10)throw new RangeError('Use two to ten anonymous partner rows in this limited worksheet; this is not a legal limit on partnership membership.');
 const parsed=partners.map((p,i)=>{if(!p||typeof p!=='object')throw new RangeError('Each partner needs a share and cash-drawings record.');return {partner:i+1,shareUnits:shareUnits(p.share),cashDrawings:money(p.cashDrawings,'Partner cash drawings')};});
 if(parsed.reduce((t,p)=>t+p.shareUnits,0)!==100e6)throw new RangeError('Profit-entitlement shares must total exactly 100%. MAS does not normalize or replace them with equal shares.');
 const rows=parsed.map(p=>({partner:p.partner,share:p.shareUnits/1e6,incomeComponent:income*(p.shareUnits/100e6),cashDrawings:p.cashDrawings})),allocated=rows.reduce((t,r)=>t+r.incomeComponent,0),cashDrawings=rows.reduce((t,r)=>t+r.cashDrawings,0);
 if(cashDrawings>1e9)throw new RangeError('Combined cash drawings must not exceed 1,000,000,000 in this worksheet.');
 return {year,income,rows,allocated,cashDrawings,arithmeticResidual:income-allocated,eligibilityDetermined:false,finalTax:null,refund:null};
}
