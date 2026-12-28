import {readFileSync} from 'node:fs';
import {parseArgs} from 'node:util';
import {Worker, isMainThread, parentPort} from 'node:worker_threads';
import {analyze} from './compare.mjs';
import {repository} from './repository.mjs';
import {audit,downstream} from './policy.mjs';
import {report} from './report.mjs';
import {cases} from '../corpus/index.mjs';

function revive(key,v) {
  if (v && typeof v==='object' && Object.keys(v).length===1) {
    if (v.$positiveInfinity===true) return Infinity;
    if (Object.hasOwn(v,'$date')) {
      const date=new Date(v.$date);
      if (!Number.isFinite(date.getTime()) || date.toISOString()!==v.$date)
        throw RangeError('Expected a UTC ISO timestamp including milliseconds');
      return date;
    }
  }
  return v;
}
const read=file=>JSON.parse(readFileSync(file,'utf8'),revive);
async function run() {
  const {positionals:[command,file,...extra]}=parseArgs({allowPositionals:true});
  if (!extra.length) switch (command) {
    case 'audit': if (!file) return audit(); break;
    case 'constants': if (file) return repository().program(file).constants; break;
    case 'operators': if (file) return repository().program(file).operators; break;
    case 'example': if (file) {
      const row=cases.find(c=>c.module+'#'+c.name===file);
      if (!row) throw RangeError('Use a module.mjs#name from the inventory');
      return {module:row.module,name:row.name,args:row.args};
    } break;
    case 'report': if (file) {
      const spec=read(file), result=await analyze(spec);
      return {status:result.status,markdown:report(spec,result)};
    } break;
    case 'compare': if (file) return analyze(read(file)); break;
    case 'downstream': if (file) return downstream(read(file)); break;
  }
  throw RangeError('Use audit | constants <module.mjs> | operators <module.mjs> | example <module.mjs#name> | compare <scenario.json> | report <scenario.json> | downstream <edits.json>');
}
function isolated() {
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{argv:process.argv.slice(2),resourceLimits:{maxOldGenerationSizeMb:512}});
    const timer=setTimeout(()=>{
      resolve({status:'TIMEOUT',reason:'Calculation exceeded 60 seconds'});
      worker.terminate();
    },60000);
    worker.once('message',resolve);
    worker.once('error',reject);
    worker.once('exit',code=>{
      clearTimeout(timer);
      reject(Error('Calculation exited without a result ('+code+')'));
    });
  });
}
if (!isMainThread) {
  parentPort.postMessage(await run());
} else try {
  const result=await isolated();
  if (['TIMEOUT','PARTIAL','FAILED','UNSUPPORTED','UNKNOWN'].includes(result.status)) process.exitCode=1;
  console.log(result.markdown??JSON.stringify(result,function(key,v) {
    if (this[key] instanceof Date) return {$date:this[key].toISOString()};
    if (v===Infinity) return {$positiveInfinity:true};
    if (typeof v==='bigint') return {$bigint:String(v)};
    return typeof v==='number'&&!Number.isFinite(v)?{$number:String(v)}:v;
  },2));
} catch(e) {
  process.exitCode=1;
  console.error(e.message);
}
