import {examples as curves} from './rule-examples.mjs';
import {openExample} from './rule-showcase.mjs';
import {family,showFamily} from './rule-family.mjs';

// Group the multi-input example with the other proposed amendments.
const examples=[...curves.filter(ex=>ex.edit==='rule'),family,...curves.filter(ex=>ex.edit!=='rule')];

const $ = id => document.getElementById(id);
const wide = matchMedia('(min-width:861px)');
let he = navigator.language.startsWith('he');
try {
  const saved = localStorage.getItem('mas-language');
  if (saved) he = saved === 'he';
} catch {}
const t = (en, heb) => he ? heb : en;
const copy = example => he ? example.he : example;
const category = ex => ex.edit === 'rule' ? t('Rule amendment','שינוי מוצע בחוק') :
  ex.edit === '0.year' ? t('Tax years','שנות מס') : t('Scenario comparison','השוואת תרחישים');
const count = n => n.toLocaleString('en-US');
const money = (n,signed=false) => {
  const sign = n < 0 ? '−' : signed && n > 0 ? '+' : '';
  if (n !== 0 && Math.abs(n) < .01) return sign + '<₪0.01';
  const digits = Number.isInteger(n) ? 0 : 2;
  return sign + '₪' + Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
};
const get = (object,path) => path.split('.').reduce((v,k) => v[k],object);
const setting = (ex,n) => typeof n === 'boolean' ? (n ? t('Yes','כן') : t('No','לא')) :
  ex.edit==='0.year' ? String(n) : money(n);
