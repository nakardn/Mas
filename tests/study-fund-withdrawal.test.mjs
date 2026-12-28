import test from 'node:test';
import assert from 'node:assert/strict';
import {kibbutzStudyFundDepositReference,studyFundAccountReview,studyFundWithdrawalReference,studyFundWithholdingReference} from '../dist/study-fund-withdrawal.mjs';

const baseline = {
  accountType: 'employee', route: 'ordinary', confirmed: true,
  paidOn: '2020-04-07', creditedMonth: '2020-03', withdrawalOn: '2026-04-01',
};

test('Kibbutz member withdrawal uses the employee timing rule through §58א(b)', () => {
  const result = studyFundWithdrawalReference({...baseline, accountType:'kibbutz'});
  assert.equal(result.section, '§58א(b) and §9(16א)');
  assert.equal(result.anniversary, '2026-03-31');
  assert.equal(result.status, 'after');
});

test('Kibbutz favored deposits use the published year-specific limits and show both 2024 figures', () => {
  const reference = (year, paid, confirmed=true) => kibbutzStudyFundDepositReference({year,paid,confirmed});
  const split = ({within,above}) => [within,above];
  assert.deepEqual(split(reference(2023, 19920.01).published), [19920,0.01]);
  for(const year of [2025,2026]) {
    const result = reference(year, 21000);
    assert.deepEqual(split(result.published), [20566,434]);
    assert.equal(result.alternate, null);
  }
  const comparison = reference(2024, 20550);
  assert.deepEqual(split(comparison.published), [20550,0]);
  assert.deepEqual(split(comparison.alternate), [20520,30]);
  assert.deepEqual(split(reference(2026, 0).published), [0,0]);
  assert.throws(() => reference(2022, 1), /deposit year/);
  assert.throws(() => reference(2026, 1.001), /shekels and agorot/);
  assert.throws(() => reference(2026, 1, false), /Confirm/);
});

test('The first-payment reference takes the earlier month-end and preserves the anniversary boundary', () => {
  const result = studyFundWithdrawalReference(baseline);
  assert.equal(result.paymentMonthEnd, '2020-04-30');
  assert.equal(result.firstPayment, '2020-03-31');
  assert.equal(result.anniversary, '2026-03-31');
  assert.equal(result.status, 'after');
  assert.equal(studyFundWithdrawalReference({...baseline, withdrawalOn:'2026-03-31'}).status, 'boundary');
  assert.equal(studyFundWithdrawalReference({...baseline, withdrawalOn:'2026-03-30'}).status, 'before');
});

test('An earlier credited tax year is clipped to 1 January of the actual payment year', () => {
  const result = studyFundWithdrawalReference({...baseline, creditedMonth:'2019-12'});
  assert.equal(result.creditedMonthEnd, '2019-12-31');
  assert.equal(result.firstPayment, '2020-01-01');
  assert.equal(result.anniversary, '2026-01-01');
});

test('The verified retirement condition uses three years and a leap-day anniversary is clamped', () => {
  const result = studyFundWithdrawalReference({
    ...baseline, accountType:'self-employed', route:'retirement', paidOn:'2020-02-14', creditedMonth:'2020-02',
  });
  assert.equal(result.section, '§9(16ב)');
  assert.equal(result.anniversary, '2023-02-28');
  assert.equal(result.years, 3);
  assert.throws(() => studyFundWithdrawalReference({...baseline, withdrawalOn:'2026-02-29'}), /valid calendar/);
  assert.throws(() => studyFundWithdrawalReference({...baseline, confirmed:false}), /Confirm/);
});

test('The Israeli training exception includes the exact one-third amount and requires a clear 12-month history', () => {
  const inputs = {...baseline, accountType:'self-employed', route:'training', trainingInIsrael:true, withdrawal:1000, balance:3000, priorTrainingWithdrawal:'none'};
  assert.equal(studyFundWithdrawalReference(inputs).closure, 'exception-reference');
  assert.equal(studyFundWithdrawalReference({...inputs, withdrawal:1000.01}).closure, 'ordinary-closure');
  assert.equal(studyFundWithdrawalReference({...inputs, priorTrainingWithdrawal:'yes'}).closure, 'ordinary-closure');
  assert.equal(studyFundWithdrawalReference({...inputs, priorTrainingWithdrawal:'unknown'}).closure, 'verify-history');
  assert.equal(studyFundWithdrawalReference({...inputs, trainingInIsrael:false}).closure, 'ordinary-closure');
  assert.equal(studyFundWithdrawalReference({...inputs, withdrawalOn:'2023-03-30'}).closure, null);
});

