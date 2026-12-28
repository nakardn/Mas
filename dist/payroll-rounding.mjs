export const PAYROLL_ROUNDING_SOURCE='./legal/evidence/followup-historical-salary-withholding-regulations.pdf#page=5';

export function payrollWholeShekels(amount) {
 if(typeof amount!=='number'||!Number.isFinite(amount)||amount<0||amount>1e9)
  throw new RangeError('Enter a nonnegative amount up to ₪1,000,000,000.');
 const [coefficient,exponent='0']=String(amount).split(/[eE]/);
 const [whole,fraction='']=coefficient.split('.');
 const shift=Number(exponent)-fraction.length;
 const units=BigInt(whole+fraction)*10n**BigInt(Math.max(0,shift));
 const scale=10n**BigInt(Math.max(0,-shift));
 const integer=units/scale,remainder=units%scale;
 const roundUp=remainder*100n>49n*scale;
 return {amount,whole:Number(integer),fraction:amount-Number(integer),roundUp,rounded:Number(integer+(roundUp?1n:0n))};
}

const money=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
export function bindPayrollRounding(){
 if(document.getElementById('salaryRounding'))return;
 const host=document.getElementById('salaryBracketUpdate');if(!host)return;
 const el=document.createElement('details');el.id='salaryRounding';el.className='explainer';
 el.innerHTML=`<summary><div><span class="eyebrow">SECTION 164 · SALARY WITHHOLDING</span><strong>Why can my payslip differ by a shekel?</strong></div><span>＋</span></summary><div class="method payroll-rounding-body"><div><h3>Small fractions have a payroll rule.</h3><p>MAS shows mathematical estimates to the agora. The salary-withholding regulations also prescribe whole-shekel rounding: a fraction above 49 agorot becomes one shekel; a fraction of 49 agorot or less is dropped.</p><p>The wording covers salary and tax amounts. This aid rounds one amount you supply; it does not recalculate tax from a rounded salary or replace the employer’s withholding calculation.</p><form id="payrollRoundingForm"><label for="payrollRoundingAmount">Amount to illustrate · ₪</label><input id="payrollRoundingAmount" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" required><div class="inline-actions"><button type="submit" class="button secondary">Show the rounding →</button><button type="reset" class="subtle">Clear</button></div></form><p id="payrollRoundingStatus" role="status"></p></div><div><div id="payrollRoundingOutput" class="payroll-rounding-receipt" hidden><span class="eyebrow">ONE ENTERED AMOUNT · ROUNDING ONLY</span><span id="payrollRoundingOriginal"></span><span class="payroll-rounding-arrow" aria-hidden="true">↓</span><strong id="payrollRoundingWhole"></strong><p id="payrollRoundingReason"></p></div><div class="payroll-rounding-examples"><h4>Two constructed examples</h4><dl><div><dt>₪1,933.49</dt><dd>→ ₪1,933</dd></div><div><dt>₪1,933.50</dt><dd>→ ₪1,934</dd></div></dl><p>A shekel difference can come from rounding. Larger differences may involve taxable benefits, cumulative payroll, a bonus, coordination or different credits. Compare the actual records.</p></div></div><p class="payroll-rounding-source"><a href="${PAYROLL_ROUNDING_SOURCE}" target="_blank" rel="noopener">Read the retained regulations · Schedule A(5), PDF page 5 ↗</a> · <a href="#ordinance/%D7%A1%D7%A2%D7%99%D7%A3_164">Read §164 →</a>. This is a selected rule from an official-hosted consolidation, not a full review of every payroll regulation, amendment or direction.</p></div>`;
 host.before(el);
 const $=id=>document.getElementById(id),form=$('payrollRoundingForm');
 const clear=()=>{$('payrollRoundingOutput').hidden=true;$('payrollRoundingStatus').textContent='';};
 form.addEventListener('input',clear);form.addEventListener('reset',clear);
 form.addEventListener('submit',event=>{
  event.preventDefault();clear();
  try{
   const r=payrollWholeShekels($('payrollRoundingAmount').valueAsNumber);
   $('payrollRoundingOriginal').textContent=money(r.amount)+' entered';
   $('payrollRoundingWhole').textContent='₪'+new Intl.NumberFormat('en-IL').format(r.rounded);
   $('payrollRoundingReason').textContent=r.fraction===0?'Already a whole-shekel amount.':r.roundUp?'The fraction exceeds 49 agorot, so this amount rounds up.':'The fraction is 49 agorot or less, so this amount rounds down.';
   $('payrollRoundingOutput').hidden=false;
   $('payrollRoundingStatus').textContent='Rounding illustration: '+money(r.amount)+' becomes ₪'+r.rounded+'.';
  }catch(error){$('payrollRoundingStatus').textContent=error.message;}
 });
}
