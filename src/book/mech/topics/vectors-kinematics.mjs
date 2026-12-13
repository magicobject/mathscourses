// Search words for the "Kinematics with vectors" topic page (src/pages/courses/a-level-mechanics/vectors-kinematics.html).
export const TOPIC_EXTRAS = {
  words: ['velocity-vector', 'position-vector-motion'],
  aka: 'kinematics with vectors motion in a plane two dimensions i and j notation column vectors position vector velocity vector acceleration vector speed and direction magnitude of velocity constant acceleration with vectors v = u + at s = ut + half at squared differentiate position vector component by component integrate acceleration vector constant of integration vector force and acceleration F = ma with vectors resultant force direction of acceleration equation of the path cartesian equation of a path eliminate t',
  facts: {
    buildsOn: {
      'suvat': 'the formulae {m:v=u+at} and {m:s=ut+frac(1, 2)a t^2} for motion in a straight line',
      'kinematics-calculus': 'differentiating and integrating with respect to time',
      'newton-second': '<b>F</b> = {m:m}<b>a</b> for the resultant force on a particle and its acceleration',
      'al:vectors-2d': 'adding vectors, multiplying a vector by a number, magnitude and direction',
    },
    examBoards: 'Motion in a plane with vectors, and force and acceleration as vectors, are part of the A-level Mathematics content set by the Department for Education, so every board covers them. Lesson 5, the equation of a path, is an extra that some boards ask for. Check your own board&rsquo;s specification for its exact wording.',
    calculator: { byHand: true },
    accuracyNotes: 'In the questions, type a vector as a pair with the across number first, like (3, -2), or in i, j notation when the question says so, like 3i-2j.',
  },
};
