// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Too big to write out',
    skills: [1],
    can: [1],
    hook: {
      ask: 'Shuffle a pack of 52 cards really well. Has anyone, ever, had the cards in exactly that order before?',
      options: ['Yes, thousands of times', 'Yes, perhaps once or twice', 'Almost certainly not'],
      payoff: 'Almost certainly not. There are about 8 × 10^(67) different orders. That is an 8 followed by 67 zeros. The Universe is only about 4 × 10^(17) seconds old. If 8 billion people had shuffled once a second for all that time, they would have made about 3 × 10^(27) orders: almost none of them.',
    },
    activity: {
      title: 'the biggest box',
      kit: 'a dice for each pair',
      steps: [
        'Each draw four boxes: □.□□ × 10^(□). Take turns to roll. Write each number you roll in one of your boxes before you roll again.',
        'When your boxes are full, write your number out in full. The greater number wins. If it is a tie, play again.',
        'Play again, but now the smaller number wins. What is the greatest number anyone could make? And the smallest?',
      ],
      listen: 'the index box matters most, so that is the place for a 6. Each 1 more in the index makes the number 10 times as big. The greatest possible is 6.66 × 10^6, which is 6,660,000. The smallest is 1.11 × 10^1, which is 11.1.',
    },
    routes: {
      build: [
        { q: '640,000: A is 6.4. How many places does the point move?', a: '5 places, so 6.4 × 10^5' },
        { q: '2.07 × 10^4: multiply 2.07 by 10,000.', a: '20,700' },
        { q: '90,000,000: A is 9. Find the index.', a: '9 × 10^7' },
      ],
      use: [
        { q: 'Write 7,310,000 in standard form.', a: '7.31 × 10^6' },
        { q: 'Write 1.6 × 10^7 as an ordinary number.', a: '16,000,000' },
        { q: 'Write 84 million in standard form.', a: '8.4 × 10^7' },
      ],
      stretch: [
        { q: 'Write 356 × 10^4 in standard form.', a: '3.56 × 10^6' },
        { q: 'Add 1 to 9,999,999. Write the answer in standard form.', a: '1 × 10^7' },
        { q: 'How many whole numbers have index 2 when you write them in standard form?', a: '900 of them: 100 to 999' },
      ],
    },
    notes: 'The slip to expect is counting zeros instead of places, so 53,000 becomes 5.3 × 10^3. Count the places the point moves, then multiply back to check. The other slip is an A of 10 or more. Ask "is there just one digit in front of the point?"',
  },
  {
    title: 'Has the calculator gone wrong?',
    skills: [2, 3],
    can: [2, 3],
    hook: {
      ask: 'You type 1 ÷ 80,000 into a calculator. It shows 1.25E-5. What is it telling you?',
      options: ['There is an error', 'The answer is 1.25 − 5', 'The answer is a tiny number'],
      payoff: 'The answer is a tiny number. E stands for "times 10 to the power", so 1.25E-5 is 1.25 × 10^(−5), which is 0.0000125. Check the size: 1 shared into 80,000 parts has to be tiny. It could not be 1.25 − 5, which is negative.',
    },
    activity: {
      title: 'six questions',
      steps: [
        'Secretly write A × 10^n, where A is a whole number from 1 to 9 and n is −1, −2, −3, −4 or −5.',
        'Your partner asks yes or no questions, such as "Is it bigger than 2 × 10^(−3)?" Count the questions.',
        'Swap. Can you always find it in six questions or fewer?',
      ],
      listen: 'the index is hunted first, because it decides the size. There are 9 × 5 = 45 numbers. A question that cuts the list in half each time leaves 23, 12, 6, 3, 2, then 1, so six are always enough.',
    },
    routes: {
      build: [
        { q: '0.0084: A is 8.4 and the point moves 3 places right.', a: '8.4 × 10^(−3)' },
        { q: '5 × 10^(−4): that is 5 × 0.0001.', a: '0.0005' },
        { q: '3.9 × 10^4 or 8.8 × 10^3: which has the bigger index? Which is bigger?', a: '3.9 × 10^4, for both' },
      ],
      use: [
        { q: 'Write 0.000605 in standard form.', a: '6.05 × 10^(−4)' },
        { q: 'A calculator shows 6.4E-3. Write it out in full.', a: '0.0064' },
        { q: 'Smallest first: 4 × 10^(−2), 6 × 10^(−3), 5 × 10^(−2).', a: '6 × 10^(−3), 4 × 10^(−2), 5 × 10^(−2)' },
      ],
      stretch: [
        { q: 'Write 0.45 × 10^(−3) in standard form.', a: '4.5 × 10^(−4)' },
        { q: 'How many times as big as 6 × 10^(−7) is 6 × 10^(−3)?', a: '10,000 times' },
        { q: 'Write a number between 9 × 10^(−4) and 1 × 10^(−3), in standard form.', a: 'For example, 9.5 × 10^(−4)' },
      ],
    },
    notes: 'The slip to expect is thinking that 10^(−5) is bigger than 10^(−2), because 5 is bigger than 2. Write both out as decimals. Say it as a place: 10^(−3) is the thousandths place, so 6 × 10^(−3) has its 6 there.',
  },
  {
    title: 'Room for everyone?',
    skills: [4, 5],
    can: [4, 5],
    hook: {
      ask: 'All 8 billion people on Earth stand close together, 4 to every square metre. How much land would they cover?',
      options: ['One county, such as Derbyshire', 'The whole of Great Britain', 'The whole of Europe'],
      payoff: 'One county. 8 × 10^9 ÷ 4 = 2 × 10^9 square metres. A square kilometre is 1000 m by 1000 m, which is 10^6 square metres. So that is 2 × 10^9 ÷ 10^6 = 2 × 10^3, or 2000 square kilometres. Derbyshire is more than 2500, so everyone would fit.',
    },
    activity: {
      title: 'ten fingers',
      steps: [
        'Each hold up fingers on both hands, 1 to 5 on each. Your left hand is A and your right hand is the index. So 4 and 3 means 4 × 10^3.',
        'Multiply your two numbers and give the answer in standard form. Both of you must agree.',
        'Play again, but add. When is adding easy?',
      ],
      listen: '4 × 10^3 and 3 × 10^2 multiply to make 12 × 10^5, which is 1.2 × 10^6. Adding them is 4000 + 300 = 4.3 × 10^3. Adding is easy when the indices match, because only then can you just add the A parts.',
    },
    routes: {
      build: [
        { q: '(2 × 10^5) × (4 × 10^3): multiply 2 by 4. Add 5 and 3.', a: '8 × 10^8' },
        { q: '(9 × 10^8) ÷ (3 × 10^2): divide 9 by 3. Take 2 from 8.', a: '3 × 10^6' },
        { q: '5 × 10^4 + 6 × 10^3: that is 50,000 + 6000.', a: '5.6 × 10^4' },
      ],
      use: [
        { q: 'Work out (6 × 10^4) × (7 × 10^5).', a: '4.2 × 10^(10)' },
        { q: 'Work out (1 × 10^9) ÷ (4 × 10^3).', a: '2.5 × 10^5' },
        { q: 'Work out 9 × 10^5 − 3 × 10^4.', a: '8.7 × 10^5' },
      ],
      stretch: [
        { q: 'Work out (3 × 10^4)².', a: '9 × 10^8' },
        { q: '6 × 10^n + 5 × 10^n = 1.1 × 10^8. What is n?', a: '7' },
        { q: 'Two numbers in standard form multiply to 1 × 10^(10). Neither A is 1. Find a pair.', a: 'For example, 2 × 10^4 and 5 × 10^5' },
      ],
    },
    notes: 'Both skills are optional here: they are GCSE work. The slip to expect is adding the indices in an addition. Write the numbers out in full and it is clear at once. When A comes out as 12, share it as 1.2 × 10, and give that extra 10 to the index.',
  },
  {
    title: 'Mixed practice: a trick of the sky',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'The Sun and the Moon look about the same size in our sky. About how many times as wide as the Moon is the Sun really?',
      options: ['4 times', '40 times', '400 times'],
      payoff: '400 times. The Sun is about 1.4 × 10^6 km wide and the Moon is about 3.5 × 10^3 km wide. 1.4 ÷ 3.5 = 0.4 and 6 − 3 = 3, so that is 0.4 × 10^3 = 400. They look the same size because the Sun is also about 400 times as far away. That is why the Moon can just cover it in an eclipse.',
    },
    deeper: {
      q: 'Multiply two numbers in standard form. The new index is the sum of the two indices, or 1 more than that. Why can it never be 2 more? What can happen when you divide?',
      a: 'Each A is at least 1 and less than 10, so the two As multiply to at least 1 and less than 100. Below 10, the sum is right. From 10 up, you add 1. It never reaches 100, so never 2. Dividing the As gives more than 1/10 and less than 10. So the index is the difference, or 1 less than that.',
    },
    notes: 'Questions 24, 25, 27, 28, 30, 31 and 34 need only the first three skills. The rest are optional GCSE work. In question 33, find how many photos fit on an empty card first. In question 34, count those with index 2 and those with index 3 separately.',
  },
];
