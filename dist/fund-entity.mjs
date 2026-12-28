import {calendarMonthsAfter,parseCalendarDate} from './service-calendar.mjs';

export const FUND_ENTITY_SOURCES={lawCooperative:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=122',lawRental:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=123',companyForm:'https://www.gov.il/BlobFolder/service/reporting-and-payment-annual-tax-report-2025-companies/he/Service_Pages_Income_tax_annual-report-2026_1214-2025.pdf',judgment:'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/decision_26214-11-16/he/26214-11-16.pdf#page=5'};
const amount=(v,k)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e12)throw new RangeError(k+' must be a finite nonnegative shekel amount up to 1 trillion.');return v;},count=(v,k)=>{amount(v,k);if(!Number.isInteger(v)||v>1000000)throw new RangeError(k+' must be a whole count up to 1 million.');return v;},pct=(v,k)=>{amount(v,k);if(v>100)throw new RangeError(k+' must be between 0 and 100%.');return v;},name=(v,k)=>{if(typeof v!=='string'||!v.trim()||v.length>120)throw new RangeError('Enter '+k+' of 1–120 characters.');return v.trim();};
function base(p,checks){if(p.year!==2026)throw new RangeError('This selected entity-tax review supports 2026 only.');if(!['scenario','records'].includes(p.mode))throw new RangeError('Choose explicit scenario assumptions or reconciled records.');name(p.label,'a case alias');for(const k of ['scopeVerified','recordsVerified',...checks])if(p[k]!==true)throw new RangeError('Establish or explicitly assume the required evidence: '+k+'.');}
const done=(p,kind,data)=>({kind,year:2026,mode:p.mode,label:p.label.trim(),inputs:structuredClone(p),...data,sources:FUND_ENTITY_SOURCES,finalTax:null,approvedStatus:null,approvedRelief:null,approvedLoss:null,refund:null,deadline:null,filesAnything:false,makesPayment:false});

