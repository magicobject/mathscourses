// Search words and page facts for the Centre of mass of solids topic page
// (src/pages/courses/further-mechanics/centre-of-mass-solids.html).
export const TOPIC_EXTRAS = {
  words: ['solid-of-revolution', 'disc', 'frustum', 'density'],
  aka: 'centre of mass of a solid solid of revolution rotated about the x-axis discs thin disc delta x volume of revolution pi y squared dx x bar integral of x y squared dx cone three quarters from the vertex one quarter of the height from the base hemisphere three eighths of the radius from the plane face cylinder composite solid toy cone on a hemisphere cylinder with a cone on top hemisphere scooped out hole drilled frustum cone minus a cone different densities hollow hemispherical shell conical shell standard results non-uniform rod variable density mass per metre rod denser at one end upper limit from x bar ratio of heights centre of mass on the common face',
  facts: {
    usesGravity: false,
    buildsOn: {
      'centre-of-mass-integration': 'the centre of mass of a lamina by thin strips, where each strip is a particle and integration adds up the moments, which this page does with thin discs',
      'fp:volumes-of-revolution': 'the volume of a solid of revolution as the integral of pi y squared, from thin discs, which is the denominator of every integral on this page',
    },
    examBoards: 'AQA (ME4, A-level only), Edexcel Further Mechanics 2 (3.1, A-level only), OCR A (6.04, A-level only) and OCR MEI (in the major only, MG6 to G10) all have this topic. It is not in Edexcel&rsquo;s AS Further Mechanics 2, and MEI has it in the major only. AQA rotates regions about the x-axis only; MEI may also rotate a region about the y-axis, which this page does not cover (the roles of x and y swap, so check your specification). Lessons 1 to 7 are on every board that has the topic. Lesson 8 (a rod whose density changes along it) is named by Edexcel only, and MEI excludes it, so students of the other boards can skip it. Check your own board&rsquo;s specification.',
    calculator: { use: 'powers and square roots, the pi key, and the natural logarithm key (ln)' },
    accuracyNotes: 'Lengths are in metres or centimetres, as each question says, volumes in cubic metres or cubic centimetres, and masses in kilograms. Type a decimal with a point, as in 0.35. Where a question asks for a volume as a multiple of pi, type only the number in front of pi. Where a question gives no accuracy, the answer is exact. Where it asks for 3 significant figures, keep the unrounded volumes and moments on the calculator until the last step.',
  },
};
