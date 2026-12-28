import {refundRepresentationReference} from './refund-representation.mjs';

const registration='https://www.gov.il/he/service/itc2279a';
const primary='./legal/evidence/followup-procedure-primary-representation2279a5.pdf';
const clarification='./legal/evidence/followup-procedure-representation-type91-clarification.pdf';

export function mountRefundRepresentation(root){
 const panel=document.createElement('section');
 panel.id='rightsRefundRepresentation';
 panel.className='finance-box';
 panel.hidden=true;
 panel.innerHTML=`<h4 id="rightsRefundRepresentationTitle" tabindex="-1">Check a primary representative’s refund authorisation</h4>
 <p>Professional eligibility, registration with the Tax Authority and a signed authorisation for the actual tax file are separate checks.</p>
 <label>Which file and role?<select data-representation-kind>
  <option value="refund">Type 91 refund file · primary representative</option>
  <option value="additional-91">Type 91 refund file · additional representative</option>
  <option value="other">Other tax file or role</option>
 </select></label>
 <p class="notice" role="status" data-representation-kind-note></p>
 <form>
  <div class="finance-two">
   <label>Authorisation signed on<input name="signed" type="date" required></label>
   <label>Registration recorded on<input name="registered" type="date" required></label>
   <label>Recorded effective cancellation date (optional)<input name="cancelled" type="date"></label>
   <label>Recorded file-type change date (optional)<input name="fileChanged" type="date"></label>
  </div>
  <label class="check"><input name="verified" type="checkbox" required><span>I verified this is a primary authorisation under the current Form 2279א/5 terms for an individual’s type 91 refund file, and checked the actual entries and dates.</span></label>
  <button type="submit" class="primary">Compare the dates on record</button>
  <p class="field-help" role="status"></p>
 </form>
 <section class="finance-output" aria-label="Authorisation calendar comparison" hidden></section>
 <p>Compare the calendar reference with the Tax Authority’s actual representation entry. The Authority has separately described its automated cancellation process. A signed form or a date calculation cannot confirm the live register status.</p>
 <div class="inline-actions"><a href="${registration}">Official forms and registration</a><a href="${primary}">Read Form 2279א/5</a><a href="${clarification}#page=1">Read the type 91 clarification</a><a href="#year-end/notices/delivery">Review notice delivery to a representative</a></div>`;
 root.querySelector('.finance-body').append(panel);
 const form=panel.querySelector('form'), fields=form.elements;
 const kind=panel.querySelector('[data-representation-kind]');
 const note=panel.querySelector('[data-representation-kind-note]');
 const output=panel.querySelector('.finance-output'), status=form.querySelector('[role="status"]');
 const clear=()=>{output.hidden=true;status.textContent='';};
 const descriptions={
  refund:'For this refund file, Form 2279א/5 starts the 24-month comparison at the later of signing and registration. Check earlier cancellation or a file-type change.',
  'additional-91':'The Tax Authority’s type 91 clarification says that this file uses primary representation. Check the entry and use the official primary-registration process where applicable.',
  other:'Use the official main or additional representative form that fits the tax file. Verify the authorisation’s scope, actual registration, cancellation and changes to the file type.',
 };
 const configure=()=>{form.hidden=kind.value!=='refund';note.textContent=descriptions[kind.value];};
 kind.addEventListener('change',()=>{form.reset();configure();clear();});
 form.addEventListener('input',event=>{
  if(event.target!==fields.verified)fields.verified.checked=false;
  clear();
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  clear();
  if(kind.value!=='refund')return;
  try{
   const r=refundRepresentationReference({signed:fields.signed.value,registered:fields.registered.value,cancelled:fields.cancelled.value,fileChanged:fields.fileChanged.value,verified:fields.verified.checked});
   output.innerHTML=`<h4 tabindex="-1">24-month calendar reference · ${r.anniversary}</h4>
    <p>Later of signing and registration · ${r.start}</p>${r.events.length?`<p>Recorded ${r.events.join(' and ')} · ${r.reference}</p>`:''}
    <p>Confirm the operative date in the Tax Authority’s register before relying on the authorisation.</p>`;
   output.hidden=false;
   output.querySelector('h4').focus({preventScroll:true});
  }catch(error){status.textContent=error.message;}
 });
 configure();
}
