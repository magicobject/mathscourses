// "I want to know more" panel for Rates of change (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The gradient takes its unit from the two axes. On a graph with distance in metres on the vertical axis and time in seconds on the horizontal axis, the gradient is in metres per second. On a graph of money against months, it is pounds per month.</p>
<p>Now think about a speed-time graph, where the vertical axis shows speed. A cyclist who rides at a steady 4 metres per second for 10 seconds draws a flat line at height 4. The rectangle under that line is 4 by 10, which has area 40, and she has travelled 40 metres. On any speed-time graph, the area under the line is the distance travelled. The units show why: speed in metres per second times time in seconds gives metres.</p>`,
  gcse: [
    { id: 'compound-measures', why: 'speed, density and pressure as rates, and the units that go with them.' },
    { id: 'functions-graphs', why: 'reading and drawing graphs of real situations, including ones that curve.' },
  ],
  subjects: [
    { subject: 'Physics', note: 'On a distance-time graph the gradient is the speed. On a speed-time graph the gradient is how quickly the speed changes.' },
    { subject: 'Everyday life', note: 'A phone battery charging at a steady rate gives a straight line of percentage against minutes. The gradient is the percentage gained each minute, and the line goes flat when the battery is full.' },
    { subject: 'Sport', note: 'A coach can plot a runner\'s distance against time. A steeper line means a faster pace, and a flat line means the runner has stopped.' },
  ],
  puzzle: {
    q: 'A cyclist starts from rest and speeds up steadily to 8 metres per second in 5 seconds. She then keeps that speed for 10 seconds. Finally she slows down steadily to a stop in 3 seconds. How far does she travel in total?',
    hint: 'Sketch the speed-time graph first. It is made of shapes whose areas you know how to find.',
    a: 'The graph is a triangle, then a rectangle, then another triangle. Speeding up: {nb:{frac:1/2} &times; 5 &times; 8 = 20} metres. Steady speed: {nb:8 &times; 10 = 80} metres. Slowing down: {nb:{frac:1/2} &times; 3 &times; 8 = 12} metres. The total is {nb:20 + 80 + 12 = 112} metres.',
  },
};
