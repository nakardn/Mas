import {OFFENCE_EXPLANATIONS,ADMINISTRATION_EXPLANATIONS} from './administration-explanations.mjs';
import {SCHEDULE_EXPLANATIONS} from './schedule-explanations.mjs';
import {COLLECTION_EXPLANATIONS} from './collection-explanations.mjs';
import {FOREIGN_CREDIT_EXPLANATIONS} from './foreign-credit-explanations.mjs';
import {RESTRUCTURING_EXPLANATIONS,REPEALED_MARKET_EXPLANATIONS} from './restructuring-explanations.mjs';
import {REPORTING_EXPLANATIONS} from './reporting-explanations.mjs';
import {CAPITAL_EXPLANATIONS} from './capital-gains-explanations.mjs';
import {SPECIAL_EXPLANATIONS} from './special-transactions-explanations.mjs';
import {TRUST_EXPLANATIONS} from './trust-explanations.mjs';
import {CFC_EXPLANATIONS} from './cfc-explanations.mjs';
import {CROSS_BORDER_EXPLANATIONS} from './cross-border-explanations.mjs';
import {REIT_EXPLANATIONS} from './reit-explanations.mjs';
// Editorial navigation notes. They describe the subject of each legal part;
// they do not replace the full Hebrew provision or establish personal eligibility.
import {EXPLANATIONS} from './ordinance-explanations.mjs';
export const PART_GUIDES={
 'part-01':{title:'Definitions & interpretation',summary:'Start here to understand what the ordinance means by a person, company, resident, taxable income and other terms. A definition can affect many later sections.',who:'Everyone using the ordinance',keywords:'resident residency תושב definitions הגדרות interpretation'},
 'part-02':{title:'What income is taxed, where & when',summary:'Identifies income sources and rules for locating income and assigning it to tax years. Employment income is one source among business, property and other receipts.',who:'Employees, businesses and people with income abroad',keywords:'salary wages benefits income source timing employment עבודה משכורת הכנסה מקום שנת מס'},
 'part-03':{title:'Exemptions, deductions, credits & losses',summary:'Works through relief that can change taxable income or tax due. Exemptions, deductible expenses, depreciation, loss offsets and personal credits have different conditions and effects.',who:'Individuals and businesses claiming relief',keywords:'children donations pension disability studies credits deductions exemptions losses תרומות ילדים זיכוי פטור ניכוי פנסיה'},
 'part-04':{title:'Special taxpayers & situations',summary:'Contains special rules for insurers, cooperatives, partnerships, family and closely held companies, spouses, nonresidents, trusts, foreign entities and small businesses. Use the chapter path to narrow the relevant case.',who:'Families, business owners, companies, trustees and international taxpayers',keywords:'spouses family company partnership trust foreign small business בני זוג נאמנות חברה זעיר מעטים'},
 'part-05':{title:'Capital gains',summary:'Deals with gains on disposing of assets, including definitions, calculation, rates, losses and relief. The result depends on the asset, holding dates, taxpayer and applicable exceptions.',who:'Investors and people selling assets',keywords:'investment capital gains shares assets losses רווח הון נכס השקעות מניות'},
 'part-06':{title:'Employee shares & options',summary:'Section 102 sets the framework for employee share allocations. Routes, trustees, holding periods and grant conditions matter; a salary tax rate alone does not determine the treatment.',who:'Employees and employers with equity compensation',keywords:'RSU options stock equity employee trustee אופציות מניות עובדים נאמן'},
 'part-07':{title:'Restructuring & mergers',summary:'Provides rules for qualifying mergers, asset-for-share transfers, divisions and further restructuring. Conditions, continuity requirements and reporting determine whether relief applies.',who:'Companies, cooperative societies and their owners',keywords:'merger restructuring transfer split מיזוג שינוי מבנה העברה פיצול'},
 'part-08':{title:'Former capital-market regime',summary:'This part is marked repealed in the captured consolidation. It remains in the library so historical references and numbering can be followed. Do not treat repealed provisions as current tax rates.',who:'Readers researching historical transactions',keywords:'repealed historical former capital market בוטל היסטורי שוק הון'},
 'part-09':{title:'Tax through a representative',summary:'Addresses cases where a representative, estate administrator or another person is responsible for reporting or paying on behalf of a taxpayer. Duties and liability depend on the specific provision.',who:'Representatives, executors and people managing another person’s income',keywords:'representative estate executor נציג עזבון מנהל'},
 'part-10':{title:'Indexation of tax amounts',summary:'Explains adjustment of specified ceilings, point values, social reductions and recognized donation amounts. A year-specific freeze or amendment can override the normal adjustment mechanism.',who:'Anyone checking the amounts for a particular tax year',keywords:'indexation inflation points thresholds הצמדה תקרות נקודות מדד'},
 'part-11':{title:'Tax rates',summary:'Sets rates for individuals, companies and particular income categories. The salary calculator implements only the stated earned-income scope; the full part also contains other rates and conditions.',who:'Individuals, companies and investors',keywords:'rates brackets surtax dividend interest rent שיעור מס מדרגות דיבידנד ריבית שכירות'},
 'part-12':{title:'Returns, records & information',summary:'Covers preparing returns, supplying information, books and records, reporting duties and the authority’s information powers. A form number is not necessarily the same as an ordinance section number.',who:'People filing returns, employers and record keepers',keywords:'return filing report records books information 1301 135 106 דוח דיווח פנקסים ידיעות'},
 'part-13':{title:'Assessment, objections, appeals & refunds',summary:'Follows what happens after reporting: assessments, review, objections, appeals, rulings, corrections and refunds. Deadlines and procedural requirements depend on the route and circumstances.',who:'People reviewing an assessment, requesting a refund or disputing a decision',keywords:'assessment appeal objection refund ruling שומה השגה ערעור החזר החלטת מיסוי'},
 'part-14':{title:'Payment, withholding & international relief',summary:'Covers withholding, advance payments, due dates, interest, penalties, collection, double-tax relief and international information exchange. Read the chapter heading: these topics operate through different mechanisms.',who:'Taxpayers, employers, payers and international taxpayers',keywords:'withholding payment collection foreign credit treaty international interest ניכוי מקדמות גבייה תשלום כפל מס אמנה'},
 'part-15':{title:'Offences & penalties',summary:'Sets criminal offences, responsibility, enforcement and related provisions. A penalty calculation cannot determine whether a person has committed an offence; the statutory elements and legal process matter.',who:'Anyone checking compliance or enforcement provisions',keywords:'offence penalty criminal enforcement evasion עונשין עבירה קנס העלמה'},
 'part-16':{title:'Administration, confidentiality & general rules',summary:'Includes administrative powers, confidentiality, legal privilege, representation, regulations, transitional rules and temporary provisions. Later lettered sections and time-limited measures are retained in this library.',who:'Taxpayers, advisers and people checking administrative powers',keywords:'confidentiality privilege adviser administration temporary regulations סודיות חיסיון ייצוג תקנות הוראת שעה'},
 'part-17':{title:'First Schedule · not applicable',summary:'The captured consolidation marks this schedule as not applicable. Its heading and status are retained for historical navigation.',who:'Historical research',keywords:'schedule first historical תוספת ראשונה'},
 'part-18':{title:'First Schedule A · legal arrangements',summary:'Lists specified arrangements by reference to the trusts provisions. Read it together with the referenced definition and applicable trust rules.',who:'Trustees and international advisers',keywords:'trust foundation arrangement נאמנות תוספת'},
 'part-19':{title:'First Schedule A1 · treaty-related territory',summary:'Provides the listed territory by reference to section 196. Its legal effect comes from that section and the relevant international arrangements.',who:'International taxpayers and advisers',keywords:'Taiwan treaty territory טיוואן אמנה תוספת'},
 'part-20':{title:'Second Schedule · historical blocked income',summary:'Contains a special historical framework for blocked income and assets associated with the custodian of enemy property. It is retained in full; it is not a general modern salary-tax route.',who:'Historical and specialist research',keywords:'custodian enemy property blocked income historical אפוטרופוס נכסי אויב חסומה תוספת'}
};
const BRIEF_GUIDES={
 '1':{summary:'Defines terms such as Israeli resident, taxable income and employer. Under section 1, both Hebrew terms for employer, מעביד and מעסיק, mean someone who employs another person in an employment relationship. The salary calculator assumes Israeli residency.',status:'explained',links:[]},
 '2':{summary:'Identifies taxable income sources. Employment income includes more than cash salary; the salary calculator can separate cash gross and verified noncash additions.',status:'partial',links:[['Explore noncash payslip bases','salary/benefits']]},
 '9':{summary:'Contains many separate exemption categories and conditions. The text is available in full, but MAS does not yet determine eligibility for each exemption.',status:'text'},
 '11':{summary:'Contains locality-related relief with definitions, qualifying periods and limits. These benefits are not automatically included by entering a city in MAS.',status:'text'},
 '17':{summary:'Sets out expense deductions subject to the ordinance’s conditions. MAS does not yet classify expenses or compute business deductions.',status:'text'},
 '28':{summary:'Addresses loss offsets within the relevant rules. Losses are not included in the salary-only annual estimate.',status:'text'},
 '33א':{summary:'Defines the credit-point mechanism. MAS uses the verified 2026 point amount in its limited salary and annual estimates.',status:'partial',links:[['See salary credits','salary']]},
 '34':{summary:'Provides the basic resident credit. The resident preset uses it, assuming the person meets the legal residency conditions.',status:'partial',links:[['Open salary estimate','salary'],['Apply verified basic points to ordinary rental income','year-end/reconcile']]},
 '36':{summary:'Provides a quarter-point credit in its stated circumstances. MAS includes this in the basic resident preset without determining personal eligibility.',status:'partial',links:[['Apply verified basic points to ordinary rental income','year-end/reconcile']]},
 '36א':{summary:'Provides the additional half point for a woman under the section’s conditions. MAS includes it in the resident-woman preset.',status:'partial',links:[['Apply verified basic points to ordinary rental income','year-end/reconcile']]},
 '40':{summary:'Contains family and child-related credit rules. MAS currently accepts a verified total point count; it does not derive entitlement from family details.',status:'text'},
 '45א':{summary:'Contains credits for qualifying insurance and pension payments. MAS implements only the documented standard insured-employee pension calculation, not every route in this section.',status:'partial',links:[['Adjust pension settings','salary']]},
 '46':{summary:'For individuals, qualifying donations can reduce income tax by 35%. The annual worksheet applies the statutory minimum and donation-base ceiling, caps relief at remaining tax, and separates excess donations from unused credit. It covers current-year cash donations for 2025/2026 only; prior-year balances, spouse allocation and institutional approval decisions remain outside it.',status:'partial',links:[['Open the donation worksheet','year-end/donations'],['How to claim the donation credit','year-end/donations/claim'],['Check a prior donation balance','year-end/donations/carry'],['Calculate relief for U.S. donations','year-end/donations/us']],preparationLinks:['year-end/donations/claim']},
 '47':{summary:'Deals with qualifying pension deductions under its detailed definitions and limits. These deductions remain outside the current salary-only estimate.',status:'text'},
 '65':{summary:'Addresses spouses’ income calculations. The annual tool is an individual salary-only estimate and does not combine or separate spouses under these rules.',status:'text'},
 '88':{summary:'Contains definitions for capital gains. Asset dates, cost and proceeds need the applicable definitions before a gain can be taxed.',status:'text'},
 '102':{summary:'Sets the employee-share framework. Trustees, routes, timing and conditions must be examined; MAS does not yet calculate equity compensation.',status:'text'},
 '121':{summary:'Provides individual income-tax rates. MAS calculates the documented earned-income bands for 2026 and annual salary bands for 2025; it does not implement every income category or exception.',status:'partial',links:[['Explore tax layers','salary']]},
 '121ב':{summary:'Sets additional taxes on high income, including a separate capital-income rule. The existing engine includes only the salary-related 3% surcharge within its stated scope.',status:'partial'},
 '126':{summary:'Contains corporate-tax rules. Corporate taxation is represented in the library but is not yet calculated by MAS.',status:'text'},
 '131':{summary:'Sets reporting duties and related requirements. The forms hub helps prepare and find services; it does not fully determine mandatory filing obligations.',status:'guidance',links:[['Prepare a return','year-end'],['Find forms','forms']]},
 '135':{summary:'Gives powers to require information and returns. This is ordinance section 135, not the employee refund form also numbered 135.',status:'explained',links:[['Find the refund form','forms']]},
 '145':{summary:'Addresses income assessment. MAS does not issue, amend or adjudicate an assessment.',status:'text'},
 '150':{summary:'Addresses objections to assessments. Check the text and applicable procedures; MAS does not determine or preserve a filing deadline.',status:'text'},
 '160':{summary:'Contains the refund framework. MAS explains the general six-year window and provides preparation guidance; its estimate is not an approved refund.',status:'guidance',links:[['Prepare a refund request','year-end']]},
 '164':{summary:'Sets withholding obligations. MAS estimates a regular salary’s taxes but does not implement the complete withholding system or multi-payer approvals.',status:'partial',links:[['Find tax coordination','forms']]},
 '196':{summary:'Addresses international double-tax arrangements. Treaty application and foreign-tax relief are not yet computed by MAS.',status:'text'},
 '220':{summary:'Contains offences associated with tax evasion and the statutory requirements. Reading this section or using a calculator does not determine criminal liability.',status:'text'},
 '235א':{summary:'Defines terms for the legal-professional-privilege provisions that follow. This is one of the sections lost by the full-page rendering limit and restored in this import.',status:'explained'},
 '247':{summary:'A temporary provision addressing the specified 2025 recuperation-pay participation amount. Its conditions and period are preserved in the Hebrew text.',status:'text'}
};
const PROCEDURE_TOOLS=Object.fromEntries(['130','131','131ג','132','133','134א','135','145','146','147','149','150','151','152','153','158א','158ג','158ד','159א','160','160א','182','183','184','187'].map(n=>[n,{status:'guidance',links:[['Find the document’s procedural route','year-end/procedure']]}]));
PROCEDURE_TOOLS['131'].links.push(['File after a change in marital status','year-end/procedure/family-return']);
PROCEDURE_TOOLS['150']={status:'partial',links:[['Check the 30-day objection filing period','year-end/procedure/adjusted']]};
for(const section of ['145','152'])PROCEDURE_TOOLS[section]={status:'partial',links:[['Compare assessment and objection periods','year-end/procedure/assessment-periods']]};
PROCEDURE_TOOLS['147']={status:'partial',links:[['Review reopening and its timing rules','year-end/procedure/reopening']]};
PROCEDURE_TOOLS['132']={status:'partial',links:[['Compare annual return due dates','year-end/procedure/prepare']]};
PROCEDURE_TOOLS['135']={status:'partial',links:[['Check a capital-statement deadline and reconcile Form 1219','year-end/procedure/request']]};
PROCEDURE_TOOLS['133']={status:'partial',links:[['Compare the estimated return, payment and final extension dates','year-end/procedure/prepare']]};
PROCEDURE_TOOLS['134א']={status:'partial',links:[['Check filing exemptions for salary and other income','year-end/procedure/refund'],['Check micro-business short-report and payment dates','year-end/small-business/report-timing']],preparationLinks:['year-end/small-business/report-timing']};
PROCEDURE_TOOLS['160']={status:'partial',links:[
 ['Check the six-year refund filing window','year-end/procedure/refund'],
 ['Review a restricted or disputed assessment refund','year-end/procedure/refund/assessment-review'],
],preparationLinks:['year-end/procedure/refund/assessment-review']};
PROCEDURE_TOOLS['160א']={status:'partial',links:[['Illustrate the refund hold cap','year-end/procedure/refund']]};
PROCEDURE_TOOLS['159א']={status:'partial',links:[['Check refund interest and any repayment principal','year-end/procedure/refund']]};
const POINT_TOOLS=Object.fromEntries(['33א','34','36','36א','39ב','40','40ג','40ד','40ה','66'].map(n=>[n,{status:'partial',links:[['Build selected credit-point components','salary/points']]}]));
const ENTITY_TOOLS=Object.fromEntries(['54','55','56','57','58','58א','60א','60ב','61','62'].map(n=>[n,{status:'guidance',links:[['Review the entity/member reporting framework','year-end/entity/'+({'60א':'renewing-60a','60ב':'renewing-60b','62':'agricultural'}[n]??'cooperative')]]}]));
const COMPANY_TOOLS=Object.fromEntries(['81א','81ב','81ג','81ד','81ה','81ו'].map(n=>[n,{status:['81א','81ב','81ג','81ד','81ו'].includes(n)?'partial':'guidance',links:[[n==='81ו'?'Check the retained-profit payment deadline':'Review the ordinary retained-profit component','year-end/company/retained']]}]));
COMPANY_TOOLS['81ב'].links.push(
 ['Check intercompany dividend withholding', 'year-end/company/retained/dividend-withholding'],
 ['Check the alternative onward-distribution route', 'year-end/company/retained/dividend-onward'],
);
for (const n of ['81ד','81ה']) COMPANY_TOOLS[n].links.unshift(['Reconcile the addition and prepare the company return','year-end/company/retained/return-reconciliation']);
const REIT_TOOLS=Object.fromEntries(Object.keys(REIT_EXPLANATIONS).map(n=>[n,{status:n==='64א5'?'partial':'guidance',links:[[n==='64א5'?'Trace verified REIT reference withholding':'Prepare REIT records and read the current rules','investments/reit/'+(['64א2','64א3','64א9','64א10','64א11'].includes(n)?'fund':['64א7','64א7א','64א7ב','64א7ג','64א10א'].includes(n)?'transfer':'investor')]]}]));
REIT_TOOLS['64א2']={status:'partial',links:[['Compare rental property acquisition and construction dates','investments/reit/fund']]};
REIT_TOOLS['64א3']={status:'partial',links:[['Check the fund’s asset mix and borrowing limits','investments/reit/fund']]};
REIT_TOOLS['64א9']={status:'partial',links:[['Compare required distributions and dates','investments/reit/fund']]};
REIT_TOOLS['64א8']={status:'partial',links:[['Compare a REIT share-sale loss with the same fund’s income','investments/reit/share-loss']]};
REIT_TOOLS['64א4']={status:'partial',links:[['Compare income taxed in the fund and the shareholder’s share','investments/reit/investor']]};
REIT_TOOLS['64א7א']={status:'partial',links:[['Compare reduced purchase tax and the ordinary-tax difference','investments/reit/transfer']]};
REIT_TOOLS['64א7']={status:'partial',links:[['Check purchase tax on a pre-listing property-for-shares transfer','investments/reit/transfer']]};
REIT_TOOLS['64א7ב']={status:'partial',links:[['Compare the actual and deemed sale dates and proceeds','investments/reit/transfer']]};
REIT_TOOLS['64א10א']={status:'partial',links:[['Compare purchase-tax routes for a sale to a landlord','investments/reit/transfer']]};
REIT_TOOLS['64א7ג']={status:'partial',links:[['Calculate property association attribution for the fund and another shareholder','investments/reit/transfer']]};
const CROSS_BORDER_TOOLS=Object.fromEntries(Object.keys(CROSS_BORDER_EXPLANATIONS).filter(n=>!['64ב','68'].includes(n)).map(n=>[n,{status:n==='67ט'?'partial':'guidance',links:[[n==='67ט'?'Trace a verified sold-share prior-tax credit':'Prepare cross-border evidence and read the current rules','year-end/cross-border/'+(n==='67א'?'overseas':n.startsWith('67')?'holding':n==='75א'?'specialists':['70','71','72','73','74','75'].includes(n)?'shipping':'nonresident')]]}]));
const ATTRIBUTION_TOOLS={...Object.fromEntries(Object.keys(CFC_EXPLANATIONS).map(n=>[n,{status:'guidance',links:[['Prepare foreign-company profit cohorts and reporting','year-end/attribution/'+(n==='75ב1'?'professional':'cfc')]]}])),...Object.fromEntries(Object.keys(TRUST_EXPLANATIONS).filter(n=>n!=='75טז3').map(n=>[n,{status:['75ח1','75יד'].includes(n)?'partial':'guidance',links:[[n==='75ח1'?'Trace verified relatives-trust components':n==='75יד'?'Allocate one verified loss at trust termination':'Prepare trust evidence and current reporting','year-end/attribution/'+(n==='75ח1'?'relatives':['75ז','75ו1'].includes(n)?'resident':['75ט','75י','75יא','75ח'].includes(n)?'foreign':['75יב','75יד'].includes(n)?'will':['75טו','75טז','75טז1','75טז2'].includes(n)?'reporting':'basics')]]}]))};
const SPECIAL_TOOLS=Object.fromEntries(Object.keys(SPECIAL_EXPLANATIONS).map(n=>[n,{status:['87','85','85א'].includes(n)?'partial':'guidance',links:[[n==='87'?'Prepare fund withdrawal records and trace a verified low-income component':n==='85א'?'Check employee-equity reimbursement and prepare pricing evidence':n==='85'?'Calculate the inventory value treated as a sale':'Prepare special-transaction evidence','year-end/special/'+({'82':'assignment','83':'assignment','84':'assignment','85':'inventory','85א':'pricing','85ב':'group','85ג':'group','86':'substance','87':'withdrawal','87א':'historical'}[n])]]}]));
const CAPITAL_TOOLS={...Object.fromEntries(Object.keys(CAPITAL_EXPLANATIONS).filter(n=>!['90','98א','100ב','100ג','100ד','100ה'].includes(n)).map(n=>[n,{status:'guidance',links:[['Prepare capital-gain evidence and reporting','investments/capital/'+({'92א':'rd','93':'liquidation','93א':'liquidation','94':'shares','94א':'shares','94ב':'shares','94ג':'shares','94ד':'shares','95':'historical','96':'replacement','100':'conversion','100א':'exit','100א1':'revaluation','101':'historical','99':'reporting','101א':'repo','101ב':'reporting','88א':'fund','98':'reporting'}[n]||'sale')]]}])),'100':{status:'partial',links:[['Check cost carryover or deferred tax on an inventory conversion','investments/capital/conversion']]},'91':{status:'partial',links:[['Trace one verified ordinary2026 capital component','investments/capital/sale'],['Include verified listed-share gains in the annual ledger','year-end/reconcile']]},'97':{status:'guidance',links:[['Prepare gift, inheritance and exemption evidence','investments/capital/gifts']]}};
const RESTRUCTURING_TOOLS=Object.fromEntries(Object.keys(RESTRUCTURING_EXPLANATIONS).filter(n=>!['103יג','105ה'].includes(n)).map(n=>[n,{status:['103ח','103ו','104ו'].includes(n)?'partial':'guidance',links:[['Trace restructuring records and conditions','year-end/restructuring/'+({'103ח':'loss','103ו':'basis','104ו':'basis','103ד':'cash','103כ':'swap','104':'asset','104א':'asset','104ה':'asset','104ז':'asset','104ב':'joint','104ג':'upstream','104ח':'listed','105':'horizontal','105א':'horizontal','105ב':'horizontal','105ג':'vertical','105ד':'horizontal','105ו':'vertical','105ז':'horizontal','105ח':'horizontal','105ט':'horizontal','105י':'asset','105י1':'further','103טז':'employees'}[n]||'merger')]]}]));
const COLLECTION_TOOLS=Object.fromEntries(Object.keys(COLLECTION_EXPLANATIONS).filter(n=>n!=='195ו').map(n=>[n,{status:['188','191','191א','191ב','194א','195א','195ב','195ג','195ד','195ה','195ח','195ט','195י','195יב','195יג','195יד','195טו','195טז','195יז','195יח','195כא','195כג'].includes(n)?'partial':'guidance',links:[['Check what a criminal filing means for the fine or refund','year-end/collection/'+({'186':'extension','187א':'early','188':'late','189':'late','190':'advances','191':'deficiency','191א':'deficiency','191ב':'deficiency','191ג':'deficiency','192':'waiver','193':'enforcement','193א':'enforcement','194':'enforcement','194א':'enforcement','195':'enforcement','195א':'allocation','195ב':'electronic','195ג':'electronic','195ד':'electronic','195ה':'electronic','195ז':'electronic','195ח':'electronic','195ט':'electronic'}[n]||(n.startsWith('195')?'institution':'notice'))]]}]));
const FOREIGN_CREDIT_TOOLS=Object.fromEntries(Object.keys(FOREIGN_CREDIT_EXPLANATIONS).filter(n=>!['205','209'].includes(n)).map(n=>[n,{status:['204','205א'].includes(n)?'partial':'guidance',links:[['Prepare foreign-credit records and trace one ordinary individual basket','year-end/foreign-credit']]}]));
const RIGHTS_TOOLS=Object.fromEntries([...Object.keys(OFFENCE_EXPLANATIONS),...Object.keys(ADMINISTRATION_EXPLANATIONS),...Object.keys(SCHEDULE_EXPLANATIONS)].map(n=>[n,{status:'guidance',links:[['Prepare the actual authority, rights and record trail','year-end/rights/'+({'215':'records','215א':'records','215ב':'records','216':'records','216א':'investigation','216ב':'responsibility','216ג':'responsibility','217':'correction','218':'withholding','219':'withholding','220':'correction','220א':'compounding','220ב':'compounding','221':'compounding','222':'records','223':'correction','224':'responsibility','224א':'responsibility','225':'limitation','226':'compounding','227':'investigation','228':'limitation','228א':'limitation','229':'authority','230':'authority','230א':'authority','231':'privacy','232':'privacy','233':'privacy','234':'privacy','235':'privacy','235א':'privilege','235ב':'privilege','235ג':'privilege','235ד':'privilege','240':'forms','240א':'currency','240ב':'forms','241':'forms','242':'blocked','243':'relief','244':'relief','244א':'relief','245':'relief','246':'recreation','247':'recreation','תוספת_1':'locality','תוספת_1א':'trustform','תוספת_1א1':'territory','תוספת_2':'blocked'}[n]||'authority')]]}]));
const TOOL_GUIDES={'16':{status:'guidance',links:[['Compare foreign-currency deposit dates and residency conditions','investments/interest/residency']]},'15':{status:'partial',links:[['Review state-loan interest exemptions and the 2011 transition','investments/state-loans']]},'14ב':{status:'guidance',links:[['Review foreign social insurance and compensation','year-end/foreign-social']]},'16ג':{status:'guidance',links:[['Review the water-sale exemption','year-end/water-sales']]},'44':{status:'partial',links:[['Trace selected institutional-care relief and shared tax capacity','year-end/care']]},'45':{status:'partial',links:[['Compare verified annual disability-related child points','year-end/care']]},'102':{status:'partial',links:[['Trace employee-equity routes and components','investments/equity']]},'35':{status:'partial',links:[['Trace immigrant stages, presence and verified clock exclusions','salary/periods']]},'39א':{status:'partial',links:[['Trace the 36 months after discharge','salary/periods']]},'45א':{status:'partial',links:[['Trace selected annual pension/insurance credit bases','year-end/pension']]},'47':{status:'partial',links:[['Trace annual pension deduction and unused payments','year-end/pension']]},...RIGHTS_TOOLS,...COLLECTION_TOOLS,...FOREIGN_CREDIT_TOOLS,...RESTRUCTURING_TOOLS,...Object.fromEntries(Object.keys(REPORTING_EXPLANATIONS).filter(n=>!['132א','145א1'].includes(n)).map(n=>[n,{status:'guidance',links:[['Prepare reporting evidence','year-end/reporting/'+({'131ד':'opinion','131ה':'position','141':'net','141ב':'remuneration','135א1':'newcomer','145א':'books','145א2':'books','145ב':'books','150א':'books'}[n]||(n.startsWith('135')&&n!=='135א'?'accounts':'demand'))]]}])),'141':{status:'partial',links:[['Illustrate net-to-gross and review notice requirements','year-end/reporting/net']]},'131ה':{status:'partial',links:[['Compare supplied position thresholds','year-end/reporting/position']]},...CAPITAL_TOOLS,...SPECIAL_TOOLS,...ATTRIBUTION_TOOLS,...CROSS_BORDER_TOOLS,...REIT_TOOLS,...COMPANY_TOOLS,'62א':{status:'partial',links:[['Compare 2025 profitability and prepare active-owner attribution','year-end/company/attribution']]},'64':{status:'guidance',links:[['Review special company frameworks','year-end/company/pass-through']]},'64א':{status:'guidance',links:[['Review company and representative-taxpayer records','year-end/company/pass-through']]},...ENTITY_TOOLS,'63':{status:'partial',links:[['Trace ordinary partnership income shares','year-end/entity/partnership']]},'87ד':{status:'partial',links:[['Trace a verified small-business income component','year-end/small-business/ordinary']]},'87ב':{status:'guidance',links:[['Find small-business registration services','forms/small-business']]},'87ג':{status:'guidance',links:[['Find small-business registration and reporting','forms/small-business']]},'87ז':{status:'partial',links:[['Separate compensation and direct benefits','year-end/small-business/compensation-overflow']]},'10':{status:'partial',links:[['Trace a verified shift-work credit','year-end/work-relief/shift']]},'11':{status:'partial',links:[['Find a locality row and calculate a verified full-year credit','year-end/work-relief/locality']]},'14':{status:'guidance',links:[['Find residency and newcomer official services','forms/residency']]},'164':{status:'guidance',links:[['Find withholding certificates and payer services','forms/withholding']]},'166':{status:'guidance',links:[['Find the certificate and reporting services','forms/withholding']]},'167':{status:'guidance',links:[['Review a withholding assessment','year-end/procedure/withholding']]},'168':{status:'guidance',links:[['Review the specific withholding-objection route','year-end/procedure/withholding']]},'175':{status:'partial',links:[['Trace verified advance components and offsets','year-end/advances']]},'177':{status:'partial',links:[['Trace eligible withholding through advances','year-end/advances']]},'180':{status:'guidance',links:[['Find advance-reduction guidance','forms/withholding']]},'119א':{status:'guidance',links:[['Review a third-party collection notice','year-end/procedure/collection']]},'120':{status:'partial',links:[['Prepare estate-income records and allocation','year-end/estate']]},'236':{status:'guidance',links:[['Find client-representation guidance','forms/representation']]},'9א':{status:'partial',links:[['Explore the pension exemption basket','year-end/retirement']]},...PROCEDURE_TOOLS,...POINT_TOOLS,'28':{status:'guidance',links:[['Check a loss-offset route','learn/losses']]},'88':{status:'partial',links:[['Separate security and currency effects','investments/fx']]},'121ב':{status:'partial',links:[['Calculate both additional-tax layers','investments/surcharge']]},'122':{status:'partial',links:[['Calculate the domestic 10% component','investments/rent/domestic'],['Include verified residential rent in the annual ledger','year-end/reconcile'],['Test the separate monthly exemption','investments/rent/exemption']]},'122א':{status:'partial',links:[['Compare the foreign 15% and ordinary routes','investments/rent/foreign'],['Include verified foreign rent in the annual ledger','year-end/reconcile']]}};
for(const [n,r] of [['9ב','other'],['9ג','foreign'],['9ד','rent']])TOOL_GUIDES[n]={status:'partial',links:[['Trace the selected retirement-income component','year-end/retired-income/'+r]]};
TOOL_GUIDES['29']={status:'partial',links:[['Trace foreign passive/business loss ordering and domestic elections','year-end/foreign-losses']]};
TOOL_GUIDES['207ד']={status:'partial',links:[['Reconcile selected ordinary foreign-credit reductions across affected years','year-end/foreign-credit/restriction']]};
TOOL_GUIDES['207ב']={status:'guidance',links:[['Check which year the foreign tax payment belongs to','year-end/foreign-credit/payment-date']]};
TOOL_GUIDES['201']={status:'partial',links:[['Check what an Israeli exemption means for foreign tax','year-end/foreign-credit/special-rate']]};
TOOL_GUIDES['204'].links.push(['Compare the credit on special-rate foreign income','year-end/foreign-credit/special-rate']);
TOOL_GUIDES['87ד'].links.push(['Calculate the sale-value adjustment for a business asset','year-end/small-business/asset-sale']);
TOOL_GUIDES['210']={status:'partial',links:[['Compare an original and recomputed foreign-tax credit','year-end/foreign-credit/correction']]};
for(const section of ['211','212','213'])TOOL_GUIDES[section]={status:'partial',links:[['Order covered dividends and trace the relief adjustment','year-end/foreign-credit/dividend-relief']]};
for(const [n,r]of [['8ב','rent'],['8ג','fx']])TOOL_GUIDES[n]={status:'partial',links:[['Trace selected income recognition and year-by-year reconciliation','year-end/timing/'+r]]};
RIGHTS_TOOLS['216'].links.push(['Compare evidence for an omitted receipt and officeholder responsibility','year-end/rights/responsibility']);
RIGHTS_TOOLS['228א'].links.push(['Check the legal basis for a published list','year-end/rights/privacy']);
for(const number of ['231','232','233','234'])RIGHTS_TOOLS[number].links=[['Find the rule for an income-tax record','year-end/rights/privacy']];
RIGHTS_TOOLS['240א'].status='partial';
RIGHTS_TOOLS['240א'].preparationLinks=['year-end/rights/currency'];
RIGHTS_TOOLS['240א'].links.unshift(['Find the exchange-rate date and convert foreign tax','year-end/foreign-credit/conversion']);
TOOL_GUIDES['207ב'].links.push(['Check the rate date for the same foreign-tax payment','year-end/foreign-credit/conversion']);
for(const number of ['246','247'])TOOL_GUIDES[number]={status:'partial',links:[
 ['Compare the historical recreation-pay reduction','year-end/rights/recreation'],
 ['Compare 2026 recreation pay with the payslip','year-end/rights/recreation/2026'],
]};
TOOL_GUIDES['תוספת_1א1']={status:'partial',links:[['Check the short-stay conditions for wages under Article 15','year-end/rights/territory']]};
export const SECTION_GUIDES=Object.fromEntries([...new Set([...Object.keys(BRIEF_GUIDES),...Object.keys(EXPLANATIONS)])].map(number=>[number,{...BRIEF_GUIDES[number],summary:EXPLANATIONS[number]?.summary??BRIEF_GUIDES[number].summary,status:EXPLANATIONS[number]&&(!BRIEF_GUIDES[number]||BRIEF_GUIDES[number].status==='text')?'explained':BRIEF_GUIDES[number]?.status??'explained',...TOOL_GUIDES[number]}]));
// Annual integration adds a bounded numerical route; all comprehensive reviews remain pending.
for(const number of ['2','6','33א','44','45','45א','46','47','121','165']){
 SECTION_GUIDES[number]={...SECTION_GUIDES[number],status:'partial',links:[...(SECTION_GUIDES[number].links||[]),['Combine annual evidence and selected reliefs','year-end/reconcile']]};
}
for(const number of ['37','38','39','40א','40ב','41','64ב','65','65א','66','66א','67']){
 SECTION_GUIDES[number]={...SECTION_GUIDES[number],status:['65','65א','66א','67'].includes(number)?'guidance':'partial',links:[...(SECTION_GUIDES[number].links||[]),['Trace family credits and assessment evidence','year-end/family']]};
}
for(const number of ['17','18','30','31','32','32א','33','47א','53א','87ד']){SECTION_GUIDES[number]={...SECTION_GUIDES[number],status:['17','31','47א','87ד'].includes(number)?'partial':'guidance',links:[...(SECTION_GUIDES[number].links||[]),['Reconcile business income and personal deductions','year-end/deductions']]};}
SECTION_GUIDES['47א'].links.push(['Calculate the National Insurance deduction or excess refund','year-end/deductions/ni']);
SECTION_GUIDES['32א'].links.push(['Check an advance reduction after company withholding','year-end/advances']);
const withheldExpenseGuide=SECTION_GUIDES['32א'];
const invoiceExpenseGuide=SECTION_GUIDES['32'];
SECTION_GUIDES['32']={...invoiceExpenseGuide,status:'partial',
 links:[['Check the invoice allocation rule for a business expense','year-end/deductions/invoice'],['Check how a cash-law sanction affects an expense','year-end/deductions/cash-sanction'],...invoiceExpenseGuide.links],
 preparationLinks:invoiceExpenseGuide.links.map(([,route])=>route),
};
SECTION_GUIDES['32א']={...withheldExpenseGuide,status:'partial',
 links:[['Reconcile withholding on a business expense','year-end/deductions/withholding'],...withheldExpenseGuide.links],
 preparationLinks:withheldExpenseGuide.links.map(([,route])=>route),
};
export const READING_PATHS=[
 {id:'business-deductions',title:'I need to reconcile business income and personal deductions',description:'Ordinary profit, expense evidence, included add-backs, training-fund salary coordination, NI principal/refunds and the micro exception.',sections:['17','18','21','28','30','31','32','32א','33','45א','47','47א','53א','87ד','121','131'],keywords:'business profit expenses deductions training fund insurance NI refunds1320 159ג הוצאות רווח ניכויים קרן השתלמות ביטוח לאומי החזר'},
 {id:'family-assessment',title:'I need to understand our family tax calculation',description:'Registered spouse, separate versus combined calculation, distinct filing choices, family credits, marriage months, property and both spouses’ rights.',sections:['1','37','38','39','40','40א','40ב','41','64ב','65','65א','66','66א','67','131'],keywords:'family spouse married divorce support youth registered 4435 4430 4440 separate combined בני זוג נשואים גרוש מזונות נער חישוב נפרד מאוחד'},
 {id:'annual-ledger',title:'I need to put my whole tax year together',description:'Multiple payers, annual certificates, taxable benefits, verified point calendar, selected study, pension, care and donation relief, and documented withholding.',sections:['1','2','6','33א','40ג','40ד','40ה','41','44','45','45א','46','47','121','121ב','164','165','166','160'],keywords:'annual multiple jobs employer 106 pension care points withholding refund bonus reconciliation שנתי כמה מעסיקים תיאום ניכוי'},
 {id:'offences',title:'I need to understand an allegation or proceeding',description:'Actual duties, evidence, responsibility, compounding and separate civil tax.',sections:Object.keys(OFFENCE_EXPLANATIONS),keywords:'offence criminal intent compounding 221 עונשין כופר'},
 {id:'administration',title:'I need authority, privacy or official-record guidance',description:'Appointments, secrecy, privilege, forms, currency, instruments and year-specific payroll events.',sections:Object.keys(ADMINISTRATION_EXPLANATIONS),keywords:'privacy privilege authority 6111 recreation סודיות חסיון סמכות הבראה'},
 {id:'schedules',title:'I found a reference to a schedule',description:'Historical localities, specific trust forms, treaty territory and special blocked income.',sections:Object.keys(SCHEDULE_EXPLANATIONS),keywords:'schedule foundation Taiwan blocked custodian תוספת טיוואן אפוטרופוס'},
 {id:'collection',title:'I received a charge or need to review a debt',description:'Payment, interest, fines, administrative notices, waiver evidence, collection and allocation.',sections:Object.keys(COLLECTION_EXPLANATIONS),keywords:'debt payment collection penalty interest waiver allocation 195A חוב גבייה קנס ריבית'},
 {id:'foreign-credit',title:'I paid foreign tax or have old excess credits',description:'Treaties, source baskets, ordinary and special caps, original cohorts, payment/refunds and international information.',sections:Object.keys(FOREIGN_CREDIT_EXPLANATIONS),keywords:'foreign credit excess FIFO 1323 1324 204 205A מסי חוץ עודף זיכוי'},
 {id:'former-capital-market',title:'I found a reference to the former capital-market Part',description:'Retained repeal/expiry markers and historical cross-references; former substantive text and transitions need separate retrieval.',sections:Object.keys(REPEALED_MARKET_EXPLANATIONS),keywords:'former capital market 2006 105יד repeal expiry היסטורי בוטל פקע שוק הון'},
 {id:'restructuring',title:'I am merging, contributing assets or dividing a company',description:'Business purpose, event/approval, company assets, shareholder bases, old losses, employees and continuing conditions.',sections:Object.keys(RESTRUCTURING_EXPLANATIONS),keywords:'restructuring merger demerger 1512 983 984 103H 104F שינוי מבנה מיזוג פיצול'},
 {id:'reporting-records',title:'I need to disclose, report or supply information',description:'Opinions, published positions, accounts, demands, net agreements, books and partial assessments.',sections:Object.keys(REPORTING_EXPLANATIONS),keywords:'reporting 1345 1346 1213 records net agreement FATCA CRS דיווח פנקסים חוות דעת עמדה'},
 {id:'capital-events',title:'I am selling, transferring or replacing an asset',description:'Ordinary disposals, basis, special share events, exemptions, replacements, exit, liquidation and historical rules.',sections:['88','88א','89','90','91','92','92א','93','93א','94','94א','94ב','94ג','94ד','95','96','97','98','98א','99','100','100א','100א1','100ב','100ג','100ד','100ה','101','101א','101ב'],keywords:'capital gain disposal sale gift inheritance replacement exit liquidation 1399 רווח הון מתנה יציאה חילוף'},
 {id:'special-transactions',title:'I am transferring assets or income',description:'Assignments, inventory events, related-party pricing, group reporting, anti-avoidance and provident-fund withdrawals.',sections:Object.keys(SPECIAL_EXPLANATIONS),keywords:'assignment inventory transfer pricing CbCr 159A 1385 provident withdrawal מלאי הסבה מחירי העברה משיכה'},
 {id:'trusts',title:'I am involved in a trust',description:'Parties, classification, contributions, earning-year income, distributions, changes and current reporting cohorts.',sections:Object.keys(TRUST_EXPLANATIONS),keywords:'trust settlor trustee beneficiary relatives will 1327 154 נאמנות יוצר נהנה'},
 {id:'foreign-company-attribution',title:'I own a foreign company',description:'CFC and foreign professional company status, profit cohorts, deemed and actual dividends and current Form 150 reporting.',sections:['75ב','75ב1','75ב2','125ב','126','131'],keywords:'CFC foreign professional company passive attribution 150 1324 חנז חמיז'},
 {id:'cross-border-special',title:'I work or invest across borders',description:'Overseas employment, holding-company profits, nonresident restrictions/representation and foreign transport or specialist activity.',sections:Object.keys(CROSS_BORDER_EXPLANATIONS).filter(n=>n!=='64ב'),keywords:'overseas work foreign holding company nonresident shipping journalist athlete cross border 2513 חוץ החזקות'},
 {id:'reit',title:'I invest in a real-estate fund',description:'Income sources, investor withholding, fund qualification, property transfers and the March 2026 amendment.',sections:Object.keys(REIT_EXPLANATIONS),keywords:'reit property investment fund distribution withholding rental construction קרן ריט מקרקעין'},
 {id:'company-owner',title:'I own or work through a company',description:'Owner attribution, special company frameworks, closely held status, deemed dividends and the separate annual retained-profit addition.',sections:['3','62א','64','64א','64א1','76','77','78','79','80','81','81א','81ב','81ג','81ד','81ה','81ו','125ב','126','131'],keywords:'company shareholder active owner retained profit 2% 62a 81b 1281 1362 חברת מעטים חברה ארנק בעל מניות'},
 {id:'entity-member',title:'I am a partner or cooperative member',description:'Who reports the income, entitlement versus cash, kibbutz frameworks, actual elections and coordinated evidence.',sections:['49','50','51','52','53','53א','54','55','56','57','58','58א','59','60','60א','60ב','61','62','63','130','131'],keywords:'insurance partnership cooperative kibbutz member 1504 1443 שותפות קיבוץ אגודה חבר'},
 {id:'small-business',title:'I have a small business alongside work',description:'VAT versus income-tax status, registration, deduction restrictions, special receipts, exit-year rules and reporting.',sections:['2','17','47א','87ב','87ג','87ד','87ה','87ו','87ז','130','131','175'],keywords:'micro small business 30% VAT exempt turnover compensation עסק זעיר עוסק פטור מחזור פיצויים'},
 {id:'withholding',title:'Tax has already been deducted or demanded',description:'Payer withholding, certificates, nonresident payments, advances, evidenced offsets and distinct assessments.',sections:['162','164','165','166','167','168','170','171','172','173','174','175','177','178','179','180','181','190א'],keywords:'withholding advances payments certificates 806 856 2542 2216 מקדמות ניכוי במקור'},
 {id:'representative',title:'I act for someone else',description:'Specific statutory roles and findings, nonresident agency/limitations,118notice and receipt preparation,119fund/payment reconciliation, and separate estate, professional-authorization and collection routes.',sections:['106','108','109','110','111','112','113','114','115','116','117','118','119','119א','120','236','237','238'],keywords:'representative estate guardian agent deceased heirs professional power attorney 2805 4449 2279 נציג עזבון יורשים ייפוי כוח'},
 {id:'retirement',title:'I am preparing for retirement',description:'Pension categories, exempt grants, commutations, contributions, rates and refund procedure. Earlier elections and fund-law conditions need separate checks.',sections:['1','2','3','9','9א','9ב','9ג','45א','47','120ב','121','160'],keywords:'retirement pension rights fixation grants severance commutation 161ד קיבוע זכויות פרישה קצבה היוון'},
 {id:'employee',title:'I earn a salary',description:'Income, personal and child credits, service, pension, rates and refunds.',sections:['2','9','33א','34','35','36','36א','39א','39ב','40','40ג','45','45א','47','66','121','121ב','160'],keywords:'salary employee wages עבודה משכורת שכיר'},
 {id:'business',title:'I run a business',description:'Income sources, expenses, losses, special businesses, records and reporting.',sections:['2','17','18','28','32','87ב','130','131','145','175'],keywords:'business self employed expenses עסק עצמאי הוצאות'},
 {id:'investor',title:'I invest or own assets',description:'Capital-gain definitions, rates, losses, employee shares and investment income.',sections:['88','89','91','92','97','102','121ב','125ב','125ג'],keywords:'investor shares capital options investments השקעות מניות הון'},
 {id:'landlord',title:'I receive rental income',description:'Income, expenses, losses, family attribution, rental routes and reporting. The residential exemption also has a separate law.',sections:['2','17','21','28','29','65','66','121','121ב','122','122א','131'],keywords:'rent property landlord dwelling apartment rental שכירות דירה משכיר'},
 {id:'company',title:'I work with companies',description:'Special companies, retained profits, restructuring and corporate tax.',sections:['62א','64א','76','77','81ב','103','104','105','126'],keywords:'company corporate merger חברה מיזוג מעטים'},
 {id:'international',title:'My income crosses borders',description:'Residency, source, foreign income, trusts, reporting transitions and treaty relief.',sections:['1','4א','14','75ב','75ג','85א','100א','122א','134ב','196','199','200'],keywords:'foreign residency treaty international abroad תושב חוץ אמנה'},
 {id:'procedure',title:'I need to report or challenge a decision',description:'Records, returns, information, assessments, objections, appeals, rulings and refunds.',sections:['130','131','131ג','132','134א','135','145','150','152','153','158א','158ב','158ג','158ד','159א','160','160א','182','183','184','187','220','231','235א'],keywords:'filing return appeal refund assessment ruling השגה שומה החזר דיווח'}
];