export function cooperativeAnnualRebate({taxableIncome, memberTransactions, totalTransactions,
  paid, accountingEnd, paymentDate, applicableThrough = '', confirmed} = {}) {
 if (confirmed !== true) throw new RangeError('Confirm the accounting period, payment, transaction totals and member allocation.');
 const periodEnd = parseCalendarDate(accountingEnd);
 const ordinaryReference = calendarMonthsAfter(accountingEnd, 9);
 if (!ordinaryReference || !parseCalendarDate(paymentDate) || paymentDate < accountingEnd) {
  throw new RangeError('Enter a valid accounting-year end and an actual payment date on or after that date.');
 }
 if (periodEnd.getUTCFullYear() < 2023 || periodEnd.getUTCFullYear() > 2026) {
  throw new RangeError('This worksheet covers accounting years ending in 2023 through 2026.');
 }
 if (applicableThrough && (!parseCalendarDate(applicableThrough) || applicableThrough < ordinaryReference)) {
  throw new RangeError('Enter an applicable later date on or after the nine-month reference.');
 }
 const toAgorot = (value, label) => {
  amount(value,label);
  const cents = Math.round(value * 100);
  if (Math.abs(value - cents / 100) > 0.0000001) {
   throw new RangeError(label + ' must have at most two decimal places.');
  }
  return BigInt(cents);
 };
 const all = toAgorot(totalTransactions,'Total transactions');
 const member = toAgorot(memberTransactions,'Member transactions');
 const income = toAgorot(taxableIncome,'Taxable income before the rebate');
 const payment = toAgorot(paid,'Rebate actually paid');
 if (all === 0n || member > all || (member === 0n && payment !== 0n)) {
  throw new RangeError('Reconcile total transactions, member transactions and the rebate paid.');
 }
 // Use the largest payable amount in agorot that stays within the exact proportional cap.
 const cap = Number(income * member / all) / 100;
 const timely = paymentDate <= (applicableThrough || ordinaryReference);
 const deduction = timely ? Math.min(paid,cap) : 0;
 return {
  ordinaryReference, appliedDate: applicableThrough || ordinaryReference, timely,
  memberShare: Number(member) / Number(all), cap, deduction,
  deemedReceiptDate: timely && payment > 0n ? accountingEnd : null,
  unreconciledPayment: Number(payment - BigInt(Math.round(deduction * 100))) / 100,
 };
}
export function cooperativeMembership(p={}){
 const individuals=count(p.individualMembers,'Eligible individual members'),cooperatives=count(p.cooperativeMembers,'Eligible cooperative members'),underlying=count(p.underlyingMembers,'Underlying members of the member cooperatives'),agricultural=count(p.agriculturalMajorityMembers,'Members whose own income is mostly agricultural'),total=individuals+cooperatives;if(total===0||total>1000000||agricultural>total)throw new RangeError('Reconcile total membership and the qualifying agricultural-member count.');
 const type=cooperatives===0?'individuals':individuals===0?'cooperatives':'mixed',minimumPassed=type==='individuals'?individuals>=40:type==='cooperatives'?cooperatives>=5&&underlying>=200:individuals>=30&&cooperatives>=5,agriculturalSharePct=agricultural/total*100,agriculturalPassed=agricultural*100>=total*51;
 return{type,individuals,cooperatives,underlying,total,agricultural,agriculturalSharePct,minimumPassed,agriculturalPassed,numericConditionsPassed:minimumPassed&&agriculturalPassed};
}
export function cooperativeTax(p={}){
 base(p,['membershipVerified','businessVerified','incomeAllocationVerified','ordinaryThreePctVerified','ordinaryEntityRegimeVerified']);const membership=cooperativeMembership(p);if(!membership.numericConditionsPassed)throw new RangeError('The selected section 129 membership minimum or at-least-51% agricultural-member condition is not met.');if(!['members-only','insignificant-nonmembers','occasional-nonmembers'].includes(p.businessRelation)||p.majorityMarketingProcessing!==true)throw new RangeError('Establish actual member dealings and predominantly marketing/processing of members’ agricultural produce.');
 const turnover=amount(p.turnover,'Actual annual business turnover'),marketingProcessing=amount(p.marketingProcessing,'Reconciled taxable marketing/processing income'),inputsEquipment=amount(p.inputsEquipment,'Reconciled taxable agricultural inputs/equipment income'),ownAgriculture=amount(p.ownAgriculture,'Reconciled taxable cooperative agricultural income'),ordinaryOther=amount(p.ordinaryOther,'Other taxable income in this selected ordinary entity framework');
 const throughPct=ownAgriculture>0?pct(p.membersAgricultureThroughPct,'Members’ agricultural income marketed through the cooperative · %'):null,agricultureQualifies=ownAgriculture===0||throughPct>90,eligibleIncome=marketingProcessing+inputsEquipment+(agricultureQualifies?ownAgriculture:0),excludedAgriculture=agricultureQualifies?0:ownAgriculture,totalIncome=marketingProcessing+inputsEquipment+ownAgriculture+ordinaryOther,turnoverLimit=turnover*.03,reducedBase=Math.min(eligibleIncome,turnoverLimit),ordinaryBase=totalIncome-reducedBase,reducedTax=reducedBase*.20,ordinaryTax=ordinaryBase*.23,taxComponent=reducedTax+ordinaryTax,ordinaryReference=totalIncome*.23;
 return done(p,'cooperative',{membership,turnover,totalIncome,throughPct,agricultureQualifies,eligibleIncome,excludedAgriculture,turnoverLimit,reducedBase,ordinaryBase,reducedRate:.20,ordinaryRate:.23,reducedTax,ordinaryTax,taxComponent,ordinaryReference,selectedReduction:ordinaryReference-taxComponent});
}
export function cooperativeRestoration(p={}){
 base(p,['historicalReliefVerified','distributionTracingVerified','rateHistoryVerified','priorRestorationVerified','paymentMappingVerified']);if(!Number.isInteger(p.originalYear)||p.originalYear<1900||p.originalYear>2026)throw new RangeError('Establish the actual original relieved-profit year, not a future cohort.');const pool=amount(p.pool,'Original independently established reduced-tax taxable-profit pool'),priorRestoredBase=amount(p.priorRestoredBase,'Prior taxable-profit basis already restored'),currentRestoredBase=amount(p.currentRestoredBase,'Taxable-profit basis actually traced to this distribution/return');if(priorRestoredBase+currentRestoredBase>pool)throw new RangeError('The current traced taxable-profit basis plus earlier restoration exceeds the original pool.');const originalOrdinaryPct=pct(p.originalOrdinaryPct,'Actual original ordinary rate'),originalReducedPct=pct(p.originalReducedPct,'Actual original reduced rate');if(originalOrdinaryPct<=originalReducedPct)throw new RangeError('The established original ordinary rate must exceed the original reduced rate for this restoration case.');const rateDifferencePct=originalOrdinaryPct-originalReducedPct,restorationPrincipal=currentRestoredBase*rateDifferencePct/100,matchedCurrentPayment=amount(p.matchedCurrentPayment,'Actual payment mapped to this same restoration principal');
 return done(p,'restoration',{originalYear:p.originalYear,pool,priorRestoredBase,currentRestoredBase,remainingPool:pool-priorRestoredBase-currentRestoredBase,originalOrdinaryPct,originalReducedPct,rateDifferencePct,restorationPrincipal,matchedCurrentPayment,unpaidPrincipal:Math.max(0,restorationPrincipal-matchedCurrentPayment),paymentAbovePrincipal:Math.max(0,matchedCurrentPayment-restorationPrincipal),statutoryPeriodReference:'Section 129(b): within 30 days of the actual distribution/return. No operative due date is calculated.'});
}
const tri=(v,k)=>{if(![true,false,'unknown'].includes(v))throw new RangeError('Establish '+k+' as true, false or unknown.');return v;};
export function providentRentalTax(p={}){
 base(p,['fundStatusVerified','buildingHistoryVerified','businessClassificationVerified','taxableBasesVerified','otherRegimesVerified']);if(p.providentFund!==true)throw new RangeError('Establish the actual provident-fund taxpayer. An individual saver or private landlord cannot use this fund-level rule.');if(!Array.isArray(p.rows)||p.rows.length<1||p.rows.length>12)throw new RangeError('Enter 1–12 distinct building records.');const seen=new Set(),rows=p.rows.map(x=>{const alias=name(x.alias,'a building alias'),key=alias.normalize('NFKC').toLowerCase();if(seen.has(key))throw new RangeError('Remove duplicate underlying building records and use distinct aliases.');seen.add(key);const taxableIncome=amount(x.taxableIncome,'Independently established building taxable income'),builtByFund=tri(x.builtByFund,'construction by the fund itself or through others'),rentalBusiness=tri(x.rentalBusiness,'rental-business classification'),year=x.constructionYear;if(year!==null&&(!Number.isInteger(year)||year<1900||year>2026))throw new RangeError('Construction commencement must be an established year1900–2026 or null for unresolved timing.');let eligible,reason;if(builtByFund===false){eligible=false;reason='Not built by the fund itself or through others; actual separate regime required.';}else if(rentalBusiness===false){eligible=false;reason='Not the stated rental business; actual separate regime required.';}else if(year!==null&&year<1991){eligible=false;reason='Construction began before 1991; actual separate regime required.';}else{if(builtByFund==='unknown'||rentalBusiness==='unknown'||year===null)throw new RangeError('A necessary construction/fund-building/business fact remains unresolved for '+alias+'.');eligible=true;reason='Established fund-built rental business; construction began 1991 or later.';}return{alias,taxableIncome,constructionYear:year,builtByFund,rentalBusiness,eligible,reason,coveredIncome:eligible?taxableIncome:0,taxComponent:eligible?taxableIncome*.20:0};});const sum=k=>rows.reduce((s,r)=>s+r[k],0);
 return done(p,'rental',{rows,enteredIncome:sum('taxableIncome'),coveredIncome:sum('coveredIncome'),outsideSelectedRule:sum('taxableIncome')-sum('coveredIncome'),rate:.20,taxComponent:sum('taxComponent')});
}
export function fundEntityCSV(r){const rows=[['MAS special entity components','Selected 2026 reconciliation'],['Status','No approved status/relief, final tax, loss, refund, deadline or filing.']];const walk=(v,k)=>{if(v&&typeof v==='object')for(const[a,b]of Object.entries(v))walk(b,k?k+'.'+a:a);else rows.push([k,v===null?'Not determined':v]);};walk(r,'result');return '\uFEFF'+rows.map(a=>a.map(v=>{let s=String(v??'');if(typeof v!=='number'&&/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
