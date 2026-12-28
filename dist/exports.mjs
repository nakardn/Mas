export function csv(rows){return '\uFEFF'+rows.map(row=>row.map(value=>'"'+String(typeof value==='number'?Math.round(value*100)/100:value).replaceAll('"','""')+'"').join(',')).join('\r\n');}

export function donationCarryCSV({result, donations, taxableIncome, taxAvailable}){
 const r=result;
 const p=r.remainingPrior;
 return csv([
  ['MAS · Section 46 donation carry-forward worksheet', r.year],
  ['Purpose', 'Reconcile against prior returns and the assessment before filing.'],
  ['Current-year donations entered (₪)', donations],
  ['Taxable income entered (₪)', taxableIncome],
  ['Available income tax entered (₪)', taxAvailable],
  ['Annual donation ceiling (₪)', r.ceiling],
  ['Earlier donations within the ceiling (₪)', r.priorBase],
  ['Current donations within the ceiling (₪)', r.currentBase],
  ['Current donations above the remaining ceiling (₪)', r.currentAboveUnusedCeiling],
  ['Potential credit (₪)', r.creditPotential],
  ['Credit usable this year (₪)', r.creditUsed],
  ['Unused credit due to insufficient tax (₪)', r.unusedCredit],
  ['Earlier balance already outside its window (₪)', p.alreadyExpired],
  ['Balance expiring after this year (₪)', 'Minimum', 'Maximum'],
  ['', p.minExpiring, p.maxExpiring],
  ['Earlier balance within its window next year (₪)', 'Minimum', 'Maximum'],
  ['', p.minWithinWindowNextYear, p.maxWithinWindowNextYear],
  [],
  ['Original donation year', 'Final claim year', 'Balance entered (₪)', 'Min within ceiling (₪)', 'Max within ceiling (₪)', 'Min left (₪)', 'Max left (₪)'],
  ...r.byYear.map(row=>[row.originYear,row.expiryYear,row.balance,row.minUsed,row.maxUsed,row.minLeft,row.maxLeft]),
  [],
  ['Allocation', 'Year-by-year ranges share one ceiling. Use the actual assessment when recording the amount left for each year.'],
  ...(r.year===2025?[
   ['2025 Form 1301 · 037/237', 'Current-year donations under the filing instructions.'],
   ['2025 Form 1301 · 364/292', 'Prior-year excess on the printed form. Instruction 08/2026 §9.18.1 lists 115/292. Verify the live filing field.'],
   ['Printable 2025 Form 1301', 'https://www.gov.il/BlobFolder/service/reporting-and-payment-2025-annual-tax-report-for-individuals/he/Service_Pages_Income_tax_annual-report-2026_itc1301-2025.pdf#page=4']
  ]:[]),
  ['Section 46(a)', 'https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=47'],
  ['Tax Authority · earlier balances', 'https://www.gov.il/BlobFolder/policy/hor-malkar/he/targetaudience_malkar_hor03-2001.pdf#page=2'],
  ['Tax Authority · 2025 filing instructions', 'https://www.gov.il/BlobFolder/policy/inst-08-2026/he/IncomeTax_inst-08-2026.pdf#page=57']
 ]);
}
export function checklistText(plan,checked,sources){return [`MAS — ${plan.year} preparation checklist`,'Research checked: 3 November 2026',plan.title,plan.deadline,'',...plan.steps.map(step=>`[${checked.has(step.id)?'x':' '}] ${step.label}\n    Source: ${sources[step.source].url}`),'',`Official guidance: ${sources[plan.source].url}`,'This is a preparation checklist, not an official form or submission. Verify year, eligibility, deadlines and all required evidence. No personal identifiers or documents are collected by MAS.'].join('\n');}
