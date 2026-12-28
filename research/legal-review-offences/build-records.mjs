import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../../',import.meta.url),read=p=>readFile(new URL(p,root)),sha=b=>createHash('sha256').update(b).digest('hex');
const law=JSON.parse(await read('dist/legal/ordinance.json'));
const c=(clause,finding,result='aligned')=>({clause,finding,result});
const records=[
 ['215',[156,157],'The entire residual offence and its imprisonment/fine alternatives agree across the compared captures.',[
  c('215','Offence under the Ordinance or its regulations; only where no other express punishment is provided; one-year imprisonment or Penal Law61(a)(2) fine or both. The1977Act designation and part-level short name continue ontoPDF157.')]],
 ['215א',[157],'Both notification offences agree, including the additional failure to file the first required annual return.',[
  c('215A(a)','Opening a business/profession requires both untimely notification and untimely first annual return; three-year imprisonment or61(a)(3)fine with1.5times the tax liability.'),
  c('215A(b)','Additional location/relocation has the same conjunction with first-return failure; eighteen-month imprisonment or61(a)(3)fine with1.5times tax liability.')]],
 ['215ב',[157],'The complete shelf-planning-notice offence and its precise cross-reference agree.',[
  c('215B','Failure to notify shelf planning under131D(f); one-year imprisonment or61(a)(2)fine. The captured prohibition is not an automatic conclusion that every opinion or position is shelf planning.')]],
 ['216',[157],'The opening condition and every listed offence agree in operative scope. The receipt-recording paragraph contains a recorded literal spelling difference.',[
  c('216 opening','Without sufficient reason; listed offence; one-year imprisonment or61(a)(2)fine or both.'),
  c('216(1)','Failure to comply with a requirement included in an Ordinance notice.'),
  c('216(2)','Failure to attend when required by notice, or attendance without answering a lawfully asked question.'),
  c('216(3)','Refusal to receive an Ordinance notice.'),
  c('216(4)','Failure to file in time under132 or133.'),
  c('216(4A)','Failure to file the online withholding-agent or employer report in time under166.'),
  c('216(5)','Books not kept according to Director instructions under130(a).'),
  c('216(6)','Destruction or concealment of documents relevant to assessment.'),
  c('216(7), recording rule','The listed till/receipt/invoice/daily-receipts/other-document methods and130instruction requirement agree; failure to record a required receipt is the relevant conduct.'),
  c('216(7), employee/agent and defence','Employee or nonemployee agent is liable; taxpayer is also liable unless lack of knowledge AND all reasonable preventive measures are proved. Literal source word differs as recorded; no effect is inferred.','difference'),
  c('216(8)','Undisclosed reportable transaction under131(g), with express131(a)(5D),131(b1)or131(g)references retained.')],
  ['216(7): reading copy has שהעברה; the rendered referencePDF157 has שהעבירה. This literal spelling difference is preserved without deciding material effect or silently correcting either source.']],
 ['216א',[157],'Both assault/interference paragraphs and their different fault and penalty formulations agree.',[
  c('216A(a)','Assault on a person executing/employed in execution of the Ordinance, with obstructive intent or attacker armed with firearm/other weapon; five-year imprisonment or61(a)(4)fine.'),
  c('216A(b)','Act intended to interfere with lawful performance or obstruct the person; three-year imprisonment or61(a)(3)fine.')]],
 ['216ב',[157],'Both asset-transfer offences agree, including the retained-control test and the company-distribution fine ceiling.',[
  c('216B(a)','Transfer without transferring control, intent to prevent collection, specified earlier/current/multiyear income periods and the responsible corporate transfer actor; two-year imprisonment or61(a)(3)fine.'),
  c('216B(b)','Distribution of company assets to members with collection-prevention intent and specified periods; two-year imprisonment or61(a)(3)fine, with fine not exceeding the debt.')]],
 ['216ג',[157],'The entire unlawful-representation offence agrees with the reference paragraph.',[
  c('216C','Violation of236; one-year imprisonment or61(a)(4)fine under the named Penal Law1977, or both. The actual permitted-representation conditions require their own236review.')]],
 ['217',[157],'The inaccurate-return/information offence, reasonable-justification language and burden sentence agree in operative content.',[
  c('217 conduct and sanctions','Without reasonable justification: omitted/understated reportable income or incorrect information affecting personal/other/partnership tax; two-year imprisonment or61(a)(3)fine plus the actual/potential income shortfall, or both.'),
  c('217 burden','The person asserting reasonable justification bears its proof. It is not the distinct intentional-evasion requirement of220.')]],
 ['218',[157],'Both actor branches, retained withholding references and sanction formula agree.',[
  c('218 actors','Failure to deduct required tax under161/164/170; also recipient of employment or2(5)income knowing tax was not deducted under those sections.'),
  c('218 sanctions','One-year imprisonment or61(a)(2)fine plus twice the undeducted amounts, or both. Referenced161is retained in both captures, not silently removed because of its status elsewhere.')]],
 ['219',[158],'The non-remittance offence, reasonable-justification burden and all cited sections agree.',[
  c('219 duty and sanctions','Tax deducted under161/164/170 but not paid, without reasonable justification, under161/166/171; withholding obligor faces two-year imprisonment or61(a)(3)fine plus twice the deductions, or both.'),
  c('219 burden','Claimant of reasonable justification bears its proof.')],
  ['ReferencePDF158footnote92 expressly addresses the166citation in the1968amending version. This footnote is source commentary, not a separately reviewed final enactment or an added offence condition.']],
 ['220',[158],'The intentional-evasion opening and all six branches agree in operative scope; branch2has a recorded literal orthographic difference.',[
  c('220 opening','Wilful conduct with intent to evade tax or help another evade; seven-year imprisonment or61(a)(4)fine plus twice income concealed/intended/helped to conceal, or both.'),
  c('220(1)','Omission from a return of income that must be included.'),
  c('220(2)','False statement or record in an Ordinance return; reading copy אמרה versus reference אימרה is recorded without a material-effect conclusion.','difference'),
  c('220(3)','False oral/written answer to an Ordinance question or information demand.'),
  c('220(4)','Preparing/keeping/authorizing false books or other false records; falsifying/authorizing falsification of books/records.'),
  c('220(5)','Using/authorizing fraud, contrivance or deception.'),
  c('220(6)','Presenting a false document to an income payer to prevent/reduce source withholding.')],
  ['220(2): the reading copy prints אמרה while the rendered referencePDF158 prints אימרה. This is a literal orthographic difference; no substantive distinction or silent replacement is inferred.']],
 ['220א',[158],'The fine-base indexation rule and both index endpoints agree.',[
  c('220A','Income-based fine under this part orPartX: uplift its income base byCPIincrease from the last index before relevant tax-year end to the last index before fine imposition. It does not supply current fines or all rounding/negative-index treatment.')]],
 ['220ב',[158],'The prohibition, triple-payment fine and defined entity exclusion agree.',[
  c('220B prohibition and fine','Entity must not directly/indirectly pay another person’s fine or compounding amount for215–220offence; breach fine is three times the amount paid.'),
  c('220B entity exclusion','The definition excludes the specified entity whose members must supply their full labour and transfer assets; not a blanket payment exemption for every cooperative.')]],
 ['221',[158],'The discretionary compounding power, consent, statutory maximum and procedural consequences agree.',[
  c('221 power and consent','Director may accept money compounding from a215–220offender with that person’s consent; it is not an automatic entitlement.'),
  c('221 ceiling','Maximum twice the highest fine permitted for that offence; not a universal percentage of undeclared turnover, tax or income.'),
  c('221 consequences','If accepted, every proceeding for that offence ceases and detention on that offence ends. Civil tax and other-law consequences are not extinguished by this sentence.')],
  ['The official2024decisions introduction identifies case-by-case administrative discretion and publishes accepted applications only. It is not an offence tariff, a grant of immunity in all cases or a replacement for civil tax.']],
 ['222',[158],'All three expressly allocated proof burdens and their cross-references agree.',[
  c('222(a)','For216(4)charge, accused bears proof that no return-delivery duty exists.'),
  c('222(b)','For216(6)charge, accused bears proof destroyed/concealed documents had no assessment value.'),
  c('222(c)','For person subject to161/164/170and charged under218/219, proof of compliance with those duties lies on that person.')]],
 ['223',[158],'The prima-facie presumption and both evidentiary alternatives agree.',[
  c('223 opening','For omitted/understated income under217, either specified fact establishes prima-facie guilt, not a final automatic conviction.'),
  c('223(1)','Tax-year household/private spending exceeds reported income.'),
  c('223(2)','Person/spouse/under20children wealth increase over period not exceeding five years exceeds the couple’s reported income for the period after tax paid; all stated family/period qualifications retained.')]],
 ['224',[158],'Both knowingly assisted-report and knowingly false-representation branches agree.',[
  c('224 assistance','Knowingly helping prepare an incorrect return, notice or other Ordinance document.'),
  c('224 representation and effect','Knowingly giving incorrect information as taxpayer representative; treated as doing the acts for215–217and220. No blanket strict liability for every preparer is added.')]],
 ['224א',[158],'The entity-officer provision and its two alternative defences agree.',[
  c('224A persons and charge','Entity215–220offence; active director, partner, bookkeeper, responsible official, trustee or agent at the time also treated as guilty unless a stated alternative is proved.'),
  c('224A(1)','Lack of knowledge is one expressly alternative defence.'),
  c('224A(2)','All reasonable preventive measures is the second alternative; do not import216(7)’s conjunctive wording into this section.')]],
 ['225',[159],'The entire captured special limitation sentence agrees, including the longer220period.',[
  c('225','No criminal proceeding under the Ordinance after six years from the offence tax year;220offence after ten years. Actual counting, interruption, transitional/general criminal-law interactions and proceedings are not determined from this sentence alone.')]],
 ['226',[159],'The complete separation between punishment and tax-payment liability agrees.',[
  c('226','Starting/imposing punishment, fine or imprisonment does not discharge tax already due or that may become due.')]],
 ['227',[159],'The authorization, all enumerated powers and the release proviso agree; historic external-code references are preserved.',[
  c('227 opening','Ministerial authorization of an assessment officer for investigations/searches to prevent or uncover Ordinance offences is the stated gateway.'),
  c('227(1)','Inspector-or-above police powers underCriminalProcedure(Evidence)2, with3/4applying to recorded statement.'),
  c('227(2)','Police power underCriminalProcedure(Arrest/Search)17(1)(a), excluding seizure of property other than documents.'),
  c('227(3)(a)','Officer-in-charge power under1969Ordinance9to release on bail;10–15apply.'),
  c('227(3)(b)','If no indictment within180days after that release, suspect/sureties discharged;1982CriminalProcedure55(b)also applies.')],
  ['The captured text retains historic ministerial and external procedural-code titles/citations. Agreement of the two retained copies does not establish every present delegation, replacement, transition or operational power.']],
 ['228',[159],'The entire saving of criminal proceedings under other laws agrees.',[
  c('228','Ordinance provisions do not affect criminal proceedings under another law; no general immunity or exclusive-prosecution rule is introduced.')]],
 ['228א',[159],'The publication power, final-conviction scope, previous-year condition and minimum channels agree.',[
  c('228A','Director may publish annually all taxpayers finally convicted in previous year of220offence; publication in at least two daily newspapers. This is not automatic publication of mere suspicion or every tax debt.')]]
];
const commonPending=[
 'Complete original/final amendment, commencement, transition and historical wording chains are not reconstructed for every clause.',
 'Current Penal Law fine amounts, applicable administrative-offence alternatives, criminal-procedure/evidence rules, prosecutorial policies and judgments require separate applicable-version review.',
 'No actual offence, defence, criminal deadline, fine, compounding entitlement, disclosure eligibility or tax liability is decided by this text comparison.'
];
const reviews=records.map(([number,pdfPages,summary,checks,observations=[]])=>{const e=law.entries.find(e=>e.number===number);return {number,id:e.id,checked:'2026-11-06',result:checks.some(c=>c.result==='difference')?'difference':'aligned',summary,pdfPages,checks,observations,amendmentChecks:[],pending:[...commonPending,...(number==='227'?['All current delegation instruments and the complete replacement/transition chain for the cited historical procedural codes remain pending.']:[]),...(number==='225'?['Six/ten-year text agreement is not a calculation of an actual limitation date or review of every procedural override.']:[]),...(number==='221'?['The2025voluntary-disclosure procedure’s captured31August2026expiry is not a newNovember2026application window; no extension or replacement was verified.']:[])],sources:['ordinance-official','structured-snapshot',...(number==='221'?['compounding-2024','disclosure-procedure-2025']:[])],capturedTextSha256:sha(e.text),snapshotHtmlSha256:sha(e.html),comprehensiveLegalReview:'pending',comprehensiveEffectiveDateReview:'pending',comprehensiveRegulationsReview:'pending'};});
const target=law.entries.filter(e=>e.partId==='part-15');if(target.length!==23||target.some(e=>!reviews.some(r=>r.id===e.id)))throw Error('Part15comparison inventory mismatch');
const spec=[
 ['ordinance-official','dist/legal/income-tax-ordinance-btl.pdf','https://www.btl.gov.il/Laws1/00_0103_000000.pdf','Complete215–228Aoperative text onPDF156–159 compared; all four pages freshly rendered at110dpi and visually inspected. Other provisions sharing those pages were not comprehensively reviewed.'],
 ['structured-snapshot','dist/legal/ordinance.json','https://he.wikisource.org/w/index.php?title=%D7%A4%D7%A7%D7%95%D7%93%D7%AA_%D7%9E%D7%A1_%D7%94%D7%9B%D7%A0%D7%A1%D7%94&oldid=3080806','All23part-15entries read in full; full-file hash identifies the snapshot, not review of unrelated entries.'],
 ['compounding-2024','research/offences/compounding-2024.pdf','https://www.gov.il/BlobFolder/reports/enforcment-koffer/he/Publications_koffer-committee_ransom-committees-2024.pdf','PDF1date/title and PDF2introduction read; retainedPDF2render visually inspected. Individual accepted-case decisions3–37not reviewed.'],
 ['disclosure-procedure-2025','research/offences/disclosure-procedure-2025.pdf','https://www.gov.il/BlobFolder/policy/procedures-250825/he/IncomeTax_procedures-250825.pdf','Printed2September2025title and PDF5expiry sentence read; retainedPDF5render visually inspected. No full procedure/application eligibility review claimed.']
];
const sources=[];for(const [id,path,url,readScope]of spec){const b=await read(path);sources.push({id,path,url,bytes:b.length,sha256:sha(b),capture:'Existing unchanged original captured6November2026reused and rehashed; not a fresh download.',readScope});}
const proofPaths=[...[156,157,158,159].map(n=>'research/legal-review-offences/law-'+n+'.png'),'research/offences/compounding-intro.png','research/offences/disclosure-05.png'];const renderedProofs=[];for(const path of proofPaths){const b=await read(path);renderedProofs.push({path,bytes:b.length,sha256:sha(b)});}
await writeFile(new URL('research/legal-review-offences/reviews.json',root),JSON.stringify({checked:'2026-11-06',scope:'Dedicated manual comparison of all23navigation-part15entries, statutoryHebrewחלקי״א:עונשין;59 named clause checkpoints, not comprehensive current-law certification.',reviews},null,2)+'\n');
await writeFile(new URL('research/legal-review-offences/sources.json',root),JSON.stringify({checked:'2026-11-06',sources,renderedProofs,webChecks:[{url:spec[2][2],result:'Fresh directwebopen403; unchanged retainedofficialPDFread instead.'},{url:'https://www.gov.il/he/service/voluntary-disclosure',result:'Fresh official indexedresult read; it still prints application through31August2026. No extension/replacement verified by this bounded check.'}],limits:commonPending},null,2)+'\n');
console.log(JSON.stringify({reviews:reviews.length,checks:reviews.reduce((n,r)=>n+r.checks.length,0),differences:reviews.filter(r=>r.result==='difference').map(r=>r.number),originals:sources.length,proofs:renderedProofs.length}));
