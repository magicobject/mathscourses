// "I want to know more" panel for Simultaneous equations (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Two straight lines can meet in three different ways. Most pairs cross at exactly one point, so there is one solution. Parallel lines never meet, so there is no solution: {nb:y = 2x + 1} and {nb:y = 2x + 4} are like this. And two equations can describe the same line written in different ways, such as {nb:y = 2x + 1} and {nb:2y = 4x + 2}. Every point on that line fits both equations, so there are infinitely many solutions.</p>
<p>Two straight lines cannot cross twice. If they shared two points, there would be only one straight line through those two points, so the lines would be the same line.</p>`,
  next: {
    'y9-ready-gcse': `a check across the GCSE course's first step, with links to every GCSE topic it leads into.`,
  },
  gcse: [
    { id: 'simultaneous-equations', why: `solving pairs of equations exactly, by elimination and by substitution, without drawing graphs.` },
  ],
  subjects: [
    { subject: `Business`, note: `A firm compares the cost of two suppliers. The point where the two cost lines cross is the amount of work for which both cost the same.` },
    { subject: `Science`, note: `Two objects moving at steady speeds can be drawn as two lines on a distance-time graph. Where the lines cross, the objects are in the same place at the same time.` },
    { subject: `Computing`, note: `A game decides whether two paths cross by finding whether the two lines have a point that fits both equations.` },
  ],
  puzzle: {
    q: `A car park holds cars, which have 4 wheels, and motorbikes, which have 2 wheels. There are 12 vehicles and 38 wheels in total. How many cars and how many motorbikes are there?`,
    hint: `Imagine all 12 vehicles are motorbikes and count the wheels. Then think about what happens to the number of wheels each time you swap one motorbike for a car.`,
    a: `Let c be the number of cars and m the number of motorbikes. Then {nb:c + m = 12} and {nb:4c + 2m = 38}. If all 12 were motorbikes there would be 24 wheels, which is 14 too few. Each swap of a motorbike for a car adds 2 wheels, so 7 swaps are needed. That makes 7 cars and 5 motorbikes. Check: 7 + 5 = 12 and {nb:4 &times; 7 + 2 &times; 5 = 28 + 10 = 38}.`,
  },
};
