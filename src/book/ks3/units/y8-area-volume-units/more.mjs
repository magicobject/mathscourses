// "I want to know more" panel for Converting area and volume units (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Big pieces of land are measured in a unit called the hectare. One hectare is a square that is 100 metres long and 100 metres wide, so it is 100 &times; 100 = 10 000 square metres. A square kilometre is 1000 &times; 1000 = 1 000 000 square metres, which makes it 100 hectares.</p>
<p>The same idea works for any length unit. Whenever a length is multiplied by a number, the {term:area} is multiplied by that number twice, and the {term:volume} three times. So a factor of 10 for length becomes 100 for area and 1000 for volume.</p>`,
  next: {
    'y8-volume-prisms': `the volume of a prism is its area of cross-section times its length, and you have to keep the units matching.`,
  },
  gcse: [
    { id: 'compound-measures', why: `units such as kg per cubic metre need these conversions.` },
    { id: 'area-perimeter', why: `areas where the lengths come in different units.` },
  ],
  subjects: [
    { subject: `Weather`, note: `1 mm of rain falling on a square metre of ground is 1 litre of water.` },
    { subject: `Geography`, note: `Large areas such as countries and national parks are measured in square kilometres.` },
    { subject: `Building`, note: `A tin of paint says how many square metres it covers, so you change your wall area into square metres before you buy.` },
  ],
  puzzle: {
    q: `Imagine a cube with sides of 1 metre, filled with small cubes with sides of 1 cm. (a) If you put all the small cubes in one long line, how long would the line be? (b) If you laid them in a single layer on the ground, how much area would they cover? Give each answer in a sensible unit.`,
    hint: `Start by finding how many small cubes fit in the big cube. Remember that 1 m = 100 cm.`,
    a: `The big cube holds 100 &times; 100 &times; 100 = 1 million small cubes. (a) In a line, they would be 1 million cm long. Since 100 cm = 1 m, that is 10 000 m, or 10 km. (b) In one layer, each cube covers 1 cm&sup2;, so the layer covers 1 million cm&sup2;. Since 1 m&sup2; = 10 000 cm&sup2;, that is 100 m&sup2;, the same as a square 10 m by 10 m.`,
  },
};
