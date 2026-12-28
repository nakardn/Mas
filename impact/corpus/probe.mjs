// Test discovery, not policy recommendations. Choose a local numeric axis
// from real calls and request the same calculation on both compiler sides.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {cases} from './index.mjs';
import {comparison} from '../compiler/compare.mjs';
import {compileRule} from '../compiler/repository.mjs';
import {evaluate} from '../../dist/rule-expression.mjs';

const descriptions = {
  arithmetic:'A changing, non-echo output shares one x-dependent arithmetic graph across neighboring values.',
  literals:'A changing, non-echo output needs separate constant pieces. This can reflect branching or loss of symbolic information.',
  fallback:'Changing non-echo values required a fallback or multiple traces without one shared arithmetic graph.',
  echo:'A changing scalar only repeats the input values on the tested grid.',
  flat:'A numeric output exists but no common numeric leaf changed on these probes.',
  nonnumeric:'No numeric leaf was available across two accepted calls.',
  rejected:'No supported neighbor was accepted.',
  untested:'No eligible numerical input axis was found.'
};
const rank = kind=>Object.keys(descriptions).indexOf(kind);
const preferred = (a,b)=>rank(a.kind)<=rank(b.kind)?a:b;

function leaves(data) {
  const values = new Map();
  function visit(value,path,depth) {
    if (Number.isFinite(value)) values.set(path,value);
    if (!value || typeof value!=='object' || depth>=8 || values.size>=512) return;
    for (const [k,v] of Object.entries(value)) {
      if (!k || k.includes('.') || ['__proto__','prototype','constructor'].includes(k)) continue;
      visit(v,path ? path+'.'+k : k, depth+1);
      if (values.size>=512) return;
    }
  }
  visit(data,'',0);
  return values;
}

function inputs(args) {
  const axes = [...leaves(args)].filter(([,n])=>Math.abs(n)<=1e9 && Math.round(n*100)/100===n);
  // Prefer amounts to calendar controls or enum codes, without assuming
  // that their labels determine the meaning of the output.
  const priority = ([key,x]) => /year|month|age|day|code|index/i.test(key) ? 0 : Math.abs(x)>=10 ? 2 : 1;
  return axes.sort((a,b)=>priority(b)-priority(a)).slice(0,8);
}

function acceptedNeighbor(rule,program,args,axis,x) {
  const input=structuredClone(args);
  const keys=axis.split('.'), last=keys.pop();
  keys.reduce((parent,key)=>parent[key],input)[last]=x;
  // Reject a perturbation only when MAS itself rejects it. Any unexpected
  // compiler exception on a supported input must fail the probe.
  try { if (rule.native(...input)==null) return; } catch { return; }
  return {x,values:leaves(program.point({[axis]:x}).before)};
}

function inspect(program,axis,step,points) {
  let best = {kind:'nonnumeric',axis};
  const candidates = [];
  for (const [path] of points[0].values) {
    if (!points.every(p=>p.values.has(path))) continue;
    if (points.every(p=>p.values.get(path)===points[0].values.get(path))) best={kind:'flat',axis,output:path};
    else if (points.every(p=>p.values.get(path)===p.x)) candidates.push({path,echo:true});
    else candidates.push({path,echo:false});
  }
  for (const {path,echo} of candidates.sort((a,b)=>Number(a.echo)-Number(b.echo)).slice(0,4)) {
    const config={axis,step,from:points[0].x,to:points.at(-1).x,output:path,higherBetter:true};
    const r=program.scan(config);
    if (r.status!=='EXACT_GRID' || !r.equivalent) throw Error('Inconsistent compiler self-comparison '+JSON.stringify(config));
    // Inspect the first piece and every continuation, including both ends
    // of a shared graph. A bare x or two unrelated literals is insufficient.
    for (const p of points) {
      const piece=r.pieces.find(part=>p.x>=part.from && p.x<=part.to);
      if (!piece || !Object.is(evaluate(piece.before,p.x),p.values.get(path)))
        throw Error('Piece replay failed for '+JSON.stringify(config));
    }
    const first=r.pieces[0].before;
    const arithmetic=r.pieces.length===1 && first.length>1 && first.some(node=>node[0]==='x');
    const literalOnly=r.pieces.every(p=>p.before.length===1 && p.before[0][0]==='literal');
    const kind=echo?'echo':arithmetic?'arithmetic':literalOnly && !r.fallbacks?'literals':'fallback';
    best=preferred(best,{kind,...config,graphs:r.pieces.length,nodes:first.length,fallbacks:r.fallbacks});
    if (kind==='arithmetic') break;
  }
  return best;
}

