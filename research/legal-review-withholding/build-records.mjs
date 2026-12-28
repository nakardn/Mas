import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../../',import.meta.url),folder='research/legal-review-withholding/',read=p=>readFile(new URL(p,root)),hash=b=>createHash('sha256').update(b).digest('hex'),law=JSON.parse(await read('dist/legal/ordinance.json')),reviews=[];
const pending=['The complete original enactment, final amendment, commencement, saving, transition and later override chain remains pending. A retained-source comparison is not a certificate of current governing law.','All applicable regulations, orders, judgments, treaties, administrative implementation and actual taxpayer facts require separate review. No comprehensive legal, effective-date or regulations review is claimed.'];
function add(number,pdfPages,summary,checks,extra={}){const e=law.entries.find(e=>e.number===number);if(!e)throw Error(number);reviews.push({id:e.id,number,checked:'2026-11-07',result:extra.result||'aligned',summary,pdfPages,checks:checks.map(([clause,finding,result='aligned'])=>({clause,finding,result})),observations:extra.observations||[],amendmentChecks:extra.amendmentChecks||[],pending:[...pending,...(extra.pending||[])],sources:['ordinance-official','structured-snapshot',...(extra.sources||[])],capturedTextSha256:hash(e.text),snapshotHtmlSha256:hash(e.html),comprehensiveLegalReview:'pending',comprehensiveEffectiveDateReview:'pending',comprehensiveRegulationsReview:'pending'});}
add('161',[141],'The reading copy has a repeal marker while the retained print preserves former withholding text with a conditional-commencement footnote.',[
 ['161 / source status','The captured entry says repealed. PDF141 instead prints the full former interest/dividend withholding provision and footnote81 conditions its repeal on interest/dividend withholding regulations.','difference'],
 ['161 / selected final repeal','Final Amendment147 section53, actual PDF42/printed806, expressly repeals161. Section80(יז), actual PDF60/printed824, commences that repeal on commencement of the interest/dividend withholding regulations.','difference']
],{result:'difference',sources:['amendment147'],observations:['The official-hosted print is not a current-law certificate: its former body and conditional repeal footnote differ from the reading-copy marker. Neither this statutory number nor its historical repeal cancels the distinct administrative departure Form161.'],amendmentChecks:['Selected final Amendment147 PDF42 section53 and PDF60 section80(יז) were directly visually inspected. The repeal and its regulatory commencement condition are separate.'],pending:['Complete implementing-regulation commencement, historical event applicability and later chain remain pending; former print rates are not offered as current withholding instructions.']});
add('162',[142],'The complete recipient credit rule agrees.',[
 ['162','Corporate withholding from interest/dividend included wholly or partly in recipient income is credited against the tax on that recipient income.']]);
add('163',[142],'All foreign-company Israeli-income dividend relief limbs and definitions agree.',[
 ['163(a)','Taxable ordinary dividend, nonresident company and proof to assessing officer of underlying Israeli income taxed under the ordinance govern proportional Israeli-dividend relief.'],
 ['163(b)','Relief uses the lower of underlying company tax rate and the recipient’s highest-slice rate on that Israeli dividend.'],
 ['163(c)–(d)','Recipient income includes relief plus dividend; the relief reduces tax for201 purposes.'],
 ['163(e)','Ordinary dividend excludes the fixed gross-percentage preference element; preference-share priority/additional-participation definition agrees; tax excludes corporation tax.']]);
add('164',[142],'The complete parent withholding obligation agrees; appended instrument summaries remain separately unverified.',[
 ['164 / payment categories','Employment and taxable retirement/death grants, gambling/prizes, taxable pension capitalization,18(b) payments,2(5),3(h7),REIT64A2/64A4 distributions,88consideration,interest/dividends and Minister/Finance Committee designated income are included.'],
 ['164 / timing and method','Deduction is at payment from payment under prescribed method/rates; the Minister may prescribe different gambling timing/base. The state is included.'],
 ['164 / subordinate instruments','The reading copy appends many regulation/order locators and monetary/rate summaries not printed in the parent body. This comparison does not establish those instruments’ current complete versions or rates.']
],{observations:['The long appended deduction-order/regulation summaries are editorial source notes, including old percentages and gambling exemption annotations. They are not extra operative parent-statute paragraphs certified by PDF142.'],pending:['Every payment-specific deduction order/regulation, certificate, current withholding rate, gambling exemption/surcharge, payroll rule and actual reporting date remains separate.']});
add('165',[142],'Both annual credit and controlling-holder remittance conditions agree.',[
 ['165(a)','The assessing officer can choose the withholding year or following year for credit at/before assessment.'],
 ['165(b)','A32(9)controller generally obtains credit only after actual remittance; less-than50%control plus proof of lack of knowledge OR all reasonable payment measures supplies the stated exception.']]);
