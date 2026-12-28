import {familyDiagram} from './rule-recipes.mjs';
import {childPoints} from './credit-points.mjs';
import {calculate} from './tax.mjs';

// Constant subtrees in the effect diagram can skip an axis. Check all
// input coordinates against the original domain before following edges.
export function decision({axes,root,nodes},values) {
  for (const [path,choices] of Object.entries(axes)) {
    if (!choices.includes(values[path])) throw RangeError('Outside the checked domain for '+path);
  }
  let node=nodes[root];
  while (node.axis) {
    const edge=node.edges.find(e=>e.values.includes(values[node.axis]));
    node=nodes[edge.next];
  }
  return node;
}

export function familyImpact({birthYear,allocation,salary}) {
  if (!Number.isInteger(salary)||salary<0||salary>100000) throw RangeError('Salary outside this example');
  const {delta}=decision(familyDiagram,{'0.birthYear':birthYear,'0.allocation':allocation});
  const baseline=childPoints({year:2026,birthYear,allocation}).points;
  function paycheck(child) {
    const totalPoints=2.25+child;
    return {...calculate({salary,points:totalPoints,pensionRate:6}),childPoints:child,totalPoints};
  }
  const before=paycheck(baseline), after=paycheck(baseline+delta);
  return {before,after,delta:after.net-before.net};
}
