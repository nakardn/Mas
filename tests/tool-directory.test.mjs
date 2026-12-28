import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {load} from 'cheerio';
import {TOOLS,TOOL_TOPICS,TOOL_TYPES,filterTools,toolPage,sectionRoute,buildToolDirectory} from '../dist/tool-directory.mjs';
import {SECTION_GUIDES} from '../dist/ordinance-content.mjs';
import {findForms} from '../dist/planning.mjs';
import {setInvestmentTool} from '../dist/investment-workspace.mjs';
import {verificationIndex} from '../dist/legal-evidence-model.mjs';
import {renderProvisionVerification} from '../dist/ordinance-evidence.mjs';

test('The tool directory verification index agrees with the source reader for every linked entry',async()=>{
 const read=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),'utf8'));
 const [index,bundle]=await Promise.all([read('../dist/legal/verification-index.json'),read('../dist/legal/review-records.json')]);
 assert.deepEqual(index,verificationIndex(bundle));
 assert.equal(Object.keys(index.entries).length,581);
 for(const tool of TOOLS)for(const key of tool.sections)assert.ok(index.entries[key],tool.route+' · '+key);
 assert.deepEqual(Object.values(index.entries).reduce((counts,entry)=>{
  counts.open+=entry.open;counts.conflicting+=entry.conflicting;
  return counts;
 },{open:0,conflicting:0}),{open:25,conflicting:33});
 const record=bundle.entries.find(entry=>entry.number==='160');
 const $=load(renderProvisionVerification(record));
 const labels=$('dt').map((_,element)=>$(element).text()).get();
 const counts=$('dd').map((_,element)=>Number($(element).text())).get();
 assert.deepEqual(labels,['Supported','Open','Conflicting']);
 assert.deepEqual(counts,[index.entries['160'].supported,index.entries['160'].open,index.entries['160'].conflicting]);
 assert.match(renderProvisionVerification(null),/currently unavailable/);
});

