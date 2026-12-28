export const DEEMED_SOURCES={law:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=82',circular:'https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-20-2018/he/Policy_IncomeTaxProfessionalInst_hoz-20-2018-acc.pdf',amendment:'https://fs.knesset.gov.il/25/law/25_lsr_12992539.pdf'};
const amount=(n,s,signed=false)=>{if(typeof n!=='number'||!Number.isFinite(n)||n<(signed?-1e12:0)||n>1e12)throw new RangeError(s+' must be a finite '+(signed?'signed':'nonnegative')+' amount up to 1 trillion.');return n;};
const text=(s,name)=>{if(typeof s!=='string'||!s.trim()||s.length>120)throw new RangeError('Enter '+name+' up to 120 characters.');return s.trim();};
function calendarDay(value, label) {
 const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value) : null;
 if (!date || !Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== value) throw new RangeError(`Enter a valid ${label}.`);
 return value;
}
const confirm=(p,ks)=>{for(const k of ks)if(p[k]!==true)throw new RangeError('Confirm '+k+' and reconcile the actual statutory records.');};
const common=(p,kind)=>{if(p.year!==2026)throw new RangeError('These selected components use the current framework for a 2026 review only.');if(!['scenario','records'].includes(p.mode))throw new RangeError('Choose scenario assumptions or independently reconciled records.');confirm(p,['scopeVerified','recordsVerified']);return {kind,year:2026,mode:p.mode,label:text(p.label,'a case alias'),inputs:structuredClone(p),sources:DEEMED_SOURCES,legalDecision:null,actualLiability:null,shareholderTax:null,refund:null,deadline:null,filesAnything:false};};
export function deemedProfitSnapshot(p={}){
 const r=common(p,'snapshot');confirm(p,['componentsVerified','bookCapVerified','transparentVerified']);const taxable=amount(p.cumulativeTaxable,'Cumulative taxable income'),exempt=amount(p.cumulativeExempt,'Cumulative exempt income'),land=amount(p.additionalLandGain,'Land gain not already counted'),tax=amount(p.taxOnIncome,'Tax on the included income'),dividends=amount(p.dividendsToDate,'Dividends distributed through this snapshot'),loss=amount(p.unoffsetLoss,'Unoffset losses'),books=amount(p.profits302,'Actual statutory section302(b) profits',true),capitalized=amount(p.capitalizedProfits,'Capitalized profits'),transparent=amount(p.unbookedTransparentNet,'Allocated transparent profits not already in books, net of their tax'),taxAlternative=taxable+exempt+land-tax-dividends-loss,bookCap=books+capitalized+transparent;
 return {...r,taxAlternative,bookCap,accumulated:Math.min(taxAlternative,bookCap),limitingSide:taxAlternative===bookCap?'equal':taxAlternative<bookCap?'tax-alternative':'book-cap',negativeBalance:Math.max(0,-Math.min(taxAlternative,bookCap)),approvedProfitBalance:null};
}
export function deemedDistributionEnvelope(p={}){
 const r = common(p, 'envelope');
 confirm(p, ['statusVerified', 'balancesVerified', 'cohortVerified', 'frameworkVerified']);
 if (!Number.isInteger(p.targetYear) || p.targetYear < 1950 || p.targetYear > 2026) throw new RangeError('Enter an actual calendar profit year from 1950 through 2026.');
 const reviewDate = calendarDay(p.reviewDate ?? '2026-12-31', '2026 review date');
 if (!reviewDate.startsWith('2026-')) throw new RangeError('Enter a valid 2026 review date.');
 const distributionCutoff = `${p.targetYear + 5}-12-31`;
 const firstDateAfterWindow = `${p.targetYear + 6}-01-01`;
 const fiveYearsComplete = reviewDate >= firstDateAfterWindow;
 const end = amount(p.targetEnd, 'Target-year end statutory accumulated profits', true);
 const prior = amount(p.priorEnd, 'Preceding-year end statutory accumulated profits', true);
 const divDuring = amount(p.dividendsDuringTarget, 'Dividends distributed during the target year');
 const fromTarget = amount(p.distributedFromTarget, 'Actual dividends allocated to that target-year cohort through review');
 const byCutoff = amount(p.distributedByCutoff ?? fromTarget, 'Same-cohort dividends through the five-year cutoff or earlier review date');
 if (byCutoff > fromTarget) throw new RangeError('The cutoff amount must be included in the total through review.');
 if (!fiveYearsComplete && byCutoff !== fromTarget) throw new RangeError('The five-year window is still open. Use dividends paid through the review date in both amounts.');
 const recent = amount(p.decisionPriorEnd, 'End 2025 statutory accumulated profits', true);
 const directed = amount(p.suppliedDirective, 'Separately supplied proposed/directed amount');
 const annualProfit = end - prior + divDuring, halfAnnual = Math.max(0, annualProfit * .5);
 const annualRoom = Math.max(0, halfAnnual - fromTarget);
 const targetRetentionRoom = Math.max(0, end - 6000000), recentRetentionRoom = Math.max(0, recent - 6000000);
 const aboveThreshold = end > 10000000;
 const underHalfDistributed = annualProfit > 0 && byCutoff < halfAnnual;
 const numericalConditions = fiveYearsComplete && aboveThreshold && underHalfDistributed;
 const capacity = numericalConditions ? Math.min(annualRoom, targetRetentionRoom, recentRetentionRoom) : 0;
 return {...r,targetYear:p.targetYear,reviewDate,distributionCutoff,firstDateAfterWindow,targetEnd:end,priorEnd:prior,dividendsDuringTarget:divDuring,distributedByCutoff:byCutoff,distributedFromTarget:fromTarget,decisionPriorEnd:recent,annualProfit,halfAnnual,annualRoom,targetRetentionRoom,recentRetentionRoom,fiveYearsComplete,aboveThreshold,underHalfDistributed,numericalConditions,threshold:10000000,retentionFloor:6000000,capacity,suppliedDirective:directed,directiveLessEnvelope:directed-capacity,withinNumericalEnvelope:directed<=capacity,directorConditionsEstablished:false,directiveValidity:null};
}

