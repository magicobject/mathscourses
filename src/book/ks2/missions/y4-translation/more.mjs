// "I want to know more" panel for Moving shapes (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what path a point makes if it repeats the same move again and again. Try a point that moves 1 square right and 1 square up each time, starting at (0, 0). Plot the places it lands. Put a ruler against them and see what you find.</p>`,
  next: {
    'y5-reflection-translation': `you will reflect shapes as well as slide them.`,
  },
  ks3: [
    { id: 'y8-transformations', why: `you will describe slides, reflections and turns exactly.` },
  ],
  everyday: [
    { where: `Computer games`, note: `A character that walks across the screen is moved by the same small slide again and again.` },
    { where: `Patterns`, note: `A wallpaper or a tiled floor can be made by sliding one shape across and copying it again and again.` },
  ],
  puzzle: {
    q: `<p>A ship starts at (0, 0). Every day it sails 3 squares right and 2 squares up. Can the ship be exactly at (12, 8) at the end of some day? What about (12, 6)? And (15, 11)?</p>`,
    hint: `<p>Find how many days it takes for the x-coordinate to match. Then check the y-coordinate at the end of that same day.</p>`,
    a: `<p>The ship is at (3, 2) after day 1, then (6, 4), (9, 6), (12, 8) and (15, 10). So it is exactly at (12, 8) at the end of day 4. The ship has an x-coordinate of 12 only at the end of day 4, when the y-coordinate is 8, so it is never at (12, 6). It has an x-coordinate of 15 only at the end of day 5, when the y-coordinate is 10, so it is never at (15, 11).</p>`,
  },
};