add('166',[142,143],'Operative remittance/reporting limbs agree; retained inactive electronic definitions and an exempt-dealer definition differ in presentation.',[
 ['166(a)','164deductor remits and reports at prescribed regulatory time and form.'],
 ['166(a1)','Reportable opinions under131D and positions under131E are included.'],
 ['166(b)','Online0126employment and0856withholding reports are due30April after the tax year under Director131G(d)rules;131Gapplies.'],
 ['166(b1)–(b3)','The three repealed slots are expressly printed together and are inactive in both.'],
 ['166(c)(1)–(8)','Insurance commission; artists/examiners/lecturers/office/director/sports pay; authors; agriculture; construction/haulage; garment/metal/electric/electronic/haulage; diamonds; services/assets all agree.'],
 ['166(c) / former electronic definitions','The reading copy retains deleted Electronic Signature Law and signature/certificate definitions, not separately printed here.','difference'],
 ['166(c) / employee and exempt dealer','Both exclude a worker in an individual’s private household; the reading copy additionally prints exempt dealer by VAT reference, absent at the end of the printed definition list.','difference']
],{result:'difference',observations:['PDF143 proceeds from the services/assets item and employee exclusion to167; it does not print the additional exempt-dealer definition or inactive electronic-definition slots. Their complete historical insertion/deletion chain remains pending.'],pending:['Current126/856extensions, Director implementation and complete online-signature/exempt-dealer definition history require separate evidence.']});
add('167',[143],'The whole withholding assessment and its alternative limitation periods agree.',[
 ['167(a) / trigger and effect','Failure to deduct161/164, missing161/166report or reasonable grounds to doubt a report permits best-judgment deduction assessment; other liability remains and145assessment treatment applies.'],
 ['167(a)(1)–(2)','The later of the taxpayer’s own best-judgment assessment window and four years from tax-year end of the last annual deductions report governs.'],
 ['167(b)','A final recipient assessment/order does not prevent this route if it omitted the income that should have been withheld.']]);
add('168',[143],'The two-week objection and separate payment limb agree.',[
 ['168 / objection','Written objection to167assessment is within two weeks;150–158apply as incorporated.'],
 ['168 / payment','The amount determined by the assessment,152(b)order or153appeal is payable within seven days of the stated notice/order/judgment event or another regulatory date. This is not the ordinary30-day objection rule.']]);
add('169',[143],'The repeal is individually printed.',[['169','Both copies expressly mark this section repealed.']]);
add('170',[143],'All nonresident-payment branches, exceptions and payer definition agree.',[
 ['170(a) / duty and rates','Taxable nonresident income paid to/for the recipient, excluding income already deducted under161/164, has the printed individual25agorot-per-lira rate and126/127corporate rate, unless the officer sets another written rate.'],
 ['170(a) / permission and payer','Officer may permit payment without withholding on proof of payment by another route; payer includes the VAT financial institution intermediary unless it holds an exemption certificate.'],
 ['170(b)','The duty does not apply to a payer personally responsible for that income’s tax under108–115.'],
 ['170(c)','REIT64A2transfers of64A4shareholder taxable income to a nonresident use the REIT’s specified statutory tax rate.']
],{pending:['Actual taxable source, treaty, financial intermediary certificate, exemption/rate approval and complete deduction regulations remain independent; historical currency wording is preserved.']});
add('171',[143],'The complete remittance/report rule agrees.',[['171','170(a)deductor remits within seven days from deduction and reports the recipient/beneficiary name and address.']]);
add('172',[143],'The collection-credit rule agrees.',[['172','170withholding credits, for collection, against tax on the recipient.']]);
add('173',[143],'The separate nonresident-withholding assessment route agrees.',[
 ['173 / trigger and treatment','Failure to deduct in whole/part, missing171report or reasonable grounds to doubt it permits best-judgment withholding assessment treated as145assessment.'],
 ['173 / period and liability','The own-income best-judgment window governs; other liability remains. This section does not itself import168’s two-week rule.']]);