for(const n of ['121','121ב','122'])SECTION_GUIDES[n]={...SECTION_GUIDES[n],status:'partial',links:[['Compare explicit domestic rental plans','investments/rent/compare'],...(SECTION_GUIDES[n].links||[])]};
SECTION_GUIDES['121'].links.unshift(['Compare salary and ordinary rent before and after age 60','salary/income-types']);

// Ordinary grant and forward-year allocation are bounded arithmetic components.
for(const number of ['8','9'])SECTION_GUIDES[number]={...SECTION_GUIDES[number],status:'partial',links:[...(SECTION_GUIDES[number].links||[]),['Separate an ordinary grant exemption and taxable allocation','year-end/severance']]};
SECTION_GUIDES['8'].links.push(['Allocate back pay, pension arrears or an unused vacation payout','year-end/arrears']);
SECTION_GUIDES['8'].links.push(['Spread a lump-sum pension payment across tax years','year-end/pension-spreading']);
for(const number of ['8','9'])SECTION_GUIDES[number].links.push(['Allocate a taxable withdrawal from a continuity arrangement','year-end/continuity-spreading']);
READING_PATHS.push({id:'leaving-work',title:'I am leaving a job',description:'Ordinary retirement-grant exemption, taxable-year allocation, continuity evidence and the later pension interaction.',sections:['1','8','9','9א','121','131','164','165'],keywords:'leaving job severance retirement grant 161 116ג רצף פיצויים מענק פרישה'});

