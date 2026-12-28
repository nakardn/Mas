import {additionalTax} from './investments.mjs';
import {csv} from './exports.mjs';
export const PRIZE_RULES = Object.freeze({
  2013: Object.freeze({ceiling:60720, rate:.25, guide:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_daz2013.pdf'}),
  2014: Object.freeze({ceiling:50000, rate:.30, guide:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_2014.pdf'}),
  2015: Object.freeze({ceiling:49920, rate:.30, guide:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da_2015.pdf'}),
  2016: Object.freeze({ceiling:49560, rate:.30, guide:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da_2016.pdf'}),
  2017: Object.freeze({ceiling:49320, rate:.35, guide:'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/he/generalInformation_IncomeTaxAnnualDeductions-booklet_luah_nikuim_shnati_2017_ACC.pdf'}),
  2018: Object.freeze({ceiling:49560, rate:.35, guide:'https://www.gov.il/BlobFolder/service/itc135/he/Service_Pages_Income_tax_itc135_18.pdf'}),
  2019: Object.freeze({ceiling:30500, rate:.35, guide:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da_2019.pdf'}),
  2020: Object.freeze({ceiling:30600, rate:.35, guide:'https://www.gov.il/BlobFolder/service/annual-tax-report-2020/ar/Service_Pages_Income_tax_annual-report-2020_135%20-%202020.pdf', returnService:'https://www.gov.il/he/service/annual-tax-report-2020'}),
  2021: Object.freeze({ceiling:30360, rate:.35, guide:'https://www.gov.il/BlobFolder/service/itc135/he/Service_Pages_Income_tax_annual-report-2021_135%20-%202021.pdf', returnService:'https://www.gov.il/he/service/annual-tax-report-2021'}),
  2022: Object.freeze({ceiling:31200, rate:.35, guide:'https://www.gov.il/BlobFolder/service/itc135/he/Service_Pages_Income_tax_annual-report-2022_annual-singular-report-2022_135-2022.pdf', returnService:'https://www.gov.il/he/service/reporting-and-payment-2022-annual-tax-report-for-individuals'}),
  2023: Object.freeze({ceiling:32760, rate:.35, guide:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2023-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2023_135-2023.pdf'}),
  2024: Object.freeze({ceiling:33840, rate:.35, guide:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2024.pdf'}),
  2025: Object.freeze({ceiling:33840, rate:.35, guide:'https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf#page=44'}),
  2026: Object.freeze({ceiling:33840, rate:.35, guide:'https://www.gov.il/he/pages/tax-return-application-guide?chapterIndex=6'}),
});
export const PRIZE_CAPITAL_CLASSES={unreviewed:'Annual classification not reviewed',nonpersonal:'Verified non-personal-exertion source',personal:'Verified other personal-exertion source'};
export const PRIZE_REPORTING_SOURCES = Object.freeze({
  certificate: 'https://www.gov.il/he/service/itc806',
  regulations: 'https://www.btl.gov.il/Laws1/02_0103_100254.pdf',
  withholdingAmendment: 'https://olaw.org.il/takanot/takanot-7756.pdf#page=2',
  withholdingNotice: 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employer_info_22017-02-09/he/IncomeTax_maasikim140217_acc.pdf',
  payerExample: 'https://www.pais.co.il/info/tax.aspx',
  withholding2013: 'https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_luah_ezer_2013.pdf',
});
export const PRIZE_HISTORICAL_WITHHOLDING = Object.freeze([
  Object.freeze({
    summary: 'The earlier text of regulation 2 specifies 25% withholding. The 2017 amendment expressly replaces that figure, and the Tax Authority’s 2017 notice also names 25% as the earlier rate.',
    label: 'Earlier regulation 2',
    url: PRIZE_REPORTING_SOURCES.regulations,
  }),
  Object.freeze({
    summary: 'The Tax Authority’s 2015 payroll booklet lists 30% withholding for prize payments.',
    label: '2015 Tax Authority withholding table',
    url: 'https://www.gov.il/BlobFolder/generalpage/income-tax-annual-deductions-booklet/en/generalInformation_IncomeTaxAnnualDeductions-booklet_%D7%9C%D7%95%D7%97%20%D7%A9%D7%A0%D7%AA%D7%99.pdf#page=15',
  }),
  Object.freeze({
    summary: 'In a case about a 2015 Toto prize, the court records 30% withheld at payment and a separate 2% additional-tax charge after the assessment was reopened.',
    label: 'Jerusalem District Court decision on the 2015 prize',
    url: 'https://www.gov.il/BlobFolder/legalinfo/law57600-04-18/he/LegalInformation_kesher_57600-04-18.pdf',
  }),
]);
const PRIZE_RETURN_FORMS = {
  2013: {
    incomeItem:24,
    incomeFields:'227',
    withholdingItem:77,
    formUrl:PRIZE_RULES[2013].guide,
    formGuide:true,
    annexArchive:'https://www.gov.il/he/pages/previous-annual-tax-report?chapterIndex=6',
  },
  2014: {
    withholdingItem:80,
    formUrl:'https://abcdocz.com/doc/2667933/%D7%93%D7%95%D7%97-%D7%A9%D7%A0%D7%AA%D7%99-%D7%9C%D7%9E%D7%A1-%D7%94%D7%9B%D7%A0%D7%A1%D7%94-2014',
    formMirror:true,
    formIsHtml:true,
    annexArchive:'https://www.gov.il/en/pages/previous-annual-tax-report?chapterIndex=5',
  },
  2015: {
    withholdingItem:81,
    formUrl:'https://www.gov.il/BlobFolder/guide/previous-annual-tax-report/he/Service_Pages_Income_tax_itc1301_2015.pdf',
    annexArchive:'https://www.gov.il/he/pages/previous-annual-tax-report?chapterIndex=4',
  },
  2016: {
    withholdingItem:82,
    formUrl:'https://www.gov.il/BlobFolder/guide/previous-annual-tax-report/en/Service_Pages_Income_tax_itc1301-2016.pdf',
    annexUrl:'https://www.haimasher.com/Media/Uploads/itc1324%20-%202016.pdf',
    annexMirror:true,
  },
  2017: {
    incomeItem:27,
    withholdingItem:83,
    formUrl:'https://www.smartax.co.il/_files/ugd/f22022_52e5a73b687d442bb1ab748d9f74fd45.pdf',
    formMirror:true,
    annexUrl:'https://haimasher.com/Media/Uploads/itc1324_2017.pdf',
    annexMirror:true,
  },
  2018: {
    withholdingItem:82,
    formUrl:'https://www.gov.il/BlobFolder/service/annual-tax-report/he/Service_Pages_Income_tax_itc1301_18.pdf',
    annexUrl:'https://www.gov.il/BlobFolder/service/annual-tax-report/he/Service_Pages_Income_tax_itc1324_18.pdf',
  },
  2019: {
    withholdingItem:81,
    formUrl:'https://claltax.com/wp-content/uploads/2021/11/Service_Pages_Income_tax_itc1301-2019.pdf',
    formMirror:true,
    annexUrl:'https://www.gov.il/BlobFolder/service/annual-tax-report-2019/he/Service_Pages_Income_tax_itc1324-2019.pdf',
  },
  2020: {
    incomeItem:27,
    withholdingItem:83,
    formUrl:'https://www.gov.il/BlobFolder/service/annual-tax-report-2020/he/Service_Pages_Income_tax_annual-report-2020_1301-2020.pdf',
    annexUrl:'https://www.gov.il/blobFolder/service/annual-tax-report-2020/he/Service_Pages_Income_tax_annual-report-2020_1324-2020%20.pdf',
  },
  2021: {
    incomeItem:27,
    withholdingItem:83,
    formUrl:'https://www.gov.il/BlobFolder/service/annual-tax-report-2021/he/Service_Pages_Income_tax_annual-report-2021_1301-2021.pdf',
    annexUrl:'https://www.gov.il/blobFolder/service/annual-tax-report-2021/he/Service_Pages_Income_tax_annual-report-2021_1324-2021.pdf',
  },
  2022: {
    incomeItem:27,
    withholdingItem:82,
    formUrl:'https://www.gov.il/blobFolder/service/reporting-and-payment-2022-annual-tax-report-for-individuals/he/1301-2022.pdf',
    annexUrl:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2022-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2022_annual-singular-report-2022_1324-2022.pdf',
  },
  2023: {
    withholdingItem:82,
    formUrl:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2023-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2023_1301-2023.pdf',
    annexUrl:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2023-annual-tax-report-for-individuals/ar/Service_Pages_Income_tax_annual-report-2023_1324-2023.pdf',
  },
  2024: {
    withholdingItem:83,
    formUrl:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2024-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2024_1301-2024.pdf',
    annexUrl:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2024-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2024_itc1324-2024.pdf',
  },
  2025: {
    withholdingItem:87,
    formUrl:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_itc1301-2025.pdf',
    annexUrl:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_1324-2025.pdf',
  },
};
const amount=(v,name)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e12)throw new RangeError(name+' must be finite, nonnegative and at most 1 trillion.');return v;};
const label=(v,name)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>70)throw new RangeError(name+' needs 1–70 characters.');return v.trim();};
export function prizeSplit({year=2026,gross=0}={}){
 if(!Number.isInteger(year)||!Object.hasOwn(PRIZE_RULES,year))throw new RangeError('Supported prize years are 2013 through 2026.');amount(gross,'Full legal-unit prize value');
 const {ceiling,rate}=PRIZE_RULES[year];
 // Exact-ceiling inclusion follows the Tax Authority's instructions for the supported years.
 // The order uses strict comparison wording; the source distinction is disclosed.
 const exempt=Math.max(0,Math.min(gross,2*ceiling-gross)),taxable=gross-exempt,baseTax=taxable*rate;
 return {year,gross,ceiling,rate,exempt,taxable,baseTax,afterBaseComponent:gross-baseTax,phase:gross<=ceiling?'exempt':gross<2*ceiling?'taper':'fully-taxable',exactCeiling: gross===ceiling};
}
export function prizeLedger({year=2026,recipient='resident',units=[],filingExpense=0,recordsVerified=false,scopeVerified=false,groupingVerified=false,expenseVerified=false,baseline=null,withholdingReferenceVerified=false}={}){
 if(!Number.isInteger(year)||!Object.hasOwn(PRIZE_RULES,year))throw new RangeError('Supported prize years are 2013 through 2026.');
 if(!['resident','nonresident'].includes(recipient))throw new RangeError('Verify the recipient residency category.');
 if(recordsVerified!==true||scopeVerified!==true||groupingVerified!==true)throw new RangeError('Verify the records, lawful section 2A category, full legal units and documented ownership shares.');
 if(!Array.isArray(units)||!units.length||units.length>10)throw new RangeError('Enter 1–10 distinct legal prize units.');
 const ids=new Set();const rows=units.map(u=>{
  const id=label(u.id,'Unit ID'),name=label(u.label,'Unit label');if(ids.has(id))throw new RangeError('Unit IDs must be unique.');ids.add(id);
  if(!['israel','foreign'].includes(u.source))throw new RangeError('Verify each prize source.');
  if(recipient==='nonresident'&&u.source==='foreign')throw new RangeError('A nonresident foreign-source award is outside this selected section 2A computation. Verify its actual treatment separately.');
  if(!['cash','noncash','mixed'].includes(u.kind))throw new RangeError('Identify whether the award is cash, noncash or mixed.');
  if(year>=2025&&!Object.hasOwn(PRIZE_CAPITAL_CLASSES,u.capitalClass))throw new RangeError('Select an annual additional-tax classification or leave it explicitly unreviewed.');
  const numerator=u.shareNumerator??1,denominator=u.shareDenominator??1;if(!Number.isInteger(numerator)||!Number.isInteger(denominator)||numerator<1||denominator<1||denominator>1e6||numerator>denominator)throw new RangeError('Use a documented ownership fraction with positive whole numbers, numerator ≤ denominator ≤ 1,000,000.');
  const full=prizeSplit({year,gross:u.gross});if(full.gross===0)throw new RangeError('Actual prize units must have a positive gross value.');
  const share=numerator/denominator,gross=full.gross*share,exempt=full.exempt*share,taxable=full.taxable*share,baseTaxBeforeExpense=full.baseTax*share;
  return {id,label:name,source:u.source,kind:u.kind,capitalClass:year>=2025?u.capitalClass:null,shareNumerator:numerator,shareDenominator:denominator,share,full,gross,exempt,taxable,baseTaxBeforeExpense,israeliWithholding:amount(u.israeliWithholding??0,'Your recorded Israeli withholding'),foreignTax:amount(u.foreignTax??0,'Your recorded foreign tax')};
 });
 const sum=k=>rows.reduce((s,r)=>s+r[k],0),taxableBeforeExpense=sum('taxable');amount(filingExpense,'Selected section 17(11) expense');
 if(filingExpense>0&&expenseVerified!==true)throw new RangeError('Verify the actual allowed section 17(11) expense, source allocation and absence of duplicate use.');
 if(filingExpense>taxableBeforeExpense)throw new RangeError('This selected deduction cannot exceed the taxable prize income in this ledger. Other expense/loss treatment requires separate review.');
 const taxable=taxableBeforeExpense-filingExpense,baseTax=taxable*PRIZE_RULES[year].rate;let annual=null;
 if(baseline!==null){
  if(!baseline||baseline.verified!==true)throw new RangeError('Verify the annual taxable income and exclude the prize amounts and expense already included in this worksheet.');
  amount(baseline.total,'Baseline total taxable income');
 }
 if(baseline!==null&&year<2025){
  const before=additionalTax({year,totalTaxable:baseline.total});
  const after=additionalTax({year,totalTaxable:baseline.total+taxable});
  const generalIncrement=after.generalTax-before.generalTax;
  annual={before,after,generalIncrement,capitalIncrement:0,increment:generalIncrement};
 }else if(baseline!==null){
  amount(baseline.capital,'Baseline capital-source taxable income');
  if(rows.some(r=>r.taxable>0&&r.capitalClass==='unreviewed'))throw new RangeError('Review the annual capital-source versus other personal-exertion classification of each taxable prize unit first.');
  const capitalBeforeExpense=rows.filter(r=>r.capitalClass==='nonpersonal').reduce((s,r)=>s+r.taxable,0),personalBeforeExpense=taxableBeforeExpense-capitalBeforeExpense;let capitalExpense;
  if(!capitalBeforeExpense||!filingExpense)capitalExpense=0;else if(!personalBeforeExpense)capitalExpense=filingExpense;else{
   if(baseline.feeAllocationVerified!==true)throw new RangeError('Verify the expense allocation between non-personal and personal-exertion prize income.');
   capitalExpense=amount(baseline.capitalExpense,'Expense allocated to non-personal prize income');
   if(capitalExpense>filingExpense||capitalExpense>capitalBeforeExpense||filingExpense-capitalExpense>personalBeforeExpense)throw new RangeError('The verified expense allocation must fit both prize-income subsets without duplicate use.');
  }
  const capitalTaxable=capitalBeforeExpense-capitalExpense,before=additionalTax({year,totalTaxable:baseline.total,capitalTaxable:baseline.capital}),after=additionalTax({year,totalTaxable:baseline.total+taxable,capitalTaxable:baseline.capital+capitalTaxable});
  annual={before,after,capitalBeforeExpense,personalBeforeExpense,capitalExpense,personalExpense:filingExpense-capitalExpense,capitalTaxable,generalIncrement:after.generalTax-before.generalTax,capitalIncrement:after.capitalTax-before.capitalTax,increment:after.total-before.total};
 }
 if (annual) annual.baselineSource = baseline.source === 'annual-ledger' ? 'Annual evidence ledger' : 'Manual entry';
 const israeliWithholding = sum('israeliWithholding');
 const foreignTax = sum('foreignTax');
 let withholdingReference = null;
 if (withholdingReferenceVerified === true) {
   if(year>=2014&&year<2017)throw new RangeError('The payer comparison is unavailable for 2014–2016. Use your actual withholding certificate.');
   const [row] = rows;
   if (rows.length !== 1 || row.shareNumerator !== row.shareDenominator || row.kind !== 'cash' ||
       row.source !== 'israel' || recipient !== 'resident' || foreignTax > 0) {
     throw new RangeError('Use the payer comparison for a single Israeli cash prize paid in full to one resident winner.');
   }
   if (year>=2025 && row.capitalClass === 'personal') throw new RangeError('The payer comparison requires the prize to qualify as capital-source income. Reconcile the conflicting classification.');
   const payment = year===2013 ? null : additionalTax({year,totalTaxable:row.taxable,capitalTaxable:year>=2025?row.taxable:0});
   const expected = row.baseTaxBeforeExpense + (payment?.total??0);
   withholdingReference = {
     threshold:payment?.threshold??null, taxablePayment:row.taxable, base:row.baseTaxBeforeExpense,
     general:payment?.generalTax??0, capital:payment?.capitalTax??0, expected,
     recorded:israeliWithholding, difference:israeliWithholding-expected,
   };
 }
 const returnForm = PRIZE_RETURN_FORMS[year];
 const foreignRows = rows.filter(row => row.source === 'foreign');
 const foreignTaxPaid = foreignRows.reduce((total,row) => total + row.foreignTax,0);
 const unrelatedForeignTax = rows.some(row => row.source === 'israel' && row.foreignTax > 0);
 const reporting = returnForm && recipient === 'resident' && !unrelatedForeignTax
   ? {
       year, form: '1301', formUrl:returnForm.formUrl, formMirror:returnForm.formMirror===true,
       formGuide:returnForm.formGuide===true,
       incomeUrl:returnForm.formUrl+(returnForm.formIsHtml||returnForm.formGuide?'':'#page=2'),
       withholdingUrl:returnForm.formUrl+(returnForm.formIsHtml||returnForm.formGuide?'':'#page=4'),
       incomeItem: returnForm.incomeItem??26, incomeFields: returnForm.incomeFields??'227 / 286 / 346',
       taxableForReview: filingExpense === 0 ? taxable : null,
       withholdingItem:returnForm.withholdingItem, withholdingField: '040', recordedWithholdingForReview: israeliWithholding,
       certificate: '0806 / 0857',
       foreignAnnexArchive: foreignRows.length ? returnForm.annexArchive??null : null,
       foreignAnnex: foreignRows.length && returnForm.annexUrl ? {
         form:'1324', url:returnForm.annexUrl, mirror:returnForm.annexMirror===true,
         taxableField:'427', foreignTaxField:'416', returnTotalField:'290',
         taxableForReview:filingExpense === 0 ? foreignRows.reduce((total,row) => total + row.taxable,0) : null,
         recordedTaxForReview:foreignTaxPaid,
       } : null,
     }
   : null;
 return {year,recipient,rate:PRIZE_RULES[year].rate,rows,gross:sum('gross'),exempt:sum('exempt'),taxableBeforeExpense,filingExpense,taxable,baseTax,annual,reporting,withholdingReference,selectedTaxComponent:baseTax+(annual?.increment??0),israeliWithholding,foreignTax,foreignCredit:null,finalTax:null,refund:null,filingRequired:null};
}
export function prizeCSV(r){const rows=[['MAS selected prize-income ledger','Not an assessment, ownership decision, filing instruction or refund'],['Year',r.year],['Recipient category',r.recipient],['Ceiling per full legal unit',PRIZE_RULES[r.year].ceiling],['Base rate',PRIZE_RULES[r.year].rate],['Exact ceiling method','Tax Authority guide inclusive instruction; order comparison wording retained in source notes'],['Unit','Source','Award kind','Annual capital class','Share numerator','Share denominator','Full unit gross','Full unit exempt','Full unit taxable','Your gross share','Your exempt share','Your taxable share before expense','Your base component before expense','Your recorded Israeli withholding','Your recorded foreign tax'],...r.rows.map(x=>[x.label,x.source,x.kind,x.capitalClass,x.shareNumerator,x.shareDenominator,x.full.gross,x.full.exempt,x.full.taxable,x.gross,x.exempt,x.taxable,x.baseTaxBeforeExpense,x.israeliWithholding,x.foreignTax]),['Total gross share',r.gross],['Exempt share',r.exempt],['Taxable before expense',r.taxableBeforeExpense],['Verified allocated 17(11) expense',r.filingExpense],['Taxable after expense',r.taxable],['Base component',r.baseTax],['Annual additional-tax increment',r.annual?.increment??'Not calculated'],['Selected tax component',r.selectedTaxComponent],['Israeli withholding recorded, not credited',r.israeliWithholding],['Foreign tax recorded, not credited',r.foreignTax],['Final tax / refund','Not calculated'],['Scope','Verified lawful nonbusiness section2A awards; units and preexisting shares supplied by user; no losses, betting costs, personal credits, special/treaty exemptions, FX valuation or automatic annual-return integration. No future-year forecast.']];if(r.annual){for(const group of ['before','after'])for(const[k,v]of Object.entries(r.annual[group]))rows.push(['Annual '+group+'.'+k,v]);for(const[k,v]of Object.entries(r.annual))if(typeof v!=='object')rows.push(['Annual '+k,v]);}if(r.reporting){const p=r.reporting;rows.push([`${p.year} Form 1301 item ${p.incomeItem} fields`,p.incomeFields],[`Selected taxable prize amount for item ${p.incomeItem} review`,p.taxableForReview??'Review where to report the section 17(11) expense'],[`${p.year} Form 1301 item ${p.withholdingItem} field`,p.withholdingField],['Recorded Israeli prize withholding to reconcile with certificate',p.recordedWithholdingForReview],['Payer certificate',p.certificate],[`Form 1301 item ${p.incomeItem}`,p.incomeUrl],[`Form 1301 item ${p.withholdingItem}`,p.withholdingUrl],['Tax Authority certificate service',PRIZE_REPORTING_SOURCES.certificate],['Withholding regulations, certificate and reporting provisions',PRIZE_REPORTING_SOURCES.regulations]);
 const annex=p.foreignAnnex;
 if(annex)rows.push(
  ['Form 1324 taxable prize income · field '+annex.taxableField,annex.taxableForReview??'Review section 17(11) expense allocation'],
  ['Form 1324 recorded foreign tax · field '+annex.foreignTaxField,annex.recordedTaxForReview],
  ['Form 1301 foreign income summary field',annex.returnTotalField],
  ['Prize amounts also included in Form 1301 item',p.incomeItem],
  ['Foreign tax treatment','Recorded tax requires supporting certificates. The section 124B calculation applies no foreign-tax credit.'],
  ['Form 1324 prize-income row',annex.url+'#page=1'],
  ['Form 1324 foreign-income summary',annex.url+'#page=2']
 );
 if(p.foreignAnnexArchive)rows.push(['Form 1324 archive · check the selected edition for foreign prize fields',p.foreignAnnexArchive]);
 }
 if(r.year>=2014&&r.year<2017){
   rows.push(['Historical payer withholding','The sources give different rates. Use the amount on your actual certificate.']);
   for(const {summary,label,url} of PRIZE_HISTORICAL_WITHHOLDING)rows.push([label,summary],[label+' source',url]);
   rows.push(['2017 amendment to regulation 2',PRIZE_REPORTING_SOURCES.withholdingAmendment]);
   rows.push(['2017 Tax Authority notice',PRIZE_REPORTING_SOURCES.withholdingNotice]);
 }
 if(r.withholdingReference){
 const {threshold,taxablePayment,base,general,capital,expected,recorded,difference}=r.withholdingReference;
 rows.push(['Payer comparison · taxable payment',taxablePayment],
  [`Payer comparison · ${r.rate*100}% base`,base]);
 if(threshold!==null)rows.push(['Payer comparison · payment threshold',threshold],['Payer comparison · 3% additional tax',general]);
 if(r.year>=2025)rows.push(['Payer comparison · 2% capital-source additional tax',capital]);
 rows.push(['Payer comparison · expected withholding',expected],['Payer comparison · recorded Israeli withholding',recorded],
  ['Payer comparison · recorded minus expected',difference]);
 if(r.year===2013)rows.push(['Earlier regulation 2',PRIZE_REPORTING_SOURCES.regulations],['2013 Tax Authority withholding table',PRIZE_REPORTING_SOURCES.withholding2013]);
 else rows.push(['Regulation 2 amendment',PRIZE_REPORTING_SOURCES.withholdingAmendment],['Tax Authority withholding notice',PRIZE_REPORTING_SOURCES.withholdingNotice]);
 if(r.year===2026)rows.push(['Published 2026 payer examples',PRIZE_REPORTING_SOURCES.payerExample]);
 }rows.push(['Tax Authority guidance for selected year',PRIZE_RULES[r.year].guide],['Order source, stale nominal amount disclosed','https://www.btl.gov.il/Laws1/03_0103_000002.pdf']);return csv(rows.map(row=>row.map(v=>typeof v==='number'?String(v):/^[=+@-]/.test(String(v).trimStart())||[9,10,13].includes(String(v).charCodeAt(0))?"'"+v:String(v))));}
