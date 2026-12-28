import {csv} from './exports.mjs';
export const RETIRED_GUIDE='https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf';
const amount=(v,name)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e12)throw new RangeError(name+' must be a finite amount from 0 to 1,000,000,000,000.');return v;};
const verify=(p,keys)=>{for(const k of keys)if(p[k]!==true)throw new RangeError('Verify '+k+' before calculating.');};
const year=y=>{if(![2025,2026].includes(y))throw new RangeError('Only the reviewed 2025 and 2026 years are supported.');};
export function otherPension(p={}){
 const {year:y=2026,eligibleIncome=0,otherIncome=0,recipient='retired',commutedExempt=0}=p;year(y);
 if(!['retired','survivor'].includes(recipient))throw new RangeError('Select the verified retired recipient or survivor route.');
 verify(p,['classificationVerified','eligibilityVerified','recordsVerified']);
 amount(eligibleIncome,'Eligible recurring income');amount(otherIncome,'Other pension income outside this calculation');amount(commutedExempt,'Independently established exempt-part commutation');
 const exempt=eligibleIncome*.35,taxable=eligibleIncome-exempt;
 return {kind:'other',year:y,recipient,eligibleIncome,otherIncome,exempt,taxable,commutedExempt,totalRecorded:eligibleIncome+otherIncome+commutedExempt,finalTax:null,refund:null};
}
// Foreign-country hypothetical resident tax is not necessarily tax actually withheld.
export function foreignPensionCap(p={}){
 const {year:y=2026,pension=0,israeliTax=0,hypotheticalForeignTax=0,foreignTaxPaid=0,israeliWithheld=0}=p;year(y);
 verify(p,['cohortVerified','foreignWorkVerified','section14Reviewed','taxBasesVerified']);
 for(const[k,v]of Object.entries({pension,israeliTax,hypotheticalForeignTax,foreignTaxPaid,israeliWithheld}))amount(v,k);
 if(!pension)throw new RangeError('Record the positive pension amount to which both tax calculations relate.');
 const cappedComponent=Math.min(israeliTax,hypotheticalForeignTax);
 return {kind:'foreign',year:y,pension,israeliTax,hypotheticalForeignTax,cappedComponent,capReduction:israeliTax-cappedComponent,foreignTaxPaid,israeliWithheld,foreignCredit:null,finalTax:null,refund:null};
}
const validDate=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new RangeError('Use a complete YYYY-MM-DD date.');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw new RangeError('Invalid calendar date.');return s;};
// Authority circular6/2004 exampleC excludes incomplete opening and closing tax years.
export function fullUseYears(start,end,throughYear=2025){
 validDate(start);validDate(end);if(start>end)throw new RangeError('Business use must end on or after it starts.');
 if(start<'1800-01-01'||end>throughYear+'-12-31')throw new RangeError('Business-use dates must be established dates between 1800 and the selected tax-year end.');
 const first=Number(start.slice(0,4))+(start.slice(5)==='01-01'?0:1),last=Number(end.slice(0,4))-(end.slice(5)==='12-31'?0:1);
 return {first,last,years:Math.max(0,last-first+1)};
}
export function formerBusinessRent(p={}){
 const {year:y=2025,gross=0,verifiedReductions=0,useStart,useEnd,birthDate,claimant='registered'}=p;
 if(y!==2025)throw new RangeError('The retained 2025 Form1321 and worked example are the supported year. Other years need review.');
 verify(p,['residentVerified','retirementVerified','ownershipVerified','directUseVerified','noConflictsVerified','tenantVerified','singleClaimVerified','singleAssetVerified','netBaseVerified']);
 if(!['registered','spouse'].includes(claimant))throw new RangeError('Select the claimant who personally used the asset.');
 validDate(birthDate);if(birthDate>'1948-01-01')throw new RangeError('Section 9D requires the claimant to have reached 55 by 1 January 2003. A later birth date is outside this selected relief.');
 amount(gross,'Annual rent');amount(verifiedReductions,'Verified expenses, losses and other prior relief');if(verifiedReductions>gross)throw new RangeError('Negative net income requires a separate loss review; it is not an exemption base.');
 const calendar=fullUseYears(useStart,useEnd,y),net=gross-verifiedReductions,ceiling=113160,cappedBase=Math.min(net,ceiling),years=Math.min(35,calendar.years),rate=years*.02,benefitedIncome=cappedBase*rate,exempt=benefitedIncome*.35,taxable=net-exempt;
 return {kind:'rent',year:y,claimant,useStart,useEnd,gross,verifiedReductions,net,calendar,years,rate,ceiling,cappedBase,benefitedIncome,exempt,taxable,finalTax:null,refund:null,fieldReview:'Verified personal-exertion classification and actual claimant determine fields120/220 or059. The ten-year test is separate from section9D service years.'};
}
export function retiredIncomeCSV(r){const rows=[['MAS selected retirement-income component','Not an assessment, election, foreign-credit or refund'],['Route',r.kind],['Year',r.year]];for(const[k,v]of Object.entries(r)){if(typeof v==='number'||typeof v==='string')rows.push([k,String(v)]);else if(k==='calendar')for(const[a,b]of Object.entries(v))rows.push(['calendar.'+a,String(b)]);}rows.push(['Final tax, foreign credit and refund','Not calculated'],['Authority guide',RETIRED_GUIDE],['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf'],['Scope','Verified supplied eligibility and tax bases; separate routes are not combined. No automatic salary or annual-return integration.']);return csv(rows);}
