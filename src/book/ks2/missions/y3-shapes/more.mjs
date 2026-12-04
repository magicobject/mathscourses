// "I want to know more" panel for 2D and 3D shapes (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why so many boxes are cuboids. Cuboids stack neatly with no gaps, so a shelf or a lorry can hold lots of them. A ball-shaped box would roll about and leave gaps.</p>`,
  next: {
    'y3-angles-turns': `you will learn about turns and right angles.`,
  },
  ks3: [
    { id: 'y7-polygons', why: `you will find out more about polygons and their angles.` },
  ],
  everyday: [
    { where: `Dice`, note: `A dice is a cube. It has 6 square faces.` },
    { where: `Tins`, note: `A tin of beans is a cylinder, with 2 flat circles at the ends.` },
  ],
  puzzle: {
    q: `<p>Pip has a square piece of paper. Pip makes one straight cut right across it, from one edge to another. This makes two pieces. Can the two pieces be two triangles? Can they be a triangle and a pentagon? Can they be two pentagons? A pentagon has 5 sides.</p>`,
    hint: `<p>Try it with paper and scissors. Where could the cut start and finish? Try corner to corner, then side to side, then a corner to a side.</p>`,
    a: `<p>Two triangles: cut from one corner to the opposite corner. A triangle and a pentagon: cut across one corner, from the middle of one side to the middle of the next side. Two pentagons cannot be made. A square has 4 corners, and the cut makes 2 new corners that count for both pieces. That gives at most 4 + 2 + 2 = 8 corners in all. Two pentagons need 5 + 5 = 10 corners.</p>`,
  },
};
