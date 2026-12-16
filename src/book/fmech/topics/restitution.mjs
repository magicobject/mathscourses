// Search words and page facts for the Newton's law of restitution topic page
// (src/pages/courses/further-mechanics/restitution.html).
export const TOPIC_EXTRAS = {
  words: ['direct-impact', 'speed-of-approach', 'speed-of-separation', 'coefficient-of-restitution', 'perfectly-elastic', 'inelastic'],
  aka: 'newton law of restitution coefficient of restitution e bounce bouncy rebound wall floor dropped ball rebound height speed of approach speed of separation relative speed direct impact direct collision head on same direction two equations simultaneous momentum and restitution perfectly elastic perfectly inelastic e equals 1 e equals 0 kinetic energy lost energy loss impulse condition on e reverse direction brought to rest ratio of masses equal masses',
  facts: {
    buildsOn: {
      'conservation-of-momentum': 'conservation of momentum in a direct collision, which gives the first of the two equations every collision on this page needs',
      'work-kinetic-energy': 'kinetic energy, half the mass times the speed squared, which measures the energy a collision loses',
      'al:simultaneous': 'solving two simultaneous linear equations, which is how the two velocities after a collision are found',
    },
    examBoards: 'Every board: AQA, Edexcel Further Mechanics 1, OCR A and OCR MEI (it is in the minor, and so in the major). It is AS content for all four. All seven lessons are on every board. OCR A says it does not set collisions with e greater than 1; no collision on this page has e greater than 1. Check your own board&rsquo;s specification.',
    calculator: { use: 'products, quotients, squares and, where g is used, square roots' },
    accuracyNotes: 'Speeds are in metres per second, masses in kilograms, impulses in newton seconds and kinetic energy in joules. The coefficient of restitution has no unit. Type a negative answer with a minus sign, as in -4.7, and a letter answer as in 3u(1-e)/4.',
  },
};
