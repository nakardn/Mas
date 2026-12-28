// Execute existing test fixtures, preserving their original assertions and
// process isolation. No private taxpayer records or browser state are read.
import {spawnSync} from 'node:child_process';
import {readFileSync, writeFileSync, mkdtempSync, readdirSync, unlinkSync, rmdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {inventory} from '../inventory.mjs';

const root = fileURLToPath(new URL('../../',import.meta.url));
const output = new URL('./cases.json',import.meta.url);
const hook = new URL('./capture.mjs',import.meta.url).href;
const files = readdirSync(join(root,'tests')).filter(name=>
  name.endsWith('.test.mjs') && !/^(?:compiler|rule|impact|salary-impact)[.-]/.test(name)
).map(name=>'tests/'+name).sort();
const rules = inventory().rules;
const byModule = Object.create(null);
for (const {file,name} of rules) (byModule[file]??=[]).push(name);
const directory = mkdtempSync(fileURLToPath(new URL('./.capture-',import.meta.url)));
const workerFile = /^[a-f0-9-]{36}\.json$/;
const rows = [];
try {
  writeFileSync(join(directory,'inventory.json'),JSON.stringify(byModule));
  const run = spawnSync(process.execPath,['--import',hook,'--test','--test-reporter=spec',...files],{
    cwd:root, env:{...process.env,MAS_CORPUS_DIR:directory}, windowsHide:true,encoding:'utf8',
    maxBuffer:32*1024*1024,
  });
  if (run.error) throw run.error;
  if (run.status!==0) throw new Error(run.stdout.slice(-5000)+run.stderr.slice(-5000));
  for (const name of readdirSync(directory)) {
    if (workerFile.test(name)) rows.push(...JSON.parse(readFileSync(join(directory,name),'utf8')));
  }
} finally {
  for (const name of readdirSync(directory)) if (workerFile.test(name) || name==='inventory.json') unlinkSync(join(directory,name));
  rmdirSync(directory);
}
if (!rows.length) throw new Error('No public MAS calls captured');
const order = (x,y)=>x<y?-1:x>y?1:0;
rows.sort((a,b)=>order(a.module,b.module)||order(a.name,b.name)||b.score-a.score||
  order(a.test,b.test)||order(JSON.stringify(a.args),JSON.stringify(b.args)));
const corpus = [], seen = new Map();
for (const {score,...row} of rows) {
  const key = row.module+'#'+row.name;
  if (!seen.has(key)) seen.set(key,new Set());
  const signatures = seen.get(key), args = JSON.stringify(row.args);
  if (signatures.size>=2 || signatures.has(args)) continue;
  signatures.add(args);
  corpus.push(row);
}
const text = '[\n'+corpus.map(row=>JSON.stringify(row)).join(',\n')+'\n]\n';
if (process.argv.includes('--check')) {
  if (readFileSync(output,'utf8').replaceAll('\r\n','\n')!==text) throw new Error('Regenerate with node impact/corpus/build.mjs');
} else writeFileSync(output,text);
console.log(`${rows.length} distinct captures across ${files.length} test files, selected ${corpus.length} cases for ${seen.size} exports in ${new Set(corpus.map(row=>row.module)).size} modules.`);
const extra=JSON.parse(readFileSync(new URL('./supplement.json',import.meta.url),'utf8'));
const reviewed=new Set(extra.map(row=>row.module+'#'+row.name));
console.log(`${extra.length} additional fixtures in supplement.json.`);
const missing=rules.map(r=>r.file+'#'+r.name).filter(key=>!seen.has(key) && !reviewed.has(key));
if (missing.length) throw new Error('Missing compiler fixtures for '+missing.join(', '));