for(const number of ['125ג','125ד','125ה','125ו'])SECTION_GUIDES[number]={...SECTION_GUIDES[number],status:'partial',links:[...(SECTION_GUIDES[number].links||[]),['Trace bank-interest relief and a single-rate component','investments/interest']]};
READING_PATHS.push({id:'deposit-interest',title:'I receive bank-deposit interest',description:'Income-tested deductions, older-saver relief, qualifying interest, one-spouse use and bank evidence.',sections:['1','9','65','66','121','121ב','125ג','125ד','125ה','125ו','160','164','165'],keywords:'bank interest savings deposit 867 116ב ריבית פיקדון חיסכון'});

SECTION_GUIDES['9']={...SECTION_GUIDES['9'],links:[...(SECTION_GUIDES['9'].links||[]),['Check disability exemption periods and qualifying income','year-end/disability']]};
READING_PATHS.push({id:'disability-income',title:'I have an approved disability income exemption',description:'The actual medical-tax determination, total approved period, annual covered days and personal-income ceiling; other-income rules need separate verification.',sections:['1','9','33א','121','160','164','165'],keywords:'blind disability approved period 1516 169 185 365days עיוור נכה נכות פטור תקופה'});

// Section92 selected allocation ledger; comprehensive reviews and special frameworks remain pending.
SECTION_GUIDES['92']={...SECTION_GUIDES['92'],status:'partial',links:[['Trace verified current and carried capital-loss allocations','investments/losses'],['Apply verified losses to listed-share gains in the annual ledger','year-end/reconcile']]};
READING_PATHS.push({id:'capital-loss',title:'I have investment losses to reconcile',description:'Current versus carried pools, foreign-first ordering, eligible securities income and nominal loss reporting.',sections:['28','29','33','88','91','92','102','121ב','125ב','125ג','131','132','165'],keywords:'capital securities loss carry forward 1322 1344 867 הפסד הון קיזוז הפסדים מועבר'});

