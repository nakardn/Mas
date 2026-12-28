import {isDeepStrictEqual} from 'node:util';
import {repository} from './repository.mjs';
import {execute} from './compare.mjs';
import {cases} from '../corpus/index.mjs';

function diff(before,after,path='',out=[]) {
  if (isDeepStrictEqual(before,after)) return out;
  const record=v=>v && (Array.isArray(v)||Object.getPrototypeOf(v)===Object.prototype);
  if (record(before) && record(after) && Array.isArray(before)===Array.isArray(after)) {
    for (const k of new Set([...Object.keys(before),...Object.keys(after)])) {
      const child=path?path+'.'+k:k;
      if (Object.hasOwn(before,k) && Object.hasOwn(after,k)) diff(before[k],after[k],child,out);
      else out.push({path:child,added:Object.hasOwn(after,k)});
    }
  } else {
    const row={path:path||'(result)'};
    if (Number.isFinite(before)&&Number.isFinite(after)) Object.assign(row,{before,after,delta:after-before});
    out.push(row);
  }
  return out;
}

async function pair(repo,file,edits) {
  const [native,lifted]=await Promise.all([false,true].map(lift=>repo.load(file,{lift,edits})));
  return (name,args)=>execute({native:native[name],lifted:lifted[name]},args);
}

// The full compilation gate is separate from the downstream experiment.
// Static reachability is conservative. Unchanged fixtures are never a
// justification for universal equivalence.
export async function audit() {
  const repo=repository(), roots=new Map(), seen=new Set(), errors=[];
  const closure=new Set();
  for (const {file,name} of repo.rules) {
    if (!roots.has(file)) {
      for (const dep of repo.dependencies(file)) closure.add(dep);
      roots.set(file,await pair(repo,file,[]));
    }
  }
  for (const {module:file,name,test,args} of cases) {
    try {
      roots.get(file)(name,args);
      seen.add(file+'#'+name);
    } catch(e) { errors.push({file,name,test,reason:e.message}); }
  }
  const missing=repo.rules.filter(e=>!seen.has(e.file+'#'+e.name));
  const operations={};
  for (const file of closure) for (const [key,count] of Object.entries(repo.program(file).counts))
    operations[key]=(operations[key]??0)+count;
  return {status:errors.length||missing.length?'FAILED':'REPLAYED', modules:roots.size,closure:closure.size,
    entryPoints:repo.rules.length, exercised:seen.size,cases:cases.length,operations,missing,errors};
}

export async function downstream(edits) {
  const repo=repository();
  if (!Array.isArray(edits)||!edits.length) throw RangeError('Supply at least one policy edit');
  const paths=new Map();
  for (const {file} of repo.rules) {
    if (paths.has(file)) continue;
    const closure=repo.dependencies(file);
    paths.set(file,edits.filter(e=>closure.has(e.module)));
  }
  for (const edit of edits) if (![...paths.values()].some(list=>list.includes(edit)))
    throw RangeError('Unreachable module '+edit.module);
  const targets=new Map();
  for (const [file,local] of paths) if (local.length) {
    targets.set(file,{base:await pair(repo,file,[]),alternate:await pair(repo,file,local)});
  }
  const changed=[], errors=[];
  let evaluated=0;
  for (const [index,{module:file,name,test,args}] of cases.entries()) {
    const target=targets.get(file);
    if (!target) continue;
    const ref={file,name,test,index};
    try {
      const fields=diff(target.base(name,args),target.alternate(name,args));
      if (fields.length) changed.push({...ref,fields});
      evaluated++;
    } catch (e) {
      errors.push({...ref,reason:e.message});
    }
  }
  return {status:errors.length?'PARTIAL':'FIXTURES',edits,reachable:[...targets.keys()],evaluated,changed,errors};
}
