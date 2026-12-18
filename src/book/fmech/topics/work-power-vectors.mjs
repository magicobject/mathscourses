// Search words and page facts for the Work and power with vectors topic page
// (src/pages/courses/further-mechanics/work-power-vectors.html).
export const TOPIC_EXTRAS = {
  words: ['work-as-a-scalar-product', 'displacement-vector', 'power-as-a-scalar-product'],
  aka: 'work and power with vectors scalar product dot product F dot d force dot displacement F dot v force dot velocity i and j components work done by a constant force vector work done by the resultant several forces kinetic energy from a velocity vector half m v dot v speed from components power at an instant velocity as a function of time force at right angles to the velocity no work zero power perpendicular force tension circular motion missing component of a force work done given find k displacement is final position minus starting position joules watts',
  facts: {
    buildsOn: {
      'work-kinetic-energy': 'work done by a force along or at an angle to the motion, kinetic energy and the work-energy principle, which this page writes with vectors',
      power: 'power as work done per second and as a driving force times speed, which this page writes for a force and a velocity that are vectors',
      'momentum-vectors': 'vectors in <b>i</b> and <b>j</b> form, the magnitude of a vector and subtracting vectors one component at a time',
      'fp:scalar-product': 'the scalar product of two vectors, found by multiplying the matching components and adding, which this page uses as work and as power',
    },
    examBoards: 'OCR A only: it is A-level content (the specification lists work as a scalar product, kinetic energy as half m times the scalar product of the velocity with itself, and power as a scalar product), and it is not part of the AS course. Check your own board&rsquo;s specification: if the scalar product of a force and a displacement is not listed, you can leave this page out.',
    calculator: { use: 'products, squares, square roots and inverse cosines, with the calculator in degrees for the angles' },
    accuracyNotes: 'Work and energy are in joules, power is in watts, forces in newtons, displacements in metres, velocities in metres per second and masses in kilograms. Each answer is one number. Type a negative answer with a minus sign, as in -4.6.',
    usesGravity: false,
  },
};