// Selected ordinary dividends and statutory fund distributions; full applicability/reviews remain pending.
for(const number of ['125ב','125ב1'])SECTION_GUIDES[number]={...SECTION_GUIDES[number],status:'partial',links:[['Trace ordinary dividends and statutory fund distributions','investments/dividends']]};
SECTION_GUIDES['13א']={...SECTION_GUIDES['13א'],status:'partial',links:[['Calculate the historical preferred-income share','investments/dividends/preferred-history']]};
READING_PATHS.push({id:'dividends',title:'I receive dividends or fund distributions',description:'Ordinary fixed rates, substantial-holder history, statutory fund labels, permitted losses, recorded tax and annual additional layers.',sections:['1','65','66','88','92','121ב','125ב','125ב1','129ג','131','162','164','165','196','204'],keywords:'dividend distribution mutual fund 867 fixed rate 25 30 דיבידנד חלוקה קרן נאמנות מהותי'});

// Selected employee-loan valuation; the remaining section 3 rules are unfinished.
SECTION_GUIDES['3']={...SECTION_GUIDES['3'],status:'partial',links:[['Trace a verified monthly employee-loan benefit','salary/loans']]};
READING_PATHS.push({id:'employee-loans',title:'My employer lends me money',description:'Noncash interest benefits, monthly statutory balances, the conditional CPI route and the distinct shareholder/lender rules.',sections:['2','3','9','102','121','131','164'],keywords:'employer loan benefit interest imputed CPI 3T הלוואה עובד מעביד ריבית שווי זקיפה'});

// Actual 2025 Form134 arithmetic; no general payroll valuation or all-section completion.
for(const number of ['3','32'])SECTION_GUIDES[number]={...SECTION_GUIDES[number],status:'partial',links:[...(SECTION_GUIDES[number].links??[]),['Reconcile employer deposits and income-protection premiums','year-end/employer-deposits']]};
READING_PATHS.push({id:'employer-deposits',title:'My employer deposits money into funds',description:'Study-fund, pension and severance deposit bases, prior payroll charges and the separate preferred income-protection deduction.',sections:['2','3','9','9א','17','32','45א','47','131','164','165'],keywords:'employer deposits contribution insurance income protection 106 134 קרן השתלמות קופת גמל תגמולים פיצויים אובדן כושר עבודה'});

// Scoped lawful prize-income component; full applicability and source-history reviews stay pending.
for(const number of ['2א','124ב'])SECTION_GUIDES[number]={...SECTION_GUIDES[number],status:'partial',links:[['Trace prize units, exemptions and selected tax components','year-end/prizes']]};
SECTION_GUIDES['9']={...SECTION_GUIDES['9'],links:[...(SECTION_GUIDES['9'].links??[]),['Trace the section9(28) prize exemption','year-end/prizes']]};
SECTION_GUIDES['121ב'].links.push(['Compare annual additional tax on prize income','year-end/prizes']);
READING_PATHS.push({id:'prizes',title:'I receive a prize or lottery award',description:'The legal prize unit, shared ownership, shrinking exemption, foreign-income reporting, restricted deductions and annual additional-tax bases.',sections:['2א','9','17','18','92','121ב','124ב','131','164','165'],keywords:'lottery prize winnings exemption taper shared award 2א 124ב הגרלות הימורים פרסים זכייה פטור'});

READING_PATHS.push({id:'retired-income',title:'I receive another pension, a foreign pension or former-business rent',description:'Keep9B income exemption,9C foreign-pension tax ceiling and9D former-business rental relief separate. Establish the actual cohort, source and annual records.',sections:['1','2','9','9א','9ב','9ג','9ד','14','88','121','125ד','125ה','131','199','204'],keywords:'retired other pension annuity foreign former business rent קצבה אחרת אנונה מלוג חוץ שכירות עסק פרישה'});

READING_PATHS.push({id:'foreign-losses',title:'I have losses from foreign passive income or a foreign business',description:'Passive and business baskets, same-building depreciation, original years, domestic elections and the separate207D foreign-credit review.',sections:['4א','28','29','92','131','132','199','204','205א','207ד'],keywords:'foreign loss controlled business passive depreciation carry forward הפסד חוץ נשלט פסיבי פחת קיזוז'});

READING_PATHS.push({id:'income-timing',title:'I received advance rent, incurred later costs or accrued exchange income',description:'Actual receipts, later expenses, original-year amendments, and exchange accruals with a separate comparison for qualifying private deposits.',sections:['2','8ב','8ג','9','17','18','28','29','88','131','132','159א'],keywords:'timing advance rent expense exchange accrual עיתוי מראש שכירות הוצאה הפרשי שער צבירה'});
SECTION_GUIDES['9'].links.push(['Compare the exchange exemption for a qualifying private deposit','year-end/timing/fx']);
SECTION_GUIDES['9'].links.push(['Check the exemption for statutory late-wage compensation','year-end/arrears/late-wage']);
SECTION_GUIDES['9'].links.push(['Check reporting for taxable and exempt National Insurance benefits','year-end/reconcile/benefits']);
SECTION_GUIDES['9'].preparationLinks=[...(SECTION_GUIDES['9'].preparationLinks??[]),'year-end/reconcile/benefits'];

for(const [number,route] of [['124','key'],['125','creator'],['125א','death']])SECTION_GUIDES[number]={...SECTION_GUIDES[number],status:'partial',links:[['Trace the selected maximum-rate component','year-end/special-rates/'+route]]};
SECTION_GUIDES['8'].links.push(['Check the amounts in an approved key-money spread', 'year-end/special-rates/key']);
SECTION_GUIDES['8'].links.push(['Check an approved spread of qualifying creator income', 'year-end/special-rates/creator']);
SECTION_GUIDES['8'].links.push(['Compare maternity allowance or reserve pay across tax years', 'year-end/reconcile/benefit-spreading']);
SECTION_GUIDES['8'].preparationLinks=[...(SECTION_GUIDES['8'].preparationLinks??[]),'year-end/reconcile/benefit-spreading'];
for(const number of ['8','9','125א'])SECTION_GUIDES[number].links.push(['Calculate and spread a taxable grant triggered by death','year-end/death-grant']);
for(const number of ['8','125א'])SECTION_GUIDES[number].links.push(['Compare a retirement grant established after death','year-end/late-retirement-grant']);
SECTION_GUIDES['8'].links.push(['Review an approved spread after death or when company liquidation begins','year-end/spread-at-death']);
SECTION_GUIDES['8'].links.push(['Check the advance deadline and filing years after forward approval','year-end/spreading-approval']);
READING_PATHS.push({id:'special-rate-income',title:'I receive key money, qualifying creator income or income after death',description:'Maximum versus fixed rates, payment conditions, lower bands, recipient/year distinctions and selected2025 employment-field examples.',sections:['2','3','8','9','17','120','121','121ב','124','125','125א','131','132','164','165'],keywords:'maximum rate key money patent design copyright deceased heirs דמי מפתח פטנט מדגם עיצוב זכויות יוצרים פטירה יורשים תקרה'});

