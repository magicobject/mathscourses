// "I want to know more" panel for Graphs of real situations (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The steepness of a graph is a {term:rate-of-change|rate}. On a {term:distance-time-graph|distance&ndash;time graph} it is the {term:speed}. On a {term:conversion-graph|conversion graph} it tells you how many of one unit you get for each 1 of the other. On a cost graph it is the price for each extra unit.</p>
<p>A curve means the rate is changing. A car that speeds up gives a distance&ndash;time graph that gets steeper and steeper.</p>
<p>Graphs can also give the wrong idea. Look at the numbers on the axes before you decide how steep a line really is. Stretching or squashing the axes changes how a graph looks, but not what it says.</p>`,
  next: {
    'y9-other-graphs': `some graphs bend, and the bend shows the rate changing.`,
    'y9-rates-of-change': `the rate on a graph is read more carefully, for speed, price and growth.`,
  },
  gcse: [
    { id: 'coordinates-graphs', why: `drawing and using lines, and finding the equation of a line from a graph.` },
    { id: 'compound-measures', why: `speed and other rates, including average speed over a whole journey.` },
  ],
  subjects: [
    { subject: `Science`, note: `A graph of temperature against time as a kettle heats shows how quickly the water warms up.` },
    { subject: `Geography`, note: `A graph of the height of a river after heavy rain shows how quickly the water rises and falls.` },
    { subject: `Everyday life`, note: `A graph of savings against months is steeper if you save more each month.` },
  ],
  puzzle: {
    q: `Could a distance&ndash;time graph ever have a piece that goes straight up? What would it mean? And why do real journeys have smooth bends, where a textbook graph has sharp corners?`,
    hint: `Think about how long a straight-up piece takes on the time axis.`,
    a: `A piece that goes straight up would mean the distance changes while no time passes. The speed would be a distance divided by 0, which is not possible, so no real journey has one. The sharp corners in a textbook graph are a simplification. A real car or bus takes a moment to speed up or slow down, so its graph bends smoothly round the corner.`,
  },
};
