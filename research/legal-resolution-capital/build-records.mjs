import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../../',import.meta.url),folder='research/legal-resolution-capital/',read=p=>readFile(new URL(p,root)),hash=b=>createHash('sha256').update(b).digest('hex');
const law=JSON.parse(await read('dist/legal/ordinance.json'));
const originals={
 '100ג':{pages:[4,5],title:'Securities sales without the securities-return route',body:'The original100C imposed the specified10% charge on taxable capital gain when the100B(a)notice was not given or was withdrawn under100B(f). It contained selling-price/original-cost/indexing definitions, a no-negative-offset rule and eleven exceptions. This is historical original wording, not a new current calculation.'},
 '100ד':{pages:[6,7],title:'Mutual-fund unit redemption/sale without the securities-return route',body:'The original100D imposed the specified15% charge in the stated no100Bnotice/withdrawal case. It contained unit-price, protected/unprotected-investment and accumulated-profit definitions, no-negative-offset rule, four exceptions and delegated calculation rules. This is historical original wording, not a current fund-tax route.'},
 '100ה':{pages:[7],title:'Special securities-sale provisions',body:'The original100E addressed shared ownership, spouse/minor-child aggregation and delegated original-cost/acquisition-date rules, with security including a fund unit. These are the1994enacted historical provisions, not present qualification or allocation instructions.'}
};
const findings=Object.entries(originals).map(([number,original])=>{
 const e=law.entries.find(e=>e.number===number);
 return {id:e.id,number,checked:'2026-11-07',result:'supported',question:'Can the historical repeal marker be corroborated by actual final enactment evidence despite omission from the retained consolidated reference?',conclusion:'Yes, for this selected historical disposition: final Amendment100section8inserted the numbered provision; final Amendment102section5expressly repealed the inclusive100A–100Erange, including this provision. Final102section12sets1January1995commencement, while section11separately repeals100section14(b)–(d).',summary:'Selected original insertion and express repeal now have direct official primary-publication evidence. The old retained-consolidation comparison remains inconclusive because that copy still does not print this slot.',scope:'Selected1994insertion/1995repeal and application clauses only; not complete current-law or historical tax certification.',sources:['amendment100','amendment102','structured-snapshot','ordinance-official'],sourceIds:['amendment100','amendment102','structured-snapshot','ordinance-official'],pdfPages:{amendment100:[2,...original.pages,8,9],amendment102:[1,2,3],ordinanceOfficial:[99]},basis:[
 {sourceId:'amendment100',pdfPages:[2],reference:'Final Amendment100section8',finding:'The printed section8heading and inserted100Aopening identify the100A–100Erange. The individually printed target is then found on its actual continuation pages.'},
 {sourceId:'amendment100',pdfPages:original.pages,reference:'Original '+number+' body',finding:original.body},
 {sourceId:'amendment100',pdfPages:[8,9],reference:'Final Amendment100section14(a)–(d)',finding:'Section14(a)applies the law to specified listing/sales on or after1January1995. The following transitional bases/elections/industrial-share provisions in(b)–(d)are separately printed, rather than presumed applicable today.'},
 {sourceId:'amendment102',pdfPages:[2],reference:'Final Amendment102section5',finding:'The final Act expressly states that100Athrough100Eare repealed. This is an inclusive printed range, not an inference from an absent modern number.'},
 {sourceId:'amendment102',pdfPages:[3],reference:'Final Amendment102sections11–12',finding:'Section11repeals final100section14(b)–(d); section12commences the1995Act on1January1995. This retroactive application must not be confused with its17March1995Gazette publication.'},
 {sourceId:'ordinance-official',pdfPages:[99],reference:'Retained current reference boundary',finding:'Freshly rendered page99still prints100Brepealed followed by101, without individual100C/100D/100Eslots or a covering range. Its absence remains a distinct consolidation-comparison gap.'}
 ],temporalLimits:['Final100was published in Gazette1490on2December1994, target original text printed25–28; section14(a)specifies1January1995application for the named events.','Final102was published in Gazette1508on17March1995; its section12commences1January1995. No conclusion about a real historic assessment, repayment, reliance, saved right or procedural consequence is made from these clauses alone.'],remaining:['Complete subsequent amendment/history scan, judgments, savings, procedural consequences and any actual historical taxpayer facts remain pending.','This evidence does not remove the original absence-based copy-comparison outcome, reconstruct a full historical tax calculation or certify that no later legislation ever reused a section number.','Comprehensive legal, effective-date and subordinate-instrument review remains pending.'],capturedTextSha256:hash(e.text),snapshotHtmlSha256:hash(e.html),comprehensiveLegalReview:'pending',comprehensiveEffectiveDateReview:'pending',comprehensiveRegulationsReview:'pending',originalTitle:original.title};
});
const election=law.entries.find(entry=>entry.number==='100ב');
findings.push({
 id:election.id,number:election.number,checked:'2026-11-14',result:'supported',
 question:'How did the former annual securities reporting election work, and when was it repealed?',
 conclusion:'Amendment 100 originally combined securities gains and losses in an annual report following an election. Positive net gains were taxed at 20%, and the text allowed limited forward use of net losses. Amendment 102 repealed the rule with effect from 1 January 1995.',
 scope:'Original election, annual report, and repeal. Historical assessment and transitional consequences require separate review.',
 sources:['amendment100','amendment102','ordinance-official'],
 basis:[
  {sourceId:'amendment100',pdfPages:[3,4],reference:'Gazette 1490, former §100ב(a)–(h)',finding:'Existing holders gave notice before the tax year. A new holder had 30 days from first holding securities during the tax year. Annual positive net securities income was taxed at 20%. A loss could offset gains in successive later years while the election continued, with further use barred after a year under §100ג or §100ד. The report followed the §131 return deadline.'},
  {sourceId:'amendment100',pdfPages:[8],reference:'Gazette 1490, Amendment 100 §14(a)',finding:'The original application date for the specified exchange listings and sales was 1 January 1995.'},
  {sourceId:'amendment102',pdfPages:[2,3],reference:'Gazette 1508, Amendment 102 §§5, 11, 12',finding:'The repeal covered §§100א–100ה. It took effect on 1 January 1995, and §11 separately repealed the earlier transitional provisions.'},
  {sourceId:'ordinance-official',pdfPages:[99],reference:'Consolidated reference, PDF 99',finding:'The retained reference prints the repeal marker for §100ב.'}
 ],
 temporalLimits:['Amendment 102 was published on 17 March 1995 with effect from 1 January 1995.'],
 remaining:['Confirm the complete law and facts for any historical assessment or transitional claim.'],
 capturedTextSha256:hash(election.text),snapshotHtmlSha256:hash(election.html)
});
const exitTax=law.entries.find(entry=>entry.number==='100א');
findings.push({
 id:exitTax.id,number:exitTax.number,checked:'2026-11-14',result:'supported',
 question:'Why does the 1994 Gazette use the current exit-tax section number for securities definitions?',
 conclusion:'Amendment 100 inserted a securities definitions section under §100א. Amendment 102 repealed it with effect from 1 January 1995. Amendment 132 later used the same number for the exit-tax provision.',
 scope:'Selected enactments distinguish the two uses of the same section number.',
 sources:['amendment100','amendment102','amendment132-exit'],
 basis:[
  {sourceId:'amendment100',pdfPages:[2,3],reference:'Gazette 1490, Amendment 100 §8',finding:'The former §100א defined securities, licensed exchanges, fund units, sale dates, and what counted as a sale for §§100ב–100ה. The definitions included a spousal-sale exclusion and specified treatment for transfers between custody accounts.'},
  {sourceId:'amendment102',pdfPages:[2,3],reference:'Gazette 1508, Amendment 102 §§5 and 12',finding:'Section 5 repealed the entire original §§100א–100ה block. Section 12 set commencement on 1 January 1995.'},
  {sourceId:'amendment132-exit',pdfPages:[25,52],reference:'Gazette 1863, Amendment 132 §§36 and 89(a)',finding:'Section 36 inserted the exit-tax rule. Section 89(a) sets general commencement on 1 January 2003 and general application to income arising from tax year 2003, subject to express exceptions.'}
 ],
 temporalLimits:['The January 1995 repeal relates to the former securities definitions. The exit-tax provision was enacted in 2002 under the same section number.'],
 remaining:['Verify subsequent amendments and the applicable residence, disposal, treaty and transition rules for an actual exit-tax case.'],
 capturedTextSha256:hash(exitTax.text),snapshotHtmlSha256:hash(exitTax.html)
});
const target=law.entries.filter(e=>['100א','100ב','100ג','100ד','100ה'].includes(e.number));
if(target.length!==findings.length||target.some(e=>!findings.some(f=>f.id===e.id)))throw Error('Capital resolution targets differ');
const sources=[];async function source(id,title,path,url,readScope,capture){const b=await read(path);sources.push({id,title,path,url,bytes:b.length,sha256:hash(b),readScope,capture});}
await source('amendment100','Final Income Tax Amendment100 · Gazette1490,2December1994','research/legal-resolution-capital/amendment100.pdf','https://fs.knesset.gov.il/13/law/13_lsr_211078.PDF','PDF pages 1–9 reviewed for selected provisions. Section 8 inserts the original §§100א–100ה block. The §100ב–100ה text is on PDF pages 3–7 and section 14 application and transition is on pages 8–9. Pages 10–11 are outside this review.','Fresh direct official Knesset binary download7November2026. Web-reader open could not fetch the URL, but Invoke-WebRequestsucceeded; binary verified as an11-page Gazette scan. Official URL located through indexed final-Act search, not invented.');
await source('amendment102','Final Income Tax Amendment102 · Gazette1508,17March1995','research/legal-resolution-capital/amendment102.pdf','https://fs.knesset.gov.il/13/law/13_lsr_216379.pdf','All three actual PDFpages freshly rendered and visually read for the complete12-section Amendment102body, particularly section5range repeal and11–12transition repeal/commencement. Other Acts sharingPDF1/3are boundary context, not claimed fully reviewed.','Fresh direct official Knesset binary download7November2026. Exact file link discovered via the third-party Knesset Tracker locator, then downloaded from the official host. Web-reader click returned cache miss; Invoke-WebRequestsucceeded. Binary verified as three-page Gazette scan.');
await source('structured-snapshot','Unofficial captured reading copy · revision3080806','dist/legal/ordinance.json','https://he.wikisource.org/w/index.php?title=%D7%A4%D7%A7%D7%95%D7%93%D7%AA_%D7%9E%D7%A1_%D7%94%D7%9B%D7%A0%D7%A1%D7%94&oldid=3080806','The four target entries retain their repeal markers. Individual hashes bind the exact captured text and HTML.','Retained snapshot reused unchanged; no new Wikisource capture.');
await source('ordinance-official','Retained official-hosted consolidation · current boundary check','dist/legal/income-tax-ordinance-btl.pdf','https://www.btl.gov.il/Laws1/00_0103_000000.pdf','ActualPDF99freshly rendered and visually checked for100Bto101boundary and absent100C–Eslots. Other text on page99was context rather than a new full100A1/101review.','Retained official original reused unchanged; this selected page check does not certify current-through-date completeness.');
const renderedProofs=[];for(const file of [...Array.from({length:9},(_,i)=>`act100-${String(i+1).padStart(2,'0')}.png`),...Array.from({length:3},(_,i)=>`act102-${i+1}.png`),'current-099.png']){const path=folder+file,b=await read(path);renderedProofs.push({path,bytes:b.length,sha256:hash(b)});}
await source('amendment101','Final Amendment 101 · Gazette 1497, 28 December 1994',folder+'amendment101.pdf','https://fs.knesset.gov.il/13/law/13_lsr_211073.PDF','PDF 1 and 3, printed 66 and 68. Title, publication and section 9 on §§3א and 48.','Official Knesset Gazette scan located through the publication record for bill 156875.');
await source('amendment101-register','Knesset National Legislation Database · law 2000690',folder+'amendment101-register.json','https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_IsraelLaw(2000690)?$format=json','The general validity date is 28 December 1994. Chapters II, V, VI and XII start on 4 May 1994.','Retained official Knesset API response. Gazette 1497 places the Income Tax Ordinance amendment in Chapter III.');
sources.at(-1).format='json';
await source('amendment132-exit','Amendment 132 · Gazette 1863','dist/legal/evidence/amendment-132.pdf','https://fs.knesset.gov.il/15/law/15_lsr_300605.pdf','PDF pages 25 and 52, printed pages 554 and 581. Sections 36 and 89(a) cover exit-tax insertion and general commencement.','Retained official Knesset Gazette scan.');
for(const file of ['amendment101-01.png','amendment101-03.png']){
 const path=folder+file,b=await read(path);
 renderedProofs.push({path,bytes:b.length,sha256:hash(b)});
}
await writeFile(new URL(folder+'findings.json',root),JSON.stringify({checked:'2026-11-14',scope:'Original §§100א–100ה, their repeal and later reuse of §100א. Original copy-comparison outcomes are retained.',findings},null,2)+'\n');
await writeFile(new URL(folder+'sources.json',root),JSON.stringify({checked:'2026-11-07',sources,renderedProofs,locatorOnly:[{url:'https://knesset-tracker.co.il/knesset/statute/2000944',use:'Final102official-file locator only; its reconstructed law text and amendment summaries were not used as primary proof.'}]},null,2)+'\n');
console.log({findings:findings.length,checks:findings.reduce((n,f)=>n+f.basis.length,0),proofs:renderedProofs.length});
