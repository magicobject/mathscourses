// Glossary entries for the Constant acceleration topic (src/pages/courses/a-level-mechanics/suvat.html).
// The build refuses a glossary term before the Mechanics glossary page exists (scripts/topic-book-lib.mjs,
// checkGlossaryHasAPage), so the entries wait in PENDING_GLOSSARY_ENTRIES. When the glossary page is built, the shared
// change is to rename the constant below to GLOSSARY_ENTRIES (and add the topic's `words` list). test-unit/mech-suvat.test.mjs
// checks that the pending entries are well formed and that GLOSSARY_ENTRIES stays empty until then.
export const GLOSSARY_ENTRIES = [];

export const PENDING_GLOSSARY_ENTRIES = [
  {
    id: 'constant-acceleration',
    term: 'Constant acceleration',
    def: 'An acceleration that has the same size and direction for the whole time you are looking at, so the velocity changes by the same amount every second.',
    strand: 'me-motion',
    example: 'A car that speeds up by 2 metres per second every second for 10 seconds has a constant acceleration of 2 metres per second squared.',
    watch: 'The five suvat formulae work only when the acceleration is constant. If it changes, split the motion into stages or use calculus.',
  },
  {
    id: 'constant-acceleration-formulae',
    term: 'Constant-acceleration formulae (suvat)',
    def: 'The five formulae that link displacement s, initial velocity u, final velocity v, acceleration a and time t when a is constant. Each leaves out one of the five letters.',
    strand: 'me-motion',
    example: 'v squared = u squared + 2as has no t, so use it when the time is neither given nor wanted.',
    watch: 'Choose the formula that leaves out the letter you neither know nor want.',
  },
  {
    id: 'initial-velocity',
    term: 'Initial velocity',
    def: 'The velocity at the start of the time you are looking at. It is written u.',
    strand: 'me-motion',
    example: 'A ball released from rest has u = 0.',
    watch: 'The initial velocity of the second stage of a journey is the final velocity of the first stage.',
  },
  {
    id: 'final-velocity',
    term: 'Final velocity',
    def: 'The velocity at the end of the time you are looking at. It is written v.',
    strand: 'me-motion',
    example: 'A car that stops has v = 0.',
    watch: 'A negative final velocity means the object is moving in the negative direction.',
  },
  {
    id: 'from-rest',
    term: 'From rest',
    def: 'Starting with no velocity: the initial velocity u is zero.',
    strand: 'me-motion',
    example: '"A sprinter starts from rest" means u = 0.',
    watch: '"Comes to rest" is different: it means the final velocity v is zero.',
    flip: 'Comes to rest',
  },
];
