// "I want to know more" panel for Percentages of amounts (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder where the word percent comes from. It comes from Latin words that mean &ldquo;by the hundred&rdquo;. So 30% means 30 out of every hundred.</p>`,
  next: {
    'y6-pie-charts': `a pie chart shows percentages as slices of a circle.`,
  },
  ks3: [
    { id: 'y7-percent-of', why: `you will find percentages of amounts with and without a calculator.` },
  ],
  everyday: [
    { where: `Sales`, note: `A shop might take 20% off a price. Taking 10% off, and then another 10% off the new price, is not the same as taking 20% off.` },
    { where: `Phones`, note: `A phone shows how much battery is left as a percentage.` },
  ],
  puzzle: {
    q: `<p>A game costs &pound;100. The shop puts the price up by 10%. A week later it takes 10% off the new price. Is the game back to &pound;100?</p>`,
    hint: `<p>Work out the new price first. Is 10% of the new price the same as 10% of &pound;100?</p>`,
    a: `<p>No. 10% of &pound;100 is &pound;10, so the new price is &pound;110. Then 10% of &pound;110 is &pound;11, so the price after the cut is &pound;110 &minus; &pound;11 = &pound;99. The game ends up &pound;1 cheaper, because 10% of a bigger price is a bigger amount.</p>`,
  },
};
