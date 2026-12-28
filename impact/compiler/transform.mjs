import {parse} from 'acorn';

const parser = {ecmaVersion:'latest', sourceType:'module', locations:true};
const calendar = value => typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
const literal = n => n?.type==='Literal' && (Number.isFinite(n.value)||typeof n.value==='bigint'||calendar(n.value));
const comparisons = new Set(['<','<=','>','>=','==','!=','===','!==']);
const rounding = new Set(['ceil','floor','round','trunc']);
function bigInteger(v) {
  if (!v || typeof v!=='object' || Object.keys(v).length!==1 ||
      typeof v.$bigint!=='string' || !/^-?(0|[1-9][0-9]{0,99})$/.test(v.$bigint))
    throw RangeError('Expected {$bigint: decimal string}');
  return BigInt(v.$bigint);
}
const binary = new Set(['+','-','*','/','%','**','<','<=','>','>=','==','!=','===','!==','|','&','^','<<','>>','>>>']);
const math = new Set(['abs','min','max','floor','ceil','trunc','round','pow','sqrt','sign','log','exp']);
const runtime = new URL('./trace.mjs',import.meta.url).href;

function children(node) {
  return Object.values(node).flat().filter(x=>x && typeof x.type==='string' && typeof x.start==='number')
    .sort((a,b)=>a.start-b.start);
}

// Name top-level constants by binding and property, including frozen tables.
function collect(node,path,names) {
  if (!node) return;
  if (literal(node)) names.set(node.start,path);
  if (node.type==='ObjectExpression') {
    for (const p of node.properties) if (p.type==='Property' && !p.computed)
      collect(p.value,path+'.'+(p.key.name ?? p.key.value),names);
  }
  if (node.type==='ArrayExpression') node.elements.forEach((v,i)=>collect(v,path+'.'+i,names));
  if (node.type==='CallExpression' && node.callee.type==='MemberExpression') {
    if (node.callee.object.name==='Object' && node.callee.property.name==='freeze') collect(node.arguments[0],path,names);
    if (node.callee.property.name==='map' && node.callee.object.type==='ArrayExpression') collect(node.callee.object,path,names);
  }
}

