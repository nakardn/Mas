import {parseCalendarDate,serviceCalendarReference} from './service-calendar.mjs';

export const DIGITAL_PAYMENT_SALE_MIN = '2024-01-01';
export const DIGITAL_PAYMENT_SALE_MAX = '2026-12-31';

export function digitalPaymentSaleDates({saleDate, filedOn = '', confirmed} = {}) {
 if (typeof saleDate !== 'string' || saleDate < DIGITAL_PAYMENT_SALE_MIN || saleDate > DIGITAL_PAYMENT_SALE_MAX) return null;
 const result = serviceCalendarReference(
  {serviceDate:saleDate, filingDate:filedOn, serviceConfirmed:confirmed}, {days:30},
 );
 if (result.status !== 'reference') return null;
 return {reference:result.calendarReference, comparison:result.comparison};
}

export function fundStatusChangeDates({noticeDate, paidOn='', confirmed}={}){
 if(confirmed!==true)return {status:'verify-notice'};
 if(!parseCalendarDate(noticeDate))return {status:'check-dates'};
 const deemedSaleDate=noticeDate.slice(0,4)+'-12-31';
 const result=serviceCalendarReference({serviceDate:deemedSaleDate,filingDate:paidOn,serviceConfirmed:true},{days:30});
 if(result.status!=='reference'||result.comparison==='check-filing-date')return {status:'check-dates'};
 return {status:'reference',deemedSaleDate,paymentReference:result.calendarReference,comparison:result.comparison};
}

const rdWindows=[
 {start:'2016-07-01',end:'2019-06-30',label:'the original subscription window'},
 {start:'2023-07-31',end:'2026-12-31',label:'the revived subscription window'}
];

export function deferredExitGain({realGain,daysToExit,totalDays,routeVerified,verifiedRatePercent}){
 if(routeVerified!==true||!Number.isFinite(realGain)||realGain<0||
    !Number.isSafeInteger(daysToExit)||daysToExit<0||!Number.isSafeInteger(totalDays)||totalDays<=daysToExit)return null;
 const share=daysToExit/totalDays;
 const taxableGain=realGain*share;
 if(verifiedRatePercent===undefined)return {share,taxableGain};
 if(!Number.isFinite(verifiedRatePercent)||verifiedRatePercent<0||verifiedRatePercent>100)return null;
 return {share,taxableGain,taxComponent:taxableGain*(verifiedRatePercent/100)};
}

function calendarTimestamp(date){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date.startsWith('0000-'))return null;
 const parsed=new Date(date+'T00:00:00Z');
 if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)return null;
 return parsed.getTime();
}

export function exitHoldingPeriods({cessationDate,acquisitionDate='',saleDate=''}={}){
 const day=86400000;
 const cessation=calendarTimestamp(cessationDate);
 if(cessation===null||cessationDate==='0001-01-01')return null;
 const deemedSaleDate=new Date(cessation-day).toISOString().slice(0,10);
 if(acquisitionDate===''&&saleDate==='')return {deemedSaleDate};
 const acquisition=calendarTimestamp(acquisitionDate),sale=calendarTimestamp(saleDate);
 if(acquisition===null||sale===null||acquisition>=cessation||sale<=cessation)return null;
 return {deemedSaleDate,daysToExit:(cessation-acquisition)/day,totalDays:(sale-acquisition)/day};
}

export function rdSubscriptionWindow(date){
 if(calendarTimestamp(date)===null)return null;
 const window=rdWindows.find(({start,end})=>date>=start&&date<=end);
 return window?`The payment date falls within ${window.label}. Check the offering, company approvals and the applicable loss-recognition year separately.`:
  'The payment date falls outside both subscription windows in the reviewed enactments. The temporary provision’s 2028 sunset is a separate date.';
}

export const REPO_RECORD_CHECKS={
 repo:[
  'The parties meet the Act’s corporate and financial-institution or State requirements.',
  'The transferred securities are covered by the Act and passed for consideration.',
  'The recipient can deal in the securities, including selling them to someone else.',
  'The contract sets the conditions and amount or pricing method for returning the securities or equivalent securities.',
 ],
 exposure:[
  'Both parties are covered by a qualifying framework agreement under the Act.',
  'Cash or securities were transferred at an agreed time or on an agreed condition to limit the recipient’s exposure.',
  'The transfer was separate from early repayment of an obligation under the agreement.',
  'The recipient can deal in the transferred asset, including selling it to someone else.',
 ],
};

export function repoSaleReference({type,verified=[],agreement}={}) {
 const checks=Object.hasOwn(REPO_RECORD_CHECKS,type)?REPO_RECORD_CHECKS[type]:null;
 if(!checks||checks.some((_,index)=>verified[index]!==true))return 'definition-review';
 if(agreement==='different')return 'contract-review';
 return agreement==='default'?'sale-reference':'agreement-review';
}

