// "I want to know more" panel for Pythagoras' theorem (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The theorem works in both directions. If a triangle has sides a, b and c with {nb:a&sup2; + b&sup2; = c&sup2;}, then it is right-angled, with the right angle opposite c. So you can test a triangle without measuring any angle. For sides 7, 24 and 25, {nb:49 + 576 = 625}, and {nb:25&sup2; = 625}, so the triangle has a right angle.</p>
<p>Sets of whole numbers such as 3, 4, 5 and 5, 12, 13 are called Pythagorean triples. Doubling or trebling every number in a triple always gives another triple, so 6, 8, 10 and 9, 12, 15 also work. It is often said that builders in the ancient world used a loop of rope with 12 equal spaces marked along it, folded into sides of 3, 4 and 5 spaces, to make a right angle. Nobody can be sure how widely this was done.</p>`,
  next: {
    'y9-3d-problems': 'a 3-D problem can need Pythagoras twice, once across a flat face and once going up.',
    'y9-trig-sides': 'Pythagoras links the three sides of a right-angled triangle. Trigonometry links the sides to the angles.',
  },
  gcse: [
    { id: 'pythagoras', why: 'Pythagoras again, with harder shapes and with surds in the answers.' },
  ],
  subjects: [
    { subject: 'Computing', note: 'A game finds how far apart two characters are on the screen by treating the horizontal and vertical gaps as the two shorter sides of a right-angled triangle.' },
    { subject: 'Design and technology', note: 'A maker can check that a frame has square corners by measuring its sides and one diagonal. If the sides and diagonal fit {nb:a&sup2; + b&sup2; = c&sup2;}, the corner is a right angle.' },
    { subject: 'Geography', note: 'On a map with a grid, the straight-line distance between two places is the long side of a right-angled triangle, found from how far apart they are east-west and north-south.' },
  ],
  puzzle: {
    q: 'Look at these three right-angled triangles with whole-number sides: 3, 4, 5 and 5, 12, 13 and 7, 24, 25. The shortest sides are 3, 5 and 7. Spot a pattern in the two longer sides of each triangle, then use it to predict a triangle whose shortest side is 13. Check your prediction with Pythagoras.',
    hint: 'Try adding the two longer numbers in each triple, and compare the total with the shortest number.',
    a: 'In each triple, the two longer sides are consecutive numbers. Their total is the square of the shortest side: {nb:4 + 5 = 9 = 3&sup2;}, {nb:12 + 13 = 25 = 5&sup2;} and {nb:24 + 25 = 49 = 7&sup2;}. For a shortest side of 13, the square is 169, so the other two sides add to 169 and are consecutive. That gives 84 and 85. Check: {nb:13&sup2; + 84&sup2; = 169 + 7056 = 7225}, and {nb:85&sup2; = 7225}. The pattern also works for every other odd number you start from (9, 11, 15 and so on), and algebra can prove it.',
  },
};
