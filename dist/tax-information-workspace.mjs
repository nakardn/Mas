const ordinance='./legal/income-tax-ordinance-btl.pdf#page=159';
const spouseEnactment='./legal/evidence/followup-procedure-amendment71.pdf#page=3';
const publicationEnactment='./legal/evidence/followup-procedure-amendment37.pdf#page=5';
const personalArea='https://www.gov.il/he/service/personal_area_taxes';
const informationService='https://www.gov.il/he/service/request-for-information-freedom-of-information-law';
const branches={
 own:{title:'My own tax records',body:'Use the Tax Authority’s identified personal area or contact your assessing office about the specific record. Keep the requested tax year and document type ready.',links:[['Tax Authority personal area',personalArea]]},
 spouse:{title:'Records about a spouse',body:'Section 231(b) concerns details in the spouse’s §131 or §135 return and income determined by the assessing officer or a court, for the period when the spouses were married and living together.',links:[['Read the enacted spouse-disclosure rule',spouseEnactment]]},
 other:{title:'Someone else’s tax records',body:'Section 231 requires tax officials to keep income records confidential. Section 234 addresses giving or attempting to give protected information to an unauthorised recipient, as well as giving it outside the Ordinance’s purpose. The Tax Authority’s freedom-of-information service lists fiscal secrecy as a restriction. Identify the specific legal authority before requesting or sharing such a record.',links:[['Read the freedom-of-information service and restrictions',informationService]]},
 court:{title:'A demand for tax records in court',body:'Section 232 protects records and information obtained in the tax official’s role. Its exceptions concern what is needed to apply the Ordinance or prosecute or hear an income-tax offence. Keep the court demand, its legal basis and the specified purpose.',links:[['Read the court disclosure provision',ordinance]]},
 publication:{title:'A published list or public information request',body:'Section 228א permits a list of final §220 convictions from the preceding year, published in at least two daily newspapers. Section 233 separately permits a prescribed taxable-income list and sets out access and correction rules for an actual published list. Identify the publication and its authority before relying on it.',links:[['Read the conviction publication enactment',publicationEnactment],['Tax Authority freedom-of-information service',informationService]]},
};

export function mountTaxInformation(root){
 const section=document.createElement('section');
 section.id='rightsTaxInformation';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsTaxInformationTitle">Find the rule for an income-tax record</h4>
 <p>Use the kind of record and your relationship to it to find the relevant rule. Keep names, amounts and copies for the official channel.</p>
 <label>What are you looking for?<select>${Object.entries(branches).map(([id,v])=>`<option value="${id}">${v.title}</option>`).join('')}</select></label>
 <div class="finance-output" data-tax-information-result></div>
 <div class="inline-actions"><a href="${ordinance}">Read §§228א and 231–234 in the Ordinance</a></div>`;
 root.querySelector('.finance-body').append(section);
 const selector=section.querySelector('select');
 const result=section.querySelector('[data-tax-information-result]');
 const render=()=>{
  const branch=branches[selector.value];
  result.innerHTML=`<p>${branch.body}</p>${selector.value==='spouse'?`
   <label>Were you married and living together for the period covered by the record?<select data-spouse-period><option value="">Choose the period status</option><option value="yes">Both conditions applied throughout</option><option value="part">Both applied for part of the period</option><option value="no">The conditions were never both met</option><option value="unknown">I need to verify the dates</option></select></label>
   <p class="field-help" role="status">Check the period described by the requested record.</p>`:''}
   <div class="inline-actions">${branch.links.map(([title,url])=>`<a href="${url}">${title}</a>`).join('')}</div>`;
 };
 const messages={
  yes:'Identify the return details or determined income amount and take your request to the assessing office with the relevant dates.',
  part:'Identify the dates when both conditions applied. Ask the assessing office which details can be disclosed for that part of the period.',
  no:'The period you selected falls outside this spouse-disclosure rule. Check any other legal basis with the assessing office.',
  unknown:'Gather the marriage and shared-residence dates for the requested period.',
 };
 selector.addEventListener('change',render);
 result.addEventListener('change',event=>{
  if(event.target.matches('[data-spouse-period]'))result.querySelector('[role="status"]').textContent=messages[event.target.value]??'Check the period described by the requested record.';
 });
 render();
}
