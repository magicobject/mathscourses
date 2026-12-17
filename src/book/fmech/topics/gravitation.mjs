// Search words and page facts for the Newton's law of gravitation topic page
// (src/pages/courses/further-mechanics/gravitation.html).
export const TOPIC_EXTRAS = {
  words: ['inverse-square-law', 'escape-speed', 'orbit'],
  aka: 'gravitation gravity Newton law of gravitation inverse square law one over x squared pull of a planet pull of the Earth weight far from the surface g at the surface constant k equals m g R squared planet radius distance from the centre height above the surface rocket fired straight up satellite probe speed at a distance greatest height greatest distance escape speed escape velocity square root of 2 g R work done against gravity mgh for small heights orbit circular orbit Moon Mars v dv/dx',
  facts: {
    buildsOn: {
      'work-kinetic-energy': 'the work-energy principle: work done equals the change in kinetic energy',
      'further-kinematics': 'writing the acceleration as v dv/dx when it depends on the distance, and integrating it with limits to find the speed',
      'circular-motion': 'the acceleration v squared over r towards the centre of a circle, which the orbit lesson needs',
    },
    examBoards: 'Edexcel Further Mechanics 2 (4.1, in the A-level only) is the only board with this topic: its variable-force section may use the inverse square law of gravitation, for motion along a straight line. Students of the other boards can skip this page. Lesson 7 (circular orbits) is not named by any board: it is an extension, and no mixed review or exam-style question uses it. Check your own board&rsquo;s specification. Lesson 6 gets the work done against the pull from the kinetic energy lost (the work-energy principle); writing it as an integral of the pull is beyond the specification.',
    calculator: { use: 'square roots, powers of ten and the pi key' },
    accuracyNotes: 'Distances are in metres unless a question asks for kilometres, speeds in metres per second, forces in newtons and work in joules or megajoules. Type a large number in full, such as 3450, with no spaces or commas.',
  },
};
