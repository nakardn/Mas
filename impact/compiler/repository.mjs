import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inventory} from '../inventory.mjs';
import {transform} from './transform.mjs';

const root=new URL('../../dist/',import.meta.url);
const digest=s=>createHash('sha256').update(s).digest('hex');
let snapshot;
export function repository() {
  if (snapshot) return snapshot;
  const scope=inventory();
  const modules=new Map(scope.modules.map(m=>[m.file,m]));
  const sources=new Map(), compiled=new Map(), variants=new Map();
  const dependencies = file => {
    const files=new Set();
    function visit(f) {
      if (files.has(f)) return;
      const mod=modules.get(f);
      if (!mod || mod.browserGlobals.length) throw RangeError('Not a local computational module: '+f);
      files.add(f);
      mod.dependencies.forEach(visit);
    }
    visit(file);
    return files;
  };
  function source(file) {
    if (!modules.has(file)) throw RangeError('Unknown MAS module: '+file);
    if (!sources.has(file)) sources.set(file,readFileSync(new URL(file,root),'utf8').replaceAll('\r\n','\n'));
    return sources.get(file);
  }
  function program(file) {
    if (!compiled.has(file)) compiled.set(file,transform(source(file)));
    return compiled.get(file);
  }
  // A query suffix isolates edited ESM instances (including private
  // bindings). A module's identity depends on all edits in its closure.
  // Identical shared dependencies keep a single instance per variant.
  function url(file,lift,edits) {
    const closure=dependencies(file);
    const selected=edits.filter(e=>closure.has(e.module));
    const path=new URL(file,root).href;
    if (!lift && !selected.length) return path;
    const id=path+'?mas-rule='+digest(JSON.stringify([lift,selected]));
    if (!variants.has(id)) variants.set(id,{file,lift,edits:selected});
    return id;
  }
  // Limit compilation to our own exact URLs. Ordinary imports (including
  // MAS's original calculations) are always delegated unchanged.
  registerHooks({
    resolve(specifier,ctx,next) {
      const parent=variants.get(ctx.parentURL);
      if (parent && specifier.startsWith('.')) {
        const target=new URL(specifier,ctx.parentURL);
        if (!target.href.startsWith(root.href)) throw Error('Unexpected import outside dist');
        const file=target.href.slice(root.href.length);
        return {url:url(file,parent.lift,parent.edits),shortCircuit:true};
      }
      if (variants.has(specifier)) return {url:specifier,shortCircuit:true};
      return next(specifier,ctx);
    },
    load(id,ctx,next) {
      const variant=variants.get(id);
      if (!variant) return next(id,ctx);
      const {file,edits,lift}=variant;
      const local=edits.filter(e=>e.module===file);
      const {code}=local.length ? transform(source(file),{lift,edits:local}) : lift ? program(file) : {code:source(file)};
      return {format:'module',source:code,shortCircuit:true};
    }
  });
  async function load(file,{lift=true,edits=[]}={}) {
    const closure=dependencies(file);
    if (!Array.isArray(edits)) throw RangeError('Expected an array of literal edits');
    for (const edit of edits) {
      if (!closure.has(edit.module)) throw RangeError('Amended module is outside this dependency graph');
      if (Object.keys(edit).some(k=>!['module','key','expected','value'].includes(k))) throw RangeError('Unknown literal edit field');
    }
    return import(url(file,lift,structuredClone(edits)));
  }
  function fingerprint(file) {
    return digest([...dependencies(file)].sort().map(f=>f+'\0'+digest(source(f))).join('\n'));
  }
  snapshot={...scope,program,dependencies,load,fingerprint};
  return snapshot;
}

export async function compileRule({module:file,name,edits=[]}) {
  const repo=repository();
  if (!repo.rules.some(e=>e.file===file && e.name===name)) throw RangeError('Unrecognized MAS rule '+file+'#'+name);
  const [native,lifted]=await Promise.all([false,true].map(lift=>repo.load(file,{lift,edits})));
  if (typeof native[name]!=='function' || typeof lifted[name]!=='function') throw Error('Expected callable export');
  return {native:native[name],lifted:lifted[name],fingerprint:repo.fingerprint(file)};
}
