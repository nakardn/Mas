import test from 'node:test';
import assert from 'node:assert/strict';
import {
 companyDirectServiceAttribution, companyDividendAlternative2025, companyOrdinaryAttribution2025, companyOwnerAttribution,
 companyServiceExpenseAllocation, companyServicePresumption,
} from '../dist/company-tax.mjs';

const profit = {
 route: 'profitability', recordsVerified: true, revenue: 4_000_000, taxable: 2_800_000,
 related: 0, controllerCount: 1, profitRights: 100, alreadyAttributed: 0,
};
const partnership = {
 route: 'partnership', recordsVerified: true, participation: 9,
 partnershipIncome: 100_000, profitRights: 100, ownerPay: 0,
};

test('Tax Authority worked case 2 reproduces the three published attribution amounts', () => {
 const a1 = companyOwnerAttribution(profit);
 const a2 = companyOwnerAttribution(partnership);
 const a3 = companyOwnerAttribution({ route: 'dividend', recordsVerified: true, dividend: 200_000 });
 assert.equal(a1.retainedComponent, 1_000_000);
 assert.equal(a1.income, 1_800_000);
 assert.equal(a2.income, 55_000);
 assert.equal(a3.income, 110_000);
 assert.equal(a3.basicDividendTax, null);
 assert.equal(companyOwnerAttribution({ route: 'dividend', recordsVerified: true, dividend: 200_000, verified25Percent: true }).basicDividendTax, 27_500);
});

test('Section 62A(a1) uses strict turnover and profitability thresholds', () => {
 const capped = companyOwnerAttribution({ ...profit, revenue: 30_000_000, taxable: 10_000_000 });
 assert.equal(capped.belowCeiling, false);
 assert.equal(capped.profitTest, true);
 assert.equal(capped.income, null);
 const exact = companyOwnerAttribution({ ...profit, taxable: 950_000, related: 50_000 });
 assert.equal(exact.profitability, 25);
 assert.equal(exact.profitTest, false);
 assert.equal(companyOwnerAttribution({ ...profit, taxable: 950_000.01, related: 50_000 }).profitTest, true);
});

test('Section 62A(a1) applies related payments to the threshold and removes same-owner overlap after allocation', () => {
 const result = companyOwnerAttribution({ ...profit, related: 400_000, profitRights: 25, alreadyAttributed: 100_000 });
 assert.equal(result.profitability, 80);
 assert.equal(result.retainedComponent, 900_000);
 assert.equal(result.incomeBeforeAdjustments, 475_000);
 assert.equal(result.income, 375_000);
});

test('Section 62A(a2) applies only below 10% and preserves the exact owner payment boundary', () => {
 const cutoff = companyOwnerAttribution({ ...partnership, participation: 10 });
 assert.equal(cutoff.routeMet, false);
 assert.equal(cutoff.income, null);
 const outcome = companyOwnerAttribution({ ...partnership, profitRights: 40, ownerPay: 2_000 });
 assert.equal(outcome.incomeBeforeAdjustments, 22_000);
 assert.equal(outcome.income, 20_000);
 assert.equal(companyOwnerAttribution({ ...partnership, profitRights: 40, ownerPay: 22_000 }).income, 0);
 assert.equal(companyOwnerAttribution({ ...partnership, profitRights: 40, ownerPay: 22_000.01 }).income, null);
 assert.throws(() => companyOwnerAttribution({ ...partnership, recordsVerified: false }), /Confirm/);
});

const dividendFiling = {
 recordsVerified: true, income084: 0, income092: 750_000,
 dividendBeforeWithholding: 577_500, companyTaxPaid: 172_500, withholding: 173_250,
};

test('Tax Authority instruction 9/2026 reproduces the attributed income and both separately reported credits', () => {
 const r = companyDividendAlternative2025(dividendFiling);
 assert.equal(r.attributedIncome, 750_000);
 assert.equal(r.reportableCompanyCredit, 172_500);
 assert.equal(r.withholding, 173_250);
 assert.equal(r.combinedCredits, 345_750);
 assert.equal(r.dividendCash, 404_250);
 assert.equal(r.remainingTaxComponent, null);
});

