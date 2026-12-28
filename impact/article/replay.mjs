// Companion to "Who gains from a payroll amendment?" Run from the MAS root
// with Node 24 and npm ci. --all adds a native check of every agora up to NIS 120,000.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {comparison} from '../compiler/compare.mjs';
import {compareSalary} from '../../dist/salary-impact.mjs';
import {compileRule} from '../compiler/repository.mjs';
import {calculate} from '../../dist/tax.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../examples/'+id+'.json',import.meta.url),'utf8'));
const spec=read('salary-compiler');
const {axis,from,to,step,output,higherBetter}=spec;
const pair=await comparison(spec);
const model=compareSalary({profile:{points:2.25,pensionRate:6},
  proposed:{pensionRate:7,nationalHigh:600,healthHigh:450}});
const generic=pair.scan({axis,from,to,step,output,higherBetter});
assert.equal(generic.status,'EXACT_GRID');
assert.deepEqual(generic.counts,{gain:2080,loss:1920,unchanged:1});
console.log('Original compiler example:',generic.counts);
const whole=model.scan({from:0,to:120000,step:1});
assert.deepEqual(whole.counts,{gain:54625,loss:65375,unchanged:1});
console.log('Wider whole-shekel grid:',whole.runs);
console.log('Exact decimal-model starts:',model.symbolic().net.map(p=>p.from));
const sign=n=>n===0||n===7382569?0:n>=1920002 && n<=7382568?1:-1;
for (const n of [0,800000,1920001,1920002,2400000,5191000,7382568,7382569,7382570,8000000]) {
  const salary=n/100;
  const {before,after}=pair.point({[axis]:salary});
  const live=model.at(salary);
  assert.equal(before.net,live.original.net);
  assert.equal(after.net,live.proposed.net);
  const d=after.net-before.net;
  assert.equal(Math.sign(d),sign(n));
  console.log({salary,before:before.net,after:after.net,change:d});
}

// Fictional Mamash example only. Work entirely in integers. The eligible
// rank includes the salary term. Below the threshold that term vanishes,
// so the rate change makes no difference. By NIS 15,000 both payments
// have reached the cap at every eligible rank.
const nearest=(n,d)=>Math.floor((2*n+d)/(2*d));
function allowance(n,rate,service,multiplier) {
  const component=nearest(rate*n,100);
  return Math.min(150000,nearest((component+service)*multiplier,5));
}
const witnesses=[];
for (const service of [0,25000]) for (const k of [5,6]) {
  for (let n=0;n<=1500000;n++) {
    const d=allowance(n,12,service,k)-allowance(n,10,service,k);
    assert.ok(d>=0 && d<=25001);
    if (d===25001) witnesses.push([n,service,k]);
  }
}
assert.deepEqual(witnesses,[[1041663,0,6],[1041664,0,6]]);
console.log('Maximum witnesses [salary and seniority in agorot, multiplier numerator over 5]:',witnesses);

if (process.argv.includes('--all')) {
  // The native target is isolated MAS with the two changed literals.
  // The general compiler's grid limit is one million. This separate loop
  // checks the native calculation directly, with no per-input trace.
  const alt=await compileRule({module:spec.module,name:spec.name,edits:spec.proposed.edits});
  const {points,pensionRate}=spec.args[0], proposed=spec.proposed.set['0.pensionRate'];
  const counts=[0,0,0];
  let max=-Infinity,at;
  for (let n=0;n<=12000000;n++) {
    const salary=n/100;
    const d=alt.native({salary,points,pensionRate:proposed}).net-calculate({salary,points,pensionRate}).net;
    if (Math.sign(d)!==sign(n)) throw Error('Sign disagreement at '+salary+', change '+d);
    counts[Math.sign(d)+1]++;
    if (d>max) {max=d;at=salary;}
  }
  assert.equal(at,51910);
  console.log('Native salaries in agorot:',{loss:counts[0],unchanged:counts[1],gain:counts[2],max,at});
}