// Pure source-to-source pass. Native mode changes literals only, for
// differential validation. Lifted mode preserves ESM bindings and control
// flow while redirecting arithmetic to an expression-building runtime.
export function transform(source, {lift=true, edits=[]}={}) {
  const tokens=new Map();
  const tree=parse(source,{...parser,onToken:t=>{
    if (comparisons.has(t.value)) tokens.set(t.start,t);
  }}), names=new Map(), constants=[], operators=[], imports=[];
  if (source.includes('__masLift')) throw Error('Reserved compiler binding in source');
  for (const stmt of tree.body) {
    const decl=stmt.declaration ?? stmt;
    if (decl.type==='VariableDeclaration') for (const d of decl.declarations)
      if (d.id.type==='Identifier') collect(d.init,d.id.name,names);
    if (stmt.source) imports.push(stmt.source.value);
  }
  const sites = new Map();
  function visit(n,parent) {
    if (literal(n) && !(parent?.key===n && !parent.computed)) {
      const id='@'+n.loc.start.line+':'+(n.loc.start.column+1);
      const field=names.get(n.start);
      const entry={id,field,value:typeof n.value==='bigint'?{$bigint:String(n.value)}:n.value};
      constants.push(entry);
      sites.set(id,n);
      if (field) sites.set(field,sites.has(field)?null:n);
    }
    // Identify the actual token, ignoring parentheses and comments. Only
    // allow changes within the same operator family and precedence.
    let token,family;
    if (n.type==='BinaryExpression' && comparisons.has(n.operator)) {
      for (let i=n.left.end;i<n.right.start;i++) if (tokens.has(i)) { token=tokens.get(i); break; }
      family=n.operator.startsWith('=') || n.operator.startsWith('!') ?
        ['==','===','!=','!=='] : ['<','<=','>','>='];
    } else if (n.type==='MemberExpression' && !n.computed && n.object.name==='Math' && rounding.has(n.property.name)) {
      token=n.property;
      family=[...rounding];
    }
    if (token) {
      const id='op@'+token.loc.start.line+':'+(token.loc.start.column+1);
      const value=n.operator??token.name;
      operators.push({id,value,choices:family});
      sites.set(id,{token,family,value,node:n});
    }
    for (const child of children(n)) visit(child,n);
  }
  visit(tree);
  const replace = new Map(), changes=new Map();
  for (const {key,expected,value} of edits) {
    const n=sites.get(key);
    if (!n || replace.has(n.start) || changes.has(n.node)) throw RangeError('Missing, ambiguous or duplicate edit '+key);
    if (n.token) {
      if (expected!==n.value || !n.family.includes(value)) throw RangeError('Stale or invalid operator amendment for '+key);
      changes.set(n.node,{...n.token,replacement:value});
    } else if (calendar(n.value)) {
      if (expected!==n.value || !calendar(value)) throw RangeError('Stale or invalid ISO date amendment for '+key);
      replace.set(n.start,JSON.stringify(value));
    } else if (typeof n.value==='bigint') {
      if (bigInteger(expected)!==n.value) throw RangeError('Stale BigInt amendment for '+key);
      replace.set(n.start,'('+bigInteger(value)+'n)');
    } else {
      if (expected!==n.value || !Number.isFinite(value)) throw RangeError('Stale expected value or invalid amendment for '+key);
      replace.set(n.start,'('+String(value)+')');
    }
  }
  const counts={binary:0,unary:0,calls:0,guards:0};
  function render(n) {
    if (literal(n) && replace.has(n.start)) return replace.get(n.start);
    const edit=changes.get(n);
    if (edit && !lift) {
      if (n.type==='MemberExpression') return source.slice(n.start,edit.start)+edit.replacement;
      return source.slice(n.start,n.left.start)+render(n.left)+source.slice(n.left.end,edit.start)+
        edit.replacement+source.slice(edit.end,n.right.start)+render(n.right)+source.slice(n.right.end,n.end);
    }
    if (lift) {
      if (n.type==='MemberExpression' && !n.computed && n.object.name==='Math' && math.has(n.property.name)) {
        return `__masLift.math.${edit?.replacement??n.property.name}`;
      }
      if (n.type==='BinaryExpression' && binary.has(n.operator)) {
        counts.binary++;
        return `__masLift.binary("${edit?.replacement??n.operator}",(${render(n.left)}),(${render(n.right)}))`;
      }
      if (n.type==='AssignmentExpression' && n.left.type==='Identifier' && binary.has(n.operator.slice(0,-1))) {
        counts.binary++;
        const v=render(n.left);
        return `(${v}=__masLift.binary("${n.operator.slice(0,-1)}",${v},(${render(n.right)})))`;
      }
      if (n.type==='UnaryExpression' && ['+','-','!','~','typeof'].includes(n.operator)) {
        counts.unary++;
        if (n.operator==='typeof' && n.argument.type==='Identifier') {
          const id=render(n.argument);
          return `(typeof ${id}==="undefined"?"undefined":__masLift.unary("typeof",${id}))`;
        }
        return `__masLift.unary("${n.operator}",(${render(n.argument)}))`;
      }
      if (n.type==='CallExpression' && !n.optional && n.callee.type==='Identifier' &&
          ['Number','String','BigInt'].includes(n.callee.name) && n.arguments.length===1 &&
          n.arguments[0].type!=='SpreadElement') {
        counts.calls++;
        return `__masLift.call("${n.callee.name}",(${render(n.arguments[0])}))`;
      }
      if (n.type==='CallExpression' && !n.optional && n.callee.type==='MemberExpression' && !n.callee.computed) {
        const type=n.callee.object.name, method=changes.get(n.callee)?.replacement??n.callee.property.name;
        if ((type==='Math' && math.has(method)) || (type==='Number' && ['isFinite','isNaN','isInteger','isSafeInteger'].includes(method))) {
          counts.calls++;
          const args=n.arguments.map(x=>x.type==='SpreadElement'?render(x):'('+render(x)+')');
          return `__masLift.call("${method}",${args.join(',')})`;
        }
      }
    }
    let out='', cursor=n.start;
    for (const c of children(n)) {
      // Shorthand properties can share source ranges with the key.
      if (cursor>c.start) continue;
      out+=source.slice(cursor,c.start);
      let code=render(c);
      if (lift && (c===n.test || (n.type==='LogicalExpression' && n.operator!=='??' && c===n.left))) {
        counts.guards++;
        code='__masLift.condition(('+code+'))';
      }
      out+=code;
      cursor=c.end;
    }
    return out+source.slice(cursor,n.end);
  }
  const body=render(tree);
  const code=lift?`import * as __masLift from '${runtime}';\n`+body:body;
  return {code,counts,constants,operators,imports};
}