SECTION_GUIDES['124ג']={...SECTION_GUIDES['124ג'],status:'partial',links:[['Trace the pension-transfer exemption and equal tax split','year-end/pension-transfer'],['Prepare Form159B and supporting records','forms/pension-transfer']]};
for(const number of ['3','9'])SECTION_GUIDES[number]={...SECTION_GUIDES[number],links:[...(SECTION_GUIDES[number].links??[]),['Trace selected3(ה7)/9(17א)pension-transfer components','year-end/pension-transfer']]};
SECTION_GUIDES['121ב'].links.push(['Compare the member’s additional tax on a taxable pension transfer','year-end/pension-transfer']);
SECTION_GUIDES['3'].links.push(['Check the severance election under §3(ה7)(2)','year-end/pension-transfer/severance']);
SECTION_GUIDES['164'].links.push(['Reconcile recorded withholding on a severance split','year-end/pension-transfer/severance']);
READING_PATHS.push({id:'pension-transfer',title:'We divide pension savings after separation',description:'One shared accumulated-balance ceiling, proportional components, 20% tax, the Form 5 severance election, equal account deductions and the actual report/instruction preparation trail.',sections:['3','9','9א','121','121ב','124ג','131','164','165','166'],keywords:'pension divorce separation savings former spouse159Bחלוקת חיסכון פנסיוני בני זוג שנפרדו159ב'});

for(const n of ['20א','20א1','20א2','46א','46ב'])SECTION_GUIDES[n]={...SECTION_GUIDES[n],status:'partial',links:[['Trace selected research timing and benefit coordination','year-end/research/'+(n==='20א'?'timing':'combined')],['Prepare approval, payment and donation evidence','forms/research-funding']]};
SECTION_GUIDES['150א']={...SECTION_GUIDES['150א'],links:[['Check who is assigned to hear the objection','year-end/procedure/adjusted'],...SECTION_GUIDES['150א'].links]};
SECTION_GUIDES['46']={...SECTION_GUIDES['46'],links:[...(SECTION_GUIDES['46'].links??[]),['Coordinate a selected research deduction and current donations','year-end/research/combined']]};
READING_PATHS.push({id:'research-funding',title:'I fund research and also make donations',description:'Approved costs, participation payment timing,40%research limit,50%combined benefit bases and the tax savings restored to an advance base.',sections:['17','20א','20א1','20א2','21','46','46א','46ב','121','121ב','131','175','177','190א'],keywords:'research funding development donation advance tax20Aמו פ מחקר מדעי תרומות השתתפות מקדמות'});

for(const n of ['21','22','23','24','27'])SECTION_GUIDES[n]={...SECTION_GUIDES[n],status:'partial',links:[['Trace selected depreciation, lifetime cost and loss components','year-end/depreciation/'+(n==='24'?'continuity':n==='27'?'replacement':'annual')],['Prepare asset schedules and original records','forms/business']]};
READING_PATHS.push({id:'depreciation',title:'I use a long-lived asset or replace business equipment',description:'Selected 2025 and 2026 ordinary asset bases, annual rates, lifetime caps, unabsorbed allowances, replacement relief and depreciation continuity.',sections:['17','20','21','22','23','24','25','26','26א','27','27א','28','29','88','92','131'],keywords:'depreciation asset basis replacement unused loss control reacquisition פחת נכסים ציוד מחיר מקורי חילוף הפסד שליטה'});

SECTION_GUIDES['8א']={...SECTION_GUIDES['8א'],status:'partial',links:[['Trace the customer-project progress and reconciliation component','year-end/projects/contract'],['Trace owner-built building readiness and sales costs','year-end/projects/building'],['Prepare actual project schedules and records','forms/business']]};
SECTION_GUIDES['125ב'].links.push(['Check the substantial-holding record and dividend rate','investments/dividends/holding-period']);
const renewableRecordkeepingRoute='year-end/procedure/refund/renewable';
SECTION_GUIDES['130']={...SECTION_GUIDES['130'],status:'partial',preparationLinks:[...SECTION_GUIDES['130'].links.map(([,route])=>route),renewableRecordkeepingRoute],links:[...SECTION_GUIDES['130'].links,['Compare the bookkeeping retention dates','year-end/deductions/records'],['Check bookkeeping and VAT relief for household renewable energy',renewableRecordkeepingRoute]]};
SECTION_GUIDES['28']={...SECTION_GUIDES['28'],status:'partial',preparationLinks:['learn/losses'],links:[...SECTION_GUIDES['28'].links,['Carry a loss forward against rent from the same building','learn/losses/building'],['Trace depreciation loss for an approved institutional rental','year-end/special/inventory']]};
SECTION_GUIDES['18']={...SECTION_GUIDES['18'],status:'partial',links:[...(SECTION_GUIDES['18'].links??[]),['Allocate selected18(d)construction expense pools','year-end/projects/allocation'],['Check the deduction year for a payroll expense','year-end/deductions/payroll-timing']]};
READING_PATHS.push({id:'long-projects',title:'I perform a long customer project or build inventory for sale',description:'Different income/loss thresholds, original progress bases, actual completion, owner-building readiness, nonparking area and separate statutory expense allocation.',sections:['2','8א','17','18','28','29','85','131','131ה','132'],keywords:'long project customer contractor building inventory work unit interest cost 8A ממושכת קבלן מבצע בונה יחידת עבודה ריבית'});

for(const [route,numbers]of Object.entries({guardian:['106','116'],agency:['108','109'],shipping:['110'],control:['111'],estimate:['112'],limits:['113','115'],retail:['114'],officer:['117'],receipts:['118'],funds:['119']}))for(const n of numbers)SECTION_GUIDES[n]={...SECTION_GUIDES[n],status:['112','119'].includes(n)?'partial':'guidance',links:[['Prepare the specific representative-duty records','year-end/representative/'+route],['Professional client authorization is a separate process','forms/representation']]};
SECTION_GUIDES['116'].links.push(['Prepare the separate nonresident representative responsibilities','year-end/representative/agency']);

for(const [n,route]of [['181ב','expense'],['181ג','cohorts'],['190א','penalty']])SECTION_GUIDES[n]={...SECTION_GUIDES[n],status:'partial',links:[['Trace the selected advance/credit/penalty component','year-end/excess/'+route],['Prepare actual expense, payment and cohort evidence','forms/excess-expenses']]};
SECTION_GUIDES['3'].links.push(['Separate selected3(g)tax and excess-expense advances','year-end/excess/expense']);
READING_PATHS.push({id:'excess-expenses',title:'My entity has excess expenses or unused paid advances',description:'Selected2025expense classifications,45/90regimes, reports versus payments, original-principal/indexed credit histories and a separate190Aimproper-offset reference.',sections:['3','17','31','32','131','164','175','177','181ב','181ג','187','190א','192'],keywords:'excess expense advance nonprofit body gift hospitality paid carry indexed 1235 1227 הוצאות עודפות מקדמות תרומות כיבוד מתנות הצמדה קיזוז'});

for(const [n,route]of [['178','determining'],['180','revision'],['181','new-taxpayer'],['190','exposure']])SECTION_GUIDES[n]={...SECTION_GUIDES[n],status:'partial',links:[['Trace the selected advance-setting component','year-end/advance-basis/'+route],['Prepare official demand, request and payment evidence','forms/withholding'],...(n==='190'?[['Prepare the separate actual late-advance notice','year-end/collection/advances']]:[])],preparationLinks:n==='190'?['year-end/collection/advances']:[]};
READING_PATHS.push({id:'advance-setting',title:'My advance basis is disputed, new or needs changing',description:'Selected 2026 determining-year comparisons, separate section 180 branches, new-taxpayer estimated-tax allocations and excessive-reduction principal; actual notices, orders, interest and dates remain separate.',sections:['7','131','134','145','174','175','177','178','179','180','181','187','190','192','195א'],keywords:'advance determining disputed final estimate reduction increase books declaration מקדמות שנה קובעת הגדלה הקטנה אומדן הצהרה'});

SECTION_GUIDES['20ב']={...SECTION_GUIDES['20ב'],status:'partial',links:[['Calculate the selected monthly foreign-maintenance deduction','year-end/foreign-maintenance']]};
READING_PATHS.push({id:'foreign-maintenance',title:'I pay maintenance under a foreign judgment',description:'Selected 2026 monthly deduction with independently established residence, foreign judgment and payment facts; distinguish the deduction from optional ordinary-income tax effect.',sections:['1','20ב','40','40א','121','121ב','131'],keywords:'maintenance foreign judgment nonresident monthly deduction alimony מזונות תושב חוץ פסק דין ניכוי חודשי'});

SECTION_GUIDES['126']={...SECTION_GUIDES['126'],status:'partial',links:[['Reconcile the selected ordinary company-tax base','year-end/corporate/ordinary'],['Trace foreign-dividend gross-up and matching credits','year-end/corporate/foreign-dividends'],['Trace the Israeli-taxed foreign-profit dividend component','year-end/corporate/domestic-foreign-profit']]};
SECTION_GUIDES['203']={...SECTION_GUIDES['203'],status:'partial',links:[['Calculate the selected corporate foreign-source cap','year-end/corporate/foreign-source'],['Trace corporate dividend credit groups and gross-up','year-end/corporate/foreign-dividends']]};
READING_PATHS.push({id:'ordinary-corporate',title:'My company earns ordinary profits or receives dividends',description:'Selected 2026 accounting-to-tax reconciliation, source distinctions, corporate foreign-income cap, direct baskets and separately capped indirect dividends; shareholder and special-company layers remain separate.',sections:['1','17','18','28','29','62א','126','131','199','200','201','203','205א','206'],keywords:'corporate company ordinary tax dividend indirect direct credit gross up source basket מס חברות דיבידנד זיכוי עקיף גילום סל'});

for(const [n,route]of [['77','envelope'],['78','chain'],['79','debt'],['80','later']])SECTION_GUIDES[n]={...SECTION_GUIDES[n],status:'partial',links:[['Trace the selected deemed-distribution component','year-end/deemed/'+route],...(n==='77'?[['Reconcile a statutory accumulated-profit snapshot','year-end/deemed/snapshot']]:[])]};
const deemedSaleLink=['Adjust share-sale proceeds and original cost','year-end/deemed/sale'];
for (const n of ['80','88']) SECTION_GUIDES[n].links.push(deemedSaleLink);
const deemedConsultationLink=['Check the committee, company hearing and actual direction','year-end/deemed/committee'];
SECTION_GUIDES['81']={...SECTION_GUIDES['81'],status:'guidance',links:[deemedConsultationLink]};
SECTION_GUIDES['77'].links.push(deemedConsultationLink,['Trace the dividend and assessment dates','year-end/deemed/assessment']);
SECTION_GUIDES['77'].preparationLinks=[...(SECTION_GUIDES['77'].preparationLinks??[]),'year-end/deemed/committee'];
READING_PATHS.push({id:'deemed-distribution',title:'A director’s deemed-dividend direction concerns my company',description:'Selected current-framework accumulated-profit/numerical comparisons, actual ownership-chain allocation, unpaid assessed-tax reconciliation and later distributions from the same taxed profits.',sections:['76','77','78','79','80','81','81א','81ב','88','125ב','126','145','150','153','167'],keywords:'deemed directed distribution dividend ownership chain unpaid tax later profits דיבידנד להלכה פילוג רווחים חברת מעטים שרשרת חלוקה'});

for(const [n,route,status,label]of [
 ['170','payment','partial','Trace the selected nonresident withholding component'],
 ['172','credit','partial','Reconcile the recipient’s withholding credit'],
 ['171','remittance','partial','Compare remittance, report and certificate dates'],
 ['173','assessment','partial','Check the assessment and objection periods'],
 ['173א','inspection','guidance','Prepare the inspection and inquiry record'],
])SECTION_GUIDES[n]={...SECTION_GUIDES[n],status,links:[[label,'year-end/nonresident/'+route]]};
SECTION_GUIDES['14א']={...SECTION_GUIDES['14א'],status:'partial',links:[['Prepare the records or apply the company’s actual decision','year-end/company-income-direction']]};
SECTION_GUIDES['64א1']={...SECTION_GUIDES['64א1'],status:'guidance',links:[['Check commencement and identify the company’s tax route','year-end/transparent-company']]};
const charterRoute = 'year-end/charter-exemption';
const charterLink = ['Review the charter and acquisition-finance exemption order', charterRoute];
SECTION_GUIDES['5'] = {...SECTION_GUIDES['5'], status:'guidance', links:[charterLink]};
SECTION_GUIDES['170'].links.push(charterLink);
SECTION_GUIDES['170'].preparationLinks = [...(SECTION_GUIDES['170'].preparationLinks ?? []), charterRoute];
READING_PATHS.push({id:'nonresident-withholding',title:'I pay a nonresident or need to reconcile their withholding',description:'Selected 2026 gross/net payment arithmetic, actual written-rate approval, recipient collection credit and distinct reporting, assessment and inspection evidence trails.',sections:['1','4א','108','115','126','161','164','170','171','172','173','173א','173ב','196'],keywords:'nonresident payment foreign gross up withholding remittance certificate inspection 2513 תושב חוץ ניכוי במקור גילום קיזוז דיווח בדיקה'});

for(const [n,route]of [['162','withholding'],['163','dividend'],['16א','refund']])SECTION_GUIDES[n]={...SECTION_GUIDES[n],status:'partial',links:[['Trace the selected matched-income credit or relief component','year-end/investment-relief/'+route]]};
READING_PATHS.push({id:'investment-relief',title:'I have interest/dividend withholding or a specific relief record',description:'Selected162actual withholding ledger,163income proportion and rate ceiling with separately supplied relief, and16Anonresident paid-tax/foreign-allowance comparison with actual direction history.',sections:['16א','125ב','125ג','160','162','163','164','165','170','172','199','200','201','204'],keywords:'investment interest dividend withholding certificate relief foreign company income tax refund discretion 867 ריבית דיבידנד ניכוי הקלה חברת חוץ החזר'});

