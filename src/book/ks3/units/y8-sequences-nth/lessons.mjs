// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'The stack of cups',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'One paper cup is 12 cm tall. Put a second cup inside it and the stack is 13.5 cm tall. How tall is a stack of 50 cups?',
      options: ['Less than 1 metre', 'About 3 metres', '6 metres'],
      payoff: 'Less than 1 metre: 85.5 cm. Only the first cup adds its full 12 cm. Each of the other 49 adds just 1.5 cm, its rim. The heights are 12, 13.5, 15, 16.5 and so on, with a common difference of 1.5. The nth term is 1.5n + 10.5, and for n = 50 that is 75 + 10.5 = 85.5. 6 metres is 50 cups stood one on another with nothing hidden.',
    },
    activity: {
      title: 'two terms, one rule',
      steps: [
        'In secret, write an nth term such as 6n + 1. Choose a multiplier from 2 to 9 and a number from −5 to 5 to add.',
        'Tell your partner only the 1st and 3rd terms. They find the rule.',
        'Swap. Then try it with the 2nd and 5th terms.',
      ],
      listen: 'from the 1st term to the 3rd is two steps, so halve the gap. 7 and 19 are 12 apart, so each step is 6 and the rule is 6n + 1. From the 2nd to the 5th is three steps.',
    },
    routes: {
      build: [
        { q: '6, 13, 20, 27: every gap is 7, so start with 7n. 7 × 1 = 7. What must you take away?', a: '1, so 7n − 1' },
        { q: '8, 11, 14, 17: the gap is 3. 3 × 1 = 3, and you need 8. What must you add?', a: '5, so 3n + 5' },
        { q: '25, 21, 17: the common difference is 21 − 25.', a: '−4' },
      ],
      use: [
        { q: 'Find the nth term of 3, 11, 19, 27.', a: '8n − 5' },
        { q: 'Find the nth term of 12, 21, 30, 39.', a: '9n + 3' },
        { q: 'Is 1, 3, 6, 10 arithmetic? Say why.', a: 'No: the gaps are 2, 3 and 4' },
      ],
      stretch: [
        { q: '4, □, □, 37 is arithmetic. Find its nth term.', a: '11n − 7' },
        { q: 'Find the nth term of 2.5, 4, 5.5, 7.', a: '1.5n + 1' },
        { q: 'Add the sequences 2n + 3 and 5n − 1, term by term. What is the nth term now?', a: '7n + 2' },
      ],
    },
    notes: 'The slip to expect is using the first term, 6, as one of the numbers in the rule, so that 6, 13, 20 becomes 7n + 6 or 6n + 7. Write the times table under the sequence and ask "how far apart are they?" Test every rule on the 1st term and on one more.',
  },
  {
    title: 'Counting down',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'It is 30 °C on a beach near the equator. Going up a mountain, the air gets about 6 °C colder for every kilometre. Could there be snow up there?',
      options: ['No, it is far too hot', 'Yes, above about 2 km', 'Yes, above about 5 km'],
      payoff: 'Yes, above about 5 km. The temperatures at 1, 2, 3 and 4 km are 24, 18, 12 and 6 °C. At n kilometres it is 30 − 6n, and that is 0 when n = 5. Water freezes at 0 °C, so higher than that it can snow. Mount Kenya is almost on the equator and is a little over 5 km high, and snow does fall there.',
    },
    activity: {
      title: 'last one above zero',
      steps: [
        'Choose a start from 40 to 60 and a step from 3 to 9. Write the first four terms of a sequence that goes down by that step.',
        'Your partner finds the nth term. Then they predict the last term that is above zero, and its position.',
        'Count down aloud together to check. Swap.',
      ],
      listen: 'for 50, 43, 36, 29 the nth term is 57 − 7n. The last positive term comes from the biggest multiple of 7 below 57, which is 56. So n = 8 and the term is 1.',
    },
    routes: {
      build: [
        { q: '19, 15, 11, 7: start with −4n. When n = 1 that is −4. What do you add to get 19?', a: '23, so 23 − 4n' },
        { q: 'The nth term is 9n + 4. For the 20th term, 9 × 20 = 180. Add 4.', a: '184' },
        { q: '7n − 2 = 54, so 7n = 56. Which term is 54?', a: 'The 8th' },
      ],
      use: [
        { q: 'Find the nth term of 31, 25, 19, 13.', a: '37 − 6n' },
        { q: 'The nth term is 80 − 3n. Find the 15th term.', a: '35' },
        { q: 'The nth term is 6n + 7. Which term is 97?', a: 'The 15th' },
      ],
      stretch: [
        { q: 'The nth term is 100 − 8n. What is the first negative term?', a: '−4, the 13th term' },
        { q: 'A sequence goes down steadily. Its 3rd term is 20 and its 7th is 8. Find the nth term.', a: '29 − 3n' },
        { q: '3n + 5 and 40 − 4n have the same number in the same position. Where?', a: 'The 5th term: both are 20' },
      ],
    },
    notes: 'The slip to expect is losing the minus sign, so that 19, 15, 11 becomes 4n + 15. Ask "does your rule go up or down?" The 23 in 23 − 4n is one step more than the first term, 19, because one step has already been taken away when n = 1.',
  },
  {
    title: 'In or out?',
    skills: [5],
    can: [5],
    hook: {
      ask: 'Tear a sheet of paper into 4 pieces. Pick any piece and tear it into 4. Keep going, one piece at a time. Can you ever have exactly 50 pieces?',
      options: ['Yes, if you keep going', 'Only if you pick the right pieces', 'No, never'],
      payoff: 'No, never. Each go turns 1 piece into 4, so it adds 3, whichever piece you pick. After n goes there are 3n + 1 pieces: 4, 7, 10 and so on. 3n + 1 = 50 gives 3n = 49, and 49 is not a multiple of 3. You jump from 49 pieces to 52. You could have exactly 100, after 33 goes.',
    },
    activity: {
      title: 'the secret sequence',
      steps: [
        'In fours, pair against pair. Pair A writes a secret nth term. The multiplier is from 2 to 6 and the number added is from 1 to 9.',
        'Pair B calls out numbers. Pair A says only "in" or "out". Count the calls until pair B finds the rule.',
        'Swap jobs. Fewest calls wins. If it is a tie, play again.',
      ],
      listen: 'good callers go in order from 20: 20, 21, 22. The gap between one "in" and the next is the common difference. For 4n + 3 those are 23 and 27. Then they call smaller numbers, to find where the sequence starts.',
    },
    routes: {
      build: [
        { q: 'Is 61 in 4n + 5? 4n = 56. Divide by 4.', a: 'Yes: n = 14, the 14th term' },
        { q: 'Is 80 in 7n + 1? 7n = 79. Is 79 in the 7 times table?', a: 'No, so 80 is not in it' },
        { q: '5n + 3 gives 8, 13, 18, 23. Look at the last digits. Is 94 in it?', a: 'No: they all end in 3 or 8' },
      ],
      use: [
        { q: 'Is 75 a term of 6n + 3?', a: 'Yes, the 12th' },
        { q: 'Is 90 a term of 8n − 2?', a: 'No: 92 ÷ 8 = 11.5' },
        { q: 'Is 11 a term of 50 − 3n?', a: 'Yes, the 13th' },
      ],
      stretch: [
        { q: 'With no equation, explain why 1001 is not in 4n + 6.', a: '4n + 6 is always even' },
        { q: 'How many terms of 9n + 4 are between 100 and 200?', a: '11, from 103 to 193' },
        { q: '25 and 46 are both in an + 4. a is a positive whole number. What could it be?', a: '1, 3, 7 or 21' },
      ],
    },
    notes: 'The slip to expect is "40 is not a multiple of 3, so it is not in 3n + 1". Take the 1 off first, then ask. Ask for a reason every time. "n is 16.3, and there is no 16.3rd term" is a proof. "I kept going and did not see it" is not.',
  },
  {
    title: 'Mixed practice: hunting for squares',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'The sequence 3n + 2 goes 5, 8, 11, 14, 17 and never ends. How many of its terms are square numbers?',
      options: ['None', 'Just a few', 'More and more, for ever'],
      payoff: 'None. Every term of 3n + 2 leaves a remainder of 2 when you divide it by 3. Now divide the squares 1, 4, 9, 16, 25, 36 by 3. The remainders are 1, 1, 0, 1, 1, 0. That pattern never changes, because the remainder of a square depends only on the remainder of the number you squared. So no square ever leaves 2.',
    },
    deeper: {
      q: 'Multiply any two terms of 4n + 1, such as 5 × 9. Is the answer always in the sequence? Now multiply two terms of 4n + 3. Where does the answer go?',
      a: '5 × 9 = 45 is in 4n + 1, and it always happens. The terms are 1 more than a multiple of 4, and remainders multiply: 1 × 1 = 1. For 4n + 3, take 7 × 11 = 77. The remainders give 3 × 3 = 9, which leaves 1 when you divide by 4. So the answer is always in 4n + 1, and never in 4n + 3.',
    },
    notes: 'In question 26, the 1st term to the 6th is five steps, not six. In question 32, solve 7n − 3 = 100 first, then take the next whole n. For question 34, list both sequences until they share two numbers, and look at the gap. In question 35, ask which numbers are odd and which are even.',
  },
];
