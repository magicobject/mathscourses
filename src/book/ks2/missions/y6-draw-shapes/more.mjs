// "I want to know more" panel for Draw and build shapes (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many different ways there are to unfold a cube into a flat net. If you do not count turned or flipped copies as different, there are 11 of them. Some of them look very odd, but each one folds up into a cube.</p>`,
  ks3: [
    { id: 'y8-3d-shapes', why: `you will draw 3D shapes from different views.` },
    { id: 'y7-constructions', why: `you will draw triangles and angles with a ruler and compasses.` },
  ],
  everyday: [
    { where: `Packaging`, note: `A cereal box starts as a flat net of card, which is cut, folded and glued.` },
    { where: `Dice`, note: `A die is a cube, and its six faces can be drawn as a net.` },
  ],
  puzzle: {
    q: `<p>Count the faces (F), the vertices (V) and the edges (E) of each solid. A cube has F = 6, V = 8 and E = 12. A triangular prism has F = 5, V = 6 and E = 9. A square-based pyramid has F = 5, V = 5 and E = 8. For each solid, work out F + V &minus; E. What do you notice? Now a pentagonal prism has 7 faces and 10 vertices. How many edges do you expect it to have? Count to check.</p>`,
    hint: `<p>Work out F + V &minus; E for the cube first, and then for the other two. Is the answer the same each time?</p>`,
    a: `<p>Cube: 6 + 8 &minus; 12 = 2. Triangular prism: 5 + 6 &minus; 9 = 2. Square-based pyramid: 5 + 5 &minus; 8 = 2. The answer is 2 every time.</p><p>This works for solids with flat faces and no holes through them, like these. For the pentagonal prism, F + V = 7 + 10 = 17, and 17 &minus; E = 2, so E = 15. Counting: there are 5 edges round each end and 5 joining them, so 5 + 5 + 5 = 15. It matches.</p>`,
  },
};
