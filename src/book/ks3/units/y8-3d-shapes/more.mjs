// "I want to know more" panel for 3-D shapes (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Some solids have every {term:face|face} the same regular shape, and the same number of faces meeting at every {term:vertex|corner}. With no dents in them, there are exactly five of them. Here is why there are so few.</p>
<p>At a corner, the angles of the faces that meet there must add up to less than 360&deg;. If they made exactly 360&deg;, the faces would lie flat. Three squares meeting give 3 &times; 90&deg; = 270&deg;, so a cube works. Four squares give 360&deg;, so they lie flat and make no corner.</p>
<p>Now check the other regular shapes. Equilateral triangles can meet 3, 4 or 5 at a corner. That gives three solids. Six triangles make exactly 360&deg;, so they lie flat. Squares give one solid, the cube. Regular pentagons, with 108&deg; angles, can meet 3 at a corner (3 &times; 108&deg; = 324&deg;). That gives one more. Four pentagons would make 432&deg;, which is too much. Three regular hexagons make exactly 360&deg;, so they lie flat. That is 3 + 1 + 1 = 5 solids.</p>`,
  next: {
    'y8-volume-prisms': 'once you can see all the faces of a solid, you can work out how much it holds and how much wrapping it needs.',
  },
  gcse: [
    { id: 'area-perimeter', why: 'you will find the area, perimeter and volume of flat shapes and of solids built from them.' },
  ],
  subjects: [
    { subject: 'Design and Technology', note: 'A cardboard box starts as a flat {term:net|net} that is cut out, folded and glued. Designers draw the net first.' },
    { subject: 'Chemistry', note: 'Grains of table salt are tiny cubes. The flat faces and sharp corners of many crystals come from the way their tiny parts are stacked.' },
  ],
  puzzle: {
    q: 'A cube has 12 edges. Imagine cutting along some of the edges until the cube opens out flat in one piece. This is a net of the cube. How many edges do you cut? Does it depend on which net you make?',
    hint: 'Draw a net of a cube on squared paper. Count the squares that touch along a fold. Those edges are not cut.',
    a: 'You always cut 7 edges. In a net, the 6 squares stay joined in one piece, and 5 folds join them. Draw a few different nets of the cube and count: each one has 5 folds. The cube has 12 edges, so 12 &minus; 5 = 7 edges are cut. The cube has 11 different nets, and they all have 5 folds.',
  },
};