add('173א',[143],'All inspection, inquiry and safeguards agree.',[
 ['173A(a)(1)','Officer/written-authorized public employee may enter relevant premises to secure withholding compliance, excluding a residence not used for business/profession, and inspect relevant books/documents.'],
 ['173A(a)(2)','Inquiry can address deductors, record-holders or persons whose income is subject to deduction; withholding refers to161/164/170.'],
 ['173A(b)–(c)','The inspected/questioned person must enable the inquiry and answer fully/truthfully; other ordinance powers are preserved.']]);
add('173ב',[144],'The complete report-date rest-day rule agrees.',[['173B','At least three rest days in the five preceding days moves the last report date to the fourth weekday after consecutive rest days; statutory rest days plus intermediate festival days are defined.']]);
add('174',[144],'The determining-year definition agrees.',[['174','Last tax year assessed by1January of the tax year, whether or not objected, is the determining year.']]);
add('174א',[144],'Spouse aggregation and reservation agree.',[['174A','Spouses are one taxpayer for this advance division without derogating from66A.']]);
add('175',[144],'All advance mechanisms agree with the appropriate conditional entity wording; the sources display175(e) differently.',[
 ['175(a)','Ten advances,15th of February–November, each10%of determining-year tax; special assessment period is allocated to the year in which it ends as specified.'],
 ['175(b)','Minister/Finance Committee can prescribe turnover-based monthly advances; determining-year turnover/tax ratio and VAT-transaction meaning exclude PartV/real-estate-tax sales, with authorized additions/exclusions/conditions.'],
 ['175(c)','Corporate32(9)controller18(b)payments other than regular monthly wage/reimbursements are disregarded when setting the stated advance baseline.'],
 ['175(d)','164withholding from those controller payments reduces corporate advances.'],
 ['175(e)','Reading copy prints family-company25%dividend addition and a conditional transparent-company substitute. The PDF prints the transparent body and footnote83 directs use of the family-company wording pending64A1regulations.','difference'],
 ['175(f)','At least three rest days in the preceding five leads to the fourth weekday after the consecutive days, including intermediate festival days.']
],{result:'difference',observations:['The two175(e)presentations preserve a conditional transition; a printed transparent-company body is not evidence that64A1regulations have commenced.'],pending:['Actual entity-regulation commencement, applicable advance order/calendar/rate, turnover classification and any contemporary extensions remain pending.']});
add('176',[144],'The repeal is individually printed.',[['176','Both copies explicitly mark the section repealed.']]);
add('177',[144],'All certified advance-offset branches agree.',[
 ['177(a)','Same-year withholding under161/164–170on that year’s income counts against175advances for that income; offset in the advance tax year requires a written deduction certificate.'],
 ['177(b)','Same-year181Bexcess-expense advance can offset175advances on written payment proof.'],
 ['177(c)','The(b)route excludes an entity subject to3(z).']]);
add('178',[144],'The disputed determining-year tax base agrees.',[['178','Use the larger of the undisputed determining-year amount and latest final unchallengeable assessment; final means no objection/appeal available.']]);
add('179',[144],'All adjustment powers agree.',[['179','Ministerial order can raise/lower rates, change dates/frequency, distinguish determining years, and with Finance Committee approval differentiate instalments/classes; actual instruments must be identified.']]);
add('180',[144,145],'Ordinary reduction/increase limbs agree; the reading copy marks the2020COVID provision expired while print preserves its historical text.',[
 ['180(a)','Officer may reduce/waive advances on evidence of lower annual tax, excluding a required-books taxpayer who does not keep books.'],
 ['180(a1)','Reading copy says expired; PDF145prints the COVIDJanuary/February2020advance repayment regime and footnote84’s29July2020–31December2021application.','difference'],
 ['180(b)(1)','An in-year131return tax exceeding advances permits an increase by the difference, with authorized Ministerial uplift.'],
 ['180(b)(2)','Reasonable grounds for at least20%or500,000shekel excess, whichever is lower, permits increase by the difference with145objection/appeal treatment.'],
 ['180(c)','A person keeping current/prior-year books but not required to keep the base-year books gets reduction to lower prior-year filed books-based tax under the stated conditions.']
],{result:'difference',observations:['The printed180(a1)has the three return/books/no-disqualification conditions, repayment plus interest/indexation, online application and60-day refund provisions. Its preserved2020text is not a fresh2026repayment offer.']});
add('181',[145],'All first-estimate and officer-assessment limbs agree.',[
 ['181 / first taxpayer','A previously unassessed/non-taxed person with taxable income pays175/176advances from estimated tax and gives a first declaration plus another six months later.'],
 ['181 / officer determination','Missing/unreliable declarations permit best-judgment advance determination with145objection/appeal treatment.']]);
