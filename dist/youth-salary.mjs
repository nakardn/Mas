import {BRACKETS,RULES,incomeTaxRoundedToAgorot} from './tax.mjs';

export const YOUTH_SALARY_SOURCES = {
 guide:'https://www.gov.il/he/pages/information-page-for-working-teens',
 form:'https://www.gov.il/he/service/itc101',
 insurance:'https://www.btl.gov.il/INSURANCE/RATES/Pages/%D7%9C%D7%A2%D7%95%D7%91%D7%93%D7%99%D7%9D%20%D7%A9%D7%9B%D7%99%D7%A8%D7%99%D7%9D.aspx',
 youthInsurance:'https://www.btl.gov.il/Insurance/HozrimBituah/Hozrim/%D7%A9%D7%99%D7%A0%D7%95%D7%99%20%D7%91%D7%AA%D7%A9%D7%9C%D7%95%D7%9D%20%D7%93%D7%9E%D7%99%20%D7%91%D7%99%D7%98%D7%95%D7%97%20%D7%9C%D7%90%D7%95%D7%9E%D7%99%20%D7%95%D7%93%D7%9E%D7%99%20%D7%91%D7%99%D7%98%D7%95%D7%97%20%D7%91%D7%A8%D7%99%D7%90%D7%95%D7%AA%20%D7%9C%D7%A9%D7%A0%D7%AA%202026.pdf',
 minorFilingOrder:'https://www.btl.gov.il/Laws1/03_0103_000108.pdf#page=2',
 minorFiling2024:'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/ar/generalInformation_income-tax-yearly-deductions-booklet_yearly-deductions-booklet-2024.pdf#page=14',
 minorFilingGuide2024:'./legal/evidence/followup-costs-registryguide2024.pdf#page=5',
 minorFilingGuide2025:'./legal/evidence/deposit-annual2025.pdf#page=5',
 minorFilingInstruction:'https://www.gov.il/BlobFolder/policy/inst-4-2026/he/IncomeTax_inst-4-2026.pdf',
 form5329:'https://www.gov.il/he/service/itc5329',
 cessationInstruction:'https://www.gov.il/BlobFolder/policy/8-2019-income-tax-inst-/he/Policy_IncomeTaxInst_hor-8-2019-acc.pdf',
 form2550:'https://www.gov.il/he/service/itc2550',
 form2552:'https://haimasher.com/Media/Uploads/itc2552-2019.pdf',
};

const validAmount=value=>typeof value==='number'&&value>=0&&value<=1e9&&/^\d+(?:\.\d{1,2})?$/.test(String(value));
const validMonth=month=>Number.isInteger(month)&&month>=1&&month<=12;
const employerRate = { reducedBasisPoints: 61, fullBasisPoints: 212 };
const minorFilingThresholds = {
 1987: 6000,
 1988: 8000,
 1989: 12000,
 1990: 15000,
 1991: 21000,
 1992: 23000,
 1993: 25400,
 1994: 30500,
 1995: 32020,
 1996: 35380,
 1997: 37340,
 1998: 40460,
 1999: 43700,
 2000: 44210,
 2001: 44460,
 2002: 45780,
 2003: 50417,
 2004: 55850,
 2005: 58470,
 2006: 59570,
 2007: 59900,
 2008: 65820,
 2009: 69580,
 2010: 73460,
 2011: 75600,
 2012: 77720,
 2013: 78830,
 2014: 78830,
 2015: 78800,
 2016: 78070,
 2017: 81220,
 2018: 81570,
 2019: 82360,
 2020: 82710,
 2021: 82290,
 2022: 84240,
 2023: 88750,
};
export const MINOR_FILING_YEARS = Object.freeze([2026,2025,2024,...Object.keys(minorFilingThresholds).map(Number).reverse()]);
const minorFilingGuideReferences = {
 2024:{threshold:91450,source:YOUTH_SALARY_SOURCES.minorFiling2024},
 2025:{threshold:91450,source:YOUTH_SALARY_SOURCES.minorFilingGuide2025},
};

export const MINOR_FILE_APPLICANTS = {
 'parents-together': 'Married parents living together with custody',
 'court-guardian': 'Parent whose guardianship is recorded in a court decision',
 'shared-custody': 'Parents with court-ordered joint custody',
 'surviving-parent': 'Parent applying after the other parent died',
 'appointed-after-death': 'Court-appointed guardian after a parent died',
 'estate-representative': 'Court-appointed estate representative',
 'parents-refuse': 'Parents decline to open a required file',
 'parents-file': 'Parents ask to report through their own file',
};

