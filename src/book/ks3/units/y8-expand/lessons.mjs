// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'A minus sign with a long reach',
    skills: [1],
    can: [1],
    hook: {
      ask: '100 − (99 − (98 − (97 − … and so on, down to 1. Every minus sign opens a new bracket, and they all close at the end. Roughly what is the answer?',
      options: ['A long way below zero', '50', 'More than 90'],
      payoff: '50, exactly. A minus sign in front of a bracket flips the sign of everything inside. So the second minus sign turns into a plus, the third stays a minus, and so on: 100 − 99 + 98 − 97 + … + 2 − 1. That is 50 pairs, and each pair makes 1. Try a short one to see it: 4 − (3 − (2 − 1)) = 4 − 3 + 2 − 1 = 2.',
    },
    activity: {
      title: 'true twins',
      steps: [
        'Everyone pick a secret number from 1 to 10 for x. Work out −2(x − 3), then −2x − 6, then −2x + 6.',
        'Stand up if your first and second answers match. Sit down. Now stand up if your first and third answers match.',
        'In pairs, expand a secret bracket with a negative number outside and x (not 2x or 3x) inside, such as −3(x − 4). Show your partner only the answer. Can they find your bracket? Swap.',
      ],
      listen: 'nobody stands for the second, which is always 12 too small, and everybody stands for the third. To find the bracket from −3x + 12, look first at the −3, then ask "−3 times what makes 12?" It is −4.',
    },
    routes: {
      build: [
        { q: '−7(x + 2): −7 × x = −7x. Now work out −7 × 2.', a: '−7x − 14' },
        { q: '−4(y − 6): −4 × y = −4y. Now work out −4 × −6.', a: '−4y + 24' },
        { q: '−(n + 8) means −1 lot of the bracket. Expand it.', a: '−n − 8' },
      ],
      use: [
        { q: 'Expand −8(x + 5).', a: '−8x − 40' },
        { q: 'Expand −3(2y − 7).', a: '−6y + 21' },
        { q: 'Expand −(9 − n).', a: '−9 + n, or n − 9' },
      ],
      stretch: [
        { q: '−5(x − □) = −5x + 45. What is the missing number?', a: '9' },
        { q: '□(3 − 2x) = 14x − 21. What is the missing number?', a: '−7' },
        { q: '−6(x − 8) is a positive number. What could x be?', a: 'Any number less than 8' },
      ],
    },
    notes: 'The slip to expect is −5(x − 2) = −5x − 10. Have students say each product aloud, signs included: "negative 5 times negative 2". A quick check with x = 1 catches it: the bracket gives 5, and −5 − 10 gives −15. Write the two products under the bracket before writing the answer.',
  },
  {
    title: 'Brackets that meet a letter',
    skills: [2, 3],
    can: [2, 3],
    hook: {
      ask: 'What is 99 × 99 + 99? No calculator and no written working. Trust your head.',
      options: ['9801', '9900', '9999'],
      payoff: '9900. It is 99 lots of 99, and then one more 99. That makes 100 lots of 99. In algebra, x(x + 1) = x² + x, for every number x. Read it from right to left with x = 99 and a hard sum turns into 99 × 100. 9801 is what you get if you forget the last 99.',
    },
    activity: {
      title: 'four numbers, four boxes',
      steps: [
        'On the board: □(x + □) + □(x + □). Put 1, 2, 3 and 4 in the boxes, one in each. Expand and simplify.',
        'In pairs, move the numbers round. How many different answers can you find in three minutes?',
        'Look only at the number terms. What do you notice?',
      ],
      listen: 'there are 10 different answers, from 3x + 10 to 7x + 11. The number term is only ever 10, 11 or 14, because all that matters is which numbers are multiplied together. The numbers outside the brackets add to give the x term.',
    },
    routes: {
      build: [
        { q: '4(x + 5) + 3(x + 2) = 4x + 20 + 3x + 6. Collect like terms.', a: '7x + 26' },
        { q: '7(n + 1) − 2(n − 4) = 7n + 7 − 2n + 8. Collect like terms.', a: '5n + 15' },
        { q: 'y(y + 9): y × y = y². Now work out y × 9.', a: 'y² + 9y' },
      ],
      use: [
        { q: 'Expand and simplify 8(x + 3) − 5(x + 2).', a: '3x + 14' },
        { q: 'Expand 4n(n − 5).', a: '4n² − 20n' },
        { q: 'Expand −2x(x + 6).', a: '−2x² − 12x' },
      ],
      stretch: [
        { q: '□(x + 4) − 3(x + 2) = 5x + 26. What is the missing number?', a: '8' },
        { q: 'x(x + 6) − x(x + 1) = 45. What is x?', a: '9: it simplifies to 5x' },
        { q: '□(x + 6) − □(x + 9) = x for every x. Fill both boxes.', a: '3, then 2' },
      ],
    },
    notes: 'The slip to expect is 5(n + 2) − 2(n − 3) ending in 10 − 6. The −2 multiplies the −3 as well, so it ends in 10 + 6. Ring each bracket with the sign and number in front of it. For a letter outside, ask "what is x times x?" each time, because 2x is a common answer.',
  },
  {
    title: 'Take it out, put it back',
    skills: [4, 5],
    can: [4, 5],
    hook: {
      ask: 'Write down any two-digit number. Swap its digits to make another number. Add the two. Is there a number, bigger than 1, that always divides the total exactly?',
      options: ['Yes, 9', 'Yes, 11', 'No, it depends where you start'],
      payoff: 'Yes, 11. Call the digits a and b. The first number is worth 10a + b, and the swapped one is worth 10b + a. Together they make 11a + 11b. Now take out the common factor: 11(a + b). So the total is always 11 lots of something. Try 47: 47 + 74 = 121, which is 11 × 11.',
    },
    activity: {
      title: 'one area, many rectangles',
      steps: [
        'A rectangle has an area of (12x + 30) cm². Its width is a whole number of centimetres, and there are only whole numbers in its length. Sketch every rectangle it could be.',
        'Write the perimeter of each one.',
        'Which has the shortest perimeter? Is that true for every positive x?',
      ],
      listen: 'there are four: 1 by (12x + 30), 2 by (6x + 15), 3 by (4x + 10) and 6 by (2x + 5). Taking out the highest common factor gives the shortest perimeter, 4x + 22, whatever positive number x is.',
    },
    routes: {
      build: [
        { q: '15x + 20 = 5(□x + □). Divide each term by 5.', a: '5(3x + 4)' },
        { q: 'x² + 8x: both terms have x in them. Write x outside a bracket.', a: 'x(x + 8)' },
        { q: 'A rectangle is 7 cm by (x + 4) cm. Its area is 7(x + 4). Expand it.', a: '7x + 28' },
      ],
      use: [
        { q: 'Factorise fully 24x − 18.', a: '6(4x − 3)' },
        { q: 'Factorise fully 10y² + 15y.', a: '5y(2y + 3)' },
        { q: 'A rectangle is (x + 6) cm by (3x + 1) cm. Write its perimeter.', a: '8x + 14' },
      ],
      stretch: [
        { q: 'A rectangle has area 8x² + 20x. It is 4x wide. How long is it?', a: '2x + 5' },
        { q: 'A square has a perimeter of 20x − 12. How long is one side?', a: '5x − 3' },
        { q: 'The highest common factor of □x and 24 is 8. The box is a whole number under 30. Find it.', a: '8 or 16' },
      ],
    },
    notes: 'The slip to expect is stopping too soon, as in 12x + 18 = 2(6x + 9). Ask "is there still a common factor inside?" Every factorised answer can be checked by expanding it again. For a perimeter, have students sketch the rectangle and label all four sides before they add.',
  },
  {
    title: 'Mixed practice: read the dice',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Roll two dice in secret, or make up two rolls. Double the first number. Add 5. Multiply by 5. Add the second number. Tell a partner only your answer. Can they work out both dice?',
      options: ['No, lots of rolls give the same answer', 'Only the first one', 'Yes, both, in order'],
      payoff: 'Yes, both. Call the dice a and b. The steps make 5(2a + 5) + b, which expands to 10a + 25 + b. Take away 25 and you have 10a + b: the first dice is the tens digit and the second is the ones digit. A 4 and a 6 give 71, and 71 − 25 = 46.',
      see: { title: 'Think of a number', path: 'big-ideas/think-of-a-number.html' },
    },
    deeper: {
      q: 'Factorise n² + n. Use your answer to show that n² + n is even for every whole number n. Which of n² + 2n, n² + 3n, n² + 4n and n² + 5n are also even every time?',
      a: 'n² + n = n(n + 1). Those are two whole numbers in a row, so one of them is even, and an even number times any whole number is even. n(n + 3) and n(n + 5) work too: the two numbers are an odd distance apart, so one is even. n(n + 2) and n(n + 4) do not. Try n = 1: 1 × 3 and 1 × 5 are both odd.',
    },
    notes: 'In question 32 the second bracket is multiplied by −x, so its last term becomes positive. In question 33, 37 is the length, not x. Question 34 has two parts: find a first, so that the x terms cancel, then work out what is left. The opening trick is close to the puzzle in "I want to know more" on the unit page, so keep that closed until the end.',
  },
];
