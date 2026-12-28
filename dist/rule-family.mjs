import {familyImpact} from './rule-family-data.mjs';

export const family = {
  id:'family', edit:'rule', module:'credit-points.mjs', name:'childPoints',
  title:'Child credit points and take-home pay',
  description:'2026 child tax credits, salary, birth year and allocation',
  he:{title:'נקודות זיכוי לילדים והשכר נטו',description:'נקודות זיכוי להורים, מס הכנסה, שכר, שנת לידה וחלוקה'}
};

// Preserve the selected family when switching language or examples. No persistence.
const profile = {birthYear:2025, allocation:'column1', salary:14000};
const years = Array.from({length:20},(_,age)=>2026-age);
const $ = id => document.getElementById(id);

export function showFamily(t,money) {
  const ils = (n,signed=false) => `<bdi dir="ltr">${money(n,signed)}</bdi>`;
  const yearLabel = t('Birth year','שנת לידה');
  const allocationLabel = t('Credit allocation','חלוקת נקודות הזיכוי');
  const grossLabel = t('Gross monthly pay','שכר חודשי ברוטו');
  const ageLabel = t('Age reached in 2026','גיל בשנת 2026');
  const netLabel = t('Take-home pay','שכר נטו');
  const increaseLabel = t('Higher net pay','הנטו עולה');
  const unusedLabel = t('More points, same pay','יותר נקודות, הנטו זהה');
  const sameLabel = t('Same points','אין שינוי בנקודות');
  const title=t(family.title,family.he.title);
  document.title=title+' · MAS';
  $('example').innerHTML=`
    <section id="scenario">
      <div class="story">
        <div class="eyebrow">${t('Proposed amendment · 2026','שינוי מוצע · 2026')}</div>
        <h2>${title}</h2>
        <p>${t('What would an extra half point in column 1 add to a parent’s monthly paycheck? The proposal covers children turning 1 or 2 in 2026.',
          'כמה תוסיף חצי נקודת זיכוי בעמודה 1 לשכר החודשי של ההורה? ההצעה חלה על ילדים שמלאה להם שנה או שנתיים בשנת 2026.')}</p>
        <div class="setting">${t('Points per child in column 1','נקודות לכל ילד בעמודה 1')}
          <strong>4.5</strong><span aria-hidden="true">${t('→','←')}</span><strong>5</strong>
        </div>
      </div>
      <div class="summary" aria-live="polite">
        <div><span>${t('Current net pay','נטו כיום')}</span><strong id="before"></strong></div>
        <div><span>${t('Proposed net pay','נטו לפי ההצעה')}</span><strong id="after"></strong></div>
        <div><span>${t('Monthly change','שינוי חודשי')}</span><strong id="delta"></strong></div>
      </div>
    </section>
    <section class="household">
      <div class="family-inputs">
        <label>${yearLabel}
          <select id="birth-year">${years.map(y=>`<option value="${y}">${y}</option>`).join('')}</select>
        </label>
        <label>${allocationLabel}
          <select id="allocation">
            <option value="column1">${t('Column 1','עמודה 1')}</option>
            <option value="column2">${t('Column 2','עמודה 2')}</option>
            <option value="both">${t('Both columns','שתי העמודות')}</option>
          </select>
        </label>
        <label>${grossLabel} (₪)
          <input type="number" id="family-pay" min="0" max="100000" step="1" required>
        </label>
      </div>
      <input type="range" dir="ltr" id="family-slider" min="0" max="100000" step="1" aria-label="${grossLabel}">
      <div class="pay-examples">
        <span>${t('Try a salary','לדוגמה')}</span>
        <button data-pay="9000" dir="ltr">${money(9000)}</button>
        <button id="middle-pay" dir="ltr"></button>
        <button data-pay="24000" dir="ltr">${money(24000)}</button>
      </div>
      <div id="family-result"></div>
      <p class="small">${t('One child, 2.25 basic resident points and a 6% employee pension contribution. The example assumes eligibility. Verify which column or columns the parent may claim.',
        'ילד אחד, 2.25 נקודות בסיס לתושב והפרשת עובד של 6% לפנסיה. הדוגמה מניחה זכאות. יש לוודא לאילו עמודות זכאי ההורה.')}</p>
    </section>
    <section class="household">
      <h2>${t('Who gains at this salary?','מי מרוויח בשכר הזה?')}</h2>
      <p class="small">${t('Select the age the child reaches in 2026. Zero is the birth year.',
        'בחרו את הגיל שאליו מגיע הילד ב־2026. גיל אפס הוא שנת הלידה.')}</p>
      <div id="ages" role="group" aria-label="${ageLabel}">
        ${years.map(y=>`<button id="age-${y}" data-year="${y}">${2026-y}</button>`).join('')}
      </div>
      <div class="age-key">
        <span class="cash">${increaseLabel}</span><span class="points">${unusedLabel}</span><span>${sameLabel}</span>
      </div>
    </section>
    <section class="household">
      <h2>${t('From points to monthly pay','מנקודות הזיכוי לשכר החודשי')}</h2>
      <table id="paycheck">
        <thead><tr><th>${t('Component','רכיב')}</th><th>${t('Current','כיום')}</th><th>${t('Proposed','לפי ההצעה')}</th></tr></thead>
        <tbody id="paycheck-rows"></tbody>
      </table>
      <p class="small">${t('The proposal changes only the child points. National Insurance, health insurance and pension contributions stay the same. Amounts are displayed to the nearest agora.',
        'ההצעה משנה רק את נקודות הזיכוי לילדים. דמי הביטוח הלאומי, דמי ביטוח הבריאות וההפרשה לפנסיה נותרים זהים. הסכומים מוצגים בעיגול לאגורות.')}</p>
      <div class="source" dir="ltr"><a href="./credit-points.mjs">childPoints</a> → <a href="./rule-family-data.mjs">familyImpact</a> → <a href="./tax.mjs">calculate</a></div>
    </section>`;

  function explain({before,after,delta}) {
    const nominal=after.pointsCredit-before.pointsCredit;
    const age=2026-profile.birthYear;
    let heading, message;
    if (!nominal) {
      heading=sameLabel;
      message=profile.allocation==='column2' ?
        t('This parent receives only column 2. The proposal changes column 1 alone.',
          'הורה זה זכאי לעמודה 2 בלבד. השינוי המוצע חל על עמודה 1 בלבד.') :
        t('The proposal applies only to children born in 2024 or 2025. Try age 1 or 2 below.',
          'ההצעה חלה רק על ילדים שנולדו ב־2024 או ב־2025. נסו גיל שנה או שנתיים למטה.');
    } else if (!before.income) {
      heading=unusedLabel;
      message=t('Existing credits already cover all income tax. The extra credit cannot reduce insurance or pension deductions.',
        'הזיכויים הקיימים מכסים את מלוא מס ההכנסה. תוספת הזיכוי אינה מפחיתה את ניכויי הביטוח או הפנסיה.');
    } else if (after.unusedCredits>0) {
      heading=t('Part of the extra credit is used','חלק מתוספת הזיכוי מנוצל');
      message=t(`Only ${ils(before.income)} of income tax remains after existing credits. The proposal brings it to zero.`,
        `אחרי הזיכויים הקיימים נותר מס הכנסה בסך ${ils(before.income)} בלבד. השינוי המוצע מאפס אותו.`);
    } else {
      heading=t('The full extra credit is used','מלוא תוספת הזיכוי מנוצלת');
      message=t(`Current income tax of ${ils(before.income)} is enough to use the full extra half point.`,
        `מס ההכנסה הנוכחי בסך ${ils(before.income)} מאפשר לנצל את מלוא חצי הנקודה הנוספת.`);
    }
    const credit=t('Additional credit used','תוספת הזיכוי שנוצלה');
    $('family-result').innerHTML=`
      <div class="row"><h3>${heading}</h3><span>${ageLabel} · ${age}</span></div>
      <p>${message}</p>
      ${nominal>0?`<div class="row"><span>${credit}</span><strong dir="ltr">${money(delta)} / ${money(nominal)}</strong></div>
        <progress value="${Math.min(nominal,delta)}" max="${nominal}" aria-label="${credit}"></progress>`:''}`;
  }

  function render(typing=false) {
    const {birthYear,allocation,salary}=profile;
    $('birth-year').value=birthYear;
    $('allocation').value=allocation;
    if (!typing) $('family-pay').value=salary;
    $('family-slider').value=salary;
    $('family-slider').setAttribute('aria-valuetext',money(salary));
    const middle=allocation==='both'?19400:14000;
    $('middle-pay').dataset.pay=String(middle);
    $('middle-pay').textContent=money(middle);
    const result=familyImpact(profile);
    const {before,after,delta}=result;
    for(const [id,value] of [['before',before.net],['after',after.net],['delta',delta]]) {
      $(id).textContent=money(value,id==='delta');
      $(id).title=String(value);
    }
    $('delta').className=delta>0?'gain':'';
    explain(result);
    for(const y of years) {
      const row=y===birthYear ? result : familyImpact({...profile,birthYear:y});
      const added=row.after.childPoints>row.before.childPoints;
      const state=row.delta>0?'cash':added?'points':'';
      const button=$('age-'+y);
      button.className=state;
      button.setAttribute('aria-pressed',String(y===birthYear));
      button.title=`${ageLabel} · ${2026-y}, ${yearLabel} · ${y}, ${added?row.delta>0?increaseLabel:unusedLabel:sameLabel} · ${money(row.delta,true)}`;
      button.setAttribute('aria-label',button.title);
    }
    const rows=[
      [t('Child points','נקודות לילד'),'childPoints',true],
      [t('Total points','סך נקודות הזיכוי'),'totalPoints',true],
      [t('Value of all points','שווי כל הנקודות'),'pointsCredit'],
      [t('Pension tax credit','זיכוי על הפקדה לפנסיה'),'retirementCredit'],
      [t('Unused credits','זיכויים שלא נוצלו'),'unusedCredits'],
      [grossLabel,'salary'],
      [t('Income tax after credits','מס הכנסה לאחר זיכויים'),'income'],
      [t('National Insurance','ביטוח לאומי'),'national'],
      [t('Health insurance','ביטוח בריאות'),'health'],
      [t('Employee pension','הפרשת עובד לפנסיה'),'pension'],
      [netLabel,'net']
    ];
    $('paycheck-rows').innerHTML=rows.map(([label,key,points])=>{
      const fmt=x=>points?x:ils(x);
      return `<tr class="${key==='net'?'total':''}"><td>${label}</td><td>${fmt(before[key])}</td>
        <td class="${after[key]!==before[key]?'changed':''}">${fmt(after[key])}</td></tr>`;
    }).join('');
  }

  $('birth-year').onchange=e=>{profile.birthYear=Number(e.target.value); render();};
  $('allocation').onchange=e=>{profile.allocation=e.target.value; render();};
  $('family-slider').oninput=e=>{profile.salary=e.target.valueAsNumber; render();};
  $('family-pay').oninput=e=>{
    if(e.target.validity.valid) {
      profile.salary=e.target.valueAsNumber;
      render(true);
    }
  };
  $('family-pay').onchange=e=>{
    const value=e.target.valueAsNumber;
    if(Number.isFinite(value)) profile.salary=Math.min(100000,Math.max(0,Math.round(value)));
    render();
  };
  $('ages').onclick=e=>{
    const year=e.target.dataset.year;
    if(year) {profile.birthYear=Number(year); render();}
  };
  document.querySelector('.pay-examples').onclick=e=>{
    const pay=e.target.dataset.pay;
    if(pay) {profile.salary=Number(pay); render();}
  };
  render();
}
