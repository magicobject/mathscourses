// Glossary terms for the Forces and equilibrium topic page (src/pages/courses/a-level-mechanics/forces-equilibrium.html).
//
// GLOSSARY_ENTRIES is empty on purpose: the build refuses a glossary term until the book has a glossary page (phase 3 of
// docs/alevel-mechanics-plan.md), and test-unit/mech.test.mjs pins the glossary as empty until then. The entries are
// written now and kept in PENDING_GLOSSARY_ENTRIES (nothing reads that name), so phase 3 moves them across by renaming the
// export. The page uses no {term:...} link until then. Terms that other topics also teach (weight, mass, particle, light,
// inextensible, smooth, rough) are left to those topics, so two files never define the same id.
export const GLOSSARY_ENTRIES = [];

export const PENDING_GLOSSARY_ENTRIES = [
  {
    id: 'force',
    term: 'force',
    strand: 'me-forces',
    def: 'A push or a pull on an object. A force has a size, measured in newtons, and a direction, so it is a vector.',
    example: 'A rope pulls a sledge to the right with a force of 85 newtons.',
    watch: 'A moving object does not need a force to keep it moving at constant velocity (Newton’s first law).',
    see: ['newton-unit', 'resultant-force'],
  },
  {
    id: 'newton-unit',
    term: 'newton',
    strand: 'me-forces',
    def: 'The unit of force, written N. Gravity pulls on each kilogram of mass with a force of about 9.8 newtons.',
    example: 'A mass of 5 kg has a weight of 5 × 9.8 = 49 newtons.',
    watch: 'Kilograms measure mass and newtons measure force. Weight is a force, so it is in newtons.',
    see: ['force'],
  },
  {
    id: 'normal-reaction',
    term: 'normal reaction',
    strand: 'me-forces',
    def: 'The force a surface exerts on an object resting on it. It acts at right angles to the surface, away from it.',
    example: 'A laptop on a table has a normal reaction R acting straight up.',
    watch: 'A surface can only push. It never pulls, so the normal reaction never points into the surface.',
    see: ['force-diagram'],
  },
  {
    id: 'tension',
    term: 'tension',
    strand: 'me-forces',
    def: 'The force a string, rope or chain exerts when it is pulled tight. It acts along the string, pulling on whatever the string is attached to.',
    example: 'A lamp hangs from a chain. The tension T acts up the chain, on the lamp.',
    watch: 'A string can only pull. It never pushes.',
    see: ['force-diagram'],
  },
  {
    id: 'thrust',
    term: 'thrust',
    strand: 'me-forces',
    def: 'A force that pushes an object forward, such as the force from an engine or a rocket, or the push along a rod.',
    example: 'The thrust of a car engine pushes the car forward.',
    see: ['resistance'],
  },
  {
    id: 'resistance',
    term: 'resistance',
    strand: 'me-forces',
    def: 'A force that acts against the motion of an object, such as air resistance, water resistance or friction.',
    example: 'Air resistance acts backwards on a cyclist.',
    watch: 'Resistance acts against the direction the object moves (or would move), not always to the left.',
    see: ['thrust'],
  },
  {
    id: 'force-diagram',
    term: 'force diagram',
    strand: 'me-forces',
    def: 'A picture of one body with an arrow for every force acting on it. Each arrow starts on the body and points the way the force acts.',
    example: 'The diagram for a laptop on a table has two arrows: weight down and normal reaction up.',
    watch: 'Draw only the forces on the body. Do not draw forces the body exerts on something else, and do not draw its motion as a force.',
    see: ['normal-reaction', 'tension'],
  },
  {
    id: 'resultant-force',
    term: 'resultant force',
    strand: 'me-forces',
    def: 'The single force that has the same effect as all the forces on a body together. It is their vector sum.',
    example: 'Forces of 30 N right and 20 N left have a resultant of 10 N to the right.',
    flip: 'The force that would keep the body still is the resultant reversed.',
    see: ['equilibrium'],
  },
  {
    id: 'equilibrium',
    term: 'equilibrium',
    strand: 'me-forces',
    def: 'A body is in equilibrium when the resultant force on it is zero, so it stays at rest or moves at constant velocity.',
    example: 'A bucket hanging at rest is in equilibrium: the tension up equals the weight down.',
    watch: 'Equilibrium does not mean at rest: constant velocity in a straight line also has zero resultant force.',
    see: ['resultant-force', 'newtons-first-law'],
  },
  {
    id: 'newtons-first-law',
    term: 'Newton’s first law',
    strand: 'me-forces',
    def: 'A body stays at rest, or keeps moving at constant velocity in a straight line, unless a resultant force acts on it.',
    example: 'A puck sliding on smooth ice keeps its velocity because no horizontal force acts on it.',
    see: ['equilibrium'],
  },
  {
    id: 'newtons-third-law',
    term: 'Newton’s third law',
    strand: 'me-forces',
    def: 'When one body exerts a force on a second body, the second exerts an equal force in the opposite direction on the first.',
    example: 'The table pushes up on a laptop with a force R, and the laptop pushes down on the table with a force of the same size.',
    watch: 'The two forces of a pair act on different bodies, so they never cancel each other on one body.',
    see: ['force-diagram'],
  },
];
