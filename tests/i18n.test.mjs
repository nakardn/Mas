import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {load} from 'cheerio';
import {translate,preferredLanguage,LANGUAGE_KEY,loadHebrewCatalog} from '../dist/i18n.mjs';
import {localizeDownloadText} from '../dist/localized-download.mjs';
import {TOOLS,filterTools} from '../dist/tool-directory.mjs';
import {HEBREW} from '../dist/locales/he.mjs';

test('saved language takes precedence over browser language; unavailable storage is safe',()=>{
 assert.equal(preferredLanguage({getItem:key=>{assert.equal(key,LANGUAGE_KEY);return 'en';}},'he-IL'),'en');
 assert.equal(preferredLanguage({getItem:()=> 'he'},'en-US'),'he');
 assert.equal(preferredLanguage({getItem:()=> 'invalid'},'he-IL'),'he');
 assert.equal(preferredLanguage({getItem:()=>{throw new Error('blocked');}},'en-US'),'en');
 assert.equal(preferredLanguage(null,'he'),'he');
 assert.equal(preferredLanguage(null,'en-US'),'en');
});
test('translation retains numeric values, punctuation and surrounding whitespace',()=>{
 assert.equal(translate('  Income tax\n'),'  מס הכנסה\n');
 assert.equal(translate('Page 2 of 19'),'עמוד 2 מתוך 19');
 assert.equal(translate('17 Jul 2027'),'17 ביולי 2027');
 assert.equal(translate('₪123.45 of potential relief is unused because income tax has reached zero.'),'הטבה פוטנציאלית של ₪123.45 אינה מנוצלת כי מס ההכנסה הגיע לאפס.');
 assert.equal(translate('The general six-year refund window for 2020 ends on 31 December 2026.'),'תקופת שש השנים הכללית לבקשת החזר לשנת 2020 מסתיימת ב־31 בדצמבר 2026.');
});
test('English mode and untranslated source content retain the original bytes',()=>{
 assert.equal(translate('Income tax','en'),'Income tax');
 assert.equal(translate('נוסח חוק מקורי — סעיף 2(2)'),'נוסח חוק מקורי — סעיף 2(2)');
 assert.equal(translate('An uncatalogued source note.'),'An uncatalogued source note.');
});
test('all tool titles and static page copy have Hebrew translations',async()=>{
 assert.deepEqual(TOOLS.filter(tool=>translate(tool.title)===tool.title).map(tool=>tool.title),[]);
 const $=load(await readFile(new URL('../dist/index.html',import.meta.url),'utf8'));
 const missing=new Set();
 $('body *').contents().filter((_,node)=>node.type==='text'&&/[A-Za-z]{2}/.test(node.data)).each((_,node)=>{
  if($(node).parent().closest('script,[translate=no]').length)return;
  const text=node.data.replace(/\s+/g,' ').trim();
  if(text!=='MAS'&&translate(text)===text)missing.add(text);
 });
 assert.deepEqual([...missing],[]);
 assert.equal($('#languageSelect option[value=he]').text(),'עברית');
 assert.equal($('#languageSelect option[value=en]').text(),'English');
 assert.equal($('#languageSelect').attr('aria-label'),'Choose language');
});
test('catalog placeholders match their Hebrew counterparts',()=>{
 for(const [source,target] of Object.entries(HEBREW)){
  assert.equal(typeof target,'string',source);
  assert.deepEqual((source.match(/\{\w+\}/g)||[]).sort(),(target.match(/\{\w+\}/g)||[]).sort(),source);
 }
});
test('tool search includes translated titles and preserves numeric section matching',()=>{
 assert.ok(filterTools({query:'הפקדות לפנסיה'}).some(tool=>tool.route==='year-end/pension'));
 assert.ok(filterTools({query:'מקדמות וקיזוזים'}).some(tool=>tool.route==='year-end/advances'));
 assert.ok(filterTools({query:'121'}).every(tool=>tool.sections.includes('121')));
});

test('the extended catalog localizes worksheet fields on demand',async()=>{
 await loadHebrewCatalog();
 assert.match(translate('All included income sources'),/[א-ת]/);
 assert.equal(translate('All included income sources','en'),'All included income sources');
});

test('exports translate labels and keep values, links and literal input intact',async()=>{
 await loadHebrewCatalog();
 const source='\uFEFF"Income tax","1245.67","https://example.com/form?q=106"\r\n"Gross salary","Income tax","Untranslated, with a ""quote"""';
 const csv=localizeDownloadText(source,'text/csv;charset=utf-8','he',new Set(['Gross salary']));
 assert.equal(csv,source.replaceAll('Income tax','מס הכנסה'));
 assert.equal(localizeDownloadText(source,'text/csv','en'),source);
 assert.equal(localizeDownloadText('[x] Income tax\r\nhttps://example.com', 'text/plain','he'),'[x] מס הכנסה\r\nhttps://example.com');
});
