// Glossary entries for the "Kinematics with vectors" topic page (src/pages/courses/a-level-mechanics/vectors-kinematics.html).
// The Mechanics book has no glossary page yet, and the build refuses a glossary term before then, so GLOSSARY_ENTRIES stays
// empty and the entries wait in PLANNED_ENTRIES, in the format the glossary file describes, so that moving them across is
// the whole job. The page itself uses no {term:...} token.
export const GLOSSARY_ENTRIES = [];

export const PLANNED_ENTRIES = [
  { id: 'velocity-vector', term: 'velocity vector', strand: 'me-motion', def: 'A vector that gives both the speed and the direction of a particle. Its size is the speed.', example: 'A velocity of 3i + 4j metres per second is a speed of 5 metres per second, up and to the right.', watch: 'The speed is the size of the velocity vector. It is a number, never a vector, and never negative.' },
  { id: 'position-vector-motion', term: 'position vector (of a particle)', strand: 'me-motion', def: 'The vector from the origin O to the particle. It changes as the particle moves, and its rate of change is the velocity.', example: 'A particle with position vector 2i + 7j is 2 metres east and 7 metres north of O.', watch: 'A position vector starts at O. A displacement can start anywhere.' },
  { id: 'resultant-force', term: 'resultant force', strand: 'me-motion', def: 'The single force that has the same effect as all the forces on a body together: their vector sum.', example: 'Forces of 7i - 3j and 5i + 11j newtons have a resultant of 12i + 8j newtons.', watch: 'In F = ma, F is the resultant of all the forces, not one of them. The acceleration points the same way as the resultant.' },
];
