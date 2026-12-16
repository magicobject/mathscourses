// Single source of truth for the Further Mechanics course's topic graph (at /courses/further-mechanics/).
// The content comes from docs/further-mechanics-syllabus.md (section 4, checked at source at stage E0, 15 Dec 2026)
// and the plan from docs/further-mechanics-plan.md.
//
// Each topic declares what it needs; "unlocks" and the layer are DERIVED by scripts/book-lib.mjs. A need written
// "me:<id>" is a prerequisite in the A-level Mechanics course (src/book/mech/topics.mjs), "al:<id>" one in the A-level
// Pure course (src/book/alevel/topics.mjs) and "fp:<id>" one in the Further Pure course (src/book/further/topics.mjs):
// the build checks all three (src/book/fmech/external-books.mjs).
//
// There is NO status field. A topic is live when its page src/pages/courses/further-mechanics/<id>.html exists
// (scripts/build-fmech.mjs works that out). Topic ids are permanent once released (they are in the URLs and the
// progress store), and carry no "fmech-" prefix. No local id may equal an id in a book this course needs.
//
// part:   1 = momentum, energy and steady circles; 2 = elastic strings, variable forces, harder collisions and
//         circles; 3 = centres of mass and rigid bodies; 4 = topics for one or two boards. A Part 1 topic never needs
//         a later part; a Part 3 topic never needs a Part 2 or Part 4 topic.
// strand: an id in STRANDS below
// flip:   the reverse side of the topic (plain text, shown on the page and the map)
// boards: every topic (there is no common core for the mechanics options): ids in BOARDS, from syllabus section 4.
//         Only boards confirmed at source are listed (a board the syllabus still marks with a diamond is left out).
// A topic's own files (page, figures, search words, glossary entries, tests) are named after its id, so two topic
// branches never touch the same file (docs/further-mechanics-plan.md, section 6).

export const STRANDS = {
  'fm-momentum': { name: 'Momentum, impulse and collisions', short: 'Momentum' },
  'fm-energy': { name: 'Work, energy and power', short: 'Energy' },
  'fm-elastic': { name: 'Elastic strings and springs', short: 'Elastic' },
  'fm-circular': { name: 'Circular motion', short: 'Circles' },
  'fm-variable': { name: 'Variable forces and oscillations', short: 'Variable forces' },
  'fm-centres': { name: 'Centres of mass and rigid bodies', short: 'Centres of mass' },
  'fm-models': { name: 'Dimensions and models', short: 'Models' },
};

export const PARTS = {
  1: { name: 'Part 1: momentum, energy and steady circles' },
  2: { name: 'Part 2: elastic strings, variable forces, harder collisions and circles' },
  3: { name: 'Part 3: centres of mass and rigid bodies' },
  4: { name: 'Part 4: topics for one or two boards' },
};

export const BOARDS = {
  aqa: { name: 'AQA (mechanics option)' },
  'edexcel-fm1': { name: 'Edexcel Further Mechanics 1' },
  'edexcel-fm2': { name: 'Edexcel Further Mechanics 2' },
  ocr: { name: 'OCR A (Mechanics)' },
  'mei-minor': { name: 'OCR MEI (Mechanics minor and major)' },
  'mei-major': { name: 'OCR MEI (Mechanics major only)' },
};

const t = (id, title, strand, part, needs, flip, boards) => ({ id, title, strand: `fm-${strand}`, part, needs, flip, boards });

