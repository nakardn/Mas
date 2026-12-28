// Loaded only by build.mjs in isolated node:test workers. Wrap the selected
// module bindings in memory to observe both direct calls and nested rules.
import {registerHooks} from 'node:module';
import {randomUUID} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {basename, join} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {parse} from 'acorn';

const directory = process.env.MAS_CORPUS_DIR;
const dist = new URL('../../dist/', import.meta.url).href;
const calls = new Map();

function instrument(text, file, names) {
  const meta = name => JSON.stringify({module:file,name,test:basename(process.argv[1])});
  let suffix = '\nimport {observe as __masObserve} from '+JSON.stringify(import.meta.url)+';\n';
  const {body} = parse(text,{sourceType:'module',ecmaVersion:'latest'});
  for (const node of body.reverse()) {
    const d = node.declaration ?? node;
    if (d.type === 'FunctionDeclaration' && names.includes(d.id.name)) {
      const name = d.id.name;
      suffix += name+'=__masObserve('+name+','+meta(name)+');\n';
    }
    if (d.type === 'VariableDeclaration') for (const v of d.declarations.reverse()) {
      if (!names.includes(v.id.name) || !v.init) continue;
      text = text.slice(0,v.init.start)+'__masObserve('+text.slice(v.init.start,v.init.end)+
        ','+meta(v.id.name)+')'+text.slice(v.init.end);
    }
  }
  return text+suffix;
}

if (directory) {
  const rules = JSON.parse(readFileSync(join(directory,'inventory.json'),'utf8'));
  registerHooks({
    load(url, context, next) {
      const module = next(url,context);
      const file = url.slice(dist.length);
      if (!url.startsWith(dist) || !Object.hasOwn(rules,file)) return module;
      return {...module,source:instrument(module.source.toString(),file,rules[file])};
    },
  });
  process.once('exit',()=>{
    if (calls.size) writeFileSync(join(directory,randomUUID()+'.json'),JSON.stringify([...calls.values()]));
  });
}

// Keep ordinary data only. Reject lossy JSON (NaN, -0, undefined, maps,
// dates, callbacks etc.) and avoid carrying form text, paths or markup.
function snapshot(args) {
  try {
    const text = JSON.stringify(args);
    if (text.length > 8000 || /https?:|@|[<>]|[A-Za-z]:\\\\/.test(text)) return;
    const data = JSON.parse(text);
    if (isDeepStrictEqual(data,args)) return data;
  } catch { /* Circular objects or BigInts cannot make a JSON fixture. */ }
}

function weight(data,depth=0) {
  if (typeof data === 'number' && Number.isFinite(data)) return data ? 4 : 1;
  if (typeof data === 'boolean') return 1;
  if (typeof data === 'string') return data.length<=80 && !/[<>]/.test(data) ? .1 : 0;
  if (data && typeof data === 'object' && depth<4) {
    return Object.values(data).slice(0,30).reduce((s,v)=>s+weight(v,depth+1),0);
  }
  return 0;
}

export function observe(value, meta) {
  if (typeof value !== 'function') return value;
  return new Proxy(value,{
    apply(target,self,args) {
      const saved = snapshot(args);
      const output = Reflect.apply(target,self,args);
      if (saved && output != null && !(output instanceof Promise)) {
        const score = Math.min(100,weight(output)) + Math.min(20,weight(saved));
        if (score>0) {
          const key = JSON.stringify([meta.module,meta.name,saved]);
          if (!calls.has(key)) calls.set(key,{...meta,args:saved,score});
        }
      }
      return output;
    }
  });
}
