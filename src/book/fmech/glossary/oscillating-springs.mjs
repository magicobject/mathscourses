// Glossary entries owned by the oscillating-springs topic (src/pages/courses/further-mechanics/oscillating-springs.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'equilibrium-position',
    term: 'Equilibrium position',
    strand: 'fm-variable',
    def: 'The place where a particle on a spring or string could stay at rest, because the forces on it balance. When the particle oscillates, the equilibrium position is the centre of the oscillation.',
    example: 'A 0.8 kilogram particle hanging on a spring of stiffness 56 newtons per metre is in equilibrium when the extension is 0.8 × 9.8 ÷ 56 = 0.14 metres.',
    watch: 'For a hanging spring the equilibrium position is below the natural length, not at it. Measure the displacement from the equilibrium position.',
    see: ['equation-of-motion', 'simple-harmonic-motion'],
  },
  {
    id: 'equation-of-motion',
    term: 'Equation of motion',
    strand: 'fm-variable',
    def: 'Newton’s second law written for a particle at a general position: the resultant force in the positive direction equals the mass times the acceleration. For an oscillating particle it gives the acceleration in terms of the displacement.',
    example: 'For a 0.2 kilogram particle on a spring of stiffness 15 newtons per metre on a smooth table, the equation of motion is 0.2 times the acceleration equals −15x.',
    watch: 'Write it at a general position, with x as a letter, not at one particular point such as the release point.',
    see: ['equilibrium-position', 'simple-harmonic-motion'],
  },
  {
    id: 'small-angle-approximation',
    term: 'Small-angle approximation',
    strand: 'fm-variable',
    def: 'For a small angle θ in radians, sin θ is very close to θ. It turns the equation of motion of a pendulum into the defining equation of simple harmonic motion.',
    example: 'sin 0.1 = 0.0998 to 3 significant figures, within a fifth of one per cent of 0.1.',
    watch: 'It only works in radians, and only for small angles: for a wide swing the motion is not simple harmonic.',
    see: ['simple-pendulum'],
  },
  {
    id: 'simple-pendulum',
    term: 'Simple pendulum',
    strand: 'fm-variable',
    def: 'A particle (the bob) on a light inextensible string, swinging in a vertical plane. For small swings its motion is approximately simple harmonic, with period 2π times the square root of l over g, where l is the length of the string.',
    example: 'A simple pendulum of length 2.45 metres has period 2π√(2.45 ÷ 9.8) = π seconds, about 3.14 seconds.',
    watch: 'The period does not depend on the mass of the bob, and for small swings it does not depend on how wide the swing is.',
    see: ['small-angle-approximation', 'simple-harmonic-motion'],
  },
];
