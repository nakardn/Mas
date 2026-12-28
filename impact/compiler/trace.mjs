import {operation} from '../../dist/rule-expression.mjs';

class Scalar {
  constructor(value,op,args) {
    this.value=value;
    this.op=op;
    this.args=args;
  }
  [Symbol.toPrimitive]() { return this.value; }
  // Several engine paths parse the decimal spelling of a Number and
  // accumulate in BigInt. Keep the actual spelling and split positions.
  toString(...args) {
    return args.length?this.value.toString(...args):lift('String',[this]);
  }
  get length() { return lift('length',[this]); }
  split(separator,...rest) {
    const parts=this.value.split(separator,...rest);
    if (rest.length || !(separator==='.' || String(separator)==='/[eE]/')) return parts;
    return parts.map((part,i)=>lift(separator==='.'?'decimalPart':'exponentPart',[this,i]));
  }
}
export const variable = x => new Scalar(x,'x',[]);
export const condition = x => x instanceof Scalar ? x.value : x;

const supported=v=>Number.isFinite(v)||typeof v==='bigint'||typeof v==='string' && /^[0-9eE.+-]*$/.test(v);
function lift(op,args) {
  const result=operation(op,...args.map(condition));
  if (!supported(result) || !args.some(x=>x instanceof Scalar)) return result;
  if (args.some(x=>!(x instanceof Scalar) && !supported(x))) return result;
  return new Scalar(result,op,args);
}

export const call = (op,...args) => lift(op,args);
// Some MAS functions store arithmetic as first-class callbacks, including
// the salary formula's min/max operators.
export const math=Object.fromEntries(['abs','min','max','floor','ceil','trunc','round','pow','sqrt','sign','log','exp']
  .map(name=>[name,(...args)=>call(name,...args)]));
export const unary = (op,a) => lift('u'+op,[a]);
export function binary(op,a,b) {
  if (!(a instanceof Scalar || b instanceof Scalar)) return operation(op,a,b);
  return lift(op,[a,b]);
}

// Compact the live slice only. Equal ordered operands share an expression
// even when they came from different executions. Keep subtraction order.
export function graph(value) {
  const nodes=[], index=new Map(), visited=new Map();
  function intern(v) {
    if (Object.is(v,-0)) throw RangeError('Unserializable signed zero');
    if (visited.has(v)) return visited.get(v);
    if (nodes.length>4096) throw RangeError('Expression budget exceeded');
    if (!(v instanceof Scalar) && !supported(v)) throw RangeError('Unserializable value');
    const node=v instanceof Scalar?[v.op,...v.args.map(intern)]:
      typeof v==='bigint'?['bigint',String(v)]:typeof v==='string'?['string',v]:['literal',v];
    const key=node.join(':');
    if (!index.has(key)) {
      index.set(key,nodes.length);
      nodes.push(node);
    }
    visited.set(v,index.get(key));
    return index.get(key);
  }
  intern(value);
  return nodes;
}