add('181א',[145],'Early/excess-advance discount authority agrees.',[['181A','Minister/Finance Committee may prescribe discounts/rates/conditions for early or excessive advance payments generally or by taxpayer class. No automatic discount is supplied by the power itself.']]);
add('181ב',[145],'All excess-expense advance rules agree.',[
 ['181B(a) / base and reports','Entities pay/report prescribed advances on disallowed/excess31regulation expenses or32(11)expenses and submit an annual summary.'],
 ['181B(a)(1)–(2)','Rate is90%for3(z)entities and45%for others; partnership exclusion applies if none of its partners is an entity subject to the section.'],
 ['181B(b)','Employment payments actually withheld under164are excluded.'],
 ['181B(c)','Failure to pay/report or reasonably suspected inaccurate report permits best-judgment advance assessment with145treatment, own-income assessment window and other liability preserved.']]);
add('181ג',[146],'The complete future-credit/no-refund mechanism agrees.',[['181C','Non3(z)entity excess181Badvance over annual tax is not refunded; it carries to tax including property gain tax on the same business/profession in later years, indexed from origin-year end to offset-year end.']]);
add('182',[146],'Both filing-time payment branches agree.',[
 ['182(a)','Entity pays its131return/133estimated-return tax at filing.'],
 ['182(b)','Minister can impose filing-time payment on others, excluding an individual with at least75%of income in2(2)/(5).']]);
add('183',[146],'The postassessment payment limb agrees.',[['183','Within15days from149notice service pay balance, or undisputed balance if150objection filed.']]);
add('184',[146],'The postobjection payment limb agrees.',[['184','Within15days from152(a)amended notice/152(b)order service pay balance, or undisputed balance if153appeal filed.']]);
add('185',[146],'Both postjudgment refund/shortfall limbs agree.',[
 ['185(1)','After156/157judgment service an overpayment is refunded with159A(a)interest/indexation.'],
 ['185(2)','Shortfall is paid within15days from service with the specified appeal-to-judgment interest/indexation unless court orders otherwise.']
],{observations:['PDFfootnotes85/86retain a24%interest statement and1976order locator. This parent-body comparison does not certify those notes as current rates.']});
add('186',[146],'Interest-conditioned tax extension agrees, but the printed text omits the explicit advance-extension limb present in the reading copy.',[
 ['186 / tax extension','Satisfactory reason permits officer extension of all/part of DivisionBtax payment time for an appropriate period, conditional on159A(a)interest/indexation.'],
 ['186 / advance limb','The reading copy expressly includes all/part of the DivisionAadvance period; actual PDF146has only the words or the dates for payment before continuing with duration/interest, omitting the explicit advance phrase.','difference']
],{result:'difference',observations:['At180dpi the printed146sentence does not contain the full reading-copy advance-payment clause. No statutory wording is silently repaired; complete enactment reconciliation remains pending.']});
add('187',[146],'All accrual periods, exclusions and deduction/advance branches agree, including a shared problematic reference.',[
 ['187(a)(1)–(2)','Unpaid annual tax accrues159A(a)interest/indexation from year end to payment, special period end substituted;159A(c)debt included.'],
 ['187(b)','Periods charged under185(2)/186are excluded from(a).'],
 ['187(c)(1)','Unwithheld/unremitted deduction accrues from14th of month before required remittance; unspecified aggregate period uses its midpoint.'],
 ['187(c)(2)','Proof recipient included the unwithheld amounts in the income return substitutes that tax-year end for remittance date.'],
 ['187(d)','Unpaid181Badvance that could not have offset the same-year advance/tax accrues from year end to payment; both copies literally refer to59A(a).']
],{observations:['187(d)reference59A(a)appears in both actual print and reading copy, rather than the surrounding159A(a). This is a shared interpretation/historical-reconciliation issue, not a between-copy difference.']});
add('187א',[146,147],'All early-payment fractions and reservation limbs agree.',[
 ['187A(a)(1)–(3)','Before132filing cutoff, payments by first postyear-end month get full187(a)interest/indexation relief, second month one-half, third one-quarter; special-period end follows the stated definition.'],
 ['187A(a1)','Minister can increase exemption fractions by order.'],
 ['187A(b)–(c)','Calculate(a)relief first, then the referenced187(a)(1)suffix relief from the remainder; repealed(c)expressly printed.']
],{observations:['The187A(b)reference to a suffix not obvious in the displayed187(a)(1)appears in both copies; complete historical application remains pending.']});
add('188',[147],'All fine branches and indexation mechanisms agree; the reading copy adds2016nominal-year labels.',[
 ['188(a)–(a1)','Late132return has500shekel monthly base; failure to detail reportable131action can attract500monthly base. Reading-copy2016year annotations are not printed here.','difference'],
 ['188(b)–(d)','Repealed(b)printed; late161/171reports permit200monthly base;164–166report lateness imposes200monthly base.'],
 ['188(e)–(f)','Month means full month; failure to give a timely withholding certificate permits100per recipient.'],
 ['188(g)','Late135(1)statement has200monthly base; missing an expressly extended deadline has400monthly base from that later date.'],
 ['188(h)–(i)','Annual1Januaryindexation from previous-year index rise and conditional120B(b)midyear adjustment agree; repealed(i)printed.']
],{result:'difference',observations:['The reading copy labels the printed nominal penalty amounts2016; the print lacks those year glosses. Neither presentation independently establishes current2026indexed fine amounts.']});
add('189',[147],'Criminal-liability and refund coordination agree.',[
 ['189(a)','188fine/191Brate addition does not remove criminal liability.'],
 ['189(b)','Criminal nonfiling proceedings prevent188fine for same offence; paid fine refunded and acquittal adds159A(a)interest/indexation from payment to refund.']]);
