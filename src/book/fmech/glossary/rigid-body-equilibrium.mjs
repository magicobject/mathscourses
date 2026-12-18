// Glossary entries owned by the rigid-body-equilibrium topic (src/pages/courses/further-mechanics/rigid-body-equilibrium.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'rigid-body',
    term: 'Rigid body',
    strand: 'fm-centres',
    def: 'A body with a size and a shape that do not change, however the forces on it push or pull. A rigid body can move and it can turn, so for it to stay at rest the forces on it must balance and their moments must balance too.',
    example: 'A ladder leaning on a wall is modelled as a rigid body: it does not bend, so each force acts at a fixed point of it.',
    watch: 'A particle can only move, so two equations of resolving are enough for it. A rigid body can also turn, which needs a third equation, from moments.',
    see: ['couple', 'limiting-equilibrium'],
  },
  {
    id: 'limiting-equilibrium',
    term: 'Limiting equilibrium',
    strand: 'fm-centres',
    def: 'At rest, but on the point of moving: the friction at a rough contact has reached its greatest value, the coefficient of friction times the normal reaction. It is the same idea as in A-level Mechanics.',
    example: 'A ladder on rough ground against a smooth wall is in limiting equilibrium when the friction at its foot equals the coefficient of friction times the normal reaction there. Any smaller angle with the ground and it slips.',
    watch: 'Friction equals the coefficient of friction times the normal reaction only in limiting equilibrium. Otherwise friction is whatever the other equations need, and it is less than that value.',
    see: ['rigid-body'],
  },
  {
    id: 'hinge',
    term: 'Hinge',
    strand: 'fm-centres',
    def: 'A joint that holds one point of a body fixed but lets the body turn freely about that point. A smooth hinge can push or pull in any direction, but it has no turning effect about itself.',
    example: 'A shelf fixed to a wall by a hinge along its back edge is held up at the hinge and by a string or a bracket further out.',
    watch: 'The force from a hinge can act in any direction, so it is not known in advance. It is not along the rod unless the other forces make it so.',
    see: ['reaction-at-a-hinge'],
  },
  {
    id: 'reaction-at-a-hinge',
    term: 'Reaction at a hinge',
    strand: 'fm-centres',
    def: 'The force that a hinge exerts on a body. Its direction is unknown, so it is found as two parts at right angles, usually a horizontal part X and a vertical part Y, and then combined: its size is the square root of X squared plus Y squared.',
    example: 'A hinge whose force has a horizontal part of 15 newtons and a vertical part of 20 newtons exerts a force of 25 newtons, at an angle whose tangent is 20 over 15 to the horizontal.',
    watch: 'Draw both parts in a direction you choose. If one comes out negative, it acts the other way.',
    see: ['hinge'],
  },
  {
    id: 'couple',
    term: 'Couple',
    strand: 'fm-centres',
    def: 'A pair of forces of the same size, acting in opposite directions along parallel lines that are not the same line. Their resultant is zero, so a couple does not move a body along, but it turns it. The moment of a couple is one force times the perpendicular distance between the lines, and it is the same about every point.',
    example: 'Two forces of 4 newtons on a steering wheel, at opposite ends of a diameter of 0.3 metres, form a couple of moment 1.2 newton metres.',
    watch: 'A couple cannot be balanced by a single force. It is balanced only by another couple, or by forces whose moments together make an equal and opposite couple.',
    see: ['rigid-body'],
  },
];
