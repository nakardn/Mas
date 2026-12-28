import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const dir=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const root=path.resolve(dir,'../..');
const checked='2026-11-07';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const fileRecord=p=>{const b=fs.readFileSync(path.resolve(root,p));return {path:p,bytes:b.length,sha256:hash(b)}};
const base='research/legal-resolution-procedure/';
const definitions=[
 ['original1961','ordinance1961.pdf','פקודת מס הכנסה [נוסח חדש], דיני מדינת ישראל 6, p120 onward','https://fs.knesset.gov.il//4/law/4_lsr_vn_525693.PDF','Official Knesset final new-version scan; personally inspected PDF pages 1,36,40,41 (printed120,155,159,160). Selected provisions only, not full document.'],
 ['errata1961','ordinance1961-errata1.pdf','תיקון טעויות, ספר החוקים 330, 31 May 1961, p122','https://fs.knesset.gov.il//4/law/4_lsr_ec_317430.PDF','Official Knesset errata scan; personally inspected sole PDF page1. Corrects section192 original power-clause references188→187 and189→188; renumbers other surrounding provisions.'],
 ['errata1965','ordinance1961-errata2.pdf','תיקון טעויות, ספר החוקים 460, 18 July 1965, p205','https://fs.knesset.gov.il//5/law/5_lsr_ec_317752.PDF','Official Knesset errata scan; personally inspected both PDF pages. Ordinance correction is section120(c),174→174–181; no target-section correction in this document.'],
 ['amendment22','amendment22.pdf','חוק לתיקון פקודת מס הכנסה (מס׳ 22), תשל״ה–1975; ספר החוקים774, 20 July1975','https://fs.knesset.gov.il/8/law/8_lsr_208771.PDF','Official Knesset final enactment scan; personally inspected PDF20,21,22,23,25 (printed187,188,189,190,192): sections68,69,75,81,85 selected limbs. Not all amendments or commencement provisions certified.'],
 ['amendment37','amendment37.pdf','חוק לתיקון פקודת מס הכנסה (מס׳ 37), תש״ם–1980; ספר החוקים958, 31 January1980','https://fs.knesset.gov.il//9/law/9_lsr_208783.PDF','Official Knesset final enactment scan; personally inspected PDF4–6 (printed55–57): section16 and section26 special application list. PDF1 title/publication metadata read by text extraction.'],
 ['govReadingCopy','ordinance-gov-secondary.pdf','פקודת מס הכנסה [נוסח חדש] — official-hosted reading copy, non-layered PDF','https://www.gov.il/BlobFolder/legalinfo/law_pkudat_mas_hachnasa/he/LegalInformation_kesher_%D7%A4%D7%A7%D7%95%D7%93%D7%AA%20%D7%9E%D7%A1%20%D7%94%D7%9B%D7%A0%D7%A1%D7%94%20%5B%D7%A0%D7%95%D7%A1%D7%97%20%D7%97%D7%93%D7%A9%5D%20-%20%D7%9C%D7%90%20%D7%9E%D7%A8%D7%95%D7%91%D7%93.pdf','Secondary consolidation hosted by gov.il, not final enactment or complete current-law proof. Personally inspected PDF237,245,250 only. Its186 judicial-qualification tail also differs from structured snapshot.'],
 ['bill37Locator','bill37-document-locator.xml','Official Knesset bill147808 document index','https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_DocumentBill?$filter=BillID%20eq%20147808','Locator only: used final-law PDF link; no substantive legislative proposition from XML.'],
 ['originalLocator','ordinance1961-documents.xml','Official Knesset Law2001896 document index','https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_DocumentLaw?$filter=LawID%20eq%202001896','Locator only: identifies new-version final PDF and two errata PDFs.'],
 ['bindingLocator','ordinance-bindings.xml','Official Knesset IsraelLaw2000944 law binding index','https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_IsraelLawBinding?$filter=IsraelLawID%20eq%202000944','Locator only: links ordinance identity to Law2001896.'],
 ['identityLocator','ordinance-primary-metadata.xml','Official Knesset IsraelLaw2000944 identity metadata','https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_IsraelLaw(2000944)','Locator only; publication-date metadata25April1961, not substantive proof or current-law completeness certificate.']
 ];
