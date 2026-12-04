// "I want to know more" panel for Trigonometry: finding sides (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Sine, cosine and tangent depend only on the angle, never on the size of the triangle. That is because every right-angled triangle with the same angle is similar to every other one, so the ratios of the sides match. For example, in every right-angled triangle with a 30&deg; angle, the side opposite it is exactly half the hypotenuse, so {nb:sin 30&deg; = 0.5}. In every right-angled triangle with a 45&deg; angle, the two shorter sides are equal, so {nb:tan 45&deg; = 1}.</p>
<p>In a right-angled triangle the hypotenuse is the longest side, so the sine and cosine of an acute angle are always between 0 and 1. The tangent can be any positive number. For angles very near 90&deg;, the adjacent side is tiny compared with the opposite side, so the tangent becomes huge.</p>`,
  next: {
    'y9-trig-angles': 'using sine, cosine and tangent backwards, to find an angle from two sides.',
  },
  gcse: [
    { id: 'trigonometry', why: 'sine, cosine and tangent with harder triangles, and exact values.' },
  ],
  subjects: [
    { subject: 'Surveying', note: 'A surveyor can find the height of a building without climbing it, by measuring how far away they stand and the angle up to the roof.' },
    { subject: 'Physics', note: 'On a ramp that rises at an angle, the part of an object\'s weight that pulls it along the slope depends on the sine of the angle.' },
    { subject: 'Computing', note: 'A game works out how far a character moves sideways and upwards by using the cosine and sine of the direction it faces.' },
  ],
  puzzle: {
    q: 'In a right-angled triangle, the sine of one of the angles is {nb:{frac:5/13}}. Without using a calculator, find the cosine and the tangent of that angle.',
    hint: 'Draw a right-angled triangle in which the side opposite the angle is 5 and the hypotenuse is 13. Use Pythagoras to find the third side.',
    a: 'The sine is opposite over hypotenuse, so take the opposite side as 5 and the hypotenuse as 13. The adjacent side is {nb:&radic;(13&sup2; &minus; 5&sup2;) = &radic;(169 &minus; 25) = &radic;144 = 12}. So the cosine is adjacent over hypotenuse, which is {nb:{frac:12/13}}, and the tangent is opposite over adjacent, which is {nb:{frac:5/12}}. Any triangle with this angle is similar to this one, so the answers do not depend on the size of the triangle you draw.',
  },
};