test('The published reporting-hub case uses its recorded whole-shekel corporate credit and withholding', () => {
 const r = companyDividendAlternative2025({
  ...dividendFiling, income092: 1_298_701, dividendBeforeWithholding: 1_000_000,
  companyTaxPaid: 298_701, withholding: 300_000,
 });
 assert.equal(r.reportableCompanyCredit, 298_701);
 assert.equal(r.combinedCredits, 598_701);
});

test('The 23% ceiling applies to the combined gross amounts and balances use only the reportable credit', () => {
 const figures = { ...dividendFiling, income084: 250_000, companyTaxPaid: 260_000 };
 const r = companyDividendAlternative2025({ ...figures, sectionTaxBeforeCredits: 475_000 });
 assert.equal(r.companyCreditCeiling, 230_000);
 assert.equal(r.companyTaxAboveCeiling, 30_000);
 assert.equal(r.remainingTaxComponent, 71_750);
 assert.equal(companyDividendAlternative2025({ ...figures, sectionTaxBeforeCredits: 400_000 }).creditsAboveEnteredTax, 3_250);
 assert.equal(companyDividendAlternative2025({ ...figures, income084: 250_000.07 }).companyCreditCeiling, 230_000.01);
 assert.throws(() => companyDividendAlternative2025({ ...figures, withholding: 577_500.01 }), /cannot exceed/);
 assert.throws(() => companyDividendAlternative2025({ ...figures, recordsVerified: false }), /Confirm/);
});

const checkService = overrides => companyServicePresumption({
 year: 2025, totalIncome: 100_000, clientIncome: 70_000, totalTaxable: 10_000, clientTaxable: 6_999.99,
 serviceMonths: 22, fullWeightDays: 1_095, halfWeightDays: 729, recordsVerified: true, ...overrides,
});

test('The employee-like services presumption uses either income basis and includes exact 70% and 22 months', () => {
 assert.equal(checkService().presumption, 'met');
 assert.equal(checkService({ clientIncome: 69_999.99 }).presumption, 'not-established');
 assert.equal(checkService({ clientIncome: 69_999.99, clientTaxable: 7_000 }).presumption, 'met');
 assert.equal(checkService({ serviceMonths: 21 }).presumption, 'not-established');
 assert.equal(checkService({ year: 2026, clientIncome: 0, clientTaxable: 11_000 }).taxableShare, 110);
 assert.throws(() => checkService({ serviceMonths: 37 }), /0 to 36/);
 assert.throws(() => checkService({ year: 2024 }), /2025 and 2026/);
});

test('The staffing exception counts equivalent workers and starts at exactly four', () => {
 assert.equal(checkService().staffingException, false);
 const threshold = checkService({ halfWeightDays: 730 });
 assert.equal(threshold.staffCount, 4);
 assert.equal(threshold.staffingException, true);
 assert.equal(threshold.presumption, 'not-established');
 assert.equal(checkService({ halfWeightDays: 0, fullWeightDays: 1460 }).staffCount, 4);
});

test('Unavailable or negative taxable bases preserve the separately valid gross-income result', () => {
 assert.equal(checkService({ totalTaxable: 0 }).presumption, 'met');
 assert.equal(checkService({ totalTaxable: -1000, clientIncome: 69_999.99 }).presumption, 'needs-review');
 assert.equal(checkService({ clientTaxable: -1000 }).taxableShare, -10);
 assert.throws(() => checkService({ clientIncome: 100_000.01 }), /cannot exceed/);
 assert.throws(() => checkService({ recordsVerified: false }), /Confirm/);
});

const expenseAllocation = overrides => companyServiceExpenseAllocation({
 method: 'proportional', specialIncome: 180_000, totalIncome: 600_000, eligibleExpense: 90_000,
 recordsVerified: true, ...overrides,
});

