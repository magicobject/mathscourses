// "I want to know more" panel for Enlargement and similar shapes (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A {term:scale-factor|scale factor} does not have to be a whole number. A scale factor of one half makes every length half as long, so the shape gets smaller. A photocopier set to 50% does exactly that. A scale factor between 0 and 1 is still an {term:enlargement|enlargement}.</p>
<p>Lengths and areas change by different amounts. So does volume. Enlarge a cube by scale factor 2. Every length is 2 times as big, every face has 4 times the area, and the cube holds 8 times as much. Each of the 3 directions (length, width and height) doubles, and 2 &times; 2 &times; 2 = 8.</p>`,
  next: {
    'y9-similar-triangles': 'similar shapes have the same angles and matching sides in the same ratio, so a scale factor lets you find a missing length.',
    'y9-transformations-combined': 'you will enlarge from any centre and join an enlargement to other moves.',
  },
  gcse: [
    { id: 'similarity', why: 'you will work out how lengths, areas and volumes change when a shape is enlarged.' },
    { id: 'transformations', why: 'you will enlarge by a fraction and by a negative scale factor, and describe an enlargement in full.' },
  ],
  subjects: [
    { subject: 'Geography', note: 'A map is a reduction of the real place. On a map with a scale of 1 : 1000, every length is one thousandth of the real length.' },
    { subject: 'Biology', note: 'A microscope enlarges what you look at. Its magnification is a scale factor, such as 400 times.' },
  ],
  puzzle: {
    q: 'A 3 by 3 by 3 cube is made from 27 small cubes. The whole outside is painted, and then the cube is taken apart. How many of the small cubes have 3 faces painted? 2 faces? 1 face? None? Then try a 4 by 4 by 4 cube made from 64 small cubes.',
    hint: 'Think about where each small cube sits: a corner, along an edge, in the middle of a face, or inside.',
    a: 'For the 3 by 3 by 3 cube: 8 cubes have 3 faces painted (the corners), 12 have 2 painted (one on each edge), 6 have 1 painted (the middle of each face) and 1 has none (the middle of the cube). That is 8 + 12 + 6 + 1 = 27. For the 4 by 4 by 4 cube: 8 have 3 painted, 24 have 2 (2 on each edge), 24 have 1 (4 on each face) and 8 have none, which is 64 in all.',
  },
};
