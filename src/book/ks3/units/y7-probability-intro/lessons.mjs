// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'How likely is that?',
    skills: [1, 2],
    can: [1, 2, 3],
    hook: {
      ask: 'You roll a fair dice. Which number is the hardest to roll?',
      options: ['6', '1', 'They are all the same'],
      payoff: 'They are all the same. A fair dice has 6 equally likely outcomes, so each number has a probability of 1/6. A 6 feels harder because in many games it is the one you wait for. You are comparing one number with the other five together.',
    },
    activity: {
      title: 'the human scale',
      steps: [
        'One wall is 0 and the opposite wall is 1. Everyone stands where they think "a fair dice lands on 3 or more" belongs.',
        'Move for "a fair dice lands on less than 7". Then move for "the day after Monday is Sunday".',
        'In pairs, invent an event for a place your teacher points to. Does another pair agree?',
      ],
      listen: '3, 4, 5 and 6 all work, so the first is 4/6, which is 2/3: a little past the middle. Less than 7 is at the 1 wall and Sunday is at the 0 wall. Ask anyone in the middle: are your two outcomes equally likely, or are there just two of them?',
    },
    routes: {
      build: [
        { q: 'A bag has 4 red and 12 blue counters. Simplify 4/16 for the probability of red.', a: '1/4' },
        { q: '2, 3 and 5 on a dice are prime. Simplify 3/6 for the probability of a prime.', a: '1/2' },
        { q: '7 of 10 cards are blue. Write 7/10 as a decimal. Is blue likely or unlikely?', a: '0.7, so likely' },
      ],
      use: [
        { q: 'One of 30 cards, numbered 1 to 30, is picked. Find the probability of a square number.', a: '1/6' },
        { q: 'A letter is picked from PROBABILITY. What is the chance of a B or an I?', a: '4/11' },
        { q: 'A spinner has 5 equal sections. 2 are green. Write the chance of green as a percentage.', a: '40%' },
      ],
      stretch: [
        { q: 'Which bag gives the better chance of red: 3 red and 5 blue, or 4 red and 7 blue?', a: '3 and 5: 0.375 beats 0.364' },
        { q: 'A bag has 5 red and 4 blue. How many reds must you add to make the chance of red 3/4?', a: '7: that is 12 out of 16' },
        { q: 'A fair spinner has 1 to 12. Invent events with probabilities of 1/3 and 1/4.', a: 'For example, multiples of 3 and of 4' },
      ],
    },
    notes: 'The slip to expect is counting the kinds of outcome, not the outcomes: "red or blue, so it is a half". Ask "how many counters are there?" first. Another slip is writing 4/12 for 4 red and 12 blue. The denominator counts everything in the bag.',
  },
  {
    title: 'Something has to happen',
    skills: [3, 4],
    can: [4, 5],
    hook: {
      ask: 'A prize is behind one of three doors. You pick a door. The host knows where the prize is, and always opens an empty one you did not pick. Then you may swap to the other closed door. Should you?',
      options: ['Stay', 'Swap', 'It makes no difference'],
      payoff: 'Swap. The probability that your first pick is right is 1/3, so the probability that it is not right is 2/3. Each time it is not right, the prize must be behind the other closed door. So swapping wins 2/3 of the time.',
      see: { title: 'Three doors: should you switch?', path: 'big-ideas/three-doors.html' },
    },
    activity: {
      title: 'play the host',
      kit: 'three scraps of paper for each pair',
      steps: [
        'Mark one scrap as the prize. The host puts all three face down and remembers which it is.',
        'Your partner picks one. The host turns over an empty one that was not picked. Your partner always swaps.',
        'Play 10 rounds and count the wins. Add up the results for the whole class.',
      ],
      listen: 'ten rounds is too few to be sure, so use the class total. It should be nearer 2/3 than 1/2. Do not settle why yet. Ask: "How often is the first pick wrong?"',
    },
    routes: {
      build: [
        { q: 'The chance of a win is 0.45 and of a draw is 0.25. That is 0.7. Find the chance of a loss.', a: '0.3' },
        { q: 'The chance a bus is late is 0.12. Work out 1 − 0.12 for not late.', a: '0.88' },
        { q: 'The chance of red is 5/9. Write 1 as 9/9. Find the chance of not red.', a: '4/9' },
      ],
      use: [
        { q: 'The chance of blue is 0.2, green 0.05 and white 0.6. The rest is red. Find red.', a: '0.15' },
        { q: 'The chance of red is 1/2 and of blue is 1/3. The rest is green. Find green.', a: '1/6' },
        { q: 'The chance a train is late is 7%. Find the chance it is not late.', a: '93%' },
      ],
      stretch: [
        { q: 'A spinner is red or blue. Red is 3 times as likely as blue. Find both chances.', a: 'Red 3/4, blue 1/4' },
        { q: 'Each of three outcomes is twice as likely as the one before. Find all three.', a: '1/7, 2/7 and 4/7' },
        { q: 'Counters are red, blue or green. Not red is 0.7 and not blue is 0.6. Find green.', a: '0.3: red 0.3, blue 0.4' },
      ],
    },
    notes: 'The slip to expect is sharing what is left without checking that every outcome is listed. Ask "could anything else happen?" Students often write 1 − 0.05 as 0.5, so line up the hundredths.',
  },
  {
    title: 'Mixed practice: is it fair?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'You flip two fair coins. What is the probability of getting one head and one tail?',
      options: ['1/4', '1/3', '1/2'],
      payoff: '1/2. It looks as if there are three results: two heads, two tails, or one of each. But they are not equally likely. List each coin in order: HH, HT, TH, TT. Two of the four have one of each, so it is 2/4. To see it, use two coins that look different.',
    },
    deeper: {
      q: 'Three friends can share one fair dice: two numbers each. Invent a fair way for it to choose one of four friends. Then try five friends, then seven.',
      a: 'For example, four: take one number each and roll again on a 5 or 6. Five: roll again on a 6. Seven: roll twice. There are 6 × 6 = 36 equally likely results in order. Give each friend 5 of them, which uses 35, and start again on the last one.',
    },
    notes: 'In questions 28 and 29, find the share of the bag that the known counters make, then build the whole bag. For question 30, make the three cards and count red faces, not cards. There are 3 red faces and 2 of them have red behind. The puzzle in "I want to know more" on the unit page is also about coins, so keep that closed until the end.',
  },
];
