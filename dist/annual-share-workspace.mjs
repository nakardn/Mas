export function mountAnnualShares({container, claimYear, onEdit}){
 container.innerHTML=`<section class="finance-box">
  <span class="eyebrow">OPTIONAL · LISTED SHARE SALES · §§89–92</span>
  <label class="check"><input type="checkbox" data-share-enabled><span>Include real gains from listed Israeli shares</span></label>
  <fieldset data-share-fields hidden disabled>
   <legend>Reconciled share-sale gain and withholding</legend>
   <p class="field-help">Use the taxable gain after costs, inflation adjustments and any verified loss offsets. Start from your annual broker or bank statement and reconcile it with the year’s capital-gain records. The sale proceeds and your account value are different amounts.</p>
   <div class="finance-two">
    <label><span data-share-gain-label>Taxable real gain after verified offsets · ₪</span><input data-share-gain type="number" min="0" max="1000000000" step="any" value="0" required></label>
    <label>Israeli income tax withheld and still available · ₪<input data-share-withheld type="number" min="0" max="1000000000" step="any" value="0" required></label>
    <label>Age by the end of the tax year<select data-share-age required><option value="">Select age group</option><option value="under-60">Under 60</option><option value="60-plus">60 or older</option></select></label>
   </div>
   <label class="check"><input type="checkbox" data-share-use-losses><span>Apply verified capital losses to this gain</span></label>
   <fieldset data-share-loss-fields hidden disabled>
    <legend>Available capital losses under §92</legend>
    <p class="field-help">Enter the gain before the losses you add here. If your bank has already offset some losses, enter only the remaining gain and the loss amounts still available.</p>
    <div class="finance-two">
     <label>Current-year Israeli securities loss still available · ₪<input data-share-current-loss type="number" min="0" max="1000000000" step="any" value="0" required></label>
     <label>Previously reported Israeli capital loss still available · ₪<input data-share-carried-loss type="number" min="0" max="1000000000" step="any" value="0" required></label>
    </div>
    <fieldset data-share-carry-fields hidden disabled>
     <legend>Earlier loss records</legend>
     <label>Original tax year of the carried loss<input data-share-origin type="number" min="2006" step="1" required></label>
     <label class="check"><input type="checkbox" data-share-prior-verified required><span>I verified the original return, intervening uses and the remaining available balance for this original year.</span></label>
     <p class="field-help">For several original years, reconcile them in the capital-loss worksheet and use the net-gain entry here.</p>
    </fieldset>
    <label data-share-order-row hidden>Apply first against the gain<select data-share-order disabled required><option value="">Select the verified order</option><option value="current-first">Current-year loss</option><option value="carried-first">Carried loss</option></select></label>
    <label>When the remaining loss cannot cover both selected investment categories<select data-share-investment-order><option value="">No preference entered</option><option value="dividend-first">Offset eligible dividends first</option><option value="interest-first">Offset eligible bond interest first</option></select></label>
    <label class="check"><input type="checkbox" data-share-loss-verified required><span>I verified these realized and eligible losses and their unused amounts. Use the selected losses against listed-share gains first, then use any remaining current-year securities loss against the dividends and bond interest I selected. I resolved any other gains and conflicting uses separately.</span></label>
    <div class="inline-actions"><a href="#investments/losses">Open the capital-loss worksheet →</a><a href="./legal/capital-loss-circular-2025.pdf" target="_blank" rel="noopener">Tax Authority loss-offset circular ↗</a></div>
   </fieldset>
   <label class="check"><input type="checkbox" data-share-verified required><span>I verified the 25% ceiling for ordinary nonbusiness sales of listed Israeli shares acquired in 2012 or later. I reconciled the real gain, the selected treatment of losses and the available same-year withholding, with each amount entered once. Substantial-holder, employee shares, foreign and other special cases are outside this calculation.</span></label>
   <div class="inline-actions"><a href="#investments/capital/sale">Open the 2026 sale worksheet →</a><a href="https://www.gov.il/he/service/reporting-and-payment-2025-annual-tax-report-for-individuals" target="_blank" rel="noopener">Tax Authority · annual return and 1322 ↗</a></div>
  </fieldset>
 </section>`;
 const field=name=>container.querySelector(`[data-share-${name}]`);
 const number=name=>field(name).value===''?NaN:Number(field(name).value);
 const enabled=field('enabled'),fields=field('fields'),verified=field('verified');
 const useLosses=field('use-losses'),lossVerified=field('loss-verified'),priorVerified=field('prior-verified');
 function sync(){
  fields.hidden=fields.disabled=!enabled.checked;
  const lossesActive=enabled.checked&&useLosses.checked;
  const hasCarriedLoss=lossesActive&&number('carried-loss')>0;
  field('loss-fields').hidden=field('loss-fields').disabled=!lossesActive;
  field('carry-fields').hidden=field('carry-fields').disabled=!hasCarriedLoss;
  field('origin').max=claimYear()-1;
  field('order-row').hidden=field('order').disabled=!(hasCarriedLoss&&number('current-loss')>0);
  field('gain-label').textContent=lossesActive?'Real gain before the losses entered below · ₪':'Taxable real gain after verified offsets · ₪';
 }
 function invalidateYear(){
  verified.checked=lossVerified.checked=priorVerified.checked=false;
  sync();
 }
 function edit(event){
  if(event.target!==verified)verified.checked=false;
  if(event.target!==lossVerified&&event.target!==priorVerified&&event.target!==verified)lossVerified.checked=false;
  if([useLosses,field('carried-loss'),field('origin')].includes(event.target))priorVerified.checked=false;
  sync();
  onEdit();
 }
 for(const event of ['input','change'])container.addEventListener(event,edit);
 return {
  read(){
   if(!enabled.checked)return null;
   const age=field('age').value;
   const lossInputs=useLosses.checked?{currentLoss:number('current-loss'),carriedLoss:number('carried-loss'),
    originYear:number('origin'),order:field('order').value,investmentOrder:field('investment-order').value,
    scopeVerified:lossVerified.checked,priorReturnsVerified:priorVerified.checked}:null;
   return {year:claimYear(),taxableRealGain:number('gain'),withheld:number('withheld'),age60:age?age==='60-plus':null,scopeVerified:verified.checked,lossInputs};
  },
  clear(){
   enabled.checked=useLosses.checked=false;
   field('gain').value=field('withheld').value='0';
   field('age').value='';
   field('current-loss').value=field('carried-loss').value='0';
   field('origin').value=field('order').value=field('investment-order').value='';
   invalidateYear();
   sync();
  },
  invalidateYear
 };
}
