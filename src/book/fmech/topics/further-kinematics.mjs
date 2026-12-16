// Search words and page facts for the Acceleration that depends on velocity or displacement topic page
// (src/pages/courses/further-mechanics/further-kinematics.html).
export const TOPIC_EXTRAS = {
  words: ['acceleration-of-displacement', 'acceleration-of-velocity', 'separating-variables'],
  aka: 'variable acceleration further kinematics dv/dt v dv/dx chain rule acceleration in terms of displacement acceleration in terms of velocity a of x a of v half v squared separating the variables separable differential equation exponential decay speed halves limiting speed resistance proportional to speed proportional to speed squared distance to stop time to stop initial conditions constant of integration limits velocity to displacement',
  facts: {
    buildsOn: {
      'me:kinematics-calculus': 'acceleration as the rate of change of velocity, and finding velocity and displacement from an acceleration given in terms of time',
      'al:differentiation-rules': 'the chain rule, which turns the rate of change with time into a rate of change with distance',
      'al:differential-equations': 'separating the variables in a differential equation, and using a starting value to find the constant',
      'al:integration-standard': 'the integrals of 1 over x, which gives a natural logarithm, and of the exponential function',
    },
    examBoards: 'Edexcel Further Mechanics 2, OCR A and OCR MEI (in the Mechanics major only) have this topic. Edexcel&rsquo;s AS Further Mechanics 2 has acceleration given in terms of time or velocity only, found with dv/dt, and no v dv/dx. In lessons 3 and 8, the mixed review and the exam questions, leave out anything that uses v dv/dx: exam questions 2(a) and 3(a) are the ones for you. OCR MEI students form the equation (including v dv/dx) and check a given solution; solving it is for the other boards. Check your own board&rsquo;s specification.',
    calculator: { use: 'natural logarithms, the exponential key and square roots' },
    accuracyNotes: 'Speeds are in metres per second, distances in metres, times in seconds and accelerations in metres per second squared. Give an answer that is not exact to 3 significant figures, and keep the unrounded value on the calculator until the last step. Type a decimal such as 4.27, or a negative value such as -1.5.',
    usesGravity: false,
  },
};
