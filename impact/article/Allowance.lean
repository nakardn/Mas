import Std

/- Rounded variant of the fictional capped allowance. All amounts in agorot.
   Both roundings are to the nearest integer, with half ties upward.
   For a nonnegative integer numerator m, nearest(m/d) = (m + d/2) / d
   using integer division. Only the first rate can hit a half tie here.
   No claim about the behavior of a particular Mamash host. -/
namespace RoundedAllowance

def seniority (years : Int) : Int := if years ≥ 10 then 25000 else 0

def finish (activity subtotal : Int) : Int :=
  min 150000 (if activity = 3 then (6 * subtotal + 2) / 5 else subtotal)

def oldPay (rank years activity n : Int) : Int :=
  finish activity (seniority years + if rank ≥ 6 then (n + 5) / 10 else 0)

def newPay (rank years activity n : Int) : Int :=
  finish activity (seniority years + if rank ≥ 6 then (3 * n + 12) / 25 else 0)

def gain (rank years activity n : Int) : Int :=
  newPay rank years activity n - oldPay rank years activity n

private theorem ordered (n : Int) (hn : 0 ≤ n) :
    (n + 5) / 10 ≤ (3 * n + 12) / 25 := by
  by_cases h : n < 5 <;> omega

theorem sharp_bound (rank years activity n : Int) (hn : 0 ≤ n) :
    0 ≤ gain rank years activity n ∧ gain rank years activity n ≤ 25001 := by
  have h := ordered n hn
  unfold gain newPay oldPay finish seniority
  omega

theorem all_maximizers (rank years activity n : Int) (hn : 0 ≤ n) :
    gain rank years activity n = 25001 ↔
    6 ≤ rank ∧ years < 10 ∧ activity = 3 ∧ (n = 1041663 ∨ n = 1041664) := by
  by_cases h : 1041655 ≤ n
  · have h1 : 104166 ≤ (n + 5) / 10 := by omega
    by_cases h2 : n < 1041663
    · have h3 : (3 * n + 12) / 25 ≤ 124999 := by omega
      unfold gain newPay oldPay finish seniority
      omega
    · unfold gain newPay oldPay finish seniority
      omega
  · have h1 : (3 * n + 12) / 25 - (n + 5) / 10 ≤ 20833 := by omega
    unfold gain newPay oldPay finish seniority
    omega

theorem witness :
    oldPay 6 9 3 1041663 = 124999 ∧ newPay 6 9 3 1041663 = 150000 := by decide

theorem unchanged_error :
    oldPay 4 12 3 0 = 30000 ∧ newPay 4 12 3 0 = 30000 := by decide

#print axioms sharp_bound
#print axioms all_maximizers
#print axioms witness
#print axioms unchanged_error

end RoundedAllowance
