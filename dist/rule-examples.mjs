// Synthetic, component-level comparisons. Verification flags are assumptions
// for each illustration. All axis and output amounts are ILS.
function example({id, module, name, input, axis, range, output, higherBetter,
                  edit, proposed, title, description, label, outputLabel, editLabel}) {
  const [from, to, step] = range;
  const copy = {title, description, label, outputLabel, editLabel};
  const language = i => Object.fromEntries(Object.entries(copy).map(([key, pair]) => [key, pair[i]]));
  return {
    id, module: module + '.mjs', name, args: [input], axis: '0.' + axis, from, to, step,
    output, higherBetter, edit: '0.' + edit, proposed, ...language(0), he: language(1)
  };
}

const year = ['Tax year', 'שנת המס'];
import {amendments} from './rule-amendments.mjs';
export const examples = [
  ...amendments,
  example({
    id: 'prize-taper', module: 'prizes', name: 'prizeSplit',
    title: ['Prize exemption taper', 'צמצום הפטור על פרסים'],
    description: ['Compare one prize under the 2018 and 2019 schedules. Once both exemptions run out, both years charge the same base rate.',
      'השוו פרס אחד לפי הכללים של 2018 ושל 2019. לאחר מיצוי שני הפטורים שיעור המס הבסיסי זהה.'],
    input: {year: 2018, gross: 50000},
    axis: 'gross', label: ['Gross prize', 'סכום הפרס ברוטו'], range: [0, 120000, 100],
    output: 'baseTax', outputLabel: ['Base tax', 'מס בסיסי'], higherBetter: false,
    edit: 'year', editLabel: year, proposed: 2019
  }),
  example({
    id: 'shift-work', module: 'work-relief', name: 'shiftCredit',
    title: ['Shift credit phaseout', 'צמצום הזיכוי על עבודה במשמרות'],
    description: ['One employer pays ₪80,000 in qualifying shifts. As total annual pay rises, the income ceiling erodes the credit. Available tax is ₪15,000.',
      'מעסיק אחד משלם 80,000 ₪ עבור משמרות מזכות. עם העלייה בשכר השנתי הכולל, תקרת ההכנסה מצמצמת את הזיכוי. המס הזמין לזיכוי הוא 15,000 ₪.'],
    input: {year: 2023, totalEmployerIncome: 175000, qualifyingShiftIncome: 80000, availableTax: 15000, scopeVerified: true},
    axis: 'totalEmployerIncome', label: ['Annual pay from employer', 'שכר שנתי מהמעסיק'], range: [120000, 240000, 100],
    output: 'used', outputLabel: ['Shift credit used', 'זיכוי משמרות שנוצל'], higherBetter: true,
    edit: 'year', editLabel: year, proposed: 2024
  }),
  example({
    id: 'capital-surtax', module: 'investments', name: 'additionalTax',
    title: ['Additional tax on capital income', 'מס יסף על הכנסה ממקורות הוניים'],
    description: ['Hold annual taxable income at ₪1.2 million. Change how much comes from capital to isolate the extra 2025 charge.',
      'ההכנסה החייבת השנתית קבועה בסך 1.2 מיליון ₪. שינוי החלק שמקורו בהון מבודד את תוספת המס בשנת 2025.'],
    input: {year: 2024, totalTaxable: 1200000, capitalTaxable: 900000},
    axis: 'capitalTaxable', label: ['Capital income', 'הכנסה ממקורות הוניים'], range: [600000, 1200000, 300],
    output: 'total', outputLabel: ['Total additional tax', 'מס יסף כולל'], higherBetter: false,
    edit: 'year', editLabel: year, proposed: 2025
  }),
  example({
    id: 'rent-exemption', module: 'rentals', name: 'rentalExemptionMonth',
    title: ['Rental exemption for one home', 'פטור משכר דירה לנכס אחד'],
    description: ['The selected home brings in ₪5,000 per month. Income from other homes can reduce its exemption. Compare monthly ceilings before expenses.',
      'דמי השכירות מהנכס הנבחר הם 5,000 ₪ לחודש. הכנסות מנכסים אחרים עשויות להקטין את הפטור. השוו את התקרות החודשיות לפני הוצאות.'],
    input: {year: 2023, household: 8000, selected: 5000},
    axis: 'household', label: ['Household monthly rent received', 'שכר דירה חודשי שהתקבל במשק הבית'], range: [5000, 13000, 5],
    output: 'taxableBeforeExpenses', outputLabel: ['Taxable rent before expenses', 'שכר דירה חייב לפני הוצאות'], higherBetter: false,
    edit: 'year', editLabel: year, proposed: 2024
  }),
  example({
    id: 'indexed-deposit', module: 'deposit-interest', name: 'depositRateComponent',
    title: ['Indexed deposits and wider brackets', 'פיקדונות צמודים והרחבת מדרגות המס'],
    description: ['Assume entitlement to lower bands at age 60 and ₪150,000 of other annual earnings. Compare tax on indexed interest under the 25% ceiling.',
      'בהנחת זכאות למדרגות הנמוכות מגיל 60 והכנסה שנתית אחרת מיגיעה אישית בסך 150,000 ₪, השוו את המס על ריבית צמודה בתקרה של 25%.'],
    input: {year: 2025, interest: 75000, otherEarned: 150000, age60: true, kind: 'indexed', scopeVerified: true},
    axis: 'interest', label: ['Annual interest after relief', 'ריבית שנתית לאחר הקלות'], range: [0, 120000, 100],
    output: 'taxBeforeCredits', outputLabel: ['Interest tax before credits', 'מס על ריבית לפני זיכויים'], higherBetter: false,
    edit: 'year', editLabel: year, proposed: 2026
  }),
  example({
    id: 'disability-exemption', module: 'disability-exemption', name: 'disabilityCombinedIncome',
    title: ['Disability exemption ceiling', 'תקרת הפטור בשל נכות'],
    description: ['Compare the ordinary full-year exemption with approval assumed. This case has only income from personal exertion.',
      'השוו את הפטור הרגיל בהנחת אישור לשנה מלאה. בדוגמה זו כל ההכנסה נובעת מיגיעה אישית.'],
    input: {year: 2023, category: 'ordinary', earned: 440000, other: 0, injuryInterest: 0, scopeVerified: true},
    axis: 'earned', label: ['Annual earned income', 'הכנסה שנתית מיגיעה אישית'], range: [400000, 480000, 50],
    output: 'earnedExempt', outputLabel: ['Exempt earned income', 'הכנסה פטורה מיגיעה אישית'], higherBetter: true,
    edit: 'year', editLabel: year, proposed: 2024
  }),
  example({
    id: 'ni-refund', module: 'business-deductions', name: 'niDeduction',
    title: ['National Insurance refunds', 'החזרי דמי ביטוח לאומי'],
    description: ['A self-employed person receives a ₪4,000 refund for earlier years. Compare the annual deduction alone with a ₪15,600 income cap. Health payments are excluded.',
      'עצמאי קיבל החזר של 4,000 ₪ בגין שנים קודמות. השוו את הניכוי השנתי בלבד בתקרת הכנסה של 15,600 ₪, ללא דמי ביטוח בריאות.'],
    input: {year: 2024, route: 'nonwage', mode: 'components', paid: 14000, refund: 4000, incomeCap: 15600,
      healthExcluded: 0, additionsExcluded: 0, recordsVerified: true, routeVerified: true, capVerified: true, exclusionsVerified: true},
    axis: 'paid', label: ['Eligible payments', 'תשלומים מזכים'], range: [0, 40000, 20],
    output: 'deduction', outputLabel: ['Deduction from income', 'ניכוי מההכנסה'], higherBetter: true,
    edit: 'year', editLabel: year, proposed: 2025
  }),
  example({
    id: 'care-income-test', module: 'care-relief', name: 'careRelief',
    title: ['Income test for institutional care', 'מבחן הכנסה לזיכוי בגין החזקה במוסד'],
    description: ['The claimant has ₪200,000 taxable income and pays ₪45,000 for a parent in care. Apply the single-person income ceiling with all other conditions met.',
      'הכנסת המבקש החייבת היא 200,000 ₪ והוצאותיו על החזקת הורה ללא בן זוג במוסד הן 45,000 ₪. השוו את תקרת הכנסת ההורה בהנחה ששאר התנאים מתקיימים.'],
    input: {year: 2023, taxableIncome: 200000, taxAvailable: 10000, claimantVerified: true, baseVerified: true,
      capacityVerified: true, coordinationVerified: true, relatives: [{key: 'parent', relationship: 'parent', household: 'single',
        ownIncome: 185000, carePayments: 45000, selection: 'care', incomeVerified: true, careEligibilityVerified: true,
        pointsEligibilityVerified: false, annualPointsVerified: false}]},
    axis: 'relatives.0.ownIncome', label: ['Parent income including exempt amounts', 'הכנסת ההורה כולל סכומים פטורים'], range: [175000, 195000, 10],
    output: 'creditUsed', outputLabel: ['Annual care credit used', 'זיכוי שנתי שנוצל'], higherBetter: true,
    edit: 'year', editLabel: year, proposed: 2024
  }),
  example({
    id: 'eilat-credit', module: 'work-relief', name: 'eilatResidentCredit',
    title: ['Eilat resident credit', 'זיכוי לתושבי אילת'],
    description: ['Compare annual ceilings for a qualifying full-year resident. A fixed ₪26,500 of available tax limits the benefit of the higher ceiling.',
      'השוו את התקרות השנתיות לתושב הזכאי לשנה מלאה. מס זמין בסך 26,500 ₪ מגביל את התועלת מהעלאת התקרה.'],
    input: {year: 2023, eligibleIncome: 264000, availableTax: 26500, residentMonths: 12, scopeVerified: true},
    axis: 'eligibleIncome', label: ['Eligible annual income', 'הכנסה שנתית מזכה'], range: [240000, 290000, 25],
    output: 'used', outputLabel: ['Resident credit used', 'זיכוי תושב שנוצל'], higherBetter: true,
    edit: 'year', editLabel: year, proposed: 2024
  }),
  example({
    id: 'capital-gain-bands', module: 'capital-components', name: 'capitalGainRate',
    title: ['Lower bands on capital gains', 'מדרגות מופחתות לרווח הון'],
    description: ['Compare two eligibility profiles for a ₪75,000 real gain in 2026. Ordinary income fills the lower bands first. Both profiles have a 25% rate ceiling.',
      'השוו שני מצבי זכאות לרווח ריאלי של 75,000 ₪ בשנת 2026. הכנסה רגילה מנצלת תחילה את המדרגות הנמוכות. תקרת השיעור בשני המקרים היא 25%.'],
    input: {year: 2026, taxableRealGain: 75000, otherOrdinaryIncome: 100000, age60: false, ceiling: .25},
    axis: 'otherOrdinaryIncome', label: ['Other ordinary income', 'הכנסה רגילה אחרת'], range: [0, 300000, 200],
    output: 'taxComponent', outputLabel: ['Capital gains tax component', 'רכיב מס רווח הון'], higherBetter: false,
    edit: 'age60', editLabel: ['Age 60 lower-band entitlement', 'זכאות למדרגות נמוכות מגיל 60'], proposed: true
  }),
  example({
    id: 'home-sale', module: 'investments', name: 'homeSaleSurchargeBase',
    title: ['Home sale and the surtax base', 'מכירת דירה ובסיס מס היסף'],
    description: ['Hold the real gain at ₪500,000 in 2026. Compare exempt and taxable sales at the sale-price threshold. The output is the gain included in the base.',
      'השבח הריאלי קבוע בסך 500,000 ₪ בשנת 2026. השוו מכירה פטורה ומכירה חייבת סביב סף התמורה. התוצאה היא השבח הנכלל בבסיס המס.'],
    input: {year: 2026, saleValue: 5385500, realGain: 500000, exempt: false},
    axis: 'saleValue', label: ['Sale price', 'מחיר המכירה'], range: [5384500, 5386000, 1],
    output: 'includedGain', outputLabel: ['Gain included', 'שבח שנכלל'], higherBetter: false,
    edit: 'exempt', editLabel: ['Sale is exempt', 'המכירה פטורה'], proposed: true
  }),
  example({
    id: 'retirement-basket', module: 'retirement', name: 'retirementBasket',
    title: ['Lump sum or monthly pension exemption', 'היוון או פטור חודשי על הקצבה'],
    description: ['First eligibility in 2026 with ₪200,000 of indexed grants. Using part of the exemption basket for a lump sum leaves less for the monthly pension. Uses the guide coefficient.',
      'זכאות ראשונה בשנת 2026 ומענקים ממודדים בסך 200,000 ₪. ניצול חלק מסל הפטור להיוון מותיר פחות לקצבה החודשית. החישוב לפי מקדם המדריך.'],
    input: {year: 2026, pension: 3500, indexedGrants: 200000, commutation: 0, scopeVerified: true},
    axis: 'pension', label: ['Monthly pension', 'קצבה חודשית'], range: [0, 8000, 5],
    output: 'monthlyExempt', outputLabel: ['Monthly exemption', 'פטור חודשי'], higherBetter: true,
    edit: 'commutation', editLabel: ['Exempt lump sum', 'היוון פטור'], proposed: 270000
  }),
  example({
    id: 'severance', module: 'severance', name: 'severanceGrant',
    title: ['Severance exemption capacity', 'תקרת הפטור למענק פרישה'],
    description: ['Compare final salaries for ten years of service and a single employer payment. The MAS 2026 Authority calculation caps the exemption per year of service.',
      'השוו משכורות אחרונות עבור עשר שנות עבודה ומענק יחיד מהמעסיק. בחישוב MAS לשנת 2026 לפי שיטת הרשות יש תקרת פטור לכל שנת עבודה.'],
    input: {year: 2026, employer: 130000, lastSalary: 7000, serviceYears: 10, basis: 'authority', scopeVerified: true},
    axis: 'employer', label: ['Employer grant', 'מענק מהמעסיק'], range: [0, 180000, 100],
    output: 'taxable', outputLabel: ['Taxable grant', 'מענק חייב'], higherBetter: false,
    edit: 'lastSalary', editLabel: ['Final monthly salary', 'משכורת חודשית אחרונה'], proposed: 11000
  }),
  example({
    id: 'donation-capacity', module: 'donations', name: 'donationRelief',
    title: ['How much donation credit can be used?', 'כמה מהזיכוי על תרומה ניתן לנצל?'],
    description: ['For ₪120,000 taxable income, compare the credit used at two levels of available tax. Only current-year qualifying cash gifts are included.',
      'להכנסה חייבת בסך 120,000 ₪ השוו את הזיכוי המנוצל בשתי רמות של מס זמין. נכללות רק תרומות מזכות בכסף בשנת המס הנוכחית.'],
    input: {year: 2026, donations: 22000, taxableIncome: 120000, taxAvailable: 3500},
    axis: 'donations', label: ['Annual donations', 'תרומות שנתיות'], range: [0, 50000, 25],
    output: 'creditUsed', outputLabel: ['Donation credit used', 'זיכוי תרומות שנוצל'], higherBetter: true,
    edit: 'taxAvailable', editLabel: ['Tax available for credit', 'מס זמין לזיכוי'], proposed: 10500
  }),
  example({
    id: 'tenant-deduction', module: 'rentals', name: 'domesticRental',
    title: ['Renting out a home while paying rent', 'השכרת דירה במקביל לתשלום שכירות'],
    description: ['On the 2026 domestic 10% route, compare qualifying annual payments with the sole-home and overlapping-period conditions assumed. The deduction cannot exceed rent received.',
      'במסלול המקומי של 10% לשנת 2026 השוו תשלומים שנתיים מזכים בהנחה שתנאי הדירה היחידה והתקופות החופפות מתקיימים. הניכוי מוגבל לדמי השכירות שהתקבלו.'],
    input: {year: 2026, gross: 75000, tenantRelief: true, qualifyingPaid: 45000, scopeVerified: true, tenantConditionsVerified: true},
    axis: 'gross', label: ['Annual rent received', 'שכר דירה שנתי שהתקבל'], range: [0, 150000, 100],
    output: 'routeTax', outputLabel: ['Tax on this route', 'מס במסלול זה'], higherBetter: false,
    edit: 'qualifyingPaid', editLabel: ['Qualifying rent paid', 'שכר דירה מזכה ששולם'], proposed: 96000
  }),
  example({
    id: 'training-fund', module: 'business-deductions', name: 'trainingDeduction',
    title: ['Employee and self-employed training funds', 'קרנות השתלמות לשכיר ולעצמאי'],
    description: ['An ordinary business owner pays ₪14,000 into a training fund in 2026. Salary already covered by employer contributions reduces the business income ceiling.',
      'עצמאי במסלול הרגיל מפקיד 14,000 ₪ לקרן השתלמות בשנת 2026. שכר שכבר שימש בסיס להפקדות מעסיק מקטין את תקרת ההכנסה מעסק.'],
    input: {year: 2026, regime: 'ordinary', paid: 14000, businessBase: 230000, salaryFunded: 0, scopeVerified: true,
      recordsVerified: true, baseVerified: true, salaryBaseVerified: true, noDuplicateVerified: true},
    axis: 'businessBase', label: ['Business income base', 'בסיס הכנסה מעסק'], range: [0, 400000, 200],
    output: 'deduction', outputLabel: ['Maximum deduction', 'ניכוי מרבי'], higherBetter: true,
    edit: 'salaryFunded', editLabel: ['Salary with employer deposits', 'שכר שבגינו הפקיד המעסיק'], proposed: 150000
  }),
  example({
    id: 'foreign-credit', module: 'credit-restriction', name: 'restrictedOrdinaryCredit',
    title: ['Foreign business credit restriction', 'הגבלת זיכוי על הכנסה מעסק בחו״ל'],
    description: ['Of ₪400,000 worldwide income, ₪100,000 comes from one foreign business basket. Hold Israeli ordinary tax at ₪80,000 and vary the income excluded from credit.',
      'מתוך הכנסה עולמית של 400,000 ₪, מקורם של 100,000 ₪ בסל עסקי אחד בחו״ל. המס הרגיל בישראל קבוע בסך 80,000 ₪. השוו את חלק ההכנסה המוחרג מהזיכוי.'],
    input: {worldIncome: 400000, foreignBusinessIncome: 100000, israeliOrdinaryTax: 80000, eligibleForeignTax: 22000, restrictedIncome: 0},
    axis: 'eligibleForeignTax', label: ['Eligible foreign tax', 'מס זר מזכה'], range: [0, 40000, 20],
    output: 'afterCredit', outputLabel: ['Foreign credit allowed in model', 'זיכוי מס זר לפי המודל'], higherBetter: true,
    edit: 'restrictedIncome', editLabel: ['Restricted income', 'הכנסה שהוחרגה'], proposed: 40000
  }),
  example({
    id: 'company-loss', module: 'company-tax', name: 'companySurcharge',
    title: ['Loss threshold for retained profits', 'סף ההפסד לרווחים לא מחולקים'],
    description: ['On the 2026 ordinary route, compare two net losses with ₪750,000 cash protection and no dividends. MAS flags exact equality at the 10% loss threshold for review.',
      'במסלול הרגיל לשנת 2026 השוו שני הפסדים נטו עם מגן כספי של 750,000 ₪ וללא דיבידנדים. המודל מסמן לבדיקה שוויון מדויק בסף הפסד של 10%.'],
    input: {year: 2026, accumulated: 1500000, cashProtection: 750000, currentNetLoss: 100000,
      recordsVerified: true, ordinaryRouteVerified: true},
    axis: 'accumulated', label: ['Accumulated profits', 'רווחים נצברים'], range: [500000, 2500000, 1000],
    output: 'surcharge', outputLabel: ['Company tax addition', 'תוספת מס לחברה'], higherBetter: false,
    edit: 'currentNetLoss', editLabel: ['Current net loss', 'הפסד שוטף נטו'], proposed: 200000
  }),
  example({
    id: 'replacement-machinery', module: 'depreciation', name: 'replacementDeduction',
    title: ['Replacing business equipment', 'החלפת ציוד בעסק'],
    description: ['An ordinary machine cost ₪100,000 with ₪40,000 prior depreciation. Compare replacement costs as the old machine’s sale price changes. This is the deduction before calculating tax.',
      'מכונה רגילה עלתה 100,000 ₪ והפחת הקודם הוא 40,000 ₪. השוו עלויות החלפה במחירי מכירה שונים של המכונה הישנה. התוצאה היא הניכוי לפני חישוב המס.'],
    input: {year: 2026, mode: 'scenario', label: 'Machine', oldCost: 100000, oldDepreciation: 40000, saleProceeds: 20000,
      newCost: 25000, capitalLoss: 0, privateCar: false, eligibilityVerified: true, historyVerified: true,
      replacementVerified: true, lossVerified: true},
    axis: 'saleProceeds', label: ['Sale proceeds', 'תמורה ממכירה'], range: [0, 60000, 50],
    output: 'deduction', outputLabel: ['Replacement deduction', 'ניכוי בגין החלפה'], higherBetter: true,
    edit: 'newCost', editLabel: ['Replacement cost', 'עלות הנכס המחליף'], proposed: 50000
  }),
  example({
    id: 'foreign-pension', module: 'retired-income', name: 'foreignPensionCap',
    title: ['Foreign pension tax cap', 'תקרת המס על קצבה מחו״ל'],
    description: ['On a qualifying ₪200,000 pension, compare two hypothetical foreign resident tax amounts. These limits are separate from actual foreign withholding.',
      'לקצבה מזכה בסך 200,000 ₪ השוו שני סכומי מס היפותטיים לתושב במדינת המקור. התקרות נפרדות מניכוי המס בפועל בחו״ל.'],
    input: {year: 2026, pension: 200000, israeliTax: 35000, hypotheticalForeignTax: 30000,
      cohortVerified: true, foreignWorkVerified: true, section14Reviewed: true, taxBasesVerified: true},
    axis: 'israeliTax', label: ['Israeli tax before cap', 'מס בישראל לפני התקרה'], range: [0, 60000, 50],
    output: 'cappedComponent', outputLabel: ['Capped tax component', 'רכיב מס לאחר הגבלה'], higherBetter: false,
    edit: 'hypotheticalForeignTax', editLabel: ['Hypothetical foreign tax', 'מס זר היפותטי'], proposed: 20000
  })
];
