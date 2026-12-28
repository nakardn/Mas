import Std

/- 2025 → 2026, p = 1 monthly or 12 annual, income and common credits in agorot.
   Independent marginal-rate increments. The numerator is in hundredths
   of an agora. All nonmoving cuts are factored into common. -/
namespace Widening
def excess (x t : Int) : Int := max 0 (x - t)

def common (p x : Int) : Int :=
  10*x + 4*excess x (701000*p) + 6*excess x (1006000*p) +
  12*excess x (4669000*p) + 3*excess x (6013000*p)

def earlier (p x : Int) : Int :=
  common p x + 11*excess x (1615000*p) + 4*excess x (2244000*p)
def updated (p x : Int) : Int :=
  common p x + 11*excess x (1900000*p) + 4*excess x (2510000*p)

def tax (n c : Int) : Int := (max 0 (n - 100*c) + 50) / 100
def saving (p x c : Int) : Int := tax (earlier p x) c - tax (updated p x) c

theorem raw_gap (p x : Int) (hp : 0 ≤ p) : 0 ≤ earlier p x - updated p x ∧
    earlier p x - updated p x ≤ 4199000*p := by
  unfold earlier updated excess
  omega

theorem bounds (p x c : Int) (hp : 0 ≤ p) : 0 ≤ saving p x c ∧ saving p x c ≤ 41990*p := by
  have h := raw_gap p x hp
  unfold saving tax
  omega

theorem attained : saving 1 2509979 0 = 41990 ∧ saving 1 0 0 = 0 ∧
    saving 12 30119979 0 = 503880 ∧ saving 12 0 0 = 0 := by decide

theorem affected (p x c : Int) :
    0 < saving p x c ↔ (updated p x + 50) / 100 < (earlier p x + 50) / 100 ∧
      c < (earlier p x + 50) / 100 := by
  unfold saving tax
  omega

#print axioms bounds
#print axioms attained
#print axioms affected
end Widening
