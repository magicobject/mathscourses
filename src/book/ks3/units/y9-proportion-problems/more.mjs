// "I want to know more" panel for Proportion problems (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>When a problem has several steps, finding the amount for one unit makes it easier to compare. Which is the better buy: 500 g for &pound;1.60, or 750 g for &pound;2.25? Find the price for 100 g in each case. The first is {nb:160 &divide; 5 = 32p} for 100 g, and the second is {nb:225 &divide; 7.5 = 30p} for 100 g. The larger pack is cheaper per 100 g here. A bigger pack is not always cheaper per unit, so it is worth checking.</p>
<p>Exchange rates can need care. Money changers usually offer a different rate for buying a currency than for selling it back. Suppose &pound;1 buys 1.20 euros, but 1 euro buys only 80p when you change back. Then &pound;100 becomes 120 euros, and changing those back gives {nb:120 &times; 0.80 = &pound;96}. You lose &pound;4 even though the rates do not change.</p>`,
  next: {
    'y9-investigations': 'an investigation often starts with a question about rates, ratios or best buys, and you choose which of these methods to use.',
  },
  gcse: [
    { id: 'ratio', why: 'sharing in a ratio, and ratio problems that need several steps.' },
    { id: 'compound-measures', why: 'speed, density and pressure, which are all rates.' },
  ],
  subjects: [
    { subject: 'Cooking', note: 'A recipe for 4 people can be scaled for 6 by multiplying each amount by 1.5. Cooking times and tin sizes do not usually scale in the same way.' },
    { subject: 'Science', note: 'A cleaning product says to mix 1 part concentrate with 9 parts water. That is the ratio {nb:1 : 9}, so one tenth of the mixture is concentrate.' },
    { subject: 'Everyday life', note: 'Shops show a price per 100 g or per litre on shelf labels so that you can compare packs of different sizes.' },
  ],
  puzzle: {
    q: 'A shade of green paint is made by mixing blue and yellow in the ratio {nb:2 : 3}. Max has 8 litres of blue paint and 15 litres of yellow paint. What is the largest amount of this green paint he can make? How much paint is left over, and which colour is it?',
    hint: 'Work out how much of each colour would be needed if he used all of the other one. Compare each amount with what he actually has.',
    a: 'Using all 8 litres of blue gives 4 litres for each part, so he needs {nb:3 &times; 4 = 12} litres of yellow. He has 15 litres, so this works. Using all 15 litres of yellow would give 5 litres for each part and need {nb:2 &times; 5 = 10} litres of blue, but he only has 8. So blue runs out first. The green paint is {nb:8 + 12 = 20} litres, and {nb:15 &minus; 12 = 3} litres of yellow are left over.',
  },
};
