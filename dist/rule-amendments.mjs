// Hypotheses. The compiler checks each original literal before building
// the alternative module graph. Neither version changes the published rules.
export const amendments=[
  {
    id:'annual-donation',module:'tax.mjs',name:'annualEstimate',
    title:'Donation threshold and annual tax',
    description:'What if the donation minimum rose from ₪207 to ₪300? Compare income tax after relief for ₪180,000 gross pay and 2.25 points. The minimum is a strict test.',
    label:'Annual donations',outputLabel:'Income tax after credits',editLabel:'Minimum donation',
    args:[{year:2026,gross:180000,donations:250,points:2.25}],axis:'0.donations',from:150,to:350,step:0.1,
    output:'income',higherBetter:false,edit:'rule',originalValue:207,proposed:300,
    literal:{module:'donations.mjs',key:'DONATION_RULES.minimum'},
    he:{title:'סף התרומות והמס השנתי',description:'מה יקרה אם סף התרומות יעלה מ־207 ל־300 ₪? השוו מס לאחר זיכויים בשכר שנתי של 180,000 ₪ ו־2.25 נקודות. נדרשת תרומה מעל הסף.',
      label:'תרומות שנתיות',outputLabel:'מס לאחר זיכויים',editLabel:'סף התרומה'}
  },
  {
    id:'prize-ceiling',module:'prizes.mjs',name:'prizeSplit',
    title:'A higher prize exemption',
    description:'Raise the 2026 ceiling for one prize to ₪40,000. See where tapering doubles the value of the ceiling increase and where the benefit disappears.',
    label:'Gross prize',outputLabel:'Base tax',editLabel:'Exemption ceiling',
    args:[{year:2026,gross:50000}],axis:'0.gross',from:0,to:100000,step:50,
    output:'baseTax',higherBetter:false,edit:'rule',originalValue:33840,proposed:40000,
    literal:{module:'prizes.mjs',key:'PRIZE_RULES.2026.ceiling'},
    he:{title:'העלאת תקרת הפטור לפרס',description:'העלו את תקרת הפטור לפרס בודד ב־2026 ל־40,000 ₪ ובדקו מתי הפטור המתכווץ מכפיל את השינוי ומתי ההטבה נעלמת.',
      label:'פרס ברוטו',outputLabel:'מס בסיסי',editLabel:'תקרת הפטור'}
  },
  {
    id:'insurance-band',module:'tax.mjs',name:'calculate',
    title:'A wider reduced insurance band',
    description:'Move the shared National Insurance and health threshold to ₪9,000. Both deductions change. Keep pension at 6% and credit points at 2.25.',
    label:'Monthly cash pay',outputLabel:'Monthly take-home pay',editLabel:'Reduced band ceiling',
    args:[{salary:8500,points:2.25,pensionRate:6}],axis:'0.salary',from:0,to:20000,step:10,
    output:'net',higherBetter:true,edit:'rule',originalValue:7703,proposed:9000,
    literal:{module:'tax.mjs',key:'RULES.niLow'},
    he:{title:'הרחבת המדרגה המופחתת בביטוח',description:'העלו את הסף המשותף לביטוח לאומי ולביטוח בריאות ל־9,000 ₪. שני הניכויים משתנים. הפרשת העובד לפנסיה נשארת 6% עם 2.25 נקודות זיכוי.',
      label:'שכר חודשי במזומן',outputLabel:'שכר נטו חודשי',editLabel:'תקרת המדרגה המופחתת'}
  }
];
