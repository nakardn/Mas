import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../../',import.meta.url),folder='research/legal-review-capital/',read=p=>readFile(new URL(p,root)),hash=b=>createHash('sha256').update(b).digest('hex');
const law=JSON.parse(await read('dist/legal/ordinance.json')),records=[];
const pending=['Complete final enactment/amendment chain, commencement, savings, transitions and later overrides remain pending. This comparison of retained copies is not a certificate of current governing law.','Applicable regulations, orders, judgments, treaty interaction, classifications and actual taxpayer facts require separate review; no comprehensive legal, effective-date or subordinate-instrument review is claimed.'];
function add(number,pdfPages,summary,rows,extra={}){const e=law.entries.find(e=>e.number===number);records.push({number,id:e.id,checked:'2026-11-07',result:extra.result||'aligned',summary,pdfPages,checks:rows.map(([clause,finding,result='aligned'])=>({clause,finding,result})),observations:extra.observations||[],amendmentChecks:extra.amendmentChecks||[],pending:[...pending,...(extra.pending||[])],sources:['ordinance-official','structured-snapshot',...(extra.sources||[])],capturedTextSha256:hash(e.text),snapshotHtmlSha256:hash(e.html),comprehensiveLegalReview:'pending',comprehensiveEffectiveDateReview:'pending',comprehensiveRegulationsReview:'pending'});}
add('88',[89,90],'The complete definitions were compared. Inactive-definition labels, a duplicate inactive definition and inactive-marker wording differ; no operative numerical difference is inferred.',[
 ['88 control rights (1)–(5)','Profit, director/CEO appointment, voting, liquidation residue and instruction rights all included, irrespective of shares, voting agreements or trust.'],
 ['88 substantial shareholder / together','At least 10% direct/indirect holding alone or together; relatives and permanent contractual cooperation included.'],
 ['88 asset (1)–(4)','Worldwide property/rights included; personal-use chattels, inventory, non-income residential possession and specified real-estate-tax rights excluded.'],
 ['88 depreciable asset / inventory','21 depreciation/amortization and income-use conditions; inventory cross-reference85 agree.'],
 ['88 index','Latest preceding CPI; pre1951 prescribed index; eligible foreign-resident purchase currency election; foreign-currency individual securities use exchange rate.'],
 ['88 determining date / inactive adjusted depreciation','1 January2003 agrees. Reading copy names adjusted depreciation twice; print first names adjusted depreciation from the determining date and contains one inactive definition.','difference'],
 ['88 original cost (1)–(2)','Purchase expenditure or exchange consideration.'],
 ['88 original cost (3)(a)–(b)','Before3 December1951 gift uses receipt value; then through31 March1968 prior nongift acquirer remaining cost, with depreciation continuity.'],
 ['88 original cost (3)(c)(I)–(II)','From1 April1968 nonrelative gift uses disposal consideration; exempt97(a)(4)/(5) gift preserves prior nonexempt-gift acquirer remaining cost and depreciation continuity.'],
 ['88 original cost (4)','Inheritance death value/estate-tax value, but death after31 March1981 hypothetical donor disposal basis; applies to21.'],
 ['88 original cost (5)–(6) / expenditure suffix','Creation cost/other acquisition expenditure plus subsequent improvement/maintenance not previously deducted.'],
 ['88 acquisition day (1)–(2)','Earlier receipt/entitlement; old or exempt gifts trace prior acquirer; post31 March1981 inheritance/renunciation preserves deceased acquisition date.'],
 ['88 depreciation / remaining cost','Allowable21 and amounts deducted from income; remaining original cost subtracts depreciation.'],
 ['88 adjusted remaining cost','Excludes remaining improvements and half remaining maintenance before acquisition-date indexation; each improvement separately indexed from completion.'],
 ['88 sale','Exchange, waiver, assignment, transfer, grant, gift, redemption and other direct/indirect exits included; inheritance excluded.'],
 ['88 securities / commercial security / future transaction','Statutory expanded instruments, foreign securities, real-estate entity rights, listed participation units, future currency/index/interest/property rights and short sales agree.'],
 ['88 oil/film participation','Regulations under20,31,98 define the units.'],
 ['88 consideration','Unencumbered willing-buyer/seller value; accepted good-faith price unaffected by special relations (real estate written); selling expenses deducted; bond/commercial redemption index differences included.'],
 ['88 relative (1)–(2)','Spouse, siblings, ancestors, descendants and named spouses, sibling descendants and parent siblings agree.'],
 ['88 relative (3)–(4) / exemption limitation','Corporate25% control links and specified trustee/settlor/beneficiary relationships;97 exemption only individuals in(1)/(2).'],
 ['88 capital gain / inflation amount / taxable inflation','Gain exceeds remaining cost; inflation is adjusted-minus-nominal component; pre31 December1993 hypothetical inflation rule; inactive slots retained. Print calls deleted inflation slots repealed.','difference'],
 ['88 real gain / pre2003 / 2003–2011 / post2011','Real gain subtracts inflation; chronological fractions and1 January2012 change date; remaining postchange difference agree.'],
 ['88 capital loss / regulated market / REIT','Cost-over-consideration loss, inactive regulated-market slot and64A2REIT cross-reference.'],
 ['88 mutual fund terms / taxable fund','Investment-funds law terms and agreement/prospectus election agree.'],
 ['88 exempt fund (1)–(2)','Irrevocable exempt designation or taxable-fund notice at least30days before yearstart and88A payment; firstday conversion.']
],{result:'difference',observations:['The inactive names differ: print has “פחת מתואם מהמועד הקובע” where the snapshot first has “פחת מתואם”; snapshot later repeats “פחת מתואם” after the depreciation definition. Print has one inactive adjusted-depreciation definition.','Reading copy uses deleted markers for inflation slots and taxable-inflation slot; print calls the same slots repealed. No live rule or monetary consequence is inferred.','The reading copy adds a publication locator for pre1951-index regulations. Parent statutory power was compared, not the complete regulations.']});
add('88א',[90],'Both conversion consequences agree.',[
 ['88א(1)','All fund assets deemed sold and income received on final day of notice year; manager pays within30days.'],
 ['88א(2)','For an exempt-on-sale unit holder, final day becomes acquisition date and that day value becomes original cost.']
]);
add('89',[91],'All charging, source and priority provisions agree.',[
 ['89(א)','Consideration treated as2income and capital gain as taxable income, subject to PartV/V1 express/implied exceptions.'],
 ['89(ב)(1)–(2)','Resident worldwide; specified area-resident Israeli citizen included; nonresident Israeli gain only.'],
 ['89(ב)(3)(א)–(ב)','Israeli located asset; overseas direct/indirect principal right to Israeli property/inventory/real-estate right, attributable consideration only.'],
 ['89(ב)(3)(ג)–(ד)','Resident-company share/right; foreign-entity principal Israeli property right, attributable consideration only.'],
 ['89(ג)','Business-source charge prevails over capital PartsV/V1/V3; conditional delegated intangible-right classification.'],
 ['89(ד)','Life-policy receipt less nondeducted32(10)premiums under capital part only.'],
 ['89(ה)','Nonbusiness bond/commercial-note redemption index differences charged solely under capital part.']
]);
add('90',[91],'Explicit repeal is printed.',[['90','Section90 individually printed repealed on page91.']]);
add('91',[91,92,93],'All rate, advance-payment, spreading and historic branches were compared. Conditional online commencement remains distinct from an active filing mandate.',[
 ['91(א)','Corporate real gain at126(a)rate.'],
 ['91(ב)(1)','Individual121bands capped25%; highest income slice.'],
 ['91(ב)(2)','Security in entity with substantial individual holder at disposal or during preceding12months capped30%.'],
 ['91(ב)(3)(א)–(ג)','Specified unindexed bond/commercial/debt/loan gain15% or substantial holder20%, all real; index-linked definition and ministerial index-change power.'],
 ['91(ב1)(1)(א)(1)–(3)','Prechange nonunpaid-goodwill assets: pre2003ordinary;2003–2011cap20/25or debt rule;post2011current branches.'],
 ['91(ב1)(1)(ב)','Postdetermining/prechange acquisition uses midperiod and postchange branches.'],
 ['91(ב1)(1א)','For pre2003securities subtract94Bdistributable profits before temporal split.'],
 ['91(ב1)(1ב)–(2)','Listed-before-change securities and exempt-fund units excluded from temporal regime; highest-slice rule.'],
 ['91(ב2)','Oil/film participation gain recaptures specified permitted deductions at121/126rates.'],
 ['91(ג)','Taxable inflation component10%.'],
 ['91(ד)(1)','Within30days of disposal submit prescribed gain/loss and tax calculation and pay advance.'],
 ['91(ד)(1א)','Online report text printed, footnote56 makes commencement conditional on prescribed order after131G(d)rules.'],
 ['91(ד)(2)','Missing report permits7daydemand; nonresponse permits determined cost/value/advance, payable7days after service.'],
 ['91(ד)(2א)','Reasonable expected advance at least20%higher permits uplift; difference due30days fromdecision.'],
 ['91(ד)(2ב)','Objection/appeal as145(b)assessment; missing-report determination objected by report only.'],
 ['91(ד)(2ג)(א)','Listed-security/unit advance branch displaced where164withheld at sale.'],
 ['91(ד)(2ג)(ב)–(ג)','No withholding plus131return duty: semiannual31July/31January report and advance; delegated further cases.'],
 ['91(ד)(2ד)','Liquidation-start notice30days; later property-transfer gain report and tax30days;93(b6)assetdefinition.'],
 ['91(ד)(2ה)','Officer may extend advance payment, defer or reduce for sufficient/reasonable grounds.'],
 ['91(ד)(3)(א)–(ב)','Unpaid/underpaid advance index and159Ainterest after30days; inactive(b)printed.'],
 ['91(ד)(3א)–(4)','Real-estate assessment shortfall interest/index and prevention of duplicate187/190charges.'],
 ['91(ד)(5)(א)–(ב)','Overpaid advance/real-estate amount refunded under159A(b)with payment-to-refund index/interest;159A(c)/(d),160excluded.'],
 ['91(ד)(6)','Written withholding proof for93(b4)/164/170credit; substantial holder requires remittance, except under50%control with accepted ignorance/reasonable steps.'],
 ['91(ה)(1)','Request equal annual shares over shorter of4taxyears/defined ownership period ending gainyear; rates/unused credits and advance adjustments.'],
 ['91(ה)(2)(א)–(ג)','Pre2003/real-estate precommencement retains unspread temporal components,121/48Arates and defined terms.'],
 ['91(ה)(3)','No spreading for listed securities.'],
 ['91(ו)(1)–(2)','1948or earlier12%;1949–1960increment1%peracquisitionyear;from2005annual1%addition capped relevant currentordinary/corporate ceilings.'],
 ['91(ז)','Expropriation tax half of(a)–(f).'],
 ['91(ח)','Treasury/FinanceCommittee may prescribe special related/control-transfer ordinary rates.']
],{observations:['Both copies retain a reference to subparagraph(1) in91(d)(2c)(b) although the preceding withholding paragraph is lettered(a); this is a shared cross-reference issue, not a between-copy discrepancy.','Reading copy supplies conditional-start annotation and subordinate-rate regulation locator. Footnote56 corroborates conditional online commencement; no current order or full regulation chain was established here.'],pending:['Actual online-report commencement order, reporting exceptions/extensions, all loss and highest-slice coordination, spreading entitlement/years and surcharge remain separate.']});
add('92',[93],'All loss rules agree; the same inactive slot is labelled deleted versus repealed.',[
 ['92(א)(1)','Only loss whose corresponding gain taxable; first real gain then1loss against3.5taxable-inflation;real-estategain/loss included.'],
 ['92(א)(2)','Snapshot deleted marker; official print repealed marker.','difference'],
 ['92(א)(3)','Taxable overseas asset loss first offsets overseas gain.'],
 ['92(א)(4)(א)','Current security loss also offsets interest/dividend on same security.'],
 ['92(א)(4)(ב)','Other-security interest/dividend subject to126(a)corporate or125B(1)/125G(b)individual rate limit.'],
 ['92(א)(5)','Prescribed undeducted security expenses treated as security capital loss.'],
 ['92(ב)','Unused loss carries to consecutive future years against capital gain only, original-year131/132return condition;overseas priority retained.'],
 ['92(ג)','Approved delegated evidence/reporting, restrictions/prohibitions, order and attribution powers.']
],{result:'difference',observations:['92(a)(2)is inactive in both copies: snapshot “נמחקה”, print “בוטל”. This does not establish a missing live clause or justify revival.']});
add('92א',[93,94],'Complete R&D investment provision compared; the source-copy start-year annotation conflicts with the printed footnote and selected historical guidance.',[
 ['92א temporary annotation','Snapshot introduction1July2017;print footnote57says1July2016through31December2028.','difference'],
 ['92א(א) issued capital / qualifying investment','Companies-law capital; cash investment and sameyear shares.'],
 ['92א(א) R&D company (1)–(3)','Israeli incorporation/management; firstIsraeliIPO duringperiod;no priorforeignlisting;exchangeR&Dstatus retained.'],
 ['92א(א) R&D company (4)–(5)','Market100million–1billionor prescribed value;eachyear to firstinvestment70%R&D-product expenses and InnovationAuthority approval.'],
 ['92א(א) issue unit / minimum price','Mixed securities unit;IPOprice less warrants/purchaseoptions under exchangeformulas.'],
 ['92א(א) share / authority / market value','Companies-law share;InnovationLawauthority;preIPOplusoffered shares timesminimumprice.'],
 ['92א(א) determining period / inactive benefit period','1July2016–30June2019 and2023Act commencement–31December2026;benefitperioddeleted.'],
 ['92א(א) exchange rules / prospectus','46exchange rules and SecuritiesLaw prospectus.'],
 ['92א(ב)(1)–(2)','Up to5millioninvestment loss in investmentyearor later years;publicIsraeliIPOduringperiod;avoidance/improperreduction notprincipalpurpose.'],
 ['92א(ג)','Maximum aggregates direct investor and relative qualifying investments in company.'],
 ['92א(ד)','Later share basis reduced by investment already allowed as loss.'],
 ['92א(ה)','Authority tests firstpostinvestmentyear70%expenses.'],
 ['92א(ו)','Failure makescompany liable on fullqualifyinginvestments at125B(2)plusindex/interest fromfailurefindingto payment.'],
 ['92א(ז)','Company debt assessment/collection provisions apply.']
],{result:'difference',sources:['instruction03-2017'],observations:['Reading copy additionally glosses2023Actcommencement as31July2023;printed determining-period definition names the Act without the calendar gloss. Full final2023Act and amendments remain pending.'],amendmentChecks:['Historical TaxAuthorityInstruction03/2017PDF17section4.6 explicitly describes Amendment220 and1July2016commencement. It corroborates the printed2016year, not a full final-enactment audit or current investment eligibility.'],pending:['FinalAmendment220and2023extensionoriginals/completechain,approvalandIPOqualification,maxaggregation,currenttemporaryavailability require separate verification.']});
add('93',[94],'All liquidation, basis, withholding and definition branches agree.',[
 ['93(א)(1)–(2)','Liquidator disposal charged to entity;in-kind member transfer consideration at disposalday.'],
 ['93(א)(3)–(4)','Member shares/rights deemed sold against distributed assets;final calculation afterallassets,2year deemed completion unlessDirectorextendsreasonablecause.'],
 ['93(ב)–(ב1)','Explicit repealed(b);real-estateentity liquidation included.'],
 ['93(ב2)(1)','71exemptreal-estaterights reduce sharebasis pro rata to transferredrightvalue overcombinedconsideration/rightvalue at liquidationstart.'],
 ['93(ב2)(2)–(ב3)','94Bprofits reduced bypositive hypothetical additionalgain;real-estate-lawtermsincluding71A.'],
 ['93(ב4)(1)–(3)','Liquidatorwithholds126rateforentity,30%substantialindividualcurrent/prior12months,25%otherindividual,unlesswrittenofficerapproval.'],
 ['93(ב5)','Remit/report/certificate within7daysoftransfer.'],
 ['93(ב6)','Worldwide property/rightdefinition,except71(a)exemptreal-estaterights,for named subparagraphs.'],
 ['93(ג)','Approved delegatedasset/consideration and real-estateentityadjustments.']
],{observations:['Snapshot adds2004asset-regulations publication locator; full regulation text not reviewed.']});
add('93א',[95],'Every condition and delegated adjustment in the historical2003liquidation rule agrees.',[
 ['93א(א) introduction','Voluntaryliquidation begun/completed2003;93andnamedinflationadjustmenttax displaced onlyonconditions.'],
 ['93א(א)(1)–(2)','Company formed2002–1June2003orpreviouslydormant;individualserviceproviderandcontroller.'],
 ['93א(א)(3)–(5)','Activity/assets transferredwithoutchangeofuse;returnwithoutconsiderationtocontributorsproportionally;company/owners request.'],
 ['93א(א)(6)–(7)','Alldistributableprofits/surplus/cashpaidandtaxedas2(1)/(2);prescribedconditions.'],
 ['93א(ב)','No breach ofPartV2chapter3conditions solelythroughqualifyingliquidation.'],
 ['93א(ג)(1)–(2)','Director may approve latercompletion: noincomeafter2003andallassets/activity/surplusreturnedby2003end.'],
 ['93א(ד)','Delegatedbasis/date/loss/surplus/gainadjustments;possiblecompanytaxcrediton2004carrylossfromsurplus,cappedtax.']
],{observations:['Historical2003route, not a new2026election. Publication locator for2004regulations not complete regulations review.']});
add('94',[95],'All bonus-share, warrant and delegated-definition provisions agree.',[
 ['94(א)(1)–(2)','Bonus sharesinheritprincipalacquisitiondate;nominal-valueproportionbasisacrossbonus/principal;fundunitsmutatis mutandis.'],
 ['94(ב)','Explicitlyrepealed.'],
 ['94(ג)','Unlisted-companywarrants/underlyings:approvedregulationssetcost/dateoforiginatingsecurity,warrant,exercise-share.'],
 ['94(ד)','Warrantdefinedexerciseprice/terms;bonusincludesrightsbenefitandresultingshares.'],
 ['94(ה)','Approvedbenefit-componentcalculationrules.']
]);
add('94א',[95],'The three-year loan/share sale and adjusted allocation match; the final currency wording differs.',[
 ['94א qualifying loan','Unindexedinterest-freeshareholderloanheldatleast3years soldtogetherwithshares/rights.'],
 ['94א allocation','Loanconsiderationallocatedadjustedremainingoriginalcost.'],
 ['94א offset wording','Resultingshareloss offsetsloangain: snapshot “לירה כנגד לירה”,print “שקל כנגד שקל”.','difference']
],{result:'difference',observations:['Currency-unit wording differs literally. Both describe unit-for-unit offset; no substantive currency conversion or silently rewritten law is inferred.']});
add('94ב',[95,96],'Complete distributable-profit computation, rates, scope and evidence conditions agree.',[
 ['94ב(א) opening','Unlistedsharesale bypre2003individualorentity.'],
 ['94ב(א)(1)','Proportionalrealgaincomponentatnotionalpre-saledividendrate125B/126(b).'],
 ['94ב(א)(2)','Pre2003distributablecomponent10%;subtractnamed2009temporarydividendincome.'],
 ['94ב(א1)','Listedsharesincludedforsubstantialholderat saleorprevious12months.'],
 ['94ב(ב)(1) period','Prioracquisitionyearendtopriordisposalyearend;liquidationcompletion;excludeprofitsbefore1January1996;balance-sheetreferenceandcapitalizedprofits.'],
 ['94ב(ב)(1) exclusions','Specifiedcapitalstabilization53YA/53YZandcooperative56/57/61/62profitsalreadyinbasisexcluded.'],
 ['94ב(ב)(1) cap','Taxedprofitsincludingreal-estatetaxlessassociatedtax/dividends/unoffsetlossplusotherwiseexemptprofits.'],
 ['94ב(ב)(2)','Ignoreprofit-rightincreasewithin2yearsofdisposal.'],
 ['94ב(ג)','Sellerprovidesofficercalculation.']
]);
add('94ג',[96],'All dividend loss-reduction boundaries agree.',[
 ['94ג loss reduction','Corporatesharesalelossreducedbydividendonshareinpreceding24months,cappedloss.'],
 ['94ג definitions','Exclude dividends taxed15%ormore;foreign taxexcludedfromtaxdefinition.']
]);
add('94ד',[96],'All cooperative-redemption conditions, temporal allocation and limits agree.',[
 ['94ד(א) entry','Redemptionatretirementafter25yearswork/membership,incapacityordeath;pre2003acquisition.'],
 ['94ד(א)(1)','Monthfractiontocutoffexemptupto317000;resttaxable.'],
 ['94ד(א)(2)','Taxablepartbasisreducesoriginalcostbyexemptperiodfraction.'],
 ['94ד(א)(3)','Originalacquisitiondateretained;ifspecifiedexempt-minusadjustedcostbelow317000, laterofactualdate/1961yearstart.'],
 ['94ד(ב)','Registeredcooperativeintransport/haulage/manufacturing/services.']
],{observations:['Print footnote58 says317000in(a)(1)isadjustedfor2026. Snapshot body prints same number without that year footnote. Separate annual-indexation verification remains pending.']});
add('95',[96],'All historical asset-for-share relief and carryover clauses agree.',[
 ['95(א)','Shares-onlyconsiderationandatleast90%votingpowerimmediatelyafterdisposal.'],
 ['95(ב)','Companyassetandreceiptedsharebasiscarryremainingoriginalcost;acquisitiondatetracestransferor.'],
 ['95(ג)','Onlyassetsoldthrough1January1994.']
]);
add('96',[96,97],'Complete replacement-asset deferral and foreign-property credit mechanisms agree.',[
 ['96(א) window / entry','Depreciableassetdisposal;replacementwithin12monthsafteror4monthsbefore;replacementpriceexceedssoldremainingcost.'],
 ['96(א) election / carryover','Claimonlyconsiderationoverreplacementpriceasgain,allorrealgain;replacementbasis/depreciationreducedbydeferredgain.'],
 ['96(א) pre2003component','Deferredpre2003chronologicalfractionpreserves121/126rates.'],
 ['96(ב)(1)–(3)','Excludedrentalprivatepassengercar,foreignreal-estateright,100A1deemeddisposal.'],
 ['96(ג) opening','Foreignpropertyrolledintopropertyinsamecountryandforeign taxdeferredsolelyunderforeignreplacementlaw.'],
 ['96(ג)(1)','Atreplacementdisposalcreditdeferredgainforeign tax:firstforeigngain,thenotherforeignincome,thenIsraeliincome;unusableamountrefundedendofreplacementdisposalyear.'],
 ['96(ג)(2)(א)–(ב)','Wouldqualifybutforforeignpropertyexclusion;officeracceptsforeignsimilarlawdeferralproof.'],
 ['96(ג)(3)','CreditlimitedbyPartXchapter3BcreditorIsraeltaxondeferredgain,indexedfrom30daysafteroriginalsaleuntilreplacementdisposalyearend.'],
 ['96(ג)(4)','Residualforeign taxsubjecttoPartXchapter3B.']
]);
add('97',[97,98],'All capital exemptions, nonresident/newcomer rules, exceptions and powers agree.',[
 ['97(א)(1)–(2)','SpecifiednonconvertiblelistedbondandState/guaranteedbondpre8May2000issuance;firstalsopredetermininglisting.'],
 ['97(א)(3)–(7)','Inactive3/6;gifttoState/municipality/namednational/publicinstitutions;good-faithrelative/otherindividualgiftwithnonforeignrecipient;individualtaxablefundunitgain.'],
 ['97(ב)(1)','First/veteranreturnerforeignasset10yearexemption;exclude97(a)(5)exemptgiftreceivedfrom1January2007.'],
 ['97(ב)(2)','Ordinaryreturnerforeign-residenceacquiredforeignassetincludingfavoredsecurities;noindirect/directIsraelassetright;10years.'],
 ['97(ב)(3)','After10yearsproportionrealgainthrough10yearendexempt;rest91(b);wholeacquisition-to-saledenominator.'],
 ['97(ב1)','Explicitrepeal.'],
 ['97(ב2) listed exemption / prelistinggain','NonresidentnontaxablePElistedgain;specifiedprelistinggaincappedactualgainwithpositivevalueconditions.'],
 ['97(ב2) exclusions','REIT/formerREITshares;State/guaranteeddebtduewithin13fullmonths;futuretransactionsdirect/indirectshortStatedebtunderlying.'],
 ['97(ב3)(1)(א)–(ו)','NonresidentIsraeli/foreignprincipallyIsraeliassetentitysecurities;noIsraeliPE;nonrelativepurchase/noPartV2/70;inactiveb/d/e;unlistedinsaleIsrael.'],
 ['97(ב3)(2)(א)–(ד)','Excludeentitywhoseprincipleassetvalueatpurchaseandprior2sale-yearscomesfromIsraelland/entityrights,use/attachedproperty,naturalresources,landfruits.'],
 ['97(ב3)(3)–(4)','First/veteranreturnerforeign-at-purchasecaseand(b)relief;approveddelegatedconditions.'],
 ['97(ג)–(ג1)','Repealed(c);ministerialordermayexemptspecifiedtransactionsnotlistedassetsandconvertiblebondgain,bytaxpayer/conditions.']
],{observations:['Reading copy adds publication locators for1981Negevcompensationorder,2003foreign-listedbondorderand2004State-loanregulations. Their full instruments/current applicability are not verified merely by parent power.'],pending:['Residence,treaty,PE,indirectpropertytracing,gifts/cohortsandallactualorders require separate current review.']});
add('98',[98],'Capital calculation regulation power and approval condition agree.',[['98','Treasurymayprescribecapital-gainmethodgenerallyorforwithholding;generalmethodrequiresFinanceCommitteeapproval.']],{observations:['Five publication locators addedinreadingcopy:vehicle,fund/listedsecurity,futures,real-estateentityandassetregulations. Noneisatranscribedoperativeparentclauseorafullyreviewedregulationhere.']});
add('98א',[98],'Individual repeal is printed.',[['98א','98Aprintedrepealed,notinferredfromgap.']]);
add('99',[98],'Complete information-demand power agrees.',[['99','Directorcanrequirefullsecuritytrading/holdingdetailsfromdefinedbank,other-personsecuritydealeroranynomineeholder.']]);
add('100',[98],'All inventory-conversion boundaries and timing agree.',[
 ['100 opening','Officerissatisfiedpersonalassetorbusinessfixedassetconvertedtoinventory.'],
 ['100(1)','Atleast4yearsholding:deemed sale,butpaymentwaitsuntilinventorysoldwhole/part;partialpaymentcappedconsideration.'],
 ['100(2)','Under4yearsnotdeemedsale;remainingoriginalcostbecomesinventorycost.']
]);
add('100א',[98],'Full exit-tax deemed sale, deferral and definitions agree.',[
 ['100א(א)','Residentassetdeemedsoldonlastdaybeforeceasingresidence.'],
 ['100א(ב)','Nonpaymentdeemedrequestdeferraltoactualrealization;taxonchargeablefraction;index/interestonlyfromrealizationtopayment.'],
 ['100א(ג)','IfactualdisposalIsraeltaxable,actualdisposaltaxsubstitutesdeferredfractiontax.'],
 ['100א(ד)','Chargeablefractionactualrealgain timesacquisition-to-exitoveracquisition-to-realization;realizationactualsale;assetincludes3(t)/102rights.'],
 ['100א(ה)','Approveddelegatedimplementation,doubletaxandreportingpowers.']
],{pending:['Residencecessation,date/valuation,stockrights,crossborderworkdays,treaties,creditandactualdeferralevidenceunresolvedbytextcomparison.']});
add('100א1',[98,99],'All revaluation-distribution arithmetic and classifications match; a preceding reading-copy note belongs to the following restructuring part.',[
 ['100א1 preceding note','Snapshotprefixnames1996restructuring/splitbenefitregulations. Print places thatnoteafter102atPartV2footnote60,notbefore100A1.','difference'],
 ['100א1(א) company / distribution','ExcludesfamilycompanyandREIT;distributionofrevaluationsurplusdividend.'],
 ['100א1(א) revaluation / surplus','Prescribeduntaxedcorporatesurplusover1millioncumulativefromassetpurchase;equityexcludingcapital/premiumunderreviewed/auditedGAAPaccounts.'],
 ['100א1(ב) entry','Distributiondeemsasset soldandreacquiredonthatday.'],
 ['100א1(ב)(1)(א)–(ב)','Considerationgrossed-updistributionplusremainingcost;ordinarygrossup1minus126(a),oralternativetaxacceptedbyofficer.'],
 ['100א1(ב)(2)–(3)','Newdateandconsiderationbasis;depreciationbasislessdeemedinflation.'],
 ['100א1(ב)(4)–(6)','Latersaleinflationusesupdatedbasis;realdeemedlossaddedadjustedremainingcost;latercapitallossreducedbydeemedinflationcappedloss.'],
 ['100א1(ב)(7)','Housecompany/agriculturalcoop/liquidatedreal-estateownerspreserveactualdatefortemporalcomponentswhenhypotheticalsalequalifies91(b1)(1)/48A(b1)(1).'],
 ['100א1(ג)','Companymaychoosesurplusdistributionorder.'],
 ['100א1(ד)','Approvedmillionthresholdchange;firstnotbefore1August2019.']
],{result:'difference',observations:['The REIT definition cross-reference reads64Ainbothcopies,whileREITdefinitionsarein64A2. Sharedcross-referencepreserved,notdescribedasbetween-copydifference.','Officialfootnote59makesoutside-Israelassetsconditionalonprescribeddouble-taxrules. The reading-copy bodydoesnotcontainthatfootnote. Generalapplicabilityandprescribedsurplusregulationsremainpending.'],pending:['Fullactivation,foreignassetdoubletaxrules,prescribedsurplustypes,actuallawfuldistributionandlateramendmentchainrequireseparateverification;nogrossup/basisresetelectioncertified.']});
add('100ב',[99],'Explicit historical repeal is printed.',[['100ב','100Bshownindividuallyrepealedon99.']]);
for(const n of ['100ג','100ד','100ה'])add(n,[99,100],'Historical slot is in the reading copy but not individually printed or included in an explicit repeal group on the inspected reference pages.',[[n,'Readingcopyrepealedmarker;officialpage99passesfrom100Bto101andpage100continues101.Noindividualrepealtextseenforthisslot.','inconclusive']],{result:'inconclusive',observations:['Absencefromconsolidationisnotproofthatthereadingcopyrepealmarkerhasbeenconfirmed.'],pending:['Locateoriginalinsertion/repealandhistoricalamendmentchainforthisnumber;donotreconstructitsformerwordingfromnearbysections.']});
add('101',[99,100],'Every pre2006 listing-election, basis, profit and delegated rule agrees.',[
 ['101(א)(1)','Pre2006Israellistingorresidentcompanyforeignlistingdeemedsaleunlessfirstpostlisting131returnoptsout.'],
 ['101(א)(2)','Optouttaxesfirstactualsaleanddisapplies97(b2).'],
 ['101(א)(3)','Maywithdrawonfirstsalepaylistingtaxtogetherwithindex/interestpluslatercomponent;taxedlistingresetsdate/cost.'],
 ['101(ב)(1)–(2)','Shareincluderightsbutnotpostpublicprospectusacquisitions;exempt/untaxedtransferdoesnotcountfirstsale,recipientnextsale does.'],
 ['101(ג)(1)–(2)','Namedpost1991/post1999inflation/accountsregimesexcluded;exceptionfornotgovernedatlistingandwithdrawalatsale.'],
 ['101(ד)','Bonusshare/benefitpartoflistedshares.'],
 ['101(ה)','94Bprofitsgenerallystoppriorlistingyear;unwithdrawnoptoutcontinuesprioractualsaleyear.'],
 ['101(ו)–(ז)','Approvedrulesforbasis/date/nopublicissueandpredeterminingacquisition/listingadjustments.']
]);
add('101א',[100],'All twelve printed powers and interim interest-expense rule match. The reading-copy thirteenth power is absent from the consolidation but directly supported by selected final Amendment150.',[
 ['101א(א)(1)–(2)','Methods/realgain/timing/tax/withholdinglossandexpenseallocationpowers.'],
 ['101א(א)(3)','Predetermining/prelisting/inflation/accountsregimetransitionsincludingrate/gain/loss.'],
 ['101א(א)(4)–(5)','Businessclassificationincludingholdingperiod;discountmethodandinclusioninconsideration.'],
 ['101א(א)(6)','Hedgingfutures,2(1)orhedgeditemattribution;valueprotectionandreportingdefinition.'],
 ['101א(א)(7)–(8)','Futures,lending/borrowing,short/relatedtransactionsdeemedsale/timing;nonresidentlisted/bank/unitexemption/reducedrate.'],
 ['101א(א)(9)–(10)','Realinterest/indexexpenseconditions,relatedratecap,evidentialtracing;relative/specialrelationshipvalue/cost/date.'],
 ['101א(א)(11)–(12)','AdditionalsubstantialholderconditionsforPartV2;deemedsale/reacquisitionofexemptfundunit.'],
 ['101א(א)(13)','Readingcopyrepo/exposuretransferloan-classificationpowernotprintedon100:listends(12)then(b).SelectedfinalGazette2054section6inserts(13).','difference'],
 ['101א(ב)','Until(a)(9)rules,individualclaimingrealinterest/indexexpensespays30%securitygaintax.']
],{result:'difference',sources:['amendment150'],amendmentChecks:['Freshlycapturedofficialgov.ilGazette2054,12March2006,finalFinancialAssetsAgreementsActsection6onPDF27/printed289explicitlyinserts101A(a)(13).Actualprintedclausematchesreadingcopyrepo/exposuretransferpoweroverridingsection4salecharacterizationtreatasloan.','ActualfinalActbodyonPDF24–27readincludingdefinitionsandsections2–6.Noexpressseparatecommencementclauseappearsinthese6sections.Thisdoesnotcompleteallsubsequentamendments,ordersorcurrentapplication.'],observations:['Readingcopyaddsseveralregulationspublicationlocators;notalloperativeinstrumentswereaudited.Theverifiedinsertionistaxregulationauthority,notautomaticloanclassificationforallrepo/exposuretransactions.']});
add('101ב',[100],'Complete reporting-rule delegation agrees.',[['101ב','Director mayprescribereportsbytaxpayer,exchange-member,bank,portfoliomanagerandREITandcertificatestotaxpayer;named1995lawportfoliomanagerdefinition.']]);
add('102',[100,101],'The complete employee-share statute agrees, including current holding periods, listed split and early capital-route treatment.',[
 ['102(א) election / control','Employerchooseswage/capitaltrusteeroute;controller32(9).'],
 ['102(א) trustee allocation (1)–(3)','Employee notcontrollerat/afterallocation;allrightsdepositedonallocationthroughminimumperiod;30daypreallocationapplication/election;plan/trusteeapprovalandconditional90daynonresponse.'],
 ['102(א) employing company (1)–(3)','ApprovedIsraeli/foreignPEorR&Demployer;parent/subsidiary/commoncontrollerincluded.'],
 ['102(א) realization (1)–(2)','Trusteesaleortransferfirst;nontrusteesaleincludingright-originshare.'],
 ['102(א) share / listed share / trustee / employee','Rightstobuyincluded;partiallylistedforeign/domesticcompany;approvedtrusteeincludingemployee;officerincludedcontrollerexcluded.'],
 ['102(א) benefit','Realizationvalue/considerationlesspurchaseexpensesindexedexpense-to-realizationandsaleexpenses.'],
 ['102(א) period end (1)–(3)','12monthswage/24monthscapitalfromallocationanddeposit;involuntary103/otherprescribedsaledateexception.'],
 ['102(ב) / (1)','Notaxatqualifyingtrusteeallocation;wagerouterealizationbenefit2(1)/(2).'],
 ['102(ב)(2)','Completedcapitalperiodbenefitcapitalat25%.'],
 ['102(ב)(3) listed entry / benchmark','Listedatgrantorcompanylistswithin90days;30tradingdaypreallocationorpostlistingaverage.'],
 ['102(ב)(3) split / expense index','Benchmarksnetindexedpurchaseexpensesandadjustedtorealization;wagecomponentcappedbenefit;rest25%capital.'],
 ['102(ב)(4)','Earlycapitalrouterealizationall2(1)/(2).'],
 ['102(ג)(1)–(2)','Ordinarynontrusteeallocationwageatgrant/laterPartV/V3;unlistedpurchaserightnontrusteenotaxgrant,allwageatrealization.'],
 ['102(ד)(1)','Employerwagedeductionfornamedbrancheslowerofwageincome/participationcharge;yearwithheldandremitted.'],
 ['102(ד)(2)','Nodeductioncapitalrouteincludingearlyrealization.'],
 ['102(ה)','3(t)disappliedincludingallocationcommitment.'],
 ['102(ו)(1)–(3)','Exit100Achargeablefraction121rateforwageroute,earlycapital,unlistednontrustee-rightbranch.'],
 ['102(ז)','Electioncoversallaffectedemployees/subsequentallocations;minimumyearafterfirstgrantyearendbeforechange.'],
 ['102(ח)(1)–(5)','Directorconditions;involuntaryfailuretax;deleted3;foreignemployeeIsraelperiod;withholding/reportingbyemployer/trustee/deadlines.']
],{observations:['Readingcopyaddspublicationlocatorsfor2017period-endregulationsand2003rules.Thisbatchcompareddirectparentstatute,notacompletecurrentrules/amendmentchain. Existinghistorical2003circularholding-periodwordingmustnotreplaceprintedcurrent12/24monthrules.'],pending:['Fullplanandindividualqualification,controllertests,currentrules/administrativeapproval,foreignworkdays/treaty/exitallocations,actualwithholdingandannualtaxcoordinationremainseparate.']});

