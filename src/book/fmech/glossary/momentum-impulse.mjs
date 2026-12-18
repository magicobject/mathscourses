// Glossary entries owned by the momentum-impulse topic (src/pages/courses/further-mechanics/momentum-impulse.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'momentum',
    term: 'Momentum',
    strand: 'fm-momentum',
    def: 'The mass of a body times its velocity, m v. Along a straight line it has a sign: it is positive in the direction chosen as positive and negative the other way. Its unit is the kilogram metre per second.',
    example: 'A 3 kilogram trolley moving at 4 metres per second to the right has momentum 12 kilogram metres per second. Moving to the left at the same speed, its momentum is −12 when right is positive.',
    watch: 'Mass times speed gives only the size. Momentum needs the direction too, so write the velocity with its sign.',
    see: ['impulse'],
  },
  {
    id: 'impulse',
    term: 'Impulse',
    strand: 'fm-momentum',
    def: 'The effect of a force acting for a time. For a constant force F acting for a time t the impulse is F t. It has the direction of the force and is measured in newton seconds.',
    example: 'A constant push of 20 newtons for 3 seconds has an impulse of 60 newton seconds in the direction of the push.',
    watch: 'Impulse is not the same as force. A large force for a very short time and a small force for a long time can have the same impulse.',
    see: ['newton-second', 'impulse-momentum-principle'],
  },
  {
    id: 'newton-second',
    term: 'Newton second (N s)',
    strand: 'fm-momentum',
    def: 'The unit of impulse. One newton second is the impulse of a force of one newton acting for one second. It is the same as one kilogram metre per second, the unit of momentum.',
    example: 'An impulse of 15 N s changes the momentum of a body by 15 kg m s⁻¹.',
    watch: 'A newton second is not a newton. The newton is the unit of force.',
    see: ['impulse', 'momentum'],
  },
  {
    id: 'impulse-momentum-principle',
    term: 'Impulse–momentum principle',
    strand: 'fm-momentum',
    def: 'The impulse of the resultant force on a body equals the change in its momentum: I = m v − m u, where u is the velocity at the start and v the velocity at the end, both with their signs.',
    example: 'A 2 kilogram particle changes velocity from 3 to 8 metres per second. The impulse on it is 2 × 8 − 2 × 3 = 10 newton seconds.',
    watch: 'If the direction reverses, the velocity after has the opposite sign to the velocity before, so the change is larger than the difference of the speeds.',
    see: ['impulse', 'momentum'],
  },
];
