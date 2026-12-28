// Probe categorical behavior independently from the arithmetic tracing audit.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {cases} from './index.mjs';
import {comparison} from '../compiler/compare.mjs';

// Derive alternative values from actual fixtures, never from guessed names.
// Keep only common scalar paths. Dates and codes are distinct diagnostics.
function alternatives(first,second) {
  const found=[];
  function visit(a,b,path) {
    if (a===b || typeof a!==typeof b) return;
    if (a && b && typeof a==='object' && Array.isArray(a)===Array.isArray(b)) {
      for (const [key,v] of Object.entries(a)) {
        if (!Object.hasOwn(b,key)||!key||key.includes('.')||['__proto__','prototype','constructor'].includes(key)) continue;
        visit(v,b[key],path?path+'.'+key:key);
      }
      return;
    }
    const both=re=>typeof a==='string' && re.test(a) && re.test(b);
    const kind=typeof a==='boolean'?'boolean':
      both(/^[a-zA-Z][a-zA-Z0-9_-]{0,47}$/)?'code':
      both(/^\d{4}-\d{2}-\d{2}$/)?'date':
      Number.isFinite(a)&&Number.isFinite(b)?'number':null;
    if (kind && !/(?:label|description|record|note|evidence|reference|name|comment)$/i.test(path))
      found.push({path,a,b,kind});
  }
  visit(first,second,'');
  const order=['boolean','code','date','number'];
  return found.sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind));
}

// Independent calls against ordinary dist modules, without using the
// compiler's value-assignment helpers or its decision tree construction.
function replay(run,base,settings) {
  const args=structuredClone(base);
  for (const [key,value] of Object.entries(settings)) {
    const parts=key.split('.'), last=parts.pop();
    parts.reduce((node,k)=>node[k],args)[last]=value;
  }
  try { return {ok:true,value:run(...args)}; }
  catch { return {ok:false}; }
}

function classify(report,inputs) {
  let node=report.nodes[report.root];
  for (let i=0;node.axis;i++) {
    assert.ok(i<Object.keys(inputs).length && Object.hasOwn(inputs,node.axis));
    const match=node.edges.filter(e=>e.values.includes(inputs[node.axis]));
    assert.equal(match.length,1,'Overlapping or missing edges');
    node=report.nodes[match[0].next];
  }
  return node.group;
}

async function verify(first,second) {
  const {module,name,args}=first;
  const available=alternatives(args,second.args);
  if (!available.length || available[0].kind==='number') return;
  // Reserve one other differing input for a cross-scenario check where
  // possible. With only one path, verify the identical-version diagram.
  const edit=available.length>1 ? available.pop() : undefined;
  const selected=available.filter(x=>x.kind!=='number').slice(0,3);
  const axes=Object.fromEntries(selected.map(x=>[x.path,[x.a,x.b]]));
  const set=edit?{[edit.path]:edit.b}:{};
  const program=await comparison({module,name,args,proposed:{set}});
  const report=program.finite({axes});
  const original=(await import('../../dist/'+module))[name];
  const counts={};
  let witness;
  for (let mask=0;mask<2**selected.length;mask++) {
    const inputs=Object.fromEntries(selected.map((x,i)=>[x.path,mask & 2**(selected.length-1-i)?x.b:x.a]));
    const a=replay(original,args,inputs), b=replay(original,args,{...inputs,...set});
    const group=!a.ok||!b.ok?'unresolved':isDeepStrictEqual(a.value,b.value)?'unchanged':'changed';
    if (group==='changed') witness??={inputs,before:a.value,after:b.value};
    assert.equal(classify(report,inputs),group,module+'#'+name+' '+JSON.stringify(inputs));
    counts[group]=(counts[group]??0)+1;
  }
  assert.equal(report.size,2**selected.length);
  assert.deepStrictEqual(report.counts,counts);
  assert.deepStrictEqual(report.firstDifference,witness);
  assert.equal(report.status,counts.unresolved?'PARTIAL':'EXACT_FINITE');
  assert.equal(report.equivalent,counts.unresolved?undefined:!counts.changed);
  return {module,name,axes,set,kinds:selected.map(x=>x.kind),counts,size:report.size,nodes:report.nodes.length};
}

export async function probeFinite() {
  const byRule=new Map(), results=[];
  for (const row of cases) {
    const key=row.module+'#'+row.name;
    if (!byRule.has(key)) byRule.set(key,[]);
    byRule.get(key).push(row);
  }
  for (const [first,second] of byRule.values()) {
    if (!second) continue;
    const result=await verify(first,second);
    if (result) results.push(result);
  }
  return {exports:byRule.size,results};
}

function summary({exports,results}) {
  const total=key=>results.reduce((s,r)=>s+(r.counts[key]??0),0);
  const count=fn=>results.filter(fn).length;
  const all=results.reduce((s,r)=>s+r.size,0);
  const edited=count(r=>Object.keys(r.set).length);
  return [
    '# Finite-domain checks across MAS','',
    'Run `node impact/corpus/finite.mjs` to regenerate, `--check` to verify the summary, or `--json` to inspect the chosen axes and outcomes by export.',
    '',`Checked ${results.length} of ${exports} rule exports over ${all} input combinations. ${exports-results.length} lacked a second case with a differing eligible categorical input.`,
    '', '| Checked subset | Exports |','|---|---:|',
    ...['boolean','code','date'].map(key=>`| Includes a ${key} axis | ${count(r=>r.kinds.includes(key))} |`),
    `| Two or more axes | ${count(r=>r.kinds.length>1)} |`,
    `| Separate scenario edit | ${edited} |`,
    `| Identical versions only | ${results.length-edited} |`,
    `| Complete diagrams | ${count(r=>!r.counts.unresolved)} |`,
    `| Partial diagrams | ${count(r=>r.counts.unresolved)} |`,
    `| Changed and unchanged outputs both observed | ${count(r=>r.counts.changed&&r.counts.unchanged)} |`,
    '',`The original calls yielded ${total('changed')} changed, ${total('unchanged')} unchanged and ${total('unresolved')} unresolved pairs. Every decision path, outcome count, first changed witness and equivalence status was checked independently against the original modules. A novel combination can fail a validation gate. Such pairs stay unresolved and prevent a universal result.`,
    '', 'Axes use distinct fixture values at shared paths, preferring booleans, then short code-shaped strings and ISO date strings. The heuristic cannot establish statutory membership. With multiple differing fields, one field is reserved for a separate input change and up to three categorical axes remain. Other inputs stay fixed at the first fixture. Results by axis type overlap.',
    '', 'These are whole-output comparisons, including status fields, labels and returned inputs. A difference need not be monetary or establish the impact of a legislative amendment. This diagnostic complements [numeric tracing](PROBE.md). It does not imply a rule has a verified general arithmetic formula.',''
  ].join('\n');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const result=await probeFinite();
  if (process.argv.includes('--json')) console.log(JSON.stringify(result));
  else {
    const text=summary(result), file=new URL('./FINITE.md',import.meta.url);
    if (process.argv.includes('--check')) assert.equal(readFileSync(file,'utf8').replaceAll('\r\n','\n'),text);
    else writeFileSync(file,text);
    console.log(text);
  }
}
