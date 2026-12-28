const stages={
 assessment:{title:'Assessment while income is held',provisions:'Paragraphs 1–6',records:[['Custody and ownership','The applicable law or order, the custodian’s appointment, and the owner named in the assessment.'],['Income and relief','Blocked and nonblocked sources, assessment amounts and the evidence for any claimed relief.'],['Tax demand and funds held','Actual demand, funds available and posted payments. A demand may include tax under challenge.']]},
 release:{title:'An actual release or transfer',provisions:'Paragraphs 7–8',records:[['Release record','What the custodian released, to whom, and whether the full amount was released.'],['Credited tax and relief','The assessment, tax actually paid and relief on the specific income. Paragraph 7 addresses who is treated as receiving the income, paying the tax and receiving the relief.'],['Unpaid assessed tax','Identify the portion the custodian cannot pay and any decision naming the person liable. Paragraph 8 addresses those conditions separately from the release.']]},
 challenge:{title:'Timing, ownership or income not yet paid',provisions:'Paragraphs 9–12',records:[['Applicable cutoff','Look for the actual date set by the Minister under paragraph 9.'],['Ownership evidence','For the specified assessments, gather evidence that can confirm or rebut the paragraph 10 presumption.'],['Accrued income','Identify the source, the year it accrued, the amount available for payment and the records relevant to paragraph 11.']]},
};

export function mountBlockedIncome(root){
 const panel=document.createElement('section');
 panel.id='rightsBlockedIncome';
 panel.className='finance-box';
 panel.hidden=true;
 panel.innerHTML=`<h4 id="rightsBlockedIncomeTitle" tabindex="-1">Find the records for statutory blocked income</h4>
 <p>Use this guide where the law identified under §242 applies. Start with the custody or assessment record and leave personal details in your official file.</p>
 <label>Which event are you reviewing?<select>${Object.entries(stages).map(([id,v])=>`<option value="${id}">${v.title}</option>`).join('')}</select></label>
 <div class="finance-output"></div><p class="field-help" role="status"></p>
 <div class="inline-actions"><a href="#ordinance/${encodeURIComponent('תוספת_2')}">Read the Second Schedule</a><a href="./legal/evidence/followup-procedure-original1961.pdf#page=49">Read the original enactment</a></div>`;
 root.querySelector('.finance-body').append(panel);
 const select=panel.querySelector('select'), results=panel.querySelector('.finance-output'), status=panel.querySelector('[role="status"]');
 const render=()=>{
  const stage=stages[select.value];
  results.innerHTML=`<h4>${stage.provisions}</h4>${stage.records.map(([label,text])=>`<label class="check"><input type="checkbox"><span><strong>${label}</strong><br>${text}</span></label>`).join('')}`;
  status.textContent='0 of 3 record groups located';
 };
 select.addEventListener('change',render);
 results.addEventListener('change',()=>{status.textContent=results.querySelectorAll('input:checked').length+' of 3 record groups located';});
 render();
}
