// Closed arithmetic language shared by compiler, replay tests and the site.
// Operands are evaluated in source order. No expression strings are executed.
export function operation(op,a,b,...rest) {
  switch(op) {
    case '+': return a+b;
    case '-': return a-b;
    case '*': return a*b;
    case '/': return a/b;
    case '%': return a%b;
    case '**': return a**b;
    case '|': return a|b;
    case '^': return a^b;
    case '&': return a&b;
    case '<<': return a<<b;
    case '>>': return a>>b;
    case '>>>': return a>>>b;
    case 'u+': return +a;
    case 'u-': return -a;
    case 'u~': return ~a;
    case 'u!': return !a;
    case 'utypeof': return typeof a;
    case 'Number': return Number(a);
    case 'String': return String(a);
    case 'BigInt': return BigInt(a);
    case 'decimalPart': return a.split('.')[b];
    case 'exponentPart': return a.split(/[eE]/)[b];
    case 'length': return a.length;
    case '==': return a==b;
    case '!=': return a!=b;
    case '===': return a===b;
    case '!==': return a!==b;
    case '<': return a<b;
    case '<=': return a<=b;
    case '>': return a>b;
    case '>=': return a>=b;
    case 'isFinite': case 'isInteger': case 'isNaN': case 'isSafeInteger':
      return Number[op](a);
    case 'min': case 'max': case 'floor': case 'ceil': case 'round': case 'trunc':
    case 'sqrt': case 'sign': case 'abs': case 'log': case 'exp': case 'pow':
      return Math[op](...Array.prototype.slice.call(arguments,1));
    default: throw Error('Unsupported arithmetic operation '+op);
  }
}

export function evaluate(graph,x) {
  const values=[];
  for (const [op,...args] of graph) {
    values.push(op==='x'?x:op==='literal'||op==='string'?args[0]:
      op==='bigint'?BigInt(args[0]):operation(op,...args.map(i=>values[i])));
  }
  return values.at(-1);
}

export function formula(graph,limit=240) {
  const expr=[];
  for (const [op,...args] of graph) {
    const operands=args.map(i=>expr[i]);
    let text;
    if (op==='x') text='x';
    else if (op==='literal') text=String(args[0]);
    else if (op==='string') text=JSON.stringify(args[0]);
    else if (op==='bigint') text=args[0]+'n';
    else if (op.startsWith('u')) text=op.slice(1)+'('+operands[0]+')';
    else if (/^[a-z]/i.test(op)) text=op+'('+operands.join(', ')+')';
    else text='('+operands.join(' '+op+' ')+')';
    expr.push(text.length<=limit?text:text.slice(0,limit)+'…');
  }
  return expr.at(-1);
}
