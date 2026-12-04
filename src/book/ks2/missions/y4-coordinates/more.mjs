// "I want to know more" panel for Coordinates (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why the order of the two numbers matters. The point (3, 5) and the point (5, 3) are in different places. If the person who makes a treasure map and the person who reads it both go along first and then up, they will both find the same spot.</p>`,
  next: {
    'y4-translation': `you will use coordinates to slide shapes across a grid.`,
  },
  ks3: [
    { id: 'y7-coordinates', why: `you will plot points on a grid that goes below zero as well as above it.` },
  ],
  everyday: [
    { where: `Maps`, note: `A map in an atlas has letters along one side and numbers along the other, and a place can be found with a pair of them.` },
    { where: `Games`, note: `Board games such as chess use a letter and a number to name each square.` },
  ],
  puzzle: {
    q: `<p>Pip starts at (0, 0) on a grid and walks along the grid lines to (3, 2). Each step is 1 square to the right or 1 square up, and never left or down. How many different routes can Pip take?</p>`,
    hint: `<p>Try a smaller grid first. How many routes are there to (1, 1)? To (2, 1)? Then think about how to build up to (3, 2).</p>`,
    a: `<p>There is only 1 route to any point on the two axes, because Pip can only go straight. For any other point, add the routes to the point directly to the left of it and the point directly below it, because Pip must arrive from one of those two. So (1, 1) has 1 + 1 = 2 routes. (2, 1) has 2 + 1 = 3 routes, and (3, 1) has 3 + 1 = 4. Also (1, 2) has 2 + 1 = 3 routes, and (2, 2) has 3 + 3 = 6. At last (3, 2) has 4 + 6 = 10 routes.</p>`,
  },
};
