// "I want to know more" panel for this unit (plan: docs/extension-plan.md).
export const MORE = {
  deeper: `<p>A scale has no unit, because it compares two lengths in the same unit. A map at {nb:1 : 50 000} means 1 cm on the map is 50 000 cm on the ground. That is 500 m. Walkers often use maps at this kind of scale, where 2 cm on the map is 1 km on the ground.</p>
<p>Many model railways in Britain are built at about {nb:1 : 76}. A train that is 20 m long in real life is then a little over 26 cm long.</p>
<p>Scale changes lengths, but areas change differently. If every length of a shape is made 2 times as long, the area becomes 4 times as big. A rectangle that is 3 by 2 has an area of 6. Double the lengths to 6 by 4 and the area is 24. The volume of a solid becomes 8 times as big, because three lengths are each doubled.</p>`,
  next: {
    'y8-enlargement': 'it enlarges a shape by a scale factor, the same idea as a map scale.',
    'y9-bearings': 'a scale drawing with a bearing gives a direction as well as a distance.',
  },
  gcse: [
    { id: 'similarity', why: 'GCSE uses scale factors for lengths, areas and volumes of similar shapes.' },
  ],
  subjects: [
    { subject: 'Geography', note: 'Maps for walking often use {nb:1 : 25 000} or {nb:1 : 50 000}, so the scale tells you how far a route really is.' },
    { subject: 'Design and technology', note: 'Plans for a building are drawn to a scale, such as {nb:1 : 50} or {nb:1 : 100}.' },
    { subject: 'Science', note: 'A drawing made under a microscope can be labelled with how many times bigger it is than the real thing.' },
  ],
  puzzle: {
    q: `<p>A photo is 10 cm by 15 cm. It is enlarged so that every length is 3 times as long. How many times as big is its area? Work out both areas to check. Would a circle be the same?</p>`,
    hint: 'Find the new length and width first, then both areas.',
    a: `The new photo is 30 cm by 45 cm. The old area is {nb:10 &times; 15 = 150} square centimetres and the new area is {nb:30 &times; 45 = 1350} square centimetres. {nb:1350 &divide; 150 = 9}, so the area is 9 times as big, which is {nb:3 &times; 3}. A circle works the same way. Its area depends on the radius times the radius (multiplied by a fixed number called pi), so a radius 3 times as big gives an area 9 times as big.`,
  },
};
