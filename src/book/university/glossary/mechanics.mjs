// The words of Mechanics (src/pages/university/mechanics.html). Free fall is in the A-level Mechanics glossary, for motion
// in a straight line; it is here because at university it covers any motion under gravity alone, orbits included.
export const GLOSSARY_ENTRIES = [
  {
    id: 'equation-of-motion', term: 'Equation of motion',
    def: 'Newton\'s second law written as a differential equation: mass times the second derivative of position equals the total force. Its solutions are the motions that can really happen.',
    example: 'A mass {m:m} on a spring, at distance {m:x} from its rest position, is pulled back with a force {m:kx}. Its equation of motion is {m:m frac(d^2x, dt^2)=-kx}.',
    watch: 'At school the &ldquo;equations of motion&rdquo; are often the suvat formulas. Those are solutions, for constant acceleration only. Here it is the differential equation itself.',
    see: ['initial-conditions', 'free-fall'], aka: ['Newton\'s second law', 'F = ma', 'dynamics'],
  },
  {
    id: 'initial-conditions', term: 'Initial conditions',
    def: 'The position and velocity at the start. An equation of motion has many solutions, and in ordinary problems the initial conditions pick out one of them.',
    example: 'With {m:frac(d^2y, dt^2)=-10}, starting at height 20 with an upward speed of 5, the motion is {m:y=20+5t-5t^2}.',
    watch: 'You need both. Two balls at the same point with different velocities will follow different paths under the same force.',
    see: ['equation-of-motion'], aka: ['starting conditions'],
  },
  {
    id: 'free-fall', term: 'Free fall',
    def: 'Motion in which gravity is the only force acting.',
    example: 'A ball thrown upwards is in free fall from the moment it leaves your hand, on the way up as well as on the way down, if the air is ignored.',
    watch: 'It does not have to be downwards. The Moon is in free fall, and so is a satellite in orbit.',
    see: ['equation-of-motion', 'frame-of-reference'], aka: ['weightless', 'orbit', 'falling'],
  },
  {
    id: 'frame-of-reference', term: 'Frame of reference',
    def: 'The viewpoint from which positions and times are measured: a set of axes, which may itself be moving. An inertial frame is one in which an object with no force on it keeps a constant velocity.',
    example: 'A cup on the table of a steadily moving train is at rest in the frame of the train, and moving in the frame of the track.',
    watch: 'Newton&rsquo;s second law, as it is usually written, holds in inertial frames. On a roundabout you seem to be thrown outwards, because your frame is turning.',
    see: ['equation-of-motion'], aka: ['inertial frame', 'relative motion', 'centrifugal force'],
  },
  {
    id: 'conserved', term: 'Conserved',
    def: 'Of a quantity: staying constant throughout the motion. Its derivative with respect to time is zero.',
    example: 'A ball falls without air resistance, with speed {m:v} at height {m:h}. The energy {m:frac(1,2)m v^2+m g h} is conserved: as {m:h} goes down, {m:v} goes up to match.',
    watch: 'To conserve energy in daily life means to use less of it. In mechanics nobody is being careful: a conserved quantity cannot change, whatever you would like.',
    see: ['angular-momentum', 'equation-of-motion'], aka: ['conservation law', 'constant of the motion', 'invariant'],
  },
  {
    id: 'angular-momentum', term: 'Angular momentum',
    def: 'A measure of how much an object is going round a chosen point. For motion in a plane it is the mass, times the distance from the point, times the part of the velocity at right angles to the line joining them.',
    example: 'A mass of 2 kg moves at 3 metres per second round a circle of radius 5 metres. Its angular momentum about the centre has size {m:2*5*3=30}, in kilogram metres squared per second.',
    watch: 'It depends on the point you choose. An object moving in a straight line has angular momentum about any point that is not on the line.',
    see: ['conserved', 'central-force'], aka: ['moment of momentum', 'spin'],
  },
  {
    id: 'central-force', term: 'Central force',
    def: 'A force that always points directly towards, or directly away from, one fixed point.',
    example: 'The pull of the Sun on a planet is a central force, if the Sun is treated as fixed. Angular momentum about the centre is then conserved, so the planet speeds up when it comes closer.',
    watch: 'Central here does not mean main or most important. It says where the force points.',
    see: ['angular-momentum', 'inverse-square-law'],
  },
  {
    id: 'inverse-square-law', term: 'Inverse square law',
    def: 'A rule in which a quantity is divided by the square of the distance: at twice the distance it is a quarter as strong.',
    example: 'Gravity from a planet follows one. At 3 times the distance from the centre, the pull is {m:frac(1,9)} of what it was.',
    watch: 'For gravity the distance is measured from the centre of the planet, not from the ground.',
    see: ['central-force'], aka: ['Newton\'s law of gravitation', 'gravity'],
  },
  {
    id: 'focus', term: 'Focus (plural: foci)',
    def: 'One of two special points inside an ellipse. For every point on the ellipse, the distances to the two foci have the same total.',
    example: 'Pin the ends of a loose string to a board and pull it tight with a pencil. The pencil draws an ellipse, with the pins at the foci.',
    watch: 'It is not the centre, unless the ellipse is a circle. A planet goes round a focus, so its distance from the Sun changes during the year.',
    see: ['inverse-square-law'], aka: ['foci', 'ellipse', 'Kepler'],
  },
  {
    id: 'rigid-body', term: 'Rigid body',
    def: 'An idealised object in which the distance between any two of its points never changes, however it moves or turns.',
    example: 'A spinning top is usually modelled as a rigid body. A jelly is not, because it wobbles.',
    watch: 'No real object is perfectly rigid. It is an assumption, made because bending is often too small to matter.',
    see: ['angular-momentum'],
  },
];
