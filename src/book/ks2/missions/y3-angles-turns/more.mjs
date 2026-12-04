// "I want to know more" panel for Turns and right angles (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many right angles are all around you. The corner of this page, a door, a window and a table all have them. Right angles are easy to build with, so many things use them.</p>`,
  next: {
    'y3-lines': `you will learn about parallel and perpendicular lines.`,
    'y4-angles': `you will compare angles, and find ones bigger and smaller than a right angle.`,
  },
  ks3: [
    { id: 'y7-angles-basic', why: `you will measure angles with a protractor.` },
  ],
  everyday: [
    { where: `Doors`, note: `A door can swing open through a right angle or more.` },
    { where: `Spinning`, note: `A skater who spins once all the way round makes a whole turn, which is 4 right angles.` },
  ],
  puzzle: {
    q: `<p>In 1 hour the minute hand of a clock makes a whole turn. That is 4 right angles. The hour hand moves from the 12 to the 3 in 3 hours, which is 1 right angle. How many right angles does the minute hand turn in those same 3 hours? What if the hour hand turns a half turn, from the 12 to the 6?</p>`,
    hint: `<p>How many hours go by? How many whole turns does the minute hand make in that time?</p>`,
    a: `<p>In 3 hours the minute hand makes 3 whole turns. Each whole turn is 4 right angles, so 3 &times; 4 = 12 right angles. The hour hand takes 6 hours to go from the 12 to the 6. In 6 hours the minute hand makes 6 whole turns, which is 6 &times; 4 = 24 right angles. The hour hand turns 1 right angle while the minute hand turns 12, so the minute hand turns 12 times as far.</p>`,
  },
};
