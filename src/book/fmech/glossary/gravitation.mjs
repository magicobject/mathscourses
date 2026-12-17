// Glossary entries owned by the gravitation topic (src/pages/courses/further-mechanics/gravitation.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'inverse-square-law',
    term: 'Inverse square law',
    strand: 'fm-variable',
    def: 'A law in which the size of a force is a constant divided by the square of a distance. The pull of a planet on a body outside it is k divided by x squared, where x is the distance from the centre of the planet; fitting it to the weight at the surface gives k = m g R squared.',
    example: 'Twice as far from the centre of the Earth, a body is pulled a quarter as hard; three times as far, a ninth as hard.',
    watch: 'Measure the distance from the centre of the planet, not from its surface.',
    see: ['escape-speed', 'orbit'],
  },
  {
    id: 'escape-speed',
    term: 'Escape speed',
    strand: 'fm-variable',
    def: 'The least speed at which a body must leave the surface of a planet, moving straight outwards with nothing but the planet pulling on it, so that it never comes back. For a planet of radius R with g at its surface it is the square root of 2 g R.',
    example: 'For the Earth, with R = 6.4 million metres and g = 9.8, the escape speed is about 11 200 metres per second.',
    watch: 'It does not depend on the mass of the body. A body fired at exactly the escape speed keeps slowing down, but its speed never reaches zero.',
    see: ['inverse-square-law'],
  },
  {
    id: 'orbit',
    term: 'Orbit',
    strand: 'fm-variable',
    def: 'The path of a body, such as a satellite, that moves round a planet with only the planet pulling on it. In a circular orbit the pull of the planet is the resultant force towards the centre of the circle.',
    example: 'A satellite in a circular orbit of radius x round a planet has v squared = g R squared over x.',
    watch: 'Nothing pushes the satellite outwards: the pull towards the centre is the only force, and it is what keeps the path curved.',
    see: ['inverse-square-law', 'escape-speed'],
  },
];
