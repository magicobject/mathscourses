// "I want to know more" panel for Area by counting squares (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder if an area can be made of half squares. Cut a square in half from corner to corner and each piece covers half a square. Put two pieces together and they make a whole square again, so half squares can still be counted.</p>`,
  next: {
    'y5-perimeter-area': `you will find the area and perimeter of rectangles and of shapes made from rectangles.`,
  },
  ks3: [
    { id: 'y7-perimeter-area', why: `you will find areas of triangles, parallelograms and trapeziums.` },
  ],
  everyday: [
    { where: `Flooring`, note: `Square carpet tiles are counted to cover a floor, and the number of tiles is the area in tile squares.` },
    { where: `Maps`, note: `Some maps are drawn on a grid of squares, and you can estimate the area of a park or a lake by counting squares.` },
  ],
  puzzle: {
    q: `<p>On squared paper, draw a square that is 4 squares across and 4 squares up. Mark the middle of each of its four sides. Join the four marks in order, to make a tilted square inside the big one. How many small squares does the tilted square cover? Some of the small squares are cut in half, so think about how to put the halves together.</p>`,
    hint: `<p>Count the whole squares in the middle first. Then count the squares that are cut in half, and pair up the halves.</p>`,
    a: `<p>In the middle of the tilted square there are 4 whole small squares. Round the edge there are 8 small squares that are cut in half. Two halves make 1 whole square, so the 8 halves make 4 whole squares. In all the tilted square covers 4 + 4 = 8 small squares. That is exactly half of the big square, which has 16 small squares.</p>`,
  },
};