/** §77(b) direction and subsequent tax notice, with a separate payment reference. */
export function deemedAssessmentDates(p = {}) {
 const r = common(p, 'assessment');
 confirm(p, ['directionVerified', 'noticeVerified']);
 const directionDate = calendarDay(p.directionDate, 'Director’s decision date');
 const assignedDate = calendarDay(p.assignedDate, 'Director-assigned dividend date');
 if (!directionDate.startsWith('2026-')) throw new RangeError('Enter a Director’s decision in calendar year 2026 for this worksheet.');
 if (!['none','section183','section184','other'].includes(p.noticeKind)) throw new RangeError('Choose the assessment notice or order in the record.');
 const deliveredOn = p.deliveredOn ? calendarDay(p.deliveredOn, 'actual notice delivery date') : null;
 const verifiedDueOn = p.verifiedDueOn ? calendarDay(p.verifiedDueOn, 'verified payment due date') : null;
 if (p.noticeKind === 'none' && (deliveredOn || verifiedDueOn)) throw new RangeError('Select the applicable notice type before entering payment dates.');
 if (deliveredOn && deliveredOn < directionDate) throw new RangeError('Use the notice that followed this direction and verify its delivery date.');
 if (verifiedDueOn && deliveredOn && verifiedDueOn < deliveredOn) throw new RangeError('The entered due date is before delivery. Check the actual assessment record.');
 const paymentSection = p.noticeKind === 'section183' ? '183' : p.noticeKind === 'section184' ? '184' : null;
 if (paymentSection && !deliveredOn) throw new RangeError('Enter the verified delivery date for this notice or order.');
 const nominalDueOn = paymentSection
  ? calendarDay(new Date(Date.parse(deliveredOn) + 15 * 86400000).toISOString().split('T')[0], 'calendar payment reference')
  : null;
 return { ...r, directionDate, assignedDate, assignedTaxYear:Number(assignedDate.slice(0,4)),
  circularYearEndReference:'2025-12-31', circularInterestReference:directionDate,
  noticeKind:p.noticeKind, deliveredOn, paymentSection, nominalDueOn, verifiedDueOn,
  dueDateDiscrepancy:Boolean(nominalDueOn && verifiedDueOn && nominalDueOn !== verifiedDueOn) };
}
export function deemedOwnershipChain(p={}){
 const r=common(p,'chain');confirm(p,['directiveVerified','ownershipVerified','companyStatusVerified','treeVerified']);const value=amount(p.directedDividend,'Actually established directed dividend'),ids=new Set(),companyAliases=new Set(),recipients=new Map(),flows=[];let count=0;
 const walk=(node,income,share,path,depth)=>{if(!node||typeof node!=='object'||depth>6||++count>60)throw new RangeError('Use a tree of up to60nodes and6levels; reconcile wider/reconverging/circular structures separately.');const id=text(node.id,'a unique node reference');if(ids.has(id))throw new RangeError('Repeated/circular node reference: reconcile an actual tree first.');ids.add(id);const label=text(node.label,'an owner/company alias');if(!['closely-held','recipient'].includes(node.kind))throw new RangeError('Establish the actual company/terminal-recipient classification.');
  if(node.kind==='recipient'){if(node.owners?.length)throw new RangeError('A terminal recipient cannot have active downstream owner records.');const key=label.normalize('NFKC').toLowerCase(),v=recipients.get(key)??{alias:label,amount:0,effectiveShare:0,paths:[]};v.amount+=income;v.effectiveShare+=share*100;v.paths.push({path:[...path,label],amount:income,effectiveShare:share*100});recipients.set(key,v);return;}
  const alias=label.normalize('NFKC').toLowerCase();if(companyAliases.has(alias))throw new RangeError('The same intermediate company appears more than once: reconcile the corporate graph separately.');companyAliases.add(alias);if(!Array.isArray(node.owners)||!node.owners.length||node.owners.length>10)throw new RangeError('Each closely held company needs1–10complete ownership edges.');let sum=0;for(const x of node.owners){if(!x||typeof x.percentage!=='number'||!Number.isFinite(x.percentage)||x.percentage<0||x.percentage>100)throw new RangeError('Every ownership share must be from0%to100%.');sum+=x.percentage;}if(Math.abs(sum-100)>1e-8)throw new RangeError('The established profit-allocation shares at each company must sum to100%.');flows.push({company:label,incoming:income,effectiveShare:share*100,depth});for(const x of node.owners)walk(x.node,income*x.percentage/100,share*x.percentage/100,[...path,label],depth+1);
 };
 if(p.root?.kind!=='closely-held')throw new RangeError('Start with the original closely held company named in the actual direction.');walk(p.root,value,1,[],0);const terminalRows=[...recipients.values()];return {...r,directedDividend:value,flows,recipients:terminalRows,terminalTotal:terminalRows.reduce((s,x)=>s+x.amount,0),terminalShare:terminalRows.reduce((s,x)=>s+x.effectiveShare,0),intermediateIncomeTaxableUnder78:false,taxAtRecipients:null,actualDistribution:null};
}
export function deemedTaxDebt(p = {}) {
 const r = common(p, 'debt');
 confirm(p, ['assessmentVerified', 'dueAndPaymentsVerified', 'originalCompanyVerified']);
 if (!Array.isArray(p.rows) || !p.rows.length || p.rows.length > 20) throw new RangeError('Enter 1–20 distinct assessed-shareholder tax records.');
 const asOf = p.asOf === undefined ? null : calendarDay(p.asOf, '2026 balance date');
 if (asOf && !asOf.startsWith('2026-')) throw new RangeError('Enter a valid 2026 balance date.');
 const seen = new Set();
 const rows = p.rows.map(x => {
  const alias = text(x?.alias, 'a shareholder tax-record alias'), key = alias.normalize('NFKC').toLowerCase();
  if (seen.has(key)) throw new RangeError('Aggregate each same assessed person’s record once.');
  seen.add(key);
  const dueOn = asOf ? calendarDay(x.dueOn, 'payment due date for ' + alias) : null;
  const duePassed = !asOf || dueOn < asOf;
  const assessed = amount(x.assessed, 'Tax attributable to this §77/§78 deemed dividend');
  const paidByDue = amount(x.paidByDue, 'Payments credited by the earlier of the due date and the balance date');
  const paidLater = amount(x.paidLater, 'Payments credited after the due date through the balance date');
  if (!duePassed && paidLater > 0) throw new RangeError('The due date for ' + alias + ' has not passed. Include only credits through the selected date.');
  const openBeforeLaterCredits = Math.max(0, assessed - paidByDue);
  const unpaidAtDue = duePassed ? openBeforeLaterCredits : null;
  const remaining = Math.max(0, openBeforeLaterCredits - paidLater);
  return {alias,dueOn,duePassed,assessed,paidByDue,paidLater,unpaidAtDue,remaining,
   companyExposure:duePassed ? remaining : 0,unassignedPayment:Math.max(0,paidByDue+paidLater-assessed)};
 });
 const sum = key => rows.reduce((total, row) => total + (row[key] ?? 0), 0);
 return {...r,asOf,rows,unpaidAtDue:sum('unpaidAtDue'),remainingUnpaid:sum('remaining'),unassignedPayment:sum('unassignedPayment'),
  originalCompanyExposureReference:sum('companyExposure'),additionalCompanyIncomeTax:0,interest:null,enforceability:null};
}
export function laterDeemedProfitDistribution(p={}){
 const r=common(p,'later');confirm(p,['chargedProfitVerified','cohortTracingVerified','recipientTreatmentVerified']);const opening=amount(p.alreadyTaxChargedProfit,'Original profit amount charged under77/78'),prior=amount(p.priorExcludedDistributions,'Prior actual distributions already using this same80pool');if(prior>opening)throw new RangeError('Prior section80use cannot exceed the same tax-charged profit cohort.');if(!Array.isArray(p.events)||!p.events.length||p.events.length>20)throw new RangeError('Enter1–20ordered actual distribution events.');let remaining=opening-prior;const ids=new Set();const rows=p.events.map(x=>{const alias=text(x?.alias,'a unique actual-distribution alias');if(ids.has(alias))throw new RangeError('Distribution aliases must be unique.');ids.add(alias);const actual=amount(x.actual,'Actual distribution'),mapped=amount(x.mapped,'Independently traced amount from this already-tax-charged cohort');if(mapped>actual||mapped>remaining)throw new RangeError('Mapped section80amount exceeds the actual distribution or unused same-cohort pool.');const start=remaining;remaining-=mapped;return {alias,openingPool:start,actual,mapped,excludedFromRepeatIncome:mapped,otherDistributionUnclassified:actual-mapped,closingPool:remaining};});return {...r,alreadyTaxChargedProfit:opening,priorExcludedDistributions:prior,openingUnusedPool:opening-prior,rows,totalExcluded:rows.reduce((s,x)=>s+x.mapped,0),otherDistributionUnclassified:rows.reduce((s,x)=>s+x.otherDistributionUnclassified,0),closingPool:remaining,oldTaxDebtCancelled:false,shareSaleBasisAdjustment:null,taxDueOnUnclassified:null};
}
/** Paired §88 input adjustments described in Tax Authority Circular 20/2018, p. 6. */
export function deemedProfitShareSale(p = {}) {
 const result = common(p, 'sale');
 confirm(p, ['chargedProfitVerified', 'saleScopeVerified']);
 const proceeds = amount(p.sellerProceeds, 'Seller’s consideration before this adjustment');
 const buyerCost = amount(p.buyerOriginalCost, 'Buyer’s original cost before this adjustment');
 const adjustment = amount(p.undistributedChargedProfit, 'Already-charged profit attributable to the shares sold');
 if (adjustment > Math.min(proceeds, buyerCost)) {
  throw new RangeError('The entered adjustment exceeds the seller’s consideration or the buyer’s original cost. Reconcile both amounts before applying it.');
 }
 return { ...result, sellerProceeds: proceeds, buyerOriginalCost: buyerCost, adjustment,
  adjustedSellerProceeds: proceeds - adjustment, adjustedBuyerOriginalCost: buyerCost - adjustment,
  capitalGain: null, capitalGainsTax: null };
}
export function deemedCSV(r){const rows=[['MAS selected deemed-distribution component','2026review'],['Status','No director decision, assessment, liability finding, cash distribution, refund, deadline or filing.'],['Precision','Numeric arithmetic remains unrounded; displayed amounts round independently to cents.']];const walk=(v,k)=>{if(v&&typeof v==='object')for(const [a,b]of Object.entries(v))walk(b,k?k+'.'+a:a);else rows.push([k,v===null?'Not determined':v]);};walk(r,'result');return '\uFEFF'+rows.map(row=>row.map(x=>{let s=String(x??'');if(typeof x!=='number'&&/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
