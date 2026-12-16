// Search words and page facts for the Centre of mass of a lamina by integration topic page
// (src/pages/courses/further-mechanics/centre-of-mass-integration.html).
export const TOPIC_EXTRAS = {
  words: ['strip', 'moment-of-a-strip', 'centroid'],
  aka: 'centre of mass by integration centroid of a region area under a curve strip method thin strips vertical strip width delta x mass of a strip rho mass per unit area moment of a strip x bar y bar integral of x y dx integral of half y squared region between two curves upper curve lower curve symmetry quarter circle semicircle triangle one third rule where the standard results come from sector result upper limit from x bar constant from y bar sine curve hanging lamina',
  facts: {
    usesGravity: false,
    buildsOn: {
      'centre-of-mass-laminas': 'the centre of mass of a built-up lamina from a table of pieces, each a particle at its own centre, which is the method this page uses with very thin pieces',
      'al:definite-integrals': 'definite integrals and the area under a curve, which give the area of a region and the sums of the strips&rsquo; moments',
      'al:area-between-curves': 'the area between two curves as the integral of the upper curve minus the lower one, and integration as the limit of a sum of strips',
      'al:integration-standard': 'integrating powers, sines and cosines, the reverse chain rule and the square of a sine, which the integrals on this page need',
    },
    examBoards: 'AQA (ME3, A-level only), Edexcel Further Mechanics 2 (3.1, A-level only), OCR A (6.04, A-level only) and OCR MEI (in the major only, MG6 to G10) all have this topic. It is not in Edexcel&rsquo;s AS Further Mechanics 2, and MEI has it in the major only. All seven lessons are on every board that has the topic. Check your own board&rsquo;s specification.',
    calculator: { use: 'powers, square roots, the pi key, the exponential key (e to the power x), and the inverse tangent key for angles in degrees' },
    accuracyNotes: 'Lengths and coordinates are in metres, areas in square metres, masses in kilograms and angles in degrees. Type a decimal with a point, as in 0.45. Where a question gives no accuracy, the answer is exact. Where it asks for 3 significant figures, keep the unrounded values of the area and the integrals on the calculator until the last step.',
  },
};
