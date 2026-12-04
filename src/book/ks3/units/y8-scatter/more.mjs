// "I want to know more" panel for Scatter graphs (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Two people can draw slightly different {term:line-of-best-fit|lines of best fit} by eye, and both can be sensible. A computer does not need to guess. A calculation picks one particular line that makes the squares of the gaps between the points and the line as small as possible when added up. Spreadsheets can draw that line for you.</p>
<p>Statisticians also give {term:correlation|correlation} a number, between &minus;1 and 1. A value close to 1 means the points sit very close to a straight line sloping upward. A value close to &minus;1 means they sit close to a straight line sloping downward. A value close to 0 means there is no straight-line pattern. The closer the points are to a line, the stronger the correlation.</p>`,
  next: {},
  gcse: [
    { id: 'averages', why: 'you will draw scatter graphs, describe correlation, and use lines of best fit for estimates.' },
  ],
  subjects: [
    { subject: 'Science', note: 'In many experiments, such as stretching a spring with heavier and heavier weights, you plot your results on a scatter graph and draw a line of best fit through them.' },
    { subject: 'Geography', note: 'Fieldwork students may plot the size of pebbles in a river against how far they are from the start of the river, to see if a pattern shows up.' },
  ],
  puzzle: {
    q: 'Plot these 7 points on a scatter graph: (&minus;3, 9), (&minus;2, 4), (&minus;1, 1), (0, 0), (1, 1), (2, 4), (3, 9). What sort of correlation does the graph show: positive, negative or none? Is there a link between the x values and the y values? Can you find a rule that gives each y from its x?',
    hint: 'Look at the left half of the graph, then the right half. Then compare each y with its x multiplied by itself.',
    a: 'The points make a U shape. The left half goes down and the right half goes up, so there is no overall positive or negative correlation, and no line of best fit would be useful. But there is a clear link: each y is its x multiplied by itself. For example, 3 &times; 3 = 9 and (&minus;3) &times; (&minus;3) = 9. So &quot;no correlation&quot; only means no straight-line pattern. It does not mean there is no link.',
  },
};
