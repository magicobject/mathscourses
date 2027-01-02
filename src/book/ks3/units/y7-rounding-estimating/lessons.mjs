// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Near enough',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'A headline says 50,000 people came to a concert. The number was rounded to the nearest 10,000. What is the greatest number who could have been there?',
      options: ['50,000', '50,499', '54,999'],
      payoff: '54,999. Every whole number from 45,000 to 54,999 rounds to 50,000 to the nearest 10,000. The real crowd could be up to 5000 people smaller than the headline says, or 4999 bigger.',
    },
    activity: {
      title: 'rounding duel',
      steps: [
        'In pairs, one of you writes a number with 3 decimal places, such as 4.836.',
        'Your partner rounds it to the nearest whole number, to 1 decimal place and to 2 decimal places.',
        'Check together, then swap. Try to write a number that is hard to round.',
      ],
      listen: 'the hardest numbers have 9s in them, such as 3.996, because rounding up carries. Ask why the answer to 2 decimal places is 4.00 and not 4.',
    },
    routes: {
      build: [
        { q: '6284 is between 6200 and 6300. Which hundred is nearer?', a: '6300' },
        { q: '3.748 to 1 decimal place: look at the 4. Is it 3.7 or 3.8?', a: '3.7' },
        { q: '0.926 to 2 decimal places: look at the 6. Is it 0.92 or 0.93?', a: '0.93' },
      ],
      use: [
        { q: 'Round 45,500 to the nearest 1000.', a: '46,000' },
        { q: 'Round 15.0837 to 2 decimal places.', a: '15.08' },
        { q: 'Round 7.95 to 1 decimal place.', a: '8.0' },
      ],
      stretch: [
        { q: 'Find a number less than 5 that rounds to 5.00 to 2 decimal places.', a: 'Any from 4.995 up to 5, such as 4.997' },
        { q: 'How many whole numbers round to 70 to the nearest 10?', a: '10 of them: 65 to 74' },
        { q: 'A whole number is 3000 to the nearest 1000 and 2500 to the nearest 100. What could it be?', a: 'Any from 2500 to 2549' },
      ],
    },
    notes: 'Draw the two neighbours first and ask which is nearer. The rule about 5 or more then has a reason. Watch for 7.95 to 1 decimal place: the answer is 8.0, and the zero matters because it says how exactly you rounded. Only the next digit decides, never the ones after it.',
  },
  {
    title: 'Estimate first',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'How many times does a heart beat in a year?',
      options: ['About 400,000', 'About 4 million', 'About 40 million'],
      payoff: 'About 40 million. Say 80 beats a minute. 80 × 60 is about 5000 an hour. 5000 × 20 is 100,000 a day, rounding 24 hours to 20. Then 100,000 × 400 is 40 million, rounding 365 days to 400.',
      see: { title: 'How many times does your heart beat in a day?', path: 'big-ideas/heartbeats.html' },
    },
    activity: {
      title: 'fine or sabotage?',
      kit: 'a calculator for each pair',
      steps: [
        'In pairs, one of you writes a multiplication such as 38 × 61 and finds the answer with a calculator.',
        'Read it out. Either tell the truth, or sabotage it by making the answer 10 times too big or too small.',
        'Your partner has ten seconds to estimate and say "fine" or "sabotage". Then swap.',
      ],
      listen: 'both numbers rounded to 1 significant figure before multiplying, and "about 2400, so 231.8 cannot be right".',
    },
    routes: {
      build: [
        { q: '0.00713: the first digit that is not zero is 7. Round to 1 significant figure.', a: '0.007' },
        { q: '8361: keep the 8 and look at the 3. Round to 1 significant figure.', a: '8000' },
        { q: '6.8 × 42 is about 7 × 40. What is the estimate?', a: '280' },
      ],
      use: [
        { q: 'Round 0.0759 to 1 significant figure.', a: '0.08' },
        { q: 'Estimate 388 ÷ 21.', a: '400 ÷ 20 = 20' },
        { q: 'Estimate 48.7 × 0.93.', a: '50 × 0.9 = 45' },
      ],
      stretch: [
        { q: 'Without working it out: is 30 × 70 more or less than 28 × 66? How do you know?', a: 'More: both numbers were rounded up' },
        { q: 'Estimate 5.9 × 31 ÷ 18.7.', a: '6 × 30 ÷ 20 = 9' },
        { q: 'Estimate how many minutes you spend at school in a year. List what you assume.', a: '400 a day × 200 days is about 80,000' },
      ],
    },
    notes: 'The first significant figure is the first digit that is not zero, so the zeros at the front of 0.0759 do not count. After rounding 8361, zeros keep the 8 in the thousands place: 8000, not 8. An estimate is meant to be quick. If a student wants to be more exact, ask what the estimate is for.',
  },
  {
    title: 'Mixed practice: how far out could you be?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'Two whole numbers are each rounded to the nearest 10. The rounded numbers are 20 and 30, so the total is about 50. What is the greatest the real total could be?',
      options: ['50', '54', '58'],
      payoff: '58, from 24 + 34. Each number can be up to 4 more than its rounded value, and the two gaps add up. Rounding early in a calculation can push the answer further out than you expect.',
    },
    deeper: {
      q: 'A rectangle measures 8 cm by 5 cm, each to the nearest centimetre. Between which two values does its real area lie? You may use a calculator.',
      a: 'From 7.5 × 4.5 = 33.75 up to 8.5 × 5.5 = 46.75 square centimetres. So "40" could be out by more than 6 either way.',
    },
    notes: 'Flip it is the heart of this lesson: a rounded number is a whole range of numbers in disguise. Draw the range on a number line, with its two ends. That picture comes back at GCSE as bounds. For question 30, ask students to try a number just below the place where rounding changes.',
  },
];
