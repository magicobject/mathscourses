// Glossary entries owned by the work-kinetic-energy topic (src/pages/courses/further-mechanics/work-kinetic-energy.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'work-done',
    term: 'Work done',
    strand: 'fm-energy',
    def: 'The work done by a constant force is the force times the distance the body moves in the direction of the force: F d cos θ, where θ is the angle between the force and the movement. It is measured in joules. It is positive when the force helps the movement, negative when it acts against it and zero when the force is at right angles to it.',
    example: 'A force of 40 newtons moves a trolley 6 metres in its own direction. The work done is 240 joules.',
    watch: 'A force that does not move its point of application does no work, however hard it pushes. Holding a bag still does no work on it.',
    see: ['joule', 'kinetic-energy'],
  },
  {
    id: 'joule',
    term: 'Joule (J)',
    strand: 'fm-energy',
    def: 'The unit of work and energy. One joule is the work done by a force of one newton moving its point of application one metre in the direction of the force.',
    example: 'Lifting a 1 kilogram mass steadily through 1 metre takes about 9.8 joules.',
    watch: 'A joule is not a newton. The newton is the unit of force; the joule is a force times a distance.',
    see: ['work-done', 'kinetic-energy'],
  },
  {
    id: 'kinetic-energy',
    term: 'Kinetic energy',
    strand: 'fm-energy',
    def: 'The energy a body has because it is moving. For a body of mass m moving at speed v it is half m v squared, measured in joules.',
    example: 'A 4 kilogram body moving at 3 metres per second has kinetic energy ½ × 4 × 3² = 18 joules.',
    watch: 'The speed is squared, so doubling the speed makes the kinetic energy four times as large. Change kilometres per hour to metres per second first.',
    see: ['work-done', 'work-energy-principle'],
  },
  {
    id: 'work-energy-principle',
    term: 'Work–energy principle',
    strand: 'fm-energy',
    def: 'The total work done by all the forces on a body equals the change in its kinetic energy: the work done by the resultant force equals the final kinetic energy minus the starting kinetic energy.',
    example: 'A resultant force of 12 newtons acts along a 5 metre path on a body that starts at rest. The work done is 60 joules, so its kinetic energy at the end is 60 joules.',
    watch: 'Use the work done by every force, with its sign, or the work done by the resultant force, but not a mixture of the two.',
    see: ['work-done', 'kinetic-energy'],
  },
];