export async function probe() {
  const perRule=new Map();
  let neighbors=0,rejected=0;
  for (const [index,row] of cases.entries()) {
    const {module,name,args}=row, key=module+'#'+name;
    const rule=await compileRule(row), program=await comparison(row);
    const original=leaves(program.point().before);
    let best=perRule.get(key)??{kind:'untested',index,key};
    for (const [axis,x] of inputs(args)) {
      if (best.kind==='arithmetic') break;
      const step=Number.isInteger(x)?1:.01;
      const points=[{x,values:original}];
      for (const sign of [-1,1]) {
        const y=(Math.round(x*100)+sign*Math.round(step*100))/100;
        if (Math.abs(y)>1e9 || (x>=0 && y<0)) continue;
        const p=acceptedNeighbor(rule,program,args,axis,y);
        if (p) {points.push(p);neighbors++;} else rejected++;
      }
      const candidate=points.length<2?{kind:'rejected'}:inspect(program,axis,step,points.sort((a,b)=>a.x-b.x));
      best=preferred(best,{index,key,...candidate});
    }
    perRule.set(key,best);
  }
  return {fixtures:cases.length,neighbors,rejected,results:[...perRule.values()]};
}

function summary({fixtures,neighbors,rejected,results}) {
  const lines=['# Numeric tracing across MAS','',
    'Rebuild with `node impact/corpus/probe.mjs`. Use `--check` to check this summary or `--json` for each export, case index, selected axis and result field.',
    '',`The probe executed ${fixtures} fixtures for ${results.length} inventory exports, with ${neighbors} accepted neighboring inputs and ${rejected} rejected perturbations. Every fixture and accepted neighbor was checked against the original implementation.`,
    '', '| Strongest observed result | Exports | Meaning |','|---|---:|---|'];
  for (const [kind,description] of Object.entries(descriptions)) {
    const group=results.filter(row=>row.kind===kind);
    lines.push(`| ${kind} | ${group.length} | ${description} |`);
  }
  lines.push('','The search tries up to eight finite numeric leaves with at most two decimal places per fixture, favoring amounts. It varies one input by one unit or by 0.01 for fractional inputs, skips negative neighbors for nonnegative values and stays within ±1 billion. An exception or nullish MAS result rejects that perturbation. A returned review state can still count as a successful invocation.',
    '', 'For each axis it tests up to four changing output leaves, preferring non-echoes. The probe runs an identical-version comparison and replays every selected piece on all two or three grid values. A disagreement fails the run. The first applicable category in the table wins per export, and search stops on arithmetic success.',
    '', 'These are local tracing diagnostics. They provide no guarantee for other inputs, policy changes, untested branches or legal eligibility. A constant piece may conceal an arithmetic expression the compiler cannot recover.','');
  return lines.join('\n');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const result=await probe();
  if (process.argv.includes('--json')) console.log(JSON.stringify(result));
  else {
    const text=summary(result), file=new URL('./PROBE.md',import.meta.url);
    if (process.argv.includes('--check')) {
      if (readFileSync(file,'utf8').replaceAll('\r\n','\n')!==text) throw Error('Stale corpus probe summary');
    } else writeFileSync(file,text);
    console.log(text);
  }
}