export function prepareMinorTaxFile({ applicant, ageAtApplication }={}) {
 const paperForm='Prepare paper Form 5329 with the minor’s details for the assessing office.';
 const courtDecision='Bring the court decision establishing legal guardianship.';
 const probate='Bring the applicable inheritance order or order giving effect to the will.';
 switch(applicant){
  case 'parents-together': {
   const identity={
    'under-16':'Bring complete copies of both parents’ identity cards.',
    'over-16':'Bring a copy of the minor’s identity card.',
    'exactly-16':'Confirm which identity documents to bring at age 16. The instruction specifies younger and older cases.',
   };
   return {page:2,paragraph:'2.2',items:[
    paperForm,'Have both parents sign. One parent can bring the signed form to the office.',
    Object.hasOwn(identity,ageAtApplication)?identity[ageAtApplication]:'Check the minor’s age when preparing the identity documents.',
   ]};
  }
  case 'court-guardian':
   return {page:2,paragraph:'2.4',items:[paperForm,courtDecision,'Bring complete copies of the applying guardians’ identity cards. Each parent identified by the decision as a legal guardian completes Form 5329.']};
  case 'shared-custody':
   return {page:2,paragraph:'2.4',items:[paperForm,'Have both parents sign the request.','Bring the court decision establishing joint custody and the guardians’ identity documents.']};
  case 'surviving-parent':
   return {page:2,paragraph:'2.3',items:[paperForm,'Prepare an affidavit of legal guardianship signed before a lawyer.','Confirm the applicable signer and any estate documents with the assessing office.']};
  case 'appointed-after-death':
   return {page:3,paragraph:'2.5',items:[paperForm,'Have the court-appointed guardian sign. Bring the appointment decision.',probate]};
  case 'estate-representative':
   return {page:3,paragraph:'2.6',items:[paperForm,'Bring the court’s appointment of the estate administrator and any separate guardian appointment. Confirm the required signer.',probate]};
  case 'parents-refuse':
   return {page:3,paragraph:'2.7',items:['Ask the assessing office which parent file it will use and what evidence it needs.','For divorced or separated parents, bring the custody decision or other evidence of who has custody. If custody remains unresolved, the instruction names the mother’s file unless evidence establishes otherwise.']};
  case 'parents-file':
   return {page:3,paragraph:'2.8',items:['Confirm the minor’s filing threshold and whether a separate return is required.','Ask the assessing office whether the requested parent-file route applies and how to report the income under the registered spouse.']};
  default:
   return null;
 }
}

export const MINOR_FILE_CHANGES = {
 'open-withholding': 'Start paying workers or contractors',
 'close-withholding': 'Stop withholding activity only',
 'close-income-tax': 'Stop the income-tax activity only',
 'close-both': 'Stop both income-tax and withholding activity',
};

export function prepareMinorFileChange(change) {
 if(!Object.hasOwn(MINOR_FILE_CHANGES,change))return null;
 const sources=YOUTH_SALARY_SOURCES;
 if(change==='open-withholding'){
  return {
   items:[
    'Check whether wages or contractor and supplier payments require withholding under section 164 and the applicable rules.',
    'If a withholding file is needed, the guardian prepares Form 5329 for the office that handles the minor’s income-tax file.',
    'Request the withholding file together with the income-tax file or later, when the withholding activity begins.',
   ],
   links:[['Instruction 4/2026, paragraphs 3.1–3.3',sources.minorFilingInstruction+'#page=3'],['Form 5329',sources.form5329]],
  };
 }
 const incomeTaxStops=change!=='close-withholding';
 const withholdingStops=change!=='close-income-tax';
 const closeIncomeTax=[
  'Record when the income-producing activity stopped and identify any ongoing income or outstanding returns.',
  'Ask the assessing office which form it wants. Paragraph 3.4 of the minor instruction names Form 2552. The general instruction and service use Form 2550 for an individual income-tax file.',
  'Check the final return year and retain the office’s status or closure notice.',
 ];
 const closeWithholding=[
  'Record when employment and payments subject to withholding stopped.',
  'Keep records of withholding before cessation and confirm any final reports and payments.',
 ];
 return {
  items:[
   ...(incomeTaxStops?closeIncomeTax:[]),
   ...(withholdingStops?closeWithholding:[]),
   ...(change==='close-withholding'?['Check Form 2552 for a withholding-only notice and confirm the submission channel with the office that handles the withholding file.']:[]),
   ...(change==='close-both'?['Ask the office to confirm the status of both files and whether it needs separate notices.']:[]),
  ],
  links:[
   ['Minor cessation instruction, paragraph 3.4',sources.minorFilingInstruction+'#page=4'],
   ['General cessation instruction 8/2019',sources.cessationInstruction],
   ...(incomeTaxStops?[['Official Form 2550 service',sources.form2550]]:[]),
   ['Form 2552 from Annex C (reproduced)',sources.form2552],
  ],
 };
}

