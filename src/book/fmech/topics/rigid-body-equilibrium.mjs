// Search words and page facts for the Rigid bodies in equilibrium topic page
// (src/pages/courses/further-mechanics/rigid-body-equilibrium.html).
export const TOPIC_EXTRAS = {
  words: ['rigid-body', 'limiting-equilibrium', 'hinge', 'reaction-at-a-hinge', 'couple'],
  aka: 'rigid body equilibrium three equations resolve twice take moments moments about a point perpendicular distance moment arm ladder against a wall smooth wall rough wall rough ground friction at the foot of a ladder limiting friction least coefficient of friction will it slip person climbing a ladder how far up the ladder rod on a peg smooth peg rod on rough ground string at right angles hinged rod hinge reaction at a hinge horizontal and vertical components size and direction of the reaction shelf held by a string couple moment of a couple turning effect statics',
  facts: {
    usesGravity: false,
    buildsOn: {
      'me:moments': 'the moment of a force about a point, the force times its perpendicular distance from the point, and the ladder against a smooth wall',
      'me:friction': 'the greatest friction force, the coefficient of friction times the normal reaction, and what limiting means',
      'me:resolving-forces': 'splitting a force into two parts at right angles with the sine and cosine, and resolving in two directions',
    },
    examBoards: 'AQA (ME6, A-level only), OCR A (6.04e, A-level only) and OCR MEI (Md11 to d15, in the minor, and so in the major) have this topic. It is AS content for MEI, and A-level only for AQA and OCR A. Edexcel&rsquo;s Further Mechanics options name only hanging and resting bodies, so Edexcel students meet ladders and rods in A-level Mathematics. Lessons 1 to 5 are on all three boards. Lessons 6 and 7 (hinges) are named by AQA and OCR MEI; OCR A&rsquo;s specification is not clear about hinged bodies, so OCR A students should check it. Lesson 8 (couples) is named by AQA and OCR MEI, so OCR A students can skip it. The exam questions use none of lessons 6 to 8. Check your own board&rsquo;s specification.',
    calculator: { use: 'sines, cosines, tangents and their inverses in degrees, products and quotients, and square roots' },
    accuracyNotes: 'Lengths are in metres, forces in newtons, moments in newton metres and angles in degrees. Every weight on this page is given in newtons, so no value of g is needed. Type a decimal with a point, as in 0.65. Where a question gives no accuracy, the answer is exact. Where it asks for 3 significant figures, keep the unrounded values of the forces and the trigonometric ratios on the calculator until the last step.',
  },
};
