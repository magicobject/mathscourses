// "I want to know more" panel for Lines: horizontal, vertical, parallel, perpendicular (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why railway tracks never meet. The two rails are parallel, so they stay the same distance apart all the way along. A train&rsquo;s wheels need the rails to stay that far apart.</p>`,
  next: {
    'y4-coordinates': `you will use horizontal and vertical lines to name points on a grid.`,
    'y4-shapes': `you will sort four-sided shapes by their parallel and perpendicular sides.`,
  },
  ks3: [
    { id: 'y7-angles-parallel', why: `you will find angles where a line crosses a pair of parallel lines.` },
  ],
  everyday: [
    { where: `Ladders`, note: `The rungs of a ladder are parallel to each other, and they meet the sides at right angles.` },
    { where: `Windows`, note: `The frame of a window has pairs of parallel lines and pairs of perpendicular lines.` },
  ],
  puzzle: {
    q: `<p>Draw a rectangle on squared paper. Its upper and lower sides are horizontal, and its left and right sides are vertical. Now slide the upper side a little to the right. Keep it horizontal and the same length, and join the corners to make a new four-sided shape. Which pairs of lines are still parallel? Are any of the lines still perpendicular?</p>`,
    hint: `<p>Use a paper corner to check. Does it still fit into any of the corners of the new shape?</p>`,
    a: `<p>The upper and lower sides are still parallel, because both are still horizontal. The left and right sides are also still parallel to each other, because they lean over by the same amount. No lines are perpendicular now. The left and right sides lean over, so none of the corners is a square corner any more. A shape like this is called a parallelogram.</p>`,
  },
};