test('every provision-linked destination is discoverable once, with its original section provenance',()=>{
 const routes=new Set(Object.values(SECTION_GUIDES).flatMap(g=>(g.links??[]).map(([,r])=>r)));
 assert.equal(routes.size,389);assert.equal(TOOLS.length,391);assert.equal(new Set(TOOLS.map(t=>t.route)).size,TOOLS.length);
 for(const [key,g]of Object.entries(SECTION_GUIDES))for(const [,route]of g.links??[])assert.ok(TOOLS.find(t=>t.route===route)?.sections.includes(key),key+' → '+route);
 assert.ok(TOOLS.find(t=>t.route==='year-end'));assert.ok(TOOLS.find(t=>t.route==='forms'));
});
test('directory labels preserve partial calculation and preparation distinctions',()=>{
 assert.equal(TOOLS.filter(t=>t.type==='calculation').length,249);
 assert.equal(TOOLS.find(t=>t.route==='investments/capital/conversion').type,'calculation');
 assert.equal(TOOLS.find(t=>t.route==='year-end/ruling-fee/merger').type,'calculation');
 assert.deepEqual(TOOLS.find(t=>t.route==='year-end/donations/payroll').sections,['46']);
 assert.deepEqual(TOOLS.find(t=>t.route==='year-end/advance-refund-history').sections,['180']);
 const crypto=TOOLS.find(t=>t.route==='investments/capital/digital');
 assert.equal(crypto.type,'calculation');
 assert.deepEqual(crypto.sections,['88','91']);
 const forwardApproval=TOOLS.find(t=>t.route==='year-end/spreading-approval');
 assert.equal(forwardApproval.type,'calculation');
 assert.deepEqual(forwardApproval.sections,['8','131']);
 const pensionSpreading=TOOLS.find(t=>t.route==='year-end/pension-spreading');
 assert.equal(pensionSpreading.type,'calculation');
 assert.deepEqual(pensionSpreading.sections,['8']);
 assert.deepEqual(TOOLS.find(t=>t.route==='year-end/small-business/asset-sale').sections,['87ד']);
 assert.deepEqual(TOOLS.find(t=>t.route==='year-end/deductions/ni').sections,['47א']);
 const ordinaryIncome=TOOLS.find(t=>t.route==='salary/income-types');
 assert.equal(ordinaryIncome.type,'calculation');
 assert.deepEqual(ordinaryIncome.sections,['121']);
 assert.deepEqual(TOOLS.find(t=>t.route==='year-end/reporting/annual-withholding').sections,['166']);
 assert.deepEqual(TOOLS.find(t=>t.route==='year-end/reporting/withholding-credit').sections,['165']);
 assert.deepEqual(TOOLS.find(t=>t.route==='year-end/work-relief/2003-transition').sections,['11','11א','11ב']);
 assert.deepEqual(TOOLS.find(t=>t.route==='year-end/family/child-income').sections,['65','66','83']);
 assert.deepEqual(TOOLS.find(t=>t.route==='salary/youth').sections,['40ב']);
 assert.deepEqual(TOOLS.find(t=>t.route==='salary/youth/filing').sections,['131']);
 assert.deepEqual(TOOLS.find(t=>t.route==='salary/coordination').sections,['164']);
 const capitalStatement=TOOLS.find(t=>t.route==='year-end/procedure/request');
 assert.equal(capitalStatement.type,'calculation');
 assert.deepEqual(capitalStatement.sections,['135']);
 assert.equal(TOOLS.filter(t=>t.type==='preparation').length,131);
 assert.equal(TOOLS.find(t=>t.route==='year-end/reconcile/benefits').type,'preparation');
 assert.equal(TOOLS.find(t=>t.route==='year-end/reporting/annual-withholding/corrections').type,'preparation');
 const renewableBooks=TOOLS.find(t=>t.route==='year-end/procedure/refund/renewable');
 assert.equal(renewableBooks.type,'preparation');
 assert.deepEqual(renewableBooks.sections,['130']);
 assert.equal(TOOLS.find(t=>t.route==='year-end/cross-border/mutual-agreement').type,'calculation');
 assert.equal(TOOLS.find(t=>t.route==='investments/reit/fund').type,'calculation');
 const microReport=TOOLS.find(t=>t.route==='year-end/small-business/report-timing');
 assert.equal(microReport.type,'preparation');
 assert.deepEqual(microReport.sections,['134א']);
 const microPension=TOOLS.find(t=>t.route==='year-end/small-business/pension-records');
 assert.equal(microPension.type,'preparation');
 assert.deepEqual(microPension.sections,['45א','134א']);
 assert.equal(TOOLS.find(t=>t.route==='year-end/foreign-credit/payment-date').type,'preparation');
 const providerReporting=TOOLS.find(t=>t.route==='year-end/collection/provider');
 assert.equal(providerReporting.type,'preparation');
 assert.deepEqual(new Set(providerReporting.sections),new Set(['141א','195ב']));
 assert.equal(TOOLS.find(t=>t.route==='investments/capital/exit').type,'calculation');
 const spreading=TOOLS.find(t=>t.route==='investments/equity/spreading');
 assert.equal(spreading.type,'calculation');
 assert.deepEqual(new Set(spreading.sections),new Set(['3','8','91','102','121ב']));
 const donationClaim=TOOLS.find(t=>t.route==='year-end/donations/claim');
 assert.equal(donationClaim.type,'preparation');
 assert.deepEqual(donationClaim.sections,['46']);
 const form158 = TOOLS.find(t=>t.route==='year-end/pension/form-158');
 assert.equal(form158.type,'preparation');
 assert.deepEqual(new Set(form158.sections),new Set(['45א','47']));
 const severanceElection = TOOLS.find(t=>t.route==='year-end/pension-transfer/severance');
 assert.equal(severanceElection.type,'calculation');
 assert.deepEqual(new Set(severanceElection.sections),new Set(['3','164']));
 assert.equal(TOOLS.filter(t=>t.type==='forms').length,11);
 for(const t of TOOLS){assert.ok(t.title&&t.scope&&TOOL_TOPICS[t.topic]&&TOOL_TYPES[t.type]);assert.match(t.route,/^(salary|year-end|investments|learn|forms)(\/[a-z0-9-]+)*$/);}
 const receiptTools=filterTools({query:'145ב',type:'calculation'});
 assert.deepEqual(receiptTools.map(tool=>tool.route),['year-end/procedure/receipt-forfeiture']);
 assert.equal(TOOLS.find(t=>t.route==='year-end/capital')?.type,undefined);
 assert.equal(TOOLS.find(t=>t.route==='year-end/company/attribution').type,'calculation');
 assert.equal(TOOLS.find(t=>t.route==='year-end/disability').type,'calculation');
 assert.match(TOOLS.find(t=>t.route==='year-end/disability').scope,/reconcile a confirmed mixed-income allocation/);
});
test('exact section searches do not accidentally match similarly numbered provisions',()=>{
 const expected=['investments/interest/indexation','year-end/arrears/late-wage','year-end/continuity-spreading','year-end/death-grant','year-end/disability','year-end/pension-transfer','year-end/prizes','year-end/reconcile/benefits','year-end/severance','year-end/study-fund-withdrawal','year-end/timing/fx'];
 for(const query of ['9','§9','section 9','סעיף 9'])assert.deepEqual(filterTools({query}).map(t=>t.route).sort(),expected);
 assert.ok(filterTools({query:'9א'}).some(t=>t.route==='year-end/retirement'));
 assert.deepEqual(filterTools({query:'125ד'}).map(t=>t.route),['investments/interest']);
 assert.equal(sectionRoute('125ד'),'#ordinance/'+encodeURIComponent('סעיף_125ד'));
 assert.equal(sectionRoute('תוספת_1א'),'#ordinance/'+encodeURIComponent('תוספת_1א'));
});
test('layman searches support English, Hebrew, niqqud, subparagraph shorthand and combined terms',()=>{
 for(const query of ['PENSION','פיצויים','פִּיצּוּיִים','9(5)'])assert.ok(filterTools({query}).length,query);
 assert.ok(filterTools({query:'pension deposits'}).some(t=>t.route==='year-end/pension'));
 assert.ok(filterTools({query:'bank interest'}).some(t=>t.route==='investments/interest'));
 assert.equal(filterTools({query:'<script>alert(1)</script>'}).length,0);
});
test('Section 11 lists distinct locality tools and labels evacuation as preparation', () => {
 const routes = new Map(filterTools({query:'§11'}).map(tool => [tool.route, tool.type]));
 assert.equal(routes.get('year-end/work-relief/evacuation'), 'preparation');
 assert.equal(routes.get('year-end/work-relief/certificate'), 'preparation');
 assert.equal(routes.get('year-end/work-relief/special-salary'), 'calculation');
 assert.equal(routes.get('year-end/work-relief/eilat'), 'calculation');
 assert.equal(routes.get('year-end/work-relief/meitar'), 'calculation');
 assert.ok(filterTools({query:'מיתר'}).some(tool => tool.route === 'year-end/work-relief/meitar'));
 assert.ok(filterTools({query:'אילת'}).some(tool => tool.route === 'year-end/work-relief/eilat'));
});
test('topic and capability filters intersect, and impossible combinations have a real empty state',()=>{
 const matches=filterTools({topic:'business',type:'calculation'});assert.ok(matches.length>3);assert.ok(matches.every(t=>t.topic==='business'&&t.type==='calculation'));
 assert.deepEqual(new Set(filterTools({topic:'rights',type:'calculation'}).map(t=>t.route)),new Set(['year-end/rights/business-omission','year-end/rights/administrative-fine','year-end/rights/attendance-order','year-end/rights/income-fine-indexation','year-end/rights/compounding-amount','year-end/rights/income-evidence','year-end/rights/prosecution-time','year-end/rights/tax-bail','year-end/rights/tax-rounding']));
 assert.equal(filterTools({query:'foreign rental',topic:'pay'}).length,0);
 assert.ok(filterTools({query:'residential rent',topic:'pay'}).some(tool=>tool.route==='year-end/reconcile'));
 assert.equal(filterTools().length,TOOLS.length);
});
test('pagination includes every result without duplication and clamps stale pages',()=>{
 const pageSize=12,pages=Math.ceil(TOOLS.length/pageSize);
 const all=[];for(let p=1;p<=pages;p++)all.push(...toolPage(TOOLS,p,pageSize).items);
 assert.deepEqual(all.map(t=>t.route),TOOLS.map(t=>t.route));assert.equal(toolPage(TOOLS,99,pageSize).page,pages);
 assert.equal(toolPage(TOOLS,-1).page,1);assert.equal(toolPage([],4).total,0);assert.equal(toolPage([],4).page,1);
 assert.equal(TOOLS[0].route,'salary');
});
test('unknown or unsafe guide routes fail visibly instead of publishing a silent fallback card',()=>{
 assert.throws(()=>buildToolDirectory({'1':{links:[['Bad','https://example.com']],status:'guidance'}}),/Unsupported/);
 assert.throws(()=>buildToolDirectory({'1':{links:[['Bad','year-end/not-built']],status:'guidance'}}),/Missing destination/);
});
test('directory form routes have actual selectable goals, and accessibility targets exist',async()=>{
 const html=load(await readFile(new URL('../dist/index.html',import.meta.url),'utf8'));
 for(const t of TOOLS.filter(t=>t.route.startsWith('forms/'))){const goal=t.route.split('/')[1];assert.ok(findForms(goal).length);assert.equal(html(`#formGoal option[value="${goal}"]`).length,1);}
 for(const label of html('#panel-tools label').toArray())assert.equal(html('#'+label.attribs.for).length,1);
 assert.equal(html('a[data-view="tools"][href="#tools"]').length,1);
 assert.equal(html('#toolsTitle[tabindex="-1"]').length,1);
});

