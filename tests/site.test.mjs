import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access,readdir} from 'node:fs/promises';
const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
test('HTML has unique IDs so labels and calculator inputs cannot resolve to a view panel',()=>{const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,`Duplicate IDs: ${ids.filter((id,i)=>ids.indexOf(id)!==i)}`);});
test('Every static label resolves to an actual input or select',()=>{for(const m of html.matchAll(/<label[^>]*\bfor="([^"]+)"/g)){const id=m[1];assert.match(html,new RegExp(`<(input|select)[^>]*\\bid="${id}"`));}});
test('Every view has a unique panel and a keyboard-focusable heading',()=>{for(const id of ['salary','year-end','forms','learn','investments','ordinance','sources']){assert.match(html,new RegExp(`id="panel-${id}"`));}assert.match(html,/id="salaryTitle" tabindex="-1"/);assert.match(html,/id="ordinanceTitle" tabindex="-1"/);assert.match(html,/<dialog[^>]+aria-labelledby="guideTitle"/);});
test('All local module imports and linked evidence files exist in the publish directory', async () => {
  const root = new URL('../dist/', import.meta.url);
  const files = await readdir(root, {recursive: true});
  await Promise.all(files.filter(file => file.endsWith('.mjs')).map(async file => {
    const module = new URL(file.replaceAll('\\', '/'), root);
    const contents = await readFile(module, 'utf8');
    for (const [, reference] of contents.matchAll(/(?:\bfrom\s+|^\s*import\s+|\bimport\(\s*)['"](\.{1,2}\/[^'"\r\n]+)['"]/gm)) {
      const target = new URL(reference, module);
      assert.ok(target.href.startsWith(root.href), `${file} imports outside the publish directory`);
      await access(target);
    }
  }));
  const {sources} = JSON.parse(await readFile(new URL('legal/review-records.json', root), 'utf8'));
  await Promise.all(Object.values(sources).filter(source => source.referenceCopy).map(source =>
    access(new URL(source.referenceCopy, root))));
  for (const file of ['style.css', 'app.mjs']) await access(new URL(file, root));
});
test('Year-end estimate requires explicit scope confirmation and does not collect identity documents',()=>{assert.match(html,/id="annualScope" type="checkbox" required/);assert.doesNotMatch(html,/<input[^>]+type="(?:file|password)"/);assert.doesNotMatch(html,/<form[^>]+action="https?:/);assert.match(html,/preparation aids; submission and assessment happen only through official channels/);});
