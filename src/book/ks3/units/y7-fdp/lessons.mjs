// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Three names, one number',
    skills: [1, 2],
    can: [1, 2, 5],
    hook: {
      ask: 'Turn 1/2, 1/3, 1/4 and so on up to 1/10 into decimals. How many of those nine decimals go on for ever?',
      options: ['None', '4', '7'],
      payoff: '4: 1/3, 1/6, 1/7 and 1/9. The other five stop, because 2, 4, 5, 8 and 10 all divide exactly into 10, 100 or 1000. However many zeros you add, 3, 6, 7 and 9 never divide in exactly.',
    },
    activity: {
      title: 'three-way ping-pong',
      steps: [
        'Get into threes. One of you is fractions, one is decimals and one is percentages.',
        'One person says a number in their own form, such as 3/5. The other two say it in theirs.',
        'Take turns to start. Swap jobs after every three numbers, and speed up.',
      ],
      listen: '0.6 and 60% for 3/5. Two slips to catch are 0.5 called 5%, and 1/5 called 0.5 or 15%. Ready for more? Try 1/8, which is 0.125 and 12.5%.',
    },
    routes: {
      build: [
        { q: '19/20: 20 × 5 = 100, so work out 19 × 5. What percentage is it?', a: '95%' },
        { q: '0.24 is 24/100. Divide the numerator and the denominator by 4.', a: '6/25' },
        { q: '9/4 means 9 ÷ 4. Write it as a decimal.', a: '2.25' },
      ],
      use: [
        { q: 'Write 21/25 as a percentage.', a: '84%' },
        { q: 'Write 0.44 as a fraction in its simplest form.', a: '11/25' },
        { q: 'Write 24/30 as a percentage.', a: '80%' },
      ],
      stretch: [
        { q: 'Which of 7/12, 7/16 and 7/35 are decimals that stop?', a: '7/16 and 7/35, which is 1/5' },
        { q: 'Write 1/40 as a decimal. Use it to write 17/40 as a decimal.', a: '0.025 and 0.425' },
        { q: 'A fraction is equal to 36%. Its numerator and denominator add up to 102. What is it?', a: '27/75' },
      ],
    },
    notes: 'A fraction is a division, so 3/8 is 3 ÷ 8. Students often divide the bigger number by the smaller, whichever is the numerator. Ask first: is this fraction more or less than 1? "Per cent" means "out of 100", so go through hundredths whenever the denominator allows it. The opening question is also in "I want to know more" on the unit page, so keep that closed until the end.',
  },
  {
    title: 'Which is the best deal?',
    skills: [3, 4],
    can: [3, 4],
    hook: {
      ask: 'Three shops sell the same £60 trainers. Shop A takes 1/3 off. Shop B takes 30% off. Shop C multiplies the price by 0.65. Which shop is cheapest?',
      options: ['Shop A', 'Shop B', 'Shop C'],
      payoff: 'Shop C. Write all three as the percentage taken off. 1/3 is about 33%, Shop B takes 30%, and paying 0.65 of the price means 35% off. The prices are £40, £42 and £39.',
      see: { title: 'One number, three ways to write it', path: 'big-ideas/three-ways-one-number.html' },
    },
    activity: {
      title: 'squeeze',
      steps: [
        'In pairs, one of you names a fraction and a decimal between 0 and 1, such as 1/4 and 0.4.',
        'The other names a percentage that fits between them, such as 30%.',
        'Now squeeze it: name a fraction or a decimal between 1/4 and 30%. Keep taking turns. Who gets stuck?',
      ],
      listen: 'nobody ever has to get stuck. 25.5% fits between 25% and 26%, and there is always another. Students should change everything to one form before they compare.',
    },
    routes: {
      build: [
        { q: '0.07 × 100 = ? Write 0.07 as a percentage.', a: '7%' },
        { q: '42.5%: divide 42.5 by 100 to write it as a decimal.', a: '0.425' },
        { q: '1/4 = 0.25, 0.3 = 0.30 and 28% = 0.28. Put 1/4, 0.3 and 28% in order, smallest first.', a: '1/4, 28%, 0.3' },
      ],
      use: [
        { q: 'Write 0.045 as a percentage.', a: '4.5%' },
        { q: 'Write 130% as a decimal.', a: '1.3' },
        { q: 'Put 0.6, 5/8 and 58% in order, smallest first.', a: '58%, 0.6, 5/8' },
      ],
      stretch: [
        { q: 'Find a fraction that is bigger than 66% and smaller than 0.67.', a: '2/3, for example' },
        { q: 'Write 0.2% as a fraction in its simplest form.', a: '1/500' },
        { q: 'Which is bigger, 3/7 or 43%?', a: '43%: 3/7 is 0.428…' },
      ],
    },
    notes: 'Most slips come from single digits: 7% written as 0.7, or 0.4 written as 4%. Say "seven hundredths" and write 0.07. When ordering, give every decimal the same number of places first, so that 0.3 and 0.28 become 0.30 and 0.28.',
  },
  {
    title: 'Mixed practice: nines for ever',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'In 0.999… the nines go on for ever. How does it compare with 1?',
      options: ['It is a tiny bit less than 1', 'It is equal to 1', 'Nobody knows'],
      payoff: 'It is equal to 1. 1/3 is 0.333…, and three lots of 1/3 make 1. Three lots of 0.333… make 0.999…. So 0.999… and 1 are two ways to write the same number. If they were different, some number would fit between them, and nothing does.',
      see: { title: 'Is 0.999… the same as 1?', path: 'big-ideas/point-nine-recurring.html' },
    },
    deeper: {
      q: '1/9 = 0.111… and 1/99 = 0.010101…. Write 0.777… and 0.121212… as fractions.',
      a: '0.777… is seven lots of 1/9, which is 7/9. 0.121212… is twelve lots of 1/99, which is 12/99, or 4/33 in its simplest form.',
    },
    notes: 'The opening question is also in "I want to know more" on the unit page, so keep that closed until the end. Expect real argument, and let it run. For question 30, a decimal with at most two places is a whole number of hundredths, so look for the numbers that divide into 100. Then throw out any that stop sooner.',
  },
];
