// Run original MAS tests through the compiler. Scope excludes analyzer
// artifacts and their tests so the oracle in comparison.mjs stays independent.
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {transform} from './transform.mjs';
const dist=new URL('../../dist/',import.meta.url).href;

registerHooks({
  load(url,context,next) {
    if (!url.startsWith(dist) || !url.endsWith('.mjs') ||
        /^(?:locales\/|impact-|rule-|salary-(?:affine|impact)\.)/.test(url.slice(dist.length))) return next(url,context);
    const result=transform(readFileSync(new URL(url),'utf8'));
    return {format:'module',shortCircuit:true,source:result.code};
  }
});
