import {formula} from '../../dist/rule-expression.mjs';

// A compact view of compare's machine-readable result. Preserve the
// shortest round-trippable JS representation so small effects stay visible.
export function report(spec,result) {
  const {module,name,axis,axes,from,to,step,output,higherBetter}=spec;
  const {status,counts,firstDifference,firstFailure,min,max,pieces,nodes}=result;
  const lines=['# MAS comparison','',module+' · '+name+(output?' → '+output:''),'',status,''];
  const json=o=>JSON.stringify(o,(_,v)=>typeof v==='bigint'?String(v)+'n':
    typeof v==='number'&&!Number.isFinite(v)?String(v):v);
  if (result.reason) return lines.concat(result.reason).join('\n');
  if (status==='POINT') return lines.concat('Equivalent = '+result.equivalent,'',
    'Original = '+json(result.before),'','Proposed = '+json(result.after)).join('\n');
  if (axes) lines.push('Domain = '+json(axes));
  else lines.push('Vary '+axis+' from '+from+' through '+to+' in steps of '+step+'.');
  lines.push('','Counts cover only the '+result.size+' specified input combinations.');
  if (typeof higherBetter==='boolean') lines.push('Change = proposed − original. '+(higherBetter?'Higher':'Lower')+' is better.');
  lines.push('',Object.entries(counts).map(([label,n])=>label+' = '+n).join(' · '));
  if (firstFailure) lines.push('','Unresolved = '+(result.failures??counts.unresolved),
    'First unresolved input = '+json(firstFailure),'An incomplete domain cannot establish equivalence or global extrema.');
  else lines.push('','Equivalent = '+result.equivalent,...(min?['No losses = '+result.noLosers]:[]));
  for (const [label,w] of [['First difference',firstDifference],['Minimum change',min],['Maximum change',max]]) {
    if (w) lines.push('',label+' at '+(w.inputs?json(w.inputs):w.x)+' · '+json(w.before)+' → '+json(w.after)+
      (w.delta===undefined?'':' · change '+w.delta));
  }
  const rows=(title,list,format)=>{
    if (!list.length) return;
    lines.push('','## '+title,'');
    list.slice(0,50).forEach((e,i)=>lines.push('- '+format(e,i)));
    if (list.length>50) lines.push('','Showing the first 50 of '+list.length+'. Use compare for the full data.');
  };
  if (nodes) {
    rows('Decision diagram starting at node '+result.root,nodes,(n,i)=>i+' · '+
      (n.axis?n.axis+' · '+n.edges.map(e=>json(e.values)+' → node '+e.next).join(' · '):
        n.group+(n.delta===undefined?'':' · change '+n.delta)));
  } else {
    const range=e=>e.from===e.to?String(e.from):e.from+' through '+e.to;
    rows('Effects on the grid',result.runs,e=>range(e)+' · '+e.group);
    rows('Original and proposed expressions on the grid',pieces,e=>range(e)+' · '+
      formula(e.before,320)+' → '+formula(e.after,320));
    lines.push('','x is '+axis+'. Expressions apply only to checked points. An ellipsis marks a shortened expression.');
  }
  return lines.join('\n');
}
