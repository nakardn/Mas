export const EVACUATION_SOURCES = Object.freeze({
  employers2024: 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-090124/he/IncomeTax_employers-info-090124.pdf',
  councils2024: 'https://www.gov.il/BlobFolder/policy/procedures-090124/he/IncomeTax_procedures-090124.pdf',
  january2025: 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-060125/he/IncomeTax_employers-info-060125.pdf',
  march2025: 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-200325/he/IncomeTax_employers-info-200325-1.pdf',
  july2025: 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-210725/he/IncomeTax_employers-info-210725-1.pdf',
  january: 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-060126-1/he/IncomeTax_employers-info-060126-1.pdf',
  certification: 'https://www.gov.il/BlobFolder/policy/employers-info-070126-1/he/IncomeTax_employers-info-060126-2.pdf',
  june: 'https://www.gov.il/BlobFolder/dynamiccollectorresultitem/employers-info-300626-1/he/IncomeTax_employers-info-300626-1.pdf',
});

// The two January 2024 notices print the same annex. Keep the names in reading order.
export const EVACUATION_LOCALITIES_2024 = Object.freeze([
  'אביבים','אבירים','אבן מנחם','אבשלום','אדמית','אוהד','אור הנר','איבים','אילון','אלקוש','ארז','בארי','בית הלל','בני נצרים','בצת','ברור חיל','ברעם','גבים','גברעם','גורן','גורנות הגליל','דוב"ב','דורות','דישון','דן','דפנה','דקל','הגושרים','זיקים','זמרת','חולית','חורפיש','חניתה','יבול','יד מרדכי','יובל',
  'יכיני','יערה','יפתח','יראון','ישע','יתד','כיסופים','כפר גלעדי','כפר מימון','כפר עזה','כפר ראש הנקרה','כפר רוזנואלד (זרעית)','כרם בן זמרה','כרם שלום','כרמייה','לימן','מבטחים','מבקיעים','מגן','מטולה','מלכייה','מנרה','מעיין ברוך','מפלסים','מצובה','מרגליות','משגב עם','מתת','נווה','נחל עוז','נטועה','ניר יצחק','ניר עוז','ניר עם','נירים',
  'נתיב העשרה','סאסא','סופה','סעד',"ע'ג'ר",'עבדון','עין הבשור','עין השלושה','עלומים','עלמה','עמיעוז','עראמשה','פסוטה','פרי גן','צבעון','צוחר','קריית שמונה','ריחאנייה','רמות נפתלי','רעים','שאר ישוב','שדה ניצן','שדי אברהם','שדרות','שובה','שומרה','שוקדה','שלומי','שלומית','שניר','שתולה','תושייה','תלמי אליהו','תלמי יוסף','תקומה',
]);

// July notice 2025-000830, p. 3. The northern and four added southern
// localities share a date, with different return-declaration instructions.
export const EVACUATION_GROUPS_2025 = Object.freeze([
  Object.freeze({region: 'south', through: 'after-year', localities: Object.freeze(['בארי','כפר עזה','ניר עוז','חולית'])}),
  Object.freeze({region: 'south', through: '2025-11-30', localities: Object.freeze(['כיסופים'])}),
  Object.freeze({region: 'south', through: '2025-08-31', localities: Object.freeze(['נחל עוז','נירים','סופה'])}),
  Object.freeze({region: 'north', through: '2025-07-31', localities: Object.freeze([
    'אביבים','אבן מנחם','אדמית','אילון','בית הלל','בצת','ברעם','גורן','גורנות הגליל','דוב"ב','דישון','דן','דפנה','הגושרים','חורפיש',
    'חניתה','יובל','יערה','יפתח','יראון','כפר גלעדי','כפר ראש הנקרה','כפר רוזנואלד (זרעית)','לימן','מטולה','מלכייה','מנרה','מעיין ברוך','מצובה','מרגליות',
    'משגב עם','מתת','נטועה','סאסא',"ע'ג'ר",'עראמשה','פסוטה','צבעון','קריית שמונה','רמות נפתלי','שאר ישוב','שומרה','שלומי','שניר','שתולה',
  ])}),
  Object.freeze({region: 'south', through: '2025-07-31', localities: Object.freeze(['כרם שלום','ניר יצחק','נתיב העשרה','עין השלושה'])}),
  Object.freeze({region: 'south', through: '2025-06-30', localities: Object.freeze(['רעים'])}),
]);

const TEMPORARY_HOUSING_LOCALITIES_2025 = Object.freeze([
  'רעים', 'כרם שלום', 'ניר יצחק', 'נתיב העשרה', 'עין השלושה', 'נחל עוז', 'נירים', 'סופה',
]);

export function evacuationPayrollGuidance2025(locality) {
  const group = EVACUATION_GROUPS_2025.find(({localities}) => localities.includes(locality));
  if (!group) return null;
  const {region, through} = group;
  return {
    region,
    evacuationEnd: through === 'after-year' ? null : through,
    continuesPastYear: through === 'after-year',
    temporaryHousingEnd: TEMPORARY_HOUSING_LOCALITIES_2025.includes(locality) ? '2026-06-30' : null,
  };
}

export const EVACUATION_LOCALITIES = Object.freeze({
  'חולית': '2026-08-31',
  'כפר עזה': '2026-08-31',
  'בארי': '2026-12-31',
  'ניר עוז': '2027-08-31',
});

export const TEMPORARY_HOUSING_LOCALITIES = Object.freeze([
  'רעים', 'כיסופים', 'כרם שלום', 'ניר יצחק', 'נתיב העשרה',
  'עין השלושה', 'נחל עוז', 'נירים', 'סופה',
]);

export function evacuationPayrollGuidance(locality) {
  if (Object.hasOwn(EVACUATION_LOCALITIES, locality)) {
    return {
      evacuationEnd: EVACUATION_LOCALITIES[locality],
      delayedReturnSupportEnd: locality === 'ניר עוז' ? null : '2027-07-07',
    };
  }
  if (TEMPORARY_HOUSING_LOCALITIES.includes(locality)) {
    return { changingFamilyEnd: '2026-06-30' };
  }
  return null;
}
