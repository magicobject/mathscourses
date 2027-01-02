// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Everything must go right',
    skills: [1, 2],
    can: [1, 2, 4],
    hook: {
      ask: 'A machine has 10 parts. Each one works with probability 0.9, whatever the others do. The machine runs only if all 10 work. How likely is it to run?',
      options: ['About 90%', 'About 65%', 'About 35%'],
      payoff: 'About 35%. All ten must work and they are independent, so multiply: 0.9 × 0.9 and so on, ten times, which is about 0.35. Each extra part takes away another tenth of what is left. Parts for spacecraft have to be far more reliable than that.',
    },
    activity: {
      title: 'last one standing',
      kit: 'a coin each',
      steps: [
        'Everyone stands. Before you start, predict how many will still be standing after 3 flips.',
        'Everyone flips. Heads: stay up. Tails: sit down. Repeat, and count after each flip. If the last few all sit at once, they share the win.',
        'How many flips would you expect to need before only one person is left? Play again and compare.',
      ],
      listen: 'each flip halves the number you expect. Three heads in a row has probability 1/2 × 1/2 × 1/2 = 1/8, so expect about 4 of a class of 32. After 5 flips, expect about 1. The winner is lucky, not skilful.',
    },
    routes: {
      build: [
        { q: 'Spinners show 1 to 4 and 1 to 6. In 24 cells, 4 show a match. Simplify 4/24.', a: '1/6' },
        { q: 'Rain is 0.2 and a late bus is 0.3, independently. Multiply for both.', a: '0.06' },
        { q: 'Heads is 1/2 and red on a spinner is 2/7. Multiply for both, then simplify.', a: '2/14 = 1/7' },
      ],
      use: [
        { q: 'Two fair dice are rolled. Find the chance that they differ by exactly 2.', a: '8/36 = 2/9' },
        { q: 'A fair dice is rolled twice. Find the chance that both rolls are more than 4.', a: '1/9' },
        { q: 'Two alarms each work with probability 0.8, independently. Find the chance of both.', a: '0.64' },
      ],
      stretch: [
        { q: 'A and B are independent. A is 3/4 and both is 1/2. Find the probability of B.', a: '2/3' },
        { q: 'How many flips in a row make "all heads" less likely than 1 in 1000?', a: '10: 1/1024' },
        { q: 'Two dice are multiplied. Which answers have a probability of exactly 1/9?', a: '6 and 12: 4 cells each' },
      ],
    },
    notes: 'The slip to expect is adding for "and". Ask "should both happening be more likely or less likely than one?" It can never be more, so adding cannot be right. Before multiplying, ask "does the first change the second?" If it does, they are not independent.',
  },
  {
    title: 'Paths that add up',
    skills: [3, 4],
    can: [3, 5],
    hook: {
      ask: 'You will play three games of chess and need two wins in a row. You beat your aunt 8 times in 10. You beat the club champion 4 times in 10. In which order should you play?',
      options: ['Aunt, champion, aunt', 'Champion, aunt, champion', 'It makes no difference'],
      payoff: 'Champion, aunt, champion. You must win the middle game, so make that the easy one. Win the first two: 0.4 × 0.8 = 0.32. Or lose, win, win: 0.6 × 0.8 × 0.4 = 0.192. Add the two paths: 0.512. The other order gives 0.8 × 0.4 + 0.2 × 0.4 × 0.8 = 0.384.',
    },
    activity: {
      title: 'random rock, paper, scissors',
      steps: [
        'In pairs, draw the 3 by 3 grid. Find the probability of a draw when you both choose at random.',
        'Draw a tree for two rounds: draw or not a draw. Work out the probability of 0, 1 and 2 draws.',
        'Play two rounds, nine times over. How close are you to what you expect?',
      ],
      listen: 'a draw is 3/9 = 1/3. No draws is 2/3 × 2/3 = 4/9, one draw is 2/9 + 2/9 = 4/9, and two draws is 1/9. They add up to 1. In nine goes, expect about 4, 4 and 1. Do people really choose at random?',
    },
    routes: {
      build: [
        { q: 'A dart hits red (0.15) or blue (0.4), never both. Add for red or blue.', a: '0.55' },
        { q: 'Two dice make 4 in 3 cells and 9 in 4 cells. Find the chance of 4 or 9.', a: '7/36' },
        { q: 'A shot scores (0.9) or misses (0.1). 0.9 × 0.1 = 0.09. Find exactly one score in two.', a: '0.09 + 0.09 = 0.18' },
      ],
      use: [
        { q: 'Two fair dice are rolled. Find the chance of a total of 3 or a total of 10.', a: '5/36' },
        { q: 'Take one from 2 red and 3 blue, put it back, take another. Find the chance of a match.', a: '13/25' },
        { q: 'Two trains are each late with probability 1/3, independently. Find exactly one late.', a: '4/9' },
      ],
      stretch: [
        { q: 'A bent coin is flipped twice. Two heads is 0.36. Find exactly one head.', a: '0.48: heads is 0.6' },
        { q: 'A bag has 1 red and some blue. With the first put back, two reds is 1/49. How many blue?', a: '6' },
        { q: 'With two dice, why is a total of 8 or a double not 5/36 + 6/36? What is it?', a: '10/36 = 5/18: 4 and 4 is both' },
      ],
    },
    notes: 'The slip to expect is mixing up when to multiply and when to add. Along a path, multiply. Between paths, add. Check every tree: the branches from one point add up to 1, and so do all the ends.',
  },
  {
    title: 'Mixed practice: a room full of birthdays',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: '23 people are in a room. How likely is it that at least two of them share a birthday?',
      options: ['About 6%', 'About 25%', 'About 50%'],
      payoff: 'About 50%. Find the chance that nobody shares. The second person misses the first with probability 364/365, the third misses both with 363/365, and so on. Multiply all 22 fractions and you get about 0.49. So a shared birthday is 1 − 0.49 = 0.51. 23 people make 253 pairs, and any pair will do. This takes all 365 days as equally likely.',
      see: { title: 'The birthday problem', path: 'big-ideas/birthday-problem.html' },
    },
    deeper: {
      q: 'You have only a bent coin, and nobody knows how bent. Two friends want a fair way to choose between them. How can you use this coin to make it exactly fair?',
      a: 'Flip it twice. Heads then tails: the first friend wins. Tails then heads: the second wins. If both flips match, start again. If heads is 0.7, the two paths are 0.7 × 0.3 and 0.3 × 0.7, both 0.21. The order of multiplying does not matter, so it is fair for any coin that can land both ways.',
    },
    notes: 'For questions 28, 29 and 30, "at least one" is quicker backwards: find the chance of none and take it from 1. In question 29, a phone that passes must pass both tests. Question 30 needs a calculator with a power key. In question 20, divide to undo the multiplying.',
  },
];
