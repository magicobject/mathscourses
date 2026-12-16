// Glossary entries owned by the resisted-motion topic (src/pages/courses/further-mechanics/resisted-motion.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'resisted-motion',
    term: 'Resisted motion',
    strand: 'fm-variable',
    def: 'Motion in which a resistance, such as air or water resistance, depends on the speed. Newton’s second law then gives the acceleration in terms of the speed, which is a differential equation to solve for the motion.',
    example: 'A boat of mass 400 kilograms with its engine off and a resistance of 140v newtons has 400 dv/dt = −140v.',
    watch: 'The resistance always acts against the motion, so its direction turns round when the body turns round. The weight does not.',
    see: ['resistance-proportional-to-speed', 'terminal-speed'],
  },
  {
    id: 'resistance-proportional-to-speed',
    term: 'Resistance proportional to speed',
    strand: 'fm-variable',
    def: 'A resistance of size kv, where k is a positive constant: double the speed and the resistance doubles. A resistance of size kv squared is proportional to the square of the speed, which is a better model for fast motion through air.',
    example: 'A resistance of 140v newtons on a boat moving at 2 metres per second is 280 newtons.',
    watch: 'The constant k carries units (kilograms per second for kv) and is not the acceleration: divide by the mass to get the acceleration.',
    see: ['resisted-motion'],
  },
  {
    id: 'terminal-speed',
    term: 'Terminal speed',
    strand: 'fm-variable',
    def: 'The speed at which the resistance on a falling body balances its weight, so its acceleration is zero. A body below it speeds up and a body above it slows down, getting closer and closer to it.',
    example: 'A skydiver of mass 80 kilograms with a resistance of 0.32v squared newtons has a terminal speed where 0.32v squared = 784, about 49.5 metres per second.',
    watch: 'Find it by setting the acceleration to zero, not the speed. The model says the body gets closer and closer to it but never reaches it.',
    see: ['resisted-motion', 'greatest-speed'],
  },
];