for(const section of ['148','149']){
 const links=SECTION_GUIDES[section]?.links??[];
 SECTION_GUIDES[section]={...SECTION_GUIDES[section],status:'guidance',links:[['Review the assessment record or notice','year-end/procedure/assessment'],...links]};
}
const receiptGuide=SECTION_GUIDES['145ב'];
const receiptPreparationLinks=[
 ...receiptGuide.links,
 ['Review the initial decision or reconsideration','year-end/procedure/receipt-review'],
 ['Review the repeat-failure decision and related assessments','year-end/procedure/receipt-repeat'],
 ['Check a required cash-register tape','year-end/procedure/receipt-register'],
 ['Review an institution’s unrecorded receipts','year-end/procedure/receipt-institution'],
];
SECTION_GUIDES['145ב']={
 ...receiptGuide,
 status:'partial',
 preparationLinks:receiptPreparationLinks.map(([,route])=>route),
 links:[...receiptPreparationLinks,['Compare a receipt with the verified forfeiture threshold','year-end/procedure/receipt-forfeiture']]
};
SECTION_GUIDES['120א']={...SECTION_GUIDES['120א'],status:'guidance',links:[['Find amounts covered by the indexation rules','year-end/indexation/scope']]};
SECTION_GUIDES['120ב']={...SECTION_GUIDES['120ב'],status:'partial',preparationLinks:['year-end/indexation/scope'],links:[['Find amounts covered by the indexation rules','year-end/indexation/scope'],['Trace category-specific statutory rounding','year-end/indexation/rounding'],['Trace an applicable ordinary adjustment and unrounded carry','year-end/indexation/ordinary'],['Explore the freeze, amended base and hypothetical2028restart','year-end/indexation/freeze'],['Trace the selected2026allowance-point agreement branch','year-end/indexation/allowance']]};
READING_PATHS.push({id:'indexation',title:'I want to understand inflation, rounding and the freeze',description:'Selected statutory rounding profiles, exact underlying-base preservation, ordinary adjustment,2025–2027freeze, separately enacted2026bracket replacement and explicitly hypothetical2028restart.',sections:['1','9','9א','17','32','33א','44','45א','46','47','120א','120ב','121','121ב','188'],keywords:'inflation CPI index freeze rounding unrounded base 2028 2026 bracket amendment מדד הקפאה תיאום עיגול סכומים בסיס'});

SECTION_GUIDES['49']={...SECTION_GUIDES['49'],status:'partial',links:[["General insurance: receipts, reserves and actual claims",'year-end/insurer/general']]};
SECTION_GUIDES['50']={...SECTION_GUIDES['50'],status:'partial',links:[["Life insurance: actuarial reserves and profit",'year-end/insurer/life']]};
SECTION_GUIDES['51']={...SECTION_GUIDES['51'],status:'partial',links:[["Life-policy acquisition: book-to-tax timing",'year-end/insurer/acquisition']]};
SECTION_GUIDES['52']={...SECTION_GUIDES['52'],status:'partial',links:[["Life insurance abroad: compare investment-income bases",'year-end/insurer/foreign-life']]};
SECTION_GUIDES['53']={...SECTION_GUIDES['53'],status:'partial',links:[["Nonresident insurer: premiums to deemed profit",'year-end/insurer/nonresident']]};
READING_PATHS.push({id:'insurer-profit',title:'I need to understand an insurer’s profit',description:'General and life insurance, actual reserve evidence, acquisition timing, majority-abroad premiums and nonresident deemed profit. Personal insurance credits use a separate route.',sections:['49','50','51','52','53','45א','126','170'],keywords:'insurance insurer premium reserve actuarial acquisition ביטוח חברת ביטוח עתודה פרמיה אקטואר'});

SECTION_GUIDES['196'].status='partial';
SECTION_GUIDES['196'].preparationLinks=['year-end/foreign-credit','year-end/cross-border/residence'];
SECTION_GUIDES['196'].links.unshift(['Prepare a mutual agreement request and compare dates','year-end/cross-border/mutual-agreement']);
SECTION_GUIDES['196'].links.push(['Prepare treaty-residency evidence','year-end/cross-border/residence']);
SECTION_GUIDES['197'].links.push(['Review treaty information exchange','year-end/cross-border/mutual-agreement']);
SECTION_GUIDES['198'].links.unshift(['Check the operative treaty and filing procedure','year-end/cross-border/mutual-agreement']);
for(const section of ['174','174א'])SECTION_GUIDES[section]={...SECTION_GUIDES[section],status:'guidance',links:[['Review the determining year and taxpayer file','year-end/advance-basis/determining']]};
SECTION_GUIDES['174א']={...SECTION_GUIDES['174א'],status:'partial',links:[['Reconcile shared spouse advance payments','year-end/advance-basis/determining']]};
for(const section of ['158ב','158ג','158ד','158ו']){
 const guide=SECTION_GUIDES[section];
 SECTION_GUIDES[section]={...guide,status:'guidance',links:[...(guide.links??[]),['Prepare a statutory tax-ruling request','year-end/procedure/ruling']]};
}
for(const section of ['25','26','26א']){
 const guide=SECTION_GUIDES[section];
 SECTION_GUIDES[section]={...guide,status:'partial',links:[['Check majority rights and transfer dates','year-end/depreciation/continuity']]};
}
SECTION_GUIDES['198'].links.push(['Check treaty implementation sources','year-end/cross-border/mutual-agreement']);
SECTION_GUIDES['1']={...SECTION_GUIDES['1'],status:'guidance',links:[['Check tax-residency days and prepare Form 1348','year-end/cross-border/residence'],['Check company residence','year-end/cross-border/company-residence']]};
SECTION_GUIDES['4א']={...SECTION_GUIDES['4א'],status:'guidance',links:[['Prepare cross-border work and pay records','year-end/cross-border/source']]};
SECTION_GUIDES['3א']={...SECTION_GUIDES['3א'],status:'partial',links:[["Direct area income: source and matched tax credit","year-end/area-source/direct"],["Area entity: profit-right attribution and tax share","year-end/area-source/member"],["Area entity: later dividends from already-taxed profits","year-end/area-source/dividend"]]};
SECTION_GUIDES['4']={...SECTION_GUIDES['4'],status:'partial',links:[["Export production: sale, foreign act and profit source","year-end/area-source/export"]]};
READING_PATHS.push({id:'area-source',title:'I have area income or produce goods sold abroad',description:'Statutory source, company versus member attribution, matched area-tax credit, later same-profit dividends and export-production profit.',sections:['1','2','3א','4','4א','32','85א','121','126','131','199'],keywords:'area source export production citizen profit rights credit מקור אזור יצוא ייצור ייחוס'});

SECTION_GUIDES['129']={...SECTION_GUIDES['129'],status:'partial',links:[["Cooperative tax: membership, eligible income and turnover cap","year-end/fund-entity/cooperative"],["Cooperative distribution: restore the original tax reduction","year-end/fund-entity/restoration"]]};
SECTION_GUIDES['129ב']={...SECTION_GUIDES['129ב'],status:'partial',links:[["Provident-fund buildings: selected rental-business tax","year-end/fund-entity/rental"]]};
SECTION_GUIDES['17'].links.push(['Calculate the cooperative’s annual member-rebate deduction','year-end/cooperative-rebate']);
SECTION_GUIDES['17'].links.push(['Calculate tax return, assessment and appeal expenses','year-end/tax-procedure-expenses']);
SECTION_GUIDES['17'].links.push(['Trace bad-debt deductions and later collections','year-end/business-bad-debt']);
SECTION_GUIDES['17'].links.push(['Check business rent and withholding','year-end/business-rent']);
SECTION_GUIDES['17'].links.push(['Check how exempt refund interest affects a financing deduction','year-end/financing-refund']);
READING_PATHS.push({id:'fund-entity',title:'My cooperative pays a rebate or uses a special tax rate',description:'Check an annual rebate based on member transactions, the cooperative’s special-rate conditions, and separate provident-fund rental rules.',sections:['9','17','62','126','129','129ב','129ג','131'],keywords:'cooperative rebate member transactions provident rental fund turnover construction restore אגודה קופת גמל מחזור בנייה חלוקה הטבה שנתית'});

SECTION_GUIDES['129ג']={...SECTION_GUIDES['129ג'],status:'partial',links:[["Mutual fund expenses: reproduce the official allocation example","year-end/mutual-fund/expenses"],["Mutual fund income: selected fund-level tax components","year-end/mutual-fund/tax"],["Mutual fund monthly advance: tax less certified withholding","year-end/mutual-fund/advance"],["Foreign-holder mutual fund: actual exemption categories","year-end/mutual-fund/foreign"]]};
READING_PATHS.push({id:'mutual-fund',title:'I need to understand tax inside a mutual fund',description:'Fund versus unit-holder status, actual expense allocation before losses, selected rates, monthly certified withholding and special foreign-holder fund categories.',sections:['88','88א','91','97','121','125ב','125ב1','125ג','129ג','129ד','131','177'],keywords:'mutual fund taxable exempt expenses lending fees monthly advances קרן נאמנות חייבת פטורה הוצאות מקדמות דמי השאלה'});

SECTION_GUIDES['173ב']={...SECTION_GUIDES['173ב'],status:'partial',links:[['Holiday reporting: inspect the statutory day count','year-end/holiday-reporting/statutory'],['Reporting dates: read the Authority’s published 2026–2027 schedules','year-end/holiday-reporting/published']],preparationLinks:['year-end/holiday-reporting/published']};
SECTION_GUIDES['175']={...SECTION_GUIDES['175'],links:[...SECTION_GUIDES['175'].links,['Holiday adjustment under175(f): inspect the day count','year-end/holiday-reporting/statutory'],['Advance dates: read the Authority’s published 2026–2027 schedules','year-end/holiday-reporting/published']],preparationLinks:[...(SECTION_GUIDES['175'].preparationLinks??[]),'year-end/holiday-reporting/published']};
READING_PATHS.push({id:'holiday-reporting',title:'My report falls near a holiday',description:'Trace the five preceding days and fourth-weekday rule, then distinguish the Authority’s published schedule and additional directions.',sections:['166','171','173ב','175','179'],keywords:'holiday rest day reporting date deadline calendar חג חול המועד דיווח מועד מנוחה'});

SECTION_GUIDES['11ג']={...SECTION_GUIDES['11ג'],status:'partial',links:[['Locality relief: separate eligible income and the11C restriction','year-end/locality-restriction']]};
SECTION_GUIDES['11']={
 ...SECTION_GUIDES['11'],
 links:[
  ['Calculate a locality credit for a verified residence period','year-end/work-relief/locality'],
  ['See how the statutory locality score is calculated','year-end/work-relief/score'],
  ['Compare the Tekuma credit with an ordinary credit','year-end/work-relief/tekuma'],
  ['Calculate the full-year mixed-city credit','year-end/work-relief/mixed-city'],
  ['Check residence paperwork after evacuation','year-end/work-relief/evacuation'],
  ['Prepare Forms 1312 and 1312A for locality relief','year-end/work-relief/certificate'],
  ['Calculate the §11(c) special salary credit','year-end/work-relief/special-salary'],
  ['Calculate Eilat’s credit under its separate law','year-end/work-relief/eilat'],
  ['Check Meitar’s court-approved transition','year-end/work-relief/meitar'],
  ['Mixed income: earned-income base, passive tax and §11C','year-end/locality-restriction'],
 ],
 preparationLinks:['year-end/work-relief/evacuation','year-end/work-relief/certificate'],
};
READING_PATHS.push({id:'locality-restriction',title:'I have locality relief and investment income',description:'Keep the earned-income base and same-income tax ceiling separate from the125C rate restriction. Above15% does not create entitlement.',sections:['11','11ג','125ג','125ד','125ה'],keywords:'locality interest earned income restriction fifteen percent יישוב ריבית יגיעה אישית הגבלה'});

SECTION_GUIDES['27א']={...SECTION_GUIDES['27א'],status:'partial',links:[['Property exchange: carryover and additional-right depreciation basis','year-end/real-estate-replacement/exchange'],['Redevelopment other unit: selected covered depreciation component','year-end/real-estate-replacement/redevelopment']]};
READING_PATHS.push({id:'real-estate-replacement',title:'My replacement property has an old tax history',description:'Compare matched values, trace the exempt old-basis proportion and additional acquisition-date right, and keep covered redevelopment, depreciability and the replacement rate separate.',sections:['21','23','27','27א','88','96'],keywords:'property replacement depreciation basis historical exchange redevelopment חילוף מקרקעין פחת פינוי בינוי'});

// Actual business notices, paid assistance and signing remain distinct evidence branches.
SECTION_GUIDES['134']={...SECTION_GUIDES['134'],status:'partial',links:[['Check dates and prepare a business start or change notice','year-end/filing-duties/business']]};
SECTION_GUIDES['143']={...SECTION_GUIDES['143'],status:'guidance',links:[['Review the paid helper’s declaration','year-end/filing-duties/preparer']]};
SECTION_GUIDES['144']={...SECTION_GUIDES['144'],status:'guidance',links:[['Review signing, contents and actual authority','year-end/filing-duties/signing']]};
SECTION_GUIDES['236']={...SECTION_GUIDES['236'],status:'partial',links:[['Check a primary representative’s refund authorisation','year-end/rights/representation'],['Find client-representation guidance','forms/representation']]};
READING_PATHS.push({id:'filing-duties',title:'I opened a business or need help signing',description:'Keep the134 event notice,143 paid-helper declaration and144 signing/authority evidence separate. Unknown facts become concrete preparation items.',sections:['131','134','135','143','144','224'],keywords:'business start change notice paid assistance signature authority הודעה פתיחת עסק מסייע חתימה הרשאה'});

SECTION_GUIDES['134ב']={...SECTION_GUIDES['134ב'],status:'guidance',links:[['New residents: separate foreign income, assets and the2026cohort','year-end/newcomer-reporting/cohort']]};
SECTION_GUIDES['14']={...SECTION_GUIDES['14'],status:'partial',links:[...SECTION_GUIDES['14'].links,['Estimate the temporary exemption for income earned in Israel','year-end/newcomer-earned-income']]};
SECTION_GUIDES['135א1']={...SECTION_GUIDES['135א1'],links:[...SECTION_GUIDES['135א1'].links,['Foreign company: prepare the actual return/information demand','year-end/newcomer-reporting/company']]};
READING_PATHS.push({id:'newcomer-reporting',title:'I became resident and have foreign income or assets',description:'Establish the actual residence cohort and separate tax relief, annual income disclosure, wealth demands and a managed company’s information records.',sections:['1','14','97','131','134ב','135','135א1'],keywords:'newcomer veteran returning resident2026cohort foreign income assets reporting עולה תושב חוזר דיווח נכסי חוץ'});

