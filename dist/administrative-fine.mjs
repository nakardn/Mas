import {parseCalendarDate, serviceCalendarReference} from './service-calendar.mjs';

export const ADMINISTRATIVE_FINE_STAGES = {
  initial: 'Fixed administrative fine notice served',
  pending: 'Cancellation request filed · decision pending',
  refused: 'Refusal of cancellation request served',
};

export const ADMINISTRATIVE_FINE_SOURCES = {
  original: 'https://fs.knesset.gov.il/11/law/11_lsr_210460.PDF#page=3',
  amendment: 'https://fs.knesset.gov.il/15/law/15_lsr_300590.pdf#page=2',
  taxInstruction: 'https://www.gov.il/BlobFolder/policy/real-estate-tax-inst-06-2012/he/Policy_realEstateTaxationInst_horm0612.pdf#page=21',
  taxPayment: 'https://www.gov.il/he/service/penalty_for_the_tax_authority',
  schedule: 'https://olaw.org.il/takanot/takanot-5029.pdf#page=2',
  schedule1992: 'https://olaw.org.il/takanot/takanot-5417.pdf#page=2',
  schedule2001: 'https://olaw.org.il/takanot/takanot-6099.pdf#page=2',
  repeatGuidance: 'https://www.gov.il/BlobFolder/policy/income-tax-professional-inst-15-2003/he/Policy_IncomeTaxInst_hoz15-2003.pdf#page=2',
};

export const ADMINISTRATIVE_FINE_ROWS = {
  notice:{label:'§215 · Business opening or change notice (§134)',fixed:2125},
  turnover:{label:'§215 · Turnover reporting for advances (§175(b))',fixed:2125},
  offset:{label:'§215 · Improper offset of an excess-expense advance (§190א)',baseLabel:'Verified improper offset in ₪'},
  demand:{label:'§216(1)–(3) · Demand, attendance, answer or refusal of notice',fixed:980},
  annual:{label:'§216(4) · Required annual return filed late or still missing'},
  books:{label:'§216(5) · Required books or records',fixed:8500},
  receipt:{label:'§216(7) · Required receipt entry missing',fixed:4390},
  deduct:{label:'§218 · Tax required to be deducted but not deducted',baseLabel:'Verified tax not deducted in ₪',rate:0.1},
  remit:{label:'§219 · Tax actually deducted but not paid over',baseLabel:'Verified tax not paid over in ₪',rate:0.1},
};

export const ADMINISTRATIVE_FINE_DELAY_BANDS = {
  short:{label:'Up to and including 6 months',fixed:2125},
  middle:{label:'Over 6 months, up to and including 12 months',fixed:4250},
  long:{label:'Over 12 months',fixed:8500},
};

function fineMoney(value) {
  if (typeof value === 'number') value=String(value);
  if (typeof value !== 'string' || !/^-?\d+(?:\.\d{1,2})?$/.test(value)) return null;
  const cents=Math.round(Number(value)*100);
  return Number.isSafeInteger(cents*3) ? cents : null;
}

export function administrativeFineAmount({row, delayBand, principal, indexation, recurrence, confirmed}={}) {
  if (!Object.hasOwn(ADMINISTRATIVE_FINE_ROWS,row)) return {status:'select-row'};
  if (confirmed!==true || !['first','repeat','further'].includes(recurrence)) return {status:'verify-schedule'};
  const rule=ADMINISTRATIVE_FINE_ROWS[row];
  const multiplier={first:1,repeat:2,further:3}[recurrence];
  if (row==='annual' && !Object.hasOwn(ADMINISTRATIVE_FINE_DELAY_BANDS,delayBand)) return {status:'verify-delay'};

  let base;
  let adjustment=0;
  if (rule.baseLabel) {
    const cents=fineMoney(principal);
    if (cents===null || cents<=0) return {status:'verify-principal'};
    base=rule.rate ? cents/10 : cents;
    if (rule.rate) {
      adjustment=fineMoney(indexation);
      if (adjustment===null && indexation!=null && indexation!=='') return {status:'verify-indexation'};
      if (adjustment!==null && base+adjustment<0) return {status:'verify-indexation'};
    }
  } else {
    base=(rule.fixed ?? ADMINISTRATIVE_FINE_DELAY_BANDS[delayBand].fixed)*100;
  }

  const total=adjustment===null ? null : Math.round((base+adjustment)*multiplier);
  if (total!==null && !Number.isSafeInteger(total)) return {status:'verify-principal'};
  return {
    status:'reference',
    base:Math.round(base)/100,
    adjustment:adjustment===null ? null : adjustment/100,
    multiplier,
    total:total===null ? null : total/100,
  };
}

export function administrativeFineReference({
  stage, noticeService, refusalService='', responseKind='cancellation', responseDate='', paymentDate='',
  responseAdjusted='', responseAdjustmentConfirmed=false, paymentAdjusted='', paymentAdjustmentConfirmed=false,
  confirmed, trialExceptionConfirmed,
}={}) {
  if (!Object.hasOwn(ADMINISTRATIVE_FINE_STAGES,stage)) return {status:'select-stage'};
  if (confirmed !== true) return {status:'verify-scope'};
  if (!parseCalendarDate(noticeService)) return {status:'review-service'};
  if (stage === 'refused' && (!parseCalendarDate(refusalService) || refusalService < noticeService)) {
    return {status:'review-refusal'};
  }
  if (stage === 'initial' && !['cancellation','trial'].includes(responseKind)) return {status:'select-response'};

  const action = stage === 'refused' ? 'trial' : stage === 'pending' ? 'cancellation' : responseKind;
  const response = serviceCalendarReference({
    serviceDate:stage === 'refused' ? refusalService : noticeService, serviceConfirmed:true,
    filingDate:responseDate, adjustedDate:responseAdjusted, adjustmentConfirmed:responseAdjustmentConfirmed,
  }, {days:30});
  const trialException = trialExceptionConfirmed === true && action === 'trial' &&
    (response.comparison === 'before' || response.comparison === 'on');
  const payment = serviceCalendarReference({
    serviceDate:noticeService, serviceConfirmed:true, filingDate:trialException ? '' : paymentDate,
    adjustedDate:paymentAdjusted, adjustmentConfirmed:paymentAdjustmentConfirmed,
  }, {days:60, allowEarlierAdjustment:true});

  if (response.status!=='reference' || payment.status!=='reference') return {status:'review-service'};
  return {status:'reference', stage, action, response, payment, trialException};
}
