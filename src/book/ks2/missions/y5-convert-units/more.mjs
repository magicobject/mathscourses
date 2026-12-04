// "I want to know more" panel for Metric units and imperial (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why metric units are so easy to change. Every step is a multiplication or a division by 10, 100 or 1000, the same as our number system. The metric system was first set up in France in the 1790s, and it was made this way on purpose.</p>`,
  next: {
    'y5-time-money': `you will solve money and measure problems, changing units on the way.`,
    'y6-convert-units': `you will change between more units, including decimals.`,
  },
  ks3: [
    { id: 'y7-units-measures', why: `you will link units of length, mass and capacity, and see how they fit together.` },
  ],
  everyday: [
    { where: `Sport`, note: `A 5 km run is the same distance as 5000 m. Runners and race signs use both.` },
    { where: `Cooking`, note: `A recipe might give 500 g, and a bag of flour might say 1.5 kg. A good cook switches between the two.` },
  ],
  puzzle: {
    q: `<p>A dripping tap lets 1 ml of water fall every 4 seconds. How many millilitres drip out in 1 minute? How many litres drip out in 1 hour? A bucket holds 9 litres. How long would the tap take to fill the bucket?</p>`,
    hint: `<p>Change the time first: how many drips are there in 1 minute, and then in 60 minutes? Then change millilitres into litres.</p>`,
    a: `<p>There are 60 seconds in a minute, and 60 &divide; 4 = 15 drips, so 15 ml drips out in 1 minute. In 1 hour there are 60 minutes, so 15 &times; 60 = 900 ml. That is 0.9 litres, because 1000 ml make 1 litre. The bucket holds 9 litres, and 9 &divide; 0.9 = 10. So the tap would take 10 hours to fill the bucket.</p>`,
  },
};
