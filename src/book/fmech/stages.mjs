// The route through the Further Mechanics course: eleven stages in four parts (three, five, two and one), for the "The route"
// section of the course home page (scripts/build-fmech.mjs, {route}). Pinned by test-unit/fmech-stages.test.mjs.
//
// The checks (scripts/book-route.mjs, checkStages) run in the build and in the test: every topic is in exactly one stage of its
// own part, prerequisites are never later, every word is a glossary term. This file holds only what the topic graph cannot say:
// which stage a topic belongs to, what the student can do at the end of the stage, and a few glossary words to show. Titles,
// parts and live status come from topics.mjs and the words from glossary.mjs. Topics within a stage are in teaching order.
// An outcome says only what the stage's topics teach (docs/further-mechanics-syllabus.md): no exam-board or grade claims.

/** @typedef {{ id: string, group: 1 | 2 | 3 | 4, title: string, outcome: string, topics: readonly string[], terms: readonly string[] }} Stage */

/** @type {readonly Stage[]} */
export const STAGES = [
  {
    id: 'work-energy-power', group: 1, title: 'Work, energy and power',
    outcome: 'Find the work done by a force, use it to find speeds, follow energy from one form to another, and relate power to force and speed.',
    topics: ['work-kinetic-energy', 'conservation-of-energy', 'power'],
    terms: ['work-done', 'kinetic-energy', 'work-energy-principle', 'gravitational-potential-energy', 'mechanical-energy', 'power', 'watt'],
  },
  {
    id: 'momentum-collisions', group: 1, title: 'Momentum and collisions',
    outcome: 'Use momentum and impulse in a straight line, work out speeds after a collision, use the coefficient of restitution, and follow a chain of collisions.',
    topics: ['momentum-impulse', 'conservation-of-momentum', 'restitution', 'successive-collisions'],
    terms: ['momentum', 'impulse', 'conservation-of-momentum', 'coalesce', 'direct-impact', 'coefficient-of-restitution', 'perfectly-elastic'],
  },
  {
    id: 'steady-circles', group: 1, title: 'Steady circles and checking formulas',
    outcome: 'Find the force that keeps a particle moving in a circle at steady speed, work out the speed, or the angle of a conical pendulum or banked track, for a horizontal circle, and check a formula by its dimensions.',
    topics: ['circular-motion', 'horizontal-circles', 'dimensional-analysis'],
    terms: ['angular-speed', 'period-of-revolution', 'centripetal', 'conical-pendulum', 'banked-track', 'dimension', 'dimensional-analysis'],
  },
  {
    id: 'elastic-strings', group: 2, title: 'Elastic strings and springs',
    outcome: 'Find the tension in an elastic string or spring from its extension, and use the energy stored in it to find speeds and extensions.',
    topics: ['hookes-law', 'elastic-energy'],
    terms: ['natural-length', 'extension', 'modulus-of-elasticity', 'hookes-law', 'stiffness', 'elastic-potential-energy', 'elastic-limit'],
  },
  {
    id: 'oblique-collisions', group: 2, title: 'Collisions in two dimensions',
    outcome: 'Use momentum and impulse in two dimensions, and find the speeds and directions after an oblique impact with a smooth surface or with another smooth sphere.',
    topics: ['momentum-vectors', 'oblique-impact-surface', 'oblique-impact-spheres'],
    terms: ['vector-impulse', 'angle-turned-through', 'oblique-impact', 'angle-of-rebound', 'line-of-centres', 'angle-of-deflection'],
  },
  {
    id: 'vertical-circles', group: 2, title: 'Circles in a vertical plane',
    outcome: 'Find the tension at a point on a vertical circle, and decide whether a particle completes the circle or where it leaves it.',
    topics: ['vertical-circles', 'leaving-the-circle'],
    terms: ['vertical-circle', 'complete-circle', 'slack', 'critical-speed', 'leaves-the-surface'],
  },
  {
    id: 'variable-forces', group: 2, title: 'Forces that change',
    outcome: 'Find work and impulse from a force that changes, solve motion where the acceleration depends on velocity or displacement, and find the terminal speed under resistance.',
    topics: ['variable-force-work', 'further-kinematics', 'resisted-motion'],
    terms: ['variable-force', 'work-done-by-a-variable-force', 'impulse-of-a-variable-force', 'separating-variables', 'resisted-motion', 'terminal-speed'],
  },
  {
    id: 'oscillations', group: 2, title: 'Simple harmonic motion',
    outcome: 'Recognise simple harmonic motion, find the motion from its equation and the equation from the motion, and use it for springs, strings and the simple pendulum at small angles.',
    topics: ['simple-harmonic-motion', 'oscillating-springs'],
    terms: ['simple-harmonic-motion', 'amplitude', 'period-of-oscillation', 'angular-frequency', 'equilibrium-position', 'simple-pendulum'],
  },
  {
    id: 'centres-of-mass', group: 3, title: 'Finding centres of mass',
    outcome: 'Find the centre of mass of particles and of flat shapes built from simple pieces, and by integration the centre of mass of laminas and solids.',
    topics: ['centre-of-mass-particles', 'centre-of-mass-laminas', 'centre-of-mass-integration', 'centre-of-mass-solids'],
    terms: ['centre-of-mass', 'moment-of-a-mass', 'lamina', 'composite-body', 'centroid', 'solid-of-revolution'],
  },
  {
    id: 'bodies-at-rest', group: 3, title: 'Bodies at rest',
    outcome: 'Find how a body hangs from its centre of mass, the angle at which it topples or slides, and the forces that hold a rigid body in equilibrium.',
    topics: ['suspended-bodies', 'toppling-sliding', 'rigid-body-equilibrium'],
    terms: ['freely-suspended', 'line-of-action', 'toppling', 'on-the-point-of-sliding', 'rigid-body', 'limiting-equilibrium', 'couple'],
  },
  {
    id: 'gravitation-vectors', group: 4, title: 'Gravitation, and work with vectors',
    outcome: 'Use Newton\u2019s law of gravitation to find speeds, including the speed needed to escape a planet, and find work and power from vectors.',
    topics: ['gravitation', 'work-power-vectors'],
    terms: ['inverse-square-law', 'escape-speed', 'orbit', 'work-as-a-scalar-product', 'power-as-a-scalar-product'],
  },
];

/** @typedef {{ value: number, id: string, title: string, lead: string }} RouteGroup */

/** @type {readonly RouteGroup[]} */
export const ROUTE_GROUPS = [
  { value: 1, id: 'route-part-1', title: 'Part 1: momentum, energy and steady circles', lead: 'The core of the course. It builds on A-level Mechanics: work and energy, momentum and collisions, and motion in a circle at steady speed.' },
  { value: 2, id: 'route-part-2', title: 'Part 2: elastic strings, variable forces, harder collisions and circles', lead: 'These stages extend Part 1: springs and strings that stretch, collisions that are not head-on, circles in a vertical plane, forces that change as a body moves, and oscillations.' },
  { value: 3, id: 'route-part-3', title: 'Part 3: centres of mass and rigid bodies', lead: 'Where the weight of a body acts, and how that decides whether it hangs, stands, topples or slides, and the forces that hold a rigid body still.' },
  { value: 4, id: 'route-part-4', title: 'Part 4: topics for one or two boards', lead: 'A small set of topics that only some exam boards need. The boards page says which.' },
];
