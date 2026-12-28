export const ELECTION_PAY_SOURCES={
 law:'https://www.capitax.co.il/Attachments/16072026.pdf#page=7',
 guidance:'https://www.capitax.co.il/Attachments/10082026.pdf#page=2',
 form:'https://www.gov.il/he/service/itc136',
};
const PAYMENT_LIMIT=19600;

export function electionPayReference({gross,category,withholding,confirmed}={}){
 if(confirmed!==true)return {route:'unconfirmed'};
 if(typeof gross!=='number'||!Number.isFinite(gross)||gross<=0||gross>1e9||Math.round(gross*100)/100!==gross){
  throw new RangeError('Enter a positive gross total with up to two decimal places.');
 }
 if(!['adult','youth','other','ordinary'].includes(category))throw new RangeError('Choose the payment category.');
 if(category==='ordinary')return {route:'ordinary',base:gross};
 const overLimit=gross>PAYMENT_LIMIT;
 if(category==='youth'&&!overLimit)return {route:'youth',base:gross};
 const final=category==='adult'&&!overLimit;
 const route=final?'final':'other';
 if(!final&&withholding!=='fallback')return {route,base:gross,overLimit};
 const tax=Math.floor((Math.round(gross*100)*18+50)/100)/100;
 return {route,base:gross,tax,overLimit};
}

const descriptions={
 final:'Final special tax. The payer uses the election reporting route, including Form 0136. Keep this payment and tax separate from annual salary.',
 youth:'Ordinary employment income for income tax. Check the applicable salary withholding under §164 and include the pay in your annual salary figures.',
 other:'Ordinary income on the entire amount. Use the specific withholding rule where one applies. The 18% fallback, where applicable, is a payment on account of annual tax.',
 ordinary:'Ordinary rules apply for this payment category. Check the applicable withholding rule for your employment, service or other contract.',
};
const money=new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS'});

export function bindElectionPay(){
 const host=document.getElementById('salaryBracketUpdate');
 const panel=document.createElement('details');
 panel.id='electionPayWorkspace';
 panel.className='explainer';
 panel.innerHTML=`<summary><strong>Tax on temporary election work · מיסוי תשלומים בתקופת בחירות</strong><span>＋</span></summary>
 <div class="method"><h3 id="electionPayTitle" tabindex="-1">Check your October 2026 election pay</h3>
 <p>The Tax Authority’s window for the 26th Knesset election ran from 12 September through 10 November 2026. The special rules cover qualifying work, services, transport and reimbursements within the window. Check who engaged you and whether the work was outside your usual job or business. The guidance includes an exception for certain polling-station secretaries.</p>
 <form class="finance-two">
  <label>Confirmed category<select name="category" required>
   <option value="">Select the category</option><option value="adult">Election payment candidate · adult</option><option value="youth">Election payment candidate · under 18</option><option value="other">Other election-period payment · checked against section 4 of the guidance</option><option value="ordinary">Ordinary payment · checked against section 6 of the guidance</option>
  </select></label>
  <label>Reconciled total for one recipient · ₪<input name="gross" type="number" min="0.01" max="1000000000" step="0.01" required></label>
  <label>Withholding rule for an “other” payment<select name="withholding"><option value="check">Specific rule applies or still needs checking</option><option value="fallback">Verified 18% fallback applies</option></select></label>
  <label class="check"><input name="confirmed" type="checkbox" required><span>I checked the payer, recipient, work dates and payment type against the Tax Authority guidance. My total includes all amounts counted together for the ₪19,600 ceiling.</span></label>
  <button type="submit" class="primary">Check the payment</button>
 </form>
 <p data-election-result role="status" aria-live="polite"></p>
  <p>The general Form 136 page still lists 25%. Use the enacted rate and the dated election guidance for this election.</p>
 <div class="inline-actions"><a href="${ELECTION_PAY_SOURCES.law}" target="_blank" rel="noopener">Enacted rate · Gazette reproduction ↗</a><a href="${ELECTION_PAY_SOURCES.guidance}" target="_blank" rel="noopener">Tax Authority election guidance · reproduced PDF ↗</a><a href="${ELECTION_PAY_SOURCES.form}" target="_blank" rel="noopener">Form 136 ↗</a><a href="#year-end/reconcile">Annual reconciliation →</a></div>
 </div>`;
 host.before(panel);
 const form=panel.querySelector('form');
 const result=panel.querySelector('[data-election-result]');
 form.addEventListener('input',()=>{result.textContent='';});
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const {gross,category,withholding,confirmed}=form.elements;
  try{
   const trace=electionPayReference({gross:gross.valueAsNumber,category:category.value,withholding:withholding.value,confirmed:confirmed.checked});
   const ceilingMessage=trace.overLimit?'The total exceeds ₪19,600. ':'';
   const taxMessage=trace.tax===undefined?'':`${money.format(trace.tax)} ${trace.route==='final'?'final tax':'withheld on account'}. `;
   result.textContent=trace.route==='unconfirmed'?'Confirm the classification and total to continue.':ceilingMessage+taxMessage+descriptions[trace.route];
  }catch(error){result.textContent=error.message;}
 });
}
