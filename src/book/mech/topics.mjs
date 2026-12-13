// Single source of truth for the A-level Mechanics course's topic graph (at /courses/a-level-mechanics/).
// The content comes from docs/alevel-mechanics-syllabus.md (section 4) and the plan from docs/alevel-mechanics-plan.md.
//
// Each topic declares what it needs; "unlocks" and the layer are DERIVED by scripts/book-lib.mjs. A need written
// "al:<id>" is a prerequisite in the A-level Pure course (src/book/alevel/topics.mjs), and "gcse:<id>" one in the
// GCSE course (src/book/topics.mjs): the build checks both.
//
// There is NO status field. A topic is live when its page src/pages/courses/a-level-mechanics/<id>.html exists
// (scripts/build-mech.mjs works that out), and test lists are derived the same way, so a topic's PR never edits a
// shared row. Topic ids are permanent once released (they are in the URLs and the progress store), and carry no
// "mech-" prefix. No local id may equal a "gcse:" id that a topic here needs.
//
// part:   1 = Year 1 (AS), 2 = Year 2 (A-level only)
// strand: an id in STRANDS below
// flip:   the reverse side of the topic (plain text, shown on the page and the map)
// A topic's own files (page, figures, search words, glossary entries, tests) are named after its id, so two topic
// branches never touch the same file (docs/alevel-mechanics-plan.md, section 6).

export const STRANDS = {
  'me-models': { name: 'Units and models', short: 'Modelling' },
  'me-motion': { name: 'Motion', short: 'Motion' },
  'me-forces': { name: 'Forces and Newton’s laws', short: 'Forces' },
  'me-statics': { name: 'Resolving, friction and moments', short: 'Resolving' },
};

export const PARTS = {
  1: { name: 'Part 1: Year 1 (AS)' },
  2: { name: 'Part 2: Year 2 (A-level only)' },
};

const t = (id, title, strand, part, needs, flip) => ({ id, title, strand, part, needs, flip });

export const TOPICS = [
  // P. Quantities and units in mechanics
  t('units-modelling', 'Units and modelling', 'me-models', 1, ['gcse:compound-measures'], 'Choosing the unit for a quantity, and saying what a model leaves out'),
  // Q. Kinematics
  t('kinematics-graphs', 'Motion in a straight line: language and graphs', 'me-motion', 1, ['units-modelling', 'al:straight-lines'], 'Reading motion from a graph, and drawing a graph from a description of motion'),
  t('suvat', 'Constant acceleration', 'me-motion', 1, ['kinematics-graphs', 'al:quadratics'], 'Choosing the formula from what you know, and saying why it works'),
  t('vertical-motion', 'Motion under gravity', 'me-motion', 1, ['suvat'], 'Following an object up and down, and choosing which way is positive'),
  t('kinematics-calculus', 'Variable acceleration', 'me-motion', 1, ['suvat', 'al:differentiation-basics', 'al:definite-integrals'], 'Going from displacement to velocity to acceleration, and back again'),
  // R. Forces and Newton's laws
  t('forces-equilibrium', 'Forces and equilibrium', 'me-forces', 1, ['units-modelling', 'al:vectors-2d'], 'Drawing the forces on a body, and finding the force that keeps it still'),
  t('newton-second', 'Newton’s second law', 'me-forces', 1, ['forces-equilibrium', 'suvat'], 'Finding the acceleration from the forces, and the forces from the acceleration'),
  t('connected-particles', 'Connected particles and pulleys', 'me-forces', 1, ['newton-second', 'gcse:simultaneous-equations'], 'Treating joined particles as one system, or as separate particles'),
  t('resolving-forces', 'Resolving forces', 'me-statics', 2, ['forces-equilibrium', 'gcse:trigonometry', 'gcse:simultaneous-equations', 'al:vectors-2d'], 'Splitting a force into two directions, and combining forces into one'),
  t('inclined-planes', 'Smooth inclined planes', 'me-statics', 2, ['resolving-forces', 'newton-second'], 'Choosing directions along and across a slope, and finding what holds a body on it'),
  t('friction', 'Friction', 'me-statics', 2, ['inclined-planes'], 'Saying how large friction can be, and whether a body will slip'),
  t('connected-resolved', 'Connected particles on slopes and rough surfaces', 'me-forces', 2, ['connected-particles', 'friction'], 'Joining the pulley method to resolving and friction'),
  t('vectors-kinematics', 'Kinematics with vectors', 'me-motion', 2, ['suvat', 'kinematics-calculus', 'newton-second', 'al:vectors-2d'], 'Following a particle in a plane, and finding its speed and direction'),
  t('projectiles', 'Projectiles', 'me-motion', 2, ['vertical-motion', 'vectors-kinematics', 'gcse:trigonometry'], 'Treating sideways and up-and-down motion separately, and joining them by time'),
  t('projectile-path', 'The path of a projectile', 'me-motion', 2, ['projectiles', 'al:trig-identities', 'al:trig-reciprocal-inverse', 'al:quadratics'], 'Finding the equation of the path, and the speed and angle that made it'),
  // S. Moments
  t('moments', 'Moments and rigid bodies', 'me-statics', 2, ['resolving-forces'], 'Finding the turning effect of a force, and what keeps a beam level'),
];
