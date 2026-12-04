// "I want to know more" panel for Percentage change (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A percentage change depends on where you start. A price that goes from 50 to 60 has risen by 10, which is 20% of 50. If it then goes back from 60 to 50, it has fallen by the same 10, but 10 is only about 16.7% of 60. The change in pounds is the same. The percentage is different, because the starting amount is different.</p>
<p>Percentage changes do not add up. They multiply, using the {term:multiplier}. Two rises of 20% in a row use the multiplier 1.2 twice. {nb:1.2 &times; 1.2 = 1.44}, so the total rise is 44%, not 40%.</p>
<p>Because multiplying can be done in any order, a set of percentage changes gives the same final amount whichever order you do them in.</p>`,
  next: {
    'y8-money-interest': 'discounts, VAT and interest are all percentage changes, and each one has a multiplier.',
    'y9-percentage-multipliers': 'repeating a change, and working backwards to the amount you started with, both use the multiplier again.',
  },
  gcse: [
    { id: 'percentages', why: 'the same multipliers, used to work back from a new price to the original price.' },
  ],
  subjects: [
    { subject: 'Geography', note: 'The population of a small town and of a large city are compared fairly by the percentage they have grown, not by the number of extra people.' },
    { subject: 'Science', note: 'A scientist can record how a measurement changes as a percentage of its starting value, so experiments of different sizes can be compared.' },
    { subject: 'PE', note: 'An athlete who takes 5% off a 100 metre time has made an improvement that can be compared with a long-distance runner who takes 5% off a marathon time.' },
  ],
  puzzle: {
    q: 'A price goes up by 20% and then goes up by 50%. Another price goes up by 50% and then by 20%. Do they end at the same amount? What single percentage change is the same as the two together? Now try a rise of 25% and a fall of 40%, in both orders. What do you notice?',
    hint: 'Start with 100 and use multipliers. A rise of 20% has multiplier 1.2.',
    a: 'Start with 100. A rise of 20% then 50% gives {nb:100 &times; 1.2 &times; 1.5 = 180}. A rise of 50% then 20% gives {nb:100 &times; 1.5 &times; 1.2 = 180}. They end at the same amount, which is a single rise of 80%, not 70%. A rise of 25% and a fall of 40% use the multipliers 1.25 and 0.6. {nb:1.25 &times; 0.6 = 0.75}, so both orders end at 75, which is a fall of 25%. For changes like these, the order does not change the final amount, because multiplying gives the same answer in either order.',
  },
};
