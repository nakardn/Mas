import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {cases} from '../impact/corpus/index.mjs';
import {inventory} from '../impact/inventory.mjs';

test('All compiler cases replay unmodified through callable MAS exports', async () => {
  const publicRules = new Set(inventory().rules.map(r=>r.file+'#'+r.name));
  const sources = new Set(readdirSync(new URL('./',import.meta.url)));
  const seen = new Set();
  for (const {module:file,name,test:source,args} of cases) {
    const key = file+'#'+name, label = source+' → '+key;
    assert.ok(publicRules.has(key),label);
    assert.ok(sources.has(source) && source.endsWith('.test.mjs'),label);
    assert.ok(Array.isArray(args),label);
    const signature = key+JSON.stringify(args);
    assert.ok(!seen.has(signature),'Duplicate '+label);
    seen.add(signature);
    const run = (await import('../dist/'+file))[name];
    const inputs = structuredClone(args);
    const result = await run(...inputs);
    assert.ok(result !== null && result !== undefined,label);
    assert.deepStrictEqual(inputs,args,'Arguments changed in '+label);
    assert.deepStrictEqual(await run(...structuredClone(args)),result,'Non-repeatable '+label);
  }
});
