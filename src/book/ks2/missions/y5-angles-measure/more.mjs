// "I want to know more" panel for Measuring angles (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how many different angles there are. A protractor has a mark for every whole degree, but an angle can fall between two marks. Between 40 degrees and 41 degrees there is an angle of 40 and a half degrees, and there is always room for one more.</p>`,
  next: {
    'y5-angle-facts': `you will use what you know about turns to find missing angles.`,
    'y6-draw-shapes': `you will draw shapes accurately with a ruler and a protractor.`,
  },
  ks3: [
    { id: 'y7-angles-basic', why: `you will measure and draw angles of every size, including reflex ones.` },
  ],
  everyday: [
    { where: `Sport`, note: `A skateboarder who does a "360" spins all the way round. A "180" is a half turn.` },
    { where: `Building`, note: `A set square has a right angle of 90 degrees. Carpenters and builders use it to check that a corner is square.` },
  ],
  puzzle: {
    q: `<p>Pip faces North and turns clockwise through 225 degrees. Which way is Pip facing now? Then Pip starts again, facing North, and turns anticlockwise through 135 degrees. Which way is Pip facing this time? The eight compass directions are 45 degrees apart. Going clockwise they are N, NE, E, SE, S, SW, W and NW.</p>`,
    hint: `<p>Count round the compass in steps of 45 degrees, and say which direction you reach at each step.</p>`,
    a: `<p>Going clockwise from North: NE is 45 degrees, E is 90, SE is 135, S is 180 and SW is 225. So Pip faces South-West. Going anticlockwise from North: NW is 45 degrees, W is 90 and SW is 135. So Pip faces South-West again. The two turns, 225 degrees and 135 degrees, add up to 360 degrees, which is a whole turn. That is why they end up facing the same way.</p>`,
  },
};
