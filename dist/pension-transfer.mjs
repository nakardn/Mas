import {csv} from './exports.mjs';
import {parseCalendarDate} from './service-calendar.mjs';
import {additionalTax} from './investments.mjs';
export const TRANSFER_RULES=Object.freeze({
 2023:{pensionCeiling:9120,multiplier:180,rate:.20},
 2024:{pensionCeiling:9430,multiplier:180,rate:.20},
 2025:{pensionCeiling:9430,multiplier:180,rate:.20},
 2026:{pensionCeiling:9430,multiplier:180,rate:.20},
});
const TRANSFER_RETURN_FORM = {
 2023:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2023-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2023_1301-2023.pdf#page=2',
 2024:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2024-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2024_1301-2024.pdf#page=2',
 2025:'https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_itc1301-2025.pdf#page=2',
};
const amount=(v,n)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e12)throw new RangeError(n+' must be a finite amount from 0 to 1,000,000,000,000.');return v;};
const verify=(p,ks)=>{for(const k of ks)if(p[k]!==true)throw new RangeError('Verify '+k+' before calculating.');};
export const SEVERANCE_ELECTION_SOURCES = Object.freeze({
  law:'https://fs.knesset.gov.il/19/law/19_lsr_303844.PDF',
  ordinance:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=10',
  electionForm:'https://olaw.org.il/takanot/takanot-7851.pdf#page=11',
  rule11:'https://olaw.org.il/takanot/takanot-7851.pdf#page=4',
});

export function pensionSeveranceElection(input = {}) {
  if (input.recordsVerified !== true) throw new RangeError('Verify the registered judgment, the fund’s dates and balances, and the former spouse’s election.');
  const gross = amount(input.gross,'Severance available to allocate');
  if (gross === 0) throw new RangeError('Enter a positive severance amount from the fund’s records.');
  const pensionAccount = amount(input.pensionAccount,'Transfer to the existing pension account');
  const separateAccount = amount(input.separateAccount,'Transfer to the qualifying new account');
  const directPayment = amount(input.directPayment,'Direct payment to the former spouse');
  const allocated = pensionAccount + separateAccount + directPayment;
  if (Math.abs(gross - allocated) >= .005) throw new RangeError('The Form 5 allocations must add up to the verified severance amount.');
  const payment = (allocation, recorded, label) => {
    if (recorded == null) return {allocation,withheld:null,net:allocation === 0 ? 0 : null};
    const withheld = amount(recorded,label);
    if (withheld > allocation) throw new RangeError(label+' exceeds the amount allocated to that destination.');
    return {allocation,withheld,net:allocation-withheld};
  };
  const dates = [
    [input.eligibilityNoticeDate,'The date the fund learned the member could withdraw'],
    [input.transferReferenceDate,'The statutory pension transfer date'],
    [input.electionDate,'The former spouse’s election date'],
  ];
  for (const [day,label] of dates) {
    if (!parseCalendarDate(day)) throw new RangeError(label+' needs a valid date.');
  }
  const latestDate = dates.map(([day])=>day).sort().at(-1);
  const releaseDate = input.releaseDate ?? '';
  if (releaseDate !== '' && !parseCalendarDate(releaseDate)) throw new RangeError('Enter a valid release or proposed release date.');
  const timing = !releaseDate ? 'awaiting-date' : releaseDate < latestDate ? 'before' : releaseDate === latestDate ? 'check-event-order' : 'after';
  return {gross,pensionAccount,latestDate,releaseDate,timing,
    separateAccount:payment(separateAccount,input.separateWithheld,'Recorded withholding on the new-account transfer'),
    directPayment:payment(directPayment,input.directWithheld,'Recorded withholding on the direct payment')};
}

