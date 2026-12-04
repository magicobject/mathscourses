// "I want to know more" panel for Tables and charts (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
// History: Florence Nightingale's "rose" (coxcomb) diagrams of the 1850s, which showed causes of deaths among soldiers.
export const MORE = {
  deeper: `<p>A chart can be correct and still give the wrong idea. Look at the numbers on the axis first. Suppose a {term:bar-chart|bar chart} shows 52 and 55. If the scale starts at 50 instead of 0, the bars are 2 and 5 units tall. The second bar looks 2.5 times as tall as the first, but 55 is only about 6% more than 52.</p>
<p>Take care with 3D pie charts too. A sector nearer to you can look bigger than it really is.</p>
<p>In the 1850s, the nurse Florence Nightingale used a chart shaped like a flower to show where soldiers' deaths came from. Many people say it helped to persuade the government to improve army hospitals.</p>`,
  next: {
    'y8-grouped-data': 'when there are many different values, you group them into classes before you draw the chart.',
    'y8-scatter': 'you plot two measurements for each person on one graph, to look for a link between them.',
  },
  gcse: [
    { id: 'averages', why: 'more ways to show data, such as frequency tables, stem-and-leaf diagrams and time-series graphs.' },
  ],
  subjects: [
    { subject: 'Geography', note: 'A climate graph often shows rainfall as bars and temperature as a line on the same chart.' },
    { subject: 'Science', note: 'A line graph of temperature against time shows how something heats up or cools down.' },
    { subject: 'Real life', note: 'News reports and adverts use charts, so checking the scale is a skill for life.' },
  ],
  puzzle: {
    q: 'A cup of hot tea is left on a table in a room at about 20&deg;C. A thermometer records the temperature every minute for 30 minutes. Sketch the line graph you expect. Where is the line steepest? Where does it flatten out, and roughly what does it flatten towards?',
    hint: 'When does the tea lose heat fastest: when it is much hotter than the room, or when it is nearly the same temperature?',
    a: 'The line starts high, for example at 80&deg;C, and falls quickly at first, so it is steepest at the start. It then gets less steep, because the nearer the tea gets to the temperature of the room, the more slowly it cools. The line flattens out close to 20&deg;C. It does not go below it, because the tea cannot cool below the temperature of the room.',
  },
};
