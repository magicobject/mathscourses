// The route through the A-level Mechanics course: five stages (two in Year 1, three in Year 2), for the "The route" section
// of the course home page (scripts/build-mech.mjs, {route}). Pinned by test-unit/mech-stages.test.mjs.
//
// The checks (scripts/book-route.mjs, checkStages) run in the build and in the unit test: every topic is in exactly one
// stage of its own part, prerequisites are never in a later stage, every word is a glossary term.
//
// This file holds only what the topic graph cannot say: which stage a topic belongs to, what the student can do at the end
// of the stage, and a few glossary words to show. Titles, parts and live/planned status come from topics.mjs and word
// labels from the glossary. Topics within a stage are in teaching order. An outcome says only what the stage's topics
// teach: no exam-board or grade claims (checked against docs/alevel-mechanics-syllabus.md).

/** @typedef {{ id: string, group: 1 | 2, title: string, outcome: string, topics: readonly string[], terms: readonly string[] }} Stage */

/** @type {readonly Stage[]} */
export const STAGES = [
  {
    id: 'motion-in-a-line', group: 1, title: 'Motion in a straight line',
    outcome: 'Choose sensible units and say what a model leaves out, read motion from a graph, use the constant-acceleration formulae, follow an object moving under gravity, and use differentiation and integration when the acceleration varies.',
    topics: ['units-modelling', 'kinematics-graphs', 'suvat', 'vertical-motion', 'kinematics-calculus'],
    terms: ['displacement', 'velocity', 'acceleration', 'constant-acceleration', 'free-fall', 'variable-acceleration', 'instantaneously-at-rest'],
  },
  {
    id: 'forces-newton', group: 1, title: 'Forces and Newton’s laws',
    outcome: 'Draw the forces on a body, find the force that keeps it in equilibrium, use Newton’s second law to link force and acceleration, and solve problems with connected particles and pulleys.',
    topics: ['forces-equilibrium', 'newton-second', 'connected-particles'],
    terms: ['force', 'resultant-force', 'equilibrium', 'newtons-second-law', 'tension', 'smooth-pulley', 'normal-reaction'],
  },
  {
    id: 'resolving-slopes', group: 2, title: 'Resolving forces and smooth slopes',
    outcome: 'Split a force into components, combine forces into one, and solve problems on smooth inclined planes.',
    topics: ['resolving-forces', 'inclined-planes'],
    terms: ['component-of-a-force', 'resolving-a-force', 'triangle-of-forces', 'inclined-plane', 'line-of-greatest-slope'],
  },
  {
    id: 'friction-moments', group: 2, title: 'Friction and moments',
    outcome: 'Say how large friction can be and whether a body will slip, find the turning effect of a force and what keeps a beam level, and join the pulley method to slopes and rough surfaces.',
    topics: ['friction', 'moments', 'connected-resolved'],
    terms: ['friction', 'coefficient-of-friction', 'limiting-friction', 'moment', 'perpendicular-distance', 'uniform-rod', 'about-to-tilt'],
  },
  {
    id: 'motion-in-a-plane', group: 2, title: 'Motion in a plane and projectiles',
    outcome: 'Follow a particle in a plane with vectors, find its speed and direction, treat the sideways and up-and-down motion of a projectile separately, and find the equation of its path.',
    topics: ['vectors-kinematics', 'projectiles', 'projectile-path'],
    terms: ['velocity-vector', 'position-vector-motion', 'projectile', 'time-of-flight', 'range-of-a-projectile', 'greatest-range', 'cartesian-equation-of-the-path'],
  },
];

/** @type {readonly { value: 1 | 2, id: string, title: string, lead: string }[]} */
export const ROUTE_GROUPS = [
  { value: 1, id: 'route-year-1', title: 'Year 1: AS, and the first year of A-level', lead: 'Two stages: motion in a straight line, then forces.' },
  { value: 2, id: 'route-year-2', title: 'Year 2: the rest of the A-level', lead: 'Three stages that carry on from Year 1.' },
];
