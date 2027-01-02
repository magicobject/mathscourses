// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Says who?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'You cut a triangle out of a sheet of card, which leaves a triangular hole. Then you turn the triangle over. Which triangles will still fit the hole exactly?',
      options: ['Any triangle', 'Only those with two equal sides', 'None at all'],
      payoff: 'Only those with at least two equal sides. Say AB = AC. Turn the triangle over, and AB lands where AC was, and AC where AB was. The angle between them is the same, so it all fits. Now B sits where C was, so the angles at B and C are equal. That is a proof, and the ancient Greeks knew it.',
    },
    activity: {
      title: 'proof in pieces',
      kit: 'a sheet of paper and scissors for each pair',
      steps: [
        'Write out the proof that the base angles of an isosceles triangle are equal. Put one step and its reason on each line.',
        'Cut it into strips, mix them up, and swap with another pair.',
        'Put their proof in order. Is there more than one right order?',
      ],
      listen: 'a step may only use what comes before it. The pairs of equal sides can go in any order, but "congruent by SSS" must come after all three.',
    },
    routes: {
      build: [
        { q: 'x and 143° are on a straight line. Work out 180 − 143. Give the reason.', a: '37°: angles on a line add up to 180°' },
        { q: 'AB = AC and angle B is 74°, so angle C is 74° too. Find angle A.', a: '32°' },
        { q: 'Two lines cross. One angle is 39°. How big is the angle opposite, and why?', a: '39°: vertically opposite' },
      ],
      use: [
        { q: 'AB = AC and angle A is 26°. Find angle B, with reasons.', a: '77°: base angles are equal' },
        { q: 'Angles of 140°, 95° and x meet round a point. Find x and give the reason.', a: '125°: angles round a point make 360°' },
        { q: 'PQ = PR and angle Q is 58°. Find angle P.', a: '64°' },
      ],
      stretch: [
        { q: 'AB = AC, and angle A is 4 times angle B. Find all three angles.', a: '120°, 30° and 30°' },
        { q: 'Use base angles to prove that every angle of an equilateral triangle is 60°.', a: 'Any two angles are equal, and 180 ÷ 3 = 60' },
        { q: 'AB = AC and angle A is 36°. BD cuts angle B in half, with D on AC. Show that BD = BC.', a: 'C = 72° and BDC = 180 − 36 − 72 = 72°. Two equal angles, so two equal sides' },
      ],
    },
    notes: 'The slip to expect is a reason that only repeats the answer, such as "because it is 68°". Keep asking "says who?" until there is a fact that is true in any drawing.',
  },
  {
    title: 'Corners and triangles',
    skills: [3, 4],
    can: [1, 3, 4],
    hook: {
      ask: 'Draw a shape with 20 straight sides, as spiky as you like. Cut it into triangles, using straight cuts from corner to corner that never cross. How many triangles do you get?',
      options: ['18, every time', '20, every time', 'It depends on the shape'],
      payoff: '18, every time. Each cut makes one more piece, and adds 2 sides to the total, one each side of the cut. To get 18 triangles takes 17 cuts. That makes 20 + 2 × 17 = 54 sides, and 18 triangles have 18 × 3 = 54. No other number balances.',
    },
    activity: {
      title: 'corner or middle?',
      steps: [
        'Each draw a hexagon with no dents, but not a regular one.',
        'One of you draws lines from one corner to all the others. Count the triangles.',
        'The other puts a dot in the middle and joins it to every corner. Count the triangles.',
        'Can both ways give the same angle total?',
      ],
      listen: 'from a corner there are 4 triangles, and 4 × 180 = 720. From the dot there are 6, and 6 × 180 = 1080. But the 360° round the dot is not part of the hexagon, and 1080 − 360 = 720. Two proofs, one answer.',
    },
    routes: {
      build: [
        { q: 'The opposite interior angles are 44° and 57°. Add them for the exterior angle.', a: '101°' },
        { q: 'An exterior angle is 133°. One opposite angle is 61°. Work out 133 − 61.', a: '72°' },
        { q: 'A pentagon splits into 5 − 2 = 3 triangles. Work out 3 × 180.', a: '540°' },
      ],
      use: [
        { q: 'Two angles of a triangle are 29° and 84°. Find the exterior angle at the third corner.', a: '113°' },
        { q: 'Find the sum of the interior angles of a polygon with 14 sides.', a: '2160°' },
        { q: 'Three angles of a quadrilateral are 88°, 97° and 101°. Find the fourth.', a: '74°' },
      ],
      stretch: [
        { q: 'An exterior angle is 108°, and the two opposite it are equal. Find all three interior angles.', a: '54°, 54° and 72°' },
        { q: 'One small straight cut takes a corner off a square. What happens to the angle total?', a: 'It goes up from 360° to 540°' },
        { q: 'Can the interior angles of a polygon add up to 1000°? Say why.', a: 'No: it is not a multiple of 180°' },
      ],
    },
    notes: 'The slip to expect is adding the angle next to the exterior angle. Cover that corner with a finger and add the other two. Ask why one example is not a proof: it shows the rule for one triangle, but the reasons work for all of them at once.',
  },
  {
    title: 'Mixed practice: fold the strip',
    skills: 'mixed',
    can: [1, 2, 3, 4],
    hook: {
      ask: 'Take a long strip of paper with parallel edges. Fold it once, on a slant, so that it lies over itself. Look at the part that is two layers thick. What shape is it?',
      options: ['An isosceles triangle, every time', 'A right-angled triangle, every time', 'It depends on the fold'],
      payoff: 'An isosceles triangle, every time. Call the sharp angle between the fold and one edge x. The strip’s edges are parallel, so the alternate angle at the other end of the fold is x too. That one is on the part that folds over, and folding does not change it. So the overlap has an angle x at both ends of the fold, which makes it isosceles. It has a right angle only if x is 45°.',
    },
    deeper: {
      q: 'In question 30 the angle at A was 46°. Find angle BIC again when A is 80°, then 20°. Find a rule, and prove it. Could BIC ever be a right angle?',
      a: '130° and 100°. The rule is 90° plus half of A. Angles B and C add up to 180 − A, so their halves add up to 90 − A/2. That leaves 180 − (90 − A/2) = 90 + A/2 for BIC. It can never be 90°, because A would have to be 0°.',
    },
    notes: 'In question 28, try the exterior angle: 180 − 160 = 20, and the exterior angles add up to 360. In question 29, find one angle of the pentagon first, then look for two equal sides. In question 30, do not hunt for B and C. What do B and C add up to?',
  },
];
