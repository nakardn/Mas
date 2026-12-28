import {incomeTax} from './tax.mjs';
import {additionalTax} from './investments.mjs';
export const EQUITY_SPREAD_POSITION='https://www.prisha.co.il/UserFiles/File/pdf/letter/letter30072026.pdf';
export const EQUITY_SPREAD_ROUTES = {
  capital: 'Capital-gain part of an employee award · §102',
  employment: 'Employment or business-income part of an employee award · §102',
  option: 'Separately established option benefit · §3(ט)',
};

function spreadRows(firstYear, realizationYear, amount) {
  const count = realizationYear - firstYear + 1;
  return Array.from({length: count}, (_, index) => ({year: firstYear + index, amount: amount / count}));
}

export function equitySpreadingReference({route, realizationYear, amount, grantYear, acquisitionYear, verifiedFirstYear, confirmed} = {}) {
  const validYear = year => Number.isInteger(year) && year >= 1900 && year <= 9999;
  if (!Object.hasOwn(EQUITY_SPREAD_ROUTES, route) || !validYear(realizationYear)) throw new RangeError('Choose the verified income category and enter a whole realization year.');
  if (confirmed !== true) throw new RangeError('Confirm the income category, amount and relevant years from the records.');
  money(amount, 'Verified taxable component');
  if (route === 'employment') {
    return {status: 'single-year', realizationYear, rows: spreadRows(realizationYear, realizationYear, amount)};
  }
  if (route === 'option') {
    if (!validYear(verifiedFirstYear) || verifiedFirstYear > realizationYear || realizationYear - verifiedFirstYear >= 6) {
      throw new RangeError('Enter the independently verified first spreading year within the six tax years ending at realization.');
    }
    return {status: 'verified-window', realizationYear, rows: spreadRows(verifiedFirstYear, realizationYear, amount)};
  }
  if (![grantYear, acquisitionYear].every(year => validYear(year) && year <= realizationYear)) {
    throw new RangeError('Enter grant and acquisition years at or before the realization year.');
  }
  const earliestOfFour = realizationYear - 3;
  const lawStart = Math.min(realizationYear, Math.max(earliestOfFour, acquisitionYear + 1));
  const authorityStart = Math.max(earliestOfFour, grantYear);
  return {
    status: lawStart === authorityStart ? 'aligned' : 'review',
    realizationYear,
    rows: spreadRows(lawStart, realizationYear, amount),
    authorityRows: spreadRows(authorityStart, realizationYear, amount),
  };
}