const icons = {
  globe:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  books:'M3 4h4v16H3zM10 4h4v16h-4zM17 4l4 16',
  left:'M20 12H4m7-7-7 7 7 7', right:'M4 12h16m-7-7 7 7-7 7',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  rule:'M3 6h4m5 0h9M3 17h10m5 0h3M7 4h5v4H7zM13 15h5v4h-5z',
  family:'M8 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8M2 21v-2a6 6 0 0 1 11-3M18 14a3 3 0 1 0 0-6 3 3 0 1 0 0 6M14 21a4 4 0 1 1 8 0',
  year:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15h2m4 0h2',
  compare:'M4 4v16h16M7 9l5 5 8-9M7 16l5-5 7 5',
  formula:'M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16',
  verified:'M12 3l8 3v5q0 7-8 10-8-3-8-10V6zM8 12l3 3 5-6'
};
const icon = id => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`;
const arrows = (prev,next,previousLabel,nextLabel,mid='') => `
  <div class="pager"><button class="circle" id="${prev}" aria-label="${previousLabel}">${icon('left')}</button>
  ${mid}<button class="circle" id="${next}" aria-label="${nextLabel}">${icon('right')}</button></div>`;

let current, index, mode='change', geometry;
const original = () => t('Original','מקור');
const revised = () => t('Comparison','השוואה');
const deltaLabel = () => t('Change','שינוי');
const tone = d => !d ? '' : ((d>0) === current.example.higherBetter) ? 'gain' : 'loss';
const pathId = () => examples.find(e=>e.id===location.hash.slice(1))?.id || examples[0].id;

function list() {
  const terms = $('query').value.toLowerCase().trim().split(/\s+/);
  const matches = examples.filter(ex => {
    const text = [ex.module,ex.name,ex.title,ex.he.title,ex.description,ex.he.description,ex.editLabel,ex.he.editLabel,
      ex.label,ex.he.label,ex.outputLabel,ex.he.outputLabel,ex.proposed,ex.args?.[0]?.year,category(ex)].join(' ').toLowerCase();
    return terms.every(word => text.includes(word));
  });
  $('count').textContent=matches.length;
  $('choices').innerHTML = matches.map(ex => {
    const type = ex===family?'family':ex.edit==='rule'?'rule':ex.edit==='0.year'?'year':'compare';
    const label = type==='year' ? `<bdi dir="ltr">${get(ex.args,ex.edit)} → ${ex.proposed}</bdi>` : category(ex);
    return `<a href="#${ex.id}" ${ex.id===pathId()?'aria-current="page"':''}>
      ${icon(type)}<span>${copy(ex).title}<small>${label}</small></span></a>`;
  }).join('') || `<p>${t('No matches. Try a tax year or another rule.','לא נמצאו תוצאות. נסו שנת מס או כלל אחר.')}</p>`;
}

// Adjacent values can cross a threshold without landing on it. Show both
// checked endpoints so a step of ₪50 never implies a finer result.
function ranges(points, words) {
  const spans=[];
  let changed=0;
  points.forEach(({delta},i)=>{
    if (delta) changed++;
    const sign=Math.sign(delta);
    if (sign===spans.at(-1)?.sign) spans.at(-1).last=i;
    else spans.push({first:i,last:i,sign});
  });
  const endpoint = i => `<button data-jump="${i}">${money(points[i].x)}</button>`;
  const rows = spans.map(({first,last,sign})=>{
    const label=sign>0?t('Higher','עלייה'):sign<0?t('Lower','ירידה'):t('Unchanged','ללא שינוי');
    return `<tr data-first="${first}" data-last="${last}">
      <td><bdi dir="ltr">${endpoint(first)}${last===first?'':' – '+endpoint(last)}</bdi></td>
      <td class="${tone(sign)}">${label}</td></tr>`;
  }).join('');
  return `<div id="bands">
    <h3>${t('Where the result changes','היכן התוצאה משתנה')}</h3>
    <p class="small">${he ?
      `התוצאה משתנה ב־${count(changed)} מתוך ${count(points.length)} ערכים שנבדקו. בחרו ערך בטבלה כדי לראות את החישוב.` :
      `The result changes at ${count(changed)} of ${count(points.length)} checked values. Select an endpoint to see the calculation.`}</p>
    <table><thead><tr><th>${words.label}</th><th>${words.outputLabel}</th></tr></thead>
      <tbody>${rows}</tbody></table>
    </div>`;
}

function activate(id, keepIndex=false) {
  const i = examples.findIndex(e=>e.id===id);
  $('page-count').textContent = (i+1)+' / '+examples.length;
  $('prev').onclick = ()=>go((i+examples.length-1)%examples.length);
  $('next').onclick = ()=>go((i+1)%examples.length);
  list();
  const active=$('choices').querySelector('[aria-current]');
  if(active && wide.matches) $('choices').scrollTop+=active.getBoundingClientRect().top-$('choices').getBoundingClientRect().top-75;
  try {
    if (id===family.id) {
      current=null;
      return showFamily(t,money);
    }
    current = openExample(id);
    const {example:ex,points,pieces,verification} = current;
    if (verification!=='EXACT_GRID' || !points.length || !pieces.length) throw Error('Incomplete comparison');
    const words = copy(ex);
    document.title=words.title+' · MAS';
    const start = ex.edit==='rule' ? ex.originalValue : get(ex.args,ex.edit);
    const base = get(ex.args,ex.axis);
    const initial = points.findIndex(p=>p.x===base);
    let min=0,max=0;
    for (let j=1;j<points.length;j++) {
      if (points[j].delta < points[min].delta) min=j;
      if (points[j].delta > points[max].delta) max=j;
    }
    const jump = (label,k) => `<button data-jump="${k}">${label}
      <b class="${tone(points[k].delta)}" dir="ltr">${money(points[k].delta,true)}</b>
      <span>${t('at','ב־')} <bdi dir="ltr">${money(points[k].x)}</bdi> ↗</span></button>`;
    $('example').innerHTML = `
      <section id="scenario">
        <div class="story">
          <div class="eyebrow">${category(ex)}</div>
          <h2>${words.title}</h2><p>${words.description}</p>
          <div class="setting">${words.editLabel}
            <strong><bdi dir="ltr">${setting(ex,start)}</bdi></strong><span aria-hidden="true">${t('→','←')}</span>
            <strong><bdi dir="ltr">${setting(ex,ex.proposed)}</bdi></strong>
          </div>
        </div>
        <div class="summary" aria-live="polite">
          <div><span>${original()}</span><strong id="before"></strong></div>
          <div><span>${revised()}</span><strong id="after"></strong></div>
          <div><span>${deltaLabel()}</span><strong id="delta"></strong></div>
        </div>
      </section>
      <section id="plot">
        <div class="row"><h2>${words.outputLabel}</h2>
          <div class="switch"><button id="change">${deltaLabel()}</button>
            <button id="both">${t('Both versions','שתי הגרסאות')}</button></div>
        </div>
        <div id="legend" class="legend"></div>
        <svg id="graph" role="img" aria-label="${words.outputLabel} · ${words.label}"></svg>
        <div class="adjust">
          <label for="position">${words.label}</label>
          <div>₪ <input type="number" id="position" min="${ex.from}" max="${ex.to}" step="${ex.step}" required></div>
        </div>
        <input id="slider" type="range" dir="ltr" aria-label="${words.label}" min="0" max="${points.length-1}" step="1">
        <p class="caption">${t('Drag the chart or use the slider. Each step is','גררו על הגרף או הזיזו את המחוון. גודל כל צעד הוא')} <bdi dir="ltr">${money(ex.step)}</bdi>.</p>
        <div id="extrema">${jump(t('Lowest change','שינוי מזערי'),min)}${jump(t('Highest change','שינוי מרבי'),max)}</div>
        ${ranges(points,words)}
      </section>
      <section id="explain">
        <div class="row">
          <h2>${icon('formula')}${t('How it’s calculated','איך זה מחושב')}</h2>
          ${arrows('prev-piece','next-piece',t('Previous interval','טווח קודם'),t('Next interval','טווח הבא'))}
        </div>
        <p id="formula-title"></p>
        <div class="formula">
          <span>${original()}</span><code id="formula-before"></code>
          <span>${revised()}</span><code id="formula-after"></code>
        </div>
        <p class="small">${t('Here x is','כאן x מייצג את')} ${words.label}. ${t('Expressions apply to the checked grid points in the selected interval.','הביטויים חלים על הנקודות שנבדקו בטווח הנבחר.')}</p>
        <details id="scope"><summary>${t('Source and example inputs','מקור ונתוני הדוגמה')}</summary>
          <div class="source"><a href="./${ex.module}">${ex.module}</a><code>${ex.name}${ex.output?' → '+ex.output:''}</code></div>
          <pre id="settings"></pre>
        </details>
      </section>
      <div class="verify">${icon('verified')}<span>
        ${t('Both versions checked at','שתי הגרסאות נבדקו עבור')} ${count(points.length)}
        ${t('values from','ערכים מ־')} <bdi dir="ltr">${money(ex.from)}</bdi>
        ${t('through','עד')} <bdi dir="ltr">${money(ex.to)}</bdi>.
        ${t('Changes are comparison minus original. The grid covers this example only. Amounts displayed to agorot. Eligibility is assumed.',
          'השינוי הוא תוצאת ההשוואה פחות המקור. הבדיקה מכסה דוגמה זו בלבד. הסכומים מוצגים עד אגורות. הזכאות הונחה מראש.')}
      </span></div>`;
    const changeMode = value => { mode=value; draw(); };
    $('both').onclick=()=>changeMode('both');
    $('change').onclick=()=>changeMode('change');
    $('scope').ontoggle=showInputs;
    $('slider').oninput=()=>select($('slider').valueAsNumber);
    $('position').oninput=()=>{ if ($('position').validity.valid) select(nearest($('position').valueAsNumber),true); };
    $('position').onchange=()=>{
      const x=$('position').valueAsNumber;
      select(Number.isFinite(x)?nearest(x):index);
    };
    $('bands').onclick=$('extrema').onclick=e=>{
      const button=e.target.closest('button');
      if(button) select(Number(button.dataset.jump));
    };
    const drag = e => {
      if(!geometry) return;
      const x=e.clientX-$('graph').getBoundingClientRect().left;
      select(Math.round((x-geometry.left)/(geometry.right-geometry.left)*(points.length-1)));
    };
    $('graph').onpointerdown=e=>{ $('graph').setPointerCapture(e.pointerId); drag(e); };
    $('graph').onpointermove=e=>{ if($('graph').hasPointerCapture(e.pointerId)) drag(e); };
    index = keepIndex ? index : initial>=0 ? initial : nearest(base);
    draw();
  } catch (error) {
    current=null;
    $('example').innerHTML=`<p role="alert" id="error">${t('This comparison could not be verified. Choose another example.','לא ניתן לאמת את ההשוואה. בחרו דוגמה אחרת.')}</p>`;
    console.error(error);
  }
}

function go(i) {
  $('query').value='';
  location.hash=examples[i].id;
}
function nearest(x) {
  const {from,step}=current.example;
  return Math.round((x-from)/step);
}
function select(k,typing=false) {
  const {points,pieces}=current;
  index=Math.max(0,Math.min(points.length-1,k));
  const p=points[index];
  if(!typing) $('position').value=p.x;
  $('slider').value=index;
  $('slider').setAttribute('aria-valuetext',money(p.x));
  for(const key of ['before','after','delta']) {
    $(key).textContent=money(p[key],key==='delta');
    $(key).title=String(p[key]);
  }
  $('delta').className=tone(p.delta);
  for (const row of $('bands').querySelectorAll('tbody tr')) {
    row.classList.toggle('selected',index>=Number(row.dataset.first) && index<=Number(row.dataset.last));
  }
  const j=pieces.findIndex(r=>r.from<=p.x && p.x<=r.to);
  const region=pieces[j];
  $('formula-title').innerHTML=`${t('Interval','טווח')} <bdi>${j+1} / ${pieces.length}</bdi> · <bdi dir="ltr">${money(region.from)}${region.from!==region.to?' – '+money(region.to):''}</bdi>`;
  $('formula-before').textContent=region.before;
  $('formula-after').textContent=region.after;
  $('prev-piece').disabled=j===0;
  $('next-piece').disabled=j===pieces.length-1;
  $('prev-piece').onclick=()=>select(nearest(pieces[j-1].from));
  $('next-piece').onclick=()=>select(nearest(pieces[j+1].from));
  if($('scope').open) showInputs();
  if(geometry) marker(p);
}
function showInputs() {
  const {example:ex,points}=current;
  const args=structuredClone(ex.args);
  const path=ex.axis.split('.'), key=path.pop();
  path.reduce((v,k)=>v[k],args)[key]=points[index].x;
  $('settings').textContent=JSON.stringify({args,edit:ex.edit,literal:ex.literal,originalValue:ex.originalValue,proposed:ex.proposed},null,2);
}

// Draw one stair per adjacent pair. A strict threshold keeps its jump,
// even when an intermediate linear interpolation would look smoother.
function draw() {
  if (!current) return;
  const {points,example}=current, graph=$('graph');
  const {width:w,height:h}=graph.getBoundingClientRect();
  if (!w) return;
  const dual=mode==='both';
  $('change').setAttribute('aria-pressed',String(!dual));
  $('both').setAttribute('aria-pressed',String(dual));
  const labels = dual ? [original(),revised()] :
    [t('Favorable','שיפור'),t('Unfavorable','הרעה')];
  $('legend').className='legend'+(dual?' dual':'');
  $('legend').innerHTML=labels.map(label=>`<span><i></i>${label}</span>`).join('');
  const keys=dual?['before','after']:['delta'];
  let low=dual?Infinity:0, high=dual?-Infinity:0;
  for(const p of points) for(const key of keys) {
    low=Math.min(low,p[key]); high=Math.max(high,p[key]);
  }
  const unit=Math.max(.01,(high-low)/4);
  const mult=10**Math.floor(Math.log10(unit));
  const step=mult*([1,2,2.5,5,10].find(f=>f*mult>=unit) || 10);
  const floor=Math.floor(low/step)*step, ceil=Math.ceil(high/step)*step;
  const left=w<400?64:81, right=w-15, top=34, bottom=h-26;
  const x=i=>left+i/(points.length-1)*(right-left);
  const y=v=>bottom-(v-floor)/(ceil-floor||1)*(bottom-top);
  const coord=n=>Math.round(n*100)/100;
  geometry={w,left,right,x,y,top,bottom};
  const elements=[];
  for(let i=0; i<=Math.round((ceil-floor)/step); i++) {
    const v=coord(floor+i*step), row=y(v);
    elements.push(`<path d="M${left} ${row}H${right}" stroke="${v?'#dce5df':'#9aafa5'}" stroke-dasharray="${v?'3 4':'none'}"/>
      <text x="${left-9}" y="${row+4}" text-anchor="end">${money(v)}</text>`);
  }
  const ticks=w<480?2:4;
  for(let i=0; i<=ticks; i++) {
    const k=Math.round((points.length-1)*i/ticks);
    elements.push(`<text x="${x(k)}" y="${h-4}" text-anchor="${i===ticks?'end':i===0?'start':'middle'}">${count(points[k].x)}</text>`);
  }
  const green='#097754', amber='#c45732';
  for(const key of keys) {
    let path='M'+left+' '+coord(y(points[0][key]));
    for(let i=1;i<points.length;i++) {
      if (points[i-1][key]!==points[i][key]) path+='H'+coord(x(i))+'V'+coord(y(points[i][key]));
    }
    path+='H'+right;
    const line=color=>`<path d="${path}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (dual) elements.push(line(key==='before'?'#9071b1':green));
    else {
      const zero=y(0);
      for(const positive of [true,false]) {
        const name=positive?'above':'below', color=positive===example.higherBetter?green:amber;
        elements.push(`<defs>
          <clipPath id="${name}"><rect y="${positive?0:zero}" width="${w}" height="${positive?zero:h-zero}"/></clipPath>
          <linearGradient id="shade-${name}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity="${positive?.23:.04}"/>
          <stop offset="1" stop-color="${color}" stop-opacity="${positive?.04:.23}"/></linearGradient></defs>
          <g clip-path="url(#${name})"><path d="${path}V${zero}H${left}Z" fill="url(#shade-${name})"/>${line(color)}</g>`);
      }
      elements.push(`<path d="M${left} ${zero}H${right}" stroke="#9aafa5" stroke-width="1.5"/>`);
    }
  }
  graph.innerHTML=elements.join('')+'<g id="marker"></g>';
  select(index);
}

