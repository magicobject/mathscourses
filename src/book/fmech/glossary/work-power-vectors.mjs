// Glossary entries owned by the work-power-vectors topic (src/pages/courses/further-mechanics/work-power-vectors.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'work-as-a-scalar-product',
    term: 'Work as a scalar product',
    strand: 'fm-energy',
    def: 'The work done by a constant force F over a displacement d is the scalar product F·d: the i-parts multiplied, the j-parts multiplied, and the two products added. The answer is a single number in joules, not a vector, and it equals the force times the distance times the cosine of the angle between them.',
    example: 'A force (2i + 5j) newtons moves a body through (3i + 1j) metres. The work done is 2 × 3 + 5 × 1 = 11 joules.',
    watch: 'The result is a number. Writing it as a number of i plus a number of j, or multiplying the sizes of the two vectors, are the two usual slips.',
    see: ['displacement-vector', 'power-as-a-scalar-product', 'work-done'],
  },
  {
    id: 'displacement-vector',
    term: 'Displacement vector',
    strand: 'fm-energy',
    def: 'The change in position of a body, written as a vector: the position vector at the end minus the position vector at the start. It points in a straight line from the start to the end, whatever path was followed.',
    example: 'A body moves from the point with position vector (2i + 7j) metres to the point with position vector (6i + 1j) metres. Its displacement is (4i − 6j) metres.',
    watch: 'The displacement is not the final position. Take the starting position away from the final position, one component at a time.',
    see: ['work-as-a-scalar-product'],
  },
  {
    id: 'power-as-a-scalar-product',
    term: 'Power as a scalar product',
    strand: 'fm-energy',
    def: 'The power of a force F acting on a body whose velocity is v at that instant is the scalar product F·v, in watts. It is positive when the force is helping the motion, negative when it is working against it, and zero when the force is at right angles to the velocity.',
    example: 'A force (3i + 2j) newtons acts on a body moving at (4i + 5j) metres per second. The power is 3 × 4 + 2 × 5 = 22 watts.',
    watch: 'A force with zero power does not change the speed of the body at that instant, but it can still change its direction.',
    see: ['work-as-a-scalar-product', 'power'],
  },
];
