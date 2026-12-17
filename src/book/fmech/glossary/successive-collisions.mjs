// Glossary entries owned by the successive collisions topic (src/pages/courses/further-mechanics/successive-collisions.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'successive-collisions',
    term: 'Successive collisions',
    strand: 'fm-momentum',
    def: 'A chain of direct collisions, one after another, between particles in a line or between a particle and a wall. Each collision is worked out on its own, with the velocities the two bodies have at that moment.',
    example: 'A hits B, then B moves on and hits C. The second collision uses B&rsquo;s velocity after the first one.',
    watch: 'A particle that is not in a collision keeps its velocity. Copy it across the velocity table unchanged.',
    see: ['further-collision', 'coefficient-of-restitution'],
  },
  {
    id: 'further-collision',
    term: 'Further collision',
    strand: 'fm-momentum',
    def: 'Another collision after the ones already worked out. Two particles in a line collide again exactly when the one behind has the greater velocity, measured in one positive direction, so the gap between them is closing.',
    example: 'Right is positive. A moves left at 1 metre per second and B, in front of it, moves left at 4 metres per second. A&rsquo;s velocity, &minus;1, is greater than B&rsquo;s, &minus;4, so B comes back towards A and they collide again.',
    watch: 'Compare velocities, with their signs, not speeds. Two particles moving the same way collide only if the one behind is faster.',
    see: ['successive-collisions', 'speed-of-approach'],
  },
];
