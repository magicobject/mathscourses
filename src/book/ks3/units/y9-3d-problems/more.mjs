// "I want to know more" panel for 3-D problems (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The unit counts faces, edges and vertices of pyramids. There is a pattern hiding in counts like these. Take a solid with flat faces that has no hole through it and no hollow space inside, and where every face is one piece with no hole in it. A cube, a prism and a pyramid are all like this. Add the number of vertices to the number of faces, then take away the number of edges. The answer is 2. This is called Euler's formula, usually written {nb:V + F &minus; E = 2}.</p>
<p>Check it on a cube: {nb:8 + 6 &minus; 12 = 2}. Check it on a pyramid with an n-sided base, which has {nb:n + 1} vertices, {nb:n + 1} faces and {nb:2n} edges: {nb:(n + 1) + (n + 1) &minus; 2n = 2}. The rule can fail for other solids. Make a picture frame from four pieces with slanted joins at the corners, so that the front and the back are each four flat faces. It has 16 vertices, 16 faces and 32 edges, and {nb:16 + 16 &minus; 32 = 0}, not 2.</p>`,
  gcse: [
    { id: 'area-perimeter', why: 'you will find areas and volumes of more solids, including how to work with parts of circles.' },
    { id: 'pythagoras', why: 'you will use right-angled triangles to find lengths and diagonals inside solid shapes.' },
  ],
  subjects: [
    { subject: 'Biology', note: 'Cells take in food and oxygen through their surface. A small cell has more surface for its volume than a large one, which is one reason cells stay small.' },
    { subject: 'Packaging and design', note: 'A box is made by folding a flat net. A designer looks for a shape that holds the product using as little card, and so as small a surface area, as possible.' },
    { subject: 'Geography', note: 'Crystals form shapes with flat faces. Counting faces, edges and vertices is one way to describe and compare them.' },
  ],
  puzzle: {
    q: 'A solid cube has edges of 4 cm, so its surface area is {nb:6 &times; 16 = 96} square centimetres. A small cube with edges of 1 cm is cut away from it. Find the new surface area when the small cube is cut from (a) a corner, (b) the middle of an edge, so that it touches one edge of the big cube but no corner, (c) the middle of a face, so that it touches no edge. What pattern do you notice?',
    hint: 'For each case, count how many faces of the small cube were part of the outside surface before, and how many new faces are uncovered after.',
    a: '(a) At a corner the small cube has 3 faces on the outside. Cutting it away takes those 3 square centimetres off and uncovers 3 new faces of 1 square centimetre each, so the surface area is still 96 square centimetres. (b) On an edge, 2 faces were on the outside and 4 faces are uncovered, so the area goes up by {nb:4 &minus; 2 = 2}, to 98 square centimetres. (c) In the middle of a face, 1 face was on the outside and 5 faces are uncovered, so the area goes up by {nb:5 &minus; 1 = 4}, to 100 square centimetres. Cutting material away does not always make the surface area smaller. In each case the volume falls by 1 cubic centimetre, to 63.',
  },
};