const sources=definitions.map(([id,file,title,url,readScope])=>({id,title,url,...fileRecord(base+file),capture:`Downloaded 2026-11-07 from the stated official-hosted URL; retained original bytes.`,readScope}));
const refundChecked='2026-11-14';
const refundSources=[
 ['amendment21',base+'amendment21.pdf','Final Amendment 21 · Gazette 756','https://fs.knesset.gov.il/8/law/8_lsr_208770.PDF','PDF 6, printed 47. Sections 26 and 27 distinguish the original return-based refund and the six-year condition under §160(a).'],
 ['amendment32','research/legal-resolution-historical/amendment32.pdf','Final Amendment 32 · Gazette 910','https://fs.knesset.gov.il/9/law/9_lsr_208778.pdf','PDF 11 and 13, printed 226 and 228. Amendment §40 changes §159א(a), (b) and former (d). Section 56(b) applies §40 from tax year 1977.'],
 ['amendment59',base+'amendment59.pdf','Final Amendment 59 · Gazette 1107','https://fs.knesset.gov.il/10/law/10_lsr_210165.pdf','PDF 4 and 7, printed 59 and 62. Sections 10 and 18(ח) establish the redesignation and tax-year application.'],
 ['amendment59errata',base+'amendment59-errata.pdf','Amendment 59 correction · Gazette 1118','https://fs.knesset.gov.il/10/law/10_lsr_ec_317439.pdf','PDF 1, printed 147. Corrects §18(י)(4)–(5), leaving the refund application in §18(ח) intact.'],
 ['amendment71',base+'amendment71.pdf','Final Amendment 71 · Gazette 1197','https://fs.knesset.gov.il/11/law/11_lsr_210522.pdf','PDF 2–3, printed 3–4. Section 13 replaces §159א(a), the definition of indexation and interest.'],
 ['amendment72',base+'amendment72.pdf','Final Amendment 72 · Gazette 1212','https://fs.knesset.gov.il/11/law/11_lsr_210568.pdf','PDF 3, printed 91. Section 14 deletes the ending of §159א(a).'],
 ['amendment114',base+'amendment114.pdf','Final Amendment 114 · Gazette 1630','https://fs.knesset.gov.il/14/law/14_lsr_211438.PDF','PDF 1–2, printed 188–189. Sections 5, 6 and 10(ג)–(ד) establish separate refund amendments and application rules.'],
];
sources.push(...refundSources.map(([id,file,title,url,readScope])=>({id,title,url,...fileRecord(file),capture:'Retained original Gazette PDF. Selected page images inspected on '+refundChecked+'.',readScope})));
sources.push({
 id:'offences-original',title:'Original 1961 Income Tax Ordinance · §220',
 url:'https://fs.knesset.gov.il/4/law/4_lsr_vn_525693.PDF',...fileRecord(base+'ordinance1961.pdf'),
 capture:'Retained original. PDF 46 visually checked on '+refundChecked+'.',
 readScope:'Printed page 165, §220(2). The original printed spelling is אמרה.',
},{
 id:'offences-btl',title:'National Insurance-hosted consolidation · §220',
 url:'https://www.btl.gov.il/Laws1/00_0103_000000.pdf',...fileRecord('dist/legal/income-tax-ordinance-btl.pdf'),
 capture:'Retained consolidation used for the original comparison.',
 readScope:'PDF 158, §220(2). The recorded spelling is אימרה.',
});
sources.push({
 id:'refund-hold-gazette',title:'Gazette 1892 · insertion of §160א',
 url:'https://www.gov.il/BlobFolder/legalinfo/standards_law/he/laws_standards-law_law1892.pdf',
 ...fileRecord('dist/legal/evidence/gazette-1892.pdf'),capture:'Retained Gazette. PDF 39 and 45 visually inspected.',
 readScope:'Printed 423 and 429. Section 32(19) inserts the staged refund hold. Section 40(a) supplies chapter commencement.',
},{
 id:'refund-hold-instruction',title:'Tax Authority Instruction 13/2004 · refund holds',
 url:'https://www.gov.il/BlobFolder/policy/income-tax-inst-13-2004/he/Policy_IncomeTaxInst_hor13-2004.pdf',
 ...fileRecord(base+'refund-hold-instruction.pdf'),capture:'Unchanged official PDF. All four pages visually inspected.',
 readScope:'Sections 2–3 and annex examples A–C. The summary in §3.5 differs from the enacted initial formula and the instruction’s own §2.',
});
const rateSources=[
 ['rate-teva',base+'rate-teva.pdf','Jerusalem District Court · Teva v. Tax Authority, 5664-02-11','https://www.capitax.co.il/Attachments/5664-02-11.pdf','PDF 9–12, especially paragraph 22. The court reads the CPI difference under §§1 and 159א as capable of being negative.'],
 ['rate-nahum',base+'rate-nahum.pdf','Supreme Court · Rishon LeZion v. Nahum, 6878/17','https://www.gov.il/BlobFolder/legalinfo/law6878-17/he/LegalInformation_kesher_6878-17.pdf','PDF 13, paragraph 32 continuation. The municipal-tax judgment cites Teva as an example of accounting for a fall in the index.'],
 ['rate-5201',base+'rate-gazette-5201.pdf','Tax interest order · Gazette 5201','https://olaw.org.il/takanot/takanot-5201.pdf','PDF 3, printed 1107. Sets 8% per year from 1 July 1989.'],
 ['rate-5342',base+'rate-gazette-5342.pdf','Tax interest order amendment · Gazette 5342','https://olaw.org.il/takanot/takanot-5342.pdf','PDF 2, printed 744. Replaces 8% with 6% from 1 March 1991.'],
 ['rate-5547',base+'rate-gazette-5547.pdf','Tax interest order amendment · Gazette 5547','https://olaw.org.il/takanot/takanot-5547.pdf','PDF 2, printed 2. Replaces 6% with 4% from 15 June 1993.'],
 ['rate-guide-2025','research/procedure/annual-guide-2025.pdf','Tax Authority 2025 individual guide · interest and indexation','https://www.gov.il/BlobFolder/generalpage/income-tax-guide-knowyourright/he/Guides_IncomeTax_da-2025.pdf','PDF 121, printed 119. Describes 4% annual interest on the amount after CPI adjustment in the tax-payment discussion.'],
];
sources.push(...rateSources.map(([id,file,title,url,readScope])=>({id,title,url,...fileRecord(file),capture:'Retained source PDF. Selected page visually inspected on '+refundChecked+'.',readScope})));
const refundProof=/^(?:amendment(?:21|59|71|72|114)-|refund-amendment32-|offences-ordinance1961-|refund-hold-|rate-)/;
const renderedProofs=fs.readdirSync(dir).filter(n=>n.endsWith('.png')).sort().map(n=>({...fileRecord(base+n),capture:'Locally rendered by pdftoppm from retained PDF. Selected page image inspected on '+(refundProof.test(n)?refundChecked:checked)+'.'}));
const captured=JSON.parse(fs.readFileSync(path.resolve(root,'dist/legal/ordinance.json'),'utf8'));
const findings=[
 {number:'160',question:'Is the BTL-only paragraph labelled160(d) established as an operative subsection, or a duplicated159A debt rule?',result:'not-established',conclusion:'No final amendment establishing160(d) was located in this bounded review. The original1961 section160 ends(c). Amendment22 section68 placed the erroneous-refund debt rule under159A(e), while section69 amended only160(a). The gov.il reading copy also ends160(c). These are evidence against treating the BTL-only paragraph as established160(d), but do not prove that no later enactment added it.',basis:[{sourceId:'original1961',pdfPages:[36],reference:'Original section160, printed155',finding:'Subsections(a)–(c), immediately followed by PartX; no(d) in this original version.'},{sourceId:'amendment22',pdfPages:[20,21,25],reference:'Sections68,69;85(טז), printed187–188,192',finding:'Replaced159A includes debt rule in(e);160amendment is to(a). Section85(טז) applies68 to1974-and-later returns with transitional timing/interest exceptions.'},{sourceId:'govReadingCopy',pdfPages:[237],reference:'Secondary reading copy160',finding:'Ends(c), then160A. Secondary corroboration only.'}],remaining:['Locate every subsequent final amendment affecting159A and160 and their application provisions.','Establish provenance and amendment authority, if any, for the BTL-only160(d).','Do not certify absence of160(d) through2026 from selected earlier enactments.'],temporalLimits:['Original1961 and selected1975 enactment are historical evidence, not a complete2026 chain.','The debt rule was159A(e) in1975; later lettering to(d) has not been independently traced here.'],productImplication:'Keep160(d) unresolved; do not add an operative subsection or present the duplication hypothesis as proven. Preserve old copy-comparison difference.'},
 {number:'186',question:'Does final primary text support the advance-payment extension limb missing from the BTL comparison?',result:'supported',conclusion:'Yes, narrowly: original1961 section186 expressly covers extending advance-payment dates under the cited סימן א׳, in addition to assessed tax. Amendment22 section75 changes the9% interest tail to the159A(a) linkage/interest reference and does not delete that advance limb. This supports the historical limb omitted from the BTL copy; it is not a complete current-text certificate.',basis:[{sourceId:'original1961',pdfPages:[40],reference:'Section186, printed159',finding:'Expressly says או את המועדים לתשלום המקדמה, כולה או מקצתה, לפי סימן א׳, before the period/interest terms.'},{sourceId:'amendment22',pdfPages:[22,25],reference:'Sections75 and85(כ), printed189,192',finding:'Section75 replaces9%-per-year wording with linkage/interest defined159A(a). Section85(כ) applies75 to periods from1January1976 with saving for earlier postponed sums where all postponement conditions were fulfilled.'},{sourceId:'govReadingCopy',pdfPages:[245],reference:'Secondary186 reading copy',finding:'Includes advance limb; also has judicial-qualification tail absent from captured structured text, so exact full current wording remains unresolved.'}],remaining:['Trace every subsequent final amendment and applicability rule affecting186 and the cross-referenced159A(a) definition.','Resolve additional judicial-qualification-tail difference in official-hosted secondary reading copy.','Establish general commencement/application of original1961 text if relying on a historical calculation.'],temporalLimits:['Support is for expressly enacted historical advance limb and selected1975 replacement, not all operative2026 terms.','1976 application saving must accompany any claim about the1975 interest substitution.'],productImplication:'Record primary support for the advance limb without silently rewriting the captured law or marking186 fully resolved.'},
 {number:'192',question:'Which restriction references did final Amendment37 append:186/187/190 or186/188/190?',result:'supported',conclusion:'Final Amendment37 section16 appends the restriction with186,187and190. This directly supports187 in that1980 appended restriction, matching the BTL side of the reported conflict. The captured restriction referring188 is not supported by this final amendment. Subsequent complete amendment-chain verification remains open.',basis:[{sourceId:'amendment37',pdfPages:[4,5,6],reference:'Section16, printed55; section26, printed56–57',finding:'Section16 expressly appends a proviso naming186,187and190. Selected special-application list in26 has no section16-specific entry.'},{sourceId:'original1961',pdfPages:[41],reference:'Original192, printed160',finding:'Original power clause predates the1980 appended restriction; do not confuse power-clause references with restriction references.'},{sourceId:'errata1961',pdfPages:[1],reference:'SH330,31May1961,p122',finding:'Corrects original192power references188→187 and189→188. Does not address the restriction added1980.'},{sourceId:'govReadingCopy',pdfPages:[250],reference:'Secondary192 reading copy',finding:'Restriction also reads186,187and190; corroboration only.'}],remaining:['Trace subsequent final amendments to192, including1980Amendment38 and later reference/power changes, before certifying full current text.','Determine general commencement/default-law effect for section16; selected26list alone does not establish the default rule.'],temporalLimits:['Direct final-enactment support is1980section16 wording only.','No claim that1980wording necessarily remained unchanged through2026 without complete later chain.'],productImplication:'Record that primary1980 enactment supports187 in the restriction. Preserve old comparison difference and flag captured188 for editorial review.'}
 ];