export function minorFilingThreshold({year,under18AtStart,residentAndIncomeConfirmed=false,taxableIncome}={}) {
 if(!MINOR_FILING_YEARS.includes(year))return {status:'year-unverified'};
 if(under18AtStart===false)return {status:'adult-at-start'};
 if(under18AtStart!==true)return {status:'age-needed'};
 const guide=minorFilingGuideReferences[year];
 const threshold=guide?.threshold??minorFilingThresholds[year];
 if(threshold===undefined)return {status:'year-unverified'};
 if(residentAndIncomeConfirmed!==true)return {status:'scope-needed'};
 if(!validAmount(taxableIncome))return {status:'income-needed'};
 const comparison=taxableIncome===threshold?'equal':taxableIncome>threshold?'above':'below';
 return {
  status:'comparison',threshold,comparison,provisional:guide!==undefined,
  source:guide?.source??YOUTH_SALARY_SOURCES.minorFilingOrder.replace('#page=2',year===2002||year===2003?'#page=1':'#page=2'),
 };
}

export function youthCreditAge(year,birthYear){
 if(!Number.isInteger(year)||!Number.isInteger(birthYear)||birthYear<1900||birthYear>year)return null;
 return year-birthYear;
}

export function youthMonthlyInsurance({year=RULES.year,birthYear,birthMonth,payMonth,insuredPay,recordedEmployeeInsurance=null,scopeConfirmed=false}={}) {
 if(year!==2026)return {status:'year-unverified'};
 if(!Number.isInteger(birthYear)||birthYear<1900||birthYear>year||!validMonth(birthMonth)||!validMonth(payMonth)){
  return {status:'dates-needed'};
 }
 const ageInMonths=(year-birthYear)*12+payMonth-birthMonth;
 if(ageInMonths<0)return {status:'dates-needed'};
 if(ageInMonths===216)return {status:'birthday-month'};
 if(ageInMonths>216)return {status:'adult-payroll'};
 if(scopeConfirmed!==true)return {status:'scope-needed'};
 if(!validAmount(insuredPay)||(recordedEmployeeInsurance!==null&&!validAmount(recordedEmployeeInsurance))){
  return {status:'pay-needed'};
 }
 const assessedAgorot=Math.round(Math.min(insuredPay,RULES.niCap)*100);
 const reducedAgorot=Math.min(assessedAgorot,RULES.niLow*100);
 const fullAgorot=assessedAgorot-reducedAgorot;
 const employerAgorot=Math.round((reducedAgorot*employerRate.reducedBasisPoints+fullAgorot*employerRate.fullBasisPoints)/10000);
 return {
  status:'reference',employeeNational:0,employeeHealth:0,employerNational:employerAgorot/100,
  reducedPay:reducedAgorot/100,fullPay:fullAgorot/100,aboveCap:Math.round(insuredPay*100-assessedAgorot)/100,
  reducedRate:employerRate.reducedBasisPoints/100,fullRate:employerRate.fullBasisPoints/100,
  recordedEmployeeInsurance,
 };
}

function annualIncomeAtCredit(credit){
 let lower=0;
 let creditRemaining=credit;
 for(const [ceiling,rate] of BRACKETS){
  const upper=ceiling*12;
  const layerTax=(upper-lower)*rate;
  if(creditRemaining<=layerTax)return lower+creditRemaining/rate;
  creditRemaining-=layerTax;
  lower=upper;
 }
}

export function youthAnnualSalary({birthYear,baseProfile,annualPay,withheld=null,scopeConfirmed=false}={}) {
 const year=RULES.year;
 const ageReached=youthCreditAge(year,birthYear);
 if(ageReached===null)return {status:'birth-year-needed'};
 if(ageReached!==16&&ageReached!==17)return {status:'age-outside',year,ageReached};
 if(!['resident','resident-plus-half'].includes(baseProfile))return {status:'profile-needed',year,ageReached};
 const basePoints=baseProfile==='resident'?2.25:2.75;
 const additionalPointValue=RULES.point*12;
 const totalPoints=basePoints+1;
 const annualCredit=totalPoints*additionalPointValue;
 const annualZeroTaxThreshold=annualIncomeAtCredit(annualCredit);
 const profile={year,ageReached,basePoints,totalPoints,annualCredit,additionalPointValue,annualZeroTaxThreshold,monthlyZeroTaxThreshold:annualZeroTaxThreshold/12};
 if(scopeConfirmed!==true)return {status:'scope-needed',...profile};
 if(!validAmount(annualPay)||(withheld!==null&&(!validAmount(withheld)||withheld>annualPay)))return {status:'pay-needed',...profile};
 const tax=credit=>incomeTaxRoundedToAgorot({income:annualPay,year,periods:12,credits:credit});
 const taxWithoutYouth=tax(basePoints*additionalPointValue);
 const taxWithYouth=tax(annualCredit);
 return {status:'reference',...profile,annualPay,taxWithoutYouth,taxWithYouth,
  youthCreditUsed:Math.round((taxWithoutYouth-taxWithYouth)*100)/100,withheld,
  withheldDifference:withheld===null?null:Math.round((withheld-taxWithYouth)*100)/100};
}