export const TOPICS = [
  // Part 1: momentum, energy and steady circles
  t('momentum-impulse', 'Momentum and impulse in a straight line', 'momentum', 1, ['me:newton-second', 'me:suvat'], 'Finding the change in momentum from a force and a time, and the force from the change', ['aqa', 'edexcel-fm1', 'ocr', 'mei-minor']),
  t('conservation-of-momentum', 'Collisions in a line: conservation of momentum', 'momentum', 1, ['momentum-impulse', 'me:connected-particles'], 'Finding the speed after a collision, and a mass or speed before it', ['aqa', 'edexcel-fm1', 'ocr', 'mei-minor']),
  t('work-kinetic-energy', 'Work and kinetic energy', 'energy', 1, ['me:newton-second', 'me:suvat', 'me:resolving-forces'], 'Finding a speed from the work done, and the force from a change in speed', ['aqa', 'edexcel-fm1', 'ocr', 'mei-minor']),
  t('conservation-of-energy', 'Potential energy and conservation of energy', 'energy', 1, ['work-kinetic-energy', 'me:inclined-planes', 'me:friction'], 'Following energy from one form to another, and finding the work done against resistance', ['aqa', 'edexcel-fm1', 'ocr', 'mei-minor']),
  t('power', 'Power', 'energy', 1, ['work-kinetic-energy', 'conservation-of-energy', 'me:inclined-planes'], 'Finding the power from the force and speed, and the greatest speed from the power', ['aqa', 'edexcel-fm1', 'ocr', 'mei-minor']),
  t('restitution', 'Newton\u2019s law of restitution', 'momentum', 1, ['conservation-of-momentum', 'work-kinetic-energy', 'al:simultaneous'], 'Finding the speeds after an impact, and the coefficient of restitution from the speeds', ['aqa', 'edexcel-fm1', 'ocr', 'mei-minor']),
  t('successive-collisions', 'Successive collisions', 'momentum', 1, ['restitution', 'al:inequalities'], 'Following a chain of collisions, and finding the condition for one more', ['edexcel-fm1', 'ocr']),
  t('circular-motion', 'Circular motion at constant speed', 'circular', 1, ['me:newton-second', 'al:radians'], 'Finding the force from the speed and radius, and the speed from the force', ['aqa', 'edexcel-fm2', 'ocr', 'mei-major']),
  t('horizontal-circles', 'Horizontal circles', 'circular', 1, ['circular-motion', 'me:resolving-forces', 'me:friction'], 'Finding the speed that holds a circle, and the angle or radius from the speed', ['aqa', 'edexcel-fm2', 'ocr', 'mei-major']),
  t('dimensional-analysis', 'Dimensional analysis', 'models', 1, ['me:units-modelling', 'al:indices-surds', 'al:simultaneous'], 'Checking a formula by its dimensions, and building a formula from them', ['aqa', 'ocr', 'mei-minor']),
  // Part 2: elastic strings, variable forces, harder collisions and circles
  t('hookes-law', 'Hooke\u2019s law: elastic strings and springs', 'elastic', 2, ['me:forces-equilibrium', 'me:resolving-forces', 'me:newton-second'], 'Finding the tension from the extension, and the modulus from an equilibrium position', ['aqa', 'edexcel-fm1', 'ocr', 'mei-major']),
  t('elastic-energy', 'Elastic potential energy', 'elastic', 2, ['hookes-law', 'conservation-of-energy', 'al:definite-integrals', 'al:quadratics'], 'Finding a speed from stored energy, and the greatest extension from a speed', ['aqa', 'edexcel-fm1', 'ocr', 'mei-major']),
  t('variable-force-work', 'Work and impulse from a variable force', 'energy', 2, ['work-kinetic-energy', 'momentum-impulse', 'al:definite-integrals', 'al:integration-standard'], 'Finding work from a force that changes, and the force from the energy', ['aqa', 'ocr']),
  t('momentum-vectors', 'Momentum and impulse in two dimensions', 'momentum', 2, ['conservation-of-momentum', 'work-kinetic-energy', 'me:vectors-kinematics', 'al:vectors-2d'], 'Finding a velocity after an impulse, and the impulse from two velocities', ['aqa', 'edexcel-fm1', 'ocr', 'mei-minor']),
  t('oblique-impact-surface', 'Oblique impact with a smooth surface', 'momentum', 2, ['restitution', 'momentum-vectors', 'me:resolving-forces', 'al:trig-identities'], 'Finding the rebound from the approach, and the coefficient of restitution from the angles', ['aqa', 'edexcel-fm1', 'ocr', 'mei-major']),
  t('oblique-impact-spheres', 'Oblique impact of two smooth spheres', 'momentum', 2, ['oblique-impact-surface', 'al:trig-compound'], 'Finding both velocities after an oblique impact, and the angle each path turns through', ['edexcel-fm1', 'ocr', 'mei-major']),
  t('vertical-circles', 'Motion in a vertical circle', 'circular', 2, ['circular-motion', 'conservation-of-energy', 'me:resolving-forces', 'al:trig-identities'], 'Finding the tension at a point from the speed, and the speed from the tension', ['aqa', 'edexcel-fm2', 'ocr', 'mei-major']),
  t('leaving-the-circle', 'Complete circles and leaving the circle', 'circular', 2, ['vertical-circles', 'me:projectiles', 'al:inequalities'], 'Finding whether a particle completes the circle, and where it leaves if it does not', ['aqa', 'edexcel-fm2', 'ocr', 'mei-major']),
  t('further-kinematics', 'Acceleration that depends on velocity or displacement', 'variable', 2, ['me:kinematics-calculus', 'al:differentiation-rules', 'al:differential-equations', 'al:integration-standard'], 'Choosing the form of acceleration that fits the question, and going from acceleration back to speed', ['edexcel-fm2', 'ocr', 'mei-major']),
  t('resisted-motion', 'Motion under a variable force: resistance and terminal speed', 'variable', 2, ['further-kinematics', 'power', 'me:vertical-motion', 'al:integration-fractions'], 'Finding the motion from a force that depends on speed, and the terminal speed it settles to', ['edexcel-fm2', 'ocr', 'mei-major']),
  t('simple-harmonic-motion', 'Simple harmonic motion', 'variable', 2, ['further-kinematics', 'circular-motion', 'al:differentiation-standard', 'al:trig-graphs'], 'Finding the motion from the equation, and the equation from the motion', ['edexcel-fm2', 'mei-major']),
  t('oscillating-springs', 'Simple harmonic motion on springs and strings', 'variable', 2, ['simple-harmonic-motion', 'elastic-energy'], 'Showing that a motion is simple harmonic, and finding when it stops being so', ['edexcel-fm2', 'mei-major']),
  // Part 3: centres of mass and rigid bodies
  t('centre-of-mass-particles', 'Centre of mass of particles', 'centres', 3, ['me:moments'], 'Finding the balance point of a set of particles, and a missing mass from the balance point', ['aqa', 'edexcel-fm2', 'ocr', 'mei-minor']),
  t('centre-of-mass-laminas', 'Centre of mass of laminas', 'centres', 3, ['centre-of-mass-particles', 'al:radians'], 'Finding the centre of mass of a built-up shape, and the piece that puts it where you want', ['aqa', 'edexcel-fm2', 'ocr', 'mei-minor']),
  t('suspended-bodies', 'Hanging and resting bodies', 'centres', 3, ['centre-of-mass-laminas', 'al:trig-triangles'], 'Finding how a body hangs from its centre of mass, and the centre of mass from how it hangs', ['aqa', 'edexcel-fm2', 'ocr', 'mei-minor']),
  t('centre-of-mass-integration', 'Centre of mass of a lamina by integration', 'centres', 3, ['centre-of-mass-laminas', 'al:definite-integrals', 'al:area-between-curves', 'al:integration-standard'], 'Finding a centre of mass by adding up strips, and a boundary from a given centre of mass', ['aqa', 'edexcel-fm2', 'ocr', 'mei-major']),
  t('centre-of-mass-solids', 'Centre of mass of solids', 'centres', 3, ['centre-of-mass-integration', 'fp:volumes-of-revolution'], 'Finding the centre of mass of a solid, and the dimensions that put it in a given place', ['aqa', 'edexcel-fm2', 'ocr', 'mei-major']),
  t('toppling-sliding', 'Toppling and sliding', 'centres', 3, ['suspended-bodies', 'me:friction', 'me:inclined-planes'], 'Finding the angle at which a body topples or slides, and which happens first', ['aqa', 'edexcel-fm2', 'ocr', 'mei-minor']),
  t('rigid-body-equilibrium', 'Rigid bodies in equilibrium', 'centres', 3, ['me:moments', 'me:friction', 'me:resolving-forces'], 'Finding the forces that hold a body still, and the least friction that will do it', ['aqa', 'ocr', 'mei-minor']),
  // Part 4: topics for one or two boards
  t('gravitation', 'Newton\u2019s law of gravitation', 'variable', 4, ['further-kinematics', 'circular-motion', 'work-kinetic-energy'], 'Finding a speed from the pull of a planet, and the speed needed to escape it', ['edexcel-fm2']),
  t('work-power-vectors', 'Work and power with vectors', 'energy', 4, ['work-kinetic-energy', 'power', 'momentum-vectors', 'fp:scalar-product'], 'Finding work and power from vectors, and a missing component from the work done', ['ocr']),
];
