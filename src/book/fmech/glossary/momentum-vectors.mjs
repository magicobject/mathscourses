// Glossary entries owned by the momentum-vectors topic (src/pages/courses/further-mechanics/momentum-vectors.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'vector-impulse',
    term: 'Vector impulse',
    strand: 'fm-momentum',
    def: 'The impulse on a particle written as a vector: its momentum after minus its momentum before, m v minus m u, found by subtracting the i parts and the j parts separately. It has the direction of the force that acted and is measured in newton seconds.',
    example: 'A 2 kilogram cart changes its velocity from (3i + 2j) to (−i + 5j) metres per second. The impulse is 2 × (−4i + 3j), which is (−8i + 6j) newton seconds.',
    watch: 'Take the momentum before away from the momentum after, never the other way round, and use the vectors, not the speeds. Two velocities with the same speed but different directions still give a non-zero impulse.',
    see: ['impulse', 'component-form'],
  },
  {
    id: 'component-form',
    term: 'Component form',
    strand: 'fm-momentum',
    def: 'A vector written as a number of i plus a number of j, where i and j are perpendicular vectors of length 1. The number in front of i is the i-component and the number in front of j is the j-component. Every equation about vectors is then two ordinary equations, one for each component.',
    example: 'The velocity (4i − 3j) metres per second has i-component 4 and j-component −3. Its speed is the square root of 4² + 3², which is 5 metres per second.',
    watch: 'The components of a vector can be negative. A negative j-component means the vector points the opposite way to j, not that its size is negative.',
    see: ['vector-impulse', 'conservation-of-momentum'],
  },
  {
    id: 'angle-turned-through',
    term: 'Angle turned through',
    strand: 'fm-momentum',
    def: 'The angle between the direction of a particle’s velocity before an event and the direction of its velocity after it. It is found by working out the direction of each velocity from the i-line and taking the difference, and it is never more than 180 degrees.',
    example: 'A puck moving at (5i + 2j) metres per second changes to (4i + 4j) metres per second. Its direction changes from 21.8 degrees to 45 degrees above the i direction, so it turns through 23.2 degrees.',
    watch: 'The angle turned through is not the direction of the impulse, and the speeds do not matter: only the two directions are used.',
    see: ['vector-impulse'],
  },
];
