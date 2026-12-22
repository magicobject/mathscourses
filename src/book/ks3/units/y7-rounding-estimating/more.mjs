// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>When you {term:round|round} a number, you decide how exact you need to be. Rounding to 1 {term:significant-figure|significant figure} says that you only know roughly how big the number is.</p>
<p>Rounding too early can cause errors. Take 2.46 + 2.46 = 4.92. Round each number to 1 decimal place first and you get 2.5 + 2.5 = 5.0. Round the answer at the end and you get 4.9. So work with the full numbers and round last.</p>
<p>The rule "5 rounds up" is an agreement, so that everyone gets the same answer. Some computer programs use a different rule for exact halves.</p>`,
  next: {
    'y8-sig-figs-error': `you round to significant figures again, and describe the range of numbers a rounded number could have come from.`,
  },
  gcse: [
    { id: 'bounds', why: `the range of numbers that round to a given value is called an error interval. You use it to see how accurate an answer is.` },
  ],
  subjects: [
    { subject: `Science`, note: `A ruler marked in millimetres can only measure to the nearest millimetre, so every measurement is a rounded one.` },
    { subject: `Geography`, note: `The population of a country is usually given as a rounded number, because people are born and move all the time.` },
    { subject: `Everyday life`, note: `Rounding each price in your basket to the nearest pound gives a quick check on the total at the till.` },
  ],
  puzzle: {
    q: `Three numbers add up to exactly 10. Round each one to the nearest whole number, then add the rounded numbers. Can the answer be 9? Can it be 11? Can it be 10? Find examples.`,
    hint: `Try numbers that are each a little more than a whole number, or a little less.`,
    a: `Yes to all three. 3.4 + 3.3 + 3.3 = 10, and the rounded numbers give 3 + 3 + 3 = 9. 3.6 + 3.6 + 2.8 = 10, and they give 4 + 4 + 3 = 11. 3.2 + 3.2 + 3.6 = 10, and the rounded numbers give 3 + 3 + 4 = 10. Each rounding moves a number by up to a half, and small moves can build up. That is why you round at the end.`,
  },
};
