import {isDeepStrictEqual} from 'node:util';
import {compileRule} from './repository.mjs';
import {graph,variable} from './trace.mjs';
import {evaluate} from '../../dist/rule-expression.mjs';
import {diagram} from './diagram.mjs';

function locate(root,path) {
  let parent,key;
  for (const part of path.split('.')) {
    if (root==null || !Object.hasOwn(root,part) || ['constructor','prototype','__proto__'].includes(part))
      throw RangeError('Missing or unsafe path '+path);
    parent=root;
    key=part;
    root=root[part];
  }
  return {parent,key,value:root};
}
function assign(args,path,value) {
  const {parent,key}=locate(args,path);
  parent[key]=value;
}
function coordinate(v) {
  const n=Math.round(v*100);
  if (!Number.isSafeInteger(n) || n/100!==v || Math.abs(v)>1e9) throw RangeError('Expected a grid amount through 1 billion with at most two decimals');
  return n;
}

export function grid({from,to,step}) {
  const a=coordinate(from), b=coordinate(to), d=coordinate(step);
  if (a>b || d<=0 || (b-a)%d || (b-a)/d>=1000000) throw RangeError('Use an aligned grid of 1 to 1,000,000 points');
  return {size:1+(b-a)/d, at:i=>(a+i*d)/100};
}

export function execute(rule,args) {
  // Unlike the optional expression trace this replay runs on plain data.
  // The original JS (with only the requested constants replaced) is an
  // independent oracle for the lifted operator and control-flow pass.
  const result=rule.lifted(...structuredClone(args));
  if (result instanceof Promise || typeof result==='function') throw TypeError('Expected synchronous data');
  const native=rule.native(...structuredClone(args));
  if (!isDeepStrictEqual(result,native)) throw Error('Compiled result failed native replay');
  return result;
}

// A lifted run proposes an ordered arithmetic DAG for a whole interval.
// Re-evaluate on every native pair. A mismatch starts a new interval.
// Unsupported native operations can always collapse to a singleton table
// entry, but never justify extrapolating a constant beyond checked points.
function candidate(fn,base,axis,x,select,actual) {
  try {
    const args=structuredClone(base);
    assign(args,axis,variable(x));
    const dag=graph(select(fn(...args)));
    if (Object.is(evaluate(dag,x),actual)) return {dag};
  } catch {
    // The concrete output below is independently available.
  }
  return {dag:Object.is(actual,-0)?[['literal',0],['u-',0]]:[['literal',actual]],fallback:true};
}

function matches(piece,{x,before,after}) {
  try {
    return Object.is(evaluate(piece.before,x),before) && Object.is(evaluate(piece.after,x),after);
  } catch {
    // A decimal split or BigInt conversion can become invalid when the
    // branch changes. Re-trace the next point against both native outputs.
    return false;
  }
}

function prepareArgs(args,overrides) {
  const result=structuredClone(args);
  if (!Array.isArray(result) || !overrides || Object.getPrototypeOf(overrides)!==Object.prototype)
    throw RangeError('Expected an argument list and a path-to-value override object');
  for (const [path,value] of Object.entries(overrides)) assign(result,path,structuredClone(value));
  return result;
}

