// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Squares on every side',
    skills: [1],
    can: [1, 2],
    hook: {
      ask: 'Three square cakes are equally thick. Two have sides of 18 cm and 24 cm. The third has sides of 30 cm. Which is more cake: the two together, or the big one?',
      options: ['The two together', 'The big one', 'They are the same'],
      payoff: 'They are the same. 18 × 18 = 324 and 24 × 24 = 576, which add up to 900. 30 × 30 is also 900. Lay the cakes with their sides round a triangle and it has a right angle. That is why they tie.',
      see: { title: 'Pythagoras, from a picture', path: 'big-ideas/pythagoras-picture.html' },
    },
    activity: {
      title: 'same box, two ways',
      kit: 'squared paper and scissors',
      steps: [
        'Draw an 8 by 8 square. This is your box. On other paper, cut out four right-angled triangles with shorter sides of 3 and 5 squares.',
        'Fit the four triangles in the box so that the gap left is one tilted square.',
        'Now move them, so that the gaps left are two smaller squares.',
        'What must be true about the gaps? Say it with no numbers.',
      ],
      listen: 'the box and the triangles do not change, so the gaps have the same total area. The tilted gap is the square on the hypotenuse. The other two are the squares on the shorter sides. Both make 34.',
    },
    routes: {
      build: [
        { q: 'Two smaller squares are 36 cm² and 28 cm². Add them to find the largest.', a: '64 cm²' },
        { q: 'Shorter sides are 2 cm and 9 cm. Add the squares: 4 + 81.', a: '85 cm²' },
        { q: 'The largest square is 95 cm². One other is 60 cm². Work out 95 − 60.', a: '35 cm²' },
      ],
      use: [
        { q: 'Shorter sides are 6 cm and 11 cm. Find the area of the square on the hypotenuse.', a: '157 cm²' },
        { q: 'The largest square is 200 cm². One other is 121 cm². Find the third.', a: '79 cm²' },
        { q: 'Triangle XYZ has its right angle at Y. Which side is the hypotenuse?', a: 'XZ' },
      ],
      stretch: [
        { q: 'Both shorter sides are equal. The largest square is 72 cm². How long are they?', a: '6 cm: each square is 36 cm²' },
        { q: 'The squares on all three sides add up to 242 cm². How long is the hypotenuse?', a: '11 cm: its square is half the total' },
        { q: 'One small square is 3 times the other. The largest is 100 cm². Find both.', a: '25 cm² and 75 cm²' },
      ],
    },
    notes: 'The slip to expect is adding the sides in place of the squares. 3 + 4 is not 5, but 9 + 16 is 25. To find the hypotenuse, find the right angle first and look straight across from it.',
  },
  {
    title: 'Add or take away?',
    skills: [2, 3],
    can: [3, 4],
    hook: {
      ask: 'A 5 metre ladder stands flat against a wall, straight up. You pull its foot 1 metre out from the wall. How far does the other end slide down?',
      options: ['About 10 cm', 'About 50 cm', '1 metre'],
      payoff: 'About 10 cm. The ladder is now the hypotenuse, 5 m long, and its foot is 1 m out. 5² − 1² = 24, and √24 is about 4.9 m. It started at 5 m, so it has dropped only 10 cm. Near the upright, a big step out makes only a small drop.',
    },
    activity: {
      title: 'guess the third side',
      kit: 'a calculator for each pair',
      steps: [
        'Agree two different whole numbers from 2 to 12. First they are the two shorter sides. Each write a guess for the hypotenuse, then work it out. The closer guess scores a point.',
        'Use the same two numbers again. Now the larger one is the hypotenuse. Guess the other side.',
        'Choose new numbers and play on. If it is a tie, you both score.',
      ],
      listen: 'adding the squares gives a side longer than both. Taking away gives a side shorter than the larger number. With 5 and 9 the answers are about 10.3 and 7.5.',
    },
    routes: {
      build: [
        { q: 'Shorter sides 27 cm and 36 cm: 729 + 1296 = 2025. Take the square root.', a: '45 cm' },
        { q: 'Hypotenuse 39 cm, one side 15 cm: 1521 − 225 = 1296. Take the square root.', a: '36 cm' },
        { q: 'Shorter sides 3 cm and 6 cm: 9 + 36 = 45. Find √45 to 1 decimal place.', a: '6.7 cm' },
      ],
      use: [
        { q: 'Shorter sides are 8 cm and 11 cm. Find the hypotenuse, to 1 decimal place.', a: '13.6 cm' },
        { q: 'The hypotenuse is 12 cm and one side is 7 cm. Find the other, to 1 decimal place.', a: '9.7 cm' },
        { q: 'The hypotenuse is 65 cm and one side is 16 cm. Find the other.', a: '63 cm' },
      ],
      stretch: [
        { q: 'A right-angled triangle has sides of 5 and 6 cm. Find the third, to 1 decimal place.', a: '7.8 cm, or 3.3 cm if 6 is the longest' },
        { q: 'A triangle has sides of 13, 13 and 10 cm. How tall is it, standing on the 10 cm side?', a: '12 cm' },
        { q: 'A doorway is 2 m by 0.9 m. Will a flat board 2.1 m square go through?', a: 'Yes, tilted: the diagonal is about 2.19 m' },
      ],
    },
    notes: 'Ask "is it the longest side you want?" before anyone touches a calculator. If yes, add the squares. If no, take away. Then check: a shorter side can never be longer than the hypotenuse. That one check catches most slips.',
  },
  {
    title: 'As the crow flies',
    skills: [4, 5],
    can: [5, 6],
    hook: {
      ask: 'You stand at (0, 0) on squared paper that goes on for ever. How many points where the grid lines cross are exactly 5 units from you, in a straight line?',
      options: ['4', '8', '12'],
      payoff: '12. Four are easy: (5, 0), (0, 5), (−5, 0) and (0, −5). The other eight use a 3, 4, 5 triangle. Go 3 across and 4 up to (3, 4), or 4 across and 3 up to (4, 3). Each can go left or right and up or down, which gives 2 × 4 = 8 more.',
    },
    activity: {
      title: 'hidden treasure',
      kit: 'squared paper',
      steps: [
        'Hide some treasure at a grid point. Both coordinates are whole numbers from 0 to 6. Write it down in secret.',
        'Your partner names a point. Tell them the distance squared from there to the treasure, such as 13. Do not take the root.',
        'How few guesses can your partner find it in? Swap. The fewest wins, and a tie is a draw.',
      ],
      listen: 'each answer splits into two squares. From (0, 0), an answer of 10 could mean (1, 3) or (3, 1). Guesses at (0, 0) and then (6, 0) always leave only one point.',
    },
    routes: {
      build: [
        { q: 'From (2, 5) to (6, 8) is 4 across and 3 up. Find √(16 + 9).', a: '5 units' },
        { q: 'A triangle has sides 9, 12 and 16. Is 81 + 144 equal to 256? Is it right-angled?', a: '225 is not 256, so no' },
        { q: '5, 12, 13 is a triple. Multiply each number by 4 to make another.', a: '20, 48, 52' },
      ],
      use: [
        { q: 'Find the distance from (1, 1) to (8, 25).', a: '25 units' },
        { q: 'Find the distance from (−2, 3) to (4, 1), to 1 decimal place.', a: '6.3 units' },
        { q: 'A triangle has sides of 10, 24 and 26 cm. Is it right-angled?', a: 'Yes: 100 + 576 = 676' },
      ],
      stretch: [
        { q: 'Which points on the x-axis are exactly 10 units from (3, 8)?', a: '(9, 0) and (−3, 0)' },
        { q: 'A triangle has corners (1, 1), (4, 3) and (2, 6). Is it right-angled?', a: 'Yes: the squares are 13, 13 and 26' },
        { q: 'In exactly two triples, 12 is the smallest of the three numbers. Find them.', a: '12, 16, 20 and 12, 35, 37' },
      ],
    },
    notes: 'The slip to expect is with negative coordinates. From 4 to −2 is 6 steps, not 2, so count along the axis. When testing for a right angle, square the longest side on its own first, then see whether the other two squares reach it. Close is not good enough.',
  },
  {
    title: 'Mixed practice: lift the rope',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5, 6],
    hook: {
      ask: 'A rope lies straight across a field between two pegs 100 metres apart. You change it for a rope just 1 metre longer. How high can you lift the middle before it goes tight?',
      options: ['To your knee', 'About 2 metres', 'About 7 metres'],
      payoff: 'About 7 metres, higher than a double-decker bus. Half the rope is 50.5 m, and it is the hypotenuse. Half the gap is 50 m. 50.5² − 50² = 50.25, and √50.25 is about 7.1 m. It is the ladder puzzle turned on its side.',
    },
    deeper: {
      q: 'Take a triangle with sides of 6, 8 and 10 cm. In place of squares, draw a half circle on each side. Do the two smaller areas still add up to the largest? Would it work for other shapes?',
      a: 'Yes. The radii are 3, 4 and 5, so the areas are 4.5π, 8π and 12.5π, and 4.5 + 8 = 12.5. It works for any shape, as long as the three are the same shape in different sizes. Each one is then the same fraction of the square on its side, and the squares add up.',
    },
    notes: 'In question 26, 53 is the hypotenuse, so take away. In question 32 both shorter sides are equal, so each square is half of 100. In question 34, decide first whether 27 can be the longest side. If not, the other two squares differ by 729.',
  },
];
