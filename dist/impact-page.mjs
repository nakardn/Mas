import {compareSalary} from './salary-impact.mjs';
import {chart} from './impact-chart.mjs';
import {BRACKETS, SALARY_POLICY} from './tax.mjs';

const $ = id => document.getElementById(id);
let he = navigator.language.startsWith('he');
try {
  const saved = localStorage.getItem('mas-language');
  if (saved) he = saved === 'he';
} catch {}
const t = (en,heb) => he ? heb : en;
document.documentElement.lang = t('en','he');
document.documentElement.dir = t('ltr','rtl');
const icons = {
  language:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  sliders:'M3 6h4m5 0h9M3 17h10m5 0h3M7 4h5v4H7zM13 15h5v4h-5z',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  chart:'M3 3v18h18M6 15l5-6 4 3 6-7',
  list:'M4 6h16M4 12h16M4 18h16'
};
const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[key]}"/></svg>`;
const format = (n,digits=0) => (n<0?'−':'')+'₪'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
const amount = (n,signed=false) => {
  const small = signed && n!==0 && Math.abs(n)<.01;
  const display = small ? (n>0?'+':'−')+'&lt;₪0.01' : (signed&&n>0?'+':'')+format(n,2);
  return `<bdi class="money" title="${n}">${display}</bdi>`;
};
const tone = n => n>0?'gain':n<0?'loss':'neutral';
const presets = {
  mix:[t('Combined reform','שינוי משולב'),{point:260,ceiling3:22000,nationalHigh:8}],
  brackets:[t('2025 → 2026 tax bands','מדרגות המס לשנת 2026 לעומת 2025'),{}],
  points:[t('Higher credit point value','העלאת שווי נקודת זיכוי'),{point:260}],
  pension:[t('Higher pension contributions','הגדלת הפרשה לפנסיה'),{pensionRate:7}],
  insurance:[t('Lower insurance rates','הפחתת דמי ביטוח'),{nationalHigh:6,healthHigh:4.5}],
  'pension-insurance':[t('More pension, lower insurance','הגדלת הפנסיה והפחתת דמי הביטוח'),{pensionRate:7,nationalHigh:6,healthHigh:4.5}],
  custom:[t('Custom amendment','שינוי בהתאמה אישית'),{}]
};
const field = (key,label,value,max=1e9) => `<label>${label}<input id="${key}" type="number" step=".01" min="0" max="${max}" value="${value}" required></label>`;
const labels = {
 point:t('Point value · ₪','שווי נקודה · ₪'), pensionRate:t('Contribution · %','הפרשה · %'),
 niLow:t('Reduced band · ₪','סף מופחת · ₪'), niCap:t('Insurance cap · ₪','תקרת ביטוח · ₪'),
 nationalLow:t('NI lower rate · %','ביטוח לאומי נמוך · %'), nationalHigh:t('NI upper rate · %','ביטוח לאומי גבוה · %'),
 healthLow:t('Health lower · %','בריאות נמוך · %'),healthHigh:t('Health upper · %','בריאות גבוה · %'),
 pensionLimit:t('Eligible share · %','שיעור מזכה · %'),pensionCap:t('Eligible cap · ₪','תקרה מזכה · ₪'),
 pensionRelief:t('Credit rate · %','שיעור זיכוי · %'),surchargeThreshold:t('Surtax starts · ₪','סף מס יסף · ₪'),
 surchargeRate:t('Surtax · %','מס יסף · %')
};
const values = {};
for (const key of Object.keys(labels)) {
  if (key !== 'pensionRate') values[key] = labels[key].includes('%') ? Math.round(SALARY_POLICY[key]*10000)/100 : SALARY_POLICY[key];
}
BRACKETS.forEach(([end,rate],i)=>{
  if (isFinite(end)) {
    labels['ceiling'+(i+1)] = t('Band '+(i+1)+' end · ₪','סוף מדרגה '+(i+1)+' · ₪');
    values['ceiling'+(i+1)] = end;
  }
  labels['rate'+(i+1)] = t('Band '+(i+1)+' rate · %','מדרגה '+(i+1)+' · %');
  values['rate'+(i+1)] = Math.round(rate*100);
});
const advanced = [
  [t('Pension & tax relief','פנסיה וזיכוי מס'),['pensionRate','pensionCap','pensionLimit','pensionRelief']],
  [t('National & health insurance','ביטוח לאומי ובריאות'),['nationalLow','nationalHigh','healthLow','healthHigh','niLow','niCap']],
  [t('Income tax bands','מדרגות מס הכנסה'),Object.keys(values).filter(k=>/^(rate|ceiling)/.test(k)).concat('surchargeThreshold','surchargeRate')]
];
function rule(key) {
  const current = key==='pensionRate' ? $('pensionRate').valueAsNumber : values[key];
  const baseline = $('preset').value==='brackets' && key==='ceiling3'?16150:
    $('preset').value==='brackets' && key==='ceiling4'?22440:current;
  const v = presets[$('preset').value][1][key] ?? current;
  return `<label class="rule">${labels[key]}<span id="base-${key}">${baseline}</span><b>${t('→','←')}</b>
    <input type="number" value="${v}" data-key="${key}" min="0" max="${labels[key].includes('%')?100:1e9}" step=".01" required></label>`;
}
function showRules() {
  const keys = [...new Set([...Object.keys(presets[$('preset').value][1]),'point'])];
  if ($('preset').value==='brackets') keys.unshift('ceiling3','ceiling4');
  $('edits').innerHTML = keys.map(rule).join('')+advanced.map(([label,list])=>
    `<details><summary>${label}</summary>${list.filter(k=>!keys.includes(k)).map(rule).join('')}</details>`).join('');
}

