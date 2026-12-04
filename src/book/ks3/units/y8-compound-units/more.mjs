// "I want to know more" panel for Speed, density and unit pricing (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The units of a {term:rate} tell you how to work it out. Metres per second means metres divided by seconds. Pounds per kilogram means pounds divided by kilograms.</p>
<p>You can change a speed from one pair of units to another. To change 72 kilometres per hour into metres per second, change each unit. 72 kilometres is 72 000 metres, and 1 hour is 3600 seconds. So the speed is 72 000 &divide; 3600 = 20 metres per second.</p>
<p>One rate can be written in two ways. A runner who takes 4 minutes for each kilometre covers 15 kilometres in 60 minutes. So 4 minutes per kilometre and 15 kilometres per hour are the same {term:speed}.</p>`,
  next: {
    'y9-proportion-problems': `problems that mix rates, ratios and percentages in several steps.`,
  },
  gcse: [
    { id: 'compound-measures', why: `changing the units of speed and density, average speed over a whole journey, and pressure.` },
  ],
  subjects: [
    { subject: `Sport`, note: `Runners often talk about pace, such as minutes for each kilometre. Pace and speed are two ways of writing the same rate.` },
    { subject: `Science`, note: `Ice floats on water because ice has a smaller {term:density} than water.` },
    { subject: `Geography`, note: `Population density is the number of people for each square kilometre.` },
  ],
  puzzle: {
    q: `A solid cube with sides of 2 cm has a mass of 16 g. A second cube is made of the same material, with sides of 4 cm. Is its mass twice as big? Work out its mass, and explain what you find.`,
    hint: `Work out the volume of each cube, then the density of the material.`,
    a: `The first cube has a volume of 2 &times; 2 &times; 2 = 8 cm&sup3;, so the density is 16 &divide; 8 = 2 g/cm&sup3;. The second cube has a volume of 4 &times; 4 &times; 4 = 64 cm&sup3;. Its mass is 2 &times; 64 = 128 g. That is 8 times the first mass, not 2 times. The mass depends on the volume, and doubling every length makes the volume 8 times as big.`,
  },
};
