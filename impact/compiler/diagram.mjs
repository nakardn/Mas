import {isDeepStrictEqual} from 'node:util';

// Ordered multi-valued decision diagram. A node tests one independent
// domain path. Interned subtrees identify equal behavior, so axes that do
// not change the outcome disappear from the result. All leaves are total
// over their explicit input cells, including evaluation failures.
export function diagram(point,axes,select,higherBetter) {
  if (!axes || Object.getPrototypeOf(axes)!==Object.prototype) throw RangeError('Expected domain axes');
  const keys=Object.keys(axes);
  if (!keys.length || keys.length>20) throw RangeError('Specify 1 to 20 axes');
  let size=1;
  for (const key of keys) {
    if (keys.some(other=>key.startsWith(other+'.'))) throw RangeError('Overlapping axes');
    const data=axes[key];
    if (!Array.isArray(data)||!data.length||data.some(v=>typeof v!=='string' && typeof v!=='boolean' &&
      !Number.isFinite(v) && v!==null) || new Set(data).size!==data.length) throw RangeError('Supply distinct scalar values for '+key);
    size*=data.length;
  }
  if (size>1000000) throw RangeError('Domain exceeds 1,000,000 combinations');
  const numeric=typeof higherBetter==='boolean';
  if (higherBetter!==undefined && !numeric) throw RangeError('Expected boolean higherBetter');
  const counts={},nodes=[],known=new Map(),values={};
  let min,max,firstDifference,firstFailure;
  function intern(entry) {
    const k=JSON.stringify(entry);
    if (!known.has(k)) { known.set(k,nodes.length);nodes.push(entry); }
    return known.get(k);
  }
  function leaf() {
    let result;
    try {
      const {before,after}=point(values);
      const a=select(before), b=select(after);
      if (numeric) {
        if (![a,b,b-a].every(Number.isFinite)) throw RangeError('Expected a numeric result');
        const delta=b-a;
        const group=delta===0?'unchanged':(delta>0)===higherBetter?'gain':'loss';
        const w={inputs:{...values},before:a,after:b,delta};
        if (!min || min.delta>delta) min=w;
        if (!max || max.delta<delta) max=w;
        if (delta!==0) firstDifference??=w;
        result={group,delta};
      } else {
        const changed=!isDeepStrictEqual(a,b);
        if (changed) firstDifference??={inputs:{...values},before:a,after:b};
        result={group:changed?'changed':'unchanged'};
      }
    } catch (e) {
      firstFailure??={inputs:{...values},reason:e.message};
      result={group:'unresolved'};
    }
    counts[result.group]=(counts[result.group]??0)+1;
    return intern(result);
  }
  function branch(i) {
    if (i===keys.length) return leaf();
    const key=keys[i], groups=new Map();
    for (const val of axes[key]) {
      values[key]=val;
      const next=branch(i+1);
      if (!groups.has(next)) groups.set(next,[]);
      groups.get(next).push(val);
    }
    if (groups.size===1) return groups.keys().next().value;
    return intern({axis:key,edges:Array.from(groups,([next,values])=>({next,values}))});
  }
  const root=branch(0);
  const result={status:firstFailure?'PARTIAL':'EXACT_FINITE',size,counts,firstFailure,firstDifference,root,nodes};
  for (const w of new Set([min,max,firstDifference])) if (w) {
    const {before,after}=point(w.inputs);
    if (!isDeepStrictEqual(select(before),w.before)||!isDeepStrictEqual(select(after),w.after))
      throw Error('Diagram witness mismatch');
  }
  if (!firstFailure) {
    result.equivalent=!firstDifference;
    if (numeric) Object.assign(result,{min,max,noLosers:!counts.loss});
  }
  return result;
}
