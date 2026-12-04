// "I want to know more" panel for Quadratic graphs (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Why is a quadratic graph symmetrical? Because {nb:(&minus;3)&sup2;} and {nb:3&sup2;} are both 9. A negative number squared gives the same answer as the matching positive number, so {nb:y = x&sup2;} has the same height at x and at &minus;x. The y-axis acts as a mirror.</p>
<p>Look at the heights of {nb:y = x&sup2;} for x = 0, 1, 2, 3, 4: they are 0, 1, 4, 9, 16. The gaps between them are 1, 3, 5, 7. Those gaps go up by 2 each time, so the second differences are constant. This is the pattern you meet again with quadratic sequences, and it is a sign of a quadratic rule. The curve is called a {term:parabola}, and its lowest or highest point is the {term:turning-point}.</p>`,
  next: {
    'y9-other-graphs': `reciprocal, exponential and piece-wise graphs, and how to tell which type you are looking at.`,
  },
  gcse: [
    { id: 'functions-graphs', why: `moving a curve around by changing its rule, and sketching graphs from their equations.` },
    { id: 'quadratic-equations', why: `finding the roots exactly instead of reading them off a graph.` },
  ],
  subjects: [
    { subject: `Science`, note: `A ball thrown upwards follows a curve close to a parabola when air resistance is small. It rises to a highest point and falls back along the mirror image of its path.` },
    { subject: `Engineering`, note: `A satellite dish and a torch reflector use a parabola shape. Signals that arrive straight on, parallel to its line of symmetry, all bounce to one point, the focus. A bulb placed at that point sends its light out in a straight beam.` },
    { subject: `Sport`, note: `The path of a basketball shot is a curve of this kind, so players learn to aim for the right height as well as the right direction.` },
  ],
  puzzle: {
    q: `The curve {nb:y = x&sup2; &minus; 4x} passes through (0, 0). Without drawing it, find the other point where it crosses the x-axis. Then find the coordinates of its lowest point.`,
    hint: `Look for the line of symmetry. A curve crosses the x-axis at the same distance on either side of it. What x-value is the line of symmetry if one of the crossings is at 0 and the other is somewhere to its right?`,
    a: `Put {nb:y = 0}: {nb:x&sup2; &minus; 4x = 0}, so {nb:x(x &minus; 4) = 0} and the curve crosses at x = 0 and x = 4. The line of symmetry is halfway between them, at x = 2. At x = 2, {nb:y = 4 &minus; 8 = &minus;4}. The lowest point is (2, &minus;4). You can check with the points (1, &minus;3) and (3, &minus;3), which are the same distance either side of x = 2.`,
  },
};