SECTION_GUIDES['76']={...SECTION_GUIDES['76'],status:'partial',links:[['Closely held company: actual counted groups and control rights','year-end/closely-held/control'],['Subsidiary and public-interest condition components','year-end/closely-held/exclusions']]};
READING_PATHS.push({id:'closely-held',title:'Is my company within the closely-held framework?',description:'Trace supplied counted groups,current/acquisition rights and separate subsidiary/public-interest conditions before using the distinct tax tools.',sections:['1','18','32','62א','64','64א','76','77','81ב','88'],keywords:'closely held company control relatives options subsidiary public interest חברת מעטים שליטה קרוב אופציה בת חברה'});

SECTION_GUIDES['87ה']={...SECTION_GUIDES['87ה'],status:'partial',links:[['Micro-business:ordinary versus exit-year conditions and source tests','year-end/micro-rules/conditions'],['Actual deduction history and re-entry reference','year-end/micro-rules/history']],preparationLinks:['year-end/micro-rules/history']};
SECTION_GUIDES['87ו']={...SECTION_GUIDES['87ו'],status:'guidance',links:[['Micro-business:advance-payment notice and record preparation','year-end/micro-rules/advances']]};
READING_PATHS.push({id:'micro-rules',title:'I need to check the micro-business conditions before using30%',description:'Separate ordinary/exit-year exclusions,actual source-income tests,deduction-history re-entry rules and officer advance exemptions.',sections:['87ב','87ג','87ד','87ה','87ו','87ז','131','175'],keywords:'micro business30deduction conditions reentry cooling off advances current employer relative25 עסק זעיר תנאים צינון מקדמות'});

SECTION_GUIDES['89']={...SECTION_GUIDES['89'],status:'partial',links:[['Character: ordinary-income priority and evidence','investments/capital-character/character'],['Residence and Israeli-source preparation','investments/capital-character/source'],['Selected life-policy receipt-minus-premiums component','investments/capital-character/policy']],preparationLinks:['investments/capital-character/character','investments/capital-character/source']};
READING_PATHS.push({id:'capital-character',title:'What kind of receipt did I receive?',description:'Separate capital versus ordinary character, actual residence and Israeli source before gain arithmetic; keep the specific policy provision separate.',sections:['2','3א','32','88','89','91','97'],keywords:'capital ordinary income source residence compensation policy הוני פירותי מקור תושבות פיצוי פוליסה'});

SECTION_GUIDES['7']={...SECTION_GUIDES['7'],status:'guidance',links:[['Prepare the actual special-period application','year-end/special-period/application'],['Read the actual approval, refusal and conditions','year-end/special-period/decision'],['Prepare changes, notification and cancellation records','year-end/special-period/changes']]};
SECTION_GUIDES['33']={...SECTION_GUIDES['33'],status:'partial',preparationLinks:SECTION_GUIDES['33'].links.map(([,route])=>route),links:[['Check deductions and losses under a confirmed books finding','year-end/rights/bookkeeping-restrictions'],...SECTION_GUIDES['33'].links]};
SECTION_GUIDES['240']={...SECTION_GUIDES['240'],status:'partial',links:[['Round a verified final debt or refund with the Rounding of Amounts Law','year-end/rights/tax-rounding'],...SECTION_GUIDES['240'].links],preparationLinks:['year-end/rights/forms']};
SECTION_GUIDES['241']={...SECTION_GUIDES['241'],status:'partial',links:[['Check the §241 label from the approved period dates','year-end/special-period/decision'],...SECTION_GUIDES['241'].links],preparationLinks:['year-end/rights/forms']};
READING_PATHS.push({id:'special-period',title:'My financial year differs from the calendar year',description:'Prepare Form 2604, record the approval conditions and check which tax-year label applies to an approved period.',sections:['6','7','132','175','241'],keywords:'special assessment period financial tax year approval2604 תקופת שומה מיוחדת שנת מס'});

SECTION_GUIDES['7'].links.push(['Find official Form2604 and annual-return services','forms/special-period']);

SECTION_GUIDES['237']={...SECTION_GUIDES['237'],status:'guidance',links:[['Notice signatures, appearance demands and issuer evidence','year-end/notices/signature']]};
for(const section of ['137','139','140']) SECTION_GUIDES[section]={...SECTION_GUIDES[section],status:'partial',links:[['Check the information request dates','year-end/reporting/demand']]};
SECTION_GUIDES['238']={...SECTION_GUIDES['238'],status:'partial',links:[['Compare a verified registered-post dispatch and delivery record','year-end/notices/delivery'],['Find official address and representation services','forms/notices']]};
SECTION_GUIDES['159']={...SECTION_GUIDES['159'],status:'guidance',links:[['Alleged errors: substance and notice-service conditions','year-end/notices/defects']]};
READING_PATHS.push({id:'notice-evidence',title:'I received a notice or dispute its signature, delivery or contents',description:'Keep actual issuer, original document, recipient/address and distinct event records before choosing a procedural response. Alleged errors retain substance and service conditions.',sections:['150','153','159','194','236','237','238'],keywords:'notice signature delivery registered post representative defect הודעה חתימה המצאה דואר רשום מייצג פגם'});

SECTION_GUIDES['154']={...SECTION_GUIDES['154'],status:'guidance',links:[['Actual court file, hearing location and access directions','year-end/court/file']]};
const appealProcedureLink = ['District Court appeal dates and fee comparison', 'year-end/appeal-procedure'];
SECTION_GUIDES['158'] = {...SECTION_GUIDES['158'], status:'partial', links:[appealProcedureLink]};
SECTION_GUIDES['153'].links.push(appealProcedureLink);
const rulingFeeLink = ['Find the fee rule for a tax ruling request', 'year-end/ruling-fee'];
SECTION_GUIDES['158ה'] = {...SECTION_GUIDES['158ה'], status:'guidance', links:[rulingFeeLink]};
SECTION_GUIDES['158ד'].links.push(rulingFeeLink);
SECTION_GUIDES['103ט'].status = 'partial';
SECTION_GUIDES['103ט'].preparationLinks = SECTION_GUIDES['103ט'].links.map(([,route])=>route);
SECTION_GUIDES['103ט'].links.push(['Compare the merger fee tiers and check the voucher','year-end/ruling-fee/merger']);
SECTION_GUIDES['104ז'].links.push(['Check the transfer notice and advance approval fee','year-end/ruling-fee/notice']);
SECTION_GUIDES['104ח'].links.push(['Check the share-exchange fee route','year-end/ruling-fee/share-exchange']);
SECTION_GUIDES['105ח'].links.push(['Check the demerger fee route','year-end/ruling-fee/demerger']);
SECTION_GUIDES['155']={...SECTION_GUIDES['155'],status:'guidance',links:[['Books, issue-specific evidence and distinct burdens','year-end/court/evidence']]};
for(const key of ['156','157'])SECTION_GUIDES[key]={...SECTION_GUIDES[key],status:'guidance',links:[['Actual judgment, both-party notice and further appeal preparation','year-end/court/decision']]};
SECTION_GUIDES['157'] = {
 ...SECTION_GUIDES['157'],
 status:'partial',
 links:[['Supreme Court tax appeal calendar', 'year-end/appeal-procedure'], ...SECTION_GUIDES['157'].links],
 preparationLinks:['year-end/court/decision'],
};
SECTION_GUIDES['158ו']={...SECTION_GUIDES['158ו'],status:'guidance',links:[['Issued ruling, actual conditions, performance and changed facts','year-end/court/reliance']]};
READING_PATHS.push({id:'court-ruling',title:'I need to prepare an actual tax appeal or rely on an issued ruling',description:'Keep court file and hearing directions, books/issue evidence, operative judgment and complete ruling conditions separate. Powers and public summaries are not case outcomes.',sections:['130','153','154','155','156','157','158ג','158ד','158ו'],keywords:'court appeal books evidence burden ruling reliance conditions ערעור ראיה פנקסים החלטת מיסוי הסתמכות תנאים'});

SECTION_GUIDES['100א']={...SECTION_GUIDES['100א'],status:'partial',links:[['Calculate the deferred real-gain share','investments/capital/exit']]};
SECTION_GUIDES['187א']={...SECTION_GUIDES['187א'],status:'partial',links:[...SECTION_GUIDES['187א'].links,['Selected early-payment interest-relief component and ordering','year-end/early-payment/relief']],preparationLinks:['year-end/collection/early']};
SECTION_GUIDES['181א']={...SECTION_GUIDES['181א'],status:'partial',links:[['Illustrate the historical early advance-payment discount','year-end/advance-discount-history']]};
SECTION_GUIDES['180'].links.push(['Review a historical January–February 2020 advance refund','year-end/advance-refund-history']);
SECTION_GUIDES['46'].links.push(['Reconcile 2026 payroll donation credit with the annual estimate','year-end/donations/payroll']);
SECTION_GUIDES['16ב']={...SECTION_GUIDES['16ב'],status:'partial',links:[['Review debt indexation and calculate the shareholder ceiling','year-end/debt-indexation']]};
SECTION_GUIDES['58א']={...SECTION_GUIDES['58א'],status:'partial',links:[['Calculate the collective kibbutz study fund deduction','year-end/entity/cooperative'],['Check withdrawal timing and favored deposits for a kibbutz member','year-end/study-fund-withdrawal']]};
const pensionAdviceRoute = 'year-end/pension-advice';
const pensionAdviceLink = ['Check pension adviser fees and contribution records', pensionAdviceRoute];
const form158Route = 'year-end/pension/form-158';
SECTION_GUIDES['47ג'] = {...SECTION_GUIDES['47ג'], status:'guidance', links:[pensionAdviceLink]};
for (const number of ['45א','47']) {
  const guide = SECTION_GUIDES[number];
  guide.links.push(pensionAdviceLink, ['Check the child’s age and contribution records for Form 158', form158Route]);
  guide.preparationLinks = [...(guide.preparationLinks ?? []), pensionAdviceRoute, form158Route];
}
READING_PATHS.push({id:'early-interest',title:'Does an earlier tax payment reduce the tax or the interest?',description:'Trace the selected187Acharge component, actual period/month and statutory-filing-date condition. Keep179rate/date orders and181Adiscount instruments separate.',sections:['7','132','179','181א','187','187א'],keywords:'early payment interest indexation full half quarter principal הקדמת תשלום ריבית הצמדה קרן הנחה'});

SECTION_GUIDES['179']={...SECTION_GUIDES['179'],status:'partial',links:[['Compare the 2025 and 2026 fixed-amount orders','year-end/advance-order/rates']]};
for(const n of ['175','180'])SECTION_GUIDES[n].links.push(['Check the 2025 or 2026 order, return comparison and floor','year-end/advance-order/rates']);
READING_PATHS.push({id:'advance-order-2026',title:'Why did the fixed-amount advance increase?',description:'Read the actual 2026 order, determining-year increases and the separate 2025-return comparison with its floor.',sections:['174','175','178','179','180'],keywords:'2026 advance fixed amount order determining year five percent floor צו מקדמות שנה קובעת הגדלה'});

SECTION_GUIDES['48א']={...SECTION_GUIDES['48א'],status:'partial',links:[['Check a foreign-worker credit for 2015–2026','year-end/foreign-worker/credit']]};
READING_PATHS.push({id:'foreign-worker-credit',title:'How do foreign-worker credit points change with months?',description:'For 2015–2025, check the credit from the established category and stay months. Part-year non-nursing cases in 2017–2018 require review. For 2026, enter the points already confirmed for the qualifying months. Compare the resulting credit with the remaining income tax.',sections:['2','33א','34','36','36א','48א','164','165'],keywords:'foreign worker nursing visa B1 months credit עובד זר סיעוד נקודות זיכוי חודשים'});

SECTION_GUIDES['20']={...SECTION_GUIDES['20'],status:'partial',links:[['Selected2025leasehold-adaptation annual and exit components','year-end/leasehold/adaptation']]};
SECTION_GUIDES['21'].links.push(['Selected2025landlord-own-cost adaptation component','year-end/leasehold/adaptation']);
SECTION_GUIDES['21'].links.push(['Residential rental depreciation under the 1989 regulations','investments/rent/compare']);
SECTION_GUIDES['17'].links.push(['Check work-relocation rent or development-area lodging','investments/rent/compare']);
READING_PATHS.push({id:'leasehold-adaptation',title:'I paid to adapt leased premises',description:'Separate tenant annual10%, tenant exit and reimbursement, and the landlord’s own qualifying adaptation costs. An improvement is not automatically a deductible adaptation.',sections:['17','20','21','22','23','76','88'],keywords:'lease tenant landlord adaptation improvement reimbursement vacation התאמת מושכר שוכר משכיר שיפורים החזר פינוי'});

SECTION_GUIDES['20'].links.push(['Selected2025lease-payment and investment-return components','year-end/leasehold/payments']);
READING_PATHS.push({id:'lease-payment-investment',title:'Does my lease return the value of what I built?',description:'Separate lease fees, fixtures kept by the lessor, full or partial return of value, actual statutory depreciation and whole annual periods.',sections:['17','20','21','32','76'],keywords:'lease fee fixtures return value depreciation less49years חכירה דמי חכירה מחוברים חלק מוחזר פחת'});

SECTION_GUIDES['20'].links.push(['Selected2025protected-premises first-year components and early-vacation review','year-end/leasehold/protected']);
READING_PATHS.push({id:'protected-premises',title:'I paid to vacate a protected tenant or for building infrastructure',description:'Trace selected2025key-money-first ordering, available rent and same-premises restrictions; keep early-vacation wording and later-year history visible.',sections:['17','20','21','122','131'],keywords:'protected tenancy key money evacuation payment road sidewalk drainage דייר מוגן דמי מפתח פינוי מדרכה כביש ניקוז'});

