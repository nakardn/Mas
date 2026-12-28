import test from 'node:test';
import assert from 'node:assert/strict';
import {
 MINOR_FILE_APPLICANTS,minorFilingThreshold,prepareMinorFileChange,prepareMinorTaxFile,
 youthAnnualSalary,youthMonthlyInsurance,YOUTH_SALARY_SOURCES,
} from '../dist/youth-salary.mjs';

const input={birthYear:2010,baseProfile:'resident',annualPay:100000,scopeConfirmed:true};

test('the 2026 youth credit uses the year of the 16th or 17th birthday',()=>{
 for(const birthYear of [2009,2010])assert.equal(youthAnnualSalary({...input,birthYear}).status,'reference');
 for(const birthYear of [2008,2011])assert.equal(youthAnnualSalary({...input,birthYear}).status,'age-outside');
 assert.equal(youthAnnualSalary({...input,birthYear:2027}).status,'birth-year-needed');
 assert.equal(youthAnnualSalary({...input,scopeConfirmed:false}).status,'scope-needed');
});

test('2026 zero-tax references reproduce the rounded Tax Authority guide examples',()=>{
 const resident=youthAnnualSalary(input);
 const half=youthAnnualSalary({...input,baseProfile:'resident-plus-half'});
 assert.equal(resident.totalPoints,3.25);
 assert.equal(half.totalPoints,3.75);
 assert.equal(resident.additionalPointValue,2904);
 assert.equal(Math.round(resident.monthlyZeroTaxThreshold),7621);
 assert.ok(Math.abs(resident.annualZeroTaxThreshold-91450)<2);
 assert.equal(half.monthlyZeroTaxThreshold,8485);
 assert.equal(half.annualZeroTaxThreshold,101820);
 assert.equal(resident.taxWithoutYouth,4101.2);
 assert.equal(resident.taxWithYouth,1197.2);
 assert.equal(resident.youthCreditUsed,2904);
 assert.equal(half.taxWithYouth,0);
});

test('seasonal taxable pay gets an annual comparison and the applied point is capped by tax',()=>{
 const holiday=youthAnnualSalary({...input,annualPay:66000,withheld:200});
 assert.equal(holiday.taxWithoutYouth,66);
 assert.equal(holiday.taxWithYouth,0);
 assert.equal(holiday.youthCreditUsed,66);
 assert.equal(holiday.withheldDifference,200);
 const recorded=youthAnnualSalary({...input,withheld:2000});
 assert.equal(recorded.withheldDifference,802.8);
 assert.equal(youthAnnualSalary({...input,annualPay:66000.012}).status,'pay-needed');
 assert.equal(youthAnnualSalary({...input,withheld:100001}).status,'pay-needed');
});

test('under-18 payroll separates zero employee deductions from the employer’s two 2026 bands',()=>{
 const input={birthYear:2009,birthMonth:3,payMonth:5,scopeConfirmed:true};
 const check=(insuredPay,amount,reduced,full,above)=>{
  const {status,employeeNational,employeeHealth,employerNational,reducedPay,fullPay,aboveCap}=
   youthMonthlyInsurance({...input,insuredPay});
  assert.deepEqual([status,employeeNational,employeeHealth,employerNational,reducedPay,fullPay,aboveCap],
   ['reference',0,0,amount,reduced,full,above]);
 };
 check(0,0,0,0,0);
 check(5000,30.5,5000,0,0);
 check(7703,46.99,7703,0,0);
 check(10000,95.68,7703,2297,0);
 check(60000,984.18,7703,44207,8090);
});

test('the year someone turns 18 can still contain under-18 payroll months',()=>{
 const input={birthYear:2008,birthMonth:8,insuredPay:5000,scopeConfirmed:true,recordedEmployeeInsurance:150};
 const before=youthMonthlyInsurance({...input,payMonth:7});
 assert.equal(before.status,'reference');
 assert.equal(before.recordedEmployeeInsurance,150);
 assert.equal(youthMonthlyInsurance({...input,payMonth:8}).status,'birthday-month');
 assert.equal(youthMonthlyInsurance({...input,payMonth:9}).status,'adult-payroll');
 assert.equal(youthMonthlyInsurance({...input,payMonth:7,scopeConfirmed:false}).status,'scope-needed');
 assert.equal(youthMonthlyInsurance({...input,payMonth:7,insuredPay:4000.001}).status,'pay-needed');
 assert.equal(youthMonthlyInsurance({...input,payMonth:0}).status,'dates-needed');
 assert.equal(youthMonthlyInsurance({...input,payMonth:7,year:2027}).status,'year-unverified');
});

