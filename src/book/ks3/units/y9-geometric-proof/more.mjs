// "I want to know more" panel for Geometric reasoning and proof (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The result that the angles of a triangle add up to 180&deg; depends on the triangle being drawn on a flat surface. On a curved surface the rule changes. Picture a triangle on a globe, with one corner at the North Pole. Its sides run down two lines of longitude that are 90&deg; apart, and along the equator between them. All three corners are right angles, so the angles add up to {nb:3 &times; 90 = 270}&deg;. Each side is part of a great circle, the shortest route over the surface of a globe. A proof only holds for the world it starts from, and the starting facts are called assumptions.</p>
<p>This is why a proof is stronger than checking examples. Drawing ten triangles and measuring their angles shows that the sum is close to 180&deg;, but only the argument with parallel lines explains why it is exactly 180&deg; for every flat triangle.</p>`,
  next: {
    'y9-investigations': 'you will test ideas on open problems, look for counter-examples, and write short arguments in your own words.',
  },
  gcse: [
    { id: 'shapes-angles', why: 'you will use angle facts and polygons to prove results and find missing angles.' },
    { id: 'circle-theorems', why: 'you will prove and use angle facts about circles, in the same style as the proofs in this unit.' },
  ],
  subjects: [
    { subject: 'Geography', note: 'Pilots and ship navigators use great-circle routes. Triangles on a globe do not follow the flat angle rules, so their calculations use different methods.' },
    { subject: 'Design and technology', note: 'A tiled floor has no gaps when the angles meeting at a point add up to {nb:360}&deg;. That is why squares and regular hexagons tile, but regular pentagons on their own do not.' },
    { subject: 'Computing', note: 'Testing a program on many examples can miss a fault. For some safety-critical software, engineers prove that a rule holds for every input, which is the same idea as a proof in geometry.' },
  ],
  puzzle: {
    q: 'Regular polygons fit together at a point with no gap if their angles add up to exactly 360&deg;. (a) Show that two regular pentagons and one regular decagon (10 sides) fit together at a point. (b) Can a regular octagon and two identical regular polygons of another kind fit together at a point with no gap? Explain.',
    hint: 'Find each interior angle by working out the angle sum of the polygon, then sharing it between its equal angles. Then add up the angles around the point.',
    a: '(a) A regular pentagon has angle sum {nb:3 &times; 180 = 540}&deg;, so each angle is {nb:540 &divide; 5 = 108}&deg;. A regular decagon has angle sum {nb:8 &times; 180 = 1440}&deg;, so each angle is {nb:1440 &divide; 10 = 144}&deg;. Then {nb:108 + 108 + 144 = 360}, so they fit with no gap. (b) A regular octagon has angle sum {nb:6 &times; 180 = 1080}&deg;, so each angle is {nb:1080 &divide; 8 = 135}&deg;. The other two angles must share {nb:360 &minus; 135 = 225}&deg;, so each would be 112.5&deg;. A regular pentagon has angles of 108&deg; and a regular hexagon has angles of 120&deg;, and the angle grows with the number of sides, so no regular polygon has an angle of 112.5&deg;. The answer is no. (Two regular octagons and a square do fit, because {nb:135 + 135 + 90 = 360}.)',
  },
};