test('Section-linked asset classification routes select the matching investment tab and hide other worksheets',async()=>{
 const html=load(await readFile(new URL('../dist/index.html',import.meta.url),'utf8'));
 const tabs=new Map(html('[data-invest-mode]').toArray().map(element=>[html(element).attr('data-invest-mode'),html(element)]));
 const panelId=mode=>mode==='capital-character'?'capitalCharacterWorkspace':'invest-'+mode;
 const panels=new Map([...tabs.keys()].map(mode=>[panelId(mode),{}]));
 const oldDocument=globalThis.document, oldLocation=globalThis.location;
 globalThis.document={getElementById:id=>panels.get(id),querySelector:selector=>{
  const item=html(selector);
  return {setAttribute:(name,value)=>item.attr(name,value),removeAttribute:name=>item.removeAttr(name)};
 }};
 globalThis.location={hash:''};
 try{
  assert.equal(tabs.get('capital-character').attr('href'),'#investments/capital-character/character');
  const classification=TOOLS.filter(tool=>tool.route.startsWith('investments/capital-character/'));
  assert.deepEqual(classification.map(tool=>tool.route.split('/').at(-1)).sort(),['character','policy','source']);
  for(const tool of classification){
   location.hash='#'+tool.route;
   setInvestmentTool(tool.route.split('/')[1]);
   assert.deepEqual([...panels].filter(([,panel])=>!panel.hidden).map(([id])=>id),['capitalCharacterWorkspace']);
   assert.equal(html('[data-invest-mode][aria-current="page"]').attr('data-invest-mode'),'capital-character');
  }
  location.hash='#investments/fx';
  setInvestmentTool('fx');
  assert.equal(panels.get('capitalCharacterWorkspace').hidden,true);
  assert.equal(panels.get('invest-fx').hidden,false);
  assert.equal(html('[data-invest-mode][aria-current="page"]').attr('data-invest-mode'),'fx');
 }finally{
  globalThis.document=oldDocument;
  globalThis.location=oldLocation;
 }
});
