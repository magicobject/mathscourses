// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'What can half a power mean?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'Some pond weed covers 9 times as much water every month. Each half month multiplies it by the same number. What is that number?',
      options: ['3', '4 1/2', '6'],
      payoff: '3. Two half months must make one month, so the number times itself is 9, and 3 × 3 = 9. Try 4 1/2: two lots of it make 20 1/4 times as much, which is far too many. In powers, two halves make one whole, so 9^(1/2) × 9^(1/2) = 9. That is why a power of one half is the square root.',
    },
    activity: {
      title: 'fingers up',
      steps: [
        'Work these out in your head and show each answer on your fingers: 4^(1/2), 16^(1/2), 512^(1/3), 1^(1/3).',
        'In pairs, take turns to make one up for your partner. The answer must be from 1 to 10.',
        'Now run it backwards. One of you holds up some fingers. The other says two different powers with that answer.',
      ],
      listen: 'the first answers are 2, 4, 8 and 1. For the last step, a good thinker squares the number for an index of 1/2 and cubes it for 1/3. Six fingers could be 36^(1/2) or 216^(1/3).',
    },
    routes: {
      build: [
        { q: '225^(1/2) means √225, and 15 × 15 = 225.', a: '15' },
        { q: '8000^(1/3): 20 × 20 = 400, and 400 × 20 = 8000.', a: '20' },
        { q: '0.09^(1/2): what times itself makes 0.09? Try 0.3.', a: '0.3' },
      ],
      use: [
        { q: 'Work out 121^(1/2).', a: '11' },
        { q: 'Work out 8^(1/3) + 64^(1/2).', a: '10' },
        { q: 'Work out 0.25^(1/2).', a: '0.5' },
      ],
      stretch: [
        { q: 'Work out 256^(1/2). Take your answer to the power 1/2. Then do it once more.', a: '16, then 4, then 2' },
        { q: 'a^(1/2) and b^(1/3) are both 5. What is b ÷ a?', a: '5: 125 ÷ 25' },
        { q: 'n^(1/3) = 0.2. What is n?', a: '0.008' },
      ],
    },
    notes: 'The slip to expect is halving: 16^(1/2) is not 8. Ask "two of these multiply to make what?" For one third, ask for three of them. Say "the cube root" out loud each time you read an index of 1/3, so that the words and the sign go together.',
  },
  {
    title: 'Root and power in one go',
    skills: [3],
    can: [3],
    hook: {
      ask: '4^1 = 4 and 4^2 = 16. The index 1 1/2 is halfway between 1 and 2. So what is 4 to the power 1 1/2?',
      options: ['8', '10', '12'],
      payoff: '8. 10 is halfway by adding, but powers grow by multiplying. Going up by 1/2 in the index multiplies by 4^(1/2), which is 2. So the steps are 4, 8, 16. As a fraction, 1 1/2 is 3/2: the square root of 4 is 2, and 2 cubed is 8.',
    },
    activity: {
      title: 'two roads to one answer',
      steps: [
        'In pairs, work out 16^(3/2), with no calculator. One of you takes the root first, then the power. The other takes the power first, then the root.',
        'Compare answers and working. Swap roads for 8^(4/3), then for 1000^(2/3).',
        'Design a power that is quick by one road and horrible by the other. Try it on another pair.',
      ],
      listen: 'both roads meet: 64, 16 and 100. Root first goes through 4, 2 and 10. Power first goes through 4096, 4096 again and 1,000,000. A good design is 81^(3/2), which is 9³ = 729 by one road and the root of 531,441 by the other.',
    },
    routes: {
      build: [
        { q: '4^(5/2): the square root of 4 is 2. Now work out 2^5.', a: '32' },
        { q: '216^(2/3): the cube root of 216 is 6. Now square it.', a: '36' },
        { q: '49^(3/2): the square root of 49 is 7. Now cube it.', a: '343' },
      ],
      use: [
        { q: 'Work out 27^(4/3).', a: '81' },
        { q: 'Work out 343^(2/3).', a: '49' },
        { q: 'Work out 9^(5/2).', a: '243' },
      ],
      stretch: [
        { q: 'n^(3/2) = 8000. What is n?', a: '400: the cube root is 20, then square' },
        { q: '100^k = 100,000. What is k?', a: '5/2' },
        { q: 'Write 4^(9/2) and 8^(10/3) as powers of 2. Which is greater?', a: '2^9 and 2^(10), so 8^(10/3)' },
      ],
    },
    notes: 'The slip to expect is swapping the two jobs. Say "the denominator is the root, the numerator is the power", and have students write the root as its own line of working. Multiplying by the fraction is the other slip: 16^(3/2) is not 24. Root first is a choice that keeps the numbers small, not a rule.',
  },
  {
    title: 'Turn it over, key it in',
    skills: [4, 5],
    can: [4, 5],
    hook: {
      ask: 'Go up 12 keys on a piano, black and white, and the string shakes twice as fast. Each key multiplies the speed by the same number. Which number?',
      options: ['About 1.06', 'About 1.08', '2'],
      payoff: 'About 1.06. Twelve equal multiplications make 2, so the number is 2^(1/12). Type 2, the power key, then (1 ÷ 12), and you get 1.059… The other good guess is 1 + 1/12, which is about 1.08, but twelve of those make about 2.6. To go down one key you need 2^(−1/12), which is about 0.94. It is less than 1, but it is not negative.',
    },
    activity: {
      title: 'calculator detectives',
      kit: 'a calculator for each pair',
      steps: [
        'Work out 64^(−1/3) in your head.',
        'Four people tried it on a calculator and saw 4, −21.33…, 0.0052… and −4. What did each one do wrong?',
        'Make your own wrong screen for 36^(−1/2). Can your partner find the mistake?',
      ],
      listen: 'the right answer is 1/4, or 0.25. The mistakes are: no minus sign; multiplying by −1/3; no brackets, so the calculator did 64^(−1) ÷ 3; and making the answer negative. Agree what you expect before you press anything.',
    },
    routes: {
      build: [
        { q: '900^(−1/2): the square root of 900 is 30. Now do one divided by it.', a: '1/30' },
        { q: '125^(−1/3): the cube root of 125 is 5. Now do one divided by it.', a: '1/5' },
        { q: 'Calculator: type 45, the power key, then (1 ÷ 2). Round to 2 decimal places.', a: '6.71' },
      ],
      use: [
        { q: 'Work out 343^(−1/3).', a: '1/7' },
        { q: 'Work out 4^(−3/2).', a: '1/8' },
        { q: 'Calculator: find 50^(1/3), correct to 2 decimal places.', a: '3.68' },
      ],
      stretch: [
        { q: 'n^(−1/2) = 1/12. What is n?', a: '144' },
        { q: 'Work out 8^(−2/3) + 4^(−1/2), with no calculator.', a: '3/4: 1/4 + 1/2' },
        { q: 'What is the greatest whole number n for which n^(1/3) is less than 4.5?', a: '91: 4.5³ is 91.125' },
      ],
    },
    notes: 'The slip to expect is a negative answer. Write 100^1 = 100, 100^0 = 1 and 100^(−1) = 1/100 on the board: the values shrink but never go below zero. On a calculator, no brackets round the fraction is the mistake to hunt for. A rough answer first catches it.',
  },
  {
    title: 'Mixed practice: how long is a year?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Imagine a planet 9 times as far from the Sun as the Earth is. How many Earth years would it take to go once round the Sun?',
      options: ['9 years', '27 years', '81 years'],
      payoff: '27 years. Count distances in Earth distances, and the year is the distance to the power 3/2. So 9^(3/2) = 3³ = 27. Why not 9? The trip is 9 times as long, and the planet also moves at only 9^(−1/2), or one third, of the Earth’s speed. Saturn is about 9.5 times as far out as we are, and 9.5^(3/2) is about 29. Its year really is about 29 of ours.',
    },
    deeper: {
      q: 'A cube has a volume of V cm³. Explain why its surface area is 6 × V^(2/3) cm². Then find the cube that has the same number for its volume and its surface area.',
      a: 'One edge is V^(1/3). One face is that squared, which is V^(2/3), and there are 6 faces. For the same number, the edge cubed must equal 6 times the edge squared, so the edge is 6 cm. The volume is 216 cm³ and the area is 6 × 36 = 216 cm².',
    },
    notes: 'In question 32, a fourth root is a square root taken twice. In question 33, draw the cube and find its edge first. In question 34, raise both heights to the power 6, so that the roots disappear: whole numbers are easy to compare. In question 35, write 81 and 27 as powers of 3.',
  },
];
