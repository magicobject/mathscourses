// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'The flea that keeps turning back',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A flea starts at 0 on a number line. It jumps forward 1, back 1/2, forward 1/4, back 1/8, and so on. Each jump is half as long as the last. Which number does it get closer and closer to?',
      options: ['1/2', '2/3', '3/4', 'It never settles'],
      payoff: '2/3. It lands on 1, 1/2, 3/4, 5/8, 11/16 and so on. Now measure how far past 2/3 each landing is: 1/3, −1/6, 1/12, −1/24. Every time, the gap is multiplied by −1/2. The sign keeps changing, so it swaps sides. The size keeps halving, so it closes in.',
    },
    activity: {
      title: 'three cards',
      kit: 'scrap paper for three cards for each pair',
      steps: [
        'Write −1/2, 3/4 and −2/3 on three cards. Choose two cards and one of +, −, × or ÷.',
        'Find the greatest answer you can make. Then find the smallest.',
        'Now make the answer that is closest to 0.',
      ],
      listen: 'signs first, sizes second. The greatest is 3/4 − (−2/3) = 17/12, because taking away a negative adds. The smallest is 3/4 ÷ (−1/2) = −3/2. The closest to 0 is 3/4 + (−2/3) = 1/12.',
    },
    routes: {
      build: [
        { q: '−3/8 + 1/4: in eighths, that is −3/8 + 2/8.', a: '−1/8' },
        { q: '−5/6 × 3/10: different signs, and 15/60 to simplify.', a: '−1/4' },
        { q: '−3/4 ÷ 9/8 is the same as −3/4 × 8/9. Multiply.', a: '−2/3' },
      ],
      use: [
        { q: 'Work out 1/4 − 5/6.', a: '−7/12' },
        { q: 'Work out −2/7 × (−7/10).', a: '1/5' },
        { q: 'Work out 5/9 ÷ (−2/3).', a: '−5/6' },
      ],
      stretch: [
        { q: 'Two fractions add up to −1/6. One of them is 3/4. What is the other?', a: '−11/12' },
        { q: 'Twenty lots of −1/2 are multiplied together. Is the answer positive? Is it nearer 0 or 1?', a: 'Positive, and very near 0' },
        { q: 'Two negative fractions multiply to make 1/6. Find two different pairs.', a: 'For example, −1/2 and −1/3, or −1/4 and −2/3' },
      ],
    },
    notes: 'The slip to expect is using "two negatives make a positive" when adding. −1/2 − 1/3 is two steps down, so it is lower still. Keep a number line on the board for adding, and keep the sign rules for × and ÷. Ask for the sign of every answer before anyone works out its size.',
  },
  {
    title: 'Half as cold?',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'It is −8°C today. Tomorrow the number on the thermometer will be half of today’s number. Will tomorrow be warmer or colder?',
      options: ['Warmer', 'Colder', 'The same'],
      payoff: 'Warmer. 1/2 of −8 is −4, and −4 is higher than −8 on the number line. Halving brings a number closer to 0. For a positive number that is down, but for a negative number it is up. Double −8 is −16, which is colder.',
    },
    activity: {
      title: 'all roads lead to −30',
      steps: [
        'Say a fraction, such as 3/5. Your partner finds the amount that makes "3/5 of □ = −30" true.',
        'Swap. You may use a negative fraction. Choose one that gives a whole-number amount.',
        'How do you choose a fraction that is sure to work?',
      ],
      listen: 'working backwards: divide −30 by the numerator, then multiply by the denominator. 3/5 of −50 is −30, and −5/6 of 36 is −30. Any numerator that divides into 30 is sure to work.',
    },
    routes: {
      build: [
        { q: '−1 1/4 × 2/5: −1 1/4 is −5/4. Now multiply.', a: '−1/2' },
        { q: '−0.7 × 0.6: 7 × 6 = 42. Put in the point and the sign.', a: '−0.42' },
        { q: '3/4 of −28: −28 ÷ 4 = −7. Now multiply by 3.', a: '−21' },
      ],
      use: [
        { q: 'Work out −2 1/2 ÷ 1 1/4.', a: '−2' },
        { q: 'Work out −4.5 ÷ 0.9.', a: '−5' },
        { q: 'Find −2/3 of −24.', a: '16' },
      ],
      stretch: [
        { q: 'What fraction of −45 is −27?', a: '3/5' },
        { q: 'Which is greater, −3.5 × 0.9 or −3.5 ÷ 0.9? Decide with no working.', a: '−3.5 × 0.9: it is closer to 0' },
        { q: 'I add a number to half of itself and get −7 1/2. What is the number?', a: '−5' },
      ],
    },
    notes: 'The slip to expect is reading −1 1/4 as −1 + 1/4. The minus sign belongs to all of it, so it is −5/4. Point to it on a number line: it is below −1, not above. For decimals, ask "about how big?" before the point goes in.',
  },
  {
    title: 'Mixed practice: always more than 1?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Pick any number that is less than 1. Work out 1 divided by your number. Is the answer always more than 1?',
      options: ['Yes, always', 'No, not always'],
      payoff: 'No, not always. 1 ÷ 1/2 = 2 and 1 ÷ 1/4 = 4, so "yes" feels right. But −1/2 is less than 1 too, and 1 ÷ (−1/2) = −2. The rule works for every number between 0 and 1. It fails for every negative number, and for 0 there is no answer at all. When someone says "any number", try a negative one.',
    },
    deeper: {
      q: '−1 and 1/2 are a strange pair: add them or multiply them, and you get the same answer. Check it. Then find a partner for −2, and one for −1/2. Is there a rule?',
      a: 'Both give −1/2. The partner of −2 is 2/3, because both answers are −4/3. The partner of −1/2 is 1/3, because both are −1/6. Rule: take away the sign, then divide by 1 more. So −2 gives 2 ÷ 3, and −3 gives 3/4.',
    },
    notes: 'In question 21, ask what undoes "multiply by −3/4". In question 29, track the balance after each step: −60, then 15, then the answer. In question 30, work out each bracket first, then count the minus signs. Nearly everything cancels.',
  },
];
