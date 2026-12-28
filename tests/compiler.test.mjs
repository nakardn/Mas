import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {analyze,comparison,execute,grid} from '../impact/compiler/compare.mjs';
import {generate,scenario} from '../impact/compiler/build.mjs';
import {audit,downstream} from '../impact/compiler/policy.mjs';
import {compileRule,repository} from '../impact/compiler/repository.mjs';
import {transform} from '../impact/compiler/transform.mjs';
import {cases} from '../impact/corpus/index.mjs';
import {examples} from '../dist/rule-examples.mjs';
import {openExample} from '../dist/rule-showcase.mjs';
import {familyImpact,decision} from '../dist/rule-family-data.mjs';
import {familyDiagram} from '../dist/rule-recipes.mjs';
import {calculate,annualEstimate,incomeTaxRoundedToAgorot} from '../dist/tax.mjs';
import {evaluate} from '../dist/rule-expression.mjs';
import {compareSalary} from '../dist/salary-impact.mjs';
import {report} from '../impact/compiler/report.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8').replaceAll('\r\n','\n');
const example=id=>JSON.parse(read('impact/examples/'+id+'.json'));
const at=(obj,path)=>path===''?obj:path.split('.').reduce((v,key)=>v[key],obj);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);

test('All discovered rules, static dependencies and full return records replay through the compiler',async()=>{
  const r=await audit();
  assert.deepEqual(r.errors,[]);
  assert.deepEqual(r.missing,[]);
  assert.equal(r.status,'REPLAYED');
  assert.equal(r.entryPoints,repository().rules.length);
  assert.equal(r.exercised,r.entryPoints);
  assert.equal(r.cases,cases.length);
  assert.ok(r.entryPoints>=580 && r.modules>=139 && r.closure>=151);
  assert.ok(Object.values(r.operations).every(n=>n>1000));
  assert.throws(()=>execute({native:()=>({x:0}),lifted:()=>({x:-0})},[]),/native replay/);
});

test('Committed browser programs are current and replay every output against both native policies',async()=>{
  const generated=await generate();
  assert.equal(read('dist/rule-recipes.mjs')===generated.code,true,'Run node impact/compiler/build.mjs');
  let count=0;
  for (const ex of examples) {
    const {points,pieces}=openExample(ex.id);
    const spec=scenario(ex);
    const versions=await Promise.all([{},spec.proposed].map(async ({edits,set})=>{
      const {native}=await compileRule({...spec,edits});
      return x=>{
        const args=structuredClone(ex.args);
        for (const [path,value] of Object.entries({...set,[ex.axis]:x})) {
          const parts=path.split('.'), key=parts.pop();
          at(args,parts.join('.'))[key]=value;
        }
        return at(native(...args),ex.output);
      };
    }));
    assert.equal(points[0].x,ex.from);
    assert.equal(points.at(-1).x,ex.to);
    assert.ok(pieces.length>0);
    for (const {x,before,after,delta} of points) {
      assert.equal(before,versions[0](x),ex.id+' before '+x);
      assert.equal(after,versions[1](x),ex.id+' after '+x);
      assert.equal(delta,after-before);
      count++;
    }
  }
  assert.equal(count,generated.count);
  assert.equal(generated.cells,60);
  assert.throws(()=>openExample('constructor'),/No such/);
});

test('Independent anchors for the three policy changes and both insurance rates',async()=>{
  for (const [id,x,a,b] of [
    ['annual-donation',250,18770.50,18858],
    ['prize-ceiling',50000,(50000-33840)*2*.35,(50000-40000)*2*.35],
    ['insurance-band',8500,7377.487,7440.45]
  ]) {
    const point=openExample(id).points.find(p=>p.x===x);
    close(point.before,a); close(point.after,b);
  }
  const spec=scenario(examples.find(e=>e.id==='insurance-band'));
  const {before,after}=await analyze({module:spec.module,name:spec.name,args:spec.args,proposed:spec.proposed});
  assert.deepEqual(before,calculate(spec.args[0]));
  assert.equal(before.pension,510);
  assert.equal(before.pension,after.pension);
  assert.equal(before.income,after.income);
  close(before.national-after.national,797*(.07-.0104));
  close(before.health-after.health,797*(.0517-.0323));
  close(after.net-before.net,797*(.1217-.0427));
});

test('The editable salary preset matches the compiled rate and contribution amendment',async()=>{
  const spec=example('salary-compiler'), program=await comparison(spec);
  const live=compareSalary({profile:{points:2.25,pensionRate:6},
    proposed:{pensionRate:7,nationalHigh:600,healthHigh:450}});
  const r=program.scan(spec);
  assert.equal(r.status,'EXACT_GRID');
  assert.deepEqual(r.counts,{gain:2080,loss:1920,unchanged:1});
  assert.match(report(spec,r),/Maximum change at 40000/);
  for (const salary of [0,6890,7703,8000,10060,14000,19200,19210,24000,40000,51910,60130,60130.01]) {
    const pair=program.point({'0.salary':salary}), model=live.at(salary);
    for (const key of ['income','national','health','pension','net']) {
      assert.equal(pair.before[key],model.original[key]);
      assert.equal(pair.after[key],model.proposed[key]);
    }
  }
});

