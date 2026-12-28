import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../../',import.meta.url),folder='research/legal-review-representative/',read=p=>readFile(new URL(p,root)),hash=b=>createHash('sha256').update(b).digest('hex');
const law=JSON.parse(await read('dist/legal/ordinance.json')),records=[];
const pending=['Complete original enactment, final amendments, historical wording, commencement, savings, transition and later override chain remains pending. Agreement with a retained consolidation does not certify current governing law.','Applicable regulations, orders, treaties, judgments and administrative implementation, and actual taxpayer/representative classifications remain pending. No comprehensive legal, effective-date or subordinate-instrument review is claimed.'];
function add(number,pdfPages,summary,checks,extra={}){const e=law.entries.find(e=>e.number===number);if(!e)throw Error(number);records.push({number,id:e.id,checked:'2026-11-07',result:extra.result||'aligned',summary,pdfPages,checks:checks.map(([clause,finding,result='aligned'])=>({clause,finding,result})),observations:extra.observations||[],amendmentChecks:extra.amendmentChecks||[],pending:[...pending,...(extra.pending||[])],sources:['ordinance-official','structured-snapshot',...(extra.sources||[])],capturedTextSha256:hash(e.text),snapshotHtmlSha256:hash(e.html),comprehensiveLegalReview:'pending',comprehensiveEffectiveDateReview:'pending',comprehensiveRegulationsReview:'pending'});}
for(const number of ['105יא','105יב','105יג','105יד','105טו','105טז','105יז','105יח','105יט'])add(number,[115],'The explicit printed repeal group includes this historical section; the reading copy likewise marks it repealed.',[[number,'PDF115 expressly prints 105יא–105יט as repealed. This entry falls within that identified closed range; agreement is not inferred from missing numbering.']],{observations:['The reading copy retains an individual inactive slot, sometimes with amendment headings; the PDF prints a collective repeal range. No former operative wording is reconstructed.'],amendmentChecks:['PDF115 footnotes63–65 state Part V3 and105יא–105יט2 are repealed from1January2006 and refer to final Amendment147 section80(i). This identifies the consolidation’s transition pointer, not an independently inspected complete final-act chain.'],pending:['Historical tax events and any surviving transition under Amendment147 section80(i) require the final act and historical versions. No current capital-market computation is enabled from this repealed slot.']});
for(const number of ['105יט1','105יט2'])add(number,[115],'The reading copy says expired while the printed explicit group says repealed; both display the slot as inactive.',[[number,'The snapshot prints (פקע), expired. PDF115 expressly includes105יט1–105יט2 in a (בוטלו), repealed, group. This is a historical-status label difference, not an absent-source inference.','difference']],{result:'difference',observations:['Different historical labels are preserved rather than silently harmonized. Neither copy supplies an operative current provision in this slot.'],amendmentChecks:['PDF115 footnote65 gives1January2006 and points to Amendment147 section80(i); the full final act and earlier sunset history have not been independently reconciled here.'],pending:['Reconcile original enactment, sunset and subsequent repeal history and any saved event-specific rules before certifying the legal significance of expired versus repealed.']});
add('106',[115],'The complete representative-liability sentence agrees, including appointments, controlled property and the principal-based tax measure.',[
 ['106 appointment and roles','Liquidator or receiver appointed by court or valid Israeli law; trustee, guardian of person or property, or committee holding direction, control or management of property or undertaking on behalf of a legally incapacitated person.'],
 ['106 liability measure','They are chargeable in the manner and amount in which the principal would have been chargeable absent incapacity. No generic fiduciary tax rate is added.']
],{pending:['Actual appointment powers, incapacity, held property and overlap with separate trusteeship or procedural regimes require independent classification.']});
add('107',[116],'The individual repeal marker is printed in both retained copies.',[['107','Both copies explicitly print this section repealed. No prior operative language is inferred from the slot.']]);
add('108',[116],'All persons through whom the nonresident may be assessed, and the counterfactual amount rule, agree.',[
 ['108 nationality','Nonresident status governs whether or not the person is an Israeli citizen.'],
 ['108 named representatives','Assessment/charge may be in the name of trustee, guardian, committee, attorney, authorized representative, agent, receiver, branch or manager, whether or not receiving the income.'],
 ['108 manner and amount','Uses the manner and amount as if that person were Israeli resident and the income had reached that person. It does not by itself adjudicate residence, source or treaty protection.']
]);
add('109',[116],'Direct/indirect source and assessment in the named intermediary’s name agree.',[
 ['109 source','Nonresident income derived directly or indirectly from, or through, attorney, agency, authorization, receivership, branch or management is covered.'],
 ['109 assessment','Assessment and liability are in the relevant attorney, agent, authorized representative, receiver, branch or manager’s name.']
]);
add('110',[116],'The shipmaster’s deemed agency and preservation of other agents agree.',[
 ['110 shipping condition','The ship owner or charterer is a nonresident chargeable under71–74.'],
 ['110 deemed agent','The master is deemed that nonresident’s authorized representative for this Ordinance without excluding any other representative.']
]);
add('111',[116],'The officer’s connected-business conditions and deemed-representative result agree.',[
 ['111 parties and control','A nonresident deals with a resident; the officer identifies close connection and actual nonresident control of the resident.'],
 ['111 arrangement','The arrangement is possible and actually arranged so the resident’s business, following its nonresident connection, yields no profit or less than ordinary expected profit.'],
 ['111 consequence','Nonresident may be assessed/charged in the resident’s name as if the resident were its authorized representative. This is not a universal percentage or automatic transfer-pricing determination.']
]);
add('112',[116],'Both estimation and challenge paragraphs agree, including the resident’s reporting duty.',[
 ['112(א) difficulty','Officer finds it not easy to ascertain actual earnings/profits of a nonresident chargeable in a resident’s name.'],
 ['112(א) estimate','Officer may assess/charge a fair and reasonable percentage of the nonresident’s business turnover with or through that resident.'],
 ['112(א) reporting','Ordinary returns/particulars requirements for persons acting for others apply to require the resident’s business returns/details, as for incapacity/nonresident representatives.'],
 ['112(ב)','Percentage is fixed by the officer case by case considering business nature; the fixed percentage is appealable under153–158.']
],{pending:['No statutory universal fair/reasonable turnover percentage is supplied. Officer determination, evidence, treaties and the actual challenge route require separate review.']});
add('113',[116],'The express limit on cross-nonresident business agrees.',[
 ['113 condition','Nonresident sells or transacts with other nonresidents in circumstances otherwise causing assessment under110/111 in a resident’s name.'],
 ['113 limitation','That fact alone does not make it chargeable on profits from those sales/transactions; this is not an unconditional worldwide exemption.']
]);
add('114',[116],'The foreign-production retail-profit reassessment mechanism agrees.',[
 ['114 qualifying receipts','Nonresident assessed in the named attorney/agent/authorized representative/receiver/branch/manager’s name on sales of goods/products manufactured or produced abroad by that nonresident.'],
 ['114 request and basis','The assessed intermediary may request making/amending the assessment on reasonable profits of a trader/retailer buying directly from manufacturer/producer, where the goods/products are sold at retail by or for them.'],
 ['114 evidence and result','Profit amount must be proved to the officer’s satisfaction; assessment is then made or amended accordingly.']
]);
add('115',[116],'The limitation for brokers/general commission agents/other agents agrees with both alternatives.',[
 ['115 scope','Nothing in108–114 charges a nonresident in a broker, general commission agent or other agent’s name merely for their sales/transaction earnings.'],
 ['115 alternatives','Applies if they are not authorized agents habitually acting under the nonresident’s authority, or are not authorized under110–112, with the statutory wording retained.']
],{pending:['Actual ordinary authority, agency, treaty permanent establishment and the interaction of the stated alternatives require legal classification.']});
add('116',[116],'The duty to perform required assessment/payment acts for the principal agrees.',[
 ['116 persons','Covers one assessable/chargeable for an incapacitated person, or in whose name a nonresident is chargeable.'],
 ['116 duties','Responsible for everything required under the Ordinance to assess that principal’s income and pay the tax on it. This is distinct from professional representation registration.']
]);
add('117',[116],'The incorporated body’s manager/chief officer responsibility agrees.',[
 ['117 person','Manager or other chief officer of an incorporated body of persons.'],
 ['117 acts','Responsible for all Ordinance-required acts/things for the body’s assessment and tax payment; this sentence alone does not establish every personal collection ground.']
]);
add('118',[116],'The receipt, notice, signed-list contents and default consequences agree.',[
 ['118 receipt','Person receives money or money’s worth in any capacity, consisting of an Ordinance-source income belonging to another chargeable person or one who would be chargeable if resident and not incapacitated.'],
 ['118 officer notice','Must prepare/deliver whenever the officer demands by notice and within its specified time; no invented uniform deadline.'],
 ['118 contents','Signed list must truly/correctly state all the income and each beneficial person’s name/address.'],
 ['118 default','Ordinance provisions concerning failure to provide lists/details pursuant to officer notice apply.']
]);
add('119',[116],'The limited retention authority and statutory indemnity agree.',[
 ['119 retention','One responsible under the Ordinance for another’s tax may retain sufficient sums out of money coming into hand for that person to pay that tax.'],
 ['119 indemnity','Indemnity is given against any person for payments made pursuant to and by authority of the Ordinance; no unlimited retention or tax determination is inserted.']
]);
add('119א',[117],'Every collection limb, limit, definition and separate objection/appeal period agrees.',[
 ['119א(א)(1)','Body has tax debt and dissolves or transfers assets for no/partial consideration without remaining Israeli means to discharge the debt; collection from recipient of those assets.'],
 ['119א(א)(2)','Body has final tax debt and transfers activity for no/partial consideration to another body with directly/indirectly same controllers or their relatives, without remaining Israeli means; collection from the other body.'],
 ['119א(א)(3)','Without prejudice to(1)/(2), body with final debt dissolves/stops activity without payment: assets deemed transferred gratis to controllers and collection allowed unless officer is satisfied by contrary proof.'],
 ['119א(ב) transfer and parties','Individual with final debt for a tax year transfers assets gratis/partially to a relative or controlled company, without remaining Israeli means; collection from recipient.'],
 ['119א(ב) time','Not more than three years from the end of the year debt became final or assets were transferred, whichever is later. It is not simply three years from assessment notice.'],
 ['119א(ג)','Recipient collection under(a)/(b) capped at gratis asset/activity value or value less partial consideration, reduced by tax paid in connection with that transfer.'],
 ['119א(ג1)','Manager who controls the body, finally convicted under219 or224א for not remitting withheld tax, may be charged that withheld/unremitted tax.'],
 ['119א(ג2) procedural conditions','Body assessed for a220 act; court appeal dismissed by unappealable judgment or no court appeal filed; collection also from a function holder at time of act.'],
 ['119א(ג2) knowledge and defence','Officer must possess prima facie evidence of act with function holder’s knowledge; holder can prove all reasonable prevention measures.'],
 ['119א(ד) tax debt','195א meaning excludes advance-payment debt.'],
 ['119א(ד) final debt','No further right to objection, review or appeal.'],
 ['119א(ד) relative','Imports88 definition.'],
 ['119א(ד) controller','Alone or with relative at least25% in a right listed in32(9)(a) controller definition; boundary inclusive.'],
 ['119א(ד) function holder','Active manager, partner or controller.'],
 ['119א(ה)','Taxes(Collection)Ordinance applies to collection under this section.'],
 ['119א(ו) Director objection','Decision to collect can be challenged before Director within21days from service of its notice.'],
 ['119א(ו) court appeal','Director decision under this subsection may be appealed to District Court within30days of its service; separate decision/event and clock.']
],{pending:['Full collection precedents, evidential burdens, valuation, transfer/history, procedural rules, actual service and any suspension/extension remain pending. No personalized deadline, automatic stay or personal tax debt is decided.']});
add('120',[117],'All deceased-person and estate-income rules agree, including the payment-on-account character and allocation.',[
 ['120(א) covered death','Death in tax year when otherwise chargeable, or within three years after year-end with no assessment for that year.'],
 ['120(א) personal representative','Legal personal representative is liable for the tax the deceased would owe alive, its payment and required acts the deceased would have performed.'],
 ['120(ב)','From death, estate taxable income is treated as heirs’ income according to their respective shares of estate income.'],
 ['120(ג)','If heirs/some heirs or their income shares are wholly/partly unknown, personal representative pays40% from estate on account of heirs’ tax on estate income. This is not inheritance/asset-value tax or final liability.'],
 ['120(ד)','174–181 apply to the on-account payment with necessary adaptations.'],
 ['120(ה)','After income distribution and inclusion in each heir’s income, representative-paid tax is credited against heirs’ tax according to each heir’s estate-income share.'],
 ['120(ו)','Legal personal representative includes heir, estate administrator, will executor and any person entitled by law or court decision to deal with estate assets.']
],{sources:['estate-instruction-11-2019'],amendmentChecks:['Selected retained Tax Authority Instruction11/2019PDF4–5, sections3.3–3.12, freshly rendered/read: closure follows judicial heir/share determination and income/payment attribution;3.5 describes periodic40% income-based advances under the advance regime;3.7 allows requests for reduction subject to conditions. These administrative instructions do not replace the statute or establish a specific demand.'],observations:['Current direct official instruction open returned403. The unchanged original captured6November2026 was reused, rehashed and selected pages freshly inspected; no new capture or full current-instruction audit is claimed.','Existing scoped estate worksheet already distinguishes a40% illustration from actual advances and final liability; allocation uses recorded actual payments. No arithmetic correction was established by this source comparison.'],pending:['Actual heir identity, shares by income pool/year, taxable-income character, judicial authority, notices, advances, allocation/posting and complete inheritance-law collection interaction require independent review.']});
const target=law.entries.filter(e=>['part-08','part-09'].includes(e.partId));if(target.length!==27||records.length!==27||target.some((e,i)=>e.id!==records[i].id))throw Error('Canonical coverage/order mismatch');
await writeFile(new URL(folder+'reviews.json',root),JSON.stringify({checked:'2026-11-07',scope:'All27 entries of internal parts08/09 read in full against actual retained PDF115–117, including explicit printed historical repeal groups; selected estate instruction4–5 separately read. Bounded source comparison only.',reviews:records},null,2)+'\n');
const specs=[{id:'ordinance-official',path:'dist/legal/income-tax-ordinance-btl.pdf',url:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf',title:'Income Tax Ordinance · retained official-hosted consolidation',capture:'Existing original reused unchanged and rehashed; actual comparison7November2026, not a fresh capture.',readScope:'Complete27 target entries in internal parts08/09 against actual printedPDF115–117; all3 pages freshly rendered/visually inspected. PartV3 explicit repeal groups and their63–65footnotes inspected; surrounding restructuring/rates paragraphs are boundaries, not claimed reviewed here.'},{id:'structured-snapshot',path:'dist/legal/ordinance.json',url:'https://he.wikisource.org/w/index.php?title=%D7%A4%D7%A7%D7%95%D7%93%D7%AA_%D7%9E%D7%A1_%D7%94%D7%9B%D7%A0%D7%A1%D7%94&oldid=3080806',title:'Unofficial structured reading copy · revision3080806',capture:'Retained snapshot reused and rehashed.',readScope:'All11 part08 and16 part09 entries read in full including inactive slots. Whole-file hash identifies the retained source, not review of all581entries.'},{id:'estate-instruction-11-2019',path:'research/representatives/estate-instruction-11-2019.pdf',url:'https://www.gov.il/BlobFolder/policy/hor11-2019/he/bezua-11-2019.pdf',title:'Tax Authority Instruction11/2019 · selected estate-file/advance-payment passages',capture:'Unchanged official original captured6November2026 reused; current direct web opening7November returned403. No fresh capture claimed.',readScope:'PDF4–5 only freshly rendered and read for sections3.3–3.12, particularly advance-payment basis, reduction request and incomplete-heir process. Not a full current administrative or collection audit.'}];
const sources=[];for(const s of specs){const b=await read(s.path);sources.push({...s,bytes:b.length,sha256:hash(b)});}
const renderedProofs=[];for(const f of(await readdir(new URL(folder,root))).filter(f=>/^(?:law-\d+|estate-\d+)\.png$/.test(f)).sort()){const path=folder+f,b=await read(path);renderedProofs.push({path,bytes:b.length,sha256:hash(b)});}
await writeFile(new URL(folder+'sources.json',root),JSON.stringify({checked:'2026-11-07',sources,renderedProofs,webChecks:[{url:'https://www.gov.il/BlobFolder/policy/hor11-2019/he/bezua-11-2019.pdf',result:'Direct open403; retained unchanged official original reused for selectedPDF4–5.'},{url:'https://www.gov.il/BlobFolder/legalinfo/law1839-19/he/LegalInformation_kesher_1839-19.pdf',result:'Search surfaced government-hosted judgment referring to Amendment147section80(i), but direct open403. Not used as a newly read authority or final-act proof.'}],limits:'All comprehensive reviews remain pending. No complete final Amendment147 enactment/transition chain or present-day case-law audit was completed.'},null,2)+'\n');
console.log(JSON.stringify({entries:records.length,checks:records.reduce((n,r)=>n+r.checks.length,0),aligned:records.filter(r=>r.result==='aligned').length,differences:records.filter(r=>r.result==='difference').length,proofs:renderedProofs.length}));
