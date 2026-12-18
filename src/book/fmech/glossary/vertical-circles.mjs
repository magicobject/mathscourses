// Glossary entries owned by the vertical-circles topic (src/pages/courses/further-mechanics/vertical-circles.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'vertical-circle',
    term: 'Vertical circle',
    strand: 'fm-circular',
    def: 'A circle in a vertical plane, such as the path of a ball whirled on a string up and over, or a car on a loop of track. The weight has a part along the motion, so the speed is not constant: the particle slows as it rises and speeds up as it falls. The speed at a point comes from energy, and the force towards the centre from Newton&rsquo;s second law along the radius.',
    example: 'A particle on a string of radius 1 metre moving at 7 metres per second at the lowest point has a speed squared of 49 &minus; 2 &times; 9.8 &times; 2 = 9.8 at the highest point, so it moves at about 3.13 metres per second there.',
    watch: 'Do not use the speed at the lowest point everywhere on the circle. Find the speed at each point from energy first.',
    see: ['radial-direction', 'tangential-direction'],
  },
  {
    id: 'radial-direction',
    term: 'Radial direction',
    strand: 'fm-circular',
    def: 'The direction along the radius, through the centre of the circle. Newton&rsquo;s second law along the radius, towards the centre, says the forces along it add up to the mass times v squared over r.',
    example: 'At the lowest point of a vertical circle the tension points up, towards the centre, and the weight points down, away from it, so the resultant towards the centre is T &minus; mg.',
    watch: 'Only the part of each force along the radius goes into the radial equation. A weight at an angle θ from the downward vertical has a radial part mg cos θ.',
    see: ['tangential-direction', 'vertical-circle'],
  },
  {
    id: 'tangential-direction',
    term: 'Tangential direction',
    strand: 'fm-circular',
    def: 'The direction along the tangent to the circle, at a right angle to the radius: the direction the particle is moving. In a vertical circle the part of the weight along the tangent changes the speed; the tension or reaction has no part along it.',
    example: 'At 30 degrees from the downward vertical the weight has a part mg sin 30 degrees along the tangent, which slows a particle that is rising.',
    watch: 'At the lowest and highest points the weight has no part along the tangent, so the speed is not changing at that instant.',
    see: ['radial-direction'],
  },
];
