// "I want to know more" panel for this unit (plan: docs/extension-plan.md).
export const MORE = {
  deeper: `<p>Metric units use the same small set of prefixes everywhere. "Kilo" means a thousand, so a kilometre is 1000 metres and a kilogram is 1000 grams. "Centi" means a hundredth and "milli" means a thousandth, so there are 1000 millimetres in a metre. Learn the prefixes once and they work for lengths, masses and capacities.</p>
<p>The metric system was first set up in France in the 1790s. Time is different. There are 60 seconds in a minute and 60 minutes in an hour. Some historians think this goes back to people in ancient Babylon, who counted in sixties.</p>
<p>Units link together. A cube with sides of 1 cm has a {term:volume|volume} of 1 {term:cubic-centimetre|cubic centimetre}, and that holds 1 millilitre of liquid. A millilitre of water has a mass of about 1 gram.</p>`,
  next: {
    'y7-perimeter-area': 'every length must be in the same unit before you find a perimeter or an area.',
    'y7-scale': 'a map scale changes centimetres on paper into metres or kilometres on the ground.',
    'y8-area-volume-units': 'it shows how square and cubic units change, and why 1 square metre is not 100 square centimetres.',
    'y8-real-graphs': 'graphs of real situations need axes labelled with the right units.',
  },
  gcse: [
    { id: 'compound-measures', why: 'GCSE joins units together to make new ones, such as kilometres per hour or grams per cubic centimetre.' },
  ],
  subjects: [
    { subject: 'Science', note: 'Scientists around the world use the same metric units, so that results can be shared and compared.' },
    { subject: 'Cooking', note: 'Recipes use grams, millilitres and minutes, and a good cook switches between them quickly.' },
    { subject: 'Sport', note: 'Races are measured in metres and seconds, and one lap of a standard running track is 400 metres.' },
  ],
  puzzle: [
    {
      q: `<p>A cube-shaped tank holds exactly 1 litre of water. How long is each edge, in centimetres?</p>`,
      hint: 'A litre is 1000 millilitres, and 1 millilitre fills 1 cubic centimetre.',
      a: `1 litre is 1000 millilitres, which fills 1000 cubic centimetres. Find three equal numbers that multiply to 1000: {nb:10 &times; 10 &times; 10 = 1000}. So each edge is 10 cm.`,
    },
    {
      q: `<p>A square has sides of 1 metre. Its area is 1 square metre. How many square centimetres is that? Why is it not 100?</p>`,
      hint: 'Draw the square and cut it into rows of centimetre squares. How many rows are there, and how many squares are in a row?',
      a: `The square is 100 cm long and 100 cm wide, so it holds {nb:100 &times; 100 = 10 000} square centimetres. It is not 100, because an area has two lengths in it, and each length is 100 times bigger when you count in centimetres.`,
    },
  ],
};