export function transferShare({totalMonths,sharedMonths,transferPercent}={}){
 if(!Number.isInteger(totalMonths)||totalMonths<1||totalMonths>1200||!Number.isInteger(sharedMonths)||sharedMonths<0||sharedMonths>totalMonths)throw new RangeError('Supply established whole-month periods, with shared months within 1–1200 total months.');
 amount(transferPercent,'Judgment transfer percentage');const sharedFraction=sharedMonths/totalMonths,maximumPercent=sharedFraction*50;
 if(transferPercent>maximumPercent+1e-10)throw new RangeError('The supplied transfer percentage exceeds half the shared-period fraction. Check the actual judgment and periods.');
 return {totalMonths,sharedMonths,sharedFraction,maximumPercent,transferPercent,fraction:transferPercent/100};
}
function transferAdditionalTax(year,taxable,annual) {
  if (annual.baselinesVerified !== true) throw new RangeError('Verify the transferring member’s same-year annual income excluding this transfer.');
  const baselineTotal = amount(annual.total,'Member’s other taxable income');
  const baselineCapital = year>=2025 ? amount(annual.capital,'Member’s other capital-source taxable income') : 0;
  const before = additionalTax({year,totalTaxable:baselineTotal,capitalTaxable:baselineCapital});
  const afterTotal = baselineTotal + taxable;
  let transferCapital = null;
  if (year>=2025 && !['unreviewed','verified'].includes(annual.capitalClassification ?? 'unreviewed')) {
    throw new RangeError('Choose whether the transfer’s capital-source classification has been verified.');
  }
  if (year>=2025 && annual.capitalClassification === 'verified') {
    transferCapital = amount(annual.transferCapital,'Verified capital-source part of the transfer');
    if (transferCapital > taxable) throw new RangeError('The verified capital-source part exceeds the taxable transfer.');
  }
  const minimumCapital = year<2025 ? 0 : transferCapital ?? 0;
  const maximumCapital = year<2025 ? 0 : transferCapital ?? taxable;
  const min = additionalTax({year,totalTaxable:afterTotal,capitalTaxable:baselineCapital+minimumCapital});
  const max = maximumCapital === minimumCapital ? min
    : additionalTax({year,totalTaxable:afterTotal,capitalTaxable:baselineCapital+maximumCapital});
  const minCapitalIncrement = min.capitalTax - before.capitalTax;
  const maxCapitalIncrement = max.capitalTax - before.capitalTax;
  return {
    threshold:before.threshold,baselineTotal,baselineCapital,afterTotal,transferCapital,
    generalIncrement:min.generalTax-before.generalTax,minCapitalIncrement,maxCapitalIncrement,
    capitalReviewPending:maxCapitalIncrement>minCapitalIncrement,
  };
}