export async function comparison({module,name,args,original={},proposed={}}) {
  const sides=await Promise.all([original,proposed].map(async spec=>{
    const {edits=[],set={}}=spec;
    if (Object.keys(spec).some(k=>!['edits','set'].includes(k))) throw RangeError('Unknown version field');
    return {...await compileRule({module,name,edits}),args:prepareArgs(args,set)};
  }));
  function checkAxis(path) {
    locate(args,path);
    if ([original,proposed].some(spec=>Object.keys(spec.set??{}).some(k=>
      k===path || k.startsWith(path+'.') || path.startsWith(k+'.')))) throw RangeError('Do not override the independent variable');
  }
  function pair(modify) {
    return sides.map(side=>{
      const inputs=structuredClone(side.args);
      modify?.(inputs);
      return execute(side,inputs);
    });
  }
  function point(overrides={}) {
    Object.keys(overrides).forEach(checkAxis);
    const [before,after]=pair(xs=>{for(const [k,v] of Object.entries(overrides)) assign(xs,k,structuredClone(v));});
    return {before,after,equivalent:isDeepStrictEqual(before,after)};
  }
  function scan(config) {
    const {axis,output,higherBetter}=config;
    if (typeof higherBetter!=='boolean' || typeof output!=='string' || !axis) throw RangeError('Specify axis, output and higherBetter');
    const {size,at}=grid(config);
    checkAxis(axis);
    for (const side of sides) {
      if (!Number.isFinite(locate(side.args,axis).value)) throw RangeError('A numerical axis is required');
    }
    const select=result=>output===''?result:locate(result,output).value;
    function evaluatePair(x) {
      const [before,after]=pair(inputs=>assign(inputs,axis,x)).map(select);
      const delta=after-before;
      if (![before,after,delta].every(Number.isFinite)) throw RangeError('Output is missing or non-numeric');
      return {x,before,after,delta};
    }
    const counts={gain:0,loss:0,unchanged:0}, runs=[], pieces=[];
    let min,max,failures=0,firstFailure,firstDifference,retraces=0,fallbacks=0,last,active;
    for (let i=0;i<size;i++) {
      const x=at(i);
      let point;
      try { point=evaluatePair(x); } catch (e) {
        firstFailure??={x,reason:String(e.message)};
        failures++;
        active=last=null;
        continue;
      }
      if (!min || point.delta<min.delta) min=point;
      if (!max || point.delta>max.delta) max=point;
      const signed=higherBetter?point.delta:-point.delta;
      const group=signed>0?'gain':signed<0?'loss':'unchanged';
      counts[group]++;
      if (signed!==0) firstDifference??=point;
      if (last?.group!==group) {
        last={from:x,to:x,group};
        runs.push(last);
      } else last.to=x;
      if (active && matches(active,point)) {
        active.to=x;
      } else {
        const [a,b]=sides.map((side,j)=>candidate(side.lifted,side.args,axis,x,select,j?point.after:point.before));
        retraces++;
        fallbacks+=Number(!!a.fallback)+Number(!!b.fallback);
        active={from:x,to:x,before:a.dag,after:b.dag};
        pieces.push(active);
      }
    }
    for (const w of new Set([firstDifference,min,max])) {
      if (w && !isDeepStrictEqual(w,evaluatePair(w.x))) throw Error('Witness replay changed');
    }
    const result={status:failures?'PARTIAL':'EXACT_GRID', size, counts, failures, firstFailure,
      firstDifference, runs, pieces, retraces, fallbacks, fingerprint:sides[0].fingerprint};
    if (!failures) Object.assign(result,{min,max,equivalent:!firstDifference,noLosers:counts.loss===0});
    return result;
  }
  function finite({axes,output='',higherBetter}) {
    Object.keys(axes).forEach(checkAxis);
    return diagram(point,axes,x=>output===''?x:locate(x,output).value,higherBetter);
  }
  return {point,scan,finite};
}

export async function analyze(spec) {
  try {
    const {module,name,args,original,proposed,axis,axes,from,to,step,output,higherBetter,...extra}=spec;
    if (Object.keys(extra).length) throw RangeError('Unexpected fields: '+Object.keys(extra));
    const program=await comparison({module,name,args,original,proposed});
    if (axes!==undefined) {
      if ([axis,from,to,step].some(x=>x!==undefined)) throw RangeError('Choose either axes or a grid');
      return program.finite({axes,output,higherBetter});
    }
    if (axis===undefined) {
      if ([from,to,step,output,higherBetter].some(x=>x!==undefined)) throw RangeError('Missing axis for sweep');
      return {status:'POINT',...program.point()};
    }
    return program.scan({axis,from,to,step,output,higherBetter});
  } catch(e) {
    return {status:e instanceof RangeError || e instanceof TypeError?'UNSUPPORTED':'UNKNOWN',reason:e.message};
  }
}
