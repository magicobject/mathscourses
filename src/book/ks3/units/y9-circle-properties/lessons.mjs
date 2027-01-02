// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Just touching',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Put two coins flat on a sheet of paper, with a gap between them. How many different straight lines can you draw that just touch the edge of both coins, without going under either?',
      options: ['2', '3', '4'],
      payoff: '4. Two run along the outside, like a belt round two wheels. The other two cross over in the gap between the coins. Each line is a tangent to both circles, and it meets a radius at 90° at each place it touches.',
    },
    activity: {
      title: 'back to back',
      kit: 'compasses and a ruler each',
      steps: [
        'Sit back to back. One of you draws a circle with its centre O, then adds a chord, a radius and a tangent, in any places.',
        'Describe your drawing in words only. Your partner draws what they hear.',
        'Compare the two. Which words were missing? Swap, and try for a closer match.',
      ],
      listen: 'exact words win: "a chord that does not go through O", or "a tangent where that radius meets the circle". The tangent and the radius at that point must make a right angle in both drawings.',
    },
    routes: {
      build: [
        { q: 'PT is a tangent at P, so angle OPT is 90°. Angle T is 24°. Work out 180 − 90 − 24 for angle O.', a: '66°' },
        { q: 'A radius is 4.5 cm. Work out 2 × 4.5 for the longest chord.', a: '9 cm' },
        { q: 'A tangent touches a circle once. A line meets one at two points. Is it a tangent?', a: 'No' },
      ],
      use: [
        { q: 'PT is a tangent at P and O is the centre. Angle POT is 57°. Find angle OTP.', a: '33°' },
        { q: 'The longest chord of a circle is 23 cm. How long is its radius?', a: '11.5 cm' },
        { q: 'PT is a tangent at P. Triangle OPT is isosceles. Find angles O and T.', a: '45° each' },
      ],
      stretch: [
        { q: 'PT is a tangent at P. Angle O is 20° more than angle T. Find both.', a: 'O is 55° and T is 35°' },
        { q: 'TP and TQ are tangents at P and Q. Angle POQ is 130°. Find angle PTQ.', a: '50°: OPTQ has four sides' },
        { q: 'You draw a tangent at each end of a diameter. Where do the two tangents meet?', a: 'Nowhere: they are parallel' },
      ],
    },
    notes: 'The slip to expect is missing the 90°. It is often not written in, so mark it on the sketch before doing anything else. Check that the other two angles of the triangle add up to 90°. Arc, sector and segment are GCSE words: nice to know, not needed yet.',
  },
  {
    title: 'Fold the circle',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Draw a quarter of a circle with a radius of 10 cm. Fit a rectangle inside, with one corner at the centre and the opposite corner on the curve. How long is the diagonal between its other two corners?',
      options: ['Exactly 10 cm', 'Less than 10 cm', 'You need to know more'],
      payoff: 'Exactly 10 cm. The two diagonals of a rectangle are equal. The other diagonal goes from the centre to the curve, so it is a radius: 10 cm. It works for every rectangle that fits.',
    },
    activity: {
      title: 'fold A onto B',
      kit: 'compasses, scissors, a ruler and a protractor for each pair',
      steps: [
        'Draw a circle and mark its centre O. Cut it out. Mark points A and B on its edge, then draw triangle OAB.',
        'Measure only the angle at A. Say what the other two angles must be, then check.',
        'Fold the circle so that A lands on B. What does the crease do to the chord? Where else does it go?',
      ],
      listen: 'the crease goes through O, whichever points you choose. It meets AB at a right angle and cuts it in half. The angles at A and B are equal, because OA and OB are both radii. If A is 34°, then B is 34° and O is 112°.',
    },
    routes: {
      build: [
        { q: 'OM meets chord AB at 90°. AB is 19 cm. Work out 19 ÷ 2 for AM.', a: '9.5 cm' },
        { q: 'OA and OB are radii. Angle AOB is 96°, which leaves 84°. Halve it for angle OAB.', a: '42°' },
        { q: 'M is the midpoint of chord AB, so angle OMA is 90°. Angle OAM is 33°. Find angle AOM.', a: '57°' },
      ],
      use: [
        { q: 'OM meets chord AB at 90°. AM is 8.2 cm. Find AB.', a: '16.4 cm' },
        { q: 'A and B are on a circle, centre O. Angle AOB is 136°. Find angle OAB.', a: '22°' },
        { q: 'A and B are on a circle, centre O. Angle OAB is 41°. Find angle AOB.', a: '98°' },
      ],
      stretch: [
        { q: 'Chord AB is the same length as the radius. Find angle AOB.', a: '60°: OAB is equilateral' },
        { q: 'Angle AOB is 12° more than angle OAB. Find all three angles of triangle OAB.', a: '68°, 56° and 56°' },
        { q: 'A, B, C are in order on a circle. Angle AOB is 70° and BOC is 50°. Find angle ABC.', a: '120°: 55° + 65°' },
      ],
    },
    notes: 'The slip to expect is halving the wrong thing, such as 180 in place of what is left. Ask "which two sides are radii?" and mark them equal. The equal angles are at the ends of the chord, never at O, unless all three are 60°.',
  },
  {
    title: 'Mixed practice: round the hoop',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'Slide a straight stick round the inside of a hoop, with both of its ends touching the hoop all the way. A pen is fixed to the midpoint of the stick. What shape does the pen draw?',
      options: ['A smaller circle', 'A square with round corners', 'A flower with petals'],
      payoff: 'A smaller circle. The stick is a chord, so the line from the centre to its midpoint meets it at 90°. That makes a right-angled triangle. Its longest side is the radius, and another side is half the stick. Those never change, so the third side never changes. In a hoop of radius 25 cm, the middle of a 48 cm stick is always √(625 − 576) = 7 cm from the centre.',
    },
    deeper: {
      q: 'In question 30, the big circle could have a radius of 17 cm and the small one 8 cm. Or they could be 25 cm and 20 cm. Show that a 30 cm stick fits both rings. Compare the two areas. What decides the area?',
      a: 'Half the stick is 15 cm. 17² − 8² = 225 and 25² − 20² = 225, and both are 15², so it fits both. Each ring has area 225π cm². Only the stick decides the area: a thin wide ring and a thick small one come out the same.',
    },
    notes: 'In question 27, try the longest chord, then a very short one. In question 28, halve the chord first. In question 29, the ground is a tangent, so there is a right angle at P. In question 30, call the radii R and r. Do not try to find them: only R² − r² is needed.',
  },
];
