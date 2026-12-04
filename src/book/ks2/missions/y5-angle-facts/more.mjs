// "I want to know more" panel for Angle facts (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder which angles fit exactly round a point. Four right angles do, which is why four square tiles can meet at a corner with no gaps. Three angles of 120 degrees do too, because 3 &times; 120 = 360. Can you think of another angle that fits a whole number of times?</p>`,
  next: {
    'y6-angles': `you will find missing angles inside shapes.`,
    'y6-pie-charts': `you will use angles round a point to draw and read pie charts.`,
  },
  ks3: [
    { id: 'y7-angles-basic', why: `you will measure and draw angles, and use these angle facts to find missing ones.` },
    { id: 'y8-angle-reasoning', why: `you will give a reason for every step of an angle problem.` },
  ],
  everyday: [
    { where: `Tiling`, note: `Tiles that meet at a point must have angles that add up to 360 degrees, or there will be gaps or overlaps.` },
    { where: `Computing`, note: `In a program that moves a robot or draws on the screen, "turn 90" tells it to make a quarter turn.` },
  ],
  puzzle: {
    q: `<p>At 3 o&rsquo;clock the angle between the hands of a clock is 90 degrees. What is the angle between the hands at half past 3? Then try half past 8.</p>`,
    hint: `<p>The hour hand does not stay on the 3 for the whole hour. Where is it at half past?</p>`,
    a: `<p>At half past 3 the minute hand points at the 6. The hour hand has moved halfway from the 3 to the 4, so it points at 3 and a half. The gap from 3 and a half to 6 is 2 and a half numbers. Each gap between neighbouring numbers is 30 degrees, so the angle is 2.5 &times; 30 = 75 degrees. At half past 8 the hour hand is halfway between the 8 and the 9. The gap to the 6 is again 2 and a half numbers, so the angle is 75 degrees again.</p>`,
  },
};