add('190',[147,148],'All advance-penalty periods, caps, payment order and exclusions agree.',[
 ['190(a)(1)(a)','More-than-seven-day lateness triggers159A(a)-sized charge from required date to earlier payment/year end.'],
 ['190(a)(1)(b)','Penalty itself then accrues interest/indexation to its payment and is195Atax debt.'],
 ['190(a)(1)(c)–(d)','Rest-day postponement branch and absence of specified advance date/midperiod deeming agree.'],
 ['190(a)(2)','Reduced advances later below filed tax trigger midpoint-to-earlier-payment/year-end interest on reduction capped at filed-tax-minus-reduced-advances; payments first satisfy remaining advances.'],
 ['190(a)(3)','Specified20A(a)R&D and46Adonation relief is excluded from filed-tax comparison as stated.'],
 ['190(a)(4)','Failure to notify134business opening/change causing no181advance/increase180charges the stated full/difference amount from midpoint of opening/change-to-year-end period.'],
 ['190(a)(5)','(2)–(4)interest becomes tax debt at year/special-period end for195Aallocation.'],
 ['190(b)–(d)','Both(b)/(c)repeals printed; penalty is not part of paid tax for claiming ordinance relief.']]);
add('190א',[148],'The complete triple-penalty rule agrees.',[['190A','A withholding advance offset lacking written certificate or outside177permitted period carries three times the unlawful offset; facts/defences not determined.']]);
add('191',[148],'Penalty branches agree, while the printed definition lacks the reading copy’s2029return qualification and older version.',[
 ['191(a) / versions','Reading copy retains ordinary definition plus new separate81Bsurcharge definition expressly for2029-onward returns; print contains only new version without adjacent timing qualification.','difference'],
 ['191(b)','Deficiency greater than50%of tax plus failure to prove no negligence attracts15%of deficiency.'],
 ['191(c)','Reasonable grounds for deliberate evasion permits doubled(b)penalties.'],
 ['191(c1) / thresholds','More than500,000shekels per year AND more than50%of tax permits30%for listed causes.'],
 ['191(c1)(1)–(3)','Unreported prescribed131(z)action; undisclosed departure from a reasoned explicit ruling within prior three years; undisclosed artificial or fictitious86transaction all agree.'],
 ['191(c1)(4)–(5)','Unreported131Dopinion and131Eposition are separately included.'],
 ['191(c2)–(c3)','30%branch excludes(b)/(c)for same deficiency; indictment for those causes prevents same-act deficiency penalty, with paid-penalty refund plus159A(a)interest/indexation.'],
 ['191(d)','149–152assessment treatment applies to added deficiency penalty.'],
 ['191(e)','Interest/indexation from later tax-year end/28February1985to payment and195Acharge type agree; reading says this section while print says this subsection.','difference']
],{result:'difference',sources:['amendment277'],observations:['Both copies’191(c1)(2)literally cite15Bfor tax ruling; the actual ruling chapter is158B–158F. This shared reference is not silently corrected.','Final277directly corroborates the2029return application qualification missing next to the new printed definition.'],amendmentChecks:['Fresh official Gazette3343actualPDF11/printed163: final Amendment277section1(7)replaces191(a); section3(c)expressly applies the amended191to returns for2029onwards. Section2’s general1January2025commencement does not erase that specific application.'],pending:['Complete subsequent amendments, actual return year, denominator, conduct, reporting, assessment and penalty-defence facts remain independent.']});
add('191א',[148],'The reasonable-justification withholding penalty agrees.',[['191A','Failure without reasonable justification to deduct161/164/170tax carries15%of undeducted amount; underlying duty and facts remain to be established.']]);
add('191ב',[148],'All books-based tax and advance additions agree.',[
 ['191B(a)','Failure to keep required books for all/part of year or base return on them adds10%of relevant taxable income, subsequent years20%; first-obligation late start applies only to nonkept obligated period.'],
 ['191B(b)','Assessment-year advances rise20%if tax addition10%,40%if addition20%; base-year addition reduces increase by twice that addition; proof of current books/no duty excludes rule.']]);
