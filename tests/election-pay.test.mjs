import test from 'node:test';
import assert from 'node:assert/strict';
import {bindElectionPay,electionPayReference} from '../dist/election-pay.mjs';
import {TOOLS} from '../dist/tool-directory.mjs';

test('the adult election special tax ends at the inclusive aggregate ceiling',()=>{
 const p={category:'adult',confirmed:true};
 assert.deepEqual(electionPayReference({...p,gross:19600}),{route:'final',base:19600,tax:3528,overLimit:false});
 assert.deepEqual(electionPayReference({...p,gross:19600.01}),{route:'other',base:19600.01,overLimit:true});
 assert.equal(electionPayReference({...p,gross:100.25}).tax,18.05);
});

test('the fallback uses the entire ordinary-income payment and remains separate from final tax',()=>{
 for(const category of ['adult','youth','other']){
  const p={category,gross:20000,confirmed:true};
  assert.equal(electionPayReference(p).tax,undefined);
  assert.deepEqual(electionPayReference({...p,withholding:'fallback'}),{route:'other',base:20000,tax:3600,overLimit:true});
 }
});

test('youth under the ceiling uses ordinary payroll and unconfirmed amounts stay unresolved',()=>{
 const p={gross:3000,confirmed:true,withholding:'fallback'};
 assert.deepEqual(electionPayReference({...p,category:'youth'}),{route:'youth',base:3000});
 assert.deepEqual(electionPayReference({...p,category:'ordinary'}),{route:'ordinary',base:3000});
 assert.deepEqual(electionPayReference({...p,confirmed:false}),{route:'unconfirmed'});
 assert.throws(()=>electionPayReference({...p,category:'adult',gross:3000.001}),RangeError);
 assert.ok(TOOLS.find(tool=>tool.route==='salary/election-pay').sections.includes('164'));
});

test('the form reports final tax and clears the amount when the user edits the payment',()=>{
 const previous=globalThis.document;
 const result={textContent:''};
 const handlers={};
 const form={
  elements:{gross:{valueAsNumber:3000},category:{value:'adult'},withholding:{value:'check'},confirmed:{checked:true}},
  addEventListener(type,handler){handlers[type]=handler;},
 };
 const panel={querySelector:selector=>selector==='form'?form:result};
 globalThis.document={createElement:()=>panel,getElementById:()=>({before:element=>assert.equal(element,panel)})};
 try{
  bindElectionPay();
  assert.match(panel.innerHTML,/name="gross"/);
  handlers.submit({preventDefault(){}});
  assert.match(result.textContent,/540\.00 final tax/);
  handlers.input();
  assert.equal(result.textContent,'');
  form.elements.gross.valueAsNumber=20000;
  form.elements.withholding.value='fallback';
  handlers.submit({preventDefault(){}});
  assert.match(result.textContent,/3,600\.00 withheld on account/);
 }finally{
  if(previous===undefined)delete globalThis.document;
  else globalThis.document=previous;
 }
});
