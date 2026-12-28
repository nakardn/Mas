import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../../',import.meta.url),folder='research/legal-review-assessment/',read=p=>readFile(new URL(p,root)),hash=b=>createHash('sha256').update(b).digest('hex'),law=JSON.parse(await read('dist/legal/ordinance.json')),reviews=[];
const pending=['Complete original/final enactment, amendment, commencement, savings, transition and later override chains remain pending. Textual agreement with the retained consolidation is not certification of governing law.','All applicable regulations, orders, judgments, actual facts, notices, service, extensions and legal classifications require separate review; comprehensive legal, effective-date and regulations review remains pending.'];
function add(number,pdfPages,summary,rows,extra={}){const e=law.entries.find(e=>e.number===number);reviews.push({number,id:e.id,checked:'2026-11-07',result:extra.result||'aligned',summary,pdfPages,checks:rows.map(([clause,finding,result='aligned'])=>({clause,finding,result})),observations:extra.observations||[],amendmentChecks:extra.amendmentChecks||[],pending:[...pending,...(extra.pending||[])],sources:['ordinance-official','structured-snapshot',...(extra.sources||[])],capturedTextSha256:hash(e.text),snapshotHtmlSha256:hash(e.html),comprehensiveLegalReview:'pending',comprehensiveEffectiveDateReview:'pending',comprehensiveRegulationsReview:'pending'});}
add('145',[136],'Every self-assessment, checking, correction and missing-return limb agrees.',[
 ['145(a)(1)','A131return is self-assessment; officer sends tax-due notice treated as149assessment notice.'],
 ['145(a)(2)(a)','Within four years from end of return-delivery tax year, officer may examine and approve self-assessment.'],
 ['145(a)(2)(b)','Reasonable grounds of incorrect return permit best-judgment income, deductions, offsets, exemptions and tax, including by agreement.'],
 ['145(a)(2A)','Within one further year after(a)(2), officer on own/taxpayer initiative can correct arithmetic errors in deductions, credits or exemptions in(a)(2)(b)assessment.'],
 ['145(a)(3)(a)','Within six months from receiving self-assessment, arithmetic errors may be corrected while retaining self-assessment status.'],
 ['145(a)(3)(b)','Same six-month route applies relevant law for required but absent/part-year books or a return not based on books.'],
 ['145(a)(3)(c)','It can apply law after a final books-unacceptable determination, meaning no remaining objection/appeal right.'],
 ['145(b)','If no return and officer considers tax due, best-judgment taxable-income assessment does not remove other nonfiling responsibility.']
]);
add('145א',[136],'The special small-business estimation power and books-status safeguard agree.',[
 ['145A','For the Minister-defined small-business category with Director-required130records, unreasonable recorded income may be estimated by best judgment.'],
 ['145A / books','That estimation alone does not make books unacceptable. The historic category/order is not automatically the newer87Bmicrobusiness regime.']
],{observations:['The reading copy adds a1982small-business order publication locator, absent as operative text in print. The actual order and present class/application remain pending.']});
add('145א1',[136],'The repealed numbered slot is expressly printed.',[['145A1','Actual PDF136 individually prints the section as repealed; no inference from a missing number.']]);
add('145א2',[136],'Both partial-assessment routes and their procedural coordination agree.',[
 ['145A2(a)','Reported131(g)reportable action may be separately assessed for its income/deductions/offsets/exemptions/tax, provided no145assessment yet for that year.'],
 ['145A2(a1)(1)','For a131return, one or more chosen topics may similarly be partially assessed before a145assessment.'],
 ['145A2(a1)(2)–(3)','Topic-based partial assessment only once for that tax year; taxpayer is notified of intended topics before deciding to issue it.'],
 ['145A2(b)','The partial assessment may be by agreement.'],
 ['145A2(c)','It is treated as145(a)including147/150/152/153/158A, without impairing officer powers or taxpayer rights for remaining income.'],
 ['145A2(d)','Where partial and whole-income assessments coexist, including agreement/order/judgment, officer determines reciprocal effects and adjustments.']
],{sources:['amendment147'],amendmentChecks:['Selected final Amendment147 section50, actual PDF40/printed804, inserts the original partial-assessment architecture. It does not itself prove the complete later(a1)amendment chain.']});
add('145ב',[136,137],'Complete nonrecording and cash-register powers were compared; one appeal cross-reference differs.',[
 ['145B(a)(1) / nonrecording','Failure to record a required receipt in listed records makes books unacceptable unless officer accepts a sufficient reason.'],
 ['145B(a)(1) / reconsideration and appeal','Reconsideration request within30days of receipt to defined130(k)(2)officer; rejected request appeal as152(b)order within60days of decision.'],
 ['145B(a)(2)(a)','At least two missed receipts in one year or consecutive12months over two years, at least one after written warning, create the stated prior-two-year/previous-year presumption unless sufficient reason accepted, even after earlier accepted assessments.'],
 ['145B(a)(2)(a) / corrected assessment','Officer may correct the affected earlier-year assessments; they are treated as152(b)orders.'],
 ['145B(a)(2)(b) / appeal reference','Reading copy says appeal as141(b)order; actual PDF137 says152(b). Both retain60days from decision or appeal with resulting assessments. Reference difference is preserved, not silently repaired.','difference'],
 ['145B(a)(2)(b) / successful assessment appeal','If reason decision remains upheld but assessments are fully reversed in the stated nonrecording determination, the prior-year unacceptability presumption does not apply.'],
 ['145B(b)','Required but absent cash-register tape makes books unacceptable.'],
 ['145B(c)(1)','A130(a)(4)institution missing required receipts at least twice in consecutive12months has unacceptable books unless Director accepts sufficient reason.'],
 ['145B(c)(2)','Institution may appeal refusal as152(b)order within60days from notification service.'],
 ['145B(d) / seizure','Receipt above Minister-set amount permits seizure/forfeiture of half unless sufficient reason;60-day decision appeal as152(b)order.'],
 ['145B(d) / officer','For this power assessing officer excludes deputy, assistant and chief collector.']
],{result:'difference',observations:['145B(a)(2)(b)cross-reference is141(b)in the reading copy versus152(b)on actual PDF137. No statutory text or actual appeal route is silently rewritten.','The2003receipt-amount regulation and nominal2004NIS20,000-or-more annotation are reading-copy locators, not a verified current indexed amount; full regulation chain remains pending.'],pending:['Final original/amending text governing the disputed145B(a)(2)(b)reference and actual procedural route remain to be reconciled.']});
add('146',[137],'Committee composition, review powers, evidence, costs and rule-making agree.',[
 ['146(a)(1)–(3)','Minister after Justice consultation appoints persons; Director composes three-member committees: public accounting-expert chair, two accountants with only one state/public employee, Gazette notice.'],
 ['146(b)','Officer/Director must justify130(c)/147books-admissibility decisions on review.'],
 ['146(c)','For130(a)(2)Director decision, committee may approve, reject or otherwise decide.'],
 ['146(d)(1)–(2)','For130(c)/147books decisions, committee may affirm including aggravated unacceptability, or reverse for no defect/deviation or immaterial defect/deviation affecting income determination.'],
 ['146(d1)','Inactive subsection expressly printed repealed.'],
 ['146(e)','Specified130(a)(2),(d),(h)review decision final, with power to refer a legal question to District Court.'],
 ['146(f)–(g)','Committee can gather evidence and award appeal costs including representative fees, travel and witness lost time.'],
 ['146(h)(1)–(4)','Justice Minister may prescribe committee summoning, procedure, fees and member remuneration.']
],{observations:['The1978Income Tax/VAT committee procedural regulations are an added source locator, not a newly verified full regulation text.']});
add('147',[137,138],'All reopening periods, limits, hearing and appeal consequences agree.',[
 ['147(a)(1)','Director own/taxpayer initiative within one year after later145(a)/152(c)period, or six years from145(b)assessment as applicable; may demand record, investigate and issue lawful orders.'],
 ['147(a)(2)','Specified income-tax/VAT conviction or compounding permits action until later one year from conviction/compounding payment or ordinary(a)(1)end.'],
 ['147(a)(3)','Where self-assessment filed and145(a)(2)unused, Director may act only with listed conviction or221compounding.'],
 ['147(b)','Director or authorized person issues order; resulting assessment has order-equivalent appeal treatment.'],
 ['147(c)–(d)','An increasing order requires reasonable hearing opportunity and appeals as152(b)order.'],
 ['147(e)','Reducing order before appeal filed but before its deadline removes appeal of original assessment, substituting appeal of order as152(b).'],
 ['147(f)','Order during pending assessment appeal is treated as if appeal against that order.']
],{sources:['amendment147'],amendmentChecks:['Selected final Amendment147 section51 on actual PDF40 inserts216(8)in the specified reopening references. Complete later periods/offence-chain reconciliation remains pending.']});
add('148',[138],'Assessment-list preparation, contents and filed-notice substitution agree.',[
 ['148(a)–(b)','Officer prepares assessment lists promptly with taxpayer name/address, taxable income, tax paid and prescribed other particulars.'],
 ['148(c)','Filed complete copies of all assessment and amending notices count as assessment lists.']
]);
add('149',[138],'Service method, address, assessed amounts and rights notice agree.',[['149','Listed assessed person receives hand/registered-post notice at usual residence/business address with taxable income, tax payable and150or153rights as applicable.']]);
add('150',[138],'Written objection, conditional extension and missing-return route agree.',[
 ['150(a) / ordinary objection','Written objection requests reconsideration/change, with precise grounds within30days from assessment-notice service.'],
 ['150(a) / extension','Officer can extend reasonably if satisfied absence abroad, illness or other reasonable cause prevented timely application. No automatic extension.'],
 ['150(b)','For nonfiled year with145(b)assessment, only that year’s filed return counts as objection unless officer satisfied no filing duty or filing impossible.']
]);
add('150א',[138],'The original assessor cannot hear the objection.',[['150A','The person who prepared the assessment must not discuss/hear its objection.']]);
add('151',[138],'Information, documents, witnesses and confidentiality-role exception agree.',[
 ['151 / information and documents','After150objection officer may require income particulars and relevant books/documents in custody or possession.'],
 ['151 / witnesses','May summon a person considered able to testify and examine on oath or otherwise.'],
 ['151 / trusted roles','Taxpayer officer/agent/employee or other personally trusted business-role person examined only at taxpayer request; other lawful investigation powers preserved.']
]);
add('152',[138],'Agreement, written-order powers and both deemed-acceptance periods agree.',[
 ['152(a)','Agreement on assessable amount amends assessment with notice of tax payable.'],
 ['152(b)','Without agreement officer sets tax by written order, confirming/increasing/reducing assessment.'],
 ['152(c) / ordinary return','If no agreement/order within later four years after end of131return-delivery tax year or one year after objection, objection deemed accepted.'],
 ['152(c) / missing return','For145(b)objection, deemed acceptance only if powers unused within five years after end of objection-delivery tax year.']
]);
add('153',[138],'District Court venue, procedure and respondent agree.',[['153(a)','Person aggrieved by152(b)decision can appeal to District Court for officer’s territorial jurisdiction.'],['153(b)','Appeal follows ordinance and procedural regulations, with assessing officer respondent. No court deadline is supplied by this section alone.']]);
add('154',[138],'Judicial composition, alternative venue and private hearing rule agree.',[['154(a)','District Court president determines one/more judges generally or for a particular appeal.'],['154(b)','At appellant request court may move hearing or stage to another District Court seat.'],['154(c)','Appeal heard behind closed doors unless court orders otherwise on appellant request.']]);
add('155',[138,139],'Appellant burden and acceptable/audited-books qualification agree.',[['155 / burden','Appellant bears proof assessment excessive.'],['155 / qualification','For acceptable books, and130(h)appeal with audited accounts and unqualified or immaterially qualified opinion, officer/Director must justify decision as applicable.']]);
add('156',[139],'Appellate assessment powers and notice to both parties agree.',[['156','Court can confirm, reduce, increase, cancel or otherwise dispose; taxable-income/tax notice under its decision goes to both parties.']]);
add('157',[139],'Supreme Court civil-appeal route agrees.',[['157','District Court156decision appealable to Supreme Court as civil appellate court.']]);
add('158',[139],'Justice Minister procedural delegation agrees.',[['158','Regulations may govern153–157appeals including fees, security, court deposit and proof.']],[].length?{}:{observations:['The reading copy appends the1978Income Tax court-appeal regulations title and amendment marker. This is a locator, not the complete verified current procedural instrument.']});
add('158א',[139],'Hearing, reasons/method and specified nonfiling exclusion agree.',[
 ['158A(a)','Best-judgment145assessment or152order requires reasonable opportunity for taxpayer representations.'],
 ['158A(b)','Notice/order details reasons for rejecting return/objection and the assessment method.'],
 ['158A(c)','The(a)/(b)safeguards do not apply for nonfiling the listed131,135,161,166,171or181Breturns; retained reference to161 is not silently deleted.']
]);
add('158ב',[139],'All tax-law and ruling definitions agree, including the shared historic year reference.',[
 ['158B tax laws(1)–(2C)','Ordinance,VAT,Customs,1952Purchase Tax and1937Customs Tariff/Exemptions instruments are listed.'],
 ['158B tax laws(3)–(8)','Real-estate tax,inflation adjustments,capital encouragement,1980agricultural capital encouragement,industry encouragement and related tax provisions are listed.'],
 ['158B ruling / agreement ruling','Decision concerns applicant liability,tax result/effect for action or income/gain/expense/loss; agreement ruling by agreement with applicant.'],
 ['158B applicant / tax / action / gain','Applicant requests under chapter; tax under listed laws; action includes transaction/sale; gain includes real-estate appreciation.']
],{sources:['amendment147'],amendmentChecks:['Final Amendment147 section52, actual PDF40–41, inserts the original definitions. Later Customs/Purchase Tax additions require their own chain.'],observations:['Both retained copies print industry encouragement law as5729–1968 in this definition. This shared year inconsistency is not a difference between copies; underlying law and interpretation remain separate.']});
add('158ג',[139],'Ruling discretion, conditions, hearing and agreement appeal distinction agree.',[
 ['158C(a)–(b)','Director may grant/agreed ruling, require extra applicant, refuse or route answer through officer outside ruling.'],
 ['158C(c)–(d)','Decision can have time/other limits or conditions and requires reasonable hearing opportunity.'],
 ['158C(e)','Agreed ruling not appealable; nonagreed ruling challenged as part of assessment review/appeal.']
],{sources:['amendment147'],amendmentChecks:['Final Amendment147 section52, actual PDF41, inserts the same158Carchitecture. Selected80(a)on PDF55 states general1January2006commencement subject to express exceptions.']});
add('158ד',[139,140],'All request timing, evidence, identity, withdrawal and special-law coordination agree.',[
 ['158D(a)','Income-tax/other nonVAT/nonrealestate request may be before/after action but before applicable132/133deadline for131return including its facts.'],
 ['158D(b)','VAT/real-estate ruling application must precede action.'],
 ['158D(c)','All material facts/details plus documents,approvals,opinions,declarations,valuations,contracts/drafts and Director-prescribed material particulars and158Efee proof.'],
 ['158D(d)–(e)','Director may demand needed document/detail; missing name/ID may follow later but no ruling before supplied.'],
 ['158D(f)','Applicant cannot withdraw before decision without Director approval.'],
 ['158D(g)','Other tax-law ruling-request provisions prevail over inconsistent chapter provisions; compatible chapter provisions adapted.']
],{sources:['amendment147'],amendmentChecks:['Final Amendment147 section52, actual PDF41–42, inserts these timing and evidence/withdrawal rules. No actual filing or withdrawal is performed.']});
add('158ה',[140],'Graduated/value/income-linked fee power agrees.',[['158E','Finance Minister with Finance Committee approval may prescribe amount/graduated fee by transaction value,applicant income or another test; no universal fee amount here.']],{sources:['amendment147'],amendmentChecks:['Final Amendment147 section52, actual PDF42, inserts158Efee power; complete current fee instruments remain pending.']});
add('158ו',[140],'Decision reliance, applicant obligations and anonymized publication powers agree.',[
 ['158F(a)','Director cannot withdraw ruling except missing material information/document, changed circumstances or false/incorrect/misleading information.'],
 ['158F(b)','Agreed-ruling applicant complies with conditions unless action not done,income not received or expense not incurred as applicable.'],
 ['158F(c)','Director may publish abstracts without consent under chosen manner/text, excluding applicant name/ID.'],
 ['158F(d)','Director can prescribe ruling rules and refusal circumstances.']
],{sources:['amendment147'],amendmentChecks:['Final Amendment147 section52, actual PDF42, inserts158F. Current official ruling-service page opened7November corroborates discretion,information-change exceptions and consent-required withdrawal; it does not replace the complete statute or make a request.']});
add('159',[140],'Formal-defect protection and properly served substantial-details qualification agree.',[
 ['159(a)','Apparently lawful assessment/payment/proceeding not void/voidable for form,error/defect/omission if substantially conforms to ordinance/amendments/intent and identifies affected person in ordinary meaning.'],
 ['159(b)','Name/income-description/tax-amount/assessment-notice discrepancy does not invalidate assessment if notice properly served and substantially contains assessment particulars.']
]);
add('159א',[140],'Full return-based refund, interest and erroneous-refund debt framework agrees.',[
 ['159A(a)','CPI increase plus4%annual interest on indexed sum, subject to other Minister/Finance Committee prescribed rate.'],
 ['159A(b) / amount and evidence','Tax paid by withholding/otherwise above131return amount, supported by books or adequate documents if no books duty.'],
 ['159A(b) / timing and books exception','Refund by later90days from return or31Julyfollowing tax year; latest assessed unacceptable-books exception unless taxpayer proves absent ground in refund year.'],
 ['159A(b1)','Unfiled required131/135returns before refund date permit Director delay no more than90days after those returns filed.'],
 ['159A(c)','Refund interest/linkage from later year-end/payment to refund; special assessment period substitutes its end.'],
 ['159A(d)','Erroneous refund excluding linkage/interest becomes taxpayer tax debt from end of year to which refund return relates.']
],{observations:['The reading copy adds historical rate summaries and a1989order locator; actual printed footnote80 separately lists changes effective1July1989,1March1991,15June1993. The4%printed rate agrees; this is not a new current-rate-order audit.','The1983excess-tax-refund regulations title is a source locator, not a full freshly reviewed instrument.']});
add('160',[140,141],'All captured refund limbs agree, but the printed reference adds a further erroneous-refund debt subsection absent from the reading copy.',[
 ['160(a) / eligibility and six-year return','Officer-satisfied overpaid tax with year return filed no later than end of six years thereafter qualifies under the stated route.'],
 ['160(a) / payment time and interest','Refund due by later one year from assessment fixing excess or two years after end of payment year, with159A(a)linkage/interest from later relevant year-end/payment until refund.'],
 ['160(b)','Nonfiled/neglected return or notified assessment above return requires proof no fraud/wilful act/omission; exception for refunds after objection/appeal.'],
 ['160(c)','Amount-refund decision has the same appeal right as an assessment grievance.'],
 ['160(d) / printed-only limb','Actual printed PDF141 adds(d): sums refunded under this section and found not due, excluding linkage/interest, are tax debt from end of return’s relevant year. The reading copy ends at(c)and does not include this limb.','difference']
],{result:'difference',observations:['Printed160(d)is absent from the structured text/HTML. The comparison does not establish whether this retained printed addition is the governing enactment or an editorial carry-over; the final insertion/commencement chain must be found. Source text is not silently changed.'],pending:['Reconcile the actual final enactment and commencement of printed160(d),including whether the consolidation repeated159A(d)editorially; do not treat the omission/addition alone as complete current-law proof.']});
add('160א',[141],'All refund-hold ceilings, stages and judicial override agree.',[
 ['160A(a)','On direction to examine return, officer may hold lesser half refund or disputed amount despite159A/160.'],
 ['160A(b) / initial and assessment','Initial hold up to90days from receipt; best-judgment assessment within90days permits hold up to half assessed tax another90days.'],
 ['160A(b) / objection','If150objection filed, additional hold no more than180days from objection filing.'],
 ['160A(c)','Decision under152within180days permits hold up to assessed tax until legally collectible under Tax Collection Ordinance, unless appeal court under154/158orders otherwise.']
]);
const target=law.entries.filter(e=>e.partId==='part-13');if(JSON.stringify(target.map(e=>e.id))!==JSON.stringify(reviews.map(e=>e.id)))throw Error('Target coverage/order mismatch');
const sources=[];async function source(id,title,path,url,readScope,capture){const b=await read(path);sources.push({id,title,path,url,bytes:b.length,sha256:hash(b),readScope,capture});}
await source('ordinance-official','Income Tax Ordinance · retained official-hosted consolidation','dist/legal/income-tax-ordinance-btl.pdf','https://www.btl.gov.il/Laws1/00_0103_000000.pdf','Full part13operative text on actual PDF136–141 freshly rendered and visually inspected, including every continuation. Next part161on141is context only.','Retained original reused unchanged; live official source found in current search7November2026.');
await source('structured-snapshot','Unofficial structured reading copy · revision3080806','dist/legal/ordinance.json','https://he.wikisource.org/w/index.php?title=%D7%A4%D7%A7%D7%95%D7%93%D7%AA_%D7%9E%D7%A1_%D7%94%D7%9B%D7%A0%D7%A1%D7%94&oldid=3080806','All29part13entries read in full; actual text/HTML hashes bound individually. Whole-file fingerprint does not imply full-law review.','Retained original reused unchanged.');
await source('amendment147','Final Amendment147 · selected partial assessment, reopening and rulings clauses','research/schedules/amendment147-2005.pdf','https://www.gov.il/BlobFolder/reports/multi-annual-tax-plan-committee-report-2005/he/Publications_CommitteesReports_multi-annual-tax-plan-committee-report-2005_taxesplanlow147.pdf','Actual PDF40–42 freshly rendered/visually inspected for sections50/51/52(original145A2,147references,158B–F); PDF55for80(a)general commencement. Other provisions on these pages not newly certified.','Retained original from6November reused unchanged; exact official government URL opened7November2026.');
const renderedProofs=[];for(const file of ['law-136.png','law-137.png','law-138.png','law-139.png','law-140.png','law-141.png','amendment147-40.png','amendment147-41.png','amendment147-42.png','amendment147-55.png']){const path=folder+file,b=await read(path);renderedProofs.push({path,bytes:b.length,sha256:hash(b)});}
await writeFile(new URL(folder+'reviews.json',root),JSON.stringify({checked:'2026-11-07',scope:'All29assessment/objection/appeal/ruling/refund entries; bounded retained-source comparison.',reviews},null,2)+'\n');
await writeFile(new URL(folder+'sources.json',root),JSON.stringify({checked:'2026-11-07',sources,renderedProofs,webChecks:[{url:'https://www.gov.il/he/service/preliminary-taxation-decisions',date:'2026-11-07',result:'Opened actual official service body. Corroborates Amendment147/general2006start,ruling discretion,information exceptions and consent-required withdrawal. Online system not entered; no application made.'}]},null,2)+'\n');
console.log({records:reviews.length,checks:reviews.reduce((n,r)=>n+r.checks.length,0),aligned:reviews.filter(r=>r.result==='aligned').length,difference:reviews.filter(r=>r.result==='difference').length});