function marker(p) {
  const {x,y,bottom,w}=geometry;
  const px=x(index), flag=Math.min(w-54,Math.max(54,px));
  const dots=mode==='both'?[[p.before,'#9071b1'],[p.after,'#097754']]:
    [[p.delta,tone(p.delta)==='loss'?'#c45732':'#124d40']];
  $('marker').innerHTML=`
    <path d="M${px} 25V${bottom}" stroke="#47665b" stroke-dasharray="4 4"/>
    ${dots.map(([v,c])=>`<circle cx="${px}" cy="${y(v)}" r="9" fill="${c}" opacity=".14"/>
      <circle cx="${px}" cy="${y(v)}" r="5.5" fill="${c}" stroke="white" stroke-width="2"/>`).join('')}
    <rect x="${flag-52}" y="1" rx="7" width="104" height="23" fill="#124d40"/>
    <text class="flag" x="${flag}" y="17" text-anchor="middle">${money(p.x)}</text>`;
}

function init() {
  document.documentElement.lang=t('en','he');
  document.documentElement.dir=t('ltr','rtl');
  const title=t('Tax rule explorer','השוואת כללי מס');
  document.title=title+' · MAS';
  document.querySelector('nav').innerHTML=`
    <a class="logo" href="./index.html#salary"><span lang="he">מ</span> MAS</a>
    <a class="calculator" href="./index.html#salary">${t('Salary calculator','מחשבון שכר')}</a>
    <a href="./impact.html">${t('Salary impact','השפעה על השכר')}</a>
    <span class="active">${title}</span>
    <button id="language">${icon('globe')}${t('עברית','English')}</button>`;
  document.querySelector('main').innerHTML=`
    <div class="heading">
      <div><h1>${title}</h1>
        <p>${t('Compare a proposed amendment, two tax years or different eligibility conditions.',
          'השוו שינוי מוצע, שתי שנות מס או תנאי זכאות שונים.')}</p></div>
      ${arrows('prev','next',t('Previous example','דוגמה קודמת'),t('Next example','דוגמה הבאה'),'<span id="page-count" dir="ltr"></span>')}
    </div>
    <div class="browse">
      <details class="case-picker" id="picker">
        <summary>${icon('books')}${t('Browse examples','בחירת דוגמה')}<b id="count"></b></summary>
        <label class="find">${icon('search')}<input type="search" id="query" dir="auto"
          aria-label="${t('Search examples','חיפוש בדוגמאות')}" placeholder="${t('Search by rule or year','חיפוש לפי כלל או שנה')}"></label>
        <div id="choices"></div>
      </details>
      <div id="example"></div>
    </div>`;
  $('picker').open=wide.matches;
  $('picker').querySelector('summary').onclick=e=>{if(wide.matches)e.preventDefault();};
  $('query').oninput=()=>list();
  $('query').onkeydown=e=>{
    if(e.key==='Enter') $('choices').querySelector('a')?.click();
  };
  $('choices').onclick=e=>{
    if(e.target.closest('a') && !wide.matches) $('picker').open=false;
  };
  $('language').onclick=()=>{
    he=!he;
    try {localStorage.setItem('mas-language',he?'he':'en');} catch {}
    init();
  };
  activate(pathId(),current?.example.id===pathId());
}

window.addEventListener('hashchange',()=>activate(pathId()));
wide.addEventListener('change',()=>{ $('picker').open=wide.matches; });
init();
// Updates to the formula or input disclosure can change the page height.
// Redraw on width changes only so the number field keeps incomplete edits.
let lastWidth=0;
new ResizeObserver(([entry])=>{
  if (lastWidth!==entry.contentRect.width) {
    lastWidth=entry.contentRect.width;
    draw();
  }
}).observe(document.querySelector('main'));
