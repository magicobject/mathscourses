// Glossary entries owned by the projectile-path topic (src/pages/courses/a-level-mechanics/projectile-path.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'cartesian-equation-of-the-path',
    term: 'Cartesian equation of the path',
    strand: 'me-motion',
    def: 'The equation that links the height y of a projectile above its launch point to the horizontal distance x from it, with the time left out: y = x tan \u03b8 \u2212 g x\u00b2 / (2 u\u00b2 cos\u00b2 \u03b8).',
    example: 'A ball launched with an across velocity of 10 metres per second and an up velocity of 14 metres per second has the path y = 1.4x \u2212 0.049x\u00b2.',
    watch: 'It gives the shape of the path, not the time. A negative y is below the launch point.',
  },
  {
    id: 'greatest-range',
    term: 'greatest range',
    strand: 'me-motion',
    def: 'The largest horizontal distance a projectile can travel on level ground for a given launch speed. It is u\u00b2 / g, and it is reached when the launch angle is 45 degrees.',
    example: 'At a launch speed of 24 metres per second the greatest range is 24\u00b2 / 9.8, which is 58.8 metres.',
    watch: 'Two launch angles that add up to 90 degrees give the same range, so every range except the greatest is reached at two angles.',
  },
  {
    id: 'sec-squared-identity',
    term: 'sec squared identity',
    strand: 'me-motion',
    def: 'The identity 1 / cos\u00b2 \u03b8 = 1 + tan\u00b2 \u03b8, written sec\u00b2 \u03b8 = 1 + tan\u00b2 \u03b8. It turns the path equation into a quadratic in tan \u03b8.',
    example: 'At 60 degrees, 1 / cos\u00b2 \u03b8 is 4 and 1 + tan\u00b2 \u03b8 is 1 + 3, which is also 4.',
    watch: 'It is an identity, true for every angle, not an equation to solve.',
  },
];