test('Imported threshold shifts have exact inclusive endpoints at every agora and replayable witnesses',async()=>{
  const spec=example('annual-donation');
  const r=await analyze(spec);
  assert.equal(r.status,'EXACT_GRID');
  assert.deepEqual(r.counts,{loss:9300,gain:0,unchanged:10701});
  assert.equal(r.equivalent,false);
  assert.equal(r.noLosers,false);
  assert.equal(r.firstDifference.x,207.01);
  assert.equal(r.min.delta,0);
  assert.equal(r.max.x,300);
  assert.equal(r.max.delta,105);
  assert.deepEqual(r.runs.map(s=>[s.from,s.to]),[[150,207],[207.01,300],[300.01,350]]);
  for (const w of [r.firstDifference,r.min,r.max]) {
    const p=r.pieces.find(s=>s.from<=w.x && s.to>=w.x);
    assert.equal(evaluate(p.before,w.x),w.before);
    assert.equal(evaluate(p.after,w.x),w.after);
    assert.equal(w.before,annualEstimate({...spec.args[0],donations:w.x}).income);
  }
  assert.equal(annualEstimate(spec.args[0]).income,18770.5);
});

test('Strictness and rounding mutations change only the requested operator',async()=>{
  const r=await analyze(example('strict-donation'));
  assert.equal(r.status,'EXACT_GRID');
  assert.deepEqual(r.counts,{gain:1,loss:0,unchanged:2});
  assert.equal(r.firstDifference.x,207);
  close(r.min.delta,-72.45);
  const module='donations.mjs';
  const round=repository().program(module).operators.find(op=>op.value==='round');
  const s=await analyze({module,name:'reconcilePayrollDonations',
    args:[{donations:250.02,taxableIncome:10000,taxAvailable:500,recordsVerified:true,payrollDonations:0,appliedCredit:0}],
    proposed:{edits:[{module,key:round.id,expected:'round',value:'floor'}]}});
  assert.equal(s.status,'POINT');
  assert.equal(s.before.difference,87.51);
  assert.equal(s.after.difference,87.50);
  const source='export const f=x=>(x) /* > */ >= (Math.floor(x));';
  const edits=transform(source).operators.map(({id,value})=>({key:id,expected:value,value:value==='floor'?'ceil':'>'}));
  assert.equal(transform(source,{lift:false,edits}).code,source.replace('>=','>').replace('floor','ceil'));
  assert.throws(()=>transform(source,{edits:[{...edits[0],value:'x()'}]}),/invalid operator/);
});

test('BigInt surcharge edits preserve exact underlying decimal rounding',async()=>{
  const module='tax.mjs',name='incomeTaxRoundedToAgorot';
  const edit={module,key:'@52:79',expected:{$bigint:'3'},value:{$bigint:'4'}};
  const spec={module,name,args:[{income:60130,year:2026}],proposed:{edits:[edit]},
    axis:'0.income',from:60130,to:61130,step:100,output:'',higherBetter:false};
  const r=await analyze(spec);
  assert.equal(r.status,'EXACT_GRID');
  assert.equal(r.max.delta,10);
  assert.equal(r.max.before,incomeTaxRoundedToAgorot({income:61130}));
  assert.ok(r.pieces.some(p=>p.after.some(([op])=>op==='bigint')));
  assert.equal(r.firstDifference.x,60230);
  assert.equal((await analyze({...spec,proposed:{edits:[{...edit,value:4}]}})).status,'UNSUPPORTED');
});

test('Decimal and BigInt graphs survive serialization on both sides of the 49-agorot cutoff',async()=>{
  const r=await analyze({module:'payroll-rounding.mjs',name:'payrollWholeShekels',args:[20],
    axis:'0',from:20,to:21,step:.01,output:'rounded',higherBetter:true});
  assert.equal(r.status,'EXACT_GRID');
  assert.ok(r.equivalent);
  assert.ok(r.pieces.length<=4);
  assert.equal(r.fallbacks,0);
  const pieces=JSON.parse(JSON.stringify(r.pieces));
  for (let i=0;i<=100;i++) {
    const x=(2000+i)/100;
    const p=pieces.find(row=>x>=row.from && x<=row.to);
    assert.equal(evaluate(p.before,x),i<=49?20:21);
  }
});

