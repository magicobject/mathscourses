// Search words and page facts for the Centre of mass of laminas topic page
// (src/pages/courses/further-mechanics/centre-of-mass-laminas.html).
export const TOPIC_EXTRAS = {
  words: ['lamina', 'composite-body', 'median', 'framework'],
  aka: 'centre of mass of a lamina flat shape uniform lamina symmetry line of symmetry rectangle triangle median sector semicircle quarter circle composite lamina built-up shape L-shape T-shape trapezium hole cut out negative mass folded lamina added particle wire framework wire triangle arc area ratio table of areas and moments centre of gravity G x bar y bar standard results formulae booklet',
  facts: {
    usesGravity: false,
    buildsOn: {
      'centre-of-mass-particles': 'the centre of mass of a set of particles from the sum of the moments divided by the total mass, which is how each piece of a built-up shape is used here',
      'al:radians': 'angles in radians, which the sector and semicircle results need, and the area of a sector',
    },
    examBoards: 'AQA (ME1, A-level only), Edexcel Further Mechanics 2 (AS and A-level), OCR A (6.04, A-level only) and OCR MEI (in the minor, and so in the major) all have this topic. It is AS content for Edexcel&rsquo;s AS Further Mechanics 2 and for MEI, and A-level only for AQA and OCR A. The AQA, Edexcel and OCR A formulae booklets print the triangle, sector and arc results. MEI&rsquo;s booklet prints none: MEI expects the rod, rectangle and triangle to be known and gives any other part in the question. Lessons 1 to 5 are on every board. Lesson 6 (wire frameworks) is named by Edexcel only, so students of the other boards can skip it. Check your own board&rsquo;s specification.',
    calculator: { use: 'products, sums and quotients, the pi key, sines of angles in radians, and square roots' },
    accuracyNotes: 'Lengths and coordinates are in metres, areas in square metres and masses in kilograms. Type a negative coordinate with a minus sign, as in -0.375. Where a question gives no accuracy, the answer is exact. Where it asks for 3 significant figures, keep the unrounded values of the areas and the centres on the calculator until the last step.',
  },
};
