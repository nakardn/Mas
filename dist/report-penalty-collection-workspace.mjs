const collectionRecords={
 charge:'Keep the original written charge notice, dispatch record, report type and full months claimed. Use the notice and amount checks above to review it.',
 demand:'Keep the original charge notice, collection demand, delivery evidence and any written decision or stay. Compare the amount in the demand with the tax-office account and payments credited.',
 attachment:'Keep the attachment notice and its reference, the original charge, the account statement and any third-party notice. Check which balance and statutory authority appear on the attachment.',
 account:'Ask the office for the underlying notices and a breakdown by penalty, credited payment and other account item. Verify which items concern the same charge.',
};

const additionsRecords={
 'old-reference':'Amendment 210 repealed §195ו from 1 January 2016. Ask for the period and legal basis of this item. A charge that accrued under an earlier version needs its own review.',
 other:'Ask for the provision, amount and period of the separate account item. Keep its basis distinct from collection of the original §195ב penalty.',
 unclear:'Ask for a dated breakdown before treating the entire account balance as the original penalty.',
};

export function renderReportPenaltyCollection(){
 const panel=document.createElement('details');
 panel.id='reportPenaltyCollectionPanel';
 panel.className='finance-sources';
 panel.innerHTML=`<summary>Check collection of a reporting penalty under §195ז</summary>
  <p>Section 195ז applies the Taxes (Collection) Ordinance to collection of the penalty. Amendment 210 removed the old late-addition wording from this section and repealed §195ו from 1 January 2016.</p>
  <div class="finance-two">
   <label>Which document do you have?<select name="record"><option value="">Choose the document</option><option value="charge">Original reporting penalty notice</option><option value="demand">Collection demand for an unpaid penalty</option><option value="attachment">Attachment or third-party collection notice</option><option value="account">Account balance without the underlying notices</option></select></label>
   <label>Does the account show a separate addition?<select name="addition"><option value="">Check the account</option><option value="old-reference">It cites former §195ו</option><option value="other">Another addition is listed</option><option value="unclear">The balance lacks a breakdown</option></select></label>
  </div>
  <div id="reportPenaltyCollectionResult" aria-live="polite"></div>
  <div class="inline-actions"><a href="legal/evidence/followup-exchange-gazette2511.pdf#page=24" target="_blank" rel="noopener">Read the 2016 changes in the Gazette ↗</a><a href="https://www.gov.il/he/service/scheduling-appointment-taxes" target="_blank" rel="noopener">Contact the issuing tax office ↗</a></div>`;

 const record=panel.querySelector('[name="record"]');
 const addition=panel.querySelector('[name="addition"]');
 const out=panel.querySelector('#reportPenaltyCollectionResult');
 panel.addEventListener('input',()=>{
  const messages=[collectionRecords[record.value],additionsRecords[addition.value]].filter(Boolean);
  out.replaceChildren(...messages.map(message=>{
   const row=document.createElement('p');
   row.textContent=message;
   return row;
  }));
 });
 return panel;
}
