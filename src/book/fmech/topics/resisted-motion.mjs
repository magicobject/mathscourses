// Search words and page facts for the Motion under a variable force: resistance and terminal speed topic page
// (src/pages/courses/further-mechanics/resisted-motion.html).
export const TOPIC_EXTRAS = {
  words: ['resisted-motion', 'resistance-proportional-to-speed', 'terminal-speed'],
  aka: 'resisted motion air resistance water resistance drag resistance proportional to speed resistance proportional to speed squared kv kv squared terminal speed terminal velocity falling with air resistance parachute parachutist skydiver raindrop hailstone thrown upwards greatest height time to the top coming back down speed on return engine at constant power driving force P over v greatest speed differential equation Newton second law dv/dt v dv/dx separating the variables partial fractions logarithm exponential',
  facts: {
    buildsOn: {
      'further-kinematics': 'writing the acceleration as dv/dt or v dv/dx, choosing between them with the choosing table, and separating the variables',
      power: 'power as the driving force times the speed, so the driving force of an engine at constant power is P divided by v',
      'me:vertical-motion': 'motion under gravity alone, with the positive direction chosen up or down, which this page adds a resistance to',
      'al:integration-fractions': 'splitting a fraction into partial fractions before integrating, which an engine at constant power needs',
    },
    examBoards: 'Edexcel Further Mechanics 2 (in the A-level, not the AS), OCR A and OCR MEI (in the Mechanics major only) have this topic. MEI students form the equation of motion and check that a given solution fits it, but are not asked to solve it: lessons 1, 4 and 7 and the check by putting the solution back in (lesson 5) are what you need, and the questions that ask you to solve an equation are for the other boards. Check your own board&rsquo;s specification.',
    calculator: { use: 'natural logarithms, the exponential key and square roots' },
    accuracyNotes: 'Forces are in newtons, masses in kilograms, speeds in metres per second, distances and heights in metres, times in seconds and power in watts. Type a decimal such as 3.62, or a negative value such as -0.95.',
  },
};