document.title = t('Salary impact analyzer','ניתוח השפעה על השכר')+' · MAS';
document.querySelector('nav').innerHTML = `
 <a class="logo" href="./index.html#salary"><span lang="he">מ</span> MAS</a>
 <a href="./index.html#salary">${t('Salary calculator','מחשבון שכר')}</a>
 <span class="active">${t('Impact analyzer','ניתוח השפעה')}</span>
 <a class="ruleGallery" href="./rules.html">${t('Rule explorer','סייר הכללים')}</a>
 <button id="language">${icon('language')}${t('עברית','English')}</button>`;
document.querySelector('main').innerHTML = `
<div class="heading">
  <div><h1>${t('Salary impact analyzer','ניתוח השפעה על השכר')}</h1>
  <p>${t('Compare monthly take-home pay under different Israeli salary rules.','השוו שכר נטו חודשי לפי שינויים בכללי המס וההפרשות בישראל.')}</p></div>
  <div class="actions"><button id="reset">${icon('reset')}${t('Reset','איפוס')}</button>
    <button id="download">${icon('download')}${t('Export CSV','ייצוא CSV')}</button></div>
</div>
<div class="layout">
 <aside>
  <section id="profile">
   <h2>${icon('user')}${t('Your payslip','תלוש השכר')}</h2>
   <label class="salary" for="salary">${t('Monthly gross salary','שכר ברוטו חודשי')}</label>
   <div class="amount" dir="ltr"><span>₪</span><input id="salary" type="number" step=".01" min="0" max="120000" value="24000" required></div>
   <input id="slider" dir="ltr" type="range" aria-label="${t('Gross salary','שכר ברוטו')}" min="0" max="60000" step="1" value="24000">
   <div class="row ends"><span>₪0</span><span id="rangeEnd">₪60,000</span></div>
   <div class="pair">${field('points',t('Credit points','נקודות זיכוי'),2.25,200)}${field('pensionRate',t('Pension · %','פנסיה · %'),6,100)}</div>
   <details><summary>${t('Benefits & pension base','הטבות ובסיס הפנסיה')}</summary>
     ${field('taxableBenefits',t('Taxable benefits · ₪','הטבות חייבות במס · ₪'),0)}
     <label><input id="sameBenefits" type="checkbox" checked> ${t('Same benefits for insurance','אותן הטבות לעניין ביטוח')}</label>
     <div hidden id="insuranceBox">${field('insuranceBenefits',t('Insurance benefits · ₪','הטבות חייבות בביטוח · ₪'),0)}</div>
     <label><input id="fullBase" type="checkbox" checked> ${t('Pension on cash salary','בסיס הפנסיה הוא שכר המזומן')}</label>
     <div hidden id="baseBox">${field('pensionBase',t('Fixed pension base · ₪','בסיס פנסיה קבוע · ₪'),18000)}</div>
     <label><input id="pensionCredit" type="checkbox" checked> ${t('Include pension tax credit','כולל זיכוי מס לפנסיה')}</label>
   </details>
  </section>
  <section id="rules">
   <h2>${icon('sliders')}${t('Proposed changes','שינויים מוצעים')}</h2>
   <select id="preset" aria-label="${t('Amendment','שינוי מוצע')}">${Object.entries(presets).map(([id,[label]])=>`<option value="${id}">${label}</option>`).join('')}</select>
   <div class="rule keys"><span style="text-align:start">${t('Rule','כלל')}</span><span>${t('Current','כיום')}</span><b></b><span>${t('Proposed','מוצע')}</span></div>
   <div id="edits"></div>
  </section>
 </aside>
 <article>
  <p id="error" role="alert" hidden></p>
  <section class="summary" aria-live="polite"></section>
  <section id="comparison">
   <div class="row"><h2>${icon('chart')}${t('Change in take-home pay','שינוי בשכר נטו')}</h2>
    <select id="range" aria-label="${t('Salary range','טווח שכר')}" dir="ltr"><option value="30000">₪0 – 30k</option><option value="60000" selected>₪0 – 60k</option><option value="120000">₪0 – 120k</option></select>
   </div>
   <div class="legend"><span><i></i>${t('Gain','תוספת')}</span><span><i></i>${t('Loss','הפחתה')}</span></div>
   <svg id="chart" role="img" aria-label="${t('Net change by monthly gross salary. Use the gross salary slider to inspect values.','שינוי בנטו לפי שכר חודשי. השתמשו במחוון השכר לבדיקת ערכים.')}"></svg>
   <p class="caption">${t('Monthly gross salary · drag the marker to explore','שכר ברוטו חודשי · גררו את הסמן לבדיקת שכר אחר')}</p>
   <div id="extrema"></div>
   <details class="distribution"><summary>${t('Who gains or loses?','מי מרוויח ומי מפסיד?')}</summary><div id="groups"></div></details>
  </section>
  <section id="breakdown"></section>
  <details class="notes"><summary>${t('Assumptions & calculation method','הנחות ושיטת חישוב')}</summary>
   <p>${t('MAS 2026 model for a resident employee aged 18 to retirement with steady monthly pay. Proposals are hypothetical. The historical preset changes income tax bands only. Use verified credits and bases. Other payslip items are outside this estimate.','מודל MAS לשנת 2026 לעובד תושב מגיל 18 ועד גיל הפרישה בשכר חודשי קבוע. השינויים להמחשה בלבד. ההשוואה ההיסטורית משנה רק את מדרגות המס. יש להשתמש בזיכויים ובבסיסים בדוקים. האומדן אינו כולל רכיבי תלוש אחרים.')}</p>
   <p>${t('Net = cash salary − income tax − National Insurance − health insurance − employee pension. The chart connects calculated values at the model’s breakpoints. The range check evaluates every whole shekel using unrounded MAS numbers. Small floating-point differences count. Screen amounts round to agorot. CSV retains full precision.','נטו = שכר במזומן פחות מס הכנסה, ביטוח לאומי, ביטוח בריאות והפרשת העובד לפנסיה. הגרף מחבר ערכים מחושבים בנקודות השינוי של המודל. בדיקת הטווח כוללת כל שקל שלם ללא עיגול, כולל הבדלים זעירים בחישוב. הסכומים בתצוגה מעוגלים לאגורות ובקובץ נשמר הדיוק המלא.')}</p>
  </details>
 </article>
</div>
<footer>${icon('lock')}${t('Calculated locally in your browser. Salary inputs stay on this device.','החישוב מתבצע בדפדפן בלבד. נתוני השכר נשארים במכשיר זה.')}</footer>`;
const mainKeys = {
 salary:t('Gross salary','שכר ברוטו'),income:t('Income tax','מס הכנסה'),national:t('National Insurance','ביטוח לאומי'),
 health:t('Health insurance','ביטוח בריאות'), pension:t('Employee pension','פנסיית עובד'), net:t('Take-home pay','שכר נטו')
};
const extraKeys = {
 taxableSalary:t('Taxable pay','שכר חייב במס'),insuranceSalary:t('Insurance base','שכר לביטוח'),
 insuredIncome:t('Pension base used','בסיס הפנסיה בפועל'),beforeCredits:t('Tax before credits','מס לפני זיכויים'),
 surcharge:t('Surtax','מס יסף'),pointsCredit:t('Credit points value','שווי נקודות זיכוי'),
 retirementCredit:t('Pension credit','זיכוי לפנסיה'),usedCredits:t('Credits used','זיכויים שנוצלו'),
 unusedCredits:t('Unused credits','זיכויים שלא נוצלו'),employerNI:t('Employer NI (separate)','ביטוח מעסיק (בנפרד)'),
 cashShortfall:t('Cash shortfall','חוסר במזומן')
};
const columns = [t('Component','רכיב'),t('Current','כיום'),t('Proposed','מוצע'),t('Change','שינוי')];
const groupNames = {gain:t('Gain','תוספת'),loss:t('Loss','הפחתה'),unchanged:t('Unchanged','ללא שינוי')};
let model, regions, point, worker, timer, pick, settings, settingsKey, pressed=false;
const limit = () => Number($('range').value);
function number(el) {
  if (!el.validity.valid || !Number.isFinite(el.valueAsNumber)) {
    const group = el.closest('details');
    if (group) group.open = true;
    throw new Error(t('Check the highlighted amount or rate. Use at most two decimal places.','בדקו את הסכום או השיעור המסומן. השתמשו בשתי ספרות אחרי הנקודה לכל היותר.'));
  }
  return el.valueAsNumber;
}
function options() {
  const profile = {points:number($('points')),pensionRate:number($('pensionRate')),taxableBenefits:number($('taxableBenefits')),pensionCredit:$('pensionCredit').checked};
  if (!$('fullBase').checked) profile.pensionBase = number($('pensionBase'));
  if (!$('sameBenefits').checked) profile.insuranceBenefits = number($('insuranceBenefits'));
  const proposed = {}, changes = new Map();
  for (const el of $('edits').querySelectorAll('input')) {
    const key = el.dataset.key;
    const n = number(el);
    if (n === (key==='pensionRate'?profile.pensionRate:values[key])) continue;
    const match = key.match(/^(rate|ceiling)(\d)$/);
    if (match) {
      const band = Number(match[2]);
      const edit = changes.get(band) || {band};
      if (match[1]==='rate') edit.bps = Math.round(n*100);
      else edit.ceiling = n;
      changes.set(band,edit);
    } else proposed[key] = key!=='pensionRate' && labels[key].includes('%') ? Math.round(n*100) : n;
  }
  proposed.changes = [...changes.values()];
  const original = $('preset').value==='brackets'?{bracketYear:2025}:{};
  return {profile,original,proposed};
}

