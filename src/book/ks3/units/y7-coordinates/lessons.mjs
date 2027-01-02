// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'The torn treasure map',
    skills: [1, 2],
    can: [1, 2, 3],
    hook: {
      ask: 'A torn treasure map says: "Start at the oak tree. Walk 5 squares along a grid line. Turn a right angle and walk 2 squares." The directions are missing. How many different places might you have to dig?',
      options: ['2', '4', '8'],
      payoff: '8. Put the oak at (0, 0). The 5 can go along or up and down, and so can the 2. Each can be positive or negative. That gives (5, 2), (5, −2), (−5, 2), (−5, −2) and the same four with the numbers swapped: two in each quadrant. Coordinates, in order and with their signs, name just one.',
    },
    activity: {
      title: 'find my point in 8 questions',
      steps: [
        'Secretly write down a point. Each number is from 1 to 6, and may be positive or negative.',
        'Your partner asks questions you can only answer with yes or no, such as "Is it below the x-axis?"',
        'Swap. Can you find a way that never needs more than 8 questions?',
      ],
      listen: 'two questions about signs find the quadrant. Then "Is the number more than 3?" cuts six choices to three. Three questions are enough for each number, so 2 + 3 + 3 = 8 always works.',
    },
    routes: {
      build: [
        { q: 'From the origin go 4 left, so x = −4. Then go 7 down. What is y? Write the point.', a: 'y = −7, so (−4, −7)' },
        { q: '(8, −3): positive x is right, negative y is down. Which quadrant?', a: 'Bottom right' },
        { q: 'Three corners of a rectangle are (0, 3), (5, 3) and (5, 8). The fourth has x = 0. What is its y?', a: '8, so (0, 8)' },
      ],
      use: [
        { q: 'Which quadrant is (−9, 5) in?', a: 'Top left' },
        { q: 'A point starts at (−3, −1). It moves 7 right and 4 up. Where does it end?', a: '(4, 3)' },
        { q: 'Three corners of a rectangle are (−5, 6), (1, 6) and (1, −2). Find the fourth.', a: '(−5, −2)' },
      ],
      stretch: [
        { q: 'A point moves 6 left and 8 up, and lands on the origin. Where did it start?', a: '(6, −8)' },
        { q: 'A square has opposite corners (−3, 2) and (4, −5). Find the other two.', a: '(4, 2) and (−3, −5)' },
        { q: 'A rectangle has corners (−2, −1) and (4, −1) and area 30. Find the other corners in two ways.', a: '(−2, 4) and (4, 4), or (−2, −6) and (4, −6)' },
      ],
    },
    notes: 'The slip to expect is going up before going along. Have students point across, then up or down, before they speak. Ask about (0, 3) and (3, 0) often: points on an axis are in no quadrant.',
  },
  {
    title: 'Halfway points and rules',
    skills: [3, 4],
    can: [4, 5],
    hook: {
      ask: 'Draw any four-sided shape, as wonky as you like, with no sides crossing. Mark the midpoint of each side. Join the four midpoints in order. What do you get?',
      options: ['Another wonky shape', 'Always a parallelogram', 'Always a rectangle'],
      payoff: 'Always a parallelogram. Try the corners (0, 0), (8, 2), (6, 8) and (−2, 4). The midpoints are (4, 1), (7, 5), (2, 6) and (−1, 2). From (4, 1) to (7, 5) is 3 right and 4 up. From (−1, 2) to (2, 6) is also 3 right and 4 up. So those two sides are equal and parallel. Now test your own shape.',
    },
    activity: {
      title: 'the class is the grid',
      steps: [
        'Someone near the middle of the room is the origin. Count seats right and left for x, and rows towards the front (up) and back (down) for y. Everyone works out their own point. (No rows? Give each student a point.)',
        'Stand up if your point fits y = x. Sit. Now y = x + 1. Now y = x − 1. What do you see?',
        'Call out two names. Who, or what, is at the midpoint?',
      ],
      listen: 'each rule makes a straight line of people, and adding 1 moves the line along by one row. Some midpoints fall between seats: halfway between (1, 2) and (2, 2) is (1.5, 2).',
    },
    routes: {
      build: [
        { q: 'Midpoint of (1, 4) and (9, 10): 1 + 9 = 10 and 4 + 10 = 14. Halve each total.', a: '(5, 7)' },
        { q: 'Midpoint of (−4, 3) and (6, 3): −4 + 6 = 2, and half is 1. Now do y.', a: '(1, 3)' },
        { q: 'The rule is y = x + 4. When x = −6, y = −6 + 4. Write the point.', a: '(−6, −2)' },
      ],
      use: [
        { q: 'Find the midpoint of (−7, 2) and (3, −6).', a: '(−2, −2)' },
        { q: 'Find the midpoint of (−5, 0) and (2, 7).', a: '(−1.5, 3.5)' },
        { q: 'The rule is y = x − 6. Write the points where x = 2 and x = −1.', a: '(2, −4) and (−1, −7)' },
      ],
      stretch: [
        { q: 'The midpoint of a line segment is the origin. One end is (−5, 8). Find the other end.', a: '(5, −8)' },
        { q: 'Where does the line y = x + 5 cross each axis?', a: '(0, 5) and (−5, 0)' },
        { q: 'Is the midpoint of (−6, −2) and (4, 8) on the line y = x + 4?', a: 'Yes: (−1, 3). Both ends are on the line too' },
      ],
    },
    notes: 'The slip to expect is adding and forgetting to halve. Check every midpoint: it must be the same number of steps from each end. With negatives, sketch a number line. In a rule, x always goes in first, and y comes out.',
  },
  {
    title: 'Mixed practice: the jumping frog',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'A frog sits at (0, 0). Every jump is diagonal: 1 square left or right and 1 square up or down. Can it ever land on (20, 21)?',
      options: ['Yes, in 21 jumps', 'Yes, but it needs more than 21', 'No, never'],
      payoff: 'No, never. Each jump changes x by 1 and y by 1. From (0, 0) both numbers become odd, then both even, then both odd, for ever. 20 is even and 21 is odd, so the frog can never be there. Colour the grid like a chessboard and it stays on one colour.',
    },
    deeper: {
      q: 'The midpoints of the three sides of a triangle are (1, 2), (4, 3) and (3, 6). Find the corners of the triangle.',
      a: '(2, −1), (0, 5) and (6, 7). From (1, 2) to (4, 3) is 3 right and 1 up. Each side is parallel to the line that joins two midpoints, and twice as long. So from (3, 6) go 3 right and 1 up, then 3 left and 1 down, to find two corners. Do the same from another midpoint, and check by finding all three midpoints.',
    },
    notes: 'For question 21, move from A to M, then make the same move again. In question 29, sketch the triangle first to see which side is longest. For question 31, ask whether the two points must be next to each other. In question 32, list all eight moves before crossing any out.',
  },
];
