// "I want to know more" panel for Measure problems (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what goes wrong when units get mixed up. Imagine adding 2 kg and 500 g and writing 502. The answer looks neat, but it is wrong, because the two amounts are in different units. Changing everything to the same unit first keeps a problem safe.</p>`,
  ks3: [
    { id: 'y7-units-measures', why: `you will solve harder problems that need unit changes.` },
    { id: 'y8-compound-units', why: `you will work with units such as speed and density.` },
  ],
  everyday: [
    { where: `Baking`, note: `A recipe might give flour in grams and milk in millilitres, and a scale might show kilograms.` },
    { where: `Journeys`, note: `A trip can mix kilometres for the road and metres for the last bit to walk.` },
  ],
  puzzle: {
    q: `<p>Water has a handy link between volume and mass: 1 millilitre of water has a mass of about 1 gram. A jug holds 1.2 litres of water. The empty jug has a mass of 450 g. About what is the mass of the full jug, in kilograms?</p>`,
    hint: `<p>Change 1.2 litres into millilitres first. Then use the link to find the mass of the water, in grams. Do not forget the jug itself.</p>`,
    a: `<p>1.2 litres is 1200 ml, so the water has a mass of about 1200 g. Add the jug: 1200 + 450 = 1650 g. Then 1650 g is 1.65 kg.</p><p>The full jug has a mass of about 1.65 kg. The link between millilitres and grams works well for water. Other liquids, such as oil, are not the same.</p>`,
  },
};
