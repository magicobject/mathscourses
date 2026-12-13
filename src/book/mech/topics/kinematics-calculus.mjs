// Search words for the "Variable acceleration" topic page (src/pages/courses/a-level-mechanics/kinematics-calculus.html).
export const TOPIC_EXTRAS = {
  words: ['variable-acceleration', 'constant-of-integration', 'instantaneously-at-rest'],
  aka: 'variable acceleration calculus in kinematics differentiate displacement to get velocity differentiate velocity to get acceleration integrate acceleration to get velocity integrate velocity to get displacement ds/dt dv/dt d2s/dt2 constant of integration initial conditions at rest instantaneously at rest displacement between two times definite integral distance travelled turning point acceleration depends on time when suvat does not apply',
  facts: {
    buildsOn: {
      'suvat': 'the letters {m:s}, {m:u}, {m:v}, {m:a} and {m:t} and the constant-acceleration formulae',
      'al:differentiation-basics': 'the derivative of a power of {m:t}',
      'al:definite-integrals': 'integrating powers and for upper minus lower',
    },
    usesGravity: false,
    examBoards: 'Calculus in kinematics, for motion in a straight line, is part of the A-level Mathematics content set by the Department for Education, so every board covers it. AQA&rsquo;s list of formulae to know includes {m:v=frac(dr, dt)}, {m:a=frac(dv, dt)}, and finding {m:r} and {m:v} by integration (AQA writes {m:r} for displacement). Check your own board&rsquo;s specification for its exact wording.',
    calculator: { byHand: true },
    accuracyNotes: 'Type a negative answer with a minus sign, as in -4. Every answer on this page is a whole number or a short decimal, and is exact.',
  },
};
