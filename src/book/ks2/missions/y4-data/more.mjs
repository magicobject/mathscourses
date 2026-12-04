// "I want to know more" panel for Bar charts and time graphs (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what a chart can leave out. A bar chart of favourite fruit shows how many people chose each fruit, but it cannot tell you why they chose it. A chart is a picture of numbers, so it is a good idea to ask what the picture does not show.</p>`,
  next: {
    'y5-line-graphs': `you will solve problems with line graphs and read timetables.`,
  },
  ks3: [
    { id: 'y7-data-charts', why: `you will draw and read bar charts, pie charts and line graphs, and choose the best chart.` },
  ],
  everyday: [
    { where: `News`, note: `Newspapers and websites use bar charts to show how numbers compare, such as the number of visitors to different places.` },
    { where: `Health`, note: `A time graph can show how a baby&rsquo;s weight changes from month to month.` },
  ],
  puzzle: {
    q: `<p>A shop shows its sales in a bar chart. The scale up the side does not start at 0. It starts at 80, and the bars are drawn up from the 80 line. One bar reaches 90 and another bar reaches 100. How tall does each bar look, measured up from the 80 line? How many times as tall does the 100 bar look compared with the 90 bar? Is that a fair picture of the sales?</p>`,
    hint: `<p>Do not measure from 0. How far is each bar above the 80 line?</p>`,
    a: `<p>The 90 bar is 10 above the 80 line, and the 100 bar is 20 above it. So the 100 bar looks twice as tall as the 90 bar. But the sales are only 10 more, from 90 to 100, which is a small difference. If the scale had started at 0, the two bars would have looked almost the same height. It is always a good idea to look at where the scale starts.</p>`,
  },
};
