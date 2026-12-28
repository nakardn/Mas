import {examples} from './rule-examples.mjs';
import {recipes} from './rule-recipes.mjs';
import {evaluate,formula} from './rule-expression.mjs';

export function openExample(id) {
  const example=examples.find(e=>e.id===id);
  if (!example || !Object.hasOwn(recipes,id)) throw RangeError('No such compiled comparison');
  const {pieces}=recipes[id];
  const points=[];
  let i=0;
  const start=Math.round(example.from*100), end=Math.round(example.to*100);
  for (let n=start; n<=end; n+=Math.round(example.step*100)) {
    const x=n/100;
    while (i<pieces.length && pieces[i].to<x) i++;
    const row=pieces[i];
    if (!row || x<row.from) throw Error('Gap in compiled comparison');
    const before=evaluate(row.before,x), after=evaluate(row.after,x);
    if (!Number.isFinite(after-before)) throw Error('Invalid expression result');
    points.push({x,before,after,delta:after-before});
  }
  return {example,points,verification:'EXACT_GRID',
    pieces:pieces.map(({from,to,before,after})=>({from,to,before:formula(before,1200),after:formula(after,1200)}))};
}
