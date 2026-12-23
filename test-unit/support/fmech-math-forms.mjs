// The maths forms of Further Mechanics stage E1 (docs/further-mechanics-plan.md), with the plain text each reads as.
// Shared by test-unit/fmech-math-forms.test.mjs and test/fmech-book.spec.ts (which checks each fits a 320px screen).
export const FMECH_FORMS = {
  'v frac(dv, dx)': 'v(dv/dx)',
  'frac(dv, dt)': 'dv/dt',
  'frac(d^2x, dt^2)': 'd^2x/(dt^2)',
  'bar(x)': 'x bar',
  'sqrt(5ga)': 'sqrt(5ga)',
  'v^2 = omega^2(a^2 - x^2)': 'v^2 = omega^2(a^2 - x^2)',
  '"M" "L" "T"^(-2)': 'MLT^(-2)',
  'T = frac(lambda x, l)': 'T = (lambda x)/l',
  'frac(2r sin alpha, 3alpha)': '(2r sin alpha)/(3alpha)',
};
