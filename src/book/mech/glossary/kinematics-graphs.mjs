// Glossary entries for the "Motion in a straight line: language and graphs" topic page.
// The Mechanics book has no glossary page yet, and the build refuses a glossary term before then
// (test-unit/mech.test.mjs pins GLOSSARY to an empty list), so GLOSSARY_ENTRIES stays empty. The entries this topic will
// add when the glossary page exists are kept in PLANNED_ENTRIES, in the format the glossary file describes, so that
// moving them across is the whole job. The page itself uses no {term:...} token and no "words" list for this reason.
export const GLOSSARY_ENTRIES = [];

export const PLANNED_ENTRIES = [
  { id: 'displacement', term: 'displacement', strand: 'me-motion', def: 'How far a particle is from a chosen point, or how far it has moved, in a stated direction. It can be positive, negative or zero.', example: 'A runner who goes 30 metres out and 10 metres back has a displacement of 20 metres from the start, but has run 40 metres.', watch: 'Displacement is not distance travelled. Displacement has a sign and distance never does.' },
  { id: 'distance-travelled', term: 'distance travelled', strand: 'me-motion', def: 'The total length of the path a particle follows, however it twists and turns. It is never negative.', example: 'A particle moves from 2 to 9 and then to -1 on a number line, so it travels 7 + 10 = 17.' },
  { id: 'velocity', term: 'velocity', strand: 'me-motion', def: 'The rate of change of displacement, with a direction. In a straight line it is positive in the positive direction and negative in the other.', example: 'A velocity of -3 metres per second means moving at a speed of 3 metres per second in the negative direction.' },
  { id: 'speed', term: 'speed', strand: 'me-motion', def: 'How fast something moves, without a direction. It is the size of the velocity and is never negative.', example: 'A velocity of -3 metres per second has a speed of 3 metres per second.' },
  { id: 'acceleration', term: 'acceleration', strand: 'me-motion', def: 'The rate of change of velocity: the change in velocity divided by the time taken. It can be positive or negative.', example: 'A velocity that changes from 3 to 11 metres per second in 4 seconds is an acceleration of 2 metres per second squared.', watch: 'A negative acceleration does not always mean slowing down. Check the sign of the velocity too.' },
];