export const REPO_PROCEEDING_START = '2026-02-01';

export function repoProceedingReference({startedOn='',pendingPartTen}={}) {
 if (!parseCalendarDate(startedOn)) return 'check-start';
 if (startedOn >= REPO_PROCEEDING_START) return 'amended-definition';
 if (pendingPartTen === true) return 'prior-part-ten';
 return 'before-amendment';
}

export const CAPITAL_ROUTES={
 digital:{
  title:'Sell, swap or spend cryptocurrency',
  tag:'§§88–91 · אמצעי תשלום מבוזר',
  section:'88',
  forms:'investor',
  intro:'An individual holding cryptocurrency as an investment can have a capital disposal when selling it for cash, swapping it for another coin or spending it on a purchase. A swap can matter even when no cash reaches your bank.',
  checks:[
   'Keep the acquisition and disposal records, including exchange statements and dates. For a swap or purchase, document the shekel value on the transaction date. For goods with a stated price, the Tax Authority circular uses that price.',
   'Reconcile the original and adjusted costs of the units disposed of and any eligible selling expenses. Keep the wallet addresses and transfer IDs with your private records. Business trading, mining and other token arrangements need their own classification.',
   'Prepare the individual Form 1399י sale notice with the gain or loss and reconcile any advance payment. In the annual return, follow the year’s instructions for the virtual-currency declaration, annex and workpaper.',
  ],
  next:'For a verified capital disposal, check the ordinary 30-day notice reference below. For a supported 2026 transaction, the ordinary disposal worksheet can calculate the gain and rate component once you have verified the tax bases.',
  sources:[
   ['Tax Authority Circular 5/2018 · §§3.1.1–3.1.5','./legal/evidence/followup-procedure-digital-payment-circular-2018.pdf#page=3'],
   ['Tax Authority · Form 1399י sale-notice service','https://www.gov.il/he/service/declaration-assets-sale-itc1399'],
   ['Tax Authority · 2025 annual guide, virtual-currency annex','./legal/evidence/followup-procedure-rate-guide-2025.pdf#page=47'],
  ],
 },
 repo:{
  title:'Securities repurchase and exposure transfers',
  tag:'§101א(a)(13) · TAX CLASSIFICATION',
  section:'101א',
  forms:'investor',
  intro:'In a repo, one party transfers securities for cash and agrees to buy equivalent securities back later. An exposure transfer instead moves cash or securities to manage exposure under a qualifying framework agreement.',
  checks:[
   'Identify which transaction you have. Keep the signed framework and confirmations, the parties, the securities and cash, and the dates and terms of both legs.',
   'Check §4 of the Financial Assets Agreements Act for the sale rule and any express agreement that changes it. Preserve the records of any income payments, collateral substitutions or close-out.',
   'For loan treatment for income tax, identify the regulation made under §101א(a)(13), its effective date and the conditions that cover this transaction.'
  ],
  next:'The 2006 Act establishes the power to prescribe loan treatment. MAS has yet to verify an operative regulation for these transactions. The checklist prepares the records for classification.'
 },
 conversion:{title:'A capital asset becomes business inventory',tag:'A DEEMED SALE IS DIFFERENT FROM PAYMENT',section:'100',forms:'business',intro:'Section 100 distinguishes the stated four-year holding boundary and defers payment in the described deemed-sale branch.',checks:['Establish the actual conversion and assessor conditions, original acquisition history, asset classification and complete value/basis records.','Identify which side of the statutory four-year boundary applies. A fixed-asset-to-stock entry is not the reverse section 85 stock-to-fixed-asset event.','Trace later whole/partial inventory sales and actual consideration; keep deferred capital tax and subsequent business income separate. Property-tax rules require their own analysis.'],next:'Use the worksheet to carry the verified cost into stock or apply the partial-sale limit to the existing unpaid conversion tax. Check the asset-specific rule and the accepted change-of-use date first.'},
 revaluation:{title:'A dividend from revaluation reserves',tag:'ACCOUNTING RESERVES DO NOT DECIDE TAX ACTIVATION',section:'100א1',forms:'company',intro:'Section 100A1 concerns a company distributing profits from increases in an asset’s book value. The enacted definition excludes family companies and statutory REITs.',checks:['Check the company type, the actual distribution date and source, and the prescribed types of untaxed surplus. Verify the cumulative threshold from acquisition and the rule in force on the distribution date.','For an asset outside Israel, verify the approved regulations to prevent double taxation and their effective date under §42(g) of the 2013 Act.','Keep the asset acquisition records, tax basis, accounts, distribution resolution and any later sale or foreign tax records.'],next:'A 2025 consultation draft proposes implementing rules. Final regulations for the relevant asset and date must be verified before calculating a deemed sale, new basis or tax.'},
 fund:{title:'A mutual fund changes tax status',tag:'FUND TAX AND UNIT-HOLDER BASIS ARE SEPARATE',section:'88א',forms:'investor',intro:'A taxable-to-exempt fund notice can create fund-level deemed sales and specific investor basis consequences.',checks:['Identify the actual fund type, prescribed notice and transition year. Fund labels and foreign descriptions are not enough.','Reconcile the fund’s deemed asset disposals/income and manager payment separately from any investor cash event.','Verify the actual unit-holder exemption category before recording the specified new acquisition day and original cost. Keep relevant notices and fund certificates.'],next:'Compare the date of the fund manager’s payment with the 30-day calendar reference below. Confirm the holder’s category and unit value before changing a cost record.'},
 sale:{title:'One ordinary disposal',tag:'VALUE → COST → INFLATION → REAL GAIN → RATE',section:'91',forms:'investor',intro:'Start with the actual asset and statutory acquisition history. A sale receipt is not the gain, and a rate ceiling is not the final annual bill.',checks:['Verify resident individual, investment rather than business income, actual disposal, original acquisition history on or after 1 January 2012 and applicable asset category. Gift/inheritance dates can carry over.','Reconcile statutory gross value, eligible selling expenses and complete nominal/adjusted remaining tax bases. Include required depreciation and basis adjustments without deducting costs twice.','Establish the permitted loss used, other ordinary taxable income, statutory age-60 entitlement for this year and substantial-shareholder sale/prior-twelve-month status where relevant. Keep credits, withholding and additional tax separate.'],next:'The optional worksheet calculates one confirmed 2026 component before personal relief and additional tax. It does not certify bases, losses, filing duties or final liability.'},
 replacement:{title:'Replace a depreciable asset',tag:'DEFERRAL REDUCES THE REPLACEMENT BASIS',section:'96',forms:'business',intro:'A valid section 96 claim can defer specified gain, with a corresponding reduction in the replacement asset’s future basis.',checks:['Verify depreciable/replacement classification, original and replacement records, actual acquisition/sale timing and required price condition.','Check all exclusions, actual claim and whether it covers all gain or real gain only. Foreign property follows a distinct later-credit mechanism.','Carry the deferred gain and its original rate-period character into the new asset’s capital/depreciation records; reconcile 1399 and 1342. Old 2003–2005 worked rates are not current-rate examples.'],next:'MAS prepares evidence without making the claim, calculating the new basis/depreciation, or determining dates and foreign credits.'},
 gifts:{title:'Gift, inheritance or an exemption',tag:'RELIEF TODAY CAN PRESERVE A FUTURE BASIS',section:'97',forms:'investor',intro:'A gift, inheritance and exempt sale are different legal events. Neither cash absence nor a family label establishes the result.',checks:['Establish the exact section 88 asset/disposal definition and actual section 97 exemption. Inheritance is excluded from the sale definition but later basis/date still matter.','Reconstruct original acquisition/basis through the full chain. Gift and inheritance records may preserve older dates rather than a market-value reset.','Verify the statutory relative definition, recipient residence, good faith and other specific conditions. An exempt hypothetical gain can prevent an offsettable capital loss.'],next:'MAS does not decide exemption or inheritance rights. Keep asset/basis records and the actual applicable return/notice instructions.'},
 exit:{title:'Leave or return to Israeli residence',tag:'EXIT, REALIZATION AND RETURN ARE SEPARATE',section:'100א',forms:'residency',intro:'The deemed exit disposal, deferred payment, later sale and any newcomer/returner relief have different conditions.',checks:['Independently establish actual tax residence and cessation dates; identify every relevant asset, including employee equity and carried acquisition history.','Separate tax paid at exit from the deferred mechanism and later realization. Check whether the actual sale remains independently taxable in Israel.','Review the actual treaty/credit framework and prior Israeli holding period. The 2011 circular says returner relief does not erase the pre-departure portion; its old reporting exemptions are not automatically current for 2026 cohorts.'],next:'Choose the verified payment and sale situation below. The gain-share calculation applies to eligible deferred sales under §100א(b).'},
 shares:{title:'Share actions, loans and profit history',tag:'KEEP COST AND INCOME COHORTS LINKED',section:'94',forms:'investor',intro:'Bonus shares, warrants, a shareholder loan and distributable profits can change the ordinary share-sale computation.',checks:['Reconcile original lots, bonus/right/warrant events, nominal-value proportions, acquisition dates and current/historical regulations.','Identify any qualifying loan sold with shares; verify its full terms, age, adjusted basis and statutory consideration/loss interaction.','Review distributable profits, entity dividend-loss adjustments and cooperative redemptions under their own rules. Retained earnings and current share count alone are insufficient.'],next:'These special computations are outside the ordinary disposal worksheet. Preserve full company, shareholder and transaction records.'},
 liquidation:{
  title:'An entity is liquidating',tag:'ENTITY ASSET EVENT + MEMBER SHARE EVENT',section:'93',forms:'company',
  intro:'Company asset gains, in-kind distributions, member share sales and withholding are distinct layers. A temporary 2025 rule may change the treatment of a documented liquidation or transfer.',
  checks:[
   'For ordinary §93 treatment, record the liquidation start, asset values and sales, each member’s share basis and full or partial distributions. Check any property relief, withholding approval, payment and certificates.',
   'For a 2025 temporary-rule file, identify the transaction first. The liquidation route began in 2025. The separate transfer outside liquidation had a statutory window through 30 November 2025. Retain the dated agreement or resolution and reconcile distributions, tax payments and any applicable property return.',
   'Keep the application, decision and reporting evidence separate. The Authority’s conditional application dates were 31 December 2025 for a transfer and 31 January 2026 for liquidation. Position 118/2025 addresses separate reporting exceptions, including documented applications by 30 June 2026 for timely transactions.',
  ],
  next:'Check the original approval and its conditions before preparing the return or a later sale. Use §93A only for its historical 2003 scheme.',
  sources:[["Enacted temporary provision §6","https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf#page=13"],["Tax Authority notice on asset transfers","https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info-251125-1/he/IncomeTax_represent-info-251125-1.pdf"],["Tax Authority notice on liquidation applications","https://www.gov.il/BlobFolder/dynamiccollectorresultitem/represent-info-291225-1/he/IncomeTax_represent-info-291225-1.pdf"],["Tax Authority position 118/2025","https://www.gov.il/BlobFolder/news/sa301225-3/en/ReportStation_2025_3.pdf"]],
 },
 rd:{title:'A qualifying R&D subscription',tag:'RECOGNIZED LOSS CHANGES FUTURE SHARE COST',section:'92א',forms:'investor',intro:'The temporary public-offering investment scheme has company/approval, payment-period and related-investor cap conditions.',checks:['Verify the actual first listing, R&D classification, market value, Innovation Authority approvals and public-offering cash subscription. A secondary trade is different.','Reconcile the actual qualifying window, related-investor aggregate cap and absence of the specified improper tax purpose. Amendment 220 sets 1 July 2016 as the original start and 30 June 2019 as the original subscription cutoff. The 2023 Act adds a second window from its commencement through 31 December 2026.','Track recognized losses, reduced share basis and the later company expenditure-review outcome. The temporary provision’s 2028 end is not the same as the subscription window’s 2026 end.'],next:'MAS certifies no eligible subscription/loss, approval or company tax. Check later legislation, the applicable recognition year and the actual offering and approvals. See the enactments in the §92א evidence card.'},
 historical:{title:'An older asset or listing election',tag:'THE ORIGINAL DATE CAN SURVIVE A LATER TRANSFER',section:'101',forms:'investor',intro:'Older holdings may cross tax-rate periods or carry historical listing, rollover and basis records.',checks:['Reconstruct the original acquisition and all gifts, inheritances, replacements and restructurings; a new account date is not the acquisition date.','Identify pre-2006 listing elections and first-sale history. Section 95 concerns transfers up to 1 January 1994; use the actual current restructuring framework for new transfers.','Separate repealed slots, old paid/unpaid tax, actual approvals and current realization. Historical circular examples are not current-year numerical fixtures.'],next:'MAS does not reconstruct historical elections, periods or tax. The current ordinary worksheet requires the applicable original acquisition history on or after 1 January 2012.'},
 reporting:{title:'Report the disposal and reconcile payments',tag:'TRANSACTION NOTICE ≠ ANNUAL RETURN ≠ FINAL TAX',section:'91',forms:'investor',intro:'The general asset notice, listed-security reporting/withholding rules and annual return are separate.',checks:['Identify the actual asset/year and separate individual 1399 from company 1399 and securities 1322/1325. The captured annual 2025 form is revised January 2026; it is not a 2026-year form.','Keep loss notifications and annual electronic transmission instructions distinct. The 2025 guide’s no-electronic-transmission wording for a loss is not a blanket no-reporting exemption.','Reconcile actual certified withholding, advance payments, annual records and official receipts. Read the actual deadline/extension; MAS does not calculate it.'],next:'The current 1399 template has stale printed row references. MAS generates a transparent local worksheet, not a field-mapped tax form or filing file.'}
};