add('191ג',[148],'The identity-record fine mechanism agrees.',[['191C','Failure/falsity in130cash-buyer documentary identity record has greater of5%of affected sale or500lira; current currency/application remains independent.']]);
add('192',[148,149],'Waiver powers agree; the exclusion’s middle section reference differs.',[
 ['192 / powers','Director may reduce specified186/187/190interest/indexation and188/190/190A/191A/191Cfines, or waive on stated involuntary-cause or prefiling tax-uncertainty grounds.'],
 ['192 / restriction','Reading copy’s exclusion cites186/188/190; actual print149cites186/187/190. Timely advances, lawful withholding or paying filed tax alone are not the stated sufficient reason.','difference']
],{result:'difference',observations:['A180dpi recheck confirms the printed middle reference is187, while the captured text is188. The source conflict is preserved pending final-act reconciliation; no individual waiver entitlement follows.']});
add('192א',[149],'The payment notice clock agrees.',[['192A','Interest/indexation/fine is payable within30days from dispatch of liability notice, not automatically service.']]);
add('193',[149],'Collection and vehicle safeguards agree; one historical office title differs.',[
 ['193(a)','Officer may enforce under these provisions or Taxes Collection Ordinance excluding its12; signed arrears certificate goes to relevant district authority when officer not that authority. Reading copy’s final receiver occurrence still says governor while print uses district commissioner.','difference'],
 ['193(b)(1)','Public-road debtor vehicle near debtor premises is included under5(1)collection authority.'],
 ['193(b)(2)(a)–(c)','If not near premises, prior registry attachment plus service, real effort to notify debtor/company’s specified contacts, and no registered disabled vehicle are all required.']
],{result:'difference',observations:['The reading copy brackets old governor titles in the earlier193(a)occurrences but leaves the last as governor; PDF149uses commissioner consistently with footnote87. No different present enforcement authority is inferred.']});
add('193א',[149],'Every guarantee-enforcement condition agrees.',[
 ['193A / trigger and routes','Guarantee securing186extension can be enforced under collection ordinance or competent court.'],
 ['193A(1)–(4)','Administrative route requires193collectability, PartXchapter1debt, no Guarantee Law impediment and oral/written explanation in Director form signed by guarantor.']]);
add('194',[149,150],'All urgent collection powers and judicial safeguards agree.',[
 ['194(a)(1)','Reasonable fear of noncollection from intended departure/other cause permits immediate security by written notice for already assessed/advanced income.'],
 ['194(a)(2)–(3)','Unassessed income can be assessed from return or reasonable officer estimate if absent/unsatisfactory; not-yet-due return can be demanded immediately before that assessment.'],
 ['194(b)','Notice of(a)(2)assessment makes its tax immediately payable on service.'],
 ['194(c)(1)–(2)','Failure to pay/give security permits competent court exparte departure restraint or attachment; actual seizure also requires reasonable noncollection fear and insufficient attachment.'],
 ['194(c1)','Closely held company officers/active managers/business managers or at-least25%voting/liquidation-capital holder departure restraint needs119Aspecial collection/investigation/necessary-act conditions, court frustration finding and inability to impose suitable security.'],
 ['194(d)','Payer/security-provider retains150–158objection/appeal and adjustment to outcome.']]);
