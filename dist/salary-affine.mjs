// Continuous decimal interpretation of the salary formula. Every piece
// starts at an inclusive rational salary and extends to the next start.
function ratio(n, d = 1n) {
  if (!d) throw new RangeError('Division by zero');
  if (d < 0n) return ratio(-n, -d);
  let a = n < 0n ? -n : n, b = d;
  while (b) [a, b] = [b, a % b];
  return {n: n / a, d: d / a};
}
function decimal(value) {
  const [digits, power = '0'] = String(value).split('e');
  const scale = (digits.split('.')[1]?.length ?? 0) - Number(power);
  return ratio(BigInt(digits.replace('.', '')) * 10n ** BigInt(Math.max(0, -scale)), 10n ** BigInt(Math.max(0, scale)));
}
const zero = ratio(0n);
const add = (a, b) => ratio(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => ratio(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => ratio(a.n * b.n, a.d * b.d);
const div = (a, b) => ratio(a.n * b.d, a.d * b.n);
const cmp = (a, b) => a.n * b.d - b.n * a.d;
const number = a => Number(a.n) / Number(a.d);
const exact = a => a.d === 1n ? String(a.n) : a.n + '/' + a.d;
const line = (m,b,at=zero) => ({at,m,b});
const pieces = x => Array.isArray(x) ? x : [line(zero,decimal(x))];
const value = (p,x) => add(mul(p.m,x),p.b);
const root = p => p.m.n ? div(sub(zero,p.b),p.m) : null;
const variable = [line(ratio(1n),zero)];

function combine(left, right, op) {
  const a = pieces(left), b = pieces(right), result = [];
  function emit(at, p) {
    const last = result.at(-1);
    if (!last || cmp(last.m,p.m) || cmp(last.b,p.b)) result.push(line(p.m,p.b,at));
  }
  let i = 0, j = 0, at = zero;
  for (;;) {
    const x = a[i], y = b[j], s = a[i+1]?.at, t = b[j+1]?.at;
    const end = !s || (t && cmp(t,s) < 0n) ? t : s;
    if (op === 'min' || op === 'max') {
      const diff = line(sub(x.m,y.m),sub(x.b,y.b));
      const sign = value(diff,at).n || diff.m.n;
      const chooseLeft = op === 'min' ? sign <= 0n : sign >= 0n;
      emit(at, chooseLeft ? x : y);
      const cut = root(diff);
      if (cut && cmp(cut,at) > 0n && (!end || cmp(cut,end) < 0n)) emit(cut, chooseLeft ? y : x);
    } else if (op === mul || op === div) {
      if (y.m.n) throw new RangeError('Only constant multipliers and divisors are supported');
      emit(at,line(op(x.m,y.b),op(x.b,y.b)));
    } else emit(at,line(op(x.m,y.m),op(x.b,y.b)));
    if (!end) break;
    if (end === s) i++;
    if (t && !cmp(t,end)) j++;
    at = end;
  }
  return result;
}
const ops = Object.fromEntries(Object.entries({add,sub,mul,div,min:'min',max:'max'})
  .map(([key, op]) => [key,(a,b) => combine(a,b,op)]));

// Signs describe open intervals. Report endpoint signs separately so
// zero crossings and isolated equalities never disappear during merging.
function describe(xs) {
  const result = [];
  for (let i = 0; i < xs.length; i++) {
    const p = xs[i], end = xs[i+1]?.at, cross = root(p);
    const starts = [p.at];
    if (cross && cmp(cross,p.at)>0n && (!end || cmp(cross,end)<0n)) starts.push(cross);
    for (const start of starts) {
      const v = value(p,start);
      result.push({from:exact(start), salary:number(start), slope:exact(p.m), intercept:exact(p.b),
        change:number(v), signAt:Math.sign(number(v)), signAfter:Math.sign(number(v) || number(p.m))});
    }
  }
  return result;
}

export function salaryRegions(before, after, keys) {
  const a = before(variable,ops), b = after(variable,ops);
  return Object.fromEntries(keys.map(k => [k,describe(ops.sub(b[k],a[k]))]));
}
