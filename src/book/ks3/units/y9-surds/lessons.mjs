// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Exactly, or nearly?',
    skills: [1, 2],
    can: [1, 2, 3],
    hook: {
      ask: 'A square has sides of 1 metre. You want a new square with exactly twice the area. How long must its sides be?',
      options: ['2 metres', '1 1/2 metres', 'Between 1.4 and 1.5 metres'],
      payoff: 'Between 1.4 and 1.5 metres. Sides of 2 metres make 4 times the area. Sides of 1 1/2 metres make 2.25 square metres, still too much. 1.4² is 1.96, just too small. The exact length is √2 metres. You can draw it: it is the diagonal of the first square.',
      see: { title: 'Doubling a square', path: 'big-ideas/doubling-a-square.html' },
    },
    activity: {
      title: 'squeeze the root',
      kit: 'a calculator for each pair',
      steps: [
        'One of you names a whole number from 20 to 150 that is not a square number. The other says which two whole numbers its square root is between.',
        'Each write a secret guess with one decimal place. Square both. The nearer one wins. A tie is a draw.',
        'Swap and play again. Could a guess like this ever be exactly right?',
      ],
      listen: 'the squares on each side come first. √30 is between 5 and 6, and 5.5² = 30.25, so 5.5 is a good guess. It is never exact: squaring 5.5 or 5.4 always leaves digits after the decimal point.',
    },
    routes: {
      build: [
        { q: '√58: 7² = 49 and 8² = 64. Which two whole numbers is √58 between?', a: '7 and 8' },
        { q: 'A circle has radius 4 cm. Its area is π × 4². Write it in terms of π.', a: '16π cm²' },
        { q: 'A circle has radius 10 cm, so its diameter is 20 cm. What is its exact circumference?', a: '20π cm' },
      ],
      use: [
        { q: 'Which two whole numbers is √130 between?', a: '11 and 12' },
        { q: 'A circle has radius 11 cm. What is its exact area?', a: '121π cm²' },
        { q: 'A circle has diameter 15 cm. What is its exact circumference?', a: '15π cm' },
      ],
      stretch: [
        { q: 'n is a whole number, and √n is between 6.5 and 7. What can n be?', a: '43, 44, 45, 46, 47 or 48' },
        { q: 'A circle has as many cm in its circumference as cm² in its area. What is its radius?', a: '2 cm: both are 4π' },
        { q: 'Cut a circle of radius 5 cm out of one of radius 13 cm. Which single circle has the area left?', a: 'Radius 12 cm: 169π − 25π = 144π' },
      ],
    },
    notes: 'The slip to expect is halving: √58 is not 29. Ask "what times itself?" Leaving π in an answer feels unfinished to many, so say that 16π is the finished answer. Keep "I want to know more" closed until the end: it comes near the opening question.',
  },
  {
    title: 'Keep it exact to the end',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Two ants walk from A to B, 10 metres apart. One goes round one big half circle. The other goes over ten small equal half circles in a row. Who walks further?',
      options: ['The ant on the big half circle', 'The ant on the ten small ones', 'They walk the same distance'],
      payoff: 'They walk the same distance. The big half circle has diameter 10 metres, so it is 10π ÷ 2 = 5π metres. Each small one has diameter 1 metre, so it is 0.5π metres, and ten of them make 5π. Rounding each piece first could hide that they match. Keeping π shows it exactly. A thousand tiny half circles would make 5π too.',
    },
    activity: {
      title: 'many ways to one answer',
      steps: [
        'In pairs, you have two minutes. Write as many calculations as you can that come to exactly 12√5.',
        'Swap with another pair and check each other’s lists.',
        'Score 1 for each correct one, and 2 if the other pair does not have it. On a tie, both pairs win.',
      ],
      listen: 'treating √5 like a letter, so 12√5 works like 12x. Good ones are 7√5 + 5√5, 20√5 − 8√5, 4 × 3√5 and 60√5 ÷ 5. Look out for 6√2 + 6√3: those are different roots, so they do not add to make √5.',
    },
    routes: {
      build: [
        { q: '3√7 + 6√7: that is 3 lots of √7 and 6 more lots of √7.', a: '9√7' },
        { q: '(√17)² means √17 × √17. What is it?', a: '17' },
        { q: 'A semicircle has diameter 20 cm. The curve is 10π cm. Add the straight edge.', a: '10π + 20 cm' },
      ],
      use: [
        { q: 'Work out 12√3 − 7√3 + √3.', a: '6√3' },
        { q: 'Work out (√11)² − √49.', a: '4' },
        { q: 'A semicircle has radius 6 cm. What is its exact perimeter?', a: '6π + 12 cm' },
      ],
      stretch: [
        { q: 'A semicircle has an area of 32π cm². What is its exact perimeter?', a: '8π + 16 cm: the radius is 8 cm' },
        { q: '□√6 − 4√6 = 3 × 5√6. What is the missing number?', a: '19' },
        { q: 'A rectangle is 7√2 cm long. Its perimeter is 20√2 cm. What is its area?', a: '42 cm²: it is 3√2 cm wide' },
      ],
    },
    notes: 'Write 3n + 6n next to 3√7 + 6√7 and ask what is the same. The slip to expect with a semicircle is forgetting the straight edge, so trace the whole edge with a finger first. 10π + 20 cannot be joined into 30π, just as 10n + 20 is not 30n.',
  },
  {
    title: 'The square hiding inside',
    skills: [5],
    can: [5],
    hook: {
      ask: '√2 + √8 = √18. Is that true?',
      options: ['True, exactly', 'Close, but not exact', 'Nowhere near'],
      payoff: 'True, exactly. It looks wrong, because 2 + 8 is 10, not 18. But √8 = √4 × √2 = 2√2, and √18 = √9 × √2 = 3√2. So it says √2 + 2√2 = 3√2, which is adding like terms. A calculator shows that the two sides agree for the digits on its screen. Only simplifying proves that they agree for ever.',
    },
    activity: {
      title: 'find your family',
      kit: 'scrap paper',
      steps: [
        'Share these out, one each or one a pair: √8, √32, √98, √200, √12, √108, √192, √300, √45, √80, √125, √180.',
        'Simplify yours and write it large on your paper. Walk round and find your family: everyone with the same number left under the root.',
        'Each family stands in order of size, then adds its four different roots to make one answer.',
      ],
      listen: 'splitting by the largest square number. √108 as 3√12 is not finished, because 4 is still hiding in 12. The families are 2, 4, 7 and 10 lots of √2, which make 23√2; 2, 6, 8 and 10 lots of √3, which make 26√3; and 3, 4, 5 and 6 lots of √5, which make 18√5.',
    },
    routes: {
      build: [
        { q: '√44: 44 = 4 × 11, and √4 = 2.', a: '2√11' },
        { q: '√117: 117 = 9 × 13. Now take the root of 9.', a: '3√13' },
        { q: '5√12: √12 is 2√3. Now multiply by 5.', a: '10√3' },
      ],
      use: [
        { q: 'Simplify √54.', a: '3√6' },
        { q: 'Simplify √175.', a: '5√7' },
        { q: 'Simplify 3√40.', a: '6√10' },
      ],
      stretch: [
        { q: 'Write 6√7 as the square root of one whole number.', a: '√252' },
        { q: 'Work out √24 + √96. Give the answer in its simplest form.', a: '6√6' },
        { q: 'n is less than 150. √n simplifies to a whole number, 2 or more, times √7. Find every n.', a: '28, 63 and 112' },
      ],
    },
    notes: 'This is GCSE work, so it is a bonus and not a worry. The slip to expect is leaving the square outside: √44 written as 4√11. Say "the 4 comes out as its root". Keep a list of square numbers on the board: 4, 9, 16, 25, 36, 49, 64, 81, 100. Check an answer by squaring it: (2√11)² = 4 × 11 = 44.',
  },
  {
    title: 'Mixed practice: never rounded',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Type √2 and a calculator shows 1.414213562. Take exactly that number and square it on paper. Do you get exactly 2?',
      options: ['Yes', 'No, a tiny bit less than 2', 'No, a tiny bit more than 2'],
      payoff: 'A tiny bit less than 2: about 1.999999999. You can be sure it is not 2 without working it out. The last digit is 2, and 2 × 2 = 4, so the square must end in a 4 a long way after the decimal point. The same idea works for any decimal that stops: its last digit is not 0, so its square has a last digit that is not 0. No decimal that stops can be √2.',
      see: { title: 'A number that is not a fraction', path: 'big-ideas/root-two.html' },
    },
    deeper: {
      q: 'Start with a square with sides of 8 cm. Join the midpoints of its sides to make a new square with half the area. Keep going. Write every side exactly until one is less than 1 cm. What do you notice?',
      a: 'The areas are 64, 32, 16, 8, 4, 2, 1 and 1/2 cm². The sides are their roots: 8, 4√2, 4, 2√2, 2, √2 and 1 cm, then √(1/2), which is the first below 1 cm. Every second side is a whole number. Two steps halve the side, so one step divides it by √2.',
    },
    notes: 'In question 32, multiply the numerator and the denominator by √5. In question 33, find the side and simplify it before you multiply by 4. In question 36, simplify √147 first. Then ask which pairs of like terms could add to make it. Question 35 is a good one to act out: one student rounds early, one stays exact, and the class compares.',
  },
];