function table(keys) {
  return `<div class="table-wrap"><table><thead><tr>${columns.map(c=>'<th>'+c+'</th>').join('')}</tr></thead>
    <tbody>${Object.entries(keys).map(([key,label])=>{
      const a=point.original[key], b=point.proposed[key], diff=b-a;
      const color=keys===mainKeys?tone(key==='net'?diff:-diff):'';
      return `<tr class="${key==='net'?'total':''}"><td>${label}</td><td>${amount(a)}</td><td>${amount(b)}</td><td class="${color}">${amount(diff,true)}</td></tr>`;
    }).join('')}</tbody></table></div>`;
}
function draw() {
  if (model && point) pick = chart($('chart'),model,regions,point.salary,limit(),format);
}
function showSalary(salary) {
  point = model.at(salary);
  const {original,proposed,change} = point;
  const old = settings.original.bracketYear===2025?t('2025 bands','מדרגות 2025'):t('Current net','נטו כיום');
  const next = settings.original.bracketYear===2025?t('2026 bands','מדרגות 2026'):t('Proposed net','נטו מוצע');
  document.querySelector('.summary').innerHTML = `<div><span>${old}</span><strong>${amount(original.net)}</strong></div>
    <div><span>${next}</span><strong>${amount(proposed.net)}</strong></div>
    <div><span>${t('Monthly change','שינוי חודשי')}</span><strong class="${tone(change.net)}">${amount(change.net,true)}</strong></div>`;
  const expanded = $('breakdown').querySelector('details')?.open;
  $('breakdown').innerHTML = `<div class="row"><h2>${icon('list')}${t('Payslip breakdown','פירוט התלוש')}</h2>
    <span class="small">${t('Monthly · ILS','חודשי · ש״ח')}</span></div>${table(mainKeys)}
    <details ${expanded?'open':''}><summary>${t('Tax credits & calculation bases','זיכויים ובסיסי החישוב')}</summary>${table(extraKeys)}</details>`;
  draw();
}
function selectSalary(s) {
  $('salary').value=s;
  $('slider').value=s;
  showSalary(s);
}
function renderScan(result) {
  if (result.status!=='EXACT_GRID') {
    $('extrema').textContent=t('Range check unavailable.','בדיקת הטווח אינה זמינה.');
    return;
  }
  const {min,max,runs,counts,truncated,subAgora} = result;
  function jump(label,w) {
    return `<button data-jump="${w.salary}">${label} <b class="${tone(w.change.net)}">${amount(w.change.net,true)}</b>
      <span>${t('at','בשכר')} ${amount(w.salary)} ↗</span></button>`;
  }
  $('extrema').innerHTML=jump(t('Highest change','שינוי מרבי'),max)+jump(t('Lowest change','שינוי מזערי'),min)+
    `<p class="small">${(limit()+1).toLocaleString('en-US')} ${t('salaries checked in ₪1 steps','משכורות נבדקו בקפיצות של שקל')}</p>`;
  $('groups').innerHTML = Object.keys(counts).map(group=>{
    const ranges=runs.filter(r=>r.group===group).map(r=>r.from===r.to?format(r.from):format(r.from)+' – '+format(r.to));
    const tiny = subAgora[group] ? t(' including '+subAgora[group]+' below one agora',' מתוכם '+subAgora[group]+' מתחת לאגורה') : '';
    return `<p><b class="${tone(group==='gain'?1:group==='loss'?-1:0)}">${groupNames[group]} (${counts[group].toLocaleString('en-US')})</b>${tiny} · <bdi dir="ltr">${ranges.join(', ') || '—'}</bdi></p>`;
  }).join('') + (truncated?'<p>'+t('Only the first 500 ranges are listed. Counts cover the whole grid.','מוצגים 500 טווחים ראשונים. הספירה מכסה את כל הטווח.')+'</p>':'');
}

