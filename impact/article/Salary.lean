import Std

/-!
MAS monthly pension and insurance example from impact/examples/salary-compiler.json.

The salary n is a nonnegative integer in agorot. Cash salary, insurable salary and
pensionable salary coincide. Employee deposits rise from 6% to 7%. Both qualify
for the 35% credit on deposits up to ₪679, subject to available tax. Only the
upper employee insurance rates change, from 7% to 6% and from 5.17% to 4.5%.

Q is the common income tax liability after other credits but before pension
relief and the zero floor. Q can be any signed integer in millionths of a shekel,
including a different value at every salary. Credit, tax saving and net change
use the same units. One agora equals 10,000 units.

This is an exact decimal model on the agora grid. The result concerns monthly
cash net. It does not model JavaScript floating point, payroll rounding or the
future value of pension savings.
-/
namespace SalaryAmendment

-- Portion of salary between ₪7,703 and ₪51,910, in agorot.
def upperBand (n : Int) : Int := max 0 (min n 5191000 - 770300)

-- At a contribution of r percent, r*n is in hundredths of an agora.
-- Multiplication by 35 applies the 35% credit and converts to millionths of ₪.
def pensionCredit (r n : Int) : Int := 35 * min (r * n) 6790000

def taxSaving (n Q : Int) : Int :=
  max 0 (Q - pensionCredit 6 n) - max 0 (Q - pensionCredit 7 n)

-- The upper band saves 167 basis points. The extra deposit costs 100 on all pay.
def netChange (n Q : Int) : Int := 167 * upperBand n - 100 * n + taxSaving n Q

-- Equation (7) of the article, with all amounts measured in a common unit.
theorem usable_increment (q a e : Int) (he : 0 ≤ e) :
    max 0 (q - a) - max 0 (q - a - e) = min e (max 0 (q - a)) := by
  omega

theorem saving_bounds (n Q : Int) (hn : 0 ≤ n) :
    0 ≤ taxSaving n Q ∧ taxSaving n Q ≤ 35 * n := by
  unfold taxSaving pensionCredit
  omega

-- From the first agora where the 6% deposit reaches its cap, both credits agree.
theorem capped (n Q : Int) (hn : 1131667 ≤ n) :
    netChange n Q = 167 * upperBand n - 100 * n := by
  unfold netChange taxSaving pensionCredit
  omega

theorem gain_iff (n Q : Int) (hn : 0 ≤ n) :
    0 < netChange n Q ↔ 1920002 ≤ n ∧ n ≤ 7382568 := by
  by_cases h : 1131667 ≤ n
  · rw [capped n Q h]
    unfold upperBand
    omega
  · have hs := saving_bounds n Q hn
    unfold netChange upperBand
    omega

theorem tie_iff (n Q : Int) (hn : 0 ≤ n) :
    netChange n Q = 0 ↔ n = 0 ∨ n = 7382569 := by
  by_cases h : 1131667 ≤ n
  · rw [capped n Q h]
    unfold upperBand
    omega
  · have hs := saving_bounds n Q hn
    unfold netChange upperBand
    omega

-- The peak is ₪219.156900, attained only at the insurance ceiling.
theorem maximum (n Q : Int) (hn : 0 ≤ n) :
    netChange n Q ≤ 219156900 ∧ (netChange n Q = 219156900 ↔ n = 5191000) := by
  by_cases h : 1131667 ≤ n
  · rw [capped n Q h]
    unfold upperBand
    omega
  · have hs := saving_bounds n Q hn
    unfold netChange upperBand
    omega

theorem attained (Q : Int) : netChange 5191000 Q = 219156900 :=
  (maximum 5191000 Q (by decide)).2.mpr rfl

-- A target for a future transfer proof from decimals to binary64.
-- The two equalities require separate checks even if errors are very small.
theorem separation (n Q : Int) (hn : 0 ≤ n) :
    netChange n Q ≤ -33 ∨ netChange n Q = 0 ∨ 34 ≤ netChange n Q := by
  by_cases h : 1131667 ≤ n
  · rw [capped n Q h]
    unfold upperBand
    omega
  · have hs := saving_bounds n Q hn
    unfold netChange upperBand
    omega

theorem nearest_to_zero (Q : Int) :
    netChange 1920001 Q = -33 ∧ netChange 1920002 Q = 34 := by
  rw [capped 1920001 Q (by decide), capped 1920002 Q (by decide)]
  decide

#print axioms usable_increment
#print axioms saving_bounds
#print axioms capped
#print axioms gain_iff
#print axioms tie_iff
#print axioms maximum
#print axioms attained
#print axioms separation
#print axioms nearest_to_zero
end SalaryAmendment
