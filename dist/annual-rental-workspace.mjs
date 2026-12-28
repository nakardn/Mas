export function mountAnnualRental({container, claimYear, onEdit}) {
 container.innerHTML=`<section class="finance-box">
  <span class="eyebrow">OPTIONAL · RENT · §§121–122A</span>
  <h4>Include taxable rental income</h4>
  <p class="field-help">Available for 2024 through 2026. If you use different routes for different properties, enter each amount on its verified route.</p>
  <p class="field-help">Received rent in advance? Under §8B, qualifying rent you receive in December for the following January belongs to the year you received it. <a href="#year-end/timing/rent">Check receipt years and gross amounts →</a></p>
  <label class="check"><input type="checkbox" data-rental-enabled><span>Include Israeli residential rent on the 10% route</span></label>
  <fieldset data-rental-fields hidden disabled>
   <legend>Rental income and tax paid</legend>
   <div class="finance-two">
    <label>Gross rent for this tax year · ₪<input type="number" data-rental-gross min="0.01" max="1000000000" step="any" value="0" required></label>
    <label>Rental income tax already applied to this year · ₪<input type="number" data-rental-tax-paid min="0" max="1000000000" step="any" value="0" required></label>
   </div>
   <p class="field-help">Use the Tax Authority's record of tax applied to this year's rental tax account. Keep this payment out of other withholding entries and exclude interest, penalties and tax refunded or applied elsewhere.</p>
   <label class="check"><input type="checkbox" data-rental-tenant><span>Subtract eligible housing payments under §122(f)</span></label>
   <fieldset data-rental-tenant-fields hidden disabled>
    <legend>Eligible payments while letting your only dwelling</legend>
    <label>Verified eligible payments · ₪<input type="number" data-rental-paid min="0" max="1000000000" step="any" value="0" required></label>
    <label class="check"><input type="checkbox" data-rental-tenant-verified required><span>I verified sole-dwelling and household status, qualified housing or care payments during the overlapping periods, and the rules on payments to relatives and duplicate deductions.</span></label>
   </fieldset>
   <label class="check"><input type="checkbox" data-rental-verified required><span>I verified the 10% route, this year's rent and payments, and that these amounts are entered only here.</span></label>
   <details class="annual-trace">
    <summary>Prepare your rental report and payment records</summary>
    <p>Keep the rent received, eligible housing payments and receipts for income tax already paid as separate amounts. Gather the contracts for the dwelling you let and, if you claim the housing-payment deduction, the dwelling you rent or the qualifying care payments.</p>
    <p>If you file Form 1301, the Tax Authority points to fields 222, 284 and 344 for 10% rental income. Follow the rental-reporting prompts for your return and verify how recorded payments appear in your tax account. If you use the separate rental reporting service, verify that it is the correct route for you.</p>
    <div class="inline-actions"><a href="https://www.gov.il/he/service/request-open-employee" target="_blank" rel="noopener">Official rental reporting service ↗</a><a href="#investments/rent/domestic">Open the 10% worksheet and reporting checklist →</a><a href="https://www.gov.il/BlobFolder/policy/inst-5-2026/he/IncomeTax_inst-5-2026.pdf#page=2" target="_blank" rel="noopener">Official reporting instructions ↗</a><a href="https://taxes2024.mag.calltext.co.il/magazine/147/pages/28" target="_blank" rel="noopener">2024 Tax Authority guide ↗</a></div>
   </details>
   <div class="inline-actions"><a href="#investments/rent/compare">Open the rental guide →</a><a href="https://www.gov.il/he/pages/detail-tracks-payment-tax-relief-rental-apartments?chapterIndex=2" target="_blank" rel="noopener">Tax Authority guide ↗</a></div>
  </fieldset>
  <label class="check"><input type="checkbox" data-rental-ordinary-enabled><span>Include Israeli residential rent taxed in the ordinary bands</span></label>
  <fieldset data-rental-ordinary-fields hidden disabled>
   <legend>Ordinary taxable residential rent</legend>
   <p class="field-help">Enter the taxable remainder after any verified monthly exemption and allowable expenses. Use the rental worksheets for help with those amounts. Ordinary rent typically starts at 31%. If you reached age 60 by the end of the tax year, it can use the remaining lower bands above your earned income.</p>
   <div class="finance-two">
    <label>Verified taxable ordinary rent · ₪<input type="number" data-rental-ordinary-base min="0" max="1000000000" step="any" value="0" required></label>
    <label>Documented tax payments applied to this ordinary rental income · ₪<input type="number" data-rental-ordinary-paid min="0" max="1000000000" step="any" value="0" required></label>
    <label>Age by the end of this tax year<select data-rental-ordinary-age required><option value="">Select age group</option><option value="under-60">Under 60</option><option value="60-plus">60 or older</option></select></label>
    <label>Basic points already in all 12 months<select data-rental-ordinary-basic><option value="unconfirmed">Leave credit allocation for review</option><option value="resident">2.25 · residency and travel</option><option value="resident-woman">2.75 · residency, travel and the half point for a woman</option></select></label>
   </div>
   <p class="field-help">Select a basic points total only if it applies to this taxpayer for the full year and is already in the point calendar. The ledger can use the portion left after earned-income tax against ordinary rent. Credits that depend on other eligibility rules may still need review.</p>
   <label class="check"><input type="checkbox" data-rental-ordinary-verified required><span>I verified the ordinary nonbusiness route, who reports the income, the taxable remainder and eligible expenses. The rent is classified as property income and its amounts and payments are entered only here.</span></label>
   <p class="field-help">For Form 1301, the Tax Authority explains ordinary rent under item 8. Keep the exemption, expense calculation and payment records available for the return.</p>
   <div class="inline-actions"><a href="#investments/rent/compare">Compare rental routes →</a><a href="#investments/rent/exemption">Calculate the monthly exemption →</a><a href="#learn/losses/building">Track a carried loss from the same building →</a><a href="https://taxes2025.mag.calltext.co.il/pages/27" target="_blank" rel="noopener">Tax Authority guide · ordinary rent ↗</a><a href="https://taxes2025.mag.calltext.co.il/pages/33" target="_blank" rel="noopener">Tax Authority guide · basic points ↗</a></div>
  </fieldset>
  <label class="check"><input type="checkbox" data-rental-foreign-enabled><span>Include rent from property abroad on the 15% route</span></label>
  <fieldset data-rental-foreign-fields hidden disabled>
   <legend>Foreign property rent under §122A</legend>
   <div class="finance-two">
    <label>Gross foreign rent for this tax year · ₪<input type="number" data-rental-foreign-gross min="0.01" max="1000000000" step="any" value="0" required></label>
    <label>Verified allowable depreciation · ₪<input type="number" data-rental-foreign-depreciation min="0" max="1000000000" step="any" value="0" required></label>
    <label>Israeli tax already applied to this year's foreign rent · ₪<input type="number" data-rental-foreign-paid min="0" max="1000000000" step="any" value="0" required></label>
   </div>
   <p class="field-help">Use amounts already converted to shekels under the applicable rules. This route allows depreciation and excludes other expenses, losses, exemptions and credits, including credit for tax paid abroad. Enter only Israeli tax already applied to this year and keep it out of other payment fields.</p>
   <label class="check"><input type="checkbox" data-rental-foreign-verified required><span>I verified this year's nonbusiness foreign property rent, the §122A route and allowable depreciation. The amounts and Israeli payments are entered only here.</span></label>
   <p class="field-help">For the 2025 return, Form 1324 records this route at field 482 and directs the amount to fields 225, 285 or 345 on Form 1301.</p>
   <div class="inline-actions"><a href="#investments/rent/foreign">Open the 15% worksheet →</a><a href="https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_1324-2025.pdf" target="_blank" rel="noopener">Official 2025 Form 1324 ↗</a></div>
  </fieldset>
 </section>`;
 const field=name=>container.querySelector(`[data-rental-${name}]`);
 const number=name=>field(name).value===''?NaN:Number(field(name).value);
 const enabled=field('enabled'),tenant=field('tenant'),verified=field('verified'),tenantVerified=field('tenant-verified');
 const ordinaryEnabled=field('ordinary-enabled'),ordinaryVerified=field('ordinary-verified');
 const foreignEnabled=field('foreign-enabled'),foreignVerified=field('foreign-verified');
 function sync(){
  const active=enabled.checked;
  field('fields').hidden=field('fields').disabled=!active;
  field('tenant-fields').hidden=field('tenant-fields').disabled=!active||!tenant.checked;
  field('ordinary-fields').hidden=field('ordinary-fields').disabled=!ordinaryEnabled.checked;
  field('foreign-fields').hidden=field('foreign-fields').disabled=!foreignEnabled.checked;
 }
 function invalidateYear(){
  verified.checked=false;
  tenantVerified.checked=false;
  ordinaryVerified.checked=false;
  foreignVerified.checked=false;
 }
 function edit(event){
  if(event.target===foreignEnabled||event.target.closest('[data-rental-foreign-fields]')){
   if(event.target!==foreignVerified)foreignVerified.checked=false;
  }else if(event.target===ordinaryEnabled||event.target.closest('[data-rental-ordinary-fields]')){
   if(event.target!==ordinaryVerified)ordinaryVerified.checked=false;
  }else if(event.target!==verified&&event.target!==tenantVerified){
   verified.checked=false;
   tenantVerified.checked=false;
  }
  sync();
  onEdit();
 }
 for(const event of ['input','change'])container.addEventListener(event,edit);
 return {
  read(){
   if(!enabled.checked)return null;
   return {
    year:claimYear(),gross:number('gross'),taxPaid:number('tax-paid'),tenantRelief:tenant.checked,
    qualifyingPaid:tenant.checked?number('paid'):0,scopeVerified:verified.checked,tenantConditionsVerified:tenantVerified.checked
   };
  },
  readOrdinary(){
   if(!ordinaryEnabled.checked)return null;
   const age=field('ordinary-age').value;
   return {year:claimYear(),base:number('ordinary-base'),taxPaid:number('ordinary-paid'),age60:age?age==='60-plus':null,
    scopeVerified:ordinaryVerified.checked,basicCreditProfile:field('ordinary-basic').value};
  },
  readForeign(){
   if(!foreignEnabled.checked)return null;
   return {year:claimYear(),gross:number('foreign-gross'),depreciation:number('foreign-depreciation'),taxPaid:number('foreign-paid'),scopeVerified:foreignVerified.checked};
  },
  clear(){
   enabled.checked=tenant.checked=ordinaryEnabled.checked=foreignEnabled.checked=false;
   for(const key of ['gross','tax-paid','paid','ordinary-base','ordinary-paid','foreign-gross','foreign-depreciation','foreign-paid'])field(key).value='0';
   field('ordinary-age').value='';
   field('ordinary-basic').value='unconfirmed';
   invalidateYear();
   sync();
  },
  invalidateYear
 };
}