const refundDiscrepancy=findings.find(f=>f.number==='160');
refundDiscrepancy.checked=refundChecked;
refundDiscrepancy.conclusion='The reviewed enactments place the erroneous-refund rule in §159א, first as subsection (e) in 1975 and then expressly redesignated as (d) in 1984. The original §160 and the government-hosted reading copy end at (c). The identified 1975 and 1997 changes to §160 revise its heading or subsection (a). The legal basis for the extra paragraph in the BTL copy remains unverified.';
refundDiscrepancy.basis.push(
 {sourceId:'amendment21',pdfPages:[6],reference:'Amendment 21 §§26–27',finding:'Adds the original §159א and amends the §160 heading and subsection (a), including the six-year condition.'},
 {sourceId:'amendment59',pdfPages:[4,7],reference:'Amendment 59 §§10 and 18(ח)',finding:'Repeals former §159א(d) and redesignates the existing erroneous-refund rule from (e) to (d). The changes apply to returns or payments for tax year 1983 onward.'},
 {sourceId:'amendment114',pdfPages:[2],reference:'Amendment 114 §§6 and 10(ד)',finding:'Replaces the interest and indexation wording in §160(a) for refunds payable after the law’s publication.'},
);
refundDiscrepancy.temporalLimits=['The consulted final texts establish the stated historical changes. The BTL wording alone leaves any separate §160(d) enactment unverified.'];
refundDiscrepancy.remaining=['Establish provenance and amendment authority, if any, for the BTL-only §160(d).','For a repayment demand, confirm the cited legal basis, notice and applicable procedure.'];
refundDiscrepancy.productImplication='Explain §159א(d) from its enacted history and keep the §160 copy discrepancy visible.';
findings.push({
 number:'159א',checked:refundChecked,question:'When did the erroneous-refund rule become §159א(d)?',result:'supported',
 conclusion:'Amendment 22 put the rule in §159א(e). Amendment 59 §10(2) abolished the former (d) and redesignated (e) as (d), with application to 1983 and later tax-year returns or payments under §18(ח).',
 basis:[
  {sourceId:'amendment22',pdfPages:[20,21,25],reference:'Amendment 22 §§68 and 85(טז)',finding:'The 1975 replacement places the rule for erroneously paid principal in §159א(e), subject to the return-year transition.'},
  {sourceId:'amendment32',pdfPages:[11,13],reference:'Amendment 32 §§40 and 56(b)',finding:'The ordinary period changes from 60 to 90 days. The amendment also changes the CPI definition and trims the former (d) interest provision.'},
  {sourceId:'amendment59',pdfPages:[4,7],reference:'Amendment 59 §§10 and 18(ח)',finding:'The erroneous-refund provision becomes subsection (d). The amendment also changes the period under subsection (c).'},
  {sourceId:'amendment59errata',pdfPages:[1],reference:'Gazette 1118 correction',finding:'Corrects references in §18(י)(4)–(5). Section 18(ח) supplies the refund application rule.'},
  {sourceId:'amendment71',pdfPages:[2,3],reference:'Amendment 71 §13',finding:'Replaces the interest and indexation definition in §159א(a).'},
  {sourceId:'amendment72',pdfPages:[3],reference:'Amendment 72 §14',finding:'Deletes the ending of §159א(a).'},
  {sourceId:'amendment114',pdfPages:[2],reference:'Amendment 114 §§5 and 10(ג)',finding:'Introduces the later-of timing in (b) and the outstanding-return rule in (b1) for refunds for tax year 1996 onward.'},
 ],
 temporalLimits:['Historical interest terms and application rules depend on the version and tax year.'],
 remaining:['Verify current rate instruments and any additional rules that apply to the actual refund and payment dates.'],
});
findings.push({
 number:'220',checked:refundChecked,question:'How did the original Ordinance spell the word for a statement in §220(2)?',result:'supported',
 conclusion:'The original 1961 enactment prints אמרה, as does the captured reading copy. The BTL consolidation prints אימרה. Both versions refer to a false statement or entry in a return in this clause.',
 basis:[
  {sourceId:'offences-original',pdfPages:[46],reference:'Original §220(2), printed 165',finding:'The enacted text spells the word אמרה.'},
  {sourceId:'offences-btl',pdfPages:[158],reference:'Retained §220(2)',finding:'The consolidation spells the same word אימרה.'},
 ],
 temporalLimits:['The original spelling establishes the 1961 text.'],
 remaining:['Trace later amendments for any substantive change in the offence, and check how the provision applies to actual facts.'],
});
findings.push({
 number:'160א',checked:refundChecked,question:'Which amount limits apply at each refund-hold stage?',result:'supported',
 conclusion:'The initial cap is the lower of half the refund or the full amount in dispute. The Tax Authority’s examples illustrate half the additional tax after a qualifying assessment and a continued hold after a qualifying decision capped by both the previously held amount and the additional tax in the decision.',
 basis:[
  {sourceId:'refund-hold-gazette',pdfPages:[39,45],reference:'Gazette 1892 §§32(19) and 40(a)',finding:'The original Act sets the initial and later caps and timing conditions, with chapter commencement on 1 July 2003. The rendered Gazette reads §152 in subsection (c).'},
  {sourceId:'refund-hold-instruction',pdfPages:[1,2],reference:'Instruction 13/2004 §§2 and 3',finding:'Section 2 follows the Gazette’s use of the full disputed amount. Section 3.5 instead refers to half the disputed amount. The worksheet uses the enacted initial cap.'},
  {sourceId:'refund-hold-instruction',pdfPages:[3,4],reference:'Annex examples A–C',finding:'Examples show assessment-stage caps of ₪75,000 and ₪180,000, and continued holds of ₪75,000, ₪60,000 and ₪180,000 in the three decision cases.'},
 ],
 temporalLimits:['The examples illustrate the Tax Authority’s 2004 instruction. The instrument does not establish the dates or notices in an individual matter.'],
 remaining:['Verify the assessment history, disputed or additional tax amount, and any applicable court order or collection date for the case.'],
});
findings.push({
 number:'159א',checked:refundChecked,question:'Which Gazette order establishes the 4% annual interest rate?',result:'supported',
 conclusion:'The 1989 order set the annual rate at 8%. The 1991 amendment lowered it to 6%, and the 1993 amendment lowered it to 4% from 15 June 1993. The Tax Authority’s 2025 guide confirms 4% annual interest on the amount after CPI adjustment in its tax-payment guidance.',
 basis:[
  {sourceId:'rate-5201',pdfPages:[3],reference:'Original order §§1–2',finding:'Sets 8% per year under the authority of §159א and the listed parallel tax laws from 1 July 1989.'},
  {sourceId:'rate-5342',pdfPages:[2],reference:'1991 amendment §§1–2',finding:'Replaces 8% with 6% from 1 March 1991.'},
  {sourceId:'rate-5547',pdfPages:[2],reference:'1993 amendment §§1–2',finding:'Replaces 6% with 4% from 15 June 1993. The Gazette publication date is 23 September 1993.'},
  {sourceId:'rate-guide-2025',pdfPages:[121],reference:'Individual guide, chapter H, printed page 119',finding:'Describes the 4% annual rate on the CPI-adjusted amount in the discussion of tax payable and explains the separate late-payment penalty.'},
 ],
 temporalLimits:['These are the order’s stated commencement dates. The tax-year and period may differ from the Gazette publication date.'],
 remaining:['Verify the CPI reference points, period, relief and any special rule or newer instrument for the amount at issue.'],
});
findings.push({
 number:'159א',checked:refundChecked,question:'Can a fall in CPI reduce the indexed principal in a refund illustration?',result:'supported',
 conclusion:'Paragraph 22 of the Teva income-tax refund judgment reads the index difference under §§1 and 159א as capable of being positive or negative. The Supreme Court later cited this reasoning when deciding indexation under the separate municipal-tax statute.',
 basis:[
  {sourceId:'rate-teva',pdfPages:[12],reference:'Teva, paragraph 22',finding:'The difference between the starting and ending index can be negative and must be included when calculating the rate of change.'},
  {sourceId:'rate-nahum',pdfPages:[13],reference:'Nahum, paragraph 32',finding:'The municipal-tax judgment expressly cites paragraph 22 of Teva in its survey of indexation decisions.'},
 ],
 temporalLimits:['Teva concerns the refund dispute before the District Court. Nahum concerns municipal tax.'],
 remaining:['Verify the index reference values, assessment terms, calculation convention and applicable authorities in the actual refund.'],
});
const boundFindings=findings.map(f=>{const entry=captured.entries.find(e=>e.number===f.number);if(!entry)throw Error('Missing '+f.number);return {id:entry.id,...f,checked:f.checked||checked,sources:[...new Set(f.basis.map(b=>b.sourceId))],capturedTextSha256:hash(entry.text),snapshotHtmlSha256:hash(entry.html)}});
for(const f of boundFindings)for(const s of f.sources)if(!sources.some(x=>x.id===s))throw Error('Missing source '+s);
fs.writeFileSync(path.join(dir,'sources.json'),JSON.stringify({checked:refundChecked,scope:'Selected final enactments and rendered proofs; no complete current-law certificate.',sources,renderedProofs},null,2)+'\n');
fs.writeFileSync(path.join(dir,'findings.json'),JSON.stringify({checked:refundChecked,scope:'Selected primary-source follow-up for §§159א, 160, 160א, 186, 192 and 220. Comprehensive review remains pending.',findings:boundFindings},null,2)+'\n');
console.log(`Built ${findings.length} bounded findings, ${sources.length} retained sources and ${renderedProofs.length} proof hashes.`);
