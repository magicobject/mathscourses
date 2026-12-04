// "I want to know more" panel for Gradient and intercept (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>On a straight line the {term:gradient} is the same everywhere. A line with gradient 3 goes up 3 for every 1 along, whichever part of the line you look at. That is why two points anywhere on it give the same answer.</p>
<p>A horizontal line has gradient 0, because it never goes up. A vertical line is different. Its run is 0, and nobody can divide by 0, so we do not give it a gradient. That is why no line of the form y = mx + c is vertical: each one has a gradient, m.</p>
<p>Curves do not have one gradient. On a curve the steepness changes from place to place.</p>`,
  next: {
    'y9-line-equations': `you will write the equation of a line when you are given its graph, or two points on it.`,
    'y9-quadratic-graphs': `these curves bend, so their steepness changes, unlike the straight lines here.`,
  },
  gcse: [
    { id: 'coordinates-graphs', why: `finding the equation of a line, and using gradients to tell when lines are parallel.` },
  ],
  subjects: [
    { subject: `Geography`, note: `A road sign for a steep hill shows a percentage. A 10% hill rises 10 metres for every 100 metres you travel forwards.` },
    { subject: `Science`, note: `On a distance&ndash;time graph, the gradient of a straight piece is the speed.` },
    { subject: `Building`, note: `A ramp for wheelchairs must be gentle. The smaller the gradient, the easier the climb.` },
  ],
  puzzle: {
    q: `The line y = 2x &minus; 6 crosses the x-axis at one point. Find it without drawing the graph. Do the same for y = 3x &minus; 12 and for y = &minus;2x + 8. Can you find a rule that gives the crossing point from m and c?`,
    hint: `Every point on the x-axis has y = 0. Put 0 in place of y and solve for x.`,
    a: `For y = 2x &minus; 6, put y = 0: 2x = 6, so x = 3. For y = 3x &minus; 12: 3x = 12, so x = 4. For y = &minus;2x + 8: 2x = 8, so x = 4. In every case x is c with its sign changed, divided by m: 6 &divide; 2 = 3, 12 &divide; 3 = 4, and &minus;8 &divide; &minus;2 = 4. The rule cannot be used when m = 0. A horizontal line never crosses the x-axis, unless it is the x-axis itself.`,
  },
};
