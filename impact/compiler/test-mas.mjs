import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
const cwd=new URL('../../',import.meta.url);
const files=readdirSync(new URL('tests/',cwd)).filter(f=>f.endsWith('.test.mjs') &&
  !/^(?:compiler|impact|rule-|salary-impact)/.test(f)).sort().map(f=>'tests/'+f);
const run=spawnSync(process.execPath,['--import',new URL('test-loader.mjs',import.meta.url).href,
  '--test','--test-reporter=spec',...files],{cwd,stdio:'inherit',windowsHide:true});
if (run.error) throw run.error;
process.exitCode=run.status??1;
