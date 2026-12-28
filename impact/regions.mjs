// All x, c and outputs are integer agorot. Raw tax numerators use 1/100
// of an agora. Each line represents (slope * x + intercept) / 100.
function lineAt(rule, x) {
  let slope = 0, intercept = 0;
  for (const {start, end, percent} of rule.bands) {
    if (x < start) break;
    if (x < end) {
      slope += percent;
      intercept -= start * percent;
    } else intercept += (end - start) * percent;
  }
  if (x >= rule.surcharge) {
    slope += rule.extra;
    intercept -= rule.surcharge * rule.extra;
  }
  return {slope, intercept};
}

export function regions({old, next, income: [low, high]}) {
  const cuts = new Set([low, high + 1]);
  for (const rule of [old, next]) {
    for (const x of [rule.surcharge, ...rule.bands.map(b => b.start)]) {
      if (low < x && x <= high) cuts.add(x);
    }
  }
  const sorted = [...cuts].sort((a, b) => a - b);
  return sorted.slice(0, -1).map((from, i) => ({
    from, to: sorted[i + 1] - 1, old: lineAt(old, from), next: lineAt(next, from)
  }));
}

export function gross(line, x) {
  return Math.floor((line.slope * x + line.intercept + 50) / 100);
}

// For x = first + 100*k, rounded gross tax is affine in k. Partition
// where the ordering of the two residual taxes and the credit bounds
// changes. Isolate equality at integer roots (essential for strict signs).
export function* cells(region, profile, domain) {
  const {from, to, old, next} = region;
  const [low, high] = domain.credits;
  for (let first = from; first <= Math.min(to, from + 99); first++) {
    const end = Math.floor((to - first) / 100) + 1;
    const a = gross(old, first) - profile.oldCredit;
    const b = gross(next, first) - profile.newCredit;
    const cuts = new Set([0, end]);
    function cross(offset, slope) {
      if (!slope) return;
      const root = Math.floor(-offset / slope);
      if (root > 0 && root < end) cuts.add(root);
      if (root + 1 > 0 && root + 1 < end) cuts.add(root + 1);
    }
    cross(a - b, old.slope - next.slope);
    for (const bound of [low, high]) {
      cross(a - bound, old.slope);
      cross(b - bound, next.slope);
    }
    const ordered = [...cuts].sort((p, q) => p - q);
    function edge(k) {
      const A = a + k * old.slope, B = b + k * next.slope;
      return {x: first + k * 100, A, B, lo: domain.previouslyUntaxed ? Math.max(low, A) : low, hi: high};
    }
    for (let i = 1; i < ordered.length; i++) {
      const left = edge(ordered[i - 1]);
      if (left.lo <= high) yield [left, edge(ordered[i] - 1)];
    }
  }
}

// At fixed x the affected credits form one prefix. Its width is affine
// throughout each cell, so summing both edges counts even enormous grids.
export function population([left, right]) {
  const length = BigInt((right.x - left.x) / 100 + 1);
  function sum(width) {
    return BigInt(width(left) + width(right)) * length / 2n;
  }
  const total = sum(e => e.hi - e.lo + 1);
  const changed = left.A === left.B ? 0n :
    sum(e => Math.max(0, Math.min(e.hi + 1, Math.max(e.A, e.B)) - e.lo));
  return {winners: left.A > left.B ? changed : 0n, losers: left.A < left.B ? changed : 0n,
    unaffected: total - changed};
}

export function* vertices([left, right]) {
  for (const edge of left.x === right.x ? [left] : [left, right]) {
    const {lo, hi, A, B} = edge;
    yield [edge, lo];
    if (hi !== lo) yield [edge, hi];
    if (lo < A && A < hi) yield [edge, A];
    if (lo < B && B < hi && B !== A) yield [edge, B];
  }
}
