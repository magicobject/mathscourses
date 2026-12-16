// Glossary entries owned by the variable-force-work topic (src/pages/courses/further-mechanics/variable-force-work.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'variable-force',
    term: 'Variable force',
    strand: 'fm-energy',
    def: 'A force whose size changes as the body moves: it may depend on where the body is (a function of the distance x) or on the time t. Force times distance and force times time hold only for a constant force, so a variable force needs an area or an integral.',
    example: 'The push of a stretched catapult band gets smaller as the stone moves forward, so it is a variable force that depends on x.',
    watch: 'Do not multiply the force at the end, or the average of the first and last forces, by the distance. That is right only when the graph is a straight line, and even then the average must be the average along the whole line.',
    see: ['work-done-by-a-variable-force', 'impulse-of-a-variable-force'],
  },
  {
    id: 'work-done-by-a-variable-force',
    term: 'Work done by a variable force',
    strand: 'fm-energy',
    def: 'The area under the graph of the force against the distance moved, which is the integral of F with respect to x from the starting position to the final position. It is measured in joules and equals the change in kinetic energy when it is the only force doing work.',
    example: 'The force F = 3x + 1 newtons, from x = 0 to x = 2 metres, does work equal to the integral of 3x + 1 from 0 to 2, which is 8 joules.',
    watch: 'The integral is the work, not the speed. Put it into the work-energy principle as a separate step. An area below the distance axis is negative work.',
    see: ['variable-force', 'impulse-of-a-variable-force'],
  },
  {
    id: 'impulse-of-a-variable-force',
    term: 'Impulse of a variable force',
    strand: 'fm-momentum',
    def: 'The area under the graph of the force against time, which is the integral of F with respect to t over the time the force acts. It is measured in newton seconds and equals the change in momentum when it is the only force acting along the line.',
    example: 'The force F = 6t + 2 newtons, from t = 0 to t = 2 seconds, has an impulse equal to the integral of 6t + 2 from 0 to 2, which is 16 newton seconds.',
    watch: 'An impulse changes the momentum, not the kinetic energy. Divide by the mass to find the change in velocity.',
    see: ['variable-force', 'work-done-by-a-variable-force'],
  },
];
