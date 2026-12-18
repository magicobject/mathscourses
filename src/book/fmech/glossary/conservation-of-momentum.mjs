// Glossary entries owned by the conservation-of-momentum topic (src/pages/courses/further-mechanics/conservation-of-momentum.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'conservation-of-momentum',
    term: 'Conservation of momentum',
    strand: 'fm-momentum',
    def: 'When two particles collide and no outside force acts along their line during the collision, the total momentum of the two particles is the same after the collision as before it. Each velocity is written with its sign.',
    example: 'A 2 kilogram particle moving at 3 metres per second hits a 1 kilogram particle at rest and they move off together. The total momentum is 6 before, so 3 v = 6, and they move at 2 metres per second.',
    watch: 'Only the total of the two particles is conserved, not the momentum of one particle alone, and not the kinetic energy.',
    see: ['impulse', 'coalesce', 'recoil'],
  },
  {
    id: 'coalesce',
    term: 'Coalesce',
    strand: 'fm-momentum',
    def: 'Two particles coalesce when they collide and join, so that afterwards they move together with one velocity, as one particle whose mass is the sum of the two masses.',
    example: 'A lump of clay of mass 5 kilograms hits a trolley of mass 3 kilograms and sticks to it. Afterwards the two move as one body of mass 8 kilograms.',
    watch: 'Momentum is conserved when particles coalesce, but kinetic energy is not: some of it becomes heat and sound.',
    see: ['conservation-of-momentum'],
  },
  {
    id: 'recoil',
    term: 'Recoil',
    strand: 'fm-momentum',
    def: 'The backwards motion of a body, such as a gun, when it throws something forwards, such as a shell. Because the total momentum was zero before, the momentum of the body is equal in size to that of the shell and opposite in direction.',
    example: 'A gun of mass 800 kilograms fires a shell of mass 6 kilograms at 400 metres per second. The gun recoils at 3 metres per second.',
    watch: 'The heavier body moves more slowly. Its speed is the lighter body’s momentum divided by its own mass.',
    see: ['conservation-of-momentum'],
  },
  {
    id: 'impulsive-tension',
    term: 'Impulsive tension',
    strand: 'fm-momentum',
    def: 'The very large tension in a string at the instant it jerks tight. It acts for a very short time and gives each of the two particles an impulse along the string, equal in size and opposite in direction.',
    example: 'A slack string joins A and B. When A pulls it tight, B gets a forward impulse and A gets an equal impulse backwards.',
    watch: 'During the jerk the impulsive tension is so large that the weights of the particles are ignored for that instant.',
    see: ['impulse', 'conservation-of-momentum'],
  },
];