export function pensionTransfer(p={}){
 verify(p,['routeVerified','allBalancesVerified','uniformEventVerified','classificationVerified','valuationVerified','scopeVerified']);
 const {year=2026,mode='scenario',rows,reportState='missing',instructionState='none',transferDate=''}=p;
 if(!Number.isInteger(year)||!Object.hasOwn(TRANSFER_RULES,year))throw new RangeError('Choose a supported tax year from 2023 through 2026.');
 const rules=TRANSFER_RULES[year];
 if(transferDate!==''&&parseCalendarDate(transferDate)?.getUTCFullYear()!==year)throw new RangeError('Use a valid transfer date in the selected tax year.');
 if(!['scenario','records'].includes(mode))throw new RangeError('Choose scenario or reconciled records.');
 if(!['missing','incomplete','complete'].includes(reportState)||!['none','supplied'].includes(instructionState))throw new RangeError('Choose the actual report and officer-instruction evidence states.');
 const share=transferShare(p);if(!Array.isArray(rows)||rows.length<1||rows.length>12)throw new RangeError('Supply 1–12 reconciled fund/component rows for this complete uniform event.');
 const ids=new Set(),components=rows.map(x=>{if(typeof x.id!=='string'||!x.id||ids.has(x.id))throw new RangeError('Every fund/component row needs a unique identifier.');ids.add(x.id);if(typeof x.label!=='string'||!x.label.trim()||x.label.length>120)throw new RangeError('Supply a short fund/component alias without account or identity numbers.');if(!['ordinary','exempt-contributions','new-account'].includes(x.kind))throw new RangeError('Only qualified pension transfer components are supported. Investment provident funds, rights accrual and other routes need separate analysis.');amount(x.principal,'Recorded principal');if(typeof x.returnAmount!=='number'||!Number.isFinite(x.returnAmount)||Math.abs(x.returnAmount)>1e12)throw new RangeError('Recorded return must be a finite signed amount.');const balance=x.principal+x.returnAmount;amount(balance,'Reconciled tax-basis balance');return {...x,balance,excludedFromAccumulated:x.kind!=='ordinary',grossTransfer:balance*share.fraction,transferredPrincipal:x.principal*share.fraction,transferredReturn:x.returnAmount*share.fraction};});
 const totalBalance=components.reduce((s,x)=>s+x.balance,0);if(!totalBalance||totalBalance>1e12)throw new RangeError('Supply a positive complete balance up to 1,000,000,000,000.');const excludedBalance=components.filter(x=>x.excludedFromAccumulated).reduce((s,x)=>s+x.balance,0),accumulatedBalance=totalBalance-excludedBalance,ceiling=rules.pensionCeiling*rules.multiplier,grossTransfer=totalBalance*share.fraction,excess=Math.max(0,accumulatedBalance-ceiling),exempt=Math.max(0,grossTransfer-excess),taxable=grossTransfer-exempt,baseTax=taxable*rules.rate;
 for(const x of components){x.balanceFraction=x.balance/totalBalance;x.exempt=exempt*x.balanceFraction;x.taxable=x.grossTransfer-x.exempt;x.baseTax=x.taxable*rules.rate;x.memberHalf=x.baseTax/2;x.recipientHalf=x.baseTax/2;x.recipientAfterBaseTax=x.grossTransfer-x.recipientHalf;x.memberAfterBaseTax=x.balance-x.grossTransfer-x.memberHalf;}
 let reportAmount=null;if(reportState==='complete'){amount(p.reportAmount,'Qualified savings amount on the complete current clearing report');reportAmount=p.reportAmount;verify(p,['reportReconciled']);}
 const reportMatches=reportAmount!==null&&Math.abs(reportAmount-accumulatedBalance)<.005;
 let preparation='assessing-officer-review';
 if(instructionState==='supplied')preparation='reconcile-officer-instruction';
 else if(reportState==='complete'&&!reportMatches)preparation='reconcile-report-bases';
 else if(year===2024&&!transferDate)preparation='transfer-date-review';
 else if(year<2024||(year===2024&&transferDate<'2024-07-03'))preparation='historical-instructions-review';
 else if(reportState==='complete'&&reportAmount<=ceiling)preparation='fund-evidence-review';
 const fallbackTax=grossTransfer*rules.rate,half=baseTax/2;
 const returnForm=TRANSFER_RETURN_FORM[year];
 const reporting=returnForm?{form:'1301',item:28,fields:'338/288',taxableForReview:taxable,formUrl:returnForm}:null;
 return {year,mode,transferDate,share,components,totalBalance,excludedBalance,accumulatedBalance,ceiling,pensionCeiling:rules.pensionCeiling,multiplier:rules.multiplier,rate:rules.rate,grossTransfer,excess,exempt,taxable,baseTax,memberHalf:half,recipientHalf:half,recipientAfterBaseTax:grossTransfer-half,memberAfterBaseTax:totalBalance-grossTransfer-half,reportState,reportAmount,reportMatches,instructionState,preparation,fallback:{illustrativeOnly:true,tax:fallbackTax,memberHalf:fallbackTax/2,recipientHalf:fallbackTax/2,recipientAfter:grossTransfer-fallbackTax/2,memberAfter:totalBalance-grossTransfer-fallbackTax/2,differenceFromModeledBaseTax:fallbackTax-baseTax,refund:null},incomeRecipient:'transferring member under3(ה7)(1)',fieldPreparation:reporting?`${year} Form 1301 item 28: review the taxable amount in 338/288 and confirm the applicable column.`:null,reporting,additionalTax:p.annual?.enabled===true?transferAdditionalTax(year,taxable,p.annual):null,finalTax:null,refund:null,transferApproved:false};
}
export function pensionTransferCSV(r){const rows=[['MAS selected pension-transfer event','Not a court allocation, withholding approval, transfer instruction or refund'],['Evidence',r.mode]];const walk=(o,p='')=>{for(const[k,v]of Object.entries(o)){const key=p?p+'.'+k:k;if(v!==null&&typeof v==='object')walk(v,key);else rows.push([key,v===null?'Not determined':v]);}};walk(r);if(r.additionalTax)rows.push(['Additional tax','https://www.gov.il/BlobFolder/policy/inst-05-2025/he/IncomeTax_inst-05-2025.pdf']);rows.push(['Instructions','https://www.gov.il/BlobFolder/service/regulation-of-tax-aspects/en/Service_Pages_Income_tax_annual-report-2024_transferring-savings-159b.pdf'],['Form159B','https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-130624/he/IncomeTax_employers-info-130624-2.pdf'],['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf'],['Scope','One complete uniform pension-fund event; independently established legal scope and statutory valuations; principal/return figures are recorded before withholding; no new loss, final annual tax or actual procedure is certified.']);return csv(rows.map(row=>row.map(v=>typeof v==='number'?String(v):/^[=+@-]/.test(String(v).trimStart())||[9,10,13].includes(String(v).charCodeAt(0))?"'"+v:String(v))));}
