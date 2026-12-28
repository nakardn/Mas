import { spawnSync } from 'node:child_process';
import { prepare } from './model.mjs';
import { evaluate, metrics } from './analyze.mjs';

const literal = n => n < 0 ? `(- ${-n})` : String(n);

// Separate encoding of the MAS loop. No use of affine lines, residue
// partitioning, extrema search or translation through integer credits.
function raw(rule) {
  const terms = rule.bands.map(({start, end, percent}) => {
    const upper = end === Infinity ? 'x' : `(ite (< x ${end}) x ${end})`;
    return `(* ${percent} (ite (> x ${start}) (- ${upper} ${start}) 0))`;
  });
  terms.push(`(* ${rule.extra} (ite (> x ${rule.surcharge}) (- x ${rule.surcharge}) 0))`);
  return `(+ ${terms.join('\n    ')})`;
}

export function smt(report) {
  if (report.status !== 'EXACT') throw new Error('Expected a completed comparison');
  const m = prepare(report.options);
  const profiles = m.cases.map(p => `(and (= p ${p.oldCredit}) (= q ${p.newCredit}))`);
  const violations = metrics.map(key => {
    const {min, max} = report.bounds[key];
    for (const w of [min, max]) {
      if (!Number.isSafeInteger(w[key]) || evaluate(report.options, w.name, w.x, w.c)[key] !== w[key])
        throw new Error('Invalid extremal witness');
    }
    return `(or (< ${key} ${literal(min[key])}) (> ${key} ${literal(max[key])}))`;
  });
  return `; A model would violate a claimed bound. All amounts in agorot.
(set-logic QF_LIA)
(declare-const x Int)
(declare-const c Int)
(declare-const p Int)
(declare-const q Int)
(assert (and (<= ${m.income[0]} x) (<= x ${m.income[1]})
             (<= ${m.credits[0]} c) (<= c ${m.credits[1]})))
(assert (or ${profiles.join('\n  ')}))
(define-fun liability ((n Int) (credit Int)) Int
  (let ((d (- n (* 100 credit)))) (div (+ (ite (> d 0) d 0) 50) 100)))
(define-fun a () Int ${raw(m.old)})
(define-fun b () Int ${raw(m.next)})
(define-fun originalTax () Int (liability a (+ c p)))
(define-fun proposedTax () Int (liability b (+ c q)))
(define-fun taxChange () Int (- proposedTax originalTax))
(define-fun netChange () Int (- originalTax proposedTax))
(define-fun grossTaxChange () Int (- (liability b 0) (liability a 0)))
(define-fun usedCreditChange () Int (- grossTaxChange taxChange))
${m.previouslyUntaxed ? '(assert (= originalTax 0))' : ''}
(assert (or ${violations.join('\n  ')}))
(check-sat)
`;
}

export function verify(report, executable = 'z3', timeout = 15000) {
  const input = smt(report);
  const run = spawnSync(executable, ['-in', '-smt2'], {input, encoding: 'utf8', timeout, windowsHide: true});
  if (run.error?.code === 'ETIMEDOUT') return {status: 'TIMEOUT'};
  if (run.status === 0 && run.stdout.trim() === 'unsat') return {status: 'UNSAT'};
  if (run.status === 0 && run.stdout.trim() === 'sat') return {status: 'SAT'};
  return {status: 'UNKNOWN', reason: run.error?.message || run.stderr || run.stdout};
}
