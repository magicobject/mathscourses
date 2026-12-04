// "I want to know more" panel for Polygons (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
// History: Archimedes (about 250 BC) used polygons with 96 sides to find bounds for pi.
export const MORE = {
  deeper: `<p>The rule "(number of sides &minus; 2) &times; 180&deg;" also works for a {term:polygon} with a dent in it, such as an arrowhead, as long as its sides do not cross each other. One of its {term:interior-angle|interior angles} is bigger than 180&deg;, but the four angles still add up to 360&deg;.</p>
<p>A {term:regular-polygon|regular polygon} with more and more sides looks more and more like a circle. With 100 sides, each exterior angle is only 3.6&deg;. More than 2,000 years ago, Archimedes in ancient Greece used shapes with 96 sides to trap {term:pi|pi} between two numbers that are very close together.</p>`,
  next: {
    'y8-angle-reasoning': 'polygon angle facts join with parallel-line facts in longer chains of reasons.',
  },
  gcse: [
    { id: 'shapes-angles', why: 'the same polygon angle rules, used in harder problems.' },
  ],
  subjects: [
    { subject: 'Nature', note: 'The cells of a honeycomb are regular hexagons, which fit together with no gaps.' },
    { subject: 'Computing', note: 'To draw a regular polygon with a robot or a pen, you repeat "go forward, then turn" using the exterior angle.' },
  ],
  puzzle: {
    q: 'A {term:diagonal} joins two corners that are not next to each other. A square has 2 diagonals. How many diagonals do a pentagon, a hexagon and a polygon with 7 sides have? Can you find a rule that works for a polygon with 10 sides?',
    hint: 'How many diagonals leave one corner of a hexagon? Take care: every diagonal has two ends, so counting from every corner counts each diagonal twice.',
    a: 'From each corner there are (number of sides &minus; 3) diagonals, because a corner does not join to itself or to the two corners next to it. Counting from all the corners counts every diagonal twice, so the number of diagonals is (number of sides) &times; (number of sides &minus; 3) &divide; 2. Pentagon: 5 &times; 2 &divide; 2 = 5. Hexagon: 6 &times; 3 &divide; 2 = 9. 7 sides: 7 &times; 4 &divide; 2 = 14. 10 sides: 10 &times; 7 &divide; 2 = 35. Check with the square: 4 &times; 1 &divide; 2 = 2.',
  },
};
