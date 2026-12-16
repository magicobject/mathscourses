// Search words and page facts for the Simple harmonic motion topic page
// (src/pages/courses/further-mechanics/simple-harmonic-motion.html).
export const TOPIC_EXTRAS = {
  words: ['simple-harmonic-motion', 'amplitude', 'centre-of-oscillation', 'period-of-oscillation', 'frequency', 'angular-frequency'],
  aka: 'simple harmonic motion SHM oscillation oscillating back and forth vibration centre of oscillation amplitude angular frequency omega period frequency oscillations per second hertz defining equation acceleration proportional to displacement towards the centre minus omega squared x a sin omega t a cos omega t sine or cosine reference circle shadow of circular motion v squared equals omega squared a squared minus x squared greatest speed a omega greatest acceleration a omega squared time between two positions radians tide harbour piston pendulum',
  facts: {
    buildsOn: {
      'further-kinematics': 'writing the acceleration as v dv/dx and integrating it to find the speed in terms of the displacement',
      'circular-motion': 'angular speed in radians per second, and the acceleration r&omega;&sup2; towards the centre of a circle',
      'al:differentiation-standard': 'differentiating sin kt and cos kt, which checks the formulas for the displacement',
      'al:trig-graphs': 'the graphs of sine and cosine, their period, and solving a trigonometric equation in radians',
    },
    examBoards: 'Edexcel Further Mechanics 2 (A-level only) and OCR MEI (in the Mechanics major only) have this topic. Other boards teach simple harmonic motion in their compulsory Further Pure content, so their students can use this page for practice. Edexcel writes the amplitude as a, as this page does; OCR MEI writes A. Check your own board&rsquo;s specification.',
    calculator: { use: 'sines, cosines and their inverses in radians, square roots, and the pi key' },
    accuracyNotes: 'Displacements are in metres, times in seconds, speeds in metres per second and angular frequencies in radians per second. Put your calculator in radians for every sine and cosine on this page. Give an answer that is not exact to 3 significant figures, and keep the unrounded value on the calculator until the last step. Type a decimal such as 2.71.',
    usesGravity: false,
  },
};