test('A verified beneficiary route has no ordinary waiting-period reference', () => {
  const result = studyFundWithdrawalReference({
    accountType:'employee', route:'death', confirmed:true, withdrawalOn:'2026-11-20',
  });
  assert.equal(result.status, 'beneficiary-route');
  assert.equal(result.anniversary, undefined);
  assert.equal(result.closure, null);
});

const withholding = {year:2026, route:'early', gross:20000, taxable:12000, confirmed:true};

test('Early withdrawal withholding uses the verified taxable portion and the section 121 maximum', () => {
  for (const year of [2023,2024,2025,2026]) {
    const result = studyFundWithholdingReference({...withholding,year});
    assert.equal(result.rate,.47);
    assert.equal(result.standardWithholding,5640);
    assert.equal(result.afterExpectedWithholding,14360);
    assert.equal(result.otherAmount,8000);
    assert.equal(result.difference,null);
  }
});

test('Only supplied post-period taxable gains attract 25%, with actual and authorized deductions separate', () => {
  const post = {...withholding, route:'after-period', taxable:2000};
  const result = studyFundWithholdingReference({...post, authorizedWithholding:350, actualWithholding:400});
  assert.equal(result.standardWithholding,500);
  assert.equal(result.expectedWithholding,350);
  assert.equal(result.actualWithholding,400);
  assert.equal(result.difference,50);
  assert.equal(studyFundWithholdingReference({...post, taxable:.02}).standardWithholding,.01);
  assert.equal(studyFundWithholdingReference({...post, taxable:0, actualWithholding:0}).difference,0);
});

test('The withholding comparison enforces year, payment scope and the written reduction limit', () => {
  assert.throws(()=>studyFundWithholdingReference({...withholding, year:2027}),/2023–2026/);
  assert.throws(()=>studyFundWithholdingReference({...withholding, confirmed:false}),/Confirm/);
  assert.throws(()=>studyFundWithholdingReference({...withholding, taxable:21000}),/cannot exceed/);
  assert.throws(()=>studyFundWithholdingReference({...withholding, authorizedWithholding:6000}),/cannot exceed the standard/);
});

const replacementRecord = {replacement:'yes', olderDeposits:'yes', closure:'yes', withdrawalHistory:'yes'};
const employeePair = {oldType:'employee', newType:'employee', withdrawingFrom:'new', evidence:replacementRecord};

test('Two employee accounts require the notice and a second fund', () => {
  const review = studyFundAccountReview(employeePair);
  assert.equal(review.regulation,'Regulation 1(a)');
  assert.equal(review.status,'missing-records');
  assert.deepEqual(review.checks.filter(row=>row.state==='unknown').map(row=>row.key), ['separateFunds','notices']);
  assert.equal(studyFundAccountReview({...employeePair,evidence:{...replacementRecord,separateFunds:'yes',notices:'yes'}}).status,'ready-for-fund');
});

test('Either direction of a status change uses the replacement and deposit history rather than the employee notice test', () => {
  for (const [oldType,newType] of [['employee','self-employed'],['self-employed','employee']]) {
    const review = studyFundAccountReview({...employeePair,oldType,newType});
    assert.equal(review.regulation,'Regulation 1(b)');
    assert.equal(review.status,'ready-for-fund');
    assert.deepEqual(review.checks.map(row=>row.key), Object.keys(replacementRecord));
  }
  assert.equal(studyFundAccountReview({...employeePair,oldType:'self-employed',newType:'self-employed'}).status,'outside-route');
});

test('The newer balance must be paid first and incomplete or incompatible records stay visible', () => {
  const older = {...employeePair, newType:'self-employed', withdrawingFrom:'old'};
  assert.equal(studyFundAccountReview(older).status,'missing-records');
  assert.equal(studyFundAccountReview({...older, evidence:{...replacementRecord,sequence:'yes'}}).status,'ready-for-fund');
  assert.equal(studyFundAccountReview({...older, evidence:{...replacementRecord,sequence:'no'}}).status,'condition-unmet');
  assert.equal(studyFundAccountReview({...older, evidence:{...replacementRecord,closure:'no',sequence:'yes'}}).status,'condition-unmet');
});
