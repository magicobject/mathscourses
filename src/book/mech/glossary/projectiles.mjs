// Glossary entries for the "Projectiles" topic (src/pages/courses/a-level-mechanics/projectiles.html).
// The Mechanics book has no glossary page yet, and the build refuses a glossary term before then, so GLOSSARY_ENTRIES stays
// empty and the entries wait in PLANNED_ENTRIES, in the format the glossary file describes, so that moving them across is
// the whole job. The page itself uses no {term:...} token.
export const GLOSSARY_ENTRIES = [];

export const PLANNED_ENTRIES = [
  { id: 'projectile', term: 'projectile', strand: 'me-motion', def: 'An object that is launched and then moves with nothing but gravity acting on it. In the model, air resistance is ignored.', example: 'A football in flight is modelled as a projectile.', watch: 'It is a projectile from the moment it leaves the foot, on the way up as well as on the way down.' },
  { id: 'time-of-flight', term: 'time of flight', strand: 'me-motion', def: 'The time a projectile is in the air, from the moment of launch to the moment it reaches the ground, or another stated level.', example: 'A ball launched from level ground with an up velocity of 24.5 metres per second is in the air for 5 seconds.', watch: 'For a launch from level ground it is twice the time to the highest point. For a launch from a height it is not.' },
  { id: 'range-of-a-projectile', term: 'range of a projectile', strand: 'me-motion', def: 'The horizontal distance from the launch point to the point where the projectile lands.', example: 'A ball with an across velocity of 14 metres per second and a time of flight of 5 seconds has a range of 70 metres.', watch: 'The range is a horizontal distance, never the distance along the curved path.' },
  { id: 'velocity-component', term: 'component of a velocity', strand: 'me-motion', def: 'One of the two parts a velocity is split into, along two directions at right angles. For a projectile these are the across (horizontal) part and the up (vertical) part.', example: 'A launch at 18 metres per second, 50 degrees above the horizontal, has an across part of 18 cos 50 degrees and an up part of 18 sin 50 degrees.', watch: 'The across part is next to the angle, so it uses the cosine.' },
];
