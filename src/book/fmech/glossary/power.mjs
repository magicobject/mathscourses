// Glossary entries owned by the power topic (src/pages/courses/further-mechanics/power.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'power',
    term: 'Power',
    strand: 'fm-energy',
    def: 'The rate at which work is done: the work done divided by the time taken. It is measured in watts. For a force F that moves its point of application at a speed v along the force, the power is F v.',
    example: 'An engine that does 6000 joules of work in 4 seconds has an average power of 1500 watts.',
    watch: 'The power is a rate, not an amount of work. A powerful engine does work quickly, but a weak engine running for a long time can do the same total work. Power in kilowatts must be changed to watts before it is used in a formula.',
    see: ['watt', 'driving-force'],
  },
  {
    id: 'watt',
    term: 'Watt',
    strand: 'fm-energy',
    def: 'The unit of power: one watt (W) is one joule of work done each second. A kilowatt (kW) is 1000 watts.',
    example: 'A 2 kilowatt kettle element does 2000 joules of work every second.',
    watch: 'A watt is a rate. Joules measure an amount of energy, and watts measure how fast it is moved.',
    see: ['power'],
  },
  {
    id: 'driving-force',
    term: 'Driving force',
    strand: 'fm-energy',
    def: 'The force that an engine, a motor or a rider produces to push a vehicle along the line of its motion. It is written F, and it is found from the power and the speed as F = P divided by v. A resistance D acts against it.',
    example: 'A car whose engine works at 24 kilowatts at 20 metres per second has a driving force of 1200 newtons.',
    watch: 'The driving force is not the engine power: they are different quantities. At a fixed power, the driving force falls as the speed rises.',
    see: ['power', 'greatest-speed'],
  },
  {
    id: 'greatest-speed',
    term: 'Greatest speed',
    strand: 'fm-energy',
    def: 'The speed at which a vehicle with an engine working at its greatest power stops accelerating, because the driving force has fallen until it balances the resistance (and, on a hill, the part of the weight along the slope). At that speed the acceleration is zero.',
    example: 'A car whose greatest power is 45 kilowatts and whose resistance on a level road is 1500 newtons has a greatest speed of 30 metres per second.',
    watch: 'At the greatest speed the acceleration is zero, so Newton’s second law is not used with a number for the acceleration. Use the balance of the forces.',
    see: ['driving-force', 'power'],
  },
];
