// "I want to know more" panel for Counting in 4s, 8s, 50s and 100s; 10 or 100 more or less (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how long it would take to count out loud all the way to 1000. If you say one number every second, it would take more than 16 minutes, with no break. If you count in 10s you only say 100 numbers.</p>`,
  next: {
    'y3-tables-3-4-8': `counting in 4s and 8s turns into the 4 and 8 times tables.`,
    'y4-counting': `you will count in 6s, 7s, 9s, 25s and 1000s.`,
  },
  ks3: [
    { id: 'y7-sequences', why: `a count that goes up by the same step each time is called a sequence, and you will find rules for them.` },
  ],
  everyday: [
    { where: `Cars`, note: `A car has 4 wheels, so counting in 4s tells you how many wheels are in a car park.` },
    { where: `Spiders`, note: `A spider has 8 legs, so counting in 8s tells you how many legs a group of spiders has.` },
  ],
  puzzle: {
    q: `<p>Pip counts in 8s from 0 and says 8, 16, 24, 32, 40 and so on, up to 80. Write down only the ones digit of each number Pip says. What pattern do you see? Use the pattern to work out the ones digit of the 13th number Pip says, without counting all the way.</p>`,
    hint: `<p>Look for the place where the ones digits start to repeat. How many numbers are in one go of the pattern?</p>`,
    a: `<p>The ones digits are 8, 6, 4, 2, 0, 8, 6, 4, 2, 0. The pattern 8, 6, 4, 2, 0 repeats every 5 numbers. The 13th number is 5 + 5 + 3, so it is the 3rd number in the pattern, and the 3rd ones digit is 4. To check, count on from 80: 88, 96, 104. The 13th number is 104, and it ends in 4.</p>`,
  },
};