test('Section 62A(c1) uses the direct amount or a proportional share of all eligible expenses', () => {
 assert.equal(expenseAllocation().incomeShare, 0.3);
 assert.equal(expenseAllocation().allocatedExpense, 27_000);
 assert.equal(expenseAllocation().netSpecialIncome, 153_000);
 const direct = expenseAllocation({ method: 'direct', eligibleExpense: 40_000, totalIncome: undefined });
 assert.equal(direct.totalIncome, null);
 assert.equal(direct.allocatedExpense, 40_000);
 assert.equal(direct.netSpecialIncome, 140_000);
});

test('Expense allocation preserves exact zero and negative components and requires a coherent base', () => {
 assert.equal(expenseAllocation({ specialIncome: 0.01, totalIncome: 0.03, eligibleExpense: 0.03 }).netSpecialIncome, 0);
 assert.equal(expenseAllocation({ eligibleExpense: 660_000 }).netSpecialIncome, -18_000);
 assert.throws(() => expenseAllocation({ totalIncome: 179_999.99 }), /cannot exceed/);
 assert.throws(() => expenseAllocation({ totalIncome: 0 }), /positive/);
 assert.throws(() => expenseAllocation({ recordsVerified: false }), /Confirm/);
});

test('Ordinary 2025 attribution records a matching expense and leaves company results signed', () => {
 const r = companyOrdinaryAttribution2025({
  income351: 1_000_000, income087: 0, companyIncomeBeforeAttribution: 1_200_000,
  personalWithholding: 30_000, recordsVerified: true,
 });
 assert.equal(r.attributedIncome, 1_000_000);
 assert.equal(r.correspondingCompanyExpense, 1_000_000);
 assert.equal(r.companyIncomeAfterAttribution, 200_000);
 assert.equal(r.personalWithholding, 30_000);
 assert.equal(companyOrdinaryAttribution2025({ ...r, income087: 200_000.01, recordsVerified: true }).companyIncomeAfterAttribution, -0.01);
 assert.throws(() => companyOrdinaryAttribution2025({ ...r, income351: 0, recordsVerified: true }), /withholding relates/);
});

const office = {
 year: 2025, route: 'office', recipientControl: 24.9999, officeHolder: true,
 personalIncomeSource: '2(1)', sourceTaxableIncome: 1_000_000, recordsVerified: true,
};

test('Section 62A(a)(1) attributes the verified income below the 25% office-holder exception', () => {
 assert.equal(companyDirectServiceAttribution(office).attributedIncome, 1_000_000);
 assert.equal(companyDirectServiceAttribution(office).reportingField, '351');
 const exact = companyDirectServiceAttribution({ ...office, recipientControl: 25 });
 assert.equal(exact.ownershipException, true);
 assert.equal(exact.attributedIncome, null);
 assert.equal(companyDirectServiceAttribution({ ...office, officeHolder: false }).attributedIncome, null);
 assert.equal(companyDirectServiceAttribution({ ...office, year: 2026, personalIncomeSource: '2(10)' }).reportingField, null);
 assert.throws(() => companyDirectServiceAttribution({ ...office, year: 2024 }), /2025 and 2026/);
});

test('Section 62A(a)(2) accepts direct employment-like facts or an established presumption independently of ownership', () => {
 const details = { ...office, route: 'employee', recipientControl: 100 };
 assert.equal(companyDirectServiceAttribution({ ...details, employeeBasis: 'direct' }).attributedIncome, 1_000_000);
 const presumed = companyDirectServiceAttribution({ ...details, employeeBasis: 'presumption' });
 assert.equal(presumed.personalIncomeSource, '2(2)');
 assert.equal(presumed.attributedIncome, 1_000_000);
 assert.equal(companyDirectServiceAttribution({ ...details, employeeBasis: 'unestablished' }).attributedIncome, null);
 assert.throws(() => companyDirectServiceAttribution({ ...details, employeeBasis: 'direct', recordsVerified: false }), /Confirm/);
});
