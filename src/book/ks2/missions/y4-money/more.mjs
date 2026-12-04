// "I want to know more" panel for Money with decimals (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why so many prices end in 99p. A price such as &pound;1.99 is only 1p less than &pound;2.00, but the first digit looks smaller. Rounding to the nearest pound shows what the price is really like: &pound;1.99 is about &pound;2.</p>`,
  ks3: [
    { id: 'y8-compound-units', why: `you will work out the price of one unit to find the best buy.` },
  ],
  everyday: [
    { where: `Supermarkets`, note: `Many shelf labels show the price for 100 grams or for 1 litre, so you can compare two different sizes of the same food.` },
    { where: `Saving`, note: `If you save 50p every week, you can work out how many weeks it takes to save &pound;10.` },
  ],
  puzzle: {
    q: `<p>A shop sells pencils in two packs. A pack of 5 pencils costs 85p. A pack of 12 pencils costs &pound;1.80. Which pack is the better buy? How do you know? A teacher needs 60 pencils. How much would it cost to buy them all in packs of 5, and how much in packs of 12?</p>`,
    hint: `<p>Work out how much one pencil costs from each pack. Then think about how many packs of each size make 60 pencils.</p>`,
    a: `<p>In pence, 85 &divide; 5 = 17, so a pencil from the pack of 5 costs 17p. And 180 &divide; 12 = 15, so a pencil from the pack of 12 costs 15p. The pack of 12 is the better buy, because each pencil is 2p cheaper. For 60 pencils, 12 packs of 5 cost 12 &times; 85p = 1020p, which is &pound;10.20. And 5 packs of 12 cost 5 &times; &pound;1.80 = &pound;9.00. The packs of 12 save &pound;1.20.</p>`,
  },
};
