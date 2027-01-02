// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Does it always work?',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: '11² = 121, 111² = 12321 and 1111² = 1234321. Will the answers go on climbing up to a middle digit and back down like this, for any number of 1s?',
      options: ['Yes, for ever', 'No, it breaks with five 1s', 'No, it breaks with ten 1s'],
      payoff: 'It breaks with ten 1s. Nine 1s squared is 12345678987654321. With ten 1s the middle column adds up to 10, so a 1 is carried and the pattern is spoiled: 1234567900987654321. Nine cases that work are not a proof, and one that fails is enough to end it.',
    },
    activity: {
      title: 'what is my rule?',
      steps: [
        'Your teacher has a secret rule about three numbers. 2, 4, 6 fits it. In pairs, write a guess for the rule.',
        'Take turns to call out three numbers. Your teacher says only "fits" or "does not fit".',
        'Call the rule only when you are sure. Then make a rule of your own and try it on your partner.',
      ],
      listen: 'the rule is "each number is bigger than the one before". Most of us think of "add 2" and test only numbers that should fit, such as 10, 12, 14. The best test is one you expect to fail, such as 1, 2, 50 or 6, 4, 2.',
    },
    routes: {
      build: [
        { q: '5, 8, 11, 14 goes up by 3, so try 3n. That gives 3 first, not 5. Write the rule.', a: '3n + 2' },
        { q: '"Every multiple of 3 is odd." Test 3, then 6. What does 6 show?', a: 'It is false: 6 is a counter-example' },
        { q: 'A rule is 6n − 1. Does it fit 5, 11, 17, 23? Test it with n = 4.', a: '6 × 4 − 1 = 23, so it fits' },
      ],
      use: [
        { q: 'Write a rule for 9, 16, 23, 30.', a: '7n + 2' },
        { q: 'Find a counter-example: "Every multiple of 4 is a multiple of 8."', a: 'For example, 12' },
        { q: 'Octagons in a row share sides: 8, 15, 22 sticks. How many sticks for 20 octagons?', a: '141, from 7n + 1' },
      ],
      stretch: [
        { q: 'Write a rule for 3, 8, 15, 24.', a: 'n² + 2n, or (n + 1)² − 1' },
        { q: '"n² is always bigger than 2n." Which positive whole numbers show this is false?', a: 'Only 1 and 2' },
        { q: 'Find a rule that gives 10, 20, 30 for n = 1, 2, 3, but does not give 40 next.', a: 'For example, 10n + (n − 1)(n − 2)(n − 3): 46' },
      ],
    },
    notes: 'The slip to expect is writing n + 3 for "goes up by 3". Put in n = 1 and n = 2 and it shows at once. Praise anyone who breaks a rule, their own most of all. Finding where an idea fails is real mathematics.',
  },
  {
    title: 'Can you trust a formula?',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A baby weighs 3.5 kg at birth and 7 kg at 5 months. It has doubled. Suppose it went on doubling every 5 months. What would it weigh on its 5th birthday?',
      options: ['About 40 kg', 'About 400 kg', 'About 14,000 kg'],
      payoff: 'About 14,000 kg, as heavy as two or three elephants. 5 years is 60 months, so that is 12 doublings, and 3.5 × 2^(12) = 14,336. The working is right but the model is wrong. Babies grow fast at first and then slow down. A model is only good for the part of life it was made for.',
    },
    activity: {
      title: 'ten pence exactly',
      steps: [
        'You have plenty of 1p, 2p, 5p and 10p coins. On your own, in silence, list every way to make exactly 10p. You have two minutes.',
        'Compare with a partner. Did you miss any, or write one twice?',
        'Agree an order that proves you have them all. Write the list again in that order.',
      ],
      listen: 'there are 11 ways. Start with the biggest coin: 10p is 1 way, two 5ps is 1, one 5p gives 3, and no 5p gives 6. "I cannot think of any more" is not a proof, but a good order is.',
    },
    routes: {
      build: [
        { q: 'A boat costs C = 12 + 3n pounds for n hours. Work out 12 + 3 × 8 for 8 hours.', a: '£36' },
        { q: 'X costs 24 + 2n pounds and Y costs 5n. They are equal when 3n = 24. Find n.', a: '8' },
        { q: 'Use two different digits from 4, 7, 9: 47, 49, 74 and so on. How many numbers in all?', a: '6: also 79, 94 and 97' },
      ],
      use: [
        { q: 'X costs £18 plus £4 an hour. Y costs £6 an hour. When do they cost the same?', a: 'At 9 hours' },
        { q: 'Six people all play each other once. How many matches is that?', a: '15' },
        { q: 'You have 4 hats and 5 scarves. How many ways can you wear one of each?', a: '20' },
      ],
      stretch: [
        { q: 'A tank holds L = 200 − 8t litres after t minutes. When does this stop making sense?', a: 'After 25 minutes: it is empty' },
        { q: 'How many 3-digit numbers have digits that add up to 3?', a: '6: 102, 111, 120, 201, 210, 300' },
        { q: 'X is £40. Y is £10 plus £2.50 an hour. For how long is X the cheaper one?', a: 'For more than 12 hours' },
      ],
    },
    notes: 'For modelling, the slip is to trust the answer because the working was right. Always ask "could that really happen?" For listing, the slip is to jump about. Keep one thing fixed, change the rest, and only then move on.',
  },
  {
    title: 'Mixed practice: count the squares',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'How many squares are there on a chessboard? It has 8 rows of 8, but squares of every size count, and they may overlap.',
      options: ['64', '65', '204'],
      payoff: '204. Count by size. There are 8 × 8 = 64 small ones. A 2 by 2 square can sit in 7 × 7 = 49 places, a 3 by 3 in 6 × 6 = 36, and so on down to 1 for the whole board. 64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 204.',
      see: { title: 'How many squares on a chessboard?', path: 'big-ideas/squares-on-a-chessboard.html' },
    },
    deeper: {
      q: 'In question 28 you counted the rectangles on a 3 by 3 grid. Count them for 1 by 1, 2 by 2 and 4 by 4 too. What kind of numbers are they? Can you say why?',
      a: '1, 9, 36 and 100: all square numbers, 1², 3², 6² and 10². To make a rectangle, choose two of the lines going up and two of the lines going across. A 4 by 4 grid has 5 of each, which gives 10 pairs, so 10 × 10 = 100. There is always the same number of pairs each way.',
    },
    notes: 'In question 21, try groups of 2, 3 and 4 people and look for a pattern. In question 28, list by size, or choose two lines each way. In question 29, write the income and the costs separately, then make them equal. In question 30, count the level squares first, then hunt for tilted ones.',
  },
];