test('Child eligibility diagram and the live salary composition agree in every checked category',async()=>{
  const spec=example('child-amendment'), r=await analyze(spec), program=await comparison(spec);
  assert.equal(r.status,'EXACT_FINITE');
  assert.deepEqual(r.counts,{unchanged:56,gain:4});
  assert.equal(r.noLosers,true);
  assert.equal(r.max.delta,.5);
  assert.equal(r.nodes.length,4);
  for (const birthYear of spec.axes['0.birthYear']) for (const allocation of spec.axes['0.allocation']) {
    const inputs={'0.birthYear':birthYear,'0.allocation':allocation};
    const {before,after}=program.point(inputs);
    const change=[2024,2025].includes(birthYear) && allocation!=='column2'?.5:0;
    assert.equal(decision(familyDiagram,inputs).delta,change);
    for (const salary of [0,13000,14000,15000,100000]) {
      const pair=familyImpact({birthYear,allocation,salary});
      for (const [side,points] of [['before',before.points],['after',after.points]]) {
        assert.equal(pair[side].childPoints,points);
        assert.equal(pair[side].net,calculate({salary,pensionRate:6,points:2.25+points}).net);
      }
      close(pair.delta,Math.min(change*242,pair.before.income));
    }
  }
  assert.throws(()=>familyImpact({birthYear:2007,allocation:'unknown',salary:0}),/Outside/);
});

test('Schedule edits return a discrete effect and reject invalid dates',async()=>{
  const module='holiday-reporting.mjs';
  const edit={module,key:'schedule2026.4.1',expected:'2026-06-16',value:'2026-06-17'};
  const spec={module,name:'publishedReporting',args:[{year:2026,month:5,reportType:'advance'}],
    proposed:{edits:[edit]},axes:{'0.month':[4,5,6],'0.reportType':['advance','withholding']},output:'publishedDate'};
  const r=await analyze(spec);
  assert.equal(r.status,'EXACT_FINITE');
  assert.deepEqual(r.counts,{unchanged:5,changed:1});
  assert.deepEqual(r.firstDifference,{inputs:{'0.month':5,'0.reportType':'withholding'},before:edit.expected,after:edit.value});
  assert.equal((await analyze({...spec,proposed:{edits:[{...edit,value:'2026-02-29'}]}})).status,'UNSUPPORTED');
});

test('Reachability is separate from fixture changes and identifies individual output fields',async()=>{
  const result=await downstream(example('donation-edit'));
  assert.equal(result.status,'FIXTURES');
  assert.ok(result.reachable.length>new Set(result.changed.map(c=>c.file)).size);
  assert.ok(result.evaluated>result.changed.length);
  assert.ok(result.changed.some(c=>c.name==='annualEstimate' && c.fields.some(f=>f.path==='income' && f.delta<0)));
  assert.ok(result.changed.some(c=>c.name==='donationRelief'));
  await assert.rejects(downstream([{module:'app.mjs'}]),/Unreachable/);
});

test('Invalid cells break intervals and withhold equivalence and global extrema',async()=>{
  const spec=example('annual-donation');
  const r=await analyze({...spec,from:-1,to:1,step:1});
  assert.equal(r.status,'PARTIAL');
  assert.equal(r.failures,1);
  assert.equal(r.firstFailure.x,-1);
  assert.deepEqual(r.runs,[{from:0,to:1,group:'unchanged'}]);
  const child=example('child-amendment');
  const d=await analyze({...child,axes:{'0.allocation':['column2','invalid']}});
  assert.equal(d.status,'PARTIAL');
  assert.equal(d.counts.unresolved,1);
  for (const report of [r,d]) for (const field of ['min','max','noLosers','equivalent']) assert.ok(!(field in report));
});

test('Reject unknown inputs, stale edits, out-of-scope modules, aliasing and oversized grids',async()=>{
  const s=example('annual-donation'), edit=s.proposed.edits[0];
  for (const bad of [
    {name:'notARule'},{module:'../package.json'},{typo:true},{axis:'0.__proto__'},
    {from:0,to:10000,step:.01},{from:0,to:1,step:.03},{from:0,to:1,step:.001},
    {proposed:{set:{'0.donations':300}}},{proposed:{edits:[edit,edit]}},
    {proposed:{edits:[{...edit,expected:208}]}},{proposed:{edits:[{...edit,module:'prizes.mjs'}]}}
  ]) assert.equal((await analyze({...s,...bad})).status,'UNSUPPORTED',JSON.stringify(bad));
  assert.equal(grid({from:.29,to:.33,step:.01}).at(1),.30);
  const c=example('child-amendment');
  for (const axes of [{'0.birthYear':[2025,2025]},{'0':[null],'0.birthYear':[2024]},{}])
    assert.equal((await analyze({...c,axes})).status,'UNSUPPORTED');
});

test('CLI isolates invalid commands and exits nonzero on errors',()=>{
  const result=spawnSync(process.execPath,['impact/compiler/cli.mjs','constants','../package.json'],
    {cwd:new URL('../',import.meta.url),encoding:'utf8',windowsHide:true});
  assert.equal(result.status,1);
  assert.match(result.stderr,/Unknown MAS module/);
});