function stopScan() {
  clearTimeout(timer);
  worker?.terminate();
  worker=null;
}
function scan() {
  stopScan();
  $('extrema').textContent=t('Checking every whole shekel…','בודקים כל שקל שלם…');
  $('groups').textContent='';
  timer = setTimeout(()=>{
    const request = new Worker(new URL('./impact-worker.mjs',import.meta.url),{type:'module'});
    worker = request;
    request.onmessage = e=>{
      if (worker===request) { renderScan(e.data); stopScan(); }
    };
    request.onerror = ()=>{ if (worker===request) { renderScan({status:'UNKNOWN'}); stopScan(); } };
    request.postMessage({options:settings,grid:{to:limit()}});
  },120);
}
function invalid(message) {
  $('error').hidden=!message;
  $('error').textContent=message;
  $('download').disabled=!!message;
  for(const el of document.querySelectorAll('article section,article details.notes')) el.hidden=!!message;
}
function update() {
  try {
    $('baseBox').hidden=$('fullBase').checked;
    $('insuranceBox').hidden=$('sameBenefits').checked;
    const salary=number($('salary'));
    if (salary>limit()) $('range').value=salary>60000?'120000':'60000';
    $('rangeEnd').textContent=format(limit());
    $('slider').max=limit();
    $('slider').value=salary;
    settings=options();
    const key=JSON.stringify([settings,limit()]);
    invalid('');
    if (key!==settingsKey) {
      model=compareSalary(settings);
      regions=model.symbolic().net;
      scan();
      settingsKey=key;
    }
    showSalary(salary);
  } catch (e) {
    stopScan();
    model=point=pick=settingsKey=null;
    invalid(he && e.message.includes('Band')?'תקרות מדרגות המס חייבות להיות בסדר עולה':e.message);
  }
}
function selectPreset() {
  // Only the preset name is shareable. Never put payslip inputs in the URL.
  history.replaceState(null,'','#'+$('preset').value);
  showRules();
}
$('preset').oninput=selectPreset;
document.querySelector('aside').addEventListener('input',e=>{
  if(e.target===$('slider')) $('salary').value=$('slider').value;
  if(e.target===$('pensionRate')) {
    const rate = document.querySelector('[data-key="pensionRate"]');
    if(!rate.dataset.edited && !Object.hasOwn(presets[$('preset').value][1],'pensionRate')) rate.value=$('pensionRate').value;
    $('base-pensionRate').textContent=$('pensionRate').value;
  }
  if(e.target.dataset.key) e.target.dataset.edited='true';
  update();
});
$('range').onchange=()=>{
  if ($('salary').valueAsNumber>limit()) $('salary').value=limit();
  update();
};
$('extrema').onclick=e=>{
  const target=e.target.closest('[data-jump]');
  if(target) selectSalary(Number(target.dataset.jump));
};
$('chart').onpointerdown=e=>{
  if(!pick) return;
  pressed=true;
  $('chart').setPointerCapture(e.pointerId);
  selectSalary(pick(e.clientX));
};
$('chart').onpointermove=e=>{if(pressed && pick) selectSalary(pick(e.clientX));};
$('chart').onlostpointercapture=()=>{pressed=false;};
new ResizeObserver(draw).observe($('chart'));
$('language').onclick=()=>{
  try { localStorage.setItem('mas-language',he?'en':'he'); } catch {}
  location.reload();
};
$('reset').onclick=()=>{
  for(const input of $('profile').querySelectorAll('input')) {
    if (input.type==='checkbox') input.checked=input.defaultChecked;
    else input.value=input.defaultValue;
  }
  $('range').value='60000';
  $('preset').value='mix';
  selectPreset();
  update();
};
$('download').onclick=()=>{
  if(!point) return;
  const rows=[columns,...Object.entries({...mainKeys,...extraKeys}).map(([key,label])=>{
    const a=point.original[key], b=point.proposed[key];
    return [label,a,b,b-a];
  }),[],['Settings',JSON.stringify(settings)]];
  const text=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'}));
  a.download='mas-salary-impact.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
function loadPreset() {
  const key=location.hash.slice(1);
  $('preset').value=Object.hasOwn(presets,key)?key:'mix';
  showRules();
  update();
}
window.addEventListener('hashchange',loadPreset);
loadPreset();
