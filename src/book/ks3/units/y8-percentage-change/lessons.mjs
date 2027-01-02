// Teacher lesson plans for this unit: the hand-written parts only. The rest is generated from page.html.
// Fields and rules: docs/ks3-lesson-plans-plan.md. Every number here goes through the maths accuracy gate.
export const LESSONS = [
  {
    title: 'Up, up and up again',
    skills: [1, 2],
    can: [1, 2],
    hook: {
      ask: 'On Monday a video has 1000 views in total. By Tuesday the total is up by 100%. By Wednesday it is up by 100% again. How many views does it have?',
      options: ['2000', '3000', '4000'],
      payoff: '4000. Up by 100% means add on all of it again, so the multiplier is 2. 1000 becomes 2000. The second 100% is 100% of 2000, not of the old 1000, so 2000 becomes 4000. 3000 comes from adding 1000 twice. Two multipliers of 2 make 4, and that is a rise of 300%.',
    },
    activity: {
      title: 'land on 150',
      kit: 'a calculator for each pair',
      steps: [
        'Start at 100. Make two percentage changes, one after the other, and land on exactly 150. Use whole-number percentages.',
        'Write each change in words and as a multiplier, such as "up 20%, × 1.2".',
        'Find another way. Can you do it with one change up and one change down?',
      ],
      listen: 'the two multipliers must multiply to make 1.5. Up 20% then up 25% works, because 1.2 × 1.25 = 1.5. So does down 25% then up 100%, or up 200% then down 50%. Up 25% twice does not: that lands on 156.25.',
    },
    routes: {
      build: [
        { q: 'Increase 80 by 30%: 10% is 8, so 30% is 24. Add it on.', a: '104' },
        { q: 'Decrease £90 by 15%: 10% is £9 and 5% is £4.50. Take both off.', a: '£76.50' },
        { q: 'Up by 6%: 100% + 6% = 106%. What is the multiplier?', a: '1.06' },
      ],
      use: [
        { q: 'Increase £450 by 8%.', a: '£486' },
        { q: 'What is the multiplier for a decrease of 17.5%?', a: '0.825' },
        { q: 'A 320 g pack is made 15% bigger. How much does it hold now?', a: '368 g' },
      ],
      stretch: [
        { q: 'What is the multiplier for an increase of 0.5%?', a: '1.005' },
        { q: 'A price goes up by 30%, then by 30% again. What one increase is that?', a: '69%, as 1.3 × 1.3 = 1.69' },
        { q: 'An amount is multiplied by 0.4. What percentage change is that? What about 3.5?', a: 'A 60% decrease. A 250% increase' },
      ],
    },
    notes: 'Two slips to expect: stopping at the change and not adding it on, and using 0.15 as the multiplier for a 15% rise. Ask "should the answer be more or less than we started with?" A multiplier above 1 goes up. Below 1, it goes down.',
  },
  {
    title: 'The way back up',
    skills: [3, 4],
    can: [3, 4, 5],
    hook: {
      ask: 'A price falls by 75%. What percentage rise would take it back to where it started?',
      options: ['75%', '175%', '300%'],
      payoff: '300%. Start at £100. A fall of 75% leaves £25. To get back you need £75 more, and 75 ÷ 25 = 3, which is 300%. The £75 is the same both ways, but now you compare it with £25, not with £100. Always divide by the amount you start from.',
    },
    activity: {
      title: 'before and after',
      kit: 'a calculator for each pair',
      steps: [
        'Secretly choose a start from 20, 40, 60 and so on up to 200. Change it by 10%, 20%, 25%, 50% or 75%, up or down.',
        'Tell your partner the start and the end. They find the percentage change.',
        'Swap. This time tell only the change and the end. They find the start.',
      ],
      listen: 'for the change, divide by the start and not by the end: 140 to 175 is 35 ÷ 140 = 25%. For the start, divide by the multiplier: 175 ÷ 1.25 = 140. Then go forwards again to check.',
    },
    routes: {
      build: [
        { q: 'From £20 to £23: the change is £3. Write 3/20 as a percentage.', a: '15% increase' },
        { q: 'From 120 to 90: the change is 30. Work out 30 ÷ 120 as a percentage.', a: '25% decrease' },
        { q: 'After a 10% rise it is 77. The multiplier was 1.1. Divide.', a: '70' },
      ],
      use: [
        { q: 'A puppy grows from 4 kg to 5.4 kg. What is the percentage increase?', a: '35%' },
        { q: 'A number falls from 250 to 205. What is the percentage decrease?', a: '18%' },
        { q: 'After a 5% decrease, a price is £190. What was it before?', a: '£200' },
      ],
      stretch: [
        { q: 'After a 150% increase, a number is 45. What was it before?', a: '18' },
        { q: 'A number goes up by 20%, then down by 25%. It is now 72. What was it at first?', a: '80, as 1.2 × 0.75 = 0.9' },
        { q: 'The sides of a square get 50% longer. What is the percentage increase in its area?', a: '125%, as 1.5 × 1.5 = 2.25' },
      ],
    },
    notes: 'The slip to expect is taking the percentage of the new amount to go back. Try it: £80 up 15% is £92, but 15% off 92 is £78.20, not £80. Write "start × multiplier = end" and fill in what you know. Then it is clear whether to multiply or divide.',
  },
  {
    title: 'Mixed practice: which voucher first?',
    skills: 'mixed',
    can: [1, 2, 3, 4, 5],
    hook: {
      ask: 'You have two vouchers for an £80 coat. One takes 10% off. The other takes £10 off. You may use both. Which should you use first?',
      options: ['10% off first', '£10 off first', 'It makes no difference'],
      payoff: '10% off first. That gives £72, then £62. The other way gives £70, then £63. You want the 10% to be taken off the biggest amount. It is £1 better whatever the price, because you get 10% of that £10 too. With two percentages, the order would not matter.',
    },
    deeper: {
      q: 'The number of otters on a river goes up by 10% every year. How many years until there are at least twice as many? Guess first. Then try a rise of 20% a year.',
      a: '8 years, not 10. 1.1 multiplied by itself is 1.95 after 7 years and 2.14 after 8. Each rise is 10% of a bigger number, so it speeds up. At 20% a year it takes 4 years, not 5: 1.2 × 1.2 × 1.2 × 1.2 = 2.07.',
    },
    notes: 'In questions 29 and 31, start with 100 and follow it through both changes. In question 30, find each percentage first and only then compare. In question 32, try rises that give an easy fraction: the fall is the change divided by the new amount.',
  },
];
