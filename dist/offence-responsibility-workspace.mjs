const branches={
 receipt:{
  section:'216',title:'A required receipt was omitted by an employee or agent · §216(7)',page:157,
  rule:'For the taxpayer’s stated defence, the provision requires evidence of both lack of knowledge and all reasonable steps to prevent the offence.',
  records:[['Receipt duty and omission','The applicable bookkeeping requirement, transaction and recording records.'],['Employee or agent','Who handled the transaction and in what capacity.'],['Lack of knowledge','The information that actually reached the taxpayer and when.'],['Preventive steps','The procedures, instructions and checks in place at the time.']],
 },
 officeholder:{
  section:'224א',title:'An entity offence and an officeholder · §224א',page:158,
  rule:'For a listed officeholder at the time of a covered entity offence, the statute gives two alternative defences. It refers to lack of knowledge or taking all reasonable measures to prevent the offence.',
  records:[['Entity offence and date','The actual allegation or decision and the provision it identifies.'],['Role at the time','Appointment records, duties, authority and the dates they applied.'],['Lack of knowledge','The information the officeholder actually received and when.'],['Preventive measures','The procedures, oversight and steps taken to prevent the alleged conduct.']],
 },
 preparer:{
  section:'224',title:'A preparer or appearing representative · §224',page:158,
  rule:'The section addresses assisting with a return, notice or document while knowing it includes false information, or appearing as a representative and knowingly giving false information. Its statutory reference is to §§215–217 and 220.',
  records:[['Actual role and act','The assistance or appearance and when it took place.'],['Information given','The relevant return, notice, document or statement and its sources.'],['Knowledge at the time','The records or communications indicating what information was available and when.']],
 },
};

export function mountOffenceResponsibility(root){
 const section=document.createElement('section');
 section.id='rightsOffenceResponsibility';
 section.className='finance-box';
 section.hidden=true;
 section.innerHTML=`<h4 id="rightsOffenceResponsibilityTitle">Compare the responsibility rules</h4>
 <p>Choose the situation described in the notice or case record. Mark only whether you located the records. Keep the underlying documents with the person authorised to review them.</p>
 <label>Situation<select>${Object.entries(branches).map(([id,branch])=>`<option value="${id}">${branch.title}</option>`).join('')}</select></label>
 <div class="finance-output" data-responsibility-branch></div>
 <p class="field-help" role="status"></p>`;
 root.querySelector('.finance-body').append(section);
 const select=section.querySelector('select');
 const branchPanel=section.querySelector('[data-responsibility-branch]');
 const status=section.querySelector('[role="status"]');
 const render=()=>{
  const branch=branches[select.value];
  branchPanel.innerHTML=`<p><strong>${branch.rule}</strong></p>
   ${branch.records.map(([title,detail])=>`<label class="check"><input type="checkbox"><span><strong>${title}</strong><br>${detail}</span></label>`).join('')}
   <div class="inline-actions"><a href="#ordinance/${encodeURIComponent('סעיף_'+branch.section)}">Read §${branch.section}</a><a href="./legal/income-tax-ordinance-btl.pdf#page=${branch.page}">Read the Ordinance PDF</a>${select.value==='officeholder'?'<a href="./legal/evidence/followup-procedure-officeholder-amendment3.pdf#page=2">Read the enacted officeholder rule</a>':''}</div>`;
  status.textContent='0 of '+branch.records.length+' record groups located';
 };
 select.addEventListener('change',render);
 branchPanel.addEventListener('change',()=>{
  status.textContent=branchPanel.querySelectorAll('input:checked').length+' of '+branches[select.value].records.length+' record groups located';
 });
 render();
}
