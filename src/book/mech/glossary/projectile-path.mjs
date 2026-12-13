// Glossary entries for the "The path of a projectile" topic (src/pages/courses/a-level-mechanics/projectile-path.html).
// The Mechanics book has no glossary page yet, and the build refuses a glossary term before then, so GLOSSARY_ENTRIES stays
// empty and the entries wait in PLANNED_ENTRIES, in the format the glossary file describes, so that moving them across is
// the whole job. The page itself uses no {term:...} token.
export const GLOSSARY_ENTRIES = [];

export const PLANNED_ENTRIES = [
  { id: 'cartesian-equation-of-the-path', term: 'Cartesian equation of the path', strand: 'me-motion', def: 'The equation that links the height y of a projectile above its launch point to the horizontal distance x from it, with the time left out: y = x tan(theta) - g x^2 / (2 u^2 cos^2(theta)).', example: 'A ball launched with an across velocity of 10 metres per second and an up velocity of 14 metres per second has the path y = 1.4x - 0.049x^2.', watch: 'It gives the shape of the path, not the time. A negative y is below the launch point.' },
  { id: 'greatest-range', term: 'greatest range', strand: 'me-motion', def: 'The largest horizontal distance a projectile can travel on level ground for a given launch speed. It is u^2 / g, and it is reached when the launch angle is 45 degrees.', example: 'At a launch speed of 24 metres per second the greatest range is 24^2 / 9.8, which is 58.8 metres.', watch: 'Two launch angles that add up to 90 degrees give the same range, so every range except the greatest is reached at two angles.' },
  { id: 'sec-squared-identity', term: 'sec squared identity', strand: 'me-motion', def: 'The identity 1 / cos^2(theta) = 1 + tan^2(theta), written sec^2(theta) = 1 + tan^2(theta). It turns the path equation into a quadratic in tan(theta).', example: 'At 60 degrees, 1 / cos^2 is 4 and 1 + tan^2 is 1 + 3, which is also 4.', watch: 'It is an identity, true for every angle, not an equation to solve.' },
];