export const EQUITY_ROUTES=Object.freeze({
 'capital-unsplit':{title:'Trustee capital route · no listed-share split',section:'102(b)(2)',numeric:true,event:'The earlier of sale by trustee or transfer from trustee to employee.',conditions:'Verified employer election/plan/trustee and completed 24-month period. Grant was not a listed share and the statutory within-90-day listing branch does not apply.',records:['Employer capital-route election and qualifying plan/trustee records.','Actual grant and deposit evidence, legally established holding-period end and any ruling.','Sale or trustee-release valuation, actual indexed purchase/exercise payments and sale expenses.'],note:'A later listing does not by itself establish that the within-90-day split applies. No automatic plan or employee qualification is inferred.'},
 'capital-listed':{title:'Trustee capital route · listed-share split',section:'102(b)(3)',numeric:true,event:'The earlier of sale by trustee or transfer from trustee to employee.',conditions:'Completed 24-month capital-route period and independently verified listed-at-grant or listing-within-90-days branch.',records:['All qualifying capital-route records and exact listing/grant facts.','Verified 30-trading-day average and reference adjustment index: pre-grant for already-listed shares, or post-listing for the within-90-days case.','Same-quantity realization value, each employee payment and its adjustment index, sale costs.'],note:'Thirty trading days are not thirty calendar days. The employment slice is capped by the actual benefit; selling fees reduce the benefit, not the reference average twice.'},
 'trustee-wage':{title:'Trustee employment route · completed period',section:'102(b)(1)',numeric:true,event:'The earlier of sale by trustee or transfer from trustee to employee.',conditions:'Verified employer employment-route election and all conditions, including completed 12-month period.',records:['Employment-route plan/election and trustee approval.','Actual grant/deposit and independently established 12-month completion.','Realization amount/value, costs and employer/trustee tax certificate.'],note:'The benefit is ordinary employment/business income as legally classified. This worksheet models a verified ordinary salary component only; early/failed-condition rules require separate review.'},
 'capital-early':{title:'Trustee capital route · before period end',section:'102(b)(4)',numeric:true,event:'An early trustee sale or release needs its actual statutory and withholding review.',conditions:'Verified qualifying capital-route plan and actual realization before the required period end; no special involuntary-sale rule, approval or other exception changes this early event.',records:['Capital-route grant, trustee and holding-period records.','Actual early sale/release and any special involuntary-sale/ruling instrument.','Grant-date and realization valuations, withholding computation and actual employer/trustee certificate.'],note:'Section 102(b)(4) classifies an early capital-route benefit as ordinary income. The selected ordinary salary benefit component can be traced; actual withholding/remittance and any special event remain separate. This is not the early employment-route grant-tax-plus-interest withholding comparison.'},
 'wage-early':{title:'Trustee employment route · early or contrary to plan',section:'102(b)(1); implementing rule7(b)(2)',numeric:false,event:'An early sale/transfer contrary to the plan has a distinct withholding comparison.',conditions:'Establish the actual employment-route plan, early event and applicable implementing rule, with both tax states and actual indexation/interest.',records:['Actual allocation-date valuation and counterfactual tax calculation.','Actual realization value, complete realization-date tax and intervening indexation/interest.','Trustee/employer withholding certificate, plan terms and any actual ruling or approved special treatment.'],note:'Compare allocation-date tax plus indexation and interest with realization-date tax, then reconcile the higher amount with the actual withholding certificate.'},
 'nontrustee-option':{title:'Non-trustee unlisted purchase right',section:'102(c)(2)',numeric:false,event:'The statutory non-trustee realization is the sale of the share, including a share from exercising a right.',conditions:'Verify an unlisted right to acquire a share, absence of trustee route and exact statutory classification.',records:['Award/right terms and actual listed/unlisted status.','Grant, exercise, share sale and employee payment records.','Employer reporting, ordinary-income calculation and actual certificates.'],note:'The exception defers tax at allocation and taxes the realization benefit as ordinary income. Exercise, vesting and sale are distinct facts; their legal treatment cannot be inferred from the word option or RSU.'},
 'nontrustee-share':{title:'Other non-trustee allocation',section:'102(c)(1)',numeric:false,event:'Ordinary income at allocation; later share realization has its separate capital framework.',conditions:'Verify the actual instrument and that the unlisted-purchase-right exception does not govern.',records:['Allocation valuation and employment-income tax/withholding certificate.','Resulting original basis, later sale valuation and expenses.','Actual annual records without reusing grant income or tax twice.'],note:'Do not calculate the later sale as though the employee had zero basis merely because no cash was paid. General capital, loss, foreign and historical rules need separate reconciliation.'},
 'review':{title:'Qualification, special event or residence review',section:'102(a), (e)–(h)',numeric:false,event:'No tax event or route is certified from an award label.',conditions:'Controller, employer/employee definitions, residence, plan conditions and actual approval need review.',records:['Actual employer/employee and controlling-shareholder facts.','Plan, individual award terms, trustee and applicable ruling.','Residence/workday history, corporate transaction, dividend/bonus rights and relevant special instruments.'],note:'A plan filing or approval does not approve every employee or individual award. Cross-border, exit, involuntary sale, reorganization and special rights are separate inquiries; pre-2003 history is not reconstructed here.'}
});
const money=(v,n)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(`${n}: use a verified finite amount from 0 to 1,000,000,000.`);return v;};
function equityCents(value, label) {
 money(value, label);
 const rounded = Math.round(value * 100);
 if (value !== rounded / 100) throw new RangeError(label + ': use at most two decimal places.');
 return rounded;
}
export function equityRechargeSplit({
 payment, supportedCost, vested, accountingValue, priorAgreement, section85aCost, confirmed,
} = {}) {
 if (confirmed !== true) throw new RangeError('Confirm that the records and payment refer to the same award costs.');
 const total = equityCents(payment, 'Total payment');
 const eligible = equityCents(supportedCost, 'Documented portion of this payment');
 if (eligible > total) throw new RangeError('The documented portion cannot exceed the payment.');
 const checks = [vested, accountingValue, priorAgreement, section85aCost];
 if (checks.some(value => !['yes', 'no', 'unknown'].includes(value))) throw new RangeError('Choose an answer for each condition.');
 if (eligible === 0 || checks.includes('no')) return {status: 'classified', reimbursement: 0, remaining: payment};
 if (checks.includes('unknown')) return {status: 'review', reimbursement: null, remaining: null};
 return {status: 'classified', reimbursement: supportedCost, remaining: (total - eligible) / 100};
}
export const EQUITY_EMPLOYER_ROUTES = Object.freeze({
 'trustee-wage': 'Trustee employment route · §102(b)(1)',
 'capital-listed': 'Ordinary portion of the completed listed-share split · §102(b)(3)',
 'nontrustee-share': 'Non-trustee allocation taxed at grant · §102(c)(1)',
 'capital-unsplit': 'Trustee capital-gain portion · §102(b)(2) or (3)',
 'capital-early': 'Early realization on the capital route · §102(b)(4)',
 'nontrustee-option': 'Unlisted purchase right without a trustee · §102(c)(2)',
});
const employerRoutes = ['trustee-wage', 'capital-listed', 'nontrustee-share'];
export function employeeEquityEmployerDeduction({
 route, directEmployer, issuer, employeeIncome, participationCharge, withholdingYear, remittanceYear, confirmed,
} = {}) {
 if (!Object.hasOwn(EQUITY_EMPLOYER_ROUTES, route)) throw new RangeError('Choose the verified employee equity component.');
 if (confirmed !== true || typeof directEmployer !== 'boolean') throw new RangeError('Confirm the award facts and identify the direct employer.');
 if (!directEmployer || !employerRoutes.includes(route)) return {status: 'outside', ceiling: 0, deductionYear: null};
 if (issuer !== 'same' && issuer !== 'separate') throw new RangeError('Identify the company that issued the award.');
 const income = equityCents(employeeIncome, 'Employee income from the covered component');
 const charge = issuer === 'separate' ? equityCents(participationCharge, 'Charge from the issuer') : income;
 const ceiling = Math.min(income, charge) / 100;
 const years = [withholdingYear, remittanceYear];
 if (years.some(year => year != null && (!Number.isInteger(year) || year < 2003 || year > 9999))) {
  throw new RangeError('Enter valid tax years for the withholding and remittance.');
 }
 if (withholdingYear == null || withholdingYear !== remittanceYear) return {status: 'timing-review', ceiling, deductionYear: null};
 return {status: 'same-year', ceiling, deductionYear: withholdingYear};
}
export function nontrusteeEquitySale({route, proceeds, acquisitionCost, sellingExpenses, confirmed} = {}) {
 if (route !== 'nontrustee-option' && route !== 'nontrustee-share') throw new RangeError('Choose an independently verified non-trustee route.');
 if (confirmed !== true) throw new RangeError('Confirm the route, sale and amounts for the same shares.');
 const netCents = equityCents(proceeds, 'Sale proceeds') - equityCents(sellingExpenses, 'Sale expenses');
 const costCents = equityCents(acquisitionCost, 'Acquisition cost or basis');
 const netAmount = (netCents - costCents) / 100;
 const status = route === 'nontrustee-share' ? 'nominal-capital' : netAmount < 0 ? 'review' : 'ordinary';
 return {status, netAmount, ordinaryIncome: status === 'ordinary' ? netAmount : null};
}
export function earlyEmploymentWithholding({
 allocationTax, adjustment, realizationTax, certificateTax = null, confirmed,
} = {}) {
 if (confirmed !== true) throw new RangeError('Confirm the employment route, Rule 7(b)(2) and the tax figures from the records.');
 const allocation = equityCents(allocationTax, 'Tax at allocation') + equityCents(adjustment, 'Indexation and interest');
 const realization = equityCents(realizationTax, 'Tax at realization');
 const expected = Math.max(allocation, realization);
 const certificate = certificateTax === null ? null : equityCents(certificateTax, 'Tax withheld on the certificate');
 return {
  adjustedAllocationTax: allocation / 100,
  realizationTax,
  comparisonAmount: expected / 100,
  higher: allocation === realization ? 'equal' : allocation > realization ? 'allocation' : 'realization',
  certificateDifference: certificate === null ? null : (certificate - expected) / 100,
 };
}
const index=(v,n)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<=0||v>1e9)throw new RangeError(`${n}: use a positive verified adjustment index.`);return v;};
export function equityPreparation({route,actor,event,recordsVerified=false}){
 if(!EQUITY_ROUTES[route]||!['employee','company','trustee'].includes(actor)||!['grant','exercise','realization','later-sale','special'].includes(event))throw new RangeError('Choose an actual route, role and event to prepare.');
 if(recordsVerified!==true)throw new RangeError('Confirm that this is evidence preparation, not an automatic qualification or filing decision.');
 const rule=EQUITY_ROUTES[route],steps=[...rule.records,actor==='employee'?'Reconcile the trustee/employer certificate with Form 106 and the correct annual-return/refund route. Do not add an already included award or withholding twice.':actor==='trustee'?'Reconcile company plan records, quarterly grant reporting (146), annual detailed reporting (156) and actual deduction/remittance certificates.':'Keep the plan-submission acknowledgement separate from grant reporting and individual award qualification. Verify employer/trustee responsibilities for the selected route.'];
 if(event==='exercise')steps.push('Keep the exercise payment and resulting share records distinct from the statutory realization event. An option-to-share conversion is not automatically a sale or trustee release.');
 if(event==='later-sale')steps.push('Verify the basis established at any earlier taxed release/allocation; do not tax that same benefit again.');
 if(event==='special')steps.push('Use the actual special-event instrument/ruling and residence history before applying ordinary formulas.');
 return {route,actor,event,title:rule.title,section:rule.section,taxEvent:rule.event,conditions:rule.conditions,note:rule.note,steps,numericAvailable:rule.numeric,legalDeadline:null,approval:null,submitted:false};
}
export function employeeEquity(p){
 if(![2025,2026].includes(p.year)||!EQUITY_ROUTES[p.route]?.numeric)throw new RangeError('Choose a supported verified trustee scenario and tax year 2025/2026.');
 if(p.recordsVerified!==true||p.scopeVerified!==true)throw new RangeError('Verify actual 102 qualification, route, required holding-period outcome, event, payments/index basis and ordinary salary scope first.');
 const grossValue=money(p.grossValue,'Realization consideration/value'),sellingExpenses=money(p.sellingExpenses,'Sale expenses'),realizationIndex=index(p.realizationIndex,'Realization adjustment index');
 if(!Array.isArray(p.payments)||p.payments.length<1||p.payments.length>100)throw new RangeError('Reconcile one to one hundred actual employee-payment rows, using a zero row for a genuinely free award.');
 const payments=p.payments.map(v=>{money(v.amount,'Employee payment');index(v.indexAtPayment,'Payment adjustment index');return {amount:v.amount,indexAtPayment:v.indexAtPayment,indexedAtRealization:v.amount*(realizationIndex/v.indexAtPayment)};});
 const indexedCost=payments.reduce((s,v)=>s+v.indexedAtRealization,0),benefit=grossValue-indexedCost-sellingExpenses;
 if(!Number.isFinite(indexedCost)||!Number.isFinite(benefit))throw new RangeError('The adjusted amounts exceed the supported arithmetic range.');
 if(benefit<0)throw new RangeError('The computed benefit is negative. No eligible capital loss or negative employment income is inferred; use the actual loss/classification review.');
 let employment=0,listed=null;
 if(['trustee-wage','capital-early'].includes(p.route))employment=benefit;
 if(p.route==='capital-listed'){
  const quantity=money(p.quantity,'Same-lot share quantity');if(quantity<=0)throw new RangeError('Share quantity must be positive.');
  const averagePrice=money(p.averagePrice,'Verified 30-trading-day average per share'),referenceIndex=index(p.referenceIndex,'Grant/listing reference index'),averageTotal=quantity*averagePrice,referenceCost=payments.reduce((s,v)=>s+v.amount*(referenceIndex/v.indexAtPayment),0),referenceNet=averageTotal-referenceCost,indexedBenchmark=referenceNet*(realizationIndex/referenceIndex);
  if(![averageTotal,referenceCost,referenceNet,indexedBenchmark].every(Number.isFinite))throw new RangeError('The listed benchmark exceeds the supported arithmetic range.');
  if(referenceNet<0)throw new RangeError('The listed employment benchmark is negative. Specific classification review is required; no negative wage or automatic all-capital result is inferred.');
  employment=Math.min(benefit,indexedBenchmark);listed={quantity,averagePrice,averageTotal,referenceIndex,referenceCost,referenceNet,indexedBenchmark,employmentCapped:indexedBenchmark>benefit};
 }
 const capital=benefit-employment,requestedLoss=money(p.capitalLossUsed,'Independently eligible capital loss used');if(requestedLoss>capital+1e-7)throw new RangeError('An independently eligible capital loss may reduce only the capital component, not employment income or more than that capital component.');const capitalLossUsed=Math.min(requestedLoss,capital),taxableCapital=capital-capitalLossUsed,capitalTax=taxableCapital*.25;
 let ordinary=null,surcharge=null;
 if(p.ordinaryComparison){if(p.ordinaryScopeVerified!==true)throw new RangeError('Verify the separate ordinary salary/bracket comparison scope.');const otherOrdinaryIncome=money(p.otherOrdinaryIncome,'Other ordinary taxable income'),before=incomeTax({income:otherOrdinaryIncome,year:p.year,periods:12,points:0,pensionCredit:false}),after=incomeTax({income:otherOrdinaryIncome+employment,year:p.year,periods:12,points:0,pensionCredit:false});ordinary={otherOrdinaryIncome,before:before.beforeCredits,after:after.beforeCredits,component:after.beforeCredits-before.beforeCredits,scope:'constructed incremental ordinary-band component, before all credits; not a statutory 102 ordering or complete annual assessment'};}
 if(p.additionalComparison){if(p.additionalScopeVerified!==true)throw new RangeError('Verify complete annual additional-tax bases before this award.');const totalBefore=money(p.totalBefore,'Annual taxable total before this award'),capitalBefore=money(p.capitalBefore,'Annual capital-source base before this award');if(p.ordinaryComparison&&totalBefore+1e-7<p.otherOrdinaryIncome+capitalBefore)throw new RangeError('The annual total before this award must contain both the disjoint ordinary earned-income and capital-source bases.');const before=additionalTax({year:p.year,totalTaxable:totalBefore,capitalTaxable:capitalBefore}),after=additionalTax({year:p.year,totalTaxable:totalBefore+employment+taxableCapital,capitalTaxable:capitalBefore+taxableCapital});surcharge={before,after,generalIncrement:after.generalTax-before.generalTax,capitalIncrement:after.capitalTax-before.capitalTax,totalIncrement:after.total-before.total};}
 return {year:p.year,route:p.route,grossValue,sellingExpenses,realizationIndex,payments,indexedCost,benefit,listed,employment,capital,capitalLossUsed,taxableCapital,capitalTax,ordinary,surcharge,selectedTaxComponents:ordinary?capitalTax+ordinary.component+(surcharge?.totalIncrement??0):null,completeAnnualTax:null,certifiedEntitlement:null,withholdingInstruction:null,refundOrDebt:null,legalDeadline:null};
}
