// "I want to know more" panel for Repeated change and reverse percentages (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Undoing a percentage change needs a different percentage from the one you started with. A rise of 25% has the {term:multiplier} 1.25. To undo it you divide by 1.25, which is the same as multiplying by 0.8. So the change that undoes a rise of 25% is a fall of 20%, not a fall of 25%.</p>
<p>The reason is that the two percentages are taken of different amounts. The 25% is a quarter of the smaller, starting amount. The 20% that takes you back is a fifth of the larger, new amount. A percentage is always a share of the amount it is taken from, so it matters which amount that is. A rise of 100% doubles an amount, and the fall that undoes it is 50%.</p>`,
  next: {
    'y9-proportion-problems': `the multiplier is one of the tools for comparing deals and solving problems with ratios and rates.`,
  },
  gcse: [
    { id: 'percentage-change', why: `repeated change, compound growth and decay, and working back to the start.` },
  ],
  subjects: [
    { subject: `Business`, note: `A shop that adds 20% to its cost price to get a selling price must divide the selling price by 1.2 to find what it paid.` },
    { subject: `Geography`, note: `If a city's population falls by 10% and the new figure is known, the original population is found by dividing by 0.9.` },
    { subject: `Everyday life`, note: `A price with sales tax added has the same pattern as a price after a rise. The price before tax is found by dividing, not by taking a percentage off.` },
  ],
  puzzle: {
    q: `A price goes up by 50%. What percentage fall takes it back to the starting price? Then do the same for a rise of 10%. Give the second answer to 1 decimal place.`,
    hint: `Choose an easy starting price, such as &pound;60. Work out the price after the rise. Then ask what share of the new price you must take off to get back to &pound;60.`,
    a: `Start with &pound;60. A rise of 50% gives &pound;90. To get back to &pound;60 you take off &pound;30, which is 30 out of 90, or one third. So the fall is 33.3%, to 1 decimal place. For a rise of 10%, start with &pound;100. It becomes &pound;110, and you must take off &pound;10, which is 10 out of 110. That is 9.1% to 1 decimal place. Another way to see it: the undoing multiplier is 1 &divide; 1.5, which is about 0.667, and 1 &divide; 1.1, which is about 0.909, so the falls are 33.3% and 9.1%.`,
  },
};
