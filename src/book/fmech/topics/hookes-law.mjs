// Search words and page facts for the Hooke's law topic page (src/pages/courses/further-mechanics/hookes-law.html).
export const TOPIC_EXTRAS = {
  words: ['natural-length', 'extension', 'compression', 'modulus-of-elasticity', 'stiffness', 'hookes-law', 'elastic-limit'],
  aka: 'hookes law hooke elastic string spring natural length extension compression thrust tension modulus of elasticity lambda stiffness spring constant k T equals lambda x over l T equals k x proportional stretch stretched length slack string hanging particle equilibrium two strings smooth slope released from rest initial acceleration elastic limit centimetres to metres',
  facts: {
    buildsOn: {
      'me:forces-equilibrium': 'forces in equilibrium, where the tension in a string balances the other forces on a particle at rest',
      'me:resolving-forces': 'resolving a force along a slope, which a string on a slope has to balance',
      'me:newton-second': 'Newton&rsquo;s second law, which gives the acceleration of a particle at the instant it is released',
    },
    examBoards: 'AQA, Edexcel Further Mechanics 1, OCR A and OCR MEI (in the Mechanics major only) all have Hooke&rsquo;s law. It is AS content for AQA only (MC4); for Edexcel and OCR A it is A-level only. AQA and MEI use both forms of the law, with the modulus λ and the stiffness k; OCR A uses the modulus λ. Edexcel&rsquo;s specification gives no formula, so check which letters your own papers use: a question always says what its letters mean. The slope part of lesson 6 and the questions marked &ldquo;on a slope&rdquo; resolve a weight along a slope, so leave them out if your course does not need resolving. Check your own board&rsquo;s specification.',
    calculator: { use: 'products, quotients and the sine of an angle, with lengths changed from centimetres to metres' },
    accuracyNotes: 'Lengths and extensions are in metres, forces in newtons, the modulus in newtons, the stiffness in newtons per metre and masses in kilograms. Change centimetres to metres before using a length in a formula. Where an extension or a length comes out as a decimal, keep it unrounded until the last step.',
  },
};
