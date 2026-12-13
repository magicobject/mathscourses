// Glossary entries for the Motion under gravity topic (src/pages/courses/a-level-mechanics/vertical-motion.html).
// The build refuses a glossary term before the Mechanics glossary page exists (scripts/topic-book-lib.mjs,
// checkGlossaryHasAPage), so the entries wait in PENDING_GLOSSARY_ENTRIES. When the glossary page is built, the shared
// change is to rename the constant below to GLOSSARY_ENTRIES (and add the topic's `words` list). test-unit/mech-vertical-motion.test.mjs
// checks that the pending entries are well formed and that GLOSSARY_ENTRIES stays empty until then. Terms that other topics
// also teach (particle, smooth, rough) are left to those topics, so two files never define the same id.
export const GLOSSARY_ENTRIES = [];

export const PENDING_GLOSSARY_ENTRIES = [
  {
    id: 'acceleration-due-to-gravity',
    term: 'Acceleration due to gravity (g)',
    def: 'The acceleration of an object that is falling with nothing but gravity acting on it. Near the Earth\u2019s surface it is about 9.8 metres per second squared, directed downwards, and it is the same for every object when air is ignored.',
    strand: 'me-motion',
    example: 'A stone dropped from rest is moving at 9.8 metres per second after 1 second, 19.6 after 2 seconds.',
    watch: 'g is a positive number. Whether the acceleration is +g or -g depends on which direction you chose as positive.',
  },
  {
    id: 'free-fall',
    term: 'Free fall',
    def: 'Motion in which gravity is the only thing acting on the object. Air resistance is ignored in the model.',
    strand: 'me-motion',
    example: 'A ball thrown upwards is in free fall from the moment it leaves the hand, on the way up as well as on the way down.',
    watch: 'A body that is moving upwards can still be in free fall.',
  },
  {
    id: 'weight',
    term: 'Weight',
    def: 'The force of gravity on an object, in newtons. It equals the mass in kilograms multiplied by g.',
    strand: 'me-motion',
    example: 'A 6 kilogram bag has a weight of 6 \u00d7 9.8 = 58.8 newtons.',
    watch: 'Mass is in kilograms and does not change from place to place. Weight is in newtons and depends on g.',
    flip: 'Mass',
  },
  {
    id: 'highest-point',
    term: 'Highest point',
    def: 'The moment a body thrown upwards stops rising and starts to fall. Its velocity is zero there, for an instant.',
    strand: 'me-motion',
    example: 'At the highest point of a throw, v = 0, but the acceleration is still g downwards.',
    watch: 'A zero velocity does not mean a zero acceleration.',
  },
  {
    id: 'sign-convention',
    term: 'Sign convention',
    def: 'The choice of which direction is positive. Every displacement, velocity and acceleration along the line is then written with a plus or minus sign to match.',
    strand: 'me-motion',
    example: 'With up as positive, a falling stone has a negative velocity and an acceleration of -9.8 metres per second squared.',
    watch: 'Choose the direction once, say it, and keep it for the whole question.',
  },
];