// Plain-language prose is authored separately from the precise checkpoint labels.
const prose={
'93':[
'The entity is taxed on a liquidator disposal; an in-kind transfer to a member uses disposal-day consideration.',
'Member shares or rights are deemed sold against distributed assets. Calculation follows distribution of all assets; after two years a deemed completion applies unless the Director extends for reasonable cause.',
'Subsection(b) is expressly repealed; liquidation of a real-estate entity is included.',
'A section71-exempt real-estate transfer reduces share basis by the specified proportion of property value to combined consideration and property value at liquidation start.',
'Section94B distributable profits are reduced by positive hypothetical additional gain; real-estate-law terms, including71A, apply.',
'Withholding is at the corporate rate for an entity,30% for a substantial individual holder at liquidation start or in the preceding12months,25% for another individual, unless the officer approves otherwise in writing.',
'Payment, report and withholding certificate are due within seven days of transfer.',
'The specified branches use a worldwide property-and-right definition excluding section71(a)-exempt real-estate rights.',
'Treasury with Finance Committee approval may prescribe asset, consideration and real-estate-entity adjustments.'
],
'93א':[
'The historical route concerns voluntary liquidation begun and completed in2003, displacing section93 and named inflation-adjustment tax only on the stated conditions.',
'The company was formed in2002 through1June2003, or was previously dormant, by an individual service provider who controls it.',
'Activity and assets transferred without change of use; return is without consideration to original contributors in proportion; the company and shareholders request application.',
'All distributable profits, surplus and cash must be paid and taxed under2(1)/(2); prescribed conditions also apply.',
'Qualifying liquidation alone does not breach PartV2 Chapter3 conditions.',
'The Director may approve later completion only if there is no income after2003 and all activity, assets and surplus were returned by2003 year-end.',
'Approved regulations may address basis, date, losses, surplus and gain; a possible company-tax credit for a2004 carryforward loss from surplus is capped at the relevant tax.'
],
'94':[
'Bonus shares inherit the principal acquisition date. Original cost is allocated by nominal value across principal and bonus shares; fund units are included with necessary changes.',
'Subsection(b) is expressly repealed.',
'For unlisted-company warrants and resulting shares, approved regulations set original cost and acquisition dates for the originating security, warrant and exercise shares.',
'The warrant definition includes its exercise price and terms; bonus shares include the benefit element of rights and resulting shares.',
'Treasury with Finance Committee approval may prescribe benefit-component calculation rules.'
],
'94א':[
'An unindexed, interest-free shareholder loan must have been outstanding at least three years and be sold with the shareholder shares or rights.',
'Loan consideration is allocated at its adjusted remaining original cost.',
'The resulting share loss offsets loan gain. The snapshot says “לירה כנגד לירה”; the print says “שקל כנגד שקל”.'
],
'94ב':[
'The opening covers unlisted shares sold by a pre2003 individual acquirer or by an entity.',
'The proportional distributable-profit real-gain component uses the hypothetical immediately preceding dividend rate under125B or126(b).',
'The pre2003 distributable component is taxed at10%, after subtracting the named2009 temporary dividend income.',
'Listed shares are included for a substantial holder at sale or during the preceding twelve months.',
'The profit period begins at the end of the year before acquisition and ends at the end of the year before disposal; liquidation and balance-sheet dates are specified, profits before1January1996 are excluded, and capitalized profits included.',
'The specified53YA/53YZ capital-stabilization amounts and cooperative56/57/61/62 profits already in basis are excluded.',
'The cap uses taxed profits including real-estate gain, less tax, distributed dividends and unoffset company losses, plus profits otherwise exempt from tax.',
'An increase in the seller profit rights within two years before disposal is ignored.',
'The seller must provide the officer with the distributable-profit calculation.'
],
'94ג':[
'Corporate share-sale loss is reduced by dividends on the share in the preceding24months, capped at the loss.',
'Dividends taxed at15% or more are excluded; foreign tax does not count for this tax definition.'
],
'94ד':[
'A cooperative redeems a pre2003-acquired share on retirement after25years of work or membership, incapacity or death.',
'The acquisition-to-cutoff monthly fraction is exempt up to317000; the remaining redemption is taxable.',
'Basis of the taxable portion subtracts original cost multiplied by the exemption-period fraction.',
'The acquisition date generally remains. If the specified exempt amount less adjusted cost is below317000, the later of actual acquisition or1961 year-start applies.',
'The registered cooperative must operate in transport, haulage, manufacturing or services.'
],
'95':[
'The historical exchange requires shares-only consideration and at least90% voting power immediately after disposal.',
'The company asset and received shares preserve the transferred remaining original cost; the acquisition date traces the transferor.',
'The section applies only to assets sold through1January1994.'
],
'96':[
'Replacement of a depreciable asset must occur within twelve months after disposal or four months before it, at a price exceeding the disposed asset remaining original cost.',
'The taxpayer may claim gain limited to consideration above replacement price, for total or real gain. Deferred gain reduces replacement basis and depreciation.',
'The deferred pre2003 chronological component preserves section121/126 rates.',
'Private passenger cars used for rental, foreign real-estate rights and100A1 deemed disposals are excluded.',
'The separate credit mechanism concerns foreign property replaced with property in the same country where foreign tax was deferred solely by foreign replacement law.',
'On replacement disposal, credit for tax on deferred gain first offsets foreign gain, then other foreign income, then Israeli income; an unusable amount is refunded at the end of that disposal year.',
'The original transaction would otherwise qualify, and the officer must accept proof that similar foreign law caused the deferral.',
'The credit is limited by the ordinary foreign-credit amount or the Israeli tax on deferred gain, indexed from thirty days after original sale to the end of replacement-disposal year.',
'Residual foreign tax is governed by PartX Chapter3B.'
],
'97':[
'The named nonconvertible listed bond and State or guaranteed bond require issuance before8May2000; the first branch also requires listing before the determining date.',
'Slots3/6 are inactive. Gifts to named public bodies and good-faith gifts to relatives or other individuals require the stated conditions, including a nonforeign recipient; individual taxable-fund unit gain is exempt.',
'First residents and veteran returners have the stated ten-year foreign-asset relief, excluding exempt gifts received under97(a)(5) from1January2007.',
'An ordinary returner must have acquired the foreign asset while foreign-resident; favored securities are included, indirect Israeli property rights excluded, and the ten-year window applies.',
'After ten years, the real-gain fraction through the ten-year endpoint is exempt; the remainder uses91(b), with the full acquisition-to-sale period as denominator.',
'Subsection(b1) is expressly repealed.',
'The nonresident listed exemption requires no Israeli permanent-establishment gain. Specified prelisting gain is capped at actual gain and requires the positive-value conditions.',
'REIT/former-REIT shares, State or guaranteed debt due within thirteen full months, and futures with that short-debt underlying are excluded.',
'The nonresident Israeli or principally Israeli-asset entity security exemption requires no Israeli permanent establishment, no relative acquisition or PartV2/70 rollover, and no Israeli listing at sale; inactive slots remain.',
'The exemption excludes an entity whose principal asset value at acquisition and in the two years before sale derives from the listed Israeli land, use, attached-property, natural-resource or land-fruit rights.',
'The first-resident/veteran-returner case requires foreign residence at acquisition and uses(b) relief; approved delegated conditions remain possible.',
'Subsection(c) is repealed. Approved ministerial orders may exempt the specified nonlisted-asset transactions and convertible-bond gains, by class and conditions.'
],
'98':['Treasury may prescribe capital-gain calculation methods generally or for withholding; a general method requires Finance Committee approval.'],
'98א':['Section98A is individually printed repealed; its status is not inferred from a numbering gap.'],
'99':['The Director may require full trading or holding details from a defined bank, a dealer trading securities for others, or a nominee holder.'],
'100':[
'The officer must be satisfied that a personal asset or business fixed asset was converted to business inventory.',
'After at least four years of holding, conversion is a deemed sale but payment waits until inventory sale; partial-sale tax payment cannot exceed that consideration.',
'Before four years, conversion is not a sale and remaining original cost becomes inventory cost.'
],
'100א':[
'The resident asset is deemed sold on the day before the person ceases Israeli residence.',
'Nonpayment is treated as a deferral request until actual realization, with tax on the chargeable fraction; indexation and interest begin only at realization.',
'If actual disposal is taxable in Israel, its tax replaces the deferred-fraction tax.',
'The chargeable fraction is actual real gain times acquisition-to-exit holding over acquisition-to-realization holding; realization means actual sale and assets include3(t)/102 rights.',
'Treasury with Finance Committee approval may prescribe implementation, double-tax and reporting rules.'
],
'100א1':[
'The snapshot prefixes1996 restructuring/split-benefit instrument references. The print places that note after102 at PartV2 footnote60, not before100A1.',
'Family companies and REITs are excluded; the distribution is a dividend from revaluation surplus.',
'The rule concerns prescribed untaxed corporate surplus exceeding1million cumulatively from acquisition; reviewed or audited GAAP equity excludes share capital and premium.',
'A distribution deems the relevant asset sold and reacquired on that day.',
'Consideration is grossed-up distribution plus remaining cost. Gross-up normally divides by one minus126(a), with an officer-accepted alternative tax amount.',
'The deemed date and consideration reset date and basis; depreciation basis subtracts the deemed inflation component.',
'Later inflation uses updated basis; a real deemed loss increases adjusted remaining basis, while later capital loss is reduced by deemed inflation, capped at that loss.',
'The named house-company, agricultural-cooperative and liquidated real-estate-owner cases preserve actual acquisition dates for temporal components when the hypothetical disposal meets91(b1)(1)/48A(b1)(1).',
'The company may choose the order of distribution among surplus accounts.',
'An approved order may change the million threshold, first no earlier than1August2019.'
],
'100ב':['Section100B is individually printed repealed on page99.'],
'101':[
'A pre2006 Israeli listing or resident-company foreign listing is a deemed sale unless the first postlisting131 return opts out.',
'Opting out taxes first actual sale and disapplies97(b2).',
'Withdrawal on first sale requires listing tax with indexation/interest plus the later component; a taxed listing resets date and cost.',
'Shares include rights but exclude the named postprospectus acquisitions. An exempt or untaxed transfer does not count as first sale; the recipient subsequent sale does.',
'The named post1991 and post1999 inflation/accounts cases are excluded, subject to the exception where those regimes did not apply at listing and the election is withdrawn at sale.',
'Bonus shares and benefit components are treated as part of the listed shares.',
'Section94B profits generally stop at the year before listing; an unwithdrawn opt-out continues to the year before actual sale.',
'Approved rules may address cost, acquisition date, listing without public issue and predetermining-date adjustments.'
],
'101א':[
'The first two powers concern gain, real gain, timing, tax, withholding-loss methods and expense allocation.',
'Transition powers cover predetermining-date or prelisting acquisitions and inflation/accounts regimes, including rate, gain and loss.',
'Business classification can include holding periods; discount computation and inclusion in consideration can be prescribed.',
'The hedging power addresses futures, business income or attribution to a hedged item, with protection and reporting conditions.',
'Powers address futures, securities lending/borrowing, shorts and related transactions, plus nonresident listed/bank/unit exemption or reduced rates.',
'Powers cover real-interest/index expense conditions, related-party rate limits and evidential tracing, plus related-party consideration, basis and dates.',
'Additional substantial-holder conditions for PartV2 and deemed sale/reacquisition of exempt fund units may be prescribed.',
'The snapshot repo/exposure-transfer loan-classification power is missing from the print, which ends at(12) before(b). Final Gazette2054 section6 explicitly inserts(13).',
'Until(a)(9) rules are prescribed, an individual claiming real-interest/index expenses pays30% securities-gain tax.'
],
'101ב':['The Director may prescribe reports by taxpayers, exchange members, banks, portfolio managers and REITs, and certificates to taxpayers; portfolio manager uses the named1995 law definition.'],
'102':[
'The employer elects a wage or capital trustee route; controller uses32(9).',
'The employee cannot be a controller at or after allocation. All rights must be deposited on allocation through the minimum period; the employer applies/elects at least thirty days before allocation, and plan/trustee approval includes the stated conditional ninety-day nonresponse mechanism.',
'The employer definition covers an approved Israeli employer or foreign employer with Israeli permanent establishment/R&D centre, and the named parent, subsidiary or common-controller relationships.',
'Trustee realization is the earlier sale or transfer to the employee. Nontrustee realization is sale, including a share originating in a purchase right.',
'Share includes a purchase right; listed includes partially listed domestic or foreign companies. Trustee must be approved and may be an employee; employee includes an officer but excludes a controller.',
'Benefit is realization value or consideration less acquisition expenditure indexed from expenditure to realization, and sale expenses.',
'The minimum periods are twelve months for wage and twenty-four for capital from allocation and deposit; involuntary103 or another prescribed sale may end the period at sale.',
'Qualifying trustee allocation is not taxed at allocation. The wage route taxes realization benefit under2(1)/(2).',
'After completion of the capital period, benefit is capital gain taxed at25%.',
'The listed split applies to a share listed at grant or a company listed within ninety days, using the thirty trading days before allocation or after listing respectively.',
'The benchmark subtracts indexed acquisition expenses and is adjusted to realization. Wage is capped at actual benefit and the remaining capital component taxed at25%.',
'Early capital-route realization is wholly income under2(1)/(2).',
'Ordinary nontrustee allocation is wage at grant and later PartV/V3 income. An unlisted nontrustee purchase right is not taxed at grant but is wholly wage on realization.',
'For the named branches, employer wage deduction is the lower of employee wage income and participation charge, in the year tax is withheld and remitted.',
'A capital-route employer deduction is denied even for early realization.',
'Section3(t) does not apply, including to the allocation commitment.',
'The100A exit chargeable fraction uses121 rates for the wage route, early capital route and the unlisted nontrustee-right branch.',
'The election covers all affected employees and subsequent allocations; a change requires at least a year after the end of the first-allocation year.',
'The Director powers cover allocation conditions, involuntary-sale condition failures, the deleted slot3, foreign employees for Israeli work periods, and employer/trustee withholding, reports and deadlines.'
]};
for(const r of records)if(prose[r.number]){if(prose[r.number].length!==r.checks.length)throw Error('Prose checkpoint mismatch '+r.number);r.checks.forEach((c,i)=>c.finding=prose[r.number][i]);}
for(const r of records.filter(r=>r.result==='inconclusive')){r.checks[0].finding='The reading copy has a repealed marker. Official page99 passes from100B to101 and page100 continues101; no individual repeal text or explicit repeal group for this slot was seen.';r.observations=['Absence from the retained consolidation is not confirmation of the reading-copy repeal marker.'];r.pending=[...pending,'Locate the original insertion/repeal and historical amendment chain for this section number; do not reconstruct its former text from neighbouring provisions.'];}
records.find(r=>r.number==='101א').amendmentChecks=[
'Freshly captured official government-hosted Gazette2054,12March2006, Financial Assets Agreements Act section6 on PDF27/printed289 explicitly inserts101A(a)(13). The actual final clause matches the reading-copy power to treat a repo or exposure transfer as a loan despite section4 sale characterization.',
'The actual final Act body on PDF24–27, definitions and sections2–6, was read visually. No express separate commencement clause appears within these six sections. Later amendments, subordinate instruments and current applicability remain pending.'
];
records.find(r=>r.number==='101א').observations=['The snapshot adds regulations publication locators; their complete operative instruments have not all been audited. The verified insertion is a power to prescribe tax rules, not automatic loan classification for every repo or exposure transfer.'];
records.find(r=>r.number==='100א1').observations=['The REIT cross-reference reads64A in both copies, while the REIT definitions are in64A2. This shared cross-reference is preserved and not counted as a between-copy difference.','Official footnote59 makes the rule for assets outside Israel conditional on prescribed double-tax rules. The reading-copy body lacks this footnote. General activation and prescribed surplus types remain pending.'];
records.find(r=>r.number==='102').observations=['The reading copy adds locators for2017 period-end regulations and2003 rules. This batch compares the parent statute, not the complete rules/amendment chain. The historical2003 circular holding-period wording cannot replace the printed current twelve/twenty-four month periods.'];
const target=law.entries.filter(e=>['part-05','part-06'].includes(e.partId));
if(target.length!==31||records.length!==31||target.some((e,i)=>e.id!==records[i].id))throw Error('Capital target order/coverage mismatch');
await writeFile(new URL(folder+'reviews.json',root),JSON.stringify({checked:'2026-11-07',scope:'All31capturedPartV/V1entriescomparedagainstactualretainedofficialPDF89–101,includingnestedconditions,inactiveslotsandselectedfinalAmendment150.Wholelegal/temporal/regulationschainnotcertified.',reviews:records},null,2)+'\n');
const specs=[
 {id:'ordinance-official',path:'dist/legal/income-tax-ordinance-btl.pdf',url:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf',title:'Income Tax Ordinance · retained official-hosted consolidation',capture:'Existing unchanged original reused and rehashed. No fresh PDF download claimed.',readScope:'All31targetentriesfrom88through102readagainstactualprintedPDF89–101;all13pagesfreshlyrenderedandvisuallyinspected. Numberinggaps100C–100Earenotcertifiedrepealconfirmation.'},
 {id:'structured-snapshot',path:'dist/legal/ordinance.json',url:'https://he.wikisource.org/w/index.php?title=%D7%A4%D7%A7%D7%95%D7%93%D7%AA_%D7%9E%D7%A1_%D7%94%D7%9B%D7%A0%D7%A1%D7%94&oldid=3080806',title:'Unofficial structured reading copy · revision3080806',capture:'Retained snapshot reused, not freshly downloaded.',readScope:'Exactlyall30part-05entriesandonepart-06entryreadinfull.Wholefilehashidentifiescopy,nottheother550entries.'},
 {id:'amendment150',path:folder+'gazette2054.pdf',url:'https://www.gov.il/BlobFolder/legalinfo/lawamedment/he/law_%D7%A1%D7%A4%D7%A8%20%D7%94%D7%97%D7%95%D7%A7%D7%99%D7%9D_%D7%AA%D7%99%D7%A7%D7%95%D7%9F%209.pdf',title:'Final Amendment150 · Financial Assets Agreements Act2006 selected insertion',capture:'Fresh official gov.il download7November2026;822431bytes. Filename mentions amendment9foranotherActinGazette;printedsection6taxamendment150controlsdescription.',readScope:'FinancialAssetsAgreementsActbodyonPDF24–27/printed286–289visuallyread;section6explicitlyinserts101A(a)(13).OtherActsinthe28pageGazettenotreviewed.Nocompletecurrentamendmentchainclaimed.'},
 {id:'instruction03-2017',path:folder+'instruction03-2017.pdf',url:'https://www.gov.il/BlobFolder/policy/income-tax-inst-03-2017-2/he/Policy_IncomeTaxInst_hor03-2017.pdf',title:'Historical Tax Authority Instruction03/2017 · selected92Acommencement corroboration',capture:'Fresh official gov.il download7November2026;historicalguidance,nottodaylaw.',readScope:'OnlyPDF17section4.6readandvisuallyinspectedfor1July2016Amendment220description.Notfullinstructionorfinal220enactmentaudit.'}
];
const sourceProse={
'ordinance-official':'All31 target entries88–102 were read against printed PDF89–101. All thirteen pages were freshly rendered and visually inspected. Missing100C–100E slots were not treated as repeal confirmation.',
'structured-snapshot':'All thirty entries in internal part-05 and the one entry in part-06 were read in full. The whole-file hash identifies the retained copy, not a review of the other550 entries.',
'amendment150':'Financial Assets Agreements Act body on PDF24–27, printed286–289, visually read. Section6 explicitly inserts101A(a)(13). Other Acts in the twenty-eight-page Gazette were not reviewed. No complete later amendment chain is claimed.',
'instruction03-2017':'Only PDF17 section4.6 read and visually inspected for its1July2016 Amendment220 description. This is not a full instruction or final220 enactment audit.'
};
for(const s of specs)s.readScope=sourceProse[s.id];
specs.find(s=>s.id==='amendment150').capture='Fresh official government-hosted download on7November2026. The filename refers to Amendment9 of another Act; the printed section6 tax amendment150 controls this description.';
const sources=[];for(const s of specs){const b=await read(s.path);sources.push({...s,bytes:b.length,sha256:hash(b)});}
const renderedProofs=[];for(const f of (await readdir(new URL(folder,root))).filter(f=>/^law-0(?:89|9\d)\.png$|^law-10[01]\.png$|^final150-2[4-7]\.png$|^instruction03-17\.png$/.test(f)).sort()){const path=folder+f,b=await read(path);renderedProofs.push({path,bytes:b.length,sha256:hash(b)});}
if(renderedProofs.length!==18)throw Error('Expected13law+4final+1guidanceproofs');
await writeFile(new URL(folder+'sources.json',root),JSON.stringify({checked:'2026-11-07',sources,renderedProofs,limits:['Every comprehensive legal,effective-dateandregulationsflagremainspending.','Originalcaptureandnewcomparisondateareseparate;retainedreferenceisnotcertifiedcurrentthrough7November.','Noapp,calculation,test,Gitordeploymenteditsperformed.']},null,2)+'\n');
console.log(JSON.stringify({records:records.length,checks:records.reduce((n,r)=>n+r.checks.length,0),aligned:records.filter(r=>r.result==='aligned').length,differences:records.filter(r=>r.result==='difference').map(r=>r.number),inconclusive:records.filter(r=>r.result==='inconclusive').map(r=>r.number),proofs:renderedProofs.length}));
