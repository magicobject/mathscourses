// "I want to know more" panel for Line graphs and timetables (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder why a line graph joins up the points. If you measure the temperature at 9 o&rsquo;clock and again at 10 o&rsquo;clock, the line between them is a good guess at what happened in between. For a temperature, that guess is usually sensible, because the temperature changes smoothly.</p>`,
  next: {
    'y6-pie-charts': `you will draw and read pie charts, and use line graphs again.`,
  },
  ks3: [
    { id: 'y7-data-charts', why: `you will choose the best chart or table for the data you have.` },
    { id: 'y8-real-graphs', why: `you will read graphs of real situations, such as journeys.` },
  ],
  everyday: [
    { where: `Weather`, note: `A weather forecast shows the temperature through the day as a line graph.` },
    { where: `Health`, note: `A chart at the end of a hospital bed shows a patient&rsquo;s temperature through the day as a line graph.` },
  ],
  puzzle: {
    q: `<p>Candle A is 20 cm tall and burns down 2 cm every hour. Candle B is 14 cm tall and burns down 1 cm every hour. Both are lit at the same moment and burn steadily. Make a table of their heights hour by hour. If you drew a line graph for each candle, where would the two lines cross? What does the crossing tell you?</p>`,
    hint: `<p>Make a table with one row for each hour and a column for each candle. Then look for the hour when the two heights are the same.</p>`,
    a: `<p>Hour by hour, candle A is 20, 18, 16, 14, 12, 10 and 8 cm tall. Candle B is 14, 13, 12, 11, 10, 9 and 8 cm tall. After 6 hours both candles are 8 cm tall, so that is where the lines cross. The crossing tells you the time when the candles are the same height, and what that height is. Before 6 hours candle A is taller, and after 6 hours candle B is taller.</p>`,
  },
};