test('minor filing uses the January age test and reports the exact statutory comparison',()=>{
 const input={under18AtStart:true,residentAndIncomeConfirmed:true};
 for(const [year,threshold] of [[1987,6000],[1997,37340],[2016,78070],[2019,82360],[2020,82710],[2021,82290],[2022,84240],[2023,88750]]){
  const compare=taxableIncome=>minorFilingThreshold({...input,year,taxableIncome});
  assert.deepEqual(compare(threshold),{
   status:'comparison',threshold,comparison:'equal',provisional:false,source:YOUTH_SALARY_SOURCES.minorFilingOrder,
  });
  assert.equal(compare(threshold-.01).comparison,'below');
  assert.equal(compare(threshold+.01).comparison,'above');
 }
 assert.equal(minorFilingThreshold({...input,year:2023,under18AtStart:false,taxableIncome:100000}).status,'adult-at-start');
 assert.equal(minorFilingThreshold({...input,year:2023,residentAndIncomeConfirmed:false}).status,'scope-needed');
 for(const [year,threshold] of [[2002,45780],[2003,50417]]){
  const result=minorFilingThreshold({...input,year,taxableIncome:threshold});
  assert.equal(result.comparison,'equal');
  assert.match(result.source,/#page=1$/);
 }
});

test('the 2024 and 2025 guidance references remain separate from enacted and unverified years',()=>{
 const input={under18AtStart:true,residentAndIncomeConfirmed:true,taxableIncome:100000};
 assert.deepEqual(minorFilingThreshold({...input,year:2024}),{
  status:'comparison',threshold:91450,comparison:'above',provisional:true,source:YOUTH_SALARY_SOURCES.minorFiling2024,
 });
 assert.deepEqual(minorFilingThreshold({...input,year:2025,taxableIncome:91450}),{
  status:'comparison',threshold:91450,comparison:'equal',provisional:true,source:YOUTH_SALARY_SOURCES.minorFilingGuide2025,
 });
 for(const year of [1986,2026])assert.equal(minorFilingThreshold({...input,year}).status,'year-unverified');
 assert.equal(minorFilingThreshold({...input,year:2023,taxableIncome:1.234}).status,'income-needed');
});

test('the minor-file checklist follows the selected authority and identity-document branch',()=>{
 const forParents=ageAtApplication=>prepareMinorTaxFile({applicant:'parents-together',ageAtApplication});
 assert.match(forParents('under-16').items.at(-1),/both parents’ identity cards/);
 assert.match(forParents('exactly-16').items.at(-1),/Confirm which identity documents/);
 assert.match(forParents('over-16').items.at(-1),/minor’s identity card/);
 assert.equal(prepareMinorTaxFile(),null);
 const results=Object.keys(MINOR_FILE_APPLICANTS).map(applicant=>prepareMinorTaxFile({applicant}));
 assert.deepEqual(results.map(({page,paragraph})=>[page,paragraph]),
  [[2,'2.2'],[2,'2.4'],[2,'2.4'],[2,'2.3'],[3,'2.5'],[3,'2.6'],[3,'2.7'],[3,'2.8']]);
 assert.match(prepareMinorTaxFile({applicant:'shared-custody'}).items.join(' '),/both parents sign.*joint custody/);
 assert.match(prepareMinorTaxFile({applicant:'surviving-parent'}).items.join(' '),/affidavit.*lawyer/);
 assert.match(prepareMinorTaxFile({applicant:'estate-representative'}).items.join(' '),/appointment.*inheritance order/);
 assert.doesNotMatch(prepareMinorTaxFile({applicant:'parents-file'}).items.join(' '),/Prepare paper Form 5329/);
});

test('minor-file changes preserve the Form 2550 and 2552 distinction and remaining reporting',()=>{
 const open=prepareMinorFileChange('open-withholding');
 assert.match(open.items.join(' '),/section 164.*Form 5329.*together with the income-tax file or later/);
 assert.equal(open.links.at(-1)[1],YOUTH_SALARY_SOURCES.form5329);
 const withholding=prepareMinorFileChange('close-withholding');
 assert.match(withholding.items.join(' '),/final reports and payments.*Form 2552/);
 assert.ok(!withholding.links.some(([,url])=>url===YOUTH_SALARY_SOURCES.form2550));
 const income=prepareMinorFileChange('close-income-tax');
 assert.match(income.items.join(' '),/Form 2552.*Form 2550.*final return year/);
 assert.ok(income.links.some(([,url])=>url===YOUTH_SALARY_SOURCES.form2550));
 assert.match(prepareMinorFileChange('close-both').items.at(-1),/both files.*separate notices/);
 assert.equal(prepareMinorFileChange('unknown'),null);
});
