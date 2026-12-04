// "I want to know more" panel for Missing angles (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why the angles of a triangle always add up to 180&deg;. Here is a way to see it. Draw a triangle on paper and tear off its three corners. Put the corners side by side with their points together. They make a straight line, and a straight line is 180&deg;.</p>`,
  next: {
    'y6-sats-reasoning': `you will join angles to other ideas in longer problems.`,
  },
  ks3: [
    { id: 'y7-angles-basic', why: `you will give reasons for the angles you find.` },
    { id: 'y7-polygons', why: `you will find the angles in polygons of any size.` },
  ],
  everyday: [
    { where: `Floor tiles`, note: `Square tiles can cover a floor with no gaps, and so can tiles with six equal sides, because their corners fit together around a point to make 360&deg;.` },
    { where: `Honeycomb`, note: `A honeycomb is made of six-sided cells that fit together with no gaps.` },
  ],
  puzzle: {
    q: `<p>Shapes fit together around a point with no gaps if their angles add up to 360&deg;. Using only equilateral triangles (60&deg;), squares (90&deg;) and regular hexagons (120&deg;), how many different mixes can you find that fit exactly around a point? Can you find one that uses all three shapes?</p>`,
    hint: `<p>Start with one kind of shape on its own, then try swapping some of them for another kind. Keep checking that the angles add up to 360&deg;.</p>`,
    a: `<p>One kind on its own: 6 triangles, 4 squares, or 3 hexagons. Two kinds: 2 hexagons and 2 triangles (240 + 120), 1 hexagon and 4 triangles (120 + 240), or 2 squares and 3 triangles (180 + 180). All three kinds: 1 hexagon, 2 squares and 1 triangle (120 + 180 + 60 = 360&deg;). That makes 7 mixes, if you count only which shapes are used and not the order around the point.</p>`,
  },
};
