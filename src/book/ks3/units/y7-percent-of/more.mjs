// "I want to know more" panel for this unit (plan: docs/extension-plan.md).
export const MORE = {
  deeper: `<p>Percentages of amounts work in either order. 20% of 50 is 10, and 50% of 20 is also 10.</p>
<p>Take 10% off a price and then another 10% off, and you do not get 20% off. A price of 100 pounds drops to 90 pounds. Then 10% of 90 pounds is 9 pounds, so it drops to 81 pounds. The total cut is 19%, because the second 10% is taken from a smaller amount.</p>
<p>A percentage is a fraction with a denominator of 100. That is why 50% is {frac:1/2}, 25% is {frac:1/4} and 10% is {frac:1/10}.</p>`,
  next: {
    'y8-percentage-change': 'it finds the result of an increase or a decrease in one step, and explains why two 10% cuts do not make 20%.',
  },
  gcse: [
    { id: 'percentages', why: 'GCSE uses repeated percentage changes, such as savings that grow each year.' },
  ],
  subjects: [
    { subject: 'Science', note: 'The air around us is about 21% oxygen. A percentage tells you how much of a mixture is each part.' },
    { subject: 'Computing', note: 'A battery gauge, a progress bar and a download bar all show a percentage of a whole.' },
    { subject: 'Shopping', note: 'A sale of 25% off, and a tax such as {term:vat|VAT}, are both percentages of an amount.' },
  ],
  puzzle: {
    q: `<p>Is 12% of 25 the same as 25% of 12? Work out both. Then explain why they match, and use your idea to find 8% of 75 without a calculator.</p>`,
    hint: 'Try one more pair of your own, such as 20% of 35 and 35% of 20. Does it always work?',
    a: `12% of 25 is 3, and 25% of 12 is also 3. Both mean {nb:12 &times; 25 &divide; 100}, so the order does not matter. This works for any two numbers. So 8% of 75 is the same as 75% of 8. 75% of 8 is 6, so 8% of 75 is 6.`,
  },
};
