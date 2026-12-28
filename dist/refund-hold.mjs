export const REFUND_HOLD_GAZETTE = './legal/evidence/gazette-1892.pdf#page=39';
export const REFUND_HOLD_INSTRUCTION = './legal/evidence/followup-procedure-refund-hold-instruction.pdf';
const gazetteSource = 'https://www.gov.il/BlobFolder/legalinfo/standards_law/he/laws_standards-law_law1892.pdf#page=39';
const instructionSource = 'https://www.gov.il/BlobFolder/policy/income-tax-inst-13-2004/he/Policy_IncomeTaxInst_hor13-2004.pdf';
export const refundHoldMoney = new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:0,maximumFractionDigits:3});

export const REFUND_HOLD_STAGES = {
 review: {
  label: 'Return selected for examination',
  amount: 'Amount in dispute (₪)',
  confirmation: 'The assessing officer directed that the return be examined.',
  timing: '§160א(a)–(b) allows up to 90 days from receipt of the return. The cap is the lower of half the refund and the amount in dispute.',
 },
 assessment: {
  label: 'Best-judgment assessment issued',
  amount: 'Additional tax in that assessment, above the tax on the return (₪)',
  confirmation: 'The officer issued the qualifying assessment before the initial 90 days elapsed.',
  timing: '§160א(b) provides for 90 additional days. Tax Authority Instruction 13/2004 §3.2 counts this period from the assessment.',
 },
 objection: {
  label: 'Objection to the assessment filed',
  amount: 'Additional tax in that assessment, above the tax on the return (₪)',
  confirmation: 'A §150 objection was filed against a qualifying best-judgment assessment issued before the initial 90 days elapsed.',
  timing: '§160א(b) allows up to 180 additional days from filing the objection. The instruction’s examples use half the additional assessed tax.',
 },
 decision: {
  label: 'Decision on the objection issued',
  amount: 'Additional tax in the decision, above the tax on the return (₪)',
  confirmation: 'A §152 decision was made within 180 days of filing the objection. The amount entered was held immediately before that decision.',
  timing: '§160א(c) refers to tax collection becoming legally available, subject to any applicable appeal court order. The instruction’s examples limit the continued hold to what was already held and the additional tax in the decision.',
 },
};

export const REFUND_HOLD_EXAMPLES = [
 { label: 'Official example A · assessment', stage: 'assessment', refund: '200000', amount: '150000', held: '' },
 { label: 'Official example A · decision', stage: 'decision', refund: '200000', amount: '150000', held: '75000' },
 { label: 'Official example B · decision', stage: 'decision', refund: '200000', amount: '60000', held: '75000' },
 { label: 'Official example C · assessment', stage: 'assessment', refund: '200000', amount: '360000', held: '' },
 { label: 'Official example C · decision', stage: 'decision', refund: '200000', amount: '420000', held: '180000' },
];

function agorot(value) {
 if (typeof value !== 'string' || !/^\d{1,12}(?:\.\d{1,2})?$/.test(value.trim())) return null;
 const [whole, fraction = ''] = value.trim().split('.');
 return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export function refundHold({stage, refund, amount, held, confirmed}) {
 if (!Object.hasOwn(REFUND_HOLD_STAGES, stage) || confirmed !== true) return null;
 const refundAmount = agorot(refund);
 const referenceAmount = agorot(amount);
 if (refundAmount === null || referenceAmount === null) return null;
 let comparedAmount = refundAmount;
 let cap;
 if (stage === 'decision') {
  const previousHold = agorot(held);
  if (previousHold === null || previousHold > refundAmount) return null;
  comparedAmount = previousHold;
  cap = Math.min(previousHold, referenceAmount);
 } else {
  cap = stage === 'review' ? Math.min(refundAmount / 2, referenceAmount) : Math.min(refundAmount, referenceAmount / 2);
 }
 return { cap: cap / 100, comparedAmount: comparedAmount / 100, outsideHold: (comparedAmount - cap) / 100 };
}

export function refundHoldLabels(stage) {
 return stage === 'decision'
  ? ['Cap on the continued hold', 'Previously held amount above this cap']
  : ['Illustrated hold cap', 'Part of the refund above this cap'];
}

export function refundHoldNotes(input) {
 const result = input && refundHold(input);
 if (!result) return [];
 const {stage, refund, amount, example} = input;
 const rule = REFUND_HOLD_STAGES[stage];
 const [capLabel, remainingLabel] = refundHoldLabels(stage);
 const money = value => refundHoldMoney.format(value);
 const published = REFUND_HOLD_EXAMPLES.find(item =>
  item.label === example && item.stage === stage && item.refund === refund && item.amount === amount && item.held === input.held);
 return [
  '', 'Refund hold under §160א',
  'Stage: '+rule.label,
  'Figures: '+(published?.label || 'Amounts entered in the worksheet'),
  'Original refund: '+money(Number(refund)),
  rule.amount.replace(' (₪)', '')+': '+money(Number(amount)),
  ...(stage === 'decision' ? ['Previously held: '+money(result.comparedAmount)] : []),
  capLabel+': '+money(result.cap),
  remainingLabel+': '+money(result.outsideHold),
  rule.timing,
  'Verify the actual hold, dates and collection status from the notice and any applicable court order.',
  'Gazette 1892: '+gazetteSource,
  'Tax Authority Instruction 13/2004: '+instructionSource,
  '',
 ];
}