add('194א',[150],'All collection-restriction application and incorporated procedure limbs agree.',[
 ['194A(a)','After tax-collection proceedings start, Director can seek registrar7A(c)restrictions in debtor residence/business district; all listed tax debts already under collection must be presented and decision covers them.'],
 ['194A(b)','7A–7Fprocedure applies with modifications: year becomes month and an additional year from collection authorization under4is required as printed.'],
 ['194A(c)–(d)','231(a)notwithstanding, needed information can be disclosed to registrar; registrar and1995collection-centre-law definitions agree.']]);
add('195',[150],'The complete judicial debt-recovery route agrees.',[['195','Officer in official name can sue/recover tax and costs in competent court as state debt, while193collection routes remain available.']]);
const target=law.entries.filter(e=>e.partId==='part-14').slice(0,49);if(JSON.stringify(target.map(e=>e.id))!==JSON.stringify(reviews.map(r=>r.id)))throw Error('Coverage/order mismatch');
const sources=[];async function source(id,title,path,url,readScope,capture){const b=await read(path);sources.push({id,title,path,url,bytes:b.length,sha256:hash(b),readScope,capture});}
await source('ordinance-official','Income Tax Ordinance · retained official-hosted consolidation','dist/legal/income-tax-ordinance-btl.pdf','https://www.btl.gov.il/Laws1/00_0103_000000.pdf','Actual PDF141–150freshly rendered/visually inspected for complete161–195targets;180dpi rechecks146/149settle186/192wording. Surrounding160A/195Acontext is outside this batch.','Existing retained original reused unchanged; not a new capture or complete current-law certificate.');
await source('structured-snapshot','Unofficial structured reading copy · revision3080806','dist/legal/ordinance.json','https://he.wikisource.org/w/index.php?title=%D7%A4%D7%A7%D7%95%D7%93%D7%AA_%D7%9E%D7%A1_%D7%94%D7%9B%D7%A0%D7%A1%D7%94&oldid=3080806','All49target bodies read in full; text/HTML hashes bind actual entries. Regulation notes are not complete regulations.','Existing snapshot reused unchanged.');
await source('amendment147','Final Amendment147 · selected161repeal and regulatory commencement','research/schedules/amendment147-2005.pdf','https://www.gov.il/BlobFolder/reports/multi-annual-tax-plan-committee-report-2005/he/Publications_CommitteesReports_multi-annual-tax-plan-committee-report-2005_taxesplanlow147.pdf','Actual PDF42/60freshly rendered and visually inspected for53repeal and80(יז)conditional commencement. Other clauses are context, not full62-page review.','Retained6Novemberoriginal reused unchanged; exact government URL opened7November.');
await source('amendment277','Final Amendment277 · selected deficiency definition and2029application','research/legal-review-withholding/amendment277.pdf','https://fs.knesset.gov.il/25/law/25_lsr_5396731.pdf','Actual PDF11/printed163freshly rendered and visually inspected for1(7),2and3(c). Full16-page company regime not claimed reviewed in this batch.','Fresh direct official Knesset capture7November2026; normal web open also succeeded.');
const renderedProofs=[];for(const f of (await readdir(new URL(folder,root))).filter(f=>/^(law|detail|amendment147|amendment277)-\d+\.png$/.test(f))){const path=folder+f,b=await read(path);renderedProofs.push({path,bytes:b.length,sha256:hash(b)});}
await writeFile(new URL(folder+'reviews.json',root),JSON.stringify({checked:'2026-11-07',scope:'First49part14entries161–195inclusive; bounded source comparison.',reviews},null,2)+'\n');await writeFile(new URL(folder+'sources.json',root),JSON.stringify({checked:'2026-11-07',sources,renderedProofs},null,2)+'\n');console.log({records:reviews.length,checks:reviews.reduce((n,r)=>n+r.checks.length,0),aligned:reviews.filter(r=>r.result==='aligned').length,differences:reviews.filter(r=>r.result==='difference').length,proofs:renderedProofs.length});