SECTION_GUIDES['20'].links.push(['Compare replanting area rules and expense timing','year-end/replanting']);
READING_PATHS.push({id:'replanting-expenses',title:'I replaced or grafted an orchard',description:'Compare the retained replanting area provisions and trace completion, agricultural income and an available expense balance.',sections:['17','20','21','88'],keywords:'replanting agriculture orchard graft dunam שינטוע חקלאות נטיעות הרכבה דונם'});
SECTION_GUIDES['20'].links.push(['Check tax registry expenses or an equipment hire-purchase agreement','year-end/equipment']);
READING_PATHS.push({
  id: 'equipment-expenses',
  title: 'I paid for a tax registry connection or leased equipment',
  description: 'Check year-specific ceilings, or compare the hire-purchase term and trace eligible fees.',
  sections: ['17', '20', '21', '31', '88', '130', '130א'],
  keywords: 'registry connection software hire purchase leasing equipment שע״מ חיבור למרשמי מחשב תוכנה שכר מכר ליסינג',
});
const initialDeviceLink = ['Trace the initial deduction for registers, terminals and ticket machines', 'year-end/initial-device'];
SECTION_GUIDES['17'].links.push(['Calculate lodging and meals for foreign experts or visiting lecturers', 'year-end/foreign-stay']);
SECTION_GUIDES['17'].links.push(['Calculate the seafarer deduction for international voyage days', 'year-end/seafarer']);
for (const number of ['3','17']) SECTION_GUIDES[number].links.push(
 ['Track natural-resource levy payments and refunds','year-end/resource-levy'],
);
SECTION_GUIDES['75א'].status = 'partial';
SECTION_GUIDES['75א'].preparationLinks = SECTION_GUIDES['75א'].links.map(([,route]) => route);
SECTION_GUIDES['75א'].links.push(['Calculate the 25% income-tax component for foreign athletes and journalists', 'year-end/foreign-stay/specialists']);
READING_PATHS.push({
  id: 'foreign-stay-deduction',
  title: 'Can I deduct meals and accommodation while working in Israel?',
  description: 'Check documented expenses for foreign experts and visiting lecturers, or follow the separate tax and deduction rules for foreign athletes and journalists.',
  sections: ['17', '75א', '120ב'],
  keywords: 'foreign expert visiting guest lecturer athlete journalist temporary stay deductible meals lodging rent מומחה חוץ מרצה אורח ספורטאי חוץ עיתונאי חוץ הוצאות שהייה ארוחות לינה',
});
for (const section of ['17', '21', '243']) SECTION_GUIDES[section].links.push(initialDeviceLink);
READING_PATHS.push({
  id: 'initial-device-expenses',
  title: 'I bought a cash register, terminal or travel-ticket machine',
  description: 'Check the ceiling for the first use or lease year and trace the remaining cost through four years.',
  sections: ['17', '21', '23', '27', '88', '243'],
  keywords: 'cash register terminal ticket machine initial deduction depreciation קופה רושמת מסופון מכונה כרטיסי נסיעה ניכוי התחלתי',
});
SECTION_GUIDES['48'] = {
  ...SECTION_GUIDES['48'],
  status: 'partial',
  links: [['Check area-resident payroll points for 2024–2026', 'year-end/area-worker-credit']],
};
for (const section of ['31','164']) {
  const guide = SECTION_GUIDES[section];
  guide.links.push(['Check the union-dues adjustment on a 2025 payslip', 'year-end/area-worker-credit']);
}
READING_PATHS.push({
  id: 'area-worker-credit',
  title: 'I am checking area-resident payroll credits',
  description: 'Trace points under the 2024 construction payroll procedure or check the value of points recorded on a 2025 or 2026 payslip.',
  sections: ['3א', '34', '36', '36א', '37', '48'],
  keywords: 'Palestinian worker area resident credit construction נקודות זיכוי תושב האזור עובדים פלסטינים בניין',
});
SECTION_GUIDES['129ה'] = {
  ...SECTION_GUIDES['129ה'],
  status: 'partial',
  links: [['Check the savings-plan institutional rate ceiling', 'year-end/savings-plan-authority']],
};
READING_PATHS.push({
  id: 'savings-plan-authority',
  title: 'I am checking a tax amount on a savings-plan statement',
  description: 'Identify the tax treatment, then check the statutory institutional rate ceiling if relevant.',
  sections: ['3', '125ג', '129ה', '164', '243'],
  keywords: 'savings plan institutional tax withholding bank insurer תכנית חיסכון מס מוסדי ניכוי במקור בנק חברת ביטוח',
});

const indexationLink = ['Split verified CPI linkage and interest', 'investments/interest/indexation'];
for (const number of ['3', '9', '125ג']) SECTION_GUIDES[number].links.push(indexationLink);
SECTION_GUIDES['15ב'] = {...SECTION_GUIDES['15ב'], status:'guidance', links:[indexationLink]};
const legacyDepositLink = ['Calculate the historical indexed deposit addition', 'investments/interest/legacy-exemption'];
SECTION_GUIDES['15א'] = {...SECTION_GUIDES['15א'], status:'partial', links:[legacyDepositLink]};
SECTION_GUIDES['16ב'].links.push(legacyDepositLink);

const providerReportingLink = ['Check provider reporting and threshold indexation', 'year-end/collection/provider'];
SECTION_GUIDES['141א'].links = [providerReportingLink];
SECTION_GUIDES['195ב'].links.push(providerReportingLink);
SECTION_GUIDES['195ב'].preparationLinks = [...(SECTION_GUIDES['195ב'].preparationLinks ?? []), providerReportingLink[1]];

SECTION_GUIDES['164']={...SECTION_GUIDES['164'],status:'partial',links:[['Trace a qualifying irregular monthly-salary payment','salary/bonus'],...SECTION_GUIDES['164'].links]};
SECTION_GUIDES['164'].links.push(['Compare withholding on one qualifying cash prize','year-end/prizes']);
SECTION_GUIDES['164'].links.push(['Check withholding on October 2026 election pay','salary/election-pay']);
SECTION_GUIDES['166'].links.push(['Prepare a Form 102 correction for an eastern locality credit','year-end/work-relief/certificate']);
SECTION_GUIDES['166'].links.push(['Check the private-household Form 102ז reporting period','year-end/foreign-worker/credit']);
SECTION_GUIDES['164'].links.push(['Check payroll withholding, tax coordination and Forms 101 and 106','salary/coordination']);
SECTION_GUIDES['40ב'].links.push(['Check a working teen’s annual income tax and monthly insurance','salary/youth']);
SECTION_GUIDES['40ב'].links.push(['Reconcile the youth credit across jobs','year-end/reconcile']);
SECTION_GUIDES['131'].links.push(['Check the annual filing threshold for a minor','salary/youth/filing']);
SECTION_GUIDES['131'].links.push(['Find the annual returns required after a forward-spread approval','year-end/spreading-approval']);
SECTION_GUIDES['88'].links.push(['Prepare a cryptocurrency sale, swap or purchase','investments/capital/digital']);
SECTION_GUIDES['91'].links.push(['Check the cryptocurrency sale notice calendar','investments/capital/digital']);
SECTION_GUIDES['141'].links=[['Compare both parties’ net-pay notice dates and illustrate gross pay','year-end/reporting/net']];
for(const section of ['11','11א','11ב']){
 const guide=SECTION_GUIDES[section];
 guide.links=[...(guide.links??[]),['Check the 2003 locality-credit transition','year-end/work-relief/2003-transition']];
}
for(const section of ['65','66','83'])SECTION_GUIDES[section].links.push(['Check a child’s investment or assigned income','year-end/family/child-income']);
SECTION_GUIDES['165'].links.push(['Reconcile recorded prize withholding with the payer certificate','year-end/prizes']);
SECTION_GUIDES['165'].links.push(['Check credit for tax withheld and the controlling-holder rule','year-end/reporting/withholding-credit']);
const annualWithholdingGuide=SECTION_GUIDES['166'];
SECTION_GUIDES['167']={...SECTION_GUIDES['167'],status:'partial',links:[['Compare the officer’s withholding assessment periods','year-end/procedure/withholding']]};
SECTION_GUIDES['168']={...SECTION_GUIDES['168'],status:'partial',links:[['Check objection and payment dates for a withholding assessment','year-end/procedure/withholding']]};
const annualCorrectionRoute='year-end/reporting/annual-withholding/corrections';
SECTION_GUIDES['166']={...annualWithholdingGuide,status:'partial',
 links:[['Check when Form 126 or 856 was filed','year-end/reporting/annual-withholding'],['Correct Form 126 or 856 or dispute a filing demand',annualCorrectionRoute],...annualWithholdingGuide.links],
 preparationLinks:[annualCorrectionRoute,...annualWithholdingGuide.links.map(([,route])=>route)],
};

for(const section of ['121ב','125ב','125ג','162']){
 const guide=SECTION_GUIDES[section];
 SECTION_GUIDES[section]={...guide,links:[...guide.links,['Reconcile selected bank interest and dividends with annual pay','year-end/reconcile']]};
}

const assessmentPaymentLink = ['Check assessment or judgment principal and payment timing', 'year-end/appeal-procedure/payment'];
const returnPaymentGuide = SECTION_GUIDES['182'];
SECTION_GUIDES['182'] = {
 ...returnPaymentGuide, status:'partial',
 links:[['Check tax payment with an annual return', 'year-end/appeal-procedure/return-payment'], ...returnPaymentGuide.links],
 preparationLinks:returnPaymentGuide.links.map(([, route]) => route),
};
for (const section of ['183', '184', '185']) {
 const guide = SECTION_GUIDES[section];
 const existingLinks = guide.links ?? [];
 SECTION_GUIDES[section] = {
  ...guide, status:'partial', links:[assessmentPaymentLink, ...existingLinks],
  preparationLinks:existingLinks.map(([, route]) => route),
 };
}

const interestPeriodsLink = ['Check interest and indexation periods', 'year-end/appeal-procedure/interest'];
for (const section of ['185', '186', '187']) {
 const guide = SECTION_GUIDES[section];
 SECTION_GUIDES[section] = {
  ...guide, status:'partial', links:[...guide.links, interestPeriodsLink],
  preparationLinks:guide.preparationLinks ?? guide.links.map(([, route]) => route),
 };
}
const excessExpenseInterestLink = ['Illustrate interest on a late excess-expense advance', 'year-end/appeal-procedure/excess'];
for(const section of ['185','159א']) SECTION_GUIDES[section].links.push(['Trace the interest periods on a refund awarded in a tax judgment','year-end/appeal-procedure/judgment-refund']);
for (const section of ['181ב', '187']) SECTION_GUIDES[section].links.push(excessExpenseInterestLink);
for (const section of ['175', '190']) {
 SECTION_GUIDES[section].links.push(['Check the late-advance penalty calendar', 'year-end/appeal-procedure/late-advance']);
}
const businessStartCharge = ['Check the charge after a missing business start or change notice','year-end/appeal-procedure/business-start-charge'];
for (const section of ['180','181','190']) SECTION_GUIDES[section].links.push(businessStartCharge);
SECTION_GUIDES['134'].links.push(businessStartCharge);
SECTION_GUIDES['215א']={
 ...SECTION_GUIDES['215א'],status:'partial',
 links:[['Compare the business notice and first annual return dates','year-end/rights/business-omission'],...SECTION_GUIDES['215א'].links],
 preparationLinks:['year-end/rights/records'],
};
for (const section of ['215','216','218','219']) {
 const guide=SECTION_GUIDES[section];
 SECTION_GUIDES[section]={...guide,status:'partial',
  links:[['Check the scheduled amount and dates on an administrative fine','year-end/rights/administrative-fine'],...guide.links],
  preparationLinks:guide.links.map(([,route])=>route),
 };
}

SECTION_GUIDES['230א']={...SECTION_GUIDES['230א'],status:'partial',
 links:[['Compare the dates of two tax office attendance demands','year-end/rights/attendance-order'],...SECTION_GUIDES['230א'].links],
 preparationLinks:['year-end/rights/authority'],
};
SECTION_GUIDES['220א']={...SECTION_GUIDES['220א'],status:'partial',
 links:[['Check the CPI adjustment to the income base for a fine','year-end/rights/income-fine-indexation'],...SECTION_GUIDES['220א'].links],
 preparationLinks:['year-end/rights/compounding'],
};

for (const section of ['220ב','221']) {
 const guide=SECTION_GUIDES[section];
 SECTION_GUIDES[section]={...guide,status:'partial',
  links:[[
   section==='221'?'Check the statutory ceiling for כופר':'Check the statutory amount for an entity’s covered payment',
   'year-end/rights/compounding-amount',
  ],...guide.links],
  preparationLinks:['year-end/rights/compounding'],
 };
}

SECTION_GUIDES['223']={...SECTION_GUIDES['223'],status:'partial',
 links:[['Compare spending or wealth with reported income','year-end/rights/income-evidence'],...SECTION_GUIDES['223'].links],
 preparationLinks:['year-end/rights/correction'],
};

SECTION_GUIDES['225']={...SECTION_GUIDES['225'],status:'partial',
 links:[['Compare the ordinary six- or ten-year reference','year-end/rights/prosecution-time'],...SECTION_GUIDES['225'].links],
 preparationLinks:['year-end/rights/limitation'],
};

SECTION_GUIDES['227']={...SECTION_GUIDES['227'],status:'partial',
 links:[['Compare release, indictment and verified court dates','year-end/rights/tax-bail'],...SECTION_GUIDES['227'].links],
 preparationLinks:['year-end/rights/investigation'],
};

const chargeNoticeGuide = SECTION_GUIDES['192א'];
for(const number of ['87ג','164']){
 SECTION_GUIDES[number].links.push(['Check a microbusiness withholding certificate','year-end/small-business/withholding-certificate']);
}
for(const number of ['134','135','164']){
 SECTION_GUIDES[number].links.push(['Prepare Form 2550 and track individual file closure','year-end/filing-duties/closure']);
}
for(const number of ['3','8','91','102','121ב']){
 const guide=SECTION_GUIDES[number];
 guide.links=[...(guide.links??[]),['Compare equity spreading years','investments/equity/spreading']];
}
SECTION_GUIDES['9'].links.push(['Check your study-fund withdrawal timing','year-end/study-fund-withdrawal']);
SECTION_GUIDES['164'].links.push(['Compare withholding on a study-fund payment','year-end/study-fund-withdrawal']);
SECTION_GUIDES['91'].links.push(['Check interest on a capital-gains advance refund','year-end/procedure/refund']);
SECTION_GUIDES['192א'] = {
 ...chargeNoticeGuide, status:'partial',
 links:[['Check the payment calendar from verified dispatch', 'year-end/appeal-procedure/charge-notice'], ...chargeNoticeGuide.links],
 preparationLinks:chargeNoticeGuide.links.map(([, route]) => route),
};
for (const section of ['45א','134א']) {
 const guide=SECTION_GUIDES[section];
 const route='year-end/small-business/pension-records';
 guide.links.push(['Compare pension contributions on a micro-business short report',route]);
 guide.preparationLinks=[...(guide.preparationLinks??[]),route];
}
