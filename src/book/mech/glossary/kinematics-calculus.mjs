// Glossary entries for the "Variable acceleration" topic page (src/pages/courses/a-level-mechanics/kinematics-calculus.html).
// The Mechanics book has no glossary page yet, and the build refuses a glossary term before then, so GLOSSARY_ENTRIES stays
// empty and the entries wait in PLANNED_ENTRIES, in the format the glossary file describes, so that moving them across is
// the whole job. The page itself uses no {term:...} token.
export const GLOSSARY_ENTRIES = [];

export const PLANNED_ENTRIES = [
  { id: 'variable-acceleration', term: 'variable acceleration', strand: 'me-motion', def: 'An acceleration that changes with time, so the velocity does not change by the same amount every second.', example: 'An acceleration of 6t metres per second squared is 0 at the start, 6 after 1 second and 12 after 2 seconds.', watch: 'The constant-acceleration (suvat) formulae do not work when the acceleration changes. Use calculus instead.' },
  { id: 'constant-of-integration', term: 'constant of integration', strand: 'me-motion', def: 'The number c added when you integrate, because many functions have the same derivative. A condition given in the question, such as the velocity at time 0, fixes its value.', example: 'Integrating the acceleration 2t gives the velocity t squared + c. If the velocity is 3 at time 0, then c = 3.', watch: 'Find c straight after the first integration, before you integrate again.' },
  { id: 'instantaneously-at-rest', term: 'instantaneously at rest', strand: 'me-motion', def: 'Having a velocity of zero for one moment. The velocity is changing, so the particle does not stay at rest.', example: 'A ball thrown straight up is instantaneously at rest at the top of its flight, and is still accelerating downwards.', watch: 'A velocity of zero does not mean the acceleration is zero.' },
];
