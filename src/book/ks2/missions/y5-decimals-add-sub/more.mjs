// "I want to know more" panel for Decimal calculations (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why the decimal points have to line up when you add. A tenth is not the same size as a hundredth. Lining the points up puts tenths under tenths and hundredths under hundredths, so you only add pieces of the same size. It is like adding 3 apples and 2 apples, but not 3 apples and 2 pears.</p>`,
  next: {
    'y5-time-money': `you will use decimals to add up money and measures.`,
    'y6-decimals': `you will multiply and divide decimals.`,
  },
  ks3: [
    { id: 'y7-written-methods', why: `you will use written methods with decimals of any size.` },
  ],
  everyday: [
    { where: `Shopping`, note: `A till adds up prices such as 2.49 and 0.75, and then takes the total away from the money you give to work out your change.` },
    { where: `Cooking`, note: `A recipe might need 0.25 kg of flour and 0.5 kg of sugar. Adding them tells you how heavy the two ingredients are together.` },
  ],
  puzzle: {
    q: `<p>Pip starts at 0 on a number line and jumps 0.7 each time. Does Pip ever land exactly on 5? Does Pip land exactly on 4.9? What is the first whole number that Pip lands on?</p>`,
    hint: `<p>Write down the numbers Pip lands on, one jump at a time, and keep adding 0.7 to the last one.</p>`,
    a: `<p>Pip lands on 0.7, 1.4, 2.1, 2.8, 3.5, 4.2, 4.9, 5.6, 6.3 and 7.0. Pip lands on 4.9 after 7 jumps, but Pip jumps over 5 and lands on 5.6 next, so Pip never lands exactly on 5. The first whole number Pip lands on is 7, after 10 jumps.</p>`,
  },
};
